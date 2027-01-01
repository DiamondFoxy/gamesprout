// Puts a video together: the film of Unity with the pointer, the menus and the frames,
// and between them the parts from Visual Studio Code.
import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import { resolve } from "node:path";
import { inFilm } from "./unity.mjs";

const pictures = resolve(import.meta.dirname, "../roblox");

/** Cuts can lie inside of each other. Each second counts only once. */
export function joinCuts(all) {
  const joined = [];
  for (const [from, to] of all.toSorted(([a], [b]) => a - b)) {
    const last = joined.at(-1);
    if (last && from <= last[1]) last[1] = Math.max(last[1], to);
    else joined.push([from, to]);
  }
  return joined;
}

/** `hide` is a part of the window with an account: x, y, width and height, and its color */
export function edit(out, seen, hide = [106, 72, 72, 28, "0x0f0f0f"]) {
  const at = (t) => t - seen.began;
  const s = (t) => at(t).toFixed(3);
  const between = (a, b) => `between(t,${s(a)},${s(b)})`;
  const cuts = joinCuts(seen.cuts);
  /** The second in the video, without the parts that are cut out */
  const moment = (t) =>
    at(t) -
    cuts.reduce((sum, [a, b]) => sum + Math.max(0, Math.min(t, b) - a), 0);
  const chain = [];
  const inputs = ["-i", out + ".raw.mkv"];
  let last = "[0]";
  let n = 0;
  let input = 1;
  const then = (filter, extra = "") => {
    chain.push(`${last}${extra}${filter}[v${++n}]`);
    last = `[v${n}]`;
  };
  // A window without changes sends no pictures, so the last one stays.
  then(
    "fps=30,tpad=stop_mode=clone:stop_duration=30,scale=1920:1080:flags=lanczos,setsar=1",
  );
  // The first letter of an account
  if (hide) {
    const [x, y, w, h, color] = hide;
    then(`drawbox=x=${x}:y=${y}:w=${w}:h=${h}:color=${color}:t=fill`);
  }
  for (const { file, box, from, to } of seen.layers) {
    inputs.push("-i", file);
    const [x, y, w, h] = inFilm(box);
    chain.push(`[${input}]scale=${w}:${h}[m${input}]`);
    then(`overlay=${x}:${y}:enable='${between(from, to)}'`, `[m${input}]`);
    input++;
  }
  for (const [i, game] of [seen.game, ...(seen.games ?? [])]
    .filter(Boolean)
    .entries()) {
    const { file, box, began, from, to } = game;
    inputs.push("-i", file);
    const [x, y, w, h] = inFilm(box);
    chain.push(
      `[${input}]fps=30,tpad=stop_mode=clone:stop_duration=30,scale=${w}:${h},setpts=PTS+${s(began)}/TB[game${i}]`,
    );
    then(`overlay=${x}:${y}:enable='${between(from, to)}'`, `[game${i}]`);
    input++;
  }
  for (const { box, from, to } of seen.rings) {
    const [x, y, w, h] = inFilm(box);
    then(
      `drawbox=x=${x - 4}:y=${y - 4}:w=${w + 8}:h=${h + 8}:color=0xffd54a:t=3:enable='${between(from, to)}'`,
    );
  }
  const safe = (text) => text.replace(/[\\:'%]/g, "\\$&");
  const write = ({ from, to, text }) =>
    then(
      `drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='${safe(text)}':fontcolor=0x111111:fontsize=32:box=1:boxcolor=0xffd54a:boxborderw=16:x=(w-text_w)/2:y=h-120:enable='${between(from, to)}'`,
    );
  // A label ends when the next one begins.
  seen.keys
    .filter((item) => !item.at)
    .sort((a, b) => a.from - b.from)
    .map((item, i, all) => ({
      ...item,
      to: Math.min(item.to, all[i + 1]?.from ?? Infinity),
    }))
    .forEach(write);
  // The pointer rests between two moves.
  const { moves } = seen;
  if (moves.length) {
    // Halves the moves again and again, because ffmpeg only allows about 100 brackets
    // inside of each other.
    const path = (i, first = 0, end = moves.length) => {
      if (end - first > 1) {
        const middle = (first + end) >> 1;
        return `if(lt(t,${s(moves[middle].from)}),${path(i, first, middle)},${path(i, middle, end)})`;
      }
      const { from, to, a, b } = moves[first];
      const [p, q] = [inFilm(a)[i], inFilm(b)[i]];
      const part = `(t-${s(from)})/${(to - from).toFixed(3)}`;
      const move = `${p}+(${q - p})*(3-2*${part})*${part}*${part}`;
      return `if(lt(t,${s(from)}),${p},if(lt(t,${s(to)}),${move},${q}))`;
    };
    if (seen.clicks.length) {
      inputs.push("-i", `${pictures}/ring.png`);
      const names = seen.clicks.map((_, i) => `[r${i}]`);
      chain.push(`[${input}]split=${names.length}${names.join("")}`);
      input++;
      seen.clicks.forEach(({ t, x, y }, i) => {
        const [a, b] = inFilm([x, y]);
        then(
          `overlay=${a - 28}:${b - 28}:enable='${between(t, t + 0.35)}'`,
          names[i],
        );
      });
    }
    // The name of what is pulled goes along with the pointer.
    for (const { from, to, text } of seen.keys.filter((item) => item.at))
      then(
        `drawtext=fontfile='C\\:/Windows/Fonts/segoeui.ttf':text='${safe(text)}':fontcolor=white:fontsize=22:box=1:boxcolor=0x2d5f9a:boxborderw=8:x='${path(0)}+26':y='${path(1)}+22':enable='${between(from, to)}'`,
      );
    inputs.push("-i", `${pictures}/pointer.png`);
    chain.push(
      `${last}[${input}]overlay=x='${path(0)}-3':y='${path(1)}-2':eval=frame[v${++n}]`,
    );
    last = `[v${n}]`;
    input++;
  }
  // Which program is in the picture, and when?
  const total = moment(seen.ended);
  const parts = [];
  let t = seen.began;
  const edges = [
    ...seen.code.map(([from, to]) => ({ from, to, code: true })),
    ...cuts.map(([from, to]) => ({ from, to })),
  ].sort((a, b) => a.from - b.from);
  for (const { from, to, code } of edges) {
    if (from > t) parts.push({ from: t, to: from });
    if (code) parts.push({ from, to, code });
    t = Math.max(t, to);
  }
  if (seen.ended > t) parts.push({ from: t, to: seen.ended });
  const used = parts.filter(({ from, to }) => to - from > 0.03);
  const mine = used.filter(({ code }) => !code);
  chain.push(
    `${last}split=${mine.length}${mine.map((_, i) => `[u${i}]`).join("")}`,
  );
  const others = used.filter(({ code }) => code);
  if (others.length) {
    inputs.push("-i", seen.film.file);
    chain.push(
      `[${input}]fps=30,scale=1920:1080,setsar=1,format=bgra,split=${others.length}${others.map((_, i) => `[c${i}]`).join("")}`,
    );
  }
  used.forEach((part, i) => {
    const start = part.code ? seen.film.began : seen.began;
    const name = part.code
      ? `[c${others.indexOf(part)}]`
      : `[u${mine.indexOf(part)}]`;
    chain.push(
      `${name}trim=${(part.from - start).toFixed(3)}:${(part.to - start).toFixed(3)},setpts=PTS-STARTPTS,format=bgra[p${i}]`,
    );
  });
  chain.push(
    `${used.map((_, i) => `[p${i}]`).join("")}concat=n=${used.length}:v=1,scale=out_range=tv:out_color_matrix=bt709,format=yuv444p[end]`,
  );
  fs.writeFileSync(out + ".filter.txt", chain.join(";\n"));
  execFileSync(
    "ffmpeg",
    [
      ...["-loglevel", "error", "-y", ...inputs],
      ...["-/filter_complex", out + ".filter.txt", "-map", "[end]"],
      ...["-c:v", "libx264", "-preset", "ultrafast", "-qp", "10", "-r", "30"],
      ...["-pix_fmt", "yuv444p", out + ".mkv"],
    ],
    { stdio: "inherit" },
  );
  const made = Number(
    execFileSync("ffprobe", [
      ...["-v", "error", "-show_entries", "format=duration"],
      ...["-of", "csv=p=0", out + ".mkv"],
    ]),
  );
  if (Math.abs(made - total) > 0.4)
    throw Error(`The film has ${made} seconds, and not ${total}`);
  const cueAt = (t) =>
    seen.cues.findLast((cue) => cue.step && cue.t <= t + 0.3);
  const marks = [
    ...seen.marks.map((mark) => ({
      ...mark,
      box: inFilm(mark.box).map((n) => n / 1.5),
    })),
    ...(seen.film?.pictures ?? []).map((mark) => ({
      ...mark,
      t: seen.film.began + mark.t,
      step: undefined,
    })),
  ].sort((a, b) => a.t - b.t);
  return {
    seconds: Math.round(total * 100) / 100,
    cues: seen.cues.map((cue) => ({
      ...cue,
      t: Math.round(moment(cue.t) * 100) / 100,
    })),
    pictures: marks.map((mark) => ({
      ...mark,
      step: mark.step ?? cueAt(mark.t)?.step ?? 1,
      t: moment(mark.t),
    })),
  };
}
