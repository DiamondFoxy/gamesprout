import { describe, expect, it } from "vitest";
import {
  addKey,
  canAdd,
  duration,
  framePoses,
  frameTime,
  maxKeys,
  moveKey,
  poseAt,
  removeKey,
  start,
  type Ease,
  type Key,
} from "./model";

const pair = (ease: Ease): Key[] => [
  { id: 1, time: 0, x: 0, y: 0, turn: 0, size: 1, ease },
  { id: 2, time: 2, x: 10, y: 4, turn: 360, size: 2, ease: "linear" },
];

describe("poses", () => {
  it("passes through every keyframe", () => {
    for (const { time, x, y, turn, size } of start)
      expect(poseAt(start, time)).toEqual({ x, y, turn, size });
  });
  it("changes position, rotation and size together", () => {
    expect(poseAt(pair("linear"), 1)).toEqual({
      x: 5,
      y: 2,
      turn: 180,
      size: 1.5,
    });
  });
  it("holds the first and last pose outside the keyframes", () => {
    const late = pair("linear").map((key) => ({
      ...key,
      time: key.id === 1 ? 0.5 : 1.5,
    }));
    expect(poseAt(late, 0).x).toBe(0);
    expect(poseAt(late, 2).x).toBe(10);
  });
});

it("gives each easing its own movement", () => {
  const x = (ease: Ease, time: number) => poseAt(pair(ease), time).x;
  expect(x("in", 0.5)).toBeLessThan(x("linear", 0.5));
  expect(x("out", 0.5)).toBeGreaterThan(x("linear", 0.5));
  expect(x("both", 0.5)).toBeLessThan(x("linear", 0.5));
  expect(x("both", 1.5)).toBeGreaterThan(x("linear", 1.5));
  expect(x("hold", 1.99)).toBe(0);
  expect(x("hold", 2)).toBe(10);
});

it("shows fewer different poses at a low frame rate", () => {
  expect(framePoses(start, 6)).toHaveLength(13);
  expect(framePoses(start, 60)).toHaveLength(121);
  expect(frameTime(0.32, 6)).toBeCloseTo(1 / 6);
  for (const rate of [6, 12, 24, 60])
    for (let i = 0; i <= rate * duration; i++)
      expect(frameTime(i / rate, rate)).toBeCloseTo(i / rate);
});

describe("editing", () => {
  it("adds a keyframe without moving the picture at that time", () => {
    const keys = addKey(start, 0.4);
    expect(keys.map((key) => key.time)).toEqual([0, 0.4, 1, 2]);
    expect(poseAt(keys, 0.4)).toEqual(poseAt(start, 0.4));
    expect(new Set(keys.map((key) => key.id)).size).toBe(4);
  });
  it("refuses a keyframe on top of another, or too many", () => {
    expect(canAdd(start, 1.02)).toBe(false);
    let keys = [...start];
    for (let i = 1; i < 20; i++) keys = addKey(keys, i / 10 + 0.05);
    expect(keys).toHaveLength(maxKeys);
  });
  it("keeps keyframes in order and inside the clip", () => {
    expect(moveKey(start, 2, 5)[1].time).toBe(1.95);
    expect(moveKey(start, 2, -5)[1].time).toBe(0.05);
    expect(moveKey(start, 3, 9)[2].time).toBe(duration);
    expect(moveKey(start, 1, -1)[0].time).toBe(0);
  });
  it("always leaves two keyframes", () => {
    const two = removeKey(start, 2);
    expect(two.map((key) => key.id)).toEqual([1, 3]);
    expect(removeKey(two, 1)).toHaveLength(2);
  });
});
