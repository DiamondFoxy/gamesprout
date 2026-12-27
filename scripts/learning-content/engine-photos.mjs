// Real Unity 6.3 and Unreal Engine 5.9 screenshots (public/learning/photo),
// captured in GameSprout's own test projects. Each lesson's ② Where to find it
// shows the photo of that editor with the named panel highlighted; glossary
// terms, courses and chapter sections use them for their ① picture.
// Highlights are stored as percentages of the 2560×1392 capture.
import { readFileSync } from "node:fs";
import { shots } from "./shots.mjs";

const unityPanels = JSON.parse(
  readFileSync(new URL("./unity-panels.json", import.meta.url), "utf8"),
);
const SCREEN = [2560, 1392];
const pct = ([x, y, w, h]) => [
  +((x / SCREEN[0]) * 100).toFixed(2),
  +((y / SCREEN[1]) * 100).toFixed(2),
  +((w / SCREEN[0]) * 100).toFixed(2),
  +((h / SCREEN[1]) * 100).toFixed(2),
];
export const photo = (engine, shot) => `/learning/photo/${engine}/${shot}.jpg`;

/* ---------- Unity: panel boxes come from the capture logs ---------- */
const unityBox = (shot, panel) => {
  const box = unityPanels[shot]?.[panel];
  if (!box) throw new Error(`No ${panel} panel logged for Unity ${shot}`);
  return box;
};
const U = (shot, ...panels) => ({
  shot,
  boxes: panels.map(([panel, label]) => [label, unityBox(shot, panel)]),
});
const toolbar = ["MainToolbarWindow", "Toolbar"];
const hierarchy = ["Hierarchy", "Hierarchy"];
const scene = ["Scene", "Scene view"];
const game = ["Game", "Game view"];
const inspector = ["Inspector", "Inspector"];
const project = ["Project", "Project window"];
const consolePanel = ["Console", "Console"];
const own = (shot, panel, label) => U(shot, [panel, label]);
const vsEditor = {
  shot: "code-editor",
  boxes: [["Code editor", [0, 100, 2110, 1000]]],
};

const unityViews = [
  // Most specific first: the first matching rule wins.
  [/unity hub/, { shot: null, image: "/learning/unity/u1-hub.jpg", boxes: [] }],
  [/import settings/, U("inspector-import", inspector, project)],
  [/transport/, own("package-manager", "Package_Manager", "Package Manager")],
  [
    /package manager/,
    own("package-manager", "Package_Manager", "Package Manager"),
  ],
  [
    /profile analyzer/,
    own("profile-analyzer", "Profile_Analyzer", "Profile Analyzer"),
  ],
  [/profiler/, own("profiler", "Profiler", "Profiler")],
  [
    /device simulator/,
    own("device-simulator", "Simulator", "Device Simulator"),
  ],
  [/recorder/, own("recorder", "Recorder", "Recorder")],
  [/test runner/, own("test-runner", "Test_Runner", "Test Runner")],
  [/tile palette/, own("tile-palette", "Tile_Palette", "Tile Palette")],
  [/shader graph/, own("shader-graph", "Checker", "Shader Graph")],
  [/audio mixer/, own("audio-mixer", "Audio_Mixer", "Audio Mixer")],
  [/animator window|^animator/, own("animator", "Animator", "Animator")],
  [/animation/, own("animation", "Animation", "Animation")],
  [/build profiles/, own("build-profiles", "Build_Profiles", "Build Profiles")],
  [
    /project settings/,
    own(
      "project-settings-player",
      "Project_Settings",
      "Project Settings ▸ Player",
    ),
  ],
  [/code editor|visual studio|rider|^script$/, vsEditor],
  [/game view|console/, U("play-game-console", toolbar, game, consolePanel)],
  [/scene view|gizmos|probuilder/, U("main-ground", hierarchy, scene)],
  [
    /file menu|gameobject menu/,
    U("main-ground", ["MainToolbarWindow", "Menu bar and toolbar"]),
  ],
  [/color picker/, U("main-player", inspector)],
  [/project/, U("inspector-coin-prefab", project, inspector)],
  [/hierarchy/, U("main-player", hierarchy, inspector)],
  [/inspector/, U("main-player", inspector)],
  [/toolbar/, U("play-game-console", toolbar)],
];

/* ---------- Unreal: boxes measured on the captures ---------- */
const level = {
  menu: ["Menu bar", [0, 0, 760, 30]],
  toolbar: ["Level Editor toolbar", [0, 70, 2042, 50]],
  viewport: ["Level viewport", [0, 124, 2042, 786]],
  outliner: ["Outliner", [2045, 122, 515, 350]],
  details: ["Details", [2045, 474, 515, 860]],
  content: ["Content Browser", [0, 912, 2042, 422]],
  cmd: ["Console (Cmd)", [318, 1336, 504, 42]],
};
const bp = {
  toolbar: ["Blueprint toolbar (Compile)", [0, 70, 1530, 48]],
  components: ["Components", [0, 122, 392, 372]],
  myBlueprint: ["My Blueprint", [0, 492, 392, 536]],
  graph: ["Event Graph", [395, 122, 1525, 1212]],
  details: ["Details", [1922, 122, 638, 1212]],
};
const R = (shot, ...boxes) => ({ shot, boxes });
const whole = (shot, label) => R(shot, [label, [0, 40, 2560, 1295]]);

const unrealViews = [
  [
    /project browser/,
    R("project-browser", [
      "New Project (Project Browser)",
      [536, 155, 1485, 1058],
    ]),
  ],
  [/platforms/, R("platforms-menu", ["Platforms menu", [416, 26, 316, 410]])],
  [/file menu/, R("file-menu", ["File menu", [66, 26, 428, 708]])],
  [
    /project settings/,
    R("project-settings", ["Project Settings", [445, 240, 1658, 850]]),
  ],
  [
    /editor preferences/,
    R("editor-preferences", ["Editor Preferences", [445, 240, 1658, 850]]),
  ],
  [/plugins/, R("plugins", ["Plugins", [445, 240, 1658, 850]])],
  [
    /session frontend|insights/,
    R("session-frontend", ["Session Frontend", [650, 310, 1254, 750]]),
  ],
  [/material/, whole("material-editor", "Material Editor")],
  [/flipbook/, whole("flipbook-editor", "Flipbook editor")],
  [/tile map/, whole("tile-map-editor", "Tile Map editor")],
  [/widget/, whole("widget-designer", "Widget Blueprint Designer")],
  [/blackboard/, whole("blackboard", "Blackboard editor")],
  [/behavior tree/, whole("behavior-tree", "Behavior Tree editor")],
  [/sound cue|metasound/, whole("metasound", "MetaSound editor")],
  [/niagara/, whole("niagara", "Niagara editor")],
  [/sequencer/, whole("sequencer", "Sequencer")],
  [
    /ai controller/,
    R("ai-controller", ["Components and Details", [0, 122, 2560, 1212]]),
  ],
  [
    /output log/,
    R("play-output-log", level.toolbar, ["Output Log", [10, 880, 2530, 455]]),
  ],
  [/my blueprint/, R("blueprint-variable", bp.myBlueprint, bp.details)],
  [
    /event graph|blueprint debugger|blueprint editor/,
    R("event-graph", bp.graph, bp.myBlueprint),
  ],
  [/components/, R("blueprint-variable", bp.components, bp.details)],
  [
    /place actors/,
    R(
      "level-place-actors",
      ["Place Actors", [0, 124, 472, 786]],
      level.details,
    ),
  ],
  [/console/, R("level-crate", level.viewport, level.cmd)],
  [
    /content browser and details|details/,
    R("level-crate", level.content, level.details),
  ],
  [/content browser/, R("level-crate", level.content)],
  [/modes toolbar|toolbar/, R("level-crate", level.toolbar)],
  [/viewport/, R("level-crate", level.viewport, level.outliner)],
];

/* ---------- Roblox Studio: boxes are already percentages of each picture ---------- */
const X = (shot, ...boxes) => ({
  image: photo("roblox", shot),
  highlight: boxes.map(([label, box]) => ({ label, box })),
});
const studio = {
  tabs: ["Home tab", [0.2, 6.2, 62, 5.2]],
  play: ["Play and Stop", [4.8, 3, 5.2, 3.4]],
  file: ["File menu", [1.6, 0.4, 2, 2.4]],
  window: ["Window menu", [12.6, 0.4, 3, 2.4]],
  view: ["3D viewport", [0.2, 14.3, 85.4, 82.4]],
  explorer: ["Explorer", [85.8, 11.7, 14, 68.2]],
  properties: ["Properties", [85.8, 80.2, 14, 16.6]],
};
const robloxViews = [
  // The start page shows the owner's own games, so it has no picture.
  [/start page/, null],
  [/coin collected/, X("output-coin", ["Your message", [0.2, 30, 34, 14]])],
  [/output window/, X("output", ["Your message", [0.2, 52, 70, 12.5]])],
  [/^window/, X("overview", studio.window)],
  [/⊕|insert/, X("insert", ["Press ⊕, then Script", [66.9, 29, 22.8, 13]])],
  [/leaderboard in/, X("play", ["Leaderboard", [84.3, 9.6, 15.5, 13.7]])],
  [/game view/, X("play", ["Game view", [0.3, 0.6, 99.4, 98.6]])],
  [/script editor/, X("script", ["Script editor", studio.view[1]])],
  [
    /explorer and properties/,
    X("overview", studio.explorer, studio.properties),
  ],
  [/home tab and/, X("properties", studio.tabs, studio.properties)],
  [/^properties/, X("properties", studio.properties)],
  [/explorer/, X("overview", studio.explorer)],
  [/play/, X("overview", studio.play)],
  [/^file/, X("overview", studio.file)],
  [/^home/, X("overview", studio.tabs)],
  [/viewport/, X("overview", studio.view)],
];

/* ---------- GameMaker: boxes are in units of the 1456-wide screen picture ---------- */
// Which part of the screen each picture shows: left, top, width, height.
const gmCrops = {
  start: [140, 165, 880, 215],
  new: [140, 165, 880, 618],
  room: [0, 17, 1456, 768],
  toolbar: [0, 17, 420, 130],
  layers: [0, 56, 700, 440],
  message: [218, 560, 1018, 225],
  background: [0, 56, 480, 560],
  create: [900, 56, 545, 320],
  resize: [20, 152, 192, 162],
  sprite: [470, 156, 736, 432],
  image: [218, 56, 1018, 585],
  object: [470, 186, 405, 322],
  addevent: [470, 186, 405, 446],
  language: [515, 240, 425, 318],
  step: [225, 130, 1008, 435],
  collision: [225, 130, 1008, 435],
  gui: [225, 186, 1008, 435],
  game: [0, 0, 1366, 768],
};
const cropped = (engine, crops, shot, boxes) => {
  const [left, top, width, height] = crops[shot];
  const part = (value, all) => Math.round((value / all) * 1000) / 10;
  return {
    image: photo(engine, shot),
    highlight: boxes.map(([label, [x, y, w, h]]) => ({
      label,
      box: [
        part(x - left, width),
        part(y - top, height),
        part(w, width),
        part(h, height),
      ],
    })),
  };
};
const G = (shot, ...boxes) => cropped("gamemaker", gmCrops, shot, boxes);
const gm = {
  assets: ["Asset Browser", [1240, 78, 204, 292]],
  room: ["Room editor", [384, 90, 848, 505]],
  inspector: ["Inspector", [14, 302, 202, 270]],
};
const gamemakerViews = [
  [/start page/, G("start", ["New", [155, 208, 160, 28]])],
  [
    /new project/,
    G(
      "new",
      ["Blank Game", [172, 446, 98, 98]],
      ["Name and Let’s Go!", [606, 648, 376, 122]],
    ),
  ],
  [/room editor and inspector/, G("room", gm.room, gm.inspector)],
  [/room editor and asset/, G("room", gm.room, gm.assets)],
  [
    /instances layer/,
    G(
      "layers",
      ["Instances layer", [13, 112, 202, 18]],
      ["Room editor", [384, 90, 312, 402]],
    ),
  ],
  [/layers/, G("background", ["Background layer", [13, 132, 202, 19]])],
  [/colour/, G("background", ["Colour", [14, 563, 189, 17]])],
  [/⊕ ▸ sprites/, G("create", ["Sprites", [1176, 290, 50, 50]])],
  [/⊕ ▸ objects/, G("create", ["Objects", [1176, 183, 50, 50]])],
  [/create asset/, G("create", ["Create Asset", [1174, 109, 219, 264]])],
  [
    /resize sprite/,
    G("resize", ["Width", [90, 178, 78, 17]], ["Apply", [26, 290, 66, 18]]),
  ],
  [/origin/, G("sprite", ["Origin", [987, 183, 208, 19]])],
  [
    /fill tool/,
    G(
      "image",
      ["Colours", [1056, 157, 170, 80]],
      ["Fill tool", [1163, 324, 24, 23]],
    ),
  ],
  [
    /ellipse tool/,
    G(
      "image",
      ["Colours", [1056, 157, 170, 80]],
      ["Ellipse tool", [1083, 351, 24, 23]],
    ),
  ],
  [/object editor ▸ sprite/, G("object", ["Sprite", [486, 263, 156, 60]])],
  [/add event ▸ create/, G("addevent", ["Create", [772, 387, 85, 16]])],
  [/add event ▸ step/, G("addevent", ["Step", [772, 438, 85, 16]])],
  [/add event ▸ collision/, G("addevent", ["Collision", [772, 574, 85, 16]])],
  [
    /add event/,
    G(
      "addevent",
      ["Add Event", [679, 378, 186, 19]],
      ["Collision", [772, 574, 85, 16]],
    ),
  ],
  [/events list/, G("object", ["Events", [678, 192, 189, 207]])],
  [/scripting preference/, G("language", ["GML Code", [541, 311, 172, 126]])],
  [/collision code/, G("collision", ["Collision code", [650, 156, 583, 400]])],
  [/step code/, G("step", ["Step code", [650, 156, 583, 400]])],
  [/draw gui code/, G("gui", ["Draw GUI code", [650, 211, 583, 400]])],
  // These windows hold earlier code than the pictures show.
  [/code window/, null],
  [/game window/, G("game", ["Your game", [2, 2, 1362, 764]])],
  [/output/, G("message", ["Output", [220, 644, 1012, 112]])],
  [/run/, G("toolbar", ["Run", [173, 38, 17, 17]])],
  [/^file/, G("toolbar", ["File menu", [8, 19, 24, 14]])],
  [/asset browser/, G("room", gm.assets)],
];

/* ---------- Clickteam Fusion: the same units as the GameMaker pictures ---------- */
const ctCrops = {
  filemenu: [0, 0, 300, 262],
  toolbar: [0, 17, 570, 215],
  frame: [0, 17, 1060, 740],
  background: [0, 440, 330, 270],
  objects: [540, 210, 376, 360],
  textobject: [540, 210, 376, 360],
  draw: [526, 188, 406, 404],
  circle: [526, 194, 402, 396],
  name: [0, 440, 330, 270],
  movetype: [0, 450, 330, 335],
  movement: [0, 440, 330, 270],
  coinmenu: [780, 270, 330, 350],
  duplicate: [610, 285, 230, 175],
  events: [145, 73, 460, 135],
  condition: [88, 50, 300, 290],
  collide: [88, 50, 400, 290],
  destroy: [145, 73, 560, 285],
  nocoins: [88, 50, 490, 290],
  restart: [145, 73, 460, 335],
  appear: [145, 73, 760, 390],
  stop: [145, 73, 700, 345],
  edge: [0, 0, 345, 478],
  text: [0, 440, 330, 270],
  hidden: [0, 440, 330, 270],
  win: [498, 216, 460, 382],
};
const F = (shot, ...boxes) => cropped("clickteam", ctCrops, shot, boxes);
const ct = {
  workspace: ["Workspace", [2, 75, 140, 140]],
  properties: ["Properties", [2, 445, 140, 300]],
  frame: ["Your frame", [584, 237, 455, 341]],
};
const clickteamViews = [
  [/file ▸ new/, F("filemenu", ["New", [22, 35, 160, 12]])],
  [/file ▸ save/, F("filemenu", ["Save", [22, 82, 160, 12]])],
  [/workspace and properties/, F("frame", ct.workspace, ct.properties)],
  [/workspace/, F("toolbar", ["Frame 1", [28, 104, 50, 13]])],
  [
    /background color/,
    F(
      "background",
      ["Background color", [4, 562, 69, 12]],
      ["Green", [105, 585, 12, 12]],
    ),
  ],
  [/properties ▸ settings/, F("background", ["Settings", [4, 474, 16, 15]])],
  [/insert/, F("toolbar", ["Insert menu", [100, 19, 26, 12]])],
  [/counter$/, F("objects", ["Counter", [672, 372, 44, 36]])],
  [/text ▸ string/, F("textobject", ["String", [728, 266, 38, 34]])],
  [/create new object/, F("objects", ["Active", [672, 264, 44, 36]])],
  [/picture editor ▸ clear/, F("draw", ["Clear", [532, 217, 14, 14]])],
  [
    /fill tool/,
    F(
      "draw",
      ["Fill tool", [530, 345, 18, 16]],
      ["Colours", [862, 219, 61, 186]],
    ),
  ],
  [
    /ellipse tool/,
    F(
      "circle",
      ["Ellipse tool", [547, 328, 17, 16]],
      ["Filled shape", [554, 390, 17, 17]],
      ["Colours", [862, 219, 61, 186]],
    ),
  ],
  [
    /about ▸ name/,
    F("name", ["About tab", [122, 474, 17, 15]], ["Name", [4, 507, 135, 13]]),
  ],
  [
    /movement ▸ type/,
    F(
      "movetype",
      ["Type", [4, 521, 135, 16]],
      ["Eight Directions", [84, 602, 150, 13]],
    ),
  ],
  [/movement ▸ speed/, F("movement", ["Speed", [4, 591, 135, 13]])],
  [/movement ▸ stop/, F("stop", ["Stop", [682, 174, 26, 14]])],
  [/movement tab/, F("movetype", ["Movement tab", [42, 474, 18, 15]])],
  [
    /movement/,
    F(
      "movement",
      ["Movement tab", [42, 462, 18, 15]],
      ["Type", [4, 508, 135, 15]],
    ),
  ],
  [/paragraph/, F("text", ["Paragraph 1", [4, 505, 135, 13]])],
  [
    /visible at start/,
    F(
      "hidden",
      ["Display Options tab", [21, 462, 17, 15]],
      ["Visible at start", [6, 497, 76, 13]],
    ),
  ],
  [/coin ▸ duplicate/, F("coinmenu", ["Duplicate", [820, 404, 105, 13]])],
  [
    /duplicate object/,
    F(
      "duplicate",
      ["Rows", [684, 364, 70, 15]],
      ["Row Spacing", [658, 403, 96, 15]],
    ),
  ],
  [/another object/, F("collide", ["Another object", [326, 152, 80, 14]])],
  [/pick or count/, F("nocoins", ["All destroyed", [326, 246, 124, 14]])],
  [/keyboard picture/, F("condition", ["Keyboard picture", [271, 97, 36, 32]])],
  [/test position/, F("edge", ["Pointing out", [84, 135, 180, 205]])],
  [/coin ▸ destroy/, F("destroy", ["Destroy", [562, 333, 42, 13]])],
  [/add to counter$/, F("events", ["Square under Counter", [553, 98, 22, 22]])],
  [/visibility/, F("appear", ["Reappear", [760, 197, 92, 14]])],
  [/restart the/, F("restart", ["Restart", [438, 203, 100, 14]])],
  // These small windows have no picture of their own.
  [/add to counter window/, null],
  [/four events/, F("events", ["Your events", [147, 97, 214, 88]])],
  [/toolbar ▸ event editor/, F("toolbar", ["Event Editor", [261, 37, 15, 14]])],
  [/toolbar ▸ frame editor/, F("toolbar", ["Frame Editor", [244, 37, 15, 14]])],
  [/run frame/, F("toolbar", ["Run Frame", [501, 37, 15, 14]])],
  [
    /event editor/,
    F(
      "events",
      ["Conditions", [147, 97, 214, 88]],
      ["Actions", [362, 97, 234, 88]],
    ),
  ],
  [/game window/, F("win", ["Your game", [502, 256, 452, 338]])],
  [
    /frame editor ▸ (active|player)/,
    F("frame", ["Player", [645, 386, 31, 31]]),
  ],
  [/frame/, F("frame", ct.frame)],
];

/* ---------- Blender: whole windows of 1600 x 960 ---------- */
const B = shots("blender", [1600, 960]);
const blenderViews = [
  [
    /^godot/,
    shots("godot", [1440, 760])("crate-animation", [
      "Animation panel",
      [328, 410, 784, 292],
    ]),
  ],
  [
    /^3d viewport$|middle mouse/,
    B("home", ["Drag to turn", [1190, 125, 102, 110]]),
  ],
  [/viewpoint/, B("front", ["Front view", [4, 38, 1306, 822]])],
  [/edit mode|mesh/, B("c11", ["Your crate", [452, 262, 400, 430]])],
  [/modifiers/, B("c7", ["Thickness", [1375, 423, 215, 26]])],
  [/material/, B("m3", ["Base Color", [1370, 595, 215, 26]])],
  [/texture paint|image editor/, B("p3", ["Paint here", [780, 260, 400, 420]])],
  [/sidebar/, B("l7", ["Rotation", [930, 300, 262, 84]])],
  [/animation tab|timeline/, B("k5", ["Name", [724, 558, 100, 28]])],
  [/apply ▸ scale/, B("l2", ["The lid", [424, 230, 450, 200]])],
];

/* ---------- Your own engine: Visual Studio, 1426 x 850 ---------- */
const VS = shots("custom", [1426, 850]);
const customViews = [
  [
    /game window|your game/,
    shots("custom", [800, 481])("w6", ["Your game", [0, 0, 800, 481]]),
  ],
  [/start without|toolbar/, VS("m6", ["Start", [838, 44, 26, 26]])],
  [/engine\.h/, VS("e2", ["engine.h", [1060, 340, 110, 26]])],
  [/main\.cpp/, VS("m3", ["main.cpp", [1060, 430, 110, 26]])],
  [/build/, VS("m4", ["Build", [284, 6, 40, 26]])],
];

/** The real photo and highlighted panels for an engine's "where" panel. */
export function wherePhoto(engine, panel) {
  const own = {
    roblox: robloxViews,
    gamemaker: gamemakerViews,
    clickteam: clickteamViews,
    blender: blenderViews,
    custom: customViews,
  }[engine];
  if (own)
    return own.find(([rule]) => rule.test(panel.toLowerCase()))?.[1] ?? null;
  const views =
    engine === "unity" ? unityViews : engine === "unreal" ? unrealViews : null;
  if (!views) return null;
  const text = panel.toLowerCase();
  const match = views.find(([rule]) => rule.test(text));
  const view = match
    ? match[1]
    : engine === "unity"
      ? unityViews.at(-2)[1]
      : unrealViews.at(-1)[1];
  return {
    image: view.image ?? photo(engine, view.shot),
    highlight: view.boxes.map(([label, box]) => ({ label, box: pct(box) })),
  };
}

/* ---------- ① pictures: glossary terms, courses, chapter sections ---------- */
const u = (shot) => photo("unity", shot);
const r = (shot) => photo("unreal", shot);

export const termPhotos = {
  attack: u("audio-mixer"),
  authority: r("level-crate"),
  boolean: r("blueprint-variable"),
  build: u("build-profiles"),
  clip: u("inspector-audio-clip"),
  condition: r("event-graph"),
  contrast: r("material-editor"),
  "core-loop": r("play-output-log"),
  credits: r("widget-designer"),
  "difficulty-curve": r("curve-editor"),
  ducking: u("audio-mixer"),
  feedback: u("scene-particles"),
  "frame-time": u("profiler"),
  "game-jam": r("project-browser"),
  "game-loop": u("play-game-console"),
  graybox: r("level-place-actors"),
  keyframe: u("animation"),
  landmark: r("level-crate"),
  latency: r("session-frontend"),
  loop: r("event-graph"),
  mechanic: u("inspector-script"),
  method: u("code-editor"),
  milestone: u("project-settings-player"),
  mix: u("audio-mixer"),
  node: r("event-graph"),
  "object-pool": u("scene-coin"),
  palette: u("tile-palette"),
  particle: r("niagara"),
  playtest: r("play-output-log"),
  prefab: u("inspector-coin-prefab"),
  prototype: r("level-place-actors"),
  raycast: r("event-graph"),
  regression: u("test-runner"),
  replication: r("level-crate"),
  "safe-area": u("device-simulator"),
  scene: u("main-ground"),
  shader: u("shader-graph"),
  signal: r("blueprint-variable"),
  silhouette: r("play-output-log"),
  "texture-atlas": u("inspector-sprite-atlas"),
  trigger: r("level-place-actors"),
  "uv-coordinates": r("material-editor"),
  variable: r("blueprint-variable"),
};

// Course results. Godot 4 Fundamentals keeps its drawing: Godot was not captured.
export const coursePhotos = {
  "unity-2d-starter-path": u("play-game-console"),
  "unreal-engine-5-blueprints": r("event-graph"),
  "game-design-basics": r("level-place-actors"),
  "2d-game-art-animation": u("animation"),
  "publishing-monetization": u("build-profiles"),
  "c-for-game-developers": u("code-editor"),
  "intro-to-pixel-art": u("inspector-import"),
  "game-audio-basics": u("audio-mixer"),
  "level-design-101": r("level-place-actors"),
  "your-first-game-jam": r("project-browser"),
  "unity-3d-third-person-game": r("play-output-log"),
  "shaders-vfx": r("material-editor"),
  "enemy-ai-behavior-trees": r("behavior-tree"),
  "multiplayer-basics": r("level-crate"),
  "mobile-game-development": u("device-simulator"),
  "ui-ux-for-games": r("widget-designer"),
  "optimization-performance": u("profiler"),
  "building-a-game-dev-portfolio": u("project-settings-player"),
  "puzzle-game-design": r("event-graph"),
  "roguelike-dungeons": u("tile-palette"),
  "boss-battle-design": r("ai-controller"),
  "inventory-crafting": r("widget-designer"),
  "tilemaps-world-building": r("tile-map-editor"),
  "roblox-studio-starter": photo("roblox", "play"),
  "gamemaker-starter": photo("gamemaker", "play"),
  "clickteam-fusion-starter": photo("clickteam", "play"),
  "blender-for-games": photo("unity", "crate-open"),
  "build-your-own-engine": photo("custom", "w6"),
  "gdscript-for-beginners": "/learning/tasks/gdscript-for-beginners-9-s2.jpg",
  "luau-for-beginners": "/learning/tasks/luau-for-beginners-12-s1.jpg",
  "2d-lighting-in-godot": "/learning/tasks/2d-lighting-in-godot-6-s1.jpg",
  "3d-lighting-in-godot": "/learning/tasks/3d-lighting-in-godot-7-s1.jpg",
  "hitboxes-in-godot": "/learning/tasks/hitboxes-in-godot-8-s1.jpg",
  "sound-in-godot": "/learning/tasks/sound-in-godot-7-s2.jpg",
  "optimization-in-godot": "/learning/tasks/optimization-in-godot-4-s1.jpg",
  "large-worlds-in-godot": "/learning/tasks/large-worlds-in-godot-2-s1.jpg",
  "subtitles-in-godot": "/learning/tasks/subtitles-in-godot-5-s1.jpg",
  "character-modeling-in-blender":
    "/learning/tasks/character-modeling-in-blender-10-s2.jpg",
  "animation-in-blender-and-godot":
    "/learning/tasks/animation-in-blender-and-godot-2-s1.jpg",
  "model-and-texture-optimization":
    "/learning/tasks/model-and-texture-optimization-1-s1.jpg",
  "sound-effects-in-audacity":
    "/learning/tasks/sound-effects-in-audacity-6-s1.jpg",
  "visual-studio-code-for-games":
    "/learning/tasks/visual-studio-code-for-games-3-s1.jpg",
};

export const chapterPhotos = {
  cover: { "2d": u("play-game-console"), "3d": r("play-output-log") },
  "2d-1": u("play-game-console"),
  "2d-2": u("main-ground"),
  "2d-3": u("inspector-script"),
  "2d-5": u("scene-coin"),
  "2d-6": r("ai-controller"),
  "2d-7": u("audio-mixer"),
  "2d-8": u("build-profiles"),
  "3d-1": r("play-output-log"),
  "3d-2": r("material-editor"),
  "3d-3": r("blueprint-crate"),
  "3d-4": r("level-crate"),
  "3d-5": r("level-place-actors"),
  "3d-6": r("behavior-tree"),
  "3d-7": r("widget-designer"),
  "3d-8": r("platforms-menu"),
};
