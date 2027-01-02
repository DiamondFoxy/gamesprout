import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["falling sand", "Falling Sand in Godot"],
  ["who is heavier", "Who is heavier?"],
  ["lava meets", "Lava meets water"],
  ["fill the cup", "Fill the cup"],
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

test("the Falling Sand in Godot course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/falling-sand-in-godot");
  const main = page.locator("main");
  for (const name of ["A list that falls", "Fast, saved and a question"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own world of small rules");
  await page.goto("/#/lesson/falling-sand-in-godot-4?step=2");
  await expect(main).toContainText("A real brush");
  await expect(main.locator(".task-code code").first()).toContainText(
    "func draw_to",
  );
});

test("the Falling Sand in Godot course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/falling-sand-in-godot");
  await expect(page.locator("main")).toContainText("Falling Sand in Godot");
});
