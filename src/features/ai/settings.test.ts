import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { assistantModels, assistantRules, usageTotals } from "./settings";

describe("assistant rules", () => {
  it("allows everything until an admin changes it", () => {
    expect(assistantRules()).toEqual({ enabled: true, blockedModels: [] });
    expect(assistantRules({ enabled: "no", blockedModels: "lite" })).toEqual({
      enabled: true,
      blockedModels: [],
    });
    expect(
      assistantRules({ enabled: false, blockedModels: ["lite", 3] }),
    ).toEqual({ enabled: false, blockedModels: ["lite"] });
  });
  it("lists the same models as the desktop app", () => {
    const source = readFileSync("src-tauri/src/ai.rs", "utf8");
    const found = [
      ...source.matchAll(
        /Model \{ id: "([^"]+)", name: "([^"]+)", profile: "([^"]+)"/g,
      ),
    ].map(([, id, name, profile]) => ({ id, name, profile }));
    expect(found).toEqual(assistantModels);
  });
});

it("adds up the counts by kind", () => {
  const day = "2026-12-25";
  expect(
    usageTotals([
      { day, kind: "lessons", count: 3 },
      { day, kind: "standard", count: 2 },
      { day, kind: "lite", count: 1 },
      { day, kind: "stopped", count: 1 },
      { day, kind: "error", count: 1 },
    ]),
  ).toEqual({
    questions: 8,
    lessons: 3,
    ai: 3,
    missing: 0,
    refused: 0,
    other: 1,
    error: 1,
  });
});
