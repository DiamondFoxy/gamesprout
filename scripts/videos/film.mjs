// Puts single pictures of a program behind each other and makes one video.
import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";

/**
 * `frames` are { t, file } of the whole window. `parts` are windows on top of it
 * for some time: { frames, from, to, place: [x, y, width, height], title? }. All times are
 * seconds of the clock, and `began` is the start of the video.
 */
export function film({ frames, parts = [], began, seconds, out }) {
  const inputs = [];
  const add = (frames, from, to) => {
    const used = frames.filter(
      ({ t }, i) => (frames[i + 1]?.t ?? Infinity) > from && t < to,
    );
    if (!used.length) return;
    const lines = ["ffconcat version 1.0"];
    used.forEach(({ t, file }, i) => {
      const start = Math.max(t, from);
      const end = Math.min(used[i + 1]?.t ?? to, to);
      lines.push(
        `file '${file}'`,
        `duration ${Math.max(0.001, end - start).toFixed(4)}`,
      );
    });
    lines.push(`file '${used.at(-1).file}'`);
    const name = `${out}-frames/list${inputs.length}.txt`;
    writeFileSync(name, lines.join("\n"));
    inputs.push({ name, from: from - began, to: to - began });
    return inputs.at(-1);
  };
  const end = began + seconds;
  add(frames, began, end);
  for (const part of parts) {
    const from = Math.max(part.from, began);
    const to = Math.min(part.to, end);
    if (to - from < 0.05) continue;
    const input = add(part.frames, from, to);
    if (input) Object.assign(input, { place: part.place, title: part.title });
  }
  const chain = [`[0]fps=30,scale=1920:1080,setsar=1[p0]`];
  inputs.slice(1).forEach(({ place: [x, y, w, h], title, from, to }, i) => {
    // A name above the window of a game shows where the game begins.
    const bar = title
      ? `,pad=iw+4:ih+36:2:34:0x3a3d46,drawtext=fontfile='C\\:/Windows/Fonts/segoeui.ttf':text='${title}':fontcolor=white:fontsize=18:x=12:y=7`
      : "";
    if (title) {
      x -= 2;
      y -= 34;
    }
    chain.push(
      `[${i + 1}]fps=30,scale=${w}:${h}${bar},setpts=PTS+${from.toFixed(3)}/TB[w${i}]`,
      `[p${i}][w${i}]overlay=${x}:${y}:eof_action=pass:enable='between(t,${from.toFixed(3)},${to.toFixed(3)})'[p${i + 1}]`,
    );
  });
  execFileSync(
    "ffmpeg",
    [
      ...["-loglevel", "error", "-y"],
      ...inputs.flatMap(({ name }) => [
        ...["-f", "concat", "-safe", "0", "-i", name],
      ]),
      ...["-filter_complex", chain.join(";")],
      ...["-map", `[p${inputs.length - 1}]`, "-t", String(seconds)],
      ...["-c:v", "libx264", "-preset", "ultrafast", "-qp", "12"],
      ...["-pix_fmt", "yuv444p", out + ".mkv"],
    ],
    { stdio: "inherit" },
  );
  rmSync(`${out}-frames`, { recursive: true, force: true });
}
