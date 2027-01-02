import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["idle game", "Idle Game in Godot"],
  ["tenth worm", "The tenth worm"],
  ["while you slept", "While you slept"],
  ["quiet guest", "A quiet guest"],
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

test("the Idle Game in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/idle-game-in-godot");
  const main = page.locator("main");
  for (const name of ["One number", "A new beginning"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own growing world");
  await page.goto("/#/lesson/idle-game-in-godot-4?step=2");
  await expect(main).toContainText("A hundred at once");
  await expect(main.locator(".task-code code").first()).toContainText(
    "The sum of a row",
  );
});

test("the Idle Game in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/idle-game-in-godot");
  await expect(page.locator("main")).toContainText("Idle Game in Godot");
});
