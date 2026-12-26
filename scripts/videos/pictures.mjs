// The pictures of the written steps come from the task videos. They are listed in
// scripts/videos/<program>/pictures.json. A box is in pixels of 1280 x 720.
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";

const listOf = (engine) => new URL(engine + "/pictures.json", import.meta.url);
const folderOf = (engine) => "public/learning/photo/" + engine;

/** The marked moments become the pictures of the written steps. */
export function photos(engine, id, out, pictures) {
  const folder = folderOf(engine);
  const list = listOf(engine);
  mkdirSync(folder, { recursive: true });
  for (const file of readdirSync(folder))
    if (file.startsWith(id + "-")) rmSync(`${folder}/${file}`);
  const all = existsSync(list) ? JSON.parse(readFileSync(list, "utf8")) : {};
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
  writeFileSync(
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

/** Gives a step without a mark a picture from the end of its part of the video. */
export function fillSteps(engine, id) {
  const list = listOf(engine);
  const folder = folderOf(engine);
  const all = JSON.parse(readFileSync(list, "utf8"));
  const video = `public/learning/tasks/${id}`;
  const cues = [
    ...readFileSync(video + ".en.vtt", "utf8").matchAll(
      /(?:step (\d+)\r?\n)?(\d+):(\d+):([\d.]+) --> (\d+):(\d+):([\d.]+)\r?\n(.+)/g,
    ),
  ].map(([, step, ...rest]) => {
    const [a, b, c, d, e, f] = rest.map(Number);
    return {
      step: Number(step),
      text: rest[6],
      from: a * 3600 + b * 60 + c,
      to: d * 3600 + e * 60 + f,
    };
  });
  const starts = cues.filter(({ step }) => step);
  const marked = all[id].filter(({ box }) => box);
  const plain = [];
  starts.forEach(({ step }, i) => {
    if (marked.some((item) => item.step === step)) return;
    const end = starts[i + 1]?.from ?? cues.at(-1).to;
    const name = `${id}-step${step}`;
    execFileSync("ffmpeg", [
      ...["-loglevel", "error", "-y", "-ss", (end - 0.4).toFixed(2)],
      ...["-i", video + ".mp4", "-frames:v", "1", "-vf", "scale=1280:-1"],
      ...["-q:v", "4", `${folder}/${name}.jpg`],
    ]);
    // The last sentence of the step tells what is in the picture.
    const said = cues.findLast(({ from }) => from < end - 0.4);
    plain.push({ step, name, caption: said.text });
  });
  all[id] = [...marked, ...plain];
  writeFileSync(list, JSON.stringify(all, null, 2) + "\n");
}
