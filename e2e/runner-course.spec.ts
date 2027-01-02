import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["endless runner", "Endless Runner in Godot"],
  ["fair chance gaps", "Fair chance"],
  ["fish teach", "Fish that teach"],
  ["town of the day", "The town of the day"],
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

test("the Endless Runner in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/endless-runner-in-godot");
  const main = page.locator("main");
  for (const name of ["Run and jump", "Once more"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own endless run");
  await page.goto("/#/lesson/endless-runner-in-godot-5?step=2");
  await expect(main).toContainText("Fish that teach");
  await expect(main.locator(".task-code code").first()).toContainText(
    "Fish show",
  );
});

test("the Endless Runner in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/endless-runner-in-godot");
  await expect(page.locator("main")).toContainText("Endless Runner in Godot");
});
