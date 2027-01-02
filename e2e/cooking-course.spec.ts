import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["cooking game", "Cooking Game in Godot"],
  ["only one hand", "Only one hand"],
  ["dirty plates", "Dirty plates"],
  ["two pandas", "Two pandas"],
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

test("the Cooking Game in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/cooking-game-in-godot");
  const main = page.locator("main");
  for (const name of ["One hand", "Together"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own busy place");
  await page.goto("/#/lesson/cooking-game-in-godot-4?step=2");
  await expect(main).toContainText("Oh no, the egg!");
  await expect(main.locator(".task-code code").first()).toContainText(
    "const FRY",
  );
});

test("the Cooking Game in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/cooking-game-in-godot");
  await expect(page.locator("main")).toContainText("Cooking Game in Godot");
});
