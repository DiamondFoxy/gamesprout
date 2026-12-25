import { expect, test, type Page } from "@playwright/test";
import { openArabic } from "./open-arabic";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
  // Start paused, so that the picture only changes when a test changes it.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/cinematics");
  await expect(
    page.getByRole("heading", { name: "Cinematics Lab" }),
  ).toBeVisible();
});
const scene = (page: Page) => page.locator(".work-room .scene").innerHTML();
const scale = async (page: Page, thing: string) =>
  Number(
    (await page
      .locator(`.work-room [data-thing="${thing}"]`)
      .getAttribute("transform"))!.match(/scale\((.+)\)/)![1],
  );
const time = (page: Page) => page.getByRole("slider", { name: /^Time/ });
const cards = (page: Page) => page.locator(".storyboard button");
const pick = (page: Page, group: string, name: string) =>
  page
    .getByRole("group", { name: group })
    .getByRole("button", { name, exact: true });
const goal = (page: Page, text: string) =>
  page
    .getByRole("listitem")
    .filter({ hasText: text })
    .getByRole("img", { name: "Done", exact: true });

test("every choice changes the picture with the keyboard only", async ({
  page,
}, info) => {
  await page.screenshot({
    path: info.outputPath("cinematics.png"),
    fullPage: true,
  });
  for (const [group, name] of [
    ["Subject", "Monster"],
    ["Subject", "Tower"],
    ["Shot size", "Medium"],
    ["Shot size", "Close-up"],
    ["Camera movement", "Pan"],
    ["Camera movement", "Dolly"],
    ["Camera movement", "Zoom"],
    ["Camera movement", "Still"],
  ]) {
    const before = await scene(page);
    const button = pick(page, group, name);
    await button.focus();
    await button.press("Enter");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => scene(page), { message: name }).not.toBe(before);
  }
  const slider = page.getByRole("slider", { name: "Shot length" });
  await slider.press("End");
  await expect(time(page)).toHaveAttribute("max", "11");
  await expect(cards(page).first()).toContainText("6 s");
});

test("a dolly and a zoom treat the mountains differently", async ({ page }) => {
  const growth = async (move: string) => {
    await pick(page, "Camera movement", move).click();
    await time(page).fill("0");
    const first = await scale(page, "mountains");
    const hero = await scale(page, "hero");
    await time(page).fill("2.95");
    return [
      (await scale(page, "hero")) / hero,
      (await scale(page, "mountains")) / first,
    ];
  };
  const [heroZoom, farZoom] = await growth("Zoom");
  expect(farZoom).toBeCloseTo(heroZoom, 1);
  const [heroDolly, farDolly] = await growth("Dolly");
  expect(heroDolly).toBeGreaterThan(1.4);
  expect(farDolly).toBeLessThan(1.1);
});

test("a fade goes dark and a cut does not", async ({ page }) => {
  const black = page.locator(".work-room .black");
  await time(page).fill("2.95");
  await expect(black).toHaveCount(0);
  await cards(page).first().click();
  await pick(page, "Change to the next shot", "Fade").click();
  await time(page).fill("2.95");
  await expect(black).toHaveAttribute("opacity", "0.90");
  await cards(page).last().click();
  await expect(page.getByText("This is the last shot")).toBeVisible();
});

test("shots can be added, ordered and deleted", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name });
  await expect(button("Move earlier")).toBeDisabled();
  await button("Move later").click();
  await expect(cards(page).nth(1)).toContainText("Hero · Wide · Still");
  await expect(cards(page).nth(1)).toHaveAttribute("aria-pressed", "true");
  for (let i = 0; i < 3; i++) await button("Add shot").click();
  await expect(cards(page)).toHaveCount(6);
  await expect(button("Add shot")).toBeDisabled();
  for (let i = 0; i < 5; i++) await button("Delete shot").click();
  await expect(cards(page)).toHaveCount(1);
  await expect(button("Delete shot")).toBeDisabled();
  await button("Reset shots").click();
  await expect(cards(page)).toHaveCount(3);
  await expect(cards(page).first()).toContainText("Hero · Wide · Still");
});

test("goals follow the shots", async ({ page }) => {
  await cards(page).last().click();
  await pick(page, "Shot size", "Close-up").click();
  await expect(goal(page, "end with a close-up")).toBeVisible();
  await page.getByRole("button", { name: "Add shot" }).click();
  await pick(page, "Camera movement", "Zoom").click();
  await expect(goal(page, "with a zoom")).toBeVisible();
  await expect(goal(page, "Use four shots")).toHaveCount(0);
  await page.getByRole("slider", { name: "Shot length" }).fill("1");
  await cards(page).nth(2).click();
  await page.getByRole("slider", { name: "Shot length" }).fill("2");
  await expect(goal(page, "Use four shots")).toBeVisible();
});

test("the sequence plays every shot and stops at the end", async ({ page }) => {
  const picture = page.locator(".work-room .scene");
  await time(page).fill("4.5");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(picture).toHaveAccessibleName(/^Shot 2/);
  await expect(picture).toHaveAccessibleName(/^Shot 3/);
  await expect(page.getByRole("button", { name: "Play again" })).toBeVisible();
  await page.getByRole("button", { name: "Play again" }).click();
  await expect(picture).toHaveAccessibleName(/^Shot 1/);
  await page.getByRole("button", { name: "Pause" }).click();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
});

test("settings are shown for each engine", async ({ page }) => {
  const engines = page.locator(".work-engines");
  await expect(engines).toContainText("Cinemachine Shot clips");
  await engines.getByRole("button", { name: "Unreal Engine 5" }).click();
  await expect(engines).toContainText("Camera Rig Rail");
  await engines.getByRole("button", { name: "Godot 4 (3D)" }).click();
  await expect(engines).toContainText("Camera3D > Fov");
});

test("the picture stays in view while a shot changes", async ({
  page,
}, info) => {
  const button = pick(page, "Camera movement", "Zoom");
  await button.evaluate((item) => item.scrollIntoView({ block: "end" }));
  await page.mouse.wheel(0, 120);
  await expect(page.locator(".work-room .scene")).toBeInViewport({
    ratio: 0.95,
  });
  await button.click();
  await page.screenshot({ path: info.outputPath("changing.png") });
});

test("a hard cut becomes a smooth camera move", async ({ page }, info) => {
  const monster = async () => {
    const at = await page
      .locator('.work-room [data-thing="monster"]')
      .getAttribute("transform");
    return Number(at!.match(/translate\(([^ ]+)/)![1]);
  };
  const places = async () => {
    const all: number[] = [];
    for (let at = 1; at <= 3.0001; at += 0.25) {
      await time(page).fill(at.toFixed(2));
      all.push(await monster());
    }
    return all;
  };
  const jump = (all: number[]) =>
    Math.max(...all.slice(1).map((now, i) => Math.abs(now - all[i])));
  const cut = jump(await places());
  await cards(page).first().click();
  await pick(page, "Change to the next shot", "Blend").press("Enter");
  // While it is paused, the page shows the middle of the blend.
  await expect(time(page)).toHaveValue("2.5");
  const blend = page.getByRole("slider", { name: "Blend time" });
  await expect(blend).toHaveValue("1");
  await expect(goal(page, "Blend from one shot")).toHaveCount(0);
  // The ramp on the timeline is really visible and covers a third.
  const ramp = page.locator(".shot-bar b");
  await expect(ramp).toHaveCount(1);
  await expect(ramp).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await blend.press("End");
  await expect(blend).toHaveValue("3");
  await expect(goal(page, "Blend from one shot")).toBeVisible();
  await page.screenshot({ path: info.outputPath("blend.png"), fullPage: true });
  expect(jump(await places())).toBeLessThan(cut / 2);
  await expect(page.locator(".work-room .black")).toHaveCount(0);

  // The blend cannot be longer than its shot.
  await cards(page).first().click();
  await page.getByRole("slider", { name: "Shot length" }).press("Home");
  await expect(blend).toHaveValue("1");
  await expect(blend).toHaveAttribute("max", "1");
  await pick(page, "Speed of the blend", "Linear").click();
  await expect(pick(page, "Speed of the blend", "Linear")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await cards(page).last().click();
  await expect(blend).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("blends work in Arabic too", async ({ page }, info) => {
  // The page is already open, and only a new one reads the language.
  await page.goto("about:blank");
  await openArabic(page, "/cinematics");
  await page.getByRole("button", { name: "مزج", exact: true }).click();
  await expect(page.getByRole("slider", { name: "زمن المزج" })).toBeVisible();
  await expect(page.getByText("سرعة المزج")).toBeVisible();
  await page.screenshot({ path: info.outputPath("blend-ar.png") });
});
