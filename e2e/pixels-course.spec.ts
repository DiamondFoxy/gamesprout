import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";

for (const [words, title] of [
  ["pixel art", "Intro to Pixel Art"],
  ["palette", "A small palette"],
  ["blinking", "Breathing and blinking"],
  ["sprite sheet", "Sharp pixels and a sprite sheet"],
  ["رسم بكسل", "Intro to Pixel Art"],
  ["لوحة ألوان", "A small palette"],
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

test("the Pixel Art course has every part", async ({ page }) => {
  await page.goto("/#/paths/intro-to-pixel-art");
  const main = page.locator("main");
  for (const name of ["Shape first", "Ground and grass"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("A hero with a world of your own");
  await page.goto("/#/lesson/intro-to-pixel-art-4?step=2");
  await expect(main).toContainText("idle:");
});
