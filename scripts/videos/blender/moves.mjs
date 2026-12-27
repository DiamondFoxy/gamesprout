// Steps that many Blender videos have in common.

/** English, Arabic, and the step of the task that starts here. */
export const say = (en, ar, step) => ["say", en, ar, ...(step ? [step] : [])];
/** A place in the scene, in metres. */
export const co = (x, y, z) => ({ co: [x, y, z] });
/** Keys, then a number, then Enter: size("G", "Z", 0.5) */
export const exact = (...keys) => [
  ["key", ...keys.slice(0, -1)],
  ["type", String(keys.at(-1))],
  ["key", "Enter"],
];
/** The Add menu searches for what is typed. */
export const add = (name) => [
  ["key", "Shift+A"],
  ["type", name],
  ["wait", 0.5],
  ["key", "Enter"],
];
export const rename = (name) => [
  ["key", "F2"],
  ["key", "Ctrl+A"],
  ["type", name],
  ["key", "Enter"],
];
/** A cut around the model, exactly in the middle. */
export const loop = (place, slide) => [
  ["move", place],
  ["key", "Ctrl+R"],
  ["move", place],
  ["click", place],
  ...(slide === undefined
    ? [["key", "Right click"]]
    : [
        ["type", String(slide)],
        ["key", "Enter"],
      ]),
];
/** Prints numbers of the model in the log, and is not a part of the video. */
export const check = `
import bmesh
for o in bpy.data.objects:
    if o.type != "MESH": continue
    o.update_from_editmode()
    v = [o.matrix_world @ x.co for x in o.data.vertices]
    print(o.name, len(v), len(o.data.polygons), *[f"{a}{min(getattr(x,a) for x in v):.3f}..{max(getattr(x,a) for x in v):.3f}" for a in "xyz"], [m.type for m in o.modifiers], tuple(round(s,3) for s in o.scale), "zs", sorted({round(x.z,3) for x in v})[:14])
`;
