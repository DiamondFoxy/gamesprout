// The projects of the course Factory Game in Godot: Juna, an ant, builds a juice factory out of
// belts, presses and boxes. Each task adds one kind of part, or one rule.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#33291f" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const tile = (inner, color = "#b9a98a") =>
  svg(
    60,
    60,
    `<rect x="2" y="2" width="56" height="56" rx="6" fill="${color}" ${dark}/>${inner}`,
  );
const arrow = (y) =>
  `<path d="M${y} 18l12 12-12 12" fill="none" stroke="#f4e9cf" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
const thing = (inner) => svg(30, 30, inner);
export const pictures = {
  "belt.svg": tile(arrow(14) + arrow(32), "#6f675c"),
  "fast.svg": tile(arrow(8) + arrow(23) + arrow(38), "#a8563c"),
  "tree.svg": tile(
    `<path d="M26 54V36h8v18" fill="#7a5434" ${dark}/><circle cx="30" cy="24" r="18" fill="#6aa84a" ${dark}/><circle cx="22" cy="20" r="4" fill="#e0503c"/><circle cx="37" cy="18" r="4" fill="#e0503c"/><circle cx="31" cy="31" r="4" fill="#e0503c"/>`,
    "#cfe0a8",
  ),
  "oven.svg": tile(
    `<path d="M14 50V24q16-16 32 0v26z" fill="#c87a5a" ${dark}/><path d="M22 50V34h16v16z" fill="#33291f"/><path d="M26 50q-2-8 4-12 6 4 4 12z" fill="#ffb03a"/>`,
    "#e4cfc0",
  ),
  "press.svg": tile(
    `<rect x="12" y="30" width="36" height="20" rx="3" fill="#8a9ab0" ${dark}/><rect x="26" y="8" width="8" height="18" fill="#5a6a80" ${dark}/><rect x="16" y="22" width="28" height="8" fill="#c8d2de" ${dark}/>`,
    "#dfe6ee",
  ),
  "filler.svg": tile(
    `<path d="M18 10h24v16L34 36v8h-8v-8L18 26z" fill="#7ac0c8" ${dark}/><rect x="14" y="46" width="32" height="6" fill="#4a7a88" ${dark}/>`,
    "#d4ecee",
  ),
  "splitter.svg": tile(
    `<path d="M12 30h14M26 30l16-14M26 30l16 14" fill="none" stroke="#33291f" stroke-width="6" stroke-linecap="round"/><circle cx="26" cy="30" r="6" fill="#ffd97a" ${dark}/>`,
    "#f0dca0",
  ),
  "tunnel.svg": tile(
    `<path d="M10 50V30q20-28 40 0v20z" fill="#33291f"/><path d="M10 50V30q20-28 40 0v20" fill="none" stroke="#8a7a60" stroke-width="5"/>`,
    "#b9a98a",
  ),
  "shop.svg": tile(
    `<rect x="10" y="24" width="40" height="28" fill="#f4e4c0" ${dark}/><path d="M6 24l6-14h36l6 14z" fill="#d8604f" ${dark}/><rect x="24" y="34" width="12" height="18" fill="#8a5a34" ${dark}/>`,
    "#e8d8b8",
  ),
  "rock.svg": tile(
    `<path d="M10 46l6-22 14-10 16 8 6 20-8 8H16z" fill="#8f8a84" ${dark}/><path d="M18 26l10 4 4-12" fill="none" stroke="#b8b2aa" stroke-width="3"/>`,
    "#cfe0a8",
  ),
  "apple.svg": thing(
    `<path d="M15 9q9-5 11 4 0 11-7 14-4 1-4 0t-4 0Q4 24 4 13 6 4 15 9z" fill="#e0503c" ${dark}/><path d="M15 9q0-5 4-6" fill="none" ${dark}/>`,
  ),
  "juice.svg": thing(
    `<path d="M15 3q11 13 10 18-2 7-10 7T5 21Q4 16 15 3z" fill="#f4a83a" ${dark}/>`,
  ),
  "cup.svg": thing(`<path d="M5 6h20l-3 20H8z" fill="#f4f0e6" ${dark}/>`),
  "drink.svg": thing(
    `<path d="M5 8h20l-3 18H8z" fill="#f4a83a" ${dark}/><path d="M17 8l4-7" ${dark}/><path d="M5 8h20" ${dark}/>`,
  ),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.2, 0.16, 0.12, 1)",
  "theme_override_constants/outline_size = 6",
];
const middle = "horizontal_alignment = 1\nvertical_alignment = 1";

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const build = from("1-s2");
  const source = from("2-s1");
  const sell = from("2-s2");
  const press = from("3-s1");
  const wait = from("3-s2");
  const split = from("4-s1");
  const costs = from("4-s2");
  const fill = from("5-s1");
  const goals = from("5-s2");
  const rates = from("6-s1");
  const jams = from("6-s2");
  const fast = from("7-s1");
  const tunnel = from("7-s2");
  const save = from("8-s1");
  const maps = from("8-s2");

  const parts = text(
    "class_name Parts",
    "# Everything that can be built: its price, and what it does.",
    "",
    "const ALL := {",
    '	"belt": {"price": 1},',
    source && '	"tree": {"price": 20, "makes": "apple", "time": 2.0},',
    press &&
      '	"press": {"price": 30, "needs": ["apple", "apple"], "makes": "juice", "time": 2.0},',
    split && '	"splitter": {"price": 10},',
    fill && '	"oven": {"price": 20, "makes": "cup", "time": 4.0},',
    fill &&
      '	"filler": {"price": 50, "needs": ["cup", "juice"], "makes": "drink", "time": 2.0},',
    fast && '	"fast": {"price": 5},',
    tunnel && '	"tunnel": {"price": 8},',
    sell && '	"shop": {"price": 0},',
    "}",
    sell && [
      "",
      `const WORTH := {"apple": 1${press ? ', "juice": 5' : ""}${fill ? ', "cup": 1, "drink": 20' : ""}}`,
    ],
  );
  const factory = text(
    "extends Node2D",
    "class_name Factory",
    "# The ground: which part stands on which cell, and what moves on it.",
    "",
    sell && ["signal sold(title)", ""],
    "const SIZE := 60",
    "const WIDE := 16",
    "const HIGH := 7",
    "const WAYS := [Vector2i.RIGHT, Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP]",
    "",
    "static var pictures := {}",
    "var tiles := {} # A cell, and its part: kind, way, item, time",
    maps && "var rocks := []",
    "",
    "func place(cell: Vector2i, kind: String, way: int):",
    '	tiles[cell] = {"kind": kind, "way": way, "item": "", "time": 0.0' +
      (press ? ', "has": []' : "") +
      (split ? ', "turn": 0' : "") +
      (jams ? ', "stuck": 0.0' : "") +
      "}",
    "",
    "func _physics_process(delta):",
    "	for cell in tiles:",
    "		var tile: Dictionary = tiles[cell]",
    source
      ? [
          "		var part: Dictionary = Parts.ALL[tile.kind]",
          '		if part.has("makes"):',
          "			make(tile, part, delta)",
          '		elif tile.item != "":',
          "			tile.time += delta * speed_of(tile)",
        ]
      : [
          '		if tile.item != "":',
          "			tile.time += delta * 2.0 # Two cells in a second",
        ],
    '		if tile.item != "" and tile.time >= 1.0:',
    jams
      ? [
          "			if hand_on(cell, tile):",
          "				tile.stuck = 0.0",
          "			else:",
          "				tile.stuck += delta",
        ]
      : "			hand_on(cell, tile)",
    "	queue_redraw()",
    source && [
      "",
      "func speed_of(" + (fast ? "tile" : "_tile") + ": Dictionary) -> float:",
      fast
        ? '	return 4.0 if tile.kind == "fast" else 2.0 # Cells in a second'
        : "	return 2.0 # Cells in a second",
    ],
    source && [
      "",
      "func make(tile: Dictionary, part: Dictionary, delta: float):",
      '	if tile.item != "": # Still waits to be taken away',
      "		return",
      press && [
        '	if part.has("needs"):',
        "		var all: Array = part.needs.duplicate()",
        "		for title in tile.has:",
        "			all.erase(title)",
        "		if not all.is_empty(): # Something is missing.",
        "			return",
      ],
      "	tile.time += delta / part.time",
      "	if tile.time >= 1.0:",
      "		tile.item = part.makes",
      press && "		tile.has = []",
    ],
    "",
    "func hand_on(cell: Vector2i, tile: Dictionary) -> bool:",
    "	# The item goes to the next part, if this one takes it.",
    split && [
      '	if tile.kind == "splitter": # Right, then left, then right again',
      "		for i in 2:",
      "			tile.turn = 1 - tile.turn",
      "			var way: int = (tile.way + (1 if tile.turn else 3)) % 4",
      "			if give(cell + WAYS[way], way, tile):",
      "				return true",
      "		return false",
    ],
    tunnel && [
      '	if tile.kind == "tunnel" and not tile.get("came", false):',
      "		# In here, and out at the next tunnel in this direction",
      "		for far in range(2, 6):",
      "			var other = tiles.get(cell + WAYS[tile.way] * far)",
      '			if other and other.kind == "tunnel" and other.way == tile.way:',
      '				if other.item != "":',
      "					return false",
      "				other.item = tile.item",
      "				other.time = 0.0",
      "				other.came = true",
      '				tile.item = ""',
      "				return true",
      "		return false",
    ],
    "	return give(cell + WAYS[tile.way], tile.way, tile)",
    "",
    "func give(to: Vector2i, way: int, tile: Dictionary) -> bool:",
    "	var next = tiles.get(to)",
    wait
      ? "	if next == null or not takes(next, way, tile.item):"
      : press
        ? "	if next == null:"
        : "	if next == null:",
    "		return false",
    sell && [
      '	if next.kind == "shop":',
      "		sold.emit(tile.item)",
      press ? '	elif Parts.ALL[next.kind].has("needs"):' : false,
      press ? "		next.has.append(tile.item)" : false,
      "	else:",
      "		next.item = tile.item",
      "		next.time = 0.0",
      tunnel && "		next.came = false",
    ],
    !sell && ["	next.item = tile.item", "	next.time = 0.0"],
    '	tile.item = ""',
    "	tile.time = 0.0",
    "	return true",
    wait && [
      "",
      "func takes(next: Dictionary, way: int, title: String) -> bool:",
      '	if next.kind == "shop":',
      "		return true",
      "	var part: Dictionary = Parts.ALL[next.kind]",
      '	if part.has("needs"): # Only what it needs, and not more than that',
      "		return next.has.count(title) < part.needs.count(title)",
      '	if part.has("makes"):',
      "		return false",
      "	# Nothing may lie there, and it must not come from the front.",
      '	return next.item == "" and (next.way + 2) % 4 != way',
    ],
    "",
    "func _draw():",
    "	for y in HIGH:",
    "		for x in WIDE:",
    '			var color := Color("cfe0a8") if (x + y) % 2 else Color("c6d99c")',
    "			draw_rect(Rect2(x * SIZE, y * SIZE, SIZE, SIZE), color)",
    maps && [
      "	for rock in rocks:",
      '		draw_texture(picture("rock"), Vector2(rock * SIZE))',
    ],
    "	for cell in tiles:",
    "		var tile: Dictionary = tiles[cell]",
    "		var center := Vector2(cell * SIZE) + Vector2.ONE * 30",
    jams
      ? '		var color := Color("ff8a7a") if tile.stuck > 1.0 else Color.WHITE # Here it is stuck.'
      : false,
    "		draw_set_transform(center, tile.way * PI / 2.0 if tile.kind in TURNS else 0.0)",
    `		draw_texture(picture(tile.kind), Vector2(-30, -30)${jams ? ", color" : ""})`,
    "	draw_set_transform(Vector2.ZERO)",
    "	# Items lie above all parts.",
    "	for cell in tiles:",
    "		var tile: Dictionary = tiles[cell]",
    "		var center := Vector2(cell * SIZE) + Vector2.ONE * 30",
    source
      ? [
          '		if Parts.ALL[tile.kind].has("makes"):',
          '			if tile.item == "" and tile.time > 0.0: # How far it is',
          '				draw_rect(Rect2(center + Vector2(-24, 20), Vector2(48.0 * tile.time, 5)), Color("7cc254"))',
          "			# A small arrow shows where its things come out.",
          '			draw_circle(center + Vector2(WAYS[tile.way]) * 24.0, 5.0, Color("ffd97a"))',
          '		elif tile.item != "":',
        ]
      : ['		if tile.item != "":'],
    "			var shift := Vector2(WAYS[tile.way]) * (minf(tile.time, 1.0) - 0.5) * SIZE",
    "			draw_texture(picture(tile.item), center + shift - Vector2(15, 15))",
    "",
    "static func picture(title: String) -> Texture2D:",
    "	if not pictures.has(title):",
    '		pictures[title] = load("res://%s.svg" % title)',
    "	return pictures[title]",
    "",
    `const TURNS := ["belt"${fast ? ', "fast"' : ""}${split ? ', "splitter"' : ""}] # These pictures turn.`,
  );
  const main = text(
    "extends Node2D",
    "# What is built, and what it is worth.",
    "",
    save && ['const FILE := "user://factory.json"', ""],
    goals && [
      'const GOALS := [["juice", 10], ' +
        (fill ? '["drink", 5], ["drink", 25]' : "") +
        "]",
      "",
    ],
    maps && [
      "# Where rocks lie. The shop is always at the right.",
      "const MAPS := [",
      "	[],",
      "	[[8, 0], [8, 1], [8, 2], [8, 4], [8, 5], [8, 6]],",
      "	[[4, 1], [5, 1], [6, 1], [10, 5], [11, 5], [12, 5], [8, 3], [8, 2], [8, 4]],",
      "]",
      "",
    ],
    'var kind := "belt"',
    "var way := 0",
    sell && `var money := ${costs ? 100 : 0}`,
    sell && "var counts := {}",
    goals && "var goal := 0",
    rates && "var last := [] # When something was sold",
    rates && "var time := 0.0",
    maps && "var map := 0",
    "",
    "@onready var factory: Factory = $Factory",
    "",
    "func _ready():",
    !build && [
      "	# A small way with three corners, and one apple",
      "	for step in [[3, 3, 0], [4, 3, 0], [5, 3, 1], [5, 4, 1], [5, 5, 2], [4, 5, 2], [3, 5, 3], [3, 4, 3]]:",
      '		factory.place(Vector2i(step[0], step[1]), "belt", step[2])',
      '	factory.tiles[Vector2i(3, 3)].item = "apple"',
    ],
    build && [
      "	for button in $Bar.get_children():",
      "		button.pressed.connect(choose.bind(button.name.to_lower()))",
    ],
    sell && [
      "	factory.sold.connect(sold)",
      '	factory.place(Vector2i(14, 3), "shop", 0)',
    ],
    save && "	load_factory()",
    sell && "	show_all()",
    build && [
      "",
      "func choose(title: String):",
      "	kind = title",
      "",
      "func _unhandled_input(event):",
      "	if event is InputEventMouse:",
      "		$Ghost.position = event.position",
      "		if Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):",
      "			build(cell_of(event.position))",
      "		elif Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT):",
      "			remove(cell_of(event.position))",
      "	if event is InputEventKey and event.pressed and event.keycode == KEY_R:",
      "		way = (way + 1) % 4",
      "	show_ghost()",
      "",
      "func cell_of(place: Vector2) -> Vector2i:",
      "	return Vector2i(((place - factory.position) / factory.SIZE).floor())",
      "",
      "func build(cell: Vector2i):",
      "	if not Rect2i(0, 0, factory.WIDE, factory.HIGH).has_point(cell)" +
        (maps ? " or cell in factory.rocks" : "") +
        ":",
      "		return",
      "	var old = factory.tiles.get(cell)",
      "	if old and old.kind == kind: # Only turn it.",
      "		old.way = way",
      "		return",
      sell && ['	if old and old.kind == "shop":', "		return"],
      costs && [
        "	var price: int = Parts.ALL[kind].price - (Parts.ALL[old.kind].price if old else 0)",
        "	if money < price:",
        '		say("This costs %d." % Parts.ALL[kind].price)',
        "		return",
        "	money -= price",
      ],
      "	factory.place(cell, kind, way)",
      costs && "	show_all()",
      save && "	save_factory()",
      "",
      "func remove(cell: Vector2i):",
      "	var old = factory.tiles.get(cell)",
      "	if old == null" + (sell ? ' or old.kind == "shop"' : "") + ":",
      "		return",
      costs &&
        "	money += Parts.ALL[old.kind].price # You get everything back, so try it out!",
      "	factory.tiles.erase(cell)",
      costs && "	show_all()",
      save && "	save_factory()",
      "",
      "func show_ghost():",
      "	# What would be built here?",
      "	$Ghost.texture = Factory.picture(kind)",
      "	$Ghost.rotation = way * PI / 2.0",
    ],
    sell && [
      "",
      "func sold(title: String):",
      "	money += Parts.WORTH[title]",
      "	counts[title] = counts.get(title, 0) + 1",
      rates && "	last.append(time)",
      goals && [
        "	if goal < GOALS.size() and counts.get(GOALS[goal][0], 0) >= GOALS[goal][1]:",
        "		goal += 1",
        "		money += 50 * goal",
        '		say("Goal reached! +%d" % (50 * goal))',
      ],
      "	show_all()",
    ],
    rates && [
      "",
      "func _process(delta):",
      "	time += delta",
      "	while not last.is_empty() and last[0] < time - 30.0:",
      "		last.pop_front()",
      '	$Rate.text = "%d in a minute" % (last.size() * 2)',
    ],
    costs && ["", "func say(words: String):", "	$Say.text = words"],
    save && [
      "",
      "func save_factory():",
      "	var list := []",
      "	for cell in factory.tiles:",
      "		var tile: Dictionary = factory.tiles[cell]",
      "		list.append([cell.x, cell.y, tile.kind, tile.way])",
      '	FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify({"tiles": list, "money": money, "goal": goal, "counts": counts' +
        (maps ? ', "map": map' : "") +
        "}))",
      "",
      "func load_factory():",
      "	if not FileAccess.file_exists(FILE):",
      "		return",
      "	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
      "	money = int(data.money)",
      "	goal = int(data.goal)",
      "	counts = data.counts",
      maps && "	set_map(int(data.map))",
      "	for one in data.tiles:",
      "		factory.place(Vector2i(one[0], one[1]), one[2], int(one[3]))",
    ],
    maps && [
      "",
      "func set_map(number: int):",
      "	map = number % MAPS.size()",
      "	factory.rocks = MAPS[map].map(func(at): return Vector2i(at[0], at[1]))",
      "",
      "func new_map():",
      "	# Another ground, and the same goals, but with an empty field",
      "	set_map(map + 1)",
      "	factory.tiles.clear()",
      '	factory.place(Vector2i(14, 3), "shop", 0)',
      "	money = 100",
      "	goal = 0",
      "	counts = {}",
      "	last = []",
      "	save_factory()",
      '	say("Map %d" % (map + 1))',
      "	show_all()",
      "",
      "func _unhandled_key_input(event):",
      "	if event.pressed and not event.echo and event.keycode == KEY_N:",
      "		new_map()",
    ],
    sell && [
      "",
      "func show_all():",
      '	$Money.text = "%d coins" % money',
      goals && [
        "	if goal < GOALS.size():",
        '		$Goal.text = "Sell %d of %s: %d" % [GOALS[goal][1], GOALS[goal][0], counts.get(GOALS[goal][0], 0)]',
        "	else:",
        '		$Goal.text = "All goals reached!"',
      ],
    ],
  );
  const words = (name, where, size, content, ...rest) =>
    label(name, where, size, content, middle, outline, ...rest);
  const kinds = [
    "Belt",
    given("2-s1") && "Tree",
    given("3-s1") && "Press",
    given("4-s1") && "Splitter",
    given("5-s1") && "Oven",
    given("5-s1") && "Filler",
    given("7-s1") && "Fast",
    given("7-s2") && "Tunnel",
  ].filter(Boolean);
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      from("1-s1") && script("main.gd"),
      node("Ground", "ColorRect", [
        box(0, 0, 960, 540),
        "z_index = -5",
        "mouse_filter = 2",
        "color = Color(0.33, 0.28, 0.22, 1)",
      ]),
      node("Factory", "Node2D", [
        "position = Vector2(0, 50)",
        from("1-s1") && script("factory.gd"),
      ]),
      given("1-s2") &&
        node("Ghost", "Sprite2D", [
          "position = Vector2(-100, 0)",
          "modulate = Color(1, 1, 1, 0.5)",
          `texture = ${ref("belt.svg")}`,
        ]),
      given("1-s2") &&
        node(
          "Bar",
          "HBoxContainer",
          [box(10, 478, 600, 56), "theme_override_constants/separation = 4"],
          kinds.map((kind) =>
            node(kind, "Button", [
              "custom_minimum_size = Vector2(66, 56)",
              "focus_mode = 0",
              `tooltip_text = "${kind}"`,
              `icon = ${ref(kind.toLowerCase() + ".svg")}`,
              "expand_icon = true",
            ]),
          ),
        ),
      given("2-s2") && words("Money", [10, 6, 180, 38], 26, "0 coins"),
      given("4-s2") && words("Say", [620, 482, 330, 50], 18, ""),
      given("5-s2") && words("Goal", [300, 6, 360, 38], 22, ""),
      given("6-s1") && words("Rate", [740, 6, 210, 38], 22, "0 in a minute"),
    ),
  );
  const stub = (whole, lines = 3) =>
    whole.split("\n").slice(0, lines).join("\n") + "\n";
  const all = {
    "main.tscn": mainScene,
    "factory.gd": from("1-s1") && factory,
    "main.gd": from("1-s1") && main,
    "parts.gd": given("2-s1") && (source ? parts : stub(parts)),
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export const projects = Object.fromEntries(
  TASKS.slice(0, 16).map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
const LATE = {
  "tree.svg": 2,
  "shop.svg": 3,
  "press.svg": 4,
  "juice.svg": 4,
  "splitter.svg": 6,
  "oven.svg": 8,
  "filler.svg": 8,
  "cup.svg": 8,
  "drink.svg": 8,
  "fast.svg": 12,
  "tunnel.svg": 13,
  "rock.svg": 15,
};
/** All files of a task, with the pictures that it uses */
export const filesOf = (task, when = "start") => ({
  ...Object.fromEntries(
    Object.entries(pictures).filter(
      ([file]) => TASKS.indexOf(task) >= (LATE[file] ?? 0),
    ),
  ),
  ...projects[task][when],
});
export const renderer = () => "gl_compatibility";
export const settingsOf = () =>
  '\n[application]\n\nconfig/name="Juna and the Juice"\nrun/main_scene="res://main.tscn"\n';
