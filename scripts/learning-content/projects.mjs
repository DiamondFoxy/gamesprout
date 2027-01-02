// Makes a ZIP for tasks that work on a project: one folder with the project at the
// start of the task, and one with the finished project. The files are the ones that
// the task videos use. Run: node scripts/learning-content/projects.mjs
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { strToU8, zipSync } from "fflate";
import * as c from "./gdscript-code.mjs";
import { luauPlaces } from "./luau-projects.mjs";
import { starterPlaces } from "./roblox-starter.mjs";
import { filesOf, hdr, projects as light2d } from "./light-2d.mjs";
import * as hitboxes from "./hitboxes.mjs";
import * as sound from "./sound.mjs";
import * as optimize from "./optimize.mjs";
import * as worlds from "./worlds.mjs";
import * as cutscenes from "./cutscenes.mjs";
import * as levels from "./level-design.mjs";
import * as bag from "./inventory.mjs";
import * as design from "./game-design.mjs";
import * as puzzle from "./puzzle.mjs";
import * as bosses from "./boss.mjs";
import * as shaders from "./shaders.mjs";
import * as tilemaps from "./tilemaps.mjs";
import * as art2d from "./art-2d.mjs";
import * as ui from "./ui.mjs";
import * as mobile from "./mobile.mjs";
import * as bakery from "./bakery.mjs";
import * as geese from "./geese.mjs";
import * as jam from "./jam.mjs";
import * as forest from "./forest.mjs";
import * as snails from "./snails.mjs";
import * as rosa from "./rosa.mjs";
import * as juna from "./juna.mjs";
import * as bao from "./bao.mjs";
import * as pico from "./pico.mjs";
import * as nori from "./nori.mjs";
import * as ulla from "./ulla.mjs";
import * as kuno from "./kuno.mjs";
import * as glow from "./glow.mjs";
import * as fips from "./fips.mjs";
import * as dust from "./dust.mjs";
import * as squirrel from "./squirrel.mjs";
import * as beavers from "./beavers.mjs";
import * as meadow from "./meadow.mjs";
import * as orchard from "./orchard.mjs";
import * as lake from "./lake.mjs";
import * as clocks from "./clocks.mjs";
import * as roofs from "./roofs.mjs";
import * as frogs from "./frogs.mjs";
import * as harbor from "./harbor.mjs";
import * as farm from "./farm.mjs";
import * as owl from "./owl-cards.mjs";
import * as race from "./race.mjs";
import * as rogue from "./roguelike.mjs";
import * as multiplayer from "./multiplayer.mjs";
import * as physics from "./physics.mjs";
import * as captions from "./captions.mjs";
import * as characters from "./characters.mjs";
import * as crate from "./crate.mjs";
import * as animation from "./animation.mjs";
import * as audacity from "./audacity.mjs";
import * as planning from "./planning.mjs";
import * as firstGame from "./first-game.mjs";
import jumping from "../videos/godot/lessons/godot-4-fundamentals-3-s1.mjs";
import clicking from "../videos/godot/lessons/godot-4-fundamentals-2-s1.mjs";
import * as props from "./props.mjs";
import { stepProjects } from "./step-projects.mjs";
import * as light3d from "./light-3d.mjs";
import gdscript from "../videos/godot/lessons/gdscript-for-beginners.mjs";

const out = "public/learning/files";
const lessons = new URL("../videos/vscode/lessons/", import.meta.url);
const icon = readFileSync(
  new URL("../videos/godot/icon.svg", import.meta.url),
  "utf8",
).replaceAll("\r\n", "\n");
const godot = {
  "project.godot": `config_version=5

[application]

config/name="My First Game"
run/main_scene="res://main.tscn"
config/features=PackedStringArray("4.3")
config/icon="res://icon.svg"

[display]

window/size/viewport_width=960
window/size/viewport_height=540

[rendering]

renderer/rendering_method="gl_compatibility"
`,
  "icon.svg": icon,
};
const use = {
  godot:
    "Unpack this ZIP. In the project list of Godot choose Import, open one of the\ntwo folders and choose project.godot.\n\nF6 runs the open scene, and F5 the whole project. If Godot says that no main scene is\ndefined, save your scene with Ctrl+S, press F5 again and choose Select Current.",
  blender:
    "Unpack this ZIP. In Blender choose File > Open and open the .blend file from\none of the two folders.",
  roblox:
    "Unpack this ZIP. In Roblox Studio choose File > Open from File and open\ngame.rbxlx from one of the two folders.",
  audacity:
    "Unpack this ZIP. The first folder holds the sounds a task begins with, and the\nsecond one the result. In Audacity choose File > Import > Audio.",
  planner:
    "Unpack this ZIP. In the app, open the Game Planner and choose the tab Editor. Below the\npaper, choose Open a draw.io file. The same files open in draw.io, too.",
  clickteam:
    "Unpack this ZIP. In Clickteam Fusion choose File > Open, and open PearlReef.mfa in one\nof the two folders. The folder pictures has all pictures and sounds of the course.",
  gamemaker:
    "Unpack this ZIP. In GameMaker choose File > Open Project, and open PipsGarden.yyp\nin one of the two folders. Update the project if GameMaker asks for it.",
  unity:
    "Unpack this ZIP. In Unity Hub choose Add > Add project from disk, and choose one of\nthe two folders. The first start takes a few minutes, because Unity prepares all files.",
  vscode:
    "Unpack this ZIP. In VS Code choose File > Open Folder and open one of the two\nfolders.",
};

const tasks = {};
for (const [task, { files, makes }] of Object.entries(gdscript)) {
  const start = { ...godot, ...files };
  const finished = {
    ...start,
    ...makes,
    // This task changes the scene, not a script.
    ...(task === "10-s2" ? { "main.tscn": c.shopScene } : {}),
  };
  finished["main.tscn"] ??= c.mainScene();
  // The first task begins without a scene. Its name is set already, so F5 works after saving.
  tasks["gdscript-for-beginners-" + task] = { start, finished, use: use.godot };
}
for (const task of Object.keys(light2d)) {
  // New projects of Godot use Forward+, and its full set of effects.
  const settings = (when) => ({
    ...godot,
    "project.godot":
      godot["project.godot"].replace("gl_compatibility", "forward_plus") +
      // One task switches this on.
      (hdr.includes(task) && !(task === "5-s2" && when === "start")
        ? "viewport/hdr_2d=true\n"
        : ""),
  });
  tasks["2d-lighting-in-godot-" + task] = {
    start: { ...settings("start"), ...filesOf(task) },
    finished: { ...settings("end"), ...filesOf(task, "end") },
    use: use.godot,
  };
}
for (const task of Object.keys(light3d.projects)) {
  const forward = {
    ...godot,
    "project.godot": godot["project.godot"].replace(
      "gl_compatibility",
      "forward_plus",
    ),
  };
  tasks["3d-lighting-in-godot-" + task] = {
    start: { ...forward, ...light3d.filesOf(task) },
    finished: { ...forward, ...light3d.filesOf(task, "end") },
    use: use.godot,
  };
}
for (const [course, { projects, filesOf, renderer, settingsOf }] of [
  ["godot-4-fundamentals", firstGame],
  ["hitboxes-in-godot", hitboxes],
  ["cutscenes-in-godot", cutscenes],
  ["multiplayer-in-godot", multiplayer],
  ["game-design-basics", design],
  ["level-design-101", levels],
  ["inventory-crafting", bag],
  ["roguelike-dungeons", rogue],
  ["puzzle-game-design", puzzle],
  ["boss-battle-design", bosses],
  ["shaders-vfx", shaders],
  ["tilemaps-world-building", tilemaps],
  ["2d-game-art-animation", art2d],
  ["ui-ux-for-games", ui],
  ["mobile-game-development", mobile],
  ["your-first-game-jam", jam],
  ["3d-adventure-in-godot", forest],
  ["tower-defense-in-godot", snails],
  ["snake-game-in-godot", rosa],
  ["factory-game-in-godot", juna],
  ["cooking-game-in-godot", bao],
  ["gravity-game-in-godot", pico],
  ["falling-sand-in-godot", nori],
  ["typing-game-in-godot", ulla],
  ["pinball-in-godot", kuno],
  ["idle-game-in-godot", glow],
  ["stealth-game-in-godot", fips],
  ["survivor-game-in-godot", dust],
  ["2d-platformer-in-godot", squirrel],
  ["village-builder-in-godot", beavers],
  ["turn-based-tactics-in-godot", meadow],
  ["match-three-in-godot", orchard],
  ["fishing-game-in-godot", lake],
  ["point-and-click-adventure-in-godot", clocks],
  ["endless-runner-in-godot", roofs],
  ["rhythm-game-in-godot", frogs],
  ["dialogue-and-quests-in-godot", harbor],
  ["farming-game-in-godot", farm],
  ["card-game-in-godot", owl],
  ["racing-game-in-godot", race],
  ["game-audio-basics", bakery],
  ["enemy-ai-behavior-trees", geese],
  ["physics-in-godot", physics],
  ["sound-in-godot", sound],
  ["optimization-in-godot", optimize],
  ["large-worlds-in-godot", worlds],
  ["subtitles-in-godot", captions],
  ["blender-for-games", crate],
  ["character-modeling-in-blender", characters],
  ["animation-in-blender-and-godot", animation],
  ["model-and-texture-optimization", props],
])
  for (const task of Object.keys(projects)) {
    const settings = (when) => ({
      ...godot,
      "project.godot":
        godot["project.godot"].replace("gl_compatibility", renderer(task)) +
        (settingsOf?.(task, when) ?? ""),
    });
    tasks[`${course}-${task}`] = {
      start: { ...settings("start"), ...filesOf(task) },
      finished: { ...settings("end"), ...filesOf(task, "end") },
      use: use.godot,
    };
  }
// The first three lessons show every engine, and their files are for Godot.
for (const [lesson, scene, start, made] of [
  [1, "player", {}, firstGame.basics.player],
  [2, "control", {}, { ...firstGame.basics.control, ...clicking.makes }],
  [3, "main", jumping.files, jumping.makes],
]) {
  const empty = {
    ...godot,
    "project.godot": godot["project.godot"].replace(
      "main.tscn",
      scene + ".tscn",
    ),
  };
  const finished = { ...empty, ...start, ...made };
  const id = `godot-4-fundamentals-${lesson}-s`;
  tasks[id + 1] = {
    // The first two begin without a scene. Its name is set already, so F5 works after saving.
    start: { ...empty, ...start },
    finished,
    use: use.godot,
  };
  tasks[id + 2] = { start: finished, finished, use: use.godot };
}
for (const [course, { blender, filesFor }] of [
  ["blender-for-games", crate],
  ["character-modeling-in-blender", characters],
  ["animation-in-blender-and-godot", animation],
  ["model-and-texture-optimization", props],
])
  for (const task of blender)
    tasks[`${course}-${task}`] = { ...filesFor(task), use: use.blender };
for (const task of audacity.tasks)
  tasks["sound-effects-in-audacity-" + task] = {
    ...audacity.filesFor(task),
    use: use.audacity,
  };
for (const task of planning.tasks)
  tasks["plan-your-game-" + task] = {
    ...planning.filesFor(task),
    use: use.planner,
  };
for (const [course, places] of [
  ["luau-for-beginners", luauPlaces],
  ["roblox-studio-starter", starterPlaces],
])
  for (const [task, { start, finished }] of Object.entries(places))
    tasks[`${course}-${task}`] = {
      start: { "game.rbxlx": start },
      finished: { "game.rbxlx": finished },
      use: use.roblox,
    };
for (const course of ["unity-2d-starter-path", "unity-3d-third-person-game"])
  for (const [task, project] of Object.entries(stepProjects("unity", course)))
    tasks[`${course}-${task}`] = { ...project, use: use.unity };
for (const [task, project] of Object.entries(
  stepProjects("gamemaker", "gamemaker-starter"),
))
  tasks["gamemaker-starter-" + task] = { ...project, use: use.gamemaker };
for (const [task, project] of Object.entries(
  stepProjects("clickteam", "clickteam-fusion-starter"),
))
  tasks["clickteam-fusion-starter-" + task] = {
    ...project,
    use: use.clickteam,
  };
for (const file of readdirSync(lessons)) {
  const made = (await import(new URL(file, lessons))).default;
  const id = file.replace(".mjs", "");
  // A whole course can be in one file.
  for (const [task, { files, makes }] of made.steps
    ? [[id, made]]
    : Object.entries(made).map(([task, one]) => [`${id}-${task}`, one])) {
    if (!files && !makes) continue;
    tasks[task] = {
      start: files ?? {},
      finished: { ...files, ...makes },
      use: use.vscode,
    };
  }
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const [id, { start, finished, use }] of Object.entries(tasks)) {
  const same = JSON.stringify(start) === JSON.stringify(finished);
  const zip = {
    "README.txt": strToU8(
      `${use}\n\n1-start is the project at the start of the task.\n` +
        (same ? "" : "2-finished is the project at the end of it.\n"),
    ),
  };
  const add = (folder, files) => {
    zip[folder + "/"] = new Uint8Array();
    for (const [name, text] of Object.entries(files))
      zip[`${folder}/${name}`] =
        typeof text === "string" ? strToU8(text) : new Uint8Array(text);
  };
  add("1-start", start);
  if (!same) add("2-finished", finished);
  // The same time in every run, so the files change only with their contents.
  writeFileSync(
    `${out}/${id}.zip`,
    zipSync(zip, { mtime: "2026-12-26T12:00:00" }),
  );
}
console.log(`Wrote ${Object.keys(tasks).length} projects to ${out}`);
