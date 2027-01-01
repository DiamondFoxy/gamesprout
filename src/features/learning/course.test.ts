import { existsSync, readdirSync, readFileSync } from "node:fs";
import { unzipSync } from "fflate";
import { describe, expect, it } from "vitest";
import data from "./device-data.json";
import { planProblems, readCourse } from "./course";
import { indexEntry } from "./structured-content";

const folder = "content/courses/";
const plans = readdirSync(folder).map((file) =>
  readCourse(file.replace(".txt", ""), readFileSync(folder + file, "utf8")),
);
describe("complete courses", () => {
  it("has 45 plans", () => expect(plans).toHaveLength(45));
  it.each(plans.map((plan) => [plan.id, plan] as const))(
    "%s has every part",
    (id, plan) => {
      const path = data.paths.find((entry) => entry.id === id)!;
      expect(planProblems(plan, path.lessons.length)).toEqual([]);
      for (const chapter of plan.chapters) {
        for (const term of chapter.terms)
          expect(indexEntry(term)?.kind, `${id}: ${term}`).toBe("glossary");
        expect(
          existsSync(`public/learning/terms/${chapter.diagram}.svg`),
          `${id}: ${chapter.diagram}`,
        ).toBe(true);
      }
      expect(
        existsSync(`public/learning/files/${plan.project.start}.zip`),
        id,
      ).toBe(true);
      expect(new Set(plan.test.map(({ prompt }) => prompt)).size).toBe(
        plan.test.length,
      );
    },
  );
  it("does not give the right answer away by its length", () => {
    const longest = plans
      .flatMap((plan) => plan.test)
      .filter(({ options: [right, ...wrong] }) =>
        wrong.every((option) => option.length < right.length),
      );
    const all = plans.flatMap((plan) => plan.test).length;
    expect(longest.length / all).toBeLessThan(0.5);
  });
  it("finds what is missing", () => {
    const broken = structuredClone(plans[0]);
    broken.project.must = [];
    broken.chapters.pop();
    expect(planProblems(broken, 7)).toEqual(
      expect.arrayContaining([
        "a chapter for every lesson",
        "checklist of the project",
      ]),
    );
  });
});

// A name such as "/game.yyp" is skipped or refused by some programs that unpack ZIPs.
it("has only safe names in all project ZIPs", () => {
  const folder = "public/learning/files/";
  const zips = readdirSync(folder).filter((file) => file.endsWith(".zip"));
  expect(zips.length).toBeGreaterThan(700);
  const wrong = zips.flatMap((file) => {
    const names: string[] = [];
    unzipSync(readFileSync(folder + file), {
      filter: ({ name }) => (names.push(name), false),
    });
    return names
      .filter((name) => /^\/|\/\/|\\|\.\.\//.test(name))
      .map((name) => `${file}: ${name}`);
  });
  expect(wrong).toEqual([]);
});
