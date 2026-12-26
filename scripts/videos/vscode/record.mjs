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
import { openCode } from "./screen.mjs";
import { fillSteps } from "./steps.mjs";

const here = import.meta.dirname;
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
const lessonOf = async (id) =>
  (await import(pathToFileURL(resolve(here, `lessons/${id}.mjs`)))).default;
const basic = {
  "chat.disableAIFeatures": true,
  "telemetry.telemetryLevel": "off",
  "update.mode": "none",
  "extensions.autoCheckUpdates": false,
  "extensions.autoUpdate": false,
  "workbench.startupEditor": "none",
  "workbench.secondarySideBar.defaultVisibility": "hidden",
  "security.workspace.trust.enabled": false,
  "window.dialogStyle": "custom",
  "files.simpleDialog.enable": true,
  "files.dialog.defaultPath": projects,
  "editor.stickyScroll.enabled": false,
  "editor.fontSize": 16,
  "terminal.integrated.fontSize": 16,
  // Drawn by the graphics card, the first lines are missing in the picture.
  "terminal.integrated.gpuAcceleration": "off",
  "terminal.integrated.defaultProfile.windows": "PowerShell",
  "terminal.integrated.profiles.windows": {
    PowerShell: { source: "PowerShell", args: ["-NoProfile", "-NoLogo"] },
  },
  // Letters are written one by one. VS Code would add its own to them.
  "editor.autoClosingBrackets": "never",
  "editor.autoClosingQuotes": "never",
  "editor.autoIndent": "none",
  "editor.quickSuggestions": { other: "off", comments: "off", strings: "off" },
  "editor.suggestOnTriggerCharacters": false,
  "editor.parameterHints.enabled": false,
  "editor.hover.enabled": "off",
  "workbench.hover.delay": 5000,
  "html.autoClosingTags": false,
  "git.openRepositoryInParentFolders": "never",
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
  fs.mkdirSync(home + "/data/User", { recursive: true });
  for (const path of ["Roaming", "Local"])
    fs.mkdirSync(`${home}/home/AppData/${path}`, { recursive: true });
  fs.writeFileSync(
    home + "/data/User/settings.json",
    JSON.stringify({ ...basic, ...settings }, null, 2),
  );
  const own = resolve(home, "home");
  fs.writeFileSync(
    own + "/.gitconfig",
    "[user]\n\tname = Your Name\n\temail = you@example.com\n[init]\n\tdefaultBranch = main\n[core]\n\tautocrlf = false\n",
  );
  const { SystemRoot, LOCALAPPDATA, ProgramFiles } = process.env;
  const env = {
    ...Object.fromEntries(
      Object.entries(process.env).filter(
        // Nothing personal, and nothing that changes how VS Code starts.
        ([key]) =>
          /^(SystemRoot|SystemDrive|windir|ComSpec|PATHEXT|ProgramFiles.*|ProgramData|ProgramW6432|CommonProgram.*|NUMBER_OF_PROCESSORS|PROCESSOR_.*|OS|DriverData|PSModulePath)$/i.test(
            key,
          ),
      ),
    ),
    Path: [
      SystemRoot + "\\System32",
      SystemRoot,
      SystemRoot + "\\System32\\WindowsPowerShell\\v1.0",
      ProgramFiles + "\\Git\\cmd",
      dirname(process.execPath),
      LOCALAPPDATA + "\\Programs\\Microsoft VS Code\\bin",
    ].join(";"),
    USERPROFILE: own,
    HOME: own,
    HOMEDRIVE: "C:",
    HOMEPATH: own.slice(2),
    APPDATA: own + "\\AppData\\Roaming",
    LOCALAPPDATA: own + "\\AppData\\Local",
    TEMP: own + "\\AppData\\Local",
    TMP: own + "\\AppData\\Local",
    USERNAME: "Player",
    GIT_CONFIG_GLOBAL: own + "\\.gitconfig",
    GIT_CONFIG_NOSYSTEM: "1",
  };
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
    const made = fs.readFileSync(`${project}/${file}`, "utf8");
    if (made.replaceAll("\r\n", "\n").trimEnd() !== text.trimEnd())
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
        own: true,
        steps: result.cues.map(({ en, ar, step }) => ["say", en, ar, step]),
      });
      photos(id, out, result.pictures);
      fillSteps(id);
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

/** The marked moments become the pictures of the written steps. */
function photos(id, out, pictures) {
  const folder = "public/learning/photo/vscode";
  const list = resolve(here, "pictures.json");
  fs.mkdirSync(folder, { recursive: true });
  for (const file of fs.readdirSync(folder))
    if (file.startsWith(id + "-")) fs.rmSync(`${folder}/${file}`);
  const all = fs.existsSync(list) ? JSON.parse(fs.readFileSync(list)) : {};
  all[id] = pictures.map(({ step, label, box, t, file }, i) => {
    const name = `${id}-${i + 1}`;
    execFileSync("ffmpeg", [
      ...["-loglevel", "error", "-y"],
      ...(file ? ["-i", file] : ["-ss", t.toFixed(2), "-i", out + ".mkv"]),
      ...["-frames:v", "1", "-vf", "scale=1280:-1"],
      ...["-q:v", "4", `${folder}/${name}.jpg`],
    ]);
    return { step, name, label, box: box.map(Math.round) };
  });
  fs.writeFileSync(
    list,
    JSON.stringify(
      Object.fromEntries(
        Object.entries(all).sort(([a], [b]) => (a < b ? -1 : 1)),
      ),
      null,
      2,
    ) + "\n",
  );
}
