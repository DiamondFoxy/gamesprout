import { describe, expect, test } from "vitest";
import cases from "../../../content/ai/fix-cases.json";
import {
  buildFixMessages,
  checkFix,
  diffLines,
  pickSection,
  readFix,
  replaceSection,
} from "./fix";

const script = [
  "using UnityEngine;",
  "",
  "public class Player : MonoBehaviour",
  "{",
  "    Rigidbody2D body;",
  "    void Update()",
  "    {",
  "        body.Sleep();",
  "    }",
  "}",
].join("\n");
const block = (code: string) => "Here:\n```csharp\n" + code + "\n```\nDone.";

describe("section", () => {
  test("uses all of a short file", () => {
    expect(pickSection(script, 8)).toEqual({ from: 1, to: 10, text: script });
  });
  test("takes a whole method from a long file, within the limit", () => {
    const methods = Array.from(
      { length: 60 },
      (_, i) =>
        `    void M${i}()\n    {\n        if (a)\n        {\n            Run(${i});\n        }\n    }\n`,
    ).join("\n");
    const long = `class A\n{\n${methods}\n}\n`;
    const line = long.split("\n").indexOf("            Run(30);") + 1;
    const section = pickSection(long, line);
    expect(section.text).toMatch(/^ {4}void M30\(\)/);
    expect(section.text).toMatch(/\n {4}\}$/);
    expect(pickSection(long, line, 60).text.length).toBeLessThanOrEqual(60);
    expect(pickSection(long, line, 60).text).toContain("Run(30)");
    expect(pickSection(long, 99999).to).toBe(long.split("\n").length);
  });
  test("takes a whole function from an indented language", () => {
    const long =
      "extends Node\n" +
      Array.from(
        { length: 50 },
        (_, i) => `func f${i}():\n\tif x:\n\t\trun(${i})\n`,
      ).join("\n");
    const line = long.split("\n").indexOf("\t\trun(20)") + 1;
    expect(pickSection(long, line).text).toBe(
      "func f20():\n\tif x:\n\t\trun(20)",
    );
  });
});

describe("replacing a section", () => {
  test("keeps every other byte and the line endings", () => {
    const source = "\uFEFFa\r\nb\r\nc\nd\r\n\r\n";
    const section = { from: 2, to: 2, text: "b" };
    expect(replaceSection(source, section, "b1\nb2")).toBe(
      "\uFEFFa\r\nb1\r\nb2\r\nc\nd\r\n\r\n",
    );
    expect(replaceSection("a\nb", { from: 2, to: 2, text: "b" }, "x")).toBe(
      "a\nx",
    );
  });
  test("putting the same text back changes nothing", () => {
    for (const source of [script, script + "\n", script.replace(/\n/g, "\r\n")])
      for (const line of [1, 5, 10]) {
        const section = pickSection(source, line);
        expect(replaceSection(source, section, section.text)).toBe(source);
      }
  });
});

test("compares line by line with real line numbers", () => {
  expect(diffLines("a\nb\nc", "a\nx\nc", 10)).toEqual([
    { kind: "same", text: "a", before: 10, after: 10 },
    { kind: "removed", text: "b", before: 11 },
    { kind: "added", text: "x", after: 11 },
    { kind: "same", text: "c", before: 12, after: 12 },
  ]);
});

describe("reading a model's answer", () => {
  const section = pickSection(script, 8);
  const fixed = script.replace(
    "    void Update()",
    "    void Awake() { body = GetComponent<Rigidbody2D>(); }\n    void Update()",
  );
  test("accepts the full code", () => {
    expect(readFix(block(fixed), section)).toEqual({ text: fixed });
  });
  test("restores indentation that the model removed", () => {
    const part = {
      from: 6,
      to: 9,
      text: script.split("\n").slice(5, 9).join("\n"),
    };
    const flat = "void Update()\n{\n    body.WakeUp();\n}";
    expect(readFix(block(flat), part)).toEqual({
      text: "    void Update()\n    {\n        body.WakeUp();\n    }",
    });
  });
  test("refuses partial, shortened, empty and unchanged code", () => {
    for (const answer of [
      "Add a semicolon.",
      block("body = GetComponent<Rigidbody2D>();"),
      block(fixed.replace("        body.Sleep();", "        // ... rest")),
      block(""),
      block(script),
    ])
      expect(readFix(answer, section)).toHaveProperty("error");
  });
});

test("warns about brackets, large changes and hidden errors", () => {
  expect(checkFix(script, script.replace("Sleep", "WakeUp"))).toEqual([]);
  expect(checkFix(script, script + "\n}")[0]).toContain("brackets");
  expect(
    checkFix(script, script.replace("    }\n", "    // }\n"))[0],
  ).toContain("brackets");
  expect(checkFix(script, "using UnityEngine;").join()).toContain("large part");
  for (const guard of ["if (body == null) return;", "if not body:\n\treturn"])
    expect(checkFix("a", "a\n" + guard).join()).toContain("only skip");
});

test("every benchmark script has its error on the named line", () => {
  for (const item of cases) {
    const code = item.code.join("\n");
    const section = pickSection(code, item.line);
    const [, user] = buildFixMessages({ ...item, section });
    expect(user.content).toContain(
      "The error is at this line:\n" + item.code[item.line - 1].trim(),
    );
    // The broken script itself must not count as fixed.
    expect(
      item.want.every((want) => new RegExp(want).test(code)) &&
        !item.avoid?.some((avoid) => new RegExp(avoid).test(code)),
    ).toBe(false);
  }
});
