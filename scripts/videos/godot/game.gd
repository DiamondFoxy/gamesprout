extends CanvasLayer
# Uses the running game with real input events, when rec.gd asks for it.
var at := Vector2(480, 500)
var cursor: Polygon2D
var last := 0
var ask := ""
var letter := "g"
var folder := ""
var last_frame := 0.0
var ear: AudioEffectCapture
var heard: FileAccess

func _ready():
	ask = ProjectSettings.globalize_path("res://.rec/ask.json")
	# A game for several players runs twice. Who makes this folder is the first window.
	if DirAccess.make_dir_absolute(ProjectSettings.globalize_path("res://.rec/first")) != OK:
		ask = ask.replace("ask.json", "ask2.json")
		letter = "h"
	layer = 100
	# The size of a phone, for a game that begins with another shape.
	if FileAccess.file_exists("res://.rec/size.txt"):
		var sides := FileAccess.get_file_as_string("res://.rec/size.txt").split("x")
		first_size = Vector2i(int(sides[0]), int(sides[1]))
	# Beside all screens, like the editor. The recorder puts both together.
	get_window().position = Vector2i(14000, 300 if letter == "g" else 1100)
	process_mode = Node.PROCESS_MODE_ALWAYS
	if FileAccess.file_exists("res://.rec/film.txt"):
		folder = FileAccess.get_file_as_string("res://.rec/film.txt")
		RenderingServer.frame_post_draw.connect(film)
		if FileAccess.file_exists("res://.rec/sound.txt"):
			ear = AudioEffectCapture.new()
			ear.buffer_length = 3.0
			AudioServer.add_bus_effect(0, ear)
	get_window().mouse_passthrough = true
	cursor = Polygon2D.new()
	cursor.polygon = PackedVector2Array([Vector2(0,0),Vector2(0,32),Vector2(8,25),Vector2(13,37),Vector2(18,35),Vector2(13,23),Vector2(24,23)])
	var line := Line2D.new()
	line.points = cursor.polygon; line.closed = true; line.width = 2.5; line.default_color = Color("#111111")
	cursor.add_child(line)
	at = get_viewport().get_visible_rect().size * 0.7
	cursor.position = at
	cursor.scale = Vector2.ONE / get_viewport().get_final_transform().get_scale()
	cursor.visible = false
	add_child(cursor)
	# What the game before this one has done. The next question may already be there.
	if FileAccess.file_exists(ask.replace("/ask", "/done")):
		last = int(FileAccess.get_file_as_string(ask.replace("/ask", "/done")))
	while true:
		await get_tree().create_timer(0.05).timeout
		if not FileAccess.file_exists(ask): continue
		var data := read_ask()
		if data.is_empty() or int(data.n) == last: continue
		last = int(data.n)
		await act(data.op)
		var done: FileAccess = null
		while done == null: # The editor may be reading it.
			done = FileAccess.open(ask.replace("/ask", "/done"), FileAccess.WRITE)
			if done == null: await wait(0.02)
		done.store_string("broken: " + broken if broken else str(last))
		done.close()

var broken := ""
## The editor may still be writing it. parse_string would report that as an error.
func read_ask() -> Dictionary:
	var json := JSON.new()
	if json.parse(FileAccess.get_file_as_string(ask)) != OK: return {}
	return json.data if json.data is Dictionary else {}

## Keeps the picture that the game just drew, about 30 times a second.
func film():
	var t := Time.get_unix_time_from_system()
	if t - last_frame < 0.031: return
	keep_picture(t, get_window().get_texture().get_image())

## A finished job keeps its picture until somebody asks for it. So ask at once.
func let_go():
	jobs = jobs.filter(func(job):
		if not WorkerThreadPool.is_task_completed(job): return true
		WorkerThreadPool.wait_for_task_completion(job)
		return false)

var jobs := []
var last_picture: Image
func keep_picture(t: float, im: Image):
	last_frame = t
	last_picture = im
	var file := "%s/%s-%.3f.jpg" % [folder, letter, t]
	var linear := get_viewport().use_hdr_2d
	if first_size == Vector2i.ZERO: first_size = im.get_size()
	im = im.duplicate()
	let_go()
	jobs.append(WorkerThreadPool.add_task(func():
		if linear: im.linear_to_srgb()
		var kept := im if im.get_size() == first_size else framed(im)
		kept.convert(Image.FORMAT_RGB8)
		kept.save_jpg(file, 0.92), true))

var first_size := Vector2i.ZERO
## A window with another shape, in the middle of a picture as large as the first ones.
func framed(im: Image) -> Image:
	im.convert(Image.FORMAT_RGB8)
	var part := minf(1.0, minf(float(first_size.x) / im.get_width(), float(first_size.y) / im.get_height()))
	if part < 1.0: im.resize(int(im.get_width() * part), int(im.get_height() * part), Image.INTERPOLATE_LANCZOS)
	var all := Image.create_empty(first_size.x, first_size.y, false, Image.FORMAT_RGB8)
	all.fill(Color("#15151c"))
	all.blit_rect(im, Rect2i(Vector2i.ZERO, im.get_size()), Vector2i(Vector2(first_size - im.get_size()) / 2.0))
	return all

## Keeps what the game plays, with the time of its first sample in the name.
func _process(_delta):
	# A game that saves the battery draws nothing for a while. Its last picture still shows.
	var t := Time.get_unix_time_from_system()
	if last_picture and t - last_frame > 0.4: keep_picture(t, last_picture)
	if ear == null: return
	var count := ear.get_frames_available()
	if count == 0: return
	if heard == null:
		var rate := AudioServer.get_mix_rate()
		heard = FileAccess.open("%s/a-%.3f-%d.pcm" % [folder, Time.get_unix_time_from_system() - count / rate, rate], FileAccess.WRITE)
	# The volume of the main bus comes after its effects.
	var loud := 0.0 if AudioServer.is_bus_mute(0) else db_to_linear(AudioServer.get_bus_volume_db(0))
	var bytes := PackedByteArray()
	bytes.resize(count * 4)
	var at_byte := 0
	for pair in ear.get_buffer(count):
		bytes.encode_s16(at_byte, clampi(int(pair.x * loud * 32767), -32768, 32767))
		bytes.encode_s16(at_byte + 2, clampi(int(pair.y * loud * 32767), -32768, 32767))
		at_byte += 4
	heard.store_buffer(bytes)
	heard.flush()

func wait(s: float): await get_tree().create_timer(s).timeout
func press(k: String, down: bool):
	var e := InputEventKey.new()
	e.keycode = OS.find_keycode_from_string(k); e.physical_keycode = e.keycode; e.pressed = down
	Input.parse_input_event(e)

## Godot lets go of all keys when another window gets the focus. So do not rely on a list.
func is_down(k: String) -> bool:
	return Input.is_key_pressed(OS.find_keycode_from_string(k))

func tip(at_place: Vector2, down: bool):
	var e := InputEventScreenTouch.new()
	e.position = get_viewport().get_final_transform() * at_place; e.index = 0; e.pressed = down
	Input.parse_input_event(e)

## A white dot shows where the finger is.
func fingertip() -> Panel:
	var dot := Panel.new()
	var skin := StyleBoxFlat.new()
	skin.bg_color = Color(1, 1, 1, 0.45); skin.set_corner_radius_all(26); skin.set_border_width_all(3); skin.border_color = Color.WHITE
	dot.add_theme_stylebox_override("panel", skin)
	dot.size = Vector2(52, 52); dot.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(dot)
	return dot

## A quick swipe to the left (-1) or right (1), or a tap (0), where a thumb would be.
func flick(side: int):
	cursor.visible = false
	var screen := get_viewport().get_visible_rect().size
	var from := Vector2(screen.x / 2 + 60 - side * 50, screen.y - 130)
	var dot := fingertip()
	dot.position = from - dot.size / 2
	tip(from, true)
	var last_place := from
	for n in range(1, 6 if side else 3):
		await wait(0.016)
		last_place = from + Vector2(side * 24 * n, 0)
		dot.position = last_place - dot.size / 2
		if side:
			var e := InputEventScreenDrag.new()
			e.position = get_viewport().get_final_transform() * last_place; e.index = 0
			Input.parse_input_event(e)
	tip(last_place, false)
	create_tween().tween_property(dot, "modulate:a", 0.0, 0.2).finished.connect(dot.queue_free)

## The middle of a control, of its child with this number ("Bag/View:3"), or a place in the game.
func spot(target) -> Vector2:
	if target is Array: return Vector2(target[0], target[1])
	# A place in the world, wherever the camera shows it now.
	if target is Dictionary: return get_viewport().get_canvas_transform() * Vector2(target.world[0], target.world[1])
	var parts: PackedStringArray = target.split(":")
	var control: Control = get_tree().current_scene.get_node(parts[0])
	if parts.size() > 1: control = control.get_child(int(parts[1]))
	return control.get_global_rect().get_center()

## Moves the drawn mouse, and tells the game on the way where it is.
func glide(to: Vector2, held := false):
	cursor.visible = true
	var from := at
	var steps := 24 if from.distance_to(to) > 5 else 1
	for i in range(1, steps + 1):
		at = from.lerp(to, smoothstep(0.0, 1.0, float(i) / steps))
		cursor.position = at
		var m := InputEventMouseMotion.new()
		# Events count in pixels of the window.
		var real := get_viewport().get_final_transform() * at
		m.position = real; m.global_position = real
		if held: m.button_mask = MOUSE_BUTTON_MASK_LEFT
		m.relative = (to - from) / steps
		Input.parse_input_event(m)
		await wait(0.025)

func button(down: bool, which := MOUSE_BUTTON_LEFT):
	var e := InputEventMouseButton.new()
	e.position = get_viewport().get_final_transform() * at
	e.global_position = e.position; e.button_index = which; e.pressed = down
	if down: e.button_mask = MOUSE_BUTTON_MASK_RIGHT if which == MOUSE_BUTTON_RIGHT else MOUSE_BUTTON_MASK_LEFT
	Input.parse_input_event(e)

## How far each cell is from this one.
func reach(ground: Dictionary, start: Vector2i) -> Dictionary:
	var far := {start: 0}
	var queue := [start]
	while queue:
		var cell: Vector2i = queue.pop_front()
		for side in [Vector2i.RIGHT, Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP]:
			if ground.has(cell + side) and not far.has(cell + side):
				far[cell + side] = far[cell] + 1
				queue.append(cell + side)
	return far

func near_monster(run) -> int:
	var far := reach(run.dungeon.ground, run.cell)
	return run.dungeon.monsters.map(func(one): return far[one.cell]).min()

## Hits what is near, takes what lies around, and goes down.
func delve_step(run, hunt := false, mode := "delve") -> Vector2i:
	var level = run.dungeon
	var monsters = level.get("monsters")
	if not hunt and mode != "back" and monsters and run.has_method("attack"):
		for monster in monsters:
			if (monster.cell - run.cell).length() == 1: return monster.cell - run.cell
	var stairs = level.get("stairs")
	var goal: Vector2i = stairs if stairs != null else level.rooms[-1].end - Vector2i.ONE
	var far := reach(level.ground, run.cell)
	var things = level.get("things")
	var best := 99
	if mode == "back": goal = level.start
	if things and mode == "delve": for cell in things:
		if far.get(cell, 99) < best and (things[cell] != "potion" or run.health < run.most):
			best = far[cell]
			goal = cell
	if hunt:
		best = 99
		for monster in monsters:
			if far[monster.cell] < best:
				best = far[monster.cell]
				goal = monster.cell
	var way := reach(level.ground, goal)
	for side in [Vector2i.RIGHT, Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP]:
		if way.get(run.cell + side, 999) < way.get(run.cell, 999): return side
	return Vector2i.ZERO

## Walks to a place in 3D with the arrow keys, around trees, and away from a bear that hunts.
func hike(moss: Node3D, goal: Vector3, seconds: float, straight := false, brave := false):
	var flat := func(a: Vector3) -> Vector2: return Vector2(a.x, a.z)
	var until := Time.get_ticks_msec() + int(seconds * 1000)
	var bear := moss.get_node_or_null("../Bear")
	var held := {}
	while is_instance_valid(moss) and flat.call(moss.global_position).distance_to(flat.call(goal)) > 0.3 and Time.get_ticks_msec() < until:
		var next := goal
		if bear and bear.get("hunting") and not brave:
			var best := -99.0
			for place in [Vector3(0, 0, 6), Vector3(-7, 0, 1), Vector3(8, 0, -8), Vector3(1, 0, -10), Vector3(-1, 0, 10), Vector3(11, 0, 1)]:
				var score: float = place.distance_to(bear.global_position) - place.distance_to(moss.global_position)
				if score > best:
					best = score
					next = place
		if not straight:
			for place in NavigationServer3D.map_get_path(moss.get_world_3d().navigation_map, moss.global_position, next, true):
				if flat.call(place).distance_to(flat.call(moss.global_position)) > 0.7:
					next = place
					break
		var way: Vector2 = flat.call(next) - flat.call(moss.global_position)
		if moss.has_node("Pivot"): way = way.rotated(moss.get_node("Pivot").rotation.y)
		way = way.normalized()
		var want := {"Right": way.x > 0.38, "Left": way.x < -0.38, "Down": way.y > 0.38, "Up": way.y < -0.38}
		for k in want: if want[k] != is_down(k):
			press(k, want[k])
			held[k] = want[k]
		await get_tree().physics_frame
	for k in held: press(k, false)

func act(op: Array):
	match op[0]:
		"shot":
			await RenderingServer.frame_post_draw
			var im := get_viewport().get_texture().get_image()
			if get_viewport().use_hdr_2d: im.linear_to_srgb()
			im.convert(Image.FORMAT_RGB8)
			im.save_jpg(op[1], 0.9)
		"tap", "slide", "right": # A slider is clicked at a part of its length, from 0 to 1.
			var to := spot(op[1])
			if op[0] == "slide":
				var target: Control = get_tree().current_scene.get_node(op[1])
				to.x = target.get_global_rect().position.x + target.size.x * float(op[2])
			await glide(to)
			var which := MOUSE_BUTTON_RIGHT if op[0] == "right" else MOUSE_BUTTON_LEFT
			for down in [true, false]:
				button(down, which)
				await wait(0.12)
		"catch": # Clicks on something that moves: goes near, and then to the place where it is now.
			await glide(spot(op[1]))
			await glide(spot(op[1]))
			at = spot(op[1])
			for down in [true, false]:
				button(down)
				await wait(0.05)
		"point": # Only goes there, for example to read a help text.
			await glide(spot(op[1]))
		"carry": # Drags something to another place.
			await glide(spot(op[1]))
			await wait(0.15)
			button(true)
			await wait(0.15)
			await glide(spot(op[2]), true)
			await wait(0.25)
			button(false)
			await wait(0.3)
		"walk": # Walks to this place from left to right: x, and the node.
			var walker: Node2D = get_tree().current_scene.get_node(op[2] if op.size() > 2 else "Hero")
			var side := signf(float(op[1]) - walker.position.x)
			var k := "Right" if side > 0 else "Left"
			var until := Time.get_ticks_msec() + 12000
			press(k, true)
			while (float(op[1]) - walker.position.x) * side > 0 and Time.get_ticks_msec() < until: await get_tree().physics_frame
			press(k, false)
			await wait(0.1)
		"write": # Clicks a field, and writes into it.
			await act(["tap", op[1]])
			for typed in op[2]:
				var e := InputEventKey.new()
				e.keycode = OS.find_keycode_from_string(typed.to_upper()); e.unicode = typed.unicode_at(0); e.pressed = true
				Input.parse_input_event(e)
				await wait(0.06)
			await wait(0.3)
			press("Enter", true); press("Enter", false)
		"chase": # Walks to all children of a node, for so many seconds. "me" is the own player.
			var end := Time.get_ticks_msec() + int(float(op[2]) * 1000)
			var player: Node2D = get_tree().current_scene.get_node(str(op[3] if op.size() > 3 else "Player").replace("me", str(multiplayer.get_unique_id())))
			var held := {}
			while Time.get_ticks_msec() < end:
				var goals := get_tree().current_scene.get_node(op[1]).get_children().filter(func(x): return not x.is_queued_for_deletion())
				if goals.is_empty(): break
				goals.sort_custom(func(a, b): return player.position.distance_to(a.position) < player.position.distance_to(b.position))
				var way: Vector2 = goals[0].position - player.position
				var want := {"Right": way.x > 6, "Left": way.x < -6, "Down": way.y > 6, "Up": way.y < -6}
				for k in want: if want[k] != held.get(k, false):
					press(k, want[k])
					held[k] = want[k]
				await get_tree().physics_frame
			for k in held: press(k, false)
		"collect": # Walks until the own player has so many points.
			var scene := get_tree().current_scene
			for i in 60:
				if scene.points.get(multiplayer.get_unique_id(), 0) >= int(op[1]): break
				await act(["chase", "Stars", 0.4, "Players/me"])
		"feed": # A mouse that fetches cheese: seconds, how much it carries, and if it dodges.
			var stop := Time.get_ticks_msec() + int(float(op[1]) * 1000)
			var down := {}
			var seen := 0
			var over := 0
			while Time.get_ticks_msec() < stop:
				var scene := get_tree().current_scene
				await get_tree().physics_frame
				if scene == null or not is_instance_valid(scene) or get_tree().paused: continue
				# The last level is over, when no other one begins after it.
				over = over + 1 if scene.get("left") == -1 and scene.get("level") == 3 else 0
				if over > 150: break
				var me: Vector2 = scene.get_node("Mouse").position
				var food := scene.get_node("Cheeses").get_children().filter(func(x): return x.monitoring and not x.is_queued_for_deletion())
				food.sort_custom(func(a, b): return me.distance_to(a.position) < me.distance_to(b.position))
				var goal := me
				if food and int(str(scene.get_node("Mouse").get("carried"))) < int(op[2]): goal = food[0].position
				elif scene.has_node("Hole"): goal = scene.get_node("Hole").position
				var way := goal - me
				var cat := scene.get_node_or_null("Cat")
				if cat and op.size() > 3:
					var gap: Vector2 = me - cat.position
					# Like a person, it needs a quarter of a second to understand the sign.
					seen = seen + 1 if cat.has_node("Sign") and cat.get_node("Sign").visible else 0
					if seen > 15 or (cat.get("busy") and gap.length() < 120): way = gap.orthogonal() if absf(gap.orthogonal().dot(way)) > 0 else gap
				var need := {"Right": way.x > 6, "Left": way.x < -6, "Down": way.y > 6, "Up": way.y < -6}
				for k in need: if need[k] != down.get(k, false):
					press(k, need[k])
					down[k] = need[k]
			for k in down: press(k, false)
		"runner": # Plays a level of letters: seconds, frames it may be late, columns where it jumps anyway, if it plays again, and how fast.
			var stop := Time.get_ticks_msec() + int(float(op[1]) * 1000)
			var late: int = op[2] if op.size() > 2 else 0
			var also: Array = op[3].map(func(n): return int(n)) if op.size() > 3 else []
			var running := false
			var wait_frames := -1
			# Faster, with the same small steps as always.
			var fast: float = op[5] if op.size() > 5 else 1.0
			Engine.time_scale = fast
			Engine.physics_ticks_per_second = int(60 * fast)
			var used := {}
			var leads := {}
			while Time.get_ticks_msec() < stop:
				await get_tree().physics_frame
				var level := get_tree().current_scene
				if level == null: continue
				if level.done and op.size() > 4: # Plays it again and again.
					press("Right", false)
					running = false
					await wait(0.5)
					press("R", true); press("R", false)
					await wait(0.3)
					leads.clear()
					continue
				if not level.has_method("letter_at") or level.done: break
				var hero: CharacterBody2D = level.hero
				var x := hero.position.x
				var row := int((hero.position.y + 40) / 48)
				var next := int((x + 14) / 48)
				var go := true
				var jump := false
				if hero.is_on_floor():
					var mover: Node2D = null
					for one in level.movers:
						if absf(one.node.position.x - x) < 62 and absf(one.node.position.y - hero.position.y - 45) < 12: mover = one.node
					if mover:
						# Rides along until the next ground is near.
						var land := next
						while land < next + 12 and not level.letter_at(land, row) in "#-" and not level.letter_at(land, row + 1) == "#": land += 1
						go = land * 48 - x < 150 or level.letter_at(next, row + 1) in "#"
						jump = go and mover.position.x + 48 - x < 16
					else:
						var ground: bool = level.letter_at(next, row) in "#-?"
						if level.letter_at(next, row - 1) == "^" or level.letter_at(int((x + 20) / 48), row - 1) in "#D": jump = true
						if not ground:
							var under := row
							while under < 11 and level.letter_at(next, under) == ".": under += 1
							if level.letter_at(next, under) in "^" or under >= 11: jump = true
							var wide := 0
							while wide < 12 and not range(row - 2, 11).any(func(y): return level.letter_at(next + wide, y) in "#-" and level.letter_at(next + wide, y - 1) != "^"): wide += 1
							if jump and wide > 4 and level.movers:
								var near := false
								for one in level.movers:
									# Where it will be when the jump ends, and how far that is.
									var up: float = hero.position.y + 45 - one.node.position.y
									var flight := 0.4 + sqrt(maxf(0.0, 120.0 - up) / 750.0)
									var left: float = one.from.x + sin((level.seconds + flight) * 1.6) * 96.0 - 48.0 - x
									near = near or (left > flight * 240 - 75 and left < flight * 240 - 20)
								if not near:
									go = false
									jump = false
						for one in level.enemies:
							var gap: float = one.node.position.x - x
							if gap > 0 and gap < 85 and absf(one.node.position.y - hero.position.y) < 50: jump = true
						if late > 0 and go:
							# People do not jump at the last moment, but somewhere in the middle of what works.
							var here := int(x / 48)
							for c in range(here, here + 4):
								var pit := not range(row, 11).any(func(y): return level.letter_at(c, y) in "#-?" and level.letter_at(c, y - 1) != "^")
								if not pit and level.letter_at(c, row - 1) != "^": continue
								var long := 0
								while long < 8 and (level.letter_at(c + long, row - 1) == "^" or not range(row, 11).any(func(y): return level.letter_at(c + long, y) in "#-?" and level.letter_at(c + long, y - 1) != "^")): long += 1
								if long > 4: break
								if not leads.has(c): leads[c] = clampf((200 - long * 48) / 2.0, 4, 60) + randf_range(-late, late) * 4
								jump = c * 48 - x < leads[c]
								break
						if int(x / 48) in also and not used.has(int(x / 48)):
							used[int(x / 48)] = true
							jump = true
				if not hero.is_on_floor(): leads.clear()
				if go != running:
					press("Right", go)
					running = go
				if jump and wait_frames < 0: wait_frames = 0
				if wait_frames == 0:
					press("Up", true)
					await get_tree().physics_frame
					await get_tree().physics_frame
					press("Up", false)
				wait_frames -= 1
				wait_frames = maxi(wait_frames, -1)
			press("Right", false)
			Engine.time_scale = 1.0
			Engine.physics_ticks_per_second = 60
		"back", "rush", "delve": # back goes to the first cell, and rush only to the stairs. Walks through a dungeon on a grid: seconds, seconds for each step, if it stops at the stairs, and how near it goes to a monster instead.
			var until := Time.get_ticks_msec() + int(float(op[1]) * 1000)
			while Time.get_ticks_msec() < until:
				var run = get_tree().current_scene.run
				if run.get("over") or run.get("gifts"): break
				var way := delve_step(run, op.size() > 4, op[0])
				if way == Vector2i.ZERO: break
				if op.size() > 4 and near_monster(run) <= int(op[4]): break
				var k: String = {Vector2i.RIGHT: "Right", Vector2i.LEFT: "Left", Vector2i.DOWN: "Down", Vector2i.UP: "Up"}[way]
				var level = run.dungeon
				press(k, true)
				press(k, false)
				await wait(op[2])
				if op.size() > 3 and get_tree().current_scene.run.dungeon != level: break
		"choose": # Takes the first gift, if there is one.
			var gifts: Array = get_tree().current_scene.run.gifts
			if gifts:
				await wait(0.3)
				# No better sword, so that every run ends some time.
				await act(["tap", "Screen/Choice/Gift" + ("2" if "sword" in gifts[0] else "1")])
				await wait(0.3)
		"duel": # Fights against the boss: seconds, and what is different (slow, near, strike, dodge, always, until an attack).
			var how: Dictionary = op[2] if op.size() > 2 else {}
			var until := Time.get_ticks_msec() + int(float(op[1]) * 1000)
			var held := {}
			var seen := 0
			var pause := 0
			var began = null
			while Time.get_ticks_msec() < until:
				await get_tree().physics_frame
				var foe = get_tree().current_scene.fight
				if began == null: began = foe.health
				if foe.is_over(): break
				if how.get("until", "") == foe.attack: how.near = 650.0 # It has brought the hero back.
				var danger: bool = foe.doing in ["warn", "strike"]
				seen = seen + 1 if danger else 0
				var goal: float = how.get("near", 650.0) if not danger or seen < 2 else foe.x
				if danger and seen <= how.get("slow", 0.25) * 60: goal = foe.x
				var jump := false
				if danger and how.get("dodge", true) and seen > how.get("slow", 0.25) * 60:
					jump = foe.attack == "wave" and foe.doing == "warn" and foe.left < 0.12
					for far in range(0, 700, 6):
						var free: Array = [foe.x + far, foe.x - far].filter(func(place): return place > 30 and place < 690 and not foe.zones.any(func(z): return z.size.y > 100 and place > z.position.x - 26 and place < z.end.x + 26))
						if free:
							goal = free[0]
							break
				var want := {"Right": goal - foe.x > 6, "Left": goal - foe.x < -6, "Up": jump}
				for k in want: if want[k] != held.get(k, false):
					press(k, want[k])
					held[k] = want[k]
				pause -= 1
				var open: bool = how.get("always", false) or foe.doing == "rest"
				if how.get("strike", true) and open and foe.x >= 590 and pause <= 0:
					press("Space", true)
					pause = 23
				elif pause == 20: press("Space", false)
			for k in held: press(k, false)
			press("Space", false)
		"keys": # Presses arrow keys, such as RRDL: which, and seconds for each.
			for one in str(op[1]):
				var k: String = {"R": "Right", "L": "Left", "D": "Down", "U": "Up"}.get(one, one)
				press(k, true)
				press(k, false)
				await wait(op[2])
		"size": # Gives the window another shape: width and height.
			get_window().size = Vector2i(op[1], op[2])
			cursor.visible = false
		"pad": # Buttons of a controller, one after the other, such as "down down a".
			var buttons := {"a": JOY_BUTTON_A, "b": JOY_BUTTON_B, "up": JOY_BUTTON_DPAD_UP, "down": JOY_BUTTON_DPAD_DOWN, "left": JOY_BUTTON_DPAD_LEFT, "right": JOY_BUTTON_DPAD_RIGHT}
			cursor.visible = false
			for one in str(op[1]).split(" "):
				for down in [true, false]:
					var e := InputEventJoypadButton.new()
					e.button_index = buttons[one]; e.pressed = down
					Input.parse_input_event(e)
					await wait(0.08)
				await wait(float(op[2]) if op.size() > 2 else 0.6)
		"stick": # The left stick of a controller: x, y and seconds.
			for value in [[op[1], op[2]], [0.0, 0.0]]:
				for axis in 2:
					var e := InputEventJoypadMotion.new()
					e.axis = axis as JoyAxis; e.axis_value = value[axis]
					Input.parse_input_event(e)
				if value[0] or value[1]: await wait(op[3])
		"finger": # Touches a place, or drags from it to others: places, and seconds for each way.
			var places: Array = op[1].map(func(one): return spot(one))
			cursor.visible = false
			var dot := fingertip()
			dot.position = places[0] - dot.size / 2
			await wait(0.25)
			tip(places[0], true)
			await wait(0.15)
			for i in range(1, places.size()):
				var steps := maxi(1, int(float(op[2]) * 60))
				for n in range(1, steps + 1):
					var to: Vector2 = places[i - 1].lerp(places[i], minf(1.0, float(n) / minf(steps, 18)))
					var e := InputEventScreenDrag.new()
					e.position = get_viewport().get_final_transform() * to; e.index = 0
					Input.parse_input_event(e)
					dot.position = to - dot.size / 2
					await get_tree().process_frame
			tip(places[-1], false)
			await wait(0.2)
			dot.queue_free()
		"snow": # Rolls down a hill: seconds, and eat, break or crash. It ends sooner when it has crashed.
			var until := Time.get_ticks_msec() + int(op[1] * 1000)
			var want: String = op[2] if op.size() > 2 else "eat"
			var held := ""
			while Time.get_ticks_msec() < until:
				await get_tree().process_frame
				var hill := get_tree().current_scene
				var ball: Node2D = hill.get_node("Ball")
				if hill.get("playing") == false: break
				var hard: bool = ball.radius >= 40 or (hill.get("safe") != null and hill.safe > 0)
				var best := ball.position.x
				var least := INF
				for x in range(30, 931, 30):
					var cost := absf(x - ball.position.x) * 0.25
					for thing in hill.get_node("Things").get_children():
						var far: float = thing.position.y - ball.position.y
						if far < -40 or far > 430 or thing.is_queued_for_deletion(): continue
						var beside := absf(x - thing.position.x)
						var wide: float = thing.SIZES[thing.kind] + ball.radius
						var liked: bool = thing.kind != "tree" or (hard and want != "eat") or want == "crash"
						if want == "crash" and thing.kind != "tree": continue
						if liked:
							if absf(thing.position.x - ball.position.x) < far * 1.3 + wide and beside < wide * 0.8: cost -= 260 - far * 0.3
							continue
						if beside < wide + 16: cost += 900 - far
						# Never through a tree that is at the same height.
						if far < wide + 30 and (thing.position.x - ball.position.x) * (thing.position.x - x) < 0: cost += 900
					if cost < least:
						least = cost
						best = x
				var key := "" if absf(best - ball.position.x) < 12 else ("Left" if best < ball.position.x else "Right")
				if key != held:
					if held: press(held, false)
					if key: press(key, true)
					held = key
			if held: press(held, false)
		"river": # Drifts down a river with three lanes: seconds, and how far at most.
			var until := Time.get_ticks_msec() + int(float(op[1]) * 1000)
			var goal: float = op[2] if op.size() > 2 else 1e9
			var last_row := -1
			while Time.get_ticks_msec() < until:
				await get_tree().process_frame
				var w = get_tree().current_scene.get_node("World")
				if not w.playing or w.way > goal: break
				if w.get("waiting"): # Looks at the hand first, like a person.
					await wait(1.6)
					await flick(0 if w.waiting == "hop" else 1)
					await wait(0.3)
					continue
				var row := int((w.way - 60) / w.GAP) + 1
				if row == last_row: continue
				var here: Array = w.get_node("Things").get_children().filter(func(one): return not one.is_queued_for_deletion() and int(one.get_meta("at") / w.GAP) == row)
				if here.is_empty(): continue
				if here[0].get_meta("kind") == "log":
					if row * w.GAP - w.way < w.speed() * (0.21 + 3 * get_process_delta_time()): # A tap takes three pictures.
						last_row = row
						await flick(0)
					continue
				last_row = row
				var fish: Array = here.filter(func(one): return one.get_meta("kind") == "fish")
				if fish.is_empty(): continue
				var goal_x: float = fish[0].position.x
				await wait(0.1)
				for again in 3:
					if is_equal_approx(goal_x, w.LANES[w.lane]) or not w.playing: break
					await flick(1 if goal_x > w.LANES[w.lane] else -1)
					await wait(0.06)
		"bake": # Works in the bakery, one word after the other: keys, ready, guest or seconds.
			var bakery = get_tree().current_scene
			for word: String in op[1].split(" "):
				if word == "ready":
					while bakery.oven >= 0 and bakery.oven < bakery.BAKED: await wait(0.05)
				elif word == "burnt":
					while bakery.oven >= 0 and bakery.oven < bakery.BURNT: await wait(0.05)
				elif word == "guest":
					while not bakery.guest: await wait(0.05)
				elif word.is_valid_float(): await wait(float(word))
				else:
					for key_name in word:
						press(key_name, true)
						await wait(0.05)
						press(key_name, false)
						await wait(0.2)
		"garden": # Walks as the raccoon, one word after the other: a place such as 150,440 (or ~150,440 to sneak), @290,240 until the first goose is there, =CHASE until a goose does this, seen until the first one chases, done until the test is over, keys, or seconds.
			var garden = get_tree().current_scene
			var hero: Node2D = garden.hero
			var geese := get_tree().get_nodes_in_group("geese")
			for word: String in op[1].split(" "):
				var until := Time.get_ticks_msec() + 14000
				if word.begins_with("@"):
					var goal := Vector2(float(word.substr(1).get_slice(",", 0)), float(word.get_slice(",", 1)))
					while geese[0].position.distance_to(goal) > 25 and Time.get_ticks_msec() < until: await get_tree().physics_frame
				elif word.begins_with("="):
					while Time.get_ticks_msec() < until and not geese.any(func(one): return one.get_node("Sign").text == word.substr(1)): await get_tree().physics_frame
				elif word == "seen": # Stays in front of the beak until the goose begins to chase.
					var held := {}
					while Time.get_ticks_msec() < until and not geese[0].get_node("Sign").text in ["CHASE", "!"]:
						var way: Vector2 = geese[0].position + geese[0].transform.x * 125 - hero.position
						var want := {"Right": way.x > 8, "Left": way.x < -8, "Down": way.y > 8, "Up": way.y < -8}
						for k in want: if want[k] != held.get(k, false):
							press(k, want[k])
							held[k] = want[k]
						await get_tree().physics_frame
					for k in held: press(k, false)
				elif word == "done":
					while garden.get_node("Bot").active: await get_tree().process_frame
				elif "," in word:
					var sneaks: bool = word.begins_with("~")
					var goal := Vector2(float(word.trim_prefix("~").get_slice(",", 0)), float(word.get_slice(",", 1)))
					var caught: int = garden.caught
					var held := {"Shift": sneaks}
					if sneaks: press("Shift", true)
					while hero.position.distance_to(goal) > 7 and garden.caught == caught and Time.get_ticks_msec() < until:
						var way := goal - hero.position
						var want := {"Right": way.x > 4, "Left": way.x < -4, "Down": way.y > 4, "Up": way.y < -4}
						for k in want: if want[k] != held.get(k, false):
							press(k, want[k])
							held[k] = want[k]
						await get_tree().physics_frame
					for k in held: press(k, false)
					if garden.caught != caught: break # A goose was faster.
				elif word.is_valid_float(): await wait(float(word))
				else:
					press(word, true)
					await wait(0.1)
					press(word, false)
					await wait(0.2)
		"is": # Something that must be true in the scene of the game, such as leaves < 10. If not, the recording fails.
			var question := Expression.new()
			var node_path := RegEx.create_from_string("\\$([\\w/]+)")
			if question.parse(node_path.sub(op[1], "get_node('$1')", true)) != OK or question.execute([], get_tree().current_scene, false) != true:
				broken = "not true: " + op[1]
		"farm": # Works on the farm, one word after the other: a cell such as 6,3 (stands below it, looks up, and presses Space), keys such as 2, @4,6 only walks there, or seconds such as 1.5s.
			var hero: Node2D = get_tree().current_scene.get_node("Rabbit")
			for word: String in op[1].split(" "):
				if "," in word:
					var aim := Vector2(float(word.trim_prefix("@").get_slice(",", 0)), float(word.get_slice(",", 1))) * 60 + Vector2(30, 30)
					if not word.begins_with("@"): aim.y += 62
					var until := Time.get_ticks_msec() + 9000
					while hero.position.distance_to(aim) > 7 and Time.get_ticks_msec() < until:
						var way := aim - hero.position
						var want := {"Right": way.x > 4, "Left": way.x < -4, "Down": way.y > 4, "Up": way.y < -4}
						for k in want: if want[k] != is_down(k): press(k, want[k])
						await get_tree().process_frame
					for k in ["Right", "Left", "Down", "Up"]: if is_down(k): press(k, false)
					if word.begins_with("@"): continue
					press("Up", true)
					await get_tree().process_frame
					await get_tree().process_frame
					press("Up", false)
					await wait(0.05)
					press("Space", true)
					await wait(0.06)
					press("Space", false)
					await wait(0.12)
				elif word.ends_with("s") and word.trim_suffix("s").is_valid_float(): await wait(float(word))
				else:
					press(word, true)
					await wait(0.06)
					press(word, false)
					await wait(0.15)
		"card": # Plays the first card with this name, as a hand would do it. If it is not there, it comes into the hand before.
			var table = get_tree().current_scene
			if not op[1] in table.fight.hand:
				table.fight.hand.append(op[1])
				table.show_fight()
				await wait(0.5)
			for n in table.get_node("Hand").get_child_count():
				if table.get_node("Hand").get_child(n).id == op[1]:
					await act(["carry", "Hand:%d" % n, [480, 190]])
					break
		"call": # Calls a function of the scene without values, for example to show what "set" has changed.
			get_tree().current_scene.call(op[1])
		"egg": # Walks to the first egg, and picks it up.
			var keeper: Node2D = get_tree().current_scene.get_node("Rabbit")
			var egg: Node2D = get_tree().current_scene.get_node("Eggs").get_child(0)
			await act(["farm", "@%f,%f" % [(egg.position.x + 20) / 60, (egg.position.y - 30) / 60]])
			if keeper.position.distance_to(egg.position) > 55: await act(["farm", "@%f,%f" % [(egg.position.x - 30) / 60, (egg.position.y - 30) / 60]])
			press("Space", true)
			await wait(0.06)
			press("Space", false)
		"do": # Runs one line in the scene, such as $World.add_thing('kite', Vector2(0, 0)). The subtitle has to say so.
			var order := Expression.new()
			if order.parse(RegEx.create_from_string("\\$([\\w/]+)").sub(op[1], "get_node('$1')", true)) != OK: broken = "cannot read: " + op[1]
			else: order.execute([], get_tree().current_scene, false)
			if order.has_execute_failed(): broken = "cannot do: " + op[1]
		"pinball": # Plays pinball with the keys for so many seconds: presses the spring, and flips when a ball comes near.
			var stop_at := Time.get_ticks_msec() + int(float(op[1]) * 1000)
			var until := {"Left": 0, "Right": 0}
			var spring := 0
			while Time.get_ticks_msec() < stop_at:
				var now := Time.get_ticks_msec()
				var waiting := false
				for ball: Node2D in get_tree().current_scene.get_node("Balls").get_children():
					var p := ball.position
					if p.x > 645 and p.y > 450: waiting = true
					elif p.y > 440 and p.y < 500 and ball.linear_velocity.y > -50:
						if p.x > 395 and p.x < 465: until.Left = now + 160
						elif p.x >= 465 and p.x < 535: until.Right = now + 160
				for k: String in until: if (now < until[k]) != is_down(k): press(k, now < until[k])
				if not waiting: spring = now
				var hold_it := waiting and now - spring > 300 and now - spring < 1150
				if hold_it != is_down("Space"): press("Space", hold_it)
				if now - spring > 2400: spring = now
				await get_tree().process_frame
			for k in ["Left", "Right", "Space"]: if is_down(k): press(k, false)
		"mail": # Types for the night mail: w2 finishes two words, 5 types five right keys, x a wrong one.
			for word: String in op[1].split(" "):
				var todo := 1 if word == "x" else 999 if word.begins_with("w") else int(word)
				var goal: int = int(word.trim_prefix("w")) if word.begins_with("w") else 0
				var until := Time.get_ticks_msec() + 25000
				while todo > 0 and Time.get_ticks_msec() < until:
					var scene := get_tree().current_scene
					var best = scene.get("target")
					if best == null:
						for one: Node2D in scene.get_node("Letters").get_children(): if best == null or one.position.y > best.position.y: best = one
					if best == null or best.position.y < 20:
						await get_tree().process_frame
						continue
					var right: String = best.next_key()
					var last: bool = best.typed == best.word.length() - 1
					var e := InputEventKey.new()
					e.unicode = ("q" if right != "q" else "p").unicode_at(0) if word == "x" else right.unicode_at(0)
					e.keycode = KEY_SPACE if right == " " else OS.find_keycode_from_string(char(e.unicode).to_upper())
					for down in [true, false]:
						var press_it := e.duplicate(); press_it.pressed = down
						Input.parse_input_event(press_it)
					todo -= 1
					if last and word != "x" and goal > 0:
						goal -= 1
						if goal == 0: todo = 0
					await wait(0.17)
		"sling": # Pulls the rocket back to this place, waits, and lets go. With a third number, the moons stand where they are at this time.
			var scene := get_tree().current_scene
			await glide(spot({"world": [scene.level.start.x, scene.level.start.y]}))
			button(true)
			await glide(spot({"world": op[1]}), true)
			if op.size() > 3: scene.set("time", float(op[3]))
			await wait(op[2])
			button(false)
			await wait(0.1)
		"kitchen": # Cooks with the keys: 2,0 goes to this place and presses the key there, 5,3*1.5 also holds it, and 0.5s waits. Lin has W, A, S, D and F.
			var room: Node2D = get_tree().current_scene.get_node("Kitchen")
			var panda: Node2D = room.get_node(op[2] if op.size() > 2 else "Bao")
			var names: Array = ["A", "D", "W", "S", "F"] if op.size() > 2 else ["Left", "Right", "Up", "Down", "Space"]
			var rows: Array = room.get("plan") if room.get("plan") != null else room.get_script().get_script_constant_map().PLAN
			var ways := AStarGrid2D.new()
			ways.region = Rect2i(0, 0, rows[0].length(), rows.size()); ways.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_NEVER; ways.update()
			for y in rows.size(): for x in rows[y].length(): ways.set_point_solid(Vector2i(x, y), rows[y][x] != ".")
			for word: String in op[1].split(" "):
				if word.ends_with("s"):
					await wait(float(word))
					continue
				var parts := word.split("*")
				var goal := Vector2i(int(parts[0].get_slice(",", 0)), int(parts[0].get_slice(",", 1)))
				var best: Array = []
				var side := Vector2i.DOWN
				for s in [Vector2i.DOWN, Vector2i.UP, Vector2i.LEFT, Vector2i.RIGHT]:
					var beside: Vector2i = goal + s
					if not ways.is_in_boundsv(beside) or ways.is_point_solid(beside): continue
					var road: Array = ways.get_id_path(Vector2i(panda.position / 60), beside)
					if not road.is_empty() and (best.is_empty() or road.size() < best.size()): best = road; side = s
				for cell in best:
					var there := Vector2(cell) * 60 + Vector2(30, 30)
					var last_time := Time.get_ticks_msec() + 3000
					while panda.position.distance_to(there) > 7 and Time.get_ticks_msec() < last_time:
						var rest := there - panda.position
						var dirs := [rest.x < -4, rest.x > 4, rest.y < -4, rest.y > 4]
						for i in 4: if dirs[i] != is_down(names[i]): press(names[i], dirs[i])
						await get_tree().process_frame
					for i in 4: if is_down(names[i]): press(names[i], false)
				var turn: String = names[{Vector2i.DOWN: 2, Vector2i.UP: 3, Vector2i.LEFT: 1, Vector2i.RIGHT: 0}[side]]
				press(turn, true)
				await wait(0.07)
				press(turn, false)
				await wait(0.1)
				press(names[4], true)
				await wait(0.1)
				press(names[4], false)
				await wait(0.15)
				if parts.size() > 1:
					press(names[4], true)
					await wait(float(parts[1]))
					press(names[4], false)
		"nibble": # Steers the caterpillar with the arrow keys for so many seconds: to the flower, the berry or the leaf.
			var stop_at := Time.get_ticks_msec() + int(float(op[1]) * 1000)
			var asked := []
			while Time.get_ticks_msec() < stop_at:
				await get_tree().process_frame
				var garden_of := get_tree().current_scene
				var rosa = garden_of.rosa
				if garden_of.get("over") == true: break
				if asked == rosa.body: continue
				asked = rosa.body.duplicate()
				var goal: Vector2i = garden_of.leaf
				for special in ["berry", "flower"]: if garden_of.get(special) != null and garden_of.get(special).x >= 0: goal = garden_of.get(special)
				var came := {rosa.body[0]: rosa.body[0]}
				var open := [rosa.body[0]]
				var found := Vector2i.ZERO
				while not open.is_empty():
					var cell: Vector2i = open.pop_front()
					if cell == goal:
						while came[cell] != rosa.body[0]: cell = came[cell]
						found = cell - rosa.body[0]
						break
					for way in [Vector2i.RIGHT, Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP]:
						var to: Vector2i = cell + way
						if came.has(to) or cell == rosa.body[0] and way == -rosa.way: continue
						if not Rect2i(0, 0, 24, 13).has_point(to) or to in rosa.body: continue
						if garden_of.has_method("is_free") and not garden_of.is_free(to): continue
						if garden_of.has_method("holes") and to in garden_of.holes(): continue
						came[to] = cell
						open.append(to)
				if found != Vector2i.ZERO and found != rosa.way:
					var key_of: String = {Vector2i.RIGHT: "Right", Vector2i.DOWN: "Down", Vector2i.LEFT: "Left", Vector2i.UP: "Up"}[found]
					press(key_of, true)
					await get_tree().process_frame
					press(key_of, false)
		"prowl": # Walks as the raccoon through the museum, one word after the other: a cell such as 3,4 (~3,4 sneaks), 1.5s waits, and others are keys.
			var thief: Node2D = get_tree().current_scene.get_node("Fips")
			for word: String in op[1].split(" "):
				if "," in word:
					var soft := word.begins_with("~")
					var to_cell := word.trim_prefix("~")
					var there := Vector2(float(to_cell.get_slice(",", 0)) + 0.5, float(to_cell.get_slice(",", 1)) + 0.5) * 60
					var last_time := Time.get_ticks_msec() + 7000
					if soft: press("Shift", true)
					while thief.position.distance_to(there) > 6 and Time.get_ticks_msec() < last_time and not get_tree().paused:
						var rest := there - thief.position
						var dirs := {"Right": rest.x > 4, "Left": rest.x < -4, "Down": rest.y > 4, "Up": rest.y < -4}
						for k in dirs: if dirs[k] != is_down(k): press(k, dirs[k])
						await get_tree().process_frame
					for k in ["Right", "Left", "Down", "Up"]: if is_down(k): press(k, false)
					if soft: press("Shift", false)
				elif word.ends_with("s") and word.trim_suffix("s").is_valid_float(): await wait(float(word))
				else:
					press(word, true)
					await wait(0.06)
					press(word, false)
					await wait(0.15)
		"crowd": # Puts so many dust bunnies around Mia. The subtitle has to say so.
			for i in int(op[1]): get_tree().current_scene.get_node("Swarm").add("bunny", get_tree().current_scene.get_node("Mia").position + Vector2.from_angle(randf() * TAU) * randf_range(200, 520))
		"survive": # Dodges the dust, and gathers crumbs: seconds, and if it takes the first gift each time.
			var finish_time := Time.get_ticks_msec() + int(float(op[1]) * 1000)
			var mouse: Node2D = get_tree().current_scene.get_node("Mia")
			while Time.get_ticks_msec() < finish_time:
				if get_tree().paused:
					for k in ["Right", "Left", "Down", "Up"]: if is_down(k): press(k, false)
					if op.size() < 3: break
					await wait(1.0)
					press("Enter", true)
					await wait(0.08)
					press("Enter", false)
					await wait(0.15)
					continue
				var away := Vector2.ZERO
				for dust in get_tree().current_scene.get_node("Swarm").all:
					var off: Vector2 = mouse.position - dust.place
					if off.length() < 130.0: away += off.normalized() * (130.0 / maxf(off.length(), 12.0))
				var heap: Node = get_tree().current_scene.get_node_or_null("Crumbs")
				var aim = null
				if heap:
					for bit in heap.get_children():
						if aim == null or bit.position.distance_squared_to(mouse.position) < aim.distance_squared_to(mouse.position): aim = bit.position
				if aim != null: away += mouse.position.direction_to(aim) * 1.6
				away = away.normalized()
				var wanted := {"Right": away.x > 0.3, "Left": away.x < -0.3, "Down": away.y > 0.3, "Up": away.y < -0.3}
				for k in wanted: if wanted[k] != is_down(k): press(k, wanted[k])
				await get_tree().process_frame
			for k in ["Right", "Left", "Down", "Up"]: if is_down(k): press(k, false)
		"squirrel": # Runs to the right, jumps at walls, gaps and beetles, and climbs: seconds, and the column where it stops.
			var end_time := Time.get_ticks_msec() + int(float(op[1]) * 1000)
			var nix: CharacterBody2D = get_tree().current_scene.get_node("Nix")
			var wood: Node2D = get_tree().current_scene.get_node("Level")
			var free_at := 0
			press("Right", true)
			while Time.get_ticks_msec() < end_time and nix.position.x < float(op[2]) * 54:
				var col := int(nix.position.x / 54)
				var line := int((nix.position.y + 20) / 54)
				var hop: bool = wood.at(col + 1, line) == "#" and nix.position.x > col * 54 + 20
				var empty := true
				for y in range(line, wood.rows.size()):
					if wood.at(int((nix.position.x + 34) / 54), y) in ["#", "=", "~"]: empty = false
				hop = hop or empty or wood.at(col, line) == "~"
				for bug in get_tree().get_nodes_in_group("beetle"):
					var gap: Vector2 = bug.position - nix.position
					if gap.x > 0 and gap.x < 80 and absf(gap.y) < 40: hop = true
				var climbs: bool = nix.get("vine") != null and nix.vine > 0
				if climbs != is_down("Up"): press("Up", climbs)
				var now := Time.get_ticks_msec()
				if hop and now > free_at and (nix.is_on_floor() or (nix.get("wet") != null and nix.wet > 0)) or (nix.is_on_wall_only() and now > free_at and nix.velocity.y > 0 and not climbs):
					press("Space", false)
					await get_tree().physics_frame
					press("Space", true)
					free_at = now + (430 if nix.is_on_floor() else 260)
				elif now > free_at and is_down("Space"): press("Space", false)
				await get_tree().physics_frame
			for k in ["Right", "Up", "Space"]: if is_down(k): press(k, false)
		"lay": # Puts fruit onto the board: seven rows of seven letters, and * is a star. The subtitle has to say so.
			var names := {"a": "apple", "p": "pear", "l": "plum", "o": "orange", "b": "berry", "g": "grape", "*": "star"}
			var table: Node = get_tree().current_scene.get_node("Board")
			for y in op[1].size():
				for x in op[1][y].length():
					table.kinds[Vector2i(x, y)] = names[op[1][y][x]]
					table.pictures[Vector2i(x, y)].texture = load("res://%s.svg" % names[op[1][y][x]])
		"double": # Two fast clicks at one place
			await act(["tap", op[1]])
			var second := InputEventMouseButton.new()
			second.button_index = MOUSE_BUTTON_LEFT; second.pressed = true; second.double_click = true
			second.position = get_viewport().get_final_transform() * at; second.global_position = second.position
			Input.parse_input_event(second)
			await wait(0.08)
			button(false)
		"angler": # Fishes, one word after the other: cast:0.5 throws with this power, lure brings a fish near, hook waits for the bite, late misses it, reel and greedy pull, 1.5s waits, and others are keys.
			for word: String in op[1].split(" "):
				var lake = get_tree().current_scene
				var limit := Time.get_ticks_msec() + 16000
				var is_in := func(name: String) -> bool: return lake.State.has(name) and lake.state == lake.State[name]
				if word.begins_with("cast:"):
					press("Space", true)
					await wait(0.1)
					while lake.power < float(word.get_slice(":", 1)) and Time.get_ticks_msec() < limit: await get_tree().process_frame
					press("Space", false)
					while is_in.call("CHARGING") and Time.get_ticks_msec() < limit: await get_tree().process_frame
					while is_in.call("FLYING") and Time.get_ticks_msec() < limit: await get_tree().process_frame
				elif word == "lure":
					var near: Node2D = lake.get_node("Fishes").get_child(0)
					near.position = Vector2(lake.get_node("Bobber").position.x + 50, 385)
					near.set("shy", 0.0)
				elif word == "hook" or word == "late":
					while not is_in.call("BITE") and Time.get_ticks_msec() < limit: await get_tree().process_frame
					await wait(0.3 if word == "hook" else 1.0)
					if word == "hook":
						press("Space", true)
						await wait(0.08)
						press("Space", false)
				elif word == "reel" or word == "greedy":
					while is_in.call("PULLING") and Time.get_ticks_msec() < limit:
						var calm := sin(lake.time * 2.5) <= 0.2
						var want: bool = word == "greedy" or lake.tension < (0.55 if calm else 0.25)
						if want != is_down("Space"): press("Space", want)
						await get_tree().process_frame
					if is_down("Space"): press("Space", false)
				elif word.ends_with("s") and word.trim_suffix("s").is_valid_float(): await wait(float(word))
				else:
					press(word, true)
					await wait(0.06)
					press(word, false)
					await wait(0.15)
		"cat": # Runs over the roofs: seconds, and "lazy" does not see chimneys.
			var stop_at := Time.get_ticks_msec() + int(float(op[1]) * 1000)
			var let_go_at := 0.0
			while Time.get_ticks_msec() < stop_at and not get_tree().paused:
				var puss: CharacterBody2D = get_tree().current_scene.get_node("Cat")
				var fast_now := maxf(puss.velocity.x, 300.0)
				if is_down("Space") and puss.position.x > let_go_at: press("Space", false)
				if puss.is_on_floor() and not is_down("Space"):
					for r in get_tree().current_scene.find_children("*", "StaticBody2D", true, false):
						var rim: float = r.position.x + r.width
						if r.position.x < puss.position.x + 10 and rim > puss.position.x - 30 and rim - puss.position.x < fast_now * 0.08:
							press("Space", true)
							let_go_at = puss.position.x + fast_now * 0.5
					if op.size() < 3:
						for t in get_tree().get_nodes_in_group("chimney"):
							if t.position.x > puss.position.x and t.position.x - puss.position.x < fast_now * 0.22:
								press("Space", true)
								let_go_at = puss.position.x + fast_now * 0.1
				await get_tree().physics_frame
			if is_down("Space"): press("Space", false)
		"from": # Goes to a second of the song. What comes before is over.
			var tune = get_tree().current_scene.get_node("Song")
			if get_tree().current_scene.has_node("Notes"):
				for n in get_tree().current_scene.get_node("Notes").list: if n.time < float(op[1]): n.state = "done"
			tune.play(float(op[1]))
			tune.now = float(op[1])
		"sing": # Presses the keys of the song: for so many seconds, so many milliseconds late, and leaves out each n-th note.
			var clock = get_tree().current_scene.get_node("Song")
			var notes_node: Node = get_tree().current_scene.get_node_or_null("Notes")
			var coming: Array = notes_node.list.filter(func(n): return n.state == "coming")
			var late := float(op[2]) / 1000.0 if op.size() > 2 else 0.0
			var left_out := int(op[3]) if op.size() > 3 else 0
			var until_then := Time.get_ticks_msec() + int(float(op[1]) * 1000)
			var ups := []
			var number := 0
			while number < coming.size() and coming[number].time < clock.now - 0.05: number += 1
			while Time.get_ticks_msec() < until_then:
				# The player hears the song, and knows nothing of a correction.
				var moved = clock.get("offset")
				var heard: float = clock.now - (0.0 if moved == null else float(moved))
				while number < coming.size() and heard >= coming[number].time + late:
					var one: Dictionary = coming[number]
					number += 1
					if left_out and number % left_out == 0: continue
					press("DFJK"[one.lane], true)
					ups.append([one.time + late + maxf(one.get("length", 0.0), 0.1), "DFJK"[one.lane]])
				for up in ups.duplicate():
					if heard >= up[0]:
						press(up[1], false)
						ups.erase(up)
				await get_tree().process_frame
			for up in ups: press(up[1], false)
		"stroll": # Walks with real keys, one word after the other: 400,300 is a place for the fox, 1.5s waits, and others are keys.
			var walker: Node2D = get_tree().current_scene.get_node("Fox")
			for word: String in op[1].split(" "):
				if "," in word:
					var target := Vector2(float(word.get_slice(",", 0)), float(word.get_slice(",", 1)))
					var limit := Time.get_ticks_msec() + 7000
					while walker.position.distance_to(target) > 8 and Time.get_ticks_msec() < limit:
						var gap := target - walker.position
						var keys := {"Right": gap.x > 5, "Left": gap.x < -5, "Down": gap.y > 5, "Up": gap.y < -5}
						for k in keys: if keys[k] != is_down(k): press(k, keys[k])
						await get_tree().process_frame
					for k in ["Right", "Left", "Down", "Up"]: if is_down(k): press(k, false)
				elif word.ends_with("s") and word.trim_suffix("s").is_valid_float(): await wait(float(word))
				else:
					press(word, true)
					await wait(0.06)
					press(word, false)
					await wait(0.15)
		"rainy": # Sleeps until it rains in the morning. The subtitle has to say so.
			var rainy_farm = get_tree().current_scene
			for n in 30:
				if rainy_farm.raining: break
				rainy_farm.sleep()
				await wait(0.3)
		"set": # Changes one value of the game, such as fight.foe_health = 6. The subtitle has to say so.
			var sides: PackedStringArray = op[1].split(" = ")
			var names: PackedStringArray = sides[0].split(".")
			var owner_of = get_tree().current_scene
			for name_of in names.slice(0, -1): owner_of = owner_of.get(name_of)
			owner_of.set(names[-1], str_to_var(sides[1]))
			if get_tree().current_scene.has_method("show_fight"): get_tree().current_scene.show_fight()
		"fast": # The whole game runs this many times as fast. The subtitle has to say so.
			Engine.time_scale = float(op[1])
		"race": # Drives along the road with the arrow keys: seconds, and a key that is held in curves, such as Space.
			var track = get_tree().current_scene
			var auto: Node3D = track.get_node("Cars/Car")
			var road: Curve3D = track.get_node("Road").curve
			var until := Time.get_ticks_msec() + int(float(op[1]) * 1000)
			var held := {}
			while Time.get_ticks_msec() < until and is_instance_valid(auto):
				if auto.get("human") == false: break # After the finish, the computer drives.
				var ahead: float = road.get_closest_offset(auto.global_position) + 7.0 + auto.linear_velocity.length() * 0.5
				var aim: Vector3 = auto.to_local(road.sample_baked(fmod(ahead, road.get_baked_length()))).normalized()
				var side := aim.x if aim.z > 0.0 else signf(aim.x)
				var want := {"Up": absf(side) < 0.5 or auto.linear_velocity.length() < 6.0, "Left": side > 0.06, "Right": side < -0.06}
				if op.size() > 2: want[op[2]] = absf(side) > 0.1 and auto.linear_velocity.length() > 12.0
				for k in want: if want[k] != is_down(k):
					press(k, want[k])
					held[k] = want[k]
				await get_tree().physics_frame
			for k in held: press(k, false)
		"meet": # Lets the bear catch Moss.
			var forest = get_tree().current_scene
			for n in 80:
				if "carried" in forest.get_node("Screen/Message").text: break
				var bear: Node3D = forest.get_node("Bear")
				await hike(forest.get_node("Moss"), bear.global_position + bear.global_basis.z * 2, 0.3, false, true)
		"hike": # Walks as Moss in 3D, one word after the other: a place such as 3,-4 (^3,-4 jumps first), turn:300 turns the camera with the right mouse button, soup gathers what the recipe needs, keys, or seconds.
			for word: String in op[1].split(" "):
				var forest = get_tree().current_scene
				var moss: Node3D = forest.get_node("Moss")
				if word.begins_with("turn:"):
					at = Vector2(480, 300)
					button(true, MOUSE_BUTTON_RIGHT)
					var far := float(word.substr(5))
					for n in 40:
						var m := InputEventMouseMotion.new()
						m.position = at; m.relative = Vector2(far / 40, 0); m.button_mask = MOUSE_BUTTON_MASK_RIGHT
						Input.parse_input_event(m)
						await wait(0.025)
					button(false, MOUSE_BUTTON_RIGHT)
				elif word == "soup":
					for n in 40:
						var need := {"red": 3, "blue": 2}
						var wanted: Array = forest.get_node("Mushrooms").get_children().filter(func(one): return not one.is_queued_for_deletion() and one.position.y < 1 and forest.bag.get(one.kind, 0) < need.get(one.kind, 0))
						if wanted.is_empty(): break
						wanted.sort_custom(func(a, b): return moss.position.distance_to(a.position) < moss.position.distance_to(b.position))
						await hike(moss, wanted[0].position, 1.0)
				elif "," in word:
					var goal := Vector3(float(word.trim_prefix("^").get_slice(",", 0)), 0, float(word.get_slice(",", 1)))
					if word.begins_with("^"):
						press("Space", true)
						await wait(0.06)
						press("Space", false)
					await hike(moss, goal, 15.0, word.begins_with("^"))
				elif word.is_valid_float(): await wait(float(word))
				else:
					press(word, true)
					await wait(0.1)
					press(word, false)
					await wait(0.2)
		"hold": # keys, seconds
			for down in [true, false]:
				for k in op[1]: press(k, down)
				if down: await wait(op[2])
