// The projects of the course 3D Adventure in Godot: Moss, a small figure with a red hat, gathers
// mushrooms in a forest and cooks a soup, while a bear walks its rounds. The forest is built from
// simple shapes, so no model has to be downloaded. Each task adds one part of the game.
// The lessons, the videos and the downloads all use these files.
import { text, TASKS } from "./mobile.mjs";

export { TASKS };
const v = (list) => `Vector3(${list.join(", ")})`;
const turned = (list) =>
  v(list.map((degrees) => +((degrees * Math.PI) / 180).toFixed(4)));

/** Colors, and the strength of a light of their own */
const looks = {
  grass: ["0.33, 0.55, 0.27"],
  path: ["0.62, 0.52, 0.36"],
  trunk: ["0.42, 0.28, 0.18"],
  leaf: ["0.16, 0.42, 0.25"],
  leaf2: ["0.24, 0.5, 0.24"],
  stone: ["0.55, 0.58, 0.6"],
  coat: ["0.22, 0.42, 0.68"],
  skin: ["0.95, 0.76, 0.6"],
  hat: ["0.85, 0.22, 0.18"],
  shoe: ["0.3, 0.2, 0.15"],
  dark: ["0.13, 0.12, 0.14"],
  beard: ["0.95, 0.94, 0.9"],
  fur: ["0.45, 0.29, 0.18"],
  nose: ["0.75, 0.58, 0.42"],
  iron: ["0.2, 0.21, 0.25"],
  soup: ["0.95, 0.62, 0.2", 0.6],
  ember: ["1, 0.45, 0.1", 2],
  stem: ["0.95, 0.92, 0.82"],
  cap: ["0.85, 0.22, 0.18"],
};
const meshes = {
  box: (s) => ["BoxMesh", `size = ${v(s)}`],
  ball: ([d, h = d]) => ["SphereMesh", `radius = ${d / 2}\nheight = ${h}`],
  tube: ([d, h, top = d]) => [
    "CylinderMesh",
    `top_radius = ${top / 2}\nbottom_radius = ${d / 2}\nheight = ${h}`,
  ],
};
const shapes = {
  box: (s) => ["BoxShape3D", `size = ${v(s)}`],
  ball: ([d]) => ["SphereShape3D", `radius = ${d / 2}`],
  tube: ([d, h]) => ["CylinderShape3D", `radius = ${d / 2}\nheight = ${h}`],
  pill: ([d, h]) => ["CapsuleShape3D", `radius = ${d / 2}\nheight = ${h}`],
};
/** Any node. Its children follow as further arguments. */
const node = (name, type, props = [], ...kids) => ({
  ...{ name, type, props: [props].flat().filter(Boolean) },
  kids: kids.flat(3).filter(Boolean),
});
const at = (place, turn) => [
  `position = ${v(place)}`,
  turn && `rotation = ${turned(turn)}`,
];
/** Something that can be seen */
const look = (name, kind, size, place, color, turn) => ({
  ...node(name, "MeshInstance3D", at(place, turn)),
  mesh: [kind, size, color],
});
/** Something that can be touched */
const solid = (kind, size, place = [0, 0, 0]) => ({
  ...node("Shape", "CollisionShape3D", at(place)),
  shape: [kind, size],
});
const script = (file) => `script = ExtResource("${file}")`;
/** An instance of another scene */
const copy = (name, file, props = []) => ({
  ...node(name, "", props),
  scene: file,
});

/** Writes a scene. Every mesh, shape and color is written once. */
function scene(root, more = []) {
  const [files, subs] = [new Map(), new Map()];
  const id = (kind, size) =>
    [kind, ...size].join("_").replace(/\./g, "p").replace(/-/g, "m");
  const sub = (key, type, props) => {
    subs.set(key, `[sub_resource type="${type}" id="${key}"]\n${props}`);
    return `SubResource("${key}")`;
  };
  const color = (name) => {
    const [rgb, glow] = looks[name];
    return sub(
      name,
      "StandardMaterial3D",
      `albedo_color = Color(${rgb}, 1)\nroughness = 0.9` +
        (glow
          ? `\nemission_enabled = true\nemission = Color(${rgb}, 1)\nemission_energy_multiplier = ${glow}`
          : ""),
    );
  };
  const lines = [];
  const walk = (one, parent) => {
    const props = [...one.props];
    if (one.mesh) {
      const [kind, size, name] = one.mesh;
      const paint = color(name);
      const [type, text] = meshes[kind](size);
      props.push(
        `mesh = ${sub("m_" + id(kind, size) + "_" + name, type, `material = ${paint}\n${text}`)}`,
      );
    }
    if (one.shape) {
      const [kind, size] = one.shape;
      props.push(
        `shape = ${sub("s_" + id(kind, size), ...shapes[kind](size))}`,
      );
    }
    for (const found of props.join("\n").matchAll(/ExtResource\("(.+?)"\)/g))
      files.set(found[1], "Script");
    if (one.scene) files.set(one.scene, "PackedScene");
    lines.push(
      [
        `[node name="${one.name}"` +
          (one.type ? ` type="${one.type}"` : "") +
          (parent === null ? "" : ` parent="${parent}"`) +
          (one.scene ? ` instance=ExtResource("${one.scene}")` : "") +
          "]",
        ...props,
      ].join("\n"),
    );
    const here =
      parent === null
        ? "."
        : parent === "."
          ? one.name
          : `${parent}/${one.name}`;
    for (const kid of one.kids) walk(kid, here);
  };
  walk(root, null);
  return (
    [
      "[gd_scene format=3]",
      ...[...files].map(
        ([file, type]) =>
          `[ext_resource type="${type}" path="res://${file}" id="${file}"]`,
      ),
      ...subs.values(),
      ...more,
      ...lines,
    ].join("\n\n") + "\n"
  );
}

/** For other games that are built from simple shapes, too */
export const build3d = { at, copy, look, looks, node, scene, script, solid };
/** The same forest each time, from numbers that only look like chance. */
function forest() {
  let seed = 77;
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const spots = [];
  // A wall of trees around the clearing
  for (let n = 0; n < 44; n++) {
    const angle = (n / 44) * 2 * Math.PI;
    const far = 18.4 + (n % 2) * 1.7;
    spots.push([Math.cos(angle) * far, Math.sin(angle) * far, 1.1]);
  }
  // Some trees inside of it
  for (const [x, z] of [
    ...[
      [-5, -2],
      [-8, 5],
      [-11, -3],
      [-3, -9],
      [-9, -10],
      [5, -6],
      [9, -2],
    ],
    ...[
      [11, 5],
      [6, 8],
      [2, -13],
      [12, -9],
      [-4, 12],
      [-13, 9],
      [3, 13],
    ],
  ])
    spots.push([x, z, 0.9]);
  return spots.map(([x, z, s], n) => {
    const size = +(s * (0.9 + chance() * 0.35)).toFixed(2);
    const r = (number) => +(number * size).toFixed(2);
    const color = chance() < 0.5 ? "leaf" : "leaf2";
    return node(
      "Tree" + (n + 1),
      "StaticBody3D",
      at([+x.toFixed(2), 0, +z.toFixed(2)]),
      look("Trunk", "tube", [r(0.5), 1.6], [0, 0.8, 0], "trunk"),
      look("Low", "tube", [r(2.9), r(2.2), 0.3], [0, r(2.2), 0], color),
      look("High", "tube", [r(2.1), r(2), 0], [0, r(3.6), 0], color),
      solid("tube", [r(0.7), 3], [0, 1.5, 0]),
    );
  });
}
/** Stones in three heights. The last one carries the golden mushroom. */
const stones = () =>
  [
    ["Stone1", [-9, 0.4, 0.6], [1.8, 0.8, 1.8]],
    ["Stone2", [-11, 0.8, 1.6], [1.8, 1.6, 1.8]],
    ["Stone3", [-12.9, 1.25, 3.2], [2.2, 2.5, 2.2]],
  ].map(([name, place, size]) =>
    node(
      name,
      "StaticBody3D",
      at(place),
      look("Look", "box", size, [0, 0, 0], "stone"),
      solid("box", size),
    ),
  );
const KETTLE = [3, 0, 2];
const caps = [
  ["red", [-2, 0, -4]],
  ["red", [-7, 0, 1.5]],
  ["blue", [-6.5, 0, -6]],
  ["red", [1, 0, -10]],
  ["blue", [7.5, 0, -8]],
  ["red", [12, 0, 0]],
  ["blue", [8.5, 0, 7.5]],
  ["red", [-1, 0, 10]],
  ["gold", [-12.9, 2.5, 3.2]],
];
const WORLD = [
  '[sub_resource type="ProceduralSkyMaterial" id="sky_look"]\nsky_top_color = Color(0.3, 0.52, 0.8, 1)\nsky_horizon_color = Color(0.85, 0.82, 0.72, 1)\nground_horizon_color = Color(0.6, 0.68, 0.5, 1)',
  '[sub_resource type="Sky" id="sky"]\nsky_material = SubResource("sky_look")',
  '[sub_resource type="Environment" id="world"]\nbackground_mode = 2\nsky = SubResource("sky")\ntonemap_mode = 2\nfog_enabled = true\nfog_light_color = Color(0.75, 0.8, 0.7, 1)\nfog_density = 0.008\nfog_sky_affect = 0.3\nambient_light_sky_contribution = 0.0\nambient_light_source = 2\nambient_light_color = Color(0.72, 0.8, 0.85, 1)\nambient_light_energy = 0.7',
];
const label = (name, place, size, more = []) =>
  node(name, "Label", [
    `offset_left = ${place[0]}.0`,
    `offset_top = ${place[1]}.0`,
    `offset_right = ${place[0] + size[0]}.0`,
    `offset_bottom = ${place[1] + size[1]}.0`,
    "theme_override_colors/font_outline_color = Color(0.1, 0.15, 0.1, 1)",
    "theme_override_constants/outline_size = 8",
    ...more,
  ]);
const middle = "horizontal_alignment = 1";
const big = (size) => `theme_override_font_sizes/font_size = ${size}`;

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  /** Something that lies in the project when the task begins */
  const given = (other) => t >= TASKS.indexOf(other);

  const moss = text(
    "extends CharacterBody3D",
    "# Moss walks with the arrow keys" +
      (from("2-s1") ? ", and jumps with Space." : "."),
    "",
    "const SPEED := 5.0",
    from("2-s1") && "const JUMP := 7.0",
    from("2-s2") && "const GRIP := 30.0 # How quickly the speed changes.",
    "",
    from("3-s2") && ["enum State { IDLE, WALK, AIR }", ""],
    from("3-s2") && "var state := State.IDLE",
    from("3-s1") && "var steps := 0.0",
    from("3-s1") && "",
    "func _physics_process(delta):",
    "	if not is_on_floor():",
    from("2-s1")
      ? [
          "		var pull := 2.2 if velocity.y < 0 else 1.4",
          "		velocity += get_gravity() * pull * delta",
          '	elif Input.is_action_just_pressed("ui_accept"):',
          "		velocity.y = JUMP",
        ]
      : "		velocity += get_gravity() * delta",
    '	var keys := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")',
    "	var way := Vector3(keys.x, 0, keys.y)",
    from("1-s2") && "	way = way.rotated(Vector3.UP, $Pivot.rotation.y)",
    from("2-s2")
      ? [
          "	velocity.x = move_toward(velocity.x, way.x * SPEED, GRIP * delta)",
          "	velocity.z = move_toward(velocity.z, way.z * SPEED, GRIP * delta)",
          "	if way:",
          "		$Body.rotation.y = lerp_angle($Body.rotation.y, atan2(way.x, way.z), 12 * delta)",
        ]
      : ["	velocity.x = way.x * SPEED", "	velocity.z = way.z * SPEED"],
    "	move_and_slide()",
    from("3-s2") ? "	change_state()" : from("3-s1") && "	walk_legs(delta)",
    from("3-s2") && "	if state == State.WALK:",
    from("3-s2") && "		walk_legs(delta)",
    from("1-s2") && [
      "",
      "func _unhandled_input(event):",
      "	if event is InputEventMouseMotion and event.button_mask & MOUSE_BUTTON_MASK_RIGHT:",
      "		$Pivot.rotation.y -= event.relative.x * 0.006",
      "		$Pivot.rotation.x = clampf($Pivot.rotation.x - event.relative.y * 0.006, -1.0, 0.2)",
    ],
    from("3-s1") && [
      "",
      "func walk_legs(delta):",
      "	var fast := Vector2(velocity.x, velocity.z).length()",
      "	steps += fast * delta * 2.5",
      "	var swing := sin(steps) * 0.22 * fast / SPEED",
      "	$Body/FootLeft.position.z = swing",
      "	$Body/FootRight.position.z = -swing",
      "	$Body.position.y = absf(cos(steps)) * 0.08 * fast / SPEED",
    ],
    from("3-s2") && [
      "",
      "func change_state():",
      "	var next := State.IDLE",
      "	if not is_on_floor():",
      "		next = State.AIR",
      "	elif Vector2(velocity.x, velocity.z).length() > 0.5:",
      "		next = State.WALK",
      "	if next == state:",
      "		return",
      "	if state == State.AIR:",
      "		squash(Vector3(1.25, 0.7, 1.25))",
      "	elif next == State.AIR:",
      "		squash(Vector3(0.85, 1.2, 0.85))",
      "	state = next",
      "",
      "func squash(size: Vector3):",
      "	$Body.scale = size",
      "	var tween := create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)",
      '	tween.tween_property($Body, "scale", Vector3.ONE, 0.3)',
    ],
  );
  const mossScene = scene(
    node(
      "Moss",
      "CharacterBody3D",
      from("1-s1") && script("moss.gd"),
      solid("pill", [0.7, 1.5], [0, 0.75, 0]),
      node(
        "Body",
        "Node3D",
        [],
        look("Coat", "tube", [0.8, 0.8, 0.44], [0, 0.55, 0], "coat"),
        look("Head", "ball", [0.56], [0, 1.1, 0], "skin"),
        look("Beard", "ball", [0.44, 0.4], [0, 0.96, 0.13], "beard"),
        look("Nose", "ball", [0.13], [0, 1.1, 0.29], "skin"),
        look("EyeLeft", "ball", [0.08], [0.11, 1.2, 0.24], "dark"),
        look("EyeRight", "ball", [0.08], [-0.11, 1.2, 0.24], "dark"),
        look("Hat", "tube", [0.62, 0.7, 0], [0, 1.6, 0], "hat"),
        look("FootLeft", "box", [0.2, 0.16, 0.34], [0.15, 0.08, 0], "shoe"),
        look("FootRight", "box", [0.2, 0.16, 0.34], [-0.15, 0.08, 0], "shoe"),
      ),
      from("1-s2") &&
        node(
          "Pivot",
          "Node3D",
          ["position = Vector3(0, 1.4, 0)", "rotation = Vector3(-0.4, 0, 0)"],
          node(
            "Arm",
            "SpringArm3D",
            "spring_length = 7.0",
            node("Camera", "Camera3D", "fov = 60.0"),
          ),
        ),
    ),
  );
  const mushroom = text(
    "extends Area3D",
    "",
    from("4-s2") && [
      "signal picked(kind)",
      "",
      'const COLORS := {"red": Color.CRIMSON, "blue": Color.ROYAL_BLUE, "gold": Color.GOLD}',
      "",
      '@export_enum("red", "blue", "gold") var kind := "red"',
      "",
    ],
    "func _ready():",
    "	body_entered.connect(_on_body_entered)",
    from("4-s2") && [
      "	var paint := StandardMaterial3D.new()",
      "	paint.albedo_color = COLORS[kind]",
      "	$Cap.material_override = paint",
    ],
    "",
    "func _process(delta):",
    "	rotate_y(delta)",
    "",
    "func _on_body_entered(body):",
    '	if body.name == "Moss":',
    from("4-s2") && "		picked.emit(kind)",
    "		queue_free()",
  );
  const mushroomScene = scene(
    node(
      "Mushroom",
      "Area3D",
      from("4-s1") && script("mushroom.gd"),
      look("Stem", "tube", [0.18, 0.36, 0.14], [0, 0.18, 0], "stem"),
      look("Cap", "ball", [0.56, 0.42], [0, 0.42, 0], "cap"),
      look("Dot1", "ball", [0.11, 0.06], [0.14, 0.58, 0.1], "stem"),
      look("Dot2", "ball", [0.1, 0.06], [-0.13, 0.57, -0.12], "stem"),
      look("Dot3", "ball", [0.09, 0.06], [-0.08, 0.6, 0.12], "stem"),
      from("4-s1") && solid("ball", [1.2], [0, 0.4, 0]),
    ),
  );
  const kettle = text(
    "extends Area3D",
    "# Tells when Moss wants to cook.",
    "",
    "signal used",
    "",
    "var near := false",
    "",
    "func _ready():",
    "	body_entered.connect(_on_body_entered)",
    "	body_exited.connect(_on_body_exited)",
    "",
    "func _on_body_entered(body):",
    '	if body.name == "Moss":',
    "		near = true",
    "		$Hint.show()",
    "",
    "func _on_body_exited(body):",
    '	if body.name == "Moss":',
    "		near = false",
    "		$Hint.hide()",
    "",
    "func _unhandled_input(event):",
    "	if near and event is InputEventKey and event.pressed and not event.echo:",
    "		if event.keycode == KEY_E:",
    "			used.emit()",
  );
  const kettleScene = scene(
    node(
      "Kettle",
      "Area3D",
      from("5-s1") && script("kettle.gd"),
      node(
        "Pot",
        "StaticBody3D",
        [],
        look("Iron", "tube", [1.3, 0.8, 1.5], [0, 0.7, 0], "iron"),
        look("Soup", "tube", [1.36, 0.06], [0, 1.09, 0], "soup"),
        look("Log1", "tube", [0.2, 1.5], [0, 0.12, 0], "trunk", [90, 40, 0]),
        look("Log2", "tube", [0.2, 1.5], [0, 0.14, 0], "trunk", [90, -40, 0]),
        look("Ember", "ball", [0.7, 0.3], [0, 0.18, 0], "ember"),
        solid("tube", [1.6, 1.2], [0, 0.6, 0]),
      ),
      node("Fire", "OmniLight3D", [
        "position = Vector3(0, 1.8, 0)",
        "light_color = Color(1, 0.6, 0.25, 1)",
        "light_energy = 1.5",
        "omni_range = 5.0",
      ]),
      solid("tube", [4.4, 2], [0, 1, 0]),
      node("Hint", "Label3D", [
        "position = Vector3(0, 2.4, 0)",
        from("5-s1") && "visible = false",
        "billboard = 1",
        'text = "E: cook"',
        "font_size = 64",
        "outline_size = 16",
      ]),
    ),
  );
  const chase = from("6-s2");
  const bear = text(
    "extends CharacterBody3D",
    chase
      ? "# The bear walks its rounds, and follows Moss when it sees them."
      : "# The bear walks its rounds.",
    "",
    chase && ["signal caught", ""],
    "const SPEED := 2.2",
    chase && ["const RUN := 4.0", "const SIGHT := 7.0"],
    "const ROUNDS := [Vector3(6, 0, -11), Vector3(-7, 0, -8), Vector3(-6, 0, 8), Vector3(9, 0, 9)]",
    "",
    "var goal := 0",
    chase && "var hunting := false",
    "@onready var guide: NavigationAgent3D = $Guide",
    chase && '@onready var moss: Node3D = $"../Moss"',
    "",
    "func _ready():",
    "	guide.target_position = ROUNDS[goal]",
    "",
    "func _physics_process(delta):",
    chase && [
      "	hunting = sees_moss()",
      "	if hunting:",
      "		guide.target_position = moss.global_position",
      "		if global_position.distance_to(moss.global_position) < 1.5:",
      "			caught.emit()",
      "			global_position = ROUNDS[0] # Far away from Moss",
      "	elif guide.is_navigation_finished():",
    ],
    !chase && "	if guide.is_navigation_finished():",
    "		goal = (goal + 1) % ROUNDS.size()",
    "		guide.target_position = ROUNDS[goal]",
    "	var way := global_position.direction_to(guide.get_next_path_position())",
    "	way.y = 0",
    chase
      ? "	velocity = way * (RUN if hunting else SPEED)"
      : "	velocity = way * SPEED",
    "	if way:",
    "		rotation.y = lerp_angle(rotation.y, atan2(way.x, way.z), 6 * delta)",
    "	move_and_slide()",
    chase && [
      "",
      "func sees_moss() -> bool:",
      "	var to := moss.global_position - global_position",
      "	# Too far away, or behind its back",
      "	if to.length() > SIGHT or to.dot(global_basis.z) < 0:",
      "		return false",
      "	var up := Vector3.UP",
      "	var ray := PhysicsRayQueryParameters3D.create(global_position + up, moss.global_position + up)",
      "	ray.exclude = [get_rid()]",
      "	var hit := get_world_3d().direct_space_state.intersect_ray(ray)",
      "	return hit and hit.collider == moss",
    ],
  );
  const bearScene = scene(
    node(
      "Bear",
      "CharacterBody3D",
      from("6-s1") && script("bear.gd"),
      solid("pill", [1.2, 2], [0, 1, 0]),
      look("Trunk", "ball", [1.3, 1.6], [0, 1, 0], "fur"),
      look("Head", "ball", [0.9], [0, 1.9, 0.25], "fur"),
      look("Nose", "ball", [0.42, 0.34], [0, 1.8, 0.66], "nose"),
      look("Tip", "ball", [0.14], [0, 1.88, 0.86], "dark"),
      look("EyeLeft", "ball", [0.1], [0.18, 2.06, 0.62], "dark"),
      look("EyeRight", "ball", [0.1], [-0.18, 2.06, 0.62], "dark"),
      look("EarLeft", "ball", [0.32], [0.34, 2.28, 0.15], "fur"),
      look("EarRight", "ball", [0.32], [-0.34, 2.28, 0.15], "fur"),
      look("PawLeft", "ball", [0.42, 0.9], [0.68, 1, 0.15], "fur"),
      look("PawRight", "ball", [0.42, 0.9], [-0.68, 1, 0.15], "fur"),
      look("FootLeft", "box", [0.36, 0.3, 0.6], [0.3, 0.15, 0.1], "fur"),
      look("FootRight", "box", [0.36, 0.3, 0.6], [-0.3, 0.15, 0.1], "fur"),
      from("6-s1") &&
        node("Guide", "NavigationAgent3D", [
          "path_desired_distance = 0.6",
          "target_desired_distance = 1.0",
        ]),
    ),
  );
  const soup = from("5-s2");
  const saves = from("7-s1");
  const loads = from("7-s2");
  const rounds = from("8-s2");
  const main = text(
    "extends Node3D",
    "# The forest: what Moss carries, cooks and remembers.",
    "",
    soup && 'const RECIPE := {"red": 3, "blue": 2}',
    saves && 'const FILE := "user://forest.json"',
    chase && "const HOME := Vector3(0, 0, 6)",
    (soup || chase) && "",
    "var bag := {}",
    saves && "var gone := [] # The names of the picked mushrooms.",
    soup && "var cooked := false",
    rounds && "var time := 0.0",
    rounds && "var playing := false",
    "",
    "func _ready():",
    "	for mushroom in $Mushrooms.get_children():",
    saves
      ? "		mushroom.picked.connect(pick.bind(mushroom.name))"
      : "		mushroom.picked.connect(pick)",
    from("5-s1") && "	$Kettle.used.connect(cook)",
    from("6-s1") && "	$Forest.bake_navigation_mesh(false)",
    chase && "	$Bear.caught.connect(go_home)",
    loads && "	load_game()",
    "	show_bag()",
    rounds && [
      "	# The camera needs a moment to find its place.",
      "	await get_tree().physics_frame",
      "	await get_tree().physics_frame",
      "	get_tree().paused = true",
    ],
    rounds && [
      "",
      "func _process(delta):",
      "	if playing and not cooked:",
      "		time += delta",
      '		$Screen/Time.text = "%d:%02d" % [time / 60, int(time) % 60]',
    ],
    "",
    saves
      ? "func pick(kind: String, who: String):"
      : "func pick(kind: String):",
    "	bag[kind] = bag.get(kind, 0) + 1",
    saves && "	gone.append(who)",
    "	show_bag()",
    saves && "	save_game()",
    "",
    "func show_bag():",
    "	var lines := []",
    "	for kind in bag:",
    '		lines.append("%s: %d" % [kind, bag[kind]])',
    '	$Screen/Bag.text = "\\n".join(lines) if lines else "The bag is empty"',
    from("5-s1") &&
      !soup && [
        "",
        "func cook():",
        '	$Screen/Message.text = "The water is hot, but there is no recipe yet."',
      ],
    soup && [
      "",
      "func cook():",
      "	if cooked:",
      "		return",
      "	var missing := []",
      "	for kind in RECIPE:",
      "		var more: int = RECIPE[kind] - bag.get(kind, 0)",
      "		if more > 0:",
      '			missing.append("%d %s" % [more, kind])',
      "	if missing:",
      '		$Screen/Message.text = "Still missing: " + ", ".join(missing)',
      "		return",
      "	for kind in RECIPE:",
      "		bag[kind] -= RECIPE[kind]",
      "	cooked = true",
      "	show_bag()",
      rounds
        ? '	$Screen/Message.text = "The soup is ready, in %s!\\nEnter: once more" % $Screen/Time.text'
        : '	$Screen/Message.text = "The soup is ready!"',
      '	create_tween().tween_property($Kettle/Fire, "light_energy", 6.0, 1.0)',
      saves && "	save_game()",
    ],
    chase && [
      "",
      "func go_home():",
      "	$Moss.global_position = HOME",
      "	$Moss.velocity = Vector3.ZERO",
      '	$Screen/Message.text = "The bear has carried you home."',
    ],
    saves && [
      "",
      "func save_game():",
      "	var place: Vector3 = $Moss.global_position",
      "	var data := {",
      '		"version": 1,',
      '		"bag": bag,',
      '		"gone": gone,',
      '		"cooked": cooked,',
      rounds && '		"time": time,',
      '		"place": [place.x, place.y, place.z],',
      "	}",
      "	var file := FileAccess.open(FILE, FileAccess.WRITE)",
      '	file.store_string(JSON.stringify(data, "\\t"))',
      '	print("Saved with %d mushrooms picked" % gone.size())',
    ],
    loads && [
      "",
      "func load_game():",
      "	if not FileAccess.file_exists(FILE):",
      "		return",
      "	var data = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
      '	if not data is Dictionary or data.get("version") != 1:',
      '		push_warning("The saved game cannot be read, so a new one begins.")',
      "		return",
      "	for kind in data.bag:",
      "		bag[kind] = int(data.bag[kind])",
      "	gone = data.gone",
      "	cooked = data.cooked",
      rounds && '	time = data.get("time", 0.0)',
      "	$Moss.global_position = Vector3(data.place[0], data.place[1], data.place[2])",
      "	for who in gone:",
      "		$Mushrooms.get_node(who).queue_free()",
      "",
      "func _unhandled_input(event):",
      "	if not event is InputEventKey or not event.pressed or event.echo:",
      "		return",
      "	if event.keycode == KEY_N:",
      rounds
        ? [
            "		start_again()",
            "	elif event.keycode == KEY_ENTER:",
            "		if cooked:",
            "			start_again()",
            "		elif not playing:",
            "			playing = true",
            "			get_tree().paused = false",
            "			$Screen/Title.hide()",
          ]
        : [
            "		DirAccess.remove_absolute(FILE)",
            "		get_tree().reload_current_scene()",
          ],
    ],
    rounds && [
      "",
      "func start_again():",
      "	DirAccess.remove_absolute(FILE)",
      "	get_tree().reload_current_scene()",
    ],
  );
  const grass = text(
    "extends Node3D",
    "# Grows the grass.",
    "",
    "const COUNT := 12000",
    "",
    "@export var blade: Mesh",
    "",
    "func _ready():",
    "	var begun := Time.get_ticks_msec()",
    "	seed(5)",
    from("8-s1")
      ? [
          "	var many := MultiMesh.new()",
          "	many.transform_format = MultiMesh.TRANSFORM_3D",
          "	many.mesh = blade",
          "	many.instance_count = COUNT",
          "	for i in COUNT:",
          "		many.set_instance_transform(i, somewhere())",
          "	var drawn := MultiMeshInstance3D.new()",
          "	drawn.multimesh = many",
          "	drawn.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF",
          "	add_child(drawn)",
        ]
      : [
          "	for i in COUNT:",
          "		var one := MeshInstance3D.new()",
          "		one.mesh = blade",
          "		one.transform = somewhere()",
          "		add_child(one)",
        ],
    '	print("The grass has grown in %d ms" % (Time.get_ticks_msec() - begun))',
    "",
    "func somewhere() -> Transform3D:",
    "	var turned := Basis(Vector3.UP, randf() * TAU).scaled(Vector3.ONE * randf_range(0.6, 1.3))",
    "	return Transform3D(turned, Vector3(randf_range(-18, 18), 0, randf_range(-18, 18)))",
  );
  const numbers = text(
    "extends Label",
    "# Shows how much work the forest is.",
    "",
    "var ms := 0.0",
    "",
    "func _ready():",
    "	RenderingServer.viewport_set_measure_render_time(get_viewport().get_viewport_rid(), true)",
    "",
    "func _process(_delta):",
    "	var now := RenderingServer.viewport_get_measured_render_time_cpu(get_viewport().get_viewport_rid())",
    "	ms = lerpf(ms, now, 0.05)",
    '	text = "Nodes: %d\\nProcessor: %.2f ms" % [get_tree().get_node_count(), ms]',
  );
  const mushrooms =
    t >= TASKS.indexOf("4-s2")
      ? caps
      : from("4-s1")
        ? [["red", [0, 0, 1]]]
        : [];
  const screen = [
    given("4-s2") &&
      label(
        "Bag",
        [20, 16],
        [300, 120],
        [big(24), 'text = "The bag is empty"'],
      ),
    given("5-s1") &&
      label(
        "Message",
        [180, 440],
        [600, 70],
        [big(26), middle, "vertical_alignment = 1"],
      ),
    given("8-s1") &&
      label(
        "Numbers",
        [700, 16],
        [240, 60],
        [big(20), "horizontal_alignment = 2", script("numbers.gd")],
      ),
    given("8-s2") &&
      label("Time", [420, 16], [120, 40], [big(28), middle, 'text = "0:00"']),
    given("8-s2") &&
      label(
        "Title",
        [180, 150],
        [600, 200],
        [
          from("8-s2") ? "" : "visible = false",
          big(40),
          middle,
          "vertical_alignment = 1",
          'text = "Mushroom Soup\nArrow keys: walk   Space: jump\nEnter: start"',
        ],
      ),
  ].filter(Boolean);
  const inside = [
    node(
      "Ground",
      "StaticBody3D",
      [],
      look("Look", "box", [140, 1, 140], [0, -0.5, 0], "grass"),
      solid("box", [140, 1, 140], [0, -0.5, 0]),
    ),
    ...forest(),
    ...stones(),
  ];
  const mainScene = scene(
    node(
      "Main",
      "Node3D",
      [from("8-s2") && "process_mode = 3", from("4-s2") && script("main.gd")],
      node("World", "WorldEnvironment", 'environment = SubResource("world")'),
      node("Sun", "DirectionalLight3D", [
        `rotation = ${turned([-48, 35, 0])}`,
        "light_color = Color(1, 0.92, 0.78, 1)",
        "light_energy = 1.0",
        "shadow_enabled = true",
        "directional_shadow_max_distance = 45.0",
      ]),
      given("6-s1")
        ? node(
            "Forest",
            "NavigationRegion3D",
            'navigation_mesh = SubResource("ways")',
            ...inside,
          )
        : node("Forest", "Node3D", [], ...inside),
      copy("Moss", "moss.tscn", [
        ...at([0, 0, 6]),
        from("8-s2") && "process_mode = 1",
      ]),
      given("4-s1") &&
        node(
          "Mushrooms",
          "Node3D",
          [],
          ...mushrooms.map(([kind, place], n) =>
            copy("Mushroom" + (n + 1), "mushroom.tscn", [
              ...at(place),
              given("4-s2") &&
                kind !== "red" &&
                from("4-s2") &&
                `kind = "${kind}"`,
            ]),
          ),
        ),
      given("5-s1") && copy("Kettle", "kettle.tscn", at(KETTLE)),
      given("6-s1") &&
        copy("Bear", "bear.tscn", [
          ...at([6, 0, -11]),
          from("8-s2") && "process_mode = 1",
        ]),
      given("8-s1") &&
        node("Grass", "Node3D", [
          script("grass.gd"),
          'blade = SubResource("blade")',
        ]),
      !from("1-s2") && node("Camera", "Camera3D", at([0, 6, 14], [-25, 0, 0])),
      screen.length && node("Screen", "CanvasLayer", [], ...screen),
    ),
    [
      ...WORLD,
      given("6-s1") &&
        '[sub_resource type="NavigationMesh" id="ways"]\ngeometry_parsed_geometry_type = 1\nagent_radius = 0.75\nagent_height = 2.0\nagent_max_climb = 0.25',
      given("8-s1") &&
        '[sub_resource type="StandardMaterial3D" id="green"]\nalbedo_color = Color(0.45, 0.68, 0.3, 1)\nroughness = 1.0\n\n[sub_resource type="PrismMesh" id="blade"]\nmaterial = SubResource("green")\nsize = Vector3(0.14, 0.5, 0.04)',
    ].filter(Boolean),
  );
  const all = {
    "main.tscn": mainScene,
    "moss.tscn": mossScene,
    "moss.gd": from("1-s1") && moss,
    "mushroom.tscn": given("4-s1") && mushroomScene,
    "mushroom.gd": from("4-s1") && mushroom,
    "main.gd": from("4-s2") && main,
    "kettle.tscn": given("5-s1") && kettleScene,
    "kettle.gd": from("5-s1") && kettle,
    "bear.tscn": given("6-s1") && bearScene,
    "bear.gd": from("6-s1") && bear,
    "grass.gd": given("8-s1") && grass,
    "numbers.gd": given("8-s1") && numbers,
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export const projects = Object.fromEntries(
  TASKS.slice(0, 16).map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
export const filesOf = (task, when = "start") => projects[task][when];
export const renderer = () => "forward_plus";
export const settingsOf = () =>
  '\n[application]\n\nconfig/name="Mushroom Soup"\nrun/main_scene="res://main.tscn"\n';
