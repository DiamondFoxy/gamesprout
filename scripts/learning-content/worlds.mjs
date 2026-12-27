// The projects of the course Large Worlds in Godot: scenes and scripts as text.
// They use the label with numbers and the helpers of the optimization course.
import * as three from "./light-3d.mjs";
import {
  both,
  extra,
  eye,
  filled,
  ground,
  group,
  hud,
  label,
  plain,
  scene,
  svg,
  world,
} from "./optimize.mjs";

const { node } = three;
/** The first lines of a script with these numbers in the corner. */
const longest = `extends Label
# Shows the longest frame. The start of the game does not count.
var longest := 0.0
var time := 0.0

func _process(delta):
	time += delta
	if time > 2.0:
		longest = maxf(longest, delta * 1000.0)
	text = "Longest frame: %.0f ms" % longest
`;
const flight = (speed) => `extends Camera3D
# Flies forward by itself.
func _process(delta):
	position.z -= ${speed}.0 * delta
`;
const longestLabel = label("Longest", 172, "longest");
const count = (name, y = 172) => label(name, y, "");
const flyingEye = (at, rot) => eye(at, rot, ['script = ExtResource("flight")']);

// ---------- 2D ----------
const tile = (color, spot) =>
  svg(
    32,
    32,
    `<path d="M0 0h32v32H0z" fill="${color}"/><path d="M6 8h5M20 5h4M12 20h6M25 24h4M4 27h4" stroke="${spot}" stroke-width="2"/>`,
  );
const walker = svg(
  40,
  40,
  '<circle cx="20" cy="22" r="16" fill="#3f7fbf"/><circle cx="20" cy="16" r="11" fill="#f2c9a1"/><path d="M9 14q1-11 11-11t11 11q-11-5-22 0z" fill="#6b3f20"/>',
);
const gem = svg(
  32,
  32,
  '<path d="M16 2l12 10-12 18L4 12z" fill="#e8445a"/><path d="M16 2l5 10-5 18-5-18z" fill="#fff" opacity=".4"/>',
);
const hero2D = `extends Sprite2D

func _process(delta):
	position += Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * 700.0 * delta
`;
const chunkScript = `extends Node2D
# One part of the world: 8 by 8 tiles, and sometimes a gem.
const TILES := [preload("res://water.svg"), preload("res://sand.svg"), preload("res://grass.svg")]

func fill(place: Vector2i, noise: FastNoiseLite):
	for i in 64:
		var tile := Sprite2D.new()
		tile.position = Vector2(i % 8, floorf(i / 8.0)) * 32.0 + Vector2(16, 16)
		var height := noise.get_noise_2dv(position + tile.position)
		tile.texture = TILES[0 if height < -0.15 else 1 if height < 0.0 else 2]
		add_child(tile)
	$Gem.visible = hash(place) % 2 == 0
	$Gem.move_to_front()
`;
const chunkScene = `[gd_scene format=3]

[ext_resource type="Script" path="res://chunk.gd" id="chunk"]

[ext_resource type="Texture2D" path="res://gem.svg" id="gem"]

[node name="Chunk" type="Node2D"]
script = ExtResource("chunk")

[node name="Gem" type="Sprite2D" parent="."]
position = Vector2(128, 128)
texture = ExtResource("gem")
`;
const world2D = (body, more = "") => `extends Node2D
# Each chunk is 256 points wide.
const SIZE := 256.0
${body}
func _init():
	noise.frequency = 0.0015

func add_chunk(place: Vector2i):
	var chunk := preload("res://chunk.tscn").instantiate()
	chunk.position = place * SIZE
	add_child(chunk)
	chunk.fill(place, noise)
	chunks[place] = chunk
${more}`;
const all2D = world2D(`const WORLD := 50

var noise := FastNoiseLite.new()
var chunks := {}

func _ready():
	for x in WORLD:
		for y in WORLD:
			add_chunk(Vector2i(x, y))

func _process(_delta):
	$"../Hud/Count".text = "Chunks: %d" % chunks.size()
`);
export const near2D = world2D(`const NEAR := 3

var noise := FastNoiseLite.new()
var chunks := {}

func _process(_delta):
	var here := Vector2i(($"../Hero".position / SIZE).floor())
	for x in range(here.x - NEAR, here.x + NEAR + 1):
		for y in range(here.y - NEAR, here.y + NEAR + 1):
			if not chunks.has(Vector2i(x, y)):
				add_chunk(Vector2i(x, y))
	for place in chunks.keys():
		if maxi(absi(place.x - here.x), absi(place.y - here.y)) > NEAR + 1:
			chunks[place].queue_free()
			chunks.erase(place)
	$"../Hud/Count".text = "Chunks: %d" % chunks.size()
`);
const collecting = `
func collect():
	for place in chunks:
		var one: Sprite2D = chunks[place].get_node("Gem")
		if one.visible and one.global_position.distance_to($"../Hero".position) < 40.0:
			one.visible = false
			gems += 1
			$"../Hud/Gems".text = "Gems: %d" % gems
`;
const gems = (script) =>
  script
    .replace("var chunks := {}\n", "var chunks := {}\nvar gems := 0\n")
    .replace(
      "func _process(_delta):\n",
      "func _process(_delta):\n\tcollect()\n",
    );
export const forgets = gems(near2D) + collecting;
export const remembers = forgets
  .replace("var gems := 0\n", "var gems := 0\nvar taken := {}\n")
  .replace(
    "\tchunks[place] = chunk\n",
    '\tchunks[place] = chunk\n\tif taken.has(place):\n\t\tchunk.get_node("Gem").visible = false\n',
  )
  .replace("\t\t\tgems += 1\n", "\t\t\tgems += 1\n\t\t\ttaken[place] = true\n");
const flat = (...labels) => `[gd_scene format=3]

[ext_resource type="Script" path="res://world.gd" id="world"]

[ext_resource type="Script" path="res://hero.gd" id="hero"]

[ext_resource type="Texture2D" path="res://hero.svg" id="look"]

[ext_resource type="Script" path="res://numbers.gd" id="numbers"]

[node name="Main" type="Node2D"]

[node name="World" type="Node2D" parent="."]
script = ExtResource("world")

[node name="Hero" type="Sprite2D" parent="."]
position = Vector2(6400, 6400)
texture = ExtResource("look")
script = ExtResource("hero")

[node name="Camera" type="Camera2D" parent="Hero"]

${[...hud, ...labels].join("\n\n")}
`;
const files2D = {
  "hero.gd": hero2D,
  "hero.svg": walker,
  "gem.svg": gem,
  "water.svg": tile("#4a90c2", "#7fb8dd"),
  "sand.svg": tile("#e0cc94", "#c9b273"),
  "grass.svg": tile("#6cab58", "#4d8a3f"),
  "chunk.gd": chunkScript,
  "chunk.tscn": chunkScene,
};

// ---------- Terrain ----------
const colored = `	var look := StandardMaterial3D.new()
	look.vertex_color_use_as_albedo = true
	look.vertex_color_is_srgb = true
`;
const landscape = (heights, noises, colors) => `extends Node3D
# A land from 150 times 150 squares.
const SIZE := 150
${noises}
func _ready():
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for z in SIZE:
		for x in SIZE:
			for corner in [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]:
				var point := Vector3(x + corner[0], 0, z + corner[1])
				point.y = height(point.x, point.z)
				tool.set_color(color(point.y))
				tool.add_vertex(point - Vector3(SIZE, 0, SIZE) / 2.0)
	tool.generate_normals()
	var land := MeshInstance3D.new()
	land.mesh = tool.commit()
${colored}	land.material_override = look
	add_child(land)

func height(x: float, z: float) -> float:
${heights}
func color(y: float) -> Color:
${colors}`;
const green = "\treturn Color.OLIVE_DRAB\n";
export const flatLand = landscape("\treturn 0.0\n", "", green)
  .replace("height(x: float, z: float)", "height(_x: float, _z: float)")
  .replace("color(y: float)", "color(_y: float)");
export const hillyLand = landscape(
  `	var y := hills.get_noise_2d(x, z) * 8.0
	var mountain := mountains.get_noise_2d(x, z)
	return y + maxf(0.0, mountain) * 60.0
`,
  `
var hills := FastNoiseLite.new()
var mountains := FastNoiseLite.new()

func _init():
	hills.seed = 1
	hills.frequency = 0.03
	mountains.seed = 2
	mountains.frequency = 0.008
`,
  `	if y > 16.0:
		return Color.WHITE
	return Color.SLATE_GRAY if y > 9.0 else Color.OLIVE_DRAB
`,
);
const valley = (more) => `extends Node3D
# Hills from 64 times 64 squares, and balls that fall on them.
const SIZE := 64

var hills := FastNoiseLite.new()

func _ready():
	hills.seed = 4
	hills.frequency = 0.04
	var heights := PackedFloat32Array()
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for z in SIZE + 1:
		for x in SIZE + 1:
			heights.append(hills.get_noise_2d(x, z) * 8.0)
			tool.add_vertex(Vector3(x - SIZE / 2.0, heights[-1], z - SIZE / 2.0))
			if x < SIZE and z < SIZE:
				var i := z * (SIZE + 1) + x
				for corner in [i, i + 1, i + SIZE + 2, i, i + SIZE + 2, i + SIZE + 1]:
					tool.add_index(corner)
	tool.generate_normals()
	var land := MeshInstance3D.new()
	land.mesh = tool.commit()
	land.material_override = StandardMaterial3D.new()
	land.material_override.albedo_color = Color.OLIVE_DRAB
	add_child(land)
${more}`;
const rainOfBalls = `extends Node3D
# Lets a ball fall five times a second.
func _ready():
	seed(1)
	while true:
		await get_tree().create_timer(0.2).timeout
		var ball: RigidBody3D = preload("res://ball.tscn").instantiate()
		ball.position = Vector3(randf_range(-12, 12), 14, randf_range(-20, 4))
		add_child(ball)
`;
const ballScene = `[gd_scene format=3]

[sub_resource type="StandardMaterial3D" id="look"]
albedo_color = Color(0.85, 0.3, 0.25, 1)

[sub_resource type="SphereMesh" id="mesh"]
material = SubResource("look")

[sub_resource type="SphereShape3D" id="shape"]

[node name="Ball" type="RigidBody3D"]

[node name="Look" type="MeshInstance3D" parent="."]
mesh = SubResource("mesh")

[node name="Shape" type="CollisionShape3D" parent="."]
shape = SubResource("shape")
`;
export const valleyShape = valley(`	var shape := HeightMapShape3D.new()
	shape.map_width = SIZE + 1
	shape.map_depth = SIZE + 1
	shape.map_data = heights
	var body := StaticBody3D.new()
	var collision := CollisionShape3D.new()
	collision.shape = shape
	body.add_child(collision)
	add_child(body)
`);
export const valleyOpen = valley("");

const around = `	var camera: Vector3 = $"../Camera".position
	var here := Vector2i(roundi(camera.x / SIZE), roundi(camera.z / SIZE))
	for x in range(here.x - NEAR, here.x + NEAR + 1):
		for z in range(here.y - NEAR, here.y + NEAR + 1):
			var place := Vector2i(x, z)
			if not chunks.has(place):
				chunks[place] = null
				order(place)
	for place in chunks.keys():
		var far := maxi(absi(place.x - here.x), absi(place.y - here.y))
		if far > NEAR + 1 and chunks[place]:
			chunks[place].queue_free()
			chunks.erase(place)
`;
const endless = (vars, tidy, order) => `extends Node3D
# An endless land. Chunks near the camera are built, the others go away.
const SIZE := 40.0
const NEAR := 4

var chunks := {}
var hills := FastNoiseLite.new()
var look := StandardMaterial3D.new()
${vars}
func _ready():
	hills.frequency = 0.01
	look.albedo_color = Color.OLIVE_DRAB

func _process(_delta):
${tidy}${around}
func order(place: Vector2i):
${order}
func show_chunk(place: Vector2i, mesh: ArrayMesh):
	var chunk := MeshInstance3D.new()
	chunk.mesh = mesh
	chunk.material_override = look
	chunk.position = Vector3(place.x, 0, place.y) * SIZE
	add_child(chunk)
	chunks[place] = chunk

func build(place: Vector2i) -> ArrayMesh:
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for z in 40:
		for x in 40:
			for corner in [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]:
				var point := Vector3(x + corner[0] - 20.0, 0, z + corner[1] - 20.0)
				point.y = hills.get_noise_2d(place.x * SIZE + point.x, place.y * SIZE + point.z) * 25.0
				tool.add_vertex(point)
	tool.generate_normals()
	return tool.commit()
`;
export const landBlocks = endless(
  "",
  "",
  "\tshow_chunk(place, build(place))\n",
);
export const landThreads = endless(
  "var tasks: Array[int] = []\n",
  `	for task in tasks.duplicate():
		if WorkerThreadPool.is_task_completed(task):
			WorkerThreadPool.wait_for_task_completion(task)
			tasks.erase(task)
`,
  `	tasks.append(WorkerThreadPool.add_task(func():
		show_chunk.call_deferred(place, build(place))))
`,
);
const planting = (vars, work, order, more) => `extends Node3D
# An endless forest with 250 trees in each chunk.
const SIZE := 40.0
const NEAR := 3

var chunks := {}
${vars}
func _process(_delta):
${work}${around}
func order(place: Vector2i):
	var chunk := Node3D.new()
	chunk.position = Vector3(place.x, 0, place.y) * SIZE
	add_child(chunk)
	chunks[place] = chunk
	for i in 250:
${order}
func plant(chunk: Node3D):
	if not is_instance_valid(chunk):
		return
	var tree := MeshInstance3D.new()
	tree.mesh = preload("res://tree.tres")
	tree.position = Vector3(randf_range(-20, 20), 1.5, randf_range(-20, 20))
	chunk.add_child(tree)
${more}`;
export const forestAtOnce = planting("", "", "\t\tplant(chunk)\n", "");
export const forestInTurns = planting(
  "var jobs: Array[Callable] = []\n",
  "\twork()\n",
  "\t\tjobs.append(plant.bind(chunk))\n",
  `
func work():
	var start := Time.get_ticks_usec()
	while jobs and Time.get_ticks_usec() - start < 1000:
		jobs.pop_back().call()
`,
);
const view = (detail) => `extends Node3D
# 13 times 13 chunks around the camera, each 40 metres wide.
const SIZE := 40.0

var hills := FastNoiseLite.new()

func _ready():
	hills.frequency = 0.01
	var look := StandardMaterial3D.new()
	look.albedo_color = Color.OLIVE_DRAB
	for x in range(-6, 7):
		for z in range(-6, 7):
			var chunk := MeshInstance3D.new()
			chunk.mesh = build(Vector2i(x, z), squares(maxi(absi(x), absi(z))))
			chunk.material_override = look
			chunk.position = Vector3(x, 0, z) * SIZE
			add_child(chunk)

func squares(far: int) -> int:
${detail}
func build(place: Vector2i, count: int) -> ArrayMesh:
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	var step := SIZE / count
	for z in count:
		for x in count:
			for corner in [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]:
				var point := Vector3(x + corner[0], 0, z + corner[1]) * step - Vector3(20, 0, 20)
				point.y = hills.get_noise_2d(place.x * SIZE + point.x, place.y * SIZE + point.z) * 25.0
				tool.add_vertex(point)
	tool.generate_normals()
	return tool.commit()
`;
export const viewFine = view("\treturn 32\n").replace(
  "squares(far: int)",
  "squares(_far: int)",
);
export const viewCoarse = view(`	if far <= 1:
		return 32
	return 16 if far <= 3 else 8
`);

// ---------- Many things ----------
const meadow = (line) => `extends Node3D
# 13 times 13 chunks with 4000 blades of grass each.
func _ready():
	seed(1)
	for i in 169:
		var many := MultiMesh.new()
		many.transform_format = MultiMesh.TRANSFORM_3D
		many.mesh = preload("res://blade.tres")
		many.instance_count = 4000
		for n in 4000:
			var place := Vector3(randf_range(-10, 10), 0.25, randf_range(-10, 10))
			many.set_instance_transform(n, Transform3D(Basis(), place))
		var grass := MultiMeshInstance3D.new()
		grass.multimesh = many
		grass.position = Vector3(i % 13 - 6, 0, -floorf(i / 13.0)) * 20.0
${line}		add_child(grass)
`;
export const meadowAll = meadow("");
export const meadowNear = meadow("\t\tgrass.visibility_range_end = 60.0\n");
const sparks = (vars, take, give) => `extends Node3D
# 300 sparks begin and 300 end in every step.
var flying: Array[Node3D] = []
${vars}var usual := 0.0

func _physics_process(_delta):
	var start := Time.get_ticks_usec()
	for i in 300:
		var spark := take()
		spark.position = Vector3(randf_range(-12, 12), randf_range(0, 8), randf_range(-20, -5))
		flying.append(spark)
	while flying.size() > 1500:
		give(flying.pop_front())
	usual = lerpf(usual, (Time.get_ticks_usec() - start) / 1000.0, 0.05)
	$"../Hud/Count".text = "Sparks: %.2f ms" % usual

func take() -> Node3D:
${take}
func give(spark: Node3D):
${give}`;
export const sparksNew = sparks(
  "",
  `	var spark: Node3D = preload("res://spark.tscn").instantiate()
	add_child(spark)
	return spark
`,
  "\tspark.queue_free()\n",
);
export const sparksPool = sparks(
  "var waiting: Array[Node3D] = []\n",
  `	if waiting:
		var old: Node3D = waiting.pop_back()
		old.visible = true
		return old
	var spark: Node3D = preload("res://spark.tscn").instantiate()
	add_child(spark)
	return spark
`,
  `	spark.visible = false
	waiting.append(spark)
`,
);
const sparkScene = three
  .scene([
    three.thing("Light", "ball", [0.25], [0, 0, 0], "bulb"),
    three.thing("Tail", "cone", [0.18, 0.7], [0, 0.4, 0], "red"),
    three.thing("Ring", "tube", [0.4, 0.04], [0, 0, 0], "eye"),
  ])
  .replace('[node name="Main"', '[node name="Spark"');

// ---------- Far away ----------
const traveller = `extends Node3D
# The robot stands 10,000 kilometres away from the middle of the world.
var time := 0.0

func _ready():
	$Player.position = Vector3(10000000, 0, 0)

func _process(delta):
	time += delta
	$Player.position.z = sin(time) * 2.0
	$Player.rotation.y = time * 0.3
	$Hud/Count.text = "Distance from the middle: %.0f m" % $Player.position.length()
`;
export const travels = traveller;
export const shifts =
  traveller.replace(
    "\ttime += delta\n",
    "\ttime += delta\n\tif $Player.position.length() > 1000.0:\n\t\tmove_world(-$Player.position)\n",
  ) +
  `
func move_world(way: Vector3):
	for thing in get_children():
		if thing is Node3D:
			thing.position += way
`;
const farScene = () => {
  const inside = (item) =>
    typeof item === "string"
      ? item
          .replace('parent="Robot"', 'parent="Player/Robot"')
          .replace(
            'name="Robot" type="Node3D" parent="."',
            'name="Robot" type="Node3D" parent="Player"',
          )
      : {
          ...item,
          text: (mesh) =>
            item.text(mesh).replace('parent="Robot"', 'parent="Player/Robot"'),
        };
  return scene(
    [
      node("Player", "Node3D"),
      eye([0, 1.6, 4.5], [-6, 0, 0]).replace('parent="."', 'parent="Player"'),
      ...world,
      ...three.robot([0, 0, 0]).map(inside),
      ...hud,
      count("Count"),
    ],
    { root: "far" },
  );
};
const bowl = (body) => `extends Node3D
# 700 balls that are pulled to 70 places.
var balls: Array[RigidBody3D] = []

func _ready():
	seed(1)
	for i in 700:
		var ball: RigidBody3D = preload("res://ball.tscn").instantiate()
		var bowl_place := Vector3(i % 7 - 3, 0, -floorf(i / 7.0 / 10.0) * 1.2) * 9.0
		ball.position = bowl_place + Vector3(randf_range(-2, 2), 1.0, randf_range(-2, 2))
		ball.set_meta("home", bowl_place)
		add_child(ball)
		balls.append(ball)

func _physics_process(_delta):
	var time := Time.get_ticks_msec() / 1000.0
	var push := Vector3(sin(time * 2.0), 0, cos(time * 2.0)) * 15.0
	var moving := 0
	for ball in balls:
${body}		if not ball.freeze:
			ball.apply_central_force((ball.get_meta("home") - ball.position) * 6.0 + push)
			moving += 1
	var cost := Performance.get_monitor(Performance.TIME_PHYSICS_PROCESS) * 1000.0
	$"../Hud/Count".text = "Moving: %d\\nPhysics: %.2f ms" % [moving, cost]
`;
export const ballsAll = bowl("");
export const ballsNear = bowl(
  '\t\tball.freeze = $"../Camera".position.distance_to(ball.position) > 40.0\n',
);
const people = (check) => `extends Node3D
# 2000 villagers. Each looks for a new way and walks on.
var people: Array[MeshInstance3D] = []
var usual := 0.0

func _ready():
	seed(1)
	for i in 2000:
		var one := MeshInstance3D.new()
		one.mesh = preload("res://person.tres")
		one.position = Vector3(randf_range(-60, 60), 0.9, randf_range(-150, 0))
		add_child(one)
		people.append(one)

func _process(delta):
	var start := Time.get_ticks_usec()
	for i in people.size():
${check}	usual = lerpf(usual, (Time.get_ticks_usec() - start) / 1000.0, 0.03)
	$"../Hud/Count".text = "Villagers: %.2f ms" % usual

func live(one: MeshInstance3D, delta: float):
	var best := Vector3.FORWARD
	for n in 12:
		var way := Vector3.FORWARD.rotated(Vector3.UP, n * TAU / 12.0)
		if noise(one.position + way) > noise(one.position + best):
			best = way
	one.position += best * delta

func noise(at: Vector3) -> float:
	return sin(at.x * 0.7 + Time.get_ticks_msec() / 2000.0) * cos(at.z * 0.6)
`;
export const peopleAll = people("\t\tlive(people[i], delta)\n");
export const peopleNear =
  people(`		var far: bool = $"../Camera".position.distance_to(people[i].position) > 40.0
		if not far:
			live(people[i], delta)
		elif (Engine.get_process_frames() + i) % 30 == 0:
			live(people[i], delta * 30.0)
`);
const seekers = (vars, check) => `extends Node3D
# 400 guards look for a way around the walls to the cube.
var guards: Array[MeshInstance3D] = []
var ways: Array[PackedVector3Array] = []
var usual := 0.0
${vars}
func _ready():
	seed(1)
	$"../Region".bake_navigation_mesh(false)
	for i in 400:
		var one := MeshInstance3D.new()
		one.mesh = preload("res://person.tres")
		one.position = Vector3(randf_range(-18, 18), 0.9, randf_range(-34, -20))
		add_child(one)
		guards.append(one)
		ways.append(PackedVector3Array())

func _physics_process(delta):
	var goal: Node3D = $"../Goal"
	goal.position.x = sin(Time.get_ticks_msec() / 1500.0) * 14.0
	var start := Time.get_ticks_usec()
	for i in guards.size():
${check}	usual = lerpf(usual, (Time.get_ticks_usec() - start) / 1000.0, 0.05)
	$"../Hud/Count".text = "Finding ways: %.2f ms" % usual
	for i in guards.size():
		if ways[i].size() > 1:
			var next := ways[i][1]
			next.y = 0.9
			if guards[i].position.distance_to(next) < 0.2:
				ways[i].remove_at(1)
			guards[i].position = guards[i].position.move_toward(next, delta * 2.0)

func find(from: Vector3, to: Vector3) -> PackedVector3Array:
	return NavigationServer3D.map_get_path(get_world_3d().navigation_map, from, to, true)
`;
export const guardsAlways = seekers(
  "",
  "\t\tways[i] = find(guards[i].position, goal.position)\n",
);
export const guardsSometimes = seekers(
  "",
  `		if (Engine.get_physics_frames() + i) % 30 == 0:
			ways[i] = find(guards[i].position, goal.position)
`,
);

// ---------- Memory and places ----------
const atlas = (limit) => `extends Node3D
# Draws a map picture for each chunk that the camera flies over.
const SIZE := 20.0

var maps := {}
var noise := FastNoiseLite.new()

func _process(_delta):
	var place := roundi($"../Camera".position.z / SIZE) - 2
	if not maps.has(place):
		maps[place] = draw_map(place)
${limit}	$"../Hud/Count".text = "Maps: %d" % maps.size()

func draw_map(place: int) -> MeshInstance3D:
	noise.offset.y = place * 256.0
	var image := noise.get_image(256, 256)
	image.resize(1024, 1024)
	image.convert(Image.FORMAT_RGBA8)
	var map := MeshInstance3D.new()
	map.mesh = PlaneMesh.new()
	map.mesh.size = Vector2(SIZE, SIZE)
	map.position = Vector3(0, 0.05, place * SIZE)
	map.material_override = StandardMaterial3D.new()
	map.material_override.albedo_texture = ImageTexture.create_from_image(image)
	add_child(map)
	return map
`;
export const mapsAll = atlas("");
export const mapsFew = atlas(`	if maps.size() > 8:
		var oldest: int = maps.keys()[0]
		maps[oldest].queue_free()
		maps.erase(oldest)
`);
const border = (far) => `extends Node3D
# Loads the village when the traveller is near, and removes it far away.
const LOAD := 20.0
${far}
var village: Node3D
var loads := 0

func _process(_delta):
	var time := Time.get_ticks_msec() / 1000.0
	$Traveller.position.z = 20.0 + sin(time * 3.0) * 3.0
	var way: float = $Traveller.position.length()
	if not village and way < LOAD:
		village = preload("res://village.tscn").instantiate()
		add_child(village)
		loads += 1
	elif village and way > REMOVE:
		village.queue_free()
		village = null
	$Hud/Count.text = "Distance: %.0f m\\nLoaded: %d times" % [way, loads]
`;
export const borderSharp = border("const REMOVE := 20.0\n");
export const borderSoft = border("const REMOVE := 30.0\n");
const villageScene = three
  .scene(
    [
      [-6, -4],
      [0, -7],
      [6, -3],
      [-3, 2],
      [5, 3],
    ].flatMap(([x, z], i) => [
      three.thing(`Walls${i + 1}`, "box", [3, 2.4, 3], [x, 1.2, z], "wall"),
      three.thing(`Roof${i + 1}`, "cone", [4.6, 1.6], [x, 3.2, z], "roof"),
    ]),
  )
  .replace('[node name="Main"', '[node name="Village"');
const street = `extends Node3D
# 400 lamps along eight streets.
func _ready():
	for i in 400:
		var lamp: Node3D = preload("res://lamp.tscn").instantiate()
		lamp.position = Vector3((i % 8 - 3.5) * 7.0, 0, 4.0 - floorf(i / 8.0) * 5.0)
		add_child(lamp)
`;
const lampScene = (more = []) =>
  three
    .scene([
      three.thing("Post", "tube", [0.15, 2.4], [0, 1.2, 0], "dark"),
      three.thing("Bulb", "ball", [0.4], [0, 2.5, 0], "bulb"),
      node("Light", "OmniLight3D", [
        "position = Vector3(0, 2.3, 0)",
        "light_color = Color(1, 0.8, 0.5, 1)",
        "light_energy = 2.0",
        "shadow_enabled = true",
        ...more,
        "omni_range = 8.0",
      ]),
    ])
    .replace('[node name="Main"', '[node name="Lamp"');
export const ride = `extends Node
# Measures the first ten seconds, and then shows the result.
var frames: Array[float] = []
var time := 0.0

func _process(delta):
	time += delta
	if time < 1.0 or time > 11.0:
		return
	frames.append(delta * 1000.0)
	if frames.size() % 100 == 0:
		var sorted := frames.duplicate()
		sorted.sort()
		var sum: float = sorted.reduce(func(a, b): return a + b)
		var worst: float = sorted[int(sorted.size() * 0.99)]
		$"../Hud/Result".text = "Average: %.2f ms\\nWorst 1 %%: %.2f ms\\nLongest: %.0f ms" % [
			sum / sorted.size(), worst, sorted[-1]]
`;

const endlessScene = (name, more = [], y = 14) =>
  scene([
    flyingEye([0, y, 0], [-14, 0, 0]),
    ...world,
    group("Things", name),
    ...hud,
    ...more,
  ]);
const person = plain(
  "CapsuleMesh",
  "radius = 0.35\nheight = 1.8",
  "0.9, 0.75, 0.55",
);
const blade = plain(
  "BoxMesh",
  "size = Vector3(0.05, 0.5, 0.05)",
  "0.45, 0.75, 0.3",
);
const treeMesh = plain(
  "CylinderMesh",
  "top_radius = 0.0\nbottom_radius = 0.9\nheight = 3.0\nradial_segments = 8\nrings = 1",
  "0.2, 0.45, 0.2",
);
/** A body with a shape, below a thing of the region. */
const solid = (name, shape) => [
  node("Body", "StaticBody3D", [], "Region/" + name),
  node(
    "Shape",
    "CollisionShape3D",
    [`shape = SubResource("${shape}")`],
    `Region/${name}/Body`,
  ),
];
const fogScene = (sky = [], far = "") =>
  scene(
    [
      eye([0, 24, -90], [-10, 0, 0], far ? [far] : []),
      ...world,
      group("Things", "view"),
      ...hud,
    ],
    { sky },
  );
const withCount = (name, at, more = [], options = {}) =>
  filled(name, at, more, options).replace(
    '[node name="Numbers"',
    count("Count") + '\n\n[node name="Numbers"',
  );
const night = scene(
  [
    eye([0, 5, 12], [-12, 0, 0]),
    three.world,
    ground,
    group("Things", "street"),
    ...hud,
  ],
  {
    sky: ["background_energy_multiplier = 0.15", "ambient_light_energy = 0.2"],
  },
);

export const projects = {
  "1-s1": both(
    { ...files2D, "main.tscn": flat(count("Count")) },
    { "world.gd": all2D },
    { "world.gd": near2D },
  ),
  "1-s2": both(
    { ...files2D, "main.tscn": flat(count("Count"), count("Gems", 206)) },
    { "world.gd": forgets },
    { "world.gd": remembers },
  ),
  "2-s1": both(
    {
      "main.tscn": scene([
        eye([0, 26, 70], [-18, 0, 0]),
        ...world,
        group("Things", "land"),
        ...hud,
      ]),
    },
    { "land.gd": flatLand },
    { "land.gd": hillyLand },
  ),
  "2-s2": both(
    {
      "ball.tscn": ballScene,
      "rain.gd": rainOfBalls,
      "main.tscn": scene([
        eye([0, 9, 14], [-22, 0, 0]),
        ...world,
        group("Land", "valley"),
        group("Balls", "rain"),
        ...hud,
      ]),
    },
    { "valley.gd": valleyOpen },
    { "valley.gd": valleyShape },
  ),
  "3-s1": both(
    {
      "flight.gd": flight(40),
      "longest.gd": longest,
      "main.tscn": endlessScene("land", [longestLabel]),
    },
    { "land.gd": landBlocks },
    { "land.gd": landThreads },
  ),
  "3-s2": both(
    {
      "flight.gd": flight(40),
      "longest.gd": longest,
      "tree.tres": treeMesh,
      "main.tscn": scene([
        flyingEye([0, 8, 0], [-14, 0, 0]),
        ...world,
        three.thing(
          "Ground",
          "box",
          [600, 0.2, 6000],
          [0, -0.1, -2900],
          "grass",
        ),
        group("Things", "forest"),
        ...hud,
        longestLabel,
      ]),
    },
    { "forest.gd": forestAtOnce },
    { "forest.gd": forestInTurns },
  ),
  "4-s1": both(
    {
      "main.tscn": scene([
        eye([0, 16, 0], [-8, 0, 0]),
        ...world,
        group("Things", "view"),
        ...hud,
      ]),
    },
    { "view.gd": viewFine },
    { "view.gd": viewCoarse },
  ),
  "4-s2": both(
    { "view.gd": viewCoarse },
    { "main.tscn": fogScene() },
    {
      "main.tscn": fogScene(
        [
          "fog_enabled = true",
          "fog_mode = 1",
          "fog_light_color = Color(0.64, 0.66, 0.68, 1)",
          "fog_depth_begin = 60.0",
          "fog_depth_end = 170.0",
        ],
        "far = 180.0",
      ),
    },
  ),
  "5-s1": both(
    {
      "blade.tres": blade,
      "main.tscn": filled("meadow", [
        [0, 4, 6],
        [-10, 0, 0],
      ]),
    },
    { "meadow.gd": meadowAll },
    { "meadow.gd": meadowNear },
  ),
  "5-s2": both(
    {
      "spark.tscn": sparkScene,
      "main.tscn": withCount("sparks", [
        [0, 4, 6],
        [-4, 0, 0],
      ]),
    },
    { "sparks.gd": sparksNew },
    { "sparks.gd": sparksPool },
  ),
  "6-s1": both(
    { "main.tscn": farScene() },
    { "far.gd": travels },
    { "far.gd": shifts },
  ),
  "6-s2": both(
    {
      "ball.tscn": ballScene,
      "main.tscn": withCount(
        "bowls",
        [
          [0, 9, 10],
          [-22, 0, 0],
        ],
        [
          node("Floor", "StaticBody3D", ["position = Vector3(0, -1, -40)"]),
          node(
            "Shape",
            "CollisionShape3D",
            ['shape = SubResource("floor_shape")'],
            "Floor",
          ),
        ],
        {
          own: [
            '[sub_resource type="BoxShape3D" id="floor_shape"]\nsize = Vector3(140, 2, 160)',
          ],
        },
      ),
    },
    { "bowls.gd": ballsAll },
    { "bowls.gd": ballsNear },
  ),
  "7-s1": both(
    {
      "person.tres": person,
      "main.tscn": withCount("people", [
        [0, 6, 6],
        [-14, 0, 0],
      ]),
    },
    { "people.gd": peopleAll },
    { "people.gd": peopleNear },
  ),
  "7-s2": both(
    {
      "person.tres": person,
      "main.tscn": scene(
        [
          eye([0, 16, 6], [-42, 0, 0]),
          ...world,
          node("Region", "NavigationRegion3D", [
            'navigation_mesh = SubResource("way")',
          ]),
          three.thing("Floor", "box", [40, 0.2, 40], [0, -0.1, -18], "grass", {
            parent: "Region",
          }),
          ...[
            [-8, -8],
            [6, -8],
            [0, -14],
            [-12, -18],
            [12, -17],
          ].flatMap(([x, z], i) => [
            three.thing(`Wall${i + 1}`, "box", [9, 2, 1], [x, 1, z], "wall", {
              parent: "Region",
            }),
            ...solid(`Wall${i + 1}`, "wall_shape"),
          ]),
          ...solid("Floor", "floor_shape"),
          three.thing("Goal", "box", [1.4, 1.4, 1.4], [0, 0.7, -2], "red"),
          group("Things", "guards"),
          ...hud,
          count("Count"),
        ],
        {
          own: [
            '[sub_resource type="NavigationMesh" id="way"]\ncell_size = 0.25\nagent_radius = 0.5\ngeometry_parsed_geometry_type = 1',
            '[sub_resource type="BoxShape3D" id="floor_shape"]\nsize = Vector3(40, 0.2, 40)',
            '[sub_resource type="BoxShape3D" id="wall_shape"]\nsize = Vector3(9, 2, 1)',
          ],
        },
      ),
    },
    { "guards.gd": guardsAlways },
    { "guards.gd": guardsSometimes },
  ),
  "8-s1": both(
    {
      "numbers.gd": extra(
        '"\\nPictures in memory: %.1f MB" % (Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)',
      ),
      "flight.gd": flight(60),
      "main.tscn": scene([
        flyingEye([0, 14, 0], [-30, 0, 0]),
        ...world,
        three.thing(
          "Ground",
          "box",
          [140, 0.2, 6000],
          [0, -0.1, -2900],
          "grass",
        ),
        group("Things", "maps"),
        ...hud,
        count("Count", 206),
      ]),
    },
    { "maps.gd": mapsAll },
    { "maps.gd": mapsFew },
  ),
  "8-s2": both(
    {
      "village.tscn": villageScene,
      "main.tscn": scene(
        [
          eye([15, 17, 34], [-28, 30, 0]),
          ...world,
          ground,
          three.thing("Traveller", "ball", [1.6], [0, 0.8, 20], "red"),
          ...hud,
          count("Count"),
        ],
        { root: "border" },
      ),
    },
    { "border.gd": borderSharp },
    { "border.gd": borderSoft },
  ),
  "9-s1": both(
    { "street.gd": street, "main.tscn": night },
    { "lamp.tscn": lampScene() },
    {
      "lamp.tscn": lampScene([
        "distance_fade_enabled = true",
        "distance_fade_shadow = 25.0",
      ]),
    },
  ),
  "9-s2": both(
    { "flight.gd": flight(40), "land.gd": landBlocks },
    { "main.tscn": endlessScene("land", [count("Result")]) },
    {
      "ride.gd": ride,
      "main.tscn": endlessScene("land", [
        count("Result"),
        node("Ride", "Node", ['script = ExtResource("ride")']),
      ]),
    },
  ),
};
export const filesOf = (task, when = "start") => projects[task][when];
export const renderer = (task) =>
  task.startsWith("1-") ? "gl_compatibility" : "forward_plus";
