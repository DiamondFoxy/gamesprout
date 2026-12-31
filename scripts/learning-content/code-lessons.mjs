// Helpers for courses in Visual Studio Code whose code comes from finished projects.

/** Shows pieces of the finished project of a task, so a lesson never has old code. */
export function codeOf(projects, languages) {
  const block = (text, file) => ({
    code: [languages[file.split(".").at(-1)], text.trimEnd()],
  });
  const read = (task, file) => projects[task].end[file];
  return {
    whole: (task, file) => block(read(task, file), file),
    /** The lines from one text to another one. The lines may stand deeper in the file. */
    part(task, file, first, last = first) {
      const rows = read(task, file).trimEnd().split("\n");
      const a = rows.findIndex((row) => row.includes(first));
      const b = rows.findIndex((row, n) => n >= a && row.includes(last));
      if (a < 0 || b < 0)
        throw Error(`${task}: not in ${file}: ${first} … ${last}`);
      return block(rows.slice(a, b + 1).join("\n"), file);
    },
    /** The text from one place up to another one, which is not in it. */
    piece(task, file, from, to) {
      const text = read(task, file);
      const a = text.indexOf(from);
      const b = to ? text.indexOf(to, a) : text.length;
      if (a < 0 || b < 0)
        throw Error(`${task}: not in ${file}: ${from} … ${to}`);
      return block(text.slice(a, b), file);
    },
  };
}

export const quiz = (question, right, wrong, why, place = 2) => [
  "choice",
  question,
  [right, ...wrong],
  0,
  why,
  place,
];

/** Makes the tasks of a course. `docs` is the start of the address of its handbook. */
export const taskOf =
  (pre, docs) =>
  ([title, goal, why, result], guide, q) => {
    const [name, where, page, steps, check, mistakes, notes] = guide;
    return {
      ...{ task: title, goal, why, result, engines: ["vscode"], pre, q },
      vscode: {
        ...{
          name,
          at: [where],
          panel: where[0],
          docs: new URL(page, docs).href,
        },
        ...{ steps, check, mistakes },
        ...(notes ? { notes } : {}),
      },
    };
  };

/** Two tasks make a lesson. */
export const lessonsOf = (course, tasks) =>
  Object.fromEntries(
    Array.from({ length: tasks.length / 2 }, (_, i) => [
      `${course}-${i + 1}`,
      { ...tasks[i * 2], second: tasks[i * 2 + 1] },
    ]),
  );
