// The projects of the course Cutscenes in Godot: two robots, a yard and a falling star.
// The lessons, the videos and the downloads all use them.
import * as three from "./light-3d.mjs";
import { soundFile } from "./sounds.mjs";

const { node, thing, tree, turn, v } = three;
const kinds = {
  script: ["Script", "gd"],
  scene: ["PackedScene", "tscn"],
  wav: ["AudioStreamWAV", "wav"],
};
/** Builds a scene, and finds the scripts, scenes and sounds that it needs. */
const scene = (items, { own = [], root = "", type = "Node3D" } = {}) => {
  const text = three
    .scene(items, { own })
    .replace(
      '[node name="Main" type="Node3D"]',
      `[node name="${type === "Node3D" ? "Main" : "Robot"}" type="${type}"]${root && `\nscript = ExtResource("${root}_script")`}`,
    );
  const ids = [
    ...new Set(
      [...text.matchAll(/ExtResource\("(\w+)"\)/g)].map((match) => match[1]),
    ),
  ];
  return text.replace(
    "[gd_scene format=3]",
    [
      "[gd_scene format=3]",
      ...ids.map((id) => {
        const [, name, kind] = /^(\w+)_(script|scene|wav)$/.exec(id);
        const [resource, end] = kinds[kind];
        return `[ext_resource type="${resource}" path="res://${name}.${end}" id="${id}"]`;
      }),
    ].join("\n"),
  );
};

// ---------- The actors ----------
const inLook = (name, kind, size, at, look) =>
  thing(name, kind, size, at, look, { parent: "Look" });
/** A robot looks along +Z. Its body is a scene of its own. */
const actor = (look) =>
  scene(
    [
      node("Look", "Node3D"),
      inLook("Body", "box", [0.7, 0.8, 0.45], [0, 0.95, 0], look),
      inLook("Head", "box", [0.55, 0.42, 0.45], [0, 1.62, 0], "joint"),
      inLook("EyeLeft", "ball", [0.11], [-0.13, 1.65, 0.23], "eye"),
      inLook("EyeRight", "ball", [0.11], [0.13, 1.65, 0.23], "eye"),
      inLook("ArmLeft", "tube", [0.16, 0.75], [-0.47, 0.95, 0], "joint"),
      inLook("ArmRight", "tube", [0.16, 0.75], [0.47, 0.95, 0], "joint"),
      inLook("LegLeft", "tube", [0.2, 0.55], [-0.2, 0.28, 0], "dark"),
      inLook("LegRight", "tube", [0.2, 0.55], [0.2, 0.28, 0], "dark"),
      node("Shape", "CollisionShape3D", [
        "position = Vector3(0, 0.95, 0)",
        'shape = SubResource("body")',
      ]),
    ],
    {
      own: [
        '[sub_resource type="CapsuleShape3D" id="body"]\nradius = 0.4\nheight = 1.9',
      ],
      root: "robot",
      type: "CharacterBody3D",
    },
  );
export const robotEmpty = "extends CharacterBody3D\n";
export const robotWalks = `extends CharacterBody3D

const SPEED := 2.0

func walk_to(point: Vector3):
	var time := position.distance_to(point) / SPEED
	var tween := create_tween().set_parallel()
	tween.tween_property(self, "position", point, time)
	tween.tween_method(hop, 0.0, time * 3.0, time)
	await tween.finished

func hop(step: float):
	$Look.position.y = absf(sin(step * PI)) * 0.08
`;
export const robotTurns = robotWalks.replace(
  "	var time := position",
  "	await turn_to(point)\n	var time := position",
).concat(`
func turn_to(point: Vector3):
	var way := point - position
	var turn := angle_difference(rotation.y, atan2(way.x, way.z))
	var tween := create_tween()
	tween.tween_property(self, "rotation:y", rotation.y + turn, 0.4)
	await tween.finished
`);
export const robotPlays = robotTurns.replace(
  "const SPEED := 2.0\n",
  "const SPEED := 2.0\nvar playable := false\n",
).concat(`
func _physics_process(_delta):
	if not playable:
		return
	var way := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	velocity = Vector3(way.x, 0, way.y) * SPEED * 1.5
	move_and_slide()
	if way:
		rotation.y = atan2(way.x, way.y)
`);
const put = (name, file, at, y = 0) =>
  [
    `[node name="${name}" parent="." instance=ExtResource("${file}_scene")]`,
    `position = ${v(at)}`,
    ...(y ? [`rotation = ${turn([0, y, 0])}`] : []),
  ].join("\n");

// ---------- The yard ----------
const yard = [
  thing("Ground", "box", [60, 0.2, 60], [0, -0.1, 0], "grass"),
  thing("House", "box", [4, 2.8, 3.4], [-5.5, 1.4, -6], "wall"),
  thing("Roof", "box", [4.5, 0.35, 3.9], [-5.5, 2.95, -6], "roof"),
  thing("Door", "box", [0.9, 1.9, 0.1], [-4.6, 0.95, -4.28], "wood"),
  ...tree(1, 2.6, -5.5),
  ...tree(2, 5.6, -3.6),
  ...tree(3, 7.4, -7.5),
  ...tree(4, -9.5, -3.5),
];
const eye = (name, at, rot, fov = 50, more = []) =>
  node(name, "Camera3D", [
    `position = ${v(at)}`,
    `rotation = ${turn(rot)}`,
    `fov = ${fov}.0`,
    ...more,
  ]);
const now = ["current = true"];
const day = [three.sun(), three.world];
const sky = three.skyWorld();
/** A dark evening, so that a star can be seen. */
const evening = [
  node("Sun", "DirectionalLight3D", [
    `rotation = ${turn([-40, 50, 0])}`,
    "light_color = Color(0.5, 0.61, 1, 1)",
    "light_energy = 0.25",
    "shadow_enabled = true",
  ]),
  three.world,
];
const eveningSky = three.skyWorld(["background_energy_multiplier = 0.1"]);
const make = (nodes, { root = "", own = sky } = {}) =>
  scene([...yard, ...nodes], { root, own });
const wide = eye("Wide", [3.2, 2.1, 7.2], [-3, 24, 0], 50, now);

// ---------- 1 Cuts and shot sizes ----------
const wait = `
func wait(seconds: float):
	await get_tree().create_timer(seconds).timeout
`;
export const mainEmpty = "extends Node3D\n";
export const firstCut = `extends Node3D

func _ready():
	$Wide.make_current()
	await wait(2.0)
	$Close.make_current()
${wait}`;
export const threeShots = `extends Node3D

func _ready():
	$Wide.make_current()
	await wait(2.0)
	$Medium.make_current()
	await wait(1.5)
	$Close.make_current()
${wait}`;
const portrait = (name, z, fov, y = 1.55) =>
  eye(name, [0, y, z], [0, 0, 0], fov);
const looks = (done) =>
  make(
    [
      put("Bolt", "bolt", [0, 0, 0]),
      ...day,
      wide,
      ...(done === undefined
        ? [portrait("Close", 2, 40)]
        : [
            ...(done ? [portrait("Medium", 3.4, 40, 1.35)] : []),
            portrait("Close", 2, done ? 26 : 75, 1.6),
          ]),
    ],
    { root: done === undefined ? "" : "main" },
  );

// ---------- 2 Moving the camera ----------
export const dollyPlain = `extends Node3D

func _ready():
	var tween := create_tween()
	tween.tween_property($Camera, "position", Vector3(0, 1.6, 2.4), 3.0)
`;
export const dolly = dollyPlain.replace(
  "create_tween()\n",
  "create_tween().set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)\n",
);
export const patrol = `extends CharacterBody3D
# Walks from side to side.
var time := 0.0

func _process(delta):
	time += delta
	var before := position.x
	position.x = pingpong(time * 2.5, 7.0) - 3.5
	rotation.y = PI / 2 * signf(position.x - before)
	$Look.position.y = absf(sin(time * 9.0)) * 0.08
`;
export const cameraEmpty = "extends Camera3D\n";
export const looksAt = `extends Camera3D

func _process(_delta):
	look_at($"../Bolt".position + Vector3.UP * 1.2)
`;
export const looksSoftly = `extends Camera3D

var seen := Vector3.UP

func _process(delta):
	var goal: Vector3 = $"../Bolt".position + Vector3.UP * 1.2
	seen = seen.lerp(goal, 1.0 - exp(-2.5 * delta))
	look_at(seen)
`;

// ---------- 3 The AnimationPlayer ----------
const track = (n, path, times, values, update = 0) =>
  `
tracks/${n}/type = "value"
tracks/${n}/imported = false
tracks/${n}/enabled = true
tracks/${n}/path = NodePath("${path}")
tracks/${n}/interp = 1
tracks/${n}/loop_wrap = true
tracks/${n}/keys = {
"times": PackedFloat32Array(${times.join(", ")}),
"transitions": PackedFloat32Array(${times.map(() => 1).join(", ")}),
"update": ${update},
"values": [${values.join(", ")}]
}`;
const flight = track(
  0,
  "Camera:position",
  [0, 4],
  [v([-4, 1.2, 6]), v([1.5, 1.6, 3.4])],
);
const cutTrack = track(1, "Close:current", [0, 3], [false, true], 1);
const animation = (tracks) => [
  `[sub_resource type="Animation" id="scene"]\nresource_name = "scene"\nlength = 5.0${tracks}`,
  '[sub_resource type="AnimationLibrary" id="moves"]\n_data = {\n"scene": SubResource("scene")\n}',
];
const keyed = (tracks) =>
  make(
    [
      put("Bolt", "bolt", [0, 0, 0]),
      ...day,
      eye("Camera", [-4, 1.2, 6], [2, 0, 0], 50, now),
      portrait("Close", 2, 30, 1.6),
      node("Moves", "AnimationPlayer", [
        'libraries = {\n"": SubResource("moves")\n}',
        'autoplay = "scene"',
      ]),
    ],
    { own: [...sky, ...animation(tracks)] },
  );

// ---------- 4 Actors ----------
export const arrive = `extends Node3D

func _ready():
	await $Bolt.walk_to($Mark.position)
	$Close.make_current()
`;
export const together = `extends Node3D

func _ready():
	$Bolt.walk_to($Mark.position)
	await wait(1.2)
	await $Rust.turn_to($Mark.position)
	await wait(1.0)
	await $Bolt.turn_to($Rust.position)
${wait}`;
const mark = node("Mark", "Marker3D", ["position = Vector3(0, 0, 0)"]);
const walking = (script) =>
  make(
    [
      put("Bolt", "bolt", [-4.5, 0, -1.5], 90),
      mark,
      ...day,
      wide,
      eye("Close", [1.9, 1.6, 0.63], [0, 71.6, 0], 30),
    ],
    { root: script },
  );
const meeting = (script) =>
  make(
    [
      put("Bolt", "bolt", [-4.5, 0, -1.5]),
      put("Rust", "rust", [2, 0, -0.6], 150),
      mark,
      ...day,
      eye("Wide", [0.4, 1.9, 6.6], [-5, 0, 0], 50, now),
    ],
    { root: script },
  );

// ---------- 5 Talking ----------
const label = (name, props, parent) =>
  node(
    name,
    "Label",
    [
      ...props,
      "theme_override_constants/outline_size = 6",
      "theme_override_colors/font_outline_color = Color(0, 0, 0, 1)",
    ],
    parent,
  );
const rect = (name, y, h, alpha = 1) =>
  node(
    name,
    "ColorRect",
    [
      `offset_top = ${y}.0`,
      "offset_right = 960.0",
      `offset_bottom = ${y + h}.0`,
      "mouse_filter = 2",
      `color = Color(0, 0, 0, ${alpha})`,
    ],
    "Screen",
  );
const speech = [
  node(
    "Speech",
    "ColorRect",
    [
      "visible = false",
      "offset_left = 130.0",
      "offset_top = 370.0",
      "offset_right = 830.0",
      "offset_bottom = 460.0",
      "color = Color(0.05, 0.07, 0.12, 0.8)",
    ],
    "Screen",
  ),
  label(
    "Name",
    [
      "offset_left = 20.0",
      "offset_top = 8.0",
      "offset_right = 300.0",
      "offset_bottom = 36.0",
      "theme_override_colors/font_color = Color(1, 0.8, 0.4, 1)",
      "theme_override_font_sizes/font_size = 20",
      'text = "Rust"',
    ],
    "Screen/Speech",
  ),
  label(
    "Text",
    [
      "offset_left = 20.0",
      "offset_top = 38.0",
      "offset_right = 680.0",
      "offset_bottom = 82.0",
      "theme_override_font_sizes/font_size = 26",
      'text = "Text"',
    ],
    "Screen/Speech",
  ),
];
const screen = node("Screen", "CanvasLayer");
const say = `
func say(who: String, text: String):
	$Screen/Speech.show()
	$Screen/Speech/Name.text = who
	$Screen/Speech/Text.text = text
	$Screen/Speech/Text.visible_ratio = 0.0
	var tween := create_tween()
	tween.tween_property($Screen/Speech/Text, "visible_ratio", 1.0, text.length() * 0.04)
	await tween.finished
	await wait(1.2)
	$Screen/Speech.hide()
`;
export const talkEmpty = `${mainEmpty}${wait}`;
export const talk = `extends Node3D

func _ready():
	await say("Rust", "Did you see that light?")
	await say("Bolt", "Which light?")
${wait}${say}`;
export const talkLong = `extends Node3D

func _ready():
	await say("Rust", "Did you see that light?")
	await say("Bolt", "Which light?")
	await say("Rust", "Behind the trees. It came down slowly.")
	await say("Bolt", "Then let us go and look.")
${wait}${say}`;
export const talkCuts = talkLong.replace(
  "	$Screen/Speech.show()\n",
  '	get_node("On" + who).make_current()\n	$Screen/Speech.show()\n',
);
const pair = [
  put("Bolt", "bolt", [-1.1, 0, 0], 90),
  put("Rust", "rust", [1.1, 0, 0], -90),
];
const front = (name, more = []) =>
  eye(name, [0, 1.7, 5.4], [-3, 0, 0], 45, more);
const dialogue = (script, cameras = []) =>
  make([...pair, ...day, front("Wide", now), ...cameras, screen, ...speech], {
    root: script,
  });
const onBolt = eye("OnBolt", [1.9, 1.75, 1.3], [-4, 66.5, 0], 40);
const onRust = (right) =>
  eye(
    "OnRust",
    [-1.9, 1.75, right ? 1.3 : -1.3],
    [-4, right ? -66.5 : -113.5, 0],
    40,
  );

// ---------- 6 Mood ----------
const bars = `
func bars(on: bool):
	var tween := create_tween().set_parallel().set_trans(Tween.TRANS_SINE)
	tween.tween_property($Screen/Top, "position:y", 0.0 if on else -70.0, 0.6)
	tween.tween_property($Screen/Bottom, "position:y", 470.0 if on else 540.0, 0.6)
	await tween.finished
`;
const fade = `
func fade(alpha: float):
	var tween := create_tween()
	tween.tween_property($Screen/Black, "color:a", alpha, 0.8)
	await tween.finished
`;
export const curtain = `extends Node3D

func _ready():
	await wait(0.5)
	await fade(0.0)
	await bars(true)
	await wait(2.0)
	await bars(false)
	await fade(1.0)
${wait}${fade}${bars}`;
export const nightEmpty = `extends Node3D

func _ready():
	await wait(1.0)
	await night()
${wait}
func night():
	pass
`;
export const night = nightEmpty.replace(
  "	pass\n",
  `	var tween := create_tween().set_parallel()
	tween.tween_property($Sun, "light_energy", 0.25, 3.0)
	tween.tween_property($Sun, "light_color", Color("7f9cff"), 3.0)
	tween.tween_property($World.environment, "background_energy_multiplier", 0.1, 3.0)
	await tween.finished
	await wait(0.5)
	$Lamp.show()
`,
);
const lamp = (shown) =>
  node("Lamp", "OmniLight3D", [
    ...(shown ? [] : ["visible = false"]),
    "position = Vector3(-3.4, 2.3, -3.4)",
    "light_color = Color(1, 0.77, 0.42, 1)",
    "light_energy = 5.0",
    "omni_range = 9.0",
  ]);
const covers = (alpha) => [
  rect("Black", 0, 540, alpha),
  rect("Top", -70, 70),
  rect("Bottom", 540, 70),
];

// ---------- 7 The star ----------
const star = [
  node("Star", "Node3D", ["visible = false", "position = Vector3(5, 9, -16)"]),
  thing("Glow", "ball", [0.5], [0, 0, 0], "bulb", { parent: "Star" }),
  node(
    "Light",
    "OmniLight3D",
    [
      "light_color = Color(1, 0.77, 0.42, 1)",
      "light_energy = 3.0",
      "omni_range = 9.0",
    ],
    "Star",
  ),
];
const sounds = ["fall", "boom"].map((name) =>
  node(name[0].toUpperCase() + name.slice(1), "AudioStreamPlayer", [
    `stream = ExtResource("${name}_wav")`,
  ]),
);
const starBegins = `
func star():
	$Star.show()
	var tween := create_tween().set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tween.tween_property($Star, "position", Vector3(0, 0.3, -3), 1.6)
	await tween.finished
`;
const flash = `	$Boom.play()
	$Star/Light.light_energy = 16.0
	create_tween().tween_property($Star/Light, "light_energy", 3.0, 1.0)
`;
const starSounds =
  starBegins.replace("$Star.show()\n", "$Star.show()\n	$Fall.play()\n") + flash;
export const starSilent = `extends Node3D

func _ready():
	await wait(1.0)
	await star()
${wait}${starBegins}`;
export const starLoud = `extends Node3D

func _ready():
	await wait(1.0)
	await star()
${wait}${starSounds}`;
const shake = `
func shake(strength: float):
	var camera := get_viewport().get_camera_3d()
	while strength > 0.01:
		camera.h_offset = randf_range(-strength, strength)
		camera.v_offset = randf_range(-strength, strength)
		strength *= 0.92
		await get_tree().physics_frame
	camera.h_offset = 0.0
	camera.v_offset = 0.0
`;
const slow = `
func slow():
	Engine.time_scale = 0.2
	await get_tree().create_timer(0.6, true, false, true).timeout
	Engine.time_scale = 1.0
`;
const heavyStar = `${starSounds}	shake(0.4)
	slow()
`;
export const starHeavy = `extends Node3D

func _ready():
	await wait(1.0)
	await star()
${wait}${heavyStar}${shake}${slow}`;
const falling = make(
  [
    put("Bolt", "bolt", [-1.6, 0, -0.6], 160),
    put("Rust", "rust", [1.6, 0, -0.6], 200),
    ...evening,
    ...star,
    eye("Camera", [0, 1.9, 6], [-3, 0, 0], 50, now),
    ...sounds,
  ],
  { root: "main", own: eveningSky },
);

// ---------- 8 In the game ----------
export const story = `
func scene():
	$Bolt.walk_to($Mark.position)
	await $Rust.turn_to($Mark.position)
	await say("Rust", "Did you see that light?")
	await say("Bolt", "Which light?")
	$Sky.make_current()
	await star()
	await wait(1.5)
	$OnBolt.make_current()
	await say("Bolt", "Oh. That light.")
`;
const tools = `${wait}${say}${bars}${fade}${heavyStar}${shake}${slow}`;
export const gameEmpty = `extends Node3D

func _ready():
	pass
${story}${tools}`;
export const gameStarts = `extends Node3D

func _ready():
	$Bolt.playable = true
	$Gate.body_entered.connect(_on_gate_entered, CONNECT_ONE_SHOT)

func _on_gate_entered(_body):
	$Bolt.playable = false
	await bars(true)
	await scene()
	$Play.make_current()
	await bars(false)
	$Bolt.playable = true
${story}${tools}`;
export const gameSkips = gameStarts
  .replace(
    "extends Node3D\n",
    "extends Node3D\n\nvar running := false\nvar skipping := false\n",
  )
  .replace(
    "	$Play.make_current()\n	await bars(false)\n",
    `	running = false
	$Play.make_current()
	Engine.time_scale = 1.0
	AudioServer.set_bus_mute(0, false)
	await fade(0.0)
	await bars(false)
`,
  )
  .replace(
    "	$Bolt.playable = false\n",
    "	$Bolt.playable = false\n	running = true\n",
  )
  .replace(
    "\nfunc scene():",
    `
func _unhandled_key_input(event):
	if running and event.is_action_pressed("ui_cancel"):
		skip()

func skip():
	skipping = true
	$Screen/Black.color.a = 1.0
	Engine.time_scale = 30.0
	AudioServer.set_bus_mute(0, true)

func scene():`,
  )
  .replace("func slow():\n", "func slow():\n	if skipping:\n		return\n")
  .replace(
    "timeout\n	Engine.time_scale = 1.0\n",
    "timeout\n	if not skipping:\n		Engine.time_scale = 1.0\n",
  );
const gate = [
  node("Gate", "Area3D", ["position = Vector3(-2.6, 1, 0)"]),
  node("Shape", "CollisionShape3D", ['shape = SubResource("gate")'], "Gate"),
];
const adventure = make(
  [
    put("Bolt", "bolt", [-6.5, 0, 0.6], 90),
    put("Rust", "rust", [1.6, 0, -0.6], 200),
    mark.replace("Vector3(0, 0, 0)", "Vector3(-0.8, 0, 0.2)"),
    ...evening,
    ...star,
    lamp(true),
    ...gate,
    eye("Play", [-1.5, 3.4, 8.5], [-15, 0, 0], 50, now),
    eye("OnBolt", [1.2, 1.7, 1.7], [-3, 53, 0], 35),
    eye("Sky", [0.2, 1.3, 5], [6, 0, 0], 60),
    ...sounds,
    screen,
    ...covers(0),
    ...speech,
    label(
      "Hint",
      [
        "offset_left = 780.0",
        "offset_top = 500.0",
        "offset_right = 940.0",
        "offset_bottom = 530.0",
        "theme_override_font_sizes/font_size = 18",
        'text = "Esc: skip"',
        "horizontal_alignment = 2",
      ],
      "Screen/Bottom",
    )
      .replace("offset_top = 500.0", "offset_top = 24.0")
      .replace("offset_bottom = 530.0", "offset_bottom = 52.0"),
  ],
  {
    root: "main",
    own: [
      ...eveningSky,
      '[sub_resource type="BoxShape3D" id="gate"]\nsize = Vector3(0.6, 2, 8)',
    ],
  },
);

// ---------- The projects ----------
const cast = (robot, rust = true) => ({
  "bolt.tscn": actor("robot"),
  ...(rust ? { "rust.tscn": actor("rust") } : {}),
  "robot.gd": robot,
});
const alone = (robot) => cast(robot, false);
const loud = { "fall.wav": 0, "boom.wav": 0 };
const walker = actor("robot").replaceAll("robot.gd", "patrol.gd");
export const projects = {
  "1-s1": {
    start: { ...alone(robotEmpty), "main.tscn": looks() },
    end: {
      ...alone(robotEmpty),
      "main.tscn": looks(),
      "main.gd": firstCut,
    },
  },
  "1-s2": {
    start: {
      ...alone(robotEmpty),
      "main.tscn": looks(false),
      "main.gd": firstCut,
    },
    end: {
      ...alone(robotEmpty),
      "main.tscn": looks(true),
      "main.gd": threeShots,
    },
  },
  "2-s1": {
    start: {
      ...alone(robotEmpty),
      "main.tscn": make([
        put("Bolt", "bolt", [0, 0, 0]),
        ...day,
        eye("Camera", [0, 1.6, 7.5], [0, 0, 0], 50, now),
      ]),
    },
    end: {},
  },
  "2-s2": {
    start: {
      "bolt.tscn": walker,
      "patrol.gd": patrol,
      "main.tscn": make([
        put("Bolt", "bolt", [0, 0, 0]),
        ...day,
        eye("Camera", [0, 1.6, 5], [0, 0, 0], 40, now),
      ]),
    },
    end: {},
  },
  "3-s1": {
    start: { ...alone(robotEmpty), "main.tscn": keyed("") },
    end: { ...alone(robotEmpty), "main.tscn": keyed(flight) },
  },
  "3-s2": {
    start: { ...alone(robotEmpty), "main.tscn": keyed(flight) },
    end: { ...alone(robotEmpty), "main.tscn": keyed(flight + cutTrack) },
  },
  "4-s1": {
    start: {
      ...alone(robotEmpty),
      "main.tscn": walking("main"),
      "main.gd": mainEmpty,
    },
    end: {
      ...alone(robotWalks),
      "main.tscn": walking("main"),
      "main.gd": arrive,
    },
  },
  "4-s2": {
    start: {
      ...cast(robotWalks),
      "main.tscn": meeting("main"),
      "main.gd": talkEmpty,
    },
    end: {
      ...cast(robotTurns),
      "main.tscn": meeting("main"),
      "main.gd": together,
    },
  },
  "5-s1": {
    start: {
      ...cast(robotTurns),
      "main.tscn": dialogue("main"),
      "main.gd": talkEmpty,
    },
    end: {
      ...cast(robotTurns),
      "main.tscn": dialogue("main"),
      "main.gd": talk,
    },
  },
  "5-s2": {
    start: {
      ...cast(robotTurns),
      "main.tscn": dialogue("main", [onBolt, onRust(false)]),
      "main.gd": talkLong,
    },
    end: {
      ...cast(robotTurns),
      "main.tscn": dialogue("main", [onBolt, onRust(true)]),
      "main.gd": talkCuts,
    },
  },
  "6-s1": {
    start: {
      ...cast(robotTurns),
      "main.tscn": make(
        [...pair, ...day, front("Wide", now), screen, ...covers(1)],
        { root: "main" },
      ),
      "main.gd": talkEmpty,
    },
    end: {},
  },
  "6-s2": {
    start: {
      ...cast(robotTurns),
      "main.tscn": make(
        [
          ...pair,
          ...day,
          lamp(false),
          eye("Wide", [1, 1.9, 6.5], [-4, 12, 0], 55, now),
        ],
        { root: "main" },
      ),
      "main.gd": nightEmpty,
    },
    end: {},
  },
  "7-s1": {
    start: {
      ...cast(robotTurns),
      ...loud,
      "main.tscn": falling,
      "main.gd": starSilent,
    },
    end: {
      ...cast(robotTurns),
      ...loud,
      "main.tscn": falling,
      "main.gd": starLoud,
    },
  },
  "7-s2": {
    start: {
      ...cast(robotTurns),
      ...loud,
      "main.tscn": falling,
      "main.gd": starLoud,
    },
    end: {
      ...cast(robotTurns),
      ...loud,
      "main.tscn": falling,
      "main.gd": starHeavy,
    },
  },
  "8-s1": {
    start: {
      ...cast(robotTurns),
      ...loud,
      "main.tscn": adventure,
      "main.gd": gameEmpty,
    },
    end: {
      ...cast(robotPlays),
      ...loud,
      "main.tscn": adventure,
      "main.gd": gameStarts,
    },
  },
  "8-s2": {
    start: {
      ...cast(robotPlays),
      ...loud,
      "main.tscn": adventure,
      "main.gd": gameStarts,
    },
    end: {
      ...cast(robotPlays),
      ...loud,
      "main.tscn": adventure,
      "main.gd": gameSkips,
    },
  },
};
/** Tasks that only change or add scripts. */
for (const [task, scripts, attached] of [
  ["1-s1", { "main.gd": firstCut }, "main"],
  ["2-s1", { "main.gd": dolly }, "main"],
  ["2-s2", { "camera.gd": looksSoftly }],
  ["6-s1", { "main.gd": curtain }],
  ["6-s2", { "main.gd": night }],
]) {
  const { start } = projects[task];
  const main = start["main.tscn"];
  const withScript = (id, found) =>
    main
      .replace(
        "[gd_scene format=3]",
        `[gd_scene format=3]\n[ext_resource type="Script" path="res://${id}.gd" id="${id}_script"]`,
      )
      .replace(
        found,
        (text) => `${text}\nscript = ExtResource("${id}_script")`,
      );
  projects[task].end = {
    ...start,
    "main.tscn": attached
      ? withScript("main", '[node name="Main" type="Node3D"]')
      : task === "2-s2"
        ? withScript(
            "camera",
            '[node name="Camera" type="Camera3D" parent="."]',
          )
        : main,
    ...scripts,
  };
}
/** All files of a task. A sound is named with 0. */
export const filesOf = (task, when = "start") =>
  Object.fromEntries(
    Object.entries(projects[task][when]).map(([name, text]) => [
      name,
      text === 0 ? soundFile(name) : text,
    ]),
  );
export const renderer = () => "gl_compatibility";
