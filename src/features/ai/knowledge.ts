export interface Chunk {
  id: string;
  title: string;
  kind: "glossary" | "tutorial" | "chapter" | "error" | "guide";
  engine: string;
  version: string;
  /** Page in the app; empty for guides, which open inside the assistant. */
  to: string;
  text: string;
  /** Extra search words. */
  words?: string;
  docs?: string;
}
export interface Hit {
  chunk: Chunk;
  score: number;
}
const stop = new Set(
  "a an and are as at be but by can do does for from how i if in into is it its me my of on or so that the then there this to use was what when where which why will with you your make get im not".split(
    " ",
  ),
);
/** Lower-case words without common endings, so "colliders" finds "collider". */
export function terms(text: string) {
  return (text.toLowerCase().match(/[\p{L}\p{N}#+]+/gu) ?? [])
    .filter((word) => word.length > 1 && !stop.has(word))
    .map((word) =>
      word.length > 4
        ? word.replace(/(ings?|ers?|ed|es|s)$/, "")
        : word.length === 4
          ? word.replace(/s$/, "")
          : word,
    );
}

/** BM25 keyword ranking over the offline knowledge pack. */
export function createSearch(chunks: Chunk[]) {
  const documents = chunks.map((chunk) => {
    const counts = new Map<string, number>();
    const add = (text: string, weight: number) => {
      for (const term of terms(text))
        counts.set(term, (counts.get(term) ?? 0) + weight);
    };
    add(chunk.title, 4);
    add(chunk.words ?? "", 3);
    add(chunk.text, 1);
    const subject = new Set(terms(chunk.title + " " + (chunk.words ?? "")));
    let length = 0;
    for (const count of counts.values()) length += count;
    return { chunk, counts, length, subject };
  });
  const average =
    documents.reduce((sum, d) => sum + d.length, 0) / (documents.length || 1);
  const frequency = new Map<string, number>();
  for (const { counts } of documents)
    for (const term of counts.keys())
      frequency.set(term, (frequency.get(term) ?? 0) + 1);

  /** `exact` lists entry ids already known to fit, such as a matched error. */
  return (
    query: string,
    engine = "",
    limit = 4,
    exact: string[] = [],
  ): Hit[] => {
    if (exact.length)
      return documents
        .filter(({ chunk }) => exact.includes(chunk.id))
        .slice(0, limit)
        .map(({ chunk }) => ({ chunk, score: 100 }));
    const wanted = [...new Set(terms(query))];
    if (!wanted.length) return [];
    const rarity = new Map(
      wanted.map((term) => {
        const seen = frequency.get(term) ?? 0;
        return [
          term,
          Math.log(1 + (documents.length - seen + 0.5) / (seen + 0.5)),
        ] as const;
      }),
    );
    let all = 0;
    for (const value of rarity.values()) all += value;
    const ranked = documents
      .filter(
        ({ chunk }) => !engine || !chunk.engine || chunk.engine === engine,
      )
      .map(({ chunk, counts, length, subject }) => {
        let score = 0;
        let covered = 0;
        let onSubject = 0;
        for (const [term, weight] of rarity) {
          const count = counts.get(term);
          if (!count) continue;
          covered += weight;
          if (subject.has(term)) onSubject += weight;
          score +=
            (weight * count * 2.2) /
            (count + 1.2 * (0.25 + (0.75 * length) / average));
        }
        // An entry must cover most of the question and be about part of it.
        // Otherwise the app would name lessons that did not help.
        if (covered / all < 0.45 || onSubject / all < 0.25) score = 0;
        score *= (covered + onSubject) / all;
        if (engine && chunk.engine === engine) score *= 1.25;
        if (chunk.kind === "guide") score *= 1.3;
        return { chunk, score };
      })
      .filter((hit) => hit.score > 0)
      .sort((a, b) => b.score - a.score);
    const used = new Set<string>();
    const result: Hit[] = [];
    for (const hit of ranked) {
      // One entry per lesson keeps the sources varied.
      if (used.has(hit.chunk.to + hit.chunk.title)) continue;
      used.add(hit.chunk.to + hit.chunk.title);
      // Much weaker matches only distract a small model.
      if (hit.score < ranked[0].score * 0.4) break;
      result.push(hit);
      if (result.length === limit) break;
    }
    return result;
  };
}

let loading:
  | Promise<{
      search: ReturnType<typeof createSearch>;
      find: (id: string) => Chunk | undefined;
    }>
  | undefined;
export function loadKnowledge() {
  loading ??= import("../../../content/ai/knowledge.json")
    .then((module) => {
      const chunks = module.default as Chunk[];
      const byId = new Map(chunks.map((chunk) => [chunk.id, chunk]));
      return {
        search: createSearch(chunks),
        find: (id: string) => byId.get(id),
      };
    })
    .catch((error) => {
      loading = undefined;
      throw error;
    });
  return loading;
}
