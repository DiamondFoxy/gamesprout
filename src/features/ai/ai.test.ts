import { describe, expect, test } from "vitest";
import guide from "../../../content/ai/errors.json";
import pack from "../../../content/ai/knowledge.json";
import { agents, agentById, namedEngine } from "./agents";
import { excerpt, findPlaces, knownErrors } from "./errors";
import { makeIdea } from "./ideas";
import { createSearch, type Chunk } from "./knowledge";
import { buildMessages, tokens } from "./prompt";
import { arabicSubject, toEnglish } from "./arabic";
import { classify } from "./scope";
import { recommend, type LocalModel } from "./service";
import arabicCases from "../../../content/ai/arabic-cases.json";
import searchCases from "../../../content/ai/search-cases.json";
import scopeCases from "../../../content/ai/scope-cases.json";

describe("scope", () => {
  test.each(scopeCases.in)("allows: %s", (q) => expect(classify(q)).toBe("in"));
  test.each(scopeCases.out)("does not answer: %s", (q) =>
    expect(classify(q)).not.toBe("in"),
  );
  test("short follow-ups only count inside a conversation", () => {
    expect(classify("Why?")).toBe("unclear");
    expect(classify("Why?", true)).toBe("in");
    expect(classify("What is the weather tomorrow?", true)).toBe("out");
  });
});

describe("knowledge search", () => {
  const search = createSearch(pack as Chunk[]);
  test.each(searchCases as [string, string, string][])(
    "%s",
    (query, engine, expected) => {
      const errors = knownErrors(query).map((error) => "error:" + error.id);
      const ids = search(query, engine, 3, errors).map((hit) => hit.chunk.id);
      // An empty expectation means the app must not claim a source.
      if (expected)
        expect(ids.some((id) => id.startsWith(expected))).toBe(true);
      else expect(ids).toEqual([]);
    },
  );
  test("keeps other engines out and returns nothing for unknown words", () => {
    for (const { chunk } of search("collision and gravity", "godot", 8))
      expect(["", "godot"]).toContain(chunk.engine);
    expect(search("zzqx blorptastic")).toEqual([]);
    expect(search("")).toEqual([]);
  });
  test("every entry links to a page in the app", () => {
    for (const chunk of pack)
      if (chunk.kind !== "guide")
        expect(chunk.to).toMatch(/^\/(glossary|lesson|chapters|assistant)/);
  });
});

describe("Arabic questions", () => {
  const search = createSearch(pack as Chunk[]);
  const find = (query: string, engine = "") =>
    search(toEnglish(query), engine, 3).map((hit) => hit.chunk.id);
  // As in the app: an unclear question with a close lesson is about games.
  const allowed = (query: string) =>
    classify(query) === "in" ||
    (classify(query) === "unclear" && find(query).length > 0);
  test.each(arabicCases.in)("allows: %s", (q) => expect(allowed(q)).toBe(true));
  test.each(arabicCases.out)("does not answer: %s", (q) =>
    expect(allowed(q)).toBe(false),
  );
  test.each(arabicCases.search as [string, string, string][])(
    "finds a lesson: %s",
    (query, engine, expected) => {
      const ids = find(query, engine);
      if (expected)
        expect(ids.some((id) => id.startsWith(expected))).toBe(true);
      else expect(ids).toEqual([]);
    },
  );
  test("reads prefixes, endings, vowel marks and longer phrases", () => {
    expect(toEnglish("وبالكود")).toBe("code");
    expect(toEnglish("للعبتي")).toBe("game");
    expect(toEnglish("لُعْبَة")).toBe("game");
    expect(toEnglish("قفزة مزدوجة")).toBe("double jump");
    expect(toEnglish("move my player")).toBe("move my player");
    expect(toEnglish("كيف أستخدم Rigidbody2D؟")).toContain("Rigidbody2D");
  });
  test("does not confuse a main menu with a president", () => {
    expect(arabicSubject("القائمة الرئيسية")).toBeUndefined();
    expect(arabicSubject("رئيس الوزراء")).toBe("elsewhere");
    // A game about another subject is still a game.
    expect(classify("لعبة طبخ")).toBe("in");
  });
  test("short Arabic follow-ups only count inside a conversation", () => {
    expect(classify("لماذا؟")).toBe("unclear");
    expect(classify("لماذا؟", true)).toBe("in");
    expect(classify("أعطني مثالًا", true)).toBe("in");
    expect(classify("ما هي عاصمة فرنسا؟", true)).toBe("out");
  });
});

describe("error help", () => {
  test("reads Unity, Unreal, Godot, Roblox and Python locations", () => {
    expect(findPlaces("Player.Update () (at Assets/Player.cs:12)")[0]).toEqual({
      file: "Assets/Player.cs",
      line: 12,
    });
    expect(
      findPlaces("Assets/Scripts/Enemy.cs(14,22): error CS1002: ; expected")[0],
    ).toEqual({ file: "Assets/Scripts/Enemy.cs", line: 14, column: 22 });
    expect(findPlaces("C:\\Game\\Hero.cpp(33): error C2065")[0]).toMatchObject({
      file: "C:\\Game\\Hero.cpp",
      line: 33,
    });
    expect(findPlaces("res://player.gd:8 - Parse Error")[0]).toMatchObject({
      file: "res://player.gd",
      line: 8,
    });
    expect(
      findPlaces("Workspace.Part.Script:5: attempt to index nil")[0],
    ).toMatchObject({ file: "Workspace.Part.Script", line: 5 });
    expect(findPlaces('File "main.py", line 3')[0].line).toBe(3);
  });
  test("puts the first error first", () => {
    const log = "error CS1002: ; expected\nerror CS0246: type not found";
    expect(knownErrors(log).map((e) => e.id)).toEqual([
      "unity-cs1002",
      "unity-cs0246",
    ]);
    expect(knownErrors("all good")).toEqual([]);
  });
  test("every guide pattern is valid and every entry is complete", () => {
    expect(new Set(guide.map((e) => e.id)).size).toBe(guide.length);
    for (const entry of guide) {
      expect(() => new RegExp(entry.match, "i")).not.toThrow();
      expect(entry.cause && entry.fix && entry.simpler).toBeTruthy();
    }
  });
  test("shows lines around the error only when the line exists", () => {
    expect(excerpt("a\nb\nc\nd\ne", 3, 1).map((l) => l.number)).toEqual([
      2, 3, 4,
    ]);
    expect(excerpt("a", 9)).toEqual([]);
  });
});

describe("prompt", () => {
  const search = createSearch(pack as Chunk[]);
  test("stays inside the smallest model's memory", () => {
    const long = "word ".repeat(4000);
    const messages = buildMessages({
      agent: agentById("debugging"),
      engine: "Unity",
      level: "Beginner",
      language: "English",
      hits: search("collider rigidbody gravity", "unity", 3),
      file: { name: "Player.cs", text: long },
      history: [
        { role: "user", content: long },
        { role: "assistant", content: long },
        { role: "user", content: "short" },
        { role: "assistant", content: "reply" },
      ],
      question: "Why does it fall?",
      context: 3072,
      reply: 900,
    });
    const used = messages.reduce((sum, m) => sum + tokens(m.content), 0);
    expect(used).toBeLessThanOrEqual(3072 - 900);
    expect(messages[0].role).toBe("system");
    expect(messages[1].role).toBe("user");
    expect(messages.at(-1)!.content).toContain("Why does it fall?");
  });
});

test("there are 18 specialists with unique ids and in-scope examples", () => {
  expect(new Set(agents.map((a) => a.id)).size).toBe(18);
  for (const agent of agents) expect(classify(agent.example)).toBe("in");
});
test("uses the engine that a question names", () => {
  expect(namedEngine("How do I jump in Unity?")).toBe("unity");
  expect(namedEngine("Make a room in Game Maker")).toBe("gamemaker");
  expect(namedEngine("Unity or Godot for a first game?")).toBe("");
  expect(namedEngine("Import a model from Blender")).toBe("");
  expect(namedEngine(toEnglish("كيف أحرك اللاعب في يونيتي"))).toBe("unity");
  const search = createSearch(pack as Chunk[]);
  const question =
    "Write a script that moves my player left and right in Unity";
  expect(search(question, namedEngine(question), 3)[0].chunk.engine).toBe(
    "unity",
  );
});
test("recommends a model that fits the computer's memory", () => {
  const models = [4, 6, 8, 12].map(
    (ram) => ({ id: String(ram), ram }) as LocalModel,
  );
  const gb = 1024 ** 3;
  expect(recommend(models, 3.8 * gb)?.id).toBe("4");
  expect(recommend(models, 7.7 * gb)?.id).toBe("8");
  expect(recommend(models, 32 * gb)?.id).toBe("12");
  expect(recommend(models, 2 * gb)).toBeNull();
});
test("an idea is repeatable and respects the chosen genre", () => {
  expect(makeIdea(7)).toEqual(makeIdea(7));
  expect(makeIdea(7, "racing game").pitch).toContain("racing game");
  expect(makeIdea(7)).not.toEqual(makeIdea(8));
});
