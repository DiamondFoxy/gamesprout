// Records the task videos made in Visual Studio Code. Windows only.
//
//   node scripts/videos/vscode/record.mjs [--try] <task id> …
//
// It opens the real VS Code with settings, extensions and a home folder of its
// own (VSCODE_REC), so nobody's VS Code is changed or shown. The project of the
// lessons is made fresh in LESSON_PROJECTS for each video.
// --try only works through the steps and keeps a picture of the end.
import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { finish } from "../finish.mjs";
import { codeHome } from "./home.mjs";
import { openCode } from "./screen.mjs";
import { fillSteps, photos } from "../pictures.mjs";

const here = import.meta.dirname;
const { LOCALAPPDATA } = process.env;
const base = process.env.VSCODE_REC ?? "C:/dev/gs-media/vscode-rec";
const only = process.argv.includes("--try");
// Some can run side by side: --slot=2 uses other folders and another port.
const slot = /--slot=(\d)/.exec(process.argv.join(" "))?.[1] ?? "0";
const home = `${base}/slot${slot}`;
const projects =
  process.env.LESSON_PROJECTS ??
  (slot === "0" ? "C:/dev/Projects" : home + "/Projects");
/** Two recordings at once must not write the same list. */
async function alone(work) {
  const lock = base + "/lock";
  for (;;) {
    try {
      fs.mkdirSync(lock);
      break;
    } catch {
      await new Promise((done) => setTimeout(done, 300));
    }
  }
  try {
    work();
  } finally {
    fs.rmdirSync(lock);
  }
}
const ids = process.argv.slice(2).filter((id) => !id.startsWith("--"));
const clear = (path) =>
  fs.rmSync(path, { recursive: true, force: true, maxRetries: 20 });
/** A lesson has its own file, or its whole course has one with all tasks. */
const lessonOf = async (id) => {
  const own = resolve(here, `lessons/${id}.mjs`);
  const [, course, task] = id.match(/^(.*)-(\d+-s\d)$/);
  if (fs.existsSync(own)) return (await import(pathToFileURL(own))).default;
  const all = resolve(here, `lessons/${course}.mjs`);
  return (await import(pathToFileURL(all))).default[task];
};
for (const id of ids) {
  const {
    name = "star-game",
    open = true,
    files = {},
    settings = {},
    extensions = [],
    before,
    prepare,
    steps,
    makes = {},
    first,
  } = await lessonOf(id);
  const out = `${base}/out/${id}`;
  const project = `${projects}/${name}`;
  fs.mkdirSync(base + "/out", { recursive: true });
  for (const file of fs.readdirSync(base + "/out"))
    if (file.startsWith(id + ".") || file.startsWith(id + "-"))
      clear(`${base}/out/${file}`);
  for (const path of ["data", "ext", "home"]) clear(`${home}/${path}`);
  clear(project);
  // One lesson unpacks its ZIP here.
  clear(`${projects}/test`);
  fs.mkdirSync(project, { recursive: true });
  for (const [file, text] of Object.entries(files)) {
    fs.mkdirSync(dirname(`${project}/${file}`), { recursive: true });
    fs.writeFileSync(`${project}/${file}`, text);
  }
  const env = codeHome({ home, projects, settings });
  const git = (...args) =>
    execFileSync("git", args, { cwd: project, env, encoding: "utf8" });
  for (const extension of extensions)
    execFileSync(
      `"${LOCALAPPDATA}\\Programs\\Microsoft VS Code\\bin\\code.cmd"`,
      [
        ...["--install-extension", extension],
        ...["--user-data-dir", home + "/data", "--extensions-dir"],
        home + "/ext",
      ],
      { shell: true, stdio: "ignore", env },
    );
  prepare?.({ git, project });
  const v = await openCode({
    port: 19300 + Number(slot),
    home,
    folder: open && resolve(project),
    env,
    out,
    record: !only,
    before,
    welcome: settings["workbench.startupEditor"],
  });
  let result;
  try {
    v.git = git;
    v.project = project;
    await steps(v);
    result = await v.end();
  } catch (error) {
    await v.shot("fail").catch(() => 0);
    await v.close();
    throw Error(id + " failed", { cause: error });
  }
  for (const [file, text] of Object.entries(makes)) {
    if (typeof text !== "string") continue; // A picture or a film
    const made = fs.readFileSync(`${project}/${file}`, "utf8");
    // The templates of .NET begin with an invisible mark.
    const plain = made.replace(/^\uFEFF/, "").replaceAll("\r\n", "\n");
    if (plain.trimEnd() !== text.trimEnd())
      throw Error(`${id}: ${file} is not as planned:\n${made}`);
  }
  if (!only) {
    if (first) joinFirst(out, first, result);
    fs.writeFileSync(
      out + ".json",
      JSON.stringify({
        seconds: result.seconds,
        times: result.cues.map(({ t }) => t),
      }),
    );
    fs.writeFileSync(out + ".lead", "0");
    await alone(() => {
      finish({
        id,
        engine: "vscode",
        out,
        steps: result.cues.map(({ en, ar, step }) => ["say", en, ar, step]),
      });
      photos("vscode", id, out, result.pictures);
      fillSteps("vscode", id);
    });
  }
  console.log(id, "ok", result.seconds, "s", result.cues.length, "sentences");
}

/** Puts a part that another program recorded before this one. */
function joinFirst(out, { from, pictures }, result) {
  const part = `${process.env.GODOT_REC ?? "C:/dev/gs-media/godot-rec"}/out/${from}`;
  const read = (end) => JSON.parse(fs.readFileSync(part + end, "utf8"));
  const { seconds, times } = read(".json");
  const lead = Number(fs.readFileSync(part + ".lead", "utf8"));
  const said = read(".steps.json").filter(([what]) => what === "say");
  const whole = out + "-whole.mkv";
  execFileSync("ffmpeg", [
    ...["-loglevel", "error", "-y", "-ss", String(lead), "-t", String(seconds)],
    ...["-i", part + ".mkv", "-i", out + ".mkv", "-filter_complex"],
    "[0]fps=30,scale=out_range=tv:out_color_matrix=bt709,format=yuv444p,setsar=1[a];[1]fps=30,scale=out_range=tv:out_color_matrix=bt709,format=yuv444p,setsar=1[b];[a][b]concat",
    ...["-c:v", "libx264", "-preset", "ultrafast", "-qp", "12", whole],
  ]);
  fs.renameSync(whole, out + ".mkv");
  const later = (item) => ({
    ...item,
    t: Math.round((item.t + seconds) * 100) / 100,
  });
  result.cues = [
    ...said.map(([, en, ar, step], i) => ({ t: times[i], en, ar, step })),
    ...result.cues.map(later),
  ];
  result.pictures = [
    ...pictures.map(({ shot, ...item }) => ({
      ...item,
      file: `${part}-${shot}.jpg`,
    })),
    ...result.pictures.map(later),
  ];
  result.seconds = Math.round((result.seconds + seconds) * 100) / 100;
}
