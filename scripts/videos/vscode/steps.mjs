// Gives every step without a marked picture one from the end of its part of the
// video. The recorder does this after each video. By hand, for all of them:
//
//   node scripts/videos/vscode/steps.mjs
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const list = new URL("pictures.json", import.meta.url);
const folder = "public/learning/photo/vscode";

export function fillSteps(id) {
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

if (import.meta.url === `file:///${process.argv[1].replaceAll("\\", "/")}`)
  for (const id of Object.keys(JSON.parse(readFileSync(list, "utf8"))))
    if (existsSync(`public/learning/tasks/${id}.mp4`)) fillSteps(id);
