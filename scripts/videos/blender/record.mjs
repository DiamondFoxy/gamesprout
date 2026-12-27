// Records the task videos made in Blender. Windows only.
//
//   node scripts/videos/blender/record.mjs [--try] [--slot=1] <task id> …
//
// It opens the real Blender with factory settings and a settings folder of its own
// (BLENDER_REC), behind all other windows, and films only that window. Blender gets
// its own simulated events, so the mouse and the keyboard stay free. The pointer and
// the pressed keys are drawn into the video afterwards.
// --try only works through the steps and keeps pictures of them. --look also films
// them, but leaves the app as it is.
import { execFileSync, spawn } from "node:child_process";
import * as fs from "node:fs";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";
import { finish } from "../finish.mjs";
import { fillSteps, photos } from "../pictures.mjs";
import { overlay } from "./overlay.mjs";

const here = import.meta.dirname;
const base = process.env.BLENDER_REC ?? "C:/dev/gs-media/blender-rec";
const exe =
  process.env.BLENDER_EXE ??
  "E:/SteamLibrary/steamapps/common/Blender/blender.exe";
const slot = /--slot=(\d)/.exec(process.argv.join(" "))?.[1] ?? "0";
const only = process.argv.includes("--try");
const look = process.argv.includes("--look");
const ids = process.argv.slice(2).filter((id) => !id.startsWith("--"));

/** The windows of a program, from the helper of the Roblox recorder. */
async function windowOf(pid) {
  const shell = spawn(
    "powershell",
    ["-NoProfile", "-File", resolve(here, "../roblox/studio.ps1")],
    { stdio: ["pipe", "pipe", "inherit"] },
  );
  const lines = createInterface({ input: shell.stdout })[
    Symbol.asyncIterator
  ]();
  try {
    for (let i = 0; i < 60; i++) {
      shell.stdin.write(`windows ${pid}\n`);
      for (;;) {
        const { value } = await lines.next();
        if (value === ".") break;
        const [window, , , w, h, title] = value.split("|");
        if (w > 1900 && title.includes("Blender")) return { window, w, h };
      }
      await new Promise((done) => setTimeout(done, 100));
    }
  } finally {
    shell.stdin.end();
  }
  throw Error("Blender did not open a window");
}
/** Two recordings at once must not write the same list. */
async function alone(work) {
  for (;;) {
    try {
      fs.mkdirSync(base + "/lock");
      break;
    } catch {
      await new Promise((done) => setTimeout(done, 300));
    }
  }
  try {
    work();
  } finally {
    fs.rmdirSync(base + "/lock");
  }
}

/** Blender writes the folder of its file into a picture, as a text. */
function withoutTexts(png) {
  const kept = [png.subarray(0, 8)];
  for (let at = 8; at < png.length;) {
    const end = at + 12 + png.readUInt32BE(at);
    if (!/^[tiz](EX|TX)t$/.test(png.toString("latin1", at + 4, at + 8)))
      kept.push(png.subarray(at, end));
    at = end;
  }
  return Buffer.concat(kept);
}

for (const id of ids) {
  const [, course, task] = /^(.+?)-(\d+-s\d)$/.exec(id);
  // Courses can share a folder, so the files of one can begin with a letter.
  const {
    default: lessons,
    prefix = "",
    folder = "characters",
    name = "pip",
  } = await import(pathToFileURL(resolve(here, `lessons/${course}.mjs`)));
  const lesson = lessons[task];
  const models = resolve("scripts/learning-content", folder);
  const {
    start,
    before = [],
    steps,
    checks = [],
    save = true,
    gives = [],
  } = lesson;
  const out = `${base}/out/${id}`;
  fs.mkdirSync(base + "/out", { recursive: true });
  for (const file of fs.readdirSync(base + "/out"))
    if (file.startsWith(id + ".") || file.startsWith(id + "-"))
      fs.rmSync(`${base}/out/${file}`, { recursive: true });
  const home = resolve(base, "home" + slot);
  fs.rmSync(home, { recursive: true, force: true });
  for (const folder of ["user", "temp"])
    fs.mkdirSync(join(home, folder), { recursive: true });
  const made = out + ".blend";
  // Works on a copy, because Blender writes exports beside the open file.
  const work = `${base}/work/${id}`;
  fs.rmSync(work, { recursive: true, force: true });
  fs.mkdirSync(work, { recursive: true });
  if (start)
    fs.copyFileSync(`${models}/${start}.blend`, `${work}/${name}.blend`);
  fs.writeFileSync(
    out + ".in.json",
    JSON.stringify({
      ...{ out, trying: only, before, steps, checks },
      save: save && made,
    }),
  );
  const blender = spawn(
    exe,
    [
      ...["--factory-startup", "--enable-event-simulate", "--no-window-focus"],
      ...["--window-geometry", "100", "100", "1920", "1080"],
      ...["--python-exit-code", "4"],
      ...(start ? [`${work}/${name}.blend`] : []),
      ...["--python", join(here, "look.py")],
      ...["--python", join(here, "rec.py"), "--", out + ".in.json"],
    ],
    {
      stdio: ["ignore", "pipe", "pipe"],
      env: {
        ...process.env,
        BLENDER_USER_RESOURCES: join(home, "user"),
        TEMP: join(home, "temp"),
        TMP: join(home, "temp"),
      },
    },
  );
  let said = "";
  for (const stream of [blender.stdout, blender.stderr])
    stream.on("data", (text) => (said += text));
  const ended = new Promise((done) => blender.on("exit", done));
  let film;
  if (!only) {
    const { window, w, h } = await windowOf(blender.pid);
    // The frame of the window is at the left, right and bottom, its title on top.
    const edge = Math.round((w - 1920) / 2);
    film = spawn(
      "ffmpeg",
      [
        ...["-loglevel", "error", "-y", "-f", "lavfi", "-i"],
        `gfxcapture=hwnd=${window}:capture_cursor=0:max_framerate=30`,
        "-vf",
        `hwdownload,format=bgra,crop=1920:1080:${edge}:${h - 1080 - edge},setpts=RTCTIME/(TB*1000000)`,
        ...["-fps_mode", "vfr", "-copyts", "-c:v", "libx264"],
        ...["-preset", "ultrafast", "-qp", "8", "-pix_fmt", "yuv444p"],
        out + ".raw.mkv",
      ],
      { stdio: ["pipe", "ignore", "inherit"] },
    );
  }
  const code = await ended;
  if (film) {
    film.stdin.on("error", () => {});
    film.stdin.write("q");
    await new Promise((done) =>
      film.exitCode === null ? film.on("exit", done) : done(),
    );
  }
  for (const line of said.split(/\r?\n/))
    if (/^PY|Error|Exception|FAIL|Traceback|^ {2}File/.test(line))
      console.log(line);
  if (code !== 0) throw Error(id + " failed");
  // The next task goes on with this file, also in a try.
  if (save) {
    // Blender files remember folders of this computer.
    execFileSync(
      exe,
      [
        ...["--background", "--factory-startup"],
        ...["--python", join(here, "clean.py"), "--", made],
      ],
      { stdio: "ignore" },
    );
    fs.copyFileSync(made, `${models}/${prefix}${task}.blend`);
  }
  for (const file of gives) {
    const bytes = fs.readFileSync(`${work}/${file}`);
    fs.writeFileSync(
      `${models}/${file}`,
      file.endsWith(".png") ? withoutTexts(bytes) : bytes,
    );
  }
  const seen = JSON.parse(fs.readFileSync(out + ".json", "utf8"));
  if (!only) {
    fs.writeFileSync(out + ".ass", overlay(seen));
    fs.writeFileSync(out + ".lead", "0");
    execFileSync(
      "ffmpeg",
      [
        ...["-loglevel", "error", "-y", "-copyts", "-i", id + ".raw.mkv"],
        "-vf",
        // Blender hands over a picture only when something changes.
        `setpts=PTS-${seen.began}/TB,fps=30:start_time=0,tpad=stop_mode=clone:stop_duration=60,trim=0:${seen.seconds},ass=${id}.ass`,
        ...["-c:v", "libx264"],
        ...["-preset", "ultrafast", "-qp", "10", "-pix_fmt", "yuv444p"],
        id + ".mkv",
      ],
      { stdio: "inherit", cwd: base + "/out" },
    );
    if (look) {
      console.log(id, "filmed", seen.seconds);
      continue;
    }
    await alone(() => {
      finish({ id, engine: "blender", out, steps });
      photos("blender", id, out, seen.pictures);
      fillSteps("blender", id);
    });
    fs.rmSync(out + ".raw.mkv");
    fs.rmSync(out + ".mkv");
  }
  console.log(id, "ok", seen.seconds);
}
