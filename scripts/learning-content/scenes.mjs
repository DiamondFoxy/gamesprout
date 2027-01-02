// Writes Godot scenes for the courses. A scene is a tree of nodes, and the files and
// shapes that it uses are found by themselves.
const TYPES = {
  gd: "Script",
  svg: "Texture2D",
  wav: "AudioStream",
  ogg: "AudioStream",
};

/** Any node. Its children follow as further arguments. Empty values are left out. */
export const node = (name, type, props = [], ...kids) => ({
  ...{ name, type, props: [props].flat(Infinity).filter(Boolean) },
  kids: kids.flat(Infinity).filter(Boolean),
});
export const ref = (file) => `ExtResource("${file}")`;
export const script = (file) => `script = ${ref(file)}`;
export const box = (x, y, w, h) =>
  `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + w}.0\noffset_bottom = ${y + h}.0`;
export const label = (name, [x, y, w, h], size, content, ...more) =>
  node(name, "Label", [
    box(x, y, w, h),
    `theme_override_font_sizes/font_size = ${size}`,
    `text = "${content}"`,
    ...more,
  ]);
/**
 * @param root the tree
 * @param own resources inside of the scene: { name: "[sub_resource …]\n…" }. Only used ones are written.
 */
export function scene(root, own = {}) {
  const files = new Set();
  const inner = new Set();
  const lines = [];
  const walk = (one, parent) => {
    const body = one.props.join("\n");
    for (const found of body.matchAll(/ExtResource\("(.+?)"\)/g))
      files.add(found[1]);
    for (const found of body.matchAll(/SubResource\("(.+?)"\)/g))
      inner.add(found[1]);
    lines.push(
      `[node name="${one.name}" type="${one.type}"${parent === null ? "" : ` parent="${parent}"`}]` +
        (body ? "\n" + body : ""),
    );
    const here =
      parent === null
        ? "."
        : parent === "."
          ? one.name
          : `${parent}/${one.name}`;
    for (const kid of one.kids) walk(kid, here);
  };
  walk(root, null);
  return (
    [
      "[gd_scene format=3]",
      ...[...files].map(
        (file) =>
          `[ext_resource type="${TYPES[file.split(".").at(-1)]}" path="res://${file}" id="${file}"]`,
      ),
      ...[...inner].map((id) => own[id]),
      ...lines,
    ].join("\n\n") + "\n"
  );
}
