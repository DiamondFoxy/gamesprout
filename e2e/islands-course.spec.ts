import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";

for (const [words, title] of [
  ["third person", "Unity 3D Third-Person Game"],
  ["camera that turns", "A camera that turns"],
  ["forgiving", "Forgiving jumps"],
  ["guard", "A guard that finds its way"],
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

test("the 3D course shows its parts", async ({ page }) => {
  await page.goto("/#/paths/unity-3d-third-person-game");
  for (const name of ["A camera and a jump", "It feels like a game"])
    await expect(page.locator("main")).toContainText(name);
});

test("the 3D course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/unity-3d-third-person-game");
  await expect(page.locator("main")).toContainText(
    "Unity 3D Third-Person Game",
  );
});
