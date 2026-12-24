import { expect, test, type Page } from "@playwright/test";

/** Stands in for the desktop app's account and content storage. */
async function signIn(page: Page, role: string) {
  await page.addInitScript((role) => {
    localStorage.setItem("gamedev:first-guide:v1", "done");
    const user = {
      id: "plans-admin",
      name: "Plans Admin",
      email: "plans-admin",
      role,
      avatar: "",
      username: "plans_admin",
      must_change: false,
      admin_mode: role === "admin",
    };
    // The prices that older versions saved must not come back.
    const load = (key: string) =>
      JSON.parse(
        sessionStorage.getItem(key) ??
          '{"pricing":{"monthly":7.5,"yearly":55.8,"weekly":1,"currency":"BHD"}}',
      );
    let next = 1;
    Object.assign(window, {
      isTauri: true,
      __TAURI_INTERNALS__: {
        metadata: {
          currentWindow: { label: "main" },
          currentWebview: { windowLabel: "main", label: "main" },
        },
        transformCallback: () => next++,
        unregisterCallback() {},
        convertFileSrc: (path: string) => path,
        async invoke(command: string, args: Record<string, unknown> = {}) {
          if (command === "local_profile_snapshot") return {};
          if (command === "local_content") {
            if (args.action === "read")
              return { content: load("live"), revision: 1 };
            if (args.action === "editor")
              return {
                content: load(
                  sessionStorage.getItem("draft") ? "draft" : "live",
                ),
                draft: Boolean(sessionStorage.getItem("draft")),
                revision: 1,
                history: [],
              };
            if (args.action === "draft")
              sessionStorage.setItem("draft", JSON.stringify(args.value));
            if (args.action === "publish") {
              sessionStorage.setItem("live", sessionStorage.getItem("draft")!);
              sessionStorage.removeItem("draft");
              return { content: load("live"), revision: 2 };
            }
            return null;
          }
          if (command !== "local_account") return null;
          const action = String(args.action);
          if (action === "bootstrap") return { user, needsAdmin: false };
          if (action === "session") return user;
          if (action === "accounts") return [user];
          if (action === "linkedAccounts") return { providers: [] };
          return null;
        },
      },
    });
  }, role);
}

test("an admin changes a price and the plans page shows it", async ({
  page,
}, info) => {
  await signIn(page, "admin");
  await page.goto("/#/pro");
  const price = (plan: string) =>
    page.locator(`.${plan}-plan`).getByRole("heading", { level: 2 });
  await expect(price("pro")).toHaveText("$6.99 / month");
  await page.goto("/#/admin?section=Plans%20%26%20Pricing");
  const amount = page.getByLabel("Pro price a month");
  await expect(amount).toHaveValue("6.99");
  await page.screenshot({
    path: info.outputPath("plans-editor.png"),
    fullPage: true,
  });
  await amount.fill("-2");
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await expect(
    page.getByText("Pro price a month: enter a number from 0"),
  ).toBeVisible();
  await amount.fill("5.49");
  await page.getByLabel("Yearly discount (%)").fill("50");
  await page.getByLabel(/^Student: what is included/).fill("One line\n\nTwo");
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await expect(page.getByText("Saved yearly prices:")).toContainText("$32.94");
  // Learners see the old price until the draft is published.
  await page.getByRole("button", { name: /^(Save Changes|Publish)$/ }).click();
  await expect
    .poll(() => page.evaluate(() => sessionStorage.getItem("live")))
    .toContain("5.49");
  await page.goto("/#/pro");
  await page.reload();
  await expect(price("pro")).toHaveText("$5.49 / month");
  await expect(price("plus")).toHaveText("$3.99 / month");
  await expect(page.locator(".student-plan li")).toHaveText([
    "One line",
    "Two",
  ]);
  await page.getByRole("button", { name: "Yearly (save 50%)" }).click();
  await expect(price("pro")).toHaveText("$32.94 / year");
  await page.goto("/#/physics");
  await expect(
    page.getByRole("heading", { name: "Physics Lab" }),
  ).toBeVisible();
  await expect(page.getByRole("slider")).toHaveCount(5);
  await page.goto("/#/animation");
  await expect(page.locator(".keyframe")).toHaveCount(3);
  await page.goto("/#/cinematics");
  await expect(page.locator(".storyboard li")).toHaveCount(3);
});

for (const [role, current, opensLesson] of [
  ["free", 0, false],
  ["plus", 2, true],
  ["pro", 3, true],
] as const) {
  test(`a ${role} account sees its own plan and keeps its access`, async ({
    page,
  }) => {
    await signIn(page, role);
    await page.goto("/#/pro");
    const cards = page.locator(".pricing .plan");
    await expect(cards).toHaveCount(4);
    await expect(
      cards
        .nth(current)
        .getByRole("button", { name: "Your plan", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Your plan", exact: true }),
    ).toHaveCount(1);
    await expect(page.getByLabel("I am a student")).toHaveCount(
      role === "free" ? 1 : 0,
    );
    await expect(
      page.getByRole("button", { name: "End the demo plan" }),
    ).toHaveCount(0);
    await page.goto("/#/lesson/unreal-engine-5-blueprints-1");
    await expect(
      page.getByRole("heading", {
        name: opensLesson ? "Intro to UE5 & Blueprints" : "Advanced lesson",
      }),
    ).toBeVisible();
    await page.goto("/#/admin?section=Plans%20%26%20Pricing");
    await expect(page.getByLabel("Pro price a month")).toHaveCount(0);
    await page.goto("/#/physics");
    await expect(
      page.getByRole("heading", { name: "Physics Lab" }),
    ).toBeVisible();
    await expect(page.getByRole("slider")).toHaveCount(5);
    await page.goto("/#/animation");
    await expect(page.locator(".keyframe")).toHaveCount(3);
    await page.goto("/#/cinematics");
    await expect(page.locator(".storyboard li")).toHaveCount(3);
  });
}
