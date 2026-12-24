import { expect, test } from "@playwright/test";

test("Demo upgrade unlocks a Pro lesson without sign-in or admin approval", async ({
  page,
}) => {
  await page.goto("/#/lesson/unreal-engine-5-blueprints-1");
  await expect(
    page.getByRole("heading", { name: "Advanced lesson" }),
  ).toBeVisible();
  await page.goto("/#/pro");
  await page
    .getByRole("button", {
      name: "Get Pro · Demo",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("button", {
      name: "Get Pro · Demo",
      exact: true,
    }),
  ).toHaveCount(0);
  await page.goto("/#/lesson/unreal-engine-5-blueprints-1");
  await expect(
    page.getByRole("heading", { name: "Intro to UE5 & Blueprints" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Intro to UE5 & Blueprints" }),
  ).toBeVisible();
  await page.goto("/#/create");
  await page.getByRole("button", { name: "Platformer", exact: true }).click();
  await expect(page.locator(".studio-asset-list button")).toHaveCount(33);
  await page.getByRole("button", { name: "Sounds", exact: true }).click();
  await expect(page.getByRole("button", { name: /^Preview / })).toHaveCount(15);
});

test("Plus opens advanced lessons but keeps Pro extras locked", async ({
  page,
}, info) => {
  await page.goto("/#/pro");
  await page.screenshot({
    path: info.outputPath("plans.png"),
    fullPage: true,
  });
  const plus = page.locator(".plus-plan");
  await expect(plus.getByRole("heading", { level: 2 })).toHaveText(
    "$3.99 / month",
  );
  await expect(page.locator(".plan-comparison thead th")).toHaveText([
    "Feature",
    "Free",
    "Student and Plus",
    "Pro",
  ]);
  await plus.getByRole("button", { name: "Get Plus · Demo" }).click();
  await expect(
    plus.getByRole("button", { name: "Your plan", exact: true }),
  ).toBeDisabled();
  await expect(
    page.locator(".student-plan").getByRole("button", {
      name: "Included in your plan",
    }),
  ).toBeDisabled();
  await page.goto("/#/lesson/unreal-engine-5-blueprints-1");
  await expect(
    page.getByRole("heading", { name: "Intro to UE5 & Blueprints" }),
  ).toBeVisible();
  await page.goto("/#/create");
  await page.getByRole("button", { name: "Platformer", exact: true }).click();
  await expect(page.locator(".studio-asset-list button")).toHaveCount(10);
});

test("Student needs a confirmation, opens the same as Plus, and can end", async ({
  page,
}) => {
  await page.goto("/#/pro");
  const student = page.locator(".student-plan");
  const get = student.getByRole("button", { name: "Get Student · Demo" });
  await expect(student.getByRole("heading", { level: 2 })).toHaveText(
    "$1.99 / month",
  );
  await expect(get).toBeDisabled();
  await student.getByLabel("I am a student").check();
  await get.click();
  await expect(
    student.getByRole("button", { name: "Your plan", exact: true }),
  ).toBeDisabled();
  await page.goto("/#/lesson/unreal-engine-5-blueprints-1");
  await expect(
    page.getByRole("heading", { name: "Intro to UE5 & Blueprints" }),
  ).toBeVisible();
  await page.reload();
  await page.goto("/#/pro");
  await expect(
    student.getByRole("button", { name: "Your plan", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "End the demo plan" }).click();
  await expect(get).toBeDisabled();
  await page.goto("/#/lesson/unreal-engine-5-blueprints-1");
  await expect(
    page.getByRole("heading", { name: "Advanced lesson" }),
  ).toBeVisible();
});

test("plans saved by earlier versions keep what they opened", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("gamedev:creator-demo:guest"))
      localStorage.setItem("gamedev:creator-demo:guest", "true");
  });
  await page.goto("/#/pro");
  await expect(
    page
      .locator(".pro-plan")
      .getByRole("button", { name: "Your plan", exact: true }),
  ).toBeVisible();
  await page.evaluate(() =>
    localStorage.setItem("gamedev:creator-demo:guest", "plus"),
  );
  await page.reload();
  await expect(
    page
      .locator(".plus-plan")
      .getByRole("button", { name: "Your plan", exact: true }),
  ).toBeVisible();
});
