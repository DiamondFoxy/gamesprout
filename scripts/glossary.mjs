// Reads the glossary from content/glossary/*.txt. Each file is one category, and
// each line one term:
//   Term (other words for it) | Arabic name | definition | technical explanation |
//   example | related terms
// Lessons underline a term where they use it. A "~" before the term switches that
// off, because the word has other meanings too, and "^" leaves only the other words.
import { readFileSync, readdirSync } from "node:fs";

const folder = new URL("../content/glossary/", import.meta.url);
export const termId = (term) =>
  term
    .trim()
    .toLowerCase()
    .replace("c#", "c-sharp")
    .replace("c++", "c-plus-plus")
    .replace("a*", "a-star")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const list = (text) => (text ? text.split(",").map((part) => part.trim()) : []);

export const glossaryTerms = readdirSync(folder)
  .sort()
  .flatMap((file) => {
    const [title, ...lines] = readFileSync(new URL(file, folder), "utf8")
      .trim()
      .split(/\r?\n/);
    return lines.map((line) => {
      const parts = line.split(" | ");
      const [, mark, term, also] =
        /^([~^]?)(.*?)(?: \((.*)\))?$/.exec(parts[0]) ?? [];
      if (parts.length !== 6 || !term)
        throw Error(`${file}: not a complete term: ${line.slice(0, 60)}`);
      const [, arabic, definition, detail, example, related] = parts;
      return {
        id: termId(term),
        term,
        category: title.slice(2),
        also: list(also),
        marked:
          mark === "~" ? [] : mark === "^" ? list(also) : [term, ...list(also)],
        ...{ arabic, definition, detail, example },
        related: list(related).map(termId),
      };
    });
  });
