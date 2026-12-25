import { expect, it } from "vitest";
import { kindOf } from "./open-picture";
import { goals, readClip } from "./sprite-lessons";
import {
  cell,
  change,
  frameAt,
  fits,
  limitsFor,
  pixels,
  sheet,
  start,
  startOwn,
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

const limits = limitsFor();
it("keeps the clip inside the grid for every value", () => {
  for (let columns = 1; columns <= limits.columns.max; columns++)
    for (let rows = 1; rows <= limits.rows.max; rows++) {
      const next = change({ ...right, ...walk }, { columns, rows });
      expect(readClip(next)).toEqual(next);
    }
  expect(change(right, { first: 12 })).toMatchObject({ first: 12, last: 12 });
  // A clip of the whole sheet still uses all of it with another grid.
  expect(change(start, { columns: 6 }).last).toBe(12);
  expect(change({ ...start, last: 7 }, { columns: 6 }).last).toBe(7);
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

it("cuts a picture with a border and gaps", () => {
  // Three by two cells of 16 pixels, a border of 2 and gaps of 1.
  const own = { name: "hero.png", width: 54, height: 37 };
  const clip = { ...startOwn(own), columns: 3, rows: 2, border: 2, gap: 1 };
  expect(cell(clip, 1)).toEqual({ x: 2, y: 2, width: 16, height: 16 });
  expect(cell(clip, 6)).toEqual({ x: 36, y: 19, width: 16, height: 16 });
  expect(goals.some((goal) => goal.done({ ...right, own }))).toBe(false);
});

it("never makes a cell smaller than one pixel", () => {
  for (const [width, height] of [
    [1, 1],
    [5, 300],
    [40, 33],
    [4096, 2],
  ]) {
    const own = { name: "x", width, height };
    const limits = limitsFor(own);
    let clip = startOwn(own);
    for (const values of [
      { border: limits.border.max },
      { columns: limits.columns.max },
      { gap: limits.gap.max },
      { rows: limits.rows.max },
    ]) {
      clip = change(clip, values);
      expect(fits(clip)).toBe(true);
      expect(readClip(clip)).toEqual(clip);
    }
  }
});

it("knows a picture by its first bytes", () => {
  const bytes = (text: string) =>
    Uint8Array.from(text, (letter) => letter.charCodeAt(0));
  expect(kindOf(bytes("\x89PNG\r\n\x1a\n...."))).toBe("image/png");
  expect(kindOf(bytes("RIFF1234WEBPVP8 "))).toBe("image/webp");
  expect(kindOf(bytes("\xff\xd8\xff\xe0"))).toBe("image/jpeg");
  expect(kindOf(bytes("<svg onload='x'>"))).toBeUndefined();
  expect(kindOf(bytes(""))).toBeUndefined();
});

it("opens sheets that were saved before borders and gaps", () => {
  const { columns, rows, first, last, rate } = right;
  expect(readClip({ columns, rows, first, last, rate })).toEqual(right);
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
    { border: 1 },
    { own: null },
    { own: { name: "x", width: 1e9, height: 1 } },
    { own: { name: 3, width: 10, height: 10 } },
  ])
    expect(readClip({ ...right, ...part })).toBeUndefined();
  expect(readClip(null)).toBeUndefined();
});
