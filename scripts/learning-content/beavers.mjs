// The projects of the course Village Builder in Godot: beavers build a village on an island, with
// wood, food, paths, winter and a large dam. Each task adds one part of the game.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#3b2d22" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const tile = (body, w = 56) => svg(w, 56, body);
export const pictures = {
  "house.svg": tile(
    `<path d="M10 26h36v24H10z" fill="#e6c48f" ${dark}/><path d="M4 28L28 6l24 22z" fill="#b5533c" ${dark}/><path d="M23 34h11v16H23z" fill="#7a5235" ${dark}/>`,
  ),
  "lumber.svg": tile(
    `<path d="M8 22h40v28H8z" fill="#a8743f" ${dark}/><path d="M4 24L28 8l24 16z" fill="#6f8f4a" ${dark}/><circle cx="18" cy="42" r="6" fill="#d9a860" ${dark}/><circle cx="30" cy="42" r="6" fill="#d9a860" ${dark}/><circle cx="24" cy="33" r="6" fill="#d9a860" ${dark}/>`,
  ),
  "field.svg": tile(
    `<rect x="4" y="4" width="48" height="48" rx="6" fill="#8a6238" ${dark}/>${[14, 28, 42].map((x) => `<path d="M${x} 46V14M${x} 22l-5-6M${x} 22l5-6M${x} 32l-5-6M${x} 32l5-6" stroke="#e9c64f" stroke-width="3" stroke-linecap="round"/>`).join("")}`,
  ),
  "path.svg": tile(
    `<rect x="3" y="3" width="50" height="50" rx="9" fill="#d8bf8f"/><circle cx="16" cy="18" r="4" fill="#bda172"/><circle cx="38" cy="34" r="5" fill="#bda172"/><circle cx="22" cy="42" r="3" fill="#bda172"/>`,
  ),
  "store.svg": tile(
    `<path d="M6 20h44v30H6z" fill="#c98f52" ${dark}/><path d="M2 22L28 4l26 18z" fill="#4f7f9a" ${dark}/><path d="M18 30h20v20H18z" fill="#5f4029" ${dark}/><path d="M18 30l20 20M38 30L18 50" ${dark}/>`,
  ),
  "dam.svg": tile(
    `<path d="M4 50V24q50-22 104 0v26z" fill="#9a6b3f" ${dark}/>${[18, 36, 54, 72, 90].map((x) => `<path d="M${x} 50V20" ${dark}/>`).join("")}<path d="M10 36h92" ${dark}/><path d="M50 14V2l14 5-14 5" fill="#e5564f" ${dark}/>`,
    112,
  ),
  "beaver.svg": svg(
    30,
    34,
    `<path d="M4 26q-6-8 4-10l4 10z" fill="#5f4029" ${dark}/><ellipse cx="17" cy="22" rx="9" ry="10" fill="#9a6b43" ${dark}/><circle cx="19" cy="11" r="8" fill="#9a6b43" ${dark}/><circle cx="21" cy="10" r="1.6" fill="#3b2d22"/><path d="M22 14h5v4h-4z" fill="#fff" ${dark} stroke-width="2"/>`,
  ),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.23, 0.18, 0.13, 1)",
  "theme_override_constants/outline_size = 8",
];
const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
const own = {
  cloth:
    '[sub_resource type="StyleBoxFlat" id="cloth"]\nbg_color = Color(0.23, 0.18, 0.13, 0.92)\n' +
    ["top_left", "top_right", "bottom_right", "bottom_left"]
      .map((corner) => `corner_radius_${corner} = 14`)
      .join("\n"),
};

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const place = from("1-s2");
  const choose = from("2-s1");
  const rules = from("2-s2");
  const pay = from("3-s1");
  const work = from("3-s2");
  const people = from("4-s1");
  const eat = from("4-s2");
  const paths = from("5-s1");
  const walkers = from("5-s2");
  const remove = from("6-s1");
  const info = from("6-s2");
  const winter = from("7-s1");
  const goals = from("7-s2");
  const saves = from("8-s1");
  const dam = from("8-s2");

  const buildings = text(
    "class_name Buildings",
    "# Everything that can be built. Each line is one kind.",
    "",
    "const ALL := {",
    `	"house": {"size": Vector2i(1, 1), "price": 10${given("3-s2") ? ', "makes": {}' : ""}${given("4-s1") ? ', "beds": 2, "workers": 0' : ""}},`,
    `	"lumber": {"size": Vector2i(1, 1), "price": 8, "near": "t"${given("3-s2") ? ', "makes": {"wood": 3}' : ""}${given("4-s1") ? ', "beds": 0, "workers": 1' : ""}},`,
    `	"field": {"size": Vector2i(1, 1), "price": 5${given("3-s2") ? ', "makes": {"food": 3}' : ""}${given("4-s1") ? ', "beds": 0, "workers": 1' : ""}},`,
    given("5-s1") &&
      '	"path": {"size": Vector2i(1, 1), "price": 1, "makes": {}, "beds": 0, "workers": 0},',
    given("8-s2") &&
      '	"dam": {"size": Vector2i(2, 1), "price": 150, "near": "w", "makes": {}, "beds": 0, "workers": 0},',
    "}",
  );
  const map = text(
    "extends Node2D",
    "# The island: its ground" + (place ? ", and what stands on it." : "."),
    "",
    "const CELL := 56",
    "# g is grass, t a tree, and w the water",
    "const MAP := [",
    ...[
      "wwgggtgggww",
      "wggttggggtw",
      "gggtggggggw",
      "ggggggggtgg",
      "wgtggggggtg",
      "wggggtggggw",
      "wwggggttwww",
    ].map((row) => `	"${row}",`),
    "]",
    "",
    "var ground := {}",
    place && "var built := {} # Which building lies on a cell",
    "var ghost := Vector2i(-1, -1) # The cell below the mouse",
    choose && 'var kind := "house"',
    "",
    "func _ready():",
    "	for y in MAP.size():",
    "		for x in MAP[y].length():",
    "			ground[Vector2i(x, y)] = MAP[y][x]",
    paths && ['	add("store", Vector2i(5, 3))'],
    "",
    "func _draw():",
    "	for cell in ground:",
    '		if ground[cell] == "w":',
    "			continue",
    "		var rect := Rect2(Vector2(cell) * CELL, Vector2(CELL, CELL))",
    winter
      ? '		var grass := Color("e8eef2") if owner.is_winter() else Color("9fca7a")'
      : '		var grass := Color("9fca7a")',
    "		draw_rect(rect.grow(-1), grass if (cell.x + cell.y) % 2 else grass.darkened(0.04))",
    '		if ground[cell] == "t":',
    '			draw_circle(rect.get_center() + Vector2(0, 8), 7, Color("7a5235"))',
    '			draw_circle(rect.get_center() - Vector2(0, 8), 19, Color("4f8f4a"))',
    "	if ground.has(ghost):",
    choose
      ? "		var size: Vector2i = Buildings.ALL[kind].size"
      : "		var size := Vector2i.ONE",
    rules
      ? "		var color := Color(0.4, 1, 0.5, 0.5) if can_build(kind, ghost) else Color(1, 0.3, 0.3, 0.5)"
      : "		var color := Color(1, 1, 1, 0.5)",
    "		draw_rect(Rect2(Vector2(ghost) * CELL, Vector2(size) * CELL), color)",
    "",
    "func _process(_delta):",
    "	queue_redraw()",
    "",
    "func _unhandled_input(event):",
    "	if event is InputEventMouseMotion:",
    "		ghost = Vector2i((to_local(event.position) / CELL).floor())",
    place && [
      "	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:",
      rules || pay
        ? [
            choose ? "		if can_build(kind, ghost):" : "		if can_build(ghost):",
            pay ? "			owner.build(kind, ghost)" : "			add(kind, ghost)",
          ]
        : [
            "		if ground.has(ghost) and not built.has(ghost):",
            choose ? "			add(kind, ghost)" : '			add("house", ghost)',
          ],
    ],
    remove && [
      "	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_RIGHT:",
      '		if built.has(ghost) and built[ghost].name_of != "store":',
      "			owner.tear_down(built[ghost])",
    ],
    place && [
      "",
      "func add(name_of: String, cell: Vector2i) -> Building:",
      "	var building := Building.new()",
      "	building.name_of = name_of",
      "	building.cell = cell",
      '	building.texture = load("res://%s.svg" % name_of)',
      "	building.centered = false",
      "	building.position = Vector2(cell) * CELL",
      "	add_child(building)",
      choose
        ? ["	for spot in cells_of(name_of, cell):", "		built[spot] = building"]
        : "	built[cell] = building",
      "	return building",
    ],
    choose && [
      "",
      "func cells_of(name_of: String, cell: Vector2i) -> Array:",
      "	var cells := []",
      paths
        ? "	var size: Vector2i = Buildings.ALL[name_of].size if Buildings.ALL.has(name_of) else Vector2i.ONE"
        : "	var size: Vector2i = Buildings.ALL[name_of].size",
      "	for y in size.y:",
      "		for x in size.x:",
      "			cells.append(cell + Vector2i(x, y))",
      "	return cells",
    ],
    rules && [
      "",
      "func can_build(name_of: String, cell: Vector2i) -> bool:",
      pay && [
        "	if owner.stores.wood < Buildings.ALL[name_of].price:",
        "		return false",
      ],
      "	var cells := cells_of(name_of, cell)",
      "	for spot in cells:",
      '		if ground.get(spot) != "g" or built.has(spot):',
      "			return false",
      '	if not Buildings.ALL[name_of].has("near"):',
      "		return true",
      "	# Some need a certain ground beside them.",
      "	for spot in cells:",
      "		for side in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:",
      "			if ground.get(spot + side) == Buildings.ALL[name_of].near:",
      "				return true",
      "	return false",
    ],
    paths && [
      "",
      "func connected() -> Dictionary:",
      "	# From the store along the paths. Everything beside a path that was reached is connected.",
      "	var found := {built[Vector2i(5, 3)]: true}",
      "	var open := [Vector2i(5, 3)]",
      "	while open:",
      "		var cell: Vector2i = open.pop_back()",
      "		for side in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:",
      "			var next: Building = built.get(cell + side)",
      "			if next and not found.has(next):",
      "				found[next] = true",
      '				if next.name_of == "path":',
      "					open.append(cell + side)",
      "	return found",
    ],
  );
  const building = text(
    "extends Sprite2D",
    "class_name Building",
    "# One building on the map.",
    "",
    'var name_of := ""',
    "var cell := Vector2i.ZERO",
    work && "var works := true",
    info && 'var problem := ""',
    work && [
      "",
      "func float_up(words: String):",
      "	var label := Label.new()",
      "	label.text = words",
      '	label.add_theme_font_size_override("font_size", 20)',
      '	label.add_theme_constant_override("outline_size", 6)',
      '	label.add_theme_color_override("font_outline_color", Color("3b2d22"))',
      "	label.position = Vector2(8, -6)",
      "	add_child(label)",
      "	var up := create_tween()",
      '	up.tween_property(label, "position:y", -34.0, 0.9)',
      "	up.tween_callback(label.queue_free)",
    ],
  );
  const main = text(
    "extends Node2D",
    "# The village: " +
      (pay ? "its stores" : "its buttons") +
      (work ? ", its days" : "") +
      (people ? ", and who lives there." : "."),
    "",
    saves && 'const FILE := "user://village.json"',
    work && "const DAY := 3.0 # Seconds",
    goals && [
      "const GOALS := [",
      '	{"text": "Build 3 houses", "kind": "house", "count": 3, "gift": 20},',
      '	{"text": "Build 4 fields", "kind": "field", "count": 4, "gift": 20},',
      '	{"text": "Build 3 lumber camps", "kind": "lumber", "count": 3, "gift": 40},',
      dam && '	{"text": "Build the dam", "kind": "dam", "count": 1, "gift": 0},',
      "]",
    ],
    (saves || work || goals) && "",
    pay && `var stores := {"wood": 40, "food": ${eat ? 20 : 0}}`,
    work && ["var time := 0.0", "var day := 1"],
    people && ["var beavers := 0", "var busy := 0"],
    eat && "var hungry := false",
    goals && "var goal := 0",
    (pay || work) && "",
    "func _ready():",
    "	for button in $Screen/Kinds.get_children():",
    "		button.pressed.connect(func(): $Map.kind = button.name.to_lower())",
    saves && "	load_village()",
    pay && "	show_all()",
    pay && [
      "",
      "func build(kind: String, cell: Vector2i):",
      "	stores.wood -= Buildings.ALL[kind].price",
      "	$Map.add(kind, cell)",
      people && "	share_work()",
      goals && "	look_at_goal()",
      "	show_all()",
    ],
    remove && [
      "",
      "func tear_down(building: Building):",
      "	# Half of the wood comes back.",
      "	stores.wood += int(Buildings.ALL[building.name_of].price / 2.0)",
      "	for cell in $Map.cells_of(building.name_of, building.cell):",
      "		$Map.built.erase(cell)",
      "	building.queue_free()",
      "	share_work()",
      "	show_all()",
    ],
    work && [
      "",
      "func _process(delta):",
      "	time += delta",
      info && "	show_info()",
      "	if time >= DAY:",
      "		time -= DAY",
      "		new_day()",
      "",
      "func all_buildings() -> Array:",
      "	return $Map.get_children().filter(func(one): return one is Building and not one.is_queued_for_deletion() and Buildings.ALL.has(one.name_of))",
      "",
      "func new_day():",
      "	day += 1",
      eat && [
        "	hungry = stores.food < beavers",
        "	stores.food = maxi(stores.food - beavers, 0)",
      ],
      people && "	share_work()",
      "	for building in all_buildings():",
      "		if not building.works:",
      "			continue",
      "		for thing in Buildings.ALL[building.name_of].makes:",
      winter && ['			if thing == "food" and is_winter():', "				continue"],
      "			var count: int = Buildings.ALL[building.name_of].makes[thing]",
      eat && ["			if hungry:", "				count = 1 # Hungry beavers are slow."],
      "			stores[thing] += count",
      '			building.float_up("+%d" % count)',
      walkers && "	send_walkers()",
      saves && "	save_village()",
      "	show_all()",
    ],
    people && [
      "",
      "func share_work():",
      "	# Each bed brings a beaver, and each workplace takes one, as long as there are some.",
      "	beavers = 0",
      paths && "	var connected: Dictionary = $Map.connected()",
      "	for building in all_buildings():",
      paths ? "		if connected.has(building):" : false,
      paths
        ? "			beavers += Buildings.ALL[building.name_of].beds"
        : "		beavers += Buildings.ALL[building.name_of].beds",
      "	busy = 0",
      "	for building in all_buildings():",
      "		var need: int = Buildings.ALL[building.name_of].workers",
      paths
        ? "		building.works = busy + need <= beavers and connected.has(building)"
        : "		building.works = busy + need <= beavers",
      "		if building.works:",
      "			busy += need",
      "		building.modulate = Color.WHITE if building.works or need == 0 else Color(0.6, 0.6, 0.65)",
      info && [
        '		building.problem = "" if building.works else "No way to the store" if not connected.has(building) else "Nobody has time to work here"',
      ],
    ],
    walkers && [
      "",
      "func send_walkers():",
      "	# Somebody walks from each workplace to the store, just for the eye.",
      "	for building in all_buildings():",
      "		if building.works and Buildings.ALL[building.name_of].workers > 0:",
      "			var walker := Sprite2D.new()",
      '			walker.texture = preload("res://beaver.svg")',
      "			walker.position = building.position + Vector2(28, 40)",
      "			walker.z_index = 2",
      "			$Map.add_child(walker)",
      "			var walk := create_tween()",
      "			for cell in way_home(building.cell):",
      '				walk.tween_property(walker, "position", Vector2(cell) * 56 + Vector2(28, 40), 0.3)',
      "			walk.tween_callback(walker.queue_free)",
      "",
      "func way_home(start: Vector2i) -> Array:",
      "	# The same search as in connected, but each cell remembers where it came from.",
      "	var from := {Vector2i(5, 3): null}",
      "	var open := [Vector2i(5, 3)]",
      "	while open and not from.has(start):",
      "		var cell: Vector2i = open.pop_front()",
      "		for side in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:",
      "			var next: Building = $Map.built.get(cell + side)",
      "			if next and not from.has(cell + side):",
      "				from[cell + side] = cell",
      '				if next.name_of == "path":',
      "					open.append(cell + side)",
      "	var way := []",
      "	var here = from.get(start)",
      "	while here != null:",
      "		way.append(here)",
      "		here = from[here]",
      "	return way",
    ],
    info && [
      "",
      "func show_info():",
      "	var building: Building = $Map.built.get($Map.ghost)",
      '	$Screen/Info.text = ""',
      "	if building:",
      '		$Screen/Info.text = building.name_of.capitalize() + (": " + building.problem if building.problem else "")',
      "	elif $Map.ground.has($Map.ghost):",
      '		$Screen/Info.text = "%s, %d wood" % [$Map.kind.capitalize(), Buildings.ALL[$Map.kind].price]',
    ],
    winter && [
      "",
      "func is_winter() -> bool:",
      "	# Ten days of summer, and then five of winter",
      "	return (day - 1) % 15 >= 10",
    ],
    goals && [
      "",
      "func look_at_goal():",
      "	if goal >= GOALS.size():",
      "		return",
      "	var wanted: Dictionary = GOALS[goal]",
      "	var count := all_buildings().filter(func(one): return one.name_of == wanted.kind).size()",
      "	if count >= wanted.count:",
      "		stores.wood += wanted.gift",
      "		goal += 1",
      dam
        ? ["		if goal == GOALS.size():", "			finish()", "		look_at_goal()"]
        : "		look_at_goal()",
    ],
    saves && [
      "",
      "func save_village():",
      "	var list := []",
      "	for building in all_buildings():",
      "		list.append([building.name_of, building.cell.x, building.cell.y])",
      '	var data := {"stores": stores, "day": day, "goal": goal, "buildings": list}',
      "	FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify(data))",
      "",
      "func load_village():",
      "	if not FileAccess.file_exists(FILE):",
      "		return",
      "	var data = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
      '	stores = {"wood": int(data.stores.wood), "food": int(data.stores.food)}',
      "	day = int(data.day)",
      "	goal = int(data.goal)",
      "	for one in data.buildings:",
      "		$Map.add(one[0], Vector2i(one[1], one[2]))",
      "	share_work()",
    ],
    dam && [
      "",
      "func finish():",
      '	$Screen/End.text = "The dam stands! %d days.\\nEnter: a new island" % day',
      "	$Screen/End.show()",
      "	set_process(false)",
      "",
      "func _unhandled_key_input(event):",
      "	if not event.pressed:",
      "		return",
      "	if event.keycode == KEY_ENTER and $Screen/End.visible:",
      "		DirAccess.remove_absolute(FILE)",
      "		Engine.time_scale = 1.0",
      "		get_tree().reload_current_scene()",
      "	elif event.keycode >= KEY_1 and event.keycode <= KEY_3:",
      "		Engine.time_scale = [1.0, 3.0, 8.0][event.keycode - KEY_1]",
    ],
    pay && [
      "",
      "func show_all():",
      '	$Screen/Stores.text = "Wood %d" % stores.wood',
      work && '	$Screen/Stores.text += "   Food %d" % stores.food',
      people &&
        '	$Screen/Stores.text += "   Beavers %d, %d at work" % [beavers, busy]',
      work && '	$Screen/Day.text = "Day %d" % day',
      eat && ["	if hungry:", '		$Screen/Day.text += ", hungry!"'],
      winter && ["	if is_winter():", '		$Screen/Day.text += ", winter"'],
      goals &&
        '	$Screen/Goal.text = GOALS[goal].text if goal < GOALS.size() else ""',
    ],
  );
  const kinds = [
    "House",
    "Lumber",
    "Field",
    given("5-s1") && "Path",
    given("8-s2") && "Dam",
  ].filter(Boolean);
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      choose && script("main.gd"),
      node("Water", "ColorRect", [
        box(0, 0, 960, 540),
        "mouse_filter = 2",
        "z_index = -5",
        "color = Color(0.37, 0.65, 0.78, 1)",
      ]),
      node("Map", "Node2D", [
        from("1-s1") && script("map.gd"),
        "position = Vector2(300, 80)",
      ]),
      given("2-s1") &&
        node(
          "Screen",
          "CanvasLayer",
          [],
          node(
            "Kinds",
            "VBoxContainer",
            [
              box(24, 110, 220, 60 * kinds.length),
              "theme_override_constants/separation = 10",
            ],
            kinds.map((kind) =>
              node(kind, "Button", [
                "custom_minimum_size = Vector2(220, 50)",
                "focus_mode = 0",
                "theme_override_font_sizes/font_size = 20",
                "expand_icon = true",
                `text = "${kind}"`,
                `icon = ${ref(kind.toLowerCase() + ".svg")}`,
              ]),
            ),
          ),
          given("3-s1") &&
            label("Stores", [24, 16, 620, 36], 26, "Wood 40", outline),
          given("3-s2") &&
            label(
              "Day",
              [660, 16, 276, 36],
              26,
              "Day 1",
              "horizontal_alignment = 2",
              outline,
            ),
          given("6-s2") &&
            label("Info", [300, 490, 620, 34], 22, "", middle, outline),
          given("7-s2") &&
            label(
              "Goal",
              [24, 60, 260, 34],
              22,
              "",
              outline,
              "theme_override_colors/font_color = Color(1, 0.86, 0.45, 1)",
            ),
          given("8-s2") &&
            label("Help", [24, 504, 260, 28], 17, "1, 2, 3: speed", outline),
          given("8-s2") &&
            label(
              "End",
              [340, 200, 480, 140],
              32,
              "",
              middle,
              "visible = false",
              'theme_override_styles/normal = SubResource("cloth")',
            ),
        ),
    ),
    own,
  );
  const all = {
    "main.tscn": mainScene,
    "map.gd": from("1-s1") && map,
    "building.gd": given("1-s2") && building,
    "buildings.gd": given("2-s1") && buildings,
    "main.gd": choose && main,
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
  "house.svg": 1,
  "lumber.svg": 2,
  "field.svg": 2,
  "path.svg": 8,
  "store.svg": 8,
  "beaver.svg": 9,
  "dam.svg": 15,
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
  '\n[application]\n\nconfig/name="Beaver Village"\nrun/main_scene="res://main.tscn"\n';
