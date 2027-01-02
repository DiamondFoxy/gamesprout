import { existsSync, readdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { readCourse } from "../src/features/learning/course";
import { openArabic } from "./open-arabic";
import { ownCourse } from "./own-course";
import { signInAs } from "./sign-in";

const plans = readdirSync("content/courses").map((file) =>
  readCourse(
    file.replace(".txt", ""),
    readFileSync("content/courses/" + file, "utf8"),
  ),
);
const plan = plans.find(({ id }) => id === "sound-effects-in-audacity")!;
const wide = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth);

for (const { id, chapters, learn, test: questions, project } of plans)
  test(`${id} shows its introduction, chapters, test and project`, async ({
    page,
  }, info) => {
    // Some have to be unlocked with gems, and others belong to the plans.
    if (
      [
        "shaders-vfx",
        "ui-ux-for-games",
        "mobile-game-development",
        "enemy-ai-behavior-trees",
        "building-a-game-dev-portfolio",
        "publishing-monetization",
        "2d-game-art-animation",
        "optimization-performance",
        "multiplayer-basics",
        "unity-2d-starter-path",
        "unity-3d-third-person-game",
        "gamemaker-starter",
        "clickteam-fusion-starter",
        "roblox-studio-starter",
        "3d-adventure-in-godot",
        "tower-defense-in-godot",
        "snake-game-in-godot",
        "factory-game-in-godot",
        "cooking-game-in-godot",
        "gravity-game-in-godot",
        "falling-sand-in-godot",
        "typing-game-in-godot",
        "pinball-in-godot",
        "idle-game-in-godot",
        "stealth-game-in-godot",
        "survivor-game-in-godot",
        "2d-platformer-in-godot",
        "village-builder-in-godot",
        "turn-based-tactics-in-godot",
        "match-three-in-godot",
        "fishing-game-in-godot",
        "point-and-click-adventure-in-godot",
        "endless-runner-in-godot",
        "rhythm-game-in-godot",
        "dialogue-and-quests-in-godot",
        "farming-game-in-godot",
        "card-game-in-godot",
        "racing-game-in-godot",
        "your-first-game-jam",
      ].includes(id)
    )
      await signInAs(page, "pro");
    else await ownCourse(page, id);
    await page.goto("/#/paths/" + id);
    await expect(
      page.getByRole("heading", { name: "About this course" }),
    ).toBeVisible();
    await expect(page.getByText(learn[0], { exact: true })).toBeVisible();
    await expect(page.locator(".course-chapter")).toHaveCount(chapters.length);
    await expect(page.locator("main div.slot")).toHaveCount(0);
    // Every lesson stands in exactly one chapter.
    await expect(page.getByRole("link", { name: "Open lesson" })).toHaveCount(
      chapters.at(-1)!.to,
    );
    await page
      .locator(".course-chapter details")
      .evaluateAll((all: HTMLDetailsElement[]) =>
        all.forEach((details) => (details.open = true)),
      );
    const drawings = page.locator(".course-explain img");
    await expect(drawings).toHaveCount(chapters.length);
    for (const drawing of await drawings.all()) {
      await drawing.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          drawing.evaluate((image: HTMLImageElement) => image.naturalWidth),
        )
        .toBeGreaterThan(0);
    }
    expect(await wide(page), id).toBeLessThanOrEqual(
      page.viewportSize()!.width,
    );
    await page.screenshot({
      path: info.outputPath("course.png"),
      fullPage: true,
    });
    await page.goto(`/#/paths/${id}/test`);
    await expect(page.locator(".task-question")).toHaveCount(questions.length);
    await page.goto(`/#/paths/${id}/project`);
    await expect(page.locator(".course-checks input")).toHaveCount(
      project.must.length,
    );
    expect(existsSync(`public/learning/files/${project.start}.zip`)).toBe(true);
    expect(await wide(page), id).toBeLessThanOrEqual(
      page.viewportSize()!.width,
    );
  });

test("the final test can be failed, repeated and passed, and is kept", async ({
  page,
}, info) => {
  await page.goto("/#/paths/" + plan.id);
  await page.getByRole("link", { name: "Open the final test" }).click();
  const check = page.getByRole("button", { name: "Check answers" });
  await expect(check).toBeDisabled();
  const answer = async (right: number) => {
    const cards = page.locator(".task-question");
    for (let index = 0; index < plan.test.length; index++) {
      const card = cards.nth(index);
      const prompt = await card.locator(".task-question-prompt").innerText();
      const { options } = plan.test.find((entry) => entry.prompt === prompt)!;
      await card
        .getByLabel(options[index < right ? 0 : 1], { exact: true })
        .check();
    }
    await check.click();
  };
  await answer(6);
  await expect(page.getByText("6 of 10 correct")).toBeVisible();
  await expect(page.locator(".status")).toContainText("You need 7 of 10");
  await expect(
    page.locator(".task-feedback").getByRole("link").first(),
  ).toHaveAttribute("href", /#\/lesson\/sound-effects-in-audacity-\d/);
  await page.screenshot({ path: info.outputPath("test.png"), fullPage: true });
  await page.getByRole("button", { name: "Try again" }).click();
  await answer(7);
  await expect(page.locator(".status")).toContainText("Passed! +100 XP");
  await page.waitForTimeout(700);
  await page.reload();
  await page.goto("/#/paths/" + plan.id);
  await expect(page.getByText("Best result: 7 of 10")).toBeVisible();
});

test("the final project ends only when every point is ticked", async ({
  page,
}, info) => {
  await page.goto(`/#/paths/${plan.id}/project`);
  const finish = page.getByRole("button", { name: "My project is finished" });
  const points = page.locator(".course-checks input");
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download the project" }).click(),
  ]);
  expect(file.suggestedFilename()).toBe(plan.project.start + ".zip");
  for (const [index] of plan.project.must.entries()) {
    await expect(finish).toBeDisabled();
    await points.nth(index).check();
  }
  await finish.click();
  await expect(page.locator(".status")).toContainText("You finished");
  await page.screenshot({
    path: info.outputPath("project.png"),
    fullPage: true,
  });
  await page.waitForTimeout(700);
  await page.reload();
  await expect(points.first()).toBeDisabled();
  await expect(finish).toHaveCount(0);
});

test("a gem course shows what it teaches, but opens only when it is unlocked", async ({
  page,
}) => {
  const id = "inventory-crafting";
  await page.goto("/#/paths/" + id);
  await expect(
    page.getByRole("heading", { name: "About this course" }),
  ).toBeVisible();
  await expect(page.getByText("is a reward course")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open lesson" })).toHaveCount(0);
  for (const place of [`paths/${id}/test`, `paths/${id}/project`]) {
    await page.goto("/#/" + place);
    await expect(page.getByText("is a reward course")).toBeVisible();
    await expect(page.locator(".course-checks, fieldset")).toHaveCount(0);
  }
  await page.goto(`/#/lesson/${id}-1?step=1`);
  await expect(page.getByText("is a reward course")).toBeVisible();
  await expect(page.locator("video")).toHaveCount(0);
});

test("an assignment stays ticked, and a course without a plan still works", async ({
  page,
}) => {
  await page.goto("/#/paths/" + plan.id);
  const box = page.locator(".course-chapter .course-work input").nth(1);
  await box.check();
  await page.waitForTimeout(700);
  await page.reload();
  await expect(box).toBeChecked();
  await page.goto("/#/paths/unreal-engine-5-blueprints");
  await expect(page.getByRole("heading", { name: "Lessons" })).toBeVisible();
  await expect(page.locator(".course-chapter")).toHaveCount(0);
  await page.goto("/#/paths/unreal-engine-5-blueprints/test");
  await expect(page.getByRole("heading", { name: "Lessons" })).toBeVisible();
});

test("the course page is translated, and reads from right to left", async ({
  page,
}, info) => {
  await openArabic(page, "/paths/" + plan.id);
  await expect(page.getByText("عن هذه الدورة")).toBeVisible();
  await expect(page.getByText("الاختبار النهائي").first()).toBeVisible();
  await expect(page.locator(".course-chapter").first()).toHaveCSS(
    "direction",
    "rtl",
  );
  expect(await wide(page)).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.screenshot({
    path: info.outputPath("arabic.png"),
    fullPage: true,
  });
});
