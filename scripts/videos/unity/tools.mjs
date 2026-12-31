// What a lesson in Unity can do. Places are boxes in pixels of the screen: [x, y, w, h].
import * as fs from "node:fs";
import { ask, camera, now, sleep, still, until } from "./unity.mjs";

const keyNames = {
  LeftArrow: "←",
  RightArrow: "→",
  UpArrow: "↑",
  DownArrow: "↓",
  Space: "Space",
};
/** The Inspector can be seen between these two lines of the screen. */
const [highest, lowest] = [185, 1040];
const codes = { Enter: [13, 28], Escape: [27, 1], F2: [113, 60], Tab: [9, 15] };
/** Where the fields of an Inspector row begin, in points from the start of the row */
const fieldAt = 123;
const axisAt = { X: 164, Y: 236, Z: 308 };

export function lessonTools({ unity, out, record, openCode }) {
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
  const lost = () => seen.cuts.reduce((sum, [a, b]) => sum + b - a, 0);
  const filmed = () => now() - began - lost();
  const stop = camera(main, out + ".raw.mkv", began);
  const points = (box) => box.map((n) => n * size);

  const u = {
    seen,
    main,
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
        box[1] > lowest
          ? box[1] - lowest + 90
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
    row: (name) => u.find("Hierarchy", name),
    asset: (name) => u.find("Project", name),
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
    // ---- Menus ----
    /** A menu at the top. Its pictures are the real ones, and the choice is made at the end. */
    async menu(...names) {
      const [first, ...rest] = names;
      const bar = (await ask("bar", main, first)).split("\t").map(Number);
      await u.click(bar);
      ask("open", main, first).catch(() => 0);
      const list = await u.photos("stay", rest);
      await u.walk(list, undefined, names.join(" ▸ "));
      const done = await ask("menu", names.join("/"));
      if (done !== "True") throw Error("No menu " + names.join("/"));
      await ask("fresh");
      await sleep(0.4);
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
      const box = await u.field(name);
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
      if (result.startsWith("None")) throw Error("Nothing happened: " + label);
      seen.keys.push({
        from: t,
        to: now(),
        text: thing.split("/").at(-1),
        at: true,
      });
      await sleep(0.6);
    },
    /** Something new waits for its name: in the ProjectBrowser or the SceneHierarchyWindow. */
    async rename(text, panel = "ProjectBrowser") {
      const target = await ask("view", panel);
      await u.type(target, text);
      await u.key(target, "Enter");
      await sleep(0.5);
    },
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
