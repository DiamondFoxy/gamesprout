import { describe, expect, it } from "vitest";
import { goals } from "./lessons";
import {
  addShot,
  at,
  blendOf,
  cameraAt,
  cameraNow,
  maxShots,
  moveShot,
  picture,
  removeShot,
  start,
  startOf,
  things,
  total,
  type Move,
  type Shot,
  type Size,
  type Subject,
  type Thing,
} from "./model";

const shot = (change: Partial<Shot> = {}): Shot => ({
  ...start[0],
  ...change,
});
const find = (value: Shot, part: number, thing: Thing) =>
  picture(cameraAt(value, part)).find((item) => item.thing === thing)!;

describe("camera", () => {
  it("fills more of the picture from wide to close-up", () => {
    const seen = (size: Size) =>
      find(shot({ size }), 0, "hero").scale * things.hero.height;
    expect(seen("wide") / 2).toBeCloseTo(0.25);
    expect(seen("medium") / 2).toBeCloseTo(0.7);
    expect(seen("close") / 2).toBeCloseTo(1.8);
  });
  it("ends every movement with the subject in the same place", () => {
    for (const subject of ["hero", "monster", "tower"] as Subject[])
      for (const move of ["pan", "dolly", "zoom"] as Move[]) {
        const still = find(shot({ subject }), 1, subject);
        const moved = find(shot({ subject, move }), 1, subject);
        expect(moved.x).toBeCloseTo(still.x);
        expect(moved.scale).toBeCloseTo(still.scale);
      }
  });
  it("zooms everything equally, but a dolly changes near things more", () => {
    const growth = (move: Move, thing: Thing) =>
      find(shot({ move }), 1, thing).scale /
      find(shot({ move }), 0, thing).scale;
    expect(growth("zoom", "hero")).toBeCloseTo(1.5);
    expect(growth("zoom", "mountains")).toBeCloseTo(1.5);
    expect(growth("dolly", "hero")).toBeCloseTo(1.5);
    expect(growth("dolly", "mountains")).toBeLessThan(1.05);
  });
  it("turns past everything equally in a pan", () => {
    const moved = (thing: Thing) =>
      find(shot({ move: "pan" }), 1, thing).x -
      find(shot({ move: "pan" }), 0, thing).x;
    expect(moved("hero")).toBeCloseTo(-1);
    expect(moved("mountains")).toBeCloseTo(-1);
  });
  it("never shows the end of the mountains", () => {
    const half = 850 * 1.5 - 5;
    for (const subject of ["hero", "monster", "tower"] as Subject[])
      for (const size of ["wide", "medium", "close"] as Size[])
        for (const move of ["still", "pan", "dolly", "zoom"] as Move[])
          for (const part of [0, 1]) {
            const { x, scale } = find(
              shot({ subject, size, move }),
              part,
              "mountains",
            );
            expect(x - half * scale).toBeLessThan(-1.78);
            expect(x + half * scale).toBeGreaterThan(1.78);
          }
  });
  it("leaves out things behind the camera", () => {
    const close = picture(cameraAt(shot({ size: "close" }), 0));
    expect(close.map((item) => item.thing)).not.toContain("tree");
  });
});

describe("sequence", () => {
  it("plays the shots in order", () => {
    expect(total(start)).toBe(8);
    expect(startOf(start, 2)).toBe(5);
    expect(at(start, 0)).toMatchObject({ index: 0, part: 0, black: 0 });
    expect(at(start, 3).index).toBe(1);
    expect(at(start, 8)).toMatchObject({ index: 2, part: 1, black: 0 });
  });
  it("goes dark only around a fade", () => {
    expect(at(start, 2.99).black).toBe(0);
    expect(at(start, 3).black).toBe(0);
    expect(at(start, 4.99).black).toBeGreaterThan(0.95);
    expect(at(start, 5.01).black).toBeGreaterThan(0.95);
    expect(at(start, 5.6).black).toBe(0);
  });
  it("does not fade after the last shot", () => {
    expect(at([shot({ join: "fade" })], 3).black).toBe(0);
  });
});

describe("blend", () => {
  const two = (change: Partial<Shot> = {}, next: Partial<Shot> = {}) => [
    shot({ join: "blend", ...change }),
    shot({ id: 2, subject: "monster", size: "medium", ...next }),
  ];
  const kinds = {
    subjects: ["hero", "monster", "tower"] as Subject[],
    sizes: ["wide", "medium", "close"] as Size[],
    moves: ["still", "pan", "dolly", "zoom"] as Move[],
  };
  it("never jumps, whatever the two shots are", () => {
    for (const subject of kinds.subjects)
      for (const move of kinds.moves)
        for (const toSize of kinds.sizes)
          for (const toMove of kinds.moves)
            for (const pace of ["linear", "both"] as const) {
              const shots = two(
                { subject, move, pace },
                { size: toSize, move: toMove },
              );
              for (const time of [2, 3]) {
                const before = cameraNow(shots, time - 1e-5);
                const after = cameraNow(shots, time + 1e-5);
                for (const key of ["x", "y", "z", "lens", "turn"] as const)
                  expect(after[key]).toBeCloseTo(before[key], 2);
              }
            }
  });
  it("is halfway in the middle, and slower at its ends when it eases", () => {
    const x = (pace: Shot["pace"], time: number) =>
      cameraNow(two({ pace }), time).x;
    const far = things.monster.x;
    expect(x("both", 2)).toBe(0);
    expect(x("both", 2.5)).toBeCloseTo(far / 2);
    expect(x("linear", 2.5)).toBeCloseTo(far / 2);
    expect(x("linear", 2.1)).toBeCloseTo(far / 10);
    expect(x("both", 2.1)).toBeLessThan(far / 20);
  });
  it("changes no times, and a cut or fade still jumps", () => {
    expect(total(two())).toBe(6);
    expect(at(two(), 2.9).black).toBe(0);
    for (const join of ["cut", "fade"] as const)
      expect(cameraNow(two({ join }), 2.99).x).toBe(0);
  });
  it("is never longer than its shot, and the last shot has none", () => {
    const shots = two({ blend: 3, length: 1 }, { join: "blend" });
    expect(blendOf(shots, 0)).toBe(1);
    expect(blendOf(shots, 1)).toBe(0);
    expect(cameraNow(shots, 0).x).toBe(0);
    expect(cameraNow(shots, 4)).toEqual(cameraAt(shots[1], 1));
  });
  it("never shows the end of the mountains", () => {
    const half = 850 * 1.5 - 5;
    for (const subject of kinds.subjects)
      for (const size of kinds.sizes)
        for (const to of kinds.subjects)
          for (const toSize of kinds.sizes)
            for (const time of [2.25, 2.5, 2.75]) {
              const shots = two(
                { subject, size, move: "zoom" },
                { subject: to, size: toSize, move: "pan" },
              );
              const { x, scale } = picture(cameraNow(shots, time)).find(
                (item) => item.thing === "mountains",
              )!;
              expect(x - half * scale).toBeLessThan(-1.78);
              expect(x + half * scale).toBeGreaterThan(1.78);
            }
  });
  it("reaches its goal only between two different shots", () => {
    const done = (shots: readonly Shot[]) => goals[3].done(shots);
    expect(done(start)).toBe(false);
    expect(done(two({ blend: 1 }))).toBe(false);
    expect(done(two({ blend: 1.5 }))).toBe(true);
    expect(done([shot({ join: "blend", blend: 2 }), shot({ id: 2 })])).toBe(
      false,
    );
  });
});

describe("editing", () => {
  const ids = (shots: readonly Shot[]) => shots.map((item) => item.id);
  it("adds a copy after the chosen shot, up to the limit", () => {
    expect(ids(addShot(start, 1))).toEqual([1, 4, 2, 3]);
    let shots = [...start];
    for (let i = 0; i < 9; i++) shots = addShot(shots, 1);
    expect(shots).toHaveLength(maxShots);
    expect(new Set(ids(shots)).size).toBe(maxShots);
  });
  it("moves shots and stays inside the list", () => {
    expect(ids(moveShot(start, 1, 1))).toEqual([2, 1, 3]);
    expect(ids(moveShot(start, 3, -1))).toEqual([1, 3, 2]);
    expect(ids(moveShot(start, 1, -1))).toEqual([1, 2, 3]);
  });
  it("always leaves one shot", () => {
    expect(ids(removeShot(start, 2))).toEqual([1, 3]);
    expect(removeShot([shot()], 1)).toHaveLength(1);
  });
});
