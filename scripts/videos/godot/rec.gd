@tool
extends EditorPlugin
# Works the real editor with mouse and key events, for recording lesson videos.
# The steps come from a JSON file. See scripts/videos in the app's repository.
const SIZE := Vector2i(1920, 1080)
var root: Window
var at := Vector2(960, 600)
var overlay: CanvasLayer
var cursor: Polygon2D
var ring: Line2D
var began := 0
var ready_at := 0.0
var cues := []
var times := []
var out := ""
var trying := false
var icon := []
var pictures := [] # Marked places, for the written steps.
var step := 0
var last_frame := 0.0
var jobs := []
var filming := false
var shading := false
var added := false # Shift is held for a click.
var scrolled: TreeItem

## A finished job keeps its picture until somebody asks for it. So ask at once.
func let_go():
	jobs = jobs.filter(func(job):
		if not WorkerThreadPool.is_task_completed(job): return true
		WorkerThreadPool.wait_for_task_completion(job)
		return false)

## Keeps the picture that the editor just drew, about 30 times a second.
func film():
	var t := Time.get_unix_time_from_system()
	if not filming or t - last_frame < 0.031: return
	last_frame = t
	let_go()
	var im := root.get_texture().get_image()
	var file := "%s-frames/e-%.3f.jpg" % [out, t]
	# With HDR 2D the editor keeps its colors in another form.
	var linear := root.use_hdr_2d
	jobs.append(WorkerThreadPool.add_task(func():
		if linear: im.linear_to_srgb()
		im.convert(Image.FORMAT_RGB8)
		im.save_jpg(file, 0.92), true))

## Remembers a place for a picture of this step. The mouse is not there yet.
func mark(area: Rect2, label: String):
	await wait(0.2)
	area = area.grow(3)
	pictures.append({"step": step, "label": label, "t": snappedf(now(), 0.01),
		"box": [area.position.x / 1.5, area.position.y / 1.5, area.size.x / 1.5, area.size.y / 1.5]})

## A text at the end of an action is the label of its picture.
func label_of(op: Array) -> String: return op[-1] if op.size() > 2 and op[-1] is String else ""

var outsides := 0

func _enter_tree():
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--rec="): run.call_deferred(arg.substr(6))

func wait(s: float): await get_tree().create_timer(s).timeout
func now() -> float: return (Time.get_ticks_msec() - began) / 1000.0
func fail(text: String):
	printerr("REC FAIL ", text)
	shot("fail")
	EditorInterface.stop_playing_scene()
	await wait(0.5)
	get_tree().quit(3)
	await wait(5)

func shot(n: String):
	var im := root.get_texture().get_image()
	if root.use_hdr_2d: im.linear_to_srgb()
	im.convert(Image.FORMAT_RGB8)
	im.save_jpg(out + "-" + n + ".jpg", 0.85)

func make_overlay():
	overlay = CanvasLayer.new()
	overlay.layer = 9000
	ring = Line2D.new()
	ring.width = 6
	ring.default_color = Color("#ffd54a")
	ring.closed = true
	ring.joint_mode = Line2D.LINE_JOINT_ROUND
	ring.visible = false
	overlay.add_child(ring)
	cursor = Polygon2D.new()
	var shape := PackedVector2Array([Vector2(0,0),Vector2(0,32),Vector2(8,25),Vector2(13,37),Vector2(18,35),Vector2(13,23),Vector2(24,23)])
	cursor.polygon = shape
	cursor.color = Color.WHITE
	var line := Line2D.new()
	line.points = shape
	line.closed = true
	line.width = 2.5
	line.default_color = Color("#111111")
	cursor.add_child(line)
	overlay.add_child(cursor)
	root.add_child(overlay)
	cursor.position = at

func motion(to: Vector2, held := false):
	var e := InputEventMouseMotion.new()
	e.position = to; e.global_position = to; e.relative = to - at
	# A menu ignores a mouse that does not move.
	e.velocity = e.relative * 60 + Vector2(0, 1); e.screen_relative = e.relative; e.screen_velocity = e.velocity
	if held: e.button_mask = MOUSE_BUTTON_MASK_LEFT
	at = to
	cursor.position = to
	send(e)

func go(to: Vector2, held := false):
	var from := at
	var time := clampf(from.distance_to(to) / 1500.0, 0.25, 0.9)
	var start := Time.get_ticks_msec()
	while true:
		var part := minf(1.0, (Time.get_ticks_msec() - start) / 1000.0 / time)
		motion(from.lerp(to, (1.0 - cos(part * PI)) / 2.0), held)
		await get_tree().process_frame
		if part >= 1.0: break

func button(down: bool, which := MOUSE_BUTTON_LEFT, double := false):
	var e := InputEventMouseButton.new()
	e.position = at; e.global_position = at; e.button_index = which; e.pressed = down; e.double_click = double
	e.shift_pressed = added
	if down: e.button_mask = 1 << (which - 1)
	send(e)

func press(double := false):
	# This button copies its text, and the clipboard belongs to the owner of the computer.
	var below := root.gui_get_hovered_control()
	if below and below.get_class() == "EditorVersionButton":
		await fail("a click on the version of Godot"); return
	button(true); await wait(0.09); button(false)
	if double:
		await wait(0.06); button(true, MOUSE_BUTTON_LEFT, true); await wait(0.06); button(false)

## While Godot thinks, its whole picture lies so that the mouse of the computer is at the
## right place. Before Godot draws, the picture goes back, so nobody sees it.
var lensed := false
func lens(on: bool):
	if on and not get_tree().process_frame.is_connected(shift):
		get_tree().process_frame.connect(shift)
		RenderingServer.frame_pre_draw.connect(unshift)
	lensed = on
	if on: shift()
	else: unshift()

func shift():
	if lensed: root.canvas_transform = Transform2D(0, real() - at)

func unshift():
	root.canvas_transform = Transform2D.IDENTITY

func real() -> Vector2:
	return Vector2(DisplayServer.mouse_get_position() - root.position)

## Sends an event to Godot, at once if the picture lies elsewhere.
func send(e: InputEventMouse):
	if lensed:
		shift()
		e.position = real(); e.global_position = e.position
	Input.parse_input_event(e)
	if lensed: Input.flush_buffered_events()

## A click for parts of the editor that ask Windows where the mouse is. The mouse of the
## computer stays where it is. Instead, the whole picture of Godot lies there for a moment,
## and this moment is not filmed.
func touch():
	var watched := filming
	filming = false
	var real := Vector2(DisplayServer.mouse_get_position() - root.position)
	root.canvas_transform = Transform2D(0, real - at)
	var move := InputEventMouseMotion.new()
	move.position = real; move.global_position = real; move.relative = Vector2.ONE
	Input.parse_input_event(move)
	for down in [true, false]:
		var e := InputEventMouseButton.new()
		e.position = real; e.global_position = real; e.button_index = MOUSE_BUTTON_LEFT; e.pressed = down
		if down: e.button_mask = MOUSE_BUTTON_MASK_LEFT
		Input.parse_input_event(e)
	Input.flush_buffered_events()
	root.canvas_transform = Transform2D.IDENTITY
	await wait(0.15)
	filming = watched

func key(code: Key, unicode := 0, ctrl := false, shift := false):
	for down in [true, false]:
		var e := InputEventKey.new()
		e.keycode = code; e.physical_keycode = code; e.unicode = unicode if down else 0
		e.pressed = down; e.ctrl_pressed = ctrl; e.shift_pressed = shift
		Input.parse_input_event(e)
		await get_tree().process_frame

func type(text: String, pause := 0.05):
	for letter in text:
		await key(OS.find_keycode_from_string(letter.to_upper()), letter.unicode_at(0))
		await wait(pause)

# --- Finding things on the screen ---
func all(node: Node, found: Array[Node]):
	if node is Window and not node.visible and node != root: return
	if node is CanvasItem and not node.visible: return
	found.append(node)
	for child in node.get_children(true): all(child, found)

func screen(c: Control, rect: Rect2) -> Rect2:
	var place := c.get_global_transform_with_canvas() * rect
	var w := c.get_window()
	# Every dialog lies in the main window, also one that belongs to a dialog.
	if w != root: place.position += Vector2(w.position)
	return place

## The entry with this text: the first, the one after `skip` others, or the one below a parent.
func tree_item(item: TreeItem, text: String, skip := 0, under := "") -> TreeItem:
	while item:
		for col in item.get_tree().columns:
			if item.get_text(col).strip_edges() == text and item.is_visible_in_tree():
				var above := item.get_parent()
				if under != "" and (above == null or above.get_text(0).strip_edges() != under): continue
				if skip == 0: return item
				skip -= 1
		item = item.get_next_visible()
	return null

## Moves the Inspector, so that this part of it can be seen.
func reveal(c: Control, high := -1.0):
	var box: Node = c
	while box and not box is ScrollContainer: box = box.get_parent()
	# The settings of a resource lie in an inspector of their own.
	while box and box.get_parent() and box.get_parent().get_class() != "Window":
		var up: Node = box.get_parent()
		while up and not up is ScrollContainer: up = up.get_parent()
		if up == null: break
		box = up
	if box == null: return
	var view: Rect2 = box.get_global_rect()
	var top := c.global_position.y
	var tall := high if high > 0 else c.size.y
	if top < view.position.y + 4: box.scroll_vertical -= int(view.position.y - top + 60)
	elif top + tall > view.end.y - 4: box.scroll_vertical += int(top + tall - view.end.y + 160)

## Gives the place of a target on the screen, or an empty one.
func find(t: Dictionary) -> Rect2:
	var found: Array[Node] = []
	all(root, found)
	found.reverse() # Dialogs come last in the tree, and lie on top.
	for node in found:
		if not node is Control: continue
		var c: Control = node
		if t.has("menubar"):
			if not c is MenuBar: continue
			var bar: MenuBar = c
			var x := 0.0
			for i in bar.get_menu_count():
				var title := bar.get_menu_title(i)
				var wide := bar.get_theme_font("font").get_string_size(title, HORIZONTAL_ALIGNMENT_LEFT, -1, bar.get_theme_font_size("font_size")).x + 24
				if title == t.menubar: return screen(bar, Rect2(x, 0, wide, bar.size.y))
				x += wide
			continue
		if t.has("cls") and not c.is_class(t.cls): continue
		if t.has("item"):
			if not c is Tree: continue
			var item := tree_item((c as Tree).get_root(), t.item, int(t.get("nth", 0)), t.get("under", ""))
			if item == null: continue
			var area := (c as Tree).get_item_area_rect(item, 0)
			if t.has("button"):
				var col := 0
				for i in (c as Tree).columns:
					if item.get_button_count(i) > 0: col = i
				area = (c as Tree).get_item_area_rect(item, col, int(t.button))
			area.position -= (c as Tree).get_scroll()
			# A scrolled list is asked which row lies where.
			if (c as Tree).get_scroll().y > 0 or area.end.y > c.size.y - 40:
				var rows := range(4, int(c.size.y) - 24, 3).filter(func(y): return (c as Tree).get_item_at_position(Vector2(c.size.x / 2, y)) == item)
				# A part of it can lie below the names of its parents. The last ones cannot go higher.
				if rows.size() < 11 and (scrolled != item or rows.size() < 5):
					scrolled = item
					(c as Tree).scroll_to_item(item, true)
					return Rect2()
				area.position.y = rows[0]
			if t.has("button"): icon = [c, item]
			else:
				# Names that lie deep in the list begin further to the right.
				var deep := 0
				var up := item.get_parent()
				while up:
					deep += 1
					up = up.get_parent()
				if deep > 4: area.position.x += 24 * deep
				area.size.x = minf(area.size.x, 220 if deep < 5 else 120)
			return screen(c, area)
		if t.has("prop"):
			if not c is EditorProperty or (c as EditorProperty).get_edited_property() != t.prop: continue
			var inner: Array[Node] = []
			all(c, inner)
			if t.has("child"):
				inner = inner.filter(func(x): return x.is_class(t.child))
				if inner.is_empty(): continue
				c = inner[int(t.get("n", 0))]
			reveal(c)
			if t.has("part"): # A place inside, from 0 to 1.
				return screen(c, Rect2(c.size * Vector2(t.part[0], t.part[1]) - Vector2(12, 12), Vector2(24, 24)))
			return screen(c, Rect2(Vector2.ZERO, c.size))
		if t.has("section"):
			if c.get_class() != "EditorInspectorSection" : continue
			# "Light" is a section, and also a part of other names.
			if str(c.tooltip_text) != t.section and not str(c.tooltip_text).ends_with("|" + t.section) and str(c.get("label")) != t.section: continue
			reveal(c, 40)
			# Some sections have a switch at the right.
			if t.has("check"): return screen(c, Rect2(c.size.x - 72, 2, 62, 34))
			return screen(c, Rect2(0, 0, 200, 40))
		if t.has("entry"): # A line of a list, such as the pictures of a TileSet.
			if not c is ItemList: continue
			var list: ItemList = c
			var line := range(list.item_count).filter(func(i): return list.get_item_text(i) == t.entry)
			if line.is_empty(): continue
			var spot := list.get_item_rect(line[0])
			var bar := list.get_v_scroll_bar()
			if bar.visible: bar.value = spot.position.y - 8
			spot.position.y -= bar.value if bar.visible else 0.0
			return screen(c, spot.intersection(Rect2(Vector2(0, 0), c.size)))
		if t.has("text"):
			var text = c.get("text")
			if not text is String or text.strip_edges() != t.text: continue
		if t.has("tip") and not c.tooltip_text.begins_with(t.tip): continue
		if t.has("exact") and c.tooltip_text != t.tip: continue
		if t.has("hint") and str(c.get("placeholder_text")) != t.hint: continue
		if t.has("tab"):
			if not c is TabBar: continue
			var hit := -1
			for i in (c as TabBar).tab_count:
				if (c as TabBar).get_tab_title(i).begins_with(t.tab): hit = i
			if hit < 0: continue
			# New tabs move the others only when the bar is told to look again.
			c.notification(Control.NOTIFICATION_RESIZED)
			(c as TabBar).ensure_tab_visible(hit)
			# Tabs can be scrolled away, so ask what lies where.
			var over := range(2, int(c.size.x), 4).filter(func(x): return (c as TabBar).get_tab_idx_at_point(Vector2(x, c.size.y / 2)) == hit)
			if over.is_empty(): return screen(c, (c as TabBar).get_tab_rect(hit))
			return screen(c, Rect2(over[0], 0, over[-1] - over[0], c.size.y))
		if not (t.has("text") or t.has("tip") or t.has("hint") or t.has("cls")): continue
		if c.size.x < 2: continue
		if t.get("reveal", false): reveal(c)
		return screen(c, Rect2(Vector2.ZERO, c.size))
	return Rect2()

func place(t: Dictionary) -> Vector2:
	if t.has("at"): return Vector2(t.at[0], t.at[1])
	if t.has("canvas"): # A place in the 2D view, as the scene counts.
		var view := EditorInterface.get_editor_viewport_2d()
		var box: Control = view.get_parent()
		return box.global_position + view.global_canvas_transform * Vector2(t.canvas[0], t.canvas[1])
	for i in 50:
		var area := find(t)
		if area.size.x > 0:
			await wait(0.12) # The list may have moved.
			return find(t).get_center()
		await wait(0.1)
	await fail("not found " + JSON.stringify(t))
	return Vector2.ZERO

func show_ring(area: Rect2):
	area = area.grow(6)
	ring.points = PackedVector2Array([area.position, area.position + Vector2(area.size.x, 0), area.end, area.position + Vector2(0, area.size.y)])
	ring.visible = true
	ring.modulate.a = 1.0

func hide_ring():
	var fade := create_tween()
	fade.tween_property(ring, "modulate:a", 0.0, 0.25)
	fade.tween_callback(func(): ring.visible = false)

## Chooses an entry of the open menu, by moving over it like a person.
func choose(text: String):
	await wait(0.3)
	var found: Array[Node] = []
	all(root, found)
	found.reverse()
	for node in found:
		if not node is PopupMenu: continue
		var menu: PopupMenu = node
		var hit := -1
		for i in menu.item_count:
			if menu.get_item_text(i).strip_edges() == text: hit = i
		if hit < 0: continue
		# Entries are 36 high and lines 14. A menu on the way could open.
		var y := 31.0
		for i in hit: y += 14 if menu.is_item_separator(i) else 36
		await go(Vector2(menu.position) + Vector2(minf(90, menu.size.x / 2.0), y))
		await wait(0.1)
		# Some menus have a search box on top.
		for i in 40:
			if menu.get_focused_item() == hit: break
			motion(at + Vector2(0, 6))
			await wait(0.02)
		motion(at + Vector2(0, 4))
		await wait(0.05)
		if menu.get_focused_item() != hit:
			await fail("cannot reach " + text); return
		show_ring(Rect2(menu.position.x + 8, at.y - 18, menu.size.x - 16, 36))
		await wait(0.55)
		hide_ring()
		await press()
		await wait(0.3)
		return
	var open := []
	for node in found:
		if node is PopupMenu: open.append(range(node.item_count).map(func(i): return node.get_item_text(i)))
	await fail("no menu with %s, but %s" % [text, open])

func editor() -> CodeEdit:
	if shading: # The text of a shader, in the panel below.
		var found: Array[Node] = []
		all(root, found)
		for node in found:
			if node is CodeEdit and node.is_visible_in_tree() and node.text.contains("shader_type"): return node
	return EditorInterface.get_script_editor().get_current_editor().get_base_editor()

## Writes code letter by letter. The editor would add its own brackets to keys.
func code(text: String, pause := 0.035):
	var edit := editor()
	edit.grab_focus()
	for letter in text:
		edit.insert_text_at_caret(letter)
		await wait(0.12 if letter == "\n" else pause)
	edit.cancel_code_completion()

## Between two runs, no window is the first one.
func _process(_delta):
	if began > 0 and not EditorInterface.is_playing_scene() and DirAccess.dir_exists_absolute(ProjectSettings.globalize_path("res://.rec/first")):
		DirAccess.remove_absolute(ProjectSettings.globalize_path("res://.rec/first"))

var asked := 0
## Asks the first or the second window of the game to do something.
func game(op: Array, second := false):
	asked += 1
	var number := asked
	var file := ProjectSettings.globalize_path("res://.rec/ask2.json" if second else "res://.rec/ask.json")
	var done := file.replace("/ask", "/done")
	var f: FileAccess = null
	while f == null: # The game may be reading it.
		f = FileAccess.open(file, FileAccess.WRITE)
		if f == null: await wait(0.02)
	f.store_string(JSON.stringify({"n": number, "op": op}))
	f.close()
	for i in 1600:
		await wait(0.05)
		var answer := FileAccess.get_file_as_string(done) if FileAccess.file_exists(done) else ""
		if answer == str(number): return
		if answer.begins_with("broken"): await fail(answer)
		if not EditorInterface.is_playing_scene(): break
	await fail("the game did not answer")

func say(text: String, number := -1):
	if number > 0: step = number
	await wait(maxf(0.0, ready_at - now()))
	cues.append(cues.size())
	times.append(snappedf(now(), 0.01))
	if trying: return
	ready_at = now() + maxf(3.4, text.split(" ").size() * 0.36)
	await wait(0.8)

func act(op: Array):
	var what: String = op[0]
	match what:
		"say": await say(op[1], int(op[3]) if op.size() > 3 else -1)
		"wait": await wait(op[1])
		"read": await wait(maxf(0.0, ready_at - now()))
		"shot": shot(op[1])
		"scene": EditorInterface.open_scene_from_path("res://" + op[1])
		"move": await go(await place(op[1]))
		"show":
			await place(op[1])
			if label_of(op): await mark(find(op[1]), label_of(op))
			show_ring(find(op[1]))
			var spot := find(op[1])
			# On a setting, a help text would open where the real mouse is.
			await go(spot.position + Vector2(-24, spot.size.y / 2) if op[1].has("prop") else spot.get_center())
			await wait(op[2] if op.size() > 2 and not op[2] is String else 1.2)
			hide_ring()
		"touch":
			await go(await place(op[1]))
			await wait(0.4)
			await touch()
			await wait(0.35)
		"click", "double":
			var to := await place(op[1])
			if label_of(op): await mark(find(op[1]), label_of(op))
			await go(to)
			if not op[1].has("at") and not op[1].has("canvas"): show_ring(find(op[1]))
			await wait(0.4)
			hide_ring()
			added = op[1].get("shift", false)
			await press(what == "double")
			added = false
			if op[1].has("button"):
				# A list asks Windows where the mouse is, and that is not here. So
				# send the signal that a click on this icon gives.
				var item: TreeItem = icon[1]
				var col := 0
				for i in icon[0].columns:
					if item.get_button_count(i) > 0: col = i
				icon[0].button_clicked.emit(item, col, item.get_button_id(col, int(op[1].button)), MOUSE_BUTTON_LEFT)
			await wait(0.35)
		"unfold": # A section, and a setting in it that shows whether it is open.
			if find({"prop": op[2]}).size.x < 1:
				await act(["click", {"section": op[1]}])
				await wait(0.3)
		"free": # Releases the chain beside numbers.
			if find({"prop": op[1], "child": "TextureButton"}).size.x < 1: return
			var link := await place({"prop": op[1], "child": "TextureButton"})
			var chain: BaseButton = null
			var found: Array[Node] = []
			all(root, found)
			for n in found:
				if n is TextureButton and n.get_parent_control() and screen(n, Rect2(Vector2.ZERO, n.size)).has_point(link): chain = n
			if chain and chain.button_pressed: await act(["click", {"prop": op[1], "child": "TextureButton"}])
		"menu": await choose(op[1])
		"code": await code(op[1])
		"quick": await code(op[1], 0.012) # Long lines, such as the map of a level.
		"shader": shading = op[1]
		"erase": # What is selected.
			editor().delete_selection()
			await wait(0.4)
		"line": # Marks lines of the script, counted from 1.
			var edit := editor()
			var end_line: int = int(op[2]) - 1 if op.size() > 2 and not op[2] is String else int(op[1]) - 1
			if edit.get_last_full_visible_line() < end_line or edit.get_first_visible_line() > int(op[1]) - 1:
				edit.set_line_as_center_visible(end_line)
				await wait(0.5)
			var first := edit.get_rect_at_line_column(int(op[1]) - 1, 0)
			var final := edit.get_rect_at_line_column(end_line, 0)
			var wide := 200.0
			for i in range(int(op[1]) - 1, end_line + 1):
				wide = maxf(wide, edit.get_rect_at_line_column(i, edit.get_line(i).length()).end.x - first.position.x + 8)
			var area := screen(edit, Rect2(first.position.x, first.position.y, wide, final.end.y - first.position.y))
			if label_of(op): await mark(area, label_of(op))
			show_ring(area)
			await wait(1.6)
			hide_ring()
		"caret": # line from 1, column (-1 is the end)
			var edit := editor()
			edit.grab_focus()
			edit.set_caret_line(int(op[1]) - 1)
			edit.set_caret_column(int(op[2]) if op[2] >= 0 else edit.get_line(int(op[1]) - 1).length())
			await wait(0.3)
		"mark": # Selects from line and column to line and column.
			var edit := editor()
			if op[1] is String: # Selects this text.
				var hit := edit.search(op[1], TextEdit.SEARCH_MATCH_CASE, 0, 0)
				if hit.x < 0:
					await fail("no code " + op[1]); return
				edit.select(hit.y, hit.x, hit.y, hit.x + op[1].length())
				await wait(0.6)
				return
			edit.select(int(op[1]) - 1, int(op[2]) if op[2] >= 0 else edit.get_line(int(op[1]) - 1).length(), int(op[3]) - 1, int(op[4]) if op[4] >= 0 else edit.get_line(int(op[3]) - 1).length())
			await wait(0.6)
		"plain": hide_ring()
		"outside": # The finished game runs outside of Godot. outside.mjs starts and films it.
			outsides += 1
			var ask := FileAccess.open("res://.rec/outside.json", FileAccess.WRITE)
			ask.store_string(JSON.stringify({"n": outsides, "op": op.slice(1)}))
			ask.close()
			while FileAccess.get_file_as_string("res://.rec/outside.done") != str(outsides):
				await wait(0.1)
			await wait(0.4)
		"output": # The panel below, where print writes.
			if find({"cls": "EditorLog"}).size.y < 60: await act(["click", {"tab": "Output"}])
			if op.size() > 1: await act(["show", {"cls": "EditorLog"}] + op.slice(1))
		"game": await game(op.slice(1))
		"game2": await game(op.slice(1), true)
		"both": # What the first and the second window do at the same time.
			var other := [false]
			var work := func():
				await game(op[2], true)
				other[0] = true
			work.call()
			await game(op[1])
			while not other[0]: await wait(0.05)
		"lock": # Only one try at a time may use the port of the game.
			while trying and DirAccess.make_dir_absolute(out.get_base_dir() + "/netlock") != OK: await wait(0.2)
		"unlock":
			if trying: DirAccess.remove_absolute(out.get_base_dir() + "/netlock")
		"stopped":
			while EditorInterface.is_playing_scene(): await wait(0.1)
		"type": await type(op[1])
		"key":
			var parts: PackedStringArray = op[1].split("+")
			await key(OS.find_keycode_from_string(parts[-1]), 0, "Ctrl" in parts, "Shift" in parts)
			await wait(0.3)
		"drag", "sweep": # Sweeping only holds the button, for example to paint.
			await go(await place(op[1]))
			await wait(0.2)
			button(true)
			await wait(0.15)
			await go(await place(op[2]), true)
			await wait(0.3)
			button(false)
			await wait(0.4)
			# The 2D view asks Windows where the mouse is, and that is not here.
			if what == "drag" and op[2].has("canvas"):
				for made in EditorInterface.get_selection().get_selected_nodes():
					made.position = Vector2(op[2].canvas[0], op[2].canvas[1])
		"paint": # With the button held through all places, for editors that ask Windows.
			await go(await place(op[1]))
			await wait(0.2)
			lens(true)
			button(true)
			await wait(0.15)
			for to in op.slice(2): await go(await place(to), true)
			await wait(0.3)
			button(false)
			await wait(0.1)
			lens(false)
			await wait(0.4)
		"dump":
			var found: Array[Node] = []
			all(root, found)
			var f := FileAccess.open(out + "-dump.txt", FileAccess.WRITE)
			for n in found:
				if n is Control and (n.get("text") or n.tooltip_text or n is Tree or n is EditorProperty or n is TabBar):
					f.store_line("%s | %s | %s | %s | %s" % [n.get_class(), str(n.get("text")).left(50).c_escape(), n.tooltip_text.left(60).c_escape(), n.get_edited_property() if n is EditorProperty else "", screen(n, Rect2(Vector2.ZERO, n.size))])
				elif n is Window: f.store_line("WINDOW %s %s %s" % [n.get_class(), n.title, Rect2(n.position, n.size)])
		_: await fail("unknown " + what)

func run(file: String):
	root = get_tree().root
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(file))
	out = data.out
	trying = not data.record
	root.mode = Window.MODE_WINDOWED
	root.borderless = true
	root.size = SIZE
	# Beside all screens. Godot draws there too, and nobody is disturbed.
	root.position = Vector2i(12000, 100)
	DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_MOUSE_PASSTHROUGH, true)
	make_overlay()
	await wait(5)
	for op in data.get("before", []): await act(op)
	if not trying:
		RenderingServer.frame_post_draw.connect(film)
		filming = true
		await wait(0.3)
	began = Time.get_ticks_msec()
	var start := Time.get_unix_time_from_system()
	for op in data.steps: await act(op)
	await wait(maxf(0.8, ready_at - now() + 0.5))
	var seconds := snappedf(now(), 0.01)
	filming = false
	if trying: shot("last")
	for job in jobs: WorkerThreadPool.wait_for_task_completion(job)
	var end := FileAccess.open(out + ".json", FileAccess.WRITE)
	end.store_string(JSON.stringify({"seconds": seconds, "began": start, "times": times, "pictures": pictures}, "  "))
	end.close()
	EditorInterface.stop_playing_scene()
	await wait(0.5)
	get_tree().quit()
