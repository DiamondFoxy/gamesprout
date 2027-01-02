import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["platformer squirrel", "2D Platformer in Godot"],
  ["flying squirrel", "A flying squirrel"],
  ["signs on the way", "Signs on the way"],
  ["old oak", "The old oak"],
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

test("the 2D Platformer in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/2d-platformer-in-godot");
  const main = page.locator("main");
  for (const name of ["Ground below your feet", "Skills and goals"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own platformer");
  await page.goto("/#/lesson/2d-platformer-in-godot-5?step=2");
  await expect(main).toContainText("From above");
  await expect(main.locator(".task-code code").first()).toContainText("beetle");
});

test("the 2D Platformer in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/2d-platformer-in-godot");
  await expect(page.locator("main")).toContainText("2D Platformer in Godot");
});
