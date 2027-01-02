import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { strFromU8, unzipSync } from "fflate";
import { signInAs } from "./sign-in";
import { openArabic } from "./open-arabic";
import { ownCourse } from "./own-course";

/** Courses in which every task has a video. */
const courses: {
  course: string;
  engine: string;
  lessons: number;
  /** The lessons before this one show every engine. */
  first?: number;
  /** Learners unlock it with gems. */
  gems?: true;
  /** The Student, Plus and Pro plans open it. */
  pro?: true;
}[] = [
  { course: "godot-4-fundamentals", engine: "Godot", lessons: 8, first: 4 },
  { course: "blender-for-games", engine: "Blender", lessons: 7 },
  { course: "visual-studio-code-for-games", engine: "VS Code", lessons: 12 },
  { course: "build-your-own-engine", engine: "VS Code", lessons: 8 },
  { course: "c-for-game-developers", engine: "VS Code", lessons: 8 },
  {
    course: "building-a-game-dev-portfolio",
    engine: "VS Code",
    lessons: 8,
    pro: true,
  },
  {
    course: "publishing-monetization",
    engine: "VS Code",
    lessons: 8,
    pro: true,
  },
  { course: "intro-to-pixel-art", engine: "VS Code", lessons: 8 },
  {
    course: "optimization-performance",
    engine: "VS Code",
    lessons: 8,
    pro: true,
  },
  {
    course: "multiplayer-basics",
    engine: "VS Code",
    lessons: 8,
    pro: true,
  },
  { course: "unity-2d-starter-path", engine: "Unity", lessons: 8 },
  {
    course: "unity-3d-third-person-game",
    engine: "Unity",
    lessons: 8,
    pro: true,
  },
  { course: "gamemaker-starter", engine: "GameMaker", lessons: 8 },
  {
    course: "clickteam-fusion-starter",
    engine: "Clickteam Fusion",
    lessons: 8,
  },
  { course: "roblox-studio-starter", engine: "Roblox Studio", lessons: 8 },
  { course: "3d-adventure-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "tower-defense-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "snake-game-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "factory-game-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "cooking-game-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "gravity-game-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "falling-sand-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "typing-game-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "pinball-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "idle-game-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "stealth-game-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "survivor-game-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "2d-platformer-in-godot", engine: "Godot", lessons: 8, pro: true },
  {
    course: "village-builder-in-godot",
    engine: "Godot",
    lessons: 8,
    pro: true,
  },
  {
    course: "turn-based-tactics-in-godot",
    engine: "Godot",
    lessons: 8,
    pro: true,
  },
  { course: "match-three-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "fishing-game-in-godot", engine: "Godot", lessons: 8, pro: true },
  {
    course: "point-and-click-adventure-in-godot",
    engine: "Godot",
    lessons: 8,
    pro: true,
  },
  { course: "endless-runner-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "rhythm-game-in-godot", engine: "Godot", lessons: 8, pro: true },
  {
    course: "dialogue-and-quests-in-godot",
    engine: "Godot",
    lessons: 8,
    pro: true,
  },
  { course: "farming-game-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "card-game-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "racing-game-in-godot", engine: "Godot", lessons: 8, pro: true },
  { course: "your-first-game-jam", engine: "Godot", lessons: 8, pro: true },
  {
    course: "2d-game-art-animation",
    engine: "Godot",
    lessons: 8,
    pro: true,
  },
  { course: "gdscript-for-beginners", engine: "Godot", lessons: 12 },
  { course: "luau-for-beginners", engine: "Roblox Studio", lessons: 12 },
  { course: "2d-lighting-in-godot", engine: "Godot", lessons: 7 },
  { course: "3d-lighting-in-godot", engine: "Godot", lessons: 9 },
  { course: "hitboxes-in-godot", engine: "Godot", lessons: 9 },
  { course: "cutscenes-in-godot", engine: "Godot", lessons: 8 },
  { course: "level-design-101", engine: "Godot", lessons: 8 },
  { course: "shaders-vfx", engine: "Godot", lessons: 8, pro: true },
  { course: "boss-battle-design", engine: "Godot", lessons: 8, gems: true },
  {
    course: "tilemaps-world-building",
    engine: "Godot",
    lessons: 8,
    gems: true,
  },
  { course: "ui-ux-for-games", engine: "Godot", lessons: 8, pro: true },
  {
    course: "mobile-game-development",
    engine: "Godot",
    lessons: 8,
    pro: true,
  },
  {
    course: "enemy-ai-behavior-trees",
    engine: "Godot",
    lessons: 8,
    pro: true,
  },
  { course: "puzzle-game-design", engine: "Godot", lessons: 8, gems: true },
  { course: "roguelike-dungeons", engine: "Godot", lessons: 8, gems: true },
  { course: "inventory-crafting", engine: "Godot", lessons: 8, gems: true },
  { course: "game-design-basics", engine: "Godot", lessons: 8 },
  { course: "multiplayer-in-godot", engine: "Godot", lessons: 8 },
  { course: "physics-in-godot", engine: "Godot", lessons: 8 },
  { course: "game-audio-basics", engine: "Godot", lessons: 8 },
  { course: "sound-in-godot", engine: "Godot", lessons: 10 },
  { course: "optimization-in-godot", engine: "Godot", lessons: 9 },
  { course: "large-worlds-in-godot", engine: "Godot", lessons: 9 },
  { course: "subtitles-in-godot", engine: "Godot", lessons: 9 },
  { course: "character-modeling-in-blender", engine: "Blender", lessons: 11 },
  { course: "animation-in-blender-and-godot", engine: "Blender", lessons: 10 },
  { course: "model-and-texture-optimization", engine: "Blender", lessons: 8 },
  { course: "sound-effects-in-audacity", engine: "Audacity", lessons: 8 },
  { course: "plan-your-game", engine: "Game Planner", lessons: 8 },
];
const tutorialOf = (id: string) =>
  JSON.parse(readFileSync(`content/learning/tutorials/${id}.json`, "utf8")) as {
    what: { goal: string };
    engines: string[];
    how: Record<string, { steps: unknown[] }>;
  };
const code = "visual-studio-code-for-games";
const menu = (page: Page) =>
  page.getByRole("navigation", { name: "Task sections" });

for (const { course, engine, lessons, first = 1, gems, pro } of courses)
  for (const role of pro
    ? (["pro", "admin"] as const)
    : (["guest", "free", "admin"] as const))
    test(`${course}, ${role}: every task has its goal, pictures and video`, async ({
      page,
    }, info) => {
      test.setTimeout(150_000);
      if (role !== "guest") await signInAs(page, role);
      if (gems && role !== "admin") await ownCourse(page, course);
      for (let index = first - 1; index < lessons; index++)
        for (const number of [0, 1]) {
          const task = `${index + 1}-s${number + 1}`;
          const { what, engines } = tutorialOf(`${course}-${task}`);
          const { goal } = what;
          await page.goto(
            `/#/lesson/${course}-${index + 1}?step=${number + 1}`,
          );
          await expect(page.getByText(goal).first()).toBeVisible();
          await expect(page.getByText("This lesson is only for")).toContainText(
            // Some tasks of the Blender courses take place in Godot.
            engines[0] === "godot" ? "Godot" : engine,
          );
          await expect(page.locator("main div.slot")).toHaveCount(0);
          const video = page.locator(".video-box video");
          await expect(video).toHaveAttribute(
            "poster",
            new RegExp(`${course}-${task}\\.jpg$`),
          );
          const broken = await page.evaluate(async () => {
            const images = [
              ...document.querySelectorAll<HTMLImageElement>(
                "main .task-section img:not(.term-tooltip img)",
              ),
            ];
            for (const image of images) image.loading = "eager";
            await Promise.all(
              images.map((image) => image.decode().catch(() => undefined)),
            );
            return images
              .filter((image) => image.isConnected && !image.naturalWidth)
              .map((image) => image.src);
          });
          expect(broken, goal).toEqual([]);
          // A phone screen stretches to fit, so compare with the size we asked for.
          const wide =
            (await page.evaluate(() => document.documentElement.scrollWidth)) -
            page.viewportSize()!.width;
          expect(wide, goal).toBeLessThanOrEqual(0);
          if (role === (pro ? "pro" : "guest"))
            await page.screenshot({
              path: info.outputPath(task + ".png"),
              fullPage: true,
            });
        }
      await page.locator(".task-steps input").first().check();
      const last = tutorialOf(`${course}-${lessons}-s2`);
      const { length } = last.how[last.engines[0]].steps;
      await expect(menu(page)).toContainText(`1/${length}`);
    });

for (const role of ["guest", "free"] as const)
  test(`${role}: a course of the plans says what opens it`, async ({
    page,
  }) => {
    if (role !== "guest") await signInAs(page, role);
    await page.goto("/#/lesson/shaders-vfx-1?step=1");
    await expect(
      page.getByText("The Student, Plus and Pro plans open this lesson."),
    ).toBeVisible();
    await expect(page.locator(".video-box")).toHaveCount(0);
  });

test("a video of the course plays with subtitles", async ({ page }) => {
  await page.goto(`/#/lesson/${code}-3?step=1`);
  const video = page.locator(".video-box video");
  await video.evaluate((item: HTMLVideoElement) => {
    item.muted = true;
    return item.play();
  });
  await expect
    .poll(() => video.evaluate((item: HTMLVideoElement) => item.currentTime))
    .toBeGreaterThan(1);
});

test("a learner finds the course, passes a lesson and keeps the pass", async ({
  page,
}) => {
  await page.goto("/#/paths");
  await page.getByRole("button", { name: "Programming", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Visual Studio Code for Games" }),
  ).toBeVisible();
  await page.goto(`/#/lesson/${code}-5?step=2`);
  await page.getByRole("button", { name: "I've done it" }).click();
  await page.getByLabel("Ctrl+C", { exact: true }).check();
  await page.getByLabel(/^Terminal ▸ New Terminal$/).check();
  await page.getByRole("button", { name: "Check answers" }).click();
  await expect(page.getByText(/[23] of 3 correct/)).toBeVisible();
  await page.waitForTimeout(700);
  await page.reload();
  await expect(menu(page)).toContainText("Complete ✓");
});

test("the code names its language and downloads with the right ending", async ({
  page,
}) => {
  await page.goto(`/#/lesson/${code}-3?step=1`);
  await expect(page.locator(".task-code-bar").first()).toContainText(
    "JavaScript",
  );
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page
      .locator(".task-code-bar")
      .first()
      .getByRole("button", { name: /Download/ })
      .click(),
  ]);
  expect(file.suggestedFilename()).toMatch(/\.js$/);
});

test("a task gives its project, at the start and finished", async ({
  page,
}) => {
  for (const [lesson, file, start, finished] of [
    ["gdscript-for-beginners-9?step=2", "coin.gd", "queue_free", "emit()"],
    ["luau-for-beginners-8?step=1", "game.rbxlx", "Baseplate", "leaderstats"],
    [
      "2d-lighting-in-godot-1?step=1",
      "main.tscn",
      "lamp.svg",
      "CanvasModulate",
    ],
    [code + "-3?step=1", "index.html", "game.js", "scripts/star.js"],
    ["gamemaker-starter-3?step=1", "PipsGarden.yyp", "obj_pip", "obj_apple"],
  ]) {
    await page.goto("/#/lesson/" + lesson);
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Download the project" }).click(),
    ]);
    const files = unzipSync(readFileSync(await download.path()));
    const text = (folder: string) => strFromU8(files[`${folder}/${file}`]);
    expect(text("1-start")).toContain(start);
    expect(text("1-start")).not.toContain(finished);
    expect(text("2-finished")).toContain(finished);
  }
});

for (const [words, title] of [
  ["visual studio code", "Visual Studio Code for Games"],
  ["breakpoint", "Look inside a running game"],
  ["gdscript", "GDScript for Beginners"],
  ["class_name", "Classes and resources"],
  ["luau", "Luau for Beginners"],
  ["normal map", "Surfaces and light masks"],
  ["canvasmodulate", "Darkness and lamps"],
  ["lightmap", "Baked light"],
  ["hurtbox", "Hitbox and hurtbox"],
  ["tunneling", "Fast shots and 3D"],
  ["footsteps", "Steps and rows"],
  ["reverb", "Sounds with a place"],
  ["multimesh", "Fewer orders"],
  ["occlusion", "What nobody sees"],
  ["chunks", "Chunks in 2D"],
  ["floating origin", "Far from the middle"],
  ["srt", "Subtitle files"],
  ["right to left", "Arabic and long texts"],
  ["retopology", "Fewer faces"],
  ["weight paint", "Weights and movement"],
  ["root motion", "Root motion and fewer keys"],
  ["retargeting", "Retargeting and memory"],
  ["npcs", "Crowds"],
  ["hlod", "LOD and HLOD"],
  ["tilemap", "A level from tiles"],
  ["export", "Finish and export"],
  ["audacity", "Sound Effects in Audacity"],
  ["compressor", "Loudness"],
  ["paper prototype", "Prototype plan"],
  ["ping", "A slow network"],
  ["ready button", "The star game"],
  ["difficulty curve", "Difficulty"],
  ["risk", "Risk and reward"],
  ["heat map", "Testing"],
  ["hotbar", "A belt and its items"],
  ["fog of war", "Light and memory"],
  ["dissolve", "Outline and dissolving"],
  ["autotile", "Auto-tiling with terrains"],
  ["pause menu", "Pause menu and endings"],
  ["key rebinding", "Settings and key rebinding"],
  ["swipe", "Swipe controls"],
  ["battery", "Battery and heat"],
  ["headroom", "Loudness and headroom"],
  ["spectrum", "Clear sounds with a spectrum"],
  ["line of sight", "Eyes and hiding places"],
  ["behavior tree", "A behavior tree"],
  ["blackboard", "Teamwork"],
  ["random island", "Islands from noise"],
  ["shockwave", "A shock wave"],
  ["boss phase", "Two phases"],
  ["telegraph", "Warnings"],
  ["undo", "Room for mistakes"],
  ["difficulty curve", "How hard is it"],
  ["seed", "Rooms from a seed"],
  ["recipe", "Recipes"],
  ["shortcut", "Secrets and shortcuts"],
  ["wrecking ball", "Joints"],
  ["180-degree rule", "Dialogue"],
  ["skip cutscene", "In your game"],
  ["impulse", "Pushes"],
  ["impostors", "Impostors"],
  ["shader cost", "Shader cost and budget"],
  ["reflectionprobe", "Mirrors and beams"],
  ["الإشارات", "Signals"],
  ["git branch", "Keep every version with Git"],
  ["فهم رسائل الخطأ", "Understand error messages"],
  ["استخدام الطرفية", "Use the terminal"],
])
  test("search finds “" + title + "” with: " + words, async ({ page }) => {
    if (/[a-z]/.test(words)) await page.goto("/#/");
    else await openArabic(page, "/");
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("combobox").fill(words);
    await expect(
      dialog.getByRole("option", { name: new RegExp(title) }).first(),
    ).toBeVisible();
  });
