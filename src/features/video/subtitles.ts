import type { Cue } from "./player";

export type Line = Cue & { to: number; step?: number };
const seconds = (text: string) =>
  text.split(":").reduce((sum, part) => sum * 60 + Number(part), 0);

/** Reads a WebVTT file. A line "step 2" before a time starts step 2. */
export function readSubtitles(file: string): Line[] {
  const lines: Line[] = [];
  for (const block of file.replaceAll("\r\n", "\n").split(/\n{2,}/)) {
    const [, step, from, to, text] =
      /^(?:step (\d+)\n)?([\d:.]+) --> ([\d:.]+)[^\n]*\n([\s\S]+)$/.exec(
        block.trim(),
      ) ?? [];
    if (!text) continue;
    lines.push({
      from: seconds(from),
      to: seconds(to),
      text: text.replaceAll("\n", " "),
      step: step ? Number(step) : undefined,
    });
  }
  return lines;
}
