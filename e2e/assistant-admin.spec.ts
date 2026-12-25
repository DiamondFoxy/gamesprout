import { expect, test, type Page } from "@playwright/test";
import { openArabic } from "./open-arabic";

/** Stands in for the desktop app's accounts, content, AI and usage storage. */
async function openApp(page: Page, role: "admin" | "free" | "guest") {
  await page.addInitScript((role) => {
    localStorage.setItem("gamedev:first-guide:v1", "done");
    const user =
      role === "guest"
        ? null
        : {
            id: "assistant-user",
            name: "Test User",
            email: "assistant-user",
            role,
            avatar: "",
            username: "assistant_user",
            must_change: false,
            admin_mode: role === "admin",
          };
    const load = (key: string, empty = "{}") =>
      JSON.parse(sessionStorage.getItem(key) ?? empty);
    const store = (key: string, value: unknown) =>
      sessionStorage.setItem(key, JSON.stringify(value));
    const model = (id: string, profile: string, ram: number) => ({
      id,
      name: "Model " + id,
      profile,
      ram,
      context: 4096,
      size: 1e9,
      installed: id === "advanced",
    });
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
          if (command === "local_profile_snapshot")
            return JSON.parse(localStorage.getItem("test-profile") ?? "{}");
          if (command === "ai_status")
            return {
              supported: true,
              runtimeInstalled: true,
              runtimeSize: 3e7,
              ramTotal: 16 * 1024 ** 3,
              ramFree: 8 * 1024 ** 3,
              cores: 8,
              models: [
                model("ultra-lite", "Ultra Lite", 4),
                model("lite", "Lite", 6),
                model("standard", "Standard", 8),
                model("advanced", "Advanced", 12),
              ],
              running: null,
              context: null,
              mode: null,
              device: null,
            };
          if (command === "ai_usage") {
            const rows = load("usage", "[]");
            if (args.action === "record")
              store("usage", [
                ...rows,
                { day: "2026-12-25", kind: args.kind, count: 1 },
              ]);
            if (args.action === "record")
              store("sent", [...load("sent", "[]"), args]);
            if (args.action === "clear") store("usage", []);
            if (args.action === "read" && role !== "admin")
              throw "Administrator access required.";
            return args.action === "read" ? rows : null;
          }
          if (command === "local_content") {
            if (args.action === "read")
              return { content: load("live"), revision: 1 };
            if (args.action === "editor") {
              const draft = Boolean(sessionStorage.getItem("draft"));
              return {
                content: load(draft ? "draft" : "live"),
                draft,
                revision: 1,
                history: [],
              };
            }
            if (args.action === "draft") store("draft", args.value);
            if (args.action === "publish") {
              store("live", load("draft"));
              sessionStorage.removeItem("draft");
              return { content: load("live"), revision: 2 };
            }
            return null;
          }
          if (command !== "local_account") return null;
          const action = String(args.action);
          if (action === "bootstrap") return { user, needsAdmin: false };
          if (action === "session") return user;
          if (action === "accounts") return user ? [user] : [];
          if (action === "linkedAccounts") return { providers: [] };
          return null;
        },
      },
    });
  }, role);
}
/** Published settings, as an admin on this device left them. */
const publish = (page: Page, assistant: object) =>
  page.addInitScript(
    (value) => sessionStorage.setItem("live", value),
    JSON.stringify({ assistant }),
  );
const options = (page: Page) =>
  page.getByRole("combobox", { name: /^Model/ }).locator("option");
const admin = "/#/admin?section=AI%20Assistant";
const fits = (page: Page) =>
  page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );

test("an admin turns a model off, then the whole assistant", async ({
  page,
}, info) => {
  // Phones only search the lessons, so they have no list of models.
  const desktop = info.project.name === "desktop";
  await openApp(page, "admin");
  await page.goto("/#/assistant");
  await expect(options(page)).toHaveCount(desktop ? 4 : 0);
  await page.goto(admin);
  await page.getByLabel(/^Advanced · /).click();
  await expect(page.getByLabel(/^Advanced · /)).not.toBeChecked();
  // Nothing changes for learners until the draft is published.
  expect(await page.evaluate(() => sessionStorage.getItem("live"))).toBeNull();
  const save = page.getByRole("button", { name: /^(Save Changes|Publish)$/ });
  await save.first().click();
  await expect
    .poll(() => page.evaluate(() => sessionStorage.getItem("live")))
    .toContain('"blockedModels":["advanced"]');
  await page.goto("/#/assistant");
  await expect(page.getByLabel("Your question")).toBeVisible();
  await expect(options(page)).toHaveCount(desktop ? 3 : 0);
  await expect(options(page).filter({ hasText: "Advanced" })).toHaveCount(0);
  await expect(
    page.getByText("An admin turned off the Advanced model."),
  ).toHaveCount(desktop ? 1 : 0);
  await page.goto(admin);
  await page.getByLabel("Turn on the AI Assistant").click();
  await expect(page.getByLabel(/^Standard · /)).toBeDisabled();
  await page.screenshot({
    path: info.outputPath("assistant-admin.png"),
    fullPage: true,
  });
  expect(await fits(page)).toBe(true);
  await save.first().click();
  await expect
    .poll(() => page.evaluate(() => sessionStorage.getItem("live")))
    .toContain('"enabled":false');
  await page.goto("/#/assistant");
  await expect(
    page.getByRole("heading", { name: "The AI Assistant is turned off" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Change the setting" }).click();
  await expect(page.getByLabel("Turn on the AI Assistant")).not.toBeChecked();
});

for (const role of ["guest", "free"] as const)
  test(`a ${role} follows the settings and cannot change them`, async ({
    page,
  }) => {
    await openApp(page, role);
    await publish(page, { enabled: false });
    await page.goto("/#/assistant");
    await expect(
      page.getByRole("heading", { name: "The AI Assistant is turned off" }),
    ).toBeVisible();
    await expect(page.getByLabel("Your question")).toHaveCount(0);
    await expect(
      page.getByRole("link", { name: "Change the setting" }),
    ).toHaveCount(0);
    await page.goto("/#/glossary/collider");
    await expect(
      page.getByRole("heading", { name: "Collider", level: 1 }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Ask the AI Assistant" }),
    ).toHaveCount(0);
    await page.goto(admin);
    await expect(
      page.getByText("Administrator access required."),
    ).toBeVisible();
    await expect(page.getByLabel("Turn on the AI Assistant")).toHaveCount(0);
  });

test("lesson search still works when every model is off", async ({
  page,
}, info) => {
  await openApp(page, "free");
  await publish(page, {
    blockedModels: ["ultra-lite", "lite", "standard", "advanced"],
  });
  await page.goto("/#/assistant");
  await expect(
    page.getByText("An admin turned off the local AI models"),
  ).toHaveCount(info.project.name === "desktop" ? 1 : 0);
  await expect(options(page)).toHaveCount(0);
  await page.getByLabel("Your question").fill("What does a collider do?");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("log")).toContainText("closest matches");
});

test("counts questions as numbers and never keeps the text", async ({
  page,
}, info) => {
  await openApp(page, "admin");
  await page.goto("/#/assistant");
  await expect(
    page.getByText("The counts never include what you ask."),
  ).toBeVisible();
  const log = page.getByRole("log");
  for (const [question, answer] of [
    ["What does a collider do?", "closest matches"],
    ["Give me a recipe for lasagna", "I specialize in gaming"],
  ]) {
    await page.getByLabel("Your question").fill(question);
    await page.keyboard.press("Enter");
    await expect(log).toContainText(answer);
  }
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(sessionStorage.getItem("sent") ?? "[]")),
    )
    .toEqual([
      { action: "record", kind: "lessons" },
      { action: "record", kind: "refused" },
    ]);
  const kept = await page.evaluate(() =>
    JSON.stringify([{ ...localStorage }, { ...sessionStorage }]),
  );
  expect(kept).not.toMatch(/collider do|lasagna/);
  await page.goto(admin);
  const total = page.getByRole("row", { name: /^All days/ });
  await expect(total.getByRole("cell")).toHaveText([
    "2",
    "1",
    "0",
    "0",
    "1",
    "0",
    "0",
  ]);
  await page.screenshot({
    path: info.outputPath("assistant-usage.png"),
    fullPage: true,
  });
  expect(await fits(page)).toBe(true);
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Clear counts" }).click();
  await expect(page.getByText("No questions counted yet.")).toBeVisible();
});

test("the admin page is in Arabic too", async ({ page }, info) => {
  await openApp(page, "admin");
  await openArabic(page, admin.slice(2));
  await expect(page.getByLabel("تشغيل المساعد الذكي")).toBeChecked();
  await expect(
    page.getByRole("heading", { name: "الاستخدام على هذا الجهاز" }),
  ).toBeVisible();
  await page.screenshot({
    path: info.outputPath("assistant-admin-ar.png"),
    fullPage: true,
  });
  expect(await fits(page)).toBe(true);
});
