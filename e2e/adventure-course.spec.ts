import { expect, test } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["point click adventure", "Point-and-Click Adventure in Godot"],
  ["things names", "Things with names"],
  ["oil rust", "Oil and rust"],
  ["ask cuckoo", "Ask the cuckoo"],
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

test("the Point-and-Click Adventure in Godot course has every part", async ({
  page,
}) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/point-and-click-adventure-in-godot");
  const main = page.locator("main");
  for (const name of ["A shop full of things", "For everybody"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own small mystery");
  await page.goto("/#/lesson/point-and-click-adventure-in-godot-6?step=2");
  await expect(main).toContainText("Ask the cuckoo");
  await expect(main.locator(".task-code code").first()).toContainText(
    "const HINTS",
  );
});

test("the Point-and-Click Adventure in Godot course opens in Arabic", async ({
  page,
}) => {
  await openArabic(page, "/paths/point-and-click-adventure-in-godot");
  await expect(page.locator("main")).toContainText(
    "Point-and-Click Adventure in Godot",
  );
});
