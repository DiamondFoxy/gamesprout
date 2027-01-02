import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["typing game", "Typing Game in Godot"],
  ["bag full", "A bag full of words"],
  ["red keys", "The red keys"],
  ["whole parcel", "A whole parcel"],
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

test("the Typing Game in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/typing-game-in-godot");
  const main = page.locator("main");
  for (const name of ["One word, many words", "A good teacher"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own word machine");
  await page.goto("/#/lesson/typing-game-in-godot-4?step=2");
  await expect(main).toContainText("Fast or clean?");
  await expect(main.locator(".task-code code").first()).toContainText(
    "func times",
  );
});

test("the Typing Game in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/typing-game-in-godot");
  await expect(page.locator("main")).toContainText("Typing Game in Godot");
});
