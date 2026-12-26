import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { unzipSync, strFromU8 } from "fflate";
import { openArabic } from "./open-arabic";

/** Plays the desktop app's part. */
async function desktop(page: Page, found = true) {
  // Phones cannot run VS Code, so the phone browser never shows this.
  test.skip(test.info().project.name === "phone", "Desktop app only");
  await page.addInitScript((found) => {
    const calls: [string, unknown][] = [];
    const state = { folder: null as null | object, found, calls };
    let next = 1;
    const user = {
      id: "33333333-3333-4333-8333-333333333333",
      name: "Code Tester",
      email: "code-tester",
      role: "free",
      avatar: "",
      username: "code_tester",
      must_change: false,
      admin_mode: false,
    };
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
        invoke: async (command: string, args: Record<string, unknown>) => {
          if (/^(vscode_open|project_create|open_software)$/.test(command))
            calls.push([command, args]);
          switch (command) {
            case "vscode_found":
              return state.found;
            case "project_current":
              return state.folder;
            case "project_pick":
              return (state.folder = { name: "Game", path: "C:\\Game" });
            case "project_forget":
              state.folder = null;
              return null;
            case "project_list":
              return [
                "Assets/Player.cs",
                ...Array.from({ length: 50 }, (_, n) => `Assets/Enemy${n}.cs`),
              ];
            case "project_create":
              if (args.name === "Taken")
                throw "A folder with this name is already there. Choose another name.";
              return (state.folder = {
                name: args.name,
                path: "C:\\" + args.name,
              });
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
  }, found);
  await page.goto("/#/vscode");
  const skip = page.getByRole("button", { name: "Skip guide" });
  const heading = page.getByRole("heading", { name: "VS Code for your games" });
  await expect(skip.or(heading).first()).toBeVisible();
  if (await skip.isVisible()) await skip.click();
  await expect(heading).toBeVisible();
}
const calls = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { fake: { calls: unknown[] } }).fake.calls,
  );

test("opens the folder, a script and a line", async ({ page }, info) => {
  await desktop(page);
  await page.getByRole("button", { name: "Choose project folder" }).click();
  await page.getByRole("button", { name: "Open folder in VS Code" }).click();
  await expect(page.getByText("Opening Game…")).toBeVisible();
  await expect(page.getByText("Showing 10 of 51.")).toBeVisible();
  await page.screenshot({
    path: info.outputPath("vscode.png"),
    fullPage: true,
  });
  await page.getByLabel("Find a script").fill("player");
  await page.getByLabel("Go to line").fill("12");
  await page
    .getByRole("button", { name: "Open Assets/Player.cs in VS Code" })
    .click();
  await expect
    .poll(() => calls(page))
    .toEqual([
      ["vscode_open", {}],
      ["vscode_open", { path: "Assets/Player.cs", line: 12 }],
    ]);
  await page.getByLabel("Find a script").fill("nothing");
  await expect(page.getByText("No script has this name.")).toBeVisible();
  await page.getByRole("button", { name: "Stop using this folder" }).click();
  await expect(
    page.getByRole("button", { name: "Choose project folder" }),
  ).toBeVisible();
});

test("creates a project and shows why it could not", async ({ page }) => {
  await desktop(page);
  await page.getByLabel("Kind of project").selectOption("csharp");
  const create = page.getByRole("button", {
    name: "Choose a place and create",
  });
  const name = page.getByLabel("Project name");
  await name.fill("../bad");
  await create.click();
  expect(await calls(page)).toEqual([]);
  await name.fill("Taken");
  await create.click();
  await expect(page.getByRole("alert")).toContainText("already there");
  await name.fill("My Guess");
  await create.click();
  await expect(page.getByText("My Guess was created.")).toBeVisible();
  const list = (await calls(page)) as [
    string,
    { files?: { path: string }[] },
  ][];
  expect(list.map(([command]) => command)).toEqual([
    "project_create",
    "project_create",
    "vscode_open",
  ]);
  expect(list[1][1].files!.map(({ path }) => path)).toContain("Program.cs");
});

test("without VS Code it offers the website and still creates", async ({
  page,
}) => {
  await desktop(page, false);
  await expect(
    page.getByRole("button", { name: "Open the VS Code website" }),
  ).toBeVisible();
  await page.getByLabel("Project name").fill("Alone");
  await page.getByRole("button", { name: "Choose a place and create" }).click();
  await expect(page.getByText("Alone was created.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Open folder in VS Code" }),
  ).toBeDisabled();
  expect(await calls(page)).toHaveLength(1);
  await page.evaluate(() => {
    (window as unknown as { fake: { found: boolean } }).fake.found = true;
  });
  await page.getByRole("button", { name: "Check again" }).click();
  await expect(page.getByText("VS Code is installed.")).toBeVisible();
});

const zipOf = async (page: Page, button: string) => {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: button }).click(),
  ]);
  const files = unzipSync(readFileSync(await download.path()));
  return { name: download.suggestedFilename(), files };
};
test("in the browser a project is a ZIP file", async ({ page }) => {
  await page.goto("/#/vscode");
  await page.getByLabel("Kind of project").selectOption("godot");
  const { name, files } = await zipOf(page, "Download project");
  expect(name).toBe("My Game.zip");
  expect(Object.keys(files)).toContain("My Game/player.gd");
});

test("a Code Lab exercise goes out as a project and comes back", async ({
  page,
}) => {
  await page.goto("/#/code-lab?track=web");
  await expect(page.locator(".lab-editor .view-lines")).toBeVisible();
  const { files } = await zipOf(page, "Save as a project");
  const names = Object.keys(files).map((path) => path.split("/")[1]);
  // The folder itself is an entry too.
  expect(names.filter(Boolean).sort()).toEqual([
    "README.md",
    "learning-lab.js",
  ]);
  const readme = Object.keys(files).find((path) => path.endsWith(".md"))!;
  expect(strFromU8(files[readme])).toContain("The checks look for");
  const file = page.getByLabel("Script file");
  await file.setInputFiles({
    name: "mine.js",
    mimeType: "text/javascript",
    buffer: Buffer.from("game.player.speed = 777;\n"),
  });
  await expect(page.getByText("mine.js is in the editor now.")).toBeVisible();
  await expect(page.locator(".lab-editor .view-lines")).toContainText("777");
  await file.setInputFiles({
    name: "photo.js",
    mimeType: "text/javascript",
    buffer: Buffer.from([0xff, 0xd8, 0, 1]),
  });
  await expect(page.getByText("This file is not text.")).toBeVisible();
  await expect(page.locator(".lab-editor .view-lines")).toContainText("777");
});

test("My Code imports a script", async ({ page }) => {
  await page.goto("/#/my-code");
  await page.getByLabel("Script file").setInputFiles({
    name: "Coin.cs",
    mimeType: "text/plain",
    buffer: Buffer.from("public class Coin {}\n"),
  });
  await expect(page.getByRole("heading", { name: "Coin.cs" })).toBeVisible();
  await expect(page.getByText("public class Coin {}")).toBeVisible();
});

test("fits a small screen in Arabic", async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await openArabic(page, "/vscode");
  await expect(page.getByText("ابدأ مشروعًا جديدًا")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
  await page.screenshot({
    path: info.outputPath("arabic.png"),
    fullPage: true,
  });
});
