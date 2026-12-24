import guide from "../../../content/ai/errors.json";

export type ErrorHelp = (typeof guide)[number];
export interface CodePlace {
  file: string;
  line: number;
  column?: number;
}
const places: RegExp[] = [
  // Unity and Visual C++ compilers: Assets/Player.cs(12,5) or Player.cpp(33)
  /((?:[A-Za-z]:)?[^\s:()"']+\.(?:cs|cpp|cc|h|hpp|hlsl|shader))\((\d+)(?:,(\d+))?\)/g,
  // Unity stack traces, Godot, JavaScript: Assets/Player.cs:12, res://player.gd:8
  /((?:res:\/\/|[A-Za-z]:[\\/])?[^\s:()"']+\.(?:cs|gd|js|ts|cpp|h|lua|luau|rs|java|kt|gml)):(\d+)(?::(\d+))?/g,
  // Python
  /File "([^"]+\.py)", line (\d+)/g,
  // Roblox: Workspace.Part.Script:5:
  /\b((?:Workspace|ServerScriptService|ReplicatedStorage|StarterGui|StarterPlayer|Players|ServerStorage)(?:\.[\w ]+)+):(\d+)/g,
];

/** Files and lines named in an error or stack trace, in reading order. */
export function findPlaces(log: string): CodePlace[] {
  const found: (CodePlace & { at: number })[] = [];
  for (const pattern of places)
    for (const match of log.matchAll(pattern))
      found.push({
        file: match[1],
        line: Number(match[2]),
        ...(match[3] ? { column: Number(match[3]) } : {}),
        at: match.index,
      });
  const seen = new Set<string>();
  return found
    .sort((a, b) => a.at - b.at)
    .filter(({ file, line }) => {
      const key = file + ":" + line;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map(({ file, line, column }) => ({
      file,
      line,
      ...(column ? { column } : {}),
    }))
    .slice(0, 8);
}

export function knownErrors(log: string): ErrorHelp[] {
  return guide
    .flatMap((entry) => {
      const at = log.search(new RegExp(entry.match, "i"));
      return at < 0 ? [] : [{ entry, at }];
    })
    .sort((a, b) => a.at - b.at)
    .map(({ entry }) => entry);
}

/** The lines around a reported line, for showing where to look. */
export function excerpt(source: string, line: number, around = 3) {
  const lines = source.split(/\r?\n/);
  if (line < 1 || line > lines.length) return [];
  const from = Math.max(1, line - around);
  return lines
    .slice(from - 1, line + around)
    .map((text, index) => ({ number: from + index, text }));
}
