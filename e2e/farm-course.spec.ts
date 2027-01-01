import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["farming game", "Farming Game in Godot"],
  ["till soil", "Till the soil"],
  ["evening light", "Evening light"],
  ["hen egg", "A hen"],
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

test("the Farming Game in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/farming-game-in-godot");
  const main = page.locator("main");
  for (const name of ["The field", "A life on the farm"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own small farm");
  await page.goto("/#/lesson/farming-game-in-godot-6?step=2");
  await expect(main).toContainText("A hen");
  await expect(main.locator(".task-code code").first()).toContainText(
    "func _process",
  );
});

test("the Farming Game in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/farming-game-in-godot");
  await expect(page.locator("main")).toContainText("Farming Game in Godot");
});
