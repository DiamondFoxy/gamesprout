import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";

test("a guest opens the C# course without a plan, and sees the whole code", async ({
  page,
}) => {
  await page.goto("/#/lesson/c-for-game-developers-6?step=1");
  await expect(page.locator(".task-code-bar").first()).toContainText("C#");
  await expect(page.locator("main")).toContainText(
    "public int WayFrom(int place) => Math.Abs(Meter - place);",
  );
  await page.goto("/#/lesson/c-for-game-developers-8?step=1");
  await expect(page.locator("main")).toContainText("(X, Y) = (x, y);");
});

for (const [words, title] of [
  ["learn C#", "C# for Game Developers"],
  ["for loop", "Again and again"],
  ["inheritance", "Classes and kinds"],
  ["error message", "Mistakes and memory"],
  ["unit tests", "Keys and tests"],
  ["تعلم سي شارب", "C# for Game Developers"],
  ["قراءة رسالة خطأ", "Mistakes and memory"],
])
  test("search finds “" + title + "” with: " + words, async ({ page }) => {
    if (/[a-z]/.test(words)) await page.goto("/#/");
    else await openArabic(page, "/");
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("combobox").fill(words);
    await expect(
      dialog.getByRole("option", { name: new RegExp(title) }).first(),
    ).toBeVisible();
  });
