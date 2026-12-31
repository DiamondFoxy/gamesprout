import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";

for (const [words, title] of [
  ["multiplayer", "Multiplayer Basics"],
  ["server decides", "The server decides"],
  ["takes time", "The way takes time"],
  ["surely", "Less, but surely"],
  ["two truths", "Two truths"],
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

test("the network course has every part", async ({ page }) => {
  await page.goto("/#/paths/multiplayer-basics");
  const main = page.locator("main");
  for (const name of ["Three programs", "A round for two"])
    await expect(main).toContainText(name);
  // Guests see all chapters, and the locks.
  for (const name of ["Hide the waiting", "Plus or Pro"])
    await expect(main).toContainText(name);
});

test("the network course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/multiplayer-basics");
  await expect(page.locator("main")).toContainText("Multiplayer Basics");
});
