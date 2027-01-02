// Makes smaller copies of the videos and pictures of the lessons for the packages, because
// GitHub takes no file above 2 GB. The originals in public stay as they are.
// Usage: node scripts/shrink-media.mjs <part> <parts> <output folder>. Needs ffmpeg.
import { execFile } from "node:child_process";
import {
  copyFileSync,
  globSync,
  mkdirSync,
  renameSync,
  rmSync,
  statSync,
} from "node:fs";
import { cpus } from "node:os";
import { dirname, join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const [part, parts, output] = [
  Number(process.argv[2]),
  Number(process.argv[3]),
  process.argv[4],
];
if (!output || !(part >= 0 && part < parts))
  throw new Error("Usage: shrink-media.mjs <part> <parts> <output folder>");

const root = "public/learning";
const files = ["tasks/**/*.mp4", "photo/**/*.jpg"]
  .flatMap((pattern) => globSync(pattern, { cwd: root }).sort())
  .filter((_, index) => index % parts === part);

/** Width, height and length of a video */
async function facts(file) {
  const { stdout } = await run("ffprobe", [
    ...["-v", "error", "-select_streams", "v:0"],
    ...["-show_entries", "stream=width,height:format=duration"],
    ...["-of", "default=noprint_wrappers=1:nokey=1", file],
  ]);
  return stdout.trim().split(/\s+/).map(Number);
}
const video = (from, to) => [
  ...["-i", from, "-vf", "scale='min(1280,iw)':-2:flags=lanczos"],
  ...["-c:v", "libx264", "-preset", "slower", "-crf", "27"],
  ...["-tune", "animation", "-g", "150", "-pix_fmt", "yuv420p"],
  ...["-c:a", "copy", "-movflags", "+faststart", "-threads", "2", to],
];
const picture = (from, to) => ["-i", from, "-q:v", "8", to];

let before = 0;
let after = 0;
async function shrink(file) {
  const from = join(root, file);
  const to = join(output, file);
  const kind = file.endsWith(".mp4") ? "mp4" : "jpg";
  const draft = to + ".draft." + kind;
  mkdirSync(dirname(to), { recursive: true });
  await run("ffmpeg", [
    ...["-v", "error", "-y"],
    ...(kind === "mp4" ? video(from, draft) : picture(from, draft)),
  ]);
  if (kind === "mp4") {
    const [, , long] = await facts(from);
    const [width, height, now] = await facts(draft);
    if (!(Math.abs(now - long) < 0.3 && width <= 1280 && height > 0))
      throw new Error(file + " has changed: " + [width, height, now, long]);
  }
  // A copy that is hardly smaller is not worth the loss.
  if (statSync(draft).size < statSync(from).size * 0.95) renameSync(draft, to);
  else {
    rmSync(draft);
    copyFileSync(from, to);
  }
  before += statSync(from).size;
  after += statSync(to).size;
}
const waiting = [...files];
await Promise.all(
  Array.from({ length: Math.max(2, cpus().length / 2) }, async () => {
    while (waiting.length) await shrink(waiting.shift());
  }),
);
const megabytes = (size) => Math.round(size / 1e6) + " MB";
console.log(
  `${files.length} files: ${megabytes(before)} before, ${megabytes(after)} after`,
);
