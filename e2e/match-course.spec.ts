import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["match three", "Match Three in Godot"],
  ["three kind", "Three of a kind"],
  ["nothing fits", "Nothing fits any more"],
  ["days market", "Three days at the market"],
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

test("the Match Three in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/match-three-in-godot");
  const main = page.locator("main");
  for (const name of ["A board as data", "Thinking and testing"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own board game");
  await page.goto("/#/lesson/match-three-in-godot-7?step=2");
  await expect(main).toContainText("A small push");
  await expect(main.locator(".task-code code").first()).toContainText("idle");
});

test("the Match Three in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/match-three-in-godot");
  await expect(page.locator("main")).toContainText("Match Three in Godot");
});
