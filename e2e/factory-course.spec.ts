import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["factory game", "Factory Game in Godot"],
  ["apple tree", "The apple tree"],
  ["juice to go", "Juice to go"],
  ["under the ground", "Under the ground"],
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

test("the Factory Game in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/factory-game-in-godot");
  const main = page.locator("main");
  for (const name of ["Hand it on", "Bigger and cleverer"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own machine");
  await page.goto("/#/lesson/factory-game-in-godot-4?step=2");
  await expect(main).toContainText("Everything has a price");
  await expect(main.locator(".task-code code").first()).toContainText(
    "var price",
  );
});

test("the Factory Game in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/factory-game-in-godot");
  await expect(page.locator("main")).toContainText("Factory Game in Godot");
});
