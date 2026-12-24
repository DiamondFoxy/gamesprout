import { expect, test } from "@playwright/test";

test("answers from the lessons, with a link to the source", async ({
  page,
}) => {
  await page.goto("/#/assistant");
  await expect(
    page.getByRole("heading", { name: "AI Assistant" }),
  ).toBeVisible();
  await page.getByLabel("Your question").fill("What does a collider do?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  const log = page.getByRole("log");
  await expect(log).toContainText("closest matches");
  await expect(log).toContainText("Lessons and guides used");
  await log
    .getByRole("link", { name: /Collider/ })
    .first()
    .click();
  await expect(page).toHaveURL(/glossary\/collider/);
});

test("declines questions about other subjects", async ({ page }) => {
  await page.goto("/#/assistant");
  await page.getByLabel("Your question").fill("Give me a recipe for lasagna");
  await page.keyboard.press("Enter");
  const log = page.getByRole("log");
  await expect(log).toContainText("I specialize in gaming");
  await expect(
    log.getByRole("button", { name: "It's about my game" }),
  ).toHaveCount(0);
});

test("an unclear question can be confirmed as a game question", async ({
  page,
}) => {
  await page.goto("/#/assistant");
  await page.getByLabel("Your question").fill("Zorble the quux please");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "It's about my game" }).click();
  await expect(page.getByRole("log")).toContainText("don't cover this");
});

test("explains an error and points at the line", async ({ page }) => {
  await page.goto("/#/assistant?tab=fix");
  await page
    .getByLabel("Paste the error message")
    .fill(
      "NullReferenceException: Object reference not set\nPlayer.Update () (at Assets/Player.cs:3)",
    );
  await page
    .getByLabel("Paste the script it names (optional)")
    .fill("class Player\n{\n  void Update() { body.Sleep(); }\n}");
  await page.getByRole("button", { name: "Find the problem" }).click();
  await expect(page.getByText("Look here first:")).toContainText(
    "Assets/Player.cs",
  );
  await expect(page.locator(".ai-line-hit")).toContainText("body.Sleep()");
  await expect(
    page.getByRole("heading", { name: "NullReferenceException" }),
  ).toBeVisible();
});

test("makes a new game idea in the chosen genre", async ({ page }) => {
  await page.goto("/#/assistant?tab=ideas");
  await page.getByLabel("Type of game").selectOption("racing game");
  await expect(page.getByText(/^A racing game where/)).toBeVisible();
  const name = page.locator(".ai-ideas h2");
  const before = await page.locator(".ai-ideas").innerText();
  await page.getByRole("button", { name: "New idea" }).click();
  await expect(page.locator(".ai-ideas")).not.toHaveText(before);
  await expect(name).not.toBeEmpty();
});

test("a lesson opens the assistant with its topic", async ({ page }) => {
  await page.goto("/#/glossary/collider");
  await page.getByRole("link", { name: "Ask the AI Assistant" }).click();
  await expect(page.getByText("About this lesson: Collider")).toBeVisible();
});

test("fits the screen without sideways scrolling", async ({ page }) => {
  for (const tab of ["", "?tab=fix", "?tab=ideas"]) {
    await page.goto("/#/assistant" + tab);
    await expect(
      page.getByRole("group", { name: "Assistant tools" }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
});
