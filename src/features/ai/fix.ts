import type { Message } from "./prompt";

/** A run of whole lines in a file. Line numbers start at 1. */
export interface Section {
  from: number;
  to: number;
  /** The lines joined with \n, without a final line break. */
  text: string;
}
export interface DiffLine {
  kind: "same" | "removed" | "added";
  text: string;
  before?: number;
  after?: number;
}
const wholeFile = 90;

const splitLines = (text: string) => text.split(/\r\n|\r|\n/);

/** The part of a script to work on: all of a short file, or the lines around
 *  the error, widened to whole blocks so that brackets stay in pairs. */
export function pickSection(
  source: string,
  line: number,
  maxChars = Infinity,
): Section {
  const lines = splitLines(source);
  const make = (from: number, to: number) => ({
    from,
    to,
    text: lines.slice(from - 1, to).join("\n"),
  });
  const all = make(1, lines.length);
  if (lines.length <= wholeFile && all.text.length <= maxChars) return all;
  const at = Math.min(Math.max(line, 1), lines.length);
  // Used when no whole block around the line fits.
  let best = make(Math.max(1, at - 4), Math.min(lines.length, at + 4));
  while (best.text.length > maxChars && best.from < best.to)
    best = make(
      Math.min(best.from + 1, at),
      Math.max(best.to - (best.from < at ? 0 : 1), at),
    );
  let block: Section | undefined;
  // Take the largest block around the line that still fits.
  for (let from = at; from >= Math.max(1, at - wholeFile); from--) {
    const start = lines[from - 1];
    if (!start.trim() || /^\s*[})\]{]/.test(start)) continue;
    const indent = /^\s*/.exec(start)![0].length;
    let to = from;
    // A block ends before the next line that is indented as little as its
    // start, except for the brackets that belong to the block.
    while (
      to < lines.length &&
      (!lines[to].trim() ||
        /^\s*/.exec(lines[to])![0].length > indent ||
        /^\s*[{})\]]/.test(lines[to]))
    ) {
      to++;
      if (
        /^\s*[})\]]/.test(lines[to - 1]) &&
        /^\s*/.exec(lines[to - 1])![0].length <= indent
      )
        break;
    }
    while (to > from && !lines[to - 1].trim()) to--;
    const next = make(from, to);
    if (
      to >= at &&
      to - from < wholeFile &&
      next.text.length <= maxChars &&
      balance(next.text) === "0,0,0" &&
      to > from &&
      (!block || to - from > block.to - block.from)
    )
      block = next;
  }
  return block ?? best;
}

/** Puts new text in place of a section. Everything else stays byte for byte. */
export function replaceSection(source: string, section: Section, text: string) {
  const breaks = [...source.matchAll(/\r\n|\r|\n/g)];
  const previous = breaks[section.from - 2];
  const start = previous ? previous.index + previous[0].length : 0;
  // The line break after the last line is not part of the section.
  const end = breaks[section.to - 1]?.index ?? source.length;
  const style =
    /\r\n|\r|\n/.exec(source.slice(start, end)) ??
    breaks[section.to - 1] ??
    breaks[0];
  return (
    source.slice(0, start) +
    splitLines(text).join(style?.[0] ?? "\n") +
    source.slice(end)
  );
}

export function diffLines(
  before: string,
  after: string,
  firstLine = 1,
): DiffLine[] {
  const a = splitLines(before);
  const b = splitLines(after);
  const common = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      common[i][j] =
        a[i] === b[j]
          ? common[i + 1][j + 1] + 1
          : Math.max(common[i + 1][j], common[i][j + 1]);
  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j])
      result.push({
        kind: "same",
        text: a[i],
        before: firstLine + i++,
        after: firstLine + j++,
      });
    else if (
      i < a.length &&
      (j >= b.length || common[i + 1][j] >= common[i][j + 1])
    )
      result.push({ kind: "removed", text: a[i], before: firstLine + i++ });
    else result.push({ kind: "added", text: b[j], after: firstLine + j++ });
  }
  return result;
}

/** Counts open minus closed brackets, skipping comments and quoted text. */
function balance(code: string) {
  const bare = code.replace(
    /\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|(?:\/\/|--|#).*/g,
    "",
  );
  const count = (sign: string) => bare.split(sign).length - 1;
  return ["()", "[]", "{}"].map((p) => count(p[0]) - count(p[1])).join();
}

/** Plain warnings about a change. None of them proves that a fix is right. */
export function checkFix(before: string, after: string): string[] {
  const warnings: string[] = [];
  const removed = diffLines(before, after).filter(
    (line) => line.kind === "removed" && line.text.trim(),
  ).length;
  const size = splitLines(before).filter((line) => line.trim()).length;
  if (balance(before) !== balance(after))
    warnings.push(
      "The number of open and closed brackets changed. Check them.",
    );
  if (removed > Math.max(4, size * 0.4))
    warnings.push("This changes or removes a large part of the code.");
  const added = diffLines(before, after)
    .filter((line) => line.kind === "added")
    .map((line) => line.text)
    .join("\n");
  if (
    /\bif\b[^\n]*(?:null|nil|none|not |!)[^\n]*[\s{]*\b(?:return|continue|pass)\b/i.test(
      added,
    )
  )
    warnings.push(
      "This may only skip the code when something is missing. The cause could still be there.",
    );
  return warnings;
}

/** Gets the corrected section out of a model's answer, or says why not. */
export function readFix(
  answer: string,
  section: Section,
): { text: string } | { error: string } {
  const failed = {
    error:
      "The AI did not return the full code, so its answer was not used. Try again, or edit the code yourself.",
  };
  const blocks = [...answer.matchAll(/```[^\n]*\n([\s\S]*?)\n?```/g)].map(
    (match) => match[1],
  );
  if (!blocks.length) return failed;
  const code = blocks.sort((a, b) => b.length - a.length)[0];
  const old = splitLines(section.text);
  let lines = splitLines(code).map((line) => line.trimEnd());
  const filled = (all: string[]) => all.filter((line) => line.trim());
  if (!filled(lines).length) return failed;
  // Models often move the whole block to the left edge.
  const indent = (all: string[]) =>
    Math.min(...filled(all).map((line) => /^\s*/.exec(line)![0].length));
  const shift = indent(old) - indent(lines);
  if (shift > 0) {
    const lead = filled(old)[0].slice(0, shift);
    lines = lines.map((line) => (line ? lead + line : line));
  }
  // Keep the original line wherever only spaces at the end differ.
  const spaces = new Map(old.map((line) => [line.trimEnd(), line]));
  lines = lines.map((line) => spaces.get(line) ?? line);
  while (lines.length && !lines[0].trim() && old[0].trim()) lines.shift();
  while (lines.length && !lines.at(-1)!.trim()) lines.pop();
  for (let i = old.length; i-- && !old[i].trim();) lines.push(old[i]);
  const text = lines.join("\n");
  // A short or shortened answer would delete working code.
  const kept = diffLines(section.text, text).filter(
    (line) => line.kind === "same" && line.text.trim(),
  ).length;
  if (
    kept < filled(old).length * 0.5 ||
    /^\s*(?:\/\/|#|--)?\s*(?:\.\.\.|…)/m.test(text)
  )
    return failed;
  if (text === section.text)
    return {
      error:
        "The AI did not find anything to change here. The cause may be in another file or in the editor.",
    };
  return { text };
}

export function buildFixMessages({
  engine,
  file,
  section,
  line,
  log,
  help,
}: {
  engine: string;
  file: string;
  section: Section;
  line: number;
  log: string;
  /** Checked advice for this error from the offline guide. */
  help?: { title: string; cause: string; fix: string };
}): Message[] {
  const target = splitLines(section.text)[line - section.from]?.trim();
  return [
    {
      role: "system",
      content: [
        `You repair game scripts${engine ? " for " + engine : ""}. Make the smallest change that fixes the error.`,
        "Return the complete code you were given, with the fix in it, in one code block. Copy every other line exactly. Do not shorten the code, add line numbers or rename anything.",
        "Do not hide the error with an empty check or by deleting the feature.",
        "After the code block, say in one short sentence what you changed.",
      ].join("\n"),
    },
    {
      role: "user",
      content: [
        `Error:\n${log.slice(0, 800)}`,
        ...(help ? [`Known cause: ${help.cause}\nUsual fix: ${help.fix}`] : []),
        ...(target ? [`The error is at this line:\n${target}`] : []),
        `Code from ${file}:\n\`\`\`\n${section.text}\n\`\`\``,
      ].join("\n\n"),
    },
  ];
}
