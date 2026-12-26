import { expect, it } from "vitest";
import cases from "../../../content/ai/idea-cases.json";
import wishes from "../../../content/ai/edit-cases.json";
import arabic from "../../i18n/ar.json";
import { ideaGenres } from "../ai/ideas";
import { starters } from "./diagrams";
import { apply, partNames, readSteps, readWish, type Step } from "./edit";
import { engineNames, styles, type EngineId } from "./games";
import {
  again,
  choose,
  join,
  neededBy,
  readIdea,
  readSaved,
  suggested,
  type ModelReading,
  type Online,
  type Reading,
} from "./idea";
import { planMessages, planSchema, readPlan } from "./idea-model";
import { box, readDiagram, type Diagram } from "./model";
import {
  database,
  estimate,
  needsOf,
  network,
  phases,
  plans,
  planText,
} from "./plan";
import { systems, type SystemId } from "./systems";

const plan = (text: string) => choose(readIdea(text))!;
const none: Omit<Reading, "style" | "online"> = {
  ...{ sure: true, view: "", engine: "" },
  add: new Map(),
  remove: new Set(),
};

it("reads ideas with usual words without a model", () => {
  for (const item of cases.cases.filter(({ set }) => set === "build")) {
    const reading = readIdea(item.text);
    const choice = choose(reading);
    expect(item.style, item.text).toContain(reading.style);
    if (item.view) expect(choice!.view, item.text).toBe(item.view);
    expect(reading.online !== "none", item.text).toBe(item.online);
    for (const id of item.want) expect(choice!.parts, item.text).toContain(id);
    for (const id of item.avoid)
      expect(choice!.parts, item.text).not.toContain(id);
  }
});
it("only names known kinds and systems in the test ideas", () => {
  for (const { style, want, avoid } of cases.cases) {
    for (const id of style) expect(styles.map(({ id }) => id)).toContain(id);
    for (const id of [...want, ...avoid]) expect(systems).toHaveProperty(id);
  }
});
it("understands the ideas of the idea generator in both languages", () => {
  for (const genre of ideaGenres) {
    const { style } = readIdea(genre);
    expect(style, genre).not.toBe("");
    const other = (arabic as Record<string, string>)[genre];
    expect(readIdea(other).style, other).toBe(style);
  }
});
it("says which word named a system, and respects a no", () => {
  const { because, parts } = plan(
    "A survival game with crafting and no enemies",
  );
  expect(because.crafting).toBe("crafting");
  expect(parts).toContain("inventory");
  expect(parts).not.toContain("enemies");
  expect(plan("A 2D platformer, not online").online).toBe("none");
  expect(plan("A racing game in Godot").engine).toBe("godot");
  expect(choose(readIdea("Something nice with a cloud"))).toBeUndefined();
});

it("keeps clear words over the guess of a model", () => {
  const guess: ModelReading = {
    ...{ style: "rpg", view: "3d", online: "many", title: "X" },
    systems: ["quests", "server", "movement"],
  };
  const clear = readIdea("A 2D platformer");
  expect(join(clear, guess).style).toBe("platformer");
  const unclear = readIdea("My grandma walks through a desert, no quests");
  const both = join(unclear, guess);
  expect([both.style, both.view, both.online]).toEqual(["rpg", "3d", "none"]);
  // Unwanted and online parts are not even proposed.
  expect(suggested(unclear, guess, [])).toEqual(["movement"]);
});
it("checks the answer of a model", () => {
  const good = {
    kind: "rpg",
    view: "unknown",
    players: "one",
    systems: ["quests", "lasers"],
    title: " A  b ",
  };
  expect(readPlan(JSON.stringify(good))).toEqual({
    ...{
      style: "rpg",
      view: "",
      online: "none",
      systems: ["quests"],
      title: "A b",
    },
  });
  for (const bad of ["", "null", "[]", "{}", '{"kind":"lasers"}'])
    expect(readPlan(bad)).toBeUndefined();
  expect(planSchema.properties.kind.enum).toHaveLength(styles.length + 1);
  // About 3.5 characters for each token: it has to fit in 2048 with the answer.
  const size = planMessages("x".repeat(1500)).reduce(
    (n, { content }) => n + content.length,
    0,
  );
  expect(size / 3.5).toBeLessThan(2048 - 300);
});

it("changes a plan and keeps what was chosen", () => {
  let choice = plan("A 2D platformer with crafting");
  choice = again(choice, { add: "quests" });
  choice = again(choice, { remove: "enemies" });
  choice = again(choice, { style: "adventure" });
  expect(choice.parts).toEqual(expect.arrayContaining(["crafting", "quests"]));
  expect(choice.parts).not.toContain("enemies");
  // Adding a system brings back what it cannot do without.
  choice = again(choice, { add: "waves" });
  expect(choice.parts).toContain("enemies");
  expect(neededBy("enemies", choice.parts)).toContain("waves");
  choice = again(choice, { online: "many" });
  expect(choice.parts).toContain("database");
  choice = again(choice, { online: "none" });
  expect(choice.parts).not.toContain("server");
});
it("reads saved plans and refuses broken ones", () => {
  const choice = plan("A 3D horror game");
  const saved = { text: "A 3D horror game", choice };
  expect(readSaved(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
  expect(readSaved({ text: "", choice: null })).toEqual({
    text: "",
    choice: null,
  });
  for (const bad of [
    null,
    {},
    { text: "x" },
    { text: "x".repeat(5000), choice: null },
    { text: "", choice: { ...choice, style: "x" } },
    { text: "", choice: { ...choice, view: "4d" } },
    { text: "", choice: { ...choice, parts: ["lasers"] } },
    { text: "", choice: { ...choice, because: { crafting: 3 } } },
    { text: "", choice: { ...choice, engine: "toString" } },
  ])
    expect(readSaved(bad)).toBeUndefined();
});

/** Two parts that cover each other. */
function covered({ parts }: Diagram) {
  return parts.flatMap((one, i) =>
    parts.slice(i + 1).flatMap((two) => {
      const [a, b] = [box(one), box(two)];
      return one.x < two.x + b.w &&
        two.x < one.x + a.w &&
        one.y < two.y + b.h &&
        two.y < one.y + a.h
        ? [`${one.text} / ${two.text}`]
        : [];
    }),
  );
}
it("draws every kind of game for every number of players", () => {
  for (const style of styles)
    for (const view of style.views)
      for (const online of ["none", "friends", "many"] as Online[]) {
        const choice = choose({ ...none, style: style.id, view, online })!;
        const drawn = plans(choice);
        expect(drawn.map(({ id }) => id)).toEqual([
          ...["systems", "roadmap", "flow"],
          ...(online === "none" ? [] : ["network"]),
          ...(online === "many" ? ["database"] : []),
        ]);
        for (const { diagram } of drawn) {
          expect(readDiagram(diagram), diagram.name).toEqual(diagram);
          expect(covered(diagram), diagram.name).toEqual([]);
          const linked = new Set(
            diagram.links.flatMap(({ from, to }) => [from, to]),
          );
          if (diagram !== drawn[0].diagram)
            for (const { id } of diagram.parts) expect(linked).toContain(id);
        }
        // Each system has exactly one place in the order of the work.
        expect(
          phases(choice)
            .flatMap(([, own]) => own)
            .sort(),
        ).toEqual([...choice.parts].sort());
      }
});
it("estimates more work for larger games", () => {
  const points = (style: string, online: Online) =>
    estimate(choose({ ...none, style, online })!).points;
  expect(points("puzzle", "none")).toBeLessThan(points("survival", "none"));
  expect(points("survival", "none")).toBeLessThan(
    points("survival", "friends"),
  );
  expect(points("survival", "friends")).toBeLessThan(
    points("survival", "many"),
  );
  const { size, later } = estimate(
    plan("Online survival game with crafting and friends"),
  );
  expect(size).toBe("large");
  // What the idea names, and what that needs, cannot wait.
  for (const id of ["crafting", "inventory", "server"] as SystemId[])
    expect(later).not.toContain(id);
});
it("fits the lists to the engine and the systems", () => {
  for (const engine of Object.keys(engineNames) as EngineId[])
    for (const { title, items } of needsOf({
      ...plan("An online mmorpg"),
      engine,
    })) {
      expect(items.length, `${engine} ${title}`).toBeGreaterThan(0);
      if (title === "Required software")
        expect(items[0]).toBe(engineNames[engine]);
    }
  const text = planText(
    plan("A 2D platformer in Unity"),
    "A 2D platformer\nabout a frog",
  );
  expect(text).toContain("> A 2D platformer\n> about a frog");
  expect(text).toContain("- [ ] Movement: ");
  expect(text).toContain("(Unity: ");
  expect(text).not.toContain("undefined");
  expect(network(plan("A 2D platformer"))).toBeUndefined();
  expect(database(plan("A racing game with friends online"))).toBeUndefined();
});

const starter = (id: string) =>
  starters.find((item) => item.id === id)!.diagram;
const short = (step: Step) =>
  [
    step.do,
    "part" in step ? step.part : step.name,
    step.do === "rename" ? step.name : "to" in step ? step.to : "",
  ]
    .filter(Boolean)
    .join(":")
    .toLowerCase()
    .replace("ة", "ه");
it("reads simple wishes without a model", () => {
  for (const { diagram, set, text, steps } of wishes.cases) {
    const read = readWish(text, starter(diagram));
    if (set === "rules") {
      expect(read.rest, text).toEqual([]);
      expect(
        read.steps.map((step) => short(step).replace("the ", "")),
        text,
      ).toEqual(steps);
      const { done } = apply(starter(diagram), read.steps);
      expect(done, text).toHaveLength(steps.length);
    } else expect(read.steps, text).toEqual([]);
  }
});
it("does not ignore words that it does not understand", () => {
  const { steps, rest } = readWish(
    "Connect Hurt to Dead and dance. Remove the Hurt state",
    starter("states"),
  );
  expect(rest).toEqual(["Connect Hurt to Dead and dance"]);
  expect(apply(starter("states"), steps).done[0].part).toBe("Hurt");
});
it("changes a diagram step by step, and leaves out the impossible", () => {
  const start = starter("states");
  const { diagram, done } = apply(start, [
    { do: "add", name: "Inventory", to: "Run" },
    { do: "add", name: "Swim", to: "Nowhere" },
    { do: "add", name: "Idle" },
    { do: "connect", part: "Inventory", to: "Dead" },
    { do: "connect", part: "Inventory", to: "Dead" },
    { do: "connect", part: "Run", to: "Run" },
    { do: "rename", part: "Jump", name: "Leap" },
    { do: "done", part: "Leap" },
    { do: "disconnect", part: "Idle", to: "Dead" },
    { do: "remove", part: "Hurt" },
  ]);
  expect(done.map(({ part, to }) => part + ">" + to)).toEqual([
    ...["Inventory>Run", "Inventory>Dead", "Jump>Leap", "Leap>", "Hurt>"],
  ]);
  expect(readDiagram(diagram)).toEqual(diagram);
  expect(covered(diagram)).toEqual([]);
  // A part that the app knows brings its color and its explanation.
  const made = diagram.parts.find(({ text }) => text === "Inventory")!;
  expect(made.about).toContain(systems.inventory.what);
  expect(start.parts).toHaveLength(7);
  for (let i = 0, next = start; i < 30; i++) {
    next = apply(next, [{ do: "add", name: "Part " + i, to: "Run" }]).diagram;
    expect(covered(next), String(i)).toEqual([]);
  }
});
it("checks the steps of a model", () => {
  for (const bad of [
    "",
    "null",
    "{}",
    '{"steps":3}',
    '{"steps":[null,{"do":"explode","part":"Run"},{"do":"connect","part":"Run"},{"do":"add","name":""}]}',
  ])
    expect(readSteps(bad)).toEqual([]);
  expect(readSteps('{"steps":[{"do":"done","part":"Run"}]}')).toHaveLength(1);
  const twice = starter("states");
  expect(
    partNames({
      ...twice,
      parts: [...twice.parts, { ...twice.parts[0], id: "z" }],
    }),
  ).toBeUndefined();
});
