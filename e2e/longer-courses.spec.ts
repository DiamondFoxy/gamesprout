import { expect, test, type Page } from "@playwright/test";
import { signInAs } from "./sign-in";
import { openArabic } from "./open-arabic";

// Courses that got lessons 5 to 8 later on, with the goals of those lessons.
const FIRST_NEW = 5;
const courses = {
  "enemy-ai-behavior-trees": [
    "Make an enemy walk between four points in order and wait one second at each.",
    "Send an enemy to a goal behind a wall, and find out when there is no way through.",
    "Chase the player while the enemy can see them.",
    "Send four enemies to one target.",
  ],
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

for (const { course, steps, answer, place } of [
  {
    course: "enemy-ai-behavior-trees",
    steps: 7,
    answer: "It takes the enemy back to the first point",
    place: /NavigationAgent3D$|Nav Mesh Agent$|Move To$/,
  },
  {
    course: "multiplayer-basics",
    steps: 5,
    answer: "This same computer",
    place: /MultiplayerSpawner$/,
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
    await page.getByLabel(place).check();
    await page.getByRole("button", { name: "Check answers" }).click();
    await expect(page.getByText(/[23] of 3 correct/)).toBeVisible();
    await page.waitForTimeout(700);
    await page.reload();
    await expect(menu(page)).toContainText("Complete ✓");
  });

  test(`${course}: a free account cannot open the new lessons`, async ({
    page,
  }) => {
    await page.goto("/#/paths/" + course);
    await expect(
      page.getByText(/Move as a group|Handle a lost connection/).first(),
    ).toBeVisible();
    await page.goto(`/#/lesson/${course}-8?step=1`);
    await expect(page.locator(".task-steps")).toHaveCount(0);
  });
}

for (const [words, title] of [
  ["patrol a route", "Patrol a route"],
  ["نقاط دورية", "Patrol a route"],
  ["إيجاد مسار", "Find a path around walls"],
  ["يستسلم", "Chase and give up"],
  ["تحرك جماعي", "Move as a group"],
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
