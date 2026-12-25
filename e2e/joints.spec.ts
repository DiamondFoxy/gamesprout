import { expect, test, type Page } from "@playwright/test";

const slider = (page: Page, name: string) =>
  page.getByRole("slider", { name, exact: true });
const fact = (page: Page, row: string) =>
  page
    .getByRole("row", { name: new RegExp("^" + row) })
    .getByRole("cell")
    .first();
const done = (page: Page) =>
  page.locator(".work-goals").getByRole("img", { name: "Done", exact: true });
/** The middle of the crate, in metres from the hook. */
const crate = async (page: Page) => {
  const held = page.locator(".crate.yours");
  const [x, y] = await Promise.all(
    ["x", "y"].map(async (side) => Number(await held.getAttribute(side)) + 0.4),
  );
  return { x, y };
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
});

test("a learner makes a swing and a bouncing spring with the keyboard", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/physics");
  await page.getByRole("button", { name: "Joints" }).click();
  await expect(page).toHaveURL(/tab=joints/);
  // The pendulum formula with its correction for a start at 23 degrees.
  await expect(fact(page, "One swing")).toHaveText("2.87 s");
  await expect(done(page)).toHaveCount(0);
  await slider(page, "Mass").press("End");
  await expect(fact(page, "One swing")).toHaveText("2.87 s");
  await slider(page, "Length").press("End");
  await expect(done(page)).toHaveCount(2);
  await page.screenshot({ path: info.outputPath("rope.png"), fullPage: true });

  await expect(slider(page, "Damping")).toHaveCount(0);
  await page.getByRole("button", { name: "Reset values" }).click();
  await page.getByRole("button", { name: "Spring", exact: true }).click();
  for (let i = 0; i < 16; i++)
    await slider(page, "Sideways").press("ArrowLeft");
  await expect(slider(page, "Sideways")).toHaveValue("0");
  await slider(page, "Below the hook").press("End");
  await expect(fact(page, "Hangs still")).toHaveText("Still moving after 10 s");
  for (let i = 0; i < 28; i++)
    await slider(page, "Damping").press("ArrowRight");
  await expect(slider(page, "Damping")).toHaveValue("3");
  await expect(done(page)).toHaveCount(3);
  await expect(fact(page, "Bounces")).toHaveText("4");
  await expect(page.locator(".work-engines:visible")).toContainText(
    "Your value there: 1.13",
  );
  await page.screenshot({
    path: info.outputPath("spring.png"),
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("the crate can be pulled and let go", async ({ page }, info) => {
  await page.goto("/#/physics?tab=joints");
  const held = page.locator(".crate.yours");
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.getByRole("slider", { name: /^Time/ }).press("Home");
  await held.scrollIntoViewIfNeeded();
  const box = (await held.boundingBox())!;
  const metre = box.width / 0.8;
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x - 1.8 * metre, from.y - 1.2 * metre, {
    steps: 5,
  });
  // The rope is 2 metres long, and the crate waits where it is held.
  const there = await crate(page);
  expect(Math.hypot(there.x, there.y)).toBeLessThan(2.05);
  expect(there.x).toBeCloseTo(-1, 1);
  await page.waitForTimeout(200);
  expect(await crate(page)).toEqual(there);
  await page.screenshot({ path: info.outputPath("held.png") });
  await page.mouse.move(from.x - 6 * metre, from.y - 1.85 * metre, {
    steps: 5,
  });
  await expect(slider(page, "Sideways")).toHaveValue("-2");
  await expect(done(page)).toHaveCount(0);
  await page.mouse.up();
  await expect
    .poll(async () => (await crate(page)).x, { intervals: [50] })
    .toBeGreaterThan(1);
  await expect(done(page)).not.toHaveCount(0);
});

test("a new value starts the movement again while it plays", async ({
  page,
}) => {
  await page.goto("/#/physics?tab=joints");
  const time = page.getByRole("slider", { name: /^Time/ });
  await expect
    .poll(async () => Number(await time.inputValue()))
    .toBeGreaterThan(1.5);
  await page.getByRole("button", { name: "Rod", exact: true }).click();
  expect(Number(await time.inputValue())).toBeLessThan(1);
  await expect
    .poll(async () => Number(await time.inputValue()))
    .toBeGreaterThan(0.3);
  await page.getByRole("button", { name: "Throw", exact: true }).click();
  await page.getByRole("button", { name: "Joints" }).click();
  await expect(
    page.getByRole("button", { name: "Rod", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  const stopped = await time.inputValue();
  await page.waitForTimeout(200);
  expect(await time.inputValue()).toBe(stopped);
});

test("a joint is saved apart from the throws", async ({ page }) => {
  await page.goto("/#/physics?tab=joints");
  await page.getByRole("button", { name: "Spring", exact: true }).click();
  await slider(page, "Stiffness").press("End");
  await page.getByLabel("Name of your work").fill("Bouncy");
  await page.getByRole("button", { name: "Save as new" }).click();
  await expect(page.getByText("Saved “Bouncy”.")).toBeVisible();
  await page.reload();
  await expect(slider(page, "Stiffness")).toHaveCount(0);
  await page.getByRole("button", { name: "Open Bouncy" }).click();
  await expect(slider(page, "Stiffness")).toHaveValue("200");
  await page.goto("/#/physics");
  await expect(slider(page, "Gravity")).toBeVisible();
  await expect(page.getByText("Bouncy").filter({ visible: true })).toHaveCount(
    0,
  );
});
