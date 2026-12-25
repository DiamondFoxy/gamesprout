import { expect, it } from "vitest";
import { fromSaved, toSaved, type Entry } from "./chats";
import type { Chunk } from "./knowledge";

const chunk = { id: "glossary:collider", title: "Collider" } as Chunk;
const entry = (values: Partial<Entry>): Entry => ({
  id: 1,
  question: "What is a collider?",
  text: "A shape.",
  hits: [{ chunk, score: 4 }],
  state: "done",
  ai: true,
  personal: false,
  keep: true,
  ...values,
});

it("saves only finished questions that may be kept", () => {
  const saved = toSaved([
    entry({}),
    entry({ keep: false }),
    entry({ personal: true }),
    entry({ state: "error" }),
    entry({ state: "refused" }),
    entry({ state: "writing" }),
    entry({ state: "stopped", ai: false, guide: chunk }),
  ]);
  expect(saved).toEqual([
    {
      question: "What is a collider?",
      text: "A shape.",
      ai: true,
      stopped: false,
      guide: null,
      sources: ["glossary:collider"],
    },
    {
      question: "What is a collider?",
      text: "A shape.",
      ai: false,
      stopped: true,
      guide: "glossary:collider",
      sources: ["glossary:collider"],
    },
  ]);
});

it("opens a chat again, also when a lesson is gone", () => {
  const saved = toSaved([entry({ guide: chunk })]);
  const [again] = fromSaved(saved, () => chunk, 7);
  expect(again).toEqual(
    entry({ id: 7, guide: chunk, hits: [{ chunk, score: 0 }] }),
  );
  expect(fromSaved(saved, () => undefined, 1)[0]).toMatchObject({
    text: "A shape.",
    hits: [],
    guide: undefined,
  });
});
