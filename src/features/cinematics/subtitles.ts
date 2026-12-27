import { startOf, type Shot } from "./model";

/** What is said in a shot, and when it is shown. */
export type Cue = {
  /** Number of the shot, counted from 0. */
  shot: number;
  from: number;
  to: number;
  who: string;
  text: string;
  /** Seconds that people need to read it. */
  needs: number;
};

/** One second to find the text, and one more for every 15 letters. */
export const readingTime = (text: string) =>
  Math.ceil((1 + [...text].length / 15) * 10) / 10;

/** The line of each shot that has one. It never stays longer than its shot. */
export function cuesOf(shots: readonly Shot[]): Cue[] {
  return shots.flatMap((shot, i) => {
    const text = shot.say.trim();
    if (!text) return [];
    const from = startOf(shots, i);
    const wait = Math.min(shot.wait, latest(shot));
    const needs = readingTime(text);
    return [
      {
        shot: i,
        from: from + wait,
        to: from + Math.min(shot.length, wait + needs),
        who: shot.who.trim(),
        text,
        needs,
      },
    ];
  });
}
/** A line has to begin at least half a second before the end of its shot. */
export const latest = (shot: Shot) => shot.length - 0.5;
export const tooShort = (cue: Cue) => cue.to - cue.from < cue.needs - 0.05;
export const cueAt = (cues: readonly Cue[], time: number) =>
  cues.find((cue) => time >= cue.from - 1e-6 && time < cue.to);

/** Up to 42 letters stay in one line. More become two lines of similar length. */
export function twoLines(text: string): string[] {
  if ([...text].length <= 42) return [text];
  const words = text.split(/\s+/);
  let best = [text];
  let least = Infinity;
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const longest = Math.max(...lines.map((line) => line.length));
    if (longest < least) [best, least] = [lines, longest];
  }
  return best;
}

const stamp = (seconds: number, dot: string) =>
  new Date(Math.round(seconds * 1000))
    .toISOString()
    .slice(11, 23)
    .replace(".", dot);
export const kinds = ["srt", "vtt", "json"] as const;
export type Kind = (typeof kinds)[number];
export const types: Record<Kind, string> = {
  srt: "application/x-subrip",
  vtt: "text/vtt",
  json: "application/json",
};

/** The text of a subtitle file. */
export function subtitleFile(cues: readonly Cue[], kind: Kind): string {
  if (kind === "json")
    return (
      JSON.stringify(
        cues.map(({ shot, from, to, who, text }) => ({
          shot: shot + 1,
          from,
          to: Math.round(to * 1000) / 1000,
          who,
          text,
        })),
        null,
        2,
      ) + "\n"
    );
  if (kind === "srt")
    return cues
      .map(({ from, to, who, text }, i) =>
        [
          i + 1,
          `${stamp(from, ",")} --> ${stamp(to, ",")}`,
          ...twoLines(who ? `${who}: ${text}` : text),
          "",
        ].join("\n"),
      )
      .join("\n");
  // These three signs have a meaning of their own in WebVTT.
  const safe = (words: string) =>
    words.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return [
    "WEBVTT\n",
    ...cues.map(({ from, to, who, text }) =>
      [
        `${stamp(from, ".")} --> ${stamp(to, ".")}`,
        (who ? `<v ${safe(who)}>` : "") + twoLines(text).map(safe).join("\n"),
        "",
      ].join("\n"),
    ),
  ].join("\n");
}
