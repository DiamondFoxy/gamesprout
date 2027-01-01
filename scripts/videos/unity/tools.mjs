// What a lesson in Unity can do. Places are boxes in pixels of the screen: [x, y, w, h].
import * as fs from "node:fs";
import { joinCuts } from "./film.mjs";
import {
  ask,
  camera,
  now,
  openProgram,
  sleep,
  still,
  until,
} from "./unity.mjs";

const keyNames = {
  LeftArrow: "←",
  RightArrow: "→",
  UpArrow: "↑",
  DownArrow: "↓",
  Space: "Space",
};
/** The Inspector can be seen between these two lines of the screen. */
const highest = 185;
const codes = {
  Enter: [13, 28],
  Escape: [27, 1],
  F2: [113, 60],
  End: [35, 79],
  Backspace: [8, 14],
  Tab: [9, 15],
};
/** Where the fields of an Inspector row begin, in points from the start of the row */
const fieldAt = 123;
const axisAt = { X: 164, Y: 236, Z: 308 };

export function lessonTools({ unity, project, out, record, openCode }) {
  const { main, size } = unity;
  const began = now();
  /** Everything for the film. All times are seconds of the clock. */
  const seen = {
    began,
    moves: [],
    clicks: [],
    rings: [],
    layers: [],
    keys: [],
    cuts: [],
    code: [],
    cues: [],
    marks: [],
  };
  let ready = 0;
  let step = 1;
  let at = [1000, 620];
  let code;
  let shots = 0;
  const lost = () =>
    joinCuts(seen.cuts).reduce((sum, [a, b]) => sum + b - a, 0);
  const filmed = () => now() - began - lost();
  // A try needs no film.
  const stop = record ? camera(main, out + ".raw.mkv", began) : () => 0;
  const points = (box) => box.map((n) => n * size);

  const u = {
    seen,
    main,
    lowest: 1040,
    wait: sleep,
    ask,
    until,
    /** A sentence. The next one waits until this one can be read. */
    async say(en, ar, number) {
      if (record) await sleep(ready - filmed());
      const t = now();
      if (number) step = number;
      seen.cues.push({ t, en, ar, step: number });
      ready = filmed() + Math.max(3.4, en.split(" ").length * 0.36);
      await sleep(record ? 0.8 : 0.1);
    },
    /** This part is not in the film. */
    async cut(work) {
      const from = now();
      const result = await work();
      seen.cuts.push([from, now()]);
      return result;
    },
    // ---- Finding ----
    /** A text in a window of the editor. The Inspector needs a moment in the background. */
    async find(window, text) {
      const box = await u.look(window, text);
      if (window !== "Inspector") return box;
      // Below the edge of the Inspector? Then it is rolled into view.
      const far =
        box[1] > u.lowest
          ? box[1] - u.lowest + 90
          : box[1] < highest
            ? box[1] - highest - 60
            : 0;
      if (!far) return box;
      const parts = record ? 12 : 1;
      for (let i = 0; i < parts; i++) {
        await ask("roll", window, (far / size / parts).toFixed(1));
        await sleep(0.03);
      }
      await sleep(0.3);
      return u.look(window, text);
    },
    async look(window, text) {
      let tries = 0;
      return until(`${text} in ${window}`, async () => {
        const [ok, , ...box] = (await ask("find", window, text)).split("\t");
        if (ok === "True" && Number(box[2]) > 0) return points(box.map(Number));
        if (++tries % 5 === 1 && window === "Inspector")
          await ask(
            "call",
            "UnityEditor.ActiveEditorTracker.sharedTracker.ForceRebuild",
          );
      });
    },
    /** Where the Scene window looks. This is not in the film. */
    eye: (...numbers) =>
      u.cut(async () => {
        await ask("eye", ...numbers);
        await sleep(0.4);
      }),
    /** A place of the game world in the Scene window, as it is at the start */
    spotOf: (x, y) => [Math.min(1470, 975 + 24.5 * x), 456 - 24.5 * y],
    row: (name) => u.find("Hierarchy", name),
    asset: (name) => u.find("Project", name),
    /** Closes such a file, when Unity remembers it as open. This is not in the film. */
    async fold(name, inside) {
      if (!(await ask("find", "Project", inside)).startsWith("True")) return;
      await u.cut(async () => {
        const [x, y, , h] = await u.asset(name);
        await u.press([x - 14, y + h / 2]);
        seen.clicks.pop();
        await sleep(0.5);
      });
    },
    /** Opens a file that holds others, with the small triangle before its name. */
    async open(name, inside) {
      await u.fold(name, inside);
      const [x, y, , h] = await u.asset(name);
      await u.click([x - 24, y, 20, h], name);
      await until(
        inside,
        async () => (await ask("find", "Project", inside)).startsWith("True"),
        4,
      );
    },
    /** The field of a row in the Inspector. X, Y and Z are the parts of a place. */
    async field(name, axis) {
      const [x, y, w, h] = await u.find("Inspector", name);
      if (axis) return [x + axisAt[axis] * size - 28, y, 60, h];
      return [x + fieldAt * size, y, w - fieldAt * size, h];
    },
    // ---- Pointing ----
    async move(to, seconds) {
      const far = Math.hypot(to[0] - at[0], to[1] - at[1]);
      const time = seconds ?? Math.min(0.9, Math.max(0.25, far / 1500));
      const t = now();
      seen.moves.push({ from: t, to: t + time, a: at, b: to });
      at = to;
      await sleep(record ? time : 0.03);
    },
    mark(box, label) {
      if (label) seen.marks.push({ step, label, box, t: now() + 0.2 });
    },
    /** Goes to a place and puts a yellow frame around it. */
    async show(box, label, seconds = 1.6) {
      u.mark(box, label);
      const t = now();
      await u.move([box[0] + Math.min(box[2] + 16, 1400), box[1] + box[3] / 2]);
      await sleep(record ? seconds : 0.05);
      seen.rings.push({ from: t + 0.15, to: now(), box });
    },
    async press([x, y], button) {
      const spot = [x, y].map(Math.round);
      seen.clicks.push({ t: now(), x, y });
      await ask("move", ...spot);
      if (button === "right") return ask("right", ...spot);
      const target = (await ask("down", ...spot)).split(" ")[1];
      await sleep(0.06);
      await ask("up", ...spot);
      return target;
    },
    async click(box, label, part = 0.5) {
      const spot = [box[0] + box[2] * part, box[1] + box[3] / 2];
      u.mark(box, label);
      const t = now();
      await u.move(spot);
      if (label) seen.rings.push({ from: t + 0.1, to: now() + 0.35, box });
      await sleep(record ? 0.35 : 0.03);
      const target = await u.press(spot);
      await sleep(record ? 0.4 : 0.2);
      return target;
    },
    badge(text, seconds = 0.9) {
      seen.keys.push({ from: now(), to: now() + seconds, text });
    },
    // ---- Writing ----
    async type(target, text) {
      for (const letter of text) {
        await ask("char", target, letter);
        await sleep(record ? 0.05 : 0.005);
      }
      await sleep(0.15);
    },
    key: (target, name) => ask("key", target, ...codes[name]),
    /** Writes a value into a field of the Inspector. */
    async set(name, value, { axis, label } = {}) {
      const box = await u.field(name, axis);
      const target = await u.click(
        box,
        label ?? (axis ? `${name} ${axis}` : name),
      );
      await u.type(target, String(value));
      await u.key(target, "Enter");
      await sleep(0.25);
    },
    async check(name, label = name) {
      const [x, y, , h] = await u.field(name);
      await u.click([x, y, 20, h], label);
    },
    /** Opens a part of the Inspector. Unity remembers what was open the last time. */
    async unfold(name, inside) {
      const box = async () => {
        const [x, y, , h] = await u.find("Inspector", name);
        return [x, y, 130, h];
      };
      const open = async () =>
        (await ask("find", "Inspector", inside)).startsWith("True");
      if (await open())
        await u.cut(async () => {
          const [x, y, , h] = await box();
          await u.press([x + 30, y + h / 2]);
          seen.clicks.pop();
          await sleep(0.5);
        });
      await u.click(await box(), name, 0.25);
      await until(inside, open, 4);
      await sleep(0.3);
    },
    /** The letters of TextMesh Pro, which Unity adds to a project once */
    letters() {
      const packages = project + "/Library/PackageCache";
      const name = fs
        .readdirSync(packages)
        .find((item) => item.startsWith("com.unity.ugui"));
      return `${packages}/${name}/Package Resources/TMP Essential Resources.unitypackage`;
    },
    /** Shows the children of something in the Hierarchy, with the small triangle. */
    async expand(name, child) {
      const seenNow = async () =>
        (await ask("find", "Hierarchy", child)).startsWith("True");
      if (await seenNow()) return;
      const [x, y, , h] = await u.row(name);
      await u.click([x - 42, y, 18, h]);
      await until(child, seenNow, 4);
      await sleep(0.2);
    },
    /** The list for the tag, and the box that switches a thing on and off */
    tag: () => [1609, 217, 143, 27],
    /** The place of a text on the screen: Pos X and Pos Y have their names above. */
    async placeOnScreen(x, y) {
      for (const [left, value, label] of [
        [1700, x, "Pos X"],
        [1786, y, "Pos Y"],
      ]) {
        const target = await u.click([left, 312, 74, 22], label);
        await u.type(target, String(value));
        await u.key(target, "Enter");
        await sleep(0.25);
      }
    },
    /** How far a light reaches */
    async reach(value) {
      const [, y, , h] = await u.find("Inspector", "Radius");
      const target = await u.click([1888, y, 66, h], "Outer");
      await u.type(target, String(value));
      await u.key(target, "Enter");
      await sleep(0.25);
    },
    async wide(value) {
      const target = await u.click([1700, 356, 74, 22], "Width");
      await u.type(target, String(value));
      await u.key(target, "Enter");
      await sleep(0.25);
    },
    /** The large field for the text */
    words: () => [1548, 660, 390, 60],
    /** Writes into a large field, over the text that is there now. */
    async write(box, old, text, label) {
      const target = await u.click(box, label);
      await u.key(target, "End");
      for (let i = 0; i < old.length; i++) await u.key(target, "Backspace");
      await u.type(target, text);
      await sleep(0.3);
    },
    active: () => [1578, 188, 24, 24],
    // ---- Menus ----
    /** A menu at the top. Its pictures are the real ones, and the choice is made at the end. */
    async menu(...names) {
      await u.browse(...names);
      const done = await ask("menu", names.join("/"));
      if (done !== "True") throw Error("No menu " + names.join("/"));
      await ask("fresh");
      await sleep(0.4);
    },
    /** Makes something new with a menu, and gives it a name. No keys are needed for this. */
    async create(name, ...names) {
      await u.browse(...names);
      await ask("new", names.join("/"), name);
      await sleep(0.3);
      await ask("fresh");
      await sleep(0.4);
    },
    async browse(...names) {
      const [first, ...rest] = names;
      const bar = (await ask("bar", main, first)).split("\t").map(Number);
      await u.click(bar);
      ask("open", main, first).catch(() => 0);
      const list = await u.photos("stay", rest);
      await u.walk(list, undefined, names.join(" ▸ "));
    },
    async photos(how, names) {
      const file = `${out}-menu${shots++}`;
      return (await ask("pick", file, how, ...names))
        .split("\n")
        .map((line) => {
          const [file, ...n] = line.split("\t");
          const [x, y, w, h, a, b, c, d] = n.map(Number);
          return { file, box: [x, y, w, h], entry: [a, b, c, d] };
        });
    },
    /** Shows the pictures of a menu one after the other. `corner` is where it belongs. */
    async walk(list, corner, label) {
      const [dx, dy] = corner
        ? [corner[0] - list[0].box[0], corner[1] - list[0].box[1]]
        : [0, 0];
      const moved = ([x, y, ...rest]) => [x + dx, y + dy, ...rest];
      const starts = [];
      for (const [i, { entry }] of list.entries()) {
        starts.push(now());
        const box = moved(entry);
        await sleep(record ? 0.25 : 0.01);
        await u.move([box[0] + Math.min(box[2] / 2, 90), box[1] + box[3] / 2]);
        if (i === list.length - 1) {
          u.mark(box, label);
          seen.rings.push({ from: now(), to: now() + 0.7, box });
          await sleep(record ? 0.6 : 0.03);
          seen.clicks.push({ t: now(), x: at[0], y: at[1] });
        }
        await sleep(record ? 0.25 : 0.01);
      }
      const end = now();
      list.forEach(({ file, box }, i) =>
        seen.layers.push({ file, box: moved(box), from: starts[i], to: end }),
      );
    },
    /** Chooses from a list in the Inspector. */
    async choose(name, choice, label = `${name}: ${choice}`) {
      const box = Array.isArray(name) ? name : await u.field(name);
      const names = [choice].flat();
      await u.click(box, undefined);
      const list = await u.photos("stay", names);
      await u.walk(list, [box[0], box[1] + box[3]], label);
      await u.cut(async () => {
        await sleep(0.3);
        await u.press([box[0] + box[2] / 2, box[1] + box[3] / 2]);
        await ask("pick", "-", "go", ...names);
        seen.clicks.pop();
        await sleep(0.3);
      });
      await sleep(0.3);
    },
    // ---- Things of the project and the scene ----
    async select(name, label = name) {
      await u.click(await u.row(name), label, 0.35);
      await ask("fresh");
      await u.look("Inspector", "Tag");
      await sleep(0.3);
    },
    /** Pulls something from one place to another one. */
    async drag(thing, from, window, to, label) {
      const start = [
        from[0] + Math.min(40, from[2] / 2),
        from[1] + from[3] / 2,
      ];
      u.mark(from, label);
      await u.move(start);
      seen.clicks.push({ t: now(), x: at[0], y: at[1] });
      await sleep(record ? 0.35 : 0.02);
      const spot = to.length > 2 ? [to[0] + 60, to[1] + to[3] / 2] : to;
      const t = now();
      await u.move(spot, 0.9);
      const place = spot.map((n) => (n / size).toFixed(1));
      const result = await ask("drop", thing, window, ...place);
      await ask("fresh");
      if (result.startsWith("None")) throw Error("Nothing happened: " + label);
      seen.keys.push({
        from: t,
        to: now(),
        text: thing.split("/").at(-1),
        at: true,
      });
      await sleep(0.6);
    },
    /** The empty part of the Project window */
    files: () => [760, 960],
    async save() {
      u.badge("Ctrl + S");
      await ask("menu", "File/Save");
      await sleep(record ? 0.8 : 0.3);
    },
    // ---- The game ----
    toolbar: () => [1022, 113, 38, 24],
    async play(label = "Play") {
      await u.click(u.toolbar(), label);
      await u.cut(async () => {
        await until(
          "the game",
          async () =>
            (await ask("call", "UnityEditor.EditorApplication.isPlaying")) ===
              "True" &&
            Number(await ask("call", "UnityEngine.Time.frameCount")),
          40,
        );
        await ask("calm");
        const start = Number(await ask("call", "UnityEngine.Time.frameCount"));
        await until(
          "the first pictures",
          async () =>
            Number(await ask("call", "UnityEngine.Time.frameCount")) > start,
        );
      });
    },
    async stop(label) {
      await u.click(u.toolbar(), label);
      await u.cut(async () => {
        await until(
          "the editor",
          async () =>
            (await ask("call", "UnityEditor.EditorApplication.isPlaying")) ===
            "False",
        );
        await sleep(0.8);
        await ask("calm");
        await sleep(0.4);
      });
    },
    /** Holds keys in the game. */
    async hold(names, seconds) {
      const keys = [names].flat();
      const t = now();
      await ask("hold", ...keys);
      await sleep(seconds);
      await ask("hold", "");
      const text = keys.map((key) => keyNames[key] ?? key).join("  ");
      seen.keys.push({ from: t, to: Math.max(now(), t + 0.35), text });
      await sleep(0.05);
    },
    /** Holds a key until Bolt has come to a place. */
    async travel(name, x, { jump = false, seconds = 6 } = {}) {
      const [from] = await u.spot(name);
      const right = x > from;
      const key = right ? "RightArrow" : "LeftArrow";
      const t = now();
      if (jump) {
        await u.hold("Space", 0.12);
        await sleep(0.2);
      }
      const start = now();
      await ask("hold", key);
      for (const end = now() + seconds; now() < end;) {
        const [here] = await u.spot(name);
        if (right ? here >= x : here <= x) break;
      }
      await ask("hold", "");
      seen.keys.push({ from: start, to: now(), text: keyNames[key] });
      return now() - t;
    },
    exe: (file) => `${project}/${file}`,
    /** A menu entry that builds the game. The long wait is not in the film. */
    async built(menu, name) {
      const file = u.exe("Builds/Bolt.exe");
      fs.rmSync(file, { force: true });
      await u.browse(menu, name);
      await u.cut(async () => {
        ask("menu", `${menu}/${name}`).catch(() => 0);
        await until("the finished game", async () => fs.existsSync(file), 240);
        await until(
          "Unity",
          async () => (await ask("ready")).startsWith("ready"),
          120,
        );
        await sleep(1);
      });
    },
    /** Turns the view in the game with the mouse. */
    async turn(x, y, seconds) {
      const t = now();
      await ask("mouse", x, y);
      await sleep(seconds);
      await ask("mouse", 0, 0);
      seen.keys.push({ from: t, to: now(), text: "Right mouse button" });
      await sleep(0.1);
    },
    /** Goes to a place in 3D, while the camera looks along Z. `jump` is a place to jump at. */
    async go(name, x, z, { seconds = 8, near = 0.25 } = {}) {
      const start = now();
      let held = "";
      for (const end = now() + seconds; now() < end;) {
        const [hx, hy, hz] = await u.spot(name);
        if (hy < -4) break;
        const keys = [
          ...(x - hx > near ? ["D"] : hx - x > near ? ["A"] : []),
          ...(z - hz > near ? ["W"] : hz - z > near ? ["S"] : []),
        ];
        if (keys.join() !== held) {
          held = keys.join();
          await ask("hold", ...(keys.length ? keys : [""]));
        }
        if (!keys.length) break;
        await sleep(0.01);
      }
      await ask("hold", "");
      seen.keys.push({ from: start, to: now(), text: "W A S D" });
    },
    /** Starts a finished game, and films its window for some seconds. */
    async program(file, seconds) {
      const box = [260, 170, 1500, 844];
      const film = await u.cut(async () => {
        const game = await openProgram(file, box);
        const from = now();
        const stop = record
          ? camera(game.window, out + ".game.mkv", from, [1484, 835])
          : () => 0;
        await sleep(1.5);
        return { game, from, stop };
      });
      const start = now();
      await sleep(seconds);
      const end = now();
      seen.game = {
        file: out + ".game.mkv",
        began: film.from,
        from: start,
        to: end,
        box,
      };
      await u.cut(async () => {
        await film.stop();
        film.game.close();
        await sleep(0.4);
      });
    },
    value: (name, path) => ask("value", name, ...(path ? [path] : [])),
    number: async (name, path) => Number(await u.value(name, path)),
    /** x and y of a thing */
    async spot(name) {
      const text = await u.value(name, "Transform.position");
      return text.match(/-?[\d.]+/g).map(Number);
    },
    sure(right, what) {
      if (!right) throw Error("Not as planned: " + what);
    },
    // ---- Scripts, in Visual Studio Code ----
    /** Unity takes over changed scripts. This is not in the film. */
    async compiled() {
      await u.cut(async () => {
        await ask("menu", "Assets/Refresh").catch(() => 0);
        await sleep(1);
        let good = 0;
        await until(
          "the new scripts",
          async () => {
            good = (await ask("ready")).startsWith("ready") ? good + 1 : 0;
            return good > 5;
          },
          60,
        );
        await ask("calm");
        await sleep(0.4);
      });
    },
    async code(work) {
      const from = now();
      code ??= await u.cut(() => openCode());
      const start = now();
      await work(code.v, code.t);
      seen.code.push([start, now()]);
      await u.compiled();
      return from;
    },
    /** The step of the next marks */
    get step() {
      return step;
    },
    async shot(name) {
      still(main, `${out}-${name}.png`);
    },
    async end() {
      if (record) await sleep(Math.max(1, ready - filmed() + 0.5));
      seen.ended = now();
      await stop();
      if (code) seen.film = await code.close();
      fs.writeFileSync(out + ".seen.json", JSON.stringify(seen, null, 1));
      return seen;
    },
    async fail() {
      still(main, out + "-fail.png");
      await stop();
      await code?.close().catch(() => 0);
    },
  };
  return u;
}
