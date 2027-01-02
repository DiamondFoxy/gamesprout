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
  it("has 67 plans", () => expect(plans).toHaveLength(67));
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
// Reading all of them for the first time after unpacking can take longer than the usual 5 seconds.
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
}, 30_000);

// Without a start scene, Godot refuses to run a project: "no main scene defined".
it("names a start scene in every Godot project", () => {
  const folder = "public/learning/files/";
  const wrong: string[] = [];
  const empty: string[] = [];
  for (const file of readdirSync(folder)) {
    const files = unzipSync(readFileSync(folder + file), {
      filter: ({ name }) => /project\.godot$|\.tscn$/.test(name),
    });
    for (const name of Object.keys(files)) {
      if (!name.endsWith("project.godot")) continue;
      const main = new TextDecoder()
        .decode(files[name])
        .match(/run\/main_scene="res:\/\/([^"]+)"/g)
        ?.at(-1)
        ?.match(/res:\/\/([^"]+)/)?.[1];
      const at = name.replace("project.godot", "");
      if (!main) wrong.push(`${file}: ${at}`);
      else if (!files[at + main]) empty.push(`${file}: ${at}${main}`);
    }
  }
  expect(wrong).toEqual([]);
  // In these three, the first step is to make this scene and to save it with this name.
  expect(empty).toEqual([
    "gdscript-for-beginners-1-s1.zip: 1-start/main.tscn",
    "godot-4-fundamentals-1-s1.zip: 1-start/player.tscn",
    "godot-4-fundamentals-2-s1.zip: 1-start/control.tscn",
  ]);
}, 60_000);
