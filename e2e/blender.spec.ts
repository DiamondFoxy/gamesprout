import { expect, test, type Page } from "@playwright/test";
import { openArabic } from "./open-arabic";

const menu = (page: Page) =>
  page.getByRole("navigation", { name: "Task sections" });

test("a learner finds the course, passes a lesson and keeps the pass", async ({
  page,
}) => {
  await page.goto("/#/paths");
  await page.getByRole("button", { name: "Blender", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Blender for Games" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Code exercises" })).toHaveCount(
    0,
  );
  await page.goto("/#/lesson/blender-for-games-3?step=1");
  await page.getByRole("button", { name: "I've done it" }).click();
  await page.getByLabel("Its origin", { exact: true }).check();
  await page.getByLabel(/Origin to 3D Cursor$/).check();
  await page.getByRole("button", { name: "Check answers" }).click();
  await expect(page.getByText(/[23] of 3 correct/)).toBeVisible();
  await page.waitForTimeout(700);
  await page.reload();
  await expect(menu(page)).toContainText("Complete ✓");
});

for (const [words, title] of [
  ["blender crate", "Blender for Games"],
  ["model a crate", "Model a crate"],
  ["unwrap", "Unwrap and paint"],
  ["بلندر", "Blender for Games"],
  ["نمذجة صندوق", "Model a crate"],
  ["الرسم على المجسم", "Unwrap and paint"],
  ["تحريك الغطاء", "Animate a lid"],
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
