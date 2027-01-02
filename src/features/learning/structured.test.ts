import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  applyOverride,
  enginesOf,
  itemProblems,
  passed,
  requiredCorrect,
  shuffled,
  type StructuredItem,
} from "./structured";

const root = "content/learning";
const items = ["tutorials", "chapters", "glossary"].flatMap((folder) =>
  readdirSync(join(root, folder)).map(
    (name) =>
      JSON.parse(
        readFileSync(join(root, folder, name), "utf8"),
      ) as StructuredItem,
  ),
);

describe("structured learning content", () => {
  it("covers every tutorial task, chapter step and 594 glossary terms", () => {
    const count = (kind: string) =>
      items.filter((item) => item.kind === kind).length;
    expect(count("tutorial")).toBe(1172);
    expect(count("chapter")).toBe(16);
    expect(count("glossary")).toBe(594);
  });

  it("links step photos and videos to files in public/learning, with captions", () => {
    const files: string[] = [];
    for (const item of items) {
      if (item.what.image) files.push(item.what.image);
      for (const engine of enginesOf(item)) {
        if (item.where[engine].image) files.push(item.where[engine].image);
        const how = item.how[engine];
        for (const step of how.steps) {
          if (step.image) {
            files.push(step.image);
            // Every step photo is explained: numbered notes or outlined panels.
            expect(
              (step.caption?.length ?? 0) + (step.highlight?.length ?? 0) > 0 ||
                /\/learning\/(unity|unreal)\//.test(step.image),
              item.id,
            ).toBe(true);
          }
          for (const extra of step.more ?? []) {
            files.push(extra.image);
            expect(extra.caption.length, item.id).toBeGreaterThan(0);
          }
        }
        if (how.video) {
          files.push(how.video.src);
          if (how.video.poster) files.push(how.video.poster);
          expect(how.video.caption, item.id).not.toBe("");
        }
      }
    }
    expect(files.length).toBeGreaterThan(40);
    for (const file of new Set(files)) {
      expect(file).toMatch(/^\/learning\//);
      expect(existsSync(join("public", file)), file).toBe(true);
    }
  });

  it("fills the ① and ② picture of every item and engine", () => {
    for (const item of items) {
      // Terms without instructions only have a picture where one helps.
      if (item.kind !== "glossary" || enginesOf(item).length)
        expect(item.what.image, item.id + " what").not.toBe("");
      for (const engine of enginesOf(item))
        expect(item.where[engine].image, item.id + " " + engine).not.toBe("");
    }
  });

  it("keeps the Roblox, GameMaker, Clickteam, Blender, VS Code and Audacity courses to their own engine", () => {
    const own = items.filter((item) => item.engines?.length);
    expect(own).toHaveLength(1158);
    for (const item of own) {
      const [engine] = item.engines!;
      expect(item.id).toMatch(
        {
          roblox: /^(roblox-studio-starter-\d|luau-for-beginners-\d+)-s[12]$/,
          gamemaker: /^gamemaker-starter-\d-s[12]$/,
          clickteam: /^clickteam-fusion-starter-\d-s[12]$/,
          blender:
            /^(blender-for-games-[1-6]|character-modeling-in-blender-\d+|animation-in-blender-and-godot-[1-5]|model-and-texture-optimization-[1-3])-s[12]$|^(blender-for-games-7|model-and-texture-optimization-[46])-s1$/,
          godot:
            /^godot-4-fundamentals-[4-8]-s[12]$|^(gdscript-for-beginners|[23]d-lighting-in-godot|hitboxes-in-godot|physics-in-godot|game-design-basics|level-design-101|inventory-crafting|roguelike-dungeons|puzzle-game-design|boss-battle-design|shaders-vfx|tilemaps-world-building|2d-game-art-animation|ui-ux-for-games|mobile-game-development|your-first-game-jam|3d-adventure-in-godot|tower-defense-in-godot|snake-game-in-godot|factory-game-in-godot|cooking-game-in-godot|gravity-game-in-godot|falling-sand-in-godot|typing-game-in-godot|pinball-in-godot|idle-game-in-godot|stealth-game-in-godot|survivor-game-in-godot|2d-platformer-in-godot|village-builder-in-godot|turn-based-tactics-in-godot|match-three-in-godot|fishing-game-in-godot|point-and-click-adventure-in-godot|endless-runner-in-godot|rhythm-game-in-godot|dialogue-and-quests-in-godot|farming-game-in-godot|card-game-in-godot|racing-game-in-godot|game-audio-basics|enemy-ai-behavior-trees|multiplayer-in-godot|cutscenes-in-godot|sound-in-godot|optimization-in-godot|large-worlds-in-godot|subtitles-in-godot)-\d+-s[12]$|^(blender-for-games-7|character-modeling-in-blender-11)-s2$|^animation-in-blender-and-godot-([6-9]|10)-s[12]$|^model-and-texture-optimization-([578]-s[12]|[46]-s2)$/,
          unity: /^unity-(2d-starter-path|3d-third-person-game)-[1-8]-s[12]$/,
          vscode:
            /^(visual-studio-code-for-games-\d+|(build-your-own-engine|c-for-game-developers|building-a-game-dev-portfolio|publishing-monetization|intro-to-pixel-art|optimization-performance|multiplayer-basics)-[1-8])-s[12]$/,
          audacity: /^sound-effects-in-audacity-[1-8]-s[12]$/,
          planner: /^plan-your-game-[1-8]-s[12]$/,
        }[
          engine as
            | "roblox"
            | "gamemaker"
            | "clickteam"
            | "blender"
            | "vscode"
            | "unity"
            | "audacity"
            | "planner"
            | "godot"
        ],
      );
      expect([
        "roblox",
        "gamemaker",
        "clickteam",
        "blender",
        "vscode",
        "audacity",
        "planner",
        "godot",
        "unity",
      ]).toContain(engine);
      expect(Object.keys(item.where)).toEqual([engine]);
      expect(Object.keys(item.how)).toEqual([engine]);
      expect(new Set(item.questions.map((q) => q.options.join())).size).toBe(3);
    }
    for (const item of items.filter((entry) => !entry.engines))
      expect(Object.keys(item.where), item.id).toHaveLength(4);
  });

  it("shows real Unity, Unreal, Roblox, GameMaker, Clickteam and Blender screenshots with highlights inside the photo", () => {
    for (const item of items)
      for (const engine of enginesOf(item)) {
        if (engine === "visual" || engine === "godot") continue;
        const where = item.where[engine];
        expect(where.image, item.id + " " + engine).not.toMatch(
          /^\/learning\/(where|art)\//,
        );
        for (const { label, box } of where.highlight ?? []) {
          const [x, y, w, h] = box;
          expect(label, item.id).not.toBe("");
          expect(x >= 0 && y >= 0 && w > 0 && h > 0, item.id).toBe(true);
          expect(x + w <= 100.5 && y + h <= 100.5, item.id + " " + label).toBe(
            true,
          );
        }
      }
  });

  it("keeps built-in pictures when an older feed sends empty ones", () => {
    const base = items.find((item) => item.id === "2d-4")!;
    const feed = structuredClone(base);
    feed.what.image = "";
    feed.where.unity.image = "";
    delete feed.where.unity.highlight;
    for (const step of feed.how.unreal.steps) step.image = "";
    const shown = applyOverride(base, { item: feed, "what/image": "" });
    expect(shown.what.image).toBe(base.what.image);
    expect(shown.where.unity.image).toBe(base.where.unity.image);
    expect(shown.how.unreal.steps.map((step) => step.image)).toEqual(
      base.how.unreal.steps.map((step) => step.image),
    );
  });

  it("gives every item all four sections and every engine tab", () => {
    for (const item of items) {
      expect(itemProblems(item), item.id).toEqual([]);
      for (const engine of enginesOf(item)) {
        expect(item.where[engine].breadcrumb.length, item.id).toBeGreaterThan(
          0,
        );
        if (!item.where[engine].available)
          expect(item.where[engine].notes, item.id).not.toBe("");
      }
    }
  });

  it("asks a location question in every question set", () => {
    for (const item of items.filter((entry) => enginesOf(entry).length))
      expect(
        item.questions.filter((question) => question.type === "location"),
        item.id,
      ).not.toHaveLength(0);
  });

  it("explains every glossary term and leads on from it", () => {
    const terms = items.filter((item) => item.kind === "glossary");
    const ids = new Set(terms.map((item) => item.id));
    const pictures = terms.map((item) => item.what.image).filter(Boolean);
    expect(pictures.length).toBeGreaterThan(250);
    const plain = terms.filter((item) => !enginesOf(item).length);
    const own = plain.map((item) => item.what.image).filter(Boolean);
    expect(new Set(own).size).toBe(own.length);
    for (const term of terms) {
      for (const id of term.related!) expect(ids, term.id).toContain(id);
      expect(term.arabic, term.id).toMatch(/[\u0600-\u06ff]/);
      expect(term.detail!.split(" ").length, term.id).toBeGreaterThan(5);
      expect(term.courses!.length, term.id).toBeGreaterThan(0);
      expect(new Set(term.questions[1].options).size, term.id).toBe(3);
    }
    expect(new Set(terms.map((term) => term.parent)).size).toBe(15);
  });

  it("reports a missing section", () => {
    const broken = structuredClone(
      items.find(({ how }) => how.unity && how.godot)!,
    );
    broken.where.godot.breadcrumb = [];
    broken.how.unity.steps = broken.how.unity.steps.slice(0, 1);
    broken.questions = broken.questions.slice(0, 2);
    expect(itemProblems(broken)).toEqual(
      expect.arrayContaining([
        "② godot has no location breadcrumb",
        "③ unity needs 2–12 steps",
        "④ needs 3 questions",
      ]),
    );
  });
});

describe("question rules", () => {
  it("passes with 2 of 3 and needs both glossary answers", () => {
    expect(requiredCorrect(3)).toBe(2);
    expect(passed(2, 3)).toBe(true);
    expect(passed(1, 3)).toBe(false);
    expect(passed(1, 2)).toBe(false);
    expect(passed(2, 2)).toBe(true);
  });

  it("shuffles order questions the same way every time and never in order", () => {
    const steps = ["a", "b", "c", "d"];
    expect(shuffled(steps, "seed")).toEqual(shuffled(steps, "seed"));
    expect(shuffled(steps, "seed")).not.toEqual(steps);
    expect([...shuffled(steps, "other")].sort()).toEqual(steps);
  });
});
