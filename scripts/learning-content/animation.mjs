// The files of the course Animation in Blender and Godot. The recorder makes the Blender
// files: each task saves its result. The Godot projects are written here.
import { readFileSync } from "node:fs";
import { zstdDecompressSync } from "node:zlib";
import * as three from "./light-3d.mjs";
import { hudLayer, label, numbers } from "./optimize.mjs";

const { node } = three;
/** A Blender file can remember folders of the computer that made it. */
function read(name) {
  const file = readFileSync(new URL("./characters/" + name, import.meta.url));
  if (
    name.endsWith(".blend") &&
    /[A-Z]:[\\/][\w .-]+[\\/]/.test(zstdDecompressSync(file).toString("latin1"))
  )
    throw Error(name + " names a folder. Run scripts/videos/blender/clean.py");
  return file;
}
const PIP = "pip-moves.glb";
const instance = (name, id = "pip", at) =>
  `[node name="${name}" parent="." instance=ExtResource("${id}")]` +
  (at ? `\nposition = Vector3(${at.join(", ")})` : "");
const files = {
  pip: ["PackedScene", PIP],
  mo: ["PackedScene", "mo.glb"],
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
  [60, 0.2, 60],
  [0, -0.1, 0],
  "grass",
);
/** One line on the ground for every metre, so that sliding feet can be seen. */
const lines = Array.from({ length: 11 }, (_, i) =>
  three.thing("Line" + i, "box", [1.6, 0.01, 0.04], [0, 0, i - 5], "plain"),
);
const stage = (at = [1.6, 0.9, 2.6], rot = [-6, 30, 0]) => [
  three.camera(at, rot, ["fov = 42.0"]),
  ...light,
  ground,
];

// ---------- Movements ----------
export const moves = `extends Node3D
# Keys 1 to 4 choose what Pip does.
@onready var player: AnimationPlayer = $Pip/AnimationPlayer

func _ready():
	for move in ["Idle", "Walk", "Run"]:
		player.get_animation(move).loop_mode = Animation.LOOP_LINEAR
	player.play("Idle")

func _unhandled_key_input(event):
	var names := {KEY_1: "Idle", KEY_2: "Walk", KEY_3: "Run", KEY_4: "Jump"}
	if event.is_pressed() and names.has(event.keycode):
		# The old and the new movement mix for 0.2 seconds.
		player.play(names[event.keycode], 0.2)
		if event.keycode == KEY_4:
			player.queue("Idle")
`;
const blendWith = (timeline) => `extends AnimationTree
# Mixes idle, walk and run by the speed. The arrow keys up and down change it.
var speed := 0.0

func _ready():
	var space := AnimationNodeBlendSpace1D.new()
	space.max_space = 2.3
	space.sync = true
	for entry in [["Idle", 0.0], ["Walk", 0.9], ["Run", 2.3]]:
		var move := AnimationNodeAnimation.new()
		move.animation = entry[0]
${timeline}		space.add_blend_point(move, entry[1], -1, entry[0])
	tree_root = space
	anim_player = "../Pip/AnimationPlayer"
	active = true

func _process(delta):
	speed = clampf(speed + Input.get_axis("ui_down", "ui_up") * delta, 0.0, 2.3)
	set("parameters/blend_position", speed)
	$"../Hud/Speed".text = "Speed: %.1f" % speed
`;
export const blend =
  blendWith(`		# All take one second, so that the same foot steps at the same time.
		move.use_custom_timeline = true
		move.timeline_length = 1.0
		move.stretch_time_scale = true
		move.loop_mode = Animation.LOOP_LINEAR
`);
const strideWith = (pace) => `extends Node3D
# Pip walks. The arrow keys up and down change the speed.
const WALK := 0.9
var speed := 0.9
@onready var player: AnimationPlayer = $Pip/AnimationPlayer

func _ready():
	player.get_animation("Walk").loop_mode = Animation.LOOP_LINEAR
	player.play("Walk")

func _process(delta):
	speed = clampf(speed + Input.get_axis("ui_down", "ui_up") * delta, 0.2, 1.8)
	$Pip.position.z = wrapf($Pip.position.z + speed * delta, -1.4, 1.4)
${pace}	$Hud/Speed.text = "Speed: %.1f m/s" % speed
`;
export const slides = strideWith("");
export const strides = strideWith("\tplayer.speed_scale = speed / WALK\n");
const leapWith = (start, move) => `extends Node3D
# Space lets Pip leap.
@onready var player: AnimationPlayer = $Pip/AnimationPlayer

func _ready():
	player.get_animation("Idle").loop_mode = Animation.LOOP_LINEAR
${start}	player.play("Idle")

func _unhandled_key_input(event):
	if event.is_action_pressed("ui_accept"):
		player.play("Leap")
		player.queue("Idle")
${move}`;
export const leapBack = leapWith("", "");
export const leap = leapWith(
  '\tplayer.root_motion_track = "Armature/Skeleton3D:Root"\n',
  `
func _process(_delta):
	# What the root bone travels, Pip travels.
	$Pip.position += $Pip.basis * player.get_root_motion_position()
`,
);
const sharedWith = (scale) => `extends Node3D
# Mo has other proportions, and the movements of Pip.
func _ready():
	var player := AnimationPlayer.new()
	$Mo.add_child(player)
	player.add_animation_library("", $Pip/AnimationPlayer.get_animation_library(""))
	for one in [$Pip/AnimationPlayer, player]:
		one.get_animation("Jump").loop_mode = Animation.LOOP_LINEAR
		one.play("Jump")
${scale}`;
export const sharedPlain = sharedWith("");
export const shared = sharedWith(
  `	# Mo's legs are longer, and so are the ways of the root bone.
	$Mo/Armature/Skeleton3D.motion_scale = 1.55
`,
);

export const sizes = `extends Label
# Shows how much room the movements need.
func _ready():
	var player: AnimationPlayer = $"../../Pip/AnimationPlayer"
	player.play("Walk")
	var all := 0
	for move in player.get_animation_list():
		ResourceSaver.save(player.get_animation(move), "user://move.res")
		var bytes := FileAccess.get_file_as_bytes("user://move.res").size()
		text += "%s: %.1f kB\\n" % [move, bytes / 1000.0]
		all += bytes
	text += "All: %.1f kB" % (all / 1000.0)
`;
/** What Godot writes when Compression is switched on in the import window. */
const compressed = `[remap]

importer="scene"
importer_version=1
type="PackedScene"

[deps]

source_file="res://${PIP}"

[params]

_subresources={
"nodes": {
"PATH:AnimationPlayer": {
"compression/enabled": true
}
}
}
`;

// ---------- Many figures ----------
export const crowdWith = (
  make = "",
  more = "",
  area = "-14, 14), 0, randf_range(-28, 0",
) => `extends Node3D
# 300 figures walk on the spot.
func _ready():
	seed(1)
	for i in 300:
		var one := preload("res://pip-moves.glb").instantiate()
		one.position = Vector3(randf_range(${area}))
		add_child(one)
		var player: AnimationPlayer = one.get_node("AnimationPlayer")
		player.get_animation("Walk").loop_mode = Animation.LOOP_LINEAR
		player.play("Walk")
		player.seek(randf())
${make}${more}`;
const around = "-20, 20), 0, randf_range(-20, 20";
export const crowdAll = crowdWith("", "", around);
export const crowdSeen = crowdWith(
  `		# Only what the camera sees has to move.
		var eye := VisibleOnScreenEnabler3D.new()
		eye.aabb = AABB(Vector3(-0.5, 0, -0.5), Vector3(1, 1.6, 1))
		one.add_child(eye)
		eye.enable_node_path = "../AnimationPlayer"
`,
  "",
  around,
);
export const crowdNear = crowdWith();
export const crowdParts = crowdWith(
  `		for part: MeshInstance3D in one.find_children("*", "MeshInstance3D", true, false):
			# Simpler shapes sooner than usual.
			part.lod_bias = 0.25
			# Nobody sees eyes and mouth from far away.
			if part.name == "Eyes" or part.name == "Mouth":
				part.visibility_range_end = 10.0
`,
);
export const crowdMany = crowdNear
  .replaceAll("300", "1000")
  .replace("-28", "-60")
  .replace("-14, 14", "-30, 30");
export const crowdRare = crowdWith(
  `		player.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
		players.append(player)
`,
  `
func _process(delta):
	frame += 1
	for i in players.size():
		# Far figures move only in every fourth frame, not all in the same one.
		var far: bool = players[i].get_parent().position.z < -8.0
		if not far:
			players[i].advance(delta)
		elif (i + frame) % 4 == 0:
			players[i].advance(delta * 4.0)
`,
).replace(
  "func _ready",
  "var players: Array[AnimationPlayer] = []\nvar frame := 0\n\nfunc _ready",
);
export const crowdPoses = `extends Node3D
# 1000 figures. Eight poses of the walk are made once, and then only exchanged.
var poses: Array[Mesh] = []
var groups: Array[MultiMesh] = []

func _ready():
	seed(1)
	var model := preload("res://pip-moves.glb").instantiate()
	add_child(model)
	for i in 8:
		model.get_node("AnimationPlayer").play("Walk")
		model.get_node("AnimationPlayer").seek(i / 8.0, true)
		poses.append(pose(model))
	model.queue_free()
	for i in 8:
		var many := MultiMesh.new()
		many.transform_format = MultiMesh.TRANSFORM_3D
		many.mesh = poses[i]
		many.instance_count = 125
		for n in 125:
			var place := Vector3(randf_range(-30, 30), 0, randf_range(-60, 0))
			many.set_instance_transform(n, Transform3D(Basis(), place))
		var one := MultiMeshInstance3D.new()
		one.multimesh = many
		add_child(one)
		groups.append(many)

func pose(model: Node3D) -> Mesh:
	var whole := ArrayMesh.new()
	for part: MeshInstance3D in model.find_children("*", "MeshInstance3D", true, false):
		var mesh := part.mesh
		if part.skin:
			mesh = part.bake_mesh_from_current_skeleton_pose()
		for n in mesh.get_surface_count():
			var tool := SurfaceTool.new()
			tool.append_from(mesh, n, part.global_transform)
			tool.commit(whole)
			var look := part.mesh.surface_get_material(n)
			whole.surface_set_material(whole.get_surface_count() - 1, look)
	return whole

func _process(_delta):
	var step := int(Time.get_ticks_msec() * 0.008)
	for i in 8:
		groups[i].mesh = poses[(i + step) % 8]
`;
const crowdScene = (script, more = [], at = [0, 2.6, 4], rot = [-12, 0, 0]) =>
  scene([
    three.camera(at, rot),
    ...light,
    three.thing("Ground", "box", [100, 0.2, 120], [0, -0.1, -40], "grass"),
    node("Crowd", "Node3D", [`script = ExtResource("${script}")`]),
    hudLayer,
    label("Numbers", 12, "numbers"),
    ...more,
  ]);
const crowd = (start, end) => ({
  start: {
    "main.tscn": crowdScene("crowd"),
    "crowd.gd": start,
    "numbers.gd": numbers,
    [PIP]: 0,
  },
  end: {
    "main.tscn": crowdScene("crowd"),
    "crowd.gd": end,
    "numbers.gd": numbers,
    [PIP]: 0,
  },
});

const speedLabel = [hudLayer, label("Speed", 12, "", "")];
export const projects = {
  "6-s1": {
    start: { "main.tscn": scene([...stage(), instance("Pip")]), [PIP]: 0 },
    end: {
      "main.tscn": scene([...stage(), instance("Pip")], { root: "main" }),
      "main.gd": moves,
      [PIP]: 0,
    },
  },
  "6-s2": {
    start: {
      "main.tscn": scene([...stage(), instance("Pip"), ...speedLabel]),
      [PIP]: 0,
    },
    end: {
      "main.tscn": scene([
        ...stage(),
        instance("Pip"),
        node("Blend", "AnimationTree", ['script = ExtResource("blend")']),
        ...speedLabel,
      ]),
      "blend.gd": blend,
      [PIP]: 0,
    },
  },
  "7-s1": {
    start: {
      "main.tscn": scene(
        [
          ...stage([3.4, 1.1, 0], [-8, 90, 0]),
          ...lines,
          instance("Pip"),
          ...speedLabel,
        ],
        { root: "main" },
      ),
      "main.gd": slides,
      [PIP]: 0,
    },
  },
  "7-s2": {
    start: {
      "main.tscn": scene(
        [
          ...stage([3.6, 1.2, -0.2], [-8, 90, 0]),
          ...lines,
          instance("Pip", "pip", [0, 0, -1]),
        ],
        { root: "main" },
      ),
      "main.gd": leapBack,
      [PIP]: 0,
    },
  },
  "8-s1": {
    start: {
      "main.tscn": scene(
        [
          ...stage([1.9, 1, 3], [-6, 26, 0]),
          instance("Pip", "pip", [-0.5, 0, 0]),
          instance("Mo", "mo", [0.5, 0, 0]),
        ],
        { root: "main" },
      ),
      "main.gd": sharedPlain,
      [PIP]: 0,
      "mo.glb": 0,
    },
  },
  "8-s2": {
    start: {
      "main.tscn": scene([
        ...stage(),
        instance("Pip"),
        hudLayer,
        label("Sizes", 12, "sizes"),
      ]),
      "sizes.gd": sizes,
      [PIP]: 0,
    },
  },
  "9-s1": crowd(crowdNear, crowdParts),
  "9-s2": crowd(crowdAll, crowdSeen),
  "10-s1": crowd(crowdNear, crowdRare),
  "10-s2": crowd(crowdMany, crowdPoses),
};
for (const [task, text] of [
  ["7-s1", strides],
  ["7-s2", leap],
  ["8-s1", shared],
])
  projects[task].end = { ...projects[task].start, "main.gd": text };
projects["8-s2"].end = {
  ...projects["8-s2"].start,
  [PIP + ".import"]: compressed,
};
export const filesOf = (task, when = "start") =>
  Object.fromEntries(
    Object.entries(projects[task][when]).map(([name, text]) => [
      name,
      text === 0 ? read(name) : text,
    ]),
  );
/** The Blender tasks, and what each begins with when it is not the one before. */
export const blender = [1, 2, 3, 4, 5].flatMap((n) => [`${n}-s1`, `${n}-s2`]);
const other = { "1-s1": "-start", "5-s1": "4-s1" };
export const filesFor = (task) => ({
  start: {
    "pip.blend": read(
      `a${other[task] ?? blender[blender.indexOf(task) - 1]}.blend`,
    ),
  },
  finished: {
    "pip.blend": read(`a${task}.blend`),
    ...(task === "5-s2" ? { [PIP]: read(PIP) } : {}),
  },
});
export const renderer = (task) =>
  +task.split("-")[0] > 8 ? "forward_plus" : "gl_compatibility";
