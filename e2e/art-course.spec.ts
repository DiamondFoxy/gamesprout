import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";

for (const [words, title] of [
  ["2d animation", "2D Game Art & Animation"],
  ["parts", "A figure from parts"],
  ["walking", "Breathing and walking"],
  ["bones", "Bones and looks"],
  ["effects", "Dust and drawn effects"],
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

test("the 2D art course has every part", async ({ page }) => {
  await page.goto("/#/paths/2d-game-art-animation");
  const main = page.locator("main");
  for (const name of ["Shapes and contrast", "Bones and looks"])
    await expect(main).toContainText(name);
  // Guests see all chapters, and the locks.
  for (const name of ["Effects and moods", "Plus or Pro"])
    await expect(main).toContainText(name);
});

test("the 2D art course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/2d-game-art-animation");
  await expect(page.locator("main")).toContainText("2D Game Art & Animation");
});
