// The projects of the course Your First Game Jam: Snowball Hill, a game that grows within one
// weekend. The theme of this practice jam is "Bigger": a snowball rolls down a hill, eats snow
// and grows. When it is large enough, it breaks trees. Each task is one part of the weekend.
// The lessons, the videos and the downloads all use these files.
import { readFileSync } from "node:fs";
import * as fight from "./hitboxes.mjs";
import { node, resource, TASKS, text } from "./mobile.mjs";
import { soundFile } from "./sounds.mjs";

const { svg } = fight;
const dark =
  'stroke="#22304a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
/** The same hill each time, from numbers that only look like chance. */
let seed = 31;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const many = (count, draw) =>
  Array.from({ length: count }, (_, n) => draw(n)).join("");

export const pictures = {
  "hill.svg": svg(
    960,
    540,
    `<rect width="960" height="540" fill="#bcdcf2"/>` +
      many(46, () => {
        const [x, y] = [(chance() * 940) | 0, (20 + chance() * 500) | 0];
        const long = (30 + chance() * 70) | 0;
        return `<path d="M${x} ${y}q${long / 2}-10 ${long} 0" fill="none" stroke="#a5cce8" stroke-width="5" stroke-linecap="round"/>`;
      }),
  ),
  "ball.svg": svg(
    128,
    128,
    `<circle cx="64" cy="64" r="60" fill="#fff" ${dark}/><path d="M22 74a44 44 0 0 0 66 24M34 40a40 40 0 0 1 24-16" fill="none" stroke="#c3d9ee" stroke-width="9" stroke-linecap="round"/><path d="M84 46l12 10M50 70l10 14M88 78l-8 8" stroke="#c3d9ee" stroke-width="7" stroke-linecap="round"/>`,
  ),
  "snow.svg": svg(
    64,
    56,
    `<path d="M6 50Q2 34 16 30 18 14 32 14q16 0 18 16 12 4 8 20z" fill="#fff" ${dark}/><path d="M20 34q4-8 12-8" fill="none" stroke="#c3d9ee" stroke-width="5" stroke-linecap="round"/>`,
  ),
  "tree.svg": svg(
    96,
    112,
    `<rect x="40" y="86" width="16" height="22" rx="3" fill="#7a5238" ${dark}/><path d="M48 46L12 90h72z" fill="#2f7d5b" ${dark}/><path d="M48 24L20 62h56z" fill="#3b9069" ${dark}/><path d="M48 5L28 36h40z" fill="#4aa67b" ${dark}/><path d="M48 9l-10 15q10 6 20 0zM24 58q12 7 20 0M54 84q12 8 22 2" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`,
  ),
  "star.svg": svg(
    64,
    64,
    `<path d="M32 5l8 17 19 2-14 13 4 19-17-10-17 10 4-19L5 24l19-2z" fill="#ffd34d" ${dark}/>`,
  ),
  "cover.svg": svg(
    630,
    500,
    `<rect width="630" height="500" fill="#8cc4ec"/><path d="M0 250Q320 210 630 420V500H0z" fill="#e8f4fd"/><path d="M0 250Q320 210 630 420" fill="none" stroke="#fff" stroke-width="12"/><g transform="translate(470 250) rotate(14)"><path d="M48 46L12 90h72z" fill="#2f7d5b" ${dark}/><path d="M48 5L20 62h56z" fill="#4aa67b" ${dark}/></g><g transform="translate(60 130) rotate(-5) scale(1.1)"><path d="M48 46L12 90h72z" fill="#2f7d5b" ${dark}/><path d="M48 5L20 62h56z" fill="#4aa67b" ${dark}/></g><circle cx="300" cy="250" r="120" fill="#fff" ${dark}/><path d="M214 274a90 90 0 0 0 130 52M236 200a84 84 0 0 1 52-34" fill="none" stroke="#c3d9ee" stroke-width="16" stroke-linecap="round"/><text x="315" y="82" text-anchor="middle" font-family="Trebuchet MS, Arial" font-size="68" font-weight="bold" fill="#fff" stroke="#22304a" stroke-width="12" paint-order="stroke">Snowball Hill</text>`,
  ),
};
export const sounds = {
  "eat.wav": soundFile("coin.wav"),
  "crash.wav": soundFile("hit.wav"),
};

const ideas = [
  "# Jam plan",
  "",
  "Theme: Bigger",
  "Time: 48 hours, one person",
  "",
  "## Ideas",
  "",
  "- A cake with more and more floors",
  "- A snowball that grows on a hill",
  "- A fish that eats smaller fish",
  "- A shop that buys the shop next door",
  "- A shadow that grows in the evening",
  "",
  "## Chosen",
  "",
  "A snowball rolls down a hill and grows.",
  "Small, it must avoid trees. Large, it breaks them.",
];
const scope = [
  "",
  "## Must",
  "",
  "- Steer left and right",
  "- Eat snow and grow",
  "- Crash into a tree, or break it",
  "- Points, an end and a new start",
  "",
  "## Only if there is time",
  "",
  "- A star that protects",
  "- Music",
  "",
  "## Not in this jam",
  "",
  "- A second hill",
  "- A shop for hats",
  "",
  "## Hours",
  "",
  "- Saturday until noon: play it with circles",
  "- Saturday evening: points, end, faster",
  "- Sunday until noon: pictures and sounds",
  "- Sunday 3 pm: first finished build",
  "- Sunday 6 pm: submit, 2 hours too early",
];
const after = [
  "",
  "## After the jam",
  "",
  "- Good: playable after three hours",
  "- Hard: the help was missing in the build",
  "- Next time: export on the first evening",
];
const readme = text(
  "# Snowball Hill",
  "",
  "Made in 48 hours for a practice jam. Theme: Bigger.",
  "",
  "Steer with the left and right arrow keys.",
  "Eat snow to grow. A large snowball breaks trees.",
  "M switches the sound off. Enter starts a new round.",
  "",
  "Made with Godot 4.8 (godotengine.org/license).",
  "Pictures and sounds: GameSprout.",
);

/** What the window Export has saved in the videos */
const presets = Object.fromEntries(
  ["7-s1", "7-s2", "8-s1"].map((task) => [
    task,
    readFileSync(new URL(`./jam/${task}.cfg`, import.meta.url), "utf8"),
  ]),
);

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const ball = text(
    "extends Node2D",
    "# The snowball. It only goes left and right, because the hill moves.",
    "",
    "const SPEED := 420.0",
    "const SMALLEST := 20.0",
    "const LARGEST := 70.0",
    "",
    from("3-s1")
      ? [
          "var radius := SMALLEST:",
          "	set(value):",
          "		radius = clampf(value, SMALLEST, LARGEST)",
          "		queue_redraw()",
        ]
      : "var radius := SMALLEST",
    from("5-s2") && "var flat := 1.0 # Below 1, the ball is pressed together.",
    "",
    "func _process(delta):",
    '	position.x += Input.get_axis("ui_left", "ui_right") * SPEED * delta',
    "	position.x = clampf(position.x, radius, 960 - radius)",
    from("5-s1") && "	rotation += delta * 300 / radius",
    from("5-s2") && [
      "	scale.y = flat",
      "	flat = move_toward(flat, 1.0, delta * 2)",
    ],
    "",
    "func _draw():",
    from("5-s1")
      ? [
          "	var size := Vector2(radius, radius) * 2",
          '	draw_texture_rect(preload("res://ball.svg"), Rect2(-size / 2, size), false)',
        ]
      : "	draw_circle(Vector2.ZERO, radius, Color.WHITE)",
  );
  const thing = text(
    "extends Node2D",
    "# Something on the hill.",
    "",
    from("4-s2")
      ? 'const SIZES := {"snow": 16.0, "tree": 34.0, "star": 20.0}'
      : 'const SIZES := {"snow": 16.0, "tree": 34.0}',
    from("5-s1")
      ? from("4-s2") && [
          "const PICTURES := {",
          '	"snow": preload("res://snow.svg"),',
          '	"tree": preload("res://tree.svg"),',
          '	"star": preload("res://star.svg"),',
          "}",
        ]
      : from("4-s2")
        ? 'const COLORS := {"snow": Color.AZURE, "tree": Color.SEA_GREEN, "star": Color.GOLD}'
        : 'const COLORS := {"snow": Color.AZURE, "tree": Color.SEA_GREEN}',
    "",
    'var kind := "snow"',
    "",
    "func _draw():",
    from("5-s1")
      ? [
          "	var picture: Texture2D = PICTURES[kind]",
          "	draw_texture(picture, -picture.get_size() / 2)",
        ]
      : "	draw_circle(Vector2.ZERO, SIZES[kind], COLORS[kind])",
  );
  const states = from("3-s2");
  const faster = from("4-s1");
  const star = from("4-s2");
  const juicy = from("5-s2");
  // The best score was added on Sunday after lunch, between two lessons.
  const kept = t >= TASKS.indexOf("7-s1");
  const loud = from("6-s1");
  const main = text(
    "extends Node2D",
    "# The hill: things come from below, and move up.",
    "",
    from("3-s1") && [
      "const BREAKS := 40.0 # From this size on, trees break.",
      "",
    ],
    states && ["var playing := false", "var points := 0"],
    faster && "var time := 0.0",
    star && "var safe := 0.0 # Seconds that the star still protects.",
    kept && "var best := 0",
    "var speed := 300.0",
    "var next := 0.0 # Seconds until the next thing.",
    from("6-s2") && [
      "",
      "func _ready():",
      kept && "	load_best()",
      kept
        ? '	$Title.text = FileAccess.get_file_as_string("res://help.txt") + "\\nBest: %d" % best'
        : '	$Title.text = "Snowball Hill\\nArrow keys: steer   M: sound\\nEnter: start"',
    ],
    "",
    "func _process(delta):",
    states && ["	if not playing:", "		return"],
    faster && ["	time += delta", "	speed = minf(300.0 + time * 7, 640.0)"],
    star && [
      "	safe -= delta",
      "	$Ball.modulate = Color.GOLD if safe > 0.0 else Color.WHITE",
    ],
    "	next -= delta",
    "	if next <= 0.0:",
    faster ? "		next = 210.0 / speed" : "		next = 0.7",
    "		add_thing()",
    "	for thing in $Things.get_children():",
    "		thing.position.y -= speed * delta",
    from("3-s1") && [
      "		if thing.position.distance_to($Ball.position) < thing.SIZES[thing.kind] + $Ball.radius:",
      "			touch(thing)",
    ],
    from("3-s1")
      ? "		elif thing.position.y < -60:"
      : "		if thing.position.y < -60:",
    "			thing.queue_free()",
    states && "	$Points.text = str(points)",
    "",
    "func add_thing():",
    "	var thing := Node2D.new()",
    '	thing.set_script(preload("res://thing.gd"))',
    '	thing.kind = "tree" if randf() < 0.4 else "snow"',
    star && ["	if randf() < 0.05:", '		thing.kind = "star"'],
    "	thing.position = Vector2(randf_range(50, 910), 600)",
    "	$Things.add_child(thing)",
    from("3-s1") && [
      "",
      "func touch(thing):",
      '	if thing.kind == "snow":',
      "		$Ball.radius += 3",
      states && "		points += 1",
      juicy && "		$Ball.flat = 0.7",
      loud && "		$Eat.play()",
      star && [
        '	elif thing.kind == "star":',
        "		safe = 5.0",
        loud && "		$Eat.play()",
      ],
      star
        ? "	elif $Ball.radius >= BREAKS or safe > 0.0:"
        : "	elif $Ball.radius >= BREAKS:",
      "		$Ball.radius -= 8",
      states && "		points += 5",
      juicy && "		shake(10)",
      loud && "		$Crash.play()",
      "	else:",
      juicy && "		shake(24)",
      loud && "		$Crash.play()",
      states ? "		end()" : "		get_tree().reload_current_scene()",
      juicy && "	burst(thing.position)",
      "	thing.queue_free()",
    ],
    states && [
      "",
      "func _unhandled_input(event):",
      '	if event.is_action_pressed("ui_accept") and not playing:',
      "		start()",
      from("6-s2") && [
        "	if event is InputEventKey and event.pressed and event.keycode == KEY_M:",
        '		var master := AudioServer.get_bus_index("Master")',
        "		AudioServer.set_bus_mute(master, not AudioServer.is_bus_mute(master))",
      ],
      "",
      "func start():",
      "	for thing in $Things.get_children():",
      "		thing.queue_free()",
      "	$Ball.radius = 0 # It becomes the smallest size.",
      "	points = 0",
      faster && "	time = 0.0",
      star && "	safe = 0.0",
      "	playing = true",
      "	$Title.hide()",
      "",
      "func end():",
      "	playing = false",
      kept && ["	if points > best:", "		best = points", "		save_best()"],
      kept
        ? '	$Title.text = "%d points, best %d\\nEnter: once more" % [points, best]'
        : '	$Title.text = "%d points\\nEnter: once more" % points',
      "	$Title.show()",
    ],
    juicy && [
      "",
      "func shake(strength: float):",
      "	var tween := create_tween()",
      "	for i in 6:",
      "		var far := Vector2.from_angle(randf() * TAU) * strength * (1.0 - i / 6.0)",
      '		tween.tween_property(self, "position", far, 0.04)',
      '	tween.tween_property(self, "position", Vector2.ZERO, 0.04)',
      "",
      "func burst(place: Vector2):",
      "	$Flakes.position = place",
      "	$Flakes.restart()",
    ],
    kept && [
      "",
      'const FILE := "user://best.txt" # A folder that each player has.',
      "",
      "func save_best():",
      "	var file := FileAccess.open(FILE, FileAccess.WRITE)",
      "	file.store_string(str(best))",
      "",
      "func load_best():",
      "	if FileAccess.file_exists(FILE):",
      "		best = int(FileAccess.get_file_as_string(FILE))",
    ],
  );
  const label = (name, x, y, w, h, size, words, ...more) =>
    node(
      name,
      "Label",
      ".",
      `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + w}.0\noffset_bottom = ${y + h}.0`,
      `theme_override_colors/font_color = Color(0.13, 0.19, 0.29, 1)\ntheme_override_font_sizes/font_size = ${size}`,
      `text = "${words}"\nhorizontal_alignment = 1\nvertical_alignment = 1`,
      ...more,
    );
  const scene = resource(
    "gd_scene",
    {
      main: ["Script", "main.gd"],
      ball: ["Script", "ball.gd"],
      hill: ["Texture2D", "hill.svg"],
      eat: ["AudioStream", "eat.wav"],
      crash: ["AudioStream", "crash.wav"],
    },
    [
      node(
        "Main",
        "Node2D",
        "",
        from("2-s2") && 'script = ExtResource("main")',
      ),
      node(
        "Sky",
        "ColorRect",
        ".",
        "offset_right = 960.0\noffset_bottom = 540.0\ncolor = Color(0.55, 0.72, 0.87, 1)",
      ),
      node(
        "Hill",
        "TextureRect",
        ".",
        "offset_right = 960.0\noffset_bottom = 540.0",
        from("5-s1") && 'texture = ExtResource("hill")',
      ),
      node("Things", "Node2D", "."),
      (from("2-s1") || t > 2) &&
        node(
          "Ball",
          "Node2D",
          ".",
          "position = Vector2(480, 130)",
          'script = ExtResource("ball")',
        ),
      t >= TASKS.indexOf("5-s2") &&
        node(
          "Flakes",
          "CPUParticles2D",
          ".",
          "emitting = false\namount = 24\none_shot = true\nexplosiveness = 1.0\nlifetime = 0.6\nspread = 180.0\ngravity = Vector2(0, -300)\ninitial_velocity_min = 120.0\ninitial_velocity_max = 300.0\nscale_amount_min = 4.0\nscale_amount_max = 10.0",
        ),
      t >= TASKS.indexOf("3-s2") && [
        label("Points", 820, 12, 130, 56, 40, "0"),
        label("Title", 180, 190, 600, 200, 40, "Snowball Hill\\nEnter: start"),
      ],
      loud && [
        node(
          "Eat",
          "AudioStreamPlayer",
          ".",
          'stream = ExtResource("eat")\nvolume_db = -8.0',
        ),
        node(
          "Crash",
          "AudioStreamPlayer",
          ".",
          'stream = ExtResource("crash")\nvolume_db = -4.0',
        ),
      ],
    ],
  );
  const all = {
    "plan.md": from("1-s1")
      ? text(...ideas, from("1-s2") && scope, from("8-s2") && after)
      : "# Jam plan\n",
    "main.tscn": t > 1 && scene,
    "ball.gd": from("2-s1") && ball,
    "thing.gd": t >= TASKS.indexOf("2-s2") && thing,
    "main.gd": from("2-s2") && main,
    "help.txt":
      kept &&
      "Snowball Hill\nArrow keys: steer   M: sound\nEnter: start\n".trimEnd(),
    "export_presets.cfg":
      presets[["8-s1", "7-s2", "7-s1"].find((other) => from(other))],
    "README.md": from("8-s2") ? readme : task === "8-s2" && "# Snowball Hill\n",
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export { TASKS };
export const projects = Object.fromEntries(
  TASKS.slice(0, 16).map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
/** All files of a task, with the pictures and sounds that it uses. */
export function filesOf(task, when = "start") {
  const made = projects[task][when];
  const used = Object.values(made).join("\n");
  // The task about pictures or sounds begins with the files in the folder.
  const given = { "5-s1": pictures, "6-s1": sounds, "8-s2": pictures }[task];
  return {
    ...Object.fromEntries(
      Object.entries({ ...pictures, ...sounds }).filter(
        ([file]) =>
          used.includes(`res://${file}`) ||
          (given?.[file] && (file !== "cover.svg" || task === "8-s2")),
      ),
    ),
    ...made,
  };
}
export const renderer = () => "gl_compatibility";
export const settingsOf = (task) =>
  TASKS.indexOf(task) > 1
    ? '\n[application]\n\nconfig/name="Snowball Hill"\nrun/main_scene="res://main.tscn"\n'
    : '\n[application]\n\nconfig/name="Snowball Hill"\n';
