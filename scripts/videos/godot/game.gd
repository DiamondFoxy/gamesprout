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
	# What the game before this one was asked.
	if FileAccess.file_exists(ask):
		last = int(read_ask().get("n", 0))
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
		done.store_string(str(last))
		done.close()

## The editor may still be writing it. parse_string would report that as an error.
func read_ask() -> Dictionary:
	var json := JSON.new()
	if json.parse(FileAccess.get_file_as_string(ask)) != OK: return {}
	return json.data if json.data is Dictionary else {}

## Keeps the picture that the game just drew, about 30 times a second.
func film():
	var t := Time.get_unix_time_from_system()
	if t - last_frame < 0.031: return
	last_frame = t
	var im := get_window().get_texture().get_image()
	var file := "%s/%s-%.3f.jpg" % [folder, letter, t]
	var linear := get_viewport().use_hdr_2d
	WorkerThreadPool.add_task(func():
		if linear: im.linear_to_srgb()
		im.convert(Image.FORMAT_RGB8)
		im.save_jpg(file, 0.92))

## Keeps what the game plays, with the time of its first sample in the name.
func _process(_delta):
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

func act(op: Array):
	match op[0]:
		"shot":
			await RenderingServer.frame_post_draw
			var im := get_viewport().get_texture().get_image()
			if get_viewport().use_hdr_2d: im.linear_to_srgb()
			im.convert(Image.FORMAT_RGB8)
			im.save_jpg(op[1], 0.9)
		"tap", "slide": # A slider is clicked at a part of its length, from 0 to 1.
			var target: Control = get_tree().current_scene.get_node(op[1])
			cursor.visible = true
			var to := target.get_global_rect().get_center()
			if op[0] == "slide": to.x = target.get_global_rect().position.x + target.size.x * float(op[2])
			var move := create_tween()
			move.tween_property(cursor, "position", to, 0.6 if at.distance_to(to) > 5 else 0.05).set_trans(Tween.TRANS_SINE)
			await move.finished
			at = to
			var m := InputEventMouseMotion.new()
			# Events count in pixels of the window.
			var real := get_viewport().get_final_transform() * at
			m.position = real; m.global_position = real
			Input.parse_input_event(m)
			for down in [true, false]:
				var e := InputEventMouseButton.new()
				e.position = real; e.global_position = real; e.button_index = MOUSE_BUTTON_LEFT; e.pressed = down
				Input.parse_input_event(e)
				await wait(0.12)
		"write": # Clicks a field, and writes into it.
			await act(["tap", op[1]])
			for sign in op[2]:
				var e := InputEventKey.new()
				e.keycode = OS.find_keycode_from_string(sign.to_upper()); e.unicode = sign.unicode_at(0); e.pressed = true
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
		"hold": # keys, seconds
			for down in [true, false]:
				for k in op[1]: press(k, down)
				if down: await wait(op[2])
