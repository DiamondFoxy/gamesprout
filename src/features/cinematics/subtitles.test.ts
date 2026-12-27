import { describe, expect, it } from "vitest";
import { readSubtitles } from "../video/subtitles";
import { goals, readShots } from "./lessons";
import { addShot, lineStart, start, type Shot } from "./model";
import {
  cueAt,
  cuesOf,
  readingTime,
  subtitleFile,
  tooShort,
  twoLines,
} from "./subtitles";

const say = (...lines: Partial<Shot>[]): Shot[] =>
  start.map((shot, i) => ({ ...shot, ...lines[i] }));
const talk = say(
  { who: "Mira", say: "Did you hear that?", wait: 0.5 },
  {},
  { who: "Blob", say: "Run!" },
);

describe("times of subtitles", () => {
  it("follow the shots and leave out empty lines", () => {
    expect(cuesOf(start)).toEqual([]);
    expect(cuesOf(talk)).toMatchObject([
      { shot: 0, from: 0.5, to: 2.7, who: "Mira" },
      { shot: 2, from: 5, to: 6.3, who: "Blob" },
    ]);
    expect(cuesOf(say({ say: "   " }))).toEqual([]);
    // When the shots change places, the words go with them.
    expect(cuesOf([talk[2], talk[0]])[1].from).toBe(3.5);
  });
  it("end with their shot, and tell when that is too early", () => {
    const [long] = cuesOf(say({ say: "a".repeat(60) }));
    expect(long).toMatchObject({ from: 0, to: 3, needs: 5 });
    expect(tooShort(long)).toBe(true);
    expect(cuesOf(talk).some(tooShort)).toBe(false);
    const [late] = cuesOf(say({ say: "Hi", wait: 5 }));
    expect(late).toMatchObject({ from: 2.5, to: 3 });
  });
  it("show one line at a time and none between them", () => {
    const cues = cuesOf(talk);
    expect(cueAt(cues, 0.4)).toBeUndefined();
    expect(cueAt(cues, 0.5)?.who).toBe("Mira");
    expect(cueAt(cues, 2.7)).toBeUndefined();
    expect(cueAt(cues, 5)?.who).toBe("Blob");
  });
  it("count letters of all languages alike", () => {
    expect(readingTime("")).toBe(1);
    expect(readingTime("a".repeat(30))).toBe(3);
    expect(readingTime("هل سمعت ذلك؟")).toBe(1.8);
  });
});

describe("subtitle files", () => {
  const cues = cuesOf(talk);
  it("writes SRT", () => {
    expect(subtitleFile(cues, "srt")).toBe(
      "1\n00:00:00,500 --> 00:00:02,700\nMira: Did you hear that?\n\n" +
        "2\n00:00:05,000 --> 00:00:06,300\nBlob: Run!\n",
    );
  });
  it("writes WebVTT that the video player can read", () => {
    const file = subtitleFile(cues, "vtt");
    expect(file).toContain("WEBVTT\n\n00:00:00.500 --> 00:00:02.700\n<v Mira>");
    expect(readSubtitles(file)).toHaveLength(2);
    expect(readSubtitles(file)[1]).toMatchObject({ from: 5, to: 6.3 });
  });
  it("keeps signs from breaking WebVTT", () => {
    const file = subtitleFile(
      cuesOf(say({ who: "A>B", say: "1 --> 2 <b> & more" })),
      "vtt",
    );
    expect(file).toContain("<v A&gt;B>1 --&gt; 2 &lt;b&gt; &amp; more");
    expect(file.match(/-->/g)).toHaveLength(1);
  });
  it("writes JSON", () => {
    expect(JSON.parse(subtitleFile(cues, "json"))[1]).toEqual({
      ...{ shot: 3, from: 5, to: 6.3 },
      ...{ who: "Blob", text: "Run!" },
    });
  });
  it("cuts long texts into two similar lines without losing a word", () => {
    const text =
      "Then we should run, right now, before it finds us and the others too!";
    const lines = twoLines(text);
    expect(lines).toHaveLength(2);
    expect(lines.join(" ")).toBe(text);
    expect(Math.max(...lines.map((line) => line.length))).toBeLessThan(43);
    expect(twoLines("Short.")).toEqual(["Short."]);
    expect(twoLines("a".repeat(60))).toHaveLength(1);
  });
});

describe("subtitles in a cutscene", () => {
  it("does not copy the words into a new shot", () => {
    expect(addShot(talk, 1)[1]).toMatchObject(lineStart);
  });
  it("reaches the goal only with two lines that can be read", () => {
    const done = goals.at(-1)!.done;
    expect(done(start)).toBe(false);
    expect(done(talk)).toBe(true);
    expect(done(say({ say: "Hi" }))).toBe(false);
    expect(done(say({ say: "a".repeat(80) }, {}, { say: "Hi" }))).toBe(false);
  });
  it("opens saved cutscenes, also those without words", () => {
    expect(readShots(JSON.parse(JSON.stringify(talk)))).toEqual(talk);
    const old = start.map((shot) =>
      Object.fromEntries(
        Object.entries(shot).filter(([key]) => !(key in lineStart)),
      ),
    );
    expect(readShots(old)).toEqual(start);
    for (const wrong of [
      { say: 5 },
      { say: "a".repeat(85) },
      { who: "a".repeat(21) },
      { wait: -1 },
      { wait: "1" },
    ])
      expect(readShots([{ ...start[0], ...wrong }])).toBeUndefined();
    // A line break could end a subtitle too early.
    expect(readShots([{ ...start[0], say: "a\n\nb" }])![0].say).toBe("a b");
  });
});
