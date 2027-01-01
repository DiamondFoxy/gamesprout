import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["card game", "Card Game in Godot"],
  ["hand fan", "A hand like a fan"],
  ["sleepy thief", "A sleepy thief"],
  ["500 nights", "500 nights in a second"],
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

test("the Card Game in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/card-game-in-godot");
  const main = page.locator("main");
  for (const name of ["Cards and piles", "A deck of your own"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own card game");
  await page.goto("/#/lesson/card-game-in-godot-7?step=2");
  await expect(main).toContainText("Three nights");
  await expect(main.locator(".task-code code").first()).toContainText(
    "func _init",
  );
});

test("the Card Game in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/card-game-in-godot");
  await expect(page.locator("main")).toContainText("Card Game in Godot");
});
