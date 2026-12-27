// The files of the course Character Modeling in Blender. The Blender files are made by
// the recorder: each task saves its result, and the next one goes on with it.
import { readFileSync } from "node:fs";
import { zstdDecompressSync } from "node:zlib";
import * as t from "./light-3d.mjs";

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
/** What a task begins with, when it is not the end of the task before. */
const other = { "6-s1": "5-s1" };
export const blender = Array.from({ length: 11 }, (_, i) => [
  `${i + 1}-s1`,
  `${i + 1}-s2`,
])
  .flat()
  .slice(0, 21);

// ---------- Pip in Godot ----------
export const lively = `extends Node3D
# Pip waves, talks and blinks, again and again.
func _ready():
	var player: AnimationPlayer = $Pip/AnimationPlayer
	player.get_animation("Animation").loop_mode = Animation.LOOP_LINEAR
	player.play("Animation")
`;
const stage = [
  t.camera([0, 0.75, 1.7], [-4, 0, 0]),
  t.world,
  t.sun(),
  t.thing("Ground", "box", [6, 0.2, 6], [0, -0.1, 0], "grass"),
];
const scene = (extra = [], options = {}) =>
  t.scene([...stage, ...extra], { own: t.skyWorld(), ...options });
export const projects = {
  "11-s2": {
    start: { "main.tscn": scene(), "pip.glb": 0 },
    end: {
      "main.tscn": scene(
        ['[node name="Pip" parent="." instance=ExtResource("pip")]'],
        { scripts: ["main"], root: "main" },
      ).replace(
        "[gd_scene format=3]",
        '[gd_scene format=3]\n\n[ext_resource type="PackedScene" path="res://pip.glb" id="pip"]',
      ),
      "main.gd": lively,
      "pip.glb": 0,
    },
  },
};
export const filesOf = (task, when = "start") =>
  Object.fromEntries(
    Object.entries(projects[task][when]).map(([name, text]) => [
      name,
      text === 0 ? read(name) : text,
    ]),
  );
export const renderer = () => "gl_compatibility";

/** The Blender files of a task, before and after. */
export function filesFor(task) {
  const before = other[task] ?? blender[blender.indexOf(task) - 1] ?? "start";
  return {
    start: { "pip.blend": read(before + ".blend") },
    finished: {
      "pip.blend": read(task + ".blend"),
      ...(task === "11-s1" ? { "pip.glb": read("pip.glb") } : {}),
    },
  };
}
