// The projects of the course Stealth Game in Godot: Fips, a raccoon, sneaks through a museum at
// night to bring back a borrowed teapot. Each task adds one part of the game.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#1c1b2e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
export const pictures = {
  "fips.svg": svg(
    48,
    48,
    `<path d="M6 40Q-2 28 8 22l6 12z" fill="#6d6a7c" ${dark}/><circle cx="26" cy="26" r="17" fill="#8f8ca0" ${dark}/><path d="M12 14l2-10 9 7zM40 14L38 4l-9 7z" fill="#6d6a7c" ${dark}/><path d="M11 24q15-8 30 0-4 9-15 6-11 3-15-6z" fill="#2b2940"/><circle cx="20" cy="24" r="3" fill="#fff"/><circle cx="32" cy="24" r="3" fill="#fff"/><path d="M24 32h4l-2 3z" fill="#1c1b2e" ${dark}/>`,
  ),
  "guard.svg": svg(
    48,
    48,
    `<circle cx="24" cy="26" r="17" fill="#d9a06a" ${dark}/><path d="M6 20q18-20 36 0z" fill="#35507a" ${dark}/><path d="M34 18h12l-4 5z" fill="#35507a" ${dark}/><circle cx="30" cy="26" r="2.6" fill="#1c1b2e"/><circle cx="18" cy="26" r="2.6" fill="#1c1b2e"/><path d="M18 34q6 4 12 0" fill="none" ${dark}/>`,
  ),
  "teapot.svg": svg(
    44,
    36,
    `<path d="M10 14h22q4 18-11 18T10 14z" fill="#5fb0c9" ${dark}/><path d="M32 18q10-4 10-10l-5 2q0 4-6 6zM10 18q-8 0-8 6t10 4" fill="none" ${dark}/><path d="M12 14q9-8 18 0z" fill="#8fd0e0" ${dark}/><circle cx="21" cy="7" r="3" fill="#f0c65a" ${dark}/>`,
  ),
  "door.svg": svg(
    48,
    48,
    `<rect x="6" y="2" width="36" height="44" rx="4" fill="#8a5a3a" ${dark}/><circle cx="34" cy="26" r="3" fill="#f0c65a" ${dark}/>`,
  ),
  "box.svg": svg(
    48,
    48,
    `<rect x="5" y="10" width="38" height="34" rx="3" fill="#c49a62" ${dark}/><path d="M5 20h38M24 10v34" ${dark}/>`,
  ),
  "coin.svg": svg(
    16,
    16,
    `<circle cx="8" cy="8" r="6" fill="#f0c65a" ${dark}/>`,
  ),
  "switch.svg": svg(
    32,
    32,
    `<rect x="4" y="4" width="24" height="24" rx="5" fill="#e8e4d8" ${dark}/><path d="M16 9v14" ${dark} stroke-width="5"/>`,
  ),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.11, 0.1, 0.18, 1)",
  "theme_override_constants/outline_size = 8",
];
const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
const own = {
  cloth:
    '[sub_resource type="StyleBoxFlat" id="cloth"]\nbg_color = Color(0.11, 0.1, 0.18, 0.93)\n' +
    ["top_left", "top_right", "bottom_right", "bottom_left"]
      .map((corner) => `corner_radius_${corner} = 16`)
      .join("\n"),
  fips: '[sub_resource type="CircleShape2D" id="fips"]\nradius = 17.0',
};
/** # is a wall, @ Fips, t the teapot, x the way out, b a box, k the key, d a door, s a switch. Numbers are the ways of guards. */
const LEVELS = [
  {
    rows: [
      "################",
      "#@...#.....#..t#",
      "#....#..b..#...#",
      "#..b.......d...#",
      "#....#.....#...#",
      "##.###..b..##.##",
      "#....#.........#",
      "#x..s#..k..b...#",
      "################",
    ],
    guards: [
      [
        [6, 2],
        [10, 2],
        [10, 6],
        [6, 6],
      ],
      [
        [13, 7],
        [13, 4],
        [13, 7],
        [9, 7],
      ],
    ],
    cameras: [[8, 4]],
  },
  {
    rows: [
      "################",
      "#@..#....#....t#",
      "#...#.b..#.....#",
      "#.b....s....b..#",
      "#...#....##d####",
      "#.###.b..#.....#",
      "#........#..b..#",
      "#x..#.k........#",
      "################",
    ],
    guards: [
      [
        [6, 1],
        [6, 5],
        [8, 3],
      ],
      [
        [11, 6],
        [13, 7],
        [11, 7],
      ],
      [
        [13, 2],
        [10, 2],
      ],
    ],
    cameras: [[3, 3]],
  },
];

/** The first lines of a script that a lesson fills */
const stub = (whole) => whole.split("\n").slice(0, 3).join("\n") + "\n";

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const goal = from("1-s2");
  const guards = from("2-s1");
  const sight = from("2-s2");
  const walls = from("3-s1");
  const doubt = from("3-s2");
  const noise = from("4-s1");
  const search = from("4-s2");
  const coins = from("5-s1");
  const hide = from("5-s2");
  const light = from("6-s1");
  const cameras = from("6-s2");
  const chase = from("7-s1");
  const key = from("7-s2");
  const levels = from("8-s1");
  const ghost = from("8-s2");

  const plans = text(
    "class_name Plans",
    "# # is a wall, @ Fips, t the teapot, x the way out, b a box, k the key, d a door, and s a switch.",
    "# guards and cameras are lists of cells.",
    "",
    "const ALL := [",
    ...LEVELS.map((one) =>
      [
        "	{",
        '		"rows": [',
        ...one.rows.map((row) => `			"${row}",`),
        "		],",
        `		"guards": [${one.guards.map((way) => `[${way.map(([x, y]) => `Vector2i(${x}, ${y})`).join(", ")}]`).join(", ")}],`,
        `		"cameras": [${one.cameras.map(([x, y]) => `Vector2i(${x}, ${y})`).join(", ")}],`,
        "	},",
      ].join("\n"),
    ),
    "]",
  );
  const museum = text(
    "extends Node2D",
    "# The building: walls, things, and the ways between them.",
    "",
    "const CELL := 60.0",
    "",
    "var rows := []",
    "var things := {} # What lies where, for example things.teapot",
    search && "var ways := AStarGrid2D.new()",
    light && "var dark := false",
    "",
    "func place_of(cell: Vector2i) -> Vector2:",
    "	return (Vector2(cell) + Vector2(0.5, 0.5)) * CELL",
    "",
    "func cell_of(place: Vector2) -> Vector2i:",
    "	return Vector2i((place / CELL).floor())",
    "",
    "func build(plan: Dictionary):",
    "	for child in get_children():",
    "		child.free()",
    "	rows = plan.rows",
    "	things.clear()",
    search && [
      "	ways.region = Rect2i(0, 0, rows[0].length(), rows.size())",
      "	ways.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_NEVER",
      "	ways.update()",
      "	ways.fill_solid_region(ways.region, false)",
    ],
    "	for y in rows.size():",
    "		for x in rows[y].length():",
    "			var cell := Vector2i(x, y)",
    "			match rows[y][x]:",
    '				"#": add_wall(cell)',
    '				"@": things.start = place_of(cell)',
    '				"t": add_thing("teapot", cell)',
    '				"x": things.out = place_of(cell)',
    hide && '				"b": add_thing("box%d_%d" % [x, y], cell, "box")',
    key && ['				"k": add_thing("key", cell, "coin")', '				"d": add_wall(cell, true)'],
    light && '				"s": add_thing("switch", cell)',
    "	queue_redraw()",
    "",
    key
      ? "func add_wall(cell: Vector2i, is_door := false):"
      : "func add_wall(cell: Vector2i):",
    "	var body := StaticBody2D.new()",
    "	var shape := CollisionShape2D.new()",
    "	shape.shape = RectangleShape2D.new()",
    "	shape.shape.size = Vector2(CELL, CELL)",
    "	body.add_child(shape)",
    "	body.position = place_of(cell)",
    "	add_child(body)",
    search && "	ways.set_point_solid(cell)",
    key && [
      "	if is_door:",
      "		var picture := Sprite2D.new()",
      '		picture.texture = preload("res://door.svg")',
      "		body.add_child(picture)",
      "		things.door = body",
    ],
    "",
    'func add_thing(title: String, cell: Vector2i, picture_of := ""):',
    "	var picture := Sprite2D.new()",
    '	picture.texture = load("res://%s.svg" % (picture_of if picture_of else title))',
    "	picture.position = place_of(cell)",
    "	add_child(picture)",
    "	things[title] = picture",
    key && [
      "",
      "func open_door():",
      "	ways.set_point_solid(cell_of(things.door.position), false)",
      "	things.door.queue_free()",
      '	things.erase("door")',
    ],
    "",
    "func _draw():",
    "	for y in rows.size():",
    "		for x in rows[y].length():",
    "			var rect := Rect2(Vector2(x, y) * CELL, Vector2(CELL, CELL))",
    '			if rows[y][x] == "#":',
    '				draw_rect(rect, Color("3c3a5c"))',
    '				draw_rect(Rect2(rect.position, Vector2(CELL, 12)), Color("57548a"))',
    "			else:",
    light
      ? '				var floor_color := Color("39364f") if dark else Color("6f6a86")'
      : '				var floor_color := Color("6f6a86")',
    "				draw_rect(rect, floor_color if (x + y) % 2 else floor_color.darkened(0.06))",
    '			if rows[y][x] == "x":',
    '				draw_rect(rect.grow(-8), Color("7fc98a"), false, 4.0)',
  );
  const fips = text(
    "extends CharacterBody2D",
    "# The raccoon. Shift lets it sneak.",
    "",
    noise && ["signal noise(place, far)", ""],
    "const WALK := 170.0",
    "const SNEAK := 80.0",
    noise && ["", "var step := 0.0"],
    hide && "var inside := false # A box",
    "",
    "func _physics_process(" + (noise ? "delta" : "_delta") + "):",
    hide && ["	if inside:", "		return"],
    "	var sneaking := Input.is_key_pressed(KEY_SHIFT)",
    '	velocity = Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * (SNEAK if sneaking else WALK)',
    "	move_and_slide()",
    "	if velocity.x:",
    "		$Picture.flip_h = velocity.x < 0",
    "	$Picture.scale = Vector2(1.0, 0.85) if sneaking else Vector2.ONE",
    noise && [
      "	if velocity and not sneaking:",
      "		step -= delta",
      "		if step <= 0.0: # A step can be heard.",
      "			step = 0.35",
      "			noise.emit(position, 140.0)",
    ],
  );
  const guard = text(
    "extends Node2D",
    "class_name Guard",
    "# " +
      (search
        ? "Walks, looks, listens and searches."
        : "Walks its way, again and again."),
    "",
    doubt && ["signal caught", ghost && "signal noticed", ""],
    search && `enum State {WALK, SEARCH, LOOK${chase ? ", CHASE" : ""}}`,
    search && "",
    "const SPEED := 70.0",
    sight && [
      "const FAR := 210.0",
      "const WIDE := 0.55 # Half of the angle of its eyes",
    ],
    "",
    "var museum: Node2D",
    sight && "var fips: CharacterBody2D",
    "var way := []",
    "var next := 0",
    "var look := 0.0 # The direction of its eyes",
    doubt && "var doubt := 0.0 # At 1, it is sure.",
    search && ["var state := State.WALK", "var path := []", "var timer := 0.0"],
    "",
    "func _ready():",
    "	var picture := Sprite2D.new()",
    '	picture.texture = preload("res://guard.svg")',
    "	add_child(picture)",
    "	position = museum.place_of(way[0])",
    "",
    "func _process(delta):",
    search
      ? [
          "	match state:",
          "		State.WALK:",
          "			if walk_to(museum.place_of(way[next]), delta):",
          "				next = (next + 1) % way.size()",
          "		State.SEARCH:",
          "			if path.is_empty():",
          "				state = State.LOOK",
          "				timer = 2.0",
          "			elif walk_to(path[0], delta):",
          "				path.pop_front()",
          "		State.LOOK:",
          "			timer -= delta",
          "			look += sin(timer * 4.0) * 2.0 * delta",
          "			if timer < 0.0:",
          "				go_back()",
          chase && [
            "		State.CHASE:",
            "			if sees():",
            "				path = find_path(fips.position)",
            "			if path.is_empty():",
            "				state = State.LOOK",
            "				timer = 3.0",
            "			elif walk_to(path[0], delta * 1.9):",
            "				path.pop_front()",
            "			if position.distance_to(fips.position) < 34.0" +
              (hide ? " and not fips.inside" : "") +
              ":",
            "				caught.emit()",
          ],
        ]
      : [
          "	if walk_to(museum.place_of(way[next]), delta):",
          "		next = (next + 1) % way.size()",
        ],
    sight &&
      !doubt && [
        "	modulate = Color(1, 0.5, 0.5) if sees() else Color.WHITE",
        "	queue_redraw()",
      ],
    doubt && [
      "	# Near is quickly clear, and far away it takes longer.",
      "	if sees():",
      "		doubt += delta * remap(position.distance_to(fips.position), 0.0, FAR, 3.0, 0.7)",
      "	else:",
      "		doubt -= delta * 0.4",
      "	doubt = clampf(doubt, 0.0, 1.0)",
      chase
        ? [
            "	if doubt == 1.0 and state != State.CHASE:",
            "		state = State.CHASE",
            ghost && "		noticed.emit()",
            "		path = []",
          ]
        : ["	if doubt == 1.0:", "		caught.emit()"],
      "	queue_redraw()",
    ],
    "",
    "func walk_to(goal: Vector2, delta: float) -> bool:",
    "	if position.distance_to(goal) > 2.0:",
    "		look = rotate_toward(look, position.direction_to(goal).angle(), 4.0 * delta)",
    "	position = position.move_toward(goal, SPEED * delta)",
    "	return position.distance_to(goal) < 2.0",
    sight && [
      "",
      light ? "func far() -> float:" : false,
      light ? "	return FAR * (0.5 if museum.dark else 1.0)" : false,
      light ? "" : false,
      "func sees() -> bool:",
      hide && ["	if fips.inside:", "		return false"],
      "	var to_fips := fips.position - position",
      light ? "	if to_fips.length() > far():" : "	if to_fips.length() > FAR:",
      "		return false",
      "	if absf(angle_difference(look, to_fips.angle())) > WIDE:",
      "		return false",
      walls
        ? "	return ray(to_fips.angle(), to_fips.length()) >= to_fips.length() - 1.0"
        : "	return true",
      walls && [
        "",
        "func ray(angle: float, length: float) -> float:",
        "	# How far it can look in this direction before there is a wall",
        "	var way_of_ray := Vector2.from_angle(angle)",
        "	var from := 0.0",
        "	while from < length:",
        "		from += 6.0",
        "		var cell: Vector2i = museum.cell_of(position + way_of_ray * from)",
        key
          ? '		if museum.rows[cell.y][cell.x] == "#" or (museum.rows[cell.y][cell.x] == "d" and museum.things.has("door")):'
          : '		if museum.rows[cell.y][cell.x] == "#":',
        "			return from",
        "	return length",
      ],
      "",
      "func _draw():",
      "	var points := PackedVector2Array([Vector2.ZERO])",
      "	for i in 21:",
      "		var angle := look - WIDE + WIDE * i / 10.0",
      walls
        ? `		points.append(Vector2.from_angle(angle) * ray(angle, ${light ? "far()" : "FAR"}))`
        : "		points.append(Vector2.from_angle(angle) * FAR)",
      doubt
        ? "	draw_colored_polygon(points, Color(1, 0.95, 0.5, 0.28).lerp(Color(1, 0.2, 0.2, 0.5), doubt))"
        : "	draw_colored_polygon(points, Color(1, 0.95, 0.5, 0.28))",
      doubt && [
        "	if doubt > 0.0:",
        "		draw_arc(Vector2(0, -36), 9.0, -PI / 2, -PI / 2 + TAU * doubt, 20, Color(1, 0.3, 0.3), 5.0)",
      ],
    ],
    noise &&
      !search && [
        "",
        "func hear(place: Vector2, far_away: float):",
        "	if position.distance_to(place) < far_away:",
        "		look = position.direction_to(place).angle()",
      ],
    search && [
      "",
      "func hear(place: Vector2, far_away: float):",
      "	if position.distance_to(place) < far_away" +
        (chase ? " and state != State.CHASE" : "") +
        ":",
      "		state = State.SEARCH",
      "		path = find_path(place)",
      "",
      "func find_path(place: Vector2) -> Array:",
      "	var cells: Array = museum.ways.get_id_path(museum.cell_of(position), museum.cell_of(place))",
      "	return cells.map(func(cell): return museum.place_of(cell))",
      "",
      "func go_back():",
      "	# Along the corridors to the nearest place of its way",
      "	var best := 0",
      "	for i in way.size():",
      "		if position.distance_to(museum.place_of(way[i])) < position.distance_to(museum.place_of(way[best])):",
      "			best = i",
      "	next = best",
      "	var home := find_path(museum.place_of(way[best]))",
      "	state = State.WALK",
      "	if home.size() > 1:",
      "		state = State.SEARCH",
      "		path = home",
    ],
  );
  const camera = text(
    "extends Guard",
    "class_name Lens",
    "# A camera turns to and fro, and never leaves its place.",
    "",
    "var time := 0.0",
    "",
    "func _process(delta):",
    "	time += delta",
    "	look = way_look() + sin(time * 0.7) * 1.1",
    "	if sees():",
    "		doubt += delta * 0.8",
    "	else:",
    "		doubt -= delta * 0.5",
    "	doubt = clampf(doubt, 0.0, 1.0)",
    "	if doubt == 1.0:",
    "		doubt = 0.0",
    "		caught.emit() # Main lets it ring.",
    "	queue_redraw()",
    "",
    "func way_look() -> float:",
    "	# It hangs there, and looks to the middle of the building.",
    "	return position.direction_to(Vector2(480, 270)).angle()",
  );
  const main = text(
    "extends Node2D",
    "# The night in the museum" +
      (goal ? ": what Fips finds, and how it ends." : "."),
    "",
    ghost && ['const FILE := "user://museum.json"', ""],
    levels && "var number := 0",
    goal && "var has_teapot := false",
    key && "var has_key := false",
    coins && "var coins := 3",
    ghost && ["var time := 0.0", "var noticed := 0"],
    "",
    "@onready var plan: Dictionary = Plans.ALL[0]",
    "",
    "func _ready():",
    levels
      ? "	begin(0)"
      : [
          "	$Museum.build(plan)",
          "	$Fips.position = $Museum.things.start",
          guards && "	add_guards()",
        ],
    noise && "	$Fips.noise.connect(make_noise)",
    levels && [
      "",
      "func begin(which: int):",
      "	number = which",
      "	plan = Plans.ALL[number]",
      "	has_teapot = false",
      "	has_key = false",
      "	coins = 3",
      ghost && ["	time = 0.0", "	noticed = 0"],
      "	$Museum.dark = false",
      "	$Museum.build(plan)",
      "	$Fips.position = $Museum.things.start",
      "	$Fips.inside = false",
      "	$Fips.show()",
      "	for guard in $Guards.get_children():",
      "		guard.free()",
      "	add_guards()",
      "	show_all()",
    ],
    guards && [
      "",
      "func add_guards():",
      "	for way in plan.guards:",
      "		var guard := Guard.new()",
      "		guard.museum = $Museum",
      sight && "		guard.fips = $Fips",
      "		guard.way = way",
      doubt && "		guard.caught.connect(lose)",
      ghost && "		guard.noticed.connect(func(): noticed += 1)",
      "		$Guards.add_child(guard)",
      cameras && [
        "	for cell in plan.cameras:",
        "		var lens := Lens.new()",
        "		lens.museum = $Museum",
        "		lens.fips = $Fips",
        "		lens.way = [cell]",
        "		lens.caught.connect(ring)",
        "		$Guards.add_child(lens)",
        "		lens.get_child(0).modulate = Color(0.5, 0.6, 0.9)",
      ],
    ],
    goal && [
      "",
      "func _process(" + (ghost ? "delta" : "_delta") + "):",
      ghost && ["	if not $Screen/End.visible:", "		time += delta"],
      "	var things: Dictionary = $Museum.things",
      "	if not has_teapot and $Fips.position.distance_to(things.teapot.position) < 34.0:",
      "		has_teapot = true",
      "		things.teapot.hide()",
      '		say("The teapot! Now out of here.")',
      key && [
        "	if not has_key and $Fips.position.distance_to(things.key.position) < 34.0:",
        "		has_key = true",
        "		things.key.hide()",
        '		say("A key")',
        '	if has_key and things.has("door") and $Fips.position.distance_to(things.door.position) < 56.0:',
        "		$Museum.open_door()",
      ],
      "	if has_teapot and $Fips.position.distance_to(things.out) < 30.0 and not $Screen/End.visible:",
      ghost ? "		win()" : '		show_end("Home with the teapot!\\nEnter: go on")',
    ],
    goal && [
      "",
      "func say(words: String):",
      "	$Screen/Say.text = words",
      "	$Screen/Say.modulate.a = 1.0",
      '	create_tween().tween_property($Screen/Say, "modulate:a", 0.0, 0.6).set_delay(1.5)',
      "",
      "func show_end(words: String):",
      "	$Screen/End.text = words",
      "	$Screen/End.show()",
      "	get_tree().paused = true",
    ],
    goal && [
      "",
      "func _input(event):",
      "	if $Screen/End.visible and event is InputEventKey and event.pressed and event.keycode == KEY_ENTER:",
      "		get_tree().paused = false",
      levels
        ? [
            "		$Screen/End.hide()",
            "		begin((number + 1) % Plans.ALL.size() if has_teapot and $Fips.position.distance_to($Museum.things.out) < 40.0 else number)",
          ]
        : "		get_tree().reload_current_scene()",
    ],
    doubt && [
      "",
      "func lose():",
      '	show_end("Good evening, Fips.\\nEnter: try again")',
    ],
    noise && [
      "",
      "func make_noise(place: Vector2, far: float):",
      "	for guard in $Guards.get_children():",
      cameras && ["		if guard is Lens:", "			continue"],
      "		guard.hear(place, far)",
      "	# A ring shows how far it can be heard.",
      "	var ring_of_noise := Line2D.new()",
      "	ring_of_noise.width = 2.0",
      "	ring_of_noise.closed = true",
      "	ring_of_noise.default_color = Color(1, 1, 1, 0.5)",
      "	for i in 32:",
      "		ring_of_noise.add_point(Vector2.from_angle(TAU * i / 32) * far)",
      "	ring_of_noise.position = place",
      "	ring_of_noise.scale = Vector2(0.2, 0.2)",
      "	add_child(ring_of_noise)",
      "	var grow := create_tween().set_parallel()",
      '	grow.tween_property(ring_of_noise, "scale", Vector2.ONE, 0.3)',
      '	grow.tween_property(ring_of_noise, "modulate:a", 0.0, 0.5)',
      "	grow.chain().tween_callback(ring_of_noise.queue_free)",
    ],
    coins && [
      "",
      "func _unhandled_input(event):",
      "	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:",
      "		throw_coin(event.position)",
      (hide || light) && [
        '	if event.is_action_pressed("ui_accept"):',
        "		use_something()",
      ],
      "",
      "func throw_coin(place: Vector2):",
      "	if coins == 0 or place.distance_to($Fips.position) > 320.0:",
      "		return",
      "	coins -= 1",
      "	show_all()",
      "	var coin := Sprite2D.new()",
      '	coin.texture = preload("res://coin.svg")',
      "	coin.position = $Fips.position",
      "	add_child(coin)",
      "	var fly := create_tween()",
      '	fly.tween_property(coin, "position", place, 0.4)',
      "	await fly.finished",
      "	make_noise(place, 260.0)",
      "	await get_tree().create_timer(1.0).timeout",
      "	coin.queue_free()",
    ],
    (hide || light) && [
      "",
      "func use_something():",
      hide && [
        "	if $Fips.inside:",
        "		$Fips.inside = false",
        "		$Fips.show()",
        "		return",
      ],
      "	for title in $Museum.things:",
      "		var thing = $Museum.things[title]",
      "		if not thing is Sprite2D or thing.position.distance_to($Fips.position) > 44.0:",
      "			continue",
      hide && [
        '		if title.begins_with("box"):',
        "			$Fips.inside = true",
        "			$Fips.position = thing.position",
        "			$Fips.hide()",
      ],
      light && [
        '		if title == "switch":',
        "			$Museum.dark = not $Museum.dark",
        "			$Museum.queue_redraw()",
      ],
    ],
    cameras && [
      "",
      "func ring():",
      ghost && "	noticed += 1",
      '	say("Ring, ring!")',
      "	make_noise($Fips.position, 900.0)",
    ],
    coins && [
      "",
      "func show_all():",
      '	$Screen/Coins.text = "Coins: %d" % coins',
    ],
    ghost && [
      "",
      "func win():",
      '	var rank := "A ghost!" if noticed == 0 else "A shadow." if noticed < 3 else "A raccoon in a china shop."',
      "	var records := {}",
      "	if FileAccess.file_exists(FILE):",
      "		records = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
      "	var key_of := str(number)",
      "	records[key_of] = minf(records.get(key_of, 999.0), time)",
      "	FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify(records))",
      '	show_end("%s\\n%.1f seconds, best %.1f\\nEnter: go on" % [rank, time, records[key_of]])',
    ],
  );
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      [from("1-s1") && script("main.gd"), "process_mode = 3"],
      node("Night", "ColorRect", [
        box(0, 0, 960, 540),
        "mouse_filter = 2",
        "z_index = -5",
        "color = Color(0.17, 0.16, 0.27, 1)",
      ]),
      node("Museum", "Node2D", [
        from("1-s1") && script("museum.gd"),
        "process_mode = 1",
      ]),
      given("2-s1") && node("Guards", "Node2D", "process_mode = 1"),
      node(
        "Fips",
        "CharacterBody2D",
        [
          from("1-s1") && script("fips.gd"),
          "position = Vector2(480, 270)",
          "motion_mode = 1",
          "process_mode = 1",
        ],
        node("Picture", "Sprite2D", `texture = ${ref("fips.svg")}`),
        node("Shape", "CollisionShape2D", 'shape = SubResource("fips")'),
      ),
      given("1-s2") &&
        node(
          "Screen",
          "CanvasLayer",
          "process_mode = 3",
          label("Say", [180, 14, 600, 40], 26, "", middle, outline),
          given("5-s1") &&
            label("Coins", [16, 12, 160, 34], 22, "Coins: 3", outline),
          label(
            "End",
            [260, 190, 440, 150],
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
    "plans.gd": plans,
    "main.gd": from("1-s1") && main,
    "museum.gd": from("1-s1") && museum,
    "fips.gd": from("1-s1") && fips,
    "guard.gd": given("2-s1") && (guards ? guard : stub(guard)),
    "lens.gd": given("6-s2") && (cameras ? camera : stub(camera)),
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
  "guard.svg": 2,
  "coin.svg": 8,
  "box.svg": 9,
  "switch.svg": 10,
  "door.svg": 13,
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
  '\n[application]\n\nconfig/name="Fips at Night"\nrun/main_scene="res://main.tscn"\n';
