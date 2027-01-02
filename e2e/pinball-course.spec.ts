import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["pinball", "Pinball in Godot"],
  ["two flippers", "Two flippers"],
  ["three leaves", "Three leaves"],
  ["whole family", "The whole family"],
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

test("the Pinball in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/pinball-in-godot");
  const main = page.locator("main");
  for (const name of ["A ball that stays", "A reason to aim"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own table");
  await page.goto("/#/lesson/pinball-in-godot-4?step=2");
  await expect(main).toContainText("Three ways at the top");
  await expect(main.locator(".task-code code").first()).toContainText(
    "func _ready",
  );
});

test("the Pinball in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/pinball-in-godot");
  await expect(page.locator("main")).toContainText("Pinball in Godot");
});
