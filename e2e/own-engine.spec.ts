import { expect, test, type Page } from "@playwright/test";
import { openArabic } from "./open-arabic";

const menu = (page: Page) =>
  page.getByRole("navigation", { name: "Task sections" });

test("a learner finds the engine course, passes a lesson and keeps the pass", async ({
  page,
}) => {
  await page.goto("/#/paths");
  await page.getByRole("button", { name: "Programming", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Build Your Own Engine" }),
  ).toBeVisible();
  await page.goto("/#/lesson/build-your-own-engine-6?step=2");
  await page.getByRole("button", { name: "I've done it" }).click();
  await page.getByLabel("At 300", { exact: true }).check();
  await page.getByLabel(/camera\.js$/).check();
  await page.getByRole("button", { name: "Check answers" }).click();
  await expect(page.getByText(/[23] of 3 correct/)).toBeVisible();
  await page.waitForTimeout(700);
  await page.reload();
  await expect(menu(page)).toContainText("Complete ✓");
});

test("the code of the engine is shown whole", async ({ page }) => {
  await page.goto("/#/lesson/build-your-own-engine-7?step=2");
  await expect(page.locator(".task-code-bar").first()).toContainText(
    "JavaScript",
  );
  await expect(page.locator("main")).toContainText(
    "tone.connect(volume).connect(audio.destination);",
  );
});

for (const [words, title] of [
  ["own engine", "Build Your Own Engine"],
  ["game loop", "A steady loop"],
  ["animate pictures", "Pictures that walk"],
  ["second game", "An editor and a second game"],
  ["بناء محرك", "Build Your Own Engine"],
  ["حلقة ثابتة", "A steady loop"],
  ["قراءة لوحة المفاتيح", "Keys with names"],
  ["التوقف عند الجدران", "Things that touch"],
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
