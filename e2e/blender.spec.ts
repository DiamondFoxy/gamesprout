import { expect, test, type Page } from "@playwright/test";
import { signInAs } from "./sign-in";
import { openArabic } from "./open-arabic";

const goals = [
  "Open Blender, turn the view around the cube, and save your first file.",
  "Turn the grey cube into an open wooden crate that is one metre wide.",
  "Make a lid as its own object that turns around the back edge of the crate.",
  "Give the crate and the lid their own wood colour.",
  "Unfold the crate into a flat picture and paint wooden planks on it.",
  "Make the lid open in about one second.",
  "Export the crate and open it in Unity or Godot, with its picture and its animation.",
];
const menu = (page: Page) =>
  page.getByRole("navigation", { name: "Task sections" });

for (const role of ["guest", "free", "admin"] as const)
  test(`${role}: every Blender lesson opens and saves its progress`, async ({
    page,
  }, info) => {
    test.setTimeout(90_000);
    if (role !== "guest") await signInAs(page, role);
    for (const [index, goal] of goals.entries()) {
      await page.goto(`/#/lesson/blender-for-games-${index + 1}?step=1`);
      await expect(page.getByText(goal).first()).toBeVisible();
      await expect(page.getByText("This lesson is only for")).toContainText(
        "Blender",
      );
      await expect(page.getByRole("group", { name: "Engine" })).toHaveCount(0);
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
      await expect(menu(page)).toContainText(/1\/(5|6|7|10)/);
    }
    // Saving is grouped for half a second before it is written.
    await page.waitForTimeout(700);
    await page.reload();
    for (const index of goals.keys()) {
      await page.goto(`/#/lesson/blender-for-games-${index + 1}?step=1`);
      await expect(page.locator(".task-steps input").first()).toBeChecked();
      await expect(page.locator(".task-steps input").nth(1)).not.toBeChecked();
    }
  });

test("a learner finds the course, passes a lesson and keeps the pass", async ({
  page,
}) => {
  await page.goto("/#/paths");
  await page.getByRole("button", { name: "Blender", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Blender for Games" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Code exercises" })).toHaveCount(
    0,
  );
  await page.goto("/#/lesson/blender-for-games-3?step=1");
  await page.getByRole("button", { name: "I've done it" }).click();
  await page.getByLabel("Its origin", { exact: true }).check();
  await page.getByLabel(/Origin to 3D Cursor$/).check();
  await page.getByRole("button", { name: "Check answers" }).click();
  await expect(page.getByText(/[23] of 3 correct/)).toBeVisible();
  await page.waitForTimeout(700);
  await page.reload();
  await expect(menu(page)).toContainText("Complete ✓");
});

test("the second task asks to look at the model, not to run a game", async ({
  page,
}) => {
  await page.goto("/#/lesson/blender-for-games-2?step=2");
  await expect(
    page.getByText("look at your work from every side").first(),
  ).toBeVisible();
  await expect(page.locator("main")).not.toContainText("test run");
});

for (const [words, title] of [
  ["blender crate", "Blender for Games"],
  ["model a crate", "Model a crate"],
  ["unwrap", "Unwrap and paint"],
  ["بلندر", "Blender for Games"],
  ["نمذجة صندوق", "Model a crate"],
  ["الرسم على المجسم", "Unwrap and paint"],
  ["تحريك الغطاء", "Animate a lid"],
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
