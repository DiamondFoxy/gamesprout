import { expect, test, type Page } from "@playwright/test";
import { signInAs } from "./sign-in";
import { openArabic } from "./open-arabic";

const goals = [
  "Make a C++ project with two files and open your own empty window.",
  "Make the game take exactly 60 steps every second, on any computer.",
  "Draw a green box that slides over a dark background without flickering.",
  "Let the player move the green box with the arrow keys.",
  "Put walls in the level and stop the player exactly at their edge.",
  "Collect coins that make a short sound, and make a version you can share.",
];
const menu = (page: Page) =>
  page.getByRole("navigation", { name: "Task sections" });

for (const role of ["guest", "free", "admin"] as const)
  test(`${role}: every own-engine lesson opens and saves its progress`, async ({
    page,
  }, info) => {
    test.setTimeout(90_000);
    if (role !== "guest") await signInAs(page, role);
    for (const [index, goal] of goals.entries()) {
      await page.goto(`/#/lesson/build-your-own-engine-${index + 1}?step=1`);
      await expect(page.getByText(goal).first()).toBeVisible();
      await expect(page.getByText("This lesson is only for")).toContainText(
        "Visual Studio",
      );
      await expect(
        page.getByRole("group", { name: "Engine", exact: true }),
      ).toHaveCount(0);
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
      if (role === "guest")
        await page.screenshot({
          path: info.outputPath(index + 1 + ".png"),
          fullPage: true,
        });
      await page.locator(".task-steps input").first().check();
      await expect(menu(page)).toContainText(/1\/(4|5|7)/);
    }
    // Saving is grouped for half a second before it is written.
    await page.waitForTimeout(700);
    await page.reload();
    for (const index of goals.keys()) {
      await page.goto(`/#/lesson/build-your-own-engine-${index + 1}?step=1`);
      await expect(page.locator(".task-steps input").first()).toBeChecked();
      await expect(page.locator(".task-steps input").nth(1)).not.toBeChecked();
    }
  });

test("a learner finds the course, passes a lesson and keeps the pass", async ({
  page,
}) => {
  await page.goto("/#/paths");
  await page.getByRole("button", { name: "Programming", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Build Your Own Engine" }),
  ).toBeVisible();
  await page.goto("/#/lesson/build-your-own-engine-4?step=1");
  await page.getByRole("button", { name: "I've done it" }).click();
  await page.getByLabel("240 pixels", { exact: true }).check();
  await page.getByLabel(/Build Solution$/).check();
  await page.getByRole("button", { name: "Check answers" }).click();
  await expect(page.getByText(/[23] of 3 correct/)).toBeVisible();
  await page.waitForTimeout(700);
  await page.reload();
  await expect(menu(page)).toContainText("Complete ✓");
});

test("the code is shown as C++ and can be copied whole", async ({ page }) => {
  await page.goto("/#/lesson/build-your-own-engine-6?step=1");
  await expect(page.locator(".task-code-bar").first()).toContainText("C++");
  await expect(page.locator("main")).toContainText("PlayTone(880, 0.15f);");
});

for (const [words, title] of [
  ["own engine", "Build Your Own Engine"],
  ["game loop", "Run a steady game loop"],
  ["بناء محرك", "Build Your Own Engine"],
  ["فتح نافذة", "Open a window"],
  ["قراءة لوحة المفاتيح", "Read the keyboard"],
  ["التوقف عند الجدران", "Stop at walls"],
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
