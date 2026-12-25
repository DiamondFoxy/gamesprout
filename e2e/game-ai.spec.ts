import { expect, test, type Page } from "@playwright/test";
import { signInAs } from "./sign-in";
import { openArabic } from "./open-arabic";

const course = "enemy-ai-behavior-trees";
const goals = [
  "Make an enemy walk between four points in order and wait one second at each.",
  "Send an enemy to a goal behind a wall, and find out when there is no way through.",
  "Chase the player while the enemy can see them.",
  "Send four enemies to one target.",
];
const menu = (page: Page) =>
  page.getByRole("navigation", { name: "Task sections" });

test("every new game AI lesson opens in every engine and fits", async ({
  page,
}, info) => {
  test.setTimeout(90_000);
  await signInAs(page, "pro");
  for (const [index, goal] of goals.entries()) {
    await page.goto(`/#/lesson/${course}-${index + 5}?step=1`);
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
          index + 5 + "-" + engine.source.replace(" ", "") + ".png",
        ),
        fullPage: true,
      });
    }
  }
});

test("a learner finishes the patrol lesson and keeps the pass", async ({
  page,
}) => {
  await signInAs(page, "pro");
  await page.goto(`/#/lesson/${course}-5?step=1`);
  await page
    .getByRole("group", { name: "Engine" })
    .getByRole("button", { name: /Godot/ })
    .click();
  const steps = page.locator(".task-steps input");
  await expect(steps).toHaveCount(7);
  await page.getByRole("button", { name: "I've done it" }).click();
  await page.getByLabel("It takes the enemy back to the first point").check();
  await page
    .getByLabel(
      /^(Scene dock ▸ \+ ▸ NavigationAgent3D|Inspector ▸ Add Component ▸ Navigation ▸ Nav Mesh Agent|Behavior Tree editor ▸ Right-click ▸ Tasks ▸ Move To)$/,
    )
    .check();
  await page.getByRole("button", { name: "Check answers" }).click();
  await expect(page.getByText(/[23] of 3 correct/)).toBeVisible();
  await page.waitForTimeout(700);
  await page.reload();
  await expect(menu(page)).toContainText("Complete ✓");
});

test("a free account sees the new lessons in the course but cannot open them", async ({
  page,
}) => {
  await page.goto("/#/paths/" + course);
  await expect(page.getByText("Move as a group").first()).toBeVisible();
  await page.goto(`/#/lesson/${course}-8?step=1`);
  await expect(page.locator(".task-steps")).toHaveCount(0);
});

for (const [words, title] of [
  ["patrol a route", "Patrol a route"],
  ["نقاط دورية", "Patrol a route"],
  ["إيجاد مسار", "Find a path around walls"],
  ["يستسلم", "Chase and give up"],
  ["تحرك جماعي", "Move as a group"],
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
