import { expect, test, type Page } from "@playwright/test";
import { openArabic } from "./open-arabic";
import arabic from "../src/i18n/ar.json" with { type: "json" };

const code =
  "using UnityEngine;\r\n\r\npublic class Player : MonoBehaviour\r\n{\r\n    Rigidbody2D body;\r\n    void Update()\r\n    {\r\n        body.Sleep();\r\n    }\r\n}\r\n";
const log =
  "NullReferenceException: Object reference not set\nPlayer.Update () (at Assets/Player.cs:8)";

/** Plays the desktop app's part, with the files kept in memory. */
async function desktop(
  page: Page,
  options: {
    model?: string;
    answer?: string;
    found?: string[];
    files?: Record<string, string>;
    arabic?: boolean;
    /** The list of changes comes without the newest one. */
    late?: boolean;
  } = {},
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
        /** The other scripts, with how often each one changed. */
        files: { ...options.files } as Record<string, string>,
        versions: {} as Record<string, number>,
        before: {} as Record<string, string>,
        changes: [] as {
          id: string;
          path: string;
          more: { path: string }[];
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
            args: Record<string, string> & {
              edits?: { path: string; text: string; expected: string }[];
            } = {},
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
              case "project_list":
                return ["Assets/Player.cs", ...Object.keys(state.files)];
              case "project_open":
                if (args.path in state.files)
                  return {
                    path: args.path,
                    text: state.files[args.path],
                    sha256: "v" + (state.versions[args.path] ?? 1),
                  };
                return {
                  path: args.path,
                  text: state.text,
                  sha256: "v" + state.version,
                };
              case "project_apply": {
                const edits = args.edits!;
                const other = (path: string) => path in state.files;
                for (const { path, expected } of edits)
                  if (
                    expected !==
                    "v" +
                      (other(path)
                        ? (state.versions[path] ?? 1)
                        : state.version)
                  )
                    throw "This file changed after it was opened. Open it again before you apply a fix.";
                state.previous = state.text;
                state.before = { ...state.files };
                for (const { path, text } of edits)
                  if (other(path)) {
                    state.files[path] = text;
                    state.versions[path] = (state.versions[path] ?? 1) + 1;
                  } else {
                    state.text = text;
                    state.version++;
                  }
                const change = {
                  id: "1",
                  path: edits[0].path,
                  more: edits.slice(1).map(({ path }) => ({ path })),
                  time: 1766570000000,
                  undone: false,
                };
                state.changes = [change];
                return change;
              }
              case "project_undo":
                state.text = state.previous;
                // Like real checksums, the old text has its old version again.
                state.version = 1;
                state.files = state.before;
                state.versions = {};
                state.changes = [{ ...state.changes[0], undone: true }];
                return state.changes[0];
              case "project_changes":
                return options.late ? [] : state.changes;
              case "local_account":
                if (args.action === "bootstrap")
                  return { user, needsAdmin: false };
                if (args.action === "session") return user;
                if (args.action === "accounts") return [user];
                if (args.action === "linkedAccounts") return { providers: [] };
                return null;
              case "local_profile_snapshot":
                return JSON.parse(localStorage.getItem("test-profile") ?? "{}");
              default:
                return null;
            }
          },
        },
      });
    },
    { code, options },
  );
  if (options.arabic) return openArabic(page, "/assistant?tab=fix");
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

test("a change can be undone when the list came without it", async ({
  page,
}) => {
  await desktop(page, { model: "lite", late: true });
  await findProblem(page);
  await page.getByRole("button", { name: "Edit it myself" }).click();
  const box = page.getByLabel(/^New code for lines/);
  await box.fill((await box.inputValue()).replace("Sleep", "WakeUp"));
  await page.getByRole("button", { name: "Apply to Player.cs" }).click();
  await expect(page.getByText("Assets/Player.cs was changed.")).toBeVisible();
  expect(await file(page)).toContain("WakeUp");
  await page
    .getByRole("button", { name: "Undo the change to Assets/Player.cs" })
    .click();
  await expect(page.getByText(/is back to how it was/)).toBeVisible();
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

const health =
  "using UnityEngine;\r\n\r\npublic class Health : MonoBehaviour\r\n{\r\n    void Sleep() { }\r\n}\r\n";
const pair = {
  "Assets/Body.cs": health.replace("Health", "Body"),
  "Assets/Health.cs": health,
};
const others = (page: Page) =>
  page.evaluate(
    () =>
      (window as unknown as { fake: { files: Record<string, string> } }).fake
        .files,
  );

test("changes two scripts together and undoes both", async ({ page }) => {
  await desktop(page, { model: "advanced", files: pair });
  await findProblem(page);
  const player = page.getByRole("region", { name: "Change Player.cs" });
  await player.getByRole("button", { name: "Edit it myself" }).click();
  const first = player.getByLabel(/^New code for lines/);
  await first.fill((await first.inputValue()).replace("Sleep", "WakeUp"));
  await expect(
    page.getByRole("button", { name: "Apply to Player.cs" }),
  ).toBeEnabled();
  // The script calls body.Sleep, so Body.cs is offered. Health.cs is not.
  await expect(page.getByRole("button", { name: /^Open / })).toHaveCount(1);
  await page.getByRole("button", { name: "Open Body.cs" }).click();
  const body = page.getByRole("region", { name: "Change Body.cs" });
  // The AI only suggests changes for the script in the error.
  await expect(body.getByRole("button", { name: /Suggest/ })).toHaveCount(0);
  await body.getByRole("button", { name: "Edit Body.cs" }).click();
  const second = body.getByLabel(/^New code for lines/);
  const wanted = (await second.inputValue()).replace(
    "void Sleep",
    "public void WakeUp",
  );
  await second.fill(wanted);
  await expect(body.locator(".ai-diff-added")).toContainText("public void");
  await expect(
    page.getByRole("button", { name: "Apply to Player.cs" }),
  ).toHaveCount(0);
  const include = page.getByLabel("Include the change to Body.cs");
  // The box stands before its text, not above it.
  const row = await include.locator("xpath=..").boundingBox();
  expect(row!.height).toBeLessThan(40);
  await include.uncheck();
  await expect(
    page.getByRole("button", { name: "Apply the selected changes (1)" }),
  ).toBeVisible();
  await include.check();
  const size = page.viewportSize()!;
  await page.setViewportSize({ ...size, width: 700 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.setViewportSize(size);
  expect(await file(page)).toBe(code);
  expect(await others(page)).toEqual(pair);
  await page
    .getByRole("button", { name: "Apply the selected changes (2)" })
    .click();
  await expect(page.getByText("These files were changed:")).toBeVisible();
  expect(await file(page)).toBe(code.replace("Sleep", "WakeUp"));
  expect((await others(page))["Assets/Body.cs"]).toBe(
    wanted.replace(/\n/g, "\r\n"),
  );
  await page
    .getByRole("button", {
      name: "Undo the change to Assets/Player.cs, Assets/Body.cs",
    })
    .click();
  await expect(page.getByText("These files are back")).toBeVisible();
  expect(await file(page)).toBe(code);
  expect(await others(page)).toEqual(pair);
  // The old edits do not wait unseen for the next Apply.
  await expect(
    page.getByRole("button", { name: "Apply the selected changes (0)" }),
  ).toBeDisabled();
});

test("writes nothing when one of two scripts changed meanwhile", async ({
  page,
}) => {
  await desktop(page, { files: pair });
  await findProblem(page);
  await page.getByLabel("Open another script").selectOption("Assets/Health.cs");
  for (const [region, button] of [
    ["Change Player.cs", "Edit it myself"],
    ["Change Health.cs", "Edit Health.cs"],
  ]) {
    const part = page.getByRole("region", { name: region });
    await part.getByRole("button", { name: button }).click();
    const box = part.getByLabel(/^New code for lines/);
    await box.fill((await box.inputValue()) + "// note");
  }
  await page.evaluate(() => {
    const { fake } = window as unknown as {
      fake: { versions: Record<string, number> };
    };
    fake.versions["Assets/Health.cs"] = 2;
  });
  await page
    .getByRole("button", { name: "Apply the selected changes (2)" })
    .click();
  await expect(page.getByText("changed after it was opened")).toBeVisible();
  expect(await file(page)).toBe(code);
  expect(await others(page)).toEqual(pair);
  // Closing a script takes its change away, and one script is left to apply.
  await page.getByRole("button", { name: "Close Health.cs" }).click();
  await expect(
    page.getByRole("button", { name: "Apply to Player.cs" }),
  ).toBeEnabled();
});

test("asks for the line to change in a long script", async ({ page }) => {
  const long =
    "class Health {\n" +
    Array.from({ length: 200 }, (_, n) => `  void M${n}() {\n  }\n`).join("") +
    "}\n";
  await desktop(page, { files: { "Assets/Health.cs": long } });
  await findProblem(page);
  await page.getByLabel("Open another script").selectOption("Assets/Health.cs");
  await page.getByLabel(/^Line to change/).fill("300");
  await page.getByRole("button", { name: "Edit Health.cs" }).click();
  await expect(
    page
      .getByRole("region", { name: "Change Health.cs" })
      .getByLabel(/^New code for lines/),
  ).toHaveValue(/void M149\(\)/);
});

test("shows the other scripts and refusals in Arabic", async ({ page }) => {
  await desktop(page, { files: pair, arabic: true });
  const button = (text: keyof typeof arabic, name = "") =>
    page.getByRole("button", {
      name: new RegExp(arabic[text].replace("{name}", ".?" + name + ".?")),
    });
  await button("Choose project folder").click();
  await page.locator(".ai-ask textarea").first().fill(log);
  await button("Find the problem").click();
  await button("Open {name}", "Body.cs").click();
  await button("Edit {name}", "Body.cs").click();
  const box = page.locator(".ai-ask textarea.ai-mono").last();
  await box.fill((await box.inputValue()) + "// note");
  await expect(
    page.getByRole("heading", { name: arabic["Apply together"] }),
  ).toBeVisible();
  await page.evaluate(() => {
    const { fake } = window as unknown as {
      fake: { versions: Record<string, number> };
    };
    fake.versions["Assets/Body.cs"] = 2;
  });
  await page.getByRole("button", { name: /\(1\)/ }).click();
  await expect(
    page.getByText(
      arabic[
        "This file changed after it was opened. Open it again before you apply a fix."
      ],
    ),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("the web version has no project folder", async ({ page }) => {
  await page.goto("/#/assistant?tab=fix");
  await expect(page.getByLabel("Paste the error message")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Fix it in your project" }),
  ).toHaveCount(0);
});
