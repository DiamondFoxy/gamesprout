import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";

test("Game Audio Basics stays open without an account", async ({ page }) => {
  for (const lesson of [1, 4, 8]) {
    await page.goto(`/#/lesson/game-audio-basics-${lesson}?step=1`);
    await expect(page.locator(".task-steps").first()).toBeVisible();
  }
});

for (const [course, last] of [
  ["enemy-ai-behavior-trees", "Signs and fairness"],
  ["multiplayer-basics", "A round for two"],
])
  test(`${course}: a free account cannot open the new lessons`, async ({
    page,
  }) => {
    await page.goto("/#/paths/" + course);
    await expect(page.getByText(last).first()).toBeVisible();
    await page.goto(`/#/lesson/${course}-8?step=1`);
    await expect(page.locator(".task-steps")).toHaveCount(0);
  });

for (const [words, title] of [
  ["patrol a route", "A guard on its route"],
  ["نقاط دورية", "A guard on its route"],
  ["إيجاد مسار", "Find a way"],
  ["يستسلم", "Patrol and chase and search"],
  ["تحرك جماعي", "Teamwork"],
  ["حركة سلسة", "Smooth, and at once"],
  ["لوبي", "A round for two"],
  ["انقطاع الاتصال", "Coming and going"],
  ["fade between music", "Music that reacts"],
  ["مكان الصوت", "Sounds with a place"],
  ["انتقال الموسيقى", "Music that reacts"],
  ["mute", "Sounds that inform"],
  ["كتم الصوت", "Sounds that inform"],
  ["مستوى الصوت", "Loudness and headroom"],
  ["الصمت", "Build-up and silence"],
  ["الطيف", "Clear sounds with a spectrum"],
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
