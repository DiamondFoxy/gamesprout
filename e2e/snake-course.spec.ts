import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["snake game", "Snake Game in Godot"],
  ["first leaf", "The first leaf"],
  ["violet one", "The violet one"],
  ["blue friend", "The blue friend"],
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

test("the Snake Game in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/snake-game-in-godot");
  const main = page.locator("main");
  for (const name of ["A list that walks", "Everybody plays"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own long animal");
  await page.goto("/#/lesson/snake-game-in-godot-4?step=2");
  await expect(main).toContainText("A strawberry");
  await expect(main.locator(".task-code code").first()).toContainText(
    "if randf()",
  );
});

test("the Snake Game in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/snake-game-in-godot");
  await expect(page.locator("main")).toContainText("Snake Game in Godot");
});
