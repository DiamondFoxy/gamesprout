import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
});
const fact = (page: Page, row: string) =>
  page
    .getByRole("row", { name: new RegExp("^" + row) })
    .getByRole("cell")
    .first();
const path = (page: Page) => page.locator(".path.yours").getAttribute("points");

test("every control changes the path at once, with the keyboard only", async ({
  page,
}, info) => {
  await page.goto("/#/physics");
  await expect(
    page.getByRole("heading", { name: "Physics Lab" }),
  ).toBeVisible();
  await expect(fact(page, "Highest bounce")).toHaveText("0.75 m");
  await page.screenshot({
    path: info.outputPath("physics.png"),
    fullPage: true,
  });
  for (const [name, key] of [
    ["Gravity", "End"],
    ["Mass", "End"],
    ["Bounce", "Home"],
    ["Friction", "End"],
  ]) {
    const before = await path(page);
    const slider = page.getByRole("slider", { name, exact: true });
    await slider.focus();
    await slider.press(key);
    await expect.poll(() => path(page), { message: name }).not.toBe(before);
    // The slider keeps the focus, so a learner can go on with the keyboard.
    await expect(slider).toBeFocused();
    await page.getByRole("button", { name: "Reset values" }).click();
    await expect(fact(page, "Highest bounce")).toHaveText("0.75 m");
  }
});

test("presets, goals and engine values follow the sliders", async ({
  page,
}) => {
  await page.goto("/#/physics");
  await page.getByRole("button", { name: "No gravity" }).click();
  await expect(fact(page, "Highest bounce")).toHaveText("Never lands");
  await page.getByRole("button", { name: "Moon" }).click();
  const engines = page.locator(".work-engines");
  await expect(engines).toContainText("Your value there: -1.62");
  await engines.getByRole("button", { name: "Godot 4 (2D)" }).click();
  await expect(engines).toContainText("Your value there: 162");
  await expect(engines).toContainText("Physics Material Override");
  await engines.getByRole("button", { name: "Unreal Engine 5" }).click();
  await expect(engines).toContainText("Your value there: -162");
  await expect(engines).toContainText("Restitution");
  await page.getByRole("button", { name: "Reset values" }).click();
  await page.getByRole("slider", { name: "Bounce" }).press("End");
  const goal = page.getByRole("listitem").filter({ hasText: "2 metres" });
  await expect(
    goal.getByRole("img", { name: "Done", exact: true }),
  ).toBeVisible();
  // A goal stays done after the values change.
  await page.getByRole("button", { name: "Reset values" }).click();
  await expect(
    goal.getByRole("img", { name: "Done", exact: true }),
  ).toBeVisible();
});

test("the movement plays, pauses and can be moved by hand", async ({
  page,
}) => {
  await page.goto("/#/physics");
  const time = page.getByRole("slider", { name: /^Time/ });
  await expect
    .poll(async () => Number(await time.inputValue()))
    .toBeGreaterThan(5);
  await expect(page.getByRole("button", { name: "Throw again" })).toBeVisible();
  await page.getByRole("button", { name: "Throw again" }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  // One frame can still be on its way.
  await page.waitForTimeout(100);
  const paused = await time.inputValue();
  await page.waitForTimeout(300);
  expect(await time.inputValue()).toBe(paused);
  await time.press("Home");
  await expect(page.locator(".crate.yours")).toHaveAttribute("x", "1");
});

test("nothing moves by itself when the device asks for less motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/physics");
  await expect(
    page.getByLabel("Play the movement after each change"),
  ).not.toBeChecked();
  await page.getByRole("slider", { name: "Mass" }).press("End");
  const crate = page.locator(".crate.yours");
  const x = await crate.getAttribute("x");
  await page.waitForTimeout(300);
  expect(await crate.getAttribute("x")).toBe(x);
  await page.getByRole("button", { name: "Throw again" }).click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
});

test("the crate stays in view while each value changes", async ({
  page,
}, info) => {
  await page.goto("/#/physics");
  for (const name of ["Gravity", "Mass", "Bounce", "Friction"]) {
    const slider = page.getByRole("slider", { name, exact: true });
    await slider.scrollIntoViewIfNeeded();
    // Put the slider in the middle of the space that a learner sees.
    await slider.evaluate((item) => item.scrollIntoView({ block: "end" }));
    await page.mouse.wheel(0, 150);
    await expect(page.locator(".work-room svg")).toBeInViewport({
      ratio: 0.95,
    });
    if (name === "Friction")
      await page.screenshot({ path: info.outputPath("changing.png") });
    // Nothing covers the slider: a real click must reach it.
    await slider.click({ position: { x: 20, y: 5 } });
  }
});

test("the title bar and short screens do not hide anything", async ({
  page,
}) => {
  await page.setViewportSize({ width: 860, height: 800 });
  await page.goto("/#/physics");
  const slider = page.getByRole("slider", { name: "Friction", exact: true });
  const svg = page.locator(".work-room svg");
  await slider.evaluate((item) => item.scrollIntoView({ block: "end" }));
  // The element at the top edge of the picture must be the picture itself.
  expect(
    await svg.evaluate((item) => {
      const box = item.getBoundingClientRect();
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + 4);
      return item.contains(top);
    }),
  ).toBe(true);
  await page.setViewportSize({ width: 800, height: 360 });
  await slider.evaluate((item) => item.scrollIntoView({ block: "center" }));
  await expect(svg).not.toBeInViewport();
  await slider.click({ position: { x: 20, y: 5 } });
});
