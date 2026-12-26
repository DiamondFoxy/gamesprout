// Records the task videos made in Godot. Windows only.
//
//   node scripts/videos/godot/record.mjs [--try] <task id> …
//
// It opens the real editor in its own folder (GODOT_REC, with a copy of Godot
// that keeps its settings beside it), so the Godot of this computer and its
// projects are not used. The left upper part of the first screen is recorded.
// --try only works through the steps and keeps pictures of them.
import { execFileSync, spawn } from "node:child_process";
import * as fs from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { finish } from "../finish.mjs";

const here = import.meta.dirname;
const home = process.env.GODOT_REC ?? "C:/dev/gs-media/godot-rec";
const exe = join(home, "app/Godot_v4.8-stable_win64_console.exe");
const only = process.argv.includes("--try");
const ids = process.argv.slice(2).filter((id) => !id.startsWith("--"));
const lesson = async (id) =>
  (await import(pathToFileURL(resolve(here, `lessons/${id}.mjs`)))).default;
const until = async (test, seconds, what) => {
  for (let i = 0; i < seconds * 50; i++) {
    if (test()) return;
    await new Promise((done) => setTimeout(done, 20));
  }
  throw Error("Waited too long for " + what);
};

for (const id of ids) {
  const {
    start,
    files = {},
    settings = "",
    before = [],
    steps,
    makes = {},
    part = false,
  } = await lesson(id);
  // Godot remembers choices, so each video starts with fresh settings.
  const own = home + "/app/editor_data";
  fs.rmSync(own, { recursive: true, force: true });
  fs.mkdirSync(own);
  fs.writeFileSync(home + "/app/._sc_", "");
  fs.copyFileSync(
    join(here, "editor_settings.tres"),
    own + "/editor_settings-4.8.tres",
  );
  const project = `${home}/work/${id}`;
  const out = `${home}/out/${id}`;
  fs.mkdirSync(home + "/out", { recursive: true });
  for (const name of fs.readdirSync(home + "/out"))
    if (name.startsWith(id + ".") || name.startsWith(id + "-"))
      fs.rmSync(`${home}/out/${name}`);
  fs.rmSync(project, { recursive: true, force: true });
  // Starts empty, or with the project that another video ended with.
  if (start !== "empty") {
    fs.cpSync(`${home}/work/${start}`, project, { recursive: true });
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
  // Godot shows other folders in its file windows.
  execFileSync("attrib", ["+h", resolve(project, ".rec")]);
  fs.appendFileSync(project + "/project.godot", settings);
  for (const [name, text] of Object.entries(files))
    fs.writeFileSync(`${project}/${name}`, text);
  execFileSync(exe, ["--headless", "--path", project, "--import"], {
    stdio: "ignore",
  });
  fs.writeFileSync(
    out + ".in.json",
    JSON.stringify({ out, record: !only, before, steps }),
  );
  const editor = spawn(
    exe,
    ["-e", "--path", project, "--single-window", "--", `--rec=${out}.in.json`],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
  let problems = "";
  editor.stderr.on("data", (text) => (problems += text));
  let ended;
  const closed = new Promise((done) =>
    editor.on("exit", (code) => done((ended = code ?? 1))),
  );
  if (!only) {
    await until(
      () => fs.existsSync(out + ".ready") || ended !== undefined,
      60,
      "the editor",
    );
    const camera = spawn(
      "ffmpeg",
      [
        ...["-loglevel", "error", "-y", "-init_hw_device", "d3d11va"],
        ...[
          "-filter_complex",
          "ddagrab=framerate=30:draw_mouse=0:video_size=1920x1080,hwdownload,format=bgra",
        ],
        ...["-c:v", "libx264", "-preset", "ultrafast", "-qp", "12"],
        ...["-progress", "pipe:1", "-stats_period", "0.1", out + ".mkv"],
      ],
      { stdio: ["pipe", "pipe", "inherit"] },
    );
    let started = 0;
    camera.stdout.on("data", (text) => {
      const at = /out_time_us=(\d+)/.exec(text)?.[1];
      if (at > 0 && !started) started = Date.now() - at / 1000;
    });
    await until(() => started, 20, "the camera");
    const lead = (Date.now() - started) / 1000;
    fs.writeFileSync(out + ".go", "1");
    await closed;
    camera.stdin.write("q");
    await new Promise((done) => camera.on("exit", done));
    fs.writeFileSync(out + ".lead", String(lead));
  } else await closed;
  if (ended !== 0 || /REC FAIL|SCRIPT ERROR/.test(problems)) {
    console.error(problems.slice(0, 3000));
    throw Error(id + " failed");
  }
  for (const [name, text] of Object.entries(makes)) {
    const made = fs.readFileSync(`${project}/${name}`, "utf8");
    if (made.replaceAll("\r\n", "\n").trimEnd() !== text.trimEnd())
      throw Error(`${id}: ${name} is not as planned:\n${made}`);
  }
  // A part is put before the recording of another program.
  if (part) fs.writeFileSync(out + ".steps.json", JSON.stringify(steps));
  else if (!only) finish({ id, engine: "godot", out, steps });
  console.log(id, "ok", JSON.parse(fs.readFileSync(out + ".json")).seconds);
}
