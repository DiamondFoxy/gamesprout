// Makes the files of one task video from a recording.
import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";

const folder = "public/learning/tasks";
const list = "src/features/video/tasks.json";
const clock = (seconds) =>
  new Date(Math.round(seconds * 1000)).toISOString().slice(11, 23);

/** `own` says that a program made the picture of itself, not of the screen. */
export function finish({ id, engine, out, steps, own = false }) {
  const { seconds, times } = JSON.parse(readFileSync(out + ".json", "utf8"));
  const lead = Number(readFileSync(out + ".lead", "utf8"));
  const said = steps.filter(([what]) => what === "say");
  if (said.length !== times.length) throw Error(id + ": lost a subtitle");
  // Nothing but the window of the editor may be in the picture. The edges are
  // compared with pictures that the editor made of itself.
  // The running game has to be in front of the editor.
  const edges = ["1920:50:0:1030", "1920:50:0:0", "60:1080:1860:0"];
  for (const [name, at, parts] of own
    ? []
    : [
        ["first", lead + 0.3, edges],
        ["last", lead + seconds - 0.2, edges],
        ...(existsSync(out + "-game.jpg")
          ? [["game", lead + seconds - 0.1, ["960:540:480:300"]]]
          : []),
      ])
    for (const edge of parts) {
      const part = name === "game" ? "960:540:0:0" : edge;
      const report = spawnSync("ffmpeg", [
        ...["-hide_banner", "-ss", String(at), "-i", out + ".mkv"],
        ...["-i", `${out}-${name}.jpg`, "-frames:v", "1", "-lavfi"],
        `[0]crop=${edge},format=gray[a];[1]crop=${part},format=gray[b];[a][b]ssim`,
        ...["-f", "null", "-"],
      ]).stderr.toString();
      const same = Number(/All:([\d.]+)/.exec(report)?.[1]);
      if (!(same > 0.85)) {
        rmSync(out + ".mkv");
        throw Error(
          `${id}: something else is in the picture (${name} ${edge} ${same})`,
        );
      }
    }
  mkdirSync(folder, { recursive: true });
  const file = `${folder}/${id}`;
  for (const [column, code] of [
    [1, "en"],
    [2, "ar"],
  ])
    writeFileSync(
      `${file}.${code}.vtt`,
      "WEBVTT\n\n" +
        said
          .map(
            (line, i) =>
              // The name of a subtitle tells which step starts with it.
              (line[3] ? `step ${line[3]}\n` : "") +
              `${clock(times[i])} --> ${clock(i + 1 < times.length ? times[i + 1] - 0.03 : seconds)}\n${line[column]}\n`,
          )
          .join("\n"),
    );
  const make = (...rest) =>
    execFileSync(
      "ffmpeg",
      [
        ...["-loglevel", "error", "-y", "-ss", String(lead)],
        ...["-i", out + ".mkv", "-an", "-map_metadata", "-1", ...rest],
      ],
      { stdio: "inherit" },
    );
  make(
    ...["-t", String(seconds), "-r", "30"],
    ...["-vf", "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p"],
    ...["-color_range", "tv", "-colorspace", "bt709"],
    ...["-color_primaries", "bt709", "-color_trc", "bt709"],
    ...[
      "-c:v",
      "libx264",
      "-crf",
      "30",
      "-preset",
      "slow",
      "-tune",
      "animation",
    ],
    ...["-g", "300", "-movflags", "+faststart", file + ".mp4"],
  );
  // The last picture shows the result.
  execFileSync("ffmpeg", [
    ...["-loglevel", "error", "-y", "-ss", String(seconds - 0.5)],
    ...["-i", file + ".mp4", "-frames:v", "1", "-vf", "scale=960:-1"],
    ...["-q:v", "5", file + ".jpg"],
  ]);
  let all = {};
  try {
    all = JSON.parse(readFileSync(list, "utf8"));
  } catch {
    // The first video.
  }
  all[id] = { engine, seconds };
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
