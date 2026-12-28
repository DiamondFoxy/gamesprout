import { beforeEach, describe, expect, it } from "vitest";
import { starters } from "./diagrams";
import { toDrawio } from "./drawio";
import { architecture, guide, styles } from "./games";
import {
  box,
  canLink,
  ends,
  most,
  moved,
  pairOf,
  progress,
  readDiagram,
  without,
  wrap,
  type Diagram,
  type Part,
} from "./model";
import { toSvg } from "./picture";
import { change, openDiagram, redo, settle, undo, usePlan } from "./store";
import { systems, uses } from "./systems";

const plans = styles.flatMap((style) =>
  style.views.map((view) => architecture(style, view)),
);
const all: Diagram[] = [...starters.map(({ diagram }) => diagram), ...plans];
const copy = <T>(value: T) => JSON.parse(JSON.stringify(value)) as T;

describe("ready diagrams", () => {
  it("has the 18 kinds of diagrams and 23 kinds of games of the plan", () => {
    expect(new Set(starters.map(({ id }) => id)).size).toBe(18);
    expect(new Set(styles.map(({ id }) => id)).size).toBe(23);
  });
  it("can be saved and opened again without a change", () => {
    for (const diagram of all)
      expect(readDiagram(copy(diagram)), diagram.name).toEqual(diagram);
  });
  it("explains every part, and connects every system", () => {
    for (const { name, parts, links } of all)
      for (const part of parts) {
        if (part.shape === "title" && !part.about) continue;
        expect(part.about?.length, name + part.id).toBeGreaterThan(20);
        if (part.shape !== "note")
          expect(
            links.some(({ from, to }) => from === part.id || to === part.id),
            `${name}: ${part.text}`,
          ).toBe(true);
      }
  });
  it("puts no part on another one", () => {
    for (const { name, parts } of all)
      parts.forEach((a, i) =>
        parts.slice(i + 1).forEach((b) => {
          const [one, two] = [box(a), box(b)];
          const apart =
            a.x + one.w <= b.x ||
            b.x + two.w <= a.x ||
            a.y + one.h <= b.y ||
            b.y + two.h <= a.y;
          expect(apart, `${name}: ${a.text}, ${b.text}`).toBe(true);
        }),
      );
  });
  it("leads no line of a game plan through a system", () => {
    for (const diagram of plans)
      for (const link of diagram.links) {
        const part = (id: string) => diagram.parts.find((it) => it.id === id)!;
        const [start, end] = ends(link, part(link.from), part(link.to));
        const way = [[start.x, start.y], ...(link.via ?? []), [end.x, end.y]];
        for (const other of diagram.parts) {
          if ([link.from, link.to].includes(other.id)) continue;
          const { w, h } = box(other);
          for (let i = 1; i < way.length; i++) {
            const [[ax, ay], [bx, by]] = [way[i - 1], way[i]];
            const hits =
              Math.max(ax, bx) > other.x &&
              Math.min(ax, bx) < other.x + w &&
              Math.max(ay, by) > other.y &&
              Math.min(ay, by) < other.y + h;
            expect(hits, `${diagram.name}: ${link.id} and ${other.text}`).toBe(
              false,
            );
          }
        }
      }
  });
  it("tells all seventeen things about each game", () => {
    for (const style of styles)
      for (const view of style.views) {
        const list = guide(style, view);
        expect(list).toHaveLength(17);
        for (const { title, items } of list)
          expect(items.join("").length, style.id + title).toBeGreaterThan(10);
      }
  });
  it("uses only known systems", () => {
    for (const [from, to] of uses)
      expect([systems[from], systems[to]]).not.toContain(undefined);
    expect(new Set(uses.map(([from, to]) => from + to)).size).toBe(uses.length);
    // Every system is part of a game.
    const used = new Set(styles.flatMap(({ parts }) => parts));
    expect(Object.keys(systems).filter((id) => !used.has(id as never))).toEqual(
      [],
    );
  });
});

describe("a diagram", () => {
  const small: Diagram = {
    name: "Test",
    parts: [
      { id: "a", shape: "step", color: "blue", text: "A", x: 0, y: 0 },
      { id: "b", shape: "choice", color: "red", text: "B", x: 300, y: 0 },
    ],
    links: [{ id: "l", from: "a", to: "b", via: [[200, 20]] }],
  };
  it("refuses broken data", () => {
    const [a, b] = small.parts;
    for (const data of [
      null,
      3,
      {},
      { ...small, name: 5 },
      { ...small, name: "x".repeat(most.name + 1) },
      { ...small, parts: [a, a] },
      { ...small, parts: [a, null] },
      { ...small, parts: [a, { ...b, shape: "toString" }] },
      { ...small, parts: [a, { ...b, color: "__proto__" }] },
      { ...small, parts: [a, { ...b, x: NaN }] },
      { ...small, parts: [a] },
      { ...small, links: [{ id: "l", from: "a", to: "c" }] },
      { ...small, links: [{ ...small.links[0], via: [["1", 2]] }] },
    ])
      expect(readDiagram(data), JSON.stringify(data)).toBeUndefined();
    const extra = readDiagram({
      ...small,
      parts: [a, { ...b, html: "<b>" }],
    });
    expect(JSON.stringify(extra)).not.toContain("html");
  });
  it("breaks long texts and long words", () => {
    expect(wrap("one two three", 7)).toEqual(["one two", "three"]);
    expect(wrap("abcdefghij kl", 4)).toEqual(["abcd", "efgh", "ij", "kl"]);
    expect(wrap("a\n\nb", 9)).toEqual(["a", "", "b"]);
  });
  it("removes the lines of a removed part, and frees lines of a moved one", () => {
    expect(without(small, ["a"]).links).toEqual([]);
    const next = moved(small, new Map([["a", { x: 5, y: 9 }]]));
    expect(next.parts[0]).toMatchObject({ x: 5, y: 9 });
    expect(next.links[0]).not.toHaveProperty("via");
  });
  it("allows one line in each direction, and draws them apart", () => {
    expect(canLink(small, "a", "a")).toBe(false);
    expect(canLink(small, "a", "b")).toBe(false);
    expect(canLink(small, "b", "a")).toBe(true);
    const [there, back] = [
      { id: "1", from: "a", to: "b" },
      { id: "2", from: "b", to: "a" },
    ];
    expect(pairOf(there, [there, back])).toBe(-pairOf(back, [there, back]));
    expect(pairOf(there, [there])).toBe(0);
  });
  it("counts finished parts, but not headings and notes", () => {
    const [a, b] = small.parts;
    const parts = [{ ...a, done: true }, b, { ...b, shape: "note" as const }];
    expect(progress({ ...small, parts })).toEqual({ done: 1, all: 2 });
  });
  it("writes signs of XML as text", () => {
    const text = `<img src=x onerror="1"> & \u0001'`;
    const bad = {
      ...small,
      name: text,
      parts: [{ ...small.parts[0], text, about: text }],
      links: [],
    };
    for (const file of [toSvg(bad), toDrawio(bad)]) {
      expect(file).not.toContain("<img");
      expect(file).not.toContain("\u0001");
    }
  });
  it("draws a straight line between parts that are nearly in one row", () => {
    const at = (id: string, shape: Part["shape"], x: number, y: number) =>
      ({ id, shape, color: "blue", text: id, x, y }) as Part;
    const step = at("a", "step", 0, 0);
    const link = { id: "l", from: "a", to: "b" };
    // A question is higher than a step, so their middles differ by some points.
    let [start, end] = ends(link, step, at("b", "choice", 300, -20));
    expect(end.y).toBeCloseTo(start.y);
    [start, end] = ends(link, step, at("b", "data", 5, 120));
    expect(end.x).toBeCloseTo(start.x);
    // Parts that are clearly apart keep the middle of their side.
    [start, end] = ends(link, step, at("b", "step", 300, 40));
    expect(end.y - start.y).toBe(40);
  });
});

describe("undo", () => {
  beforeEach(() => usePlan.setState(usePlan.getInitialState(), true));
  const rename = (name: string, key?: string) =>
    change({ ...usePlan.getState().diagram, name }, key);
  const name = () => usePlan.getState().diagram.name;
  it("goes back and forward, and takes letters as one step", () => {
    const first = name();
    rename("P", "name");
    rename("Pl", "name");
    settle();
    rename("Plan", "name");
    undo();
    expect(name()).toBe("Pl");
    undo();
    expect(name()).toBe(first);
    undo();
    redo();
    redo();
    expect(name()).toBe("Plan");
    undo();
    rename("Other");
    redo();
    expect(name()).toBe("Other");
  });
  it("brings the last diagram back after a new one was opened", () => {
    rename("Mine");
    openDiagram(starters[3].diagram, "new", starters[3].id);
    expect(name()).toBe(starters[3].diagram.name);
    undo();
    expect(name()).toBe("Mine");
  });
});
