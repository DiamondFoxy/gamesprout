import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["survivor game", "Survivor Game in Godot"],
  ["dust bunnies", "Dust bunnies"],
  ["three hundred", "Three hundred at once"],
  ["flying brooms", "Flying brooms"],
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

test("the Survivor Game in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/survivor-game-in-godot");
  const main = page.locator("main");
  for (const name of ["The crowd", "A whole round"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own survivor");
  await page.goto("/#/lesson/survivor-game-in-godot-6?step=2");
  await expect(main).toContainText("Three hundred at once");
  await expect(main.locator(".task-code code").first()).toContainText("func");
});

test("the Survivor Game in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/survivor-game-in-godot");
  await expect(page.locator("main")).toContainText("Survivor Game in Godot");
});
