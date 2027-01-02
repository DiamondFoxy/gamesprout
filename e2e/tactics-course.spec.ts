import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["tactics hexagons", "Turn-Based Tactics in Godot"],
  ["six neighbors", "Six neighbors"],
  ["cell worth", "What is a cell worth"],
  ["three waves", "Three waves"],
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

test("the Turn-Based Tactics in Godot course has every part", async ({
  page,
}) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/turn-based-tactics-in-godot");
  const main = page.locator("main");
  for (const name of ["A field of hexagons", "A whole fight"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own small battle");
  await page.goto("/#/lesson/turn-based-tactics-in-godot-5?step=2");
  await expect(main).toContainText("The foxes come");
  await expect(main.locator(".task-code code").first()).toContainText(
    "func foxes_move",
  );
});

test("the Turn-Based Tactics in Godot course opens in Arabic", async ({
  page,
}) => {
  await openArabic(page, "/paths/turn-based-tactics-in-godot");
  await expect(page.locator("main")).toContainText(
    "Turn-Based Tactics in Godot",
  );
});
