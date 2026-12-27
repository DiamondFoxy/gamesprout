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
/** Types the one place in which two versions of a script differ. */
export function retype(before, after) {
  const [old, now] = [before, after].map((text) => text.trimEnd().split("\n"));
  let start = 0;
  while (start < old.length && old[start] === now[start]) start++;
  let end = 0;
  while (
    end < old.length - start &&
    end < now.length - start &&
    old.at(-1 - end) === now.at(-1 - end)
  )
    end++;
  const text = now.slice(start, now.length - end).join("\n");
  const last = old.length - end;
  // Nothing goes away: write below the line before.
  if (last === start)
    return start
      ? [
          ["caret", start, -1],
          ["code", "\n" + text],
        ]
      : [
          ["caret", 1, 0],
          ["code", text + "\n"],
        ];
  return [
    ["mark", start + 1, 0, last, -1],
    ["code", text],
  ];
}
/**
 * The places in which two versions of a script differ, each as its own steps, from
 * top to bottom. So a video can say something about every one of them. `order` tells
 * which one is typed first, such as [1, 0], when a function has to exist before its call.
 */
export function pieces(before, after, order) {
  const [old, now] = [before, after].map((text) => text.trimEnd().split("\n"));
  // The longest list of lines that both have, in the same order.
  const same = Array.from({ length: old.length + 1 }, () =>
    Array(now.length + 1).fill(0),
  );
  for (let i = old.length - 1; i >= 0; i--)
    for (let j = now.length - 1; j >= 0; j--)
      same[i][j] =
        old[i] === now[j]
          ? same[i + 1][j + 1] + 1
          : Math.max(same[i + 1][j], same[i][j + 1]);
  const found = [];
  let [i, j] = [0, 0];
  while (i < old.length || j < now.length) {
    if (i < old.length && j < now.length && old[i] === now[j]) {
      i++;
      j++;
      continue;
    }
    const [from, start] = [i, j];
    while (
      (i < old.length || j < now.length) &&
      !(i < old.length && j < now.length && old[i] === now[j])
    )
      if (
        j >= now.length ||
        (i < old.length && same[i + 1][j] >= same[i][j + 1])
      )
        i++;
      else j++;
    found.push({ gone: i - from, from, lines: now.slice(start, j) });
  }
  const typed = new Set();
  const all = [];
  for (const n of order ?? found.keys()) {
    const { gone, from, lines } = found[n];
    // What was typed above has moved this place.
    const start = found
      .slice(0, n)
      .reduce(
        (sum, one, k) => sum + (typed.has(k) ? one.lines.length - one.gone : 0),
        from,
      );
    typed.add(n);
    const text = lines.join("\n");
    if (gone && lines.length)
      all[n] = [
        ["mark", start + 1, 0, start + gone, -1],
        ["code", text],
      ];
    else if (gone)
      // From the end of the line above, so that no empty line stays.
      all[n] = [["mark", start, -1, start + gone, -1], ["erase"]];
    else if (start)
      all[n] = [
        ["caret", start, -1],
        ["code", "\n" + text],
      ];
    else
      all[n] = [
        ["caret", 1, 0],
        ["code", text + "\n"],
      ];
  }
  return all;
}
/** Marks the lines of a script from one text to another one. */
export function lineWith(script, first, last, label) {
  const rows = script.split("\n");
  const a = rows.findIndex((row) => row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last ?? first));
  if (a < 0 || b < 0) throw Error("Not in the script: " + first);
  return ["line", a + 1, b + 1, label];
}
