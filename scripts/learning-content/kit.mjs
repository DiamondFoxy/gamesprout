// What the text files of Godot courses share. A course calls kit(projects) with its data file.
export const D = "https://docs.godotengine.org/en/stable/";
export const CLASS = "classes/class_";
export const RUN = "Run bar ▸ Run Current Scene (F6)";
export const script = (name, more) =>
  `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
export const tree = (...names) => ["Scene", ...names].join(" ▸ ");
/** One guide: where it is, the page of the manual, the steps, something to try, and two mistakes */
export const guide = (name, at, docs, steps, check, mistakes, notes) => ({
  ...{ name, at: [at], panel: at[0], docs: D + docs, steps, check, mistakes },
  ...(notes ? { notes } : {}),
});
export function kit(c, knows) {
  const pre = [
    "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
    knows,
  ];
  return {
    /** Lines of a finished file, from one text to another one */
    code(task, name, first, last = first) {
      const rows = c.projects[task].end[name].trimEnd().split("\n");
      const a = rows.findIndex((row) => row.includes(first));
      const b = rows.findIndex((row, n) => n >= a && row.includes(last));
      if (a < 0 || b < 0)
        throw Error(`${task}: not in ${name}: ${first} … ${last}`);
      return { code: ["gdscript", rows.slice(a, b + 1).join("\n")] };
    },
    task: ([title, goal, why, result], godot, q) => ({
      ...{ task: title, goal, why, result, engines: ["godot"], pre, godot, q },
    }),
  };
}
