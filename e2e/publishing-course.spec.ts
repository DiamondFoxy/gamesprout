import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["publishing", "Publishing & Monetization"],
  ["store page", "Your store page"],
  ["price", "Price and payment"],
  ["release plan", "Release plan and press"],
  ["نشر لعبتي", "Publishing & Monetization"],
  ["صفحة المتجر", "Your store page"],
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

test("the Publishing course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/publishing-monetization");
  const main = page.locator("main");
  for (const name of ["Your store page", "A fair shop and licences"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("The release kit of your own game");
  await page.goto("/#/lesson/publishing-monetization-3?step=2");
  await expect(main).toContainText("function steps");
});
