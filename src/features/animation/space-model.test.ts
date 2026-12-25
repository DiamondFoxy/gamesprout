import { describe, expect, it } from "vitest";
import { readBox } from "./space-lessons";
import {
  axisNames,
  distance,
  fits,
  isThere,
  placeOf,
  pointOf,
  project,
  rules,
  shown,
  start,
  target,
  turnShown,
  visibleSides,
  type Box,
} from "./space-model";

const engines = ["unity", "unreal", "godot"] as const;
const behind = { around: 0, above: 0 };
const numbers = (engine: (typeof engines)[number], box = target) =>
  axisNames.map((axis) => shown(engine, axis, box).value);

describe("a box in three engines", () => {
  it("has the axes of each engine", () => {
    // Right 2, up 1 and forward 1.
    expect(numbers("unity")).toEqual([2, 1, 1]);
    expect(numbers("godot")).toEqual([2, 1, -1]);
    expect(numbers("unreal")).toEqual([100, 200, 100]);
    expect(engines.map((engine) => rules[engine].up)).toEqual(["y", "z", "y"]);
  });
  it("turns with the clock in left-handed engines", () => {
    expect(engines.map((engine) => turnShown(engine, 45))).toEqual([
      45, 45, -45,
    ]);
    // A quarter turn with the clock: the front looks to the right.
    const front = pointOf({ ...start, turn: 90 }, 0, 0, 1);
    expect(front.right).toBeCloseTo(1);
    expect(front.forward).toBeCloseTo(0);
  });
  it("reads back every number it shows", () => {
    for (const engine of engines)
      for (const axis of axisNames) {
        const { place, value, min, max } = shown(engine, axis, target);
        expect(placeOf(engine, axis, value)).toEqual({
          [place]: target[place],
        });
        expect(min).toBeLessThan(max);
      }
    expect(Object.is(shown("godot", "z", start).value, 0)).toBe(true);
  });
});

describe("the target", () => {
  const box: Box = { ...start, ...target };
  it("knows a place, and a perfect fit", () => {
    expect(isThere(start)).toBe(false);
    expect(isThere({ ...start, right: 2, up: 1, forward: 1 })).toBe(true);
    expect(fits({ ...box, turn: 0 })).toBe(false);
    expect(fits({ ...box, tall: 2 })).toBe(false);
    expect(fits(box)).toBe(true);
    expect(distance(start, target)).toBeCloseTo(Math.sqrt(6));
  });
  it("accepts turns that look the same", () => {
    expect(fits({ ...box, turn: -135 })).toBe(true);
    expect(fits({ ...box, wide: 1, deep: 2, turn: -45 })).toBe(true);
    expect(fits({ ...box, wide: 1, deep: 2, turn: 135 })).toBe(true);
    expect(fits({ ...box, wide: 1, deep: 2, turn: 45 })).toBe(false);
    expect(fits({ ...box, turn: -45 })).toBe(false);
  });
});

describe("the picture", () => {
  const right = { ...start, right: 2 };
  const forward = { ...start, forward: 2 };
  it("shows the directions of each view", () => {
    expect(project(right, behind).x).toBeGreaterThan(1.5);
    expect(project(forward, behind).x).toBeCloseTo(0);
    // From above, forward is up on the picture.
    expect(project(forward, { around: 0, above: 90 }).y).toBeLessThan(-1.5);
    // From the right, forward is to the right.
    expect(project(forward, { around: -90, above: 0 }).x).toBeGreaterThan(1.5);
  });
  it("makes near things larger", () => {
    const width = (box: Box) =>
      project(pointOf(box, 0.5, 0, 0), behind).x -
      project(pointOf(box, -0.5, 0, 0), behind).x;
    expect(width({ ...start, forward: -2 })).toBeGreaterThan(width(forward));
  });
  it("draws only the sides that can be seen", () => {
    const seen = (around: number, above: number) =>
      // Taller than the camera, or its top could be seen from every side.
      visibleSides({ ...start, tall: 2 }, { around, above }).map(
        ({ side }) => side,
      );
    expect(seen(0, 0)).toEqual(["back"]);
    expect(seen(0, 90)).toEqual(["top"]);
    expect(seen(180, 0)).toEqual(["front"]);
    expect(seen(-35, 25)).toEqual(["top", "back", "right"]);
    expect(seen(35, 25)).toEqual(["top", "back", "left"]);
  });
});

describe("saved boxes", () => {
  it("are checked before they are opened", () => {
    expect(readBox({ ...start, extra: 1 })).toEqual(start);
    for (const bad of [
      null,
      {},
      { ...start, engine: "other" },
      { ...start, up: -1 },
      { ...start, turn: "45" },
      { ...start, wide: 9 },
    ])
      expect(readBox(bad)).toBeUndefined();
  });
});
