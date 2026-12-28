// The projects of the course Game Design Basics: a mouse, some cheese and a cat. The same
// small game grows from lesson to lesson, and each task changes one rule or some numbers.
import * as fight from "./hitboxes.mjs";
import * as game from "./first-game.mjs";
import { soundFile } from "./sounds.mjs";

const { at, node, shape, svg, uses } = fight;
export const pictures = {
  "room.svg": svg(
    960,
    540,
    `<path d="M0 0h960v540H0z" fill="#5a4032"/><path d="M20 20h920v500H20z" fill="#c79a66"/>${Array.from(
      { length: 9 },
      (_, i) =>
        `<path d="M20 ${70 + i * 50}h920" stroke="#b08452" stroke-width="3"/>`,
    ).join(
      "",
    )}${[140, 420, 700, 260, 560, 820, 180, 480, 760].map((x, i) => `<path d="M${x} ${i * 50 + 20}v50" stroke="#b08452" stroke-width="3"/>`).join("")}<ellipse cx="480" cy="290" rx="210" ry="120" fill="#b7685a"/><ellipse cx="480" cy="290" rx="180" ry="98" fill="none" stroke="#e0b39a" stroke-width="6"/>`,
  ),
  // Everything that moves looks to the right.
  "mouse.svg": svg(
    76,
    52,
    `<path d="M20 28Q6 34 2 20" stroke="#d99a9a" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="36" cy="26" rx="22" ry="17" fill="#8f97a3" stroke="#4b515b" stroke-width="2.5"/><path d="M50 14q18 4 24 12-6 8-24 12z" fill="#8f97a3" stroke="#4b515b" stroke-width="2.5" stroke-linejoin="round"/><circle cx="46" cy="9" r="8" fill="#c9a5a5" stroke="#4b515b" stroke-width="2.5"/><circle cx="46" cy="43" r="8" fill="#c9a5a5" stroke="#4b515b" stroke-width="2.5"/><circle cx="62" cy="20" r="2.6" fill="#111"/><circle cx="62" cy="32" r="2.6" fill="#111"/><circle cx="74" cy="26" r="3" fill="#d97a7a"/>`,
  ),
  "cat.svg": svg(
    132,
    84,
    `<path d="M22 42Q2 40 6 14" stroke="#d9822b" stroke-width="11" fill="none" stroke-linecap="round"/><ellipse cx="54" cy="42" rx="38" ry="26" fill="#ef9a3d" stroke="#8a4f14" stroke-width="3"/><path d="M38 18v14M52 16v14M66 18v14M38 66V54M52 68V56M66 66V54" stroke="#b9661b" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="42" r="24" fill="#ef9a3d" stroke="#8a4f14" stroke-width="3"/><path d="M86 24L84 4l18 14zM86 60l-2 20 18-14z" fill="#ef9a3d" stroke="#8a4f14" stroke-width="3" stroke-linejoin="round"/><ellipse cx="108" cy="33" rx="4" ry="5.5" fill="#d8f06a"/><ellipse cx="108" cy="51" rx="4" ry="5.5" fill="#d8f06a"/><circle cx="109" cy="33" r="2" fill="#111"/><circle cx="109" cy="51" r="2" fill="#111"/><path d="M121 38l6 4-6 4z" fill="#c45b5b"/>`,
  ),
  "cheese.svg": svg(
    48,
    44,
    `<path d="M4 26L40 4q6 8 4 20L6 40z" fill="#ffd54a" stroke="#a87908" stroke-width="2.5" stroke-linejoin="round"/><path d="M4 26l40-4" stroke="#a87908" stroke-width="2.5"/><circle cx="18" cy="32" r="4" fill="#d99f16"/><circle cx="34" cy="28" r="3" fill="#d99f16"/><circle cx="32" cy="14" r="3" fill="#d99f16"/>`,
  ),
  "hole.svg": svg(
    96,
    96,
    `<circle cx="48" cy="48" r="46" fill="#8a5f3c"/><circle cx="48" cy="48" r="37" fill="#2a1c14"/><path d="M20 60q28 22 56 0" stroke="#4a3324" stroke-width="5" fill="none"/>`,
  ),
  "glow.svg": svg(
    140,
    140,
    `<circle cx="70" cy="70" r="60" fill="none" stroke="#ffe27a" stroke-width="10" opacity=".55"/><circle cx="70" cy="70" r="60" fill="none" stroke="#fff6c9" stroke-width="4"/>`,
  ),
};
const plain = game.sceneWith(pictures);
/** Also finds the sounds of a scene. */
const scene = (...parts) => {
  const text = plain(...parts);
  const sounds = [...text.matchAll(/ExtResource\("(\w+)_wav"\)/g)].map(
    ([, name]) =>
      `[ext_resource type="AudioStreamWAV" path="res://${name}.wav" id="${name}_wav"]`,
  );
  return sounds.length
    ? text.replace("\n\n", "\n\n" + sounds.join("\n") + "\n")
    : text;
};

// ---------- Scenes ----------
const size = (x, y, w, h) =>
  `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + w}.0\noffset_bottom = ${y + h}.0`;
const outline =
  "theme_override_colors/font_color = Color(1, 1, 1, 1)\ntheme_override_colors/font_outline_color = Color(0.2, 0.12, 0.08, 1)\ntheme_override_constants/outline_size = 10";
const label = (name, x, y, w, h, text, font = 28, more = "", parent = ".") =>
  node(
    name,
    "Label",
    [
      size(x, y, w, h),
      outline,
      `theme_override_font_sizes/font_size = ${font}`,
      `text = "${text}"`,
      more,
    ]
      .filter(Boolean)
      .join("\n"),
    parent,
  );
const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
const picture = (name, file, parent = ".", more = "") =>
  node(
    name,
    "Sprite2D",
    `texture = ExtResource("${file}")${more && "\n" + more}`,
    parent,
  );
const circle = (id, r) =>
  `[sub_resource type="CircleShape2D" id="${id}"]\nradius = ${r}.0`;
const place = (name, file, x, y, parent = ".", more = "") =>
  game.copy(name, file, x, y, parent) + (more && "\n" + more);
const wall = (name, angle, x, y) =>
  node(
    name,
    "CollisionShape2D",
    `${at(x, y)}\nrotation = ${((angle * Math.PI) / 180).toFixed(6)}\nshape = SubResource("edge")`,
    "Walls",
  );
const walls = [
  node("Walls", "StaticBody2D"),
  wall("Bottom", 0, 480, 520),
  wall("Left", 90, 20, 270),
  wall("Top", 180, 480, 20),
  wall("Right", 270, 940, 270),
];
const edge = '[sub_resource type="WorldBoundaryShape2D" id="edge"]';
const mouseScene = scene(
  [picture("Look", "mouse"), node("Shape", "CollisionShape2D", shape("body"))],
  [circle("body", 20)],
  `[node name="Mouse" type="CharacterBody2D"]\n${uses("mouse")}`,
);
const cheeseScene = (r = 30) =>
  scene(
    [
      picture("Look", "cheese"),
      node("Shape", "CollisionShape2D", shape("body")),
    ],
    [circle("body", r)],
    '[node name="Cheese" type="Area2D"]',
  );
const holeScene = (glow = false) =>
  scene(
    [
      ...(glow ? [picture("Glow", "glow", ".", "visible = false")] : []),
      picture("Look", "hole"),
      node("Shape", "CollisionShape2D", shape("body")),
    ],
    [circle("body", 34)],
    '[node name="Hole" type="Area2D"]',
  );
const catScene = ({ r = 34, sign = false, sleeps = false } = {}) =>
  scene(
    [
      picture("Look", "cat"),
      node("Shape", "CollisionShape2D", shape("body")),
      ...(sign
        ? [
            label(
              "Sign",
              -30,
              -112,
              60,
              70,
              "!",
              64,
              middle +
                "\nvisible = false\ntheme_override_colors/font_color = Color(1, 0.35, 0.25, 1)",
            ).replace(
              "theme_override_colors/font_color = Color(1, 1, 1, 1)\n",
              "",
            ),
          ]
        : []),
      ...(sleeps
        ? [
            label(
              "Zzz",
              -40,
              -96,
              90,
              50,
              "Zzz",
              38,
              middle + "\nvisible = false",
            ),
          ]
        : []),
    ],
    [circle("body", r)],
    `[node name="Cat" type="Area2D"]\n${uses("cat")}`,
  );

const CHEESES = [
  [250, 120],
  [480, 90],
  [720, 130],
  [820, 330],
  [560, 400],
];
const text = label("Text", 40, 30, 880, 44, "");
const base = ({
  cat = true,
  hole = true,
  more = [],
  dark = false,
  help,
} = {}) =>
  scene(
    [
      picture(
        "Room",
        "room",
        ".",
        "centered = false" +
          (dark ? "\nmodulate = Color(0.62, 0.62, 0.7, 1)" : ""),
      ),
      ...walls,
      ...(hole ? [place("Hole", "hole", 90, 450)] : []),
      node("Cheeses", "Node2D"),
      ...CHEESES.map(([x, y], i) =>
        place("Cheese" + (i ? i + 1 : ""), "cheese", x, y, "Cheeses"),
      ),
      ...(cat ? [place("Cat", "cat", 480, 235)] : []),
      place("Mouse", "mouse", 90, 450),
      ...more,
      text,
      ...(help ? [help] : []),
    ],
    [edge],
    `[node name="Main" type="Node2D"]\n${uses("main")}`,
  );
const player = (name, file, volume = 0) =>
  node(
    name,
    "AudioStreamPlayer",
    `stream = ExtResource("${file}_wav")${volume ? `\nvolume_db = ${volume}.0` : ""}`,
  );
const sounds = [player("Pick", "coin"), player("Ouch", "locked")];
const button = (name, x, words) =>
  node(
    name,
    "Button",
    `${size(x, 90, 330, 120)}\nfocus_mode = 0\ntheme_override_font_sizes/font_size = 28\ntext = "${words}"`,
    "Choice",
  );
const choice = (second) => [
  node(
    "Choice",
    "Control",
    `${size(120, 150, 720, 260)}\nprocess_mode = 3\nvisible = false`,
  ),
  label(
    "Question",
    0,
    10,
    720,
    50,
    "Choose one for the rest of the game",
    32,
    middle,
    "Choice",
  ),
  button("Fast", 10, "Fast paws\\nyou run faster"),
  button("Soft", 380, second),
];
const veil = (name, more = "") =>
  node(
    name,
    "ColorRect",
    `${size(0, 0, 960, 540)}\ncolor = Color(0.12, 0.08, 0.06, 0.85)\nvisible = false${more}`,
  );
const cards = [
  veil("Title", "\nprocess_mode = 3"),
  label("Name", 0, 150, 960, 100, "Cheese Run", 80, middle, "Title"),
  node(
    "Go",
    "Button",
    `${size(380, 300, 200, 80)}\ntheme_override_font_sizes/font_size = 36\ntext = "Play"`,
    "Title",
  ),
  veil("Card"),
  label("Result", 0, 130, 960, 200, "", 44, middle, "Card"),
  label("Again", 0, 370, 960, 50, "Press R to play again", 34, middle, "Card"),
];

// ---------- Scripts ----------
/** Changes a script, and complains when a place is not there exactly once. */
const change = (script, ...pairs) =>
  pairs.reduce((now, [from, to]) => {
    if (now.split(from).length !== 2) throw Error("Not once: " + from);
    return now.replace(from, () => to);
  }, script);
export const mouse = `extends CharacterBody2D

@export var speed := 240.0

func _physics_process(_delta):
	var way := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	velocity = way * speed
	if way:
		rotation = way.angle()
	move_and_slide()
`;
const heavy = change(
  mouse,
  ["240.0\n", "240.0\n@export var weight := 0.0\nvar carried := 0\n"],
  ["way * speed", "way * (speed - weight * carried)"],
);
const again = `
func _unhandled_key_input(event):
	if event.pressed and event.keycode == KEY_R:
		get_tree().reload_current_scene()
`;
export const toy = `extends Node2D
${again}`;
export const goal = `extends Node2D

var left := 0

func _ready():
	left = $Cheeses.get_child_count()
	for cheese in $Cheeses.get_children():
		cheese.body_entered.connect(_on_cheese_touched.bind(cheese))
	show_text()

func _on_cheese_touched(_body: Node2D, cheese: Area2D):
	cheese.queue_free()
	left -= 1
	show_text()

func show_text():
	$Text.text = "Find all cheese. Left: %d" % left
	if left == 0:
		$Text.text = "You did it! Press R"
${again}`;
export const patrol = `extends Area2D

@export var speed := 120.0
var side := 1.0

func _physics_process(delta):
	position.x += side * speed * delta
	if position.x < 120.0 or position.x > 840.0:
		side = signf(480.0 - position.x)
	$Look.rotation = 0.0 if side > 0.0 else PI
`;
export const danger = `${change(goal, [
  "	show_text()\n\nfunc _on_cheese",
  "	$Cat.body_entered.connect(_on_caught)\n	show_text()\n\nfunc _on_cheese",
])}
func _on_caught(_body: Node2D):
	get_tree().reload_current_scene.call_deferred()
`;
const bankStart = change(danger, [
  "	get_tree().reload_current_scene.call_deferred()\n",
  "	$Mouse.position = $Hole.position\n",
]);
export const bank = `extends Node2D

var left := 0
var carried := 0
var points := 0

func _ready():
	left = $Cheeses.get_child_count()
	for cheese in $Cheeses.get_children():
		cheese.body_entered.connect(_on_cheese_touched.bind(cheese))
	$Cat.body_entered.connect(_on_caught)
	$Hole.body_entered.connect(_on_hole_entered)
	show_text()

func _on_cheese_touched(_body: Node2D, cheese: Area2D):
	cheese.queue_free()
	left -= 1
	carried += 1
	show_text()

func _on_hole_entered(_body: Node2D):
	for i in carried:
		points += i + 1
	carried = 0
	show_text()

func _on_caught(_body: Node2D):
	carried = 0
	$Mouse.position = $Hole.position
	show_text()

func show_text():
	$Text.text = "Carried: %d   Points: %d" % [carried, points]
	if left == 0 and carried == 0:
		$Text.text = "%d of 15 points. Press R" % points
${again}`;
export const weighs = change(bank, [
  "func show_text():\n",
  "func show_text():\n	$Mouse.carried = carried\n",
]);
export const pops = change(
  weighs,
  [
    "	cheese.queue_free()\n",
    `	cheese.set_deferred("monitoring", false)
	$Pick.pitch_scale = 1.0 + 0.15 * carried
	$Pick.play()
	var tween := create_tween().set_parallel()
	tween.tween_property(cheese, "scale", Vector2(2, 2), 0.2)
	tween.tween_property(cheese, "modulate:a", 0.0, 0.2)
	tween.chain().tween_callback(cheese.queue_free)
`,
  ],
  [
    "	carried = 0\n	$Mouse.position",
    `	$Ouch.play()
	$Room.modulate = Color.SALMON
	create_tween().tween_property($Room, "modulate", Color.WHITE, 0.5)
	carried = 0
	$Mouse.position`,
  ],
);
export const jumps = `extends Area2D

@export var speed := 120.0
@export var sight := 190.0
var side := 1.0
var busy := false
@onready var home := position.y

func _physics_process(delta):
	if busy:
		return
	position.x += side * speed * delta
	if position.x < 120.0 or position.x > 840.0:
		side = signf(480.0 - position.x)
	$Look.rotation = 0.0 if side > 0.0 else PI
	if position.distance_to($"../Mouse".position) < sight:
		jump($"../Mouse".position)

func jump(place: Vector2):
	busy = true
	$Look.look_at(place)
	var tween := create_tween()
	tween.tween_property(self, "position", place, 0.2)
	tween.tween_interval(0.8)
	tween.tween_property(self, "position:y", home, 0.5)
	await tween.finished
	busy = false
`;
export const warns = change(jumps, [
  "	$Look.look_at(place)\n",
  `	$Look.look_at(place)
	$Sign.show()
	await get_tree().create_timer(0.5).timeout
	$Sign.hide()
`,
]);
const loop = "	for cheese in $Cheeses.get_children():\n";
export const random = change(pops, [
  loop,
  loop +
    "		cheese.position = Vector2(randf_range(60, 900), randf_range(90, 480))\n",
]);
export const PLACES = [
  [250, 120],
  [480, 90],
  [720, 130],
  [820, 330],
  [560, 400],
  [330, 390],
  [860, 110],
  [720, 440],
  [130, 200],
];
const list = (name, places) =>
  `const ${name} := [${places.map(([x, y]) => `Vector2(${x}, ${y})`).join(", ")}]\n`;
export const shuffled = change(
  random,
  ["extends Node2D\n\n", "extends Node2D\n\n" + list("PLACES", PLACES)],
  [loop, "	var places := PLACES.duplicate()\n	places.shuffle()\n" + loop],
  ["Vector2(randf_range(60, 900), randf_range(90, 480))", "places.pop_back()"],
);
export const measures = change(
  shuffled,
  [
    "var points := 0\n",
    "var points := 0\nvar caught := 0\nvar seconds := 0.0\n",
  ],
  ["	$Ouch.play()\n", "	caught += 1\n	$Ouch.play()\n"],
  [
    "func _on_cheese_touched",
    "func _process(delta):\n	seconds += delta\n\nfunc _on_cheese_touched",
  ],
  [
    '		$Text.text = "%d of 15 points. Press R" % points\n',
    `		$Text.text = "%d of 15 points. Press R" % points
		print("%d points, %d seconds, caught %d times" % [points, seconds, caught])
`,
  ],
);
const ends = change(measures, [
  `	if left == 0 and carried == 0:
		$Text.text = "%d of 15 points. Press R" % points
		print("%d points, %d seconds, caught %d times" % [points, seconds, caught])
`,
  `	if left == 0 and carried == 0:
		finish()

func finish():
	$Text.text = "%d of 15 points. Press R" % points
	print("%d points, %d seconds, caught %d times" % [points, seconds, caught])
`,
]);
export const levelsStart = ends;
export const levels = change(
  ends,
  ["const PLACES", "const SPEEDS := [90.0, 160.0, 110.0, 220.0]\nconst PLACES"],
  ["var points := 0\n", "static var points := 0\nstatic var level := 0\n"],
  ["	$Cat.body_entered", "	$Cat.speed = SPEEDS[level]\n	$Cat.body_entered"],
  [
    '	$Text.text = "Carried: %d   Points: %d" % [carried, points]\n',
    '	$Text.text = "Level %d   Carried: %d   Points: %d" % [level + 1, carried, points]\n',
  ],
  [
    'func finish():\n	$Text.text = "%d of 15 points. Press R" % points\n	print("%d points,',
    `func finish():
	left = -1
	print("Level %d: %d points,`,
  ],
  [
    "[points, seconds, caught])\n",
    `[level + 1, points, seconds, caught])
	if level == SPEEDS.size() - 1:
		$Text.text = "%d of 60 points. Press R" % points
		return
	level += 1
	$Text.text = "Well done! Level %d" % (level + 1)
	await get_tree().create_timer(1.5).timeout
	get_tree().reload_current_scene()
`,
  ],
  [
    "		get_tree().reload_current_scene()\n",
    "		level = 0\n		points = 0\n		get_tree().reload_current_scene()\n",
  ],
);
export const LESSON = [
  [230, 450],
  [370, 450],
  [510, 450],
  [650, 450],
  [790, 450],
];
export const teaches = change(
  levels,
  ["const PLACES", list("LESSON", LESSON) + "const PLACES"],
  [
    "	places.shuffle()\n",
    "	places.shuffle()\n	if level == 0:\n		places = LESSON.duplicate()\n		$Cat.queue_free()\n",
  ],
);
export const leads = change(
  teaches,
  [
    "	$Hole.body_entered",
    `	var tween := create_tween().set_loops()
	tween.tween_property($Hole/Glow, "scale", Vector2(1.3, 1.3), 0.4)
	tween.tween_property($Hole/Glow, "scale", Vector2(1, 1), 0.4)
	$Hole.body_entered`,
  ],
  [
    "	$Mouse.carried = carried\n",
    "	$Mouse.carried = carried\n	$Hole/Glow.visible = carried > 0\n",
  ],
  ['"modulate", Color.WHITE, 0.5', '"modulate", Color(0.62, 0.62, 0.7), 0.5'],
);
export const sleeps = change(
  warns,
  [
    "var side := 1.0\n",
    "@export var awake := 6.0\n@export var asleep := 0.0\nvar clock := 0.0\nvar side := 1.0\n",
  ],
  [
    "		return\n",
    `		return
	clock += delta
	$Zzz.visible = fmod(clock, awake + asleep) > awake
	if $Zzz.visible:
		return
`,
  ],
);
const offers = (second, level) =>
  change(
    leads,
    [
      "static var level := 0\n",
      `static var level := ${level}\nstatic var more_speed := 0.0\nstatic var less_sight := 0.0\n`,
    ],
    [
      "	$Cat.speed = SPEEDS[level]\n",
      `	$Cat.speed = SPEEDS[level]
	$Choice/Fast.pressed.connect(choose.bind(50.0, 0.0))
	$Choice/Soft.pressed.connect(choose.bind(${second}))
	if level == 1:
		$Choice.show()
		get_tree().paused = true
	apply()
`,
    ],
    [
      "func show_text():",
      `func choose(speed: float, sight: float):
	more_speed = speed
	less_sight = sight
	$Choice.hide()
	get_tree().paused = false
	apply()

func apply():
	$Mouse.speed = 240.0 + more_speed
	$Cat.sight = 190.0 - less_sight

func show_text():`,
    ],
    ["		level = 0\n", "		level = 0\n		more_speed = 0.0\n		less_sight = 0.0\n"],
  );
export const choiceOpen = offers("80.0, 80.0", 1);
export const choices = offers("0.0, 80.0", 0);
export const best = change(
  choices,
  ["const PLACES", 'const FILE := "user://best.cfg"\nconst PLACES'],
  [
    '		$Text.text = "%d of 60 points. Press R" % points\n		return\n',
    `		var file := ConfigFile.new()
		file.load(FILE)
		var record: int = file.get_value("best", "points", 0)
		$Text.text = "%d points: %s. Best: %d" % [points, medal(), maxi(points, record)]
		if points > record:
			file.set_value("best", "points", points)
			file.save(FILE)
		return
`,
  ],
  [
    "func _unhandled_key_input",
    `func medal() -> String:
	if points >= 45:
		return "gold"
	if points >= 30:
		return "silver"
	return "bronze"

func _unhandled_key_input`,
  ],
);
export const whole = change(
  best,
  [
    "static var level := 0\n",
    "static var level := 0\nstatic var started := false\n",
  ],
  [
    "	show_text()\n\nfunc _process",
    `	show_text()
	$Title/Go.pressed.connect(begin)
	if not started:
		$Title.show()
		$Title/Go.grab_focus()
		get_tree().paused = true

func begin():
	started = true
	$Title.hide()
	get_tree().paused = false

func _process`,
  ],
  [
    '		$Text.text = "%d points: %s. Best: %d" % [points, medal(), maxi(points, record)]\n',
    '		$Card/Result.text = "%d of 60 points\\nMedal: %s\\nBest: %d" % [points, medal(), maxi(points, record)]\n		$Card.show()\n',
  ],
);

// ---------- The files of each task ----------
const same = (files, start, end) => ({
  start: { ...files, ...start },
  end: { ...files, ...end },
});
/** Sets a value of a scene that was placed in the main scene. */
const set = (text, name, value) =>
  text.replace(
    new RegExp(`(\\[node name="${name}" parent="\\."[^\\n]*\\n[^\\n]*)`),
    `$1\n${value}`,
  );
const things = {
  "mouse.tscn": mouseScene,
  "cheese.tscn": cheeseScene(),
  "hole.tscn": holeScene(),
};
const wavs = { "coin.wav": 0, "locked.wav": 0 };
const loadable = { ...things, ...wavs, "mouse.gd": heavy };
const withWeight = (text) => set(text, "Mouse", "weight = 30.0");
const noisy = withWeight(base({ more: sounds }));
const hunting = { ...loadable, "cat.tscn": catScene({ sign: true }) };
const warned = { ...hunting, "cat.gd": warns, "main.tscn": noisy };
const lit = (more = [], extra) =>
  withWeight(base({ more: [...sounds, ...more], dark: true, ...extra }));
const night = {
  ...loadable,
  "hole.tscn": holeScene(true),
  "cat.tscn": catScene({ sign: true, sleeps: true }),
  "cat.gd": sleeps,
};
const rests = (text) => set(text, "Cat", "asleep = 3.0");
const help = label(
  "Help",
  40,
  80,
  880,
  120,
  "Use the arrow keys to move the mouse. Collect the cheese and bring it to the hole in the corner. The more you carry, the more it is worth, but you get slower. The cat jumps when it sees you!",
  22,
  "autowrap_mode = 3",
);
const chosen = (second) => rests(lit(choice(second)));

export const projects = {
  "1-s1": same(
    {
      "main.tscn": base({ cat: false, hole: false }),
      "mouse.tscn": mouseScene,
      "cheese.tscn": cheeseScene(),
      "mouse.gd": mouse,
    },
    { "main.gd": toy },
    { "main.gd": goal },
  ),
  "1-s2": same(
    {
      "mouse.tscn": mouseScene,
      "cheese.tscn": cheeseScene(),
      "mouse.gd": mouse,
      "cat.tscn": catScene(),
      "cat.gd": patrol,
    },
    { "main.tscn": base({ cat: false, hole: false }), "main.gd": goal },
    { "main.tscn": base({ hole: false }), "main.gd": danger },
  ),
  "2-s1": same(
    {
      ...things,
      "main.tscn": base(),
      "mouse.gd": mouse,
      "cat.tscn": catScene(),
      "cat.gd": patrol,
    },
    { "main.gd": bankStart },
    { "main.gd": bank },
  ),
  "2-s2": same(
    {
      ...things,
      "mouse.gd": heavy,
      "cat.tscn": catScene(),
      "cat.gd": patrol,
      "main.gd": weighs,
    },
    { "main.tscn": base() },
    { "main.tscn": withWeight(base()) },
  ),
  "3-s1": same(
    {
      ...loadable,
      "main.tscn": noisy,
      "cat.tscn": catScene(),
      "cat.gd": patrol,
    },
    { "main.gd": weighs },
    { "main.gd": pops },
  ),
  "3-s2": same(
    { ...hunting, "main.tscn": noisy, "main.gd": pops },
    { "cat.gd": jumps },
    { "cat.gd": warns },
  ),
  "4-s1": same(
    { ...warned, "main.gd": pops },
    {
      "cat.tscn": catScene({ r: 80, sign: true }),
      "cheese.tscn": cheeseScene(8),
    },
    {},
  ),
  "4-s2": same(warned, { "main.gd": random }, { "main.gd": shuffled }),
  "5-s1": same(warned, { "main.gd": shuffled }, { "main.gd": measures }),
  "5-s2": same(warned, { "main.gd": levelsStart }, { "main.gd": levels }),
  "6-s1": same(
    warned,
    {
      "main.tscn": withWeight(base({ more: sounds, help })),
      "main.gd": levels,
    },
    { "main.gd": teaches },
  ),
  "6-s2": same(
    { ...warned, "hole.tscn": holeScene(true) },
    { "main.gd": teaches },
    { "main.tscn": lit(), "main.gd": leads },
  ),
  "7-s1": same(
    { ...night, "main.gd": leads },
    { "main.tscn": lit(), "cat.gd": warns },
    { "main.tscn": rests(lit()) },
  ),
  "7-s2": same(
    night,
    {
      "main.tscn": chosen("Super paws\\nfaster and quieter"),
      "main.gd": choiceOpen,
    },
    {
      "main.tscn": chosen("Soft paws\\nthe cat sees less"),
      "main.gd": choices,
    },
  ),
  "8-s1": same(
    { ...night, "main.tscn": chosen("Soft paws\\nthe cat sees less") },
    { "main.gd": choices },
    { "main.gd": best },
  ),
  "8-s2": same(
    {
      ...night,
      "main.tscn": rests(
        lit([...choice("Soft paws\\nthe cat sees less"), ...cards]),
      ),
    },
    { "main.gd": best },
    { "main.gd": whole },
  ),
};
/** All files of a task, with the pictures that it needs from start to end. */
export function filesOf(task, when = "start") {
  const { start, end } = projects[task];
  const all = Object.values(start).concat(Object.values(end)).join("");
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(([name]) =>
        all.includes("res://" + name),
      ),
    ),
    ...Object.fromEntries(
      Object.entries({ start, end }[when]).map(([name, text]) => [
        name,
        text === 0 ? soundFile(name) : text,
      ]),
    ),
  };
}
export const renderer = () => "gl_compatibility";
