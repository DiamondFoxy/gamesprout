// What a lesson in Clickteam Fusion can do. Boxes are in pixels of the film: [x, y, w, h].
import { stage } from "../stage.mjs";
import {
  ask,
  camera,
  now,
  sleep,
  still,
  until,
  view,
  watch,
} from "./fusion.mjs";

/** The film of a lesson has the measures of unity/film.mjs. */
const film = [68, 40, 1904, 1072];
const big = [film[2] / view[2], film[3] / view[3]];
const toFilm = ([x, y, w, h]) => [
  film[0] + (x - view[0]) * big[0],
  film[1] + (y - view[1]) * big[1],
  w * big[0],
  h * big[1],
];
const toScreen = ([x, y]) => [
  Math.round((x - film[0]) / big[0] + view[0]),
  Math.round((y - film[1]) / big[1] + view[1]),
];
const keys = {
  ...{ Right: [39, "→"], Left: [37, "←"], Up: [38, "↑"], Down: [40, "↓"] },
  ...{ Enter: [13, "Enter"], R: [82, "R"], Delete: [46, "Del"] },
  ...{ Escape: [27, "Esc"], Space: [32, "Space"], Shift: [16, "Shift"] },
};
/** The fixed pictures in front of the objects, in the window New Condition and in the grid */
const special = [
  ...["Special", "Sound", "Storyboard", "Timer", "Create", "Keyboard"],
  "Player 1",
];
/** The place of a frame of 640 x 480 in the Frame Editor */
const frame = [632, 235];
const same = (wanted, text) =>
  wanted instanceof RegExp ? wanted.test(text) : wanted === text;

export async function lessonTools({
  fusion,
  out,
  record,
  objects = [],
  rows = [],
}) {
  const lens = record ? await camera(fusion, out + ".raw.mkv") : undefined;
  let game;
  const inGame = ([x, y]) =>
    game &&
    x >= game[0] &&
    y >= game[1] &&
    x < game[0] + game[2] &&
    y < game[1] + game[3];
  const s = stage({
    record,
    async hover(at) {
      const to = toScreen(at);
      await ask(["move", ...to], inGame(to)).catch(() => 0);
    },
    async press(at, times, button) {
      const to = toScreen(at);
      const there = inGame(to);
      await ask(["move", ...to], there);
      await sleep(0.1);
      for (let n = 1; n <= times; n++) {
        // While Fusion works, its window hears nothing.
        for (let i = 0; i < 40; i++) {
          if ((await ask(["down", button, n], there)) !== "nobody") break;
          await sleep(0.1);
        }
        await sleep(0.09);
        await ask(["up", button, n], there).catch(() => 0);
        await sleep(0.06);
      }
    },
  });
  if (lens) {
    s.seen.cuts.push([lens.began, s.seen.began]);
    s.seen.began = lens.began;
  }
  const u = {
    ...s,
    objects,
    film: toFilm,
    /** All windows, menus and lists */
    async parts(there = false) {
      return (await ask(["tree"], there)).split("\n").map((line) => {
        const [depth, window, kind, text = "", x, y, w, h, id, state] =
          line.split("|");
        return {
          ...{ depth: +depth, window, kind, id: +id, state: +state },
          text: text.replace(/&(.)/g, "$1").trim(),
          box: [+x, +y, +w, +h],
        };
      });
    },
    /** What Fusion paints itself: settings, menus and names */
    async texts() {
      return (await ask(["texts"])).split("\n").map((line) => {
        const [window, text = "", x, y, w, h] = line.split("|");
        return { window, text: text.trim(), box: [+x, +y, +w, +h] };
      });
    },
    /** The box of a painted text. `area` is a part of the screen: x, y, w, h. */
    async text(wanted, { nth = 0, area, seconds = 6 } = {}) {
      return until(
        "the text " + wanted,
        async () => {
          const all = (await u.texts()).filter(
            ({ text, box: [x, y] }) =>
              same(wanted, text) &&
              (!area ||
                (x >= area[0] &&
                  y >= area[1] &&
                  x < area[0] + area[2] &&
                  y < area[1] + area[3])),
          );
          return all.at(nth) && toFilm(all.at(nth).box);
        },
        seconds,
      );
    },
    /** The window in front with all its parts, when it is a question */
    async window(title, seconds = 6) {
      return until(
        "the window " + title,
        async () => {
          const all = await u.parts();
          const from = all.findIndex(
            ({ depth, kind, text }) =>
              !depth && kind === "#32770" && same(title, text),
          );
          if (from < 0) return;
          const end = all.findIndex(({ depth }, i) => i > from && !depth);
          return all.slice(from, end < 0 ? undefined : end);
        },
        seconds,
      );
    },
    /** Clicks a button or an entry of a list in a window. */
    async choose(title, wanted, options = {}) {
      const { label, kind, nth = 0, ...rest } = options;
      const box = await until(wanted + " in " + title, async () => {
        const all = (await u.window(title, 1)).filter(
          (part) =>
            same(wanted, part.text) &&
            part.depth &&
            part.state & 1 &&
            (kind ? same(kind, part.kind) : /Button|item|tab/.test(part.kind)),
        );
        return all[nth]?.box;
      });
      await u.click(
        toFilm(box),
        label ?? (typeof wanted === "string" ? wanted : undefined),
        rest,
      );
      await sleep(0.35);
    },
    /** Chooses from the list that has just opened in a window. */
    async fromList(name) {
      const box = await until("the list with " + name, async () => {
        const all = await u.parts();
        const list = all.findIndex(({ kind }) => kind === "ComboLBox");
        return (
          list >= 0 && all.slice(list).find((part) => part.text === name)?.box
        );
      });
      await u.click(toFilm(box), name, { part: 0.3 });
      await sleep(0.4);
    },
    /** Answers a question, and waits until it is gone. */
    async ok(title, label = "OK") {
      const open = async () =>
        (await u.parts()).some(
          ({ depth, kind, text, state }) =>
            !depth && kind === "#32770" && state & 1 && same(title, text),
        );
      await u.choose(title, label);
      for (let i = 0; i < 12 && (await open()); i++) await sleep(0.15);
      if (await open())
        await u.cut(() => u.choose(title, label, { label: "" }));
    },
    /** Writes into a field of a window, over the old text. */
    async field(title, id, value, label, after = -1) {
      const all = await u.window(title);
      // Some numbers are used twice. Then the one behind `after` is right.
      const from = all.findIndex((part) => part.id === after);
      const part = all
        .slice(Math.max(0, from))
        .find((part) => part.id === id && part.kind === "Edit");
      if (!part) throw Error(`No field ${id} in ${title}`);
      await u.click(toFilm(part.box), label);
      await u.write(value);
    },
    /** Writes over the text of the field with the keys. */
    async write(value, pause = record ? 45 : 5) {
      const [window] = (await ask(["focus"])).split(" ");
      await ask(["post", window, 0xb1, 0, -1]);
      await sleep(0.1);
      await ask(["text", value, pause]);
      await sleep(0.2);
    },
    key: async (name) => {
      await ask(["key", keys[name][0]]);
      await sleep(0.15);
    },
    /** A menu of the window: its name, and then its entries */
    async menu(name, ...entries) {
      const head = { area: [60, 78, 900, 26] };
      const list = { area: [60, 104, 900, 700] };
      await u.click(await u.text(name, head), name);
      for (let i = 0; entries.length && i < 4; i++) {
        const open = u.text(entries[0], { ...list, seconds: 1 });
        if (await open.catch(() => false)) break;
        await u.cut(async () => s.click(await u.text(name, head)));
      }
      for (const [i, entry] of entries.entries()) {
        await sleep(0.3);
        await u.click(
          await u.text(entry, list),
          i === entries.length - 1 ? `${name} ▸ ${entry}` : undefined,
          { part: 0.5 },
        );
      }
      await sleep(0.6);
    },
    /** A menu that has to bring up a text, such as the title of a window. */
    async menuFor(wanted, ...names) {
      const there = () =>
        until(
          wanted,
          async () => (await u.parts()).some(({ text }) => same(wanted, text)),
          2,
        ).catch(() => false);
      await u.menu(...names);
      for (let i = 0; i < 3 && !(await there()); i++)
        await u.cut(() => u.menu(...names));
      u.sure(await there(), names.join(" ▸ "));
    },
    /** Entries of a menu that is open beside the mouse */
    async pick(...entries) {
      const path = [];
      for (const [i, entry] of entries.entries()) {
        const { box, text } = await until("the entry " + entry, async () =>
          (await u.parts()).find(
            (part) => part.kind === "menu" && same(entry, part.text),
          ),
        );
        path.push(text.replace(/\.\.\.$/, ""));
        await u.click(
          toFilm(box),
          i === entries.length - 1 ? path.join(" ▸ ") : undefined,
          { part: 0.35 },
        );
        await sleep(0.35);
      }
    },
    /** A button of the bars at the top, by its place in the picture */
    bar: (x, y) => toFilm([view[0] + x - 14, view[1] + y - 14, 28, 28]),
    tool: async (x, y, label) => {
      await u.click(u.bar(x, y), label);
      // Its menus follow a moment later.
      await sleep(/Editor/.test(label) ? 1 : 0.5);
    },
    frameEditor: () => u.tool(430, 85, "Frame Editor"),
    eventEditor: () => u.tool(460, 85, "Event Editor"),
    storyboard: () => u.tool(400, 85, "Storyboard Editor"),
    /** A part of the frame, in its own pixels */
    at: ([x, y, w = 2, h = 2]) => toFilm([frame[0] + x, frame[1] + y, w, h]),
    async tree(name, options) {
      const all = await u.parts();
      const found = all.find(
        (part) =>
          part.kind === "item" &&
          part.box[0] < 378 &&
          part.box[1] < 400 &&
          same(name, part.text.replace(/ \*$/, "")),
      );
      if (!found) throw Error("Not in the Workspace: " + name);
      await u.click(toFilm(found.box), String(name), options);
      await sleep(0.5);
    },
    /** Rolls the Workspace up to its first line. */
    top: () =>
      u.cut(async () => {
        const list = (await u.parts()).find(
          ({ kind, box }) => kind === "SysTreeView32" && box[0] < 378,
        );
        await ask(["post", list.window, 0x115, 6, 0]);
        await sleep(0.3);
      }),
    // ---- Properties ----
    /** The pictures above the settings are tabs: 0 is the first one. */
    async tab(number, label) {
      const row = (await u.parts()).find(({ kind }) =>
        kind.startsWith("Afx:TabWnd"),
      );
      await u.click(
        toFilm([row.box[0] + 4 + 33 * number, row.box[1] + 6, 28, 26]),
        label,
      );
      await sleep(0.4);
    },
    /** The part of the screen with the settings */
    async settings() {
      const row = (await u.parts()).find(({ kind }) =>
        kind.startsWith("Afx:TabWnd"),
      );
      const [x, y, w, h] = row.box;
      return [x, y + 30, w, h - 30];
    },
    async setting(name, nth = 0) {
      const area = await u.settings();
      const [x, y, , h] = await u.text(name, { nth, area });
      return [x, y, 380, h];
    },
    /** Writes a new value into a setting. */
    async set(name, value, { nth = 0, label = name } = {}) {
      const [x, y, , h] = await u.setting(name, nth);
      const field = [x + 150, y, 230, h];
      await u.click(field, label, { part: 0.3 });
      const ready = () =>
        until(
          "the field",
          async () => / Edit$/.test(await ask(["focus"])),
          1.5,
        ).catch(() => false);
      for (let i = 0; i < 3 && !(await ready()); i++)
        await u.cut(() => s.click(field, "", { part: 0.3 }));
      await u.write(String(value));
      await u.key("Enter");
      await u.wait(0.3);
      await u.expect(name, value, nth);
    },
    /** Chooses a value from the list of a setting. */
    async list(name, value, { nth = 0, label = name } = {}) {
      const [x, y, , h] = await u.setting(name, nth);
      await u.click([x + 150, y, 230, h], label, { part: 0.3 });
      await sleep(0.5);
      const box = await until(
        "the list",
        async () =>
          (await u.texts()).find(
            ({ text, box }) => text === value && box[0] > 169,
          )?.box,
      );
      await u.click(toFilm(box), value);
      await sleep(0.5);
    },
    /** A setting has to get this value. */
    expect: (name, value, nth = 0) =>
      until(
        `${name} = ${value}`,
        async () => (await u.value(name, nth)) === String(value),
        4,
      ),
    /** What stands beside a setting */
    async value(name, nth = 0) {
      const area = await u.settings();
      const all = (await u.texts()).filter(
        ({ box: [x, y] }) => x >= area[0] && x < 378 && y >= area[1],
      );
      const row = all.filter(({ text }) => text === name).at(nth);
      return (
        row &&
        all.find(
          ({ text, box }) =>
            text !== name && box[0] > 160 && Math.abs(box[1] - row.box[1]) < 5,
        )?.text
      );
    },
    /** Makes the letters of the selected object large and white. */
    async letters(size) {
      const [x, y, , h] = await u.setting("Font");
      await u.click([x + 150, y, 130, h], "Font");
      const all = await u.window("Font");
      const fields = all.filter(({ kind }) => kind === "Edit");
      await u.click(toFilm(fields.at(-1).box), "Size");
      await u.write(String(size));
      await u.ok("Font");
      const color = await u.setting("Color");
      await u.click([color[0] + 150, color[1], 130, color[3]], "Color");
      const box = await until(
        "the colors",
        async () =>
          (await u.parts()).find(
            ({ depth, box: [, , w, h] }) =>
              !depth && w > 90 && w < 220 && h > 60 && h < 200,
          )?.box,
      );
      await u.click(toFilm([box[0] + 130, box[1] + 76, 16, 16]), "White");
      await sleep(0.4);
      await u.expect("Color", "RGB = 255, 255, 255");
    },
    /** Presses a button between the settings. */
    async press(name, nth = 0) {
      const part = (await u.parts())
        .filter(
          ({ kind, text, box }) =>
            kind === "Button" && text === name && box[0] < 378 && box[1] > 400,
        )
        .at(nth);
      await u.click(toFilm(part.box), name);
      await sleep(0.5);
    },
    async check(name, label = name) {
      const [x, y, , h] = await u.setting(name);
      await u.click([x - 30, y, 22, h], label);
      await sleep(0.3);
    },
    /** Gives the selected object a name. Its settings have `tabs` tabs, and About is the last. */
    async rename(name, tabs = 7) {
      await u.tab(tabs - 1, "About");
      await u.set("Name", name);
      await u.expect("Name", name);
    },
    /** Sets the place of the selected object, and checks it. */
    async place(x, y, tab = 1) {
      await u.tab(tab, "Size / Position");
      await u.set("X", x);
      await u.set("Y", y);
      await u.expect("X", x);
      await u.expect("Y", y);
    },
    // ---- Objects and pictures ----
    async insert(kind, [x, y]) {
      const title = "Create new object";
      await u.menuFor(title, "Insert", "New Object");
      await u.window(title);
      await u.cut(async () => {
        const all = await u.window(title);
        const list = all.find(({ text }) => text === "All Objects");
        await s.click(toFilm(list.box));
        await until("all objects", async () =>
          (await u.window(title)).some(
            ({ text }) => text === "Sub-Application",
          ),
        );
        await sleep(0.5);
      });
      const row = (await u.window(title)).find(
        (part) => part.kind === "item" && part.text === kind,
      );
      // The list shows only a part of its objects.
      if (row.box[1] > 580)
        await u.cut(async () => {
          await ask([...["post", row.window, 0x1014, 0], row.box[1] - 300]);
          await sleep(0.3);
        });
      await u.choose(title, kind, { kind: "item" });
      await u.ok(title);
      await u.wait(0.3);
      await u.click(u.at([x - 2, y - 2, 4, 4]));
      await sleep(0.5);
    },
    /** Selects an object in the frame, and opens one of its tabs. */
    async select([x, y], name, tab, label) {
      await u.click(u.at([x - 10, y - 10, 20, 20]), name);
      await u.text("Properties - " + name);
      if (tab !== undefined) await u.tab(tab, label);
    },
    /** Opens the pictures of an object in the frame. */
    async edit([x, y]) {
      await u.click(u.at([x - 5, y - 5, 10, 10]), "", { times: 2 });
      await sleep(0.8);
    },
    /** Takes a picture from the folder of the course into the open picture editor. */
    async picture(title, file, { animation = false } = {}) {
      const box = (await u.window(title))[0].box;
      await u.click(toFilm([box[0] + 48, box[1] + 44, 26, 26]), "Import");
      await u.window("Open");
      await u.cut(async () => {
        const all = await u.window("Open");
        const field = all.find(({ kind }) => kind === "Edit");
        await ask(["set", field.window, fusion.pictures]);
        await sleep(0.2);
        await u.choose("Open", "Open", { label: "" });
        await sleep(1.2);
      });
      const item = await until("the file " + file, async () => {
        const all = await u.window("Open");
        return all.find(({ kind, text }) => kind === "item" && text === file);
      });
      if (item.box[1] > 440)
        await u.cut(async () => {
          await ask(["post", item.window, 0x1014, 0, item.box[1] - 240]);
          await sleep(0.5);
        });
      const seen = (await u.window("Open")).find(
        ({ kind, text }) => kind === "item" && text === file,
      );
      const [x, y, w] = seen.box;
      await u.click(toFilm([x, Math.max(y, 192), w, 147]), file);
      await u.ok("Open", "Open");
      if (animation) await u.choose("Import Options", "Import As Animation");
      await u.wait(0.3);
      await u.ok("Import Options");
      await u.wait(0.4);
    },
    /** The direction that the pictures in the editor belong to */
    async direction(title, side) {
      const [x, y, w, h] = (await u.window(title)).find(
        ({ kind }) => kind === "MMF2_DirCtrl",
      ).box;
      const at = { left: [x + 10, y + 80], right: [x + w - 12, y + 80] }[side];
      u.sure(at && h, "the direction");
      await u.click(toFilm([at[0] - 7, at[1] - 7, 14, 14]), "To the " + side);
      await sleep(0.4);
    },
    // ---- Events ----
    /** The place of an object among the pictures in front of the events */
    column(name) {
      const i = [...special, ...u.objects].indexOf(name);
      if (i < 0) throw Error("No column for " + name);
      return i;
    },
    /** Opens the window New Condition, and right-clicks an object in it. */
    async when(row, object, ...entries) {
      await u.click(u.line(row), "New condition", { part: 0.3 });
      const title = /^New Condition/;
      await u.window(title);
      await sleep(0.6);
      const [x, y] = (await u.window(title))[0].box;
      const i = u.column(object);
      await u.click(
        toFilm([
          ...[x + 22 + 48 * (i % 7), y + 78 + 48 * Math.floor(i / 7)],
          ...[46, 46],
        ]),
        object,
        { button: 2 },
      );
      await u.pick(...entries);
      rows[row - 1] = object;
    },
    /** Chooses an object in the window of a collision or of a new object. */
    async other(title, name, list = u.objects) {
      await u.window(title);
      await sleep(0.6);
      const [x, y] = (await u.window(title))[0].box;
      const i = list.indexOf(name);
      await u.click(
        toFilm([
          ...[x + 18 + 48 * (i % 8), y + 70 + 48 * Math.floor(i / 8)],
          ...[48, 47],
        ]),
        name,
      );
      await u.ok(title);
    },
    /** Where an event begins. Events with the picture of an object are higher. */
    height: (row) =>
      209 +
      rows
        .slice(0, row - 1)
        .reduce(
          (sum, object) => sum + (/Timer|Keyboard/.test(object) ? 24 : 34),
          0,
        ),
    /** The line of an event, from the first one. Each has one condition. */
    line: (row) => toFilm([412, u.height(row) + 1, 266, 22]),
    async act(row, object, ...entries) {
      const box = toFilm([
        ...[688 + 30 * u.column(object), u.height(row) + 2],
        ...[26, 20],
      ]);
      await u.click(box, object, { button: 2 });
      const open = () =>
        until(
          "the menu of " + object,
          async () => (await u.parts()).some(({ kind }) => kind === "menu"),
          1.5,
        ).catch(() => false);
      for (let i = 0; i < 3 && !(await open()); i++)
        await u.cut(() => s.click(box, "", { button: 2 }));
      await u.pick(...entries);
    },
    /** The two actions at the end of a lost game */
    async lose(row) {
      await u.act(row, "Finn", "Destroy");
      await u.act(row, "GameOver", "Visibility", /Reappear/);
    },
    /** Writes into the window that asks for a number or a text. */
    async number(title, value) {
      await u.window(title);
      await sleep(0.4);
      await u.write(value);
      await u.wait(0.5);
      await u.ok(title);
    },
    /** The window Duplicate Object */
    async copies(rows, columns, space) {
      const title = "Duplicate Object";
      await u.field(title, 1058, String(rows), "Rows");
      await u.field(title, 1059, String(columns), "Columns");
      await u.field(title, 1060, String(space), "Row Spacing");
      await u.field(title, 1061, String(space), "Column Spacing");
      await u.ok(title);
    },
    /** Takes a sound from a file of the course, in the window Play Sample. */
    async sample(name) {
      const title = "Play Sample";
      await u.choose(title, "Browse", {
        nth: 1,
        label: "From a file ▸ Browse",
      });
      await u.cut(async () => {
        const all = await until("the files", async () => {
          const found = await u.window(/^Open/);
          return found.some(({ kind }) => kind === "Edit") && found;
        });
        const field = all.find(({ kind }) => kind === "Edit");
        await ask(["set", field.window, `${fusion.pictures}\\${name}`]);
        await sleep(0.2);
        await u.choose(/^Open/, "Open", { label: "" });
        await sleep(0.8);
      });
      if ((await u.parts()).some(({ text }) => text === title))
        await u.ok(title);
    },
    // ---- Files and the game ----
    /** Saves. The star behind the name has to go. */
    async save() {
      const changed = async () =>
        (await u.parts()).some(
          ({ depth, text }) => !depth && / - \[.*\*\]$/.test(text),
        );
      u.sure(await changed(), "a change to save");
      await u.tool(86, 85, "Save");
      for (let i = 0; i < 20 && (await changed()); i++) await sleep(0.15);
      if (await changed()) await u.cut(() => s.click(u.bar(86, 85)));
      await until("the file", async () => !(await changed()), 5);
    },
    async saveAs() {
      // The window of Windows does not work while it is filmed. It shows folders of this
      // computer, so it is not in the film.
      await u.menu("File");
      lens?.rest(true);
      const named = () =>
        until(
          "the new name",
          async () =>
            (await u.parts()).some(({ text }) => text.startsWith("PearlReef")),
          5,
        ).catch(() => false);
      await u.cut(async () => {
        await u.key("Escape");
        await u.key("Escape");
        for (let i = 0; i < 3; i++) {
          await u.menuFor("Save As", "File", "Save");
          await sleep(0.8);
          const all = await u.window("Save As");
          const field = all.find(({ kind }) => kind === "Edit");
          await ask(["set", field.window, fusion.file]);
          await sleep(0.3);
          await u.choose("Save As", "Save", { label: "" });
          if (await named()) {
            lens?.rest(false);
            return sleep(0.3);
          }
        }
        throw Error("Not saved");
      });
    },
    async play(title = "Run Frame") {
      const x = title === "Run Frame" ? 840 : 810;
      const opened = async () => {
        const all = await u.parts(true);
        game = all.find(({ kind }) => kind === "Mf2MainClassTh")?.box;
        return game?.[0] === 623;
      };
      await u.tool(x, 85, title);
      // Sometimes the button is not ready yet.
      if (!(await until("the game", opened, 3).catch(() => false)))
        await u.cut(async () => {
          await s.click(u.bar(x, 85));
          await until("the game", opened);
        });
      await sleep(0.3);
    },
    /** The name of a key, or several with + */
    async hold(names, seconds) {
      const all = names.split("+");
      u.badge(all.map((name) => keys[name][1]).join(" + "), seconds);
      for (const name of all) await ask(["hold", keys[name][0], 1], true);
      await sleep(seconds);
      for (const name of all) await ask(["hold", keys[name][0], 0], true);
    },
    /**
     * Swims through places of the frame, and looks where Finn is. `wait` tells from the place
     * of the jellyfish whether the way is free.
     */
    async swim(...ways) {
      const eye = watch(fusion, [632, 239, 640, 480], {
        finn: [255, 146, 43],
        jelly: [156, 54, 181],
      });
      let down = [];
      const press = async (names) => {
        for (const name of down.filter((name) => !names.includes(name)))
          await ask(["hold", keys[name][0], 0], true);
        for (const name of names.filter((name) => !down.includes(name))) {
          await ask(["hold", keys[name][0], 1], true);
          u.badge(keys[name][1], 0.5);
        }
        down = names;
      };
      try {
        await until("Finn", async () => eye.places.finn);
        for (const { to, wait, near = 22, leaves, pearl } of ways) {
          await until(
            "the way to " + to,
            async () => {
              const { finn, jelly } = eye.places;
              // The chest leads to the next frame.
              if (!finn) return Boolean(leaves);
              const [x, y] = [to[0] - finn[0], to[1] - finn[1]];
              const there = Math.abs(x) < near && Math.abs(y) < near;
              if (pearl) {
                // It is eaten when its color is gone.
                const [red] = eye.color(pearl) ?? [243];
                if (Math.abs(red - 243) > 8) return true;
              } else if (there && !leaves) return true;
              if (wait && !wait(jelly ?? [0, 0], finn)) {
                await press([]);
                return false;
              }
              await press([
                ...(Math.abs(x) < near * 0.7 ? [] : [x > 0 ? "Right" : "Left"]),
                ...(Math.abs(y) < near * 0.7 ? [] : [y > 0 ? "Down" : "Up"]),
              ]);
              return false;
            },
            14,
          );
        }
      } finally {
        await press([]).catch(() => 0);
        eye.end();
      }
    },
    /** Follows the jellyfish until Finn has touched it this many times. */
    async hurt(times) {
      const eye = watch(fusion, [632, 239, 640, 480], {
        finn: [255, 146, 43],
        jelly: [156, 54, 181],
      });
      let down = [];
      const press = async (names) => {
        for (const name of down.filter((name) => !names.includes(name)))
          await ask(["hold", keys[name][0], 0], true);
        for (const name of names.filter((name) => !down.includes(name))) {
          await ask(["hold", keys[name][0], 1], true);
          u.badge(keys[name][1], 0.5);
        }
        down = names;
      };
      let far = 0;
      let touched = 0;
      try {
        await until(
          "the jellyfish",
          async () => {
            const { finn, jelly } = eye.places;
            if (!jelly) return false;
            // Finn is back at its start, or it is gone.
            if (far > 200 && (!finn || finn[0] < far - 100)) {
              touched++;
              far = 0;
              await press([]);
              await sleep(0.5);
            }
            if (touched === times) return true;
            if (!finn) return false;
            far = Math.max(far, finn[0]);
            const [x, y] = [jelly[0] - finn[0], jelly[1] - finn[1]];
            await press([
              ...(Math.abs(x) < 12 ? [] : [x > 0 ? "Right" : "Left"]),
              ...(Math.abs(y) < 25 ? [] : [y > 0 ? "Down" : "Up"]),
            ]);
            return false;
          },
          25,
        );
      } finally {
        await press([]).catch(() => 0);
        eye.end();
      }
    },
    async stop() {
      const [x, y, w] = game;
      await u.click(toFilm([x + w - 52, y + 2, 42, 28]), "Close");
      await until("the end of the game", async () =>
        ask(["pid"], true).then(
          () => false,
          () => true,
        ),
      );
      game = undefined;
      await sleep(0.5);
    },
    /** The same start for every lesson: wide settings, and the frame in the picture */
    async tidy(first) {
      const slider = async (n) =>
        (await u.parts()).filter(({ kind }) => kind.startsWith("Afx:Slider"))[n]
          .box;
      const drag = async (from, to) => {
        await ask(["move", ...from]);
        await ask(["down", 1, 1]);
        for (let i = 1; i <= 8; i++) {
          await ask([
            "move",
            ...from.map((n, k) => Math.round(n + ((to[k] - n) * i) / 8)),
          ]);
          await sleep(0.03);
        }
        await ask(["up", 1, 1]);
        await sleep(0.5);
      };
      const [x] = await slider(0);
      await drag([x + 2, 500], [380, 500]);
      const [, y] = await slider(1);
      await drag([200, y + 2], [200, 400]);
      // The page Welcome shows news and advertising.
      const welcome = (await u.parts()).find(
        ({ depth, text }) => depth === 2 && text === "Welcome",
      );
      if (welcome) await ask(["post", welcome.window, 0x10, 0, 0]);
      await sleep(0.6);
      if (first) return;
      await u.tree("Frame 1", { times: 2 });
      await sleep(0.8);
      await u.maximize();
    },
    /** The window of a frame or an application fills its place. */
    async maximize() {
      const own = (await u.parts()).find(
        ({ depth, text }) =>
          depth === 2 && /^Application 1|^PearlReef/.test(text),
      );
      if (!own || own.box[2] > 1060) return;
      await s.click(toFilm([own.box[0] + 200, own.box[1] + 16, 20, 16]), "", {
        times: 2,
      });
      await sleep(0.8);
    },
    still: (name) => still(fusion, `${out}-${name}.png`),
    async end() {
      const seen = await s.end();
      await lens?.stop();
      return seen;
    },
    async fail() {
      console.error(
        (await u.parts())
          .filter(({ depth }) => !depth)
          .map(({ kind, text, box }) => [kind, text, ...box].join(" "))
          .join("\n"),
      );
      still(fusion, out + "-fail.png");
      await lens?.stop();
    },
  };
  return u;
}
export { now };
