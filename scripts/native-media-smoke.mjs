// Opens a built Windows app, and checks that the lesson files beside it are used.
// Run: node scripts/native-media-smoke.mjs <program.exe> [picture.png]
// Use a test build with an identifier of its own (tests/ai-smoke.tauri.json).
import { spawn } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { chromium } from "@playwright/test";

const [exe, picture] = process.argv.slice(2);
const port = 19293;
const app = spawn(exe, [], {
  stdio: "ignore",
  env: {
    ...process.env,
    WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: "--remote-debugging-port=" + port,
  },
});
let browser;
try {
  for (let i = 0; !browser?.contexts()[0]?.pages().length; i++) {
    if (i > 120) throw Error("The app did not open.");
    await browser?.close();
    browser = await chromium
      .connectOverCDP("http://127.0.0.1:" + port, { timeout: 1500 })
      .catch(() => null);
    await new Promise((done) => setTimeout(done, 500));
  }
  const page = browser.contexts()[0].pages()[0];
  // The first start makes the database, and can be slow.
  await page.locator(".titlebar").waitFor({ timeout: 120_000 });
  await page.evaluate(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
  // On its very first start, the app opens the window for the first account as soon as the
  // database is ready. When this comes after the lesson was opened, open it again.
  const lesson = "#/lesson/level-design-101-1?step=1";
  for (let i = 0; ; i++) {
    await page.evaluate((hash) => (location.hash = hash), lesson);
    try {
      await page.locator(".video-box video").waitFor({ timeout: 30_000 });
      break;
    } catch (error) {
      const now = await page.evaluate(() => location.hash);
      if (i > 2 || now === lesson) throw error;
      console.log("The app went to " + now + ", opening the lesson again");
    }
  }
  const folder = join(dirname(exe), "media", "learning");
  const files = ["tasks", "files", "photo"].flatMap((name) =>
    readdirSync(join(folder, name), { recursive: true })
      .map((file) => `/learning/${name}/${file.replaceAll("\\", "/")}`)
      .filter((file) => /\.\w+$/.test(file)),
  );
  // Every tenth file, by its address in the app.
  const found = await page.evaluate(
    async (files) => {
      const wrong = [];
      for (const [file, bytes] of files) {
        const answer = await fetch(file);
        const { size } = await answer.blob();
        if (!answer.ok || size !== bytes) wrong.push(`${file}: ${size}`);
      }
      const secret = await fetch("/learning/tasks/..%2f..%2f..%2fnothing.txt");
      // Unknown addresses get the page of the app itself.
      const answer = await secret.text();
      const outside = !answer.includes('id="root"') && answer.slice(0, 80);
      const video = document.querySelector(".video-box video");
      video.muted = true;
      await video.play();
      const from = performance.now();
      while (video.currentTime < 1 && performance.now() - from < 15_000)
        await new Promise((done) => setTimeout(done, 100));
      const started = video.currentTime;
      video.currentTime = video.duration - 5;
      await new Promise((done) => (video.onseeked = done));
      const images = [...document.querySelectorAll("main .task-section img")];
      for (const image of images) image.loading = "eager";
      await Promise.all(images.map((image) => image.decode().catch(() => 0)));
      return {
        ...{ wrong, outside, started, at: video.currentTime },
        ...{ length: video.duration, images: images.length },
        empty: images.filter((image) => !image.naturalWidth).length,
      };
    },
    files
      .filter((_, index) => index % 10 === 0)
      .map((file) => [file, statSync(join(dirname(exe), "media", file)).size]),
  );
  if (picture) await page.screenshot({ path: picture });
  console.log(files.length + " files beside the program", found);
  if (
    found.wrong.length ||
    found.empty ||
    !found.images ||
    found.started < 1 ||
    found.at < found.length - 6 ||
    found.outside
  )
    throw Error("Some lesson files are missing.");
  console.log("PASS");
} catch (error) {
  // Shows what was on the screen.
  const page = browser?.contexts()[0]?.pages()[0];
  if (picture) await page?.screenshot({ path: picture }).catch(() => {});
  throw error;
} finally {
  await browser?.close();
  app.kill();
}
