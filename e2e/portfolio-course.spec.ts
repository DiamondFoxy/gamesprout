import { expect, test } from "@playwright/test";
import { signInAs } from "./sign-in";

for (const [words, title] of [
  ["portfolio", "Building a Game Dev Portfolio"],
  ["show game", "Show the game"],
  ["معرض أعمالي", "Building a Game Dev Portfolio"],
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

test("the Portfolio course has every part", async ({ page }) => {
  await signInAs(page, "pro");
  await page.goto("/#/paths/building-a-game-dev-portfolio");
  const main = page.locator("main");
  for (const name of ["Who you are", "Show the game", "Test and show"])
    await expect(main).toContainText(name);
  await expect(main).toContainText("Your own portfolio");
});
