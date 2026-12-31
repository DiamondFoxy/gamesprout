import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";

for (const [words, title] of [
  ["optimization", "Optimization & Performance"],
  ["slowest part", "The slowest part"],
  ["fewer questions", "Fewer questions"],
  ["draw once", "Draw once"],
  ["large job", "Large jobs in small bites"],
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

test("the optimization course has every part", async ({ page }) => {
  await page.goto("/#/paths/optimization-performance");
  const main = page.locator("main");
  for (const name of ["The slowest part", "Guards and quality"])
    await expect(main).toContainText(name);
  // Guests see all chapters, and the locks.
  for (const name of ["Unseen, and guarded", "Plus or Pro"])
    await expect(main).toContainText(name);
});

test("the optimization course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/optimization-performance");
  await expect(page.locator("main")).toContainText(
    "Optimization & Performance",
  );
});
