import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { localExercises } from "../lab/service";
import {
  exerciseFiles,
  folderName,
  readScript,
  scriptLanguage,
  type ProjectFiles,
} from "./project";
import { starters } from "./starters";

const rust = readFileSync("src-tauri/src/project_files.rs", "utf8");
const list = (name: string) =>
  [
    ...new RegExp(`const ${name}: &\\[&str\\] = &\\[([^\\]]+)\\]`)
      .exec(rust)![1]
      .matchAll(/"([^"]+)"/g),
  ].map((match) => match[1]);
/** The desktop app refuses a project with any other file. */
function allowed(files: ProjectFiles) {
  const endings = [...list("CODE"), ...list("OTHER")];
  return Object.keys(files).filter(
    (path) =>
      !list("EDITOR").includes(path) &&
      !(
        /^[\w.-]+$/.test(path) &&
        !path.startsWith(".") &&
        endings.includes(path.split(".").at(-1)!)
      ),
  );
}

describe("projects for VS Code", () => {
  it.each(starters)("$id has a guide and only files the app may write", (s) => {
    expect(allowed(s.files)).toEqual([]);
    expect(s.files["README.md"]).toContain("## Start it");
    for (const [path, text] of Object.entries(s.files)) {
      expect(text.endsWith("\n"), path).toBe(true);
      if (path.endsWith(".json")) expect(() => JSON.parse(text)).not.toThrow();
    }
  });
  it("turns every exercise into a project without its solution", () => {
    for (const exercise of localExercises) {
      const files = exerciseFiles(exercise, exercise.starter);
      expect(allowed(files), exercise.id).toEqual([]);
      expect(Object.values(files)).toContain(exercise.starter);
      expect(files["README.md"]).toContain(exercise.instructions);
      if (exercise.solution && exercise.solution !== exercise.starter)
        expect(Object.values(files)).not.toContain(exercise.solution);
      expect(folderName(exercise.title)).toMatch(/^[\p{L}\p{N} _-]{1,60}$/u);
    }
  });
  it("names a C# script after its class", () => {
    const unity = localExercises.find(({ language }) => language === "csharp")!;
    const files = exerciseFiles(unity, "public class Coin : MonoBehaviour {}");
    expect(Object.keys(files)).toContain("Coin.cs");
  });
  it("reads scripts and refuses other files", async () => {
    expect(await readScript(new File(["var a = 1\r\n"], "a.gd"))).toBe(
      "var a = 1\r\n",
    );
    for (const bad of [
      new Uint8Array([0xff, 0xfe, 0x41]),
      new Uint8Array([65, 0, 65]),
      "x".repeat(30_001),
    ])
      await expect(readScript(new File([bad], "a.gd"))).rejects.toThrow();
    expect(scriptLanguage("Player.CS")).toBe("csharp");
    expect(scriptLanguage("photo.png")).toBeUndefined();
    expect(folderName("Coin: 2/3 …")).toBe("Coin 2 3");
    expect(folderName("???")).toBe("Game");
  });
});
