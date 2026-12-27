// The files of the course Blender for Games. The Blender files are made by the
// recorder: each task saves its result, and the next one goes on with it.
import { readFileSync } from "node:fs";
import { zstdDecompressSync } from "node:zlib";
import * as t from "./light-3d.mjs";

/** A Blender file can remember folders of the computer that made it. */
function read(name) {
  const file = readFileSync(new URL("./crate/" + name, import.meta.url));
  if (
    name.endsWith(".blend") &&
    /[A-Z]:[\\/][\w .-]+[\\/]/.test(zstdDecompressSync(file).toString("latin1"))
  )
    throw Error(name + " names a folder. Run scripts/videos/blender/clean.py");
  return file;
}
export const blender = Array.from({ length: 7 }, (_, i) => [
  `${i + 1}-s1`,
  `${i + 1}-s2`,
])
  .flat()
  .slice(0, 13);
/** What a task begins with, when it is not the end of the task before. */
const other = { "1-s1": "start", "2-s1": "1-s1" };

/** The Blender files of a task, before and after. */
export function filesFor(task) {
  const before = other[task] ?? blender[blender.indexOf(task) - 1];
  // The tower is only an exercise and must not replace the crate.
  const name = task === "1-s2" ? "tower.blend" : "crate.blend";
  return {
    start: { "crate.blend": read(before + ".blend") },
    finished: {
      [name]: read(task + ".blend"),
      ...(task === "7-s1" ? { "crate.glb": read("crate.glb") } : {}),
    },
  };
}

// ---------- The crate in Godot ----------
export const chest = `extends Node3D
# The space bar opens the crate, and closes it again.
var is_open = false

func _unhandled_input(event):
	if event.is_action_pressed("ui_accept"):
		is_open = not is_open
		if is_open:
			$Crate/AnimationPlayer.play("Open")
		else:
			$Crate/AnimationPlayer.play_backwards("Open")
`;
const stage = [
  t.camera([1.9, 1.9, 2.9], [-15, 33, 0]),
  t.world,
  t.sun(),
  t.thing("Ground", "box", [12, 0.2, 12], [0, -0.1, 0], "grass"),
];
const scene = (extra = [], options = {}) =>
  t.scene([...stage, ...extra], { own: t.skyWorld(), ...options });
export const projects = {
  "7-s2": {
    start: { "main.tscn": scene(), "crate.glb": 0 },
    end: {
      "main.tscn": scene(
        ['[node name="Crate" parent="." instance=ExtResource("crate")]'],
        { scripts: ["main"], root: "main" },
      ).replace(
        "[gd_scene format=3]",
        '[gd_scene format=3]\n\n[ext_resource type="PackedScene" path="res://crate.glb" id="crate"]',
      ),
      "main.gd": chest,
      "crate.glb": 0,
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
