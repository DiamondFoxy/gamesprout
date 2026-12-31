import { test, expect } from "@playwright/test";
test("guest opens a Free lesson and sees a glossary tooltip", async ({
  page,
}) => {
  await page.goto("/#/lesson/godot-4-fundamentals-1");
  await expect(
    page.getByRole("heading", { name: "Build a node tree" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Scene", exact: true }).focus();
  await expect(page.getByRole("tooltip")).toContainText(
    "saved collection of objects",
  );
  await expect(
    page.getByRole("heading", { name: "Step knowledge check" }),
  ).toBeVisible();
});
test("guest cannot open a Pro lesson", async ({ page }) => {
  await page.goto("/#/lesson/unreal-engine-5-blueprints-1");
  await expect(
    page.getByRole("heading", { name: "Advanced lesson" }),
  ).toBeVisible();
  await expect(page.getByText("Create an Actor Blueprint")).toHaveCount(0);
});
