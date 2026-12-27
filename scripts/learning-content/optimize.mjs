// The projects of the course Optimization in Godot: scenes and scripts as text.
// Every project shows its own numbers. Lessons, videos and downloads use them.
import { deflateSync, crc32 } from "node:zlib";
import * as three from "./light-3d.mjs";

const { node } = three;

// ---------- Pictures ----------
/** A PNG file from a function that gives [red, green, blue] for each pixel. */
export function png(size, pixel) {
  const rows = Buffer.alloc(size * (size * 3 + 1));
  let at = 0;
  for (let y = 0; y < size; y++) {
    rows[at++] = 0;
    for (let x = 0; x < size; x++)
      for (const value of pixel(x, y)) rows[at++] = value;
  }
  const chunk = (name, data) => {
    const body = Buffer.concat([Buffer.from(name), data]);
    const all = Buffer.alloc(body.length + 8);
    all.writeUInt32BE(data.length, 0);
    body.copy(all, 4);
    all.writeUInt32BE(crc32(body), body.length + 4);
    return all;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0);
  head.writeUInt32BE(size, 4);
  head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", head),
    chunk("IDAT", deflateSync(rows, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
/** Bricks, each with a shade of its own. */
const bricks = (size) =>
  png(size, (x, y) => {
    const [w, h] = [size / 16, size / 32];
    const row = Math.floor(y / h);
    const moved = x + (row % 2) * (w / 2);
    const gap = size / 512;
    if (y % h < gap || moved % w < gap) return [176, 170, 160];
    const shade = ((Math.floor(moved / w) % 16) * 37 + row * 91) % 40;
    return [150 + shade, 70 + shade / 2, 55 + shade / 3];
  });
const tiles = (size) =>
  png(size, (x, y) =>
    (Math.floor((x * 32) / size) + Math.floor((y * 32) / size)) % 2
      ? [235, 235, 230]
      : [40, 45, 60],
  );
const made = {};
const pictures = {
  "wall.png": () => bricks(4096),
  "tiles.png": () => tiles(1024),
};
const picture = (name) => (made[name] ??= pictures[name]());
export const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>\n`;
const leaves = svg(
  128,
  128,
  [
    [30, 30],
    [92, 26],
    [60, 64],
    [24, 96],
    [98, 92],
  ]
    .map(
      ([x, y]) =>
        `<path d="M${x} ${y - 24}q22 22 0 46q-22-24 0-46z" fill="#5fa04e"/><path d="M${x} ${y - 24}v46" stroke="#2f6b33" stroke-width="3"/>`,
    )
    .join(""),
);
const gems = ["#d9534f", "#f0ad4e", "#5cb85c", "#5bc0de", "#8a6fd1", "#e377c2"];
const gem = (color, x = 0) =>
  `<path d="M${x + 16} 2l12 10-12 18L${x + 4} 12z" fill="${color}"/><path d="M${x + 16} 2l5 10-5 18-5-18z" fill="#fff" opacity=".35"/>`;

// ---------- Scripts ----------
export const numbers = `extends Label
# Shows what one picture costs. The times are smoothed.
var frame := 0.0
var card := 0.0

func _ready():
	# Without a limit, times can be compared.
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	RenderingServer.viewport_set_measure_render_time(get_viewport().get_viewport_rid(), true)

func _process(delta):
	var view := get_viewport().get_viewport_rid()
	frame = lerpf(frame, delta * 1000.0, 0.03)
	card = lerpf(card, RenderingServer.viewport_get_measured_render_time_gpu(view), 0.03)
	var calls := Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
	var triangles := Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)
	text = "Frame: %.2f ms\\nGraphics card: %.2f ms\\nDraw calls: %d\\nTriangles: %d" % [
		frame, card, calls, triangles]
`;
export const extra = (line) => numbers.trimEnd() + "\n\ttext += " + line + "\n";
export const memoryNumbers = extra(
  '"\\nPictures in memory: %.1f MB" % (Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)',
);
const orphanNumbers = extra(
  '"\\nForgotten nodes: %d" % Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)',
);
export const forest = `extends Node3D
# Plants 400 trees.
func _ready():
	seed(1)
	var trunk := CylinderMesh.new()
	trunk.height = 2.0
	trunk.top_radius = 0.2
	trunk.bottom_radius = 0.25
	var crown := SphereMesh.new()
	crown.radius = 1.2
	crown.height = 2.4
	for i in 400:
		var place := Vector3(randf_range(-30, 30), 0, randf_range(-60, 0))
		for part in [[trunk, 1.0, Color.SADDLE_BROWN], [crown, 2.8, Color.FOREST_GREEN]]:
			var one := MeshInstance3D.new()
			one.mesh = part[0]
			one.position = place + Vector3.UP * part[1]
			one.material_override = StandardMaterial3D.new()
			one.material_override.albedo_color = part[2]
			add_child(one)
`;
const sheepBody = (check) => `extends Node3D
# 300 sheep. Each walks away from the nearest other one.
var sheep: Array[MeshInstance3D] = []
var near: Array[MeshInstance3D] = []

func _ready():
	seed(1)
	for i in 300:
		var one := MeshInstance3D.new()
		one.mesh = preload("res://sheep.tres")
		one.position = Vector3(randf_range(-20, 20), 0.4, randf_range(-35, 0))
		add_child(one)
		sheep.append(one)
	near.assign(sheep)

func _process(delta):
	var start := Time.get_ticks_usec()
	for i in sheep.size():
${check}		var away := sheep[i].position - near[i].position
		sheep[i].position += away.normalized() * delta * 0.3
	$"../Hud/Search".text = "Sheep: %.2f ms" % ((Time.get_ticks_usec() - start) / 1000.0)

func nearest(me: MeshInstance3D) -> MeshInstance3D:
	var best := me
	var far := INF
	for other in sheep:
		var way := me.position.distance_squared_to(other.position)
		if other != me and way < far:
			far = way
			best = other
	return best
`;
export const sheepAll = sheepBody("\t\tnear[i] = nearest(sheep[i])\n");
export const sheepSome = sheepBody(
  "\t\tif (Engine.get_process_frames() + i) % 20 == 0:\n\t\t\tnear[i] = nearest(sheep[i])\n",
);
const crates = (first, inside) => `extends Node3D
# 2000 crates on a square.
func _ready():
	var box := BoxMesh.new()
${first}	for i in 2000:
		var crate := MeshInstance3D.new()
		crate.mesh = box
		crate.position = Vector3(i % 50 - 24.5, 0.5, -floorf(i / 50.0) * 1.5) * Vector3(1.4, 1, 1)
${inside}		crate.material_override = look
		add_child(crate)
`;
const crateLook = (tabs) =>
  `${tabs}var look := StandardMaterial3D.new()\n${tabs}look.albedo_color = Color.PERU\n`;
export const cratesMany = crates("", crateLook("\t\t"));
export const cratesOne = crates(crateLook("\t"), "");
export const grassNodes = `extends Node3D

const COUNT := 20000

func _ready():
	seed(1)
	var blade: Mesh = preload("res://blade.tres")
	for i in COUNT:
		var one := MeshInstance3D.new()
		one.mesh = blade
		one.position = Vector3(randf_range(-15, 15), 0.25, randf_range(-25, 2))
		add_child(one)
`;
export const grassMulti = `extends Node3D

const COUNT := 20000

func _ready():
	seed(1)
	var blade: Mesh = preload("res://blade.tres")
	var many := MultiMesh.new()
	many.transform_format = MultiMesh.TRANSFORM_3D
	many.mesh = blade
	many.instance_count = COUNT
	for i in COUNT:
		var place := Vector3(randf_range(-15, 15), 0.25, randf_range(-25, 2))
		many.set_instance_transform(i, Transform3D(Basis(), place))
	var meadow := MultiMeshInstance3D.new()
	meadow.multimesh = many
	add_child(meadow)
`;
const ruin = (body) => `extends Node3D
# 1500 stones, and no two have the same size.
func _ready():
	seed(1)
	var look := StandardMaterial3D.new()
	look.albedo_color = Color.DARK_KHAKI
${body}
func stone() -> BoxMesh:
	var mesh := BoxMesh.new()
	mesh.size = Vector3(randf_range(0.5, 1.4), randf_range(0.3, 0.7), 0.6)
	return mesh

func place(i: int) -> Vector3:
	return Vector3(i % 30 - 14.5, 0.3 + fmod(floorf(i / 30.0), 5.0) * 0.6, -5.0 - floorf(i / 150.0) * 3.0)
`;
export const ruinParts = ruin(`	for i in 1500:
		var one := MeshInstance3D.new()
		one.mesh = stone()
		one.position = place(i)
		one.material_override = look
		add_child(one)
`);
export const ruinWhole = ruin(`	var tool := SurfaceTool.new()
	for i in 1500:
		tool.append_from(stone(), 0, Transform3D(Basis(), place(i)))
	var wall := MeshInstance3D.new()
	wall.mesh = tool.commit()
	wall.material_override = look
	add_child(wall)
`);
const bushScript = `extends MultiMeshInstance3D
# 300 cards with leaves, one behind the other.
func _ready():
	seed(1)
	multimesh = MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	multimesh.mesh = QuadMesh.new()
	multimesh.mesh.size = Vector2(5, 5)
	multimesh.instance_count = 300
	for i in 300:
		var place := Vector3(randf_range(-2, 2), randf_range(1, 3), -2.0 - i * 0.02)
		multimesh.set_instance_transform(i, Transform3D(Basis(Vector3.BACK, randf() * TAU), place))
`;
const statue = (more) => `extends Node3D
# 150 copies of a stone with many triangles.
func _ready():
	seed(1)
	var stone := rough_stone()
${more}	var look := StandardMaterial3D.new()
	look.albedo_color = Color.SLATE_GRAY
	for i in 150:
		var one := MeshInstance3D.new()
		one.mesh = stone
		one.material_override = look
		one.position = Vector3((i % 10 - 4.5) * 3.0, 0.8, -floorf(i / 10.0) * 5.0)
		add_child(one)

func rough_stone() -> ArrayMesh:
	var ball := SphereMesh.new()
	ball.radial_segments = 128
	ball.rings = 64
	var bumps := FastNoiseLite.new()
	bumps.frequency = 0.8
	var parts := ball.get_mesh_arrays()
	var points: PackedVector3Array = parts[Mesh.ARRAY_VERTEX]
	for i in points.size():
		points[i] *= 1.6 + bumps.get_noise_3dv(points[i] * 3.0) * 0.6
	parts[Mesh.ARRAY_VERTEX] = points
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, parts)
	return mesh
`;
export const statueFull = statue("");
export const statueLod = statue(`	var maker := ImporterMesh.new()
	maker.add_surface(Mesh.PRIMITIVE_TRIANGLES, stone.surface_get_arrays(0))
	maker.generate_lods(25, 60, [])
	stone = maker.get_mesh()
`);
const village = `extends Node3D
# 300 houses in rows.
func _ready():
	for i in 300:
		var house: Node3D = preload("res://house.tscn").instantiate()
		house.position = Vector3((i % 12 - 5.5) * 5.0, 0, -floorf(i / 12.0) * 6.0)
		add_child(house)
`;
export const land = (parts) => `extends Node3D
# Hills from 400 times 400 squares, cut into PARTS times PARTS pieces.
const SIZE := 400
const PARTS := ${parts}

var hills := FastNoiseLite.new()

func _ready():
	hills.frequency = 0.02
	var look := StandardMaterial3D.new()
	look.albedo_color = Color.OLIVE_DRAB
	var step := roundi(float(SIZE) / PARTS)
	for i in PARTS * PARTS:
		var part := MeshInstance3D.new()
		part.mesh = piece(i % PARTS * step, floori(float(i) / PARTS) * step, step)
		part.material_override = look
		add_child(part)

func piece(left: int, top: int, step: int) -> ArrayMesh:
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for z in step:
		for x in step:
			for corner in [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]:
				tool.add_vertex(point(left + x + corner[0], top + z + corner[1]))
	tool.generate_normals()
	return tool.commit()

func point(x: int, z: int) -> Vector3:
	return Vector3(x - SIZE / 2.0, hills.get_noise_2d(x, z) * 12.0 - 6.0, z - SIZE / 2.0)
`;
const market = `extends Node3D
# 1500 pots stand behind the wall.
func _ready():
	seed(1)
	for i in 1500:
		var pot := MeshInstance3D.new()
		pot.mesh = SphereMesh.new()
		pot.mesh.radius = randf_range(0.3, 0.5)
		pot.mesh.height = pot.mesh.radius * 2.0
		pot.material_override = StandardMaterial3D.new()
		pot.material_override.albedo_color = Color.from_hsv(randf(), 0.6, 0.8)
		pot.position = Vector3(i % 50 - 24.5, 0.4, -14.0 - floorf(i / 50.0))
		add_child(pot)
`;
const glide = `extends Camera3D
# Moves slowly, so that flicker can be seen.
var time := 0.0

func _process(delta):
	time += delta
	position.x = sin(time * 0.5) * 1.5
`;
const treasure = (body, first) => `extends Node2D
# 3000 gems in six colors.
${first}
func _ready():
	seed(1)
	for i in 3000:
		var one := Sprite2D.new()
${body}		one.position = Vector2(randf_range(20, 940), randf_range(150, 520))
		add_child(one)
`;
export const gemsMany = treasure(
  '\t\tone.texture = load("res://gem%d.svg" % (i % 6))\n',
  "",
);
export const gemsAtlas = treasure(
  `		one.texture = SHEET
		one.region_enabled = true
		one.region_rect = Rect2(i % 6 * 32, 0, 32, 32)
`,
  'const SHEET := preload("res://gems.svg")\n',
);
export const cloudsSlow = `shader_type spatial;
render_mode unshaded;

float dots(vec2 at) {
	vec3 mixed = fract(vec3(at.xyx) * 0.1031);
	mixed += dot(mixed, mixed.yzx + 33.33);
	return fract((mixed.x + mixed.y) * mixed.z);
}

float soft(vec2 at) {
	vec2 cell = floor(at);
	vec2 part = smoothstep(0.0, 1.0, fract(at));
	float top = mix(dots(cell), dots(cell + vec2(1, 0)), part.x);
	float low = mix(dots(cell + vec2(0, 1)), dots(cell + vec2(1, 1)), part.x);
	return mix(top, low, part.y);
}

void fragment() {
	float cloud = 0.0;
	// 6 rounds would look the same. This shader does a hundred times as much.
	for (int i = 0; i < 600; i++) {
		float size = pow(2.0, float(i % 6));
		cloud += soft((UV + TIME * 0.02) * size * 3.0 + size * 7.3) / size / 197.0;
	}
	ALBEDO = mix(vec3(0.25, 0.5, 0.85), vec3(1.0), smoothstep(0.35, 0.65, cloud));
}
`;
export const cloudsFast = `shader_type spatial;
render_mode unshaded;

uniform sampler2D noise : repeat_enable;

void fragment() {
	float cloud = texture(noise, UV + TIME * 0.02).r;
	ALBEDO = mix(vec3(0.25, 0.5, 0.85), vec3(1.0), smoothstep(0.35, 0.65, cloud));
}
`;
const door = (body) => `extends Node3D
# Space opens the next room. The cube shows whether the game stands still.
var longest := 0.0
var asked := false

func _process(delta):
	$Cube.rotation.y += delta * 3.0
	$Cube.position.x = sin(Time.get_ticks_msec() / 300.0) * 1.5
	if asked:
		longest = maxf(longest, delta * 1000.0)
		$Hud/Longest.text = "Longest frame: %.0f ms" % longest
	if Input.is_action_just_pressed("ui_accept") and not asked:
		asked = true
${body}
func enter(room: PackedScene):
	add_child(room.instantiate())
`;
export const doorBlocks = door(`		enter(load("res://room.tscn"))
`);
export const doorStreams =
  door(`		ResourceLoader.load_threaded_request("res://room.tscn")
	if asked and ResourceLoader.load_threaded_get_status("res://room.tscn") == ResourceLoader.THREAD_LOAD_LOADED:
		enter(ResourceLoader.load_threaded_get("res://room.tscn"))
`);
const fountain = (end) => `extends Node3D
# Throws 100 drops a second.
var drops: Array[MeshInstance3D] = []

func _physics_process(delta):
	for i in 2:
		var drop := MeshInstance3D.new()
		drop.mesh = preload("res://drop.tres")
		drop.set_meta("speed", Vector3(randf_range(-2, 2), 8, randf_range(-2, 2)))
		add_child(drop)
		drops.append(drop)
	for drop in drops.duplicate():
		var speed: Vector3 = drop.get_meta("speed") + Vector3.DOWN * 9.8 * delta
		drop.set_meta("speed", speed)
		drop.position += speed * delta
		if drop.position.y < 0.0:
			drops.erase(drop)
			${end}
`;
export const fountainLeaks = fountain("remove_child(drop)");
export const fountainFrees = fountain("drop.queue_free()");
export const mill = `extends Node3D
# Each blade moves a little by itself, which costs time.
func _process(delta):
	$Wheel.rotation.z += delta
	for blade in $Wheel.get_children():
		blade.scale.y = 1.0 + sin($Wheel.rotation.z * 3.0 + blade.rotation.z) * 0.1
`;
const mills = `extends Node3D
# 1500 mills all around the camera.
func _ready():
	seed(1)
	for i in 1500:
		var one: Node3D = preload("res://mill.tscn").instantiate()
		one.position = Vector3(randf_range(-60, 60), 0, randf_range(-60, 60))
		add_child(one)
`;
const quality = `extends Node3D
# Turns slowly around a yard with many lamps.
func _process(delta):
	$Arm.rotation.y += delta * 0.1
`;
export const settings = `extends Node
# The keys 1, 2 and 3 choose how many pixels the 3D world gets.
const SCALES := { KEY_1: 0.5, KEY_2: 0.75, KEY_3: 1.0 }

func _unhandled_key_input(event):
	if event.pressed and event.keycode in SCALES:
		var view := get_viewport()
		view.scaling_3d_mode = Viewport.SCALING_3D_MODE_FSR
		view.scaling_3d_scale = SCALES[event.keycode]
		$"../Hud/Scale".text = "3D pixels: %d %%" % (SCALES[event.keycode] * 100)
`;

// ---------- Scenes ----------
export const label = (name, y, script, text = "") =>
  node(
    name,
    "Label",
    [
      "offset_left = 20.0",
      `offset_top = ${y}.0`,
      "theme_override_colors/font_color = Color(1, 1, 1, 1)",
      "theme_override_colors/font_outline_color = Color(0, 0, 0, 1)",
      "theme_override_constants/outline_size = 8",
      "theme_override_font_sizes/font_size = 26",
      `text = "${text}"`,
      ...(script ? [`script = ExtResource("${script}")`] : []),
    ],
    "Hud",
  );
export const hudLayer = node("Hud", "CanvasLayer");
export const hud = [hudLayer, label("Numbers", 12, "numbers")];
export const ground = three.thing(
  "Ground",
  "box",
  [140, 0.2, 160],
  [0, -0.1, -40],
  "grass",
);
export const world = [three.world, three.sun()];
export const eye = (at = [0, 3, 8], rot = [-12, 0, 0], more) =>
  three.camera(at, rot, more);
/** three.scene, with a type for every file that the nodes name. */
export const scene = (items, { own = [], root, sky } = {}) => {
  const text = three.scene(items, {
    own: [...three.skyWorld(sky), ...own],
    root,
  });
  const ids = [
    ...new Set([...text.matchAll(/ExtResource\("(\w+)"\)/g)].map((m) => m[1])),
  ];
  return text.replace(
    "[gd_scene format=3]",
    ["[gd_scene format=3]", ...ids.map(resource)].join("\n\n"),
  );
};
const files = {
  leaves: ["Texture2D", "leaves.svg"],
  wall_picture: ["Texture2D", "wall.png"],
  tiles_picture: ["Texture2D", "tiles.png"],
  clouds_shader: ["Shader", "clouds.gdshader"],
};
const resource = (id) => {
  const [type, path] = files[id] ?? ["Script", id + ".gd"];
  return `[ext_resource type="${type}" path="res://${path}" id="${id}"]`;
};
export const group = (name, script) =>
  node(name, "Node3D", [`script = ExtResource("${script}")`]);
export const plain = (
  kind,
  props,
  color,
) => `[gd_resource type="${kind}" format=3]

[sub_resource type="StandardMaterial3D" id="look"]
albedo_color = Color(${color}, 1)

[resource]
material = SubResource("look")
${props}
`;
const quad = (name, material, size, at, rot) =>
  node(name, "MeshInstance3D", [
    `position = Vector3(${at.join(", ")})`,
    ...(rot ? [`rotation = Vector3(${rot.join(", ")})`] : []),
    `mesh = SubResource("${name.toLowerCase()}_mesh")`,
    `material_override = SubResource("${material}")`,
    ...(size ? [] : []),
  ]);
const quadMesh = (name, w, h) =>
  `[sub_resource type="QuadMesh" id="${name.toLowerCase()}_mesh"]\nsize = Vector2(${w}, ${h})`;

const bushScene = (mode) =>
  scene(
    [
      eye([0, 2, 5], [0, 0, 0]),
      ...world,
      ground,
      node("Bush", "MultiMeshInstance3D", [
        'material_override = SubResource("leaf")',
        'script = ExtResource("bush")',
      ]),
      ...hud,
    ],
    {
      own: [
        `[sub_resource type="StandardMaterial3D" id="leaf"]
resource_local_to_scene = true
transparency = ${mode}
cull_mode = 2
albedo_texture = ExtResource("leaves")`,
      ],
    },
  );
const houseScene = (near = [], far = []) => {
  const items = [
    ...[
      ["Walls", "box", [3, 2.4, 3], [0, 1.2, 0], "wall"],
      ["Roof", "cone", [4.6, 1.6], [0, 3.2, 0], "roof"],
      ["Door", "box", [0.8, 1.6, 0.1], [0, 0.8, 1.55], "wood"],
      ["WindowLeft", "ball", [0.6], [-1, 1.5, 1.5], "dark"],
      ["WindowRight", "ball", [0.6], [1, 1.5, 1.5], "dark"],
      ["Chimney", "tube", [0.5, 1.4], [0.9, 3.2, 0], "red"],
      ["Bush", "ball", [1.4], [-2, 0.5, 1.2], "leaf"],
    ].map(([name, kind, size, at, look]) =>
      three.thing(name, kind, size, at, look, { more: near }),
    ),
    three.thing("Simple", "box", [3.4, 3.4, 3.4], [0, 1.7, 0], "roof", {
      more: far,
    }),
  ];
  return three
    .scene(items)
    .replace(
      '[node name="Main" type="Node3D"]',
      '[node name="House" type="Node3D"]',
    );
};
const wall = (more = []) => [
  three.thing("Wall", "box", [60, 9, 0.5], [0, 4.5, -11], "wall"),
  ...more,
];
const occluder = node(
  "Occluder",
  "OccluderInstance3D",
  ['occluder = SubResource("cover")'],
  "Wall",
);
const millScene = (more = []) =>
  three
    .scene([
      three.thing("Tower", "tube", [0.8, 4], [0, 2, 0], "wall"),
      node("Wheel", "Node3D", ["position = Vector3(0, 3.8, 0.6)"]),
      ...[0, 90, 180, 270].map((angle, i) =>
        three.thing(
          "Blade" + (i + 1),
          "box",
          [0.25, 3.2, 0.05],
          [0, 0, i * 0.02],
          "wood",
          { rot: [0, 0, angle / 2], parent: "Wheel" },
        ),
      ),
      ...more,
    ])
    .replace(
      '[node name="Main" type="Node3D"]',
      '[node name="Mill" type="Node3D"]\nscript = ExtResource("mill")',
    )
    .replace(
      "[gd_scene format=3]",
      '[gd_scene format=3]\n\n[ext_resource type="Script" path="res://mill.gd" id="mill"]',
    );
const importOf = (file, params) => `[remap]

importer="texture"

[deps]

source_file="res://${file}"

[params]

${params.join("\n")}
detect_3d/compress_to=0
`;
const wallImport = (mode, limit) =>
  importOf("wall.png", [
    `compress/mode=${mode}`,
    "mipmaps/generate=true",
    `process/size_limit=${limit}`,
  ]);
const tilesImport = (mipmaps) =>
  importOf("tiles.png", ["compress/mode=0", `mipmaps/generate=${mipmaps}`]);

/** One world with a script that fills it. */
export const filled = (script, view = [], more = [], options) =>
  scene(
    [eye(...view), ...world, ground, group("Things", script), ...more, ...hud],
    options,
  );
export const both = (same, start, end) => ({
  start: { "numbers.gd": numbers, ...same, ...start },
  end: { "numbers.gd": numbers, ...same, ...end },
});
const cloudScene = (more = "") =>
  scene(
    [
      eye([0, 0, 2], [0, 0, 0]),
      three.world,
      quad("Clouds", "cloud_look", true, [0, 0, 0]),
      ...hud,
    ],
    {
      own: [
        quadMesh("Clouds", 6, 3.4),
        ...(more
          ? [
              '[sub_resource type="FastNoiseLite" id="noise"]',
              '[sub_resource type="NoiseTexture2D" id="noise_picture"]\nseamless = true\nnoise = SubResource("noise")',
            ]
          : []),
        `[sub_resource type="ShaderMaterial" id="cloud_look"]\nshader = ExtResource("clouds_shader")${more}`,
      ],
    },
  );

export const projects = {
  "1-s1": {
    start: {
      "forest.gd": forest,
      "main.tscn": scene([
        eye(),
        ...world,
        ground,
        group("Trees", "forest"),
        hudLayer,
        label("Numbers", 12),
      ]),
    },
    end: {
      "forest.gd": forest,
      "numbers.gd": numbers,
      "main.tscn": scene([
        eye(),
        ...world,
        ground,
        group("Trees", "forest"),
        ...hud,
      ]),
    },
  },
  "1-s2": both(
    {
      "sheep.tres": plain(
        "CapsuleMesh",
        "radius = 0.35\nheight = 1.0",
        "0.95, 0.95, 0.9",
      ),
      "main.tscn": filled("sheep", [], [], {}).replace(
        '[node name="Numbers"',
        label("Search", 172) + '\n\n[node name="Numbers"',
      ),
    },
    { "sheep.gd": sheepAll },
    { "sheep.gd": sheepSome },
  ),
  "2-s1": both(
    {
      "main.tscn": filled("crates", [
        [0, 12, 16],
        [-22, 0, 0],
      ]),
    },
    { "crates.gd": cratesMany },
    { "crates.gd": cratesOne },
  ),
  "2-s2": both(
    {
      "blade.tres": plain(
        "BoxMesh",
        "size = Vector3(0.05, 0.5, 0.05)",
        "0.45, 0.75, 0.3",
      ),
      "main.tscn": filled("grass"),
    },
    { "grass.gd": grassNodes },
    { "grass.gd": grassMulti },
  ),
  "3-s1": both(
    {
      "main.tscn": filled("ruin", [
        [0, 8, 10],
        [-22, 0, 0],
      ]),
    },
    { "ruin.gd": ruinParts },
    { "ruin.gd": ruinWhole },
  ),
  "3-s2": both(
    { "bush.gd": bushScript, "leaves.svg": leaves },
    { "main.tscn": bushScene(1) },
    { "main.tscn": bushScene(2) },
  ),
  "4-s1": both(
    { "main.tscn": filled("stones") },
    { "stones.gd": statueFull },
    { "stones.gd": statueLod },
  ),
  "4-s2": both(
    {
      "village.gd": village,
      "main.tscn": filled("village", [
        [0, 7, 12],
        [-14, 0, 0],
      ]),
    },
    { "house.tscn": houseScene([], ["visible = false"]) },
    {
      "house.tscn": houseScene(
        ["visibility_range_end = 45.0"],
        ["visibility_range_begin = 45.0"],
      ),
    },
  ),
  "5-s1": both(
    {
      "main.tscn": scene([
        eye([0, 6, 0], [-8, 0, 0]),
        ...world,
        group("Land", "land"),
        ...hud,
      ]),
    },
    { "land.gd": land(1) },
    { "land.gd": land(16) },
  ),
  "5-s2": both(
    { "market.gd": market },
    {
      "main.tscn": filled(
        "market",
        [
          [0, 2, 4],
          [0, 0, 0],
        ],
        wall(),
      ),
    },
    {
      "main.tscn": filled(
        "market",
        [
          [0, 2, 4],
          [0, 0, 0],
        ],
        wall([occluder]),
        {
          own: [
            '[sub_resource type="BoxOccluder3D" id="cover"]\nsize = Vector3(60, 9, 0.4)',
          ],
        },
      ),
    },
  ),
  "6-s1": both(
    {
      "numbers.gd": memoryNumbers,
      "wall.png": 0,
      "main.tscn": scene(
        [
          eye([0, 2, 4], [0, 0, 0]),
          ...world,
          ground,
          quad("Wall", "brick", true, [0, 2, 0]),
          ...hud,
        ],
        {
          own: [
            quadMesh("Wall", 8, 5),
            '[sub_resource type="StandardMaterial3D" id="brick"]\nalbedo_texture = ExtResource("wall_picture")',
          ],
        },
      ),
    },
    { "wall.png.import": wallImport(0, 0) },
    { "wall.png.import": wallImport(2, 2048) },
  ),
  "6-s2": both(
    {
      "glide.gd": glide,
      "tiles.png": 0,
      "main.tscn": scene(
        [
          eye([0, 1.4, 4], [-6, 0, 0], ['script = ExtResource("glide")']),
          ...world,
          quad("Floor", "tile", true, [0, 0, -45], [-1.5708, 0, 0]),
          ...hud,
        ],
        {
          own: [
            quadMesh("Floor", 100, 100),
            '[sub_resource type="StandardMaterial3D" id="tile"]\nalbedo_texture = ExtResource("tiles_picture")\nuv1_scale = Vector3(6, 6, 6)',
          ],
        },
      ),
    },
    { "tiles.png.import": tilesImport(false) },
    { "tiles.png.import": tilesImport(true) },
  ),
  "7-s1": both(
    {
      "gems.svg": svg(
        192,
        32,
        gems.map((color, i) => gem(color, i * 32)).join(""),
      ),
      "main.tscn": `[gd_scene format=3]

[ext_resource type="Script" path="res://treasure.gd" id="treasure"]

[ext_resource type="Script" path="res://numbers.gd" id="numbers"]

[node name="Main" type="Node2D"]
script = ExtResource("treasure")

${node("Back", "ColorRect", ["z_index = -1", "offset_right = 960.0", "offset_bottom = 540.0", "color = Color(0.17, 0.2, 0.32, 1)"])}

${hud.join("\n\n")}
`,
      ...Object.fromEntries(
        gems.map((color, i) => [`gem${i}.svg`, svg(32, 32, gem(color))]),
      ),
    },
    { "treasure.gd": gemsMany },
    { "treasure.gd": gemsAtlas },
  ),
  "7-s2": both(
    {},
    { "clouds.gdshader": cloudsSlow, "main.tscn": cloudScene() },
    {
      "clouds.gdshader": cloudsFast,
      "main.tscn": cloudScene(
        '\nshader_parameter/noise = SubResource("noise_picture")',
      ),
    },
  ),
  "8-s1": both(
    {
      "wall.png": 0,
      "wall.png.import": wallImport(0, 0),
      "room.tscn": scene([quad("Wall", "brick", true, [0, 2.5, -4])], {
        own: [
          quadMesh("Wall", 14, 7),
          '[sub_resource type="StandardMaterial3D" id="brick"]\nalbedo_texture = ExtResource("wall_picture")',
        ],
      })
        .replace(
          /\[sub_resource type="(ProceduralSkyMaterial|Sky|Environment)"[^[]*/g,
          "",
        )
        .replace('[node name="Main"', '[node name="Room"'),
      "main.tscn": scene(
        [
          eye([0, 2, 6], [0, 0, 0]),
          ...world,
          ground,
          three.thing("Cube", "box", [1, 1, 1], [0, 1.4, 0], "red"),
          hudLayer,
          label("Longest", 12, "", "Press Space"),
        ],
        { root: "door" },
      ),
    },
    { "door.gd": doorBlocks },
    { "door.gd": doorStreams },
  ),
  "8-s2": both(
    {
      "numbers.gd": orphanNumbers,
      "drop.tres": plain(
        "SphereMesh",
        "radius = 0.08\nheight = 0.16\nradial_segments = 8\nrings = 4",
        "0.3, 0.65, 0.95",
      ),
      "main.tscn": filled("fountain", [
        [0, 2.5, 6],
        [0, 0, 0],
      ]),
    },
    { "fountain.gd": fountainLeaks },
    { "fountain.gd": fountainFrees },
  ),
  "9-s1": both(
    { "mill.gd": mill, "mills.gd": mills, "main.tscn": filled("mills") },
    { "mill.tscn": millScene() },
    {
      "mill.tscn": millScene([
        node("Enabler", "VisibleOnScreenEnabler3D", [
          "aabb = AABB(-2.5, 0, -1, 5, 6.5, 2.5)",
        ]),
      ]),
    },
  ),
  "9-s2": both(
    {
      "yard.gd": quality,
      "main.tscn": "",
    },
    {},
    { "settings.gd": settings },
  ),
};
const yard = (more = []) =>
  scene(
    [
      node("Arm", "Node3D"),
      three
        .camera([0, 5, 13], [-18, 0, 0])
        .replace('parent="."', 'parent="Arm"'),
      ...world,
      ground,
      ...Array.from({ length: 36 }, (_, i) => {
        const [x, z] = [(i % 6) * 3 - 7.5, Math.floor(i / 6) * 3 - 7.5];
        return three.thing(
          `Post${i + 1}`,
          "tube",
          [0.5, 2],
          [x, 1, z],
          "chrome",
        );
      }),
      ...Array.from({ length: 24 }, (_, i) => {
        const angle = (i / 24) * Math.PI * 2;
        const far = i % 2 ? 8 : 4;
        return node(`Lamp${i + 1}`, "OmniLight3D", [
          `position = Vector3(${(Math.cos(angle) * far).toFixed(2)}, 1.5, ${(Math.sin(angle) * far).toFixed(2)})`,
          `light_color = Color(${[1, 0.6, 0.4].map((c, n) => ((c + i * (n + 1) * 0.13) % 1).toFixed(2)).join(", ")}, 1)`,
          "light_energy = 2.0",
          "omni_range = 7.0",
          "shadow_enabled = true",
        ]);
      }),
      ...hud,
      label("Scale", 172, "", "3D pixels: 100 %"),
      ...more,
    ],
    {
      root: "yard",
      // Effects that cost time for every pixel.
      sky: [
        "ssr_enabled = true",
        "ssao_enabled = true",
        "ssil_enabled = true",
        "volumetric_fog_enabled = true",
        "volumetric_fog_density = 0.01",
      ],
    },
  );
projects["9-s2"].start["main.tscn"] = yard();
projects["9-s2"].end["main.tscn"] = yard([
  node("Settings", "Node", ['script = ExtResource("settings")']),
]);

/** All files of a task. A picture is named with 0 and made here. */
export const filesOf = (task, when = "start") =>
  Object.fromEntries(
    Object.entries(projects[task][when]).map(([name, text]) => [
      name,
      text === 0 ? picture(name) : text,
    ]),
  );
/** Lines for project.godot. The learner switches the last one on. */
export const settingsOf = (task, when) =>
  task === "5-s2" && when === "end"
    ? "\n[rendering]\n\nocclusion_culling/use_occlusion_culling=true\n"
    : "";
/** 2D shows its draw calls with the small renderer, too. */
export const renderer = (task) =>
  task === "7-s1" ? "gl_compatibility" : "forward_plus";
