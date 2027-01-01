import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { openArabic } from "./open-arabic";

test("global search opens the exact step without sign-in", async ({ page }) => {
  await page.goto("/#/");
  await page
    .getByRole("button", { name: "Search the app" })
    .filter({ visible: true })
    .click();
  const dialog = page.getByRole("dialog", { name: "Search the app" });
  const field = dialog.getByRole("combobox");
  await dialog.getByRole("button", { name: "Steps", exact: true }).click();
  await field.fill("build a node tree twice");
  await expect(
    dialog.getByRole("option", { name: /Review your result/ }).first(),
  ).toBeVisible();
  await field.press("Enter");
  await expect(page).toHaveURL(/godot-4-fundamentals-1\?step=2$/);
  await expect(
    page.getByRole("heading", { name: "Review your result", exact: true }),
  ).toBeVisible();
});

const { lessons } = JSON.parse(
  readFileSync("src/features/learning/device-data.json", "utf8"),
) as { lessons: { id: string; title: string }[] };

/** Text of every result, and how far the search window is too wide. */
async function results(page: Page, query: string, title = query) {
  const dialog = page.locator("dialog[open]");
  await dialog.getByRole("combobox").fill(query);
  // The results of the last search stay until the new ones are ready.
  await expect(
    dialog.getByRole("option").filter({ hasText: title }).nth(5),
  ).toBeAttached();
  return dialog.evaluate((node) => ({
    texts: [...node.querySelectorAll<HTMLElement>("[role=option]")].map(
      (option) => option.innerText.replace(/\s+/g, " ").trim(),
    ),
    tooWide: node.scrollWidth - node.clientWidth,
    outside: node.getBoundingClientRect().right > innerWidth + 1,
  }));
}
for (const language of ["en", "ar"])
  test(
    "search results with the same title show their lesson: " + language,
    async ({ page }, info) => {
      if (language === "ar") await openArabic(page, "/");
      else await page.goto("/#/");
      await page.keyboard.press("Control+k");
      for (const [query, title] of [
        ["Try it", "Try it"],
        ["Review your result", "Review your result"],
        ["Which action belongs in this exercise", "Which action belongs"],
      ]) {
        const { texts, tooWide, outside } = await results(page, query, title);
        expect(
          texts.filter((text) => text.includes(title)).length,
        ).toBeGreaterThan(5);
        expect(new Set(texts).size).toBe(texts.length);
        expect(tooWide).toBeLessThanOrEqual(0);
        expect(outside).toBe(false);
        await page.screenshot({
          path: info.outputPath(title.replaceAll(" ", "-") + ".png"),
        });
      }
    },
  );

test("the arrow keys keep the chosen result in view", async ({ page }) => {
  await page.goto("/#/");
  await page.keyboard.press("Control+k");
  await page
    .getByRole("dialog", { name: "Search the app" })
    .getByRole("button", { name: "Steps", exact: true })
    .click();
  await results(page, "first");
  for (let i = 0; i < 20; i++) await page.keyboard.press("ArrowDown");
  const chosen = page.locator("dialog[open] [role=option][aria-selected=true]");
  await expect(chosen).toHaveAttribute("id", /-20$/);
  await expect(chosen).toBeInViewport({ ratio: 0.95 });
  const lesson = await chosen.locator("small").first().innerText();
  await page.keyboard.press("Enter");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  const { id } = lessons.find(({ title }) => title === lesson)!;
  await expect(page).toHaveURL(new RegExp(`/lesson/${id}\\?step=1$`));
});

test("search tolerates a misspelling and closes with Escape", async ({
  page,
}) => {
  await page.goto("/#/glossary");
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Search the app" });
  await dialog.getByRole("button", { name: "Glossary", exact: true }).click();
  await dialog.getByRole("combobox").fill("Collder");
  await expect(
    dialog.getByRole("option", { name: /Collider/ }).first(),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
});
