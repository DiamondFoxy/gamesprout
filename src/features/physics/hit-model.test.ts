import { describe, expect, it } from "vitest";
import { hitControls, hitGoals, readAttack } from "./hit-lessons";
import {
  faces,
  hurtboxes,
  lift,
  limits,
  overlap,
  phase,
  start,
  strike,
  type Attack,
} from "./hit-model";

const go = (values: Partial<Attack> = {}) => strike({ ...start, ...values });
const near: Partial<Attack> = { distance: 1.2 };

describe("a strike", () => {
  it("is too short at the start, and hits when it reaches the target", () => {
    expect(go()).toMatchObject({ hit: null, miss: "short" });
    expect(go({ reach: 1.4 }).hit?.part).toBe("body");
    // Touching is not enough: 0.25 + 0.8 is where the body begins at 1.3.
    expect(go({ distance: 1.3 }).miss).toBe("short");
    expect(go({ distance: 1.29 }).hit).not.toBeNull();
  });
  it("hits with the first step of the active time", () => {
    for (const windup of [0.05, 0.3, 0.75, 1]) {
      const { at } = go({ ...near, windup }).hit!;
      expect(at).toBeGreaterThanOrEqual(windup - 1e-6);
      expect(at).toBeLessThan(windup + 1 / 60 + 1e-6);
    }
  });
  it("counts at the head, and goes over it", () => {
    expect(go({ ...near, height: 1.6 }).hit?.part).toBe("head");
    expect(go({ ...near, height: 2.1 }).miss).toBe("above");
  });
  it("misses a target that jumps in time, and not one that jumps late", () => {
    const low = { ...near, height: 0.4, jumps: true };
    expect(go({ ...low, jumpAt: 0.1 }).miss).toBe("jumped");
    expect(go({ ...low, jumpAt: 1 }).hit?.part).toBe("body");
    // It lands into a strike that stays dangerous for longer.
    const late = go({ ...low, jumpAt: 0.1, active: 0.6 }).hit!;
    expect(late.at).toBeGreaterThan(0.7);
  });
  it("can go past the target only in 3D", () => {
    expect(go({ ...near, side: 1, view: "3d" }).miss).toBe("beside");
    expect(go({ ...near, side: 1, view: "2d" }).hit).not.toBeNull();
    expect(go({ ...near, side: 0.3, view: "3d" }).hit).not.toBeNull();
  });
});

it("jumps up and comes back", () => {
  const attack = { ...start, jumps: true, jumpAt: 0.2 };
  expect(lift(attack, 0.2)).toBe(0);
  expect(lift(attack, 0.6)).toBeCloseTo(1.2);
  expect(lift(attack, 1)).toBeCloseTo(0);
  expect(lift(start, 0.6)).toBe(0);
  const { head, body } = hurtboxes(attack, 0.6);
  expect(overlap(head, body)).toBe(false);
});

it("has the phases in order", () => {
  expect([0, 0.3, 0.44, 0.45, 0.84, 0.85].map((t) => phase(start, t))).toEqual([
    "windup",
    "active",
    "active",
    "recovery",
    "recovery",
    "over",
  ]);
});

it("shows one side of a box from the front, and three from above", () => {
  const { body } = hurtboxes(start, 0);
  expect(faces(body, { around: 0, down: 0 })).toHaveLength(1);
  expect(faces(body, { around: 0, down: 25 })).toHaveLength(2);
  expect(faces(body, { around: -30, down: 25 })).toHaveLength(3);
});

it("has goals that are open at the start and can all be reached", () => {
  const done = (attack: Attack) =>
    hitGoals.flatMap((goal, i) => (goal.done(attack, strike(attack)) ? i : []));
  expect(done(start)).toEqual([]);
  expect(done({ ...start, reach: 1.4 })).toEqual([0]);
  expect(done({ ...start, reach: 1.4, height: 1.6 })).toEqual([1]);
  expect(
    done({ ...start, reach: 1.4, height: 0.4, jumps: true, jumpAt: 0.1 }),
  ).toEqual([2]);
  expect(done({ ...start, reach: 1.4, view: "3d", side: 1 })).toEqual([3]);
});

it("gives an answer for every place of the sliders", () => {
  for (const { key } of hitControls)
    for (const value of Object.values(limits[key]))
      for (const view of ["2d", "3d"] as const) {
        const { hit, miss } = go({ [key]: value, view, jumps: true });
        expect(hit === null).toBe(miss !== null);
      }
});

it("reads only attacks that the sliders can make", () => {
  expect(readAttack({ ...start, more: 1 })).toEqual(start);
  for (const broken of [
    null,
    {},
    { ...start, reach: 99 },
    { ...start, view: "4d" },
    { ...start, jumps: 1 },
  ])
    expect(readAttack(broken)).toBeUndefined();
});
