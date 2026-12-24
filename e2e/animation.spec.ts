import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
  // Start paused, so that the picture only changes when a test changes it.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/animation");
  await expect(
    page.getByRole("heading", { name: "Animation Lab" }),
  ).toBeVisible();
});
const dots = (page: Page) => page.locator(".dots").innerHTML();
const now = (page: Page) => page.locator(".box.now").getAttribute("transform");
const slider = (page: Page, name: string) =>
  page.getByRole("slider", { name, exact: true });
const goal = (page: Page, text: string) =>
  page
    .getByRole("listitem")
    .filter({ hasText: text })
    .getByRole("img", { name: "Done", exact: true });

test("every keyframe value changes the animation with the keyboard only", async ({
  page,
}, info) => {
  await expect(
    page.getByRole("heading", { name: "Keyframe 2 of 3" }),
  ).toBeVisible();
  for (const name of [
    "Keyframe time",
    "Left and right",
    "Height",
    "Rotation",
    "Size",
  ]) {
    // Rotation and size do not move the path, so the box itself is compared.
    const before = (await dots(page)) + (await now(page));
    await slider(page, name).focus();
    await slider(page, name).press("End");
    await expect
      .poll(async () => (await dots(page)) + (await now(page)), {
        message: name,
      })
      .not.toBe(before);
    await expect(slider(page, name)).toBeFocused();
  }
  await page.getByRole("button", { name: "Reset animation" }).click();
  await slider(page, "Time: 0 s").fill("0.6");
  await page.screenshot({
    path: info.outputPath("animation.png"),
    fullPage: true,
  });
});

test("each easing gives different movement", async ({ page }) => {
  const seen = new Set<string>();
  for (const name of [
    "Linear",
    "Ease in",
    "Ease out",
    "Ease in and out",
    "Hold",
  ]) {
    await page
      .getByLabel("Easing to the next keyframe")
      .selectOption({ label: name });
    seen.add(await dots(page));
  }
  expect(seen.size).toBe(5);
});

test("frame rate, onion skin and loop change what is shown", async ({
  page,
}) => {
  await expect(page.locator(".dots circle")).toHaveCount(49);
  await page.getByRole("button", { name: "6 frames a second" }).click();
  await expect(page.locator(".dots circle")).toHaveCount(13);
  await expect(page.locator(".copy")).toHaveCount(3);
  await page.getByLabel("Onion skin").uncheck();
  await expect(page.locator(".copy")).toHaveCount(0);
  await page.getByLabel("Loop").uncheck();
  await page.getByRole("slider", { name: /^Time/ }).fill("1.6");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  // Without a loop it stops at the end by itself.
  await expect(
    page.getByRole("button", { name: "Play", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Time: 2 s")).toBeVisible();
  await page.getByLabel("Loop").check();
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.waitForTimeout(2400);
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
});

test("keyframes can be added, moved, dragged and deleted", async ({ page }) => {
  const keys = page.locator(".keyframe");
  const add = page.getByRole("button", { name: "Add keyframe" });
  await expect(add).toBeDisabled();
  await page.getByRole("slider", { name: /^Time/ }).fill("0.5");
  const pose = await now(page);
  await add.click();
  await expect(keys).toHaveCount(4);
  expect(await now(page)).toBe(pose);
  await expect(goal(page, "Use four keyframes")).toBeVisible();
  const added = page.getByRole("button", { name: /^Keyframe 2 at/ });
  await expect(added).toHaveAttribute("aria-pressed", "true");
  await added.press("ArrowRight");
  await expect(added).toHaveAccessibleName("Keyframe 2 at 0.55 s");
  const from = (await added.boundingBox())!;
  const track = (await page.locator(".track").boundingBox())!;
  await page.mouse.move(from.x + 14, from.y + 14);
  await page.mouse.down();
  await page.mouse.move(track.x + track.width * 0.4, from.y + 14, {
    steps: 5,
  });
  await page.mouse.up();
  await expect(added).toHaveAccessibleName(/^Keyframe 2 at 0\.(79|8|81) s/);
  // It cannot be dragged past the next keyframe.
  await page.mouse.move(track.x + track.width * 0.4, from.y + 14);
  await page.mouse.down();
  await page.mouse.move(track.x + track.width * 0.9, from.y + 14, {
    steps: 5,
  });
  await page.mouse.up();
  await expect(added).toHaveAccessibleName("Keyframe 2 at 0.95 s");
  const remove = page.getByRole("button", { name: "Delete keyframe" });
  await remove.click();
  await remove.click();
  await expect(keys).toHaveCount(2);
  await expect(remove).toBeDisabled();
});

test("goals follow the keyframes", async ({ page }) => {
  await slider(page, "Rotation").press("Home");
  await expect(goal(page, "full circle")).toBeVisible();
  await page.getByRole("button", { name: "Reset animation" }).click();
  await expect(goal(page, "no jump")).toHaveCount(0);
  await page.getByRole("button", { name: /^Keyframe 3 at/ }).click();
  await slider(page, "Left and right").fill("1.5");
  await expect(goal(page, "no jump")).toHaveCount(0);
  await slider(page, "Rotation").fill("0");
  await expect(goal(page, "no jump")).toBeVisible();
});

test("settings are shown for each engine, and gaps are named", async ({
  page,
}) => {
  const engines = page.locator(".work-engines");
  await expect(engines).toContainText("Set Sample Rate");
  await expect(engines).toContainText("We did not find this");
  await engines.getByRole("button", { name: "Unreal Engine 5" }).click();
  await expect(engines).toContainText("Frames Per Second");
  await engines.getByRole("button", { name: "Godot 4" }).click();
  await expect(engines).toContainText("Enable Onion Skinning");
  await expect(engines).not.toContainText("We did not find this");
});

test("the box stays in view and it plays only when asked", async ({
  page,
}, info) => {
  const before = await now(page);
  await page.waitForTimeout(300);
  expect(await now(page)).toBe(before);
  for (const name of ["Height", "Size"]) {
    const control = slider(page, name);
    await control.evaluate((item) => item.scrollIntoView({ block: "end" }));
    await page.mouse.wheel(0, 120);
    await expect(page.locator(".work-room svg")).toBeInViewport({
      ratio: 0.95,
    });
    await control.click({ position: { x: 60, y: 5 } });
  }
  await page.screenshot({ path: info.outputPath("changing.png") });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
});
