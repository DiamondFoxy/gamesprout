// The files of the course Model and Texture Optimization. The recorder makes the Blender
// files: each task saves its result. The Godot projects are written here.
import { readFileSync } from "node:fs";
import { zstdDecompressSync } from "node:zlib";
import * as three from "./light-3d.mjs";
import {
  extra,
  hudLayer,
  label,
  memoryNumbers,
  numbers,
  png,
} from "./optimize.mjs";

const { node } = three;
/** A Blender file can remember folders of the computer that made it. */
function read(name) {
  const file = readFileSync(new URL("./props/" + name, import.meta.url));
  if (
    name.endsWith(".blend") &&
    /[A-Z]:[\\/][\w .-]+[\\/]/.test(zstdDecompressSync(file).toString("latin1"))
  )
    throw Error(name + " names a folder. Run scripts/videos/blender/clean.py");
  return file;
}
const HEAVY = "well-heavy.glb";
const files = {
  ao: ["Texture2D", "ao.png"],
  rough: ["Texture2D", "rough.png"],
  metal: ["Texture2D", "metal.png"],
  heavy: ["PackedScene", HEAVY],
  well: ["PackedScene", "well.glb"],
  simple: ["PackedScene", "well-light.glb"],
  tree: ["PackedScene", "tree.glb"],
  look: ["Material", "look.tres"],
};
/** A scene in which every file that it names is loaded at the top. */
const scene = (items, { root, own = [] } = {}) => {
  const text = three.scene(items, { own: [...three.skyWorld(), ...own], root });
  const ids = [
    ...new Set([...text.matchAll(/ExtResource\("(\w+)"\)/g)].map((m) => m[1])),
  ];
  return text.replace(
    "[gd_scene format=3]",
    [
      "[gd_scene format=3]",
      ...ids.map((id) => {
        const [type, path] = files[id] ?? ["Script", id + ".gd"];
        return `[ext_resource type="${type}" path="res://${path}" id="${id}"]`;
      }),
    ].join("\n\n"),
  );
};
const light = [three.world, three.sun()];
const ground = three.thing(
  "Ground",
  "box",
  [240, 0.2, 240],
  [0, -0.1, -90],
  "grass",
);
const hud = [hudLayer, label("Numbers", 12, "numbers")];
const world = (name, script, at = [0, 5, 6], rot = [-14, 0, 0]) =>
  scene([
    three.camera(at, rot),
    ...light,
    ground,
    node(name, "Node3D", [`script = ExtResource("${script}")`]),
    ...hud,
  ]);

// ---------- The well ----------
const villageOf = (file) => `extends Node3D
# 1500 wells from one file.
func _ready():
	seed(1)
	var model := preload("res://${file}").instantiate()
	var mesh: Mesh = model.get_node("Well").mesh
	for i in 1500:
		var one := MeshInstance3D.new()
		one.mesh = mesh
		one.position = Vector3(randf_range(-50, 50), 0, randf_range(-100, 0))
		add_child(one)
	model.queue_free()
`;
export const villageHeavy = villageOf(HEAVY);
export const villageLight = villageOf("well.glb");
export const villageNear = `extends Node3D
# 2000 wells. Each one always shows the best shape.
func _ready():
	seed(1)
	var model := preload("res://well.glb").instantiate()
	for i in 2000:
		var place := Vector3(randf_range(-80, 80), 0, randf_range(-180, 0))
		add_shape(model.get_node("Well").mesh, place, 0, 0)
	model.queue_free()

func add_shape(mesh: Mesh, place: Vector3, begin: float, end: float):
	var one := MeshInstance3D.new()
	one.mesh = mesh
	one.position = place
	one.visibility_range_begin = begin
	one.visibility_range_end = end
	# Godot's own simpler shapes stay out of this comparison.
	one.lod_bias = 100.0
	add_child(one)
`;
export const villageLods = villageNear
  .replace(
    "Each one always shows the best shape.",
    "Three shapes, by distance.",
  )
  .replace(
    `		add_shape(model.get_node("Well").mesh, place, 0, 0)`,
    `		add_shape(model.get_node("Well").mesh, place, 0, 20)
		add_shape(model.get_node("Well_LOD1").mesh, place, 20, 50)
		add_shape(model.get_node("Well_LOD2").mesh, place, 50, 0)`,
  );

export const modelNumbers = extra(
  '"\\nModels in memory: %.1f MB" % (Performance.get_monitor(Performance.RENDER_BUFFER_MEM_USED) / 1048576.0)',
);

// ---------- A town ----------
const townOf = (join, more = "") => `extends Node3D
# 100 blocks with 16 houses each. No house is like another one.
func _ready():
	seed(1)
	for x in range(-5, 5):
		for z in 10:
			add_block(Vector3(x * 16 + 8, 0, -z * 16 - 8))

func add_block(middle: Vector3):
	var houses: Array[MeshInstance3D] = []
	for i in 16:
		var house := MeshInstance3D.new()
		var walls := BoxMesh.new()
		walls.size = Vector3(randf_range(1.5, 3), randf_range(2, 7), randf_range(1.5, 3))
		walls.material = StandardMaterial3D.new()
		walls.material.albedo_color = Color.from_hsv(randf_range(0.02, 0.12), 0.4, randf_range(0.5, 0.9))
		house.mesh = walls
		house.position = middle + Vector3(i % 4 * 4 - 6, walls.size.y / 2, floorf(i / 4.0) * 4 - 6)
		add_child(house)
		houses.append(house)
${join}${more}`;
export const townHouses = townOf("");
export const townBlocks = townOf(
  `	join(middle, houses)
`,
  `
func join(middle: Vector3, houses: Array[MeshInstance3D]):
	# One mesh for the whole block. The colors move into the corners.
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for house in houses:
		var part := SurfaceTool.new()
		part.create_from(house.mesh, 0)
		var data := part.commit_to_arrays()
		var colors := PackedColorArray()
		colors.resize(data[Mesh.ARRAY_VERTEX].size())
		colors.fill(house.mesh.material.albedo_color)
		data[Mesh.ARRAY_COLOR] = colors
		var painted := ArrayMesh.new()
		painted.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, data)
		tool.append_from(painted, 0, Transform3D(Basis(), house.position - middle))
		# Near the camera, the houses. Far away, the block.
		house.visibility_range_end = 40.0
	var block := MeshInstance3D.new()
	block.mesh = tool.commit()
	block.position = middle
	block.material_override = preload("res://painted.tres")
	block.visibility_range_begin = 40.0
	add_child(block)
`,
);
const painted = `[gd_resource type="StandardMaterial3D" format=3]

[resource]
vertex_color_use_as_albedo = true
vertex_color_is_srgb = true
`;

// ---------- A forest ----------
const forestOf = (far, end) => `extends Node3D
# 1500 trees with 10,472 triangles each.
func _ready():
	seed(1)
	var model := preload("res://tree.glb").instantiate()
	for i in 1500:
		var place := Vector3(randf_range(-70, 70), 0, randf_range(-160, -3))
		var tree := MeshInstance3D.new()
		tree.mesh = model.get_node("Tree").mesh
		tree.position = place
${end}		add_child(tree)
${far}	model.queue_free()
`;
export const forestModels = forestOf("", "");
export const forestPictures = forestOf(
  `		var card := MeshInstance3D.new()
		card.mesh = preload("res://card.tres")
		card.position = place + Vector3(0, 2, 0)
		card.visibility_range_begin = 25.0
		add_child(card)
`,
  "		tree.visibility_range_end = 25.0\n",
);
/** billboard_mode 2 turns only around the upright axis. */
const card = `[gd_resource type="QuadMesh" format=3]

[ext_resource type="Texture2D" path="res://tree0001.png" id="tree"]

[sub_resource type="StandardMaterial3D" id="look"]
transparency = 2
alpha_scissor_threshold = 0.5
shading_mode = 0
albedo_texture = ExtResource("tree")
billboard_mode = 2

[resource]
material = SubResource("look")
size = Vector2(4, 4)
`;

// ---------- Pictures ----------
/** Smooth noise between 0 and 1 that repeats at the edges of a picture. */
const noise = (cells, seed) => {
  const at = (x, y) => {
    const n =
      Math.sin((x % cells) * 127.1 + (y % cells) * 311.7 + seed) * 43758.5453;
    return n - Math.floor(n);
  };
  return (u, v) => {
    const [x, y] = [u * cells, v * cells];
    const [i, k] = [Math.floor(x), Math.floor(y)];
    const [a, b] = [x - i, y - k].map((f) => f * f * (3 - 2 * f));
    const mix = (p, q, f) => p + (q - p) * f;
    return mix(
      mix(at(i, k), at(i + 1, k), a),
      mix(at(i, k + 1), at(i + 1, k + 1), a),
      b,
    );
  };
};
const gray = (value) => {
  const level = Math.round(255 * Math.min(1, Math.max(0, value)));
  return [level, level, level];
};
/** Rust on plates: how much metal is left, how rough it is, and dark gaps. */
const rust = [noise(6, 1), noise(17, 2), noise(41, 3)];
const metalAt = (u, v) => {
  const level =
    rust[0](u, v) * 0.55 + rust[1](u, v) * 0.3 + rust[2](u, v) * 0.15;
  return Math.min(1, Math.max(0, (level - 0.4) * 9));
};
const gapAt = (u, v) => {
  const side = (x) => Math.abs(((x * 4) % 1) - 0.5) * 2;
  return Math.min(1, (1 - Math.max(side(u), side(v))) * 14 + 0.15);
};
/** The height of cobblestones: the distance to the edge between two of them. */
const stones = (() => {
  const cells = 7;
  const spot = (x, y, seed) => {
    const n =
      Math.sin(
        ((x + cells) % cells) * 91.7 + ((y + cells) % cells) * 47.3 + seed,
      ) * 9871.13;
    return n - Math.floor(n);
  };
  return (u, v) => {
    const [x, y] = [u * cells, v * cells];
    let [first, second] = [9, 9];
    for (let i = Math.floor(x) - 1; i <= Math.floor(x) + 1; i++)
      for (let k = Math.floor(y) - 1; k <= Math.floor(y) + 1; k++) {
        const far = Math.hypot(
          i + 0.2 + spot(i, k, 1) * 0.6 - x,
          k + 0.2 + spot(i, k, 2) * 0.6 - y,
        );
        if (far < first) [first, second] = [far, first];
        else if (far < second) second = far;
      }
    return Math.min(1, (second - first) * 2.6) ** 0.5;
  };
})();
const grain = noise(60, 5);
const painting = (n, size) =>
  png(size, (x, y) => {
    const [u, v] = [x / size, y / size];
    const ring = Math.floor(Math.hypot(u - 0.5, v - 0.5) * (6 + n) * 2);
    const stripe = Math.floor((u + v * ((n % 3) - 1)) * (4 + (n % 5)));
    const hue = ((n * 47 + ring * 25 + stripe * 60) % 360) / 60;
    const part = (k) => {
      const wave = Math.abs(((hue + k) % 6) - 3) - 1;
      return Math.round(70 + 170 * Math.min(1, Math.max(0, wave)));
    };
    return [part(0), part(4), part(2)];
  });
const drawn = {
  "ao.png": () => png(1024, (x, y) => gray(gapAt(x / 1024, y / 1024))),
  "rough.png": () =>
    png(1024, (x, y) => gray(0.95 - metalAt(x / 1024, y / 1024) * 0.65)),
  "metal.png": () => png(1024, (x, y) => gray(metalAt(x / 1024, y / 1024))),
  "stones.png": () =>
    png(1024, (x, y) => {
      const [u, v] = [x / 1024, y / 1024];
      const level = stones(u, v) * (0.75 + grain(u, v) * 0.25);
      return [60 + 110 * level, 58 + 104 * level, 55 + 95 * level].map(
        Math.round,
      );
    }),
  "stones_height.png": () =>
    png(1024, (x, y) => gray(1 - stones(x / 1024, y / 1024))),
  "stones_normal.png": () =>
    png(1024, (x, y) => {
      const at = (i, k) => stones((x + i) / 1024, (y + k) / 1024);
      const way = [(at(-1, 0) - at(1, 0)) * 12, (at(0, 1) - at(0, -1)) * 12, 1];
      const long = Math.hypot(...way);
      return way.map((part) => Math.round(127.5 + (127.5 * part) / long));
    }),
};
const BOARDS = 16;
for (let n = 0; n < BOARDS; n++) {
  drawn[`picture_${n}.png`] = () => painting(n, 2048);
  drawn[`small_${n}.png`] = () => painting(n, 64);
}
const made = {};
const drawnFile = (name) => (made[name] ??= drawn[name]());

const resource = (type, pictures, lines) =>
  [
    `[gd_resource type="${type}" format=3]`,
    pictures
      .map(
        (name) =>
          `[ext_resource type="Texture2D" path="res://${name}.png" id="${name}"]`,
      )
      .join("\n"),
    `[resource]\n${lines.join("\n")}`,
  ].join("\n\n") + "\n";
const threePictures = resource(
  "StandardMaterial3D",
  ["ao", "rough", "metal"],
  [
    "albedo_color = Color(0.72, 0.45, 0.3, 1)",
    "metallic = 1.0",
    'metallic_texture = ExtResource("metal")',
    'roughness_texture = ExtResource("rough")',
    "ao_enabled = true",
    'ao_texture = ExtResource("ao")',
    "uv1_scale = Vector3(2, 1, 1)",
  ],
);
const onePicture = (ready) =>
  resource("ORMMaterial3D", ready ? ["orm"] : [], [
    "albedo_color = Color(0.72, 0.45, 0.3, 1)",
    "ao_enabled = true",
    ...(ready ? ['orm_texture = ExtResource("orm")'] : []),
    "uv1_scale = Vector3(2, 1, 1)",
  ]);
export const pack = `@tool
extends EditorScript
# Puts three gray pictures into the red, green and blue of one picture.
func _run():
	var ao := Image.load_from_file("res://ao.png")
	var rough := Image.load_from_file("res://rough.png")
	var metal := Image.load_from_file("res://metal.png")
	var packed := Image.create(1024, 1024, false, Image.FORMAT_RGB8)
	for y in 1024:
		for x in 1024:
			var red := ao.get_pixel(x, y).r
			var green := rough.get_pixel(x, y).r
			var blue := metal.get_pixel(x, y).r
			packed.set_pixel(x, y, Color(red, green, blue))
	packed.save_png("res://orm.png")
	EditorInterface.get_resource_filesystem().scan()
`;
const cobbles = (more) =>
  resource(
    "StandardMaterial3D",
    ["stones", "stones_normal", "stones_height"],
    [
      'albedo_texture = ExtResource("stones")',
      "roughness = 0.8",
      "normal_enabled = true",
      'normal_texture = ExtResource("stones_normal")',
      ...more,
      'heightmap_texture = ExtResource("stones_height")',
      "uv1_scale = Vector3(8, 8, 8)",
    ],
  );
const costly = cobbles([
  "clearcoat_enabled = true",
  "clearcoat = 0.3",
  "heightmap_enabled = true",
  "heightmap_scale = 4.0",
  "heightmap_deep_parallax = true",
  "heightmap_min_layers = 32",
  "heightmap_max_layers = 64",
]);
const cheap = cobbles([]);

export const galleryAll = `extends Node3D
# 16 pictures with 2048 by 2048 pixels.
func _ready():
	for i in 16:
		var board := MeshInstance3D.new()
		board.mesh = QuadMesh.new()
		board.mesh.size = Vector2(3, 3)
		board.position = Vector3(-2.5 if i % 2 else 2.5, 1.8, -i * 3)
		board.rotation_degrees.y = 60 if i % 2 else -60
		board.material_override = StandardMaterial3D.new()
		board.material_override.albedo_texture = load("res://picture_%d.png" % i)
		add_child(board)
`;
export const galleryStream = `extends Node3D
# 16 pictures. The large ones are only in memory while the camera is near.
var boards: Array[MeshInstance3D] = []
var small: Array[Texture2D] = []

func _ready():
	for i in 16:
		small.append(load("res://small_%d.png" % i))
		var board := MeshInstance3D.new()
		board.mesh = QuadMesh.new()
		board.mesh.size = Vector2(3, 3)
		board.position = Vector3(-2.5 if i % 2 else 2.5, 1.8, -i * 3)
		board.rotation_degrees.y = 60 if i % 2 else -60
		board.material_override = StandardMaterial3D.new()
		board.material_override.albedo_texture = small[i]
		add_child(board)
		boards.append(board)

func _process(_delta):
	for i in 16:
		var large := "res://picture_%d.png" % i
		var look: StandardMaterial3D = boards[i].material_override
		if boards[i].position.distance_to($"../Camera".position) > 10.0:
			look.albedo_texture = small[i]
		elif look.albedo_texture == small[i]:
			# Loads in the background, and is shown when it is ready.
			match ResourceLoader.load_threaded_get_status(large):
				ResourceLoader.THREAD_LOAD_INVALID_RESOURCE:
					ResourceLoader.load_threaded_request(large)
				ResourceLoader.THREAD_LOAD_LOADED:
					look.albedo_texture = ResourceLoader.load_threaded_get(large)
`;
const walk = `extends Camera3D
# Walks through the gallery, and back again.
var time := 0.0

func _process(delta):
	time += delta
	position.z = 4.0 - pingpong(time * 5.0, 46.0)
`;
export const report = `extends Label
# Lists what every model costs, the most expensive one first.
const BUDGET := 5000

func _ready():
	var rows := []
	for part: MeshInstance3D in $"../../Models".find_children("*", "MeshInstance3D", true, false):
		var triangles := 0
		for n in part.mesh.get_surface_count():
			triangles += int(part.mesh.surface_get_arrays(n)[Mesh.ARRAY_INDEX].size() / 3.0)
		rows.append([triangles, part.get_parent().name, part.mesh.get_surface_count()])
	rows.sort_custom(func(a, b): return a[0] > b[0])
	for row in rows:
		text += "%s: %d triangles, %d materials" % [row[1], row[0], row[2]]
		text += "  too much!\\n" if row[0] > BUDGET else "\\n"
`;
const instance = (name, id, at) =>
  `[node name="${name}" parent="Models" instance=ExtResource("${id}")]\nposition = Vector3(${at.join(", ")})`;

const crowd = (name, script, start, end, same = {}, view = []) => ({
  start: {
    "main.tscn": world(name, script, ...view),
    [script + ".gd"]: start,
    "numbers.gd": numbers,
    ...same,
  },
  end: {
    "main.tscn": world(name, script, ...view),
    [script + ".gd"]: end,
    "numbers.gd": numbers,
    ...same,
  },
});
export const projects = {
  "4-s2": crowd("Village", "village", villageHeavy, villageLight, {
    [HEAVY]: 0,
    "well.glb": 0,
    "numbers.gd": modelNumbers,
  }),
  "5-s1": crowd("Village", "village", villageNear, villageLods, {
    "well.glb": 0,
  }),
  "5-s2": crowd(
    "Town",
    "town",
    townHouses,
    townBlocks,
    {
      "painted.tres": painted,
    },
    [
      [0, 14, 6],
      [-16, 0, 0],
    ],
  ),
  "6-s2": crowd(
    "Forest",
    "forest",
    forestModels,
    forestPictures,
    {
      "tree.glb": 0,
      "tree0001.png": 0,
      "card.tres": card,
    },
    [
      [0, 4, 6],
      [-6, 0, 0],
    ],
  ),
  "7-s1": {
    start: {
      "main.tscn": scene([
        three.camera([0, 1, 2.6], [0, 0, 0], ["fov = 45.0"]),
        ...light,
        three.thing("Ball", "ball", [1.6], [0, 1, 0], "plain", {
          more: ['material_override = ExtResource("look")'],
        }),
        hudLayer,
        label("Numbers", 12, "numbers"),
      ]),
      "numbers.gd": memoryNumbers,
      "look.tres": threePictures,
      "packed.tres": onePicture(false),
      "pack.gd": pack.split("\n").slice(0, 3).join("\n") + "\n",
      "ao.png": 1,
      "rough.png": 1,
      "metal.png": 1,
    },
  },
  "7-s2": {
    start: {
      "main.tscn": scene([
        three
          .camera([0, 1.8, 4], [0, 0, 0])
          .replace(
            "current = true",
            'current = true\nscript = ExtResource("walk")',
          ),
        ...light,
        three.thing("Ground", "box", [12, 0.2, 70], [0, -0.1, -24], "floor"),
        node("Gallery", "Node3D", ['script = ExtResource("gallery")']),
        hudLayer,
        label("Numbers", 12, "numbers"),
      ]),
      "gallery.gd": galleryAll,
      "walk.gd": walk,
      "numbers.gd": memoryNumbers,
      ...Object.fromEntries(
        Array.from({ length: BOARDS }, (_, n) => [
          [`picture_${n}.png`, 1],
          [`small_${n}.png`, 1],
        ]).flat(),
      ),
    },
  },
  "8-s1": {
    start: {
      "main.tscn": scene([
        three.camera([0, 1.2, 0], [-24, 0, 0]),
        ...light,
        three.thing("Street", "box", [40, 0.2, 40], [0, -0.1, -10], "plain", {
          more: ['material_override = ExtResource("look")'],
        }),
        ...hud,
      ]),
      "numbers.gd": numbers,
      "look.tres": costly,
      "stones.png": 1,
      "stones_normal.png": 1,
      "stones_height.png": 1,
    },
  },
  "8-s2": {
    start: {
      "main.tscn": scene([
        three.camera([0, 2.6, 8], [-6, 0, 0], ["fov = 50.0"]),
        ...light,
        ground,
        node("Models", "Node3D"),
        instance("OldWell", "heavy", [-3.4, 0, 0]),
        instance("NewWell", "simple", [0, 0, 0]),
        instance("Tree", "tree", [3.4, 0, 0]),
        hudLayer,
        label("Report", 12, "", ""),
      ]),
      [HEAVY]: 0,
      "well-light.glb": 0,
      "tree.glb": 0,
    },
  },
};
projects["7-s1"].end = {
  ...projects["7-s1"].start,
  "packed.tres": onePicture(true),
  "pack.gd": pack,
  "main.tscn": projects["7-s1"].start["main.tscn"].replace(
    "res://look.tres",
    "res://packed.tres",
  ),
  "orm.png": 1,
};
drawn["orm.png"] = () =>
  png(1024, (x, y) => [
    gray(gapAt(x / 1024, y / 1024))[0],
    gray(0.95 - metalAt(x / 1024, y / 1024) * 0.65)[0],
    gray(metalAt(x / 1024, y / 1024))[0],
  ]);
projects["7-s2"].end = {
  ...projects["7-s2"].start,
  "gallery.gd": galleryStream,
};
projects["8-s1"].end = { ...projects["8-s1"].start, "look.tres": cheap };
projects["8-s2"].end = {
  ...projects["8-s2"].start,
  "main.tscn": projects["8-s2"].start["main.tscn"]
    .replace(
      "[gd_scene format=3]",
      '[gd_scene format=3]\n\n[ext_resource type="Script" path="res://report.gd" id="report"]',
    )
    .replace(
      /(name="Report"[^[]*?text = "")/,
      '$1\nscript = ExtResource("report")',
    ),
  "report.gd": report,
};
export const filesOf = (task, when = "start") =>
  Object.fromEntries(
    Object.entries(projects[task][when]).map(([name, text]) => [
      name,
      text === 0 ? read(name) : text === 1 ? drawnFile(name) : text,
    ]),
  );
/** The Blender tasks, and what each begins with. */
const begins = {
  "1-s1": "start",
  "1-s2": "1-s1",
  "2-s1": "1-s2",
  "2-s2": "2-s1",
  "3-s1": "2-s2",
  "3-s2": "3-s1",
  "4-s1": "3-s2",
  "6-s1": "tree",
};
const exported = { "4-s1": "well.glb", "6-s1": "tree0001.png" };
export const blender = Object.keys(begins);
export const filesFor = (task) => ({
  start: { "well.blend": read(begins[task] + ".blend") },
  finished: {
    "well.blend": read(task + ".blend"),
    ...(exported[task] ? { [exported[task]]: read(exported[task]) } : {}),
  },
});
export const renderer = () => "forward_plus";
