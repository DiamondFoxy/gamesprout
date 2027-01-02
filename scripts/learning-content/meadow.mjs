// The projects of the course Turn-Based Tactics in Godot: three ducks defend their pond against
// foxes, turn by turn, on a field of hexagons. Each task adds one part of the game.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#24343a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const duck = (body, hat) =>
  svg(
    72,
    76,
    `<path d="M10 46q-4-12 6-12 8 10 22 8h18q10 4 6 16-6 14-28 14T10 46z" fill="${body}" ${dark}/><circle cx="46" cy="24" r="17" fill="${body}" ${dark}/><path d="M58 22l12 5-12 6z" fill="#f0a63a" ${dark}/><circle cx="50" cy="20" r="3" fill="#24343a"/>${hat}`,
  );
const fox = (body, more = "") =>
  svg(
    76,
    76,
    `<path d="M8 62Q-4 40 14 34q2 18 14 20z" fill="${body}" ${dark}/><ellipse cx="36" cy="56" rx="22" ry="15" fill="${body}" ${dark}/><path d="M28 10l10 9h14l10-9 3 20-20 20-20-20z" fill="${body}" ${dark}/><path d="M27 31l18 19 18-19-10 3-8 9-8-9z" fill="#fff3e2" ${dark}/><circle cx="38" cy="28" r="2.8" fill="#24343a"/><circle cx="53" cy="28" r="2.8" fill="#24343a"/>${more}`,
  );
export const pictures = {
  "grass.svg": svg(960, 540, `<rect width="960" height="540" fill="#8fbf74"/>`),
  "guard.svg": duck(
    "#f7f3e6",
    `<path d="M30 14q16-16 32 0z" fill="#5a7fa8" ${dark}/>`,
  ),
  "archer.svg": duck(
    "#e9c64f",
    `<path d="M30 12l30-2-10-8z" fill="#4f8f4a" ${dark}/>`,
  ),
  "healer.svg": duck(
    "#9fc9e0",
    `<path d="M46 2v10M41 7h10" stroke="#d6453d" stroke-width="5" stroke-linecap="round"/>`,
  ),
  "fox.svg": fox("#e0793a"),
  "chief.svg": fox(
    "#a8452f",
    `<path d="M32 8l4-8 8 6 8-6 4 8z" fill="#f0c65a" ${dark}/>`,
  ),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.14, 0.2, 0.23, 1)",
  "theme_override_constants/outline_size = 8",
];
const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
const own = {
  cloth:
    '[sub_resource type="StyleBoxFlat" id="cloth"]\nbg_color = Color(0.14, 0.2, 0.23, 0.9)\n' +
    ["top_left", "top_right", "bottom_right", "bottom_left"]
      .map((corner) => `corner_radius_${corner} = 16`)
      .join("\n"),
};

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const point = from("1-s2");
  const ground = from("2-s1");
  const units = from("2-s2");
  const reach = from("3-s1");
  const walk = from("3-s2");
  const hit = from("4-s1");
  const die = from("4-s2");
  const turns = from("5-s1");
  const foes = from("5-s2");
  const clever = from("6-s1");
  const preview = from("6-s2");
  const healer = from("7-s1");
  const cover = from("7-s2");
  const waves = from("8-s1");
  const undo = from("8-s2");

  const hex = text(
    "class_name Hex",
    "# The mathematics of hexagons. A cell has a column q and a slanted row r.",
    "",
    "const SIZE := 38.0 # From the middle to a corner",
    "const SIDES := [Vector2i(1, 0), Vector2i(1, -1), Vector2i(0, -1), Vector2i(-1, 0), Vector2i(-1, 1), Vector2i(0, 1)]",
    "",
    "static func to_place(cell: Vector2i) -> Vector2:",
    "	return Vector2(sqrt(3) * (cell.x + cell.y / 2.0), 1.5 * cell.y) * SIZE",
    "",
    point && [
      "static func to_cell(place: Vector2) -> Vector2i:",
      "	# Three numbers that are always 0 together. The one with the largest mistake is worked out from the others.",
      "	var r := place.y / SIZE / 1.5",
      "	var q := place.x / SIZE / sqrt(3) - r / 2.0",
      "	var s := -q - r",
      "	var cell := Vector3(roundf(q), roundf(r), roundf(s))",
      "	var wrong := (cell - Vector3(q, r, s)).abs()",
      "	if wrong.x > wrong.y and wrong.x > wrong.z:",
      "		cell.x = -cell.y - cell.z",
      "	elif wrong.y > wrong.z:",
      "		cell.y = -cell.x - cell.z",
      "	return Vector2i(int(cell.x), int(cell.y))",
      "",
      "static func distance(a: Vector2i, b: Vector2i) -> int:",
      "	var d := a - b",
      "	return int((absi(d.x) + absi(d.y) + absi(d.x + d.y)) / 2.0)",
      "",
    ],
    "static func corners(cell: Vector2i) -> PackedVector2Array:",
    "	var points := PackedVector2Array()",
    "	for i in 6:",
    "		points.append(to_place(cell) + Vector2.from_angle(TAU * i / 6 + TAU / 12) * (SIZE - 1.5))",
    "	return points",
  );
  const unit = text(
    "extends Sprite2D",
    "class_name Unit",
    "# A duck or a fox on the field.",
    "",
    "@export var cell := Vector2i.ZERO",
    "@export var steps := 3",
    "@export var health := 5",
    "@export var strength := 2",
    "@export var far := 1 # How far it can strike",
    "@export var is_fox := false",
    given("7-s1") && "@export var heals := false",
    "",
    "var moved := false",
    "var acted := false",
    hit && "@onready var full := health",
    "",
    "func _ready():",
    "	position = Hex.to_place(cell) + Vector2(0, -12)",
    hit && [
      "",
      "func _draw():",
      "	# One small bar for each point of health",
      "	for i in full:",
      "		var place := Vector2(-full * 5 + i * 10, 38)",
      '		draw_rect(Rect2(place, Vector2(8, 7)), Color("d6453d") if i < health else Color("24343a"))',
    ],
  );
  const field = text(
    "extends Node2D",
    "# The field: " +
      (ground
        ? "its ground, who stands where, and how far somebody can go."
        : "its cells."),
    "",
    ground
      ? [
          "# g is grass, f forest, h a hill, and w the pond. Each row is moved half a cell.",
          "const MAP := [",
          ...[
            "gggfggggg",
            "ggffgghgg",
            "ghgggwwgg",
            "gggggwwfg",
            "gfgghgggg",
            "ggfgggghg",
            "ggggfgggg",
          ].map((row) => `	"${row}",`),
          "]",
          'const COLORS := {"g": Color("a5d287"), "f": Color("5f9a58"), "h": Color("cdb37a"), "w": Color("6fb7d6")}',
          'const PRICE := {"g": 1, "f": 2, "h": 2, "w": 99}',
        ]
      : ["const ROWS := 7", "const COLUMNS := 9"],
    "",
    ground
      ? "var cells := {} # What kind of ground each cell is"
      : "var cells := {}",
    point && "var pointed = null",
    reach && "var marked := {} # Cells with a color on them",
    "",
    "func _ready():",
    ground
      ? [
          "	for row in MAP.size():",
          "		for column in MAP[row].length():",
          "			cells[Vector2i(column - int(row / 2.0), row)] = MAP[row][column]",
        ]
      : [
          "	for row in ROWS:",
          "		for column in COLUMNS:",
          "			cells[Vector2i(column - int(row / 2.0), row)] = true",
        ],
    "",
    "func _draw():",
    "	for cell in cells:",
    ground
      ? "		draw_colored_polygon(Hex.corners(cell), COLORS[cells[cell]])"
      : '		draw_colored_polygon(Hex.corners(cell), Color("a5d287"))',
    reach && [
      "		if marked.has(cell):",
      "			draw_colored_polygon(Hex.corners(cell), marked[cell])",
    ],
    point && [
      "	if pointed != null:",
      "		var line := Hex.corners(pointed)",
      "		line.append(line[0])",
      "		draw_polyline(line, Color.WHITE, 4.0)",
    ],
    point && [
      "",
      "func _unhandled_input(event):",
      "	if event is InputEventMouseMotion:",
      "		var cell := Hex.to_cell(to_local(event.position))",
      "		pointed = cell if cells.has(cell) else null",
      "		queue_redraw()",
    ],
    units && [
      "",
      "func unit_at(cell: Vector2i) -> Unit:",
      "	for unit in $Units.get_children():",
      "		if unit.cell == cell and not unit.is_queued_for_deletion():",
      "			return unit",
      "	return null",
    ],
    reach && [
      "",
      "func reachable(unit: Unit) -> Dictionary:",
      "	# From cell to cell, always the cheapest one first. Each cell remembers where it came from.",
      '	var ways := {unit.cell: {"price": 0, "from": unit.cell}}',
      "	var open := [unit.cell]",
      "	while open:",
      "		open.sort_custom(func(a, b): return ways[a].price < ways[b].price)",
      "		var here: Vector2i = open.pop_front()",
      "		for side in Hex.SIDES:",
      "			var next: Vector2i = here + side",
      "			if not cells.has(next) or unit_at(next):",
      "				continue",
      "			var price: int = ways[here].price + PRICE[cells[next]]",
      "			if price <= unit.steps and (not ways.has(next) or price < ways[next].price):",
      '				ways[next] = {"price": price, "from": here}',
      "				open.append(next)",
      "	return ways",
    ],
    walk && [
      "",
      "func way_to(ways: Dictionary, goal: Vector2i) -> Array:",
      "	var way := [goal]",
      "	while ways[way[0]].from != way[0]:",
      "		way.push_front(ways[way[0]].from)",
      "	return way",
    ],
  );
  const main = text(
    "extends Node2D",
    "# The game: whose turn it is, and what a click means.",
    "",
    waves && [
      "const WAVES := [",
      '	["fox", "fox"],',
      '	["fox", "fox", "fox"],',
      '	["fox", "chief", "fox"],',
      "]",
      "const DOORS := [Vector2i(8, 0), Vector2i(6, 4), Vector2i(7, 2)]",
      'const FOX := preload("res://fox.tscn")',
      "",
    ],
    "@onready var field: Node2D = $Field",
    "",
    "var chosen: Unit",
    reach && "var ways := {}",
    (walk || turns) && "var busy := false",
    waves && "var wave := 0",
    undo && "var before := {} # Where the last duck came from",
    "",
    waves && ["func _ready():", "	next_wave()", ""],
    "func _unhandled_input(event):",
    walk && ["	if busy:", "		return"],
    turns && [
      "	if event is InputEventKey and event.pressed and event.keycode == KEY_ENTER:",
      waves
        ? [
            "		if $Screen/End.visible:",
            "			get_tree().reload_current_scene()",
            "		else:",
            "			end_turn()",
          ]
        : "		end_turn()",
    ],
    undo && [
      "	if event is InputEventKey and event.pressed and event.keycode == KEY_Z:",
      "		take_back()",
    ],
    "	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:",
    "		click(Hex.to_cell(field.to_local(event.position)))",
    preview && [
      "	if event is InputEventMouseMotion:",
      "		show_preview(Hex.to_cell(field.to_local(event.position)))",
    ],
    "",
    "func click(cell: Vector2i):",
    "	var unit: Unit = field.unit_at(cell)",
    hit && [
      "	if chosen and unit and not chosen.acted and can_strike(chosen, unit):",
      "		await strike(chosen, unit)",
      "		choose(null)",
      "		return",
    ],
    "	if unit and not unit.is_fox:",
    "		choose(unit)",
    walk && [
      "	elif chosen and not chosen.moved and ways.has(cell):",
      undo && '		before = {"unit": chosen, "cell": chosen.cell}',
      "		await go(chosen, field.way_to(ways, cell))",
      turns && "		chosen.moved = true",
      "		choose(chosen)",
    ],
    "	else:",
    "		choose(null)",
    "",
    "func choose(unit: Unit):",
    "	if chosen:",
    "		chosen.modulate = Color.WHITE",
    "	chosen = unit",
    preview && '	$Screen/Preview.text = ""',
    reach && "	field.marked = {}",
    "	if chosen:",
    "		chosen.modulate = Color(1.3, 1.3, 1.1)",
    reach && [
      turns
        ? "		ways = {} if chosen.moved else field.reachable(chosen)"
        : "		ways = field.reachable(chosen)",
      "		for cell in ways:",
      "			field.marked[cell] = Color(1, 1, 1, 0.45)",
    ],
    hit && [
      '		for other in field.get_node("Units").get_children():',
      "			if not chosen.acted and can_strike(chosen, other):",
      healer
        ? "				field.marked[other.cell] = Color(0.3, 0.6, 1, 0.5) if chosen.heals else Color(0.9, 0.2, 0.2, 0.5)"
        : "				field.marked[other.cell] = Color(0.9, 0.2, 0.2, 0.5)",
    ],
    "	field.queue_redraw()",
    walk && [
      "",
      "func go(unit: Unit, way: Array):",
      "	busy = true",
      "	for cell in way:",
      "		var step := create_tween()",
      '		step.tween_property(unit, "position", Hex.to_place(cell) + Vector2(0, -12), 0.14)',
      "		await step.finished",
      "	unit.cell = way[-1]",
      "	busy = false",
    ],
    hit && [
      "",
      "func can_strike(unit: Unit, other: Unit) -> bool:",
      healer
        ? [
            "	if unit.heals:",
            "		return not other.is_fox and other.health < other.full and Hex.distance(unit.cell, other.cell) <= unit.far",
          ]
        : false,
      "	return unit.is_fox != other.is_fox and Hex.distance(unit.cell, other.cell) <= unit.far",
      "",
      "func strike(unit: Unit, other: Unit):",
      "	busy = true",
      "	unit.acted = true",
      undo && "	before = {}",
      "	var home := unit.position",
      "	var jump := create_tween()",
      '	jump.tween_property(unit, "position", home.lerp(other.position, 0.5), 0.12)',
      '	jump.tween_property(unit, "position", home, 0.16)',
      "	await jump.finished",
      healer
        ? [
            "	if unit.heals:",
            "		other.health = mini(other.health + unit.strength, other.full)",
            "	else:",
            "		other.health -= damage(unit, other)",
          ]
        : preview || cover
          ? "	other.health -= damage(unit, other)"
          : "	other.health -= unit.strength",
      "	other.queue_redraw()",
      die && [
        "	if other.health <= 0:",
        "		var away := create_tween()",
        '		away.tween_property(other, "modulate:a", 0.0, 0.3)',
        "		await away.finished",
        "		other.queue_free()",
      ],
      "	busy = false",
      waves && "	look_at_end()",
    ],
    (preview || cover) && [
      "",
      "func damage(unit: Unit, other: Unit) -> int:",
      cover
        ? [
            "	# Forests protect, and hills make stronger.",
            "	var sum := unit.strength",
            '	if field.cells[unit.cell] == "h":',
            "		sum += 1",
            '	if field.cells[other.cell] == "f":',
            "		sum -= 1",
            "	return maxi(sum, 1)",
          ]
        : "	return unit.strength",
    ],
    preview && [
      "",
      "func show_preview(cell: Vector2i):",
      '	$Screen/Preview.text = ""',
      "	var other: Unit = field.unit_at(cell)",
      "	if chosen and other and not chosen.acted and can_strike(chosen, other):",
      healer
        ? [
            "		if chosen.heals:",
            '			$Screen/Preview.text = "Heals %d" % mini(chosen.strength, other.full - other.health)',
            "		else:",
            "			var left := maxi(other.health - damage(chosen, other), 0)",
            '			$Screen/Preview.text = "%d → %d" % [other.health, left]',
          ]
        : [
            "		var left := maxi(other.health - damage(chosen, other), 0)",
            '		$Screen/Preview.text = "%d → %d" % [other.health, left]',
          ],
      "		$Screen/Preview.position = field.to_global(other.position) + Vector2(-60, -86)",
    ],
    turns && [
      "",
      "func side(foxes: bool) -> Array:",
      '	return field.get_node("Units").get_children().filter(func(unit): return unit.is_fox == foxes and not unit.is_queued_for_deletion())',
      "",
      "func end_turn():",
      "	choose(null)",
      undo && "	before = {}",
      '	$Screen/Turn.text = "The foxes move"',
      foes
        ? "	await foxes_move()"
        : "	await get_tree().create_timer(0.8).timeout",
      waves && [
        "	if side(true).is_empty() and wave < WAVES.size():",
        "		next_wave()",
      ],
      "	for unit in side(false):",
      "		unit.moved = false",
      "		unit.acted = false",
      waves
        ? '	$Screen/Turn.text = "Wave %d of %d. Enter: end your turn" % [wave, WAVES.size()]'
        : '	$Screen/Turn.text = "Your turn. Enter: end it"',
    ],
    foes && [
      "",
      "func foxes_move():",
      "	for fox in side(true):",
      "		if side(false).is_empty():",
      "			return",
      "		ways = field.reachable(fox)",
      clever
        ? [
            "		# The best of all cells: where it can strike the weakest, or comes nearest",
            "		var best: Vector2i = fox.cell",
            "		var most := -INF",
            "		for cell in ways:",
            "			var worth := worth_of(fox, cell)",
            "			if worth > most:",
            "				most = worth",
            "				best = cell",
            "		await go(fox, field.way_to(ways, best))",
          ]
        : [
            "		var goal: Unit = nearest(fox, fox.cell)",
            "		var best: Vector2i = fox.cell",
            "		for cell in ways:",
            "			if Hex.distance(cell, goal.cell) < Hex.distance(best, goal.cell):",
            "				best = cell",
            "		await go(fox, field.way_to(ways, best))",
          ],
      clever
        ? "		var target: Unit = weakest(fox, fox.cell)"
        : "		var target: Unit = nearest(fox, fox.cell)",
      "		if target and can_strike(fox, target):",
      "			await strike(fox, target)",
      "",
      "func nearest(fox: Unit, cell: Vector2i) -> Unit:",
      "	var ducks := side(false)",
      "	ducks.sort_custom(func(a, b): return Hex.distance(a.cell, cell) < Hex.distance(b.cell, cell))",
      "	return ducks[0] if ducks else null",
    ],
    clever && [
      "",
      "func weakest(fox: Unit, cell: Vector2i) -> Unit:",
      "	var near := side(false).filter(func(duck): return Hex.distance(duck.cell, cell) <= fox.far)",
      "	near.sort_custom(func(a, b): return a.health < b.health)",
      "	return near[0] if near else null",
      "",
      "func worth_of(fox: Unit, cell: Vector2i) -> float:",
      "	var target := weakest(fox, cell)",
      "	if target:",
      "		return 100.0 - target.health * 10.0" +
        (cover ? ' + (5.0 if field.cells[cell] == "f" else 0.0)' : ""),
      "	return -float(Hex.distance(cell, nearest(fox, cell).cell))",
    ],
    waves && [
      "",
      "func next_wave():",
      "	for i in WAVES[wave].size():",
      "		var fox: Unit = FOX.instantiate()",
      "		fox.cell = DOORS[i]",
      "		while field.unit_at(fox.cell): # Somebody stands there",
      "			fox.cell += Vector2i(-1, 0)",
      '		if WAVES[wave][i] == "chief":',
      '			fox.texture = preload("res://chief.svg")',
      "			fox.health = 7",
      "			fox.strength = 3",
      '		field.get_node("Units").add_child(fox)',
      "	wave += 1",
      "",
      "func look_at_end():",
      "	if side(false).is_empty():",
      '		show_end("The foxes have the pond.\\nEnter: once more")',
      "	elif side(true).is_empty() and wave == WAVES.size():",
      '		show_end("The pond is safe!\\nEnter: once more")',
      "",
      "func show_end(words: String):",
      "	$Screen/End.text = words",
      "	$Screen/End.show()",
    ],
    undo && [
      "",
      "func take_back():",
      "	if before:",
      "		before.unit.cell = before.cell",
      "		before.unit.position = Hex.to_place(before.cell) + Vector2(0, -12)",
      "		before.unit.moved = false",
      "		choose(before.unit)",
      "		before = {}",
    ],
  );
  const somebody = (name, file, cell, more = []) =>
    node(name, "Sprite2D", [
      script("unit.gd"),
      `position = Vector2(${(Math.sqrt(3) * (cell[0] + cell[1] / 2) * 38).toFixed(1)}, ${(1.5 * cell[1] * 38 - 12).toFixed(1)})`,
      "scale = Vector2(0.8, 0.8)",
      `texture = ${ref(file + ".svg")}`,
      `cell = Vector2i(${cell.join(", ")})`,
      more,
    ]);
  const foxScene = scene(
    node("Fox", "Sprite2D", [
      script("unit.gd"),
      "scale = Vector2(0.8, 0.8)",
      `texture = ${ref("fox.svg")}`,
      "steps = 3\nhealth = 4\nstrength = 2\nis_fox = true",
    ]),
  );
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      units && script("main.gd"),
      node("Grass", "TextureRect", [
        box(0, 0, 960, 540),
        "mouse_filter = 2",
        "z_index = -5",
        `texture = ${ref("grass.svg")}`,
      ]),
      node(
        "Field",
        "Node2D",
        [from("1-s1") && script("field.gd"), "position = Vector2(200, 90)"],
        given("2-s2") &&
          node("Units", "Node2D", "", [
            somebody(
              "Guard",
              "guard",
              [2, 3],
              "steps = 3\nhealth = 8\nstrength = 2",
            ),
            somebody(
              "Archer",
              "archer",
              [0, 4],
              "steps = 3\nhealth = 5\nstrength = 2\nfar = 3",
            ),
            given("7-s1") &&
              somebody(
                "Healer",
                "healer",
                [-1, 5],
                "steps = 3\nhealth = 5\nstrength = 3\nfar = 1\nheals = true",
              ),
            !given("8-s1") && [
              somebody(
                "Red",
                "fox",
                [6, 2],
                "steps = 3\nhealth = 4\nstrength = 2\nis_fox = true",
              ),
              somebody(
                "Rust",
                "fox",
                [4, 4],
                "steps = 3\nhealth = 4\nstrength = 2\nis_fox = true",
              ),
            ],
          ]),
      ),
      given("5-s1") &&
        node(
          "Screen",
          "CanvasLayer",
          [],
          label(
            "Turn",
            [0, 10, 960, 40],
            26,
            given("8-s1")
              ? "Wave 1 of 3. Enter: end your turn"
              : "Your turn. Enter: end it",
            middle,
            outline,
          ),
          given("6-s2") &&
            label("Preview", [0, 0, 120, 36], 26, "", middle, outline),
          given("8-s1") &&
            label(
              "End",
              [260, 190, 440, 150],
              34,
              "",
              middle,
              "visible = false",
              'theme_override_styles/normal = SubResource("cloth")',
            ),
          given("8-s2") &&
            label(
              "Help",
              [0, 504, 950, 28],
              18,
              "Z: take the last way back",
              "horizontal_alignment = 2",
              outline,
            ),
        ),
    ),
    own,
  );
  const all = {
    "main.tscn": mainScene,
    "hex.gd": hex,
    "field.gd": from("1-s1") && field,
    "unit.gd": given("2-s2") && unit,
    "main.gd": units && main,
    "fox.tscn": given("8-s1") && foxScene,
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
  "guard.svg": 3,
  "archer.svg": 3,
  "fox.svg": 3,
  "healer.svg": 12,
  "chief.svg": 14,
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
  '\n[application]\n\nconfig/name="Duck Tactics"\nrun/main_scene="res://main.tscn"\n';
