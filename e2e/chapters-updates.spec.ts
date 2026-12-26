import { expect, test } from "@playwright/test";

test("chapter rewards are shown once and completion loads after refresh", async ({
  page,
}) => {
  await page.goto("/#/chapters");
  await expect(
    page.getByRole("heading", { name: "Your first 2D game" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Your first 3D game" }),
  ).toBeVisible();
  await expect(page.getByText("Chapter 1", { exact: true })).toBeVisible();
  await expect(page.getByText("Chapter 2", { exact: true })).toBeVisible();
  await page
    .getByRole("link", { name: /Start chapter/ })
    .first()
    .click();
  const sections = page.getByRole("navigation", {
    name: "Sections",
    exact: true,
  });
  await expect(sections.getByRole("link")).toHaveCount(8);
  await expect(
    sections.getByRole("link", { name: /Game idea and loop/ }),
  ).toHaveAttribute("aria-current", "page");
  // The engine is chosen in the menu on the left of the section.
  const engines = page
    .locator(".task-engine-menu")
    .getByRole("group", { name: "Engine" });
  await engines.getByRole("button", { name: /Unity 6 LTS/ }).click();
  await expect(
    engines.getByRole("button", { name: /Unity 6 LTS/ }),
  ).toHaveAttribute("aria-pressed", "true");
  const info = page.locator(".task-info");
  await expect(info.getByText("Easy", { exact: true })).toBeVisible();
  await expect(info.getByText("+20 XP · +10 gems")).toBeVisible();
  await page.getByRole("button", { name: "C#", exact: true }).click();
  await expect(page.locator(".chapter-code pre")).toContainText(
    "Console.WriteLine",
  );
  await page.getByRole("button", { name: "I've done it" }).click();
  await page.getByLabel("Read input, update, draw").check();
  await page.getByLabel("Inspector ▸ Add Component ▸ your script").check();
  await page.getByRole("button", { name: "Check answers" }).click();
  await expect(
    page.getByText(/Section complete! \+30 XP · \+15 gems/),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByText("Complete ✓")).toBeVisible();
  await expect(page.getByText(/Passed ✓/)).toBeVisible();
});

test("the Update panel and sign-in diagnostics are accessible from Settings", async ({
  page,
}) => {
  await page.route(
    "https://raw.githubusercontent.com/DiamondFoxy/gamedev-content/main/content/manifest.json",
    (route) => route.fulfill({ json: { version: 900 } }),
  );
  await page.goto("/#/settings?tab=About");
  await expect(
    page.getByRole("heading", { name: "Sign-in diagnostics" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Copy diagnostics" }),
  ).toBeVisible();
  const update = page.getByRole("button", { name: "Update", exact: true });
  await expect(update).toHaveAttribute(
    "title",
    "Content update available: 900",
  );
  await update.click();
  const panel = page.getByRole("region", { name: "Updates", exact: true });
  await expect(
    panel.getByRole("button", { name: "Update content to version 900" }),
  ).toBeVisible();
  await expect(panel.getByText("Last checked", { exact: false })).toBeVisible();
});
test("an older content feed does not replace the lessons of the app", async ({
  page,
}) => {
  await page.route(
    "https://raw.githubusercontent.com/DiamondFoxy/gamedev-content/main/content/manifest.json",
    (route) => route.fulfill({ json: { version: 9 } }),
  );
  await page.goto("/#/settings?tab=About&updates=1");
  const panel = page.getByRole("region", { name: "Updates", exact: true });
  await expect(panel.getByText("You're up to date")).toBeVisible();
  // What an earlier version of the app downloaded stays on the device.
  const keep = (version: number) =>
    page.evaluate(
      (version) =>
        new Promise<void>((resolve, reject) => {
          const open = indexedDB.open("game-learning", 1);
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const change = open.result.transaction("state", "readwrite");
            change.objectStore("state").put(
              JSON.stringify({
                version,
                pack: {
                  paths: { "game-audio-basics": { title: "From the feed" } },
                },
                files: [],
              }),
              "verified-public-content",
            );
            change.oncomplete = () => {
              open.result.close();
              resolve();
            };
          };
        }),
      version,
    );
  const title = page.getByRole("heading", { level: 1 });
  await keep(900);
  await page.goto("/#/paths/game-audio-basics");
  await page.reload();
  await expect(title).toHaveText("From the feed");
  await keep(9);
  await page.reload();
  await expect(title).toHaveText("Game Audio Basics");
  await expect(page.getByText("From the feed")).toHaveCount(0);
});
