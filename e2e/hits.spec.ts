import { expect, test, type Page } from "@playwright/test";

const slider = (page: Page, name: string) =>
  page.getByRole("slider", { name, exact: true });
const fact = (page: Page, row: string) =>
  page.getByRole("row", { name: new RegExp("^" + row) }).getByRole("cell");
const done = (page: Page) =>
  page.locator(".work-goals").getByRole("img", { name: "Done", exact: true });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
});

test("a learner hits, misses and sees why in 2D and in 3D", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/physics");
  await page.getByRole("button", { name: "Hitboxes", exact: true }).click();
  await expect(page).toHaveURL(/tab=hits/);
  await expect(fact(page, "Result")).toHaveText("Miss");
  await expect(fact(page, "Why")).toContainText("does not reach");
  await expect(done(page)).toHaveCount(0);

  await slider(page, "Reach").fill("1.4");
  await expect(fact(page, "Result")).toHaveText("Hit on the body");
  await expect(fact(page, "Damage")).toHaveText("10");
  const time = page.getByRole("slider", { name: /^Time/ });
  await expect(page.locator(".fight-box.hit.awake")).toHaveCount(0);
  await time.fill("0.35");
  await expect(page.locator(".fight-box.hit.awake")).toHaveCount(1);
  await expect(page.locator(".fight-box.body.now")).toHaveCount(1);
  await expect(page.getByText("Active: the hitbox can hit")).toBeVisible();
  await page.screenshot({ path: info.outputPath("2d.png"), fullPage: true });

  await slider(page, "Height of the strike").fill("1.6");
  await expect(fact(page, "Damage")).toHaveText("20");
  await page.getByLabel("The target jumps").check();
  await slider(page, "Height of the strike").fill("0.4");
  await slider(page, "Target jumps after").fill("0.1");
  await expect(fact(page, "Why")).toContainText("in the air");
  await expect(done(page)).toHaveCount(3);

  await expect(slider(page, "Target to the side")).toHaveCount(0);
  await page.getByLabel("The target jumps").uncheck();
  await page.getByRole("button", { name: "3D", exact: true }).click();
  await expect(fact(page, "Result")).toHaveText("Hit on the body");
  await slider(page, "Target to the side").fill("1");
  await expect(fact(page, "Why")).toContainText("at its side");
  await expect(done(page)).toHaveCount(4);
  await time.fill("0.35");
  const face = page.locator(".fight-box.head polygon").first();
  const before = await face.getAttribute("points");
  await slider(page, "Camera around").fill("45");
  expect(await face.getAttribute("points")).not.toBe(before);
  await page.screenshot({ path: info.outputPath("3d.png"), fullPage: true });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("the strike plays, and the hurtbox lights up", async ({ page }) => {
  await page.goto("/#/physics?tab=hits");
  await slider(page, "Reach").fill("1.4");
  await expect(page.locator("svg[data-hit=body]")).toHaveCount(1);
  await expect(page.locator("svg[data-hit=body]")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Strike again" }),
  ).toBeVisible();
});

test("an attack is saved apart from the joints", async ({ page }) => {
  await page.goto("/#/physics?tab=hits");
  await slider(page, "Reach").fill("2");
  await page.getByLabel("Name of your work").fill("Long spear");
  await page.getByRole("button", { name: "Save as new" }).click();
  await expect(page.getByText("Saved “Long spear”.")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Open Long spear" }).click();
  await expect(slider(page, "Reach")).toHaveValue("2");
});
