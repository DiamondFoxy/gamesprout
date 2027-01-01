// Writes Roblox place files (.rbxlx) for the two Roblox courses.
const escape = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

/** An item of the Explorer. `props` is XML, `children` are more items. */
export const item = (type, name, props = "", ...children) => ({
  type,
  name,
  props,
  children,
});
const write = (entry, count) =>
  `<Item class="${entry.type}" referent="R${count.n++}"><Properties><string name="Name">${escape(entry.name)}</string>${entry.props}</Properties>\n${entry.children.map((child) => write(child, count)).join("")}</Item>\n`;

const vector = (name, [x, y, z]) =>
  `<Vector3 name="${name}"><X>${x}</X><Y>${y}</Y><Z>${z}</Z></Vector3>`;
const frame = ([x, y, z]) =>
  `<CoordinateFrame name="CFrame"><X>${x}</X><Y>${y}</Y><Z>${z}</Z><R00>1</R00><R01>0</R01><R02>0</R02><R10>0</R10><R11>1</R11><R12>0</R12><R20>0</R20><R21>0</R21><R22>1</R22></CoordinateFrame>`;
const colour = ([r, g, b]) =>
  `<Color3uint8 name="Color3uint8">${4278190080 + r * 65536 + g * 256 + b}</Color3uint8>`;
const bool = (name, value) => `<bool name="${name}">${value}</bool>`;
const text = (name, value) =>
  `<string name="${name}">${escape(value)}</string>`;

export const part = (
  name,
  position,
  size,
  rgb,
  { type = "Part", extra = "", solid = true } = {},
  ...children
) =>
  item(
    type,
    name,
    bool("Anchored", true) +
      bool("CanCollide", solid) +
      frame(position) +
      vector("size", size) +
      colour(rgb) +
      extra,
    ...children,
  );
export const ball = '<token name="shape">0</token>';
/** Tags are kept as text, with an empty sign between them. */
export const tagged = (...tags) =>
  `<BinaryString name="Tags">${Buffer.from(tags.join("\0")).toString("base64")}</BinaryString>`;

export const script = (name, source, type = "Script") =>
  item(
    type,
    name,
    `<ProtectedString name="Source"><![CDATA[${source}]]></ProtectedString>`,
  );
const place = (name, [xs, xo, ys, yo]) =>
  `<UDim2 name="${name}"><XS>${xs}</XS><XO>${xo}</XO><YS>${ys}</YS><YO>${yo}</YO></UDim2>`;
export const gui = (name, ...children) =>
  item("ScreenGui", name, bool("ResetOnSpawn", false), ...children);
export const label = (type, name, words, position, size, ...children) =>
  item(
    type,
    name,
    text("Text", words) +
      place("Position", position) +
      place("Size", size) +
      '<int name="TextSize">24</int>',
    ...children,
  );

const ground = (rgb) => [
  part("Baseplate", [0, -8, 0], [2048, 16, 2048], rgb),
  part("SpawnLocation", [0, 0.5, 0], [12, 1, 12], [163, 162, 165], {
    type: "SpawnLocation",
    // No bubble around the new player, so everything can be seen.
    extra: '<int name="Duration">0</int>',
  }),
];
/** `services` holds lists of items, by the name of their service. */
export function placeFile({
  Workspace = [],
  ground: rgb = [91, 93, 105],
  hour,
  ...services
}) {
  const count = { n: 0 };
  const all = {
    Workspace: [...ground(rgb), ...Workspace],
    StarterPlayer: [],
    ...(hour ? { Lighting: [] } : {}),
    ...services,
  };
  const props = {
    // As in the Baseplate template, so JumpHeight works.
    StarterPlayer: bool("CharacterUseJumpPower", false),
    // The light of the Baseplate template. Without a kind of light, Studio would ask about an old one.
    Lighting: `<float name="ClockTime">${hour}</float><token name="Technology">3</token>${bool("GlobalShadows", true)}<float name="Brightness">3</float><float name="EnvironmentDiffuseScale">1</float><float name="EnvironmentSpecularScale">1</float><float name="ShadowSoftness">0.2</float><Color3 name="Ambient"><R>0.27</R><G>0.27</G><B>0.27</B></Color3><Color3 name="OutdoorAmbient"><R>0.27</R><G>0.27</G><B>0.27</B></Color3>`,
  };
  return `<roblox version="4">\n${Object.entries(all)
    .map(([name, items]) =>
      write(item(name, name, props[name] ?? "", ...items), count),
    )
    .join("")}</roblox>\n`;
}
