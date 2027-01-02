import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["stealth game", "Stealth Game in Godot"],
  ["behind corner", "Behind the corner"],
  ["into the box", "Into the box"],
  ["glass eye", "The glass eye"],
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

test("the Stealth Game in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/stealth-game-in-godot");
  const main = page.locator("main");
  for (const name of ["Eyes in the dark", "Being good at it"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own quiet adventure");
  await page.goto("/#/lesson/stealth-game-in-godot-4?step=2");
  await expect(main).toContainText("Go and look");
  await expect(main.locator(".task-code code").first()).toContainText(
    "match state",
  );
});

test("the Stealth Game in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/stealth-game-in-godot");
  await expect(page.locator("main")).toContainText("Stealth Game in Godot");
});
