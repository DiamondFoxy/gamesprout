import { expect, test, type Page } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

const goals = [
  "Open a place, make its floor green, and walk around in it.",
  "Copy your platform two times, and make a way out of it.",
  "Write a script that prints a message, and lets a platform change its color.",
  "Make a golden ball that disappears when a player touches it.",
  "Show the coins of each player in the list at the top right.",
  "Let players begin again when they fall.",
  "Let each coin answer with a small celebration.",
  "Let players win when they bring five coins to the gate.",
];
const menu = (page: Page) =>
  page.getByRole("navigation", { name: "Task sections" });

for (const role of ["guest", "free", "admin"] as const)
  test(`${role}: every Roblox lesson opens and saves its progress`, async ({
    page,
  }, info) => {
    test.setTimeout(90_000);
    if (role !== "guest") await signInAs(page, role);
    for (const [index, goal] of goals.entries()) {
      await page.goto(`/#/lesson/roblox-studio-starter-${index + 1}?step=1`);
      await expect(page.getByText(goal).first()).toBeVisible();
      await expect(page.getByText("This lesson is only for")).toContainText(
        "Roblox Studio",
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
      await expect(menu(page)).toContainText(/1\/[3-9]/);
    }
    // Saving is grouped for half a second before it is written.
    await page.waitForTimeout(700);
    await page.reload();
    for (const index of goals.keys()) {
      await page.goto(`/#/lesson/roblox-studio-starter-${index + 1}?step=1`);
      await expect(page.locator(".task-steps input").first()).toBeChecked();
      await expect(page.locator(".task-steps input").nth(1)).not.toBeChecked();
    }
  });

test("a learner finds the course, passes a lesson and keeps the pass", async ({
  page,
}) => {
  await page.goto("/#/paths");
  await page.getByRole("button", { name: "Roblox", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Roblox Studio Starter" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Code exercises" })).toHaveCount(
    0,
  );
  await page.goto("/#/lesson/roblox-studio-starter-4?step=1");
  await expect(page.getByText("Luau", { exact: true }).first()).toBeVisible();
  await expect(page.locator(".task-code code").first()).toContainText(
    "coin.Touched:Connect(",
  );
  await page.getByRole("button", { name: "I've done it" }).click();
  await page.getByLabel("Other things can touch the coin, too").check();
  await page
    .getByLabel("Script editor ▸ Coin ▸ Touched", { exact: true })
    .check();
  await page.getByRole("button", { name: "Check answers" }).click();
  await expect(page.getByText(/[23] of 3 correct/)).toBeVisible();
  await page.waitForTimeout(700);
  await page.reload();
  await expect(menu(page)).toContainText("Complete ✓");
});

test("opening a Roblox lesson keeps the engine chosen for other lessons", async ({
  page,
}) => {
  await page.goto("/#/lesson/godot-4-fundamentals-1?step=1");
  const tab = page
    .getByRole("group", { name: "Engine" })
    .getByRole("button", { name: /Godot/ });
  await tab.click();
  await page.goto("/#/lesson/roblox-studio-starter-1?step=1");
  await expect(page.getByText("This lesson is only for")).toBeVisible();
  await page.goto("/#/lesson/godot-4-fundamentals-1?step=1");
  await expect(tab).toHaveAttribute("aria-pressed", "true");
});

test("search finds the course and its lessons", async ({ page }) => {
  await page.goto("/#/paths");
  await page
    .getByRole("searchbox", { name: "Search tutorials" })
    .or(page.getByLabel("Search tutorials"))
    .first()
    .fill("roblox");
  await expect(
    page.getByRole("heading", { name: "Roblox Studio Starter" }),
  ).toBeVisible();
});

test("the main search finds the course and opens a lesson", async ({
  page,
}) => {
  await page.goto("/#/");
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Search the app" });
  const field = dialog.getByRole("combobox");
  await field.fill("roblox");
  await expect(
    dialog.getByRole("option", { name: /Roblox Studio Starter/ }).first(),
  ).toBeVisible();
  await field.fill("Lava and a Checkpoint");
  await dialog
    .getByRole("option", { name: /Lava and a Checkpoint/ })
    .first()
    .click();
  await expect(page).toHaveURL(/lesson\/roblox-studio-starter-/);
});

for (const [words, title] of [
  ["floor lava", "The floor is lava"],
  ["golden gate", "The golden gate"],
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

test("the course shows its parts", async ({ page }) => {
  await page.goto("/#/paths/roblox-studio-starter");
  for (const name of [
    "A place made of parts",
    "Effects, a goal and your whole game",
  ])
    await expect(page.locator("main")).toContainText(name);
});

test("the course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/roblox-studio-starter");
  await expect(page.locator("main")).toContainText("Roblox Studio Starter");
});

test.describe("first guide", () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  test("choosing Roblox Studio opens the course", async ({ page }) => {
    await page.goto("/");
    const guide = page.getByRole("dialog");
    const next = guide.getByRole("button", { name: "Next" });
    await next.click();
    await next.click();
    await guide.locator(".stack .stack button").nth(1).click();
    await next.click();
    await next.click();
    await guide.getByRole("button", { name: "Roblox Studio" }).click();
    await next.click();
    await guide.locator(".stack .stack button").last().click();
    await expect(page).toHaveURL(/paths\/roblox-studio-starter/);
    await expect(
      page.getByRole("heading", { name: "Roblox Studio Starter" }).first(),
    ).toBeVisible();
  });
});
