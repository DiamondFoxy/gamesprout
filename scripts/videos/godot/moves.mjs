// Steps that many Godot videos have in common.

/** English, Arabic, and the step of the task that starts here. */
export const say = (en, ar, step) => ["say", en, ar, ...(step ? [step] : [])];
export const add = (type, label) => [
  ["click", { tip: "Add/Create a New Node" }],
  ["type", type],
  ["wait", 0.6],
  ["click", { text: "Create", cls: "Button" }, ...(label ? [label] : [])],
  ["wait", 0.5],
];
export const rename = (name) => [
  ["key", "F2"],
  ["type", name],
  ["key", "Enter"],
  ["wait", 0.3],
];
export const write = (value) => [
  ["key", "Ctrl+A"],
  ["type", String(value)],
  ["key", "Enter"],
  ["wait", 0.3],
];
export const number = (prop, value, n = 0, label) => [
  ["double", { prop, child: "EditorSpinSlider", n }, ...(label ? [label] : [])],
  ...write(value),
];
/** The field for the code of a color has the focus when the window opens. */
export const color = (prop, hex, label) => [
  ["click", { prop, child: "ColorPickerButton" }, ...(label ? [label] : [])],
  ["wait", 0.7],
  ...write(hex),
  ["wait", 0.6],
  ["key", "Escape"],
  ["wait", 0.3],
];
export const pick = (prop, entry, label) => [
  ["click", { prop, child: "OptionButton" }, ...(label ? [label] : [])],
  ["menu", entry],
];
export const drop = (file, prop, label) => [
  ...(label ? [["show", { prop }, label]] : []),
  ["drag", { item: file }, { prop }],
  ["wait", 0.4],
];
export const run = [
  ["key", "Ctrl+S"],
  ["click", { tip: "Play the currently edited scene" }, "Run Current Scene"],
  ["wait", 2.2],
];
export const stop = [
  ["click", { tip: "Stop the currently running project" }],
  ["stopped"],
  ["wait", 0.4],
];
/** Lines of a script, counted from 1. */
export const part = (text, from, to) =>
  (from === 2 ? "\n" : "") +
  text
    .split("\n")
    .slice(from - 1, to)
    .join("\n") +
  (to < text.trimEnd().split("\n").length ? "\n" : "");
