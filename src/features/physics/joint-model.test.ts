import { describe, expect, it } from "vitest";
import { jointGoals, readJoint, unitySpring } from "./joint-lessons";
import {
  change,
  frameRate,
  gravity,
  hold,
  kinds,
  letGo,
  limits,
  reach,
  space,
  start,
  type Joint,
} from "./joint-model";

const go = (values: Partial<Joint> = {}) => letGo({ ...start, ...values });
const far = ({ x, y }: { x: number; y: number }) => Math.hypot(x, y);

describe("rope and rod", () => {
  it("swing in the time that the pendulum formula gives", () => {
    for (const length of [1, 2, 3])
      for (const kind of ["rope", "rod"] as const) {
        const small = go({ kind, length, x: 0.1 * length, y: length });
        expect(small.swing).toBeCloseTo(
          2 * Math.PI * Math.sqrt(length / gravity),
          1,
        );
      }
  });
  it("do not care about the mass", () => {
    expect(go({ mass: 3 })).toEqual(go({ mass: 0.5 }));
  });
  it("never lose or gain height", () => {
    const { frames } = go({ kind: "rod", x: 2, y: 0 });
    const highest = Math.min(...frames.slice(300).map(({ y }) => y));
    expect(highest).toBeGreaterThan(-0.02);
    expect(highest).toBeLessThan(0.05);
  });
  it("keep a rod at its length and let a rope be shorter", () => {
    for (const frame of go({ kind: "rod" }).frames)
      expect(far(frame)).toBeCloseTo(2);
    const slack = go({ x: 1, y: 0 });
    expect(slack.frames[10].x).toBe(1);
    expect(far(slack.frames[10])).toBeLessThan(2);
    expect(slack.longest).toBeLessThanOrEqual(2.001);
    expect(slack.swing).not.toBeNull();
  });
  it("drop straight down and hang still when they start in the middle", () => {
    const drop = go({ x: 0, y: 0 });
    expect(drop.still).toBeCloseTo(Math.sqrt((2 * 2) / gravity), 1);
    expect(drop.swing).toBeNull();
  });
});

describe("spring", () => {
  const spring = { kind: "spring", x: 0, y: 4 } as const;
  it("rests where its pull is as strong as the weight", () => {
    const { frames, still } = go({ ...spring, damping: 10, mass: 2 });
    expect(still).not.toBeNull();
    expect(frames[frames.length - 1].y).toBeCloseTo(
      2 + (2 * gravity) / start.stiffness,
      2,
    );
  });
  it("bounces in the time that the spring formula gives", () => {
    const { bounces } = go({ ...spring, damping: 0 });
    const time = 2 * Math.PI * Math.sqrt(1 / start.stiffness);
    expect(Math.abs(bounces - 10 / time)).toBeLessThanOrEqual(1);
  });
  it("does not count bounces that nobody can see", () => {
    const { bounces, still } = go({ ...spring, y: 5.5, damping: 3 });
    const time = 2 * Math.PI * Math.sqrt(1 / start.stiffness);
    expect(bounces).toBeGreaterThanOrEqual(3);
    expect(bounces).toBeLessThanOrEqual(still! / time + 1);
  });
  it("never pulls the crate through the hook or leaves it at the top", () => {
    for (const length of [1, 2, 3])
      for (const mass of [0.5, 1, 3])
        for (const stiffness of [20, 50, 200])
          for (const damping of [0, 0.2, 3, 10])
            for (const x of [0, 0.05, 2]) {
              const values = { length, mass, stiffness, damping, x, y: 5.5 };
              const { frames, still } = go({ kind: "spring", ...values });
              if (x === 0)
                expect(Math.min(...frames.map(({ y }) => y))).toBeGreaterThan(
                  0.2,
                );
              if (still !== null)
                expect(frames[frames.length - 1].y).toBeGreaterThan(length);
            }
  });
  it("comes to rest sooner with more damping", () => {
    expect(go({ ...spring, damping: 4 }).still!).toBeLessThan(
      go({ ...spring, damping: 2 }).still!,
    );
    expect(go({ ...spring, damping: 0 }).still).toBeNull();
  });
});

it("keeps the crate in the picture for every mix of end values", () => {
  for (const kind of kinds)
    for (const length of [1, 3])
      for (const mass of [0.5, 3])
        for (const stiffness of [20, 200])
          for (const damping of [0, 10])
            for (const x of [-4, 0, 4])
              for (const y of [0, 5.5]) {
                const joint = change(start, {
                  ...{ kind, length, mass, stiffness, damping, x, y },
                });
                expect(readJoint(joint)).toEqual(joint);
                const { frames } = letGo(joint);
                expect(frames.length).toBe(10 * frameRate + 1);
                expect(
                  frames.every(
                    (at) =>
                      at.x >= space.left &&
                      at.x <= space.right &&
                      at.y >= space.top &&
                      at.y <= space.bottom,
                  ),
                ).toBe(true);
              }
});

describe("moving the crate", () => {
  it("lets the other side follow on a rod", () => {
    const rod = change(start, { kind: "rod" });
    expect(change(rod, { x: 2 })).toMatchObject({ x: 2, y: 0 });
    expect(change(rod, { y: 2 })).toMatchObject({ x: 0, y: 2 });
    expect(change({ ...rod, x: -0.8 }, { y: 0 })).toMatchObject({
      x: -2,
      y: 0,
    });
  });
  it("holds a rope inside its length and a spring anywhere", () => {
    expect(far(hold(change(start, { x: 4, y: 4 })))).toBeLessThanOrEqual(2.001);
    expect(change(start, { x: 0.5, y: 1 })).toMatchObject({ x: 0.5, y: 1 });
    expect(change(start, { kind: "spring", ...reach })).toMatchObject(reach);
    expect(change(start, { x: 3, y: -3 })).toMatchObject({ x: 2, y: 0 });
  });
  it("keeps a tight rope tight when its length changes", () => {
    for (const length of [1, 2.5, 3])
      expect(far(hold(change(start, { length })))).toBeCloseTo(length, 1);
    expect(change({ ...start, x: 0, y: 1 }, { length: 3 }).y).toBe(1);
  });
});

it("reaches each goal, and none at the start", () => {
  const done = (joint: Joint) =>
    jointGoals.map((goal) => goal.done(joint, letGo(joint)));
  expect(done(start)).toEqual([false, false, false]);
  expect(done(change(start, { x: 1.5 }))).toEqual([true, false, false]);
  expect(done(change(start, { length: 3 }))).toEqual([true, true, false]);
  const spring = change(start, { kind: "spring", x: 0, y: 4 });
  expect(done(spring)).toEqual([false, false, false]);
  expect(done({ ...spring, damping: 3 })).toEqual([false, false, true]);
});

it("gives the spring in the values that Unity asks for", () => {
  const { frequency, ratio } = unitySpring({
    ...start,
    mass: 1,
    stiffness: 100,
    damping: 2,
  });
  expect(frequency).toBeCloseTo(1.59, 2);
  expect(ratio).toBeCloseTo(0.1);
});

it("refuses damaged saved joints", () => {
  expect(readJoint(start)).toEqual(start);
  for (const part of [
    { kind: "chain" },
    { length: limits.length.max + 1 },
    { damping: NaN },
    { x: 5 },
    { y: -1 },
    { mass: "1" },
  ])
    expect(readJoint({ ...start, ...part })).toBeUndefined();
  expect(readJoint(null)).toBeUndefined();
});
