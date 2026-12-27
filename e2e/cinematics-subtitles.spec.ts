import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { openArabic } from "./open-arabic";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
});
const line = (page: Page) => page.locator(".scene-line");
const time = (page: Page) => page.getByRole("slider", { name: /^Time/ });
const shots = (page: Page) => page.locator(".storyboard button");
const card = (page: Page) => page.locator(".line-card");
const write = async (page: Page, who: string, text: string) => {
  await page.getByLabel("Speaker").fill(who);
  await page.getByLabel("What is said").fill(text);
};
const wide = (page: Page) =>
  page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );

test("the words of a shot are shown in time and saved as files", async ({
  page,
}, info) => {
  await page.goto("/#/cinematics");
  await expect(card(page)).toContainText("No shot has words yet");
  await expect(
    card(page).getByRole("button", { name: "Save as SRT" }),
  ).toBeDisabled();
  await write(page, "Mira", "Did you hear that?");
  await expect(line(page)).toHaveText("Mira: Did you hear that?");
  await expect(page.getByText("There is enough time.")).toBeVisible();

  // It starts later, and is gone when it was read.
  await page.getByRole("slider", { name: "The line starts after" }).fill("0.5");
  await expect(time(page)).toHaveValue("0.5");
  await time(page).fill("0.4");
  await expect(line(page)).toHaveCount(0);
  await time(page).fill("2.65");
  await expect(line(page)).toBeVisible();
  await time(page).fill("2.75");
  await expect(line(page)).toHaveCount(0);

  await shots(page).last().click();
  await write(page, "Blob", "Run!");
  const goal = page
    .getByRole("listitem")
    .filter({ hasText: "Write a line for two shots" });
  await expect(
    goal.getByRole("img", { name: "Done", exact: true }),
  ).toHaveCount(1);
  await page.screenshot({ path: info.outputPath("lines.png"), fullPage: true });

  const save = async (kind: string) => {
    const wait = page.waitForEvent("download");
    await card(page)
      .getByRole("button", { name: "Save as " + kind })
      .click();
    const file = await wait;
    return [file.suggestedFilename(), readFileSync(await file.path(), "utf8")];
  };
  const [name, srt] = await save("SRT");
  expect(name).toBe("cutscene.srt");
  expect(srt).toContain(
    "00:00:00,500 --> 00:00:02,700\nMira: Did you hear that?",
  );
  expect((await save("WebVTT"))[1]).toContain("<v Blob>Run!");
  expect(JSON.parse((await save("JSON"))[1])).toHaveLength(2);
});

test("a text that is too long for its shot is noticed", async ({ page }) => {
  await page.goto("/#/cinematics");
  await write(
    page,
    "",
    "Then we should run, right now, before it finds us and the others too!",
  );
  await expect(page.getByText(/^Too short: reading takes 5.6 s/)).toBeVisible();
  await expect(card(page)).toContainText("Too short");
  await expect(line(page).locator("br")).toHaveCount(1);
  await page.getByRole("slider", { name: "Shot length" }).press("End");
  await expect(card(page)).not.toContainText("Too short");
});

test("size and background can be chosen, and the text stays in the picture", async ({
  page,
}, info) => {
  await page.goto("/#/cinematics");
  await write(page, "Mira", "W".repeat(40) + " " + "W".repeat(40));
  const pick = (group: string, name: string) =>
    card(page)
      .getByRole("group", { name: group })
      .getByRole("button", { name, exact: true })
      .click();
  const size = () =>
    line(page).evaluate((item) => parseFloat(getComputedStyle(item).fontSize));
  const medium = await size();
  await pick("Text size", "Large");
  await expect.poll(size).toBeGreaterThan(medium);
  await pick("Background of the text", "Black");
  await expect(line(page).locator("span")).toHaveCSS(
    "background-color",
    "rgb(0, 0, 0)",
  );
  await page.locator(".scene-box").screenshot({
    path: info.outputPath("large.png"),
  });
  const [text, picture] = await Promise.all(
    [".scene-line", ".scene-box"].map((name) =>
      page.locator(name).boundingBox(),
    ),
  );
  expect(text!.y).toBeGreaterThanOrEqual(picture!.y);
  expect(text!.y + text!.height).toBeLessThanOrEqual(
    picture!.y + picture!.height,
  );
  expect(await wide(page)).toBe(true);
});

test("saved work keeps the words", async ({ page }) => {
  await page.goto("/#/cinematics");
  await write(page, "Mira", "Who is there?");
  await page.getByLabel("Name of your work").fill("Talk");
  await page.getByRole("button", { name: "Save as new" }).click();
  await page.reload();
  await expect(line(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Open Talk", exact: true }).click();
  await expect(line(page)).toHaveText("Mira: Who is there?");
});

test("Arabic words run from right to left", async ({ page }, info) => {
  await openArabic(page, "/cinematics");
  await page.getByLabel("المتحدث").fill("ميرا");
  await page.getByLabel("ما يُقال").fill("وجدت 3 مفاتيح في Tower 7!");
  await expect(line(page)).toHaveCSS("direction", "rtl");
  await expect(line(page)).toHaveCSS("text-align", "center");
  await expect(line(page)).toContainText("ميرا: وجدت 3 مفاتيح في Tower 7!");
  expect(await wide(page)).toBe(true);
  await page.screenshot({ path: info.outputPath("ar.png"), fullPage: true });
});
