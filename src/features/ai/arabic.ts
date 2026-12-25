import dictionary from "../../../content/ai/arabic.json" with { type: "json" };

/** One spelling for letters that people type in different ways. */
export const normalize = (text: string) =>
  text
    .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي");
export const isArabic = (text: string) => /\p{Script=Arabic}/u.test(text);

// Tried one by one: "للعبتي" is "ل" and "لعبتي", but "للاعب" is "لل" and "اعب".
const prefixes = ["و", "ف", "ال", "بال", "كال", "لل", "ب", "ل", "ك", "س"];
const endings =
  /(?<=\p{Script=Arabic}{3})(?:ات|تي|ته|تها|تك|تنا|ها|هم|هن|نا|ني|كم|ين|ون|ان|وا|ي|ه|ك|ا)$/u;
/** A word as typed, and without a prefix such as "the" or an ending. */
function forms(word: string, ends = true) {
  const list = [word];
  // "وبالكود" has two prefixes: "و" and "بال".
  for (let round = 0; round < 2; round++)
    for (const start of [...list])
      for (const prefix of prefixes)
        if (start.startsWith(prefix) && start.length - prefix.length > 1)
          list.push(start.slice(prefix.length));
  if (ends)
    for (const start of [...list]) {
      const root = start.replace(endings, "");
      // "لعبتي" is "لعبة" with an ending.
      if (root !== start) list.push(root + "ه", root);
    }
  return [...new Set(list)];
}

type Kind = "game" | "craft" | "search" | "elsewhere" | "stop";
interface Entry {
  kind: Kind;
  english: string;
  words: string[];
}
const split = (text: string) =>
  normalize(text).match(/\p{Script=Arabic}+|[^\s\p{Script=Arabic}]+/gu) ?? [];
const entries = new Map<string, Entry[]>();
function add(kind: Kind, english: string, phrase: string) {
  const words = split(phrase);
  const first = words[0];
  if (!first) return;
  const known = entries.get(first) ?? [];
  known.push({ kind, english, words });
  // Longer phrases first, so "double jump" wins over "jump".
  known.sort((a, b) => b.words.length - a.words.length);
  entries.set(first, known);
}
for (const { kind, english, arabic } of dictionary.words)
  for (const phrase of arabic) add(kind as Kind, english, phrase);
for (const phrase of dictionary.elsewhere) add("elsewhere", "", phrase);
for (const word of dictionary.stop) add("stop", "", word);

/** Splits Arabic text into known words and phrases, and what is left. */
export function read(text: string) {
  const words = split(text);
  const found: { kind?: Kind; english: string }[] = [];
  for (let at = 0; at < words.length;) {
    let best: Entry | undefined;
    for (const form of forms(words[at]))
      for (const entry of entries.get(form) ?? []) {
        // Endings change the meaning of the other subjects too often:
        // "رئيس" is a president, but "رئيسية" is a main menu.
        const ends = entry.kind !== "elsewhere" && entry.kind !== "stop";
        const fits = entry.words.every((part, offset) =>
          forms(words[at + offset] ?? "", ends).includes(part),
        );
        if (fits && entry.words.length > (best?.words.length ?? 0))
          best = entry;
      }
    found.push(best ?? { english: words[at] });
    at += best?.words.length ?? 1;
  }
  return found;
}

/** What the Arabic words say about the subject of a question. */
export function arabicSubject(text: string) {
  const kinds = new Set(read(text).map((item) => item.kind));
  return (["game", "elsewhere", "craft"] as const).find((kind) =>
    kinds.has(kind),
  );
}
/** English search words for an Arabic question. Unknown words stay as typed. */
export const toEnglish = (text: string) =>
  isArabic(text)
    ? read(text)
        .map((item) => item.english)
        .filter(Boolean)
        .join(" ")
    : text;
