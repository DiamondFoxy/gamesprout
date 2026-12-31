// The projects of the course Mobile Game Development: Otter Run, a small game for one thumb.
// An otter drifts down a river, changes lanes with a swipe and hops over logs with a tap. The
// river is ready. Learners make the touches, the screens for every phone, the rounds and
// everything that a phone needs. The lessons, the videos and the downloads all use these files.
import * as fight from "./hitboxes.mjs";
import * as rogue from "./roguelike.mjs";
import { soundFile } from "./sounds.mjs";

const { svg } = fight;
const dark =
  'stroke="#14293a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
/** The same river each time, from numbers that only look like chance. */
let seed = 23;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const many = (count, make) => Array.from({ length: count }, make).join("");
const WIDE = 1080;
const HIGH = 640;
/** The river repeats from top to bottom, so what lies on an edge is drawn on both. */
const twice = (y, draw) =>
  [y, y - HIGH, y + HIGH]
    .filter((at) => at > -110 && at < HIGH + 110)
    .map(draw)
    .join("");
const bush = (x, y, s, color) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-52 22q-12-30 16-38 8-28 38-22 30-8 38 20 28 8 14 40-50 14-106 0z" fill="${color}" ${dark}/><path d="M-26-6q8-16 24-14M14-14q14-2 20 10" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="5" stroke-linecap="round"/></g>`;
const river = () => {
  const plants = [];
  for (const side of [0, 1])
    for (let y = 20; y < HIGH; y += 64)
      plants.push([
        side ? 838 + chance() * 210 : 30 + chance() * 210,
        y + chance() * 30,
      ]);
  return (
    `<rect width="${WIDE}" height="${HIGH}" fill="#7fbf6a"/>` +
    many(40, () => {
      const x = (chance() * WIDE) | 0;
      return twice(
        chance() * HIGH,
        (y) =>
          `<path d="M${x} ${y | 0}l-5-13M${x + 6} ${y | 0}v-16M${x + 12} ${y | 0}l5-13" stroke="#5fa352" stroke-width="4" stroke-linecap="round"/>`,
      );
    }) +
    `<path d="M282 0q-16 80 0 160t0 160 0 160 0 160H798q16-80 0-160t0-160 0-160 0-160z" fill="#e3cf94"/>` +
    `<path d="M296 0q-16 80 0 160t0 160 0 160 0 160H784q16-80 0-160t0-160 0-160 0-160z" fill="#3d9bc9"/>` +
    `<path d="M320 0q-16 80 0 160t0 160 0 160 0 160H760q16-80 0-160t0-160 0-160 0-160z" fill="#46a9d6"/>` +
    many(24, () => {
      const x = (345 + chance() * 340) | 0;
      const long = (26 + chance() * 40) | 0;
      return twice(
        chance() * HIGH,
        (y) =>
          `<path d="M${x} ${y | 0}q${long / 4}-7 ${long / 2} 0t${long / 2} 0" fill="none" stroke="#8fd3ee" stroke-width="5" stroke-linecap="round"/>`,
      );
    }) +
    plants
      .map(([x, y]) => {
        const s = (0.7 + chance() * 0.45).toFixed(2);
        const color = ["#4f9a55", "#3f8a58", "#67a94a"][(chance() * 3) | 0];
        return twice(y, (at) => bush(x | 0, at | 0, s, color));
      })
      .join("")
  );
};
const otter = (extra = "") =>
  `<path d="M60 128q-10 34 0 46 10-12 0-46" fill="#7a5138" ${dark}/><path d="M34 118l-14 20 22 0zM86 118l14 20-22 0z" fill="#5f3e2b" ${dark}/><ellipse cx="60" cy="92" rx="34" ry="46" fill="#8f6144" ${dark}/><ellipse cx="60" cy="100" rx="20" ry="30" fill="#d9b48c"/><path d="M30 78l-16-14 6 26zM90 78l16-14-6 26z" fill="#7a5138" ${dark}/><circle cx="38" cy="26" r="8" fill="#7a5138" ${dark}/><circle cx="82" cy="26" r="8" fill="#7a5138" ${dark}/><circle cx="60" cy="40" r="28" fill="#8f6144" ${dark}/><path d="M44 48q16-14 32 0-4 16-16 16t-16-16z" fill="#ecd3b4"/><circle cx="50" cy="38" r="4.5" fill="#14293a"/><circle cx="70" cy="38" r="4.5" fill="#14293a"/><ellipse cx="60" cy="47" rx="6" ry="4" fill="#14293a"/>${extra}`;
export const pictures = {
  "river.svg": svg(WIDE, HIGH, river()),
  "otter.svg": svg(120, 180, otter()),
  "shadow.svg": svg(
    120,
    180,
    '<ellipse cx="60" cy="92" rx="40" ry="66" fill="#0b2a45" fill-opacity=".45"/>',
  ),
  "rock.svg": svg(
    130,
    120,
    `<ellipse cx="65" cy="88" rx="62" ry="26" fill="#cfeefb" fill-opacity=".75"/><path d="M12 84l10-42 28-28 34 6 28 30 8 36q-54 24-108-2z" fill="#8b8fa3" ${dark}/><path d="M34 46l20-20 22 6-16 22z" fill="#b3b7c8"/>`,
  ),
  "log.svg": svg(
    470,
    76,
    `<rect x="4" y="16" width="462" height="50" rx="25" fill="#cfeefb" fill-opacity=".7"/><rect x="12" y="8" width="446" height="46" rx="23" fill="#a86f41" ${dark}/><path d="M70 22h90M210 38h120M300 20h70M90 42h50" stroke="#7d4f2c" stroke-width="5" stroke-linecap="round"/><ellipse cx="35" cy="31" rx="17" ry="19" fill="#e2b27c" ${dark}/><ellipse cx="35" cy="31" rx="7" ry="8" fill="none" stroke="#a86f41" stroke-width="4"/>`,
  ),
  "fish.svg": svg(
    72,
    72,
    `<path d="M50 36l18-16v32z" fill="#f08a3c" ${dark}/><path d="M6 38q12-24 34-20 14 4 16 18-4 16-20 20-20 2-30-18z" fill="#ffb14d" ${dark}/><circle cx="21" cy="34" r="4" fill="#14293a"/><path d="M34 26q8 10 0 22" fill="none" stroke="#f08a3c" stroke-width="4" stroke-linecap="round"/>`,
  ),
  "hand.svg": svg(
    120,
    150,
    `<path d="M44 12q12-8 20 4v52l30 8q18 6 14 28l-8 36H46L16 98q-8-14 6-18 8 0 20 14z" fill="#fff3e2" ${dark}/><path d="M64 70v18M82 76v14" fill="none" ${dark}/>`,
  ),
  "app_icon.svg": svg(
    192,
    192,
    `<rect width="192" height="192" fill="#46a9d6"/><path d="M14 50q14-10 28 0t28 0M120 156q14-10 28 0t28 0M10 140q10-8 20 0t20 0" fill="none" stroke="#8fd3ee" stroke-width="8" stroke-linecap="round"/><g transform="translate(6 24) scale(1.5)">${otter()}</g>`,
  ),
};
const sounds = {
  "fish.wav": soundFile("coin.wav"),
  "bump.wav": soundFile("hit.wav"),
};

const TASKS = rogue.TASKS;
const text = (...lines) =>
  lines
    .flat(Infinity)
    .filter((line) => line !== false && line !== undefined)
    .join("\n") + "\n";
/** A scene or a resource, with the files that it uses: name, type and path. */
function resource(head, uses, ...parts) {
  const all = parts.flat(Infinity).filter(Boolean).join("\n\n");
  const lines = Object.entries(uses)
    .filter(([id]) => all.includes(`ExtResource("${id}")`))
    .map(
      ([id, [type, path]]) =>
        `[ext_resource type="${type}" path="res://${path}" id="${id}"]`,
    );
  return [`[${head} format=3]`, lines.join("\n"), all]
    .filter(Boolean)
    .join("\n\n")
    .concat("\n");
}
const node = (name, type, parent, ...props) =>
  [
    `[node name="${name}" type="${type}"${parent ? ` parent="${parent}"` : ""}]`,
    ...props.flat(Infinity).filter(Boolean),
  ].join("\n");
const SCRIPTS = [
  ...["main", "world", "finger", "hud", "phone", "answer"],
  ...["teach", "keep", "glitter", "quality", "check"],
];
const FILES = {
  ...Object.fromEntries(
    Object.keys(pictures).map((file) => [
      file.slice(0, -4),
      ["Texture2D", file],
    ]),
  ),
  ...Object.fromEntries(
    SCRIPTS.map((name) => [name + "_script", ["Script", name + ".gd"]]),
  ),
  button_box: ["StyleBox", "button.tres"],
  main_box: ["StyleBox", "main_button.tres"],
  theme: ["Theme", "theme.tres"],
  fish_sound: ["AudioStream", "fish.wav"],
  bump_sound: ["AudioStream", "bump.wav"],
};
const everywhere = (mode) =>
  `layout_mode = ${mode}\nanchors_preset = 15\nanchor_right = 1.0\nanchor_bottom = 1.0\ngrow_horizontal = 2\ngrow_vertical = 2`;
const IN = "layout_mode = 2"; // Its container decides.
const THROUGH = "mouse_filter = 2"; // A finger reaches the river behind it.

/** All files of one task, at its start (`end` false) or at its end. */
function files(task, end) {
  const t = TASKS.indexOf(task);
  /** What learners make in this task, or have made before. */
  const done = (name) => {
    const n = TASKS.indexOf(name);
    return n < t || (n === t && end);
  };
  /** What is there since the start of a task. */
  const from = (name) => t >= TASKS.indexOf(name);

  // ---------- The scene ----------
  const label = (name, parent, words, ...more) =>
    node(
      name,
      "Label",
      parent,
      IN,
      more,
      `text = "${words}"`,
      "horizontal_alignment = 1",
    );
  const PAGES = "Screen/Safe/Pages";
  const button = (name, page, words, ...more) =>
    node(
      name,
      "Button",
      `${PAGES}/${page}/Buttons`,
      IN,
      "focus_mode = 0",
      more,
      `text = "${words}"`,
    );
  const toggle = (name, words, ...more) =>
    node(
      name,
      "CheckButton",
      `${PAGES}/Title/Buttons`,
      IN,
      "focus_mode = 0",
      more,
      `text = "${words}"`,
    );
  const main = 'theme_type_variation = &"MainButton"';
  const large = [
    done("4-s1") && "custom_minimum_size = Vector2(0, 96)",
    main,
  ].filter(Boolean);
  const page = (name, heading, ...parts) => [
    node(
      name,
      "VBoxContainer",
      PAGES,
      name !== "Title" && "visible = false",
      IN,
      THROUGH,
    ),
    label(
      "Heading",
      `${PAGES}/${name}`,
      heading,
      'theme_type_variation = &"BigTitle"',
    ),
    parts,
  ];
  const buttons = (name, ...parts) => [
    node(
      "Buttons",
      "VBoxContainer",
      `${PAGES}/${name}`,
      IN,
      done("4-s1") && "size_flags_vertical = 10",
      done("4-s1") && "theme_override_constants/separation = 24",
    ),
    parts,
  ];
  const scene = resource("gd_scene", FILES, [
    node(
      "Main",
      "Node2D",
      "",
      from("6-s1") && "process_mode = 3",
      from("1-s2") && 'script = ExtResource("main_script")',
    ),
    node(
      "World",
      "Node2D",
      ".",
      from("6-s1") && "process_mode = 1",
      "position = Vector2(270, 0)",
      from("1-s2") && 'script = ExtResource("world_script")',
      task === "1-s2" && "rocks = false",
      task === "2-s1" && "logs = false",
    ),
    node(
      "River",
      "Sprite2D",
      "World",
      "texture_repeat = 2",
      'texture = ExtResource("river")',
      "centered = false",
      "offset = Vector2(-540, 0)",
      "region_enabled = true",
      "region_rect = Rect2(0, 0, 1080, 1920)",
    ),
    from("7-s2") &&
      node(
        "Glitter",
        "Node2D",
        "World",
        'script = ExtResource("glitter_script")',
      ),
    node("Things", "Node2D", "World"),
    node(
      "Shadow",
      "Sprite2D",
      "World",
      "position = Vector2(0, 706)",
      'texture = ExtResource("shadow")',
    ),
    node(
      "Otter",
      "Sprite2D",
      "World",
      "position = Vector2(0, 700)",
      'texture = ExtResource("otter")',
    ),
    from("2-s1") && [
      node(
        "FishSound",
        "AudioStreamPlayer",
        "World",
        'stream = ExtResource("fish_sound")',
        "volume_db = -8.0",
      ),
      node(
        "BumpSound",
        "AudioStreamPlayer",
        "World",
        'stream = ExtResource("bump_sound")',
        "volume_db = -8.0",
      ),
    ],
    from("1-s2") &&
      node(
        "Finger",
        "Node",
        ".",
        from("6-s1") && "process_mode = 1",
        'script = ExtResource("finger_script")',
      ),
    node("Screen", "CanvasLayer", "."),
    from("4-s2") &&
      node(
        "Answer",
        "Node2D",
        "Screen",
        'script = ExtResource("answer_script")',
      ),
    from("5-s2") &&
      node(
        "Hand",
        "Sprite2D",
        "Screen",
        "visible = false",
        'texture = ExtResource("hand")',
        'script = ExtResource("teach_script")',
      ),
    from("4-s1") &&
      node(
        "Dim",
        "ColorRect",
        "Screen",
        everywhere(3),
        THROUGH,
        "color = Color(0.03, 0.12, 0.2, 0.55)",
      ),
    node(
      "Safe",
      "MarginContainer",
      "Screen",
      everywhere(3),
      THROUGH,
      'theme = ExtResource("theme")',
      ["left", "top", "right", "bottom"].map(
        (side) => `theme_override_constants/margin_${side} = 20`,
      ),
      from("3-s1") && 'script = ExtResource("hud_script")',
    ),
    t === 0
      ? label(
          "Heading",
          "Screen/Safe",
          "Otter Run",
          "size_flags_vertical = 0",
          'theme_type_variation = &"BigTitle"',
        )
      : from("2-s1") && [
          node(
            "Row",
            "HBoxContainer",
            "Screen/Safe",
            from("4-s1") && "visible = false",
            IN,
            "size_flags_vertical = 0",
            THROUGH,
            "alignment = 1",
          ),
          node(
            "Picture",
            "TextureRect",
            "Screen/Safe/Row",
            IN,
            THROUGH,
            'texture = ExtResource("fish")',
            "stretch_mode = 5",
          ),
          label(
            "Count",
            "Screen/Safe/Row",
            "0",
            'theme_type_variation = &"BigTitle"',
          ),
          from("6-s1") &&
            node(
              "Pause",
              "Button",
              "Screen/Safe",
              "visible = false",
              IN,
              "size_flags_horizontal = 8",
              "size_flags_vertical = 0",
              "focus_mode = 0",
              'text = "II"',
            ),
        ],
    from("4-s1") && [
      node("Pages", "Control", "Screen/Safe", IN, THROUGH).replace(
        'type="Control"',
        'type="MarginContainer"',
      ),
      page(
        "Title",
        "Otter Run",
        from("5-s1") && label("Best", `${PAGES}/Title`, "Best: 0 fish"),
        buttons(
          "Title",
          button("Play", "Title", "Play", large),
          from("4-s2") &&
            toggle("Vibration", "Vibration", "button_pressed = true"),
          from("7-s1") && toggle("Battery", "Save battery"),
        ),
      ),
      from("5-s1") &&
        page(
          "End",
          "Splash!",
          label("Words", `${PAGES}/End`, "0 fish"),
          buttons(
            "End",
            button("Again", "End", "Again", large),
            button("Home", "End", "Menu"),
          ),
        ),
      from("6-s1") &&
        page(
          "Pause",
          "Pause",
          buttons(
            "Pause",
            button("Resume", "Pause", "Go on", large),
            button("Home", "Pause", "Menu"),
          ),
        ),
    ],
    from("6-s1") &&
      label(
        "Number",
        "Screen/Safe",
        "",
        'theme_type_variation = &"HugeText"',
        "size_flags_vertical = 4",
      ),
    from("6-s2") &&
      node("Keep", "Node", ".", 'script = ExtResource("keep_script")'),
    from("7-s2") &&
      node(
        "Quality",
        "Node",
        ".",
        "process_mode = 1",
        'script = ExtResource("quality_script")',
      ),
    from("8-s1") &&
      node("Check", "Node", ".", 'script = ExtResource("check_script")'),
    from("3-s1") &&
      node(
        "Phone",
        "CanvasLayer",
        ".",
        "process_mode = 3",
        "layer = 50",
        'script = ExtResource("phone_script")',
      ),
  ]);

  // ---------- Scripts ----------
  const early = t < TASKS.indexOf("4-s1");
  const rounds = done("5-s1");
  const leaves = done("6-s1");
  const kept = done("6-s2");
  const saves = done("7-s1");
  const mainScript = early
    ? text(
        "extends Node2D",
        "# Starts the river again after every bump.",
        "",
        "func _ready():",
        from("2-s1") &&
          "	$World.fish_changed.connect(func(fish): $Screen/Safe/Row/Count.text = str(fish))",
        "	$World.ended.connect(func(_fish): $World.start())",
        "	$World.start()",
      )
    : text(
        "extends Node2D",
        "# Opens the pages, and tells the parts of the game what happens.",
        "",
        rounds && "var best := 0",
        'var page := ""',
        "",
        "func _ready():",
        leaves && "	get_tree().quit_on_go_back = false",
        "	$World.fish_changed.connect(func(fish): $Screen/Safe/Row/Count.text = str(fish))",
        rounds
          ? "	$World.ended.connect(finish)"
          : '	$World.ended.connect(func(_fish): show_page("Title"))',
        from("5-s2") && "	$World.needed.connect($Screen/Hand.show_move)",
        from("5-s2") && "	$World.learned.connect($Screen/Hand.hide_move)",
        '	for button in $Screen.find_children("*", "Button"):',
        "		button.pressed.connect(press.bind(button.name))",
        '	show_page("Title")',
        saves && "	save_battery(false)",
        kept && [
          "	var old: Dictionary = $Keep.read()",
          '	best = old.get("best", 0)',
          '	$World.taught = old.get("taught", false)',
          '	$Screen/Safe/Pages/Title/Best.text = "Best: %d fish" % best',
          '	if old.get("round"):',
          "		$World.restore(old.round)",
          '		show_page("Pause")',
        ],
        "",
        "func press(button: String):",
        "	match button:",
        `		"Play"${rounds ? ', "Again"' : ""}: play()`,
        from("5-s1") && '		"Home": show_page("Title")',
        leaves && ['		"Pause": show_page("Pause")', '		"Resume": go_on()'],
        from("7-s1") &&
          `		"Battery": ${saves ? "save_battery($Screen/Safe/Pages/Title/Buttons/Battery.button_pressed)" : "pass"}`,
        "",
        "func play():",
        '	show_page("")',
        "	$World.start()",
        rounds && [
          "",
          "## The best number stays, and the next round is one tap away.",
          "func finish(fish: int):",
          "	best = maxi(best, fish)",
          '	$Screen/Safe/Pages/End/Words.text = "%d fish     Best: %d" % [fish, best]',
          '	$Screen/Safe/Pages/Title/Best.text = "Best: %d fish" % best',
          '	show_page("End")',
          kept && "	keep_all()",
        ],
        "",
        "func show_page(name_of_page: String):",
        "	page = name_of_page",
        "	for one in $Screen/Safe/Pages.get_children():",
        "		one.visible = one.name == page",
        '	$Screen/Dim.visible = page != ""',
        '	$Screen/Safe/Row.visible = page == ""',
        from("6-s1") && '	$Screen/Safe/Pause.visible = page == ""',
        leaves && '	get_tree().paused = page != ""',
        saves && [
          "	# A page that stands still is drawn once, and not sixty times a second.",
          '	OS.low_processor_usage_mode = page != ""',
        ],
        leaves && [
          "",
          "## The phone tells the game that it is leaving, and that somebody wants to go back.",
          "func _notification(what):",
          "	if what == NOTIFICATION_APPLICATION_PAUSED:",
          "		if $World.playing:",
          '			show_page("Pause")',
          kept && "		keep_all()",
          "	elif what == NOTIFICATION_WM_GO_BACK_REQUEST:",
          "		match page:",
          '			"": show_page("Pause")',
          '			"Title": get_tree().quit()',
          '			_: show_page("Title")',
          "",
          "## Nobody comes back with the thumb in place. So count to three first.",
          "func go_on():",
          '	show_page("")',
          "	get_tree().paused = true",
          "	for number in [3, 2, 1]:",
          "		$Screen/Safe/Number.text = str(number)",
          "		await get_tree().create_timer(0.6).timeout",
          "		if page:",
          "			break",
          '	$Screen/Safe/Number.text = ""',
          '	get_tree().paused = page != ""',
        ],
        kept && [
          "",
          "func keep_all():",
          '	var now := {"best": best, "taught": $World.taught}',
          "	if $World.playing:",
          "		now.round = $World.state()",
          "	$Keep.write(now)",
        ],
        saves && [
          "",
          "## Half as many pictures need about half the work.",
          "func save_battery(on: bool):",
          "	Engine.max_fps = 30 if on else 60",
        ],
      );
  const faster = done("5-s1");
  const fits = done("3-s2");
  const teaches = done("5-s2");
  const rings = done("4-s2");
  const worldScript = text(
    "extends Node2D",
    "# The river: an otter drifts through three lanes. It steers around rocks and hops over logs.",
    "",
    "signal fish_changed(fish: int)",
    "signal ended(fish: int)",
    from("5-s2") && ["signal needed(move: String)", "signal learned"],
    "",
    "const LANES := [-150.0, 0.0, 150.0]",
    "const GAP := 400.0 # From one row to the next.",
    "const AHEAD := 1300.0 # Rows are made far outside the screen.",
    "const PICTURES := {",
    '	"rock": preload("res://rock.svg"),',
    '	"log": preload("res://log.svg"),',
    '	"fish": preload("res://fish.svg"),',
    "}",
    "",
    "@export var rocks := true",
    "@export var logs := true",
    "",
    "var playing := false",
    "var lane := 1",
    "var fish := 0",
    "var way := 0.0 # How far the otter has come.",
    "var rows := 0 # How many rows there have been.",
    "var high := 0.0 # From 0 in the water to 1 in the air.",
    "var river := 0 # Every round has another one.",
    from("5-s2") && [
      "var taught := false",
      'var waiting := "" # The move that the player has to make now.',
    ],
    "",
    "func _ready():",
    "	get_viewport().size_changed.connect(fit)",
    "	fit()",
    "",
    "## Finds the right place on every screen.",
    "func fit():",
    fits
      ? [
          "	var screen := get_viewport_rect().size",
          "	position.x = screen.x / 2",
          "	$Otter.position.y = screen.y - 260",
        ]
      : ["	$Otter.position.y = 700"],
    "	$Shadow.position.y = $Otter.position.y + 6",
    "	move_things()",
    "",
    "func start():",
    "	river += 1",
    '	restore({"river": river, "way": 0.0, "fish": 0, "lane": 1})',
    "",
    "## Everything that is needed to go on in the same place.",
    "func state() -> Dictionary:",
    '	return {"river": river, "way": way, "fish": fish, "lane": lane}',
    "",
    "func restore(old: Dictionary):",
    "	for thing in $Things.get_children():",
    "		thing.free()",
    "	river = int(old.river)",
    "	way = old.way",
    "	fish = int(old.fish)",
    "	lane = int(old.lane)",
    "	rows = int(way / GAP)",
    from("5-s2") && '	waiting = ""',
    "	playing = true",
    "	$Otter.position.x = LANES[lane]",
    "	fish_changed.emit(fish)",
    "	make_rows()",
    "",
    "func speed() -> float:",
    from("5-s2") && ["	if waiting:", "		return 0.0"],
    faster ? "	return minf(300.0 + way / 40, 620.0)" : "	return 330.0",
    "",
    "func _process(delta):",
    "	if not playing:",
    "		return",
    "	way += speed() * delta",
    "	make_rows()",
    "	move_things()",
    "	look()",
    "",
    "func make_rows():",
    "	while (rows + 1) * GAP < way + AHEAD:",
    "		rows += 1",
    "		make_row(rows)",
    "",
    "## The number of the river and of the row decide what is there. So it can be made again.",
    "func make_row(number: int):",
    "	var dice := RandomNumberGenerator.new()",
    "	dice.seed = river * 1000 + number",
    "	if logs and (number % 3 == 2 or not rocks):",
    '		put("log", 0.0, number)',
    "		return",
    "	if not rocks:",
    "		return",
    "	var order := [0, 1, 2]",
    "	order.erase(dice.randi_range(0, 2) if number > 1 else 1)",
    '	put("rock", LANES[3 - order[0] - order[1]], number)',
    "	if number > 5 and dice.randf() < 0.5:",
    '		put("rock", LANES[order.pop_at(dice.randi_range(0, 1))], number)',
    '	put("fish", LANES[order[dice.randi_range(0, order.size() - 1)]], number)',
    "",
    "func put(kind: String, x: float, row: int):",
    "	var thing := Sprite2D.new()",
    "	thing.texture = PICTURES[kind]",
    "	thing.position.x = x",
    '	thing.set_meta("kind", kind)',
    '	thing.set_meta("at", row * GAP)',
    "	$Things.add_child(thing)",
    "",
    "func move_things():",
    "	$River.region_rect.position.y = -fmod(way, 640.0)",
    "	for thing in $Things.get_children():",
    '		thing.position.y = $Otter.position.y - (thing.get_meta("at") - way)',
    "		if thing.position.y > $Otter.position.y + 500:",
    "			thing.queue_free()",
    "",
    "## What is just at the otter?",
    "func look():",
    "	for thing in $Things.get_children():",
    '		var kind: String = thing.get_meta("kind")',
    '		var far: float = thing.get_meta("at") - way',
    '		var beside: bool = kind != "log" and absf(thing.position.x - $Otter.position.x) > 75',
    teaches && [
      '		if not taught and kind != "fish" and not beside and far > 0 and far < 260:',
      '			ask_for("hop" if kind == "log" else "steer")',
    ],
    "		if absf(far) > 45 or beside or thing.is_queued_for_deletion():",
    "			continue",
    '		if kind == "fish":',
    "			fish += 1",
    "			fish_changed.emit(fish)",
    "			thing.queue_free()",
    from("2-s1") && "			$FishSound.play()",
    rings && '			$"../Phone".buzz(20)',
    '		elif kind == "rock" or high < 0.25:',
    from("2-s1") && "			$BumpSound.play()",
    rings && '			$"../Phone".buzz(200)',
    "			playing = false",
    "			ended.emit(fish)",
    "			return",
    teaches && [
      "",
      "## The river waits until the player has made this move.",
      "func ask_for(move: String):",
      "	if waiting or high > 0.0:",
      "		return",
      "	waiting = move",
      "	needed.emit(move)",
      "",
      "func has_done(move: String):",
      "	if waiting != move:",
      "		return",
      '	waiting = ""',
      "	learned.emit()",
      '	if move == "hop":',
      "		taught = true",
    ],
    "",
    "## Goes one lane to the left (-1) or to the right (1).",
    "func steer(side: int):",
    "	if not playing:",
    "		return",
    "	lane = clampi(lane + side, 0, 2)",
    '	create_tween().tween_property($Otter, "position:x", LANES[lane], 0.16)',
    '	create_tween().tween_property($Shadow, "position:x", LANES[lane], 0.16)',
    '	create_tween().tween_property($Otter, "rotation", 0.0, 0.3).from(side * 0.35)',
    teaches && '	has_done("steer")',
    "",
    "func hop():",
    "	if not playing or high > 0.0:",
    "		return",
    "	var jump := create_tween()",
    "	jump.tween_method(lift, 0.0, 1.0, 0.24).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_SINE)",
    "	jump.tween_method(lift, 1.0, 0.0, 0.3).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_SINE)",
    teaches && '	has_done("hop")',
    "",
    "func lift(now: float):",
    "	high = now",
    "	$Otter.scale = Vector2.ONE * (1.0 + now * 0.4)",
    "	$Otter.offset.y = -now * 34",
  );
  const live = done("2-s2");
  const swipes = done("2-s1");
  const fingerScript = text(
    "extends Node",
    "# Listens to the finger, and tells the otter what to do.",
    live
      ? [
          "",
          "const FAR := 50.0",
          "",
          "var finger := -1",
          "var start := Vector2.ZERO",
          "var swiped := false",
          "",
          "func _unhandled_input(event):",
          "	if event is InputEventScreenTouch:",
          "		if event.pressed and finger in [-1, event.index]:",
          "			finger = event.index",
          "			start = event.position",
          "			swiped = false",
          rings && '			$"../Screen/Answer".ring(event.position)',
          "		elif event.index == finger and not event.pressed:",
          "			finger = -1",
          "			if not swiped:",
          '				$"../World".hop()',
          "	elif event is InputEventScreenDrag and event.index == finger:",
          "		var way: float = event.position.x - start.x",
          "		if absf(way) > FAR:",
          '			$"../World".steer(signi(int(way)))',
          "			# The next swipe begins here, without lifting the finger.",
          "			start = event.position",
          "			swiped = true",
        ]
      : swipes
        ? [
            "",
            "const FAR := 50.0",
            "",
            "var start := Vector2.ZERO",
            "",
            "func _unhandled_input(event):",
            "	if event is InputEventScreenTouch:",
            "		if event.pressed:",
            "			start = event.position",
            "		else:",
            "			decide(event.position.x - start.x)",
            "",
            "## A short way is a tap, and a long one is a swipe.",
            "func decide(way: float):",
            "	if absf(way) > FAR:",
            '		$"../World".steer(signi(int(way)))',
            "	else:",
            '		$"../World".hop()',
          ]
        : done("1-s2") && [
            "",
            "func _unhandled_input(event):",
            "	if event is InputEventScreenTouch and event.pressed:",
            '		$"../World".hop()',
          ],
  );
  const hudScript = text(
    "extends MarginContainer",
    "# Keeps everything that has to be read or touched away from the edges.",
    done("3-s1") && [
      "",
      "const EDGE := 20.0",
      "",
      "func _ready():",
      "	get_viewport().size_changed.connect(fit)",
      "	fit()",
      "",
      "func fit():",
      "	var screen := get_viewport_rect().size",
      '	var safe: Rect2 = $"../../Phone".safe_area()',
      "	var covered := {",
      '		"left": safe.position.x,',
      '		"top": safe.position.y,',
      '		"right": screen.x - safe.end.x,',
      '		"bottom": screen.y - safe.end.y,',
      "	}",
      "	for side in covered:",
      '		add_theme_constant_override("margin_" + side, int(covered[side] + EDGE))',
    ],
  );
  const warm = from("7-s2");
  const phoneScript = text(
    "extends CanvasLayer",
    "# A phone on your desk, for tests. On a real phone, only safe_area and buzz do something.",
    "# 1 old phone, 2 tall phone, 3 tablet",
    from("4-s1") && "# T shows how far a thumb gets.",
    from("6-s1") && "# H leaves the game and comes back, B is the button Back.",
    from("7-s1") && "# F counts how many pictures are drawn in a second.",
    warm && "# W makes this computer as slow as a warm phone.",
    "",
    "const PHONES := {",
    '	"old phone": {"size": Vector2i(450, 800), "top": 0, "bottom": 0, "round": 0},',
    '	"tall phone": {"size": Vector2i(400, 867), "top": 76, "bottom": 40, "round": 60},',
    '	"tablet": {"size": Vector2i(600, 800), "top": 30, "bottom": 30, "round": 30},',
    "}",
    "",
    'var now: Dictionary = PHONES["old phone"]',
    from("4-s1") && "var thumb := false",
    from("4-s2") && "var shaking := 0.0",
    from("6-s1") && "var away := false",
    from("7-s1") && ["var counting := false", "var drawn := 0"],
    warm && "var is_warm := false",
    "var glass := Control.new()",
    "",
    "func _ready():",
    "	glass.set_anchors_preset(Control.PRESET_FULL_RECT)",
    "	glass.mouse_filter = Control.MOUSE_FILTER_IGNORE",
    "	glass.draw.connect(paint)",
    "	add_child(glass)",
    from("7-s1") && [
      "	var clock := Timer.new()",
      "	clock.timeout.connect(count)",
      "	add_child(clock)",
      "	clock.start()",
    ],
    "",
    "## The part of the screen that nothing covers, in the units of the game.",
    "func safe_area() -> Rect2:",
    "	var screen := get_viewport().get_visible_rect()",
    '	if OS.has_feature("mobile"):',
    "		var real := Rect2(DisplayServer.get_display_safe_area())",
    "		return get_viewport().get_final_transform().affine_inverse() * real",
    "	return screen.grow_individual(0, -now.top, 0, -now.bottom)",
    from("4-s2") && [
      "",
      "## Shakes a phone. On a computer, two waves at the edges show it.",
      "func buzz(milliseconds: int):",
      '	if not $"../Screen/Safe/Pages/Title/Buttons/Vibration".button_pressed:',
      "		return",
      "	Input.vibrate_handheld(milliseconds)",
      "	shaking = maxf(0.25, milliseconds / 400.0)",
    ],
    "",
    "func use(name_of_phone: String):",
    "	now = PHONES[name_of_phone]",
    '	if Engine.has_method("is_embedded_in_editor") and Engine.call("is_embedded_in_editor"):',
    '		push_warning("Switch off Embed Game on Next Play in the menu of the tab Game.")',
    "	get_window().size = now.size",
    "	glass.queue_redraw()",
    "",
    "func _unhandled_key_input(event):",
    "	if not event.pressed or event.echo:",
    "		return",
    "	match event.keycode:",
    '		KEY_1: use("old phone")',
    '		KEY_2: use("tall phone")',
    '		KEY_3: use("tablet")',
    from("4-s1") && "		KEY_T: thumb = not thumb",
    from("6-s1") && [
      "		KEY_H: leave()",
      "		KEY_B: get_tree().root.propagate_notification(NOTIFICATION_WM_GO_BACK_REQUEST)",
    ],
    from("7-s1") && "		KEY_F: counting = not counting",
    warm && "		KEY_W: is_warm = not is_warm",
    "	glass.queue_redraw()",
    from("6-s1") && [
      "",
      "## A phone stops a game that nobody sees, and tells it before.",
      "func leave():",
      "	away = not away",
      "	var news := NOTIFICATION_APPLICATION_PAUSED if away else NOTIFICATION_APPLICATION_RESUMED",
      "	get_tree().root.propagate_notification(news)",
      '	$"../World".process_mode = PROCESS_MODE_DISABLED if away else PROCESS_MODE_PAUSABLE',
    ],
    from("7-s1") && [
      "",
      "func count():",
      "	if counting:",
      "		glass.queue_redraw()",
      '		glass.set_meta("drawn", Engine.get_frames_drawn() - drawn)',
      "	drawn = Engine.get_frames_drawn()",
    ],
    from("4-s2") && [
      "",
      "func _process(delta):",
      warm && ["	if is_warm:", '		OS.delay_usec($"../World/Glitter".count * 220)'],
      "	if shaking > 0.0:",
      "		shaking -= delta",
      "		glass.queue_redraw()",
    ],
    "",
    "func paint():",
    "	var screen := glass.size",
    from("4-s1") && [
      "	if thumb:",
      "		glass.draw_rect(Rect2(Vector2.ZERO, screen), Color(0.9, 0.2, 0.2, 0.35))",
      "		glass.draw_circle(screen - Vector2(60, 190), 400, Color(0.2, 0.9, 0.4, 0.5))",
    ],
    from("4-s2") && [
      "	if shaking > 0.0:",
      "		for x in [14.0, 30.0, screen.x - 14, screen.x - 30]:",
      "			var wave := PackedVector2Array()",
      "			for y in range(300, 660, 20):",
      "				wave.append(Vector2(x + 7 * sin(y * 0.08 + shaking * 60), y))",
      "			glass.draw_polyline(wave, Color.WHITE, 6.0)",
    ],
    from("7-s1") && [
      "	if counting:",
      '		var words := "Drawn: %d" % glass.get_meta("drawn", 0)',
      "		glass.draw_rect(Rect2(20, 250, 250, 60), Color(0, 0, 0, 0.7))",
      "		glass.draw_string(ThemeDB.fallback_font, Vector2(36, 292), words, HORIZONTAL_ALIGNMENT_LEFT, -1, 34)",
    ],
    from("6-s1") && [
      "	if away:",
      '		glass.draw_rect(Rect2(Vector2.ZERO, screen), Color("#24304a"))',
      "		for i in 12:",
      "			var place := Vector2(screen.x / 2 - 210 + i % 4 * 115, 230 + int(i / 4.0) * 130)",
      "			glass.draw_circle(place + Vector2(38, 38), 38, Color.from_hsv(i * 0.13, 0.45, 0.9))",
    ],
    "	if now.top > 40:",
    "		glass.draw_style_box(pill(22), Rect2(screen.x / 2 - 85, 16, 170, 46))",
    "	if now.bottom:",
    "		glass.draw_style_box(pill(4), Rect2(screen.x / 2 - 90, screen.y - 20, 180, 8))",
    "	if now.round:",
    "		var frame := pill(now.round + 40)",
    "		frame.draw_center = false",
    "		frame.border_color = Color.BLACK",
    "		frame.set_border_width_all(40)",
    "		glass.draw_style_box(frame, Rect2(Vector2.ZERO, screen).grow(40))",
    "",
    "func pill(corner: int) -> StyleBoxFlat:",
    "	var box := StyleBoxFlat.new()",
    "	box.bg_color = Color.BLACK",
    "	box.set_corner_radius_all(corner)",
    "	return box",
  );
  const answerScript = text(
    "extends Node2D",
    "# Answers every touch with a ring that is larger than a thumb.",
    rings && [
      "",
      "var place := Vector2.ZERO",
      "var part := 1.0",
      "",
      "func ring(at: Vector2):",
      "	place = at",
      "	create_tween().tween_method(grow, 0.0, 1.0, 0.4)",
      "",
      "func grow(now: float):",
      "	part = now",
      "	queue_redraw()",
      "",
      "func _draw():",
      "	if part < 1.0:",
      "		draw_arc(place, 45 + part * 65, 0, TAU, 48, Color(1, 1, 1, 1 - part), 9.0, true)",
    ],
  );
  const teachScript = text(
    "extends Sprite2D",
    "# A hand that shows the two moves of the game, just when they are needed.",
    "",
    "var show_again: Tween",
    "",
    "func show_move(move: String):",
    teaches
      ? [
          "	var screen := get_viewport_rect().size",
          "	position = Vector2(screen.x / 2, screen.y - 330)",
          "	visible = true",
          "	show_again = create_tween().set_loops()",
          '	if move == "steer":',
          '		show_again.tween_property(self, "position:x", screen.x / 2 + 130, 0.6).from(screen.x / 2 - 90)',
          "	else:",
          '		show_again.tween_property(self, "scale", Vector2.ONE * 0.75, 0.2).from(Vector2.ONE)',
          '		show_again.tween_property(self, "scale", Vector2.ONE, 0.2)',
          "	show_again.tween_interval(0.35)",
        ]
      : "	pass",
    "",
    "func hide_move():",
    "	if show_again:",
    "		show_again.kill()",
    "	scale = Vector2.ONE",
    "	visible = false",
  );
  const keepScript = text(
    "extends Node",
    "# Keeps the game in a file, so that nothing is lost when the phone closes it.",
    done("6-s2") && [
      "",
      'const FILE := "user://otter.json"',
      "",
      "## Writes a new file first. If the phone goes off now, the old one is still whole.",
      "func write(all: Dictionary):",
      '	var file := FileAccess.open(FILE + ".new", FileAccess.WRITE)',
      "	file.store_string(JSON.stringify(all))",
      "	file.close()",
      '	DirAccess.rename_absolute(FILE + ".new", FILE)',
      "",
      "func read() -> Dictionary:",
      "	if not FileAccess.file_exists(FILE):",
      "		return {}",
      "	var all = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
      "	return all if all is Dictionary else {}",
    ],
  );
  const glitterScript = text(
    "extends Node2D",
    "# Lights on the water. They are pretty, but nobody needs them to play.",
    "",
    "var count := 120",
    "var time := 0.0",
    "",
    "func _process(delta):",
    "	time += delta",
    "	queue_redraw()",
    "",
    "func _draw():",
    "	for i in count:",
    '		var place := Vector2(sin(i * 12.9) * 215, fposmod(i * 97.3 + $"..".way, 1300.0))',
    "		var light := maxf(0.0, sin(time * 3 + i))",
    "		draw_circle(place, 3 + light * 4, Color(1, 1, 1, light * 0.8))",
  );
  const qualityScript = text(
    "extends Node",
    "# Watches how long a picture takes, and takes away what is only pretty.",
    done("7-s2") && [
      "",
      "const SLOW := 20.0 # Milliseconds. 60 pictures a second need 16.7.",
      "const LEVELS := [120, 50, 15]",
      "",
      "var level := 0",
      "var time := 0.0",
      "var frames := 0",
      "",
      "func _process(delta):",
      "	time += delta",
      "	frames += 1",
      "	if time < 1.5:",
      "		return",
      "	var average := time / frames * 1000",
      '	print("%.1f ms with %d lights" % [average, LEVELS[level]])',
      "	if average > SLOW and Engine.max_fps != 30 and level < LEVELS.size() - 1:",
      "		level += 1",
      '		$"../World/Glitter".count = LEVELS[level]',
      "	time = 0.0",
      "	frames = 0",
    ],
  );
  const checkScript = text(
    "extends Node",
    "# Looks at every page on every phone. Press K.",
    "",
    "const SMALLEST := 72.0 # About 9 millimeters on a phone.",
    "",
    "var found := 0",
    "",
    "func _unhandled_key_input(event):",
    "	if event.pressed and event.keycode == KEY_K:",
    "		look_at_all()",
    "",
    "func look_at_all():",
    "	found = 0",
    '	for phone in $"../Phone".PHONES:',
    '		$"../Phone".use(phone)',
    '		for page in ["Title", "Pause", "End"]:',
    '			$"..".show_page(page)',
    "			await get_tree().create_timer(0.35).timeout",
    "			look_at_page(phone, page)",
    '	$"../Phone".use("old phone")',
    '	$"..".show_page("Title")',
    '	print("Problems: ", found)',
    "",
    "func look_at_page(phone: String, page: String):",
    done("8-s1")
      ? [
          '	var safe: Rect2 = $"../Phone".safe_area()',
          '	var buttons := $"../Screen/Safe/Pages".get_node(page).find_children("*", "BaseButton")',
          "	for button in buttons:",
          "		var place: Rect2 = button.get_global_rect()",
          "		if place.size.y < SMALLEST:",
          '			tell(phone, page, button.name, "only %d high" % place.size.y)',
          "		if not safe.encloses(place):",
          '			tell(phone, page, button.name, "not in the safe area")',
          "",
          "func tell(phone: String, page: String, button: String, problem: String):",
          "	found += 1",
          '	print("%s, %s, %s: %s" % [phone, page, button, problem])',
        ]
      : '	print(phone, ", ", page)',
  );

  // ---------- The look ----------
  const rgb = (hex, alpha = 1) =>
    `Color(${[1, 3, 5].map((n) => +(parseInt(hex.slice(n, n + 2), 16) / 255).toFixed(4)).join(", ")}, ${alpha})`;
  const box = (color, top) =>
    resource('gd_resource type="StyleBoxFlat"', {}, [
      [
        "[resource]",
        "content_margin_left = 28.0",
        `content_margin_top = ${top}.0`,
        "content_margin_right = 28.0",
        `content_margin_bottom = ${top}.0`,
        `bg_color = ${color}`,
        ...["top_left", "top_right", "bottom_right", "bottom_left"].map(
          (name) => `corner_radius_${name} = 22`,
        ),
      ].join("\n"),
    ]);
  const states = ["normal", "hover", "pressed", "hover_pressed"];
  const look = resource('gd_resource type="Theme"', FILES, [
    [
      "[resource]",
      "default_font_size = 30",
      'BigTitle/base_type = &"Label"',
      `BigTitle/colors/font_color = ${rgb("#fff3c4")}`,
      `BigTitle/colors/font_outline_color = ${rgb("#14293a")}`,
      "BigTitle/constants/outline_size = 14",
      "BigTitle/font_sizes/font_size = 64",
      ...states.map((s) => `Button/styles/${s} = ExtResource("button_box")`),
      ...states.map(
        (s) => `CheckButton/styles/${s} = ExtResource("button_box")`,
      ),
      "HBoxContainer/constants/separation = 12",
      'HugeText/base_type = &"Label"',
      `HugeText/colors/font_outline_color = ${rgb("#14293a")}`,
      "HugeText/constants/outline_size = 24",
      "HugeText/font_sizes/font_size = 200",
      'MainButton/base_type = &"Button"',
      ...["", "hover_", "pressed_", "hover_pressed_"].map(
        (s) => `MainButton/colors/font_${s}color = ${rgb("#14293a")}`,
      ),
      "MainButton/font_sizes/font_size = 40",
      ...states.map((s) => `MainButton/styles/${s} = ExtResource("main_box")`),
      "VBoxContainer/constants/separation = 12",
    ].join("\n"),
  ]);
  const all = {
    "main.tscn": scene,
    "theme.tres": look,
    "button.tres": box(rgb("#1f5f86"), done("8-s1") ? 20 : 8),
    "main_button.tres": box(rgb("#ffd45e"), 12),
    "main.gd": from("1-s2") && mainScript,
    "world.gd": from("1-s2") && worldScript,
    "finger.gd": from("1-s2") && fingerScript,
    "hud.gd": from("3-s1") && hudScript,
    "phone.gd": from("3-s1") && phoneScript,
    "answer.gd": from("4-s2") && answerScript,
    "teach.gd": from("5-s2") && teachScript,
    "keep.gd": from("6-s2") && keepScript,
    "glitter.gd": from("7-s2") && glitterScript,
    "quality.gd": from("7-s2") && qualityScript,
    "check.gd": from("8-s1") && checkScript,
    // Godot adds all other options with their usual values.
    "export_presets.cfg":
      done("8-s2") &&
      '[preset.0]\n\nname="Android"\nplatform="Android"\nrunnable=true\nexport_filter="all_resources"\ninclude_filter=""\nexclude_filter=""\nexport_path=""\n\n[preset.0.options]\n\npackage/unique_name="org.example.otterrun"\npermissions/vibrate=true\n',
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export { TASKS, node, resource, text };
export const projects = Object.fromEntries(
  TASKS.map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
/** All files of a task, with the pictures and sounds that it uses. */
export function filesOf(task, when = "start") {
  const made = projects[task][when];
  const used = Object.values(made).join("\n");
  return {
    ...Object.fromEntries(
      Object.entries({ ...pictures, ...sounds }).filter(
        ([file]) =>
          used.includes(`res://${file}`) ||
          (task === "8-s2" && file === "app_icon.svg"),
      ),
    ),
    ...made,
  };
}
export const renderer = () => "gl_compatibility";
/** What a task has in its project settings, as text for project.godot. */
export function settingsOf(task, when = "start") {
  const t = TASKS.indexOf(task);
  const done = (n) => t > n || (t === n && when === "end");
  if (!done(0)) return "";
  return (
    '\n[display]\n\nwindow/size/viewport_width=540\nwindow/size/viewport_height=960\nwindow/stretch/mode="canvas_items"\nwindow/stretch/aspect="expand"\nwindow/handheld/orientation=1\n' +
    // Smaller on the computer, so that it fits on every screen.
    (t > 0
      ? "window/size/window_width_override=450\nwindow/size/window_height_override=800\n"
      : "") +
    (done(1)
      ? "\n[input_devices]\n\npointing/emulate_touch_from_mouse=true\n"
      : "") +
    (task === "8-s2" && when === "end"
      ? '\n[application]\n\nconfig/name="Otter Run"\nconfig/icon="res://app_icon.svg"\n\n[rendering]\n\ntextures/vram_compression/import_etc2_astc=true\n'
      : "")
  );
}
