// Records the task videos made in Unity. Windows only.
//
//   node scripts/videos/unity/record.mjs [--try] <task id> …
//
// It works in a project of its own (UNITY_REC), never in another one. Each task begins
// with the project that the task before it has made. Scripts are written in Visual Studio
// Code. --try works fast through the steps, and keeps pictures instead of a video.
// --edit puts a video together again from what was filmed before.
import * as fs from "node:fs";
import { resolve } from "node:path";
import { finish } from "../finish.mjs";
import { fillSteps, photos } from "../pictures.mjs";
import { codeHome } from "../vscode/home.mjs";
import { openCode } from "../vscode/screen.mjs";
import { writer } from "../vscode/writer.mjs";
import { edit } from "./film.mjs";
import { lessonTools } from "./tools.mjs";
import { ask, openUnity, still, stopUnity } from "./unity.mjs";

const here = import.meta.dirname;
const base = process.env.UNITY_REC ?? "C:/dev/gs-media/unity-rec";
const only = process.argv.includes("--try");
const ids = process.argv.slice(2).filter((id) => !id.startsWith("--"));
const clear = (path) =>
  fs.rmSync(path, { recursive: true, force: true, maxRetries: 20 });
const copy = (from, to) => fs.cpSync(from, to, { recursive: true });

/** The helper lies beside the project, so it is not in the way of the lesson. */
export function prepare(project, start, scene) {
  fs.mkdirSync(project + "/Packages", { recursive: true });
  // In Temp are copies of scenes that Unity would ask about.
  for (const name of ["Assets", "ProjectSettings", "UserSettings", "Temp"])
    clear(`${project}/${name}`);
  copy(start, project);
  const folder = `${base}/rec`;
  fs.mkdirSync(folder + "/Editor", { recursive: true });
  const files = {
    "package.json":
      '{ "name": "com.gamesprout.rec", "version": "1.0.0", "displayName": "Recorder", "hideInEditor": true }',
    "Editor/GameSproutRec.asmdef":
      '{ "name": "GameSproutRec", "references": ["Unity.InputSystem"], "includePlatforms": ["Editor"] }',
    "Editor/Rec.cs": fs.readFileSync(resolve(here, "Rec.cs"), "utf8"),
  };
  for (const [name, text] of Object.entries(files)) {
    const file = `${folder}/${name}`;
    if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== text)
      fs.writeFileSync(file, text);
  }
  const list = `${project}/Packages/manifest.json`;
  const manifest = JSON.parse(fs.readFileSync(list, "utf8"));
  manifest.dependencies["com.gamesprout.rec"] = "file:" + folder;
  fs.writeFileSync(list, JSON.stringify(manifest, null, 2));
  fs.mkdirSync(project + "/Library", { recursive: true });
  fs.writeFileSync(
    project + "/Library/LastSceneManagerSetup.txt",
    `sceneSetups:\n- path: ${scene}\n  isLoaded: 1\n  isActive: 1\n  isSubScene: 0\n`,
  );
}
/** What belongs to a project, without the things that Unity makes by itself */
function keep(project, to) {
  clear(to);
  for (const name of ["Assets", "ProjectSettings"])
    copy(`${project}/${name}`, `${to}/${name}`);
  const manifest = JSON.parse(
    fs.readFileSync(`${project}/Packages/manifest.json`, "utf8"),
  );
  delete manifest.dependencies["com.gamesprout.rec"];
  fs.mkdirSync(to + "/Packages", { recursive: true });
  fs.writeFileSync(
    to + "/Packages/manifest.json",
    JSON.stringify(manifest, null, 2) + "\n",
  );
}

/** Puts the video together, with its subtitles and pictures. */
function publish(id, out, seen, shows) {
  const result = edit(out, seen);
  fs.writeFileSync(
    out + ".json",
    JSON.stringify({
      seconds: result.seconds,
      times: result.cues.map(({ t }) => t),
    }),
  );
  fs.writeFileSync(out + ".lead", "0");
  finish({
    ...{ id, engine: "unity", out },
    steps: result.cues.map(({ en, ar, step }) => ["say", en, ar, step]),
    shows: shows && result.seconds - shows,
  });
  photos("unity", id, out, result.pictures);
  fillSteps("unity", id);
  console.log(id, "ok", result.seconds, "s", seen.cues.length, "sentences");
}
/** Puts a video together again from what was filmed, without Unity. */
async function again(id) {
  const [, course, task] = /^(.+?)-(\d+-s\d)$/.exec(id);
  const { tasks } = (await import(`./lessons/${course}.mjs`)).default;
  const out = `${base}/out/${id}`;
  const seen = JSON.parse(fs.readFileSync(out + ".seen.json", "utf8"));
  publish(id, out, seen, tasks[task].shows);
}

async function record(id) {
  const [, course, task] = /^(.+?)-(\d+-s\d)$/.exec(id);
  const { name, scene, tasks } = (await import(`./lessons/${course}.mjs`))
    .default;
  const names = Object.keys(tasks);
  const before = names[names.indexOf(task) - 1];
  const { steps, makes = {}, open } = tasks[task];
  const out = `${base}/out/${id}`;
  // One from a recording that failed would hold its files.
  stopUnity();
  fs.mkdirSync(base + "/out", { recursive: true });
  for (const file of fs.readdirSync(base + "/out"))
    if (file.startsWith(id + ".") || file.startsWith(id + "-"))
      clear(`${base}/out/${file}`);
  const states = `${base}/states/${course}`;
  const project = `${base}/Projects/${name}`;
  const start = before
    ? `${states}/${before}`
    : resolve(here, `../../learning-content/unity/${course}`);
  if (!fs.existsSync(start)) throw Error(`First make ${course}-${before}`);
  prepare(project, start, open ?? scene);
  // The first time, Unity reads all its packages.
  const wait = fs.existsSync(project + "/Library/ArtifactDB") ? 60 : 200;
  const unity = await openUnity({ project, log: `${out}.log`, wait });
  let u;
  try {
    await ask("errors");
    u = lessonTools({
      ...{ unity, project, out, record: !only },
      openCode: async () => {
        const home = `${base}/code`;
        const folder = resolve(project, "Assets/Scripts");
        fs.mkdirSync(folder, { recursive: true });
        for (const path of ["data", "ext", "home"]) clear(`${home}/${path}`);
        const env = codeHome({
          home,
          projects: folder,
          settings: {
            "files.exclude": { "**/*.meta": true },
            "editor.minimap.enabled": false,
            "extensions.ignoreRecommendations": true,
          },
        });
        const v = await openCode({
          ...{ port: 19390, home, folder, env, out: out + "-code" },
          record: !only,
        });
        const files = Object.fromEntries(
          fs
            .readdirSync(folder)
            .filter((file) => file.endsWith(".cs"))
            .map((file) => [
              file,
              fs
                .readFileSync(`${folder}/${file}`, "utf8")
                .replace(/^\uFEFF/, "")
                .replaceAll("\r\n", "\n"),
            ]),
        );
        const { began } = v;
        return {
          v,
          t: writer(v, files),
          close: async () => ({
            ...(only ? await v.close() : await v.end()),
            ...{ began, file: `${out}-code.mkv` },
          }),
        };
      },
    });
    await steps(u);
    const front = Number(await ask("behind"));
    if (front) console.log(id, "went back behind the other windows:", front);
    const errors = await ask("errors");
    if (errors) throw Error("The Console has errors:\n" + errors);
    const seen = await u.end();
    for (const [file, text] of Object.entries(makes)) {
      const made = fs
        .readFileSync(`${project}/${file}`, "utf8")
        .replace(/^\uFEFF/, "")
        .replaceAll("\r\n", "\n");
      if (made.trimEnd() !== text.trimEnd())
        throw Error(`${file} is not as planned:\n${made}`);
    }
    still(unity.main, out + "-end.png");
    await ask("call", "UnityEditor.AssetDatabase.SaveAssets");
    keep(project, `${states}/${task}`);
    if (only) {
      console.log(id, "ok", seen.cues.length, "sentences");
      return;
    }
    publish(id, out, seen, tasks[task].shows);
  } catch (error) {
    await u?.fail().catch(() => 0);
    throw error;
  } finally {
    await unity.close();
  }
}

for (const id of import.meta.url.endsWith("?dev") ? [] : ids)
  await (process.argv.includes("--edit") ? again : record)(id).catch(
    (error) => {
      console.error(
        id,
        "FAILED:",
        error.stack.split("\n").slice(0, 6).join("\n"),
      );
      process.exitCode = 1;
    },
  );
