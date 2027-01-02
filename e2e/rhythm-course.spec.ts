import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["rhythm game", "Rhythm Game in Godot"],
  ["fireflies", "Fireflies"],
  ["speaker late", "When the speaker is late"],
  ["song fingers", "Write a song with your fingers"],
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

test("the Rhythm Game in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/rhythm-game-in-godot");
  const main = page.locator("main");
  for (const name of ["Time and notes", "For every player"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own musical game");
  await page.goto("/#/lesson/rhythm-game-in-godot-4?step=2");
  await expect(main).toContainText("Too late");
  await expect(main.locator(".task-code code").first()).toContainText("missed");
});

test("the Rhythm Game in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/rhythm-game-in-godot");
  await expect(page.locator("main")).toContainText("Rhythm Game in Godot");
});
