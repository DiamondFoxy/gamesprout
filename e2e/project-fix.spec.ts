import { expect, test, type Page } from "@playwright/test";

const code =
  "using UnityEngine;\r\n\r\npublic class Player : MonoBehaviour\r\n{\r\n    Rigidbody2D body;\r\n    void Update()\r\n    {\r\n        body.Sleep();\r\n    }\r\n}\r\n";
const log =
  "NullReferenceException: Object reference not set\nPlayer.Update () (at Assets/Player.cs:8)";

/** Plays the desktop app's part, with one file kept in memory. */
async function desktop(
  page: Page,
  options: { model?: string; answer?: string; found?: string[] } = {},
) {
  // Phones have no project folders, so the phone browser never shows this.
  test.skip(test.info().project.name === "phone", "Desktop app only");
  await page.addInitScript(
    ({ code, options }) => {
      const state = {
        folder: null as null | { name: string; path: string },
        text: code,
        version: 1,
        previous: "",
        changes: [] as {
          id: string;
          path: string;
          time: number;
          undone: boolean;
        }[],
      };
      const user = {
        id: "33333333-3333-4333-8333-333333333333",
        name: "Fix Tester",
        email: "fix-tester",
        role: "free",
        avatar: "",
        username: "fix_tester",
        must_change: false,
        admin_mode: false,
      };
      let next = 1;
      Object.assign(window, {
        fake: state,
        isTauri: true,
        __TAURI_INTERNALS__: {
          metadata: {
            currentWindow: { label: "main" },
            currentWebview: { windowLabel: "main", label: "main" },
          },
          transformCallback: () => next++,
          unregisterCallback: () => undefined,
          convertFileSrc: (path: string) => path,
          invoke: async (
            command: string,
            args: Record<string, string> = {},
          ) => {
            switch (command) {
              case "ai_status":
                return {
                  supported: true,
                  runtimeInstalled: true,
                  runtimeSize: 1,
                  ramTotal: 17e9,
                  ramFree: 9e9,
                  cores: 8,
                  models: ["lite", "standard", "advanced"].map((id) => ({
                    id,
                    name: id,
                    profile: id,
                    ram: 8,
                    context: 4096,
                    size: 1,
                    installed: true,
                  })),
                  running: options.model ?? null,
                  context: options.model ? 4096 : null,
                  mode: "auto",
                  device: "Test",
                };
              case "ai_chat":
                return { text: options.answer ?? "", stopped: false };
              case "project_current":
                return state.folder;
              case "project_pick":
                return (state.folder = { name: "Game", path: "C:\\Game" });
              case "project_forget":
                state.folder = null;
                return null;
              case "project_find":
                return options.found ?? ["Assets/Player.cs"];
              case "project_open":
                return {
                  path: args.path,
                  text: state.text,
                  sha256: "v" + state.version,
                };
              case "project_apply": {
                if (args.expected !== "v" + state.version)
                  throw "This file changed after it was opened.";
                state.previous = state.text;
                state.text = args.text;
                state.version++;
                const change = {
                  id: "1",
                  path: args.path,
                  time: 1766570000000,
                  undone: false,
                };
                state.changes = [change];
                return change;
              }
              case "project_undo":
                state.text = state.previous;
                state.version++;
                state.changes = [{ ...state.changes[0], undone: true }];
                return state.changes[0];
              case "project_changes":
                return state.changes;
              case "local_account":
                if (args.action === "bootstrap")
                  return { user, needsAdmin: false };
                if (args.action === "session") return user;
                if (args.action === "accounts") return [user];
                if (args.action === "linkedAccounts") return { providers: [] };
                return null;
              case "local_profile_snapshot":
                return {};
              default:
                return null;
            }
          },
        },
      });
    },
    { code, options },
  );
  await page.goto("/#/assistant?tab=fix");
  const skip = page.getByRole("button", { name: "Skip guide" });
  const heading = page.getByRole("heading", { name: "Fix it in your project" });
  await expect(skip.or(heading).first()).toBeVisible();
  if (await skip.isVisible()) await skip.click();
  await expect(heading).toBeVisible();
}
const file = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { fake: { text: string } }).fake.text,
  );
async function findProblem(page: Page) {
  await page.getByRole("button", { name: "Choose project folder" }).click();
  await expect(page.getByText("Project folder: Game")).toBeVisible();
  await page.getByLabel("Paste the error message").fill(log);
  await page.getByRole("button", { name: "Find the problem" }).click();
}

test("compares, applies and undoes a suggested fix", async ({ page }) => {
  const fixed = code
    .replace(/\r\n/g, "\n")
    .replace(
      "    void Update()",
      "    void Awake() { body = GetComponent<Rigidbody2D>(); }\n    void Update()",
    );
  await desktop(page, {
    model: "standard",
    answer: "```csharp\n" + fixed + "```\nI set body.",
  });
  await findProblem(page);
  await page.getByRole("button", { name: "Suggest a fix" }).click();
  await expect(page.locator(".ai-diff-added")).toHaveCount(1);
  await expect(page.locator(".ai-diff-added")).toContainText("GetComponent");
  await expect(page.locator(".ai-diff-removed")).toHaveCount(0);
  // Nothing is written before Apply.
  expect(await file(page)).toBe(code);
  const size = page.viewportSize()!;
  for (const width of [size.width, 700]) {
    await page.setViewportSize({ ...size, width });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.setViewportSize(size);
  await page.getByRole("button", { name: "Apply to Player.cs" }).click();
  await expect(page.getByText("Assets/Player.cs was changed.")).toBeVisible();
  expect(await file(page)).toBe(fixed.replace(/\n/g, "\r\n"));
  await page
    .getByRole("button", { name: "Undo the change to Assets/Player.cs" })
    .click();
  await expect(page.getByText("Undone", { exact: true })).toBeVisible();
  expect(await file(page)).toBe(code);
});

test("a small model does not suggest fixes, but editing works", async ({
  page,
}) => {
  await desktop(page, { model: "lite" });
  await findProblem(page);
  await expect(page.getByText("Smaller models made too many")).toBeVisible();
  await expect(page.getByRole("button", { name: "Suggest a fix" })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Edit it myself" }).click();
  const apply = page.getByRole("button", { name: "Apply to Player.cs" });
  await expect(apply).toBeDisabled();
  const box = page.getByLabel(/^New code for lines/);
  await box.fill((await box.inputValue()).replace("Sleep", "WakeUp"));
  await expect(page.locator(".ai-diff-removed")).toContainText("Sleep");
  await expect(page.locator(".ai-diff-added")).toContainText("WakeUp");
  await page.getByRole("button", { name: "Discard" }).click();
  await expect(box).toHaveCount(0);
  expect(await file(page)).toBe(code);
});

test("refuses a partial answer and a file that changed meanwhile", async ({
  page,
}) => {
  await desktop(page, {
    model: "advanced",
    answer: "```\nbody = GetComponent<Rigidbody2D>();\n```",
  });
  await findProblem(page);
  await page.getByRole("button", { name: "Suggest a fix" }).click();
  await expect(page.getByText("did not return the full code")).toBeVisible();
  await page.getByRole("button", { name: "Edit it myself" }).click();
  const box = page.getByLabel(/^New code for lines/);
  await box.fill((await box.inputValue()) + "// note");
  await page.evaluate(() => {
    (window as unknown as { fake: { version: number } }).fake.version++;
  });
  await page.getByRole("button", { name: "Apply to Player.cs" }).click();
  await expect(page.getByText("changed after it was opened")).toBeVisible();
  expect(await file(page)).toBe(code);
  // The learner's own edit is still there.
  await expect(box).toHaveValue(/\/\/ note$/);
});

test("explains a missing file and lets the learner pick between two", async ({
  page,
}) => {
  await desktop(page, { found: ["Assets/A/Player.cs", "Assets/B/Player.cs"] });
  await findProblem(page);
  await page.getByLabel("Which file?").selectOption("Assets/B/Player.cs");
  await expect(
    page.getByRole("heading", { name: "Assets/B/Player.cs" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Stop using this folder" }).click();
  await expect(
    page.getByRole("button", { name: "Choose project folder" }),
  ).toBeVisible();
});

test("the web version has no project folder", async ({ page }) => {
  await page.goto("/#/assistant?tab=fix");
  await expect(page.getByLabel("Paste the error message")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Fix it in your project" }),
  ).toHaveCount(0);
});
