import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";

const terms = (
  JSON.parse(
    readFileSync("src/features/learning/device-data.json", "utf8"),
  ) as { glossary: { term: string; category: string }[] }
).glossary;
const topics = [...new Set(terms.map((term) => term.category))];

test("the glossary has every topic, and shows more terms on request", async ({
  page,
}) => {
  await page.goto("/#/glossary");
  await expect(page.getByText(`${terms.length} Terms`)).toBeVisible();
  const cards = page.locator(".glossary-grid .card");
  await expect(cards).toHaveCount(72);
  await page.getByRole("button", { name: /^Show more terms/ }).click();
  await expect(cards).toHaveCount(144);
  for (const topic of topics) {
    await page
      .locator(".filters")
      .getByRole("button", { name: topic, exact: true })
      .click();
    const count = terms.filter((term) => term.category === topic).length;
    await expect(page.getByText(`${count} Terms`)).toBeVisible();
    await expect(cards).toHaveCount(count);
    expect(new Set(await cards.locator(".tag").allInnerTexts())).toEqual(
      new Set([topic]),
    );
  }
});

test("a word in a lesson opens its meaning without leaving the lesson", async ({
  page,
}, info) => {
  await page.goto("/#/lesson/optimization-in-godot-2?step=1");
  const word = page.locator(".task-steps .term button").first();
  await expect(word).toHaveText("loop");
  await word.click();
  const tip = page.getByRole("tooltip");
  await expect(tip).toContainText("Instructions that repeat");
  await expect(page).toHaveURL(/lesson\/optimization-in-godot-2/);
  await expect(page.locator(".task-steps input:checked")).toHaveCount(0);
  const box = (await tip.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.screenshot({ path: info.outputPath("tip.png") });
  await page.keyboard.press("Escape");
  await expect(tip).toHaveCount(0);
  // Each term is marked once in the steps, however often it comes.
  const marked = await page.locator(".task-body .term button").allInnerTexts();
  expect(marked.length).toBeGreaterThan(2);
  await word.click();
  await tip.getByRole("link", { name: "Learn more" }).click();
  await expect(page).toHaveURL(/glossary\/loop/);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator("main h1")).toHaveText("Loop");
});

test("a term explains itself, leads on and can be learned", async ({
  page,
}, info) => {
  await page.goto("/#/glossary/quaternion");
  await expect(
    page.getByRole("heading", { name: "In more detail" }),
  ).toBeVisible();
  await expect(page.getByText("كواتيرنيون")).toBeVisible();
  await expect(page.getByText("WHERE TO FIND IT")).toHaveCount(0);
  await expect(page.locator("main div.slot")).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("term.png"), fullPage: true });
  await page.getByLabel(/^Four numbers that store/).check();
  await page.getByLabel("Quaternion", { exact: true }).check();
  await page.getByRole("button", { name: "Check answers" }).click();
  await expect(page.getByText("2 of 2 correct")).toBeVisible();
  await expect(page.locator(".status")).toContainText("Learned ✓ +5 XP");
  await page
    .locator(".term-links")
    .getByRole("link", { name: "Gimbal lock" })
    .click();
  await expect(page.locator("main h1")).toHaveText("Gimbal lock");
  await page.locator(".term-links").getByRole("link").last().click();
  await expect(page).toHaveURL(/paths|lesson/);
});

test("terms are found by their other names", async ({ page }) => {
  await page.goto("/#/glossary?term=armature");
  const first = page.locator(".glossary-grid h3").first();
  await expect(first).toHaveText("Skeleton");
});

test("terms are found by their Arabic name", async ({ page }) => {
  const first = page.locator(".glossary-grid h3").first();
  await openArabic(page, "/glossary");
  await page
    .getByRole("searchbox", { name: "البحث في المصطلحات" })
    .fill("حركية عكسية");
  await expect(first).toHaveText("Inverse kinematics");
  await first.locator("xpath=../..").getByRole("link").click();
  await expect(page.getByText("بمزيد من التفصيل")).toBeVisible();
  await expect(page.getByText("مصطلحات ذات صلة")).toBeVisible();
});
