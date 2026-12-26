import { expect, it } from "vitest";
import { readAnimation } from "../animation/lessons";
import { addKey, start as keys } from "../animation/model";
import { readShots } from "../cinematics/lessons";
import { start as shots } from "../cinematics/model";
import { controls, places, readValues } from "../physics/lessons";
import { start as values } from "../physics/model";
import {
  checkName,
  freeName,
  longestName,
  readWorkFile,
  readWorks,
  workFile,
} from "./saved-work";

const copy = (value: unknown): unknown => JSON.parse(JSON.stringify(value));
const animation = { keys, loop: true, onion: false, rate: 24 };

it("opens what each lab saved, without a change", () => {
  expect(readValues(copy(values))).toEqual(values);
  expect(readAnimation(copy(animation))).toEqual(animation);
  expect(readShots(copy(shots))).toEqual(shots);
  for (const [, gravity] of places)
    expect(readValues({ ...values, gravity })).toBeDefined();
  for (const { key, min, max } of controls)
    for (const value of [min, max])
      expect(readValues({ ...values, [key]: value })).toBeDefined();
  // Added keyframes have uneven times and poses.
  const more = addKey(addKey(keys, 0.05), 1.33);
  expect(readAnimation(copy({ ...animation, keys: more }))?.keys).toHaveLength(
    5,
  );
});

it("opens cutscenes that were saved before blends", () => {
  const old = shots.map(({ subject, size, move, length, join }) => ({
    ...{ subject, size, move, length, join },
  }));
  expect(readShots(copy(old))).toEqual(shots);
});

it("refuses damaged work", () => {
  for (const data of [null, undefined, 3, "x", [], {}, [null], { keys: [1] }]) {
    expect(readValues(data)).toBeUndefined();
    expect(readAnimation(data)).toBeUndefined();
    expect(readShots(data)).toBeUndefined();
  }
  expect(readValues({ ...values, mass: 0 })).toBeUndefined();
  expect(readValues({ ...values, bounce: NaN })).toBeUndefined();
  const wrong = [
    { rate: 1000 },
    { loop: "yes" },
    { keys: [keys[0]] },
    { keys: [null, keys[1]] },
    { keys: [...keys].reverse() },
    { keys: [keys[0], { ...keys[1], ease: "toString" }] },
    { keys: [keys[0], { ...keys[1], size: 900 }] },
  ];
  for (const part of wrong)
    expect(readAnimation({ ...animation, ...part })).toBeUndefined();
  expect(readShots([{ ...shots[0], length: 1e9 }])).toBeUndefined();
  expect(readShots([{ ...shots[0], subject: "dragon" }])).toBeUndefined();
  expect(readShots([{ ...shots[0], blend: 0 }])).toBeUndefined();
  expect(readShots([{ ...shots[0], pace: "toString" }])).toBeUndefined();
  expect(readShots(Array(7).fill(shots[0]))).toBeUndefined();
});

it("leaves out broken entries of a restored backup", () => {
  const good = { id: "a", name: "Moon", at: 1, data: values };
  expect(
    readWorks({ physics: [good, null, { id: 3 }, 7], animation: "no" }),
  ).toEqual({
    physics: [good],
    joints: [],
    hits: [],
    animation: [],
    sprites: [],
    bones: [],
    "3d": [],
    cinematics: [],
    planner: [],
    ideas: [],
  });
  expect(readWorks(undefined).physics).toEqual([]);
});

it("asks for a new name", () => {
  const list = [{ id: "a", name: "Moon", at: 1, data: values }];
  expect(checkName(list, "  Mars ")).toEqual({ name: "Mars" });
  expect(checkName(list, "  ").problem).toBeDefined();
  expect(checkName(list, "moon").problem).toBeDefined();
  expect(checkName(list, "moon", "a")).toEqual({ name: "moon" });
});

it("reads its own files and refuses others", () => {
  const work = { id: "a", name: "Moon", at: 5, data: values };
  const file = workFile("physics", work);
  expect(readWorkFile(file, "physics")).toEqual({ name: "Moon", data: values });
  expect(readWorkFile(file, "bones").problem).toContain("another lab");
  for (const text of ["", "null", "5", "[]", "{}", '{"kind":"lab-work"}'])
    expect(readWorkFile(text, "physics").problem).toContain("does not hold");
});

it("finds a free name for imported work", () => {
  const list = ["Moon", "moon (2)"].map((name, at) => ({
    ...{ id: name, name, at, data: 0 },
  }));
  expect(freeName(list, "Mars")).toBe("Mars");
  expect(freeName(list, " Moon ")).toBe("Moon (3)");
  expect(freeName([], "x".repeat(200)).length).toBeLessThanOrEqual(longestName);
});
