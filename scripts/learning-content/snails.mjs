// The projects of the course Tower Defense in Godot: snails crawl through a garden to a lettuce,
// and frogs, a sprinkler and bees protect it. Each task adds one part of the game.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";

export { TASKS };
const dark =
  'stroke="#22331f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
let seed = 19;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** The way of the snails: the middle of cells with 60 pixels */
const WAY = [
  ...[
    [-30, 150],
    [210, 150],
    [210, 390],
    [510, 390],
  ],
  ...[
    [510, 210],
    [810, 210],
    [810, 450],
    [900, 450],
  ],
];
const line = WAY.map(([x, y], n) => `${n ? "L" : "M"}${x} ${y}`).join("");

export const pictures = {
  "garden.svg": svg(
    960,
    540,
    `<rect width="960" height="540" fill="#6fae5c"/>` +
      Array.from({ length: 90 }, () => {
        const [x, y] = [(chance() * 950) | 0, (70 + chance() * 460) | 0];
        return `<path d="M${x} ${y}l-3-9M${x + 4} ${y}v-11M${x + 8} ${y}l3-9" stroke="#5c9a4c" stroke-width="3" stroke-linecap="round"/>`;
      }).join("") +
      `<path d="${line}" fill="none" stroke="#a98556" stroke-width="58" stroke-linejoin="round" stroke-linecap="round"/><path d="${line}" fill="none" stroke="#c9a878" stroke-width="48" stroke-linejoin="round" stroke-linecap="round"/>`,
  ),
  "snail.svg": svg(
    56,
    40,
    `<path d="M4 36q24 4 42-2 8-2 7-12-1-6-6-5-4 1-4 8H6q-4 6-2 11z" fill="#e6c79a" ${dark}/><path d="M47 18l-1-10M51 18l3-9" ${dark}/><circle cx="22" cy="20" r="15" fill="#c8693f" ${dark}/><path d="M22 20q0-6 5-5 6 2 4 9-3 7-11 6-9-3-7-12" fill="none" ${dark}/>`,
  ),
  "ant.svg": svg(
    48,
    36,
    `<path d="M16 22l-6 10M24 22v11M30 22l6 10M16 14L10 5M24 13V4M30 14l6-9" ${dark}/><ellipse cx="11" cy="18" rx="9" ry="7" fill="#7a3b2e" ${dark}/><circle cx="24" cy="18" r="6" fill="#8d4636" ${dark}/><circle cx="36" cy="18" r="7" fill="#7a3b2e" ${dark}/><path d="M41 13l5-5M42 20l5 3" ${dark}/>`,
  ),
  "beetle.svg": svg(
    60,
    48,
    `<path d="M16 38l-6 8M30 41v6M42 38l6 8M16 10L10 2M30 7V1M42 10l6-8" ${dark}/><circle cx="49" cy="24" r="9" fill="#2f3b45" ${dark}/><ellipse cx="28" cy="24" rx="24" ry="18" fill="#4b6b8a" ${dark}/><path d="M6 24h46M20 12q6 4 0 24M36 12q6 4 0 24" fill="none" stroke="#22331f" stroke-width="2"/>`,
  ),
  "frog.svg": svg(
    64,
    64,
    `<path d="M14 14q-12 2-9 14l10 2M14 50q-12-2-9-14l10-2" fill="#3c8a46" ${dark}/><ellipse cx="30" cy="32" rx="22" ry="18" fill="#56b25f" ${dark}/><circle cx="44" cy="20" r="8" fill="#56b25f" ${dark}/><circle cx="44" cy="44" r="8" fill="#56b25f" ${dark}/><circle cx="46" cy="20" r="3.5" fill="#22331f"/><circle cx="46" cy="44" r="3.5" fill="#22331f"/><path d="M54 27q5 5 0 10" fill="none" ${dark}/>`,
  ),
  "sprinkler.svg": svg(
    64,
    64,
    `<circle cx="32" cy="32" r="24" fill="#3f79b5" ${dark}/><circle cx="32" cy="32" r="13" fill="#9fd0f0" ${dark}/><path d="M32 4v12M32 48v12M4 32h12M48 32h12" stroke="#22331f" stroke-width="8" stroke-linecap="round"/><path d="M32 6v9M32 49v9M6 32h9M49 32h9" stroke="#d6dde3" stroke-width="4" stroke-linecap="round"/>`,
  ),
  "hive.svg": svg(
    64,
    64,
    `<path d="M14 54q-8-8 0-15-6-9 4-15 0-14 14-16 14 2 14 16 10 6 4 15 8 7 0 15z" fill="#e9b13c" ${dark}/><path d="M17 39h30M18 24h28" ${dark}/><circle cx="32" cy="46" r="6" fill="#22331f"/>`,
  ),
  "pebble.svg": svg(
    18,
    18,
    `<circle cx="9" cy="9" r="7" fill="#d9dde0" ${dark}/>`,
  ),
  "lettuce.svg": svg(
    96,
    96,
    `<path d="M48 8q16-6 22 10 18 2 14 20 12 14-4 26-4 20-24 16-16 14-28-2-20 0-18-20-12-14 4-26 0-18 18-16 6-10 16-8z" fill="#7fce5c" ${dark}/><path d="M48 24q16-2 20 14 6 18-12 24-20 6-26-10-4-22 18-28z" fill="#b5ea8c" ${dark}/><path d="M48 34v30M48 46l10-8M48 54l-10-8" fill="none" stroke="#5aa545" stroke-width="4" stroke-linecap="round"/>`,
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
function scene(root, ...subs) {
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
      ...subs,
      ...lines,
    ].join("\n\n") + "\n"
  );
}
const box = (x, y, w, h) =>
  `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + w}.0\noffset_bottom = ${y + h}.0`;
const big = (size) => `theme_override_font_sizes/font_size = ${size}`;
const words = (content) => `text = "${content}"`;
const label = (name, x, y, w, size, content, ...more) =>
  node(name, "Label", [box(x, y, w, 36), big(size), words(content), ...more]);
const button = (name, x, w, content, ...more) =>
  node(name, "Button", [
    box(x, 10, w, 40),
    "focus_mode = 0",
    big(18),
    words(content),
    ...more,
  ]);

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  /** Something that lies in the project when the task begins */
  const given = (other) => t >= TASKS.indexOf(other);

  const snail = text(
    "extends PathFollow2D",
    "# Crawls along the path to the lettuce.",
    "",
    from("3-s2") && "signal died(reward)",
    from("1-s2") && "signal arrived",
    from("1-s2") && "",
    "@export var speed := 70.0 # Pixels in a second",
    from("2-s2") && "@export var health := 6",
    from("3-s2") && "@export var reward := 5",
    from("6-s1") && "@export var armor := 0",
    from("5-s1") && ["", "var slow := 0.0 # Seconds for which it stays slow"],
    from("2-s1") && [
      "",
      "func _ready():",
      '	add_to_group("snails")',
      from("2-s2") && "	$Bar.max_value = health",
      from("2-s2") && "	$Bar.value = health",
    ],
    "",
    "func _process(delta):",
    from("5-s1")
      ? [
          "	slow -= delta",
          "	$Look.modulate = Color.SKY_BLUE if slow > 0.0 else Color.WHITE",
          "	progress += speed * (0.45 if slow > 0.0 else 1.0) * delta",
        ]
      : "	progress += speed * delta",
    from("1-s2") && [
      "	if progress_ratio >= 1.0:",
      "		arrived.emit()",
      "		queue_free()",
    ],
    from("2-s2") && [
      "",
      "func hit(damage: int):",
      "	if is_queued_for_deletion():",
      "		return",
      from("6-s1") ? "	health -= maxi(damage - armor, 1)" : "	health -= damage",
      "	$Bar.value = health",
      "	if health <= 0:",
      from("3-s2") && "		died.emit(reward)",
      "		queue_free()",
    ],
  );
  const body = (file, props = []) =>
    scene(
      node(
        file[0].toUpperCase() + file.slice(1),
        "PathFollow2D",
        ["loop = false", given("1-s2") && script("snail.gd"), ...props],
        node("Look", "Sprite2D", [
          "position = Vector2(0, -6)",
          `texture = ${ref(file + ".svg")}`,
        ]),
        given("2-s2") &&
          node("Bar", "ProgressBar", [
            box(-20, -36, 40, 7),
            "show_percentage = false",
            'theme_override_styles/background = SubResource("back")',
            'theme_override_styles/fill = SubResource("fill")',
          ]),
      ),
      ...(given("2-s2")
        ? [
            '[sub_resource type="StyleBoxFlat" id="back"]\nbg_color = Color(0.13, 0.2, 0.12, 1)',
            '[sub_resource type="StyleBoxFlat" id="fill"]\nbg_color = Color(0.55, 0.85, 0.35, 1)',
          ]
        : []),
    );

  const kinds = from("5-s1");
  const bees = from("5-s2");
  const upgrade = from("7-s1");
  const tower = text(
    "extends Node2D",
    "# Finds snails in its reach.",
    "",
    "@export var reach := 130.0",
    from("2-s2") && "@export var pause := 0.8 # Seconds between two shots",
    from("2-s2") && "@export var damage := 2",
    from("3-s2") && "@export var price := 30",
    bees
      ? '@export_enum("pebble", "water", "bees") var way := "pebble"'
      : kinds && '@export_enum("pebble", "water") var way := "pebble"',
    "",
    from("2-s2") && "var waiting := 0.0",
    upgrade && "var level := 1",
    kinds && "var ring := 0.0 # Grows after water or bees, to show them.",
    (from("2-s2") || upgrade) && "",
    from("2-s2") ? "func _process(delta):" : "func _process(_delta):",
    "	var target := find_target()",
    from("2-s2") && "	waiting -= delta",
    kinds && ["	ring = maxf(ring - delta * 2, 0.0)", "	queue_redraw()"],
    "	if target == null:",
    "		return",
    kinds && '	if way == "pebble":',
    kinds
      ? "		$Look.rotation = global_position.angle_to_point(target.global_position)"
      : "	$Look.rotation = global_position.angle_to_point(target.global_position)",
    from("2-s2") && ["	if waiting <= 0.0:", "		waiting = pause", "		shoot(target)"],
    "",
    kinds
      ? [
          "func near() -> Array:",
          '	return get_tree().get_nodes_in_group("snails").filter(func(snail):',
          "		return global_position.distance_to(snail.global_position) < reach)",
          "",
          "func find_target() -> Node2D:",
          "	var best: Node2D = null",
          "	for snail in near():",
          "		if best == null or snail.progress > best.progress:",
          "			best = snail",
          "	return best",
        ]
      : [
          "func find_target() -> Node2D:",
          "	var best: Node2D = null",
          '	for snail in get_tree().get_nodes_in_group("snails"):',
          "		if global_position.distance_to(snail.global_position) > reach:",
          "			continue",
          "		if best == null or snail.progress > best.progress:",
          "			best = snail",
          "	return best",
        ],
    from("2-s2") && [
      "",
      "func shoot(target: Node2D):",
      kinds && [
        '	if way == "water":',
        "		ring = 1.0",
        "		for snail in near():",
        "			snail.slow = 1.5",
        "		return",
      ],
      bees && [
        '	if way == "bees":',
        "		ring = 1.0",
        "		for snail in near():",
        "			snail.hit(damage)",
        "		return",
      ],
      '	var pebble := preload("res://pebble.tscn").instantiate()',
      "	pebble.position = position",
      "	pebble.target = target",
      "	pebble.damage = damage",
      "	get_parent().add_child(pebble)",
    ],
    kinds && [
      "",
      "func _draw():",
      "	if ring > 0.0:",
      bees
        ? '		var color := Color.GOLD if way == "bees" else Color.SKY_BLUE'
        : "		var color := Color.SKY_BLUE",
      "		color.a = ring * 0.4",
      "		draw_circle(Vector2.ZERO, reach * (1.0 - ring * 0.5), color)",
    ],
    upgrade && [
      "",
      "func improve():",
      "	level += 1",
      "	damage += 2",
      "	reach += 20.0",
      "	pause *= 0.85",
      "	$Level.text = str(level)",
    ],
  );
  const towerScene = (name, props = []) =>
    scene(
      node(
        name[0].toUpperCase() + name.slice(1),
        "Node2D",
        [from("2-s1") && script("tower.gd"), ...props],
        node("Look", "Sprite2D", `texture = ${ref(name + ".svg")}`),
        given("7-s1") &&
          node("Level", "Label", [
            box(12, 8, 20, 20),
            big(16),
            "theme_override_colors/font_outline_color = Color(0.13, 0.2, 0.12, 1)",
            "theme_override_constants/outline_size = 6",
            words("1"),
          ]),
      ),
    );
  const pebble = text(
    "extends Sprite2D",
    "# Flies to one snail.",
    "",
    "const SPEED := 420.0",
    "",
    "var target: Node2D",
    "var damage := 2",
    "",
    "func _process(delta):",
    "	if not is_instance_valid(target):",
    "		queue_free()",
    "		return",
    "	position = position.move_toward(target.global_position, SPEED * delta)",
    "	if position.distance_to(target.global_position) < 6.0:",
    "		target.hit(damage)",
    "		queue_free()",
  );

  const build = from("3-s1");
  const money = from("3-s2");
  const waves = from("4-s1");
  const rounds = from("4-s2");
  const choice = from("5-s1");
  const foes = from("6-s1");
  const next = from("6-s2");
  const select = from("7-s1");
  const ghost = from("7-s2");
  const fast = from("8-s1");
  const towers = [
    '	"frog": preload("res://frog.tscn"),',
    '	"sprinkler": preload("res://sprinkler.tscn"),',
    bees && '	"hive": preload("res://hive.tscn"),',
  ];
  const main = text(
    "extends Node2D",
    "# The garden: snails come, and the player protects the lettuce.",
    "",
    build && "const CELL := 60",
    choice && ["const TOWERS := {", ...towers, "}"],
    foes
      ? [
          "const FOES := {",
          '	"snail": preload("res://snail.tscn"),',
          '	"ant": preload("res://ant.tscn"),',
          '	"beetle": preload("res://beetle.tscn"),',
          "}",
          "# For each wave: who comes, how many, and the seconds between two of them",
          "const WAVES := [",
          '	[["snail", 6, 1.4]],',
          '	[["snail", 8, 1.0], ["ant", 4, 0.8]],',
          '	[["beetle", 3, 2.0], ["ant", 8, 0.6]],',
          '	[["snail", 14, 0.6], ["beetle", 4, 1.5]],',
          '	[["ant", 30, 0.3], ["beetle", 8, 1.2]],',
          "]",
        ]
      : waves && [
          "# For each wave: how many snails, and the seconds between two of them",
          "const WAVES := [[6, 1.4], [10, 1.0], [16, 0.7]]",
        ],
    (build || waves) && "",
    from("1-s2") && "var leaves := 10",
    money && "var dew := 60",
    build &&
      "var taken := {} # The cells that are not free, and what stands there.",
    waves && "var wave := 0",
    choice && 'var chosen := "frog"',
    select && "var marked: Node2D = null",
    "",
    "func _ready():",
    build && [
      "	for spot in $Path.curve.get_baked_points():",
      "		taken[cell_of(spot)] = null",
    ],
    rounds
      ? "	$Start.pressed.connect(start_wave)"
      : waves
        ? "	start_wave()"
        : "	$Clock.timeout.connect(send)",
    choice && [
      '	$Frog.pressed.connect(choose.bind("frog"))',
      '	$Sprinkler.pressed.connect(choose.bind("sprinkler"))',
    ],
    bees && '	$Hive.pressed.connect(choose.bind("hive"))',
    select && [
      "	$Improve.pressed.connect(improve)",
      "	$Sell.pressed.connect(sell)",
    ],
    fast &&
      "	$Fast.toggled.connect(func(on): Engine.time_scale = 3.0 if on else 1.0)",
    "	show_numbers()",
    "",
    foes
      ? [
          "func send(kind: String):",
          "	var snail: PathFollow2D = FOES[kind].instantiate()",
        ]
      : [
          "func send():",
          '	var snail := preload("res://snail.tscn").instantiate()',
        ],
    "	snail.arrived.connect(lose_leaf)",
    money && "	snail.died.connect(earn)",
    "	$Path.add_child(snail)",
    "",
    "func lose_leaf():",
    "	leaves -= 1",
    "	show_numbers()",
    rounds && ["	if leaves == 0:", '		finish("The lettuce is gone")'],
    "",
    "func show_numbers():",
    '	$Leaves.text = "Leaves: %d" % leaves',
    money && '	$Dew.text = "Dew: %d" % dew',
    rounds && '	$Wave.text = "Wave %d of %d" % [wave, WAVES.size()]',
    next && "	$Start.text = next_wave()",
    money && ["", "func earn(reward: int):", "	dew += reward", "	show_numbers()"],
    waves && [
      "",
      "func start_wave():",
      rounds && "	$Start.disabled = true",
      foes
        ? [
            "	var groups: Array = WAVES[wave]",
            "	wave += 1",
            "	show_numbers()",
            "	for group in groups:",
            "		for i in group[1]:",
            "			send(group[0])",
            "			await get_tree().create_timer(group[2], false).timeout",
          ]
        : [
            "	var plan: Array = WAVES[wave]",
            "	wave += 1",
            rounds && "	show_numbers()",
            "	for i in plan[0]:",
            "		send()",
            "		await get_tree().create_timer(plan[1], false).timeout",
          ],
      rounds
        ? "	# Wait until the last one is gone, or the lettuce."
        : "	# Wait until the last one is gone.",
      rounds
        ? '	while leaves > 0 and get_tree().get_node_count_in_group("snails") > 0:'
        : '	while get_tree().get_node_count_in_group("snails") > 0:',
      "		await get_tree().process_frame",
      rounds
        ? [
            "	if leaves <= 0:",
            "		return",
            "	dew += 20",
            "	show_numbers()",
            "	if wave == WAVES.size():",
            '		finish("The garden is safe!")',
            "	else:",
            "		$Start.disabled = false",
          ]
        : ["	if wave < WAVES.size():", "		start_wave()"],
    ],
    rounds && [
      "",
      "func finish(message: String):",
      '	$End.text = message + "\\nEnter: once more"',
      "	$End.show()",
      "	get_tree().paused = true",
    ],
    next && [
      "",
      "func next_wave() -> String:",
      "	if wave >= WAVES.size():",
      '		return "No more waves"',
      "	var names := []",
      "	for group in WAVES[wave]:",
      '		names.append("%d %ss" % [group[1], group[0]])',
      '	return "Start: " + ", ".join(names)',
    ],
    build && [
      "",
      "func cell_of(place: Vector2) -> Vector2i:",
      "	return Vector2i((place / CELL).floor())",
      "",
      "func middle(cell: Vector2i) -> Vector2:",
      "	return (Vector2(cell) + Vector2(0.5, 0.5)) * CELL",
      "",
      "func can_build(cell: Vector2i) -> bool:",
      "	return cell.y > 0 and not taken.has(cell)",
      "",
      "func _unhandled_input(event):",
      rounds && [
        '	if $End.visible and event.is_action_pressed("ui_accept"):',
        "		get_tree().paused = false",
        fast && "		Engine.time_scale = 1.0",
        "		get_tree().reload_current_scene()",
      ],
      ghost && "	if event is InputEventMouseMotion:",
      ghost && "		show_ghost(cell_of(event.position))",
      "	if not event is InputEventMouseButton or not event.pressed or get_tree().paused:",
      "		return",
      "	if event.button_index == MOUSE_BUTTON_LEFT:",
      "		var cell := cell_of(event.position)",
      select && "		mark(taken.get(cell))",
      "		if can_build(cell):",
      choice
        ? "			build(cell, TOWERS[chosen].instantiate())"
        : '			build(cell, preload("res://frog.tscn").instantiate())',
      "",
      "func build(cell: Vector2i, tower: Node2D):",
      money && [
        "	if dew < tower.price:",
        "		tower.free()",
        "		return",
        "	dew -= tower.price",
      ],
      "	tower.position = middle(cell)",
      "	taken[cell] = tower",
      "	$Towers.add_child(tower)",
      money && "	show_numbers()",
      ghost && "	show_ghost(cell)",
    ],
    choice && [
      "",
      "func choose(kind: String):",
      "	chosen = kind",
      ghost && '	$Ghost.texture = load("res://%s.svg" % kind)',
    ],
    select && [
      "",
      "func mark(tower: Node2D):",
      "	marked = tower",
      "	$Improve.visible = tower != null",
      "	$Sell.visible = tower != null",
      "	if tower:",
      '		$Improve.text = "Improve: %d" % cost(tower)',
      '		$Sell.text = "Sell: %d" % value(tower)',
      ghost && "	queue_redraw()",
      "",
      "func cost(tower: Node2D) -> int:",
      "	return tower.price * tower.level",
      "",
      "func value(tower: Node2D) -> int:",
      "	return tower.price * tower.level / 2",
      "",
      "func improve():",
      "	if dew < cost(marked):",
      "		return",
      "	dew -= cost(marked)",
      "	marked.improve()",
      "	mark(marked)",
      "	show_numbers()",
      "",
      "func sell():",
      "	dew += value(marked)",
      "	taken.erase(cell_of(marked.position))",
      "	marked.queue_free()",
      "	mark(null)",
      "	show_numbers()",
    ],
    ghost && [
      "",
      "func show_ghost(cell: Vector2i):",
      "	$Ghost.visible = can_build(cell)",
      "	$Ghost.position = middle(cell)",
      "",
      "func _draw():",
      "	if marked:",
      "		draw_circle(marked.position, marked.reach, Color(1, 1, 1, 0.2))",
      "		draw_arc(marked.position, marked.reach, 0, TAU, 64, Color.WHITE, 2.0)",
    ],
  );
  const tester = text(
    "extends Node",
    "# Plays the garden by itself, once with each plan, and prints the results.",
    "",
    "const PLANS := {",
    '	"Frogs at the start": "frog 2,3 frog 4,3 frog 2,5 frog 4,5 frog 2,1 frog 5,5 frog 4,7 frog 2,7 frog 5,7 frog 1,3 frog 4,1 frog 7,7",',
    '	"Frogs in the middle": "frog 9,5 frog 7,5 frog 9,4 frog 7,4 frog 9,2 frog 7,2 frog 10,4 frog 12,4 frog 7,7 frog 9,7 frog 11,2 frog 6,5",',
    '	"A mixed team": "frog 9,5 frog 7,5 sprinkler 9,4 hive 7,7 frog 7,4 hive 9,2 sprinkler 4,5 hive 12,4 frog 10,4 hive 5,5",',
    "}",
    "",
    "static var turn := 0",
    "",
    "@export var active := false",
    "",
    "var steps: PackedStringArray",
    "",
    "@onready var garden := get_parent()",
    "",
    "func _ready():",
    "	active = active and turn < PLANS.size()",
    "	if active:",
    '		steps = PLANS.values()[turn].split(" ")',
    "		Engine.time_scale = 16.0",
    "",
    "func _process(_delta):",
    "	if not active:",
    "		return",
    "	if get_tree().paused:",
    '		print("%s: wave %d, %d leaves, %d dew" % [PLANS.keys()[turn], garden.wave, garden.leaves, garden.dew])',
    "		turn += 1",
    "		active = false",
    "		Engine.time_scale = 1.0",
    "		get_tree().paused = false",
    "		get_tree().reload_current_scene()",
    "	elif steps and can_pay(steps[0]):",
    '		var place := steps[1].split(",")',
    "		garden.build(Vector2i(int(place[0]), int(place[1])), garden.TOWERS[steps[0]].instantiate())",
    "		steps = steps.slice(2)",
    '	elif not garden.get_node("Start").disabled:',
    "		garden.start_wave()",
    "",
    "func can_pay(kind: String) -> bool:",
    '	return garden.dew >= {"frog": 30, "sprinkler": 40, "hive": 50}[kind]',
  );
  const center = "horizontal_alignment = 1\nvertical_alignment = 1";
  const curve = `[sub_resource type="Curve2D" id="way"]\n_data = {\n"points": PackedVector2Array(${WAY.map(([x, y]) => `0, 0, 0, 0, ${x}, ${y}`).join(", ")})\n}\npoint_count = ${WAY.length}`;
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      [from("1-s2") && script("main.gd"), rounds && "process_mode = 3"],
      node("Garden", "TextureRect", [
        box(0, 0, 960, 540),
        "mouse_filter = 2",
        "z_index = -2",
        `texture = ${ref("garden.svg")}`,
      ]),
      node("Lettuce", "Sprite2D", [
        "position = Vector2(915, 448)",
        `texture = ${ref("lettuce.svg")}`,
      ]),
      from("1-s1") &&
        node(
          "Path",
          "Path2D",
          ['curve = SubResource("way")', rounds && "process_mode = 1"],
          !from("1-s2") &&
            node(
              "Snail",
              "PathFollow2D",
              [script("snail.gd"), "loop = false"],
              node("Look", "Sprite2D", [
                "position = Vector2(0, -6)",
                `texture = ${ref("snail.svg")}`,
              ]),
            ),
        ),
      given("2-s1") &&
        node(
          "Towers",
          "Node2D",
          [rounds && "process_mode = 1"],
          !from("3-s1") &&
            node(
              "Frog",
              "Node2D",
              [
                "position = Vector2(330, 270)",
                ...(from("2-s1") ? [script("tower.gd")] : []),
              ],
              node("Look", "Sprite2D", `texture = ${ref("frog.svg")}`),
            ),
        ),
      given("1-s2") &&
        node("Bar", "ColorRect", [
          box(0, 0, 960, 60),
          "mouse_filter = 2",
          "color = Color(0.13, 0.2, 0.12, 0.85)",
        ]),
      given("1-s2") && label("Leaves", 16, 12, 130, 22, "Leaves: 10"),
      from("1-s2") &&
        !waves &&
        node("Clock", "Timer", ["wait_time = 1.4", "autostart = true"]),
      given("3-s2") && label("Dew", 150, 12, 110, 22, "Dew: 60"),
      given("4-s2") && label("Wave", 262, 12, 150, 22, "Wave 0 of 3"),
      given("4-s2") &&
        button(
          "Start",
          given("6-s2") ? 690 : 800,
          given("6-s2") ? 258 : 148,
          "Start",
        ),
      given("5-s1") && button("Frog", 420, 80, "Frog 30"),
      given("5-s1") && button("Sprinkler", 506, 92, "Water 40"),
      given("5-s2") && button("Hive", 604, 80, "Bees 50"),
      given("7-s1") &&
        node("Improve", "Button", [
          box(16, 490, 150, 40),
          "visible = false",
          "focus_mode = 0",
          big(18),
          words("Improve"),
        ]),
      given("7-s1") &&
        node("Sell", "Button", [
          box(174, 490, 110, 40),
          "visible = false",
          "focus_mode = 0",
          big(18),
          words("Sell"),
        ]),
      given("7-s2") &&
        node("Ghost", "Sprite2D", [
          "modulate = Color(1, 1, 1, 0.45)",
          "visible = false",
          `texture = ${ref("frog.svg")}`,
        ]),
      given("8-s1") &&
        node("Fast", "Button", [
          box(880, 66, 68, 36),
          "focus_mode = 0",
          "toggle_mode = true",
          big(18),
          words("Fast"),
        ]),
      from("8-s2") && node("Tester", "Node", script("tester.gd")),
      given("4-s2") &&
        node("End", "Label", [
          box(180, 190, 600, 160),
          "visible = false",
          "z_index = 5",
          big(44),
          "theme_override_colors/font_outline_color = Color(0.13, 0.2, 0.12, 1)",
          "theme_override_constants/outline_size = 14",
          center,
          words("The garden is safe!"),
        ]),
    ),
    from("1-s1") ? curve : "",
  ).replace("\n\n\n\n", "\n\n");
  const towersUsed = given("3-s1");
  const all = {
    "main.tscn": mainScene,
    "main.gd": from("1-s2") && main,
    "snail.gd": from("1-s1") && snail,
    "snail.tscn": given("1-s2") && body("snail"),
    "ant.tscn":
      given("6-s1") &&
      body("ant", ["speed = 130.0", "health = 4", "reward = 3"]),
    "beetle.tscn":
      given("6-s1") &&
      body("beetle", [
        "speed = 45.0",
        "health = 30",
        "reward = 12",
        from("6-s1") && "armor = 1",
      ]),
    "tower.gd": from("2-s1") && tower,
    "frog.tscn": towersUsed && towerScene("frog"),
    "sprinkler.tscn":
      given("5-s1") &&
      towerScene("sprinkler", [
        "reach = 110.0",
        "pause = 1.0",
        "price = 40",
        kinds && 'way = "water"',
      ]),
    "hive.tscn":
      given("5-s2") &&
      towerScene("hive", [
        "reach = 90.0",
        "pause = 1.2",
        "damage = 3",
        "price = 50",
        bees && 'way = "bees"',
      ]),
    "pebble.tscn":
      given("2-s2") &&
      scene(
        node("Pebble", "Sprite2D", [
          from("2-s2") && script("pebble.gd"),
          `texture = ${ref("pebble.svg")}`,
        ]),
      ),
    "pebble.gd": from("2-s2") && pebble,
    "tester.gd": from("8-s2") && tester,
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
  const made = projects[task][when];
  const used = Object.values(made).join("\n");
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(
        ([file]) =>
          used.includes(file) ||
          (file === "snail.svg" && task === "1-s1") ||
          (used.includes("res://%s.svg") &&
            ["frog.svg", "sprinkler.svg", "hive.svg"].includes(file)),
      ),
    ),
    ...made,
  };
}
export const renderer = () => "gl_compatibility";
export const settingsOf = () =>
  '\n[application]\n\nconfig/name="Save the Lettuce"\nrun/main_scene="res://main.tscn"\n';
