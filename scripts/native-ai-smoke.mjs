/**
 * Drives the real desktop app (built with tests/ai-smoke.tauri.json, so it has
 * its own data folder): downloads a model in the app, asks, stops, and closes.
 * Usage: node scripts/native-ai-smoke.mjs <app.exe> <screenshot folder> [model.gguf to link]
 */
import { spawn, execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  linkSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  truncateSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import { basename, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { chromium, expect } from "@playwright/test";

const [exe, shots, extra] = process.argv.slice(2);
mkdirSync(shots, { recursive: true });
const folder = join(
  process.env.LOCALAPPDATA,
  "com.gamedev.learning.ai-smoke",
  "ai",
);
if (extra) {
  mkdirSync(join(folder, "models"), { recursive: true });
  const target = join(folder, "models", basename(extra));
  if (!existsSync(target)) linkSync(extra, target);
}
// Turn the small model into a download that stopped 20 MB before its end. This
// works on a copy, because a model file can be linked to one outside.
const small = join(folder, "models", "Qwen3.5-0.8B-Q4_K_M.gguf");
const smallPart = small + ".bd258782e35f.part";
const cut = existsSync(small);
if (cut) {
  rmSync(smallPart, { force: true });
  copyFileSync(small, smallPart + ".tmp");
  truncateSync(smallPart + ".tmp", statSync(small).size - 20_000_000);
  rmSync(small);
  renameSync(smallPart + ".tmp", smallPart);
}
const servers = () =>
  execFileSync(
    "powershell",
    [
      "-NoProfile",
      "-Command",
      "@(Get-CimInstance Win32_Process -Filter \"Name='llama-server.exe'\" | Where-Object CommandLine -match 'ai-smoke').Count",
    ],
    { encoding: "utf8" },
  ).trim();
const port = 19291;
/** Opens this test build's own database, while the app is closed. */
function inDatabase(work) {
  const db = new DatabaseSync(
    join(
      process.env.APPDATA,
      "com.gamedev.learning.ai-smoke",
      "learning.sqlite3",
    ),
  );
  try {
    return work(db);
  } finally {
    db.close();
  }
}
/** Publishes assistant settings as an admin would have done earlier. */
function setRules(rules) {
  inDatabase((db) => {
    const { published } = db
      .prepare("SELECT published FROM local_content WHERE id=1")
      .get();
    const content = { ...JSON.parse(published), assistant: rules };
    db.prepare("UPDATE local_content SET published=? WHERE id=1").run(
      JSON.stringify(content),
    );
  });
}
// A throwaway project with one mistake. Debug builds use it instead of asking.
const project = mkdtempSync(join(tmpdir(), "ai-smoke-project-"));
const script = join(project, "Assets", "Scripts", "PlayerMovement.cs");
const broken =
  "using UnityEngine;\n\npublic class PlayerMovement : MonoBehaviour\n{\n    Rigidbody2D body;\n    void FixedUpdate()\n    {\n        body.linearVelocity = Vector2.right * 5;\n    }\n}\n".replaceAll(
    "\n",
    "\r\n",
  );
mkdirSync(join(project, "Assets", "Scripts"), { recursive: true });
writeFileSync(script, broken);
// New projects go here, and VS Code gets empty settings of its own.
const parent = mkdtempSync(join(tmpdir(), "ai-smoke-new-"));
const codeSettings = mkdtempSync(join(tmpdir(), "ai-smoke-code-"));
// Diagrams go here, and draw.io gets empty settings of its own.
const diagrams = mkdtempSync(join(tmpdir(), "ai-smoke-plans-"));
const drawSettings = mkdtempSync(join(tmpdir(), "ai-smoke-draw-"));
const app = spawn(exe, [], {
  stdio: "ignore",
  env: {
    ...process.env,
    GAMESPROUT_TEST_PROJECT: project,
    GAMESPROUT_TEST_PARENT: parent,
    GAMESPROUT_TEST_VSCODE: codeSettings,
    GAMESPROUT_TEST_SAVE: diagrams,
    GAMESPROUT_TEST_DRAWIO: drawSettings,
    WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: "--remote-debugging-port=" + port,
  },
});
/** Waits for a program that listens for tests. */
async function connect(at) {
  for (let i = 0; i < 80; i++) {
    const browser = await chromium
      .connectOverCDP("http://127.0.0.1:" + at, { timeout: 1500 })
      .catch(() => null);
    if (browser?.contexts()[0]?.pages().length) return browser;
    await browser?.close();
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Nothing answered on port " + at);
}
/** Creates a project, and opens it and one line in the real VS Code. */
async function vsCodeCheck(page) {
  await page.evaluate(() => (location.hash = "#/vscode"));
  await expect(page.getByText("VS Code is installed.")).toBeVisible();
  await page.getByLabel("Kind of project").selectOption("python");
  await page.getByLabel("Project name").fill("Guess It");
  const create = page.getByRole("button", {
    name: "Choose a place and create",
  });
  await create.click();
  await expect(page.getByText("Guess It was created.")).toBeVisible();
  const made = join(parent, "Guess It");
  expect(readdirSync(made).sort()).toEqual([".vscode", "README.md", "main.py"]);
  const code = await connect(19292);
  try {
    const window = async (title) => {
      await expect
        .poll(
          async () => {
            const pages = code.contexts().flatMap((context) => context.pages());
            return Promise.all(pages.map((item) => item.title()));
          },
          { timeout: 40000 },
        )
        .toEqual([expect.stringContaining(title)]);
      return code.contexts()[0].pages()[0];
    };
    const editor = await window("Guess It");
    // A new folder is not trusted until the learner says so.
    await expect(editor.getByText(/^Restricted Mode is intended/)).toBeVisible({
      timeout: 20000,
    });
    await editor.screenshot({ path: join(shots, "vscode-folder.png") });
    await page.getByLabel("Go to line").fill("17");
    await page.getByRole("button", { name: "Open main.py in VS Code" }).click();
    await window("main.py");
    await expect(editor.getByText("Ln 17, Col 1")).toBeVisible({
      timeout: 20000,
    });
    await editor.screenshot({ path: join(shots, "vscode-line.png") });
    await page.screenshot({ path: join(shots, "vscode-page.png") });
    // The same name again changes nothing.
    writeFileSync(join(made, "main.py"), "mine");
    await create.click();
    await expect(page.getByText(/already there/)).toBeVisible();
    expect(readFileSync(join(made, "main.py"), "utf8")).toBe("mine");
  } finally {
    const session = await code.newBrowserCDPSession();
    await session.send("Browser.close").catch(() => undefined);
  }
  for (const made of [parent, codeSettings])
    rmSync(made, { recursive: true, force: true, maxRetries: 20 });
  log("VS Code: new project, folder and line opened");
}
/** Saves a diagram in every format, and opens it in the real draw.io. */
/** Makes a plan with the real model, and lets it propose a change. */
async function ideaCheck(page) {
  await page.evaluate(() => (location.hash = "#/planner?tab=idea"));
  await expect(page.getByText(/The local AI helps/)).toBeVisible();
  await page
    .getByLabel("Your idea")
    .fill("Every room is dark and something breathes behind you");
  await page.getByRole("button", { name: "Make a plan" }).click();
  await expect(page.getByText(/^Size of this game/)).toBeVisible({
    timeout: 60000,
  });
  await expect(page.getByLabel("Kind of game")).toHaveValue("horror");
  const name = await page.getByLabel("Name of the game").inputValue();
  await page.getByLabel("Name of the game").fill("Dark Rooms");
  await page.screenshot({ path: join(shots, "idea.png"), fullPage: true });
  await page.getByRole("button", { name: "Save the plan as text" }).click();
  await expect(page.getByText("Saved the plan as text.")).toBeVisible();
  expect(readFileSync(join(diagrams, "Dark Rooms.md"), "utf8")).toContain(
    "# Dark Rooms",
  );
  await page
    .getByRole("button", { name: "Save all diagrams for draw.io" })
    .click();
  await expect(page.getByText("Saved as .drawio.")).toBeVisible();
  const pages = readFileSync(join(diagrams, "Dark Rooms.drawio"), "utf8");
  expect(pages.match(/<diagram /g)).toHaveLength(3);
  await page.evaluate(() => (location.hash = "#/planner?tab=editor"));
  await page
    .getByLabel("Change the diagram with words")
    .fill("My game has no enemies");
  await page.getByRole("button", { name: "Change it" }).click();
  await expect(page.getByText("The AI proposes:")).toBeVisible({
    timeout: 60000,
  });
  await expect(page.getByText("Removed “Enemies”.")).toBeVisible();
  await page.getByRole("button", { name: "Accept" }).click();
  await expect(
    page.locator(".react-flow__node", { hasText: "Enemies" }),
  ).toHaveCount(0);
  log("planner idea: the model chose horror and the name", name);
}
async function planCheck(page) {
  await page.evaluate(() => (location.hash = "#/planner"));
  await page
    .getByRole("button", { name: "Open the diagram: Combat system" })
    .click();
  const starts = {
    ".drawio": "<mxfile ",
    XML: "<mxfile ",
    SVG: "<svg ",
    PNG: "\x89PNG",
    PDF: "%PDF-",
  };
  for (const [name, start] of Object.entries(starts)) {
    await page
      .getByRole("button", { name: "Save as " + name, exact: true })
      .click();
    // The idea tab stays behind, with a note of its own.
    await expect(
      page.getByText(`Saved as ${name}.`).filter({ visible: true }),
    ).toBeVisible();
    const file = join(
      diagrams,
      "Combat system." + name.replace(".", "").toLowerCase(),
    );
    expect(readFileSync(file, "latin1").slice(0, start.length)).toBe(start);
  }
  await page.getByLabel("Name of the diagram").fill("Fight ../plan");
  await page.getByRole("button", { name: "Save and open in draw.io" }).click();
  await expect(page.getByText("Saved and opened in draw.io.")).toBeVisible();
  expect(readdirSync(diagrams)).toContain("Fight plan.drawio");
  const drawio = await connect(19293);
  try {
    const window = drawio.contexts()[0].pages()[0];
    await expect(window.getByText("Hitbox is on").first()).toBeVisible({
      timeout: 40000,
    });
    await window.waitForTimeout(1500);
    await window.screenshot({ path: join(shots, "drawio.png") });
  } finally {
    const session = await drawio.newBrowserCDPSession();
    await session.send("Browser.close").catch(() => undefined);
  }
  for (const made of [diagrams, drawSettings])
    rmSync(made, { recursive: true, force: true, maxRetries: 20 });
  log("planner: five formats saved, and opened in draw.io");
}
/** Chooses a backup file in Settings, as a learner does. */
async function restoreFile(page, backup, password) {
  await page.evaluate(() => (location.hash = "#/settings?tab=Account"));
  await page.getByLabel("Account or backup password").fill(password);
  await page.getByLabel("Backup file").setInputFiles({
    name: "test.gdqbackup",
    mimeType: "application/octet-stream",
    buffer: Buffer.from(backup),
  });
  await page.getByRole("button", { name: "Restore from backup" }).click();
}
/** Work of every lab tab: saved, backed up, deleted and brought back. */
async function backupCheck(page, owner) {
  const places = {
    physics: "physics",
    joints: "physics?tab=joints",
    hits: "physics?tab=hits",
    animation: "animation",
    sprites: "animation?tab=sprites",
    bones: "animation?tab=bones",
    "3d": "animation?tab=3d",
    cinematics: "cinematics",
    planner: "planner?tab=editor",
  };
  const shown = (target) => target.filter({ visible: true });
  const open = async (id) => {
    await page.evaluate((to) => (location.hash = "#/" + to), places[id]);
    await expect(shown(page.getByLabel("Name of your work"))).toHaveCount(1);
  };
  const save = async (id, name) => {
    await open(id);
    await shown(page.getByLabel("Name of your work")).fill(name);
    await shown(page.getByRole("button", { name: "Save as new" })).click();
    await expect(shown(page.getByText(`Saved “${name}”.`))).toBeVisible();
  };
  const works = () =>
    page.evaluate(async (owner) => {
      const { invoke } = window.__TAURI_INTERNALS__;
      const all = await invoke("local_profile_snapshot", { owner });
      return JSON.parse(all["lab-work"]).state;
    }, owner.id);
  const accept = (dialog) => dialog.accept();
  page.on("dialog", accept);
  for (const id of Object.keys(places)) await save(id, "Kept " + id);
  const before = await works();
  // The save window of Windows cannot be used by a test, so ask for the text.
  const backup = await page.evaluate(
    (password) =>
      window.__TAURI_INTERNALS__.invoke("local_backup", {
        action: "export",
        data: { password },
      }),
    owner.password,
  );
  for (const id of Object.keys(places)) {
    await open(id);
    await shown(
      page.getByRole("button", { name: "Delete Kept " + id, exact: true }),
    ).click();
    await expect(shown(page.getByText(`Deleted “Kept ${id}”.`))).toBeVisible();
  }
  await save("bones", "Newer arm");
  const after = await works();
  expect(after.bones).toHaveLength(1);
  for (const [file, password] of [
    [backup, owner.password + "x"],
    [backup.slice(0, -40), owner.password],
    ["not a backup", owner.password],
  ]) {
    await restoreFile(page, file, password);
    await expect(page.locator(".status.error")).toHaveText(
      /^(Wrong backup password or a damaged file|Invalid backup format)\.$/,
    );
    expect(await works()).toEqual(after);
  }
  await restoreFile(page, backup, owner.password);
  await expect(page.getByText("Progress restored.")).toBeVisible();
  await page.screenshot({ path: join(shots, "backup.png") });
  expect(await works()).toEqual({
    ...before,
    bones: [...before.bones, ...after.bones],
  });
  for (const id of Object.keys(places)) {
    await open(id);
    const name = "Kept " + id;
    await shown(
      page.getByRole("button", { name: "Open " + name, exact: true }),
    ).click();
    await expect(shown(page.getByText(`Opened “${name}”.`))).toBeVisible();
  }
  page.off("dialog", accept);
  log(
    "backup: the work of all eight lab tabs and the planner came back, newer work stayed",
  );
  return backup;
}
/** Throwaway accounts in this test build's own data. All are deleted. */
async function accountCheck(page) {
  const account = (action, data) =>
    page.evaluate(
      ([action, data]) =>
        window.__TAURI_INTERNALS__.invoke("local_account", { action, data }),
      [action, data],
    );
  const chats = (owner, action, data = {}) =>
    page.evaluate(
      (args) =>
        window.__TAURI_INTERNALS__.invoke("ai_chats", args).catch(String),
      { owner, action, data },
    );
  const people = ["admin", "first", "second"].map((name) => ({
    name,
    email: name + "-" + randomUUID().slice(0, 8),
    password: "T1-" + randomUUID(),
  }));
  const [admin, first, second] = people;
  // The first account on a device has to be an admin.
  admin.id = (await account("setupAdmin", admin)).user.id;
  await page.evaluate(() => (location.hash = "#/admin?section=AI%20Assistant"));
  const lite = page.getByLabel(/^Lite · /);
  await expect(lite).not.toBeChecked();
  await expect(page.getByRole("row", { name: /^All days/ })).toBeVisible();
  await lite.click();
  await expect(lite).toBeChecked();
  await page.screenshot({ path: join(shots, "assistant-admin.png") });
  await page.getByRole("button", { name: "Save Changes" }).click();
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const { invoke } = window.__TAURI_INTERNALS__;
        const { content } = await invoke("local_content", { action: "read" });
        return content.assistant.blockedModels;
      }),
    )
    .toEqual(["standard"]);
  log("admin page: a real admin changed a model and saw the counts");
  await account("signout", {});
  const toggle = page.getByLabel("Save my chats on this device");
  const saved = page.getByRole("button", {
    name: "What does a collider do?",
    exact: true,
  });
  // A guest saves a crate, and it moves into the account made after that.
  const lab = () => page.evaluate(() => (location.hash = "#/physics"));
  const crate = page.getByRole("button", { name: "Open Moon crate" });
  const noCrate = async () => {
    await lab();
    await expect(page.getByLabel("Name of your work")).toBeVisible();
    await expect(crate).toHaveCount(0);
  };
  await noCrate();
  await page.getByRole("button", { name: "Moon", exact: true }).click();
  await page.getByLabel("Name of your work").fill("Moon crate");
  await page.getByRole("button", { name: "Save as new" }).click();
  await expect(page.getByText("Saved “Moon crate”.")).toBeVisible();
  first.id = (await account("signup", first)).user.id;
  await expect(page.locator(".saved-work")).toContainText("only your account");
  await expect(crate).toBeVisible();
  await page.screenshot({ path: join(shots, "saved-work.png") });
  const backup = await backupCheck(page, first);
  await page.evaluate(() => (location.hash = "#/assistant"));
  await expect(toggle).toBeVisible();
  await expect(toggle).not.toBeChecked();
  await toggle.click();
  await expect(toggle).toBeChecked();
  await page.getByLabel("Your question").fill("What does a collider do?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(saved).toBeVisible();
  await page.screenshot({ path: join(shots, "saved-chats.png") });
  const [{ id }] = (await chats(first.id, "list")).chats;

  await account("signout", {});
  await expect(page.getByText("Guest chats are never saved.")).toBeVisible();
  await expect(page.getByRole("log")).toHaveCount(0);
  expect(await chats(first.id, "open", { id })).toBe("Sign in to save chats.");
  await noCrate();
  await page.evaluate(() => (location.hash = "#/assistant"));
  await account("signin", { ...admin, admin: true });
  await expect(toggle).not.toBeChecked();
  await expect(saved).toHaveCount(0);
  expect(await chats(admin.id, "open", { id })).toBe(
    "This chat was not found.",
  );
  await account("signout", {});
  second.id = (await account("signup", second)).user.id;
  await expect(toggle).not.toBeChecked();
  await expect(saved).toHaveCount(0);
  expect(await chats(first.id, "open", { id })).toBe("Account changed.");
  expect(await chats(second.id, "open", { id })).toBe(
    "This chat was not found.",
  );
  await noCrate();
  // The file also works in another account, with the password that made it.
  await restoreFile(page, backup, first.password);
  await expect(page.getByText("Progress restored.")).toBeVisible();
  await lab();
  await expect(crate).toBeVisible();
  await account("delete", { current: second.password });

  await account("signin", first);
  await page.reload();
  await lab();
  await crate.click();
  await expect(
    page.getByRole("slider", { name: "Gravity", exact: true }),
  ).toHaveValue("1.62");
  log("saved lab work: moved from guest to account, closed to others");
  await page.evaluate(() => (location.hash = "#/assistant"));
  await saved.click();
  await expect(page.getByRole("log")).toContainText("closest matches");
  // Short questions once had a scrollbar beside them.
  const title = page.getByRole("log").locator("h3").first();
  expect(await title.evaluate((e) => e.scrollHeight - e.clientHeight)).toBe(0);
  await account("delete", { current: first.password });
  await expect(page.getByText("Guest chats are never saved.")).toBeVisible();
  log("saved chats: kept after a reload, closed to another account");
}
async function crashCheck() {
  setRules({ enabled: true, blockedModels: ["lite", "standard"] });
  const second = spawn(exe, [], {
    stdio: "ignore",
    env: {
      ...process.env,
      WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: "--remote-debugging-port=" + port,
    },
  });
  let page;
  for (let i = 0; i < 60 && !page; i++) {
    await new Promise((r) => setTimeout(r, 500));
    const browser = await chromium
      .connectOverCDP("http://127.0.0.1:" + port, { timeout: 1500 })
      .catch(() => null);
    page = browser
      ?.contexts()
      .flatMap((c) => c.pages())
      .find((p) => p.url().includes("tauri.localhost"));
  }
  // Arabic was chosen in the first run. Go back to English for the next test.
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl", {
    timeout: 20000,
  });
  log("Arabic kept after a restart");
  await page.evaluate(() => (location.hash = "#/settings?tab=General"));
  await page.locator('select:has(option[value="ar"])').selectOption("en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await new Promise((r) => setTimeout(r, 1000));
  // The app itself refuses, not only the screen.
  const refused = await page.evaluate(() => {
    const { invoke } = window.__TAURI_INTERNALS__;
    const said = (promise) => promise.then(() => "allowed", String);
    return Promise.all([
      said(invoke("ai_start", { id: "standard", mode: "cpu" })),
      said(invoke("ai_usage", { action: "read" })),
      said(invoke("ai_usage", { action: "record", kind: "How do I jump?" })),
      said(invoke("local_content", { action: "draft", value: {} })),
    ]);
  });
  expect(refused).toEqual([
    "An admin turned off this model.",
    "Administrator access required.",
    "Unknown usage label.",
    "Administrator access required.",
  ]);
  await page.evaluate(() => (location.hash = "#/assistant"));
  const names = page.getByLabel("Model").locator("option");
  await expect(names).toHaveCount(2);
  log("admin rules: blocked models are hidden and refused");
  await page.screenshot({ path: join(shots, "assistant-rules.png") });
  await accountCheck(page);
  await page.evaluate(() =>
    window.__TAURI_INTERNALS__.invoke("ai_start", {
      id: "ultra-lite",
      mode: "cpu",
    }),
  );
  expect(servers()).toBe("1");
  second.kill();
  await new Promise((r) => setTimeout(r, 1500));
  console.log("models left after a crash:", servers());
  expect(servers()).toBe("0");
  // The app keeps its last admin, so remove the test one here.
  inDatabase((db) =>
    db.prepare("DELETE FROM users WHERE email LIKE 'admin-________'").run(),
  );
  // Deleting the accounts deleted their chats.
  const left = inDatabase((db) =>
    db.prepare("SELECT count(*) AS count FROM ai_chats").get(),
  );
  expect(left.count).toBe(0);
}
const log = (...text) => console.log(...text);
try {
  let page;
  for (let i = 0; i < 60 && !page; i++) {
    await new Promise((r) => setTimeout(r, 500));
    const browser = await chromium
      .connectOverCDP("http://127.0.0.1:" + port, { timeout: 1500 })
      .catch(() => null);
    page = browser
      ?.contexts()
      .flatMap((c) => c.pages())
      .find((p) => p.url().includes("tauri.localhost"));
  }
  if (!page) throw new Error("The app window did not open.");
  page.setDefaultTimeout(15000);
  await expect(page.locator("header.titlebar")).toBeAttached({
    timeout: 20000,
  });
  await page.evaluate(() =>
    localStorage.setItem("gamedev:first-guide:v1", "{}"),
  );
  await page.reload();
  // A new install asks for an account first.
  const guest = page.getByRole("link", { name: "Continue as guest" });
  await guest.waitFor({ timeout: 8000 }).catch(() => undefined);
  if (await guest.isVisible()) await guest.click();
  const go = (hash) =>
    page.evaluate((h) => {
      location.hash = h;
    }, hash);
  // A run that stopped early may have left the app in Arabic.
  if ((await page.locator("html").getAttribute("dir")) === "rtl") {
    await go("#/settings?tab=General");
    await page.locator('select:has(option[value="ar"])').selectOption("en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  }
  await go("#/assistant");
  const model = page.getByLabel("Model");
  await expect(page.getByRole("heading", { name: "Local AI" })).toBeVisible();
  // An earlier run may have left the answers in Arabic.
  await page.getByLabel("Answer language").selectOption("English");
  log("models:", (await model.locator("option").allInnerTexts()).join(" | "));
  await model.selectOption("ultra-lite");
  const download = page.getByRole("button", {
    name: /^(Download|Continue download) /,
  });
  if (await download.isVisible()) {
    log(await download.innerText());
    await download.click();
    await expect(page.getByText(/^Downloading /)).toBeVisible();
    await page.getByRole("button", { name: "Pause download" }).click();
    await expect(page.getByText(/^Download paused/)).toBeVisible();
    expect(existsSync(smallPart)).toBe(true);
    log("pause keeps the part:", await download.innerText());
    const from = Date.now();
    await download.click();
    await expect(page.getByRole("button", { name: "Turn on" })).toBeVisible({
      timeout: 240000,
    });
    log(
      "download, check and unpack:",
      Math.round((Date.now() - from) / 1000) + "s",
    );
  }
  if (cut) {
    expect(statSync(small).size).toBe(532517120);
    expect(existsSync(smallPart)).toBe(false);
    log("continued a cut download and checked the whole file: ok");
  }
  await page.getByRole("button", { name: "Turn on" }).click();
  await expect(page.getByText(/^On · /)).toBeVisible({ timeout: 60000 });
  log("running on:", await page.getByText(/^On · /).innerText());
  if (extra) {
    await model.selectOption("standard");
    await page
      .getByRole("button", { name: "Switch to these settings" })
      .click();
    await expect(page.getByRole("button", { name: "Turn off" })).toBeVisible({
      timeout: 60000,
    });
    expect(servers()).toBe("1");
    log("switching keeps one model loaded: ok");
  }
  await page
    .getByLabel("Engine", { exact: false })
    .and(page.locator("select"))
    .last()
    .selectOption("unity");
  await page
    .getByLabel("Specialist")
    .and(page.locator("select"))
    .selectOption("programming");
  const ask = async (text) => {
    await page.getByLabel("Your question").fill(text);
    await page.getByRole("button", { name: "Ask", exact: true }).click();
  };
  await ask("Write a script that moves my player left and right");
  await expect(page.locator(".ai-guide .ai-code")).toContainText(
    "linearVelocity",
  );
  await expect(page.getByText("Written by a small AI model")).toHaveCount(0);
  await page.screenshot({ path: join(shots, "assistant-guide.png") });
  await page.getByRole("button", { name: "Ask the AI too" }).click();
  await expect(page.getByText("Written by a small AI model")).toBeVisible({
    timeout: 60000,
  });
  await page.screenshot({ path: join(shots, "assistant-answer.png") });
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: join(shots, "assistant-top.png") });
  log("answer with code and source: ok");
  // Needs a long answer: a short one can end before Stop is pressed.
  await ask(
    "Design a pirate RPG with twenty quests and describe every quest in detail",
  );
  await page.waitForTimeout(150);
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.getByText("Stopped.")).toBeVisible();
  log("stop: ok");
  await ask("Who won the election?");
  await expect(page.getByText(/I specialize in gaming/).last()).toBeVisible();
  log("scope: ok");
  await go("#/assistant?tab=fix");
  await page
    .getByLabel("Paste the error message")
    .fill(
      "NullReferenceException: Object reference not set to an instance of an object\nPlayerMovement.FixedUpdate () (at Assets/PlayerMovement.cs:8)",
    );
  await page
    .getByLabel("Paste the script it names (optional)")
    .fill(
      "using UnityEngine;\n\npublic class PlayerMovement : MonoBehaviour\n{\n    Rigidbody2D body;\n    void FixedUpdate()\n    {\n        body.linearVelocity = Vector2.right * 5;\n    }\n}",
    );
  await page.getByRole("button", { name: "Find the problem" }).click();
  await page.screenshot({ path: join(shots, "assistant-fix.png") });
  await page.getByRole("button", { name: "Explain with AI" }).click();
  await expect(
    page.getByText("Written by a small AI model").last(),
  ).toBeVisible({ timeout: 60000 });
  await expect(page.locator(".ai-entry .ai-text").last()).toContainText(
    /null|GetComponent|assign/i,
    { timeout: 60000 },
  );
  await expect(page.getByRole("button", { name: "Stop" })).toHaveCount(0, {
    timeout: 60000,
  });
  log(
    "explain with AI:",
    (await page.locator(".ai-entry .ai-text").last().innerText()).slice(0, 700),
  );
  if (extra) {
    await page.getByRole("button", { name: "Choose project folder" }).click();
    await page.getByRole("button", { name: "Suggest a fix" }).click();
    const apply = page.getByRole("button", {
      name: "Apply to PlayerMovement.cs",
    });
    await expect(apply).toBeVisible({ timeout: 60000 });
    log(
      "suggested:",
      (await page.locator(".ai-diff-added").allInnerTexts()).join(" / "),
    );
    await expect(page.locator(".ai-diff-added").first()).toBeVisible();
    expect(readFileSync(script, "utf8")).toBe(broken);
    await page
      .getByRole("heading", { name: "Fix it in your project" })
      .scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(shots, "project-fix.png") });
    await apply.scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(shots, "project-compare.png") });
    await apply.click();
    await expect(
      page.getByText(/PlayerMovement\.cs was changed/),
    ).toBeVisible();
    const fixed = readFileSync(script, "utf8");
    expect(fixed).toMatch(/body\s*=\s*GetComponent<Rigidbody2D>\(\)/);
    expect(fixed.replaceAll("\r\n", "")).not.toContain("\n");
    log("compare and apply: ok");
    // Undo must not remove newer work.
    writeFileSync(script, fixed + "// newer");
    const undo = page
      .getByRole("button", { name: /^Undo the change to / })
      .first();
    await undo.click();
    await expect(page.getByText(/would remove newer work/)).toBeVisible();
    expect(readFileSync(script, "utf8")).toBe(fixed + "// newer");
    writeFileSync(script, fixed);
    await undo.click();
    await expect(page.getByText(/is back to how it was/)).toBeVisible();
    expect(readFileSync(script, "utf8")).toBe(broken);
    expect(readdirSync(join(project, "Assets", "Scripts"))).toEqual([
      "PlayerMovement.cs",
    ]);
    await page.screenshot({ path: join(shots, "project-undone.png") });
    log("undo, and refuse when the file is newer: ok");
    // An error that involves two scripts, changed by hand and undone together.
    const helper = join(project, "Assets", "Scripts", "SpeedSource.cs");
    const old =
      "public class SpeedSource\r\n{\r\n    float speed = 5;\r\n}\r\n";
    const using = broken.replace("* 5", "* new SpeedSource().speed");
    writeFileSync(helper, old);
    writeFileSync(script, using);
    await page
      .getByLabel("Paste the error message")
      .fill(
        "Assets/Scripts/PlayerMovement.cs(8,60): error CS0122: 'SpeedSource.speed' is inaccessible due to its protection level",
      );
    await page.getByRole("button", { name: "Find the problem" }).click();
    await page.getByRole("button", { name: "Open SpeedSource.cs" }).click();
    await page.getByRole("button", { name: "Edit it myself" }).click();
    await page.getByRole("button", { name: "Edit SpeedSource.cs" }).click();
    for (const [name, from, to] of [
      ["PlayerMovement.cs", "Vector2.right", "Vector2.left"],
      ["SpeedSource.cs", "float speed", "public float speed"],
    ]) {
      const box = page
        .getByRole("region", { name: "Change " + name })
        .getByLabel(/^New code for lines/);
      await box.fill((await box.inputValue()).replace(from, to));
    }
    const both = page.getByRole("button", {
      name: "Apply the selected changes (2)",
    });
    await both.scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(shots, "project-two-files.png") });
    expect(readFileSync(helper, "utf8")).toBe(old);
    await both.click();
    await expect(page.getByText(/These files were changed/)).toBeVisible();
    expect(readFileSync(helper, "utf8")).toBe(
      old.replace("float", "public float"),
    );
    expect(readFileSync(script, "utf8")).toBe(using.replace("right", "left"));
    await page
      .getByRole("button", { name: /^Undo the change to .*SpeedSource/ })
      .click();
    await expect(page.getByText(/These files are back/)).toBeVisible();
    expect(readFileSync(helper, "utf8")).toBe(old);
    expect(readFileSync(script, "utf8")).toBe(using);
    log("two scripts: changed and undone together");
    const outside = await page.evaluate(() =>
      Promise.all(
        ["../secret.cs", "C:/Windows/win.cs", ".git/a.py"].map((path) =>
          window.__TAURI_INTERNALS__.invoke("project_open", { path }).then(
            () => "opened",
            () => "refused",
          ),
        ),
      ),
    );
    expect(outside).toEqual(["refused", "refused", "refused"]);
    log("paths outside the project: refused");
  }
  await vsCodeCheck(page);
  if (extra) await ideaCheck(page);
  await planCheck(page);
  await go("#/assistant?tab=ideas");
  await page.screenshot({ path: join(shots, "assistant-ideas.png") });
  const tours = JSON.parse(
    readFileSync("src/features/workspace/tours.json", "utf8"),
  );
  for (const { path } of Object.values(tours)) {
    await go("#/" + path);
    await page.locator(".tour summary:visible").click();
    const video = page.locator(".tour video:visible");
    // At once, while the app still loads the file.
    await page
      .locator(".tour:visible")
      .getByRole("button", { name: "Play", exact: true })
      .click();
    await expect
      .poll(() =>
        video.evaluate((element) => ({
          playing: element.currentTime > 1,
          subtitles: element.textTracks[0].cues?.length > 0,
          error: element.error?.message ?? "",
        })),
      )
      .toEqual({ playing: true, subtitles: true, error: "" });
  }
  log("videos:", Object.keys(tours).length, "play with subtitles");
  await go("#/engine");
  const list = page.locator(".card", {
    hasText: "Art, audio and coding software",
  });
  await expect(
    list.getByRole("button", { name: /^Open / }).first(),
  ).toBeVisible({ timeout: 20000 });
  log(
    "software found:",
    (await list.getByRole("button", { name: /^Open / }).allInnerTexts()).join(
      ", ",
    ),
  );
  await list.scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(shots, "software.png") });
  // Arabic: the setting turns the window around, and English error text stays.
  await go("#/settings?tab=General");
  await page.locator('select:has(option[value="ar"])').selectOption("ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  for (const [name, hash] of [
    ["home", "#/"],
    ["settings", "#/settings"],
    ["assistant", "#/assistant"],
    ["fix", "#/assistant?tab=fix"],
    ["resources", "#/resources"],
    ["physics", "#/physics"],
    ["animation", "#/animation"],
    ["cinematics", "#/cinematics"],
    ["plans", "#/pro"],
    ["tutorials", "#/paths"],
    ["help", "#/help"],
    ["rewards", "#/rewards"],
    ["glossary", "#/glossary"],
    ["chapters", "#/chapters"],
    ["code-lab", "#/code-lab"],
    ["my-code", "#/my-code"],
    ["review", "#/review"],
    ["engine", "#/engine"],
    ["create", "#/create"],
    ["visual-tutorials", "#/create/tutorials"],
  ]) {
    await go(hash);
    await expect(page.locator("main h1").first()).toHaveText(
      /\p{Script=Arabic}/u,
    );
    await new Promise((r) => setTimeout(r, 600));
    const wide = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(wide).toBeLessThanOrEqual(1);
    await page.screenshot({ path: join(shots, "arabic-" + name + ".png") });
  }
  log("Arabic: right to left, no sideways scrolling");
  // Arabic words find English glossary terms.
  await go("#/glossary");
  await page.locator(".glossary-search input").fill("المصادم");
  const card = page.locator(".glossary-grid .card").first();
  await expect(card.locator("h3")).toHaveText("Collider");
  await expect
    .poll(() => card.locator("img").evaluate((img) => img.naturalWidth))
    .toBeGreaterThan(0);
  await page.screenshot({ path: join(shots, "arabic-search.png") });
  log("Arabic search: glossary term found");
  // An Arabic question finds the lesson and gets an Arabic answer.
  await go("#/assistant");
  await page.getByLabel("لغة الإجابة").selectOption("Arabic");
  await page.getByLabel("سؤالك").fill("ما هو المصادم في لعبتي؟");
  await page.getByRole("button", { name: "اسأل", exact: true }).click();
  const arabicLog = page.getByRole("log");
  await expect(arabicLog).toContainText("Collider", { timeout: 30000 });
  await expect(arabicLog.locator('.ai-text[dir="rtl"]').last()).toContainText(
    /\p{Script=Arabic}{3}/u,
    { timeout: 60000 },
  );
  const stopArabic = page.getByRole("button", { name: "إيقاف", exact: true });
  await expect(stopArabic).toHaveCount(0, { timeout: 60000 });
  await expect(arabicLog).toContainText("ما هو المصادم");
  await page.screenshot({ path: join(shots, "arabic-answer.png") });
  log("Arabic question: lesson found and answered in Arabic");
  // Close the window as a person would, with a model still loaded.
  expect(servers()).toBe("1");
  await page
    .evaluate(() =>
      window.__TAURI_INTERNALS__.invoke("plugin:window|close", {
        label: "main",
      }),
    )
    .catch(() => undefined);
  for (let i = 0; i < 20 && app.exitCode === null; i++)
    await new Promise((r) => setTimeout(r, 500));
  log("app closed:", app.exitCode, "models still running:", servers());
  expect(servers()).toBe("0");
  const counts = inDatabase((db) =>
    db.prepare("SELECT * FROM ai_usage ORDER BY day, kind").all(),
  );
  log("usage saved:", JSON.stringify(counts));
  expect(counts.length).toBeGreaterThan(2);
  for (const row of counts) {
    expect(Object.keys(row)).toEqual(["day", "kind", "count"]);
    expect(row.kind).toMatch(
      /^(lessons|ultra-lite|lite|standard|advanced|missing|unclear|refused|stopped|error)$/,
    );
  }
  // Kill a second run while its model is loaded, as a crash would.
  try {
    await crashCheck();
  } finally {
    // The next run starts without rules.
    setRules({});
  }
  log("PASS");
} finally {
  if (app.exitCode === null) app.kill();
}
process.exit(0);
