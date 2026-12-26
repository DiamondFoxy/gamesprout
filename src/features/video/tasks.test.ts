import { readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readSubtitles } from "./subtitles";
import videos from "./tasks.json";

it("reads subtitles with steps", () => {
  expect(
    readSubtitles(
      "WEBVTT\r\n\r\n00:00:01.500 --> 00:01:02.000\r\nHello\r\nyou\r\n\r\nstep 2\r\n00:01:02.000 --> 01:00:00.250\r\nNext\r\n",
    ),
  ).toEqual([
    { from: 1.5, to: 62, text: "Hello you", step: undefined },
    { from: 62, to: 3600.25, text: "Next", step: 2 },
  ]);
  expect(readSubtitles("")).toEqual([]);
});

describe("task videos", () => {
  it.each(Object.entries(videos))(
    "%s has a video, a picture and subtitles for each step",
    (id, { engine, seconds }) => {
      const file = "public/learning/tasks/" + id;
      const task = JSON.parse(readFileSync(taskFile(id), "utf8")) as {
        how: Record<string, { steps: unknown[] }>;
      };
      expect(statSync(file + ".mp4").size).toBeGreaterThan(200_000);
      expect(statSync(file + ".mp4").size).toBeLessThan(5_000_000);
      expect(statSync(file + ".jpg").size).toBeGreaterThan(5_000);
      const [en, ar] = ["en", "ar"].map((code) =>
        readSubtitles(readFileSync(`${file}.${code}.vtt`, "utf8")),
      );
      expect(ar.map(({ from, to, step }) => [from, to, step])).toEqual(
        en.map(({ from, to, step }) => [from, to, step]),
      );
      expect(en.at(-1)!.to).toBeCloseTo(seconds, 1);
      // Every step of the task is shown, in order.
      expect(en.flatMap(({ step }) => step ?? [])).toEqual(
        task.how[engine].steps.map((_, index) => index + 1),
      );
      for (const { from, to, text } of en)
        expect(to - from, text).toBeGreaterThan(text.split(" ").length / 3);
      // Without a gap, a jump to a sentence shows the one before it too.
      for (const [index, { to }] of en.slice(0, -1).entries())
        expect(to).toBeLessThan(en[index + 1].from);
      for (const { text } of ar) expect(text).toMatch(/[\u0600-\u06ff]/);
    },
  );
});
const taskFile = (id: string) =>
  `content/learning/${/^(2d|3d)-\d+$/.test(id) ? "chapters" : "tutorials"}/${id}.json`;
