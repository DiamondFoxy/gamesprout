import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["game jam", "Your First Game Jam"],
  ["export windows", "The first finished build"],
  ["browser version", "A version for the browser"],
  ["circle steers", "A circle that steers"],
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

test("the Game Jam course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/your-first-game-jam");
  const main = page.locator("main");
  for (const name of ["Friday evening: the idea", "Sunday afternoon: finish"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own weekend");
  await page.goto("/#/lesson/your-first-game-jam-7?step=2");
  await expect(main).toContainText("Write *.txt into Filters to export");
  await expect(main.locator(".task-code code").first()).toContainText(
    "help.txt",
  );
});

test("the Game Jam course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/your-first-game-jam");
  await expect(page.locator("main")).toContainText("Your First Game Jam");
});
