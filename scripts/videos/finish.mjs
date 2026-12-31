// Makes the files of one task video from a recording.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { readList, writeList } from "./lists.mjs";

const folder = "public/learning/tasks";
const list = "src/features/video/tasks.json";
const clock = (seconds) =>
  new Date(Math.round(seconds * 1000)).toISOString().slice(11, 23);

// Larger files take too long to load on a phone.
const MOST = 4_900_000;

/** Makes the MP4 file. When it gets too large, it is made again for a fixed size. */
export function film(file, out, seconds, lead, sound = false) {
  const run = (rate, sound, ...rest) =>
    execFileSync(
      "ffmpeg",
      [
        ...["-loglevel", "error", "-y", "-ss", String(lead)],
        ...["-i", out + ".mkv"],
        ...(sound
          ? ["-i", out + ".wav", "-map", "0:v", "-map", "1:a"]
          : ["-an"]),
        ...(sound ? ["-c:a", "aac", "-b:a", "96k"] : []),
        ...["-map_metadata", "-1", "-t", String(seconds), "-r", "30"],
        ...["-vf", "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p"],
        ...["-color_range", "tv", "-colorspace", "bt709"],
        ...["-color_primaries", "bt709", "-color_trc", "bt709"],
        ...["-c:v", "libx264", ...rate, "-preset", "slow"],
        ...["-tune", "animation", "-g", "300", ...rest],
      ],
      { stdio: "inherit" },
    );
  const last = ["-movflags", "+faststart", file + ".mp4"];
  run(["-crf", "30"], sound, ...last);
  if (statSync(file + ".mp4").size < MOST) return;
  const rate = Math.floor((4_500_000 * 8) / seconds) - (sound ? 96_000 : 0);
  const pass = (n) => [
    ...["-b:v", String(rate), "-pass", String(n), "-passlogfile", out],
  ];
  run(pass(1), false, "-f", "null", "-");
  run(pass(2), sound, ...last);
  const { size } = statSync(file + ".mp4");
  if (size >= MOST) throw Error(`${file}.mp4 is too large: ${size}`);
}

/** `shows` is the second that shows the result best. Without it, the end does. */
/** With `sound`, the file .wav beside the recording is its sound. */
export function finish({ id, engine, out, steps, shows, sound = false }) {
  const { seconds, times } = JSON.parse(readFileSync(out + ".json", "utf8"));
  const lead = Number(readFileSync(out + ".lead", "utf8"));
  const said = steps.filter(([what]) => what === "say");
  if (said.length !== times.length) throw Error(id + ": lost a subtitle");
  mkdirSync(folder, { recursive: true });
  const file = `${folder}/${id}`;
  film(file, out, seconds, lead, sound);
  // The length of the file, which can be some pictures shorter than planned.
  const measured = execFileSync("ffprobe", [
    ...["-v", "error", "-show_entries", "format=duration"],
    ...["-of", "csv=p=0", file + ".mp4"],
  ]);
  const long = Math.round(Number(measured) * 100) / 100;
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
              `${clock(times[i])} --> ${clock(i + 1 < times.length ? times[i + 1] - 0.03 : long)}\n${line[column]}\n`,
          )
          .join("\n"),
    );
  // The last picture shows the result.
  execFileSync("ffmpeg", [
    ...["-loglevel", "error", "-y", "-ss", String(shows ?? seconds - 0.5)],
    ...["-i", file + ".mp4", "-frames:v", "1", "-vf", "scale=960:-1"],
    ...["-q:v", "5", file + ".jpg"],
  ]);
  const all = readList(list);
  all[id] = { engine, seconds: long, ...(sound ? { sound } : {}) };
  writeList(
    list,
    Object.fromEntries(
      Object.entries(all).sort(([a], [b]) => (a < b ? -1 : 1)),
    ),
  );
}
