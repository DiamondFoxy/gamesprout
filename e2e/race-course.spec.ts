import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["racing game", "Racing Game in Godot"],
  ["road curve", "A road from a curve"],
  ["opponents computer", "Opponents"],
  ["ghost best lap", "Against yourself"],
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

test("the Racing Game in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/racing-game-in-godot");
  const main = page.locator("main");
  for (const name of ["Car and road", "Feeling and finish"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own race");
  await page.goto("/#/lesson/racing-game-in-godot-6?step=2");
  await expect(main).toContainText("A small map");
  await expect(main.locator(".task-code code").first()).toContainText(
    "Curve3D",
  );
});

test("the Racing Game in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/racing-game-in-godot");
  await expect(page.locator("main")).toContainText("Racing Game in Godot");
});
