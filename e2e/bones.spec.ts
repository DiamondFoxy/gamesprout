import { expect, test, type Page } from "@playwright/test";

const slider = (page: Page, name: string) =>
  page.getByRole("slider", { name, exact: true });
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const done = (page: Page) =>
  page.locator(".work-goals").getByRole("img", { name: "Done", exact: true });
const status = (page: Page) => page.locator(".work-room [role=status]");
/** Where a place, in metres from the shoulder, is on the screen. */
const screen = async (page: Page, x: number, y: number) => {
  const box = (await page.locator(".arm").boundingBox())!;
  const metre = box.width / 10.8;
  return { x: box.x + (x + 5.4) * metre, y: box.y + (4.2 - y) * metre };
};
const drag = async (page: Page, from: number[], to: number[]) => {
  const a = await screen(page, from[0], from[1]);
  const b = await screen(page, to[0], to[1]);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 8 });
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
  await page.goto("/#/animation?tab=bones");
  await expect(page.locator(".arm")).toBeVisible();
});

test("a learner reaches the ball both ways with the keyboard", async ({
  page,
}, info) => {
  await expect(done(page)).toHaveCount(0);
  await expect(status(page)).toContainText("m from the ball");
  await slider(page, "Upper arm").press("ArrowRight");
  await expect(slider(page, "Upper arm")).toHaveValue("-74");
  await slider(page, "Upper arm").fill("-3");
  await slider(page, "Lower arm").fill("84");
  await expect(status(page)).toHaveText("The hand touches the ball.");
  await expect(done(page)).toHaveCount(1);
  await page.screenshot({ path: info.outputPath("turn.png"), fullPage: true });

  // Another mode does not move the arm.
  const hand = page.locator("circle.hand");
  const before = await hand.getAttribute("cx");
  await button(page, "Pull the hand").click();
  expect(Number(await hand.getAttribute("cx"))).toBeCloseTo(Number(before), 5);
  await expect(done(page)).toHaveCount(2);
  await button(page, "Swap the elbow").press("Enter");
  await expect(status(page)).toHaveText("The hand touches the ball.");
  await expect(done(page)).toHaveCount(3);
  await page.screenshot({ path: info.outputPath("pull.png"), fullPage: true });

  await slider(page, "Hand sideways").press("End");
  await slider(page, "Hand height").press("End");
  await expect(status(page)).toHaveText(
    "Too far. The arm is as long as it can be.",
  );
  await expect(page.getByText("the lower arm to 0°")).toBeVisible();
  await button(page, "Reset values").click();
  await expect(slider(page, "Upper arm")).toHaveValue("-75");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("bones and the hand can be pulled in the picture", async ({ page }) => {
  await page.locator(".arm").scrollIntoViewIfNeeded();
  // The upper arm points down; take its middle and turn it to the right.
  await drag(page, [0.26, -0.97], [1, 0]);
  const upper = Number(await slider(page, "Upper arm").inputValue());
  expect(Math.abs(upper)).toBeLessThanOrEqual(3);
  await expect(slider(page, "Lower arm")).toHaveValue("40");
  await page.mouse.up();
  await button(page, "Reset values").click();

  await button(page, "Pull the hand").click();
  const hand = page.locator("circle.hand");
  const at = [
    Number(await hand.getAttribute("cx")),
    -Number(await hand.getAttribute("cy")),
  ];
  await drag(page, at, [2.2, 1.6]);
  await expect(status(page)).toHaveText("The hand touches the ball.");
  // Passing over the ball is not enough: the learner has to let go.
  await expect(done(page)).toHaveCount(0);
  await page.mouse.up();
  await expect(done(page)).toHaveCount(1);
});

test("an arm is saved apart from the other animations", async ({ page }) => {
  await button(page, "Pull the hand").click();
  await slider(page, "Hand height").fill("2");
  await page.getByLabel("Name of your work").fill("Wave");
  await button(page, "Save as new").click();
  await expect(page.getByText("Saved “Wave”.")).toBeVisible();
  await page.reload();
  await expect(slider(page, "Upper arm")).toHaveValue("-75");
  await button(page, "Open Wave").click();
  await expect(slider(page, "Hand height")).toHaveValue("2");
  await button(page, "Sprite sheet").click();
  await expect(slider(page, "Columns")).toBeVisible();
  await expect(page.getByText("Wave").filter({ visible: true })).toHaveCount(0);
});
