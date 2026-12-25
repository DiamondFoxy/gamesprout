import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import tours from "./tours.json";

describe("short videos", () => {
  it.each(Object.entries(tours))(
    "%s has small files and subtitles in order",
    (id, { seconds, cues }) => {
      for (const kind of ["webm", "mp4", "jpg"]) {
        const { size } = statSync(`public/tours/${id}.${kind}`);
        expect(size, kind).toBeGreaterThan(10_000);
        expect(size, kind).toBeLessThan(1_000_000);
      }
      expect(seconds).toBeGreaterThanOrEqual(20);
      expect(seconds).toBeLessThanOrEqual(40);
      cues.forEach(({ from, text }, i) => {
        const shown = (cues[i + 1]?.from ?? seconds) - from;
        // About three words a second can be read next to a moving picture.
        expect(shown, text).toBeGreaterThan(text.split(" ").length / 3);
      });
    },
  );
  it("has subtitle files that match the text on the page", () => {
    expect(
      execFileSync("node", ["scripts/tours/subtitles.mjs", "--check"], {
        encoding: "utf8",
      }),
    ).toContain("up to date");
  });
});
