// Plays a finished game outside of Godot, and films it: as a program of Windows, or in a
// browser. rec.gd asks for it with ["outside", "exe" or "web", file, moves]. A move is a key
// and the seconds that it is held, or "wait" and seconds.
import { spawn } from "node:child_process";
import * as fs from "node:fs";
import { createServer } from "node:http";
import { extname, resolve } from "node:path";
import { chromium } from "@playwright/test";
import { build, watch } from "../clickteam/fusion.mjs";
import { helper } from "../unity/windows.mjs";

const sleep = (seconds) =>
  new Promise((done) => setTimeout(done, seconds * 1000));
const tools = process.env.CLICKTEAM_REC ?? "C:/dev/gs-media/clickteam-rec";
/** The numbers of the keys in Windows */
const keys = { Enter: "13:28", Left: "37:331", Right: "39:333", M: "77:50" };
const size = [960, 540];

/** Steers the snowball into the next tree. It sees only what a player sees. */
async function crash(windows, window, pid, area) {
  const eye = watch({ base: tools, pid }, area, {});
  const near = (at, wanted) =>
    eye.color(at)?.every((n, i) => Math.abs(n - wanted[i]) < 14);
  const middle = (all) => all.reduce((sum, n) => sum + n, 0) / all.length;
  try {
    let still = 0;
    let before;
    for (const end = Date.now() + 25_000; Date.now() < end && still < 25;) {
      await sleep(0.03);
      const ball = [];
      for (let x = 20; x < 940; x += 6)
        if (near([x, 130], [255, 255, 255])) ball.push(x);
      let tree;
      for (let y = 176; y < 530 && !tree; y += 8) {
        const row = [];
        for (let x = 20; x < 940; x += 6)
          if (near([x, y], [59, 144, 105]))
            if (!row.length || x - row.at(-1) < 60) row.push(x);
        if (row.length > 1) tree = [middle(row), y];
      }
      if (!ball.length || !tree) continue;
      // After a crash, the hill stands still.
      still = tree.join() === before ? still + 1 : 0;
      before = tree.join();
      const far = tree[0] - middle(ball);
      if (Math.abs(far) > 14)
        await windows.ask(
          ...["hold", window, Math.min(160, (Math.abs(far) / 420) * 1000) | 0],
          keys[far > 0 ? "Right" : "Left"],
        );
    }
  } finally {
    eye.end();
  }
}
async function exe({ project, home, folder }, file, moves) {
  build(tools);
  const windows = helper();
  const front = (await windows.ask("front"))[0];
  const game = spawn(resolve(project, file), ["--audio-driver", "Dummy"], {
    stdio: "ignore",
    env: { ...process.env, APPDATA: home },
  });
  try {
    let place;
    // The window gets its size a moment after it has opened.
    for (let i = 0, same = 0; i < 150 && same < 8; i++) {
      await sleep(0.1);
      const found = (await windows.ask("windows", game.pid))
        .map((line) => line.split("|"))
        .find((item) => item[3] >= size[0]);
      same = found && found.join() === place?.join() ? same + 1 : 0;
      place = found;
      // Behind all other windows of the first screen
      if (found && found[1] !== "100")
        await windows.ask("place", found[0], 100, 100, found[3], found[4]);
    }
    if (!place) throw Error("The game did not open a window");
    if (front) await windows.ask("back", front);
    const [window, x, y, w, h] = place.map(Number);
    // Only what is inside of the window
    const edge = (w - size[0]) / 2;
    const area = [x + edge, y + h - edge - size[1], ...size].map(Math.round);
    const rate = 25;
    const eye = spawn(
      `${tools}/camera.exe`,
      [...area, rate, game.pid].map(String),
      { stdio: ["pipe", "pipe", "pipe"] },
    );
    const part = fs.mkdtempSync(folder + "/part-");
    const film = spawn(
      "ffmpeg",
      [
        ...["-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr0"],
        ...["-s", size.join("x"), "-r", String(rate), "-i", "-"],
        ...["-q:v", "2", part + "/%06d.jpg"],
      ],
      { stdio: ["pipe", "ignore", "inherit"] },
    );
    eye.stdout.pipe(film.stdin);
    const began = await new Promise((done) =>
      eye.stderr.once("data", (data) => done(Number(String(data)) / 1000)),
    );
    for (const [key, seconds] of moves)
      if (key === "wait") await sleep(seconds);
      else if (key === "crash") await crash(windows, window, game.pid, area);
      else await windows.ask("hold", window, seconds * 1000, keys[key]);
    eye.stdin.write("\n");
    await new Promise((done) => film.on("exit", done));
    fs.readdirSync(part).forEach((name, i) =>
      fs.renameSync(
        `${part}/${name}`,
        `${folder}/g-${(began + i / rate).toFixed(3)}.jpg`,
      ),
    );
    fs.rmSync(part, { recursive: true });
  } finally {
    windows.end();
    game.kill();
  }
}
const types = {
  ...{ ".html": "text/html", ".js": "text/javascript", ".png": "image/png" },
  ...{ ".wasm": "application/wasm", ".svg": "image/svg+xml" },
};
async function web({ project, folder }, file, moves) {
  const root = resolve(project, file, "..");
  const server = createServer((ask, answer) => {
    const name = decodeURIComponent(ask.url.split("?")[0]).slice(1);
    const path = resolve(root, name || file.split("/").at(-1));
    if (!path.startsWith(root) || !fs.existsSync(path)) {
      answer.writeHead(404).end();
      return;
    }
    answer.writeHead(200, {
      "Content-Type": types[extname(path)] ?? "application/octet-stream",
    });
    fs.createReadStream(path).pipe(answer);
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const browser = await chromium.launch({ args: ["--mute-audio"] });
  try {
    const page = await browser.newPage({
      viewport: { width: size[0], height: size[1] },
    });
    const problems = [];
    page.on("pageerror", (error) => problems.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    const camera = await page.context().newCDPSession(page);
    camera.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
      fs.writeFileSync(
        `${folder}/g-${metadata.timestamp.toFixed(3)}.jpg`,
        Buffer.from(data, "base64"),
      );
      void camera.send("Page.screencastFrameAck", { sessionId });
    });
    await camera.send("Page.startScreencast", { format: "jpeg", quality: 92 });
    await page.locator("canvas").click({ timeout: 20_000 });
    for (const [key, seconds] of moves) {
      if (key === "wait") {
        await sleep(seconds);
        continue;
      }
      const name = { Left: "ArrowLeft", Right: "ArrowRight" }[key] ?? key;
      await page.keyboard.down(name);
      await sleep(seconds);
      await page.keyboard.up(name);
    }
    await camera.send("Page.stopScreencast");
    if (problems.length) throw Error("In the browser: " + problems.join("\n"));
  } finally {
    await browser.close();
    server.close();
  }
}
/** Waits for the questions of rec.gd until the editor is closed. */
export function play({ project, home, out, film }) {
  const folder = film ? out + "-frames" : out + "-outside";
  let going = true;
  let last = 0;
  const work = (async () => {
    while (going) {
      await sleep(0.1);
      const file = project + "/.rec/outside.json";
      if (!fs.existsSync(file)) continue;
      let ask;
      try {
        ask = JSON.parse(fs.readFileSync(file, "utf8"));
      } catch {
        // It is still being written.
        continue;
      }
      if (ask.n === last) continue;
      last = ask.n;
      fs.mkdirSync(folder, { recursive: true });
      const [kind, name, moves] = ask.op;
      await { exe, web }[kind]({ project, home, folder }, name, moves);
      fs.writeFileSync(project + "/.rec/outside.done", String(ask.n));
    }
  })();
  let failed;
  work.catch((error) => {
    failed = error;
    // The editor does not have to wait any longer.
    fs.writeFileSync(project + "/.rec/outside.done", String(last));
  });
  return {
    async end() {
      going = false;
      await sleep(0.2);
      if (failed) throw failed;
    },
  };
}
