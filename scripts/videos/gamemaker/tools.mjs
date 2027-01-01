// What a lesson in GameMaker can do. Places are boxes in pixels of the screen: [x, y, w, h].
import * as fs from "node:fs";
import { stage } from "../stage.mjs";
import { camera, now, sleep, still, until } from "../unity/unity.mjs";
import { ask, openedGame } from "./gamemaker.mjs";

/** Number and place of a key for the editor, and for the game (Windows) */
const keys = {
  A: [97, 4],
  S: [115, 22],
  Enter: [13, 40],
  Escape: [27, 41],
  Backspace: [8, 42],
  Home: [1073741898, 74],
  End: [1073741901, 77],
  Right: [1073741903, 79],
  Down: [1073741905, 81],
  Up: [1073741906, 82],
};
const game = {
  Right: ["39:333", "→"],
  Left: ["37:331", "←"],
  Up: ["38:328", "↑"],
  Down: ["40:336", "↓"],
  Enter: ["13:28", "Enter"],
};
const CTRL = 64;
const SHIFT = 1;

/** What is new between two texts: where, how many lines go, and which ones come */
export function differences(old, fresh) {
  const size = Array.from({ length: old.length + 1 }, () =>
    Array(fresh.length + 1).fill(0),
  );
  for (let i = old.length - 1; i >= 0; i--)
    for (let j = fresh.length - 1; j >= 0; j--)
      size[i][j] =
        old[i] === fresh[j]
          ? size[i + 1][j + 1] + 1
          : Math.max(size[i + 1][j], size[i][j + 1]);
  const parts = [];
  for (let i = 0, j = 0; i < old.length || j < fresh.length;) {
    if (i < old.length && j < fresh.length && old[i] === fresh[j]) {
      i++;
      j++;
      continue;
    }
    const part = { at: j, gone: 0, rows: [] };
    while (
      (i < old.length || j < fresh.length) &&
      !(i < old.length && j < fresh.length && old[i] === fresh[j])
    )
      if (
        j < fresh.length &&
        (i >= old.length || size[i][j + 1] >= size[i + 1][j])
      )
        part.rows.push(fresh[j++]);
      else {
        part.gone++;
        i++;
      }
    parts.push(part);
  }
  return parts;
}

export function lessonTools({ maker, project, out, record, panel = true }) {
  const { main, windows, back, corner } = maker;
  const inside = ([x, y]) => [x - corner[0], y - corner[1]].map(Math.round);
  const s = stage({
    record,
    hover: (at) => ask("move", ...inside(at)),
    async press(at, times, button) {
      await ask("move", ...inside(at));
      await sleep(0.06);
      for (let n = 1; n <= times; n++) {
        await ask("down", button, n);
        await sleep(0.07);
        await ask("up", button, n);
        await sleep(0.07);
      }
    },
  });
  const stop = record ? camera(main, out + ".raw.mkv", s.seen.began) : () => 0;
  let playing;
  /** The lines of the code that is open */
  let written = [];
  /** The file of the event that is open, as the tip of its tab ends */
  let file = "";
  /** The object that was opened last */
  let object = "";
  // `panel` is the one on the left. Only rooms need it, and code needs the place.
  const showPanel = (wanted) =>
    u.cut(async () => {
      if (panel === wanted) return;
      panel = wanted;
      await ask("move", 9, 553);
      await ask("down", 1, 1);
      await sleep(0.07);
      await ask("up", 1, 1);
      await sleep(0.8);
    });
  const events = {
    ...{ Create: "Create_0", Step: "Step_0", "End Step": "Step_2" },
    "Draw GUI": "Draw_64",
  };
  const fileOf = (name, event) =>
    `\\${name}\\${events[event] ?? "Collision_" + event}.gml`;
  const u = {
    ...s,
    main,
    /** All parts of the window, from the back to the front */
    async parts() {
      const roots = [];
      for (const line of (await ask("tree")).split("\n")) {
        const [depth, type, style, text, x, y, w, h, tip] = line.split("|");
        const part = { depth: +depth, type, style, text, tip };
        part.box = [+x + corner[0], +y + corner[1], +w, +h];
        if (!part.depth) roots.push([]);
        roots.at(-1).push(part);
      }
      return roots;
    },
    /** A part with this text. `inside` is the name of a window that it lies in. */
    async find(text, { type = /./, within, nth = 0, seconds = 8 } = {}) {
      return until(
        text + (within ? " in " + within : ""),
        async () => {
          const roots = await u.parts();
          for (const root of roots.toReversed()) {
            let list = root;
            if (within) {
              const all = root.flatMap((part, i) =>
                /Window|DockItem|Chrome|ContextMenu/.test(part.type) &&
                part.text.startsWith(within)
                  ? [i]
                  : [],
              );
              // Each object has its own window Events, in the same row.
              const own = root.find(
                (part) =>
                  /Window/.test(part.type) && part.text === "Object: " + object,
              );
              const at =
                (within === "Events" &&
                  own &&
                  all.find((i) => Math.abs(root[i].box[1] - own.box[1]) < 8)) ||
                (all[0] ?? -1);
              if (at < 0) continue;
              const end = root.findIndex(
                (part, i) => i > at && part.depth <= root[at].depth,
              );
              list = root.slice(at, end < 0 ? undefined : end);
            }
            const found = list.filter(
              (part) =>
                part.text === text &&
                (type.test(part.type) || type.test(part.style)) &&
                part.box[2] > 0 &&
                part.box[3] > 0,
            )[nth];
            if (found) return found.box;
          }
        },
        seconds,
      );
    },
    has: async (text) =>
      (await u.parts()).flat().some((part) => part.text === text),
    async key(name, mods = 0) {
      await ask("key", ...keys[name], mods);
      await sleep(0.03);
    },
    type: (text, pause = record ? 22 : 4) => ask("text", text, pause),
    /** Writes a new value over the old one. */
    async fill(box, value, label) {
      await u.click(box, label, { times: 2 });
      await u.key("A", CTRL);
      await u.type(String(value));
      await sleep(0.3);
      await u.key("Enter");
      await u.wait(0.3);
    },
    /** A number in the Inspector, by the name on its left. `nth` is for a second one. */
    async number(name, value, { nth = 0, label = name } = {}) {
      const [, y] = await u.find(name, { within: "Inspector" });
      const box = await u.beside(y, /^NumericTextBox$/, nth);
      await u.fill(box, value, label);
    },
    /** A part of the Inspector in the same row */
    async beside(y, type, nth = 0) {
      const all = (await u.parts()).flat();
      const row = all.filter(
        (part) =>
          type.test(part.type) &&
          part.box[0] < corner[0] + 385 &&
          Math.abs(part.box[1] + part.box[3] / 2 - y - 10) < 14,
      );
      if (!row[nth]) throw Error("Nothing beside the row at " + y);
      return row[nth].box;
    },
    async check(name, label = name) {
      const [x, y] = await u.find(name, { within: "Inspector" });
      const all = (await u.parts()).flat();
      const box = all.find(
        (part) =>
          /[Cc]heckbox/.test(part.style) &&
          part.box[0] > x &&
          part.box[0] < x + 190 &&
          Math.abs(part.box[1] - y) < 12,
      );
      await u.click(box.box, label);
    },
    /** Turns the wheel over the Inspector until a name can be seen. */
    async reveal(name, nth = 0) {
      const place = async () =>
        (await u.find(name, { within: "Inspector", nth }))[1] - corner[1];
      /** The list rolls on for a moment. */
      const rest = async () => {
        for (let before; ;) {
          const now = await place();
          if (now === before) return now;
          before = now;
          await sleep(0.12);
        }
      };
      for (let i = 0; i < 24; i++) {
        const y = await rest();
        if (y > 690 && y < 950) return;
        if (!i) await u.move([corner[0] + 200, corner[1] + 850]);
        await ask("wheel", y > 690 ? -1 : 1);
        await sleep(0.1);
      }
    },
    /** The same start for every lesson: no question, and much room for the workspace */
    async tidy() {
      await sleep(1);
      if (await u.has("Remind me later"))
        await u.click(await u.find("Remind me later", { type: /Button/ }));
      await sleep(0.5);
      await u.click([corner[0] + 940, corner[1] + 1012, 18, 16]);
      await sleep(0.4);
      await showPanel(false);
      await sleep(0.6);
      await u.click(await u.find("Workspace 1", { type: /Tab/ }));
      await u.move([corner[0] + 700, corner[1] + 800]);
      await sleep(0.5);
      s.seen.clicks.length = s.seen.moves.length = 0;
      return panel;
    },
    // ---- Assets and objects ----
    asset: (name) => u.find(name, { within: "Asset Browser" }),
    async open(name, label = name) {
      await showPanel(/^Room/.test(name));
      object = name;
      await u.click(await u.asset(name), label, { times: 2 });
      await sleep(0.8);
    },
    async pick(name) {
      await u.click(await u.find(name, { type: /ListViewItem/ }), name);
      await sleep(0.6);
    },
    /** Makes a new object with a name, and shows it in the workspace. */
    async object(name, sprite) {
      await showPanel(false);
      object = name;
      const [x, y] = [corner[0] + 1793, corner[1] + 158];
      await u.click([x - 12, y - 12, 24, 24], "Create Asset");
      await u.click(
        await u.find("Objects", { within: "Create Asset" }),
        "Objects",
      );
      await u.click(
        await u.find("Create", { within: "Create Asset", type: /Button/ }),
        "Create",
      );
      // GameMaker counts its new objects.
      const title = await until("the new object", async () =>
        (await u.parts())
          .flat()
          .find((part) => /^Object: Object\d+$/.test(part.text)),
      );
      const field = await u.find(title.text.slice(8), {
        within: title.text,
        type: /^TextBox$/,
      });
      await sleep(0.8);
      await u.fill(field, name, "Name");
      await u.find("Object: " + name, { type: /Window/ });
      await sleep(0.6);
      if (sprite) await u.sprite(name, sprite);
    },
    async sprite(name, sprite) {
      await u.click(
        await u.find("No Sprite", {
          within: "Object: " + name,
          type: /BrowseButton/,
        }),
        "No Sprite",
      );
      await u.pick(sprite);
    },
    /** Adds an event: its name in the menu, and in the menu beside it. */
    async event(...names) {
      const menu = (name, options) =>
        u.find(name, { type: /MenuEntry/, seconds: 1.5, ...options });
      const open = async () =>
        u.click(
          await u.find("Add Event", { within: "Events", type: /Button/ }),
          "Add Event",
        );
      await open();
      // GameMaker misses a click while its windows are still moving.
      if (!(await menu(names[0]).catch(() => 0))) await u.cut(open);
      for (const [i, name] of names.entries()) {
        const box = await menu(name, {
          seconds: 4,
          nth: i && names[0] === name ? 1 : 0,
        });
        const last = i === names.length - 1;
        await u.click(box, last ? names.join(" ▸ ") : undefined, { part: 0.3 });
        await sleep(0.25);
      }
      file = fileOf(object, names.at(-1));
      await sleep(0.8);
    },
    /** The question for the language, which comes with the first event of a project */
    async language() {
      const ask = await u.find("Don't ask again for this project");
      await u.show(await u.find("GML CODE"), "GML Code");
      await u.click([ask[0], ask[1], 24, 24], "Don't ask again");
      await u.click(await u.find("OK", { type: /Button/ }), "OK");
      await sleep(1);
      // The code window has lost the keys to the question.
      written = [];
      const [x, y] = await u.code(1);
      await u.click([x + 20, y, 20, 20]);
      await u.move([x + 260, y + 330]);
      await u.settled();
    },
    async parent(name, other) {
      await u.click(
        await u.find("Parent", {
          within: "Object: " + name,
          type: /BrowseButton/,
        }),
        "Parent",
      );
      await sleep(0.8);
      await u.choose(other);
    },
    async choose(name) {
      const box = await u.find("No Object", {
        type: /BrowseButton|ResourceButton/,
      });
      await u.click(box, "No Object");
      await sleep(0.6);
      await u.pick(name);
    },
    // ---- Cameras of the room ----
    /** Opens a part of the Inspector that is folded. */
    async unfold(name) {
      await sleep(0.4);
      await u.reveal(name);
      await u.click(await u.find(name, { within: "Inspector" }), name);
      await sleep(0.8);
    },
    async views() {
      await u.unfold("Viewports and Cameras");
      await u.reveal("Enable Viewports");
      await u.check("Enable Viewports");
    },
    /** Viewport 0: it is visible, and camera and window get the same size. */
    async viewport(w, h) {
      await u.unfold("Viewport 0");
      await u.reveal("Visible");
      const box = { within: "Inspector", type: /CheckBox/ };
      const [x, y] = await u.find("Visible", box);
      await u.click([x, y, 24, 24], "Visible");
      // The first Width is the one of the room.
      for (const [nth, name] of [
        [1, "Camera"],
        [2, "Viewport"],
      ]) {
        await u.reveal("Width", nth);
        const row = await u.find("Width", { within: "Inspector", nth });
        const box = (n) => u.beside(row[1], /^NumericTextBox$/, n);
        await u.fill(await box(0), w, `${name}: Width`);
        await u.fill(await box(1), h, `${name}: Height`);
      }
    },
    /** Shows the whole room. */
    async fit() {
      await u.click([corner[0] + 1354, corner[1] + 129, 26, 26], "Centre Fit");
      await sleep(0.6);
    },
    // ---- Code ----
    /** Writes the whole text of an event. Each line begins at its own place. */
    async write(text) {
      // An empty event tells no line numbers yet.
      if (await u.caret()) {
        await u.key("A", CTRL);
        await u.settled();
        await u.key("Backspace");
        await u.settled();
      }
      written = text.trimEnd().split("\n");
      await u.lines(written);
    },
    async lines(rows) {
      for (const [i, row] of rows.entries()) {
        if (i) await u.newLine();
        if (!row) continue;
        await u.type(row, record ? 14 : 3);
        await u.settled();
      }
    },
    /** The window with the open event, and the line below its code. The window has a tab
     * and an editor for every event of the object. */
    async editor() {
      for (const root of (await u.parts()).toReversed()) {
        const at = root.findIndex(
          (part) =>
            part.type === "TextDocumentTabItem" && part.tip?.endsWith(file),
        );
        if (at < 0) continue;
        const start = root.findLastIndex(
          (part, i) => i < at && part.type === "DocumentWindow",
        );
        const nth = root
          .slice(start, at)
          .filter((part) => part.type === "TextDocumentTabItem").length;
        const end = root.findIndex(
          (part, i) => i > start && part.depth <= root[start].depth,
        );
        const all = root.slice(start, end < 0 ? undefined : end);
        const from = all
          .map((part, i) => (part.type === "TextEditorPanel" ? i : -1))
          .filter((i) => i >= 0);
        const label = all
          .slice(from[nth], from[nth + 1])
          .find((part) =>
            /^\d+\/\d+ Col:\d+/.test(part.text.replaceAll("\\n", "")),
          );
        return { box: root[start].box, label: label?.text };
      }
    },
    /** Line, number of lines and column, as the code window tells them below */
    caret: async () => (await u.editor())?.label?.match(/\d+/g).map(Number),
    /** Waits until the caret stands still. Keys work a little later than letters. */
    async settled() {
      let before = "";
      for (let still = 0; still < 3;) {
        await sleep(0.035);
        const at = String(await u.caret());
        still = at === before ? still + 1 : 0;
        before = at;
      }
    },
    /** A new line, which begins at its left end */
    async newLine() {
      const [line] = await u.caret();
      await u.key("Enter");
      await until(
        "a new line",
        async () => (await u.caret())[0] === line + 1,
        4,
      );
      await u.settled();
      // GameMaker has moved it in already. The lesson writes its own spaces.
      for (let i = 0; i < 20 && (await u.caret())[2] > 1; i++) {
        await u.key("Backspace");
        await u.settled();
      }
    },
    /** The code window, and the box around some of its lines */
    async code(first, last = first) {
      // The workspace rolls to a window that has just been opened.
      let box;
      for (let before; ;) {
        box = (await until("the code", () => u.editor())).box;
        if (String(box) === String(before)) break;
        before = box;
        await sleep(0.15);
      }
      const [x, y, w] = box;
      const rows = written.slice(first - 1, last);
      const letters = Math.max(...rows.map((row) => row.length), 4);
      // Code that can be folded stands a little more to the right.
      const fold = written.includes("{") ? 18 : 0;
      const room = corner[0] + 1518 - (x + 101);
      const long = Math.min(letters * 9.2 + 14 + fold, w - 110, room);
      return [
        x + 101,
        y + 68 + (first - 1) * 20.1,
        long,
        (last - first + 1) * 20.1 - 4,
      ];
    },
    /** Puts the caret at the start or at the end of a line. */
    async goto(line, end) {
      const [x, y] = await u.code(line);
      await u.click([x + 10, y, 20, 20]);
      await u.settled();
      // A click where the caret is already does not give the code the keys. So the click goes
      // behind the line first.
      if (!(await u.caret())) {
        const long = written[line - 1].length * 9.02;
        await u.click([x + long + 20, y, 20, 20]);
        await u.settled();
        await u.click([x + 10, y, 20, 20]);
        await u.settled();
      }
      // Where the mouse rests on a name, GameMaker explains it, and covers the code.
      await u.move([x + 330, y + (written.length - line) * 20.1 + 120]);
      for (let i = 0; i < 40 && (await u.caret())[0] !== line; i++) {
        await u.key((await u.caret())[0] < line ? "Down" : "Up");
        await u.settled();
      }
      for (let i = 0; i < 3; i++) {
        await u.key(end ? "End" : "Home");
        await u.settled();
        if (end || (await u.caret())[2] === 1) return;
      }
    },
    /** Opens the code of an event that is there already. */
    async openEvent(name, event, text) {
      if (object !== name) await u.open(name);
      await u.click(
        await u.find(event, { within: "Events", type: /Label/ }),
        event,
        { times: 2 },
      );
      await sleep(0.8);
      written = text.trimEnd().split("\n");
      file = fileOf(name, event);
      await until("the code", () => u.editor());
      await sleep(0.4);
    },
    /** Changes the code that is open into a new text, one part after the other. Each part
     * gets a frame, and its name from `labels`. */
    async change(text, ...labels) {
      const fresh = text.trimEnd().split("\n");
      for (const { at, gone, rows } of differences(written, fresh)) {
        if (gone) {
          await u.goto(at + 1);
          for (let i = 1; i < gone; i++) {
            await u.key("Down", SHIFT);
            await u.settled();
          }
          await u.key("End", SHIFT);
          await u.settled();
          if (!rows.length) throw Error("Only taking away is not known yet");
        } else if (at) {
          await u.goto(at, true);
          await u.newLine();
        } else {
          await u.goto(1);
          await u.newLine();
          await u.key("Up");
          await u.settled();
        }
        written.splice(at, gone, ...rows);
        await u.lines(rows);
        await u.show(
          await u.code(at + 1, at + rows.length),
          labels.shift(),
          1.4,
        );
      }
    },
    /** Frames the lines from one text to another one. */
    async explain(first, last, label) {
      const a = written.findIndex((row) => row.includes(first));
      const b = written.findIndex((row, n) => n >= a && row.includes(last));
      if (a < 0 || b < 0) throw Error(`Not in the code: ${first} … ${last}`);
      await u.show(await u.code(a + 1, b + 1), label, 2);
    },
    async save() {
      u.badge("Ctrl + S");
      await u.key("S", CTRL);
      await sleep(0.8);
    },
    saved: (object, event) =>
      fs
        .readFileSync(`${project}/objects/${object}/${event}.gml`, "utf8")
        .replaceAll("\r\n", "\n"),
    // ---- The room ----
    /** What the project holds about its room */
    savedRoom() {
      const text = fs.readFileSync(`${project}/rooms/Room1/Room1.yy`, "utf8");
      const room = JSON.parse(text.replace(/,(?=\s*[}\]])/g, ""));
      const layer = (name) => room.layers.find((item) => item.name === name);
      const { spriteId, htiled, vtiled } = layer("Background");
      const { Width, Height } = room.roomSettings;
      const { visible, hview, wview, hport, wport } = room.views[0];
      return {
        size: [Width, Height],
        ground: [spriteId?.name, htiled, vtiled],
        things: layer("Instances").instances.map(
          ({ objectId, x, y }) => `${objectId.name} ${x} ${y}`,
        ),
        view: [room.viewSettings.enableViews, visible],
        camera: [wview, hview, wport, hport],
      };
    },
    /** Where the mouse is in the room, as GameMaker tells it below */
    async spot() {
      const label = (await u.parts())
        .flat()
        .find((part) => /^\(-?\d+, -?\d+\)$/.test(part.text));
      return label.text.match(/-?\d+/g).map(Number);
    },
    /** The place on the screen for a place in the room */
    async inRoom(x, y) {
      const look = async (at) => {
        await ask("move", ...inside(at));
        await sleep(0.1);
        for (let before; ;) {
          const now = await u.spot();
          if (String(now) === String(before)) return now;
          before = now;
          await sleep(0.1);
        }
      };
      let at = [corner[0] + 1000, corner[1] + 560];
      const [a] = await look(at);
      const size = 100 / ((await look([at[0] + 100, at[1]]))[0] - a);
      for (let i = 0; i < 8; i++) {
        const [nx, ny] = await look(at);
        if (Math.abs(nx - x) < 3 && Math.abs(ny - y) < 3) return at;
        at = [at[0] + (x - nx) * size, at[1] + (y - ny) * size];
      }
      throw Error(`Cannot find ${x}, ${y} in the room`);
    },
    /** Puts an object into the room: it is chosen in the list, and placed with Alt. */
    async place(name, ...spots) {
      await u.click(await u.asset(name), name);
      for (const [x, y] of spots) {
        // GameMaker needs a moment to see the key, and rounds down to its grid.
        await ask("hold", 1073742050, 226, 1, 256);
        const [a, b] = await u.cut(() => u.inRoom(x + 8, y + 8));
        u.badge("Alt", 1.4);
        await u.click([a - 2, b - 2, 4, 4], `${name}: ${x}, ${y}`);
        await ask("hold", 1073742050, 226, 0, 0);
        // GameMaker writes below where it stands now.
        await until(`${name} at ${x}, ${y}`, async () =>
          (await u.parts())
            .flat()
            .some((part) => part.text.endsWith(`: (${x}, ${y})`)),
        );
      }
      await sleep(0.6);
    },
    // ---- The game ----
    async play(label = "Run") {
      await u.click([corner[0] + 307, corner[1] + 38, 26, 26], label);
      await u.cut(async () => {
        playing = await openedGame(windows);
        const box = [500, 190, playing.w, playing.h];
        await windows.ask("place", playing.window, ...box);
        await back();
        const began = now();
        playing.box = [box[0] + 8, box[1], box[2] - 16, box[3] - 8];
        playing.file = `${out}-game${s.seen.games.length}.mkv`;
        playing.began = began;
        const size = playing.box.slice(2).map((n) => n - (n % 2));
        playing.stop = record
          ? camera(playing.window, playing.file, began, size)
          : () => 0;
        await sleep(0.9);
      });
      playing.from = now();
    },
    /** Holds keys in the game. */
    async hold(names, seconds) {
      const all = [names].flat();
      const t = now();
      await windows.ask(
        "hold",
        playing.window,
        Math.round(seconds * 1000),
        ...all.map((name) => game[name][0]),
      );
      s.seen.keys.push({
        ...{ from: t, to: Math.max(now(), t + 0.4) },
        text: all.map((name) => game[name][1]).join("  "),
      });
      await sleep(0.05);
    },
    /** A file that the game must have written by now, or that has to go before it starts */
    gameFile(name, remove) {
      const local = project.replace(/Projects.*/, "home/AppData/Local/");
      const file = `${local}${project.split("/").at(-1)}/${name}`;
      if (remove) fs.rmSync(file, { force: true });
      else if (!fs.existsSync(file))
        throw Error(`The game has not written ${name}`);
    },
    async shotGame(name) {
      still(playing.window, `${out}-${name}.png`);
    },
    async stop() {
      const { file, began, from, box } = playing;
      s.seen.games.push({ file, began, from, to: now(), box });
      await u.cut(async () => {
        await playing.stop();
        await windows.ask("close", playing.window);
        playing = undefined;
        await sleep(1.2);
        // The game has opened the panel Output. It goes down again.
        const bar = (await u.parts())
          .flat()
          .find((part) => part.type === "TabItem" && part.text === "Output");
        if (bar.box[1] < corner[1] + 950) {
          await u.click([corner[0] + 940, corner[1] + 1012, 18, 16]);
          s.seen.clicks.pop();
          await sleep(0.5);
        }
      });
    },
    async end() {
      await s.end();
      await stop();
      fs.writeFileSync(out + ".seen.json", JSON.stringify(s.seen, null, 1));
      return s.seen;
    },
    async fail() {
      still(main, out + "-fail.png");
      if (playing) {
        still(playing.window, out + "-failgame.png");
        process.kill(Number(playing.pid));
      }
      await stop();
    },
  };
  return u;
}
