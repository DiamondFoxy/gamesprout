extends CanvasLayer
# Uses the running game with real input events, when rec.gd asks for it.
var at := Vector2(480, 500)
var cursor: Polygon2D
var last := 0
var ask := ""
var folder := ""
var last_frame := 0.0

func _ready():
	ask = ProjectSettings.globalize_path("res://.rec/ask.json")
	layer = 100
	# Beside all screens, like the editor. The recorder puts both together.
	get_window().position = Vector2i(14000, 300)
	process_mode = Node.PROCESS_MODE_ALWAYS
	if FileAccess.file_exists("res://.rec/film.txt"):
		folder = FileAccess.get_file_as_string("res://.rec/film.txt")
		RenderingServer.frame_post_draw.connect(film)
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
		last = int(JSON.parse_string(FileAccess.get_file_as_string(ask)).n)
	while true:
		await get_tree().create_timer(0.05).timeout
		if not FileAccess.file_exists(ask): continue
		var data = JSON.parse_string(FileAccess.get_file_as_string(ask))
		if data == null or int(data.n) == last: continue
		last = int(data.n)
		await act(data.op)
		var done: FileAccess = null
		while done == null: # The editor may be reading it.
			done = FileAccess.open(ask.replace("ask", "done"), FileAccess.WRITE)
			if done == null: await wait(0.02)
		done.store_string(str(last))
		done.close()

## Keeps the picture that the game just drew, about 30 times a second.
func film():
	var t := Time.get_unix_time_from_system()
	if t - last_frame < 0.031: return
	last_frame = t
	var im := get_window().get_texture().get_image()
	var file := "%s/g-%.3f.jpg" % [folder, t]
	var linear := get_viewport().use_hdr_2d
	WorkerThreadPool.add_task(func():
		if linear: im.linear_to_srgb()
		im.convert(Image.FORMAT_RGB8)
		im.save_jpg(file, 0.92))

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
		"tap":
			var target: Control = get_tree().current_scene.get_node(op[1])
			cursor.visible = true
			var to := target.get_global_rect().get_center()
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
		"chase": # Walks to all children of a node, for so many seconds.
			var end := Time.get_ticks_msec() + int(op[2]) * 1000
			var player: Node2D = get_tree().current_scene.get_node("Player")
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
		"hold": # keys, seconds
			for down in [true, false]:
				for k in op[1]: press(k, down)
				if down: await wait(op[2])
