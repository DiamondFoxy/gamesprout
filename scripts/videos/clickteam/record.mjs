// Records the task videos made in Clickteam Fusion. Windows only.
//
//   node scripts/videos/clickteam/record.mjs [--try] <task id> …
//
// It works with files of its own (CLICKTEAM_REC), and brings your settings back at the end.
// Each task begins with the file that the task before it has saved. --try works fast through
// the steps, and makes no video. --edit puts a video together again from what was filmed.
import * as fs from "node:fs";
import { resolve } from "node:path";
import { finish } from "../finish.mjs";
import { fillSteps, photos } from "../pictures.mjs";
import { edit } from "../unity/film.mjs";
import { openFusion, still } from "./fusion.mjs";
import { lessonTools } from "./tools.mjs";

const base = process.env.CLICKTEAM_REC ?? "C:/dev/gs-media/clickteam-rec";
const has = (name) => process.argv.includes(name);
const ids = process.argv.slice(2).filter((id) => !id.startsWith("--"));

async function lessonOf(id) {
  const [, course, task] = /^(.+?)-(\d+-s\d)$/.exec(id);
  const { name, tasks } = (await import(`./lessons/${course}.mjs`)).default;
  return { course, task, name, tasks, out: `${base}/out/${id}` };
}
function publish(id, out, seen) {
  const result = edit(out, seen, null);
  const times = result.cues.map(({ t }) => t);
  fs.writeFileSync(
    out + ".json",
    JSON.stringify({ seconds: result.seconds, times }),
  );
  fs.writeFileSync(out + ".lead", "0");
  finish({
    ...{ id, engine: "clickteam", out },
    steps: result.cues.map(({ en, ar, step }) => ["say", en, ar, step]),
  });
  photos("clickteam", id, out, result.pictures);
  fillSteps("clickteam", id);
  console.log(id, "ok", result.seconds, "s", times.length, "sentences");
}
async function again(id) {
  const { out } = await lessonOf(id);
  publish(id, out, JSON.parse(fs.readFileSync(out + ".seen.json", "utf8")));
}
async function record(id) {
  const { course, task, name, tasks, out } = await lessonOf(id);
  const names = Object.keys(tasks);
  const before = names[names.indexOf(task) - 1];
  const { steps, objects, rows } = tasks[task];
  for (const folder of ["out", "work", `states/${course}`])
    fs.mkdirSync(`${base}/${folder}`, { recursive: true });
  for (const file of fs.readdirSync(base + "/out"))
    if (file.startsWith(id + ".") || file.startsWith(id + "-"))
      fs.rmSync(`${base}/out/${file}`);
  const states = `${base}/states/${course}`;
  const file = `${base}/work/${name}.mfa`;
  for (const old of fs.readdirSync(base + "/work"))
    fs.rmSync(`${base}/work/${old}`, { recursive: true });
  if (before) fs.copyFileSync(`${states}/${before}.mfa`, file);
  // The folder that the lesson opens has the pictures and sounds of the course.
  const media = resolve(base, "work/pictures");
  fs.cpSync(
    resolve(
      import.meta.dirname,
      "../../learning-content/clickteam/clickteam-fusion-starter/pictures",
    ),
    media,
    { recursive: true },
  );
  const fusion = await openFusion({ base, file: before && file });
  Object.assign(fusion, { pictures: media, file: resolve(file) });
  let u;
  try {
    const first = await lessonTools({ fusion, out, record: false });
    await first.tidy(!before);
    u = await lessonTools({
      ...{ fusion, out, objects, rows: [...(rows ?? [])] },
      record: !has("--try"),
    });
    await steps(u);
    const seen = await u.end();
    still(fusion, out + "-end.png");
    if (!fs.existsSync(file)) throw Error("Nothing was saved");
    fs.copyFileSync(file, `${states}/${task}.mfa`);
    // The downloads of the course are exactly what Fusion has saved.
    if (!has("--try")) {
      const kept = resolve(
        import.meta.dirname,
        `../../learning-content/clickteam/${course}-steps/${task}`,
      );
      fs.mkdirSync(kept, { recursive: true });
      fs.copyFileSync(file, `${kept}/${name}.mfa`);
    }
    if (has("--try")) console.log(id, "ok", seen.cues.length, "sentences");
    else {
      fs.writeFileSync(out + ".seen.json", JSON.stringify(seen));
      publish(id, out, seen);
    }
  } catch (error) {
    await u?.fail().catch(() => 0);
    throw error;
  } finally {
    fusion.close();
  }
}

for (const id of ids)
  await (has("--edit") ? again : record)(id).catch((error) => {
    console.error(
      id,
      "FAILED:",
      error.stack.split("\n").slice(0, 8).join("\n"),
    );
    process.exitCode = 1;
  });
