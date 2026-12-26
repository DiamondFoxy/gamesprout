import { readFileSync, readdirSync } from "node:fs";
import ts from "typescript";
import { afterEach, describe, expect, it } from "vitest";
import { agents, assistantEngines, levels } from "../features/ai/agents";
import { refusal } from "../features/ai/scope";
import { articles, destinations } from "../features/help/articles";
import { categories } from "../features/learning/model";
import { channels, presets, slices } from "../features/settings/themes";
import { planName } from "../features/pro/plans";
import { frameStyles, usePreferences } from "../lib/preferences";
import rewards from "../features/rewards/defaults.json";
import { kindLabels, shopSections } from "../features/rewards/collection";
import { engineNames } from "../features/learning/structured";
import { resources } from "../features/resources/list";
import { comparison, defaultPlans } from "../features/pro/plans";
import { controls, goals, places } from "../features/physics/lessons";
import * as animation from "../features/animation/lessons";
import { studioAssets, studioSounds } from "../features/create/assets";
import { blocks, templates } from "../features/create/game";
import { software } from "../features/engine/software";
import * as cinematics from "../features/cinematics/lessons";
import tours from "../features/workspace/tours.json";
import ar from "./ar.json";
import { tr } from ".";

const arabic: Record<string, string> = ar;
const properNames = new Set(["Blender", "Cascadeur", "Dark+", "VS Code"]);

/** Every text passed to tr() or msg() in the app. */
function used() {
  const keys = new Set<string>();
  for (const name of readdirSync("src", {
    recursive: true,
    encoding: "utf8",
  })) {
    if (!/\.tsx?$/.test(name) || /\.test\./.test(name)) continue;
    const text = readFileSync("src/" + name, "utf8");
    if (!text.includes("i18n")) continue;
    const file = ts.createSourceFile(
      name,
      text,
      ts.ScriptTarget.Latest,
      true,
      name.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    );
    const visit = (node: ts.Node) => {
      if (
        ts.isCallExpression(node) &&
        ["tr", "msg"].includes(node.expression.getText(file)) &&
        node.arguments[0] &&
        ts.isStringLiteralLike(node.arguments[0])
      )
        keys.add(node.arguments[0].text);
      ts.forEachChild(node, visit);
    };
    visit(file);
  }
  return keys;
}
const placeholders = (text: string) =>
  (text.match(/\{\w+\}/g) ?? []).sort().join();

afterEach(() => usePreferences.setState(usePreferences.getInitialState()));

describe("Arabic interface", () => {
  it("has Arabic for every text the translated screens use", () => {
    const keys = used();
    expect(keys.size).toBeGreaterThan(600);
    expect([...keys].filter((key) => !arabic[key])).toEqual([]);
  });
  it("has Arabic for names that come from lists", () => {
    const names = [
      ...agents.map((agent) => agent.name),
      ...levels,
      assistantEngines[0][1],
      refusal,
      ...["Score:", "Action", "Click to score", "Arrow keys to move"],
      ...destinations.map(([name]) => name),
      ...articles.flatMap((item) => [item.category, item.title, item.body]),
      ...categories.filter(
        (name) =>
          !["Unity", "Unreal", "Godot"].includes(name) &&
          !["Roblox", "GameMaker", "Clickteam", "Blender"].includes(name),
      ),
      ...channels,
      ...rewards.quests.map((item) => item.title),
      ...rewards.achievements.map((item) => item.title),
      ...rewards.shop.flatMap((item) => [
        ...(item.kind === "course" ? [] : [item.title]),
        item.description,
        ...(item.assets ?? []).map((asset) => asset.name),
      ]),
      ...Object.values(kindLabels),
      ...shopSections.map(([, name]) => name),
      engineNames.visual,
      ...["Beginner", "Intermediate", "Easy", "Medium", "Hard", "Boss"],
      ...["Engines", "Audio", "Programming", "Publishing", "Art", "Design"],
      ...cinematics.subjects.map(([, name]) => name),
      ...[
        ...cinematics.sizes,
        ...cinematics.moves,
        ...cinematics.joins,
      ].flatMap(([, name, about]) => [name, about]),
      ...Object.values(tours).flatMap((tour) =>
        tour.cues.map((cue) => cue.text),
      ),
      ...cinematics.words.flat(),
      ...cinematics.settings.map((item) => item.name),
      ...cinematics.goals.flatMap((item) => [item.name, item.hint]),
      ...animation.controls.map((item) => item.name),
      ...animation.easings.flatMap(([, name, about]) => [name, about]),
      ...animation.words.flat(),
      ...animation.settings.map((item) => item.name),
      ...animation.goals.flatMap((item) => [item.name, item.hint]),
      ...controls.flatMap((item) => [item.name, item.about]),
      ...goals.flatMap((item) => [item.name, item.hint]),
      ...places.map(([name]) => name),
      ...comparison.map(([name]) => name),
      ...Object.values(defaultPlans).filter(Array.isArray).flat(),
      ...resources.flatMap((item) => [item.about, item.note ?? "All"]),
      ...[...blocks, ...templates],
      ...studioAssets.map((asset) => asset.name),
      ...studioSounds.flatMap(([name, category]) => [name, category]),
      ...software.map((tool) => tool.transfer),
      ...["Detected installation", "Manually selected"],
      ...["up", "down", "left", "right"],
      ...slices.map(([, label]) => label),
      ...frameStyles,
      ...(["guest", "free", "plus", "pro", "admin"] as const).map(planName),
      ...presets
        .map((theme) => theme.name)
        .filter((name) => !["Synthwave", "Nord", "Dracula"].includes(name)),
    ];
    expect(names.filter((name) => !arabic[name])).toEqual([]);
  });
  it("has Arabic for messages from the account and support services", () => {
    const messages = [
      "src-tauri/src/local_accounts.rs",
      "src-tauri/src/local_support.rs",
      "src/features/account/social-flow.ts",
      "src/features/account/provider.ts",
      "src/features/help/service.ts",
      "src/features/rewards/service.ts",
      "src/features/rewards/model.ts",
      "src/features/lab/service.ts",
      "src-tauri/src/engines/lab.rs",
      "src-tauri/src/engines.rs",
      "src-tauri/src/engines/helper.rs",
      "src-tauri/src/software.rs",
      "src-tauri/src/vscode.rs",
    ].flatMap((file) =>
      [
        ...readFileSync(file, "utf8").matchAll(/"([A-Z][^"{}\n]{8,}[.!?])"/g),
      ].map((match) => match[1]),
    );
    expect(messages).toContain("Wrong username or credentials.");
    expect(messages.filter((text) => !arabic[text])).toEqual([]);
  });
  it("keeps placeholders and uses Arabic letters", () => {
    for (const [english, text] of Object.entries(arabic)) {
      expect(placeholders(text), english).toBe(placeholders(english));
      if (!properNames.has(english) && !/^\{/.test(text))
        expect(text, english).toMatch(/\p{Script=Arabic}/u);
    }
  });
  it("switches, keeps names in order and falls back to English", () => {
    expect(tr("Welcome to {name}", { name: "Ada" })).toBe("Welcome to Ada");
    usePreferences.getState().set({ language: "ar" });
    expect(tr("Settings")).toBe("الإعدادات");
    expect(tr("Welcome to {name}", { name: "Ada" })).toContain(
      "\u2068Ada\u2069",
    );
    expect(tr("Not translated {n}", { n: 2 })).toBe("Not translated 2");
    expect(tr("constructor")).toBe("constructor");
  });
});
