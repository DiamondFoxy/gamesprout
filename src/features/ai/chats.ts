import { invoke } from "@tauri-apps/api/core";
import { msg } from "../../i18n";
import type { Chunk, Hit } from "./knowledge";

export type Entry = {
  id: number;
  question: string;
  text: string;
  hits: Hit[];
  state:
    | "thinking"
    | "writing"
    | "done"
    | "stopped"
    | "error"
    | "refused"
    | "unclear";
  /** A checked guide that answers the question, shown word for word. */
  guide?: Chunk;
  /** True when a model wrote the text; false for lesson search. */
  ai: boolean;
  /** Used a script or an error message, or an answer that did. Never saved. */
  personal: boolean;
  /** Saving was on when the learner asked this. */
  keep: boolean;
};
/** What is kept of an entry. The app refuses any other field. */
export type SavedEntry = {
  question: string;
  text: string;
  ai: boolean;
  stopped: boolean;
  guide: string | null;
  sources: string[];
};
export type ChatList = {
  on: boolean;
  chats: { id: string; title: string; at: number }[];
};
export const mostEntries = 100;

export function toSaved(entries: Entry[]): SavedEntry[] {
  return entries
    .filter(
      (entry) =>
        entry.keep &&
        !entry.personal &&
        (entry.state === "done" || entry.state === "stopped"),
    )
    .slice(-mostEntries)
    .map((entry) => ({
      question: entry.question,
      text: entry.text,
      ai: entry.ai,
      stopped: entry.state === "stopped",
      guide: entry.guide?.id ?? null,
      sources: entry.hits.map(({ chunk }) => chunk.id),
    }));
}
/** Lessons are looked up again, so an old chat shows their newest text. */
export function fromSaved(
  saved: SavedEntry[],
  find: (id: string) => Chunk | undefined,
  firstId: number,
): Entry[] {
  return saved.map((entry, index) => ({
    id: firstId + index,
    question: entry.question,
    text: entry.text,
    hits: entry.sources.flatMap((id) => {
      const chunk = find(id);
      return chunk ? [{ chunk, score: 0 }] : [];
    }),
    state: entry.stopped ? "stopped" : "done",
    guide: entry.guide ? find(entry.guide) : undefined,
    ai: entry.ai,
    personal: false,
    keep: true,
  }));
}

export function chatAction<T = ChatList>(
  owner: string,
  action:
    "list" | "on" | "off" | "save" | "open" | "rename" | "delete" | "deleteAll",
  data: object = {},
) {
  return invoke<T>("ai_chats", { owner, action, data });
}
void [
  msg("Give the chat a name."),
  msg("This chat cannot be saved."),
  msg("This chat was not found."),
];
