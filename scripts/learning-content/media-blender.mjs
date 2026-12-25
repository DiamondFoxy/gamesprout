// Pictures for Blender for Games. Blender 5.3.1 with factory settings; the engine
// pictures come from GameSprout's own test projects. The export picture shows only
// the options, because the full window lists the folders and drives of the computer.
import { result, shots } from "./shots.mjs";

const b = shots("blender", [1600, 960]);
const x = shots("blender", [960, 600]);
const g = shots("godot", [1440, 760]);
const tab = (left, width) => [left, 4, width, 28];
const selected = ["Selected Objects", [444, 153, 192, 26]];
const only = (id, what, where, steps) => ({
  ["blender-for-games-" + id + "-s1"]: {
    what: "/learning/photo/" + what + ".jpg",
    where: { blender: where },
    how: { blender: { steps } },
  },
});
const rotation = ["Rotation", [930, 300, 262, 84]];
const baseColor = ["Base Color", [1370, 595, 215, 26]];
const roughness = ["Roughness", [1370, 664, 215, 26]];
const materialTab = ["Material tab", [1325, 833, 28, 28]];
const faces = ["Select faces", [262, 42, 28, 25]];

export default {
  ...only(
    1,
    "blender/home",
    b(
      "home",
      ["3D Viewport", [4, 38, 1306, 822]],
      ["Drag to turn", [1190, 125, 102, 110]],
    ),
    [
      b("filemenu", ["General", [284, 58, 264, 28]]),
      b("orbit", ["Drag to turn", [1190, 125, 102, 110]]),
      b("home", ["Zoom and slide", [1262, 246, 36, 82]]),
      b("front", ["Front view", [4, 38, 1306, 822]]),
      b("filemenu", ["Save", [16, 208, 262, 28]]),
    ],
  ),
  ...only(2, "blender/c11", b("c5", ["Edit Mode", [66, 42, 168, 25]], faces), [
    b("c1", ["Name", [440, 460, 420, 88]]),
    b(
      "c3",
      ["Location Z", [1375, 443, 185, 27]],
      ["Scale", [1375, 605, 185, 84]],
    ),
    b("c4menu", ["All Transforms", [425, 570, 290, 23]]),
    b("c5", faces, ["The top", [452, 262, 400, 150]]),
    b("c5menu", ["Faces", [430, 337, 245, 23]]),
    b("c7menu", ["Generate", [1200, 352, 245, 23]]),
    b(
      "c7",
      ["Arrow", [1500, 346, 28, 25]],
      ["Thickness", [1375, 423, 215, 26]],
    ),
    b("c8", ["The outer sides", [452, 330, 400, 350]]),
    b("c9", ["A frame on each side", [452, 330, 400, 350]]),
    b("c11", ["The finished crate", [452, 262, 400, 430]]),
  ]),
  ...only(
    3,
    "blender/l7",
    b("l5", ["The lid and its origin", [424, 230, 450, 200]]),
    [
      b("l0", ["Mesh", [460, 372, 245, 23]]),
      b(
        "l2",
        ["Location Z", [930, 241, 262, 26]],
        ["Dimensions", [930, 558, 335, 84]],
      ),
      null,
      b(
        "l4",
        ["View tab", [1284, 240, 28, 58]],
        ["3D Cursor", [930, 622, 330, 84]],
      ),
      b("l5", ["Location", [930, 186, 262, 84]]),
      b("l6menu", ["Object", [305, 487, 360, 24]]),
      b("l7", ["Rotation X", [930, 300, 262, 26]]),
    ],
  ),
  ...only(4, "blender/m5", b("m3", materialTab, baseColor), [
    b("m2", materialTab, ["Name", [1395, 420, 130, 27]]),
    b("m2", baseColor, roughness),
    b("m3", ["Material Preview", [1220, 42, 26, 25]]),
    b("m5", ["Name", [1395, 420, 130, 27]]),
    b("m5", baseColor, roughness),
  ]),
  ...only(
    5,
    "blender/p3",
    b(
      "u1",
      ["UV Editing tab", tab(645, 88)],
      ["Smart UV Project", [785, 482, 262, 24]],
    ),
    [
      b("u1", ["UV Editing tab", tab(645, 88)]),
      b("u2", ["The flat sides", [195, 370, 268, 266]]),
      b("p1", ["Texture Paint tab", tab(755, 105)]),
      b("p1", ["Texture Slots", [1005, 42, 145, 25]]),
      b("p3", ["Colour", [895, 78, 58, 24]], ["Size", [1100, 78, 130, 24]]),
      b("p3", ["Paint here", [780, 260, 400, 420]]),
      b("p3", ["Image menu", [225, 42, 65, 25]]),
    ],
  ),
  ...only(6, "blender/k2", b("k2", ["Frame", [842, 868, 105, 28]], rotation), [
    b("k1", ["Layout tab", tab(364, 72)]),
    b("k1", ["Frame", [842, 868, 105, 28]], rotation),
    b(
      "k2",
      ["Frame", [842, 868, 105, 28]],
      ["Rotation X", [930, 300, 262, 26]],
    ),
    b("k3", ["Play", [614, 868, 30, 28]], ["End", [1105, 868, 120, 28]]),
    b(
      "k5",
      ["Animation tab", tab(960, 96)],
      ["Action Editor", [68, 558, 178, 28]],
    ),
    b("k5", ["Name", [724, 558, 100, 28]]),
  ]),
  ...only(
    7,
    "unity/crate-open",
    b("filemenu", ["Export", [16, 490, 262, 28]]),
    [
      b("e1", ["Crate and lid", [1318, 60, 278, 140]]),
      x("export", ["Path Mode", [344, 40, 292, 27]], selected, [
        "Apply Scalings",
        [330, 541, 306, 27],
      ]),
      result("unity", "crate-open", "The crate in Unity with its lid open."),
      b("filemenu", ["Export", [16, 490, 262, 28]]),
      g(
        "crate-animation",
        ["AnimationPlayer", [52, 244, 250, 28]],
        ["Play", [474, 412, 32, 32]],
        ["Open", [716, 412, 160, 32]],
      ),
    ],
  ),
};
