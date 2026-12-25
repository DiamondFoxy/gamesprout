import { expect, test, type Page } from "@playwright/test";

const slider = (page: Page, name: string) =>
  page.getByRole("slider", { name, exact: true });
const button = (page: Page, name: string) =>
  page
    .locator(".work-layout")
    .getByRole("button", { name, exact: true })
    .filter({ visible: true });
const done = (page: Page) =>
  page.locator(".work-goals").getByRole("img", { name: "Done", exact: true });
const status = (page: Page) => page.locator(".work-room [role=status]");
const outline = (page: Page) => page.locator(".space .box").innerHTML();

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
  await page.goto("/#/animation?tab=3d");
  await expect(page.locator(".space")).toBeVisible();
});

test("a learner fits the box and moves it with the axes of Unreal", async ({
  page,
}, info) => {
  await expect(status(page)).toHaveText("The box is 2.45 m from the target.");
  await expect(done(page)).toHaveCount(0);
  await slider(page, "Position X").fill("2");
  await slider(page, "Position Y").fill("1");
  await slider(page, "Position Z").focus();
  for (let i = 0; i < 10; i++) await page.keyboard.press("ArrowRight");
  await expect(status(page)).toHaveText(
    "The place is right. Now turn and scale the box.",
  );
  await expect(done(page)).toHaveCount(1);
  await button(page, "Turn").click();
  await slider(page, "Rotation Y").fill("45");
  await button(page, "Scale").click();
  await slider(page, "Scale X").fill("2");
  await expect(status(page)).toHaveText("The box fits the target.");
  await expect(done(page)).toHaveCount(2);
  await page.screenshot({ path: info.outputPath("fits.png"), fullPage: true });

  // Another engine changes the numbers and not the box.
  const before = await outline(page);
  await button(page, "Move").click();
  await button(page, "Godot 4").click();
  await expect(slider(page, "Position Z")).toHaveValue("-1");
  await button(page, "Turn").click();
  await expect(slider(page, "Rotation Y")).toHaveValue("-45");
  await button(page, "Unreal Engine 5").click();
  await expect(slider(page, "Rotation Z")).toHaveValue("45");
  await button(page, "Move").click();
  await expect(slider(page, "Position X")).toHaveValue("100");
  await expect(slider(page, "Position Y")).toHaveValue("200");
  await expect(slider(page, "Position Z")).toHaveValue("100");
  expect(await outline(page)).toBe(before);
  // Only choosing the engine is not enough for the last goal.
  await expect(done(page)).toHaveCount(2);

  await button(page, "Reset values").click();
  await expect(button(page, "Unreal Engine 5")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await slider(page, "Position Z").fill("100");
  await slider(page, "Position Y").fill("200");
  await slider(page, "Position X").fill("100");
  await expect(done(page)).toHaveCount(3);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("the camera goes around with buttons, sliders and the pointer", async ({
  page,
}) => {
  await button(page, "Above").click();
  await expect(slider(page, "Camera height")).toHaveValue("90");
  // Up points at the camera, so only two arrows are left.
  await expect(page.locator(".arrows text")).toHaveText(["X", "Z"]);
  await button(page, "Right side").click();
  await expect(page.locator(".arrows text")).toHaveText(["Y", "Z"]);
  await slider(page, "Camera around").fill("0");
  await expect(button(page, "Behind")).toHaveAttribute("aria-pressed", "true");

  const picture = page.locator(".space");
  await picture.scrollIntoViewIfNeeded();
  const box = (await picture.boundingBox())!;
  const y = box.y + box.height / 4;
  await page.mouse.move(box.x + box.width / 4, y);
  await page.mouse.down();
  await page.mouse.move(box.x + (box.width * 3) / 4, y + 60, { steps: 6 });
  await page.mouse.up();
  const around = Number(await slider(page, "Camera around").inputValue());
  expect(Math.abs(around - 90)).toBeLessThanOrEqual(5);
  expect(
    Number(await slider(page, "Camera height").inputValue()),
  ).toBeGreaterThan(5);
  // Looking around is not moving.
  await expect(status(page)).toHaveText("The box is 2.45 m from the target.");
});

test("a box is saved with its engine", async ({ page }) => {
  await button(page, "Godot 4").click();
  await slider(page, "Position Z").fill("2");
  await page.getByLabel("Name of your work").fill("Tower");
  await page.getByRole("button", { name: "Save as new" }).click();
  await expect(page.getByText("Saved “Tower”.")).toBeVisible();
  await page.reload();
  await expect(slider(page, "Position Z")).toHaveValue("0");
  await page.getByRole("button", { name: "Open Tower" }).click();
  await expect(button(page, "Godot 4")).toHaveAttribute("aria-pressed", "true");
  await expect(slider(page, "Position Z")).toHaveValue("2");
});
