import { expect, it } from "vitest";
import { goals, readClip } from "./sprite-lessons";
import {
  cell,
  change,
  frameAt,
  limits,
  pixels,
  sheet,
  start,
  total,
  walk,
  type Clip,
} from "./sprite-model";

const right: Clip = { ...start, columns: 6, rows: 3 };

it("keeps every drawing inside its own cell of the right grid", () => {
  const used = new Set<number>();
  for (const [x, y, width, height] of pixels) {
    expect([x, y, width, height].every(Number.isInteger)).toBe(true);
    const frame = Math.floor(x / 32) + Math.floor(y / 32) * 6 + 1;
    const box = cell(sheet, frame);
    expect(x + width).toBeLessThanOrEqual(box.x + box.width);
    expect(y).toBeGreaterThanOrEqual(box.y);
    expect(y + height).toBeLessThanOrEqual(box.y + box.height);
    used.add(frame);
  }
  expect(used.size).toBe(total(sheet));
});

it("draws a different picture in every frame", () => {
  const each = Array.from({ length: total(sheet) }, (_, i) => {
    const box = cell(sheet, i + 1);
    return JSON.stringify(
      pixels
        .filter(
          ([x, y]) =>
            Math.floor(x / 32) === box.x / 32 &&
            Math.floor(y / 32) === box.y / 32,
        )
        .map(([x, y, ...rest]) => [x - box.x, y - box.y, ...rest]),
    );
  });
  expect(new Set(each).size).toBe(each.length);
});

it("counts frames from left to right, then down", () => {
  expect(cell(right, 1)).toEqual({ x: 0, y: 0, width: 32, height: 32 });
  expect(cell(right, 7)).toMatchObject({ x: 0, y: 32 });
  expect(cell(right, 18)).toMatchObject({ x: 160, y: 64 });
  expect(cell(start, 6)).toEqual({ x: 48, y: 48, width: 48, height: 48 });
});

it("keeps the clip inside the grid for every value", () => {
  for (let columns = 1; columns <= limits.columns.max; columns++)
    for (let rows = 1; rows <= limits.rows.max; rows++) {
      const next = change({ ...right, ...walk }, { columns, rows });
      expect(readClip(next)).toEqual(next);
    }
  expect(change(right, { first: 12 })).toMatchObject({ first: 12, last: 12 });
  expect(change({ ...right, first: 7 }, { last: 3 })).toMatchObject({
    first: 3,
    last: 3,
  });
});

it("plays the clip again and again", () => {
  const clip = { ...right, ...walk, rate: 10 };
  expect([0, 0.05, 0.1, 0.55, 0.6, 1.3].map((t) => frameAt(clip, t))).toEqual([
    7, 7, 8, 12, 7, 8,
  ]);
});

it("reaches the goals one after the other, and none at the start", () => {
  const done = (clip: Clip) => goals.map((goal) => goal.done(clip));
  expect(done(start)).toEqual([false, false, false]);
  expect(done(right)).toEqual([true, false, false]);
  expect(done({ ...right, ...walk })).toEqual([true, true, false]);
  expect(done({ ...right, ...walk, rate: 12 })).toEqual([true, true, true]);
  // The same frame numbers in another grid are not the walk.
  expect(done({ ...right, ...walk, rows: 4, rate: 12 })).toEqual([
    false,
    false,
    false,
  ]);
});

it("refuses damaged saved clips", () => {
  expect(readClip(right)).toEqual(right);
  for (const part of [
    { columns: 0 },
    { columns: 2.5 },
    { rows: 99 },
    { last: 19 },
    { first: 9 },
    { rate: Infinity },
    { first: "1" },
  ])
    expect(readClip({ ...right, ...part })).toBeUndefined();
  expect(readClip(null)).toBeUndefined();
});
