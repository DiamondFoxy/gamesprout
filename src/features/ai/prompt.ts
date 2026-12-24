import type { Agent, Level } from "./agents";
import type { Hit } from "./knowledge";

export interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}
/** Rough size: about 3.5 characters per token for English and code. */
export const tokens = (text: string) => Math.ceil(text.length / 3.5);

function cut(text: string, limit: number) {
  if (text.length <= limit) return text;
  const short = text.slice(0, limit);
  return short.slice(0, Math.max(short.lastIndexOf("\n"), limit * 0.7)) + "\n…";
}

export function buildMessages({
  agent,
  engine,
  level,
  language,
  hits,
  shown = false,
  file,
  history,
  question,
  context,
  reply,
}: {
  agent: Agent;
  engine: string;
  level: Level;
  language: string;
  hits: Hit[];
  /** The first note is already on screen, word for word. */
  shown?: boolean;
  file?: { name: string; text: string };
  history: Message[];
  question: string;
  /** Model context window and the part of it kept free for the answer. */
  context: number;
  reply: number;
}): Message[] {
  const budget = context - reply - 80;
  const system = [
    "You are a game development assistant inside a learning app. Only help with games, game development and the skills used to make them. If the question is about anything else, say you specialize in game development.",
    `Mode: ${agent.name}. ${agent.focus}`,
    `The learner uses ${engine || "no particular engine"} and is at ${level.toLowerCase()} level. Answer in ${language}. Use short sentences and numbered steps.`,
    ...(shown
      ? [
          "The learner can already read note [1] on screen. Do not repeat its steps or code. In at most 120 words, explain why it works and answer anything it leaves out. Do not name menus, windows or settings that are not in the notes.",
        ]
      : []),
    "Trust the notes below over your memory. Never invent a function, menu or setting. If you are not sure, say so and name the official manual page to check.",
  ].join("\n");
  let left = budget - tokens(system) - tokens(question);
  const notes: string[] = [];
  // Notes may use up to half of the space that is left.
  let forNotes = Math.floor(left * (file ? 0.35 : 0.5));
  hits.forEach(({ chunk }, index) => {
    if (forNotes < 60) return;
    const text = cut(chunk.text, Math.min(forNotes * 3.5, 1400));
    const note = `[${index + 1}] ${chunk.title}${chunk.engine ? ` (${chunk.engine} ${chunk.version})` : ""}\n${text}`;
    notes.push(note);
    forNotes -= tokens(note);
    left -= tokens(note);
  });
  let body = question;
  if (file && left > 100) {
    const text = cut(file.text, Math.floor(left * 0.7) * 3.5);
    body = `File ${file.name}:\n\`\`\`\n${text}\n\`\`\`\n\n${question}`;
    left -= tokens(text) + 20;
  }
  const kept: Message[] = [];
  for (const message of [...history].reverse()) {
    const size = tokens(message.content);
    if (size > left) break;
    kept.unshift(message);
    left -= size;
  }
  // A conversation has to start with the learner.
  while (kept[0]?.role === "assistant") kept.shift();
  return [
    {
      role: "system",
      content:
        system + (notes.length ? "\n\nNotes:\n" + notes.join("\n\n") : ""),
    },
    ...kept,
    { role: "user", content: body },
  ];
}
