import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["dialogue quests", "Dialogue and Quests in Godot"],
  ["letter by letter", "Letter by letter"],
  ["pitch voices tone", "Voices out of one tone"],
  ["two endings", "Two endings"],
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

test("the Dialogue and Quests in Godot course has every part", async ({
  page,
}) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/dialogue-and-quests-in-godot");
  const main = page.locator("main");
  for (const name of ["A talk", "A story that remembers"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own small story");
  await page.goto("/#/lesson/dialogue-and-quests-in-godot-5?step=2");
  await expect(main).toContainText("They know you");
  await expect(main.locator(".task-code code").first()).toContainText(
    "func start_of",
  );
});

test("the Dialogue and Quests in Godot course opens in Arabic", async ({
  page,
}) => {
  await openArabic(page, "/paths/dialogue-and-quests-in-godot");
  await expect(page.locator("main")).toContainText(
    "Dialogue and Quests in Godot",
  );
});
