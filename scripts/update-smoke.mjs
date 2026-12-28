/**
 * Installs an older version, makes a learner's data in it, installs the newer
 * version over it and checks that nothing is lost.
 * Build both installers with tests/update-test.tauri.json. They have their own
 * name and data folder, so an installed GameSprout is not touched.
 * Usage: node scripts/update-smoke.mjs <old setup.exe> <new setup.exe> <screenshot folder>
 */
import { execFileSync, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { chromium, expect } from "@playwright/test";

const [older, newer, shots] = process.argv.slice(2);
mkdirSync(shots, { recursive: true });
const id = "com.gamedev.learning.update-test";
const installed = join(process.env.LOCALAPPDATA, "GameSprout Update Test");
const exe = join(installed, "gamesprout-update-test.exe");
const data = [
  join(process.env.APPDATA, id),
  join(process.env.LOCALAPPDATA, id),
];
for (const folder of [installed, ...data])
  if (existsSync(folder)) throw Error("Left from an earlier test: " + folder);
const version = (file) => /(\d+\.\d+\.\d+)/.exec(file)[1];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const port = 19292;
const log = (text) => console.log(text);

async function start() {
  const app = spawn(exe, [], {
    stdio: "ignore",
    env: {
      ...process.env,
      WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: "--remote-debugging-port=" + port,
    },
  });
  for (let i = 0; i < 40; i++) {
    await wait(500);
    const browser = await chromium
      .connectOverCDP("http://127.0.0.1:" + port)
      .catch(() => undefined);
    const page = browser
      ?.contexts()
      .flatMap((context) => context.pages())
      .find((one) => one.url().includes("tauri.localhost"));
    if (page) {
      page.setDefaultTimeout(15_000);
      return { app, browser, page };
    }
    await browser?.close();
  }
  app.kill();
  throw Error("The app did not open.");
}
async function stop({ app, browser }) {
  const closed = new Promise((resolve) => app.once("exit", resolve));
  await browser.close();
  // Asks the window to close, as a learner does.
  execFileSync("taskkill", ["/PID", String(app.pid)], { stdio: "ignore" });
  await Promise.race([
    closed,
    wait(10_000).then(() => {
      if (app.exitCode === null) throw Error("The app did not close.");
    }),
  ]);
}
const go = (page, to) =>
  page.evaluate((to) => {
    location.hash = "#/" + to;
  }, to);
const call = (page, name, args) =>
  page.evaluate(
    ([name, args]) => window.__TAURI_INTERNALS__.invoke(name, args),
    [name, args],
  );
const account = (page, action, data = {}) =>
  call(page, "local_account", { action, data });
const snapshot = (page, owner) =>
  call(page, "local_profile_snapshot", { owner });
const makeBackup = (page, { password }) =>
  call(page, "local_backup", { action: "export", data: { password } });
async function restore(page, backup, password) {
  await go(page, "settings?tab=General");
  await go(page, "settings?tab=Account");
  await page.getByLabel("Account or backup password").fill(password);
  await page.getByLabel("Backup file").setInputFiles({
    name: "test.gdqbackup",
    mimeType: "application/octet-stream",
    buffer: Buffer.from(backup),
  });
  await page.getByRole("button", { name: "Restore from backup" }).click();
  await expect(page.getByText("Progress restored.")).toBeVisible();
}
async function shows(page, wanted) {
  await go(page, "settings?tab=About");
  await expect(
    page.getByText(new RegExp("Version " + wanted.replaceAll(".", "\\."))),
  ).toBeVisible();
}
const blue = (page) =>
  expect(page.locator("html")).toHaveCSS("background-color", "rgb(19, 35, 58)");

let running;
try {
  execFileSync(older, ["/S"]);
  running = await start();
  let { page } = running;
  const skip = page.getByRole("button", { name: "Skip guide" });
  await skip.click({ timeout: 8000 }).catch(() => undefined);
  await shows(page, version(older));
  const person = () => ({
    email: "t-" + randomUUID().slice(0, 8),
    password: "T1-" + randomUUID(),
  });
  const admin = { name: "admin", ...person() };
  const learner = { name: "learner", ...person() };
  await account(page, "setupAdmin", admin);
  await account(page, "signout");
  learner.id = (await account(page, "signup", learner)).user.id;
  await page.reload();
  await skip.click({ timeout: 4000 }).catch(() => undefined);

  await go(page, "settings?tab=Appearance");
  await page.getByRole("button", { name: "Ocean Blue", exact: true }).click();
  await blue(page);
  // Before a check is passed: 0.9.5 to 0.9.12 save nothing after that.
  await wait(1500);
  const before = Object.keys(await snapshot(page, learner.id));
  expect(before).toContain("app-preferences");
  const oldBackup = await makeBackup(page, learner);
  await go(page, "chapters");
  await page
    .getByRole("link", { name: /Start chapter/ })
    .first()
    .click();
  await page.getByRole("button", { name: "I've done it" }).click();
  await page.getByLabel("Read input, update, draw").check();
  await page.getByLabel("Inspector ▸ Add Component ▸ your script").check();
  await page.getByRole("button", { name: "Check answers" }).click();
  await expect(page.getByText(/Section complete!/)).toBeVisible();
  const section = new URL(page.url()).hash.slice(2);
  // The content that this version downloads from the internet.
  await go(page, "settings?tab=About&updates=1");
  await page.getByRole("button", { name: /^Update content to/ }).click();
  await expect(page.getByText("Content updated.")).toBeVisible({
    // Versions before 0.9.13 download the files one by one.
    timeout: 400_000,
  });
  await wait(1500);
  await page.screenshot({ path: join(shots, "before.png") });
  await stop(running);
  log(version(older) + ": made an account, a theme, progress and a backup");

  execFileSync(newer, ["/S"]);
  running = await start();
  page = running.page;
  await shows(page, version(newer));
  expect((await account(page, "session")).id).toBe(learner.id);
  await blue(page);
  await go(page, section);
  await expect(page.getByText("Complete ✓")).toBeVisible();
  await page.screenshot({ path: join(shots, "after.png") });
  // What the older version could only keep beside its database is saved now.
  await expect
    .poll(async () => Object.keys(await snapshot(page, learner.id)))
    .toEqual(
      expect.arrayContaining([...before, "learning-results", "guest-rewards"]),
    );
  const newBackup = await makeBackup(page, learner);
  log(version(newer) + ": still signed in, theme and progress are kept");
  await go(page, "paths/game-audio-basics");
  await expect(
    page.getByRole("heading", { level: 1, name: "Game Audio Basics" }),
  ).toBeVisible();
  const audio = page.locator('a[href*="lesson/game-audio-basics"]');
  await expect.poll(() => audio.count()).toBeGreaterThan(4);
  log("the older online content does not hide the new lessons");

  await account(page, "signout");
  const second = { name: "second", ...person() };
  await account(page, "signup", second);
  await go(page, section);
  await expect(page.getByText("Complete ✓")).toHaveCount(0);
  page.on("dialog", (dialog) => dialog.accept());
  await restore(page, oldBackup, learner.password);
  await blue(page);
  log("a backup made with " + version(older) + " was restored");
  await restore(page, newBackup, learner.password);
  await go(page, section);
  await expect(page.getByText("Complete ✓")).toBeVisible();
  log("a new backup brings the passed checks back");
  await stop(running);
  running = undefined;
  log("PASS");
} catch (error) {
  await running?.page
    .screenshot({ path: join(shots, "failed.png") })
    .catch(() => undefined);
  throw error;
} finally {
  running?.app.kill();
  await wait(1500);
  const uninstall = join(installed, "uninstall.exe");
  if (existsSync(uninstall)) execFileSync(uninstall, ["/S"]);
  for (let i = 0; i < 20 && existsSync(exe); i++) await wait(500);
  for (const folder of [installed, ...data])
    rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
}
