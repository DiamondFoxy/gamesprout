import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";

for (const [words, title] of [
  ["unity", "Unity 2D Starter Path"],
  ["prefabs", "Platforms & Prefabs"],
  ["moving pictures", "Moving Pictures"],
  ["sparks", "Light and Sparks"],
  ["way out", "The Way Out"],
])
  test("search finds “" + title + "” with: " + words, async ({ page }) => {
    await page.goto("/#/");
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("combobox").fill(words);
    await expect(
      dialog.getByRole("option", { name: new RegExp(title) }).first(),
    ).toBeVisible();
  });

test("the Unity course has every part, and guests can open its last lesson", async ({
  page,
}) => {
  await page.goto("/#/paths/unity-2d-starter-path");
  const main = page.locator("main");
  for (const name of [
    "Setting Up Your First 2D Scene",
    "The Way Out",
    "Life and danger",
    "Your own small platform game",
  ])
    await expect(main).toContainText(name);
  await page.goto("/#/lesson/unity-2d-starter-path-8?step=1");
  await expect(page.locator(".task-steps").first()).toBeVisible();
  await expect(page.getByText("This lesson is only for")).toBeVisible();
});

test("the Unity course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/unity-2d-starter-path");
  await expect(page.locator("main")).toContainText("Unity 2D Starter Path");
});
