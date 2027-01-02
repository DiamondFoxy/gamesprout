// The projects of the course Endless Runner in Godot: a cat runs over the roofs of a town at
// sunset. The roofs are built while it runs, and never end. Each task adds one part.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#3a2338" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const cat = (legs) =>
  svg(
    84,
    64,
    `<path d="M14 34Q-2 22 8 8" fill="none" ${dark} stroke-width="9"/><path d="${legs}" fill="none" ${dark} stroke-width="8"/><rect x="12" y="22" width="48" height="24" rx="12" fill="#f0a24a" ${dark}/><path d="M48 14l4-12 8 8h8l8-8 2 14q4 20-14 20-16 0-16-22z" fill="#f0a24a" ${dark}/><circle cx="60" cy="20" r="2.6" fill="#3a2338"/><circle cx="71" cy="20" r="2.6" fill="#3a2338"/><path d="M26 23v10M36 23v10" ${dark}/>`,
  );
let seed = 33;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** A row of houses in one color. Its right edge fits to its left edge. */
const town = (color, low, high, windows) =>
  svg(
    960,
    540,
    Array.from({ length: 12 }, (_, n) => {
      const top = low + chance() * (high - low);
      const x = n * 80;
      return (
        `<path d="M${x} 540V${top}l40-30 40 30v${540 - top}z" fill="${color}"/>` +
        (windows
          ? [0, 1, 2]
              .map(
                (row) =>
                  `<rect x="${x + 18}" y="${top + 24 + row * 50}" width="14" height="20" fill="${windows}"/><rect x="${x + 48}" y="${top + 24 + row * 50}" width="14" height="20" fill="${windows}"/>`,
              )
              .join("")
          : "")
      );
    }).join(""),
  );
export const pictures = {
  "sky.svg": svg(
    960,
    540,
    `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b4b8a"/><stop offset=".6" stop-color="#e98a6b"/><stop offset="1" stop-color="#f7c978"/></linearGradient></defs><rect width="960" height="540" fill="url(#g)"/><circle cx="700" cy="300" r="60" fill="#fde7b0"/>`,
  ),
  "far.svg": town("#b0637a", 250, 330),
  "near.svg": town("#7d4668", 320, 420, "#f7c978"),
  "cat-1.svg": cat("M20 44L8 58M30 46l8 12M46 46l-8 12M56 44l14 14"),
  "cat-2.svg": cat("M20 44l8 14M30 46L20 58M46 46l10 12M56 44L46 58"),
  "chimney.svg": svg(
    40,
    64,
    `<rect x="6" y="14" width="28" height="48" fill="#a8503f" ${dark}/><rect x="2" y="4" width="36" height="12" rx="3" fill="#c76a52" ${dark}/>`,
  ),
  "fish.svg": svg(
    40,
    26,
    `<path d="M26 13L38 4v18z" fill="#7fc4d8" ${dark}/><ellipse cx="17" cy="13" rx="14" ry="9" fill="#9fdcec" ${dark}/><circle cx="10" cy="11" r="2.4" fill="#3a2338"/>`,
  ),
  "kite.svg": svg(
    44,
    52,
    `<path d="M22 3l17 20-17 24L5 23z" fill="#e5564f" ${dark}/><path d="M22 3v44M5 23h34" ${dark}/>`,
  ),
  "flag.svg": svg(
    44,
    76,
    `<path d="M6 74V4" ${dark} stroke-width="6"/><path d="M8 6l32 12L8 32z" fill="#62b36a" ${dark}/>`,
  ),
  "dust.svg": svg(16, 16, '<circle cx="8" cy="8" r="7" fill="#fff"/>'),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.23, 0.14, 0.22, 1)",
  "theme_override_constants/outline_size = 8",
];
const own = {
  cat: '[sub_resource type="RectangleShape2D" id="cat"]\nsize = Vector2(46, 44)',
};

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const jump = from("1-s2");
  const build = from("2-s1");
  const fair = from("2-s2");
  const short = from("3-s1");
  const kind = from("3-s2");
  const layers = from("4-s1");
  const faster = from("4-s2");
  const chimneys = from("5-s1");
  const fish = from("5-s2");
  const lives = from("6-s1");
  const feel = from("6-s2");
  const kite = from("7-s1");
  const patterns = from("7-s2");
  const daily = from("8-s1");
  const record = from("8-s2");

  const roof = text(
    "class_name Roof",
    "extends StaticBody2D",
    "# One house with a flat roof. Its place is the upper left corner.",
    "",
    "@export var width := 300.0",
    "",
    "func _ready():",
    "	var shape := RectangleShape2D.new()",
    "	shape.size = Vector2(width, 600)",
    "	$Shape.shape = shape",
    "	$Shape.position = shape.size / 2",
    "",
    "func _draw():",
    '	draw_rect(Rect2(0, 0, width, 600), Color("4a3050"))',
    '	draw_rect(Rect2(-8, 0, width + 16, 16), Color("8a5a6a"))',
    "	for x in range(24, int(width) - 30, 60):",
    "		for y in range(44, 400, 70):",
    '			draw_rect(Rect2(x, y, 24, 34), Color("f7c978") if (x + y) % 4 == 0 else Color("6a4a6a"))',
  );
  const catScript = text(
    "extends CharacterBody2D",
    "# The cat runs by itself." + (jump ? " Space lets it jump." : ""),
    "",
    lives && ["signal fell", ""],
    !faster && "const SPEED := 320.0",
    jump && ["const GRAVITY := 1800.0", "const JUMP := -720.0"],
    short && "const SHORT := -250.0 # So fast at most, when Space is let go",
    kind && [
      "const COYOTE := 0.1 # Seconds after an edge",
      "const BUFFER := 0.12 # Seconds before landing",
    ],
    "",
    kind && ["var ground := 0.0", "var wish := 0.0"],
    chimneys && "var safe := 0.0",
    kite && "var kite := 0.0",
    feel && ["var shake := 0.0", "var was_in_air := false"],
    "",
    "func _physics_process(delta):",
    faster ? "	velocity.x = World.speed_at(position.x)" : "	velocity.x = SPEED",
    jump && "	velocity.y += GRAVITY * delta",
    kite && [
      "	kite -= delta",
      "	$Kite.visible = kite > 0.0",
      '	if kite > 0.0 and Input.is_action_pressed("ui_accept"):',
      "		velocity.y = minf(velocity.y, 80.0) # Glide",
    ],
    kind && [
      "	ground = COYOTE if is_on_floor() else ground - delta",
      "	wish -= delta",
      "	if wish > 0.0 and ground > 0.0:",
      "		velocity.y = JUMP",
      "		wish = 0.0",
      "		ground = 0.0",
    ],
    "	move_and_slide()",
    feel && [
      "	if is_on_floor() and was_in_air:",
      "		land()",
      "	was_in_air = not is_on_floor()",
    ],
    chimneys && [
      "	safe -= delta",
      "	$Picture.visible = safe <= 0.0 or int(safe * 12) % 2 == 0",
    ],
    '	$Picture.texture = load("res://cat-%d.svg" % (int(position.x / 50) % 2 + 1))',
    "	$Camera.global_position = Vector2(position.x + 260, 270)",
    feel && [
      "	shake = move_toward(shake, 0.0, 40 * delta)",
      "	$Camera.offset = Vector2(randf_range(-1, 1), randf_range(-1, 1)) * shake",
    ],
    jump && [
      "	if position.y > 700:",
      lives ? "		fell.emit()" : "		get_tree().reload_current_scene()",
    ],
    jump && [
      "",
      "func _unhandled_input(event):",
      kind
        ? ['	if event.is_action_pressed("ui_accept"):', "		wish = BUFFER"]
        : [
            '	if event.is_action_pressed("ui_accept") and is_on_floor():',
            "		velocity.y = JUMP",
          ],
      short && [
        '	if event.is_action_released("ui_accept") and velocity.y < SHORT:',
        "		velocity.y = SHORT",
      ],
    ],
    feel && [
      "",
      "func land():",
      "	$Dust.restart()",
      "	$Picture.scale = Vector2(1.25, 0.75)",
      '	create_tween().tween_property($Picture, "scale", Vector2.ONE, 0.15)',
    ],
  );
  const world = text(
    "extends Node2D",
    "class_name World",
    "# Builds the town in front of the cat" +
      (fair ? ", and removes it behind." : "."),
    "",
    chimneys && ["signal touched(kind)", ""],
    'const ROOF := preload("res://roof.tscn")',
    patterns && [
      "# One letter for each third of a second: c is a chimney, f a fish, and k a kite.",
      "const PATTERNS := [",
      '	{"from": 0, "row": "......"},',
      '	{"from": 0, "row": "..fff.."},',
      '	{"from": 50, "row": "...c..."},',
      '	{"from": 150, "row": "...c..f.c..."},',
      '	{"from": 200, "row": "..k....."},',
      '	{"from": 300, "row": "...c...c...c..."},',
      "]",
    ],
    "",
    "var next := Vector2(900, 400) # The end of the last roof",
    "var dice := RandomNumberGenerator.new()",
    record && "var best := 0",
    "",
    daily && [
      "func _ready():",
      "	# The same town for everybody, until midnight",
      "	dice.seed = hash(Time.get_date_string_from_system())",
      "",
    ],
    faster && [
      "static func speed_at(x: float) -> float:",
      "	return minf(320.0 + x * 0.005, 620.0)",
      "",
    ],
    "func _process(_delta):",
    '	while next.x < $"../Cat".position.x + 1400:',
    "		add_roof()",
    fair && [
      "	for thing in get_children():",
      "		var width: float = thing.width if thing is Roof else 0.0",
      '		if thing.position.x + width < $"../Cat".position.x - 500:',
      "			thing.queue_free()",
    ],
    "",
    "func add_roof():",
    fair && [
      faster ? "	var speed := speed_at(next.x)" : "	var speed := 320.0",
      "	# The cat is 0.8 seconds in the air. So a gap of 0.5 seconds is hard, and fair.",
    ],
    fair
      ? "	var gap := speed * dice.randf_range(0.3, 0.5)"
      : "	var gap := dice.randf_range(80, 300)",
    patterns
      ? [
          "	var fitting := PATTERNS.filter(func(one): return one.from <= next.x / 50)",
          "	var row: String = fitting[dice.randi_range(0, fitting.size() - 1)].row",
          "	var step := speed / 3.0",
        ]
      : false,
    fair
      ? "	var place := Vector2(next.x + gap, clampf(next.y + dice.randf_range(-50, 70), 300, 450))"
      : "	var place := Vector2(next.x + gap, dice.randf_range(250, 450))",
    "	var roof := ROOF.instantiate()",
    "	roof.position = place",
    patterns
      ? "	roof.width = row.length() * step"
      : fair
        ? "	roof.width = speed * dice.randf_range(1.8, 2.8)"
        : "	roof.width = dice.randf_range(300, 900)",
    "	add_child(roof)",
    patterns
      ? [
          "	for i in row.length():",
          "		var spot := place + Vector2((i + 0.5) * step, 0)",
          "		match row[i]:",
          '			"c": add_thing("chimney", spot + Vector2(0, -30))',
          '			"f": add_thing("fish", spot + Vector2(0, -60))',
          '			"k": add_thing("kite", spot + Vector2(0, -90))',
        ]
      : chimneys && [
          "	if dice.randf() < 0.5:",
          '		add_thing("chimney", place + Vector2(roof.width / 2, -30))',
        ],
    !patterns &&
      kite && [
        "	elif dice.randf() < 0.3:",
        '		add_thing("kite", place + Vector2(roof.width / 2, -90))',
      ],
    fish && [
      "	# Fish show the way of a good jump.",
      "	for i in range(1, 5):",
      "		var time := i * 0.16",
      "		var high := 720 * time - 900 * time * time",
      '		add_thing("fish", next + Vector2(speed * time, -40 - high))',
    ],
    record && [
      "	if best > 0 and best * 50 >= next.x and best * 50 < place.x + roof.width:",
      "		var flag := Sprite2D.new()",
      '		flag.texture = preload("res://flag.svg")',
      "		flag.position = Vector2(maxf(best * 50, place.x + 20), place.y - 36)",
      "		add_child(flag)",
    ],
    "	next = place + Vector2(roof.width, 0)",
    chimneys && [
      "",
      "func add_thing(kind: String, place: Vector2):",
      "	var thing := Area2D.new()",
      "	var picture := Sprite2D.new()",
      '	picture.texture = load("res://%s.svg" % kind)',
      "	var shape := CollisionShape2D.new()",
      "	shape.shape = CircleShape2D.new()",
      fish
        ? '	shape.shape.radius = 16 if kind == "chimney" else 30'
        : "	shape.shape.radius = 16",
      "	thing.add_child(picture)",
      "	thing.add_child(shape)",
      "	thing.position = place",
      "	thing.add_to_group(kind)",
      "	thing.body_entered.connect(func(body):",
      "		if body is CharacterBody2D:",
      "			touched.emit(kind)",
      fish && ['			if kind != "chimney":', "				thing.queue_free()"].join("\n"),
      "	)",
      "	add_child(thing)",
    ],
  );
  const sky = text(
    "extends Node2D",
    "# Three pictures with three speeds. Far things seem to move slowly.",
    "",
    "const SPEEDS := [0.0, 0.15, 0.4]",
    "",
    "func _ready():",
    "	for i in get_child_count():",
    "		var layer: Parallax2D = get_child(i)",
    "		layer.scroll_scale = Vector2(SPEEDS[i], 0)",
    "		layer.repeat_size.x = 960",
    "		layer.repeat_times = 3",
  );
  const main = text(
    "extends Node2D",
    "# Counts the meters" + (chimneys ? ", and what the cat touches." : "."),
    "",
    record && ['const FILE := "user://roofs.txt"', ""],
    chimneys && "var lives := 3",
    fish && "var fish := 0",
    record && "var best := 0",
    "",
    chimneys && [
      "func _ready():",
      record && [
        "	if FileAccess.file_exists(FILE):",
        "		best = int(FileAccess.get_file_as_string(FILE))",
        "	$World.best = best",
      ],
      "	$World.touched.connect(touch)",
      lives && "	$Cat.fell.connect(fall)",
      "",
    ],
    "func _process(_delta):",
    '	$Screen/Meters.text = "%d m" % meters()',
    fish && '	$Screen/Fish.text = "Fish: %d" % fish',
    "",
    "func meters() -> int:",
    "	return int($Cat.position.x / 50)",
    chimneys && [
      "",
      "func touch(kind):",
      "	match kind:",
      '		"chimney":',
      "			if $Cat.safe <= 0.0:",
      "				hurt()",
      fish && ['		"fish":', "			fish += 1"],
      kite && ['		"kite":', "			$Cat.kite = 6.0"],
      "",
      "func hurt():",
      "	lives -= 1",
      '	$Screen/Lives.text = "Lives: %d" % lives',
      "	$Cat.safe = 1.5",
      feel && "	$Cat.shake = 14.0",
      lives && ["	if lives == 0:", "		finish()"],
    ],
    lives && [
      "",
      "func fall():",
      "	hurt()",
      "	# Back onto the next roof, from above",
      "	for roof in $World.get_children():",
      "		if roof is Roof and roof.position.x > $Cat.position.x - 60:",
      "			$Cat.position = roof.position + Vector2(60, -160)",
      "			$Cat.velocity.y = 0.0",
      "			return",
      "",
      "func finish():",
      record && [
        "	if meters() > best:",
        "		FileAccess.open(FILE, FileAccess.WRITE).store_string(str(meters()))",
      ],
      record
        ? '	$Screen/End.text = "%s\\n%d m, %d fish\\nEnter: once more" % ["New record!" if meters() > best else "Best: %d m" % best, meters(), fish]'
        : '	$Screen/End.text = "%d m, %d fish\\nEnter: once more" % [meters(), fish]',
      "	$Screen/End.show()",
      "	get_tree().paused = true",
    ],
  );
  const endScript = text(
    "extends Label",
    "# Waits for Enter while everything else stands still.",
    "",
    "func _unhandled_key_input(event):",
    "	if visible and event.pressed and event.keycode == KEY_ENTER:",
    "		get_tree().paused = false",
    "		get_tree().reload_current_scene()",
  );
  const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
  const layer = (name, file) =>
    node(
      name,
      "Parallax2D",
      "scroll_scale = Vector2(0, 0)",
      node(name === "Sunset" ? "Evening" : "Houses", "Sprite2D", [
        "centered = false",
        `texture = ${ref(file)}`,
      ]),
    );
  const roofScene = scene(
    node(
      "Roof",
      "StaticBody2D",
      script("roof.gd"),
      node("Shape", "CollisionShape2D"),
    ),
  );
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      faster && script("main.gd"),
      given("4-s1")
        ? node(
            "Sky",
            "Node2D",
            [layers && script("sky.gd"), "z_index = -5"],
            layer("Sunset", "sky.svg"),
            layer("Far", "far.svg"),
            layer("Near", "near.svg"),
          )
        : node(
            "Sky",
            "Parallax2D",
            ["scroll_scale = Vector2(0, 0)", "z_index = -5"],
            node("Evening", "Sprite2D", [
              "centered = false",
              `texture = ${ref("sky.svg")}`,
            ]),
          ),
      given("2-s1")
        ? node(
            "World",
            "Node2D",
            build && script("world.gd"),
            node(
              "Start",
              "StaticBody2D",
              [
                script("roof.gd"),
                "position = Vector2(-300, 400)",
                "width = 1200.0",
              ],
              node("Shape", "CollisionShape2D"),
            ),
          )
        : node(
            "Start",
            "StaticBody2D",
            [
              script("roof.gd"),
              "position = Vector2(-300, 400)",
              `width = ${given("1-s2") ? "1800" : "9000"}.0`,
            ],
            node("Shape", "CollisionShape2D"),
          ),
      given("1-s2") &&
        !given("2-s1") &&
        [1, 2, 3, 4].map((n) =>
          node(
            "Roof" + n,
            "StaticBody2D",
            [
              script("roof.gd"),
              `position = Vector2(${1620 + (n - 1) * 760}, ${[420, 370, 410, 360][n - 1]})`,
              "width = 620.0",
            ],
            node("Shape", "CollisionShape2D"),
          ),
        ),
      node(
        "Cat",
        "CharacterBody2D",
        [from("1-s1") && script("cat.gd"), "position = Vector2(100, 378)"],
        given("6-s2") &&
          node("Dust", "CPUParticles2D", [
            "position = Vector2(-10, 20)",
            "emitting = false",
            "amount = 10",
            "lifetime = 0.4",
            "one_shot = true",
            "explosiveness = 1.0",
            `texture = ${ref("dust.svg")}`,
            "direction = Vector2(-1, -0.6)",
            "spread = 40.0",
            "gravity = Vector2(0, 300)",
            "initial_velocity_min = 60.0",
            "initial_velocity_max = 160.0",
            "scale_amount_min = 0.4",
            "color = Color(1, 0.9, 0.8, 0.8)",
          ]),
        given("7-s1") &&
          node("Kite", "Sprite2D", [
            "position = Vector2(-4, -62)",
            "visible = false",
            `texture = ${ref("kite.svg")}`,
          ]),
        node("Picture", "Sprite2D", [
          "position = Vector2(0, -8)",
          `texture = ${ref("cat-1.svg")}`,
        ]),
        node("Shape", "CollisionShape2D", 'shape = SubResource("cat")'),
        node("Camera", "Camera2D", "position = Vector2(260, -108)"),
      ),
      given("4-s2") &&
        node(
          "Screen",
          "CanvasLayer",
          [],
          label("Meters", [20, 14, 300, 44], 32, "0 m", outline),
          given("5-s1") &&
            label(
              "Lives",
              [760, 14, 180, 36],
              24,
              "Lives: 3",
              "horizontal_alignment = 2",
              outline,
            ),
          given("5-s2") &&
            label(
              "Fish",
              [760, 50, 180, 36],
              24,
              "Fish: 0",
              "horizontal_alignment = 2",
              outline,
            ),
          given("6-s1") &&
            label(
              "End",
              [130, 130, 700, 240],
              44,
              "",
              middle,
              outline,
              "visible = false",
              "process_mode = 3",
              script("end.gd"),
            ),
        ),
    ),
    own,
  );
  const all = {
    "main.tscn": mainScene,
    "roof.tscn": given("2-s1") && roofScene,
    "roof.gd": roof,
    "cat.gd": from("1-s1") && catScript,
    "world.gd": build && world,
    "sky.gd": layers && sky,
    "main.gd": faster && main,
    "end.gd": given("6-s1") && endScript,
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
  "far.svg": 6,
  "near.svg": 6,
  "chimney.svg": 8,
  "fish.svg": 9,
  "dust.svg": 11,
  "kite.svg": 12,
  "flag.svg": 15,
};
/** All files of a task, with the pictures that it uses */
export function filesOf(task, when = "start") {
  const t = TASKS.indexOf(task);
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(([file]) => t >= (LATE[file] ?? 0)),
    ),
    ...projects[task][when],
  };
}
export const renderer = () => "gl_compatibility";
export const settingsOf = () =>
  '\n[application]\n\nconfig/name="Roof Cat"\nrun/main_scene="res://main.tscn"\n';
