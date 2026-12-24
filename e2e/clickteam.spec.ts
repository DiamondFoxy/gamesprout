import { expect, test, type Page } from "@playwright/test";
import { signInAs } from "./sign-in";

const goals = [
  "Make a new application, change the colour of its frame, run it and save it.",
  "Add an Active object, draw a light blue square for it and name it Player.",
  "Give the player a ready-made movement and try different speeds.",
  "Make a coin and your first event, so the coin disappears when the player touches it.",
  "Show a score, add one point for each coin and make five coins at once.",
  "Add a win message, a restart key and edges, then test the whole game.",
];
const menu = (page: Page) =>
  page.getByRole("navigation", { name: "Task sections" });

for (const role of ["guest", "free", "admin"] as const)
  test(`${role}: every Clickteam Fusion lesson opens and saves its progress`, async ({
    page,
  }, info) => {
    test.setTimeout(90_000);
    if (role !== "guest") await signInAs(page, role);
    for (const [index, goal] of goals.entries()) {
      await page.goto(`/#/lesson/clickteam-fusion-starter-${index + 1}?step=1`);
      await expect(page.getByText(goal).first()).toBeVisible();
      await expect(page.getByText("This lesson is only for")).toContainText(
        "Clickteam Fusion",
      );
      await expect(page.getByRole("group", { name: "Engine" })).toHaveCount(0);
      await expect(page.locator("main div.slot")).toHaveCount(0);
      // A phone screen stretches to fit, so compare with the size we asked for.
      const wide =
        (await page.evaluate(() => document.documentElement.scrollWidth)) -
        page.viewportSize()!.width;
      expect(wide, goal).toBeLessThanOrEqual(0);
      if (index === 3)
        await page.screenshot({
          path: info.outputPath(role + "-coin.png"),
          fullPage: true,
        });
      await page.locator(".task-steps input").first().check();
      await expect(menu(page)).toContainText(/1\/([67]|11)/);
    }
    // Saving is grouped for half a second before it is written.
    await page.waitForTimeout(700);
    await page.reload();
    for (const index of goals.keys()) {
      await page.goto(`/#/lesson/clickteam-fusion-starter-${index + 1}?step=1`);
      await expect(page.locator(".task-steps input").first()).toBeChecked();
      await expect(page.locator(".task-steps input").nth(1)).not.toBeChecked();
    }
  });

test("a learner finds the course, passes a lesson and keeps the pass", async ({
  page,
}) => {
  await page.goto("/#/paths");
  await page.getByRole("button", { name: "Clickteam", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Clickteam Fusion Starter" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Code exercises" })).toHaveCount(
    0,
  );
  await page.goto("/#/lesson/clickteam-fusion-starter-4?step=1");
  await expect(page.locator(".task-code-bar")).toHaveText("Events");
  await expect(page.locator(".task-events-condition")).toHaveText(
    "When: Collision between Player and Coin",
  );
  await expect(page.locator(".task-events-action")).toHaveText(
    "Coin ▸ Destroy",
  );
  await page.getByRole("button", { name: "I've done it" }).click();
  await page
    .getByLabel("That object has an action in this row", { exact: true })
    .check();
  await page.getByLabel("Toolbar ▸ Event Editor").check();
  await page.getByRole("button", { name: "Check answers" }).click();
  await expect(page.getByText(/[23] of 3 correct/)).toBeVisible();
  await page.waitForTimeout(700);
  await page.reload();
  await expect(menu(page)).toContainText("Complete ✓");
});

test("opening a Clickteam Fusion lesson keeps the engine chosen for other lessons", async ({
  page,
}) => {
  await page.goto("/#/lesson/unity-2d-starter-path-1?step=1");
  const tab = page
    .getByRole("group", { name: "Engine" })
    .getByRole("button", { name: /Godot/ });
  await tab.click();
  await page.goto("/#/lesson/clickteam-fusion-starter-1?step=1");
  await expect(page.getByText("This lesson is only for")).toBeVisible();
  await page.goto("/#/lesson/unity-2d-starter-path-1?step=1");
  await expect(tab).toHaveAttribute("aria-pressed", "true");
});

test("search finds the course and its lessons", async ({ page }) => {
  await page.goto("/#/paths");
  await page
    .getByRole("searchbox", { name: "Search tutorials" })
    .or(page.getByLabel("Search tutorials"))
    .first()
    .fill("clickteam");
  await expect(
    page.getByRole("heading", { name: "Clickteam Fusion Starter" }),
  ).toBeVisible();
});

test("the main search finds the course and opens a lesson", async ({
  page,
}) => {
  await page.goto("/#/");
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Search the app" });
  const field = dialog.getByRole("combobox");
  await field.fill("clickteam");
  await expect(
    dialog.getByRole("option", { name: /Clickteam Fusion Starter/ }).first(),
  ).toBeVisible();
  await field.fill("Score and more coins");
  await dialog
    .getByRole("option", { name: /Score and more coins/ })
    .first()
    .click();
  await expect(page).toHaveURL(/lesson\/clickteam-fusion-starter-/);
});

test.describe("first guide", () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  test("choosing Clickteam Fusion opens the course", async ({ page }) => {
    await page.goto("/");
    const guide = page.getByRole("dialog");
    const next = guide.getByRole("button", { name: "Next" });
    await next.click();
    await next.click();
    await guide.locator(".stack .stack button").nth(1).click();
    await next.click();
    await next.click();
    await guide.getByRole("button", { name: "Clickteam Fusion" }).click();
    await next.click();
    await guide.locator(".stack .stack button").last().click();
    await expect(page).toHaveURL(/paths\/clickteam-fusion-starter/);
    await expect(
      page.getByRole("heading", { name: "Clickteam Fusion Starter" }).first(),
    ).toBeVisible();
  });
});
