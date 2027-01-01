// The projects of the course Farming Game in Godot: a rabbit on a small farm. It tills, sows,
// waters and harvests, sleeps, sells and buys. Each task adds one part of the game.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";

export { TASKS };
const dark =
  'stroke="#2b2a1f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
let seed = 57;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const CELL = 60;
/** The field lies on these cells. */
const FIELD = { x: 5, y: 2, w: 8, h: 5 };
const plant = (body) => svg(60, 60, body);
const stem =
  '<path d="M30 56V36" stroke="#4a8f3c" stroke-width="5" stroke-linecap="round"/>';
const leaves = (s) =>
  `<path d="M30 50q-${14 * s}-2-${16 * s}-${14 * s} ${14 * s} 0 ${16 * s} ${14 * s}M30 50q${14 * s}-2 ${16 * s}-${14 * s}-${14 * s} 0-${16 * s} ${14 * s}z" fill="#62b04c" ${dark}/>`;
export const pictures = {
  "meadow.svg": svg(
    960,
    540,
    `<rect width="960" height="540" fill="#8fc46a"/>` +
      Array.from({ length: 120 }, () => {
        const [x, y] = [(chance() * 950) | 0, (20 + chance() * 510) | 0];
        return `<path d="M${x} ${y}l-3-8M${x + 4} ${y}v-10M${x + 8} ${y}l3-8" stroke="#79ae57" stroke-width="3" stroke-linecap="round"/>`;
      }).join("") +
      `<rect x="${FIELD.x * CELL - 10}" y="${FIELD.y * CELL - 10}" width="${FIELD.w * CELL + 20}" height="${FIELD.h * CELL + 20}" rx="14" fill="#a8cf78" stroke="#7a5a36" stroke-width="5" stroke-dasharray="4 18" stroke-linecap="round"/>`,
  ),
  "house.svg": svg(
    200,
    170,
    `<rect x="24" y="70" width="152" height="92" fill="#e9d5a9" ${dark}/><path d="M8 78L100 10l92 68z" fill="#b9533c" ${dark}/><rect x="82" y="102" width="38" height="60" rx="4" fill="#7a5a36" ${dark}/><circle cx="111" cy="134" r="3" fill="#f6d365"/><rect x="38" y="96" width="30" height="28" fill="#9fd0f0" ${dark}/><rect x="134" y="96" width="30" height="28" fill="#9fd0f0" ${dark}/>`,
  ),
  "rabbit.svg": svg(
    60,
    72,
    `<path d="M20 26q-12-26 2-24 8 4 6 24M40 26q12-26-2-24-8 4-6 24" fill="#e8dccb" ${dark}/><ellipse cx="30" cy="54" rx="17" ry="15" fill="#4f7fb5" ${dark}/><circle cx="30" cy="34" r="16" fill="#e8dccb" ${dark}/><circle cx="24" cy="33" r="2.6" fill="#2b2a1f"/><circle cx="36" cy="33" r="2.6" fill="#2b2a1f"/><path d="M27 40h6l-3 4z" fill="#d98a8a" ${dark}/><path d="M18 66v4M42 66v4" stroke-width="7" ${dark}/>`,
  ),
  "sprout.svg": plant(
    `<path d="M30 54V42" stroke="#4a8f3c" stroke-width="4" stroke-linecap="round"/><path d="M30 44q-10-2-10-10 10 0 10 10M30 44q10-2 10-10-10 0-10 10" fill="#8fd06c" ${dark}/>`,
  ),
  "leaf.svg": plant(stem + leaves(1.15)),
  "turnip.svg": plant(
    `${leaves(1)}<path d="M14 42q16-12 32 0 2 14-16 17-18-3-16-17z" fill="#f3ecf5" ${dark}/><path d="M14 42q16-12 32 0-16 8-32 0z" fill="#b46bb0" ${dark}/>`,
  ),
  "sunflower.svg": plant(
    `${stem}<path d="M30 54q-12 0-14-10 12 0 14 10z" fill="#62b04c" ${dark}/>${Array.from({ length: 10 }, (_, n) => `<ellipse cx="30" cy="9" rx="5" ry="9" fill="#f6c431" ${dark} transform="rotate(${n * 36} 30 24)"/>`).join("")}<circle cx="30" cy="24" r="9" fill="#7a4a24" ${dark}/>`,
  ),
  "pumpkin.svg": plant(
    `<path d="M30 20q-2-10 6-12" stroke="#4a8f3c" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="16" cy="40" rx="12" ry="16" fill="#e07a2e" ${dark}/><ellipse cx="44" cy="40" rx="12" ry="16" fill="#e07a2e" ${dark}/><ellipse cx="30" cy="40" rx="12" ry="18" fill="#f09440" ${dark}/>`,
  ),
  "hen.svg": svg(
    56,
    52,
    `<path d="M8 20q-6 24 18 26 22 0 20-22 0-4-2-8-4 8-14 8-12 0-22-4z" fill="#fff" ${dark}/><circle cx="42" cy="14" r="9" fill="#fff" ${dark}/><path d="M37 6q2-6 5-2 4-5 6 2z" fill="#d6453d" ${dark}/><path d="M50 14l7 2-7 3z" fill="#f0a63a" ${dark}/><circle cx="44" cy="13" r="2" fill="#2b2a1f"/><path d="M22 45v6M32 45v6" ${dark}/>`,
  ),
  "egg.svg": svg(
    24,
    30,
    `<ellipse cx="12" cy="17" rx="9" ry="11" fill="#fff6e0" ${dark}/>`,
  ),
  "box.svg": svg(
    64,
    56,
    `<rect x="4" y="16" width="56" height="36" rx="4" fill="#a8743f" ${dark}/><path d="M4 28h56M4 40h56" ${dark}/><path d="M10 16l6-12h32l6 12z" fill="#c48d52" ${dark}/>`,
  ),
};
/** Any node. Its children follow as further arguments. */
const node = (name, type, props = [], ...kids) => ({
  ...{ name, type, props: [props].flat(Infinity).filter(Boolean) },
  kids: kids.flat(Infinity).filter(Boolean),
});
const ref = (file) => `ExtResource("${file}")`;
const script = (file) => `script = ${ref(file)}`;
const TYPES = { gd: "Script", svg: "Texture2D", tscn: "PackedScene" };
/** Writes a scene. The files that it uses are found by themselves. */
function scene(root) {
  const files = new Set();
  const lines = [];
  const walk = (one, parent) => {
    const body = one.props.join("\n");
    for (const found of body.matchAll(/ExtResource\("(.+?)"\)/g))
      files.add(found[1]);
    lines.push(
      `[node name="${one.name}" type="${one.type}"${parent === null ? "" : ` parent="${parent}"`}]` +
        (body ? "\n" + body : ""),
    );
    const here =
      parent === null
        ? "."
        : parent === "."
          ? one.name
          : `${parent}/${one.name}`;
    for (const kid of one.kids) walk(kid, here);
  };
  walk(root, null);
  return (
    [
      "[gd_scene format=3]",
      ...[...files].map(
        (file) =>
          `[ext_resource type="${TYPES[file.split(".").at(-1)]}" path="res://${file}" id="${file}"]`,
      ),
      ...lines,
    ].join("\n\n") + "\n"
  );
}
const box = (x, y, w, h) =>
  `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + w}.0\noffset_bottom = ${y + h}.0`;
const label = (name, [x, y, w, h], size, content, ...more) =>
  node(name, "Label", [
    box(x, y, w, h),
    `theme_override_font_sizes/font_size = ${size}`,
    "theme_override_colors/font_outline_color = Color(0.17, 0.16, 0.12, 1)",
    "theme_override_constants/outline_size = 8",
    `text = "${content}"`,
    ...more,
  ]);

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const till = from("1-s2");
  const sow = from("2-s1");
  const water = from("2-s2");
  const clock = from("3-s1");
  const sleep = from("3-s2");
  const harvest = from("4-s1");
  const light = from("4-s2");
  const sell = from("5-s1");
  const shop = from("5-s2");
  const rain = from("6-s1");
  const hen = from("6-s2");
  const energy = from("7-s1");
  const order = from("7-s2");
  const saves = from("8-s1");
  const last = from("8-s2");

  const rabbit = text(
    "extends Sprite2D",
    "# The rabbit walks with the arrow keys, and looks at one cell.",
    "",
    "const SPEED := 200.0",
    "const CELL := 60",
    "",
    "var facing := Vector2i.DOWN",
    "",
    "func _process(delta):",
    '	var way := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")',
    "	if way:",
    "		position += way * SPEED * delta",
    "		position = position.clamp(Vector2(30, 90), Vector2(930, 510))",
    "		# The stronger direction decides where it looks.",
    "		if absf(way.x) > absf(way.y):",
    "			facing = Vector2i(int(signf(way.x)), 0)",
    "			flip_h = way.x < 0",
    "		else:",
    "			facing = Vector2i(0, int(signf(way.y)))",
    "	$Mark.global_position = cell_ahead() * CELL + Vector2i(2, 2)",
    "",
    "func cell_ahead() -> Vector2i:",
    "	return Vector2i((position / CELL).floor()) + facing",
  );
  const crops = text(
    "class_name Crops",
    "# Every plant: days until it is ripe, the price of its seed, and what it brings.",
    "",
    "const ALL := {",
    '	"turnip": {"days": 2, "seed": 10, "price": 16},',
    '	"sunflower": {"days": 3, "seed": 20, "price": 46},',
    '	"pumpkin": {"days": 4, "seed": 40, "price": 130},',
    "}",
  );
  const field = text(
    "extends Node2D",
    "# The field: which cells are tilled, what grows there, and if it is wet.",
    "",
    "const CELL := 60",
    `const AREA := Rect2i(${FIELD.x}, ${FIELD.y}, ${FIELD.w}, ${FIELD.h})`,
    sow && [
      "# Keep the pictures. A picture that is only loaded for drawing is gone at once.",
      "const PICTURES := {",
      '	"sprout": preload("res://sprout.svg"),',
      '	"leaf": preload("res://leaf.svg"),',
      '	"turnip": preload("res://turnip.svg"),',
      '	"sunflower": preload("res://sunflower.svg"),',
      '	"pumpkin": preload("res://pumpkin.svg"),',
      "}",
    ],
    "",
    "var soil := {} # For each tilled cell, what is there",
    "",
    "func till(cell: Vector2i) -> bool:",
    "	if not AREA.has_point(cell) or soil.has(cell):",
    "		return false",
    water || sow
      ? `	soil[cell] = {"crop": "", "age": 0${water ? ', "wet": false' : ""}}`
      : "	soil[cell] = {}",
    "	queue_redraw()",
    "	return true",
    sow && [
      "",
      "func sow(cell: Vector2i, crop: String) -> bool:",
      "	if not soil.has(cell) or soil[cell].crop:",
      "		return false",
      "	soil[cell].crop = crop",
      "	soil[cell].age = 0",
      "	queue_redraw()",
      "	return true",
    ],
    water && [
      "",
      "func pour(cell: Vector2i) -> bool:",
      "	if not soil.has(cell) or soil[cell].wet:",
      "		return false",
      "	soil[cell].wet = true",
      "	queue_redraw()",
      "	return true",
    ],
    sleep && [
      "",
      "func grow():",
      "	# Only what was wet has grown. In the morning, everything is dry again.",
      "	for cell in soil:",
      "		var spot: Dictionary = soil[cell]",
      "		if spot.crop and spot.wet:",
      "			spot.age += 1",
      "		spot.wet = false",
      "	queue_redraw()",
    ],
    (harvest || sow) && [
      "",
      "func is_ripe(cell: Vector2i) -> bool:",
      "	if not soil.has(cell) or not soil[cell].crop:",
      "		return false",
      "	return soil[cell].age >= Crops.ALL[soil[cell].crop].days",
    ],
    harvest && [
      "",
      "func harvest(cell: Vector2i) -> String:",
      "	var crop: String = soil[cell].crop",
      '	soil[cell].crop = ""',
      "	queue_redraw()",
      "	return crop",
    ],
    "",
    "func _draw():",
    "	for cell in soil:",
    "		var place := Vector2(cell) * CELL",
    water
      ? '		var color := Color("6b4226") if soil[cell].wet else Color("a8743f")'
      : '		var color := Color("a8743f")',
    "		draw_rect(Rect2(place + Vector2(3, 3), Vector2(54, 54)), color)",
    "		for i in 3:",
    "			draw_line(place + Vector2(8, 15 + i * 15), place + Vector2(52, 15 + i * 15), color.darkened(0.2), 3.0)",
    sow && [
      "		if soil[cell].crop:",
      "			draw_texture(picture_of(cell), place)",
      "",
      "func picture_of(cell: Vector2i) -> Texture2D:",
      "	if is_ripe(cell):",
      "		return PICTURES[soil[cell].crop]",
      '	return PICTURES["sprout" if soil[cell].age == 0 else "leaf"]',
    ],
  );
  const tools = `const TOOLS := ["hoe"${sow ? ', "turnip"' : ""}${shop ? ', "sunflower", "pumpkin"' : ""}${water ? ', "can"' : ""}]`;
  const main = text(
    "extends Node2D",
    "# The farm: tools" +
      (clock ? ", days" : "") +
      (sell ? ", money" : "") +
      " and everything between them.",
    "",
    till && tools,
    clock && [
      "const MORNING := 6.0",
      "const NIGHT := 22.0",
      "const HOURS_PER_SECOND := 0.25",
    ],
    saves && 'const FILE := "user://farm.json"',
    last && "const LAST_DAY := 12",
    "",
    till && "var tool := 0",
    clock && ["var day := 1", "var hour := MORNING"],
    (harvest || sell) && "var bag := {}",
    sell && "var coins := 30",
    shop && 'var seeds := {"turnip": 3, "sunflower": 0, "pumpkin": 0}',
    rain && "var raining := false",
    energy && "var energy := 20",
    order && [
      'var order := {"crop": "turnip", "count": 3, "day": 5, "coins": 40}',
    ],
    "",
    "func _ready():",
    hen && "	$Hen.laid.connect(func(place): $Eggs.add_child(egg_at(place)))",
    shop && [
      "	for button in $Screen/Shop.get_children():",
      "		button.pressed.connect(buy.bind(button.name.to_lower()))",
    ],
    saves && "	load_farm()",
    "	show_all()",
    clock && [
      "",
      "func _process(delta):",
      last && "	if $Screen/End.visible:",
      last && "		return",
      "	hour += delta * HOURS_PER_SECOND",
      "	if hour >= NIGHT:",
      sleep ? "		sleep()" : "		hour = MORNING",
      !sleep && "		day += 1",
      '	$Screen/Clock.text = "Day %d  %02d:%02d" % [day, int(hour), int(hour * 6) % 6 * 10]',
      light && "	$Light.color = light_at(hour)",
    ],
    light && [
      "",
      "func light_at(now: float) -> Color:",
      "	# Blue mornings, white days, orange evenings, and dark nights",
      "	if now < 8.0:",
      '		return Color("b9c8f0").lerp(Color.WHITE, (now - 6.0) / 2.0)',
      "	if now < 17.0:",
      "		return Color.WHITE",
      "	if now < 19.5:",
      '		return Color.WHITE.lerp(Color("ffc48a"), (now - 17.0) / 2.5)',
      '	return Color("ffc48a").lerp(Color("5a64a8"), (now - 19.5) / 2.5)',
    ],
    till && [
      "",
      "func _unhandled_input(event):",
      "	if not event is InputEventKey or not event.pressed or event.echo:",
      "		return",
      last && [
        "	if $Screen/End.visible:",
        "		if event.keycode == KEY_ENTER:",
        "			begin_again()",
        "		return",
      ],
      "	if event.keycode >= KEY_1 and event.keycode < KEY_1 + TOOLS.size():",
      "		tool = event.keycode - KEY_1",
      "		show_all()",
      '	elif event.is_action_pressed("ui_accept"):',
      "		use(TOOLS[tool], $Rabbit.cell_ahead())",
    ],
    till && [
      "",
      "func use(what: String, cell: Vector2i):",
      harvest && [
        "	if $Field.is_ripe(cell):",
        "		take($Field.harvest(cell))",
        "		return",
      ],
      hen && [
        "	for egg in $Eggs.get_children():",
        "		if $Rabbit.position.distance_to(egg.position) < 60:",
        '			take("egg")',
        "			egg.queue_free()",
        "			return",
      ],
      sell && ["	if cell == Vector2i(2, 5):", "		sell()", "		return"],
      sleep && [
        "	if cell == Vector2i(1, 2) or cell == Vector2i(2, 2):",
        "		sleep()",
        "		return",
      ],
      energy && ["	if energy == 0:", '		say("Too tired. Go to bed!")', "		return"],
      (sow || water || energy) && "	var done := false",
      sow || water || energy
        ? [
            "	match what:",
            '		"hoe":',
            "			done = $Field.till(cell)",
            water && '		"can":',
            water && "			done = $Field.pour(cell)",
            "		_:",
            shop
              ? [
                  "			if seeds[what] > 0 and $Field.sow(cell, what):",
                  "				seeds[what] -= 1",
                  "				done = true",
                ]
              : "			done = $Field.sow(cell, what)",
            energy && ["	if done:", "		energy -= 1"],
            "	show_all()",
          ]
        : ['	if what == "hoe":', "		$Field.till(cell)"],
    ],
    harvest && [
      "",
      "func take(thing: String):",
      "	bag[thing] = bag.get(thing, 0) + 1",
      '	say("+1 %s" % thing)',
      "	show_all()",
    ],
    sleep && [
      "",
      "func sleep():",
      "	day += 1",
      "	hour = MORNING",
      "	$Field.grow()",
      energy && "	energy = 20",
      rain && [
        "	raining = randf() < 0.3",
        "	$Rain.emitting = raining",
        "	if raining:",
        "		for cell in $Field.soil:",
        "			$Field.pour(cell)",
      ],
      hen && "	$Hen.lay()",
      order && [
        "	if order and day > order.day:",
        "		order = {}",
        '		say("The order is over.")',
      ],
      last && ["	if day > LAST_DAY:", "		finish()"],
      "	show_all()",
      saves && "	save_farm()",
    ],
    sell && [
      "",
      "func sell():",
      order && [
        "	if order and bag.get(order.crop, 0) >= order.count:",
        "		bag[order.crop] -= order.count",
        "		coins += order.coins",
        '		say("Order done: +%d" % order.coins)',
        "		order = {}",
        "		show_all()",
        "		return",
      ],
      "	var sum := 0",
      "	for thing in bag:",
      hen
        ? '		sum += bag[thing] * (12 if thing == "egg" else Crops.ALL[thing].price)'
        : "		sum += bag[thing] * Crops.ALL[thing].price",
      "	bag.clear()",
      "	coins += sum",
      '	say("+%d coins" % sum)',
      "	show_all()",
    ],
    shop && [
      "",
      "func buy(crop: String):",
      "	var price: int = Crops.ALL[crop].seed",
      "	if coins < price:",
      '		say("Not enough coins")',
      "		return",
      "	coins -= price",
      "	seeds[crop] += 1",
      "	show_all()",
    ],
    hen && [
      "",
      "func egg_at(place: Vector2) -> Sprite2D:",
      "	var egg := Sprite2D.new()",
      '	egg.texture = preload("res://egg.svg")',
      "	egg.position = place",
      "	return egg",
    ],
    "",
    "func show_all():",
    till ? '	$Screen/Tools.text = ""' : "	pass",
    till && [
      "	for i in TOOLS.size():",
      '		var words: String = "%d %s" % [i + 1, TOOLS[i]]',
      shop && ["		if TOOLS[i] in seeds:", '			words += " x%d" % seeds[TOOLS[i]]'],
      '		$Screen/Tools.text += "[%s]  " % words if i == tool else " %s   " % words',
    ],
    harvest && [
      "	var things := []",
      "	for thing in bag:",
      "		if bag[thing] > 0:",
      '			things.append("%s %d" % [thing, bag[thing]])',
      '	$Screen/Bag.text = "Bag: " + (", ".join(things) if things else "empty")',
    ],
    sell && '	$Screen/Coins.text = "%d coins" % coins',
    shop && [
      "	for button in $Screen/Shop.get_children():",
      "		button.disabled = coins < Crops.ALL[button.name.to_lower()].seed",
    ],
    energy && '	$Screen/Energy.text = "Energy %d" % energy',
    order &&
      '	$Screen/Order.text = "Order: %d %s until day %d, %d coins" % [order.count, order.crop, order.day, order.coins] if order else ""',
    harvest && [
      "",
      "func say(words: String):",
      "	$Screen/Say.text = words",
      "	$Screen/Say.modulate.a = 1.0",
      '	create_tween().tween_property($Screen/Say, "modulate:a", 0.0, 1.5).set_delay(1.0)',
    ],
    saves && [
      "",
      "func save_farm():",
      "	var cells := []",
      "	for cell in $Field.soil:",
      "		var spot: Dictionary = $Field.soil[cell]",
      "		cells.append([cell.x, cell.y, spot.crop, spot.age, spot.wet])",
      '	var data := {"day": day, "coins": coins, "bag": bag, "seeds": seeds, "order": order, "cells": cells}',
      "	FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify(data))",
      "",
      "func load_farm():",
      "	if not FileAccess.file_exists(FILE):",
      "		return",
      "	var data = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
      '	if not data is Dictionary or not data.has("cells"):',
      "		return",
      "	day = int(data.day)",
      "	coins = int(data.coins)",
      "	bag = data.bag",
      "	seeds = data.seeds",
      "	order = data.order",
      "	for spot in data.cells:",
      '		$Field.soil[Vector2i(spot[0], spot[1])] = {"crop": spot[2], "age": int(spot[3]), "wet": spot[4]}',
      "	$Field.queue_redraw()",
    ],
    last && [
      "",
      "func finish():",
      '	var words := "A quiet start."',
      "	if coins >= 700:",
      '		words = "A famous farm!"',
      "	elif coins >= 300:",
      '		words = "A good farm."',
      '	$Screen/End.text = "%s\\n%d coins in %d days\\nEnter: once more" % [words, coins, LAST_DAY]',
      "	$Screen/End.show()",
      "",
      "func begin_again():",
      "	DirAccess.remove_absolute(FILE)",
      "	get_tree().reload_current_scene()",
    ],
  );
  const henScript = text(
    "extends Sprite2D",
    "# Walks around, and lays an egg each morning.",
    "",
    "signal laid(place)",
    "",
    "var goal := position",
    "",
    "func _process(delta):",
    "	if position.distance_to(goal) < 4.0:",
    "		goal = Vector2(randf_range(150, 270), randf_range(390, 440))",
    "	flip_h = goal.x < position.x",
    "	position = position.move_toward(goal, 30 * delta)",
    "",
    "func lay():",
    "	laid.emit(position)",
  );
  const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      till && script("main.gd"),
      node("Meadow", "TextureRect", [
        box(0, 0, 960, 540),
        "mouse_filter = 2",
        "z_index = -3",
        `texture = ${ref("meadow.svg")}`,
      ]),
      node("House", "Sprite2D", [
        "position = Vector2(120, 110)",
        `texture = ${ref("house.svg")}`,
      ]),
      given("1-s2") && node("Field", "Node2D", till && script("field.gd")),
      given("5-s1") &&
        node("Box", "Sprite2D", [
          "position = Vector2(150, 330)",
          `texture = ${ref("box.svg")}`,
        ]),
      given("6-s2") && node("Eggs", "Node2D"),
      given("6-s2") &&
        node("Hen", "Sprite2D", [
          hen && script("hen.gd"),
          "position = Vector2(200, 440)",
          `texture = ${ref("hen.svg")}`,
        ]),
      node(
        "Rabbit",
        "Sprite2D",
        [
          from("1-s1") && script("rabbit.gd"),
          "position = Vector2(250, 250)",
          `texture = ${ref("rabbit.svg")}`,
        ],
        node("Mark", "ReferenceRect", [
          "offset_left = -28.0\noffset_top = 32.0\noffset_right = 28.0\noffset_bottom = 88.0",
          "border_color = Color(1, 1, 1, 0.8)",
          "border_width = 3.0",
          "editor_only = false",
        ]),
      ),
      given("6-s1") &&
        node("Rain", "CPUParticles2D", [
          "position = Vector2(480, -20)",
          "emitting = false",
          "amount = 260",
          "lifetime = 0.9",
          "preprocess = 1.0",
          "emission_shape = 3",
          "emission_rect_extents = Vector2(520, 10)",
          "direction = Vector2(-0.15, 1)",
          "spread = 2.0",
          "gravity = Vector2(0, 0)",
          "initial_velocity_min = 620.0",
          "initial_velocity_max = 700.0",
          "scale_amount_min = 3.0",
          "scale_amount_max = 7.0",
          "color = Color(0.7, 0.85, 1, 0.8)",
        ]),
      given("4-s2") && node("Light", "CanvasModulate"),
      given("1-s2") &&
        node(
          "Screen",
          "CanvasLayer",
          [],
          label("Tools", [16, 504, 760, 32], 20, "[1 hoe]"),
          given("3-s1") &&
            label("Clock", [16, 10, 220, 34], 24, "Day 1  06:00"),
          given("4-s1") && label("Bag", [240, 10, 440, 34], 20, "Bag: empty"),
          given("4-s1") && label("Say", [330, 52, 300, 40], 26, "", middle),
          given("5-s1") &&
            label(
              "Coins",
              [800, 10, 144, 34],
              24,
              "30 coins",
              "horizontal_alignment = 2",
            ),
          given("5-s2") &&
            node(
              "Shop",
              "VBoxContainer",
              [box(806, 150, 140, 130)],
              ["Turnip 10", "Sunflower 20", "Pumpkin 40"].map((words) =>
                node(words.split(" ")[0], "Button", [
                  "focus_mode = 0",
                  "theme_override_font_sizes/font_size = 17",
                  `text = "${words}"`,
                ]),
              ),
            ),
          given("7-s1") &&
            label(
              "Energy",
              [800, 46, 144, 30],
              20,
              "Energy 20",
              "horizontal_alignment = 2",
            ),
          given("7-s2") && label("Order", [16, 470, 560, 30], 18, ""),
          given("8-s2") &&
            label(
              "End",
              [180, 160, 600, 220],
              42,
              "",
              middle,
              "visible = false",
            ),
        ),
    ),
  );
  const all = {
    "main.tscn": mainScene,
    "rabbit.gd": from("1-s1") && rabbit,
    "main.gd": till && main,
    "field.gd": till && field,
    "crops.gd": given("2-s1") && crops,
    "hen.gd": hen && henScript,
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
export function filesOf(task, when = "start") {
  const t = TASKS.indexOf(task);
  const late = {
    box: 8,
    hen: 11,
    egg: 11,
    sprout: 2,
    leaf: 2,
    turnip: 2,
    sunflower: 2,
    pumpkin: 2,
  };
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(
        ([file]) => t >= (late[file.replace(".svg", "")] ?? 0),
      ),
    ),
    ...projects[task][when],
  };
}
export const renderer = () => "gl_compatibility";
export const settingsOf = () =>
  '\n[application]\n\nconfig/name="Rabbit Farm"\nrun/main_scene="res://main.tscn"\n';
