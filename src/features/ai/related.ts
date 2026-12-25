/** Names in code or in a message, such as ScoreManager, enemy or TakeDamage. */
const words = (text: string): string[] => text.match(/[A-Za-z_]\w{2,}/g) ?? [];
/** ScoreManager.cs, score_manager.gd and Shop.server.lua by their short name. */
const plain = (name: string) => name.toLowerCase().replaceAll("_", "");
const stem = (path: string) => plain(path.split("/").at(-1)!.split(".")[0]);
const lineAt = (source: string, line: number) =>
  source.split(/\r\n|\r|\n/)[line - 1] ?? "";

/** Scripts whose name the error or the opened script uses, best match first:
 *  named in the error, then used at the reported line, then used elsewhere. */
export function relatedScripts(
  files: string[],
  open: { path: string; text: string },
  line: number,
  log: string,
): string[] {
  const sources = [log, lineAt(open.text, line), open.text].map(
    (text) => new Set(words(text).map(plain)),
  );
  return files
    .filter((path) => path !== open.path)
    .map((path) => ({
      path,
      rank: sources.findIndex((names) => names.has(stem(path))),
    }))
    .filter(({ rank }) => rank >= 0)
    .sort((a, b) => a.rank - b.rank || a.path.localeCompare(b.path))
    .slice(0, 5)
    .map(({ path }) => path);
}

/** Where to look in another script: the first line that has the longest name
 *  from the reported line, such as the method that was called. */
export function relatedLine(source: string, reported: string) {
  const lines = source.split(/\r\n|\r|\n/);
  const names = [...new Set(words(reported))].sort(
    (a, b) => b.length - a.length,
  );
  for (const name of names) {
    const at = lines.findIndex((text) => words(text).includes(name));
    if (at >= 0) return at + 1;
  }
  return 1;
}
