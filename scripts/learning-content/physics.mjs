// The projects of the course Physics in Godot: a yard with crates, balls and a cannon.
// The lessons, the videos and the downloads all use them.
import * as fight from "./hitboxes.mjs";
import * as game from "./first-game.mjs";

const { at, box, look, node, shape, svg, uses } = fight;
const { copy, ground, sky } = game;
export const pictures = {
  "ground.svg": fight.pictures["ground.svg"],
  "hero.svg": fight.pictures["hero.svg"],
  "slime.svg": fight.pictures["slime.svg"],
  "crate.svg": svg(
    64,
    64,
    `<path d="M0 0h64v64H0z" fill="#7a4e24"/><path d="M4 4h56v56H4z" fill="#b57f45"/><path d="M4 22h56M4 42h56" stroke="#7a4e24" stroke-width="3"/><path d="M6 10l48 48" stroke="#8c5c2c" stroke-width="8"/>`,
  ),
  "safe.svg": svg(
    64,
    64,
    `<rect width="64" height="64" rx="6" fill="#3d4654"/><rect x="6" y="6" width="52" height="52" rx="4" fill="#5b6779"/><circle cx="32" cy="32" r="13" fill="#3d4654"/><path d="M32 22v20M22 32h20" stroke="#c9d2de" stroke-width="4"/>`,
  ),
  "balloon.svg": svg(
    48,
    80,
    `<path d="M24 58q-6 10 0 22" stroke="#555" stroke-width="2" fill="none"/><ellipse cx="24" cy="28" rx="23" ry="28" fill="#d9534f"/><path d="M18 60l6-6 6 6z" fill="#a83a37"/><ellipse cx="16" cy="18" rx="5" ry="8" fill="#f0a19e"/>`,
  ),
  "parcel.svg": svg(
    80,
    96,
    `<path d="M0 30Q4 0 40 0t40 30q-10-8-20 0-10-8-20 0-10-8-20 0-10-8-20 0z" fill="#4f8fcf"/><path d="M1 30l25 34M79 30L54 64M40 30v34" stroke="#555" stroke-width="2"/><path d="M22 62h36v34H22z" fill="#d9a55c"/><path d="M22 76h36M40 62v34" stroke="#a83a37" stroke-width="4"/>`,
  ),
  "ball.svg": svg(
    48,
    48,
    `<circle cx="24" cy="24" r="24" fill="#a83a37"/><circle cx="24" cy="24" r="20" fill="#d9534f"/><path d="M5 24h38" stroke="#fff" stroke-width="5"/>`,
  ),
  "iron.svg": svg(
    80,
    80,
    `<circle cx="40" cy="40" r="40" fill="#2f3742"/><circle cx="40" cy="40" r="35" fill="#465262"/><circle cx="28" cy="26" r="8" fill="#7c8a9c"/>`,
  ),
  "ice.svg": svg(
    64,
    64,
    `<path d="M0 0h64v64H0z" fill="#9fd8ee"/><path d="M5 5h54v54H5z" fill="#c9edf8"/><path d="M12 40L40 12M22 50L52 20" stroke="#fff" stroke-width="5"/>`,
  ),
  "rubber.svg": svg(
    64,
    64,
    `<path d="M0 0h64v64H0z" fill="#2b2b30"/><path d="M5 5h54v54H5z" fill="#4a4a52"/><path d="M5 18h54M5 32h54M5 46h54" stroke="#2b2b30" stroke-width="5"/>`,
  ),
  "ramp.svg": svg(
    560,
    24,
    `<path d="M0 0h560v24H0z" fill="#6b5238"/><path d="M0 0h560v7H0z" fill="#8f7351"/>`,
  ),
  "rocket.svg": svg(
    48,
    104,
    `<path d="M24 0q18 22 16 60v24H8V60Q6 22 24 0z" fill="#dfe6ee"/><path d="M24 0q10 12 14 30H10Q14 12 24 0z" fill="#d9534f"/><circle cx="24" cy="46" r="8" fill="#4f8fcf"/><path d="M8 62L0 92h8zM40 62l8 30h-8z" fill="#a83a37"/><path d="M14 84h20v12H14z" fill="#465262"/>`,
  ),
  "flame.svg": svg(
    24,
    44,
    `<path d="M2 0h20q4 22-10 44Q-2 22 2 0z" fill="#f59a23"/><path d="M7 0h10q2 14-5 26Q5 14 7 0z" fill="#ffe27a"/>`,
  ),
  "vase.svg": svg(
    48,
    64,
    `<path d="M14 0h20v8q0 6 6 14 8 10 8 20 0 12-12 22H12Q0 54 0 42q0-10 8-20 6-8 6-14z" fill="#3f7fbf"/><path d="M4 34h40v10H4z" fill="#ffe27a"/><path d="M12 0h24v5H12z" fill="#2f5f90"/>`,
  ),
  "shard.svg": svg(24, 24, `<path d="M2 4l20-4-6 24z" fill="#3f7fbf"/>`),
  "plank.svg": svg(
    56,
    14,
    `<path d="M0 0h56v14H0z" fill="#7a4e24"/><path d="M1 2h54v8H1z" fill="#b57f45"/>`,
  ),
  "post.svg": svg(
    240,
    200,
    `<path d="M0 0h240v200H0z" fill="#6c7686"/><path d="M0 0h240v12H0z" fill="#8f9aab"/><path d="M0 60h240M0 110h240M0 160h240M60 12v48M180 12v48M120 60v50M60 110v50M180 110v50" stroke="#59616f" stroke-width="3"/>`,
  ),
  "fan.svg": svg(
    128,
    24,
    `<path d="M0 0h128v24H0z" fill="#465262"/><path d="M8 6h112v6H8z" fill="#c9d2de"/><path d="M58 3h12v12H58z" fill="#2f3742"/>`,
  ),
  "cannon.svg": svg(
    96,
    40,
    `<path d="M0 6q0-6 8-6l88 6v28L8 40q-8 0-8-6z" fill="#3d4654"/><path d="M84 3h12v34H84z" fill="#5b6779"/><circle cx="20" cy="20" r="7" fill="#7c8a9c"/>`,
  ),
};
const scene = game.sceneWith(pictures);

// ---------- Small helpers for scenes ----------
const circle = (id, r) =>
  `[sub_resource type="CircleShape2D" id="${id}"]\nradius = ${r}.0`;
const capsule = (id, r, h) =>
  `[sub_resource type="CapsuleShape2D" id="${id}"]\nradius = ${r}.0\nheight = ${h}.0`;
const label = (name, x, y, text, size = 28) =>
  node(
    name,
    "Label",
    `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + 400}.0\noffset_bottom = ${y + 40}.0\ntheme_override_colors/font_color = Color(0.1, 0.1, 0.15, 1)\ntheme_override_font_sizes/font_size = ${size}\ntext = "${text}"`,
  );
const shapes = {
  ground_box: box("ground_box", 960, 100),
  crate_box: box("crate_box", 64, 64),
  balloon_round: capsule("balloon_round", 23, 56),
  parcel_box: box("parcel_box", 36, 34),
  ball_round: circle("ball_round", 24),
  iron_round: circle("iron_round", 40),
  ramp_box: box("ramp_box", 560, 24),
  rocket_box: box("rocket_box", 32, 96),
  vase_box: box("vase_box", 40, 64),
  shard_box: box("shard_box", 16, 16),
  plank_box: box("plank_box", 54, 14),
  post_box: box("post_box", 240, 200),
  fan_box: box("fan_box", 128, 24),
  wind_box: box("wind_box", 128, 340),
  wall_box: box("wall_box", 8, 200),
  body: capsule("body", 20, 92),
  slime_box: box("slime_box", 60, 48),
};
/** Joins the nodes, and adds the shapes that they use. */
const make = (nodes, { root, more = [] } = {}) => {
  const text = nodes.join("\n");
  return scene(
    nodes,
    [
      ...Object.entries(shapes)
        .filter(([id]) => text.includes(`SubResource("${id}")`))
        .map(([, own]) => own),
      ...more,
    ],
    root,
  );
};
/** A thing that falls: its picture, its shape, and its settings. */
const body = (name, picture, form, x, y, props = "", type = "RigidBody2D") => [
  node(name, type, [at(x, y), props].filter(Boolean).join("\n")),
  look(picture, name),
  node("Shape", "CollisionShape2D", shape(form), name),
];
const crate = (name, x, y, props) =>
  body(name, "crate", "crate_box", x, y, props);
const own = (picture, form, name, props = "") =>
  make([look(picture, "."), node("Shape", "CollisionShape2D", shape(form))], {
    root: `[node name="${name}" type="RigidBody2D"]${props && "\n" + props}`,
  });
const yard = [sky(960), ...ground(960)];
const material = (id, props) =>
  `[sub_resource type="PhysicsMaterial" id="${id}"]\n${props}`;
const made = (id) => `physics_material_override = SubResource("${id}")`;
/** The first node gets a script. */
const mainWith = (id) => `[node name="Main" type="Node2D"]\n${uses(id)}`;

// ---------- 1 Falling ----------
export const pile = [
  [480, 390],
  [500, 260],
  [460, 130],
];
const heavy = (done) => [
  ...yard,
  ...body("Safe", "safe", "crate_box", 180, 100, done ? "mass = 50.0" : ""),
  ...crate("Crate", 380, 100),
  ...body(
    "Parcel",
    "parcel",
    "parcel_box",
    580,
    100,
    done ? "linear_damp = 5.0" : "",
  ).map((text) =>
    text.replace(
      shape("parcel_box"),
      `position = Vector2(0, 31)\n${shape("parcel_box")}`,
    ),
  ),
  ...body(
    "Balloon",
    "balloon",
    "balloon_round",
    780,
    300,
    done ? "gravity_scale = -0.1" : "",
  ).map((text) =>
    text.replace(
      shape("balloon_round"),
      `position = Vector2(0, -12)\n${shape("balloon_round")}`,
    ),
  ),
];

// ---------- 2 Bounce and friction ----------
const bounce = (value) =>
  make(
    [
      ...yard,
      ...body("Ball", "ball", "ball_round", 320, 100),
      ...body(
        "Rubber",
        "ball",
        "ball_round",
        640,
        100,
        value ? made("bouncy") : "",
      ),
    ],
    { more: value ? [material("bouncy", `bounce = ${value}`)] : [] },
  );
const TILT = 20;
const along = (distance, above) => {
  const a = (TILT * Math.PI) / 180;
  return [
    Math.round(430 + distance * Math.cos(a) - above * Math.sin(a)),
    Math.round(250 + distance * Math.sin(a) + above * Math.cos(a)),
  ];
};
const slope = (name, picture, distance, props) => {
  const [x, y] = along(distance, -44.5);
  return body(
    name,
    picture,
    "crate_box",
    x,
    y,
    [`rotation = ${((TILT * Math.PI) / 180).toFixed(5)}`, props]
      .filter(Boolean)
      .join("\n"),
  );
};
const ramp = (done) =>
  make(
    [
      ...yard,
      ...body(
        "Ramp",
        "ramp",
        "ramp_box",
        430,
        250,
        `rotation = ${((TILT * Math.PI) / 180).toFixed(5)}`,
        "StaticBody2D",
      ),
      ...slope("Rubber", "rubber", -220),
      ...slope("Crate", "crate", -60, done && made("wood")),
      ...slope("Ice", "ice", 100, done && made("slippery")),
    ],
    {
      more: done
        ? [
            material("wood", "friction = 0.3"),
            material("slippery", "friction = 0.0"),
          ]
        : [],
    },
  );

// ---------- 3 Impulse and force ----------
export const kick = (x = 500, y = -400) => `extends RigidBody2D

const KICK := Vector2(${x}, ${y})

func _physics_process(_delta):
	if Input.is_action_just_pressed("ui_accept"):
		apply_central_impulse(KICK)
`;
const tower = [
  ...crate("Crate", 700, 408),
  ...crate("Crate2", 700, 344),
  ...crate("Crate3", 700, 280),
];
const kicking = (script, mass) =>
  make([
    ...yard,
    ...tower,
    ...body(
      "Ball",
      "ball",
      "ball_round",
      160,
      416,
      [mass && `mass = ${mass}.0`, script && uses("ball")]
        .filter(Boolean)
        .join("\n"),
    ),
  ]);
export const fly = (thrust) => `extends RigidBody2D

const THRUST := ${thrust}.0

func _physics_process(_delta):
	var on := Input.is_action_pressed("ui_up")
	$Flame.visible = on
	if on:
		apply_central_force(Vector2.UP * THRUST)
`;
export const flySide = `${fly(1600)}	var side := Input.get_axis("ui_left", "ui_right")
	apply_central_force(Vector2.RIGHT * side * 500.0)
`;
const flying = (script) =>
  make([
    ...yard,
    ...body(
      "Rocket",
      "rocket",
      "rocket_box",
      480,
      391,
      ["lock_rotation = true", script && uses("rocket")]
        .filter(Boolean)
        .join("\n"),
    ),
    node(
      "Flame",
      "Sprite2D",
      'visible = false\nposition = Vector2(0, 66)\ntexture = ExtResource("flame")',
      "Rocket",
    ),
  ]);

// ---------- 4 Contacts ----------
export const listen = `extends RigidBody2D

var speed := 0.0

func _ready():
	body_entered.connect(_on_body_entered)

func _physics_process(_delta):
	speed = linear_velocity.length()

func _on_body_entered(_body):
	$"../Speed".text = "Hit with %d" % speed
`;
export const shatter = `extends RigidBody2D

const SHARD := preload("res://shard.tscn")
var speed := 0.0

func _ready():
	body_entered.connect(_on_body_entered)

func _physics_process(_delta):
	speed = linear_velocity.length()

func _on_body_entered(_body):
	if speed < 500.0:
		return
	for i in 6:
		var way := Vector2.UP.rotated(-1.2 + i * 0.5)
		var shard := SHARD.instantiate()
		shard.position = position + way * 20.0
		shard.linear_velocity = way * 250.0
		add_sibling.call_deferred(shard)
	queue_free()
`;
const monitor = "max_contacts_reported = 4\ncontact_monitor = true";
const vases = (props, two) =>
  make([
    ...yard,
    ...body("Vase", "vase", "vase_box", two ? 340 : 480, 100, props),
    ...(two ? body("Vase2", "vase", "vase_box", 620, 330, props) : []),
    ...(two ? [] : [label("Speed", 40, 30, "Hit with 0")]),
  ]);
const shard = own("shard", "shard_box", "Shard");

// ---------- 5 Joints ----------
export const rope = `extends Line2D
# Draws the rope between the hook and the ball.
func _process(_delta):
	points = [$"../Hook".position, $"../Ball".position]
`;
const swing = (joined) =>
  make([
    ...yard,
    ...crate("Crate", 470, 408),
    ...crate("Crate2", 470, 344),
    ...crate("Crate3", 470, 280),
    node(
      "Rope",
      "Line2D",
      `points = PackedVector2Array(560, 60, 860, 60)\nwidth = 6.0\ndefault_color = Color(0.35, 0.25, 0.15, 1)\n${uses("rope")}`,
    ),
    node("Hook", "StaticBody2D", at(560, 60)),
    ...body("Ball", "iron", "iron_round", 860, 60, "mass = 20.0"),
    ...(joined
      ? [
          node(
            "Pin",
            "PinJoint2D",
            `${at(560, 60)}\nnode_a = NodePath("../Hook")\nnode_b = NodePath("../Ball")`,
          ),
        ]
      : []),
  ]);
export const bridgeEmpty = "extends Node2D\n";
export const bridge = `extends Node2D

const PLANK := preload("res://plank.tscn")

func _ready():
	var before: PhysicsBody2D = $Left
	for i in 9:
		var plank := PLANK.instantiate()
		plank.position = Vector2(256 + i * 56, 247)
		add_child(plank)
		pin(before, plank, 228 + i * 56)
		before = plank
	pin(before, $Right, 732)

func pin(a: Node, b: Node, x: float):
	var joint := PinJoint2D.new()
	joint.position = Vector2(x, 247)
	add_child(joint)
	joint.node_a = a.get_path()
	joint.node_b = b.get_path()
`;
const posts = [
  ...body("Left", "post", "post_box", 108, 340, "", "StaticBody2D"),
  ...body("Right", "post", "post_box", 852, 340, "", "StaticBody2D"),
];
const crossing = (script) =>
  make(
    [
      ...yard,
      ...posts,
      ...crate("Crate", 400, 60),
      ...crate("Crate2", 560, -40),
    ],
    script ? { root: mainWith("main") } : {},
  );
const plank = own("plank", "plank_box", "Plank");

// ---------- 6 The hero ----------
export const { walk } = fight;
export const pusher = walk.replace(
  "const JUMP",
  "const PUSH := 20.0\nconst LIMIT := 150.0\nconst JUMP",
).concat(`	for i in get_slide_collision_count():
		var hit := get_slide_collision(i)
		var body := hit.get_collider()
		if body is RigidBody2D and body.linear_velocity.length() < LIMIT:
			body.apply_central_impulse(Vector2(-hit.get_normal().x * PUSH, 0))
`);
const hero = (x) => [
  node("Hero", "CharacterBody2D", `${at(x, 392)}\n${uses("hero")}`),
  look("hero", "Hero"),
  node("Body", "CollisionShape2D", shape("body"), "Hero"),
];
const pushing = make([...yard, ...crate("Crate", 420, 408), ...hero(200)]);
const WIND =
  "gravity_space_override = 1\ngravity_direction = Vector2(0, -1)\ngravity = 1500.0\nlinear_damp_space_override = 1\nlinear_damp = 1.0";
const windy = (zone) =>
  make([
    ...yard,
    ...body("Fan", "fan", "fan_box", 600, 452, "", "StaticBody2D"),
    ...crate("Crate", 420, 408),
    ...hero(200),
    ...(zone
      ? [
          node(
            "Wind",
            "Area2D",
            `${at(600, 270)}${zone === "on" ? "\n" + WIND : ""}`,
          ),
          node("Shape", "CollisionShape2D", shape("wind_box"), "Wind"),
        ]
      : []),
  ]);

// ---------- 7 Fast and quiet bodies ----------
export const shooter = `extends Node2D

const BALL := preload("res://ball.tscn")

func _physics_process(_delta):
	if Input.is_action_just_pressed("ui_accept"):
		var ball := BALL.instantiate()
		ball.position = Vector2(150, 330)
		ball.linear_velocity = Vector2(9000, 0)
		add_child(ball)
`;
const range = make(
  [
    ...yard,
    node("Wall", "StaticBody2D", at(640, 340)),
    node(
      "Look",
      "ColorRect",
      "offset_left = -4.0\noffset_top = -100.0\noffset_right = 4.0\noffset_bottom = 100.0\ncolor = Color(0.3, 0.35, 0.45, 1)",
      "Wall",
    ),
    node("Shape", "CollisionShape2D", shape("wall_box"), "Wall"),
    node(
      "Cannon",
      "Sprite2D",
      `${at(100, 330)}\ntexture = ExtResource("cannon")`,
    ),
    ...crate("Crate", 820, 408),
    ...crate("Crate2", 820, 344),
    ...crate("Crate3", 820, 280),
  ],
  { root: mainWith("main") },
);
const quick = (ccd) =>
  own("ball", "ball_round", "Ball", ccd ? "continuous_cd = 1" : "");
export const heapStart = `extends Node2D

const CRATE := preload("res://crate.tscn")

func _ready():
	for row in 5:
		for column in 8:
			var crate := CRATE.instantiate()
			crate.position = Vector2(200 + column * 80, 380 - row * 90)
			add_child(crate)
`;
export const heap = `${heapStart}
func _physics_process(_delta):
	var awake := 0
	for body in get_children():
		if body is RigidBody2D and not body.sleeping:
			awake += 1
	$Awake.text = "Awake: %d" % awake
	if Input.is_action_just_pressed("ui_accept"):
		get_child(-1).apply_central_impulse(Vector2(300, -500))
`;
const heapScene = make([...yard, label("Awake", 30, 20, "Awake: ?")], {
  root: mainWith("main"),
});

// ---------- 8 The game ----------
export const cannonEmpty = "extends Node2D\n";
export const cannon = `extends Node2D

const BALL := preload("res://ball.tscn")
var power := 0.0

func _physics_process(delta):
	rotation += Input.get_axis("ui_up", "ui_down") * delta
	rotation = clampf(rotation, -1.2, 0.0)
	if Input.is_action_pressed("ui_accept"):
		power = minf(power + 900.0 * delta, 1300.0)
	elif power > 0.0:
		shoot()
	$Power.scale.x = power / 1300.0

func shoot():
	var ball := BALL.instantiate()
	ball.position = position + transform.x * 60.0
	ball.linear_velocity = transform.x * power
	add_sibling(ball)
	power = 0.0
`;
export const slime = `extends RigidBody2D

signal gone
var speed := 0.0

func _ready():
	body_entered.connect(_on_body_entered)

func _physics_process(_delta):
	speed = linear_velocity.length()
	if position.y > 600.0:
		vanish()

func _on_body_entered(body):
	if body is RigidBody2D:
		speed = maxf(speed, body.linear_velocity.length())
	if speed > 200.0:
		vanish()

func vanish():
	if not is_queued_for_deletion():
		gone.emit()
		queue_free()
`;
export const slimeEmpty = `extends RigidBody2D

var speed := 0.0

func _ready():
	body_entered.connect(_on_body_entered)

func _physics_process(_delta):
	speed = linear_velocity.length()

func _on_body_entered(_body):
	pass
`;
export const rules = `extends Node2D

var left := 0

func _ready():
	for slime in $Slimes.get_children():
		slime.gone.connect(_on_slime_gone)
		left += 1

func _on_slime_gone():
	left -= 1
	$Text.text = "Slimes: %d" % left
	if left == 0:
		$Text.text = "You did it! Press R"

func _unhandled_key_input(event):
	if event.pressed and event.keycode == KEY_R:
		get_tree().reload_current_scene()
`;
const castle = [
  ["Crate", 640, 408],
  ["Crate2", 640, 344],
  ["Crate3", 800, 408],
  ["Crate4", 800, 344],
];
const slimes = [
  ["Slime", 640, 288],
  ["Slime2", 720, 416],
  ["Slime3", 800, 288],
];
const arena = (withMain) =>
  make(
    [
      ...yard,
      ...castle.flatMap(([name, x, y]) => crate(name, x, y)),
      node("Slimes", "Node2D"),
      ...slimes.map(([name, x, y]) => copy(name, "slime", x, y, "Slimes")),
      node(
        "Cannon",
        "Node2D",
        `${at(110, 400)}\nrotation = -0.5\n${uses("cannon")}`,
      ),
      look("cannon", "Cannon", "position = Vector2(20, 0)"),
      node(
        "Power",
        "ColorRect",
        "offset_left = -20.0\noffset_top = 28.0\noffset_right = 100.0\noffset_bottom = 38.0\nscale = Vector2(0, 1)\ncolor = Color(0.85, 0.33, 0.31, 1)",
        "Cannon",
      ),
      label("Text", 30, 20, "Slimes: 3"),
    ],
    withMain ? { root: mainWith("main") } : {},
  );
const slimeScene = make(
  [look("slime", "."), node("Shape", "CollisionShape2D", shape("slime_box"))],
  {
    root: `[node name="Slime" type="RigidBody2D"]\n${monitor}\n${uses("slime")}`,
  },
);
const arenaFiles = {
  "ball.tscn": quick(true).replace(
    "\ncontinuous_cd",
    "\nmass = 2.0\ncontinuous_cd",
  ),
  "slime.tscn": slimeScene,
};

const cratePile = pile.flatMap(([x, y], i) =>
  crate("Crate" + (i ? i + 1 : ""), x, y),
);
export const projects = {
  "1-s1": {
    start: { "main.tscn": make(yard) },
    end: { "main.tscn": make([...yard, ...cratePile]) },
  },
  "1-s2": {
    start: { "main.tscn": make(heavy(false)) },
    end: { "main.tscn": make(heavy(true)) },
  },
  "2-s1": {
    start: { "main.tscn": bounce(0) },
    end: { "main.tscn": bounce(0.8) },
  },
  "2-s2": {
    start: { "main.tscn": ramp(false) },
    end: { "main.tscn": ramp(true) },
  },
  "3-s1": {
    start: { "main.tscn": kicking(false) },
    end: {
      "main.tscn": kicking(true, 3),
      "ball.gd": kick(1500, -1200),
    },
  },
  "3-s2": {
    start: { "main.tscn": flying(false) },
    end: { "main.tscn": flying(true), "rocket.gd": flySide },
  },
  "4-s1": {
    start: { "main.tscn": vases("", false) },
    end: {
      "main.tscn": vases(`${monitor}\n${uses("vase")}`, false),
      "vase.gd": listen,
    },
  },
  "4-s2": {
    start: {
      "main.tscn": vases(`${monitor}\n${uses("vase")}`, true),
      "vase.gd": listen.replace(/\t\$"\.\..*\n/, "\tpass\n"),
      "shard.tscn": shard,
    },
    end: {
      "main.tscn": vases(`${monitor}\n${uses("vase")}`, true),
      "vase.gd": shatter,
      "shard.tscn": shard,
    },
  },
  "5-s1": {
    start: { "main.tscn": swing(false), "rope.gd": rope },
    end: { "main.tscn": swing(true), "rope.gd": rope },
  },
  "5-s2": {
    start: {
      "main.tscn": crossing(true),
      "main.gd": bridgeEmpty,
      "plank.tscn": plank,
    },
    end: {
      "main.tscn": crossing(true),
      "main.gd": bridge,
      "plank.tscn": plank,
    },
  },
  "6-s1": {
    start: { "main.tscn": pushing, "hero.gd": walk },
    end: { "main.tscn": pushing, "hero.gd": pusher },
  },
  "6-s2": {
    start: { "main.tscn": windy(false), "hero.gd": pusher },
    end: { "main.tscn": windy("on"), "hero.gd": pusher },
  },
  "7-s1": {
    start: {
      "main.tscn": range,
      "main.gd": shooter,
      "ball.tscn": quick(false),
    },
    end: { "main.tscn": range, "main.gd": shooter, "ball.tscn": quick(true) },
  },
  "7-s2": {
    start: {
      "main.tscn": heapScene,
      "main.gd": heapStart,
      "crate.tscn": own("crate", "crate_box", "Crate"),
    },
    end: {
      "main.tscn": heapScene,
      "main.gd": heap,
      "crate.tscn": own("crate", "crate_box", "Crate"),
    },
  },
  "8-s1": {
    start: {
      ...arenaFiles,
      "main.tscn": arena(false),
      "cannon.gd": cannonEmpty,
      "slime.gd": slimeEmpty,
    },
    end: {
      ...arenaFiles,
      "main.tscn": arena(false),
      "cannon.gd": cannon,
      "slime.gd": slimeEmpty,
    },
  },
  "8-s2": {
    start: {
      ...arenaFiles,
      "main.tscn": arena(false),
      "cannon.gd": cannon,
      "slime.gd": slimeEmpty,
    },
    end: {
      ...arenaFiles,
      "main.tscn": arena(true),
      "main.gd": rules,
      "cannon.gd": cannon,
      "slime.gd": slime,
    },
  },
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
    ...{ start, end }[when],
  };
}
export const renderer = () => "gl_compatibility";
