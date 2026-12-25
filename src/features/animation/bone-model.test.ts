import { expect, it } from "vitest";
import { boneGoals, readArm } from "./bone-lessons";
import {
  ball,
  bones,
  change,
  distance,
  forward,
  inverse,
  limits,
  longest,
  start,
  tooFar,
  touches,
  turnTo,
  wrap,
  type Arm,
} from "./bone-model";

const near = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);
const pull = change(start, { mode: "pull" });

it("moves the lower bone when the upper one turns", () => {
  const straight = forward({ upper: 0, lower: 0 });
  expect(straight.hand.x).toBeCloseTo(longest);
  const up = forward({ upper: 90, lower: 0 });
  expect(up.elbow.y).toBeCloseTo(bones.upper);
  expect(up.hand.y).toBeCloseTo(longest);
  const bent = forward({ upper: 90, lower: -90 });
  expect(bent.elbow).toEqual(up.elbow);
  expect(bent.hand.x).toBeCloseTo(bones.lower);
});

it("puts the hand exactly where it is pulled, with both elbows", () => {
  for (let x = -3; x <= 3; x += 0.25)
    for (let y = -3; y <= 3; y += 0.25)
      for (const side of [1, -1] as const) {
        const far = Math.hypot(x, y);
        if (far < 1.1 || far > longest) continue;
        const angles = inverse({ x, y, side });
        expect(near(forward(angles).hand, { x, y })).toBeLessThan(1e-6);
        expect(Math.sign(angles.lower)).toBe(side);
      }
});

it("stretches toward a place that is too far, and never breaks", () => {
  const far = change(pull, { x: 4, y: 4 });
  expect(tooFar(far)).toBe(true);
  expect(far.lower).toBeCloseTo(0);
  expect(far.upper).toBeCloseTo(45);
  for (const place of [
    { x: 0, y: 0 },
    { x: -4, y: 0 },
    { x: 1e-9, y: 0 },
  ]) {
    const arm = change(pull, place);
    expect(Number.isFinite(arm.upper + arm.lower)).toBe(true);
    expect(readArm(arm)).toEqual(arm);
  }
});

it("does not move the arm when the mode changes", () => {
  for (const [upper, lower] of [
    [-75, 40],
    [130, -110],
    [-180, 150],
    [20, -5],
  ]) {
    const arm = change(start, { upper, lower });
    const pulled = change(arm, { mode: "pull" });
    expect(pulled).toMatchObject({ upper, lower });
    const moved = change(pulled, {});
    expect(near(forward(moved).hand, forward(arm).hand)).toBeLessThan(1e-6);
    expect(moved.lower).toBeCloseTo(lower);
    expect(change(moved, { mode: "turn" }).lower).toBeCloseTo(lower);
  }
  // Out of reach, the turned arm starts where the hand really is.
  const far = change(change(pull, { x: 4, y: 0 }), { mode: "turn" });
  expect(far.x).toBeCloseTo(longest);
});

it("moves the hand only a little for a little pull", () => {
  let arm = change(pull, { x: 3, y: 0 });
  for (let turn = 0; turn <= 360; turn += 2) {
    const next = change(arm, {
      x: 3 * Math.cos((turn * Math.PI) / 180),
      y: 3 * Math.sin((turn * Math.PI) / 180),
    });
    expect(near(forward(next).elbow, forward(arm).elbow)).toBeLessThan(0.1);
    arm = next;
  }
});

it("turns the elbow only as far as it goes", () => {
  expect(turnTo(start, "lower", 170).lower).toBe(limits.lower.max);
  expect(turnTo(start, "lower", 190).lower).toBe(limits.lower.max);
  expect(turnTo(start, "upper", 200).upper).toBe(-160);
  expect([wrap(180), wrap(-180), wrap(540), wrap(0)]).toEqual([
    180, -180, 180, 0,
  ]);
});

it("reaches the goals both ways, and none at the start", () => {
  const done = (arm: Arm) => boneGoals.map((goal) => goal.done(arm));
  expect(done(start)).toEqual([false, false, false]);
  expect(done(pull)).toEqual([false, false, false]);
  const { x, y } = ball;
  const pulled = change(pull, { x, y });
  expect(distance(pulled)).toBeCloseTo(0);
  expect(done(pulled)).toEqual([false, true, false]);
  expect(done(change(pulled, { side: -1 }))).toEqual([false, true, true]);
  // Whole degrees, as on the sliders, are fine enough.
  const angles = inverse({ x, y, side: 1 });
  const turned = change(start, {
    upper: Math.round(angles.upper),
    lower: Math.round(angles.lower),
  });
  expect(touches(turned)).toBe(true);
  expect(done(turned)).toEqual([true, false, false]);
});

it("refuses damaged saved arms", () => {
  expect(readArm(JSON.parse(JSON.stringify(start)))).toEqual(start);
  for (const part of [
    { mode: "push" },
    { upper: 181 },
    { lower: NaN },
    { side: 0 },
    { x: "1" },
  ])
    expect(readArm({ ...start, ...part })).toBeUndefined();
  expect(readArm(null)).toBeUndefined();
});
