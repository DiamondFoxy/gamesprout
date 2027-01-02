// The projects of the course Falling Sand in Godot: a world out of 7,200 grains, in which sand falls,
// water flows, fire burns and plants grow. Each task adds one rule.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
export const pictures = {
  "frame.svg": svg(
    960,
    540,
    '<rect width="960" height="540" fill="#171a26"/><rect y="480" width="960" height="60" fill="#262b3d"/><path d="M0 480h960" stroke="#4a5270" stroke-width="3"/>',
  ),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.09, 0.1, 0.15, 1)",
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

  const fall = from("1-s2");
  const pile = from("2-s1");
  const choose = from("2-s2");
  const water = from("3-s1");
  const heavy = from("3-s2");
  const table = from("4-s1");
  const brush = from("4-s2");
  const fire = from("5-s1");
  const smoke = from("5-s2");
  const plant = from("6-s1");
  const lava = from("6-s2");
  const sleep = from("7-s1");
  const pause = from("7-s2");
  const save = from("8-s1");
  const goal = from("8-s2");

  const grains = text(
    "class_name Grains",
    "# All kinds of grains. moves: how it falls. weight: who is heavier sinks.",
    "",
    `enum {AIR, SAND, STONE, WATER, WOOD${fire ? ", FIRE" : ""}${smoke ? ", SMOKE" : ""}${plant ? ", PLANT" : ""}${lava ? ", LAVA" : ""}}`,
    "",
    "const ALL := {",
    '	AIR: {"name": "Erase", "color": "171a26", "moves": "", "weight": 1},',
    '	SAND: {"name": "Sand", "color": "e6c26a", "moves": "powder", "weight": 5},',
    '	STONE: {"name": "Stone", "color": "7c8296", "moves": "", "weight": 9},',
    '	WATER: {"name": "Water", "color": "4a90d8", "moves": "liquid", "weight": 3},',
    '	WOOD: {"name": "Wood", "color": "8a5a34", "moves": "", "weight": 9},',
    fire &&
      '	FIRE: {"name": "Fire", "color": "ff8a2a", "moves": "", "weight": 0},',
    smoke &&
      '	SMOKE: {"name": "Smoke", "color": "5a5f72", "moves": "gas", "weight": 0},',
    plant &&
      '	PLANT: {"name": "Plant", "color": "4cb060", "moves": "", "weight": 9},',
    lava &&
      '	LAVA: {"name": "Lava", "color": "d8402a", "moves": "liquid", "weight": 4},',
    "}",
    fire && ["", "const BURNS := [WOOD" + (plant ? ", PLANT" : "") + "]"],
  );
  const K = (name) => (table ? `Grains.${name}` : name);
  const world = text(
    "extends TextureRect",
    "# A world of 120 x 60 grains. Each cell holds the number of its kind.",
    "",
    "const WIDE := 120",
    "const HIGH := 60",
    "const SIZE := 8 # Pixels for a grain",
    !table &&
      (water
        ? "enum {AIR, SAND, STONE, WATER}"
        : choose
          ? "enum {AIR, SAND, STONE}"
          : "enum {AIR, SAND}"),
    !table &&
      (water
        ? 'const COLORS := [Color("171a26"), Color("e6c26a"), Color("7c8296"), Color("4a90d8")]'
        : choose
          ? 'const COLORS := [Color("171a26"), Color("e6c26a"), Color("7c8296")]'
          : 'const COLORS := [Color("171a26"), Color("e6c26a")]'),
    sleep && "const PART := 10 # The world has 12 x 6 parts that can sleep.",
    "",
    "var mouse := Vector2.ZERO",
    "var cells := PackedByteArray()",
    "var image := Image.create(WIDE, HIGH, false, Image.FORMAT_RGB8)",
    choose ? `var kind := ${K("SAND")}` : false,
    fall &&
      "var moved := PackedByteArray() # Who has moved in this step already",
    brush && ["var wide := 2", "var last_place := Vector2i(-1, -1)"],
    brush &&
      "var shades := PackedFloat32Array() # Each cell is a little lighter or darker.",
    sleep && ["var awake := {}", "var next_awake := {}", "var looked_at := 0"],
    pause && "var running := true",
    "",
    "func _ready():",
    "	cells.resize(WIDE * HIGH)",
    fall && "	moved.resize(WIDE * HIGH)",
    brush && ["	for i in WIDE * HIGH:", "		shades.append(randf_range(0.0, 0.14))"],
    sleep && "	wake_all()",
    "	texture = ImageTexture.create_from_image(image)",
    "	paint()",
    "",
    fall ? "func _physics_process(_delta):" : "func _process(_delta):",
    "	if Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):",
    brush
      ? "		draw_to(cell_at_mouse())"
      : [
          "		var cell := cell_at_mouse()",
          `		put(cell.x, cell.y, ${choose ? "kind" : "SAND"})`,
        ],
    brush && ["	else:", "		last_place = Vector2i(-1, -1)"],
    fall && (pause ? ["	if running:", "		step()"] : "	step()"),
    "	paint()",
    "",
    "func _input(event):",
    "	if event is InputEventMouse:",
    "		mouse = event.position",
    "",
    "func cell_at_mouse() -> Vector2i:",
    "	return Vector2i(mouse / SIZE)",
    "",
    "func look(x: int, y: int) -> int:",
    choose && "	# Outside, everything is stone.",
    "	if x < 0 or x >= WIDE or y < 0 or y >= HIGH:",
    `		return ${choose ? K("STONE") : "SAND # So nothing falls out of the world."}`,
    "	return cells[y * WIDE + x]",
    "",
    "func put(x: int, y: int, what: int):",
    "	if x >= 0 and x < WIDE and y >= 0 and y < HIGH:",
    "		cells[y * WIDE + x] = what",
    sleep && "		wake(x, y)",
    brush && [
      "",
      "func draw_to(cell: Vector2i):",
      "	# The mouse jumps, so draw all places between the last one and this one.",
      "	if last_place.x < 0:",
      "		last_place = cell",
      "	var steps := maxi(maxi(absi(cell.x - last_place.x), absi(cell.y - last_place.y)), 1)",
      "	for i in steps + 1:",
      "		dot(Vector2i(Vector2(last_place).lerp(cell, float(i) / steps)))",
      "	last_place = cell",
      "",
      "func dot(middle: Vector2i):",
      "	for y in range(-wide, wide + 1):",
      "		for x in range(-wide, wide + 1):",
      "			if x * x + y * y <= wide * wide + 1:",
      "				put(middle.x + x, middle.y + y, kind)",
    ],
    sleep && [
      "",
      "func wake(x: int, y: int):",
      "	# This part, and its neighbors if the cell lies at the edge",
      "	for part in [Vector2i(x - 1, y - 1) / PART, Vector2i(x + 1, y - 1) / PART, Vector2i(x - 1, y + 1) / PART, Vector2i(x + 1, y + 1) / PART]:",
      "		next_awake[part] = true",
      "",
      "func wake_all():",
      "	for y in range(0, HIGH, PART):",
      "		for x in range(0, WIDE, PART):",
      "			next_awake[Vector2i(x, y) / PART] = true",
    ],
    fall && [
      "",
      "func step():",
      "	moved.fill(0)",
      sleep && ["	awake = next_awake", "	next_awake = {}", "	looked_at = 0"],
      "	# From the bottom to the top, so that each grain falls only once.",
      "	for y in range(HIGH - 1, -1, -1):",
      pile && "		var to_right := randf() < 0.5 # Not always the same side first",
      "		for i in WIDE:",
      pile ? "			var x := i if to_right else WIDE - 1 - i" : "			var x := i",
      sleep && [
        "			if not awake.has(Vector2i(x, y) / PART):",
        "				continue",
        "			looked_at += 1",
      ],
      table
        ? "			if cells[y * WIDE + x] != Grains.AIR and moved[y * WIDE + x] == 0:"
        : "			if moved[y * WIDE + x] == 0:",
      "				move(x, y)",
      "",
      "func move(x: int, y: int):",
      table
        ? [
            "	var what := look(x, y)",
            "	match Grains.ALL[what].moves:",
            '		"powder":',
            "			try_moves(x, y, [0, 1, side(), 1, 0, 0])",
            '		"liquid":',
            "			if not try_moves(x, y, [0, 1, side(), 1]):",
            "				flow(x, y)",
            smoke && [
              '		"gas":',
              "			try_moves(x, y, [0, -1, side(), -1, side(), 0])",
            ],
            fire && [
              "	match what:",
              "		Grains.FIRE:",
              "			burn(x, y)",
              smoke && "		Grains.SMOKE:",
              smoke && "			if randf() < 0.02:",
              smoke && "				put(x, y, Grains.AIR)",
              plant && "		Grains.PLANT:",
              plant && "			grow(x, y)",
              lava && "		Grains.LAVA:",
              lava && "			cool(x, y)",
            ],
          ]
        : [
            "	var what := look(x, y)",
            "	if what == SAND:",
            pile
              ? [
                  "		var side := 1 if randf() < 0.5 else -1",
                  "		if not swap(x, y, x, y + 1) and not swap(x, y, x + side, y + 1):",
                  "			swap(x, y, x - side, y + 1)",
                ]
              : "		swap(x, y, x, y + 1)",
            water && [
              "	elif what == WATER:",
              "		var side := 1 if randf() < 0.5 else -1",
              "		if not swap(x, y, x, y + 1) and not swap(x, y, x + side, y + 1):",
              "			flow(x, y)",
            ],
          ],
      table && [
        "",
        "func side() -> int:",
        "	return 1 if randf() < 0.5 else -1",
        "",
        "func try_moves(x: int, y: int, ways: Array) -> bool:",
        "	# Pairs of steps: the first one that works is taken.",
        "	for i in range(0, ways.size(), 2):",
        "		if swap(x, y, x + ways[i], y + ways[i + 1]):",
        "			return true",
        "	return false",
      ],
      water && [
        "",
        "func flow(x: int, y: int):",
        "	# Up to four places to one side, so that water gets flat quickly",
        "	var way := 1 if randf() < 0.5 else -1",
        "	var to := x",
        `	while absi(to - x) < 4 and look(to + way, y) == ${table ? "Grains.AIR" : "AIR"}:`,
        "		to += way",
        "	if to != x:",
        "		swap(x, y, to, y)",
      ],
      "",
      "func swap(x: int, y: int, to_x: int, to_y: int) -> bool:",
      table
        ? [
            "	var mine := look(x, y)",
            "	var other := look(to_x, to_y)",
            "	var me: int = Grains.ALL[mine].weight",
            "	var it: int = Grains.ALL[other].weight",
            '	var free: bool = other == Grains.AIR or Grains.ALL[other].moves in ["liquid", "gas"]',
            "	# Down, the heavier one wins. Up, the lighter one wins.",
            "	if not free or mine == other or (me <= it if to_y >= y else me >= it):",
            "		return false",
            "	put(x, y, other)",
            "	put(to_x, to_y, mine)",
          ]
        : heavy
          ? [
              "	var mine := look(x, y)",
              "	var other := look(to_x, to_y)",
              "	# Sand is heavier than water, so they change places.",
              "	if other != AIR and not (mine == SAND and other == WATER):",
              "		return false",
              "	put(x, y, other)",
              "	put(to_x, to_y, mine)",
            ]
          : [
              "	if look(to_x, to_y) != AIR:",
              "		return false",
              "	put(to_x, to_y, look(x, y))",
              "	put(x, y, AIR)",
            ],
      "	moved[to_y * WIDE + to_x] = 1",
      heavy && "	moved[y * WIDE + x] = 1",
      "	return true",
    ],
    fire && [
      "",
      "const AROUND := [Vector2i(0, -1), Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1)]",
      "",
      "func burn(x: int, y: int):",
      sleep && "	wake(x, y)",
      "	for way in AROUND:",
      "		var near := look(x + way.x, y + way.y)",
      "		if near == Grains.WATER:",
      smoke ? "			put(x, y, Grains.SMOKE)" : "			put(x, y, Grains.AIR)",
      "			return",
      "		if near in Grains.BURNS and randf() < 0.12:",
      "			put(x + way.x, y + way.y, Grains.FIRE)",
      "	if randf() < 0.05:",
      smoke
        ? "		put(x, y, Grains.SMOKE if randf() < 0.5 else Grains.AIR)"
        : "		put(x, y, Grains.AIR)",
    ],
    plant && [
      "",
      "func grow(x: int, y: int):",
      "	# It drinks the water beside it, and grows there, or up.",
      "	for way in AROUND:",
      "		if look(x + way.x, y + way.y) == Grains.WATER:",
      sleep && "			wake(x, y)",
      "			if randf() < 0.05:",
      "				put(x + way.x, y + way.y, Grains.AIR)",
      "				var tip := Vector2i(x, y)",
      "				while look(tip.x, tip.y) == Grains.PLANT:",
      "					tip += Vector2i(randi_range(-1, 1), -1)",
      "				if look(tip.x, tip.y) == Grains.AIR:",
      "					put(tip.x, tip.y, Grains.PLANT)",
      "			return",
    ],
    lava && [
      "",
      "func cool(x: int, y: int):",
      sleep && "	wake(x, y)",
      "	for way in AROUND:",
      "		var near := look(x + way.x, y + way.y)",
      "		if near == Grains.WATER: # Steam and stone",
      "			put(x + way.x, y + way.y, Grains.SMOKE)",
      "			put(x, y, Grains.STONE)",
      "			return",
      "		if near in Grains.BURNS and randf() < 0.1:",
      "			put(x + way.x, y + way.y, Grains.FIRE)",
    ],
    "",
    "func paint():",
    brush
      ? [
          "	for y in HIGH:",
          "		for x in WIDE:",
          "			var what := cells[y * WIDE + x]",
          "			var color := Color(Grains.ALL[what].color)",
          "			if what != Grains.AIR:",
          "				color = color.darkened(shades[y * WIDE + x])",
          "			image.set_pixel(x, y, color)",
        ]
      : [
          "	for y in HIGH:",
          "		for x in WIDE:",
          table
            ? "			image.set_pixel(x, y, Color(Grains.ALL[cells[y * WIDE + x]].color))"
            : "			image.set_pixel(x, y, COLORS[cells[y * WIDE + x]])",
        ],
    "	texture.update(image)",
    save && [
      "",
      "func save_world():",
      "	# Each cell is a pixel whose red says which kind it is.",
      "	var data := Image.create_from_data(WIDE, HIGH, false, Image.FORMAT_L8, cells)",
      '	data.save_png("user://world.png")',
      "",
      "func load_world():",
      '	if FileAccess.file_exists("user://world.png"):',
      '		var data := Image.load_from_file("user://world.png")',
      "		data.convert(Image.FORMAT_L8)",
      "		cells = data.get_data()",
      "		wake_all()",
    ],
    goal && [
      "",
      "func count_in(area: Rect2i, what: int) -> int:",
      "	var sum := 0",
      "	for y in range(area.position.y, area.end.y):",
      "		for x in range(area.position.x, area.end.x):",
      "			if look(x, y) == what:",
      "				sum += 1",
      "	return sum",
    ],
  );
  const main = text(
    "extends Node2D",
    "# The bar at the bottom: what you draw with" +
      (goal ? ", and the goal." : "."),
    "",
    goal && ["const CUP := Rect2i(86, 42, 20, 14)", "const WANTED := 150", ""],
    "func _ready():",
    table
      ? [
          "	# One button for each kind",
          "	for kind in Grains.ALL:",
          smoke && "		if kind == Grains.SMOKE: # It comes by itself.",
          smoke && "			continue",
          "		var button := Button.new()",
          "		button.text = Grains.ALL[kind].name",
          "		button.focus_mode = Control.FOCUS_NONE",
          "		button.pressed.connect(choose.bind(kind))",
          "		$Bar.add_child(button)",
        ]
      : [
          "	var kind := 0",
          "	for button in $Bar.get_children():",
          "		button.pressed.connect(choose.bind(kind))",
          "		kind += 1",
        ],
    goal && "	build_task()",
    "",
    "func choose(kind: int):",
    "	$World.kind = kind",
    brush && [
      "",
      "func _unhandled_input(event):",
      "	if event is InputEventMouseButton and event.pressed:",
      "		if event.button_index == MOUSE_BUTTON_WHEEL_UP:",
      "			$World.wide = mini($World.wide + 1, 6)",
      "		elif event.button_index == MOUSE_BUTTON_WHEEL_DOWN:",
      "			$World.wide = maxi($World.wide - 1, 0)",
      pause && [
        "	if event is InputEventKey and event.pressed:",
        "		match event.keycode:",
        "			KEY_SPACE:",
        "				$World.running = not $World.running",
        "			KEY_RIGHT: # One single step",
        "				$World.running = false",
        "				$World.step()",
        "			KEY_DELETE:",
        "				$World.cells.fill(Grains.AIR)",
        save && [
          "			KEY_S:",
          "				$World.save_world()",
          '				$Say.text = "Saved"',
          "			KEY_L:",
          "				$World.load_world()",
          '				$Say.text = "Loaded"',
        ],
      ],
    ],
    (sleep || pause) && [
      "",
      "func _process(_delta):",
      sleep && '	$Count.text = "%d grains looked at" % $World.looked_at',
      pause && "	$Pause.visible = not $World.running",
      goal && [
        "	var sum: int = $World.count_in(CUP, Grains.WATER)",
        '	$Goal.text = "Water in the cup: %d of %d" % [sum, WANTED]',
        "	if sum >= WANTED:",
        '		$Goal.text = "Done! How few grains do you need?"',
      ],
    ],
    goal && [
      "",
      "func build_task():",
      "	# A spring at the top left, a cup at the bottom right, and lava in between",
      "	var world := $World",
      "	for x in range(CUP.position.x - 1, CUP.end.x + 1):",
      "		world.put(x, CUP.end.y, Grains.STONE)",
      "	for y in range(CUP.position.y, CUP.end.y):",
      "		world.put(CUP.position.x - 1, y, Grains.STONE)",
      "		world.put(CUP.end.x, y, Grains.STONE)",
      "	for x in range(4, 34):",
      "		world.put(x, 22, Grains.STONE)",
      "		for y in range(8, 22):",
      "			world.put(x, y, Grains.WATER)",
      "	for y in range(6, 23):",
      "		world.put(3, y, Grains.STONE)",
      "		world.put(34, y, Grains.WOOD) # Burn it!",
      "	for x in range(44, 76):",
      "		for y in range(54, 60):",
      "			world.put(x, y, Grains.LAVA)",
    ],
  );
  const button = (words) =>
    node(words, "Button", [`text = "${words}"`, "focus_mode = 0"]);
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      given("2-s2") && script("main.gd"),
      node("Frame", "Sprite2D", [
        "position = Vector2(480, 270)",
        `texture = ${ref("frame.svg")}`,
      ]),
      node("World", "TextureRect", [
        box(0, 0, 960, 480),
        "texture_filter = 1",
        "expand_mode = 1",
        from("1-s1") && script("world.gd"),
      ]),
      given("2-s2") &&
        node(
          "Bar",
          "HBoxContainer",
          [box(12, 490, 640, 40), "theme_override_constants/separation = 6"],
          !given("4-s1") &&
            ["Erase", "Sand", "Stone", given("3-s1") && "Water"]
              .filter(Boolean)
              .map(button),
        ),
      given("7-s1") &&
        label("Count", [690, 494, 260, 32], 18, "", middle, outline),
      given("7-s2") &&
        label(
          "Pause",
          [380, 10, 200, 40],
          26,
          "Pause",
          middle,
          outline,
          "visible = false",
        ),
      given("8-s1") &&
        label("Say", [780, 10, 170, 40], 20, "", middle, outline),
      given("8-s2") &&
        label("Goal", [200, 10, 560, 40], 22, "", middle, outline),
    ),
  );
  const stub = (whole, lines = 3) =>
    whole.split("\n").slice(0, lines).join("\n") + "\n";
  const all = {
    "main.tscn": mainScene,
    "world.gd": from("1-s1") && world,
    "main.gd": given("2-s2") && (choose ? main : stub(main)),
    "grains.gd": given("4-s1") && (table ? grains : stub(grains)),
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
  ...pictures,
  ...projects[task][when],
});
export const renderer = () => "gl_compatibility";
export const settingsOf = () =>
  '\n[application]\n\nconfig/name="A World of Grains"\nrun/main_scene="res://main.tscn"\n';
