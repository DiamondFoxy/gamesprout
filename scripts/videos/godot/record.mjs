// Records the task videos made in Godot. Windows only.
//
//   node scripts/videos/godot/record.mjs [--try] [--slot=1] <task id> …
//
// It opens the real editor in its own folder (GODOT_REC, with a copy of Godot
// that keeps its settings beside it), so the Godot of this computer and its
// projects are not used. The editor and the running game hand over their own
// pictures from windows beside all screens. So nothing else of the computer can
// be in a video, and the computer can be used meanwhile.
// --try only works through the steps and keeps pictures of them.
// --slot lets a second one run at the same time.
import { execFileSync, spawn } from "node:child_process";
import * as fs from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { film } from "../film.mjs";
import { finish } from "../finish.mjs";
import { fillSteps, photos } from "../pictures.mjs";
import { play } from "./outside.mjs";

const here = import.meta.dirname;
const base = process.env.GODOT_REC ?? "C:/dev/gs-media/godot-rec";
const slot = /--slot=(\d)/.exec(process.argv.join(" "))?.[1] ?? "0";
const name = "Godot_v4.8-stable_win64";
const only = process.argv.includes("--try");
const ids = process.argv.slice(2).filter((id) => !id.startsWith("--"));
// Each slot has its own Godot, because the settings lie beside the program.
const app = slot === "0" ? base + "/app" : `${base}/app${slot}`;
fs.mkdirSync(app, { recursive: true });
for (const file of [name + ".exe", name + "_console.exe"])
  if (!fs.existsSync(`${app}/${file}`))
    fs.linkSync(`${base}/app/${file}`, `${app}/${file}`);
const exe = join(app, name + "_console.exe");
/** One file for a task, or one for all tasks of a course. */
const lessonOf = async (id) => {
  const read = async (name) =>
    (await import(pathToFileURL(resolve(here, `lessons/${name}.mjs`)))).default;
  if (fs.existsSync(resolve(here, `lessons/${id}.mjs`))) return read(id);
  const [, course, task] = /^(.+?)-(\d+-s\d)$/.exec(id);
  return (await read(course))[task];
};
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
/** The pictures that a program kept, by their time. */
function framesOf(folder, kind) {
  return fs
    .readdirSync(folder)
    .filter((file) => file.startsWith(kind + "-"))
    .map((file) => ({
      t: Number(file.slice(2, -4)),
      file: `${folder}/${file}`,
    }))
    .filter(({ file }) => {
      // The last picture of a game that was stopped can be cut off.
      const end = Buffer.alloc(2);
      const handle = fs.openSync(file);
      const { size } = fs.fstatSync(handle);
      if (size > 2) fs.readSync(handle, end, 0, 2, size - 2);
      fs.closeSync(handle);
      return end.toString("hex") === "ffd9";
    })
    .sort((a, b) => a.t - b.t);
}
/**
 * Puts what each run of the game played at its time, in one file. A number for
 * `sound` makes it quieter, for games that are too loud on purpose.
 */
function soundtrack(folder, { began, seconds, out, sound }) {
  const played = fs
    .readdirSync(folder)
    .map((file) => ({ file, found: /^a-([\d.]+)-(\d+)\.pcm$/.exec(file) }))
    .filter(({ found }) => found)
    .map(({ file, found }) => ({
      ...{ file, rate: found[2] },
      late: Math.round((Number(found[1]) - began) * 1000),
    }));
  if (!played.length) throw Error("The game played no sound.");
  execFileSync(
    "ffmpeg",
    [
      ...["-loglevel", "error", "-y"],
      ...played.flatMap(({ file, rate }) => [
        ...["-f", "s16le", "-ar", rate, "-ac", "2"],
        ...["-i", `${folder}/${file}`],
      ]),
      "-filter_complex",
      played
        .map(({ late }, i) => `[${i}]adelay=${Math.max(0, late)}:all=1[a${i}];`)
        .join("") +
        played.map((_, i) => `[a${i}]`).join("") +
        `amix=inputs=${played.length}:normalize=0,volume=${Number(sound)},apad[all]`,
      ...["-map", "[all]", "-t", String(seconds), out + ".wav"],
    ],
    { stdio: "inherit" },
  );
}
/** Each run of the game is a window on top of the editor. */
function runs(frames, place, title = "Game window") {
  const list = [];
  for (const frame of frames) {
    const run = list.at(-1);
    if (run && frame.t - run.frames.at(-1).t < 1) run.frames.push(frame);
    else list.push({ frames: [frame] });
  }
  return list
    .filter(({ frames }) => frames.length > 2)
    .map(({ frames }) => ({
      frames,
      from: frames[0].t,
      to: frames.at(-1).t + 0.05,
      place,
      title,
    }));
}

for (const id of ids) {
  const {
    start = "empty",
    files = {},
    settings = "",
    before = [],
    steps,
    makes = {},
    part = false,
    engine = "godot",
    place = [480, 270, 960, 540],
    renderer = "gl_compatibility",
    has = {},
    sound = false,
    windows = 1,
    templates = false,
  } = await lessonOf(id);
  // Godot remembers choices, so each video starts with fresh settings.
  const own = app + "/editor_data";
  fs.rmSync(own, { recursive: true, force: true });
  fs.mkdirSync(own);
  fs.writeFileSync(app + "/._sc_", "");
  fs.writeFileSync(
    own + "/editor_settings-4.8.tres",
    fs.readFileSync(join(here, "editor_settings.tres"), "utf8").trimEnd() +
      // Two editors at once must not listen at the same place.
      `\nnetwork/debug/remote_port = ${6100 + Number(slot)}` +
      `\nnetwork/language_server/remote_port = ${6200 + Number(slot)}` +
      `\nnetwork/debug_adapter/remote_port = ${6300 + Number(slot)}\n`,
  );
  // What Godot needs to export a game. It was downloaded once.
  if (templates)
    fs.cpSync(
      base + "/templates/4.8.stable",
      own + "/export_templates/4.8.stable",
      { recursive: true },
    );
  const project = `${base}/work/${id}`;
  const out = `${base}/out/${id}`;
  fs.mkdirSync(base + "/out", { recursive: true });
  for (const file of fs.readdirSync(base + "/out"))
    if (file.startsWith(id + ".") || file.startsWith(id + "-"))
      fs.rmSync(`${base}/out/${file}`, { recursive: true, force: true });
  fs.rmSync(project, { recursive: true, force: true });
  // Starts empty, or with the project that another video ended with.
  if (start !== "empty") {
    fs.cpSync(`${base}/work/${start}`, project, { recursive: true });
    fs.rmSync(project + "/.godot/editor", { recursive: true, force: true });
    fs.rmSync(project + "/.rec", { recursive: true, force: true });
  } else {
    fs.mkdirSync(project, { recursive: true });
    for (const file of ["project.godot", "icon.svg"])
      fs.copyFileSync(join(here, file), `${project}/${file}`);
  }
  fs.mkdirSync(project + "/.rec");
  for (const file of ["plugin.cfg", "rec.gd", "game.gd"])
    fs.copyFileSync(join(here, file), `${project}/.rec/${file}`);
  if (!only) {
    fs.mkdirSync(out + "-frames");
    fs.writeFileSync(project + "/.rec/film.txt", out + "-frames");
    if (sound) fs.writeFileSync(project + "/.rec/sound.txt", "");
  }
  // Godot shows other folders in its file windows.
  execFileSync("attrib", ["+h", resolve(project, ".rec")]);
  fs.writeFileSync(
    project + "/project.godot",
    fs
      .readFileSync(project + "/project.godot", "utf8")
      .replace("gl_compatibility", renderer) +
      // The editor and the game would write the same files, and show errors.
      "\n[rendering]\n\nshader_compiler/shader_cache/enabled=false\n" +
      // The window of the game must not take the keys that somebody types meanwhile.
      "\n[display]\n\nwindow/size/no_focus=true\n" +
      // Mixes in the usual time, but nothing comes out of the speakers.
      '\n[audio]\n\ndriver/driver="Dummy"\n' +
      settings,
  );
  for (const [file, text] of Object.entries(files))
    fs.writeFileSync(`${project}/${file}`, text);
  execFileSync(exe, ["--headless", "--path", project, "--import"], {
    stdio: "ignore",
  });
  // Godot keeps the number of windows for each project here.
  if (windows === 2) {
    fs.mkdirSync(project + "/.godot/editor", { recursive: true });
    const none = `{\n"arguments": "",\n"features": "",\n"override_args": false,\n"override_features": false\n}`;
    fs.writeFileSync(
      project + "/.godot/editor/project_metadata.cfg",
      `[debug_options]\n\nmultiple_instances_enabled=true\nrun_instances_config=[${none}, ${none}]\nrun_instance_count=2.0\n`,
    );
  }
  fs.writeFileSync(
    out + ".in.json",
    JSON.stringify({ out, record: !only, before, steps }),
  );
  // The game saves in a folder of its own, not in the one of this account.
  const home = resolve(app, "home");
  fs.rmSync(home, { recursive: true, force: true });
  fs.mkdirSync(home);
  const editor = spawn(
    exe,
    [
      ...["-e", "--path", project, "--single-window"],
      ...["--audio-driver", "Dummy"],
      ...["--position", "12000,100", "--", `--rec=${out}.in.json`],
    ],
    {
      stdio: ["ignore", "ignore", "pipe"],
      env: { ...process.env, APPDATA: home },
    },
  );
  let problems = "";
  editor.stderr.on("data", (text) => (problems += text));
  const outside = play({ project, home, out, base, film: !only });
  const ended = await new Promise((done) => editor.on("exit", done));
  await outside.end();
  if (ended !== 0 || /REC FAIL|SCRIPT ERROR/.test(problems)) {
    const lines = problems.split("\n");
    const found = lines.filter((line) => /REC FAIL|SCRIPT ERROR/.test(line));
    console.error(ended, [...found, ...lines].join("\n").slice(0, 3000));
    throw Error(id + " failed");
  }
  for (const [file, text] of Object.entries(makes)) {
    const made = fs.readFileSync(`${project}/${file}`, "utf8");
    if (made.replaceAll("\r\n", "\n").trimEnd() !== text.trimEnd())
      throw Error(`${id}: ${file} is not as planned:\n${made}`);
  }
  // Scenes get numbers from Godot, so only their important lines are compared.
  for (const [file, wanted] of Object.entries(has)) {
    const made = fs.readFileSync(`${project}/${file}`, "utf8");
    const lost = wanted.filter((text) => !made.includes(text));
    if (lost.length)
      throw Error(`${id}: ${file} lacks ${lost.join(" | ")}\n${made}`);
  }
  const { seconds, began, pictures } = JSON.parse(
    fs.readFileSync(out + ".json", "utf8"),
  );
  if (!only) {
    fs.writeFileSync(out + ".lead", "0");
    const folder = out + "-frames";
    const parts =
      windows === 1
        ? runs(framesOf(folder, "g"), place)
        : [
            ...runs(framesOf(folder, "g"), [24, 440, 924, 520], "First window"),
            ...runs(
              framesOf(folder, "h"),
              [972, 440, 924, 520],
              "Second window",
            ),
          ].sort((a, b) => a.to - b.to);
    // The game as it was just before it was closed the last time.
    const shows = parts.length ? parts.at(-1).to - began - 0.5 : undefined;
    if (sound) soundtrack(folder, { began, seconds, out, sound });
    film({
      frames: framesOf(folder, "e"),
      parts,
      ...{ began, seconds, out },
    });
    // A part is put before the recording of another program.
    if (part) fs.writeFileSync(out + ".steps.json", JSON.stringify(steps));
    else
      await alone(() => {
        finish({ id, engine, out, steps, shows, sound: !!sound });
        if (pictures.length) {
          photos(engine, id, out, pictures);
          fillSteps(engine, id);
        }
      });
    if (!part) fs.rmSync(out + ".mkv");
    if (!part && sound) fs.rmSync(out + ".wav");
  }
  console.log(id, "ok", seconds);
}
