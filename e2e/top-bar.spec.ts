import { expect, test, type Page } from "@playwright/test";
import { openArabic } from "./open-arabic";
import { signInAs } from "./sign-in";

async function open(page: Page, role: "guest" | "free" | "admin") {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
  if (role !== "guest") await signInAs(page, role);
  await page.goto("/#/glossary");
  await expect(page.locator(".titlebar")).toBeVisible();
}
/** Parts of the bar, or of an open panel, that overlap or leave the window. */
const faults = (page: Page) =>
  page.evaluate(() => {
    const bar = document.querySelector(".titlebar")!.getBoundingClientRect();
    const parts = [
      ...document.querySelectorAll<HTMLElement>(
        ".titlebar :is(a, button):not(.top-panel *)",
      ),
    ]
      .filter((part) => part.checkVisibility())
      .map((part) => ({
        name: part.getAttribute("aria-label") ?? part.textContent,
        box: part.getBoundingClientRect(),
      }));
    const bad = parts
      .filter(
        ({ box }) =>
          box.left < 0 ||
          box.right > innerWidth ||
          box.top < bar.top ||
          box.bottom > bar.bottom,
      )
      .map(({ name }) => name + " is outside");
    parts.forEach((a, i) =>
      parts.slice(i + 1).forEach((b) => {
        if (
          a.box.right > b.box.left + 1 &&
          b.box.right > a.box.left + 1 &&
          a.box.bottom > b.box.top + 1 &&
          b.box.bottom > a.box.top + 1
        )
          bad.push(a.name + " covers " + b.name);
      }),
    );
    const brand = document.querySelector(".brand")!;
    if (brand.scrollWidth > brand.clientWidth + 1) bad.push("the name is cut");
    const panel = document.querySelector(".top-panel");
    if (panel) {
      const box = panel.getBoundingClientRect();
      if (box.left < 0 || box.right > innerWidth || box.bottom > innerHeight)
        bad.push("the panel is outside");
      const top = document.elementFromPoint(box.left + 9, box.bottom - 9);
      if (!panel.contains(top)) bad.push("the panel is behind something");
    }
    if (document.documentElement.scrollWidth > innerWidth)
      bad.push("the page scrolls sideways");
    return bad;
  });
const button = (page: Page, name: string | RegExp) =>
  page.locator(".titlebar").getByRole("button", { name, exact: true });

for (const role of ["guest", "free", "admin"] as const)
  test(
    "the top bar and its menus fit every window size: " + role,
    async ({ page }, info) => {
      test.skip(info.project.name === "phone", "Sets its own sizes");
      await open(page, role);
      for (const text of [100, 125])
        for (const width of [1920, 1280, 1100, 1020, 900, 768, 600, 420]) {
          await page.setViewportSize({ width, height: 700 });
          await page.evaluate(
            (text) =>
              document.documentElement.style.setProperty(
                "font-size",
                text + "%",
              ),
            text,
          );
          const at = `${width} px, text ${text}%`;
          expect(await faults(page), at).toEqual([]);
          const menus = page.locator(".titlebar [aria-expanded]");
          for (const menu of await menus.all()) {
            if (!(await menu.isVisible())) continue;
            await menu.click();
            await expect(page.locator(".top-panel")).toHaveCount(1);
            expect(
              await faults(page),
              at + ", " + (await menu.getAttribute("aria-label")),
            ).toEqual([]);
          }
          await page.keyboard.press("Escape");
        }
    },
  );

test("the top bar fits a small phone, also in Arabic", async ({ page }) => {
  await openArabic(page, "/glossary");
  for (const width of [320, 360, 414]) {
    await page.setViewportSize({ width, height: 640 });
    expect(await faults(page), String(width)).toEqual([]);
    await button(page, "خيارات أخرى").click();
    await expect(page.locator(".top-panel")).toBeVisible();
    expect(await faults(page), width + ", open").toEqual([]);
    await page.keyboard.press("Escape");
  }
});

test("only one menu is open, and it closes as expected", async ({ page }) => {
  await open(page, "free");
  const panel = page.locator(".top-panel");
  const bell = button(page, /^Notifications/);
  const update = button(page, "Update");
  const account = button(page, "Picture Tester account");

  await bell.click();
  await expect(panel).toHaveAttribute("aria-label", "Notification inbox");
  await expect(bell).toHaveAttribute("aria-expanded", "true");
  // Another menu.
  await update.click();
  await expect(panel).toHaveCount(1);
  await expect(panel).toHaveAttribute("aria-label", "Updates");
  await expect(bell).toHaveAttribute("aria-expanded", "false");
  // The same button again.
  await update.click();
  await expect(panel).toHaveCount(0);
  // Escape gives the focus back.
  await account.click();
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await expect(account).toBeFocused();
  // A press inside keeps it open, a press on the page closes it.
  await update.click();
  await panel.getByText("Updates", { exact: true }).click();
  await expect(panel).toBeVisible();
  await page.locator("main").click({ position: { x: 8, y: 300 } });
  await expect(panel).toHaveCount(0);
  // Another page.
  await account.click();
  await panel.getByRole("link", { name: "Profile" }).click();
  await expect(page).toHaveURL(/tab=Account/);
  await expect(panel).toHaveCount(0);
});

test("the menus work with the keyboard", async ({ page }) => {
  await open(page, "free");
  const panel = page.locator(".top-panel");
  await button(page, "Picture Tester account").focus();
  await page.keyboard.press("ArrowDown");
  await expect(panel.getByRole("link", { name: "Settings" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(panel.getByRole("link", { name: "Profile" })).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await expect(panel.getByRole("button", { name: "Sign out" })).toBeFocused();
  // Leaving with Tab closes it.
  await page.keyboard.press("Tab");
  await expect(panel).toHaveCount(0);
});

test("a narrow window has the theme and the roles in one menu", async ({
  page,
}) => {
  await open(page, "admin");
  await page.setViewportSize({ width: 700, height: 700 });
  const theme = () =>
    page.evaluate(() => document.documentElement.dataset.theme);
  const before = await theme();
  await button(page, "More options").click();
  const panel = page.locator(".top-panel");
  await panel.getByRole("button", { name: "Toggle theme" }).click();
  expect(await theme()).not.toBe(before);
  await panel.getByRole("button", { name: "Free", exact: true }).click();
  await expect(
    panel.getByRole("button", { name: "Free", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await panel.getByRole("link", { name: "Help & Support" }).click();
  await expect(page).toHaveURL(/#\/help/);
  await expect(panel).toHaveCount(0);
});

test("a side menu list closes with a tap elsewhere and with Escape", async ({
  page,
}, info) => {
  test.skip(info.project.name === "phone", "The side menu is for wide screens");
  await open(page, "guest");
  const list = page.locator(".nav-flyout-panel");
  const chapters = page
    .locator(".sidebar")
    .getByRole("link", { name: "Chapters", exact: true });
  await chapters.focus();
  await expect(list).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(list).toHaveCount(0);
  await expect(chapters).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(list).toBeVisible();
  await page.locator("main").click({ position: { x: 300, y: 300 } });
  await expect(list).toHaveCount(0);
});
