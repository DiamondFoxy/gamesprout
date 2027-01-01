// Records the task videos made in Roblox Studio. Windows only.
//
//   node scripts/videos/roblox/record.mjs [--try] <task id> …
//
// It puts a plugin into Studio for the recording, starts Studio with a local place of
// its own (ROBLOX_REC), films only that window, and removes the plugin at the end. It
// publishes nothing. Studio is closed without a goodbye, so it forgets the changes to
// its windows. --try works through the steps and keeps pictures, but makes no video.
import { execFileSync, spawn } from "node:child_process";
import * as fs from "node:fs";
import { resolve } from "node:path";
import { createInterface } from "node:readline";
import { setTimeout as sleep } from "node:timers/promises";
import { luauPlaces } from "../../learning-content/luau-projects.mjs";
import { starterPlaces } from "../../learning-content/roblox-starter.mjs";
import { finish } from "../finish.mjs";
import { fillSteps, photos } from "../pictures.mjs";

const here = import.meta.dirname;
const base = process.env.ROBLOX_REC ?? "C:/dev/gs-media/roblox-rec";
const roblox = process.env.LOCALAPPDATA + "/Roblox";
const plugin = roblox + "/Plugins/GameSproutRec.lua";
const only = process.argv.includes("--try");
const ids = process.argv.slice(2).filter((id) => !id.startsWith("--"));
/** The window, and the part of it in the video: without the status bar. */
const [wide, high, top] = [1616, 980, 0];
const zoom = 1920 / wide;
const prepare = 24;
/** Seconds that are cut out after each click on Play. */
const later = 8;
/** The places that the tasks of each course begin with */
const placesOf = {
  "luau-for-beginners": luauPlaces,
  "roblox-studio-starter": starterPlaces,
};
const newest = (folder, has) =>
  fs
    .readdirSync(folder)
    .map((name) => `${folder}/${name}`)
    .filter(has)
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
const program =
  newest(roblox + "/Versions", (path) =>
    fs.existsSync(path + "/RobloxStudioBeta.exe"),
  ) + "/RobloxStudioBeta.exe";

/** The helper for windows, with one command at a time. */
function helper() {
  const shell = spawn(
    "powershell",
    ["-NoProfile", "-File", resolve(here, "studio.ps1")],
    { stdio: ["pipe", "pipe", "inherit"] },
  );
  let lines = [];
  let done;
  createInterface({ input: shell.stdout }).on("line", (line) => {
    if (line !== ".") return lines.push(line);
    done(lines);
    lines = [];
  });
  let last = Promise.resolve();
  const ask = (...words) =>
    (last = last.then(
      () =>
        new Promise((resolve) => {
          done = resolve;
          shell.stdin.write(words.join(" ") + "\n");
        }),
    ));
  return { ask, end: () => shell.stdin.end() };
}
const still = (window, file) =>
  execFileSync("ffmpeg", [
    ...["-loglevel", "error", "-y", "-f", "lavfi"],
    ...["-i", `gfxcapture=hwnd=${window}:capture_cursor=0:max_framerate=30`],
    ...["-vf", "hwdownload,format=bgra", "-frames:v", "1", file],
  ]);

async function record(id) {
  const [, course, task] = /^(.+?)-(\d+-s\d)$/.exec(id);
  const lesson = (await import(`./lessons/${course}.mjs`)).default[task];
  const {
    before = [],
    makes = {},
    prints = [],
    output = true,
    properties = false,
  } = lesson;
  const steps = [...before, ...lesson.steps];
  const out = `${base}/out/${id}`;
  const place = `${base}/work/${id}.rbxlx`;
  for (const folder of ["out", "work"])
    fs.mkdirSync(`${base}/${folder}`, { recursive: true });
  for (const file of fs.readdirSync(base + "/out"))
    if (file.startsWith(id + ".") || file.startsWith(id + "-"))
      fs.rmSync(`${base}/out/${file}`, { recursive: true });
  fs.writeFileSync(place, placesOf[course][task].start);
  const plan = {
    prepare,
    later,
    makes,
    first: before.length + 1,
    steps: steps.map((step) =>
      step[0] === "say"
        ? ["say", Math.max(3.4, step[1].split(" ").length * 0.36)]
        : step,
    ),
  };
  fs.mkdirSync(roblox + "/Plugins", { recursive: true });
  fs.writeFileSync(
    plugin,
    fs
      .readFileSync(resolve(here, "rec.lua"), "utf8")
      .replace("@PLAN@", () => JSON.stringify(plan)),
  );

  const began = Date.now();
  const studio = spawn(program, [resolve(place)], { stdio: "ignore" });
  const { ask, end } = helper();
  let film;
  const problems = [];
  /** What happened, in milliseconds of the clock. */
  const seen = {
    moves: [],
    clicks: [],
    menus: [],
    lines: [],
    marks: [],
    cuts: [],
    breaks: [],
  };
  const says = [];
  const text = [];
  let played = 0;
  let start, stop;
  let main;
  try {
    const windows = async () =>
      (await ask("windows", studio.pid)).map((line) => {
        const [window, x, y, w, h, ...title] = line.split("|");
        return { window, x: +x, y: +y, w: +w, h: +h, title: title.join("|") };
      });
    const until = async (what, seconds, check) => {
      for (const end = Date.now() + seconds * 1000; Date.now() < end;) {
        const result = await check();
        if (result) return result;
        await sleep(80);
      }
      throw Error(`${id}: waited for ${what}`);
    };
    const log = await until("the log", 40, () =>
      newest(
        roblox + "/logs",
        (path) =>
          path.includes("Studio") && fs.statSync(path).birthtimeMs > began,
      ),
    );
    let read = 0;
    let rest = "";
    const events = [];
    const follow = () => {
      const { size } = fs.statSync(log);
      if (size > read) {
        const handle = fs.openSync(log);
        const bytes = Buffer.alloc(size - read);
        fs.readSync(handle, bytes, 0, bytes.length, read);
        fs.closeSync(handle);
        read = size;
        const lines = (rest + bytes.toString("utf8")).split(/\r?\n/);
        rest = lines.pop();
        for (const line of lines) {
          const [, t, what, more] = /GSREC (\d+) (\S+) ?(.*)$/.exec(line) ?? [];
          if (t) events.push({ t: +t, what, more });
          else if (/FLog::Creator(Output|Error|Warning)\]/.test(line))
            text.push(line.replace(/^.*?\] /, ""));
        }
      }
      return events.shift();
    };
    const first = await until("the plugin", 60, follow);
    if (first.what !== "ready") throw Error("The plugin did not start");
    main = await until("the window", 10, async () =>
      (await windows()).find(({ title }) => title.includes(".rbxlx")),
    );
    // In the background too early, Studio leaves out some of its menus.
    await sleep(5000);
    await ask("place", main.window, 60, 40, wide, high);
    await sleep(2500);
    const parts = async () =>
      (await ask("parts", main.window)).map((line, number) => {
        const [kind, name, part, x, y, w, h] = line.split("|");
        return { number, kind, name, part, x: x - 60, y: y - 40, w: +w, h: +h };
      });
    const tap = (x, y, window = main.window) =>
      ask("click", window, Math.round(x), Math.round(y));
    /** Clicks and gives back the menu that opens. */
    const menu = async (x, y, tries = 4) => {
      const old = (await windows()).map(({ window }) => window);
      const opened = async () =>
        (await windows()).find(
          ({ window, w, h }) => !old.includes(window) && w > 60 && h > 40,
        );
      // Studio misses a click now and then.
      for (let i = 0; ; i++) {
        await tap(x, y);
        try {
          return await until("a menu", 1.2, opened);
        } catch (error) {
          if (i === tries - 1) throw error;
        }
      }
    };
    const outputTop = async () => {
      const panel = (await parts()).find(
        ({ kind, name, x, y }) =>
          kind === "Button" && name === "Close" && x > wide - 60 && y > 500,
      );
      if (!panel) throw Error("Output is not open");
      return panel.y - 5;
    };
    // Panels of other plugins are closed for this session only.
    const extra = (all, below = 550) => {
      // Only the Explorer stays, and Properties in a task that needs it. "only" leaves
      // the whole height to Properties.
      const stay = all.filter(
        ({ part, h }) =>
          h > 60 &&
          ((part === "rbxm_ExplorerPlugin" && properties !== "only") ||
            (properties && part === "propertiesWidgetPanel")),
      );
      return all.find(
        ({ kind, name, x, y, w }) =>
          kind === "Button" &&
          name === "Close" &&
          w > 0 &&
          (x < 400 ||
            (x > wide - 60 &&
              y < below &&
              !stay.some((s) => y >= s.y - 40 && y <= s.y + s.h))),
      );
    };
    const tidy = async (tries, pause) => {
      for (let i = 0; i < tries; i++) {
        const next = extra(await parts(), 900);
        if (!next) return i;
        await ask("invoke", next.number);
        await sleep(pause);
      }
    };
    await tidy(12, 400);
    const toggleOutput = async () => {
      // In some sessions Studio does not show all menus. Then it starts again.
      let list;
      for (let i = 0; !list; i++) {
        await tap(296, 174);
        await sleep(700);
        list = await menu(360, 20, 1).catch((error) => {
          if (i === 1) throw error;
        });
      }
      await tap(60, 124, list.window);
      await sleep(900);
    };
    await toggleOutput();
    // Without warnings, because other plugins write them into every game.
    const filter = await menu(68, (await outputTop()) + 48);
    await tap(10, 71, filter.window);
    await sleep(250);
    await tap(68, (await outputTop()) + 48);
    await sleep(400);
    if (!output) await toggleOutput();
    if (process.env.LOOK) {
      still(main.window, out + "-look.png");
      fs.writeFileSync(
        out + "-look.txt",
        (await parts()).map((p) => Object.values(p).join("|")).join("\n"),
      );
    }
    let menus = 0;
    const editor = async () =>
      (await parts()).find(({ part }) => part === "qt_scrollarea_viewport");
    let pane;
    let spot = [wide / 2, high / 2];
    const go = (t, x, y) => {
      seen.moves.push({ from: t, to: t + 550, a: spot, b: [x, y] });
      spot = [x, y];
    };
    const press = async (t, x, y, how) => {
      go(t, x, y);
      await sleep(Math.max(0, t + 600 - Date.now()));
      seen.clicks.push({ t: Date.now(), x, y });
      return how ? how() : tap(x, y);
    };
    const step = async (event) => {
      const number = parseInt(event.more);
      const op = steps[number - 1];
      const label =
        op.length > 2 && typeof op.at(-1) === "string" ? op.at(-1) : "";
      const mark = (x, y, w, h, t) =>
        seen.marks.push({ number, label, box: [x, y, w, h], t });
      if (op[0] === "say") says.push(event.t);
      // A frame does not stay when something else is in front.
      if (["open", "edit", "empty", "play", "stop"].includes(op[0]))
        seen.breaks.push(event.t);
      // ["click", [x, y, width, height], label?] is a place in the window.
      if (op[0] === "click") {
        const [x, y, w = 0, h = 0] = op[1];
        if (label) mark(x, y, w, h, event.t + 500);
        await press(event.t, x + w / 2, y + h / 2);
      }
      if (op[0] === "wheel") {
        const panel = (await parts()).find(
          ({ part, h }) => part === op[1] && h > 60,
        );
        const at = [
          panel.x + panel.w / 2,
          panel.y + 60 + Math.min(30, panel.h / 4),
        ].map(Math.round);
        go(event.t, ...at);
        await sleep(600);
        await ask("wheel", main.window, ...at, op[2]);
      }
      if (op[0] === "mark") {
        seen.lines.push({ from: event.t, to: event.t + 2600, area: op[1] });
        mark(...op[1], event.t + 400);
      }
      // ["spot", path, label] is something in the 3D view, which begins at 4, 196.
      if (op[0] === "spot") {
        const [a, b, c, d, w] = JSON.parse(event.more.replace(/^\d+ /, ""));
        const size = 1243 / w;
        const left = Math.max(6, 4 + a * size);
        const top = Math.max(198, 196 + b * size);
        const box = [
          ...[left - 4, top - 4],
          Math.min(1244, 4 + c * size) - left + 8,
          Math.min(934, 196 + d * size) - top + 8,
        ].map(Math.round);
        seen.lines.push({ from: event.t, to: event.t + 2200, area: box });
        mark(...box, event.t + 400);
        seen.clicks.push({
          ...{ t: event.t + 600, x: box[0] + box[2] / 2 },
          y: box[1] + box[3] / 2,
        });
        go(event.t, box[0] + box[2] / 2, box[1] + box[3] / 2);
      }
      // ["item", name, label?] is a row of Explorer or Properties. Its second part is the value.
      if (op[0] === "item") {
        // The list can be empty while Studio draws it again.
        let row;
        for (let i = 0; i < 6 && !row; i++) {
          const rows = (await parts()).filter(
            ({ name, x, w }) => name === op[1] && x > 1240 && w > 0,
          );
          row = rows.at(typeof op[2] === "number" ? op[2] : 0);
        }
        if (!row) throw Error("No row " + op[1]);
        const box = [1258, row.y, 334, row.h];
        seen.lines.push({ from: event.t, to: event.t + 2200, area: box });
        seen.marks.push({
          ...{ number, label: label || op[1], box, t: event.t + 400 },
        });
        go(event.t, row.x + 90, row.y + row.h / 2);
      }
      // ["menu", box, [x, y] in the menu, label?]
      if (op[0] === "menu") {
        const [x, y, w = 0, h = 0] = op[1];
        if (label) mark(x, y, w, h, event.t + 500);
        const list = await press(event.t, x + w / 2, y + h / 2, () =>
          menu(x + w / 2, y + h / 2),
        );
        const from = Date.now();
        await sleep(250);
        const file = `${out}-menu${menus++}.png`;
        still(list.window, file);
        const place = [list.x - 60, list.y - 40];
        if (op[2]) {
          const at = from + 1400;
          go(at - 550, place[0] + op[2][0], place[1] + op[2][1]);
          await sleep(Math.max(0, at + 100 - Date.now()));
          seen.clicks.push({ t: Date.now(), x: spot[0], y: spot[1] });
          await tap(...op[2], list.window);
        } else {
          await sleep(1500);
          await tap(x + w / 2, y + h / 2);
        }
        seen.menus.push({ file, from, to: Date.now(), place });
      }
      if (op[0] === "line") {
        const { first, long, cut } = JSON.parse(
          event.more.replace(/^\d+ /, ""),
        );
        pane = (await editor()) ?? pane;
        const area = [
          pane.x - 3,
          pane.y + 2 + (op[1] - first) * 20 - (cut ? 4 : 0),
          0,
          (op[2] - op[1] + 1) * 20 + 6,
        ];
        area[2] = Math.min(long * 10 + 14, pane.w - 30);
        seen.lines.push({ from: event.t, to: event.t + 2600, area });
        if (label) mark(...area, event.t + 400);
      }
      if (op[0] === "play") {
        if (label) mark(127, 49, 28, 28, event.t + 500);
        await press(event.t, 141, 63);
        // The panels of other plugins come back with a new game. The plugin
        // waits for them to close, and that part is cut out.
        const from = Date.now() + 900;
        // They can be there half a second after the click.
        let last = 0;
        while (Date.now() < from + later * 1000 - 600) {
          const next = extra(await parts());
          if (next) {
            last = Date.now();
            await ask("invoke", next.number);
          }
          await sleep(150);
        }
        seen.cuts.push({ from: from - 550, to: from + later * 1000 });
        if (last > from + later * 1000 - 1200)
          throw Error(id + ": waited for the panels");
      }
      if (op[0] === "stop") await press(event.t, 236, 63);
      if (op[0] === "shot") {
        still(main.window, `${out}-${op[1]}.png`);
        if (process.env.LOOK)
          fs.writeFileSync(
            `${out}-${op[1]}.txt`,
            (await parts()).map((p) => Object.values(p).join("|")).join("\n"),
          );
      }
    };
    const clock = Date.now();
    if (!only) {
      film = spawn(
        "ffmpeg",
        [
          ...["-loglevel", "error", "-y", "-f", "lavfi", "-i"],
          `gfxcapture=hwnd=${main.window}:capture_cursor=0:max_framerate=30`,
          "-vf",
          `hwdownload,format=bgra,crop=${wide}:${Math.round((wide * 9) / 16)}:0:${top},setpts=(RTCTIME-${clock}000)/(TB*1000000)`,
          ...["-fps_mode", "vfr", "-c:v", "libx264", "-preset", "ultrafast"],
          ...["-qp", "8", "-pix_fmt", "yuv444p", out + ".raw.mkv"],
        ],
        { stdio: ["pipe", "ignore", "inherit"] },
      );
    }
    const work = [];
    const limit = Date.now() + 420000;
    for (let going = true; going;) {
      const event = follow();
      if (!event) {
        if (Date.now() > limit) throw Error(id + ": it took too long");
        if (studio.exitCode !== null) throw Error(id + ": Studio closed");
        await sleep(15);
        continue;
      }
      if (process.env.LOOK)
        console.log(
          event.t - clock,
          Date.now() - event.t,
          event.what,
          event.more,
        );
      if (event.what === "began") start = event.t;
      if (event.what === "ended") stop = event.t;
      if (event.what === "step")
        work.push(step(event).catch((error) => problems.push(error.message)));
      // Tab opens the list of players, after a click into the game.
      if (event.what === "tab")
        work.push(
          press(event.t, 900, 760).then(async () => {
            await sleep(300);
            await ask("key", main.window, 9, 15);
          }),
        );
      if (event.what === "press") {
        const { x, y, w } = JSON.parse(event.more);
        // The game counts in units of its own when Windows makes things bigger.
        const size = 1243 / w;
        work.push(
          press(event.t, 4 + x * size, 196 + y * size).catch((error) =>
            problems.push(error.message),
          ),
        );
      }
      if (event.what === "game" && process.env.LOOK) console.log(event.more);
      if (event.what === "did") played++;
      if (event.what === "FAIL") {
        problems.push(event.more);
        going = false;
      }
      if (event.what === "done") going = false;
    }
    await Promise.all(work);
    if (film) {
      film.stdin.write("q");
      await new Promise((done) => film.on("exit", done));
    }
    // A game that stops too early would leave out its last acts, and their checks.
    const acts = steps
      .filter((op) => op[0] === "play")
      .flatMap((op) => op[2] ?? []);
    if (played < acts.length)
      problems.push(`Only ${played} of ${acts.length} acts were played`);
    for (const line of prints)
      if (!text.some((item) => item.includes(line)))
        problems.push("Output has no: " + line);
    fs.writeFileSync(out + ".log.txt", text.join("\n"));
    if (problems.length) throw Error(`${id}: ${problems.join("\n")}`);
    if (!only) make({ id, out, clock, start, stop, says, seen, steps, before });
    console.log(id, "ok", ((stop - start) / 1000).toFixed(1));
  } catch (error) {
    if (main) still(main.window, `${base}/error-${id}.png`);
    throw error;
  } finally {
    film?.kill();
    end();
    // Only the Studio that was started here.
    try {
      execFileSync("taskkill", ["/F", "/T", "/PID", String(studio.pid)], {
        stdio: "ignore",
      });
    } catch {
      // It is closed already.
    }
    fs.rmSync(plugin, { force: true });
  }
}

/** Draws the pointer, the menus and the marks into the recording. */
function make({ id, out, clock, start, stop, says, seen, steps, before }) {
  const at = (t) => (t - clock) / 1000;
  const from = at(start);
  /** The second in the video, without the parts that are cut out. */
  const moment = (t) =>
    (t -
      start -
      seen.cuts.reduce(
        (sum, cut) => sum + Math.max(0, Math.min(t, cut.to) - cut.from),
        0,
      )) /
    1000;
  const seconds = Number(moment(stop).toFixed(2));
  const between = (a, b) =>
    `between(t,${at(a).toFixed(3)},${at(b).toFixed(3)})`;
  const V = ([x, y, w, h]) =>
    [x * zoom, (y - top) * zoom, w * zoom, h * zoom].map((n) => Math.round(n));
  const chain = [];
  const inputs = ["-i", out + ".raw.mkv"];
  let last = "[0]";
  let n = 0;
  const then = (filter) => {
    chain.push(`${last}${filter}[v${++n}]`);
    last = `[v${n}]`;
  };
  then(`fps=30,scale=1920:1080:flags=lanczos,setsar=1`);
  // The name of the file.
  then(`drawbox=x=570:y=4:w=1140:h=40:color=0x121215:t=fill`);
  // The picture of the account, and a button that only this computer shows.
  then(
    `drawbox=x=${Math.round((wide - 480) * zoom)}:y=54:w=${Math.round(480 * zoom)}:h=44:color=0x191a1f:t=fill`,
  );
  for (const { from, to: late, area } of seen.lines) {
    const to = Math.min(late, ...seen.breaks.filter((t) => t > from));
    const [x, y, w, h] = V(area);
    then(
      `drawbox=x=${x}:y=${y}:w=${w}:h=${h}:color=0xffd54a:t=3:enable='${between(from, to)}'`,
    );
  }
  let input = 1;
  for (const { file, from, to, place } of seen.menus) {
    inputs.push("-i", file);
    chain.push(`[${input}]scale=iw*${zoom}:-1[m${input}]`);
    const [x, y] = V([...place, 0, 0]);
    chain.push(
      `${last}[m${input}]overlay=${x}:${y}:enable='${between(from, to)}'[v${++n}]`,
    );
    last = `[v${n}]`;
    input++;
  }
  // The pointer rests between two moves.
  const { moves } = seen;
  if (moves.length) {
    const path = (i) =>
      moves.reduceRight((after, { from, to, a, b }, k) => {
        const [p, q] = [V([...a, 0, 0])[i], V([...b, 0, 0])[i]];
        const s = `(t-${at(from).toFixed(3)})/${((to - from) / 1000).toFixed(3)}`;
        const move = `${p}+(${q - p})*(3-2*${s})*${s}*${s}`;
        const next = moves[k + 1] ? after : String(q);
        return `if(lt(t,${at(from).toFixed(3)}),${p},if(lt(t,${at(to).toFixed(3)}),${move},${next}))`;
      }, "0");
    inputs.push("-i", resolve(here, "ring.png"));
    chain.push(
      `[${input}]split=${seen.clicks.length}${seen.clicks.map((_, i) => `[r${i}]`).join("")}`,
    );
    seen.clicks.forEach(({ t, x, y }, i) => {
      const [a, b] = V([x, y, 0, 0]);
      chain.push(
        `${last}[r${i}]overlay=${a - 28}:${b - 28}:enable='${between(t, t + 350)}'[v${++n}]`,
      );
      last = `[v${n}]`;
    });
    input++;
    inputs.push("-i", resolve(here, "pointer.png"));
    chain.push(
      `${last}[${input}]overlay=x='${path(0)}-3':y='${path(1)}-2':eval=frame[v${++n}]`,
    );
    last = `[v${n}]`;
  }
  const kept = [
    `gte(t,${from.toFixed(3)})`,
    ...seen.cuts.map(({ from, to }) => `not(${between(from, to)})`),
  ];
  then(`select='${kept.join("*")}',setpts=N/30/TB`);
  fs.writeFileSync(out + ".filter.txt", chain.join(";\n"));
  execFileSync(
    "ffmpeg",
    [
      ...["-loglevel", "error", "-y", ...inputs],
      ...["-/filter_complex", out + ".filter.txt", "-map", last],
      ...["-t", String(seconds)],
      ...["-c:v", "libx264", "-preset", "ultrafast", "-qp", "10"],
      ...["-pix_fmt", "yuv444p", out + ".mkv"],
    ],
    { stdio: "inherit" },
  );
  const video = steps.slice(before.length);
  const times = says.map(moment);
  times.forEach((t, i) => {
    if ((times[i + 1] ?? seconds) - t < 2)
      throw Error(id + ": too short: " + i);
  });
  fs.writeFileSync(out + ".json", JSON.stringify({ seconds, times }));
  fs.writeFileSync(out + ".lead", "0");
  // The game as it was just before the last stop.
  const ends = seen.clicks.filter(({ x, y }) => x === 236 && y === 63);
  finish({
    ...{ id, engine: "roblox", out, steps: video },
    shows: ends.length ? moment(ends.at(-1).t) - 0.6 : undefined,
  });
  const stepOf = (number) =>
    Number(
      steps
        .slice(0, number)
        .findLast(([what, , , step]) => what === "say" && step)?.[3] ?? 1,
    );
  photos(
    "roblox",
    id,
    out,
    seen.marks.map(({ number, label, box, t }) => ({
      ...{ step: stepOf(number), label, t: moment(t) },
      box: V(box).map((n) => n / 1.5),
    })),
  );
  fillSteps("roblox", id);
}

for (const id of ids)
  for (let again = 9; ; again--)
    try {
      await record(id);
      break;
    } catch (error) {
      // Studio is not always ready when it says so.
      if (!again || !/waited for|Output is not/.test(error.message)) {
        // The other tasks go on.
        console.error(id, "FAILED:", error.message);
        process.exitCode = 1;
        break;
      }
      console.log(id, "again:", error.message);
    }
