// The projects of the course 2D Platformer in Godot: Nix, a squirrel, gathers nuts in an autumn
// forest, over springs, vines and water, up to the old oak. Each task adds one part of the game.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#3a2a24" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const nix = (legs, arms = "") =>
  svg(
    56,
    56,
    `<path d="M16 46Q-4 44 4 22 8 6 20 12q-6 10 2 18z" fill="#c8642f" ${dark}/>${arms}<ellipse cx="30" cy="38" rx="11" ry="12" fill="#d9783c" ${dark}/><path d="M24 12l2-9 7 7zM38 10l6-7 1 10z" fill="#d9783c" ${dark}/><circle cx="35" cy="19" r="12" fill="#d9783c" ${dark}/><circle cx="39" cy="17" r="2.4" fill="#3a2a24"/><circle cx="47" cy="21" r="2.6" fill="#3a2a24"/><path d="M33 38q6 4 6 10" fill="none" stroke="#fbe3c4" stroke-width="5" stroke-linecap="round"/><path d="${legs}" ${dark} stroke-width="6" fill="none"/>`,
  );
export const pictures = {
  "forest.svg": svg(
    960,
    540,
    `<rect width="960" height="540" fill="#f6dcb0"/><circle cx="740" cy="120" r="50" fill="#fff3d0"/>` +
      [40, 190, 330, 480, 640, 780, 900]
        .map(
          (x, n) =>
            `<rect x="${x}" y="${180 + (n % 3) * 30}" width="${26 + (n % 2) * 12}" height="400" fill="#d9b084"/><circle cx="${x + 16}" cy="${170 + (n % 3) * 30}" r="${80 + (n % 2) * 24}" fill="${["#eec07a", "#e8ad6c", "#f0cb8c"][n % 3]}"/>`,
        )
        .join(""),
  ),
  "nix-1.svg": nix("M25 48l-4 6M35 48l5 5"),
  "nix-2.svg": nix("M27 48l4 6M33 48l-5 5"),
  "nix-fly.svg": nix(
    "M24 48l-8 4M36 48l8 4",
    `<path d="M12 26l12 6-2 14-14 2zM52 30L38 32l2 14 14 2z" fill="#e8a06c" ${dark}/>`,
  ),
  "nut.svg": svg(
    28,
    32,
    `<path d="M4 12q10 24 20 0z" fill="#a8693a" ${dark}/><path d="M2 12q12-14 24 0z" fill="#6f4a2c" ${dark}/><path d="M14 4V1" ${dark}/>`,
  ),
  "spring.svg": svg(
    40,
    40,
    `<path d="M6 38h28M10 32l20-6-20-6 20-6" fill="none" ${dark}/><path d="M4 12q16-10 32 0z" fill="#d6453d" ${dark}/>`,
  ),
  "beetle.svg": svg(
    44,
    30,
    `<path d="M4 24q2-20 20-20t16 20z" fill="#5b7fb0" ${dark}/><path d="M22 4v20M8 24v5M18 24v5M28 24v5" ${dark}/><circle cx="38" cy="18" r="5" fill="#3a2a24"/>`,
  ),
  "sign.svg": svg(
    40,
    48,
    `<path d="M20 46V20" ${dark} stroke-width="5"/><rect x="4" y="4" width="32" height="20" rx="3" fill="#c9a06c" ${dark}/><path d="M12 14h12l-4-5M24 14l-4 5" fill="none" ${dark}/>`,
  ),
  "oak.svg": svg(
    110,
    130,
    `<path d="M44 128V70h24v58z" fill="#7a5235" ${dark}/><circle cx="55" cy="44" r="40" fill="#e0893a" ${dark}/><circle cx="56" cy="96" r="9" fill="#3a2a24"/>`,
  ),
  "heart.svg": svg(
    30,
    28,
    `<path d="M15 26Q-4 12 5 4q6-4 10 3 4-7 10-3 9 8-10 22z" fill="#e0443e" ${dark}/>`,
  ),
};
/** # is ground, = a thin branch, o a nut, s a spring, | a vine, ~ water, b a beetle, c a sign, x the oak, @ Nix, and m a raft */
const LEVELS = [
  [
    "................................................................",
    "................................................................",
    ".......................o..........o................o............",
    ".............o.............o...|####...............##...........",
    "............===..........####..|####...............##...o.......",
    ".....o....o......oo......####..|####...............##...........",
    ".........===.............####..|####...............##...........",
    "@...###..............c.s.####..|####...o...c...b...##.......x...",
    "################....#################~~~~~######################",
    "################....############################################",
  ],
  [
    "..............................................",
    "....................o.....................o...",
    "................o..===...................===..",
    "...............===.........o.........|........",
    ".........o................===........|.....x..",
    "........===............|.............|..######",
    "....o..................|.......o.....|..######",
    "@..###.....b....c....s.|..b...###..b.|..######",
    "#################...####~~~~####..############",
    "#################...############..############",
  ],
  [
    "..............................................",
    "...............................o.o............",
    "........o......................===............",
    ".......===.....o..........#................x..",
    "..............===.........#.......o......#####",
    "....o.................o...#......===.....#####",
    "...###.................#..#..............#####",
    "@........b..s.........c#..#.o...b....s...#####",
    "##########.#####~~~~~###########..############",
    "##########.#####################..############",
  ],
];

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const run = from("1-s2");
  const branches = from("2-s1");
  const raft = from("2-s2");
  const nuts = from("3-s1");
  const springs = from("3-s2");
  const vines = from("4-s1");
  const water = from("4-s2");
  const beetles = from("5-s1");
  const stomp = from("5-s2");
  const hearts = from("6-s1");
  const signs = from("6-s2");
  const walls = from("7-s1");
  const glide = from("7-s2");
  const oak = from("8-s1");
  const best = from("8-s2");

  const levels = text(
    "class_name Levels",
    "# # is ground, = a branch, o a nut, s a spring, | a vine, ~ water, b a beetle, c a sign, x the oak, and @ Nix",
    "",
    "const ALL := [",
    ...LEVELS.map((rows) =>
      ["	[", ...rows.map((row) => `		"${row}",`), "	],"].join("\n"),
    ),
    "]",
  );
  const level = text(
    "extends Node2D",
    "# Builds a level out of letters.",
    "",
    nuts && ["signal touched(kind, thing)", ""],
    "const CELL := 54.0",
    "",
    "var rows := []",
    "var start := Vector2.ZERO",
    "",
    "func build(number: int):",
    "	for child in get_children():",
    "		child.queue_free()",
    "	rows = Levels.ALL[number]",
    "	for y in rows.size():",
    "		for x in rows[y].length():",
    "			var place := Vector2(x + 0.5, y + 0.5) * CELL",
    "			match rows[y][x]:",
    '				"@": start = place',
    '				"#": add_ground(x, y)',
    branches && '				"=": add_ground(x, y, true)',
    nuts && '				"o": add_area("nut", place, 20)',
    springs && '				"s": add_area("spring", place + Vector2(0, 8), 18)',
    vines && '				"|": add_area("vine", place, 27)',
    water && '				"~": add_area("water", place, 27)',
    beetles && '				"b": add_beetle(place)',
    signs && '				"c": add_area("sign", place, 24)',
    oak && '				"x": add_area("oak", place + Vector2(0, -36), 40)',
    raft && [
      "	# Where the ground ends above nothing, a raft goes to and fro.",
      "	add_rafts()",
    ],
    "	queue_redraw()",
    "",
    "func at(x: int, y: int) -> String:",
    '	return rows[y][x] if y >= 0 and y < rows.size() and x >= 0 and x < rows[y].length() else "."',
    "",
    branches
      ? "func add_ground(x: int, y: int, thin := false):"
      : "func add_ground(x: int, y: int):",
    "	# One body for a whole row of cells. So Nix cannot get stuck between two of them.",
    branches ? '	var letter := "=" if thin else "#"' : '	var letter := "#"',
    "	if at(x - 1, y) == letter:",
    "		return",
    "	var count := 1",
    "	while at(x + count, y) == letter:",
    "		count += 1",
    "	var body := StaticBody2D.new()",
    "	var shape := CollisionShape2D.new()",
    "	shape.shape = RectangleShape2D.new()",
    branches
      ? [
          "	var size := Vector2(count * CELL, 14.0 if thin else CELL)",
          "	shape.shape.size = size",
          "	shape.one_way_collision = thin",
          "	body.position = Vector2(x, y) * CELL + size / 2",
          "	if thin:",
          "		body.collision_layer = 2",
        ]
      : [
          "	var size := Vector2(count * CELL, CELL)",
          "	shape.shape.size = size",
          "	body.position = Vector2(x, y) * CELL + size / 2",
        ],
    "	body.add_child(shape)",
    "	add_child(body)",
    raft && [
      "",
      "func add_rafts():",
      "	var last := rows.size() - 1",
      "	for x in rows[0].length():",
      '		if at(x, last) == "." and at(x - 1, last) == "#":',
      "			var count := 1",
      '			while at(x + count, last) == ".":',
      "				count += 1",
      "			if count < 3:",
      "				continue",
      "			var body := AnimatableBody2D.new()",
      "			var shape := CollisionShape2D.new()",
      "			shape.shape = RectangleShape2D.new()",
      "			shape.shape.size = Vector2(CELL, 16)",
      "			body.add_child(shape)",
      '			body.add_to_group("raft")',
      "			body.position = Vector2(x + 0.5, last - 0.8) * CELL",
      "			add_child(body)",
      "			var far := Vector2(x + count - 0.5, last - 0.8) * CELL",
      "			var ride := body.create_tween().set_loops().set_process_mode(Tween.TWEEN_PROCESS_PHYSICS)",
      '			ride.tween_property(body, "position", far, 1.6).set_trans(Tween.TRANS_SINE)',
      '			ride.tween_property(body, "position", body.position, 1.6).set_trans(Tween.TRANS_SINE)',
    ],
    nuts && [
      "",
      "func add_area(kind: String, place: Vector2, radius: float) -> Area2D:",
      "	var thing := Area2D.new()",
      "	var shape := CollisionShape2D.new()",
      "	shape.shape = CircleShape2D.new()",
      "	shape.shape.radius = radius",
      "	thing.add_child(shape)",
      '	if ResourceLoader.exists("res://%s.svg" % kind):',
      "		var picture := Sprite2D.new()",
      '		picture.texture = load("res://%s.svg" % kind)',
      "		thing.add_child(picture)",
      "	thing.position = place",
      "	thing.add_to_group(kind)",
      "	thing.body_entered.connect(func(body):",
      "		if body is Nix:",
      "			touched.emit(kind, thing))",
      "	add_child(thing)",
      "	return thing",
    ],
    beetles && [
      "",
      "func add_beetle(place: Vector2):",
      '	var beetle := add_area("beetle", place + Vector2(0, 12), 16)',
      '	beetle.set_script(preload("res://beetle.gd"))',
      "	beetle.level = self",
      "	beetle.set_process(true)",
    ],
    "",
    "func _draw():",
    "	for y in rows.size():",
    "		for x in rows[y].length():",
    "			var rect := Rect2(Vector2(x, y) * CELL, Vector2(CELL, CELL))",
    "			match rows[y][x]:",
    '				"#":',
    '					draw_rect(rect, Color("7a5235"))',
    '					if at(x, y - 1) != "#":',
    '						draw_rect(Rect2(rect.position, Vector2(CELL, 14)), Color("8fae4b"))',
    branches && [
      '				"=":',
      '					draw_rect(Rect2(rect.position, Vector2(CELL, 14)), Color("a8743f"))',
    ],
    vines && [
      '				"|":',
      '					draw_line(rect.position + Vector2(27, 0), rect.position + Vector2(27, CELL), Color("4f8f4a"), 7.0)',
    ],
    water && ['				"~":', "					draw_rect(rect, Color(0.3, 0.6, 0.85, 0.65))"],
    raft && [
      '	for raft in get_tree().get_nodes_in_group("raft"):',
      '		draw_rect(Rect2(raft.position - Vector2(27, 8), Vector2(CELL, 16)), Color("a8743f"))',
      "",
      "func _process(_delta):",
      "	queue_redraw()",
    ],
  );
  const beetle = text(
    "extends Area2D",
    "# Walks to and fro, and turns where the ground ends.",
    "",
    "var speed := -50.0",
    "var level: Node2D",
    "",
    "func _process(delta):",
    "	position.x += speed * delta",
    "	var x := int((position.x + signf(speed) * 24) / 54)",
    "	var y := int(position.y / 54)",
    '	if level.at(x, y) == "#" or level.at(x, y + 1) != "#":',
    "		speed = -speed",
    "	scale.x = signf(speed)",
  );
  const nixScript = text(
    "extends CharacterBody2D",
    "class_name Nix",
    "# The squirrel: how it runs and jumps.",
    "",
    "const SPEED := 260.0",
    "const HURRY := 1800.0 # How fast it gets its speed, and loses it",
    "const GRAVITY := 1500.0",
    "const JUMP := -620.0",
    springs && "const SPRING := -980.0",
    "",
    (vines || water) && [
      "var vine := 0 # How many vines it touches",
      water && "var wet := 0 # And how much water",
    ],
    hearts && "var safe := 0.0",
    (vines || water || hearts) && "",
    "func _physics_process(delta):",
    hearts && [
      "	safe -= delta",
      "	$Picture.visible = safe <= 0.0 or int(safe * 12) % 2 == 0",
    ],
    '	var way := Input.get_axis("ui_left", "ui_right")',
    "	velocity.x = move_toward(velocity.x, way * SPEED, HURRY * delta)",
    vines && [
      '	var climb := Input.get_axis("ui_up", "ui_down")',
      "	if vine > 0 and (climb or not is_on_floor()) and velocity.y > -200:",
      "		velocity.y = climb * 180.0",
      "		move_and_slide()",
      "		show_picture(way)",
      "		return",
    ],
    water
      ? [
          "	if wet > 0:",
          "		velocity.y = move_toward(velocity.y, 60.0, 900 * delta) # It sinks slowly.",
          "	else:",
          "		velocity.y += GRAVITY * delta",
        ]
      : "	velocity.y += GRAVITY * delta",
    walls && [
      "	if is_on_wall_only() and velocity.y > 90.0 and way:",
      "		velocity.y = 90.0 # It slides down slowly.",
    ],
    glide && [
      '	if velocity.y > 110.0 and Input.is_action_pressed("ui_accept"):',
      "		velocity.y = 110.0 # It spreads its arms, and glides.",
    ],
    "	move_and_slide()",
    "	show_picture(way)",
    "",
    "func show_picture(way: float):",
    "	if way:",
    "		$Picture.flip_h = way < 0",
    glide
      ? [
          "	if not is_on_floor() and velocity.y == 110.0:",
          '		$Picture.texture = preload("res://nix-fly.svg")',
          "	else:",
          '		$Picture.texture = load("res://nix-%d.svg" % (int(position.x / 24) % 2 + 1))',
        ]
      : '	$Picture.texture = load("res://nix-%d.svg" % (int(position.x / 24) % 2 + 1))',
    "",
    "func _unhandled_input(event):",
    '	if event.is_action_pressed("ui_accept"):',
    "		if is_on_floor()" + (vines ? " or vine > 0" : "") + ":",
    "			velocity.y = JUMP",
    water && ["		elif wet > 0:", "			velocity.y = -330.0"],
    walls && [
      "		elif is_on_wall_only():",
      "			velocity = Vector2(get_wall_normal().x * 330.0, JUMP * 0.9)",
    ],
    '	if event.is_action_released("ui_accept") and velocity.y < -200.0:',
    "		velocity.y = -200.0",
    branches && [
      '	if event.is_action_pressed("ui_down") and is_on_floor()' +
        (vines ? " and vine == 0" : "") +
        ":",
      "		# For a moment, branches do not hold it.",
      "		set_collision_mask_value(2, false)",
      "		await get_tree().create_timer(0.2).timeout",
      "		set_collision_mask_value(2, true)",
    ],
    hearts && [
      "",
      "func hurt(from: Vector2):",
      "	safe = 1.5",
      "	velocity = Vector2(signf(position.x - from.x) * 300.0, -320.0)",
    ],
  );
  const main = text(
    "extends Node2D",
    "# The game: " +
      (nuts
        ? "what Nix touches, and what is counted."
        : "the level and the camera."),
    "",
    best && ['const FILE := "user://squirrel.json"', ""],
    oak && "var number := 0",
    nuts && ["var nuts := 0", "var all_nuts := 0"],
    hearts && "var hearts := 3",
    signs && "var home := Vector2.ZERO # Where Nix comes back",
    best && ["var time := 0.0", "var records := {}"],
    "",
    "func _ready():",
    best && [
      "	if FileAccess.file_exists(FILE):",
      "		records = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
    ],
    nuts && "	$Level.touched.connect(touch)",
    vines && [
      "	$Level.touched.connect(func(kind, thing):",
      '		if kind == "vine"' + (water ? ' or kind == "water"' : "") + ":",
      "			enter(kind, thing))",
    ],
    oak
      ? "	begin(0)"
      : [
          "	$Level.build(0)",
          "	$Nix.position = $Level.start",
          signs && "	home = $Level.start",
          nuts && '	all_nuts = get_tree().get_nodes_in_group("nut").size()',
          nuts && "	show_all()",
          "	set_edges()",
        ],
    oak && [
      "",
      "func begin(which: int):",
      "	number = which",
      "	nuts = 0",
      "	hearts = 3",
      best && "	time = 0.0",
      "	$Nix.vine = 0",
      "	$Nix.wet = 0",
      "	$Level.build(number)",
      "	$Nix.position = $Level.start",
      "	home = $Level.start",
      '	all_nuts = "".join($Level.rows).count("o")',
      "	show_all()",
      "	set_edges()",
    ],
    "",
    "func set_edges():",
    "	# The camera never shows what lies outside.",
    "	$Nix/Camera.limit_left = 0",
    "	$Nix/Camera.limit_right = int($Level.rows[0].length() * $Level.CELL)",
    "	$Nix/Camera.limit_bottom = int($Level.rows.size() * $Level.CELL)",
    "",
    "func _process(" + (best ? "delta" : "_delta") + "):",
    best && [
      "	if $Screen/End.visible:",
      "		return",
      "	time += delta",
      '	$Screen/Time.text = "%.1f" % time',
    ],
    !run && [
      "	# Only for now: the arrow keys push Nix.",
      '	$Nix.position += Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * 8',
    ],
    run && [
      "	$Nix.position.x = clampf($Nix.position.x, 20.0, $Level.rows[0].length() * $Level.CELL - 20.0)",
      "	if $Nix.position.y > $Level.rows.size() * $Level.CELL + 60:",
      hearts ? "		lose_heart()" : "		$Nix.position = $Level.start",
      hearts && [
        "		$Nix.position = " + (signs ? "home" : "$Level.start"),
        "		$Nix.velocity = Vector2.ZERO",
      ],
    ],
    nuts && [
      "",
      "func touch(kind: String, thing: Area2D):",
      "	match kind:",
      '		"nut":',
      "			nuts += 1",
      "			thing.queue_free()",
      springs && [
        '		"spring":',
        "			$Nix.velocity.y = $Nix.SPRING",
        "			thing.scale.y = 0.5",
        '			create_tween().tween_property(thing, "scale:y", 1.0, 0.3)',
      ],
      stomp && [
        '		"beetle":',
        "			if $Nix.velocity.y > 0.0 and $Nix.position.y < thing.position.y - 10:",
        "				thing.queue_free()",
        "				$Nix.velocity.y = -420.0",
        "			else:",
        hearts
          ? [
              "				if $Nix.safe <= 0.0:",
              "					lose_heart()",
              "					$Nix.hurt(thing.position)",
            ]
          : "				$Nix.position = $Level.start",
      ],
      signs && [
        '		"sign":',
        "			home = thing.position",
        "			thing.modulate = Color(1.3, 1.5, 1.0)",
      ],
      oak && ['		"oak":', "			finish()"],
      "	show_all()",
    ],
    vines && [
      "",
      "func enter(kind: String, thing: Area2D):",
      water
        ? [
            '	$Nix.set("vine" if kind == "vine" else "wet", $Nix.get("vine" if kind == "vine" else "wet") + 1)',
          ]
        : "	$Nix.vine += 1",
      "	await thing.body_exited",
      water
        ? [
            '	$Nix.set("vine" if kind == "vine" else "wet", maxi($Nix.get("vine" if kind == "vine" else "wet") - 1, 0))',
          ]
        : "	$Nix.vine -= 1",
    ],
    hearts && [
      "",
      "func lose_heart():",
      "	hearts -= 1",
      "	if hearts == 0:",
      oak
        ? "		begin.call_deferred(number)"
        : ["		hearts = 3", "		get_tree().reload_current_scene()"],
      "	show_all()",
    ],
    oak && [
      "",
      "func finish():",
      best
        ? [
            "	var key := str(number)",
            "	var news: bool = time < records.get(key, 999.0)",
            "	if news:",
            "		records[key] = time",
            "		FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify(records))",
            "	# One star for the oak, one for all nuts, and one for less than 30 seconds",
            "	var stars := 1 + int(nuts == all_nuts) + int(time < 30.0)",
            '	$Screen/End.text = "%s\\n%.1f seconds%s\\nEnter: go on" % ["★".repeat(stars), time, ", your best!" if news else ""]',
          ]
        : '	$Screen/End.text = "%d of %d nuts\\nEnter: go on" % [nuts, all_nuts]',
      "	$Screen/End.show()",
      "	$Nix.set_physics_process(false)",
      "",
      "func _unhandled_key_input(event):",
      "	if $Screen/End.visible and event.pressed and event.keycode == KEY_ENTER:",
      "		$Screen/End.hide()",
      "		$Nix.set_physics_process(true)",
      "		begin((number + 1) % Levels.ALL.size())",
    ],
    nuts && [
      "",
      "func show_all():",
      '	$Screen/Nuts.text = "%d / %d" % [nuts, all_nuts]',
      hearts && [
        "	for i in 3:",
        "		$Screen/Hearts.get_child(i).visible = i < hearts",
      ],
    ],
  );
  const outline = [
    "theme_override_colors/font_outline_color = Color(0.23, 0.16, 0.14, 1)",
    "theme_override_constants/outline_size = 8",
  ];
  const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
  const own = {
    nix: '[sub_resource type="CapsuleShape2D" id="nix"]\nradius = 14.0\nheight = 44.0',
    cloth:
      '[sub_resource type="StyleBoxFlat" id="cloth"]\nbg_color = Color(0.23, 0.16, 0.14, 0.9)\n' +
      ["top_left", "top_right", "bottom_right", "bottom_left"]
        .map((corner) => `corner_radius_${corner} = 16`)
        .join("\n"),
  };
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      from("1-s1") && script("main.gd"),
      node(
        "Sky",
        "CanvasLayer",
        "layer = -5",
        node("Forest", "TextureRect", [
          box(0, 0, 960, 540),
          `texture = ${ref("forest.svg")}`,
        ]),
      ),
      node("Level", "Node2D", from("1-s1") && script("level.gd")),
      node(
        "Nix",
        "CharacterBody2D",
        [
          run && script("nix.gd"),
          "position = Vector2(480, 270)",
          "collision_mask = 3",
          "floor_snap_length = 6.0",
        ],
        node("Picture", "Sprite2D", [
          "position = Vector2(0, -4)",
          `texture = ${ref("nix-1.svg")}`,
        ]),
        node("Shape", "CollisionShape2D", 'shape = SubResource("nix")'),
        node("Camera", "Camera2D", [
          "position_smoothing_enabled = true",
          "position_smoothing_speed = 8.0",
        ]),
      ),
      given("3-s1") &&
        node(
          "Screen",
          "CanvasLayer",
          [],
          node("Nut", "TextureRect", [
            box(20, 16, 28, 32),
            `texture = ${ref("nut.svg")}`,
          ]),
          label("Nuts", [58, 10, 160, 44], 30, "0 / 0", outline),
          given("6-s1") &&
            node(
              "Hearts",
              "HBoxContainer",
              [
                box(800, 16, 140, 32),
                "theme_override_constants/separation = 8",
              ],
              [1, 2, 3].map((n) =>
                node("Heart" + n, "TextureRect", [
                  "custom_minimum_size = Vector2(36, 34)",
                  "stretch_mode = 3",
                  `texture = ${ref("heart.svg")}`,
                ]),
              ),
            ),
          given("8-s2") &&
            label(
              "Time",
              [400, 10, 160, 44],
              30,
              "0.0",
              "horizontal_alignment = 1",
              outline,
            ),
          given("8-s1") &&
            label(
              "End",
              [270, 170, 420, 180],
              34,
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
    "levels.gd": levels,
    "main.gd": from("1-s1") && main,
    "level.gd": from("1-s1") && level,
    "nix.gd": run && nixScript,
    "beetle.gd":
      given("5-s1") &&
      (beetles ? beetle : beetle.split("\n").slice(0, 2).join("\n") + "\n"),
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
  "nut.svg": 4,
  "spring.svg": 5,
  "beetle.svg": 8,
  "heart.svg": 10,
  "sign.svg": 11,
  "nix-fly.svg": 13,
  "oak.svg": 14,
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
  '\n[application]\n\nconfig/name="Nix and the Oak"\nrun/main_scene="res://main.tscn"\n';
