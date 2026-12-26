extends CanvasLayer
# Uses the running game with real input events, when rec.gd asks for it.
var at := Vector2(480, 500)
var cursor: Polygon2D
var last := 0
var ask := ""

func _ready():
	ask = ProjectSettings.globalize_path("res://.rec/ask.json")
	layer = 100
	get_window().position = DisplayServer.screen_get_position(DisplayServer.get_primary_screen()) + Vector2i(480, 300)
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
	come_to_front()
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

## Windows can open the game behind the editor.
func come_to_front():
	for pause in [0.1, 0.4, 0.8]:
		await wait(pause)
		get_window().always_on_top = false
		get_window().always_on_top = true

func wait(s: float): await get_tree().create_timer(s).timeout
func act(op: Array):
	match op[0]:
		"shot":
			await RenderingServer.frame_post_draw
			var im := get_viewport().get_texture().get_image()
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
		"hold": # keys, seconds
			for down in [true, false]:
				for k in op[1]:
					var e := InputEventKey.new()
					e.keycode = OS.find_keycode_from_string(k); e.physical_keycode = e.keycode; e.pressed = down
					Input.parse_input_event(e)
				if down: await wait(op[2])
