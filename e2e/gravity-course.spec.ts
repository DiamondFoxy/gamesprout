import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["gravity game", "Gravity Game in Godot"],
  ["line that never lies", "A line that never lies"],
  ["purple ones", "The purple ones"],
  ["ask the computer", "Ask the computer"],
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

test("the Gravity Game in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/gravity-game-in-godot");
  const main = page.locator("main");
  for (const name of ["One small rule", "The computer plays along"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own universe");
  await page.goto("/#/lesson/gravity-game-in-godot-4?step=2");
  await expect(main).toContainText("Your last try");
  await expect(main.locator(".task-code code").first()).toContainText(
    "old_trail",
  );
});

test("the Gravity Game in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/gravity-game-in-godot");
  await expect(page.locator("main")).toContainText("Gravity Game in Godot");
});
