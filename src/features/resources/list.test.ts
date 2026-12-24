import { describe, expect, test } from "vitest";
import { credit, findResources, paid, resources, rules, types } from "./list";

const ids = (...input: Parameters<typeof findResources>) =>
  findResources(...input).map((item) => item.id);

describe("free resources", () => {
  test("every value has a label and every filter finds something", () => {
    for (const item of resources) {
      expect(credit[item.credit], item.id).toBeTruthy();
      expect(paid[item.commercial], item.id).toBeTruthy();
    }
    for (const [type] of types) expect(ids("", type, "any")).not.toEqual([]);
    for (const [rule] of rules) expect(ids("", "all", rule)).not.toEqual([]);
  });
  test("combines the type, the licence and the search words", () => {
    expect(ids("", "music", "no-credit")).toContain("pixabay");
    expect(ids("", "music", "no-credit")).not.toContain("incompetech");
    expect(ids("pixel art", "all", "open")).toContain("libresprite");
    expect(ids("  KENNEY ", "all", "cc0")).toEqual(["kenney"]);
    expect(ids("nothing like this", "all", "any")).toEqual([]);
  });
  test("does not promise a use that depends on the file", () => {
    expect(ids("", "all", "sell")).not.toContain("freesound");
    expect(ids("", "all", "no-credit")).not.toContain("freesound");
  });
  test("searches the translated words too", () => {
    const arabic = (text: string) => (text === "Fonts" ? "خطوط" : text);
    expect(ids("خطوط", "all", "any", arabic)).toEqual(["google-fonts"]);
  });
});
