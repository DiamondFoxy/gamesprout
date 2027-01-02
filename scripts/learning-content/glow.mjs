// The projects of the course Idle Game in Godot: glowworms light up a dark cave, more and more of
// them, also while nobody is looking. Each task adds one part of the game.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#181a33" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
let seed = 41;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const worm = (color, more = "") =>
  svg(
    56,
    56,
    `<ellipse cx="28" cy="34" rx="20" ry="12" fill="${color}" ${dark}/><path d="M18 24v20M28 22v24M38 24v20" ${dark}/><circle cx="46" cy="28" r="9" fill="#6a5a8a" ${dark}/><circle cx="49" cy="26" r="2" fill="#fff"/><path d="M44 20l-4-9M50 20l4-9" ${dark}/>${more}`,
  );
export const pictures = {
  "cave.svg": svg(
    960,
    540,
    `<rect width="960" height="540" fill="#232650"/><path d="M0 0h960v70l-60 50-70-60-90 80-80-90-100 60-90-80-80 90-100-70-90 60-70-80-60 60-70-40z" fill="#181a33"/><path d="M0 540h600V470q-120-40-240-10T120 450 0 480z" fill="#181a33"/>` +
      Array.from(
        { length: 50 },
        () =>
          `<circle cx="${(chance() * 950) | 0}" cy="${(90 + chance() * 380) | 0}" r="${1 + ((chance() * 2) | 0)}" fill="#4a4f8a"/>`,
      ).join("") +
      `<rect x="600" width="360" height="540" fill="#181a33"/><path d="M600 0v540" stroke="#4a4f8a" stroke-width="4"/>`,
  ),
  "lantern.svg": svg(
    180,
    210,
    `<path d="M60 40q30-50 60 0" fill="none" ${dark} stroke-width="7"/><rect x="40" y="36" width="100" height="18" rx="6" fill="#8a6a3a" ${dark}/><path d="M48 54h84l12 110H36z" fill="#fbe38a" ${dark}/><rect x="30" y="164" width="120" height="22" rx="8" fill="#8a6a3a" ${dark}/><circle cx="90" cy="112" r="24" fill="#fff8d8"/>`,
  ),
  "worm.svg": worm("#d8ef7a"),
  "moth.svg": worm(
    "#f0c987",
    `<path d="M28 24Q8-4 4 18q4 12 24 10M28 24Q44-6 52 10" fill="#f7e2b4" ${dark}/>`,
  ),
  "mushroom.svg": svg(
    56,
    56,
    `<path d="M22 30h12l4 20H18z" fill="#e9e2f2" ${dark}/><path d="M6 32Q8 8 28 8t22 24z" fill="#5fd0c0" ${dark}/><circle cx="20" cy="20" r="4" fill="#c8fff4"/><circle cx="36" cy="24" r="3" fill="#c8fff4"/>`,
  ),
  "crystal.svg": svg(
    56,
    56,
    `<path d="M28 4l12 18-6 30H22l-6-30z" fill="#9ab4ff" ${dark}/><path d="M28 4v48M16 22h24" ${dark}/><path d="M12 50l-6-14 8-8 6 10zM44 50l6-14-8-8-6 10z" fill="#c4a0ff" ${dark}/>`,
  ),
  "star.svg": svg(
    40,
    40,
    `<path d="M20 3l5 12 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" fill="#fff3b0" ${dark}/>`,
  ),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.09, 0.1, 0.2, 1)",
  "theme_override_constants/outline_size = 8",
];
const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
const own = {
  cloth:
    '[sub_resource type="StyleBoxFlat" id="cloth"]\nbg_color = Color(0.09, 0.1, 0.2, 0.96)\nborder_color = Color(0.98, 0.89, 0.54, 1)\n' +
    ["left", "top", "right", "bottom"]
      .map((side) => `border_width_${side} = 3`)
      .join("\n") +
    "\n" +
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

  const feel = from("1-s2");
  const worms = from("2-s1");
  const price = from("2-s2");
  const kinds = from("3-s1");
  const lock = from("3-s2");
  const big = from("4-s1");
  const ten = from("4-s2");
  const ups = from("5-s1");
  const steps = from("5-s2");
  const saves = from("6-s1");
  const away = from("6-s2");
  const stars = from("7-s1");
  const wishes = from("7-s2");
  const calm = from("8-s1");
  const chart = from("8-s2");

  const helpers = text(
    "class_name Helpers",
    "# Who gives light: the first price, how much faster it grows, and the light in a second.",
    "",
    "const ALL := {",
    '	"worm": {"price": 10.0, "grows": 1.15, "light": 0.5},',
    kinds && '	"moth": {"price": 120.0, "grows": 1.15, "light": 5.0},',
    kinds && '	"mushroom": {"price": 1500.0, "grows": 1.15, "light": 45.0},',
    kinds && '	"crystal": {"price": 22000.0, "grows": 1.15, "light": 420.0},',
    "}",
  );
  const upgrades = text(
    "class_name Upgrades",
    "# Each of them doubles something, and can be bought once.",
    "",
    "const ALL := [",
    '	{"text": "Softer moss: worms x2", "of": "worm", "price": 200.0},',
    '	{"text": "A brighter lantern: clicks x5", "of": "click", "price": 600.0},',
    '	{"text": "Night flowers: moths x2", "of": "moth", "price": 2500.0},',
    '	{"text": "Warm rain: mushrooms x2", "of": "mushroom", "price": 30000.0},',
    '	{"text": "Deep echo: crystals x2", "of": "crystal", "price": 400000.0},',
    "]",
  );
  const main = text(
    "extends Node2D",
    "# The cave: how much light there is, and where it comes from.",
    "",
    saves && ['const FILE := "user://cave.json"', ""],
    steps && [
      "const STEPS := [10, 25, 50, 100] # So many of a kind double it.",
      "",
    ],
    "var light := 0.0",
    stars && "var all_light := 0.0 # Since the last star",
    worms &&
      'var count := {"worm": 0' +
        (kinds ? ', "moth": 0, "mushroom": 0, "crystal": 0' : "") +
        "}",
    ten && "var many := 1",
    ups && "var bought := [] # Numbers of upgrades",
    stars && "var stars := 0",
    wishes && "var next_wish := 25.0",
    calm && "var show_timer := 0.0",
    chart && "var history := []",
    chart && "var history_timer := 0.0",
    "",
    "func _ready():",
    "	$Lantern.pressed.connect(click)",
    worms && [
      "	for button in $Shop.get_children():",
      "		button.pressed.connect(buy.bind(button.name.to_lower()))",
    ],
    ups && "	$Upgrade.pressed.connect(buy_upgrade)",
    ten && "	$Many.pressed.connect(change_many)",
    away && "	$Welcome/Good.pressed.connect($Welcome.hide)",
    stars && "	$Star.pressed.connect(new_star)",
    wishes && "	$Wish.pressed.connect(catch_wish)",
    calm && [
      "	# Draw only when something changes, and ten times in a second at most.",
      "	OS.low_processor_usage_mode = true",
      "	OS.low_processor_usage_mode_sleep_usec = 30000",
    ],
    saves && "	load_cave()",
    "	show_all()",
    "",
    "func _process(" + (worms ? "delta" : "_delta") + "):",
    worms && "	earn(per_second() * delta)",
    chart && [
      "	history_timer -= delta",
      "	if history_timer <= 0.0:",
      "		history_timer = 1.0",
      "		history.append(per_second())",
      "		if history.size() > 60:",
      "			history.pop_front()",
      "		queue_redraw()",
    ],
    wishes && "	fly_wish(delta)",
    calm
      ? [
          "	show_timer -= delta",
          "	if show_timer <= 0.0:",
          "		show_timer = 0.1",
          "		show_all()",
        ]
      : "	show_all()",
    "",
    "func earn(sum: float):",
    "	light += sum",
    stars && "	all_light += sum",
    "",
    "func click():",
    ups
      ? "	var sum := 1.0 * (5.0 if 1 in bought else 1.0)" +
          (stars ? " * (1.0 + stars * 0.5)" : "")
      : "	var sum := 1.0",
    ups && "	sum += per_second() * 0.05 # So a click is always worth something.",
    "	earn(sum)",
    feel && [
      "	$Lantern.pivot_offset = $Lantern.size / 2",
      "	$Lantern.scale = Vector2(0.92, 0.92)",
      '	create_tween().tween_property($Lantern, "scale", Vector2.ONE, 0.12)',
      big ? '	float_up("+" + short(sum))' : '	float_up("+%d" % sum)',
    ],
    feel && [
      "",
      "func float_up(words: String):",
      "	var spark := Label.new()",
      "	spark.text = words",
      '	spark.add_theme_font_size_override("font_size", 26)',
      "	spark.position = Vector2(randf_range(230, 330), 190)",
      "	add_child(spark)",
      "	var up := create_tween().set_parallel()",
      '	up.tween_property(spark, "position:y", 110.0, 0.8)',
      '	up.tween_property(spark, "modulate:a", 0.0, 0.8)',
      "	up.chain().tween_callback(spark.queue_free)",
    ],
    worms && [
      "",
      "func per_second() -> float:",
      "	var sum := 0.0",
      "	for kind in count:",
      "		sum += count[kind] * Helpers.ALL[kind].light" +
        (ups || steps ? " * factor(kind)" : ""),
      stars ? "	return sum * (1.0 + stars * 0.5)" : "	return sum",
    ],
    (ups || steps) && [
      "",
      "func factor(kind: String) -> float:",
      "	var times := 1.0",
      "	for number in bought:",
      "		if Upgrades.ALL[number].of == kind:",
      "			times *= 2.0",
      steps && [
        "	for step in STEPS:",
        "		if count[kind] >= step:",
        "			times *= 2.0",
      ],
      "	return times",
    ],
    worms && [
      "",
      ten
        ? "func price_of(kind: String, number: int) -> float:"
        : "func price_of(kind: String) -> float:",
      price
        ? ten
          ? [
              "	# The sum of a row in which each price is 1.15 times the one before",
              "	var helper: Dictionary = Helpers.ALL[kind]",
              "	var first: float = helper.price * pow(helper.grows, count[kind])",
              "	return first * (pow(helper.grows, number) - 1.0) / (helper.grows - 1.0)",
            ]
          : "	return Helpers.ALL[kind].price * pow(Helpers.ALL[kind].grows, count[kind])"
        : "	return Helpers.ALL[kind].price",
      "",
      "func buy(kind: String):",
      ten ? "	var price := price_of(kind, many)" : "	var price := price_of(kind)",
      "	if light < price:",
      "		return",
      "	light -= price",
      ten ? "	count[kind] += many" : "	count[kind] += 1",
      saves && "	save_cave()",
    ],
    ten && [
      "",
      "func change_many():",
      "	many = {1: 10, 10: 100, 100: 1}[many]",
      '	$Many.text = "Buy %d" % many',
    ],
    ups && [
      "",
      "func next_upgrade() -> int:",
      "	for number in Upgrades.ALL.size():",
      "		if not number in bought:",
      "			return number",
      "	return -1",
      "",
      "func buy_upgrade():",
      "	var number := next_upgrade()",
      "	if number >= 0 and light >= Upgrades.ALL[number].price:",
      "		light -= Upgrades.ALL[number].price",
      "		bought.append(number)",
      saves && "		save_cave()",
    ],
    big && [
      "",
      "func short(number: float) -> String:",
      "	# 1234567 becomes 1.23M.",
      '	var names := ["", "K", "M", "B", "T", "Qa", "Qi"]',
      "	var step := 0",
      "	while number >= 1000.0 and step < names.size() - 1:",
      "		number /= 1000.0",
      "		step += 1",
      '	return ("%.2f%s" if step else "%.0f%s") % [number, names[step]]',
    ],
    saves && [
      "",
      "func save_cave():",
      '	var data := {"light": light, "count": count, "bought": bought' +
        (away ? ', "time": Time.get_unix_time_from_system()' : "") +
        (stars ? ', "stars": stars, "all_light": all_light' : "") +
        "}",
      "	FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify(data))",
      "",
      "func load_cave():",
      "	if not FileAccess.file_exists(FILE):",
      "		return",
      "	var data = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
      "	light = data.light",
      "	for kind in data.count:",
      "		count[kind] = int(data.count[kind])",
      "	bought = data.bought.map(func(number): return int(number))",
      stars && [
        '	stars = int(data.get("stars", 0))',
        '	all_light = data.get("all_light", 0.0)',
      ],
      away && ["	welcome_back(Time.get_unix_time_from_system() - data.time)"],
      "",
      "func _notification(what):",
      "	if what == NOTIFICATION_WM_CLOSE_REQUEST:",
      "		save_cave()",
    ],
    away && [
      "",
      "func welcome_back(seconds: float):",
      "	# At most eight hours, and never less than nothing",
      "	seconds = clampf(seconds, 0.0, 8.0 * 3600.0)",
      "	var sum := per_second() * seconds * 0.5",
      "	if seconds < 60.0 or sum == 0.0:",
      "		return",
      "	earn(sum)",
      '	$Welcome/Words.text = "Welcome back!\\nIn %d minutes, your cave made %s light." % [int(seconds / 60.0), short(sum)]',
      "	$Welcome.show()",
    ],
    stars && [
      "",
      "func stars_for(sum: float) -> int:",
      "	# A thousand times as much light gives ten times as many stars.",
      "	return int(pow(sum / 1000000.0, 1.0 / 3.0))",
      "",
      "func new_star():",
      "	var more := stars_for(all_light)",
      "	if more == 0:",
      "		return",
      "	stars += more",
      "	light = 0.0",
      "	all_light = 0.0",
      "	bought = []",
      "	for kind in count:",
      "		count[kind] = 0",
      "	save_cave()",
    ],
    wishes && [
      "",
      "func fly_wish(delta):",
      "	next_wish -= delta",
      "	if next_wish <= 0.0: # A falling star begins at the left.",
      "		next_wish = randf_range(40.0, 90.0)",
      "		$Wish.position = Vector2(-50, randf_range(70, 160))",
      "	elif $Wish.position.x < 640.0:",
      "		$Wish.position += Vector2(90, 14) * delta",
      "",
      "func catch_wish():",
      "	var sum := maxf(per_second() * 60.0, 20.0) # A whole minute of light",
      "	earn(sum)",
      '	float_up("+" + short(sum))',
      "	$Wish.position.x = 2000.0",
    ],
    "",
    "func show_all():",
    big ? "	$Light.text = short(light)" : '	$Light.text = "%d" % light',
    worms &&
      (big
        ? '	var sum := per_second()\n	$Second.text = ("%.1f" % sum if sum < 100.0 else short(sum)) + " in a second"'
        : '	$Second.text = "%.1f in a second" % per_second()'),
    worms && [
      "	for button in $Shop.get_children():",
      "		var kind: String = button.name.to_lower()",
      "		if not kind in count: # Not in the cave yet",
      "			continue",
      ten ? "		var price := price_of(kind, many)" : "		var price := price_of(kind)",
      big
        ? '		button.text = "%s: %d\\n%s light" % [button.name, count[kind], short(price)]'
        : '		button.text = "%s: %d\\n%d light" % [button.name, count[kind], ceilf(price)]',
      "		button.disabled = light < price",
      lock && [
        "		# Who is much too dear stays hidden.",
        "		if light >= Helpers.ALL[kind].price * 0.3 or count[kind] > 0:",
        "			button.show()",
      ],
    ],
    ups && [
      "	var number := next_upgrade()",
      "	$Upgrade.visible = number >= 0",
      "	if number >= 0:",
      '		$Upgrade.text = "%s\\n%s light" % [Upgrades.ALL[number].text, short(Upgrades.ALL[number].price)]',
      "		$Upgrade.disabled = light < Upgrades.ALL[number].price",
    ],
    stars && [
      '	$Star.text = "New cave: +%d stars (%d)" % [stars_for(all_light), stars]',
      "	$Star.visible = stars > 0 or all_light > 200000.0",
      "	$Star.disabled = stars_for(all_light) == 0",
    ],
    chart && [
      "",
      "func _draw():",
      "	# The last minute of light in a second, as a line",
      "	if history.size() < 2:",
      "		return",
      "	var most: float = maxf(history.max(), 0.001)",
      "	var points := PackedVector2Array()",
      "	for i in history.size():",
      "		points.append(Vector2(30 + i * 5, 520 - 70 * history[i] / most))",
      '	draw_polyline(points, Color("fbe38a"), 3.0)',
    ],
  );
  const button = (name, [x, y, w, h], words, ...more) =>
    node(name, "Button", [
      box(x, y, w, h),
      "focus_mode = 0",
      "theme_override_font_sizes/font_size = 18",
      `text = "${words}"`,
      ...more,
    ]);
  const kindsNow = [
    "Worm",
    given("3-s1") && "Moth",
    given("3-s1") && "Mushroom",
    given("3-s1") && "Crystal",
  ].filter(Boolean);
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      from("1-s1") && script("main.gd"),
      node("Cave", "TextureRect", [
        box(0, 0, 960, 540),
        "mouse_filter = 2",
        "z_index = -5",
        `texture = ${ref("cave.svg")}`,
      ]),
      node("Lantern", "TextureButton", [
        box(210, 210, 180, 210),
        "focus_mode = 0",
        `texture_normal = ${ref("lantern.svg")}`,
      ]),
      label("Light", [0, 76, 600, 70], 52, "0", middle, outline),
      given("2-s1") &&
        label(
          "Second",
          [0, 140, 600, 36],
          22,
          "0 in a second",
          middle,
          outline,
        ),
      given("2-s1") &&
        node(
          "Shop",
          "VBoxContainer",
          [
            box(620, 60, 320, 76 * kindsNow.length),
            "theme_override_constants/separation = 8",
          ],
          kindsNow.map((kind, n) =>
            node(kind, "Button", [
              "custom_minimum_size = Vector2(320, 64)",
              "focus_mode = 0",
              "theme_override_font_sizes/font_size = 18",
              "expand_icon = true",
              `icon = ${ref(kind.toLowerCase() + ".svg")}`,
              `text = "${kind}"`,
              n > 0 && given("3-s2") && "visible = false",
              n > 0 && "disabled = true",
            ]),
          ),
        ),
      given("4-s2") && button("Many", [620, 14, 120, 36], "Buy 1"),
      given("5-s1") && button("Upgrade", [620, 372, 320, 64], "Upgrade"),
      given("7-s1") &&
        button(
          "Star",
          [620, 452, 320, 50],
          "New cave",
          `icon = ${ref("star.svg")}`,
          "expand_icon = true",
          "visible = false",
        ),
      given("7-s2") &&
        node("Wish", "TextureButton", [
          box(1000, 80, 40, 40),
          "focus_mode = 0",
          `texture_normal = ${ref("star.svg")}`,
        ]),
      given("6-s2") &&
        node(
          "Welcome",
          "Panel",
          [
            box(90, 180, 440, 190),
            "visible = false",
            'theme_override_styles/panel = SubResource("cloth")',
          ],
          label(
            "Words",
            [16, 16, 408, 100],
            20,
            "",
            middle,
            "autowrap_mode = 3",
          ),
          button("Good", [150, 126, 140, 46], "Good!"),
        ),
    ),
    own,
  );
  const all = {
    "main.tscn": mainScene,
    "main.gd": from("1-s1") && main,
    "helpers.gd": given("2-s1") && helpers,
    "upgrades.gd": given("5-s1") && upgrades,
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
  "worm.svg": 2,
  "moth.svg": 4,
  "mushroom.svg": 4,
  "crystal.svg": 4,
  "star.svg": 12,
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
  '\n[application]\n\nconfig/name="Glowing Cave"\nrun/main_scene="res://main.tscn"\n';
