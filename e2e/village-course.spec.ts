import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["village builder", "Village Builder in Godot"],
  ["catalog buildings", "A catalog of buildings"],
  ["beavers hands", "Many hands"],
  ["great dam", "The great dam"],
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

test("the Village Builder in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/village-builder-in-godot");
  const main = page.locator("main");
  for (const name of ["Building", "Seasons and goals"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own small world");
  await page.goto("/#/lesson/village-builder-in-godot-4?step=2");
  await expect(main).toContainText("Breakfast");
  await expect(main.locator(".task-code code").first()).toContainText("hungry");
});

test("the Village Builder in Godot course opens in Arabic", async ({
  page,
}) => {
  await openArabic(page, "/paths/village-builder-in-godot");
  await expect(page.locator("main")).toContainText("Village Builder in Godot");
});
