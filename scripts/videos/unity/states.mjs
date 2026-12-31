// Takes the projects that the recordings have made into the source code: for each task only
// the files that are new, different or gone since the task before it.
//   node scripts/videos/unity/states.mjs <course>
import * as fs from "node:fs";
import { dirname, resolve } from "node:path";

const course = process.argv[2];
const base = process.env.UNITY_REC ?? "C:/dev/gs-media/unity-rec";
const content = resolve(import.meta.dirname, "../../learning-content/unity");
const { tasks } = (await import(`./lessons/${course}.mjs`)).default;
const list = (folder) =>
  fs
    .readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((item) => item.isFile())
    .map((item) =>
      `${item.parentPath}/${item.name}`
        .replaceAll("\\", "/")
        .slice(folder.length + 1),
    )
    .sort();

const to = `${content}/${course}-steps`;
fs.rmSync(to, { recursive: true, force: true });
let before = `${content}/${course}`.replaceAll("\\", "/");
for (const task of Object.keys(tasks)) {
  const now = `${base}/states/${course}/${task}`;
  const files = list(now);
  const gone = list(before).filter((file) => !files.includes(file));
  let count = 0;
  for (const file of files) {
    const old = `${before}/${file}`;
    const fresh = fs.readFileSync(`${now}/${file}`);
    if (fs.existsSync(old) && fs.readFileSync(old).equals(fresh)) continue;
    fs.mkdirSync(dirname(`${to}/${task}/${file}`), { recursive: true });
    fs.writeFileSync(`${to}/${task}/${file}`, fresh);
    count++;
  }
  if (gone.length)
    fs.writeFileSync(`${to}/${task}/gone.txt`, gone.join("\n") + "\n");
  console.log(task, count, "files,", gone.length, "gone");
  before = now;
}
