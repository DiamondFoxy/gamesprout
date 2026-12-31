import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { signInAs } from "./sign-in";
import { openArabic } from "./open-arabic";

// Courses that got lessons 5 to 8 later on, with the goals of those lessons.
const FIRST_NEW = 5;
const courses = {
  "multiplayer-basics": [
    "Start a game in one window and join it from a second window",
    "Send a player’s position a few times a second and make it look smooth",
    "Show who has joined and start the match when everyone is ready.",
    "Show a message and go back to the menu when a player leaves",
  ],
};
const menu = (page: Page) =>
  page.getByRole("navigation", { name: "Task sections" });

for (const [course, goals] of Object.entries(courses))
  test(`${course}: every new lesson opens in every engine and fits`, async ({
    page,
  }, info) => {
    test.setTimeout(90_000);
    await signInAs(page, "pro");
    for (const [index, goal] of goals.entries()) {
      await page.goto(`/#/lesson/${course}-${index + FIRST_NEW}?step=1`);
      await expect(page.getByText(goal).first()).toBeVisible();
      for (const engine of [/Our Visual/, /Unity/, /Unreal/, /Godot/]) {
        const tab = page
          .getByRole("group", { name: "Engine" })
          .getByRole("button", { name: engine });
        await tab.click();
        await expect(tab).toHaveAttribute("aria-pressed", "true");
        await expect(page.locator("main div.slot")).toHaveCount(0);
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
        await page.screenshot({
          path: info.outputPath(
            index + FIRST_NEW + "-" + engine.source.replace(" ", "") + ".png",
          ),
          fullPage: true,
        });
      }
    }
  });

test("Game Audio Basics stays open without an account", async ({ page }) => {
  for (const lesson of [1, 4, 8]) {
    await page.goto(`/#/lesson/game-audio-basics-${lesson}?step=1`);
    await expect(page.locator(".task-steps").first()).toBeVisible();
  }
});

for (const { course, steps, answer } of [
  {
    course: "multiplayer-basics",
    steps: 5,
    answer: "This same computer",
  },
]) {
  test(`${course}: a learner finishes a new lesson and keeps the pass`, async ({
    page,
  }) => {
    await signInAs(page, "pro");
    await page.goto(`/#/lesson/${course}-${FIRST_NEW}?step=1`);
    await page
      .getByRole("group", { name: "Engine" })
      .getByRole("button", { name: /Godot/ })
      .click();
    await expect(page.locator(".task-steps input")).toHaveCount(steps);
    await page.getByRole("button", { name: "I've done it" }).click();
    await page.getByLabel(answer).check();
    // Which place is asked for depends on the number of the task in the whole list.
    const file = `content/learning/tutorials/${course}-${FIRST_NEW}-s1.json`;
    const place = JSON.parse(readFileSync(file, "utf8")).questions.find(
      ({ type }: { type: string }) => type === "location",
    );
    await page
      .getByLabel(place.options[place.correct], { exact: true })
      .check();
    await page.getByRole("button", { name: "Check answers" }).click();
    await expect(page.getByText(/[23] of 3 correct/)).toBeVisible();
    await page.waitForTimeout(700);
    await page.reload();
    await expect(menu(page)).toContainText("Complete ✓");
  });
}

for (const [course, last] of [
  ["enemy-ai-behavior-trees", "Signs and fairness"],
  ["multiplayer-basics", "Handle a lost connection"],
])
  test(`${course}: a free account cannot open the new lessons`, async ({
    page,
  }) => {
    await page.goto("/#/paths/" + course);
    await expect(page.getByText(last).first()).toBeVisible();
    await page.goto(`/#/lesson/${course}-8?step=1`);
    await expect(page.locator(".task-steps")).toHaveCount(0);
  });

for (const [words, title] of [
  ["patrol a route", "A guard on its route"],
  ["نقاط دورية", "A guard on its route"],
  ["إيجاد مسار", "Find a way"],
  ["يستسلم", "Patrol and chase and search"],
  ["تحرك جماعي", "Teamwork"],
  ["connect two players", "Connect two players"],
  ["حركة سلسة", "Move smoothly over the network"],
  ["لوبي", "Make a lobby"],
  ["انقطاع الاتصال", "Handle a lost connection"],
  ["fade between music", "Music that reacts"],
  ["مكان الصوت", "Sounds with a place"],
  ["انتقال الموسيقى", "Music that reacts"],
  ["mute", "Sounds that inform"],
  ["كتم الصوت", "Sounds that inform"],
  ["مستوى الصوت", "Loudness and headroom"],
  ["الصمت", "Build-up and silence"],
  ["الطيف", "Clear sounds with a spectrum"],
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
