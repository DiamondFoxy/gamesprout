// How the videos write scripts in VS Code: a new file, a whole file, or only the lines
// that are different.
export const short = (path) => path.split("/").at(-1);
const rowsOf = (text) => text.replace(/\n$/, "").split("\n");
/** The lines that two texts have in common, as pairs of numbers. */
function common(a, b) {
  const best = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      best[i][j] =
        a[i] === b[j]
          ? best[i + 1][j + 1] + 1
          : Math.max(best[i + 1][j], best[i][j + 1]);
  const pairs = [];
  for (let i = 0, j = 0; i < a.length && j < b.length;)
    if (a[i] === b[j]) pairs.push([i++, j++]);
    else if (best[i + 1][j] >= best[i][j + 1]) i++;
    else j++;
  return [...pairs, [a.length, b.length]];
}

/** The editor for the scripts of a project. It remembers what each script says now. */
export function writer(v, files) {
  const now = { ...files };
  return {
    open: async (path) => {
      await v.click(v.file(short(path)), short(path));
      await v.page.waitForTimeout(500);
    },
    /** Makes a script beside another one, or in a folder. */
    async make(path, text, inside) {
      await v.make(short(path), { inside });
      await v.paste(text);
      await v.page.keyboard.press("Control+Home");
      now[path] = text;
      await v.save();
    },
    /** A lesson wrote a file in its own way. */
    wrote(path, text) {
      now[path] = text;
    },
    /** Replaces the whole script. */
    async whole(path, text) {
      await v.goto(1);
      await v.replace(text);
      now[path] = text;
      await v.save();
    },
    /** Writes only the lines that are different. `only` chooses some of the places,
     *  by their numbers or by a text in their lines. */
    async change(path, text, only, label) {
      const old = rowsOf(now[path]);
      const fresh = rowsOf(text);
      const places = [];
      let [i, j] = [0, 0];
      for (const [a, b] of common(old, fresh)) {
        if (a > i || b > j) places.push([i, a, j, b]);
        [i, j] = [a + 1, b + 1];
      }
      const has = (text, [from, to, first, last]) =>
        [...old.slice(from, to), ...fresh.slice(first, last)].some((row) =>
          row.includes(text),
        );
      for (const text of only ?? [])
        if (
          typeof text === "string" &&
          !places.some((place) => has(text, place))
        )
          throw Error(`No change in ${path} with: ${text}`);
      const chosen = (number, place) =>
        !only ||
        only.some((one) =>
          typeof one === "string" ? has(one, place) : one === number,
        );
      const result = [...old];
      let moved = 0;
      for (const [number, place] of places.entries()) {
        if (!chosen(number, place)) continue;
        const [from, to, first, last] = place;
        const add = fresh.slice(first, last);
        const at = from + moved; // Counted from 0
        const gone = to - from;
        if (gone) {
          // Selects whole lines, also when word wrap shows them in several rows.
          await v.goto(at + 1);
          for (let n = 0; n < gone; n++)
            await v.page.keyboard.press("Control+L");
          await v.page.waitForTimeout(300);
          if (add.length) {
            await v.paste(add.join("\n") + "\n");
            await v.page.keyboard.press("ArrowLeft");
          } else await v.page.keyboard.press("Delete");
        } else {
          await v.goto(at);
          await v.page.keyboard.press("End");
          await v.page.keyboard.press("Enter");
          await v.selectLine();
          await v.paste(add.join("\n"));
        }
        result.splice(at, gone, ...add);
        moved += add.length - gone;
        // After a long line, the start of the lines comes back.
        await v.page.keyboard.press("Home");
        await v.page.keyboard.press("Home");
        if (add.length)
          // Not more than fits on the screen
          await v.show(
            await v.lines(at + 1, at + Math.min(add.length, 20)),
            label,
            1,
          );
      }
      now[path] = result.join("\n") + "\n";
      await v.save();
    },
    /** Rings the lines from one text to another one. */
    async show(path, first, last = first, label = short(path), seconds) {
      const rows = rowsOf(now[path]);
      const a = rows.findIndex((row) => row.includes(first));
      const b = rows.findIndex((row, n) => n >= a && row.includes(last));
      if (a < 0 || b < 0) throw Error(`Not in ${path}: ${first} … ${last}`);
      await v.show(await v.lines(a + 1, b + 1), label, seconds);
    },
  };
}
