// The projects of the course Match Three in Godot: a hedgehog sells fruit at a market. Three of the
// same kind in a row go into its baskets. Each task adds one part of the game.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#33291f" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const leaf =
  '<path d="M32 14q4-12 16-10-2 12-16 10z" fill="#6bb04f" ' + dark + "/>";
const fruit = (body) => svg(64, 64, body);
export const pictures = {
  "market.svg": svg(
    960,
    540,
    `<rect width="960" height="540" fill="#f3dfb4"/>` +
      Array.from(
        { length: 12 },
        (_, n) =>
          `<path d="M${n * 80} 0h80v44q-40 34-80 0z" fill="${n % 2 ? "#fdf6e4" : "#d9574a"}" ${dark}/>`,
      ).join("") +
      `<rect x="404" y="88" width="432" height="432" rx="18" fill="#b98955" ${dark}/><rect x="416" y="100" width="408" height="408" rx="10" fill="#e7cb97"/>` +
      `<path d="M0 500h380" stroke="#c9a66a" stroke-width="6"/>`,
  ),
  "apple.svg": fruit(
    `<path d="M32 18Q12 8 8 30q0 26 24 30 24-4 24-30Q52 8 32 18z" fill="#e0443e" ${dark}/>${leaf}`,
  ),
  "pear.svg": fruit(
    `<path d="M32 12q-10 2-11 15-14 10-11 21 4 12 22 12t22-12q3-11-11-21Q42 14 32 12z" fill="#b9cf3f" ${dark}/>${leaf}`,
  ),
  "plum.svg": fruit(
    `<ellipse cx="32" cy="37" rx="23" ry="22" fill="#6d4a9e" ${dark}/><path d="M32 16q-7 20 0 42" fill="none" ${dark}/>${leaf}`,
  ),
  "orange.svg": fruit(
    `<circle cx="32" cy="36" r="24" fill="#f29a2e" ${dark}/><path d="M20 30h1M30 44h1M42 34h1M24 46h1M40 48h1" ${dark}/>${leaf}`,
  ),
  "berry.svg": fruit(
    `<path d="M8 24q24-14 48 0 2 24-24 36Q6 48 8 24z" fill="#ef5f86" ${dark}/><path d="M14 20l8 8 10-8 10 8 8-8q-18-12-36 0z" fill="#6bb04f" ${dark}/><path d="M22 38h1M34 42h1M42 36h1M30 52h1" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  ),
  "grape.svg": fruit(
    [
      [18, 26],
      [32, 24],
      [46, 26],
      [25, 38],
      [39, 38],
      [32, 50],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="9" fill="#3f8f8a" ${dark}/>`,
      )
      .join("") + leaf,
  ),
  "star.svg": fruit(
    `<path d="M32 4l8 18 20 2-15 13 5 20-18-11-18 11 5-20L4 24l20-2z" fill="#fff3b0" ${dark}/>`,
  ),
  "hedgehog.svg": svg(
    180,
    150,
    `<path d="M20 130Q0 60 60 30q20-16 50-8 40 10 46 60l4 48z" fill="#7a5a44" ${dark}/>` +
      Array.from(
        { length: 11 },
        (_, n) =>
          `<path d="M${26 + n * 11} ${92 - Math.sin(n / 3.4) * 58}l-9-14" ${dark}/>`,
      ).join("") +
      `<path d="M96 70q50-14 74 30 6 14-8 18-16 14-66 12z" fill="#f0d6b0" ${dark}/><circle cx="168" cy="104" r="7" fill="#33291f"/><circle cx="128" cy="90" r="4" fill="#33291f"/><path d="M134 112q10 6 18 0" fill="none" ${dark}/>`,
  ),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.2, 0.16, 0.12, 1)",
  "theme_override_constants/outline_size = 8",
];
const own = {
  cloth:
    '[sub_resource type="StyleBoxFlat" id="cloth"]\nbg_color = Color(0.85, 0.34, 0.29, 0.96)\n' +
    ["top_left", "top_right", "bottom_right", "bottom_left"]
      .map((corner) => `corner_radius_${corner} = 18`)
      .join("\n"),
};
const middle = "horizontal_alignment = 1\nvertical_alignment = 1";

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const clean = from("1-s2");
  const pick = from("2-s1");
  const swap = from("2-s2");
  const find = from("3-s1");
  const refuse = from("3-s2");
  const vanish = from("4-s1");
  const fall = from("4-s2");
  const chain = from("5-s1");
  const points = from("5-s2");
  const star = from("6-s1");
  const boom = from("6-s2");
  const stuck = from("7-s1");
  const hint = from("7-s2");
  const order = from("8-s1");
  const levels = from("8-s2");

  const board = text(
    "extends Node2D",
    "# The board: " +
      (fall
        ? "what lies where, what goes, and what falls."
        : "what lies where."),
    "",
    points && "signal cleared(kind, count, chain)",
    order && "signal moved",
    (points || order) && "",
    "const SIZE := 7",
    "const CELL := 58.0",
    'const KINDS := ["apple", "pear", "plum", "orange", "berry", "grape"]',
    swap &&
      "const SIDES := [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]",
    "",
    "var kinds := {} # What lies on each cell",
    "var pictures := {} # And its picture",
    pick && "var chosen = null # A cell, or nothing",
    swap && "var busy := false",
    hint && "var idle := 0.0",
    levels && "var colors := KINDS.size()",
    "",
    "func _ready():",
    levels ? "	pass # Main fills it" : "	fill()",
    "",
    "func place_of(cell: Vector2i) -> Vector2:",
    "	return (Vector2(cell) + Vector2(0.5, 0.5)) * CELL",
    "",
    "func add(cell: Vector2i, kind: String) -> Sprite2D:",
    "	var picture := Sprite2D.new()",
    '	picture.texture = load("res://%s.svg" % kind)',
    "	picture.scale = Vector2(0.78, 0.78)",
    "	picture.position = place_of(cell)",
    "	add_child(picture)",
    "	kinds[cell] = kind",
    "	pictures[cell] = picture",
    "	return picture",
    "",
    "func fill():",
    (stuck || levels) && [
      "	for picture in pictures.values():",
      "		picture.queue_free()",
      "	kinds.clear()",
      "	pictures.clear()",
    ],
    "	for y in SIZE:",
    "		for x in SIZE:",
    levels
      ? "			var kind: String = KINDS[randi() % colors]"
      : "			var kind: String = KINDS.pick_random()",
    clean && [
      "			# No three in a row at the start",
      "			while makes_row(Vector2i(x, y), kind):",
      levels ? "				kind = KINDS[randi() % colors]" : "				kind = KINDS.pick_random()",
    ],
    "			add(Vector2i(x, y), kind)",
    stuck && ["	if best_move().is_empty():", "		fill()"],
    clean && [
      "",
      "func makes_row(cell: Vector2i, kind: String) -> bool:",
      "	for side in [Vector2i.LEFT, Vector2i.UP]:",
      "		if kinds.get(cell + side) == kind and kinds.get(cell + side * 2) == kind:",
      "			return true",
      "	return false",
    ],
    hint && [
      "",
      "func _process(delta):",
      "	idle += delta",
      "	if idle > 6.0 and not busy:",
      "		idle = 3.0",
      "		for cell in best_move():",
      "			var shake := create_tween()",
      '			shake.tween_property(pictures[cell], "rotation", 0.25, 0.1)',
      '			shake.tween_property(pictures[cell], "rotation", -0.25, 0.2)',
      '			shake.tween_property(pictures[cell], "rotation", 0.0, 0.1)',
    ],
    pick && [
      "",
      "func _unhandled_input(event):",
      swap && ["	if busy:", "		return"],
      "	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:",
      "		var cell := Vector2i((to_local(event.position) / CELL).floor())",
      hint && "		idle = 0.0",
      "		if kinds.has(cell):",
      "			choose(cell)",
      "",
      "func choose(cell: Vector2i):",
      swap && [
        "	if chosen != null and cell - chosen in SIDES:",
        "		var other: Vector2i = chosen",
        "		mark(null)",
        "		try_swap(other, cell)",
        "		return",
      ],
      "	mark(null if cell == chosen else cell)",
      "",
      "func mark(cell):",
      "	if chosen != null and pictures.has(chosen):",
      "		pictures[chosen].scale = Vector2(0.78, 0.78)",
      "	chosen = cell",
      "	if chosen != null:",
      "		pictures[chosen].scale = Vector2(0.95, 0.95)",
    ],
    swap && [
      "",
      "func try_swap(a: Vector2i, b: Vector2i):",
      "	busy = true",
      star && [
        '	var stars := [a, b].filter(func(cell): return kinds[cell] == "star")',
      ],
      "	await swap(a, b)",
      star && [
        "	if stars:",
        boom ? "		await use_star(a, b)" : "		await use_star(a, b)",
        order && "		moved.emit()",
        "		busy = false",
        "		return",
      ],
      find &&
        !refuse && [
          "	for cell in find_rows(): # Show them",
          "		pictures[cell].modulate = Color(1.6, 1.6, 1.2)",
        ],
      refuse && [
        "	if find_rows().is_empty():",
        "		await swap(a, b) # It brings nothing, so back again",
        "		busy = false",
        "		return",
      ],
      order && "	moved.emit()",
      vanish && (chain ? "	await settle()" : "	await clear(find_rows())"),
      !chain && fall && ["	await drop()"],
      "	busy = false",
      "",
      "func swap(a: Vector2i, b: Vector2i):",
      "	var kind: String = kinds[a]",
      "	kinds[a] = kinds[b]",
      "	kinds[b] = kind",
      "	var picture: Sprite2D = pictures[a]",
      "	pictures[a] = pictures[b]",
      "	pictures[b] = picture",
      "	var move := create_tween().set_parallel()",
      '	move.tween_property(pictures[a], "position", place_of(a), 0.18)',
      '	move.tween_property(pictures[b], "position", place_of(b), 0.18)',
      "	await move.finished",
    ],
    find && [
      "",
      "func find_rows() -> Array:",
      "	# All cells that belong to three or more of the same kind",
      "	var found := {}",
      "	for cell in kinds:",
      star && ['		if kinds[cell] == "star":', "			continue"],
      "		for side in [Vector2i.RIGHT, Vector2i.DOWN]:",
      "			if kinds.get(cell + side) == kinds[cell] and kinds.get(cell + side * 2) == kinds[cell]:",
      "				for i in 3:",
      "					found[cell + side * i] = true",
      "	return found.keys()",
    ],
    vanish && [
      "",
      "func clear(cells: Array):",
      "	var away := create_tween().set_parallel()",
      "	for cell in cells:",
      '		away.tween_property(pictures[cell], "scale", Vector2.ZERO, 0.2)',
      "	if cells:",
      "		await away.finished",
      "	for cell in cells:",
      "		pictures[cell].queue_free()",
      "		pictures.erase(cell)",
      "		kinds.erase(cell)",
    ],
    fall && [
      "",
      "func drop():",
      "	var down := create_tween().set_parallel()",
      "	for x in SIZE:",
      "		var hole := SIZE - 1 # The lowest empty cell of this column",
      "		for y in range(SIZE - 1, -1, -1):",
      "			var cell := Vector2i(x, y)",
      "			if kinds.has(cell):",
      "				if y != hole:",
      "					var goal := Vector2i(x, hole)",
      "					kinds[goal] = kinds[cell]",
      "					pictures[goal] = pictures[cell]",
      "					kinds.erase(cell)",
      "					pictures.erase(cell)",
      '					down.tween_property(pictures[goal], "position", place_of(goal), 0.1 * (hole - y)).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)',
      "				hole -= 1",
      "		# New ones come from above.",
      "		for y in range(hole, -1, -1):",
      levels
        ? "			var picture := add(Vector2i(x, y), KINDS[randi() % colors])"
        : "			var picture := add(Vector2i(x, y), KINDS.pick_random())",
      "			picture.position.y -= CELL * (hole + 1)",
      '			down.tween_property(picture, "position", place_of(Vector2i(x, y)), 0.1 * (hole + 1)).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)',
      "	down.tween_interval(0.05)",
      "	await down.finished",
    ],
    chain && [
      "",
      "func settle():",
      "	# What falls may make new rows, and these fall again.",
      "	var chain := 1",
      "	var rows := find_rows()",
      "	while rows:",
      points && "		report(rows, chain)",
      star && "		var place = star_place(rows)",
      "		await clear(rows)",
      star && ["		if place != null:", '			add(place, "star")'],
      "		await drop()",
      "		chain += 1",
      "		rows = find_rows()",
      stuck && ["	if best_move().is_empty():", "		fill()"],
    ],
    points && [
      "",
      "func report(cells: Array, chain: int):",
      "	var counts := {}",
      "	for cell in cells:",
      "		counts[kinds[cell]] = counts.get(kinds[cell], 0) + 1",
      "	for kind in counts:",
      "		cleared.emit(kind, counts[kind], chain)",
    ],
    star && [
      "",
      "func star_place(cells: Array):",
      "	# Four in one line leave a star behind.",
      "	for cell in cells:",
      "		for side in [Vector2i.RIGHT, Vector2i.DOWN]:",
      "			if range(4).all(func(i): return kinds.get(cell + side * i) == kinds[cell]):",
      "				return cell + side",
      "	return null",
      "",
      "func use_star(a: Vector2i, b: Vector2i):",
      "	# It takes all of the kind that it was swapped with.",
      '	var kind: String = kinds[b] if kinds[a] == "star" else kinds[a]',
      "	var cells := kinds.keys().filter(func(cell): return kinds[cell] == kind)",
      "	for cell in [a, b]:",
      '		if kinds[cell] == "star" and not cell in cells:',
      "			cells.append(cell)",
      boom && [
        "	for cell in cells:",
        "		var picture: Sprite2D = pictures[cell]",
        "		picture.z_index = 1",
        '		create_tween().tween_property(picture, "scale", Vector2(1.2, 1.2), 0.25)',
        "		await get_tree().create_timer(0.04).timeout",
      ],
      "	report(cells, 1)",
      "	await clear(cells)",
      "	await drop()",
      "	await settle()",
    ],
    stuck && [
      "",
      "func best_move() -> Array:",
      "	# Tries all swaps in the head, and gives the one that clears the most.",
      "	var best := []",
      "	var most := 0",
      "	for cell in kinds:",
      "		for side in [Vector2i.RIGHT, Vector2i.DOWN]:",
      "			if not kinds.has(cell + side):",
      "				continue",
      '			if kinds[cell] == "star" or kinds[cell + side] == "star":',
      "				return [cell, cell + side]",
      "			exchange(cell, cell + side)",
      "			var count := find_rows().size()",
      "			exchange(cell, cell + side)",
      "			if count > most:",
      "				most = count",
      "				best = [cell, cell + side]",
      "	return best",
      "",
      "func exchange(a: Vector2i, b: Vector2i):",
      "	var kind: String = kinds[a]",
      "	kinds[a] = kinds[b]",
      "	kinds[b] = kind",
    ],
  );
  const main = text(
    "extends Node2D",
    "# The market: points" +
      (order ? ", orders" : "") +
      (levels ? " and days." : "."),
    "",
    levels && [
      "const DAYS := [",
      '	{"colors": 4, "moves": 12, "order": {"apple": 15, "pear": 15}},',
      '	{"colors": 5, "moves": 14, "order": {"plum": 18, "orange": 18}},',
      '	{"colors": 6, "moves": 18, "order": {"berry": 15, "grape": 15, "apple": 12}},',
      "]",
      "",
    ],
    "var score := 0",
    order &&
      !levels && ["var moves := 15", 'var order := {"apple": 9, "pear": 9}'],
    levels && ["var day := 0", "var moves := 0", "var order := {}"],
    "",
    "func _ready():",
    "	$Board.cleared.connect(count)",
    order && "	$Board.moved.connect(one_less)",
    levels ? "	begin(0)" : order && "	show_all()",
    levels && [
      "",
      "func begin(number: int):",
      "	day = number",
      "	moves = DAYS[day].moves",
      "	order = DAYS[day].order.duplicate()",
      "	$Board.colors = DAYS[day].colors",
      "	$Board.fill()",
      "	show_all()",
    ],
    "",
    "func count(kind: String, number: int, chain: int):",
    "	score += number * 10 * chain",
    "	$Screen/Score.text = str(score)",
    "	if chain > 1:",
    '		$Screen/Chain.text = "x%d" % chain',
    "		$Screen/Chain.modulate.a = 1.0",
    '		create_tween().tween_property($Screen/Chain, "modulate:a", 0.0, 1.0)',
    order && [
      "	if order.has(kind):",
      "		order[kind] = maxi(order[kind] - number, 0)",
      "	show_all()",
    ],
    order && [
      "",
      "func one_less():",
      "	moves -= 1",
      "	show_all()",
      "",
      "func show_all():",
      levels
        ? '	$Screen/Moves.text = "Day %d: %d moves" % [day + 1, moves]'
        : '	$Screen/Moves.text = "%d moves" % moves',
      "	var i := 0",
      "	for line in $Screen/Order.get_children():",
      "		line.visible = i < order.size()",
      "		if line.visible:",
      "			var kind: String = order.keys()[i]",
      '			line.get_node("Picture").texture = load("res://%s.svg" % kind)',
      '			line.get_node("Count").text = str(order[kind]) if order[kind] > 0 else "ok"',
      "		i += 1",
      "",
      "func _process(_delta):",
      levels
        ? "	if $Board.busy or $Screen/End.visible or order.is_empty():"
        : "	if $Board.busy or $Screen/End.visible:",
      "		return",
      "	if order.values().max() == 0:",
      levels
        ? [
            '		show_end("All done!\\nEnter: next day" if day + 1 < DAYS.size() else "The market is sold out!\\n%d points" % score)',
          ]
        : ['		show_end("All done!")'],
      "	elif moves <= 0:",
      levels
        ? '		show_end("No moves left.\\nEnter: try again")'
        : '		show_end("No moves left.")',
      "",
      "func show_end(words: String):",
      "	$Screen/End.text = words",
      "	$Screen/End.show()",
      "	$Board.busy = true",
    ],
    levels && [
      "",
      "func _unhandled_key_input(event):",
      "	if $Screen/End.visible and event.pressed and event.keycode == KEY_ENTER:",
      "		$Screen/End.hide()",
      "		$Board.busy = false",
      "		if order.values().max() > 0:",
      "			begin(day)",
      "		else:",
      "			begin((day + 1) % DAYS.size())",
    ],
  );
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      points && script("main.gd"),
      node("Market", "TextureRect", [
        box(0, 0, 960, 540),
        "mouse_filter = 2",
        "z_index = -5",
        `texture = ${ref("market.svg")}`,
      ]),
      node("Hedgehog", "Sprite2D", [
        "position = Vector2(180, 428)",
        `texture = ${ref("hedgehog.svg")}`,
      ]),
      node("Board", "Node2D", [
        from("1-s1") && script("board.gd"),
        "position = Vector2(417, 101)",
      ]),
      given("5-s2") &&
        node(
          "Screen",
          "CanvasLayer",
          [],
          label("Score", [30, 90, 300, 60], 46, "0", outline),
          label(
            "Chain",
            [200, 90, 140, 60],
            46,
            "",
            outline,
            "theme_override_colors/font_color = Color(1, 0.8, 0.3, 1)",
          ),
          given("8-s1") && label("Moves", [30, 150, 340, 40], 26, "", outline),
          given("8-s1") &&
            node(
              "Order",
              "HBoxContainer",
              [
                box(30, 200, 340, 80),
                "theme_override_constants/separation = 20",
              ],
              [1, 2, 3].map((n) =>
                node(
                  "Line" + n,
                  "VBoxContainer",
                  "visible = false",
                  node("Picture", "TextureRect", [
                    "custom_minimum_size = Vector2(48, 48)",
                    "expand_mode = 1",
                    "stretch_mode = 5",
                  ]),
                  label("Count", [0, 0, 48, 26], 22, "", middle, outline),
                ),
              ),
            ),
          given("8-s1") &&
            label(
              "End",
              [440, 210, 360, 170],
              30,
              "",
              middle,
              outline,
              "visible = false",
              'theme_override_styles/normal = SubResource("cloth")',
            ),
        ),
    ),
    own,
  );
  const all = {
    "main.tscn": mainScene,
    "board.gd": from("1-s1") && board,
    "main.gd": points && main,
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export const projects = Object.fromEntries(
  TASKS.slice(0, 16).map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
/** All files of a task, with the pictures that it uses */
export const filesOf = (task, when = "start") => ({
  ...Object.fromEntries(
    Object.entries(pictures).filter(
      ([file]) => file !== "star.svg" || TASKS.indexOf(task) >= 10,
    ),
  ),
  ...projects[task][when],
});
export const renderer = () => "gl_compatibility";
export const settingsOf = () =>
  '\n[application]\n\nconfig/name="Hedgehog Market"\nrun/main_scene="res://main.tscn"\n';
