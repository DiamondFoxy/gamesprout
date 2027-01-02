// The projects of the course Fishing Game in Godot: a bear sits on a pier, casts its line, and
// fills a book with the fish of the lake. Each task adds one part.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#1d3040" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
/** A fish that looks to the right */
const fish = (w, h, color, more = "") =>
  svg(
    w + 30,
    h + 16,
    `<path d="M26 ${h / 2 + 8}L4 ${h / 2 - 6}v${28}z" fill="${color}" ${dark}/><ellipse cx="${w / 2 + 22}" cy="${h / 2 + 8}" rx="${w / 2}" ry="${h / 2}" fill="${color}" ${dark}/>${more}<circle cx="${w + 8}" cy="${h / 2 + 3}" r="3.4" fill="#1d3040"/>`,
  );
/** What the lake holds: title, hours, favorite bait, strength, how often, and its length in cm */
const KINDS = {
  minnow: {
    title: "Minnow",
    from: 0,
    to: 24,
    bait: "bread",
    strength: 0.4,
    often: 10,
    small: 6,
    large: 12,
  },
  perch: {
    title: "Perch",
    from: 6,
    to: 18,
    bait: "worm",
    strength: 0.8,
    often: 6,
    small: 15,
    large: 35,
  },
  carp: {
    title: "Carp",
    from: 8,
    to: 20,
    bait: "bread",
    strength: 1.1,
    often: 4,
    small: 30,
    large: 70,
  },
  pike: {
    title: "Pike",
    from: 15,
    to: 24,
    bait: "worm",
    strength: 1.4,
    often: 2,
    small: 50,
    large: 110,
  },
  eel: {
    title: "Eel",
    from: 0,
    to: 7,
    bait: "light",
    strength: 1.3,
    often: 3,
    small: 40,
    large: 90,
  },
  moon: {
    title: "Moonfish",
    from: 0,
    to: 24,
    bait: "light",
    strength: 1.6,
    often: 0,
    small: 100,
    large: 130,
  },
};
export const pictures = {
  "lake.svg": svg(
    960,
    540,
    `<rect width="960" height="300" fill="#a9d6e8"/><path d="M0 240q120-90 260-30 120-80 280 0 140-70 420 10v90H0z" fill="#7fae7b"/><path d="M0 270q200-50 480-10t480-10v60H0z" fill="#5f9466"/><rect y="300" width="960" height="240" fill="#3f86a5"/><rect y="400" width="960" height="140" fill="#2f6d8c"/><path d="M0 540v-30q120-26 260-8t340-6 360 4v40z" fill="#8a7a55"/><path d="M0 300h960" stroke="#dff3f8" stroke-width="5"/>` +
      [320, 520, 700, 880]
        .map(
          (x) =>
            `<path d="M${x} 512q-14-40 4-70M${x + 12} 514q12-34 2-56" stroke="#4d8f5f" stroke-width="7" fill="none" stroke-linecap="round"/>`,
        )
        .join("") +
      `<path d="M0 276h250v18H0z" fill="#a8743f" ${dark}/><path d="M40 294v150M210 294v150" stroke="#7a5230" stroke-width="14"/>`,
  ),
  "bear.svg": svg(
    150,
    150,
    `<path d="M24 142q-8-62 42-62t46 62z" fill="#c44f45" ${dark}/><circle cx="42" cy="24" r="12" fill="#8a5a3a" ${dark}/><circle cx="88" cy="24" r="12" fill="#8a5a3a" ${dark}/><circle cx="65" cy="48" r="34" fill="#8a5a3a" ${dark}/><ellipse cx="74" cy="58" rx="17" ry="13" fill="#e0bd94" ${dark}/><circle cx="82" cy="53" r="5" fill="#1d3040"/><circle cx="58" cy="42" r="3.4" fill="#1d3040"/><circle cx="82" cy="40" r="3.4" fill="#1d3040"/><path d="M80 100l36-6" stroke="#8a5a3a" stroke-width="18" stroke-linecap="round"/>`,
  ),
  "bobber.svg": svg(
    26,
    34,
    `<circle cx="13" cy="20" r="10" fill="#fff" ${dark}/><path d="M3 20a10 10 0 0 1 20 0z" fill="#d6453d" ${dark}/><path d="M13 10V3" ${dark}/>`,
  ),
  "minnow.svg": fish(34, 14, "#b9d0d8"),
  "perch.svg": fish(
    56,
    28,
    "#8fae4b",
    `<path d="M38 12v20M50 9v27M62 11v23" ${dark}/>`,
  ),
  "carp.svg": fish(
    74,
    40,
    "#d99a3d",
    `<path d="M46 22q8 8 0 14M60 18q8 10 0 20" fill="none" ${dark}/>`,
  ),
  "pike.svg": fish(112, 26, "#6f9a5c", `<path d="M100 26h30" ${dark}/>`),
  "eel.svg": svg(
    130,
    40,
    `<path d="M8 24q18-22 36-4t36 0 34-4" fill="none" stroke="#1d3040" stroke-width="20" stroke-linecap="round"/><path d="M8 24q18-22 36-4t36 0 34-4" fill="none" stroke="#54645c" stroke-width="13" stroke-linecap="round"/><circle cx="114" cy="13" r="3" fill="#fff"/>`,
  ),
  "moon.svg": fish(
    86,
    62,
    "#f4e7a8",
    `<path d="M52 20q14 18 0 36" fill="none" ${dark}/><circle cx="76" cy="24" r="5" fill="#fffbe6"/>`,
  ),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.11, 0.19, 0.25, 1)",
  "theme_override_constants/outline_size = 8",
];
const round = (id, color, border, r) =>
  `[sub_resource type="StyleBoxFlat" id="${id}"]\nbg_color = ${color}\nborder_color = ${border}\n` +
  ["left", "top", "right", "bottom"]
    .map((side) => `border_width_${side} = 3`)
    .join("\n") +
  "\n" +
  ["top_left", "top_right", "bottom_right", "bottom_left"]
    .map((corner) => `corner_radius_${corner} = ${r}`)
    .join("\n");
const own = {
  paper: round(
    "paper",
    "Color(0.97, 0.93, 0.82, 1)",
    "Color(0.44, 0.32, 0.19, 1)",
    14,
  ),
  empty: round(
    "empty",
    "Color(0.11, 0.19, 0.25, 0.8)",
    "Color(0.95, 0.95, 0.95, 1)",
    8,
  ),
  power: round(
    "power",
    "Color(0.95, 0.7, 0.25, 1)",
    "Color(0.95, 0.7, 0.25, 1)",
    6,
  ),
  tension: round(
    "tension",
    "Color(0.87, 0.33, 0.28, 1)",
    "Color(0.87, 0.33, 0.28, 1)",
    6,
  ),
};
const ink = "theme_override_colors/font_color = Color(0.25, 0.18, 0.11, 1)";

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const floats = from("1-s2");
  const swim = from("2-s1");
  const curious = from("2-s2");
  const bite = from("3-s1");
  const nibble = from("3-s2");
  const pull = from("4-s1");
  const fight = from("4-s2");
  const kinds = from("5-s1");
  const chance = from("5-s2");
  const card = from("6-s1");
  const book = from("6-s2");
  const day = from("7-s1");
  const bait = from("7-s2");
  const saves = from("8-s1");
  const legend = from("8-s2");

  const fishScript = text(
    "extends Sprite2D",
    "class_name Fish",
    "# Swims through the lake" +
      (curious ? ", until something is interesting." : "."),
    "",
    kinds && "var kind: FishKind",
    chance && "var length := 0.0 # In centimeters",
    "var speed := 50.0",
    curious && [
      "var goal = null # A place, or nothing",
      "var shy := 0.0 # Seconds without interest",
    ],
    "",
    "func _ready():",
    "	speed = randf_range(30, 70) * [-1, 1].pick_random()",
    kinds && [
      "	texture = kind.picture",
      "	modulate = Color(0.1, 0.22, 0.3, 0.75) # Only a shadow under water",
    ],
    chance && [
      "	length = randf_range(kind.small, kind.large)",
      "	scale = Vector2.ONE * lerpf(0.75, 1.15, (length - kind.small) / (kind.large - kind.small))",
    ],
    "",
    "func _process(delta):",
    curious && [
      "	shy -= delta",
      "	if goal != null:",
      "		flip_h = goal.x < position.x",
      "		position = position.move_toward(goal, 70 * delta)",
      "		return",
    ],
    "	position.x += speed * delta",
    "	if position.x < 300 or position.x > 920:",
    "		position.x = clampf(position.x, 300, 920)",
    "		speed = -speed",
    "	flip_h = speed < 0",
  );
  const kindScript = text(
    "class_name FishKind",
    "extends Resource",
    "# A kind of fish. Each file that ends with .tres is one of them.",
    "",
    '@export var title := ""',
    "@export var picture: Texture2D",
    "@export var strength := 1.0",
    given("5-s2") && [
      "@export var often := 1 # Out of all",
      "@export var small := 10.0",
      "@export var large := 20.0",
    ],
    given("7-s1") && [
      "@export var from := 0.0 # Hours",
      "@export var to := 24.0",
    ],
    given("7-s2") && '@export var bait := "bread"',
  );
  const tres = Object.fromEntries(
    Object.entries(KINDS).map(([id, k]) => [
      id + ".tres",
      text(
        '[gd_resource type="Resource" script_class="FishKind" format=3]',
        "",
        '[ext_resource type="Script" path="res://fish_kind.gd" id="1"]',
        `[ext_resource type="Texture2D" path="res://${id}.svg" id="2"]`,
        "",
        "[resource]",
        'script = ExtResource("1")',
        `title = "${k.title}"`,
        'picture = ExtResource("2")',
        `strength = ${k.strength}`,
        given("5-s2") && [
          `often = ${k.often}`,
          `small = ${k.small}.0`,
          `large = ${k.large}.0`,
        ],
        given("7-s1") && [`from = ${k.from}.0`, `to = ${k.to}.0`],
        given("7-s2") && `bait = "${k.bait}"`,
      ),
    ]),
  );
  const states = [
    "READY",
    "CHARGING",
    "FLYING",
    floats && "WAITING",
    bite && "BITE",
    pull && "PULLING",
    card && "SHOWING",
  ].filter(Boolean);
  const main = text(
    "extends Node2D",
    "# The whole game is always in one of these states.",
    "",
    `enum State {${states.join(", ")}}`,
    "",
    "const TIP := Vector2(232, 160) # The end of the rod",
    "const GRAVITY := 500.0",
    floats && "const WATER := 300.0",
    kinds &&
      'const KINDS := [preload("res://minnow.tres"), preload("res://perch.tres"), preload("res://carp.tres"), preload("res://pike.tres"), preload("res://eel.tres")]',
    legend && 'const LEGEND := preload("res://moon.tres")',
    bait && 'const BAITS := ["bread", "worm", "light"]',
    saves && 'const FILE := "user://lake.json"',
    "",
    "var state := State.READY",
    "var power := 0.0",
    "var velocity := Vector2.ZERO",
    "var time := 0.0",
    curious && "var guest: Fish # Who is interested in the bobber",
    bite && "var timer := 0.0",
    nibble && "var nibbles := -1",
    pull && [
      "var tension := 0.0",
      "var way := 1.0 # 1 is far away, and 0 is at the pier",
      "var far := 0.0",
    ],
    card && "var caught := {} # The longest one of each kind",
    day && "var hour := 7.0",
    bait && "var bait := 0",
    "",
    "func _ready():",
    kinds ? ["	for i in 5:", "		add_fish()"] : "	$Bobber.position = TIP",
    kinds && "	$Bobber.position = TIP",
    saves && [
      "	if FileAccess.file_exists(FILE):",
      "		caught = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
    ],
    kinds && [
      "",
      "func add_fish():",
      "	var fish := Fish.new()",
      chance ? "	fish.kind = choose_kind()" : "	fish.kind = KINDS.pick_random()",
      "	fish.position = Vector2(randf_range(320, 900), randf_range(350, 480))",
      "	$Fishes.add_child(fish)",
    ],
    chance && [
      "",
      "func choose_kind() -> FishKind:",
      legend && [
        "	if caught.size() == KINDS.size() and randf() < 0.4:",
        "		return LEGEND",
      ],
      day
        ? "	var here := KINDS.filter(func(kind): return hour >= kind.from and hour < kind.to)"
        : "	var here := KINDS",
      "	var all := 0",
      "	for kind in here:",
      "		all += kind.often",
      "	# A number on a long strip. Each kind has a part of it.",
      "	var number := randi_range(1, all)",
      "	for kind in here:",
      "		number -= kind.often",
      "		if number <= 0:",
      "			return kind",
      "	return here[0]",
    ],
    "",
    "func _process(delta):",
    "	time += delta",
    day && "	pass_time(delta)",
    "	match state:",
    "		State.CHARGING:",
    "			power = pingpong(time, 1.0)",
    "			$Screen/Power.value = power",
    "		State.FLYING:",
    "			velocity.y += GRAVITY * delta",
    "			$Bobber.position += velocity * delta",
    floats
      ? ["			if $Bobber.position.y >= WATER:", "				state = State.WAITING"]
      : ["			if $Bobber.position.y > 560:", "				back()"],
    floats && [
      "		State.WAITING:",
      "			$Bobber.position.y = WATER + sin(time * 3.0) * 3.0",
      curious && "			attract()",
      bite &&
        !nibble && [
          "			if guest and guest.position.distance_to(guest.goal) < 2.0:",
          "				strike()",
        ],
      nibble && "			nibble_or_bite(delta)",
    ],
    bite && [
      "		State.BITE:",
      "			$Bobber.position.y = WATER + 18.0",
      "			timer -= delta",
      "			if timer < 0.0:",
      '				say("Gone …")',
      "				back()",
    ],
    pull && ["		State.PULLING:", "			pull(delta)"],
    floats && "	queue_redraw()",
    "",
    "func _unhandled_input(event):",
    bait && [
      "	if event is InputEventKey and event.pressed and event.keycode >= KEY_1 and event.keycode <= KEY_3 and state == State.READY:",
      "		bait = event.keycode - KEY_1",
      '		$Screen/Bait.text = "Bait: %s (1 to 3)" % BAITS[bait]',
    ],
    book && [
      "	if event is InputEventKey and event.pressed and event.keycode == KEY_B and state == State.READY:",
      "		show_book()",
    ],
    '	if event.is_action_pressed("ui_accept") and not event.is_echo():',
    "		match state:",
    "			State.READY:",
    book && "				$Screen/Book.hide()",
    "				state = State.CHARGING",
    "				time = 0.0",
    floats && [
      "			State.WAITING:",
      nibble ? ["				if nibbles >= 0:", '					say("Too early!")'] : false,
      "				back()",
    ],
    bite && ["			State.BITE:", pull ? "				hook()" : ['				say("Hooked!")', "				back()"]],
    card && ["			State.SHOWING:", "				$Screen/Card.hide()", "				back()"],
    '	if event.is_action_released("ui_accept") and state == State.CHARGING:',
    "		cast()",
    "",
    "func cast():",
    "	state = State.FLYING",
    "	velocity = Vector2(160 + 520 * power, -140)",
    "	$Screen/Power.value = 0",
    "",
    "func back():",
    "	state = State.READY",
    "	$Bobber.position = TIP",
    curious && [
      "	if guest:",
      "		guest.goal = null",
      "		guest.shy = 5.0",
      "		guest = null",
    ],
    nibble && "	nibbles = -1",
    floats && [
      "",
      "func _draw():",
      "	# The line hangs a little, and is tight while something pulls.",
      pull
        ? "	var deep := 0.0 if state == State.PULLING else 40.0"
        : "	var deep := 40.0",
      "	var middle: Vector2 = (TIP + $Bobber.position) / 2 + Vector2(0, deep)",
      "	var points := PackedVector2Array()",
      "	for i in 17:",
      "		var part := i / 16.0",
      "		points.append(TIP.lerp(middle, part).lerp(middle.lerp($Bobber.position, part), part))",
      "	draw_polyline(points, Color.WHITE, 2.0)",
    ],
    curious && [
      "",
      "func attract():",
      "	if guest:",
      "		return",
      "	for fish in $Fishes.get_children():",
      bait
        ? "		var reach := 260.0 if fish.kind.bait == BAITS[bait] else 90.0"
        : "		var reach := 170.0",
      "		if fish.shy <= 0.0 and fish.position.distance_to($Bobber.position) < reach:",
      "			guest = fish",
      "			guest.goal = $Bobber.position + Vector2(0, 30)",
      "			return",
    ],
    nibble && [
      "",
      "func nibble_or_bite(delta):",
      "	if not guest or guest.position.distance_to(guest.goal) > 2.0:",
      "		return",
      "	if nibbles < 0: # It has just arrived",
      "		nibbles = randi_range(0, 3)",
      "		timer = 0.5",
      "	timer -= delta",
      "	if timer < 0.0 and nibbles == 0:",
      "		strike()",
      "	elif timer < 0.0:",
      "		nibbles -= 1",
      "		timer = randf_range(0.4, 1.2)",
      "	elif timer < 0.12 and nibbles > 0:",
      "		$Bobber.position.y += 7.0",
    ],
    bite && [
      "",
      "func strike():",
      "	state = State.BITE",
      "	timer = 0.7",
      '	say("!")',
      "",
      "func say(words: String):",
      "	$Screen/Say.text = words",
      "	$Screen/Say.modulate.a = 1.0",
      '	create_tween().tween_property($Screen/Say, "modulate:a", 0.0, 0.6).set_delay(0.5)',
    ],
    pull && [
      "",
      "func hook():",
      "	state = State.PULLING",
      "	tension = 0.3",
      "	way = 1.0",
      "	far = $Bobber.position.x",
      "	$Screen/Tension.show()",
      "",
      "func pull(delta):",
      '	var reeling := Input.is_action_pressed("ui_accept")',
      "	tension += (0.35 if reeling else -0.5) * delta",
      "	way -= (0.3 if reeling else -0.04) * delta",
      fight && [
        "	# It fights, and rests, and fights again.",
        kinds
          ? "	var strength: float = guest.kind.strength"
          : "	var strength := 1.0",
        "	var fighting := sin(time * 2.5) > 0.2",
        "	if fighting:",
        "		tension += strength * (0.6 if reeling else 0.15) * delta",
        "		way += 0.06 * strength * delta",
      ],
      "	tension = maxf(tension, 0.0)",
      "	way = minf(way, 1.0)",
      "	$Screen/Tension.value = tension",
      fight
        ? "	$Bobber.position = Vector2(lerpf(250, far, way), WATER + 16 + (randf_range(-5, 5) if fighting else 0.0))"
        : "	$Bobber.position = Vector2(lerpf(250, far, way), WATER + 16)",
      "	guest.goal = $Bobber.position + Vector2(0, 20)",
      "	guest.position = guest.goal",
      "	if tension >= 1.0:",
      '		say("The line broke!")',
      "		$Screen/Tension.hide()",
      "		back()",
      "	elif way <= 0.0:",
      "		land()",
      "",
      "func land():",
      "	$Screen/Tension.hide()",
      card
        ? [
            "	show_card(guest)",
            "	guest.queue_free()",
            "	guest = null",
            "	add_fish()",
          ]
        : kinds
          ? [
              chance
                ? '	say("%s, %d cm!" % [guest.kind.title, guest.length])'
                : '	say("Caught: %s!" % guest.kind.title)',
              "	guest.queue_free()",
              "	guest = null",
              "	add_fish()",
              "	back()",
            ]
          : ['	say("Caught!")', "	back()"],
    ],
    card && [
      "",
      "func show_card(fish: Fish):",
      "	state = State.SHOWING",
      "	var title := fish.kind.title",
      "	var best: float = caught.get(title, 0.0)",
      "	$Screen/Card/Picture.texture = fish.kind.picture",
      '	$Screen/Card/Title.text = "%s, %d cm" % [title, fish.length]',
      '	$Screen/Card/News.text = "New!" if best == 0.0 else "Your longest one!" if fish.length > best else "Your longest: %d cm" % best',
      "	caught[title] = maxf(best, fish.length)",
      "	$Screen/Card.show()",
      legend && [
        "	if fish.kind == LEGEND:",
        '		$Screen/Card/News.text = "The lake has no more secrets."',
      ],
      saves &&
        "	FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify(caught))",
    ],
    book && [
      "",
      "func show_book():",
      "	$Screen/Book.visible = not $Screen/Book.visible",
      "	for old in $Screen/Book/Grid.get_children():",
      "		$Screen/Book/Grid.remove_child(old)",
      "		old.queue_free()",
      legend ? "	for kind in KINDS + [LEGEND]:" : "	for kind in KINDS:",
      "		var page := Button.new()",
      "		page.icon = kind.picture",
      "		page.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER",
      "		page.vertical_icon_alignment = VERTICAL_ALIGNMENT_TOP",
      "		page.custom_minimum_size = Vector2(170, 130)",
      "		page.focus_mode = Control.FOCUS_NONE",
      "		var known: bool = caught.has(kind.title)",
      '		page.text = "%s\\n%d cm" % [kind.title, caught[kind.title]] if known else "?"',
      '		page.add_theme_color_override("icon_normal_color", Color.WHITE if known else Color(0, 0, 0, 0.35))',
      "		$Screen/Book/Grid.add_child(page)",
    ],
    day && [
      "",
      "func pass_time(delta):",
      "	var before := int(hour)",
      "	hour = fmod(hour + delta / 4.0, 24.0)",
      '	$Screen/Clock.text = "%02d:00" % int(hour)',
      "	# Dark from 21 to 5, and soft in between",
      "	var light := clampf(minf(hour - 5.0, 21.0 - hour) / 2.0, 0.0, 1.0)",
      '	$Light.color = Color("5a6aa8").lerp(Color.WHITE, light)',
      "	if int(hour) != before: # Each hour, somebody comes and somebody goes.",
      "		var old: Fish = $Fishes.get_child(0)",
      "		if old != guest:",
      "			old.queue_free()",
      "			add_fish()",
    ],
  );
  const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
  const bar = (name, [x, y, w, h], fill, ...more) =>
    node(name, "ProgressBar", [
      box(x, y, w, h),
      "max_value = 1.0",
      "step = 0.001",
      "show_percentage = false",
      'theme_override_styles/background = SubResource("empty")',
      `theme_override_styles/fill = SubResource("${fill}")`,
      ...more,
    ]);
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      from("1-s1") && script("main.gd"),
      node("Lake", "TextureRect", [
        box(0, 0, 960, 540),
        "mouse_filter = 2",
        "z_index = -5",
        `texture = ${ref("lake.svg")}`,
      ]),
      given("7-s1") && node("Light", "CanvasModulate"),
      node("Rod", "Line2D", [
        "points = PackedVector2Array(150, 236, 232, 160)",
        "width = 6.0",
        "default_color = Color(0.42, 0.27, 0.16, 1)",
        "begin_cap_mode = 2",
        "end_cap_mode = 2",
      ]),
      node("Bear", "Sprite2D", [
        "position = Vector2(90, 214)",
        `texture = ${ref("bear.svg")}`,
      ]),
      given("2-s1") &&
        node(
          "Fishes",
          "Node2D",
          [],
          !given("5-s1")
            ? [
                ["Anna", "perch", 420, 370],
                ["Ben", "minnow", 600, 420],
                ["Cleo", "carp", 760, 460],
                ["Dora", "minnow", 840, 380],
              ].map(([name, kind, x, y]) =>
                node(name, "Sprite2D", [
                  script("fish.gd"),
                  `position = Vector2(${x}, ${y})`,
                  `texture = ${ref(kind + ".svg")}`,
                ]),
              )
            : [],
        ),
      node("Bobber", "Sprite2D", [
        "position = Vector2(232, 160)",
        `texture = ${ref("bobber.svg")}`,
      ]),
      node(
        "Screen",
        "CanvasLayer",
        [],
        bar("Power", [24, 24, 200, 24], "power"),
        given("3-s1") &&
          label("Say", [330, 120, 400, 60], 44, "", middle, outline),
        given("4-s1") &&
          bar("Tension", [330, 70, 400, 26], "tension", "visible = false"),
        given("7-s1") &&
          label(
            "Clock",
            [840, 16, 104, 36],
            26,
            "07:00",
            "horizontal_alignment = 2",
            outline,
          ),
        given("7-s2") &&
          label(
            "Bait",
            [24, 500, 400, 30],
            20,
            "Bait: bread (1 to 3)",
            outline,
          ),
        given("6-s2") &&
          label(
            "Help",
            [700, 500, 244, 30],
            20,
            "B: book",
            "horizontal_alignment = 2",
            outline,
          ),
        given("6-s1") &&
          node(
            "Card",
            "Panel",
            [
              box(300, 90, 360, 250),
              "visible = false",
              'theme_override_styles/panel = SubResource("paper")',
            ],
            node("Picture", "TextureRect", [
              box(90, 24, 180, 100),
              "expand_mode = 1",
              "stretch_mode = 5",
            ]),
            label("Title", [20, 136, 320, 44], 30, "", middle, ink),
            label("News", [20, 184, 320, 40], 22, "", middle, ink),
          ),
        given("6-s2") &&
          node(
            "Book",
            "Panel",
            [
              box(180, 60, 600, 366),
              "visible = false",
              'theme_override_styles/panel = SubResource("paper")',
            ],
            label(
              "Title",
              [20, 8, 560, 36],
              24,
              "Fish of the lake",
              middle,
              ink,
            ),
            node("Grid", "GridContainer", [
              box(35, 52, 530, 270),
              "columns = 3",
              "theme_override_constants/h_separation = 10",
              "theme_override_constants/v_separation = 10",
            ]),
          ),
      ),
    ),
    own,
  );
  const all = {
    "main.tscn": mainScene,
    "main.gd": from("1-s1") && main,
    "fish.gd":
      given("2-s1") &&
      (swim
        ? fishScript
        : fishScript.split("\n").slice(0, 3).join("\n") + "\n"),
    ...(given("5-s1") ? { "fish_kind.gd": kindScript, ...tres } : {}),
  };
  if (!given("8-s2")) delete all["moon.tres"];
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export const projects = Object.fromEntries(
  TASKS.slice(0, 16).map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
const LATE = {
  "minnow.svg": 2,
  "perch.svg": 2,
  "carp.svg": 2,
  "pike.svg": 8,
  "eel.svg": 8,
  "moon.svg": 15,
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
  '\n[application]\n\nconfig/name="Bear Lake"\nrun/main_scene="res://main.tscn"\n';
