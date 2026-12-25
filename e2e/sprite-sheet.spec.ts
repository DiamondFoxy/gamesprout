import { expect, test, type Page } from "@playwright/test";

const slider = (page: Page, name: string) =>
  page.getByRole("slider", { name, exact: true });
const done = (page: Page) =>
  page.locator(".work-goals").getByRole("img", { name: "Done", exact: true });
const view = (page: Page) =>
  page.locator(".sprite-now svg").getAttribute("viewBox");
const press = async (page: Page, name: string, key: string, times: number) => {
  for (let i = 0; i < times; i++) await slider(page, name).press(key);
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
});

test("a learner finds the grid, plays the walk and makes it run", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/animation");
  await page.getByRole("button", { name: "Sprite sheet" }).click();
  await expect(page).toHaveURL(/tab=sprites/);
  expect(await view(page)).toBe("0 0 48 48");
  await page.screenshot({
    path: info.outputPath("sheet-wrong.png"),
    fullPage: true,
  });
  await press(page, "Columns", "ArrowRight", 1);
  await expect(page.getByText("a part of a pixel")).toBeVisible();
  await press(page, "Columns", "ArrowRight", 1);
  await expect(page.getByText("a part of a pixel")).toHaveCount(0);
  await expect(done(page)).toHaveCount(0);
  await press(page, "Rows", "ArrowRight", 1);
  await expect(done(page)).toHaveCount(1);
  await expect(page.getByText("Each cell is 32 × 32 pixels.")).toBeVisible();

  // Moving the first frame past the last one takes the last one along.
  await press(page, "First frame", "ArrowRight", 8);
  await expect(slider(page, "Last frame")).toHaveValue("9");
  await press(page, "First frame", "ArrowLeft", 2);
  await press(page, "Last frame", "ArrowRight", 3);
  await expect(done(page)).toHaveCount(2);
  await press(page, "Frames a second", "ArrowRight", 4);
  await expect(done(page)).toHaveCount(3);

  // A wide preview must not show the frame beside it.
  await expect(page.locator(".sprite-now svg")).toHaveCSS("overflow", "hidden");
  const frame = slider(page, "Frame: 7");
  await frame.press("End");
  await expect(slider(page, "Frame: 12")).toBeVisible();
  expect(await view(page)).toBe("160 32 32 32");
  await page.screenshot({
    path: info.outputPath("sheet-right.png"),
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  const seen = new Set<string | null>();
  await expect
    .poll(async () => seen.add(await view(page)).size, { intervals: [30] })
    .toBe(6);
});

test("changing the tab keeps the work and stops the movement", async ({
  page,
}) => {
  await page.goto("/#/animation?tab=sprites");
  await expect(
    page.getByRole("button", { name: "Pause", exact: true }),
  ).toBeVisible();
  await press(page, "Columns", "ArrowRight", 2);
  await page.getByRole("button", { name: "Keyframes" }).click();
  await expect(
    page.getByRole("heading", { name: "Keyframe 2 of 3" }),
  ).toBeVisible();
  await expect(slider(page, "Columns")).toHaveCount(0);
  await slider(page, "Height").press("End");
  await page.getByRole("button", { name: "Sprite sheet" }).click();
  await expect(slider(page, "Columns")).toHaveValue("6");
  await expect(
    page.getByRole("button", { name: "Play", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Keyframes" }).click();
  await expect(slider(page, "Height")).toHaveValue("5");
});

test("a sheet is saved apart from the keyframe animations", async ({
  page,
}) => {
  await page.goto("/#/animation?tab=sprites");
  await press(page, "Columns", "ArrowRight", 2);
  await page.getByLabel("Name of your work").fill("My walk");
  await page.getByRole("button", { name: "Save as new" }).click();
  await expect(page.getByText("Saved “My walk”.")).toBeVisible();
  await page.reload();
  await expect(slider(page, "Columns")).toHaveValue("4");
  await page.getByRole("button", { name: "Open My walk" }).click();
  await expect(slider(page, "Columns")).toHaveValue("6");
  await page.getByRole("button", { name: "Keyframes" }).click();
  await expect(
    page.getByRole("textbox", { name: "Name of your work" }),
  ).toBeVisible();
  await expect(page.getByText("My walk").filter({ visible: true })).toHaveCount(
    0,
  );
});
