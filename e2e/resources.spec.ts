import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
});

test("finds free resources by word, type and licence", async ({
  page,
}, info) => {
  await page.goto("/#/resources");
  await expect(
    page.getByRole("heading", { name: "Free Resources" }),
  ).toBeVisible();
  const cards = page.locator(".resource-card");
  const total = await cards.count();
  expect(total).toBeGreaterThan(40);
  await page.screenshot({ path: info.outputPath("resources.png") });
  await page.getByRole("button", { name: "Music", exact: true }).click();
  await page
    .getByRole("combobox", { name: /^Licence/ })
    .selectOption("no-credit");
  await expect(cards.filter({ hasText: "Pixabay" })).toBeVisible();
  await expect(cards.filter({ hasText: "Incompetech" })).toHaveCount(0);
  // The filters are part of the address, so they stay after a reload.
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Music", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Search free resources").fill("nothing like this");
  await expect(cards).toHaveCount(0);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(cards).toHaveCount(total);
});

test("a resource shows its licence and opens in a new tab", async ({
  page,
}) => {
  await page.goto("/#/resources?q=freesound");
  const card = page.locator(".resource-card");
  await expect(card).toHaveCount(1);
  await expect(card).toContainText("CC BY-NC");
  const link = card.getByRole("link", { name: "Open Freesound" });
  await expect(link).toHaveAttribute("href", "https://freesound.org/");
  await expect(link).toHaveAttribute("target", "_blank");
});

test("search and the assistant lead to the page", async ({ page }, info) => {
  await page.goto("/#/assistant");
  await page
    .getByLabel("Your question")
    .fill("Where can I get free sprites for my game?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await page
    .getByRole("link", { name: /Find free art, sound, music and fonts/ })
    .click();
  await expect(page).toHaveURL(/#\/resources$/);
  test.skip(info.project.name === "phone", "The shortcut needs a keyboard");
  await page.keyboard.press("Control+k");
  await page.getByRole("dialog").getByRole("combobox").fill("kenney");
  await page.getByRole("option", { name: /Kenney/ }).click();
  await expect(page.locator(".resource-card")).toHaveCount(1);
});
