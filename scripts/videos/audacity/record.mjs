// Films tasks in the real Audacity.
//
//   node scripts/videos/audacity/record.mjs [--try] <course>-<lesson>-s<n> …
//
// It works with a copy of Audacity in the recording folder, which has its own portable
// settings, so the owner's Audacity and its settings are never touched. The window lies
// outside of all screens. Clicks and keys are sent to it as messages, and only this copy
// is muted. What it plays is written by Audacity itself, and mixed into the film.
//
// --try works through the steps without filming, and measures the zoom for the film.
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import { dirname, resolve } from "node:path";
import readline from "node:readline";
import { fileURLToPath, pathToFileURL } from "node:url";
import { overlay } from "../blender/overlay.mjs";
import { finish } from "../finish.mjs";
import { fillSteps, photos } from "../pictures.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const base = "C:/dev/gs-media/audacity-rec";
const trying = process.argv.includes("--try");
const ids = process.argv.slice(2).filter((id) => !id.startsWith("--"));
/** Where the film is on the desktop, and the frame of the window around it. */
const [X, Y, W, H] = [-8992, 200, 1536, 864];
/** The overlay and the video have 1920 by 1080 points. */
const big = 1920 / W;
const wait = (seconds) =>
  new Promise((done) => setTimeout(done, seconds * 1000));

/**
 * Audacity makes a folder in the Documents of the owner when it has no other place.
 * The recorder never needs it, so it stops when a new one appears.
 */
const documents = ["OneDrive/Documents", "Documents"].map((folder) =>
  resolve(process.env.USERPROFILE, folder, "Audacity"),
);
const had = documents.map((folder) => fs.existsSync(folder));
const untouched = () => {
  if (documents.some((folder, i) => fs.existsSync(folder) !== had[i]))
    throw Error("Audacity made a folder in the Documents of the owner");
};

/** The helper program, made again when its source is newer. */
function helper() {
  const [source, made] = [resolve(here, "hands.cs"), base + "/hands.exe"];
  if (
    !fs.existsSync(made) ||
    fs.statSync(made).mtimeMs < fs.statSync(source).mtimeMs
  )
    execFileSync("C:/Windows/Microsoft.NET/Framework64/v4.0.30319/csc.exe", [
      ...["-nologo", "-optimize", "-r:System.Drawing.dll"],
      ...["-out:" + made, source],
    ]);
  const program = spawn(made, { stdio: ["pipe", "pipe", "inherit"] });
  let lines = [];
  let answer;
  readline.createInterface({ input: program.stdout }).on("line", (line) => {
    if (line !== ".") return void lines.push(line);
    const all = lines;
    lines = [];
    answer(all);
  });
  return {
    async ask(...words) {
      program.stdin.write(words.join(" ") + "\n");
      const all = await new Promise((done) => (answer = done));
      const wrong = all.find((line) => line.startsWith("! "));
      if (wrong) throw Error(words.join(" ") + ": " + wrong.slice(2));
      return all;
    },
    end: () => program.stdin.end(),
  };
}
const part = (line) => {
  const [id, x, y, w, h, state, kind, ...name] = line.split("|");
  return {
    ...{ id, on: state === "on", kind },
    name: name.join("|").replace(/&(?=.)/g, ""),
    box: [x - X, y - Y, +w, +h],
  };
};
/** The script interface of Audacity. The viewer never sees what it does. */
function script() {
  const to = fs.openSync("\\\\.\\pipe\\ToSrvPipe", "w");
  const from = fs.openSync("\\\\.\\pipe\\FromSrvPipe", "r");
  const bytes = Buffer.alloc(65536);
  return (command) => {
    fs.writeSync(to, command + "\r\n\0");
    let text = "";
    while (!/BatchCommand finished: \w+!?\r?\n/.test(text))
      text += bytes.toString("utf8", 0, fs.readSync(from, bytes));
    if (!/finished: OK/.test(text)) throw Error(command + "\n" + text);
    return text.slice(0, text.indexOf("BatchCommand")).trim();
  };
}

for (const id of ids) {
  const [, course, task] = /^(.+?)-(\d+-s\d)$/.exec(id);
  const { default: lessons, soundOf } = await import(
    pathToFileURL(resolve(here, `lessons/${course}.mjs`))
  );
  const { sounds = [], before = [], steps, gives = [] } = lessons[task];
  const out = `${base}/out/${id}`;
  fs.mkdirSync(base + "/out", { recursive: true });
  const zoomFile = out + "-zoom.json";
  const zooms = !trying ? JSON.parse(fs.readFileSync(zoomFile, "utf8")) : [];
  for (const file of fs.readdirSync(base + "/out"))
    if (file.startsWith(id + ".") || file.startsWith(id + "-"))
      if (trying || !file.endsWith("-zoom.json"))
        fs.rmSync(`${base}/out/${file}`);
  const work = base + "/work";
  for (const folder of [base + "/temp", base + "/in", work]) {
    fs.rmSync(folder, { recursive: true, force: true });
    fs.mkdirSync(folder, { recursive: true });
  }
  const own = base + "/app/Portable Settings";
  fs.copyFileSync(base + "/template.cfg", own + "/audacity.cfg");
  // Effects remember their last values. A film begins with those of a new Audacity.
  fs.writeFileSync(
    own + "/pluginsettings.cfg",
    "pluginsettingsversion=1.0\n[pluginsettings]\n",
  );
  for (const name of sounds)
    fs.writeFileSync(`${base}/in/${name}`, soundOf(name));

  const audacity = spawn(base + "/app/Audacity.exe", {
    stdio: "ignore",
    env: { ...process.env, __COMPAT_LAYER: "HighDpiAware" },
  });
  const { ask, end } = helper();
  const film = { moves: [], clicks: [], keys: [], rings: [], pictures: [] };
  const [times, played] = [[], []];
  let [began, step, readyAt, spot] = [performance.now(), 0, 0, [760, 470]];
  let view = { left: 188, second: 86 };
  const now = () => (performance.now() - began) / 1000;
  try {
    await ask("stage", X, Y, W, H);
    await ask("process", audacity.pid);
    let main;
    for (let i = 0; i < 400 && !main; i++) {
      await wait(0.04);
      for (const one of (await ask("windows")).map(part)) {
        if (one.name === "Audacity" && one.kind === "wxWindowNR") main = one.id;
      }
    }
    if (!main) throw Error("Audacity did not start");
    await wait(1.5);
    await ask("place", main, X - 8, Y, W + 16, H + 8);
    let tell;
    for (let i = 0; !tell; i++)
      try {
        tell = script();
      } catch (error) {
        if (i > 20) throw error;
        await wait(0.3);
      }
    const menus = async () =>
      (await ask("menus", main)).map((line) => line.split("|"));
    const selection = () => JSON.parse(tell("GetInfo: Type=Selection"));
    /** The front window, which is a dialog when one is open. */
    const front = async () => part((await ask("windows"))[0]);
    const parts = async () =>
      (await ask("parts", (await front()).id)).map(part);
    /** Finds out by two clicks where the seconds are. The film does it without. */
    const measure = async () => {
      const kept = selection();
      const tracks = JSON.parse(tell("GetInfo: Type=Tracks"));
      const at = [];
      for (const x of [300, 1300]) {
        await ask("click", X + x, Y + 340);
        await wait(0.25);
        at.push(selection().Start);
      }
      const second = 1000 / (at[1] - at[0]);
      tell(`SelectTime: Start=${kept.Start} End=${kept.End}`);
      tracks.forEach(({ selected }, n) =>
        tell(
          `SelectTracks: Track=${n} TrackCount=1 Mode=${selected ? "Add" : "Remove"}`,
        ),
      );
      return { left: 300 - at[0] * second, second };
    };
    /** A new sound or a new zoom can move the seconds to other places. */
    const see = async () => {
      if ((await front()).id !== main) return;
      if (trying) zooms.push(await measure());
      view = zooms[(see.count = (see.count ?? -1) + 1)];
    };
    const place = async (target) => {
      if (Array.isArray(target)) return target;
      // A moment of a track. Tracks are 150 points high.
      if ("time" in target)
        return [
          view.left + target.time * view.second,
          ...[(target.y ?? 312) + (target.track ?? 0) * 150, 0, 0],
        ];
      const all = await parts();
      if ("button" in target) {
        const one = all.find(
          ({ name, kind }) => kind === "Button" && name === target.button,
        );
        if (!one) throw Error("No button " + target.button);
        return one.box;
      }
      // A field stands at the right of its name, or is the nth one of its kind.
      const label = all.find(
        ({ name, kind }) =>
          (kind === "Static" || kind === "Button") &&
          name.replace(/[:\s]+$/, "") === target.field,
      );
      if (!label)
        throw Error(
          `No field ${target.field} in ${all.map(({ name, kind }) => kind + "=" + name).join(", ")}`,
        );
      const [x, y, w, h] = label.box;
      const near = all
        .filter(
          ({ kind, box: [u, v, , t] }) =>
            kind === (target.kind ?? "Edit") &&
            u >= x + w - 4 &&
            Math.abs(v + t / 2 - y - h / 2) < 16,
        )
        .sort((a, b) => a.box[0] - b.box[0])[target.nth ?? 0];
      if (!near) throw Error("Nothing beside " + target.field);
      target.id = near.id;
      return near.box;
    };
    const middle = ([x, y, w = 0, h = 0]) => [x + w / 2, y + h / 2];
    const move = async (to, long) => {
      const way = Math.hypot(to[0] - spot[0], to[1] - spot[1]);
      long ??= trying ? 0 : Math.min(0.8, 0.25 + way / 2200);
      const on = ([x, y]) => [x * big, y * big];
      film.moves.push([now(), long, on(spot), on(to)]);
      spot = to;
      await wait(long);
    };
    const mark = async (box, label = "") => {
      const room = box.map((value, i) => value + (i < 2 ? -3 : 6));
      if (label) {
        film.pictures.push({
          ...{ step, label, t: now() },
          box: room.map((value) => (value * 1280) / W),
        });
        film.rings.push([now(), box.map((value) => value * big), 0.9]);
      }
      if (!trying) await wait(0.25);
    };
    const press = async (box, label, held = 0, times = 1) => {
      await move(middle(box));
      await mark(box, label);
      const [x, y] = middle(box).map(Math.round);
      film.clicks.push([now(), x * big, y * big, ""]);
      await ask("click", X + x, Y + y, held, times);
      await wait(0.25);
    };
    const titles = {
      ...{ File: 21, Edit: 64, Select: 115, View: 169, Transport: 234 },
      ...{ Tracks: 303, Generate: 371, Effect: 438, Analyze: 501, Tools: 562 },
    };
    const halt = async () => {
      const all = await menus();
      const stop = all.find(([, , name]) => /Play\/Stop$/.test(name));
      await ask("command", main, stop[0]);
    };
    const act = async ([what, ...rest]) => {
      if (what === "say") {
        const [text, , number] = rest;
        if (number) step = number;
        if (!trying) await wait(Math.max(0, readyAt - now()));
        times.push(now());
        readyAt = now() + Math.max(3.4, text.split(" ").length * 0.36);
        if (!trying) await wait(0.8);
      } else if (what === "wait") await wait(rest[0]);
      else if (what === "read") {
        if (!trying) await wait(Math.max(0, readyAt - now()));
      } else if (what === "shot") await ask("shot", `${out}-${rest[0]}.png`);
      else if (what === "close") {
        const one = await front();
        if (one.id !== main) await ask("close", one.id);
        await wait(0.5);
      } else if (what === "parts")
        console.log(
          (await front()).name,
          "::",
          (await parts())
            .filter(({ name, kind }) => name || /Edit|Combo/.test(kind))
            .map(({ name, kind, box }) => `${kind}=${name}@${box.join(",")}`)
            .join(" | "),
        );
      else if (what === "tell") return tell(rest[0]);
      else if (what === "tell!")
        console.log(tell(rest[0]).replace(/\s+/g, " "));
      else if (what === "menu") {
        const [path, label] = rest;
        const found = (await menus()).find(([, , name]) => name === path);
        if (!found) throw Error("No menu " + path);
        if (found[1] !== "on") throw Error("Switched off: " + path);
        const title = path.split(" > ")[0];
        const wide = title.length * 7 + 12;
        const box = [titles[title] - wide / 2, 39, wide, 22];
        await move(middle(box));
        await mark(box, label ?? title);
        film.clicks.push([now(), titles[title] * big, 50 * big, ""]);
        for (const name of path.split(" > ")) {
          film.keys.push([now(), name.replace(/\.\.\.$/, "…"), "text"]);
          if (!trying) await wait(0.35);
        }
        await ask("command", main, found[0]);
        await wait(0.9);
        await see();
      } else if (what === "zoom") {
        await act(["menu", "View > " + rest[0]]);
      } else if (what === "select") {
        const [from, to, track = 0] = rest;
        const [a, b] = await Promise.all(
          [from, to].map((time) => place({ time, track })),
        );
        // Otherwise the mouse would take the edge of the old selection.
        tell(`SelectTime: Start=${from} End=${from}`);
        await move(a);
        film.clicks.push([now(), a[0] * big, a[1] * big, "drag"]);
        const long = trying ? 0.2 : 0.8;
        await Promise.all([
          ask(
            ...[
              "drag",
              ...a.slice(0, 2).map((v, i) => Math.round(v) + [X, Y][i]),
            ],
            ...b.slice(0, 2).map((v, i) => Math.round(v) + [X, Y][i]),
            long * 1000,
          ),
          move(b.slice(0, 2), long),
        ]);
        await wait(0.2);
        const seen = selection();
        const far = Math.max(
          Math.abs(seen.Start - from),
          Math.abs(seen.End - to),
        );
        if (far * view.second > 6)
          throw Error(
            `Selected ${seen.Start} to ${seen.End}, not ${from} to ${to}`,
          );
        // The rest of a point, so that every film has the same result.
        tell(`SelectTime: Start=${from} End=${to}`);
        tell(`SelectTracks: Track=${track} TrackCount=1 Mode=Set`);
      } else if (what === "click") {
        const [target, label, held, times] = rest;
        const box = await place(target);
        await press(box, label, held, times);
      } else if (what === "pick") {
        // An empty place in the panel at the left of a track.
        const [track, label] = rest;
        await press([20, 352 + track * 150, 120, 12], label);
        tell(`SelectTracks: Track=${track} TrackCount=1 Mode=Set`);
      } else if (what === "solo")
        await press([92, 249 + rest[0] * 150, 62, 17], "Solo");
      else if (what === "drag") {
        const [from, to, long = 0.7] = rest;
        const [a, b] = [middle(await place(from)), middle(await place(to))];
        await move(a);
        film.clicks.push([now(), a[0] * big, a[1] * big, "drag"]);
        await Promise.all([
          ask(
            ...["drag", ...a.map((v, i) => Math.round(v) + [X, Y][i])],
            ...b.map((v, i) => Math.round(v) + [X, Y][i]),
            long * 1000,
          ),
          move(b, long),
        ]);
        await wait(0.3);
      } else if (what === "set") {
        // The nth field counts from 0, for names with two of them.
        const [name, value, kind, nth] = rest;
        const target = { field: name, kind, nth };
        const box = await place(target);
        if (kind === "ComboBox") {
          await move(middle(box));
          await mark(box, name);
          film.clicks.push([now(), ...middle(box).map((v) => v * big), ""]);
          film.keys.push([now(), String(value), "text"]);
          await ask("combo", target.id, value);
        } else {
          await press(box, name);
          await ask("select", target.id);
          film.keys.push([now(), String(value), "text"]);
          await ask("type", target.id, value);
        }
        await wait(0.35);
      } else if (what === "press") {
        const target = { button: rest[0] };
        const box = await place(target);
        const one = (await parts()).find(
          ({ name, kind }) => kind === "Button" && name === rest[0],
        );
        await move(middle(box));
        await mark(box, rest[1] ?? rest[0]);
        film.clicks.push([now(), ...middle(box).map((v) => v * big), ""]);
        await ask("press", one.id);
        await wait(rest[2] ?? 1);
        await see();
      } else if (what === "play") {
        // Audacity writes what it is going to play, and then it plays it.
        const [long, from] = rest;
        const { Start, End } = selection();
        const file = `${out}-play${played.length}.wav`;
        const a = End > Start ? Start : (from ?? Start);
        if (End <= Start) tell(`SelectTime: Start=${a} End=${a + long}`);
        tell(`Export2: Filename="${file}" NumChannels=2`);
        if (fs.statSync(file).size < 1000) throw Error("Nothing to hear");
        if (End <= Start) tell(`SelectTime: Start=${a} End=${a}`);
        const box = [73, 134, 53, 50];
        await move(middle(box));
        await mark(box, "Play");
        film.clicks.push([now(), ...middle(box).map((v) => v * big), ""]);
        played.push({ file, at: now() + 0.12 });
        await ask("click", X + 100, Y + 159);
        await wait(0.2);
        await ask("mute");
        await wait(
          End > Start
            ? Math.max(End - Start + 0.4, trying ? 0 : long)
            : trying
              ? 0.5
              : long,
        );
        // A selection ends by itself. From the cursor, it would go on.
        if (End <= Start) await halt();
        await wait(0.4);
      } else if (what === "round") {
        // Plays a loop from `from` over its end, and then `more` seconds of its beginning.
        const [from, end, more] = rest;
        const [one, two] = [1, 2].map(
          (n) => `${out}-round${played.length}-${n}.wav`,
        );
        for (const [file, a, b] of [
          [one, from, end],
          [two, 0, more],
        ]) {
          tell(`SelectTime: Start=${a} End=${b}`);
          tell(`Export2: Filename="${file}" NumChannels=2`);
        }
        tell(`SelectTime: Start=${from} End=${from}`);
        const box = [73, 134, 53, 50];
        await press(box, "Play");
        const at = now() - 0.13;
        played.push({ file: one, at }, { file: two, at: at + end - from });
        await ask("mute");
        await wait(end - from + more);
        await halt();
        await wait(0.4);
      } else throw Error("Unknown step: " + what);
    };

    for (const name of sounds) tell(`Import2: Filename="${base}/in/${name}"`);
    if (sounds.length) {
      await wait(0.5);
      // All tracks and no time, so that Play begins at the cursor.
      tell("SelectAll:");
      tell("SelectTime: Start=0 End=0");
    }
    for (const op of before) await act(op);
    if (sounds.length || before.length) await see();
    if (trying) began = performance.now();
    else {
      await ask("film", out + ".raw.mkv");
      began = performance.now();
    }
    for (const op of steps) {
      try {
        await act(op);
        // No video may show a folder of the owner.
        const shown = [await front(), ...(await parts())];
        if (shown.some(({ name }) => /[\\/]Users[\\/]/i.test(name)))
          throw Error("A window shows a personal folder");
        untouched();
      } catch (error) {
        await ask("shot", out + "-fail.png").catch(() => {});
        throw Error(JSON.stringify(op) + "\n" + error.message);
      }
    }
    if (!trying) await wait(Math.max(0.5, readyAt - now()));
    const seconds = now();
    await ask("shot", out + "-last.png");
    if (!trying) await ask("cut");
    const models = resolve(here, "../../learning-content/audacity");
    for (const [name, from, to, channels = 1] of gives) {
      // What the learner exports lies in the work folder already.
      if (from === "exported") {
        fs.mkdirSync(models, { recursive: true });
        fs.copyFileSync(`${work}/${name}`, `${models}/${name}`);
        console.log(name, fs.statSync(`${work}/${name}`).size);
        continue;
      }
      tell("SelectAll:");
      if (to) tell(`SelectTime: Start=${from} End=${to}`);
      fs.mkdirSync(models, { recursive: true });
      tell(`Export2: Filename="${models}/${name}" NumChannels=${channels}`);
    }
    if (trying) fs.writeFileSync(zoomFile, JSON.stringify(zooms));
    else {
      const seen = { ...film, times, seconds };
      fs.writeFileSync(out + ".json", JSON.stringify(seen));
      // The names of the menus stand at the top right, where Audacity is empty.
      const drawn = overlay(seen).replace(
        ",3,16,0,1,110,0,190,1",
        ",3,16,0,9,0,70,150,1",
      );
      if (!drawn.includes(",9,0,70,150,1"))
        throw Error("No style for the menus");
      fs.writeFileSync(out + ".ass", drawn);
      fs.writeFileSync(out + ".lead", "0");
      execFileSync(
        "ffmpeg",
        [
          ...["-loglevel", "error", "-y", "-i", id + ".raw.mkv"],
          "-vf",
          `scale=1920:1080:flags=lanczos,tpad=stop_mode=clone:stop_duration=5,trim=0:${seconds},ass=${id}.ass`,
          ...["-c:v", "libx264", "-preset", "ultrafast", "-qp", "10"],
          ...["-pix_fmt", "yuv444p", id + ".mkv"],
        ],
        { stdio: "inherit", cwd: base + "/out" },
      );
      if (played.length)
        execFileSync("ffmpeg", [
          ...["-loglevel", "error", "-y"],
          ...played.flatMap(({ file }) => ["-i", file]),
          "-filter_complex",
          played
            .map(
              ({ at }, i) =>
                `[${i}]aresample=44100,adelay=${Math.round(at * 1000)}:all=1[a${i}];`,
            )
            .join("") +
            played.map((_, i) => `[a${i}]`).join("") +
            `amix=inputs=${played.length}:normalize=0,apad[all]`,
          ...["-map", "[all]", "-t", String(seconds), out + ".wav"],
        ]);
      finish({ id, engine: "audacity", out, steps, sound: played.length > 0 });
      photos("audacity", id, out, seen.pictures);
      fillSteps("audacity", id);
      for (const end of [".raw.mkv", ".mkv"]) fs.rmSync(out + end);
    }
    console.log(id, "ok", Math.round(seconds * 100) / 100);
  } finally {
    // Only the copy that was started here.
    audacity.kill();
    end();
    await wait(0.5);
  }
}
