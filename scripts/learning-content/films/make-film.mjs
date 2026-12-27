// Makes the project of the short film in the subtitle course. It is our own, and
// Godot draws it with its Movie Maker mode. Then ffmpeg makes film.ogv from it:
//
//   node scripts/learning-content/films/make-film.mjs <empty folder>
//   godot --headless --path <folder> --import
//   godot --path <folder> --write-movie out.avi --fixed-fps 24 --quit-after 300
//   ffmpeg -i <folder>/out.avi -t 12.5 -c:v libtheora -q:v 7 -c:a libvorbis -q:a 2 -ac 1 film.ogv
import { writeFileSync } from "node:fs";
import * as t from "../light-3d.mjs";
import * as s from "../sounds.mjs";

const d = process.argv[2];
const scene = t.scene(
  [
    t.camera([0, 1.6, 6], [-4, 0, 0]),
    t.world,
    t.sun(),
    t.thing("Ground", "box", [60, 0.2, 80], [0, -0.1, -20], "grass"),
    ...t.robot([-5, 0, 0]),
    t.thing("Tower", "tube", [2.4, 9], [5, 4.5, -14], "wall"),
    t.thing("Top", "cone", [3.4, 3], [5, 10.5, -14], "roof"),
    t.thing("Lamp", "ball", [1], [5, 7, -12.6], "bulb"),
    ...[
      [-7, -8],
      [-3, -12],
      [1, -10],
      [9, -9],
      [-11, -14],
    ].flatMap(([x, z], i) => [
      t.thing("T" + i, "tube", [0.4, 2], [x, 1, z], "wood"),
      t.thing("C" + i, "cone", [2.6, 3.6], [x, 3.4, z], "leaf"),
    ]),
  ],
  { own: t.skyWorld(), scripts: ["film"], root: "film" },
);
writeFileSync(d + "/main.tscn", scene);
writeFileSync(d + "/radio.wav", s.soundFile("radio.wav"));
writeFileSync(
  d + "/film.gd",
  `extends Node3D
var time := 0.0
func _ready():
	var p := AudioStreamPlayer.new(); p.stream = load("res://radio.wav"); add_child(p); p.play()
func _process(delta):
	time += delta
	$Robot.position = Vector3(-5.0 + minf(time, 6.0) * 0.8, absf(sin(time * 6.0)) * 0.08 if time < 6.0 else 0.0, 0)
	$Robot.rotation.y = 1.2 if time < 6.0 else lerpf(1.2, 2.6, minf(1.0, time - 6.0))
	var look := smoothstep(6.5, 9.5, time)
	$Camera.position = Vector3(-2.0 + time * 0.25, 1.6 + look * 1.5, 6.0 - look * 2.0)
	$Camera.look_at($Robot.position.lerp(Vector3(5, 6, -14), look) + Vector3.UP)
`,
);
writeFileSync(
  d + "/project.godot",
  'config_version=5\n[application]\nconfig/name="f"\nrun/main_scene="res://main.tscn"\n[display]\nwindow/size/viewport_width=640\nwindow/size/viewport_height=360\n[rendering]\nrenderer/rendering_method="forward_plus"\n',
);
