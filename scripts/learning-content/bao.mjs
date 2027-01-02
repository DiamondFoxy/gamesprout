// The projects of the course Cooking Game in Godot: Bao, a panda, cooks breakfast for hungry guests.
// Each task adds one part of the kitchen.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#3a2a24" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const food = (inner) => svg(40, 40, inner);
const panda = (apron) =>
  svg(
    56,
    56,
    `<circle cx="14" cy="12" r="8" fill="#2e2a30"/><circle cx="42" cy="12" r="8" fill="#2e2a30"/><circle cx="28" cy="28" r="22" fill="#fbf7f0" ${dark}/><ellipse cx="19" cy="26" rx="6" ry="7" fill="#2e2a30"/><ellipse cx="37" cy="26" rx="6" ry="7" fill="#2e2a30"/><circle cx="20" cy="25" r="2" fill="#fff"/><circle cx="36" cy="25" r="2" fill="#fff"/><ellipse cx="28" cy="34" rx="3" ry="2" fill="#2e2a30"/><path d="M16 7q12-10 24 0l-2 6H18z" fill="${apron}" ${dark}/>`,
  );
export const pictures = {
  "pip.svg": svg(
    44,
    44,
    `<circle cx="10" cy="12" r="8" fill="#c8a890" ${dark}/><circle cx="34" cy="12" r="8" fill="#c8a890" ${dark}/><path d="M22 8q16 4 14 20-4 12-14 12T8 28Q6 12 22 8z" fill="#e0c8b0" ${dark}/><circle cx="16" cy="22" r="2.5" fill="#3a2a24"/><circle cx="28" cy="22" r="2.5" fill="#3a2a24"/><circle cx="22" cy="30" r="3" fill="#d87a7a"/>`,
  ),
  "bao.svg": panda("#ffffff"),
  "lin.svg": panda("#f0a8c0"),
  "tomato.svg": food(
    `<circle cx="20" cy="22" r="14" fill="#e0503c" ${dark}/><path d="M12 12q8-6 16 0-8 6-16 0z" fill="#4a9a4a" ${dark}/>`,
  ),
  "cut_tomato.svg": food(
    `<circle cx="14" cy="24" r="10" fill="#e0503c" ${dark}/><circle cx="14" cy="24" r="5" fill="#f4a08a"/><circle cx="27" cy="18" r="10" fill="#e0503c" ${dark}/><circle cx="27" cy="18" r="5" fill="#f4a08a"/>`,
  ),
  "lettuce.svg": food(
    `<path d="M20 5q12 0 13 11 5 10-5 15-8 6-16 0-10-5-5-15Q8 5 20 5z" fill="#7cc254" ${dark}/><path d="M20 10v22M20 18l-7-4M20 24l7-5" fill="none" stroke="#4a9a3a" stroke-width="2.5"/>`,
  ),
  "cut_lettuce.svg": food(
    `<path d="M6 16q8-8 12 2-4 8-12-2zM20 12q12-6 13 5-8 6-13-5zM10 30q8-10 14-1-4 9-14 1z" fill="#7cc254" ${dark}/>`,
  ),
  "egg.svg": food(
    `<path d="M20 5q12 12 11 20-2 10-11 10T9 25Q8 17 20 5z" fill="#fff6e4" ${dark}/>`,
  ),
  "fried_egg.svg": food(
    `<path d="M8 14q8-10 18-5 12 4 8 14-2 11-14 10Q4 32 5 22q0-5 3-8z" fill="#fffdf4" ${dark}/><circle cx="20" cy="21" r="7" fill="#ffc23a"/>`,
  ),
  "burnt_egg.svg": food(
    `<path d="M8 14q8-10 18-5 12 4 8 14-2 11-14 10Q4 32 5 22q0-5 3-8z" fill="#3a3230" ${dark}/><circle cx="20" cy="21" r="7" fill="#5a4634"/>`,
  ),
  "bread.svg": food(
    `<path d="M6 14q0-8 14-8t14 8q0 4-3 5v14H9V19q-3-1-3-5z" fill="#e8b870" ${dark}/><path d="M12 15q8-5 16 0v14H12z" fill="#f8dca8"/>`,
  ),
  "plate.svg": svg(
    52,
    52,
    `<circle cx="26" cy="26" r="23" fill="#f4f6fa" ${dark}/><circle cx="26" cy="26" r="15" fill="#e2e6ee"/>`,
  ),
  "dirty_plate.svg": svg(
    52,
    52,
    `<circle cx="26" cy="26" r="23" fill="#d8d0c0" ${dark}/><path d="M16 22q8 8 20-2M20 34q8-6 14 2" fill="none" stroke="#8a6a44" stroke-width="4" stroke-linecap="round"/>`,
  ),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.23, 0.16, 0.14, 1)",
  "theme_override_constants/outline_size = 6",
];
const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
const own = {
  cloth:
    '[sub_resource type="StyleBoxFlat" id="cloth"]\nbg_color = Color(0.23, 0.16, 0.14, 0.96)\n' +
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

  const put = from("1-s2");
  const chop = from("2-s1");
  const serve = from("2-s2");
  const plates = from("3-s1");
  const orders = from("3-s2");
  const pan = from("4-s1");
  const burn = from("4-s2");
  const patience = from("5-s1");
  const mix = from("5-s2");
  const day = from("6-s1");
  const wash = from("6-s2");
  const helper = from("7-s1");
  const rush = from("7-s2");
  const second = from("8-s1");
  const two = from("8-s2");

  const PLANS = [
    [
      "##T#L###B#E###",
      "#............#",
      "D............W",
      "#...#CC#.PP..W",
      "S............#",
      "#............X",
      "##############",
    ],
    [
      "#T#L##C#C##B##",
      "#.....#......#",
      "D.....#......W",
      "#............W",
      "S.....#......#",
      "#.....#.P.P..X",
      "####E#########",
    ],
  ];
  const plan = (rows) =>
    rows.map((row) =>
      [...row]
        .map((letter) =>
          (letter === "C" && !given("2-s1")) ||
          (letter === "W" && !given("2-s2")) ||
          (letter === "D" && !given("3-s1")) ||
          ("PBE".includes(letter) && !given("4-s1")) ||
          (letter === "X" && !given("4-s2")) ||
          (letter === "S" && !given("6-s2"))
            ? "#"
            : letter,
        )
        .join(""),
    );
  const recipes = text(
    "class_name Recipes",
    "# What can be made, and what belongs to it. The names are in the order of the alphabet.",
    "",
    "const ALL := {",
    '	"Salad": ["cut_lettuce", "cut_tomato"],',
    mix && '	"Egg on bread": ["bread", "fried_egg"],',
    mix && '	"Big breakfast": ["bread", "cut_tomato", "fried_egg"],',
    "}",
    "",
    "static func find(things: Array) -> String:",
    "	var sorted := things.duplicate()",
    "	sorted.sort()",
    "	for title in ALL:",
    "		if ALL[title] == sorted:",
    "			return title",
    '	return ""',
  );
  const kitchen = text(
    "extends Node2D",
    "class_name Kitchen",
    "# The stations of the kitchen, and what lies on them.",
    "",
    serve && "signal served(plate)",
    serve && "",
    "const SIZE := 60",
    second
      ? [
          "const PLANS := [",
          PLANS.map((rows) => [
            "	[",
            plan(rows).map((row) => `		"${row}",`),
            "	],",
          ]),
          "]",
        ]
      : ["const PLAN := [", plan(PLANS[0]).map((row) => `	"${row}",`), "]"],
    `const CRATES := {"T": "tomato", "L": "lettuce"${pan ? ', "B": "bread", "E": "egg"' : ""}}`,
    chop && 'const CHOP := {"tomato": "cut_tomato", "lettuce": "cut_lettuce"}',
    pan &&
      `const FRY := {"egg": "fried_egg"${burn ? ', "fried_egg": "burnt_egg"' : ""}}`,
    plates &&
      'const READY := ["cut_tomato", "cut_lettuce", "bread", "fried_egg"] # This may go onto a plate.',
    "",
    second && "var plan: Array = PLANS[0]",
    "static var pictures := {}",
    put &&
      "var items := {} # What lies on each cell: a name" +
        (plates ? ", or a list for a plate" : ""),
    chop && "var times := {} # How long somebody has worked on it",
    wash && ["var clean := 4", "var dirty := 0"],
    "",
    "func letter(cell: Vector2i) -> String:",
    second ? "	return plan[cell.y][cell.x]" : "	return PLAN[cell.y][cell.x]",
    "",
    "func cell_of(place: Vector2) -> Vector2i:",
    "	return Vector2i(place / SIZE)",
    "",
    "func is_free(place: Vector2) -> bool:",
    "	# All four corners of the panda have to be on the floor.",
    "	for corner in [Vector2(-18, -18), Vector2(18, -18), Vector2(-18, 18), Vector2(18, 18)]:",
    '		if letter(cell_of(place + corner)) != ".":',
    "			return false",
    "	return true",
    "",
    "func use(cell: Vector2i, hand):",
    "	# Somebody presses the key here. The answer is what is in the hand afterwards.",
    "	var here := letter(cell)",
    "	if hand == null and CRATES.has(here):",
    "		return CRATES[here]",
    plates &&
      (wash
        ? [
            '	if here == "D":',
            "		if clean > 0 and (hand == null or hand in READY):",
            "			clean -= 1",
            "			return [] if hand == null else [hand]",
            "		return hand",
          ]
        : [
            '	if here == "D" and (hand == null or hand in READY):',
            "		return [] if hand == null else [hand]",
          ]),
    burn && [
      '	if here == "X":',
      "		return [] if hand is Array else null # The plate stays.",
    ],
    serve && [
      '	if here == "W":',
      plates ? "		if hand is Array and not hand.is_empty():" : "		if hand != null:",
      "			served.emit(hand)",
      "			return null",
      "		return hand",
    ],
    put && [
      "	var there = items.get(cell)",
      chop && '	if hand == null and here == "C" and CHOP.has(there):',
      chop && "		return null # It stays there until it is cut.",
      "	if hand == null: # Take it",
      "		items.erase(cell)",
      chop && "		times.erase(cell)",
      "		return there",
      "	if there == null:",
      "		if fits(here, hand): # Put it down",
      "			items[cell] = hand",
      "			return null",
      plates && [
        "	elif there is Array and hand in READY: # Onto the plate that stands there",
        "		there.append(hand)",
        "		return null",
        "	elif hand is Array and there in READY: # Onto the plate in the hand",
        "		hand.append(there)",
        "		items.erase(cell)",
        chop && "		times.erase(cell)",
      ],
    ],
    "	return hand",
    put && [
      "",
      "func fits(here: String, hand) -> bool:",
      chop && ['	if here == "C":', "		return CHOP.has(hand)"],
      pan && ['	if here == "P":', '		return hand == "egg"'],
      '	return here == "#"',
    ],
    chop && [
      "",
      "func work(cell: Vector2i, delta: float):",
      "	# Somebody holds the key here.",
      '	if letter(cell) == "C" and CHOP.has(items.get(cell)):',
      "		times[cell] = times.get(cell, 0.0) + delta",
      "		if times[cell] > 1.2:",
      "			items[cell] = CHOP[items[cell]]",
      "			times.erase(cell)",
      wash && [
        '	elif letter(cell) == "S" and dirty > 0:',
        "		times[cell] = times.get(cell, 0.0) + delta",
        "		if times[cell] > 1.0:",
        "			dirty -= 1",
        "			clean += 1",
        "			times.erase(cell)",
      ],
    ],
    "",
    "func _process(" + (pan ? "delta" : "_delta") + "):",
    pan && [
      "	for cell in items:",
      '		if letter(cell) == "P" and FRY.has(items[cell]):',
      "			times[cell] = times.get(cell, 0.0) + delta",
      burn ? "			# Frying takes four seconds, and burning eight more." : false,
      burn
        ? '			if times[cell] > (4.0 if items[cell] == "egg" else 8.0):'
        : "			if times[cell] > 4.0:",
      "				items[cell] = FRY[items[cell]]",
      "				times[cell] = 0.0",
    ],
    "	queue_redraw()",
    "",
    "func _draw():",
    second ? "	for y in plan.size():" : "	for y in PLAN.size():",
    second ? "		for x in plan[y].length():" : "		for x in PLAN[y].length():",
    "			var cell := Vector2i(x, y)",
    "			var place := Vector2(cell * SIZE)",
    "			var here := letter(cell)",
    '			var color: Color = COLORS.get(here, Color("b8764a"))',
    '			if here == "." and (x + y) % 2 == 0:',
    "				color = color.darkened(0.05)",
    "			draw_rect(Rect2(place, Vector2.ONE * SIZE), color)",
    '			if here != ".":',
    "				draw_rect(Rect2(place + Vector2.ONE * 2, Vector2.ONE * (SIZE - 4)), color.lightened(0.15))",
    "			if CRATES.has(here):",
    "				show_item(CRATES[here], place + Vector2.ONE * 30, 1.0)",
    plates && [
      '			elif here == "D"' + (wash ? " and clean > 0:" : ":"),
      "				show_item([], place + Vector2.ONE * 30, 1.0)",
    ],
    wash && [
      '			elif here == "S" and dirty > 0:',
      '				show_item("dirty_plate", place + Vector2.ONE * 30, 0.8)',
    ],
    put && [
      "			if items.has(cell):",
      "				show_item(items[cell], place + Vector2.ONE * 30, 1.0)",
    ],
    chop && [
      "			if times.get(cell, 0.0) > 0.0: # How far it is",
      burn
        ? '				var all := 8.0 if str(items.get(cell)) == "fried_egg" else 4.0 if here == "P" else 1.2'
        : pan
          ? '				var all := 4.0 if here == "P" else 1.2'
          : "				var all := 1.2",
      burn
        ? '				var bar := Color("e0503c") if str(items.get(cell)) == "fried_egg" else Color("7cc254")'
        : '				var bar := Color("7cc254")',
      "				draw_rect(Rect2(place + Vector2(6, 50), Vector2(48.0 * minf(times[cell] / all, 1.0), 6)), bar)",
    ],
    "",
    "func show_item(item, place: Vector2, size: float):",
    plates && [
      "	if item is Array: # A plate, and what lies on it",
      '		show_item("plate", place, size)',
      "		for i in item.size():",
      "			show_item(item[i], place + Vector2(i * 14 - (item.size() - 1) * 7, 0) * size, size * 0.7)",
      "		return",
    ],
    "	var wide := picture(item).get_size() * size",
    "	draw_texture_rect(picture(item), Rect2(place - wide / 2.0, wide), false)",
    "",
    "static func picture(title: String) -> Texture2D:",
    "	# Load each one only once, and keep it. Otherwise, it is gone before it is drawn.",
    "	if not pictures.has(title):",
    '		pictures[title] = load("res://%s.svg" % title)',
    "	return pictures[title]",
    "",
    `const COLORS := {".": Color("f0dcb8")${chop ? ', "C": Color("d8b070")' : ""}${serve ? ', "W": Color("6ab0c8")' : ""}${pan ? ', "P": Color("50505c")' : ""}${burn ? ', "X": Color("6a6460")' : ""}${wash ? ', "S": Color("8ac0e0")' : ""}}`,
  );
  const cook = text(
    "extends Sprite2D",
    "class_name Cook",
    "# A panda who walks, and has one thing in the paws.",
    "",
    "const SPEED := 230.0",
    "",
    "@export var keys := [KEY_LEFT, KEY_RIGHT, KEY_UP, KEY_DOWN, KEY_SPACE]",
    "",
    "var hand = null",
    "var looks := Vector2i.DOWN",
    "",
    "@onready var kitchen: Kitchen = get_parent()",
    "",
    "func _process(delta):",
    "	var way := Vector2(0, 0)",
    "	way.x = float(Input.is_key_pressed(keys[1])) - float(Input.is_key_pressed(keys[0]))",
    "	way.y = float(Input.is_key_pressed(keys[3])) - float(Input.is_key_pressed(keys[2]))",
    "	if way != Vector2.ZERO:",
    "		looks = Vector2i(Vector2(way.x, 0 if way.x else way.y))",
    "		way = way.normalized() * SPEED * delta",
    "		# First to the side, and then up or down. So the panda slides along the counter.",
    "		if kitchen.is_free(position + Vector2(way.x, 0)):",
    "			position.x += way.x",
    "		if kitchen.is_free(position + Vector2(0, way.y)):",
    "			position.y += way.y",
    chop && [
      "	if Input.is_key_pressed(keys[4]):",
      "		kitchen.work(before(), delta)",
    ],
    "	queue_redraw()",
    "",
    "func before() -> Vector2i:",
    "	# The cell in front of the panda",
    "	return kitchen.cell_of(position) + looks",
    "",
    "func _unhandled_key_input(event):",
    "	if event.pressed and not event.echo and event.keycode == keys[4]:",
    "		hand = kitchen.use(before(), hand)",
    "",
    "func _draw():",
    "	# A frame shows which place is meant.",
    "	var target := Vector2(before() * kitchen.SIZE) - position",
    "	draw_rect(Rect2(target + Vector2.ONE * 2, Vector2.ONE * 56), Color(1, 1, 1, 0.5), false, 3.0)",
    "	if hand != null:",
    plates
      ? [
          "		var things: Array = hand if hand is Array else [hand]",
          "		if hand is Array:",
          '			draw_texture(Kitchen.picture("plate"), Vector2(-26, -4))',
          "		for i in things.size():",
          "			draw_texture(Kitchen.picture(things[i]), Vector2(i * 14 - (things.size() - 1) * 7 - 20, 0))",
        ]
      : "		draw_texture(Kitchen.picture(hand), Vector2(-20, 0))",
  );
  const assistant = text(
    "extends Sprite2D",
    "class_name Helper",
    "# Pip, a mouse, chops" +
      (wash ? " and washes" : "") +
      ". He looks for work by himself.",
    "",
    "const SPEED := 90.0",
    "",
    "var job := Vector2i(-1, -1)",
    "var path := PackedVector2Array()",
    "var ways := AStarGrid2D.new()",
    "",
    "@onready var kitchen: Kitchen = get_parent()",
    "",
    "func _ready():",
    "	learn_ways()",
    "",
    "func learn_ways():",
    `	ways.region = Rect2i(0, 0, ${second ? "kitchen.plan[0].length(), kitchen.plan.size()" : "kitchen.PLAN[0].length(), kitchen.PLAN.size()"})`,
    "	ways.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_NEVER",
    "	ways.update()",
    "	for y in ways.region.size.y:",
    "		for x in ways.region.size.x:",
    '			ways.set_point_solid(Vector2i(x, y), kitchen.letter(Vector2i(x, y)) != ".")',
    "	job = Vector2i(-1, -1)",
    "",
    "func _process(delta):",
    "	if job.x < 0 or not has_work(job):",
    "		find_job()",
    "	elif not path.is_empty():",
    "		position = position.move_toward(path[0], SPEED * delta)",
    "		if position == path[0]:",
    "			path.remove_at(0)",
    "	else:",
    "		kitchen.work(job, delta * 0.6) # Small paws are slower.",
    "",
    "func has_work(cell: Vector2i) -> bool:",
    '	if kitchen.letter(cell) == "S":',
    "		return kitchen.dirty > 0",
    '	return kitchen.letter(cell) == "C" and kitchen.CHOP.has(kitchen.items.get(cell))',
    "",
    "func find_job():",
    "	job = Vector2i(-1, -1)",
    "	for y in ways.region.size.y:",
    "		for x in ways.region.size.x:",
    "			if has_work(Vector2i(x, y)) and go_beside(Vector2i(x, y)):",
    "				job = Vector2i(x, y)",
    "				return",
    "",
    "func go_beside(cell: Vector2i) -> bool:",
    "	for side in [Vector2i.DOWN, Vector2i.UP, Vector2i.LEFT, Vector2i.RIGHT]:",
    "		var place: Vector2i = cell + side",
    "		if ways.is_in_boundsv(place) and not ways.is_point_solid(place):",
    "			path = PackedVector2Array()",
    "			for step in ways.get_id_path(kitchen.cell_of(position), place):",
    "				path.append(Vector2(step) * kitchen.SIZE + Vector2.ONE * 30)",
    "			return not path.is_empty()",
    "	return false",
  );
  const main = text(
    "extends Node2D",
    "# The guests: what they want, and how happy they are.",
    "",
    day && ["const DAY := 150.0 # Seconds", ""],
    "var points := 0",
    orders && ["var orders := []", "var next_order := 0.5"],
    day && "var left := DAY",
    second && "var number := 0",
    "",
    "func _ready():",
    "	$Kitchen.served.connect(serve)",
    two && "	$Kitchen/Lin.keys = [KEY_A, KEY_D, KEY_W, KEY_S, KEY_F]",
    "	show_all()",
    orders && [
      "",
      "func _process(delta):",
      day && ["	left -= delta", "	if left <= 0.0:", "		end_day()", "		return"],
      "	next_order -= delta",
      "	if orders.size() < 4 and next_order <= 0.0:",
      rush ? ["		next_order = 6.0 if is_rush() else 13.0"] : "		next_order = 12.0",
      "		new_order()",
      patience && [
        "	for order in orders.duplicate():",
        "		order.time -= delta",
        "		if order.time <= 0.0: # This guest goes home.",
        "			orders.erase(order)",
        '			say("A guest has gone.")',
        "			points = maxi(points - 10, 0)",
      ],
      "	show_all()",
      "",
      "func new_order():",
      mix
        ? "	var title: String = Recipes.ALL.keys().pick_random()"
        : '	var title := "Salad"',
      patience
        ? [
            "	# More work, more time",
            "	var all: float = 25.0 + Recipes.ALL[title].size() * 12.0",
            '	orders.append({"title": title, "time": all, "all": all})',
          ]
        : '	orders.append({"title": title})',
    ],
    rush && [
      "",
      "func is_rush() -> bool:",
      "	# In the middle of the day, everybody is hungry.",
      "	return left > DAY * 0.35 and left < DAY * 0.6",
    ],
    "",
    "func serve(plate):",
    plates
      ? [
          "	var title := Recipes.find(plate)",
          orders
            ? [
                "	for order in orders:",
                "		if order.title == title:",
                "			orders.erase(order)",
                patience
                  ? [
                      "			# 10 for each part, and up to 10 more for being quick",
                      "			points += Recipes.ALL[title].size() * 10 + int(10.0 * order.time / order.all)",
                    ]
                  : "			points += Recipes.ALL[title].size() * 10",
                '			say("Thank you!")',
                wash && "			bring_back()",
                "			return",
                '	say("Nobody has ordered this.")',
                wash && "	bring_back()",
              ]
            : [
                '	if title != "":',
                "		points += 20",
                '	say(title + "! Thank you." if title != "" else "What is this?")',
                "	show_all()",
              ],
        ]
      : [
          '	if plate in ["cut_tomato", "cut_lettuce"]:',
          "		points += 10",
          '		say("Thank you!")',
          "	else:",
          '		say("It is not cut yet.")',
          "	show_all()",
        ],
    wash && [
      "",
      "func bring_back():",
      "	# The guest eats, and then the plate is dirty.",
      "	await get_tree().create_timer(5.0).timeout",
      "	$Kitchen.dirty += 1",
    ],
    "",
    "func say(words: String):",
    "	$Say.text = words",
    day && [
      "",
      "func end_day():",
      "	set_process(false)",
      "	get_tree().paused = true",
      "	var stars := int(points >= 60) + int(points >= 120) + int(points >= 180)",
      '	$End/Words.text = "The day is over\\n\\n%d points\\nStars: %d of 3\\n\\nEnter: " % [points, stars] + ' +
        (second ? '("the next day" if stars > 0 else "again")' : '"again"'),
      "	$End.show()",
      "",
      "func _unhandled_key_input(event):",
      "	if event.pressed and event.keycode == KEY_ENTER and $End.visible:",
      "		get_tree().paused = false",
      second
        ? ["		if points >= 60:", "			number += 1", "		begin()"]
        : "		get_tree().reload_current_scene()",
      two && [
        "	if event.pressed and event.keycode == KEY_F and not $Kitchen/Lin.visible:",
        "		$Kitchen/Lin.show() # A second player joins.",
        "		$Kitchen/Lin.process_mode = PROCESS_MODE_INHERIT",
      ],
    ],
    second && [
      "",
      "func begin():",
      "	# Another day, and maybe another kitchen",
      "	points = 0",
      "	left = DAY",
      "	orders.clear()",
      "	next_order = 0.5",
      "	var kitchen := $Kitchen",
      "	kitchen.plan = kitchen.PLANS[number % kitchen.PLANS.size()]",
      "	kitchen.items.clear()",
      "	kitchen.times.clear()",
      "	kitchen.clean = 4",
      "	kitchen.dirty = 0",
      '	for cook in get_tree().get_nodes_in_group("cooks"):',
      "		cook.hand = null",
      "		cook.position = Vector2(150, 270)",
      "	$Kitchen/Pip.position = Vector2(210, 330)",
      "	$Kitchen/Pip.learn_ways()",
      "	$End.hide()",
      "	set_process(true)",
      '	say("Day %d" % (number + 1))',
    ],
    "",
    "func show_all():",
    '	$Points.text = "%d points" % points',
    day && '	$Clock.text = "%d" % ceilf(left)',
    rush && '	$Clock.modulate = Color("ff9a6a") if is_rush() else Color.WHITE',
    orders && "	queue_redraw()",
    orders && [
      "",
      "func _draw():",
      "	for i in orders.size():",
      "		var place := Vector2(60 + i * 165, 10)",
      '		draw_rect(Rect2(place, Vector2(155, 82)), Color("fbf4e4"))',
      '		draw_string(ThemeDB.fallback_font, place + Vector2(8, 22), orders[i].title, HORIZONTAL_ALIGNMENT_LEFT, -1, 17, Color("3a2a24"))',
      "		var parts: Array = Recipes.ALL[orders[i].title]",
      "		for n in parts.size():",
      "			draw_texture(Kitchen.picture(parts[n]), place + Vector2(8 + n * 46, 30))",
      patience && [
        "		var share: float = orders[i].time / orders[i].all",
        '		draw_rect(Rect2(place + Vector2(0, 76), Vector2(155.0 * share, 6)), Color("e0503c").lerp(Color("7cc254"), share))',
      ],
    ],
  );
  const words = (name, where, size, content, ...rest) =>
    label(name, where, size, content, middle, outline, ...rest);
  const panda = (name, file, ...more) =>
    node(name, "Sprite2D", [
      "position = Vector2(150, 270)",
      "z_index = 1",
      script("cook.gd"),
      `texture = ${ref(file)}`,
      ...more,
    ]);
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      given("2-s2") && ["process_mode = 3", script("main.gd")],
      node("Wall", "ColorRect", [
        box(0, 0, 960, 540),
        "z_index = -5",
        "mouse_filter = 2",
        "color = Color(0.36, 0.25, 0.22, 1)",
      ]),
      node(
        "Kitchen",
        "Node2D",
        [
          "position = Vector2(60, 105)",
          given("2-s2") && "process_mode = 1",
          from("1-s1") && script("kitchen.gd"),
        ],
        given("7-s1") &&
          node("Pip", "Sprite2D", [
            "position = Vector2(210, 330)",
            script("helper.gd"),
            `texture = ${ref("pip.svg")}`,
          ]),
        panda("Bao", "bao.svg"),
        given("8-s2") &&
          panda("Lin", "lin.svg", "visible = false", "process_mode = 4"),
      ),
      given("2-s2") && words("Points", [730, 12, 220, 36], 26, "0 points"),
      given("6-s1") && words("Clock", [730, 46, 220, 44], 32, "150"),
      given("2-s2") && words("Say", [200, 494, 560, 40], 22, ""),
      given("6-s1") &&
        node(
          "End",
          "Panel",
          [
            box(300, 120, 360, 260),
            "visible = false",
            "z_index = 3",
            'theme_override_styles/panel = SubResource("cloth")',
          ],
          label("Words", [0, 0, 360, 260], 24, "", middle),
        ),
    ),
    own,
  ).replace(
    /(\[node name="(?:Bao|Lin)" type="Sprite2D" parent="Kitchen")\]/g,
    '$1 groups=["cooks"]]',
  );
  const stub = (whole, lines = 3) =>
    whole.split("\n").slice(0, lines).join("\n") + "\n";
  const all = {
    "main.tscn": mainScene,
    "kitchen.gd": from("1-s1") && kitchen,
    "cook.gd": from("1-s1") ? cook : stub(cook),
    "main.gd": given("2-s2") && (serve ? main : stub(main)),
    "recipes.gd": given("3-s1") && (plates ? recipes : stub(recipes)),
    "helper.gd": given("7-s1") && (helper ? assistant : stub(assistant)),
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
  "cut_tomato.svg": 2,
  "cut_lettuce.svg": 2,
  "plate.svg": 4,
  "egg.svg": 6,
  "bread.svg": 6,
  "fried_egg.svg": 6,
  "burnt_egg.svg": 7,
  "dirty_plate.svg": 11,
  "pip.svg": 12,
  "lin.svg": 15,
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
  '\n[application]\n\nconfig/name="Breakfast with Bao"\nrun/main_scene="res://main.tscn"\n';
