// What the videos of most Godot courses share: opening, attaching, typing, playing and checking.
// A course calls course(projects) with its data file, and takes what it needs.
import { lineWith, pieces, run, say, stop } from "./moves.mjs";

const wait = (seconds) => ["wait", seconds];
const many = (list) => list.flat();
const toggle = [["click", { tip: "Toggle distraction-free mode" }], wait(0.5)];
/** Opens a script in the whole window. */
const script = (name) => [["double", { item: name }], wait(0.9), ...toggle];
/** Saves, and goes back to the scene. */
const leave = [
  ["key", "Ctrl+S"],
  ...toggle,
  ["click", { tab: "2D" }],
  wait(0.4),
];
const set = (line) => ["game", "set", line];
const call = (name) => ["game", "call", name];
/** What must be true in the running game */
const is = (...claims) => claims.map((claim) => ["game", "is", claim]);
const play = (...moves) => [
  ...run,
  ...moves.flatMap((move) => (Array.isArray(move[0]) ? move : [move])),
  ["read"],
  ...stop,
];
const attach = (again) => [
  ["click", { tip: "Attach a new or existing script" }, "Attach Script"],
  wait(0.8),
  // Without a template. The second time, the dialog still knows this.
  ...(again ? [] : [["click", { at: [804, 401] }]]),
  ["click", { text: "Create", cls: "Button" }],
  wait(1),
  ...toggle,
];

/**
 * @param c the data file of the course
 * @param ground the node that is clicked first, so that the view can frame it
 */
export function course(c, ground) {
  const end = (task, name) => c.projects[task].end[name];
  const keep = (task, name) =>
    pieces(c.projects[task].start[name], end(task, name));
  return {
    ...{ say, wait, many, script, leave, set, call, is, play, attach, keep },
    /** Opens a script, and types what is new. */
    change: (task, name) => [...script(name), ...many(keep(task, name))],
    /** Marks a part of the finished script. */
    part: (task, name, first, last, label) => [
      lineWith(end(task, name), first, last, label),
      wait(0.9),
    ],
    /** A new script without its first line, which Godot writes itself, cut before these texts */
    fresh(task, name, ...marks) {
      const whole = end(task, name).trimEnd();
      const text = whole.slice(whole.indexOf("\n"));
      const cuts = marks.map((mark) => {
        const i = text.indexOf(mark);
        if (i < 0) throw Error("Not in the text: " + mark);
        const from = text.lastIndexOf("\n", i);
        return text[from - 1] === "\n" ? from - 1 : from;
      });
      return [0, ...cuts].map((from, n) => [
        ...(n ? [] : [["caret", 1, -1]]),
        ["code", text.slice(from, cuts[n])],
      ]);
    },
    lesson: (task, steps) => ({
      renderer: c.renderer(),
      place: [480, 300, 960, 540],
      files: c.filesOf(task),
      settings: c.settingsOf(task),
      before: [
        ["scene", "main.tscn"],
        wait(1),
        ["click", { tab: "2D" }],
        wait(0.6),
        ["click", { item: ground }],
        ["click", { text: "View" }],
        ["menu", "Frame Selection"],
        wait(0.4),
      ],
      steps,
      makes: Object.fromEntries(
        Object.entries(c.projects[task].end).filter(
          ([name, text]) =>
            name.endsWith(".gd") && text !== c.projects[task].start[name],
        ),
      ),
    }),
  };
}
