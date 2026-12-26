// Changes a diagram from a written wish: "add shop after inventory". Simple sentences need
// no model. A model gives the same steps in a fixed form, and every step is checked.
import { normalize } from "../ai/arabic";
import type { Message } from "../ai/prompt";
import { msg } from "../../i18n";
import { explain } from "./games";
import { box, canLink, freePlace, most, newId, without } from "./model";
import type { Color, Diagram, Part, Shape } from "./model";
import { groups, systems, type System } from "./systems";

export type Step =
  | { do: "add"; name: string; to?: string }
  | { do: "remove"; part: string }
  | { do: "done"; part: string }
  | { do: "connect"; part: string; to: string }
  | { do: "disconnect"; part: string; to: string }
  | { do: "rename"; part: string; name: string };

const plain = (text: string) =>
  normalize(text.toLowerCase())
    .replace(/["'“”«».!?؟]/g, "")
    .replace(/^(?:the|a|an)\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
/** The one part that a name means. Nothing when several could be meant. */
export function findPart({ parts }: Diagram, name: string): Part | undefined {
  const wanted = plain(name);
  if (!wanted) return;
  const real = parts.filter(({ shape }) => shape !== "title");
  for (const fits of [
    (text: string) => text === wanted,
    (text: string) => text.startsWith(wanted),
    (text: string) => text.includes(wanted),
    // “the player part” means Player, but “player and dance” is another wish.
    (text: string) =>
      wanted.replace(/ (?:part|box|step|screen|system|state|table)$/, "") ===
      text,
  ]) {
    const found = real.filter(({ text }) => fits(plain(text)));
    if (found.length) return found.length === 1 ? found[0] : undefined;
  }
}

const strip = (text: string) =>
  text
    .trim()
    .replace(/^["'“«]|["'”».!]$/g, "")
    .trim();
type Rule = [RegExp, (found: string[]) => Step];
const rules: Rule[] = [
  [
    /^(?:please )?(?:rename|change the name of) (.+?) (?:to|as|into) (.+)$/i,
    ([, part, name]) => ({ do: "rename", part, name: strip(name) }),
  ],
  [
    /^(?:please )?(?:disconnect|remove the (?:line|arrow|connection)) (?:from |between )?(.+?) (?:from|to|and) (.+)$/i,
    ([, part, to]) => ({ do: "disconnect", part, to }),
  ],
  [
    /^(?:please )?(?:connect|link|draw (?:a line|an arrow) from) (.+?) (?:to|with|and) (.+)$/i,
    ([, part, to]) => ({ do: "connect", part, to }),
  ],
  [
    /^(?:please )?(?:remove|delete|take out) (.+)$/i,
    ([, part]) => ({ do: "remove", part }),
  ],
  [
    /^(?:please )?(?:mark |set )?(.+?) (?:as |is |are )(?:done|finished|ready|complete)$/i,
    ([, part]) => ({ do: "done", part }),
  ],
  [
    /^(?:please )?(?:add|create|insert|put)(?: an?| the)? (.+?)(?: (?:after|below|under|next to|connected to|behind|to) (.+))?$/i,
    ([, name, to]) => ({ do: "add", name: strip(name), ...(to ? { to } : {}) }),
  ],
  [
    /^(?:غي[ّ]?ر|بد[ّ]?ل) اسم (.+?) (?:إلى|الى) (.+)$/,
    ([, part, name]) => ({ do: "rename", part, name: strip(name) }),
  ],
  [
    /^(?:افصل|إفصل) (.+?) (?:عن|من) (.+)$/,
    ([, part, to]) => ({ do: "disconnect", part, to }),
  ],
  [
    /^(?:صل|وصل|وص[ّ]ل|اربط) (?:بين )?(.+?) (?:إلى|الى|مع|و)\s*(.+)$/,
    ([, part, to]) => ({ do: "connect", part, to }),
  ],
  [/^(?:احذف|إحذف|أزل|ازل) (.+)$/, ([, part]) => ({ do: "remove", part })],
  [
    /^(?:أضف|اضف|ضع) (.+?)(?: (?:بعد|تحت|بجانب|إلى|الى) (.+))?$/,
    ([, name, to]) => ({ do: "add", name: strip(name), ...(to ? { to } : {}) }),
  ],
  [/^(?:انتهى|أنهيت|انهيت) (.+)$/, ([, part]) => ({ do: "done", part })],
];
/** Reads simple wishes. `rest` are the sentences that it did not understand. */
export function readWish(wish: string, diagram: Diagram) {
  const steps: Step[] = [];
  const rest: string[] = [];
  const sentences = wish
    .slice(0, 1000)
    // A new sentence, or "and" before the next order.
    .split(
      /[\n;؛]+|\.\s+|,?\s+(?:and|then)\s+(?:then\s+)?(?=(?:add|remove|delete|connect|link|rename|mark|disconnect)\b)|[،,]\s*(?=(?:add|remove|delete|connect|link|rename|mark|disconnect)\b)|\s+(?:ثم\s+|و)(?=(?:أضف|اضف|احذف|صل|اربط|غير|غيّر)\s)/i,
    )
    .map((text) => text.trim().replace(/[.!]$/, ""))
    .filter(Boolean);
  for (const sentence of sentences) {
    const step = rules
      .map(([pattern, make]) => {
        const found = pattern.exec(sentence);
        return found && make(found);
      })
      .find(Boolean);
    // "add" may name a new part, but every other name has to be in the diagram.
    if (
      step &&
      ("part" in step
        ? knows(diagram, steps, step.part)
        : step.name.length <= 60) &&
      (!("to" in step) || !step.to || knows(diagram, steps, step.to))
    )
      steps.push(step);
    else rest.push(sentence);
  }
  return { steps, rest };
}
const knows = (diagram: Diagram, steps: readonly Step[], name: string) =>
  findPart(diagram, name) ??
  steps.find((step) => step.do === "add" && plain(step.name) === plain(name));

/** What was done, as texts with the names of the parts. */
export const said = {
  add: msg("Added “{part}”."),
  remove: msg("Removed “{part}”."),
  done: msg("Marked “{part}” as finished."),
  connect: msg("Connected “{part}” to “{to}”."),
  disconnect: msg("Removed the line between “{part}” and “{to}”."),
  rename: msg("Renamed “{part}” to “{to}”."),
} as const;
export type Said = {
  text: (typeof said)[Step["do"]];
  part: string;
  to: string;
};

/** Does the steps, one after another. A step that is not possible is left out. */
export function apply(start: Diagram, steps: readonly Step[]) {
  let diagram = start;
  const done: Said[] = [];
  for (const step of steps) {
    const before = diagram;
    let part = "";
    let to = "";
    if (step.do === "add") {
      part = step.name.trim().slice(0, 60);
      if (
        !part ||
        diagram.parts.length >= most.parts ||
        diagram.parts.some((item) => plain(item.text) === plain(part))
      )
        continue;
      const near = step.to ? findPart(diagram, step.to) : undefined;
      if (step.to && !near) continue;
      to = near?.text ?? "";
      const made = newPart(diagram, part, near);
      part = made.text;
      diagram = { ...diagram, parts: [...diagram.parts, made] };
      if (near && canLink(diagram, near.id, made.id))
        diagram = {
          ...diagram,
          links: [
            ...diagram.links,
            { id: newId(), from: near.id, to: made.id },
          ],
        };
    } else {
      const one = findPart(diagram, step.part);
      if (!one) continue;
      part = one.text;
      if (step.do === "remove") diagram = without(diagram, [one.id]);
      else if (step.do === "done" || step.do === "rename") {
        const next =
          step.do === "done"
            ? { done: true }
            : { text: step.name.trim().slice(0, 60) };
        if ("text" in next && !next.text) continue;
        if (step.do === "rename") to = step.name.trim().slice(0, 60);
        diagram = {
          ...diagram,
          parts: diagram.parts.map((item) =>
            item.id === one.id ? { ...item, ...next } : item,
          ),
        };
      } else {
        const other = findPart(diagram, step.to);
        if (!other) continue;
        to = other.text;
        if (step.do === "connect") {
          if (!canLink(diagram, one.id, other.id)) continue;
          diagram = {
            ...diagram,
            links: [
              ...diagram.links,
              { id: newId(), from: one.id, to: other.id },
            ],
          };
        } else {
          const lines = diagram.links.filter(
            ({ from, to }) =>
              (from === one.id && to === other.id) ||
              (from === other.id && to === one.id),
          );
          if (!lines.length) continue;
          diagram = without(
            diagram,
            [],
            lines.map(({ id }) => id),
          );
        }
      }
    }
    if (diagram !== before) done.push({ text: said[step.do], part, to });
  }
  return { diagram, done };
}
/** A new part. One that the app knows gets its color and its explanation. */
function newPart(diagram: Diagram, name: string, near?: Part): Part {
  const system: System | undefined = Object.values(
    systems as Record<string, System>,
  ).find((item) => plain(item.name) === plain(name));
  const shape: Shape = system?.shape ?? "step";
  const color: Color = system
    ? groups[system.group][1]
    : (near?.color ?? "blue");
  const part: Part = {
    ...{ id: newId(), shape, color, text: system?.name ?? name, x: 0, y: 0 },
    ...(system ? { about: explain(system) } : {}),
  };
  const { w, h } = box(part);
  const around = near ? box(near) : undefined;
  const wide = Math.max(
    0,
    ...diagram.parts.map((item) => item.x + box(item).w),
  );
  const wanted = near
    ? { x: near.x + around!.w / 2 - w / 2, y: near.y + around!.h + 50 }
    : { x: wide + 60, y: Math.min(0, ...diagram.parts.map((item) => item.y)) };
  // Goes to the side, and then down, until nothing is there.
  const hits = (x: number, y: number) =>
    diagram.parts.some((item) => {
      const size = box(item);
      return (
        x < item.x + size.w + 20 &&
        x + w + 20 > item.x &&
        y < item.y + size.h + 15 &&
        y + h + 15 > item.y
      );
    });
  const { x: from } = wanted;
  while (hits(wanted.x, wanted.y)) {
    wanted.x += 60;
    if (wanted.x > from + 900) {
      wanted.x = from;
      wanted.y += 90;
    }
  }
  return { ...part, ...freePlace(diagram, wanted.x, wanted.y) };
}

const mostNames = 60;
/** Names that a model may use. Nothing when there are too many or two are the same. */
export function partNames({ parts }: Diagram) {
  const names = parts
    .filter(({ shape }) => shape !== "title" && shape !== "note")
    .map(({ text }) => text);
  return names.length &&
    names.length <= mostNames &&
    new Set(names.map(plain)).size === names.length
    ? names
    : undefined;
}
const step = (name: string, fields: Record<string, object>) => ({
  type: "object",
  properties: { do: { const: name }, ...fields },
  required: ["do", ...Object.keys(fields)],
  additionalProperties: false,
});
export function editSchema(names: readonly string[]) {
  const part = { type: "string", enum: names };
  const name = { type: "string", minLength: 1, maxLength: 40 };
  return {
    type: "object",
    properties: {
      steps: {
        type: "array",
        maxItems: 3,
        items: {
          anyOf: [
            step("add", { name, to: part }),
            step("remove", { part }),
            step("done", { part }),
            step("connect", { part, to: part }),
            step("disconnect", { part, to: part }),
            step("rename", { part, name }),
          ],
        },
      },
    },
    required: ["steps"],
    additionalProperties: false,
  };
}
const exampleParts = "Hero, Pet, Bow, Map, Coins, Trailer";
const examples: [string, Step[]][] = [
  ["The hero needs a horse", [{ do: "add", name: "Horse", to: "Hero" }]],
  ["Nobody can shoot in this game", [{ do: "remove", part: "Bow" }]],
  ["I finished drawing the map", [{ do: "done", part: "Map" }]],
  ["The pet should find coins", [{ do: "connect", part: "Pet", to: "Coins" }]],
  ["Call the coins gems", [{ do: "rename", part: "Coins", name: "Gems" }]],
  ["How do I bake bread?", []],
];
export function editMessages(
  wish: string,
  diagram: Diagram,
  names: readonly string[],
): Message[] {
  const named = new Map(diagram.parts.map(({ id, text }) => [id, text]));
  const lines = diagram.links
    .map(({ from, to }) => `${named.get(from)} > ${named.get(to)}`)
    .slice(0, 80);
  return [
    {
      role: "system",
      content: [
        "You change the diagram of a video game. Answer with JSON only: the steps that do exactly what the user asks, and nothing more. One wish is nearly always one step.",
        "add: a new part with a short name. to is the part that leads to it.",
        "remove: deletes a part. done: marks a part as finished.",
        "connect and disconnect: the line between two parts. rename: gives a part another name.",
        "Give no steps when the user asks for something else.",
      ].join("\n"),
    },
    ...examples.flatMap(([wish, steps]): Message[] => [
      { role: "user", content: `Parts: ${exampleParts}\nWish: ${wish}` },
      { role: "assistant", content: JSON.stringify({ steps }) },
    ]),
    {
      role: "user",
      content: `Parts: ${names.join(", ")}\nLines: ${lines.join(", ")}\nWish: ${wish.slice(0, 1000)}`,
    },
  ];
}
export function readSteps(text: string): Step[] {
  let steps: unknown;
  try {
    steps = (JSON.parse(text) as { steps?: unknown } | null)?.steps;
  } catch {
    return [];
  }
  if (!Array.isArray(steps)) return [];
  const isName = (value: unknown) =>
    typeof value === "string" && value.length > 0 && value.length <= most.text;
  return (steps as (Record<string, unknown> | null)[]).filter((item) => {
    switch (item?.do) {
      case "add":
        return isName(item.name) && (item.to === undefined || isName(item.to));
      case "remove":
      case "done":
        return isName(item.part);
      case "connect":
      case "disconnect":
        return isName(item.part) && isName(item.to);
      case "rename":
        return isName(item.part) && isName(item.name);
    }
    return false;
  }) as Step[];
}
