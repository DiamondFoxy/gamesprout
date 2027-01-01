import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["3d adventure", "3D Adventure in Godot"],
  ["camera arm", "A camera on an arm"],
  ["bear finds", "A bear finds its way"],
  ["blades grass", "12,000 blades of grass"],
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

test("the 3D adventure course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/3d-adventure-in-godot");
  const main = page.locator("main");
  for (const name of ["A figure in three dimensions", "A game that stays"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own small forest");
  await page.goto("/#/lesson/3d-adventure-in-godot-6?step=2");
  await expect(main).toContainText("Does it see me?");
  await expect(main.locator(".task-code code").first()).toContainText("SIGHT");
});

test("the 3D adventure course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/3d-adventure-in-godot");
  await expect(page.locator("main")).toContainText("3D Adventure in Godot");
});
