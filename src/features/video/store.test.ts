import { expect, it } from "vitest";
import {
  clock,
  currentIndex,
  longestNote,
  mostMarks,
  readVideos,
  resumeAt,
} from "./store";

it("shows times like a clock", () => {
  expect([0, 9.99, 75, 599.9999999, 3675].map(clock)).toEqual([
    "0:00",
    "0:09",
    "1:15",
    "10:00",
    "1:01:15",
  ]);
});

it("continues in the middle, and starts again at the ends", () => {
  const at = (time: number, done = false, length = 30) =>
    resumeAt({ time, done, at: 1, marks: [] }, length);
  expect(at(12)).toBe(12);
  expect(at(1)).toBe(0);
  expect(at(29.5)).toBe(0);
  expect(at(12, true)).toBe(0);
  // The length is not known before the video is loaded.
  expect(at(29.5, false, 0)).toBe(29.5);
});

it("finds the sentence that is shown", () => {
  const list = [{ from: 0.5 }, { from: 5 }, { from: 9 }];
  expect([0, 0.5, 4.9, 4.97, 100].map((t) => currentIndex(list, t))).toEqual([
    -1, 0, 0, 1, 2,
  ]);
});

it("reads saved data and leaves wrong parts out", () => {
  const good = {
    items: {
      "tour:physics": {
        time: 12,
        done: false,
        at: 5,
        marks: [{ id: "a", time: 3, note: "Moon" }],
      },
    },
    speed: 1.5,
    subtitles: "ar",
  };
  expect(readVideos(good)).toEqual(good);
  const empty = { items: {}, speed: 1, subtitles: undefined };
  for (const bad of [undefined, null, 5, "x", [], { items: [1], speed: 90 }])
    expect(readVideos(bad)).toEqual(empty);
  const { items, subtitles } = readVideos({
    subtitles: "klingon",
    items: {
      a: null,
      b: {
        time: "9",
        done: "yes",
        marks: [
          null,
          { id: 1 },
          ...Array.from({ length: 80 }, (_, i) => ({
            id: String(i),
            time: i,
            note: "x".repeat(900),
          })),
        ],
      },
    },
  });
  expect(subtitles).toBeUndefined();
  expect(items.a).toEqual({ time: 0, done: false, at: 0, marks: [] });
  expect(items.b).toMatchObject({ time: 0, done: false });
  expect(items.b.marks).toHaveLength(mostMarks);
  expect(items.b.marks[0].note).toHaveLength(longestNote);
});
