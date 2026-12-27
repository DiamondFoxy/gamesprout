import { normalize, read } from "./ai/arabic";
import { terms } from "./ai/knowledge";

// Words that lessons use for the same thing, after their endings are removed.
const same: Record<string, string> = {
  battl: "fight",
  audio: "sound",
  interfac: "ui",
  begin: "start",
};
/** "saving", "saves" and "save" all become "sav". */
function stem(word: string) {
  const root =
    word.length > 3
      ? word.replace(/([b-df-hj-np-tv-z])\1$/, "$1").replace(/e$/, "")
      : word;
  return same[root] ?? root;
}
const stems = (text: string) => terms(text).map(stem);
interface Seen {
  words: Set<string>;
  text: string;
}
const seen = new Map<string, Seen>();
function look(text: string) {
  let known = seen.get(text);
  if (!known) {
    known = {
      words: new Set(stems(text)),
      text: normalize(text).toLowerCase(),
    };
    seen.set(text, known);
  }
  return known;
}
/** Long words also fit compounds, such as "touch" in "touchscreen". */
const has = (words: Set<string>, word: string) =>
  words.has(word) ||
  (word.length > 4 && [...words].some((other) => other.startsWith(word)));
// These say what is searched, not what it is about.
const general = ["game", "tutorial"];

/**
 * Finds English content for an Arabic search. All the words must fit: 0 means
 * no match, 1 a match, and 2 that the text is about nothing else.
 */
export function arabicMatch(query: string) {
  const items = read(query).filter((item) => item.kind !== "stop");
  const specific = items.filter((item) => !general.includes(item.english));
  const wanted = specific.length ? specific : items;
  const other = wanted.some((item) => item.kind === "elsewhere");
  const english = wanted.filter((item) => item.kind).map((i) => i.english);
  const words = [...new Set(stems(english.join(" ")))];
  // Words that are not in the list are looked for as they were typed.
  const typed = wanted
    .filter((item) => !item.kind && /[\p{L}\p{N}]/u.test(item.english))
    .map((item) => item.english.toLowerCase());
  const whole = ` ${normalize(query).toLowerCase().trim()} `;
  return (text: string): 0 | 1 | 2 => {
    const content = look(text);
    // The Arabic name of a term, as the glossary has it.
    if (whole.trim() && ` ${content.text} `.includes(whole)) return 1;
    if (other || !(words.length + typed.length)) return 0;
    if (
      !words.every((word) => has(content.words, word)) ||
      !typed.every((word) => content.text.includes(word))
    )
      return 0;
    return content.words.size === words.length && !typed.length ? 2 : 1;
  };
}
