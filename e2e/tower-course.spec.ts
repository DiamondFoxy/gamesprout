import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["tower defense", "Tower Defense in Godot"],
  ["build click", "Build where you click"],
  ["bees crowd", "Bees for a crowd"],
  ["waves data", "Waves as data"],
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

test("the tower defense course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/tower-defense-in-godot");
  const main = page.locator("main");
  for (const name of ["Snails and frogs", "Choices and fairness"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own tower defense");
  await page.goto("/#/lesson/tower-defense-in-godot-7?step=2");
  await expect(main).toContainText("Show it before they pay");
  await expect(main.locator(".task-code code").first()).toContainText("Ghost");
});

test("the tower defense course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/tower-defense-in-godot");
  await expect(page.locator("main")).toContainText("Tower Defense in Godot");
});
