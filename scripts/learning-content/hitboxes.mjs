// The projects of the course Hitboxes and Hurtboxes in Godot: pictures, scenes and
// scripts as text. The lessons, the videos and the downloads all use them.
import * as three from "./light-3d.mjs";

export const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>\n`;
export const pictures = {
  "hero.svg": svg(
    64,
    96,
    `<path d="M14 92V52q0-14 18-14t18 14v40H36V74h-8v18z" fill="#3f7fbf"/><path d="M12 54q20-14 40 0l-2 10q-18-10-36 0z" fill="#d9534f"/><circle cx="32" cy="24" r="18" fill="#f2c9a1"/><path d="M13 22q1-19 19-19t19 19q-19-9-38 0z" fill="#6b3f20"/><circle cx="34" cy="26" r="2.6" fill="#222"/><circle cx="45" cy="26" r="2.6" fill="#222"/>`,
  ),
  "sword.svg": svg(
    20,
    84,
    `<path d="M10 0l6 12v48H4V12z" fill="#dfe6ee"/><path d="M10 0v60H4V12z" fill="#b8c4d2"/><path d="M0 60h20v6H0z" fill="#c9a13b"/><path d="M7 66h6v14H7z" fill="#6b3f20"/>`,
  ),
  "dummy.svg": svg(
    64,
    104,
    `<path d="M29 60h6v44h-6z" fill="#7a5230"/><path d="M4 50h56v7H4z" fill="#7a5230"/><path d="M14 44h36v36q-18 10-36 0z" fill="#d9b26a"/><path d="M14 56h36M14 68h36" stroke="#b58d45" stroke-width="3"/><circle cx="32" cy="24" r="19" fill="#e6c27a"/><path d="M23 19l6 6m0-6l-6 6m12-6l6 6m0-6l-6 6" stroke="#6b3f20" stroke-width="3"/>`,
  ),
  "slime.svg": svg(
    72,
    56,
    `<path d="M4 56Q0 8 36 6t32 50z" fill="#57b36a"/><path d="M12 50Q10 18 34 14" stroke="#8fdc9c" stroke-width="5" fill="none"/><circle cx="24" cy="32" r="5" fill="#fff"/><circle cx="46" cy="32" r="5" fill="#fff"/><circle cx="22" cy="33" r="2.6" fill="#222"/><circle cx="44" cy="33" r="2.6" fill="#222"/>`,
  ),
  "arrow.svg": svg(
    56,
    14,
    `<path d="M8 6h36v2H8z" fill="#8a5a2b"/><path d="M42 1l14 6-14 6z" fill="#c8d2dc"/><path d="M0 1h10l4 6-4 6H0l4-6z" fill="#d9534f"/>`,
  ),
  "spikes.svg": svg(
    96,
    32,
    [0, 24, 48, 72]
      .map(
        (x) =>
          `<path d="M${x} 32l12-32 12 32z" fill="#9aa6b5"/><path d="M${x + 12} 0l12 32h-8z" fill="#74808f"/>`,
      )
      .join(""),
  ),
  "ground.svg": svg(
    128,
    100,
    `<path d="M0 0h128v100H0z" fill="#6b5238"/><path d="M0 0h128v16H0z" fill="#5fa04e"/><path d="M0 16l16 8 16-8 16 8 16-8 16 8 16-8 16 8 16-8v-4H0z" fill="#5fa04e"/>`,
  ),
};

// ---------- Scripts ----------
const head = (type) => `extends ${type}\n`;
export const walk = `${head("CharacterBody2D")}
const SPEED := 260.0
const JUMP := -560.0
const GRAVITY := 1500.0

func _physics_process(delta):
	velocity.y += GRAVITY * delta
	if is_on_floor() and Input.is_action_just_pressed("ui_up"):
		velocity.y = JUMP
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	move_and_slide()
`;
const fighter =
  walk +
  `	if Input.is_action_just_pressed("ui_accept"):
		$Sword.swing()
`;
const health = `
var health := 100

func _ready():
	$Hurtbox.hurt.connect(_on_hurt)

func _on_hurt(damage, _from):
	health -= damage
	$Health.text = str(health)
`;
const insert = (script, text) =>
  script.replace("\nfunc _physics_process", `${text}\nfunc _physics_process`);
export const hurtbox = `class_name Hurtbox
extends Area2D

signal hurt(damage: int, from: Vector2)

func take(damage: int, from: Vector2):
	hurt.emit(damage, from)
`;
export const hitbox = `class_name Hitbox
extends Area2D

@export var damage := 10

func _ready():
	area_entered.connect(_on_area_entered)

func _on_area_entered(area):
	if area is Hurtbox:
		area.take(damage, global_position)
`;
export const swingTimed = `extends Node2D

var busy := false

func swing():
	if busy:
		return
	busy = true
	$Hitbox/Shape.disabled = false
	var move := create_tween()
	move.tween_property(self, "rotation_degrees", 100.0, 0.15)
	await move.finished
	$Hitbox/Shape.disabled = true
	move = create_tween()
	move.tween_property(self, "rotation_degrees", 0.0, 0.25)
	await move.finished
	busy = false
`;
/** The blade is dangerous all the time. */
export const swingOpen = swingTimed.replace(/\t\$Hitbox.*\n/g, "");
export const swingAnimated = `extends Node2D

func swing():
	if not $Moves.is_playing():
		$Moves.play("swing")
`;
export const dummySimple = head("StaticBody2D") + health;
export const dummySafe = `extends StaticBody2D

var health := 100
var safe := false

func _ready():
	$Hurtbox.hurt.connect(_on_hurt)

func _on_hurt(damage, _from):
	if safe:
		return
	health = maxi(health - damage, 0)
	$Health.text = str(health)
	if health == 0:
		queue_free()
		return
	safe = true
	modulate = Color(3, 3, 3)
	await get_tree().create_timer(0.4).timeout
	modulate = Color.WHITE
	safe = false
`;
const pushStart = `extends CharacterBody2D

var health := 100

func _ready():
	$Hurtbox.hurt.connect(_on_hurt)

func _physics_process(delta):
	velocity.y += 1500.0 * delta
	velocity.x = move_toward(velocity.x, 0.0, 900.0 * delta)
	move_and_slide()

func _on_hurt(damage, _from):
	health -= damage
	$Health.text = str(health)
`;
export const pushed =
  pushStart.replace("_on_hurt(damage, _from)", "_on_hurt(damage, from)") +
  `	velocity.x = 320.0 * signf(global_position.x - from.x)
	velocity.y = -200.0
	Engine.time_scale = 0.05
	await get_tree().create_timer(0.08, true, false, true).timeout
	Engine.time_scale = 1.0
`;
const archer =
  walk.replace(
    "\nconst SPEED",
    '\nconst ARROW := preload("res://arrow.tscn")\nconst SPEED',
  ) +
  `	if Input.is_action_just_pressed("ui_accept"):
		var arrow := ARROW.instantiate()
		arrow.position = position + Vector2(40, -8)
		add_sibling(arrow)
`;
const arrowEmpty = "extends Hitbox\n";
export const arrowSlow = `extends Hitbox

const SPEED := 700.0

func _ready():
	super()
	area_entered.connect(func(_area): queue_free())
	await get_tree().create_timer(2.0).timeout
	queue_free()

func _physics_process(delta):
	position.x += SPEED * delta
`;
const arrowFast = arrowSlow.replace("700.0", "10800.0");
export const arrowRay = `extends Hitbox

const SPEED := 10800.0

func _physics_process(delta):
	var way := Vector2(SPEED * delta, 0)
	var ray := PhysicsRayQueryParameters2D.create(position, position + way, collision_mask)
	ray.collide_with_areas = true
	var hit := get_world_2d().direct_space_state.intersect_ray(ray)
	if hit and hit.collider is Hurtbox:
		hit.collider.take(damage, position)
		queue_free()
	position += way
	if position.x > 2000:
		queue_free()
`;
export const hurtboxFactor = `class_name Hurtbox
extends Area2D

signal hurt(damage: int, from: Vector2)
@export var factor := 1.0

func take(damage: int, from: Vector2):
	hurt.emit(roundi(damage * factor), from)
`;
export const dummyParts = `extends StaticBody2D

var health := 100

func _ready():
	$Hurtbox.hurt.connect(_on_hurt)
	$Head.hurt.connect(_on_hurt)

func _on_hurt(damage, _from):
	health -= damage
	$Health.text = str(health)
`;

// ---------- Scenes ----------
export const node = (name, type, props = "", parent = ".") =>
  `[node name="${name}" type="${type}" parent="${parent}"]${props && "\n" + props}`;
export const at = (x, y) => `position = Vector2(${x}, ${y})`;
export const uses = (id) => `script = ExtResource("${id}_script")`;
export const shape = (id, more = "") =>
  `shape = SubResource("${id}")${more && "\n" + more}`;
export const box = (id, w, h) =>
  `[sub_resource type="RectangleShape2D" id="${id}"]\nsize = Vector2(${w}, ${h})`;
const capsule = (id, r, h) =>
  `[sub_resource type="CapsuleShape2D" id="${id}"]\nradius = ${r}.0\nheight = ${h}.0`;
const layers = (layer, mask) =>
  `collision_layer = ${layer}\ncollision_mask = ${mask}`;
const label = (parent, x = 0, y = -86, text = "100") =>
  node(
    "Health",
    "Label",
    `offset_left = ${x - 50}.0\noffset_top = ${y}.0\noffset_right = ${x + 50}.0\noffset_bottom = ${y + 30}.0\ntheme_override_colors/font_color = Color(0.1, 0.1, 0.15, 1)\ntheme_override_font_sizes/font_size = 28\ntext = "${text}"\nhorizontal_alignment = 1`,
    parent,
  );
/** Joins nodes to a scene, and finds the files that it needs. */
const scene = (nodes, own = [], root = '[node name="Main" type="Node2D"]') => {
  const text = [...own, root, ...nodes].join("\n\n");
  const files = Object.keys(pictures).filter((file) =>
    text.includes(`ExtResource("${file.slice(0, -4)}")`),
  );
  const scripts = [
    ...new Set(
      [...text.matchAll(/ExtResource\("(\w+)_script"\)/g)].map((m) => m[1]),
    ),
  ];
  const scenes = [
    ...new Set(
      [...text.matchAll(/ExtResource\("(\w+)_scene"\)/g)].map((m) => m[1]),
    ),
  ];
  return (
    [
      "[gd_scene format=3]",
      [
        ...files.map(
          (file) =>
            `[ext_resource type="Texture2D" path="res://${file}" id="${file.slice(0, -4)}"]`,
        ),
        ...scripts.map(
          (id) =>
            `[ext_resource type="Script" path="res://${id}.gd" id="${id}_script"]`,
        ),
        ...scenes.map(
          (id) =>
            `[ext_resource type="PackedScene" path="res://${id}.tscn" id="${id}_scene"]`,
        ),
      ].join("\n"),
      text,
    ]
      .filter(Boolean)
      .join("\n\n") + "\n"
  );
};
export const look = (file, parent, more = "") =>
  node(
    "Look",
    "Sprite2D",
    `texture = ExtResource("${file}")${more && "\n" + more}`,
    parent,
  );

const sky = node(
  "Sky",
  "ColorRect",
  "offset_right = 960.0\noffset_bottom = 540.0\ncolor = Color(0.62, 0.8, 0.93, 1)",
);
const ground = [
  node("Ground", "StaticBody2D", at(480, 490)),
  look(
    "ground",
    "Ground",
    "texture_repeat = 2\nregion_enabled = true\nregion_rect = Rect2(0, 0, 960, 100)",
  ),
  node("Shape", "CollisionShape2D", shape("ground_box"), "Ground"),
];
const groundOwn = box("ground_box", 960, 100);
/** Closer than the window, so that hits are easy to see. */
const camera = node(
  "Camera",
  "Camera2D",
  `${at(480, 330)}\nzoom = Vector2(1.4, 1.4)`,
);
export const stage = [camera, sky, ...ground];
export const GROUND = 440;

export const hero = (
  script,
  {
    x = 300,
    body = "hero_body",
    hurt = false,
    sword,
    health: number = false,
  } = {},
) => [
  node("Hero", "CharacterBody2D", `${at(x, GROUND - 48)}\n${uses(script)}`),
  look("hero", "Hero"),
  ...(body ? [node("Body", "CollisionShape2D", shape(body), "Hero")] : []),
  ...(hurt
    ? [
        node(
          "Hurtbox",
          "Area2D",
          `${hurt === true ? "" : hurt + "\n"}${uses("hurtbox")}`,
          "Hero",
        ),
        node("Shape", "CollisionShape2D", shape("hero_hurt"), "Hero/Hurtbox"),
      ]
    : []),
  ...(number ? [label("Hero")] : []),
  ...(sword ?? []),
];
const heroOwn = [capsule("hero_body", 20, 92), box("hero_hurt", 40, 88)];
export const swordParts = (
  hit,
  { extra = [], place = "position = Vector2(0, -44)", off = false } = {},
) => [
  node(
    "Sword",
    "Node2D",
    `position = Vector2(20, 8)\n${uses("sword")}`,
    "Hero",
  ),
  look("sword", "Hero/Sword", "position = Vector2(0, -36)"),
  ...(hit
    ? [
        node(
          "Hitbox",
          "Area2D",
          `${hit === true ? "" : hit + "\n"}${uses("hitbox")}`,
          "Hero/Sword",
        ),
        node(
          "Shape",
          "CollisionShape2D",
          `${place}\n${shape("blade")}${off ? "\ndisabled = true" : ""}`,
          "Hero/Sword/Hitbox",
        ),
      ]
    : []),
  ...extra,
];
const blade = box("blade", 16, 62);
export const dummy = (
  script,
  { x = 384, type = "StaticBody2D", hurt = "", head = false } = {},
) => [
  node("Dummy", type, `${at(x, GROUND - 52)}\n${uses(script)}`),
  look("dummy", "Dummy"),
  node("Body", "CollisionShape2D", shape("dummy_body"), "Dummy"),
  node(
    "Hurtbox",
    "Area2D",
    `${hurt && hurt + "\n"}${uses("hurtbox")}`,
    "Dummy",
  ),
  node(
    "Shape",
    "CollisionShape2D",
    head
      ? `position = Vector2(0, 20)\n${shape("dummy_chest")}`
      : shape("dummy_hurt"),
    "Dummy/Hurtbox",
  ),
  ...(head
    ? [
        node(
          "Head",
          "Area2D",
          `${hurt && hurt + "\n"}${uses("hurtbox")}\nfactor = 2.0`,
          "Dummy",
        ),
        node(
          "Shape",
          "CollisionShape2D",
          `position = Vector2(0, -28)\n${shape("dummy_head")}`,
          "Dummy/Head",
        ),
      ]
    : []),
  label("Dummy", 0, -96),
];
const dummyOwn = [
  box("dummy_body", 36, 104),
  box("dummy_hurt", 40, 100),
  box("dummy_chest", 40, 60),
  '[sub_resource type="CircleShape2D" id="dummy_head"]\nradius = 19.0',
];
export const own = (nodes) => {
  const text = nodes.join("\n");
  return [
    groundOwn,
    ...heroOwn,
    blade,
    ...dummyOwn,
    box("spike_box", 84, 22),
    box("arrow_box", 50, 10),
    box("step_box", 200, 5),
    box("stand_box", 100, 28),
  ].filter((item) =>
    text.includes(`SubResource("${/id="(\w+)"/.exec(item)[1]}")`),
  );
};
const make = (nodes, more = []) => scene(nodes, [...own(nodes), ...more]);

const spikes = [
  node("Spikes", "Area2D", `${at(560, GROUND - 14)}\n${uses("hitbox")}`),
  look("spikes", "Spikes"),
  node("Shape", "CollisionShape2D", shape("spike_box"), "Spikes"),
];
const step = [
  node("Step", "StaticBody2D", at(620, GROUND - 2)),
  node(
    "Look",
    "ColorRect",
    "offset_left = -100.0\noffset_top = -3.0\noffset_right = 100.0\noffset_bottom = 3.0\ncolor = Color(0.45, 0.35, 0.25, 1)",
    "Step",
  ),
  node("Shape", "CollisionShape2D", shape("step_box"), "Step"),
];
/** A box to stand on, so that arrows fly at the height of the head. */
const stand = [
  node("Box", "StaticBody2D", at(330, GROUND - 14)),
  node(
    "Look",
    "ColorRect",
    "offset_left = -50.0\noffset_top = -14.0\noffset_right = 50.0\noffset_bottom = 14.0\ncolor = Color(0.6, 0.4, 0.2, 1)",
    "Box",
  ),
  node("Shape", "CollisionShape2D", shape("stand_box"), "Box"),
];
const arrowScene = (script = "arrow") =>
  scene(
    [look("arrow", "."), node("Shape", "CollisionShape2D", shape("arrow_box"))],
    [box("arrow_box", 50, 10)],
    `[node name="Arrow" type="Area2D"]\n${uses(script)}`,
  );

const heroHealth = insert(walk, health);
const fighterHealth = insert(fighter, health);
const swordOnly = make([
  ...stage,
  ...hero("hero", { sword: swordParts(false) }),
  ...dummy("dummy"),
]);
const swordHit = make([
  ...stage,
  ...hero("hero", { sword: swordParts(true) }),
  ...dummy("dummy"),
]);
/** Layer 2 is the player, and layer 3 (value 4) the enemies. */
const PLAYER = layers(2, 0);
const ENEMY = layers(4, 0);
const BLADE = layers(0, 4);
const both = (heroHurt, dummyHurt, bladeHit) =>
  make([
    ...stage,
    ...hero("hero", {
      hurt: heroHurt,
      health: true,
      sword: swordParts(bladeHit),
    }),
    ...dummy("dummy", { hurt: dummyHurt }),
  ]);
const duel = (off, more = {}) =>
  make(
    [
      ...stage,
      ...hero("hero", { sword: swordParts(BLADE, { off, ...more }) }),
      ...dummy("dummy", { hurt: ENEMY }),
    ],
    more.own,
  );
const kit = { "hurtbox.gd": hurtbox, "hitbox.gd": hitbox };
const fight = {
  ...kit,
  "hero.gd": fighter,
  "sword.gd": swingOpen,
  "dummy.gd": dummySimple,
};

/** The trap of the first task was made before there is a class Hurtbox. */
const trap = hitbox.replace("area is Hurtbox", 'area.has_method("take")');

// ---------- Animation ----------
const swingKeys = (id, more = "") => `[sub_resource type="Animation" id="${id}"]
resource_name = "swing"
length = 0.7
tracks/0/type = "value"
tracks/0/imported = false
tracks/0/enabled = true
tracks/0/path = NodePath(".:rotation")
tracks/0/interp = 1
tracks/0/loop_wrap = true
tracks/0/keys = {
"times": PackedFloat32Array(0, 0.25, 0.4, 0.7),
"transitions": PackedFloat32Array(1, 1, 1, 1),
"update": 0,
"values": [0.0, -0.7, 1.9, 0.0]
}${more}`;
const hitKeys = `
tracks/1/type = "value"
tracks/1/imported = false
tracks/1/enabled = true
tracks/1/path = NodePath("Hitbox/Shape:disabled")
tracks/1/interp = 1
tracks/1/loop_wrap = true
tracks/1/keys = {
"times": PackedFloat32Array(0, 0.25, 0.4),
"transitions": PackedFloat32Array(1, 1, 1),
"update": 1,
"values": [true, false, true]
}`;
const library =
  '[sub_resource type="AnimationLibrary" id="moves"]\n_data = {\n"swing": SubResource("swing")\n}';
const animated = (more) =>
  make(
    [
      ...stage,
      ...hero("hero", {
        sword: swordParts(BLADE, {
          off: true,
          extra: [
            node(
              "Moves",
              "AnimationPlayer",
              'libraries = {\n"": SubResource("moves")\n}',
              "Hero/Sword",
            ),
          ],
        }),
      }),
      ...dummy("dummy", { hurt: ENEMY }),
    ],
    [swingKeys("swing", more), library],
  );

// ---------- 3D ----------
const hurtbox3d = `class_name Hurtbox3D
extends Area3D

signal hurt(damage: int)
@export var factor := 1.0

func take(damage: int):
	hurt.emit(roundi(damage * factor))
`;
const target3d = `extends Node3D

var health := 100

func _ready():
	for box in find_children("*", "Area3D"):
		box.hurt.connect(_on_hurt)

func _on_hurt(damage):
	health -= damage
	$Health.text = str(health)
`;
const ball3d = `extends Area3D

const SPEED := 5.0

func _ready():
	area_entered.connect(_on_area_entered)

func _physics_process(delta):
	position.x += SPEED * delta
	if position.x > 6:
		queue_free()

func _on_area_entered(area):
	if area is Hurtbox3D:
		area.take(10)
		queue_free()
`;
const thrower = `extends Marker3D

const BALL := preload("res://ball.tscn")
var high := false

var wait := 0.0

func _physics_process(delta):
	wait -= delta
	if wait > 0.0:
		return
	wait = 1.5
	var ball := BALL.instantiate()
	add_child(ball)
	ball.position.y = 1.62 if high else 0.95
	high = not high
`;
const ballScene = `[gd_scene format=3]

[ext_resource type="Script" path="res://ball.gd" id="ball"]

[sub_resource type="StandardMaterial3D" id="red"]
albedo_color = Color(0.85, 0.2, 0.15, 1)

[sub_resource type="SphereMesh" id="look"]
material = SubResource("red")
radius = 0.14
height = 0.28

[sub_resource type="SphereShape3D" id="round"]
radius = 0.14

[node name="Ball" type="Area3D"]
script = ExtResource("ball")

[node name="Look" type="MeshInstance3D" parent="."]
mesh = SubResource("look")

[node name="Shape" type="CollisionShape3D" parent="."]
shape = SubResource("round")
`;
const area3d = (name, id, y, more = []) => [
  three.node(
    name,
    "Area3D",
    [
      `position = Vector3(0, ${y}, 0)`,
      'script = ExtResource("hurtbox3d")',
      ...more,
    ],
    "Robot",
  ),
  three.node(
    "Shape",
    "CollisionShape3D",
    [`shape = SubResource("${id}")`],
    "Robot/" + name,
  ),
];
const field = (body) =>
  three.scene(
    [
      three.camera([0, 1.5, 5.2], [-4, 0, 0], ["fov = 42.0"]),
      three.thing("Ground", "box", [30, 0.2, 30], [0, -0.1, 0], "grass"),
      ...three
        .robot([1, 0, 0], [0, -25, 0])
        .map((item) =>
          typeof item === "string"
            ? item + '\nscript = ExtResource("target")'
            : item,
        ),
      ...(body ? area3d("Hurtbox", "chest", 0.95) : []),
      ...area3d("HeadBox", "skull", 1.62, ["factor = 2.0"]),
      three.node(
        "Health",
        "Label3D",
        [
          "position = Vector3(0, 2.2, 0)",
          "billboard = 1",
          'text = "100"',
          "font_size = 96",
          "outline_size = 24",
        ],
        "Robot",
      ),
      three.node("Thrower", "Marker3D", [
        "position = Vector3(-3, 0, 0)",
        'script = ExtResource("thrower")',
      ]),
      three.sun(),
      three.world,
    ],
    {
      own: [
        ...three.skyWorld(),
        '[sub_resource type="BoxShape3D" id="skull"]\nsize = Vector3(0.6, 0.45, 0.5)',
        ...(body
          ? [
              '[sub_resource type="BoxShape3D" id="chest"]\nsize = Vector3(1.1, 0.85, 0.5)',
            ]
          : []),
      ],
      scripts: ["target", "hurtbox3d", "thrower"],
    },
  );
const robots = {
  "target.gd": target3d,
  "hurtbox3d.gd": hurtbox3d,
  "thrower.gd": thrower,
  "ball.gd": ball3d,
  "ball.tscn": ballScene,
};

// ---------- Many slimes ----------
const crowd = `extends Node2D

const SLIME := preload("res://slime.tscn")
var usual := 0.0
var time := 0.0
var began := 0

func _ready():
	get_tree().physics_frame.connect(_step_begins)
	get_tree().process_frame.connect(_step_ended)
	for i in 400:
		var slime := SLIME.instantiate()
		slime.position = Vector2(randf_range(20, 940), randf_range(60, 520))
		$Slimes.add_child(slime)

func _physics_process(delta):
	time += delta
	for slime in $Slimes.get_children():
		slime.position.x += sin(time * 3.0 + slime.position.y) * 2.0

func _step_begins():
	began = Time.get_ticks_usec()

func _step_ended():
	if began == 0:
		return
	usual = lerpf(usual, (Time.get_ticks_usec() - began) / 1000.0, 0.05)
	began = 0
	$Screen/Time.text = "Physics: %.2f ms" % usual
`;
const slimeScene = (more = "") =>
  scene(
    [
      look("slime", ".", "scale = Vector2(0.5, 0.5)"),
      node("Hurtbox", "Area2D", `${more}${uses("hurtbox")}`),
      node("Shape", "CollisionShape2D", shape("slime_box"), "Hurtbox"),
    ],
    [box("slime_box", 32, 24)],
    '[node name="Slime" type="Node2D"]',
  );
const crowdScene = scene(
  [
    sky,
    node("Slimes", "Node2D"),
    node("Screen", "CanvasLayer"),
    node(
      "Time",
      "Label",
      'offset_left = 20.0\noffset_top = 12.0\ntheme_override_colors/font_color = Color(0, 0, 0, 1)\ntheme_override_font_sizes/font_size = 30\ntext = "..."',
      "Screen",
    ),
  ],
  [],
  '[node name="Main" type="Node2D"]\nscript = ExtResource("main_script")',
);

// ---------- Multiplayer ----------
export const server = (line) => `extends Node2D

const DELAY := 0.25

var time := 0.0
var history := []

func _physics_process(delta):
	time += delta
	$Real.position.x = 480.0 + sin(time * 2.2) * 290.0
	history.append([time, $Real.position.x])
	$Seen.position.x = place_at(time - DELAY)
	if Input.is_action_just_pressed("ui_accept"):
		shoot($Seen.position.x)

func place_at(moment: float) -> float:
	for entry in history:
		if entry[0] >= moment:
			return entry[1]
	return $Real.position.x

func shoot(x: float):
	var slime: float = ${line}
	var hit := absf(slime - x) < 36.0
	$Shot.position.x = x
	$Result.text = "Server: hit" if hit else "Server: miss"
`;
const netScene = scene(
  [
    ...stage,
    node(
      "Real",
      "Sprite2D",
      `modulate = Color(1, 1, 1, 0.35)\n${at(480, GROUND - 28)}\ntexture = ExtResource("slime")`,
    ),
    node(
      "Seen",
      "Sprite2D",
      `${at(480, GROUND - 28)}\ntexture = ExtResource("slime")`,
    ),
    node(
      "Shot",
      "ColorRect",
      "offset_left = -200.0\noffset_top = 210.0\noffset_right = -196.0\noffset_bottom = 440.0\ncolor = Color(0.85, 0.2, 0.15, 1)",
    ),
    node(
      "Result",
      "Label",
      'offset_left = 280.0\noffset_top = 150.0\noffset_right = 680.0\noffset_bottom = 200.0\ntheme_override_colors/font_color = Color(0.1, 0.1, 0.15, 1)\ntheme_override_font_sizes/font_size = 36\ntext = "Press Space"\nhorizontal_alignment = 1',
    ),
  ],
  [groundOwn],
  '[node name="Main" type="Node2D"]\nscript = ExtResource("main_script")',
);

// ---------- The fight ----------
export const enemy = `extends CharacterBody2D

const SPEED := 90.0

var health := 50
var busy := false
@onready var hero: Node2D = $"../Hero"

func _ready():
	$Hurtbox.hurt.connect(_on_hurt)

func _physics_process(delta):
	velocity.y += 1500.0 * delta
	var way := hero.position.x - position.x
	if not busy:
		velocity.x = signf(way) * SPEED
		if absf(way) < 130.0:
			attack(signf(way))
	move_and_slide()

func attack(side):
	busy = true
	velocity.x = 0.0
	modulate = Color(2, 0.8, 0.8)
	await get_tree().create_timer(0.5).timeout
	modulate = Color.WHITE
	$Hitbox/Shape.disabled = false
	velocity.x = side * 420.0
	await get_tree().create_timer(0.25).timeout
	$Hitbox/Shape.disabled = true
	velocity.x = 0.0
	await get_tree().create_timer(0.8).timeout
	busy = false

func _on_hurt(damage, _from):
	health -= damage
	$Health.text = str(health)
	if health <= 0:
		queue_free()
`;
const heroFinal = fighter.replace(
  "\nfunc _physics_process",
  `
var health := 100

func _ready():
	$Hurtbox.hurt.connect(_on_hurt)

func _on_hurt(damage, _from):
	health -= damage
	$Health.text = str(health)
	if health <= 0:
		get_tree().reload_current_scene()

func _physics_process`,
);
const arena = make(
  [
    ...stage,
    ...hero("hero", {
      x: 220,
      hurt: PLAYER,
      health: true,
      sword: swordParts(BLADE, { off: true }),
    }),
    node(
      "Slime",
      "CharacterBody2D",
      `${at(760, GROUND - 28)}\ncollision_layer = 0\n${uses("enemy")}`,
    ),
    look("slime", "Slime"),
    node("Body", "CollisionShape2D", shape("slime_body"), "Slime"),
    node("Hurtbox", "Area2D", `${ENEMY}\n${uses("hurtbox")}`, "Slime"),
    node("Shape", "CollisionShape2D", shape("slime_body"), "Slime/Hurtbox"),
    node(
      "Hitbox",
      "Area2D",
      `${layers(0, 2)}\n${uses("hitbox")}\ndamage = 20`,
      "Slime",
    ),
    node(
      "Shape",
      "CollisionShape2D",
      `${shape("slime_bite")}\ndisabled = true`,
      "Slime/Hitbox",
    ),
    label("Slime", 0, -72, "50"),
  ],
  [box("slime_body", 60, 50), box("slime_bite", 90, 50)],
);
const fightKit = { ...kit, "hero.gd": heroFinal, "sword.gd": swingTimed };

export const projects = {
  "1-s1": {
    start: {
      "main.tscn": make([...stage, ...hero("hero", { body: "" })]),
      "hero.gd": walk,
    },
    end: {
      "main.tscn": make(
        [...stage, ...hero("hero", { body: "hero_box" })],
        [box("hero_box", 40, 92)],
      ),
      "hero.gd": walk,
    },
  },
  "1-s2": {
    start: {
      "main.tscn": make(
        [...stage, ...step, ...hero("hero", { body: "hero_box" })],
        [box("hero_box", 40, 92)],
      ),
      "hero.gd": walk,
    },
    end: {
      "main.tscn": make([...stage, ...step, ...hero("hero")]),
      "hero.gd": walk,
    },
  },
  "2-s1": {
    start: {
      "main.tscn": make([
        ...stage,
        ...spikes,
        ...hero("hero", { health: true }),
      ]),
      "hero.gd": insert(walk, "\nvar health := 100\n"),
      "hitbox.gd": trap,
    },
    end: {
      "main.tscn": make([
        ...stage,
        ...spikes,
        ...hero("hero", { health: true, hurt: true }),
      ]),
      "hero.gd": heroHealth,
      "hurtbox.gd": hurtbox,
      "hitbox.gd": trap,
    },
  },
  "2-s2": {
    start: { ...fight, "main.tscn": swordOnly, "hitbox.gd": undefined },
    end: { ...fight, "main.tscn": swordHit },
  },
  "3-s1": {
    start: {
      ...fight,
      "hero.gd": fighterHealth,
      "main.tscn": both(true, "", true),
    },
    end: {
      ...fight,
      "hero.gd": fighterHealth,
      "main.tscn": both(layers(2, 1), layers(4, 1), true),
    },
  },
  "3-s2": {
    start: {
      ...fight,
      "hero.gd": fighterHealth,
      "main.tscn": both(layers(2, 1), layers(4, 1), layers(1, 7)),
    },
    end: {
      ...fight,
      "hero.gd": fighterHealth,
      "main.tscn": both(PLAYER, ENEMY, BLADE),
    },
  },
  "4-s1": {
    start: { ...fight, "main.tscn": duel(false) },
    end: { ...fight, "sword.gd": swingTimed, "main.tscn": duel(true) },
  },
  "4-s2": {
    start: { ...fight, "sword.gd": swingTimed, "main.tscn": duel(true) },
    end: {
      ...fight,
      "sword.gd": swingTimed,
      "dummy.gd": dummySafe,
      "main.tscn": duel(true),
    },
  },
  "5-s1": {
    start: {
      ...kit,
      "hero.gd": archer,
      "dummy.gd": dummySimple,
      "arrow.gd": arrowEmpty,
      "arrow.tscn": arrowScene(),
      "main.tscn": make([
        ...stage,
        ...hero("hero", { x: 200 }),
        ...dummy("dummy", { x: 660 }),
      ]),
    },
    end: {
      ...kit,
      "hero.gd": archer,
      "dummy.gd": dummySimple,
      "arrow.gd": arrowSlow,
      "arrow.tscn": arrowScene(),
      "main.tscn": make([
        ...stage,
        ...hero("hero", { x: 200 }),
        ...dummy("dummy", { x: 660 }),
      ]),
    },
  },
  "5-s2": {
    start: {
      ...kit,
      "hero.gd": archer,
      "dummy.gd": dummySimple,
      "arrow.gd": arrowSlow,
      "arrow.tscn": arrowScene(),
      "main.tscn": make([
        ...stage,
        ...stand,
        ...hero("hero", { x: 200 }),
        ...dummy("dummy", { x: 660 }),
      ]),
    },
    end: {
      ...kit,
      "hurtbox.gd": hurtboxFactor,
      "hero.gd": archer,
      "dummy.gd": dummyParts,
      "arrow.gd": arrowSlow,
      "arrow.tscn": arrowScene(),
      "main.tscn": make([
        ...stage,
        ...stand,
        ...hero("hero", { x: 200 }),
        ...dummy("dummy", { x: 660, head: true }),
      ]),
    },
  },
  "6-s1": {
    start: {
      ...fight,
      "sword.gd": swingTimed,
      "dummy.gd": pushStart,
      "main.tscn": make([
        ...stage,
        ...hero("hero", { sword: swordParts(BLADE, { off: true }) }),
        ...dummy("dummy", { type: "CharacterBody2D", hurt: ENEMY }),
      ]),
    },
    end: {
      ...fight,
      "sword.gd": swingTimed,
      "dummy.gd": pushed,
      "main.tscn": make([
        ...stage,
        ...hero("hero", { sword: swordParts(BLADE, { off: true }) }),
        ...dummy("dummy", { type: "CharacterBody2D", hurt: ENEMY }),
      ]),
    },
  },
  "6-s2": {
    start: { ...fight, "sword.gd": swingAnimated, "main.tscn": animated("") },
    end: {
      ...fight,
      "sword.gd": swingAnimated,
      "main.tscn": animated(hitKeys),
    },
  },
  "7-s2": {
    start: { ...robots, "main.tscn": field(false) },
    end: { ...robots, "main.tscn": field(true) },
  },
  "8-s1": {
    start: {
      ...fight,
      "sword.gd": swingTimed,
      "main.tscn": duel(true, { place: "position = Vector2(-90, -120)" }),
    },
    end: { ...fight, "sword.gd": swingTimed, "main.tscn": duel(true) },
  },
  "8-s2": {
    start: {
      "hurtbox.gd": hurtbox,
      "main.gd": crowd,
      "slime.tscn": slimeScene(),
      "main.tscn": crowdScene,
    },
    end: {
      "hurtbox.gd": hurtbox,
      "main.gd": crowd,
      "slime.tscn": slimeScene("collision_mask = 0\nmonitoring = false\n"),
      "main.tscn": crowdScene,
    },
  },
  "9-s1": {
    start: { "main.gd": server("$Real.position.x"), "main.tscn": netScene },
    end: { "main.gd": server("place_at(time - DELAY)"), "main.tscn": netScene },
  },
  "9-s2": {
    start: {
      ...fightKit,
      "enemy.gd": "extends CharacterBody2D\n",
      "main.tscn": arena,
    },
    end: { ...fightKit, "enemy.gd": enemy, "main.tscn": arena },
  },
  "7-s1": {
    start: {
      ...kit,
      "hero.gd": archer,
      "dummy.gd": dummySimple,
      "arrow.gd": arrowFast,
      "arrow.tscn": arrowScene(),
      "main.tscn": make([
        ...stage,
        ...hero("hero", { x: 200 }),
        ...dummy("dummy", { x: 660 }),
      ]),
    },
    end: {
      ...kit,
      "hero.gd": archer,
      "dummy.gd": dummySimple,
      "arrow.gd": arrowRay,
      "arrow.tscn": arrowScene(),
      "main.tscn": make([
        ...stage,
        ...hero("hero", { x: 200 }),
        ...dummy("dummy", { x: 660 }),
      ]),
    },
  },
};
for (const { start, end } of Object.values(projects))
  for (const files of [start, end])
    for (const name of Object.keys(files))
      if (files[name] === undefined) delete files[name];
/** All files of a task, with the pictures that it needs from start to end. */
export function filesOf(task, when = "start") {
  const { start, end } = projects[task];
  const all = Object.values({ ...start, a: JSON.stringify(end) }).join("");
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(([name]) =>
        all.includes("res://" + name),
      ),
    ),
    ...{ start, end }[when],
  };
}
/** The 3D task needs the large renderer, the others run everywhere. */
export const renderer = (task) =>
  task === "7-s2" ? "forward_plus" : "gl_compatibility";
