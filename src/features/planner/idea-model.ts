// The local model reads an idea. It has to answer in a fixed form and can only name
// kinds of games and systems that the app knows. So its answer is always a valid plan.
import type { Message } from "../ai/prompt";
import { styles } from "./games";
import type { ModelReading, Online } from "./idea";
import { systems, type SystemId } from "./systems";

const ids = Object.keys(systems) as SystemId[];
export const planSchema = {
  type: "object",
  properties: {
    kind: { type: "string", enum: [...styles.map(({ id }) => id), "other"] },
    view: { type: "string", enum: ["2d", "3d", "unknown"] },
    players: { type: "string", enum: ["one", "friends", "many"] },
    systems: {
      type: "array",
      items: { type: "string", enum: ids },
      maxItems: 10,
    },
    title: { type: "string", maxLength: 40 },
  },
  required: ["kind", "view", "players", "systems", "title"],
  additionalProperties: false,
} as const;

export function planMessages(idea: string): Message[] {
  return [
    {
      role: "system",
      content: [
        "You sort ideas for video games. Answer with JSON only.",
        "kind: the kind of game that fits best. " +
          styles.map(({ id, about }) => `${id} = ${about}`).join(" "),
        "Use other only when the text is not an idea for a video game.",
        "view: 2d or 3d when the idea says it, or unknown.",
        "players: one, friends for a small group on several computers, or many.",
        "systems: only the parts that the idea itself names or clearly needs. " +
          ids.map((id) => `${id} = ${systems[id].name}`).join(", ") +
          ".",
        "title: a short name for the game in the language of the idea.",
      ].join("\n"),
    },
    { role: "user", content: idea.slice(0, 1500) },
  ];
}
/** Checks the answer again, because another program could have written it. */
export function readPlan(text: string): ModelReading | undefined {
  let plan: Record<string, unknown>;
  try {
    plan = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return;
  }
  const style = styles.find(({ id }) => id === plan?.kind);
  if (!style && plan?.kind !== "other") return;
  const players: Record<string, Online> = {
    one: "none",
    friends: "friends",
    many: "many",
  };
  return {
    style: style?.id ?? "",
    view: plan.view === "2d" || plan.view === "3d" ? plan.view : "",
    online: players[String(plan.players)] ?? "none",
    systems: Array.isArray(plan.systems)
      ? ids.filter((id) => (plan.systems as unknown[]).includes(id))
      : [],
    title:
      typeof plan.title === "string"
        ? plan.title.replace(/\s+/g, " ").trim().slice(0, 40)
        : "",
  };
}
