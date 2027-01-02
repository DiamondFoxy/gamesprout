import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["fishing game", "Fishing Game in Godot"],
  ["nibbles", "Nibbles"],
  ["rare common", "Rare and common"],
  ["moonfish", "The moonfish"],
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

test("the Fishing Game in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/fishing-game-in-godot");
  const main = page.locator("main");
  for (const name of ["Throw and watch", "A lake with secrets"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own collection");
  await page.goto("/#/lesson/fishing-game-in-godot-5?step=2");
  await expect(main).toContainText("Rare and common");
  await expect(main.locator(".task-code code").first()).toContainText(
    "func choose_kind",
  );
});

test("the Fishing Game in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/fishing-game-in-godot");
  await expect(page.locator("main")).toContainText("Fishing Game in Godot");
});
