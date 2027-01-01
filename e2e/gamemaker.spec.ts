import { expect, test, type Page } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

const goals = [
  "Give the room a size, and cover its ground with grass.",
  "Write two events, and let Pip walk with the arrow keys.",
  "Place apples, and remove each one that Pip touches.",
  "Let Pip stop at a hedge, slide along it, and stay inside of the garden.",
  "Let a mower drive to and fro with one line.",
  "Show the first picture of a sprite while Pip stands still.",
  "Let a tree stop Pip, and let Pip walk in front of it and behind it.",
  "Let the game end at Pip's house, when all apples are eaten, and begin again with Enter.",
];
const menu = (page: Page) =>
  page.getByRole("navigation", { name: "Task sections" });

for (const role of ["guest", "free", "admin"] as const)
  test(`${role}: every GameMaker lesson opens and saves its progress`, async ({
    page,
  }, info) => {
    test.setTimeout(90_000);
    if (role !== "guest") await signInAs(page, role);
    for (const [index, goal] of goals.entries()) {
      await page.goto(`/#/lesson/gamemaker-starter-${index + 1}?step=1`);
      await expect(page.getByText(goal).first()).toBeVisible();
      await expect(page.getByText("This lesson is only for")).toContainText(
        "GameMaker",
      );
      await expect(page.getByRole("group", { name: "Engine" })).toHaveCount(0);
      await expect(page.locator("main div.slot")).toHaveCount(0);
      // A phone screen stretches to fit, so compare with the size we asked for.
      const wide =
        (await page.evaluate(() => document.documentElement.scrollWidth)) -
        page.viewportSize()!.width;
      expect(wide, goal).toBeLessThanOrEqual(0);
      if (index === 2)
        await page.screenshot({
          path: info.outputPath(role + "-apple.png"),
          fullPage: true,
        });
      await page.locator(".task-steps input").first().check();
      await expect(menu(page)).toContainText(/1\/[3-9]/);
    }
    // Saving is grouped for half a second before it is written.
    await page.waitForTimeout(700);
    await page.reload();
    for (const index of goals.keys()) {
      await page.goto(`/#/lesson/gamemaker-starter-${index + 1}?step=1`);
      await expect(page.locator(".task-steps input").first()).toBeChecked();
      await expect(page.locator(".task-steps input").nth(1)).not.toBeChecked();
    }
  });

test("a learner finds the course, passes a lesson and keeps the pass", async ({
  page,
}) => {
  await page.goto("/#/paths");
  await page.getByRole("button", { name: "GameMaker", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "GameMaker Starter" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Code exercises" })).toHaveCount(
    0,
  );
  await page.goto("/#/lesson/gamemaker-starter-3?step=1");
  await expect(page.getByText("GML", { exact: true })).toBeVisible();
  await expect(page.locator(".task-code code")).toContainText(
    "instance_destroy(other);",
  );
  await page.getByRole("button", { name: "I've done it" }).click();
  await page.getByLabel("The apple that was touched", { exact: true }).check();
  await page
    .getByLabel("Object editor ▸ Add Event ▸ Collision ▸ obj_apple")
    .check();
  await page.getByRole("button", { name: "Check answers" }).click();
  await expect(page.getByText(/[23] of 3 correct/)).toBeVisible();
  await page.waitForTimeout(700);
  await page.reload();
  await expect(menu(page)).toContainText("Complete ✓");
});

test("opening a GameMaker lesson keeps the engine chosen for other lessons", async ({
  page,
}) => {
  await page.goto("/#/lesson/godot-4-fundamentals-1?step=1");
  const tab = page
    .getByRole("group", { name: "Engine" })
    .getByRole("button", { name: /Godot/ });
  await tab.click();
  await page.goto("/#/lesson/gamemaker-starter-1?step=1");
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
    .fill("gamemaker");
  await expect(
    page.getByRole("heading", { name: "GameMaker Starter" }),
  ).toBeVisible();
});

test("the main search finds the course and opens a lesson", async ({
  page,
}) => {
  await page.goto("/#/");
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Search the app" });
  const field = dialog.getByRole("combobox");
  await field.fill("gamemaker");
  await expect(
    dialog.getByRole("option", { name: /GameMaker Starter/ }).first(),
  ).toBeVisible();
  await field.fill("Trees and the Night");
  await dialog
    .getByRole("option", { name: /Trees and the Night/ })
    .first()
    .click();
  await expect(page).toHaveURL(/lesson\/gamemaker-starter-/);
});

for (const [words, title] of [
  ["camera soft", "A garden wider than the screen"],
  ["lantern", "Night, and a lantern"],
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
  await page.goto("/#/paths/gamemaker-starter");
  for (const name of ["A garden to explore", "Night, home and time"])
    await expect(page.locator("main")).toContainText(name);
});

test("the course opens in Arabic", async ({ page }) => {
  await openArabic(page, "/paths/gamemaker-starter");
  await expect(page.locator("main")).toContainText("GameMaker Starter");
});

test.describe("first guide", () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  test("choosing GameMaker opens the course", async ({ page }) => {
    await page.goto("/");
    const guide = page.getByRole("dialog");
    const next = guide.getByRole("button", { name: "Next" });
    await next.click();
    await next.click();
    await guide.locator(".stack .stack button").nth(1).click();
    await next.click();
    await next.click();
    await guide.getByRole("button", { name: "GameMaker" }).click();
    await next.click();
    await guide.locator(".stack .stack button").last().click();
    await expect(page).toHaveURL(/paths\/gamemaker-starter/);
    await expect(
      page.getByRole("heading", { name: "GameMaker Starter" }).first(),
    ).toBeVisible();
  });
});
