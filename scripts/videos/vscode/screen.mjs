// Works the real VS Code over its test port, and keeps what it shows.
// VS Code hands over its own picture, so nothing else of this computer can be
// in it, and the computer can be used meanwhile.
import { execFileSync, spawn } from "node:child_process";
import * as fs from "node:fs";
import { chromium } from "@playwright/test";
import { film as joinFilm } from "../film.mjs";

// The window is laid out for 1280 x 720 and drawn 1.5 times as big: 1080p.
const size = { width: 1280, height: 720 };
const scale = 1.5;
const sleep = (seconds) =>
  new Promise((done) => setTimeout(done, Math.max(0, seconds) * 1000));
const now = () => Date.now() / 1000;

/** The mouse, the yellow ring and the pressed keys. They are drawn by us. */
function marks([x, y]) {
  if (document.getElementById("rec-mouse")) return;
  const layer = (id, style) => {
    const box = document.createElement("div");
    box.id = id;
    Object.assign(box.style, {
      position: "fixed",
      pointerEvents: "none",
      zIndex: "2147483647",
      ...style,
    });
    document.documentElement.append(box);
    return box;
  };
  layer("rec-ring", {
    border: "3px solid #ffd54a",
    borderRadius: "6px",
    boxSizing: "border-box",
    opacity: "0",
    transition: "opacity .2s",
  });
  layer("rec-keys", {
    bottom: "46px",
    left: "50%",
    transform: "translateX(-50%)",
    padding: "8px 18px",
    borderRadius: "10px",
    background: "#ffd54a",
    color: "#111",
    font: "700 22px Segoe UI, sans-serif",
    opacity: "0",
    transition: "opacity .15s",
  });
  const mouse = layer("rec-mouse", { left: x + "px", top: y + "px" });
  const space = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(space, "svg");
  svg.setAttribute("width", "20");
  svg.setAttribute("height", "28");
  const arrow = document.createElementNS(space, "path");
  arrow.setAttribute("d", "M1 1v21l5.3-4.6 3.4 8 3.3-1.4-3.4-7.8H17z");
  arrow.setAttribute("fill", "#fff");
  arrow.setAttribute("stroke", "#111");
  arrow.setAttribute("stroke-width", "1.6");
  svg.append(arrow);
  mouse.append(svg);
}

const exact = (name) => new RegExp(`^${name.replace(/[.()]/g, "\\$&")}$`);
/** Runs in VS Code: the box around the text of some lines of the script. */
function findLines([first, last]) {
  const editors = [...document.querySelectorAll(".monaco-editor")].filter(
    (item) =>
      item.getBoundingClientRect().width > 0 &&
      item.querySelector(".line-numbers"),
  );
  const editor =
    editors.find((item) => item.classList.contains("focused")) ??
    editors.at(-1);
  if (!editor) return;
  const numbers = [...editor.querySelectorAll(".line-numbers")];
  const [a, b] = [first, last].map((n) =>
    numbers
      .find((item) => item.textContent.trim() === String(n))
      ?.getBoundingClientRect(),
  );
  const { x, y, width, height } = editor.getBoundingClientRect();
  // With word wrap, a long line needs several rows, up to the next number.
  const next = numbers.find(
    (item) => item.textContent.trim() === `${last + 1}`,
  );
  const end = next ? next.getBoundingClientRect().top : b?.bottom;
  // Lines that scrolled out of the picture can still be there.
  if (!a || !b || a.top < y || end > y + height) {
    const seen = numbers
      .filter((item) => item.getBoundingClientRect().top >= y)
      .map((item) => Number(item.textContent));
    // Large steps when the line is far away, small ones when it is near.
    const up = Math.min(...seen) - first;
    const down = last - Math.max(...seen);
    const step = Math.min(330, Math.max(66, Math.max(up, down) * 11));
    return {
      x: x + width / 2,
      y: y + height / 2,
      turn: up > 0 ? -step : step,
    };
  }
  const texts = [...editor.querySelectorAll(".view-line > span")];
  const inside = texts.filter((item) => {
    const { top, height } = item.parentElement.getBoundingClientRect();
    return top + height / 2 > a.top && top + height / 2 < end;
  });
  const start = editor
    .querySelector(".view-lines")
    .getBoundingClientRect().left;
  // Long lines can push the text to the left, behind the numbers.
  const seen = editor
    .querySelector(".editor-scrollable")
    .getBoundingClientRect();
  const left = Math.max(start, seen.left);
  const right = Math.max(
    left + 60,
    ...inside.map((item) => item.getBoundingClientRect().right),
  );
  const long = texts.find((item) => item.textContent.length > 3);
  const letter = long
    ? long.getBoundingClientRect().width / long.textContent.length
    : 9;
  const shown = Math.min(right, seen.right) - left;
  return [left, a.top, shown, end - a.top, letter, start];
}

export async function openCode({
  port,
  home,
  folder,
  env,
  out,
  record,
  before,
  welcome,
}) {
  const code =
    process.env.LOCALAPPDATA + "/Programs/Microsoft VS Code/Code.exe";
  const child = spawn(
    code,
    [
      ...(folder ? [folder] : []),
      ...["--user-data-dir", home + "/data", "--extensions-dir", home + "/ext"],
      ...["--remote-debugging-port=" + port, "--disable-updates"],
      "--skip-release-notes",
      ...(welcome ? [] : ["--skip-welcome"]),
      // Keeps drawing while other windows lie on top.
      "--disable-backgrounding-occluded-windows",
      "--disable-renderer-backgrounding",
      "--disable-background-timer-throttling",
      "--disable-features=CalculateNativeWinOcclusion",
      "--force-device-scale-factor=1",
    ],
    { env, stdio: "ignore" },
  );
  let browser;
  for (let i = 0; i < 80 && !browser; i++) {
    browser = await chromium
      .connectOverCDP("http://127.0.0.1:" + port, { timeout: 1500 })
      .catch(() => undefined);
    if (browser && !browser.contexts()[0]?.pages().length) {
      await browser.close();
      browser = undefined;
    }
    if (!browser) await sleep(0.5);
  }
  if (!browser) throw Error("VS Code did not open");
  const context = browser.contexts()[0];
  const page = context.pages()[0];
  await page.waitForSelector(".monaco-workbench");
  await page.evaluate(() => {
    window.moveTo(0, 0);
    window.resizeTo(1300, 740);
  });
  const main = await context.newCDPSession(page);
  const shown = {
    ...size,
    deviceScaleFactor: scale,
    mobile: false,
  };
  await main.send("Emulation.setDeviceMetricsOverride", shown);
  let at = [700, 400];
  await sleep(3);
  await page.evaluate(marks, at);

  // ---- The camera: every new picture of the window, with its time. ----
  const films = [];
  const film = async (session, name) => {
    const frames = [];
    fs.mkdirSync(`${out}-frames`, { recursive: true });
    session.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
      session.send("Page.screencastFrameAck", { sessionId }).catch(() => 0);
      const file = `${out}-frames/${name}-${frames.length}.jpg`;
      fs.writeFileSync(file, Buffer.from(data, "base64"));
      frames.push({ t: metadata.timestamp, file });
    });
    await session.send("Page.startScreencast", {
      format: "jpeg",
      quality: 95,
      everyNthFrame: 1,
      maxWidth: size.width * scale,
      maxHeight: size.height * scale,
    });
    return frames;
  };
  // A page in VS Code's own browser is a window of its own on top.
  let web;
  let site;
  const spots = [];
  const look = () =>
    page.evaluate(() => {
      const box = [...document.querySelectorAll(".browser-container")]
        .map((item) => item.getBoundingClientRect())
        .find((item) => item.width > 50);
      if (!box) return;
      // VS Code hides the page while a menu or a question lies on it.
      const covered = [...Array(80).keys()].some((i) => {
        const top = document.elementFromPoint(
          box.x + (box.width * ((i % 10) + 0.5)) / 10,
          box.y + (box.height * (Math.floor(i / 10) + 0.5)) / 8,
        );
        return top && !top.closest(".browser-container, .browser-root");
      });
      const [mouse, ring, keys] = ["mouse", "ring", "keys"].map((name) => {
        const item = document.getElementById("rec-" + name);
        const { x, y, width, height } = item.getBoundingClientRect();
        return {
          left: x - box.x + "px",
          top: y - box.y + "px",
          ...(name === "ring"
            ? { width: width + "px", height: height + "px" }
            : {}),
          opacity: item.style.opacity,
          text: name === "keys" ? item.textContent : undefined,
        };
      });
      return {
        covered,
        place: [box.x, box.y, box.width, box.height].map(Math.round),
        marks: { mouse, ring, keys },
      };
    });
  /** Our marks lie below that page, so they are drawn in it too. */
  const copy = (all) => {
    for (const [name, { text, ...style }] of Object.entries(all)) {
      const item = document.getElementById("rec-" + name);
      if (text !== undefined) item.textContent = text;
      Object.assign(item.style, style, { bottom: "", transform: "" });
    }
  };
  const soon = (promise) =>
    Promise.race([promise, sleep(0.4)]).catch(() => undefined);
  const known = new Map();
  /** With several pages, the one whose address VS Code shows is in front. */
  const front = async (pages) => {
    if (pages.length < 2) return pages[0];
    const shown = await page
      .evaluate(() =>
        [...document.querySelectorAll(".browser-root")]
          .filter((item) => item.getBoundingClientRect().width > 50)
          .flatMap((item) => [
            item.innerText,
            ...[...item.querySelectorAll("input")].map(({ value }) => value),
          ])
          .join("\n"),
      )
      .catch(() => "");
    return (
      pages.find((item) => shown.includes(item.url().split("/").at(-1))) ??
      pages.find((item) => item === web?.page) ??
      pages[0]
    );
  };
  const watch = async () => {
    while (!v.closed) {
      if (site) {
        await sleep(0.05);
        continue;
      }
      const pages = context.pages().filter((item) => item !== page);
      const target = await front(
        pages.filter((item) => /^(file|http)/.test(item.url())),
      );
      if (known.has(target)) web = known.get(target);
      else if (target) {
        const session = await context.newCDPSession(target).catch(() => 0);
        if (session) {
          web = { page: target, session };
          known.set(target, web);
          const current = web;
          target.on("load", () => (current.marks = ""));
          web.name = "web" + films.length;
          if (record) {
            web.frames = await film(session, web.name);
            films.push(web);
          }
        }
      }
      if (web?.page.isClosed()) web = undefined;
      const view = web && (await look().catch(() => undefined));
      const place = view?.place;
      // A game that stands still for the debugger does not answer.
      const seen =
        place &&
        !view.covered &&
        (await soon(
          web.page.evaluate(() => document.visibilityState === "visible"),
        ));
      if (seen && JSON.stringify(view.marks) !== web.marks) {
        await soon(
          web.page
            .evaluate(marks, [-99, -99])
            .then(() => web.page.evaluate(copy, view.marks)),
        );
        web.marks = JSON.stringify(view.marks);
      }
      const key = seen ? JSON.stringify([web.name, place]) : "";
      if (spots.at(-1)?.key !== key) {
        spots.push({ key, t: now(), film: web, place });
        if (seen)
          await web.session
            .send("Emulation.setDeviceMetricsOverride", {
              width: place[2],
              height: place[3],
              deviceScaleFactor: scale,
              mobile: false,
            })
            .catch(() => 0);
      }
      await sleep(0.03);
    }
  };

  // ---- What a lesson can do ----
  const gameKeys = {
    ArrowLeft: { key: "ArrowLeft", windowsVirtualKeyCode: 37 },
    ArrowRight: { key: "ArrowRight", windowsVirtualKeyCode: 39 },
    Space: { key: " ", windowsVirtualKeyCode: 32 },
  };
  const keyNames = {
    Control: "Ctrl",
    ArrowUp: "↑",
    ArrowDown: "↓",
    ArrowLeft: "←",
    ArrowRight: "→",
    Backquote: "`",
    Period: ".",
    Comma: ",",
    Slash: "/",
    Escape: "Esc",
  };
  const list = (target) =>
    typeof target === "string" ? page.locator(target) : target;
  let began = now();
  let ready = 0;
  const cues = [];
  const pictures = [];
  let step = 0;
  const v = {
    page,
    closed: false,
    /** When the film began, on the clock of this computer */
    get began() {
      return began;
    },
    get web() {
      return web?.page;
    },
    get at() {
      return at;
    },
    wait: sleep,
    async place(target) {
      if (Array.isArray(target)) return target;
      const item = list(target).filter({ visible: true }).first();
      await item.waitFor({ timeout: 15000 });
      const box = await item.boundingBox();
      return [box.x, box.y, box.width, box.height];
    },
    /** A sentence. The next one waits until this one can be read. */
    async say(en, ar, number) {
      await sleep(ready - (now() - began));
      const t = Math.round((now() - began) * 100) / 100;
      if (number) step = number;
      cues.push({ t, en, ar, step: number });
      if (!record) return v.shot("s" + String(cues.length).padStart(2, "0"));
      ready = t + Math.max(3.4, en.split(" ").length * 0.36);
      await sleep(0.8);
    },
    read: () => sleep(ready - (now() - began)),
    async move([x, y]) {
      const from = at;
      const far = Math.hypot(x - from[0], y - from[1]);
      const time = Math.min(0.9, Math.max(0.25, far / 1000));
      const start = now();
      for (;;) {
        const part = Math.min(1, (now() - start) / time);
        const smooth = (1 - Math.cos(part * Math.PI)) / 2;
        at = [
          from[0] + (x - from[0]) * smooth,
          from[1] + (y - from[1]) * smooth,
        ];
        await page.evaluate(([x, y]) => {
          const mouse = document.getElementById("rec-mouse");
          mouse.style.left = x + "px";
          mouse.style.top = y + "px";
        }, at);
        await page.mouse.move(...at);
        if (part >= 1) return;
        await sleep(0.016);
      }
    },
    async ring(target) {
      const box = target && (await v.place(target));
      await page.evaluate((box) => {
        const ring = document.getElementById("rec-ring");
        if (box) {
          const [x, y, w, h] = box;
          Object.assign(ring.style, {
            left: x - 4 + "px",
            top: y - 4 + "px",
            width: w + 8 + "px",
            height: h + 8 + "px",
          });
        }
        ring.style.opacity = box ? "1" : "0";
      }, box);
    },
    /** Goes to a place and rings it. With a label it becomes a picture. */
    async point(target, label) {
      const box = await v.place(target);
      if (label) {
        await sleep(0.25);
        pictures.push({ step, label, box, t: now() - began });
      }
      const [x, y, w, h] = box;
      // Beside the lines of a script, so the mouse does not cover them.
      await v.move([
        Array.isArray(target) ? x + w + 14 : x + Math.min(w / 2, 90),
        y + h / 2,
      ]);
      await v.ring(target);
    },
    async show(target, label, seconds = 1.6) {
      await v.point(target, label);
      await sleep(seconds);
      await v.ring();
    },
    async click(target, label, options = {}) {
      await v.point(target, label);
      await sleep(0.4);
      await v.ring();
      await page.mouse.click(...at, { delay: 60, ...options });
      await sleep(0.45);
    },
    badge: (text) =>
      page.evaluate((text) => {
        const keys = document.getElementById("rec-keys");
        if (text) keys.textContent = text;
        keys.style.opacity = text ? "1" : "0";
      }, text),
    async keys(name, times = 1) {
      const text = name
        .split("+")
        .map((part) => keyNames[part] ?? part.replace(/^Key|^Digit/, ""))
        .join(" + ");
      await v.badge(text + (times > 1 ? "  × " + times : ""));
      await sleep(0.45);
      for (let i = 0; i < times; i++) {
        await page.keyboard.press(name);
        await sleep(times > 1 ? 0.3 : 0.1);
      }
      await sleep(0.7);
      await v.badge("");
    },
    async type(text, pause = 0.05) {
      for (const letter of text) {
        if (letter === "\n") await page.keyboard.press("Enter");
        else await page.keyboard.insertText(letter);
        await sleep(letter === "\n" ? 0.12 : pause);
      }
      await sleep(0.3);
    },
    /** Adds text all at once, as pasting does. The clipboard is not touched. */
    async paste(text) {
      await v.badge("Ctrl + V");
      await sleep(0.45);
      await page.keyboard.insertText(text);
      await sleep(0.7);
      await v.badge("");
    },
    async menu(...names) {
      const [first, ...rest] = names;
      await v.click(
        // Without a name: the button with the dots.
        first
          ? page.locator(".menubar-menu-button", { hasText: first })
          : page.locator('.menubar-menu-button[aria-label="More"]'),
        undefined,
      );
      for (const [index, name] of rest.entries())
        await v.click(
          page
            .locator(".monaco-menu .action-item", {
              has: page.locator(".action-label", {
                hasText: exact(name),
              }),
            })
            .last(),
          index === rest.length - 1
            ? names.filter(Boolean).join(" ▸ ")
            : undefined,
        );
    },
    async command(text, name = text) {
      await v.keys("Control+Shift+P");
      await v.type(text, 0.04);
      await v.click(
        page
          .locator(".quick-input-list .monaco-list-row", { hasText: name })
          .first(),
        name,
      );
    },
    row: (text) =>
      page
        .locator(".quick-input-list .monaco-list-row", { hasText: text })
        .first(),
    /** An entry of a list by the start of its name. */
    option: (name) =>
      page
        .locator(".quick-input-list .monaco-list-row", {
          hasText: new RegExp(`^\\s*${name}`),
        })
        .first(),
    file: (name) =>
      page.locator(".explorer-folders-view .monaco-list-row", {
        has: page.getByText(name, { exact: true }),
      }),
    tab: (name) => page.locator(`.tab[data-resource-name="${name}"]`),
    side: (name) =>
      page.locator(".activitybar .action-item", {
        has: page.locator(`[aria-label^="${name}"]`),
      }),
    /** Makes a file, or with a folder name a folder, in the Explorer. */
    async make(name, { folder = false, inside } = {}) {
      if (inside) await v.click(v.file(inside));
      const head = page.locator(".explorer-folders-view");
      const [x, y, w] = await v.place(head);
      await v.move([x + w * 0.6, y - 12]);
      const action = folder ? "New Folder..." : "New File...";
      const box = page.locator(".explorer-folders-view input");
      await v.click(page.locator(`[aria-label="${action}"]`), action);
      if (
        !(await box
          .waitFor({ timeout: 1500 })
          .then(() => true)
          .catch(() => false))
      ) {
        // Right after the start VS Code can miss the first press.
        await page.mouse.click(...at);
        await box.waitFor({ timeout: 5000 });
      }
      await v.type(name, 0.07);
      if ((await box.inputValue()) !== name) throw Error("Lost " + name);
      await v.keys("Enter");
      const last = name.split("/").at(-1);
      await (folder ? v.file(last) : v.tab(last)).waitFor({ timeout: 8000 });
      await sleep(0.4);
    },
    async selectLine() {
      // The first press stops at the first letter of the line.
      await page.keyboard.press("Shift+Home");
      await page.keyboard.press("Shift+Home");
      await sleep(0.3);
    },
    /** Writes other text in one line of the open script. */
    async rewrite(line, text) {
      await v.goto(line);
      await v.selectLine();
      await v.type(text, 0.045);
    },
    /** Replaces everything in the open script. */
    async replace(text) {
      await v.keys("Control+A");
      await v.paste(text);
      await page.keyboard.press("Control+Home");
    },
    save: () => v.keys("Control+S"),
    /** An entry of the menu that a right click opened. */
    async choose(name) {
      await v.click(
        page
          .locator(".context-view .action-item", {
            has: page.locator(".action-label", { hasText: exact(name) }),
          })
          .last(),
        name,
      );
    },
    async openGame(name = "index.html") {
      await v.click(v.file(name), name, { button: "right" });
      await v.choose("Open in Integrated Browser");
      await sleep(1);
    },
    async drag(from, to, label) {
      await v.point(from, label);
      await sleep(0.4);
      await v.ring();
      await page.mouse.down();
      const [x, y, w, h] = await v.place(to);
      await v.move([x + Math.min(w / 2, 60), y + h / 2]);
      await sleep(0.6);
      await page.mouse.up();
      await sleep(0.6);
    },
    /** Presses a button of a question, when VS Code asks. */
    async confirm(name) {
      const button = page.locator(".monaco-dialog-box .monaco-button", {
        hasText: name,
      });
      await sleep(0.5);
      if (await button.first().isVisible()) await v.click(button);
    },
    /** Another folder loads the window again. */
    async opened() {
      await sleep(3);
      await page.waitForSelector(".explorer-folders-view");
      await page.evaluate(marks, at);
      await sleep(1);
    },
    /** A web page in a browser, in place of VS Code. */
    async site(url) {
      const other = await chromium.launch();
      const view = await other.newPage({
        viewport: size,
        deviceScaleFactor: scale,
      });
      await view.goto(url);
      await sleep(2);
      await view.evaluate(marks, at);
      const session = await view.context().newCDPSession(view);
      const it = { name: "site", page: view, session };
      if (record) it.frames = await film(session, "site");
      site = { it, other, view };
      const place = [0, 0, size.width, size.height];
      spots.push({ key: "site", t: 0, film: it, place });
      began = now();
      ready = 0;
    },
    /** Marks a link or button of that page. */
    async siteShow(name, label) {
      const { view } = site;
      const target = view
        .getByRole("link", { name })
        .or(view.getByRole("button", { name }))
        .filter({ visible: true })
        .first();
      const { x, y, width, height } = await target.boundingBox();
      const box = [x, y, width, height];
      pictures.push({ step, label, box, t: now() - began });
      const from = at;
      for (let i = 1; i <= 30; i++) {
        at = [
          from[0] + ((x + width / 2 - from[0]) * i) / 30,
          from[1] + ((y + height / 2 - from[1]) * i) / 30,
        ];
        await view.evaluate(([x, y]) => {
          const mouse = document.getElementById("rec-mouse");
          mouse.style.left = x + "px";
          mouse.style.top = y + "px";
        }, at);
        await sleep(0.02);
      }
      await view.evaluate(
        ([x, y, w, h]) =>
          Object.assign(document.getElementById("rec-ring").style, {
            left: x - 4 + "px",
            top: y - 4 + "px",
            width: w + 8 + "px",
            height: h + 8 + "px",
            opacity: "1",
          }),
        box,
      );
    },
    async siteClose() {
      const { other } = site;
      site = undefined;
      spots.push({ key: "", t: now() });
      await other.close();
    },
    /** Plays until some stars are caught, or until the game stops. */
    async catchStars(count = 1, seconds = 12) {
      const end = now() + seconds;
      const read = () =>
        Promise.race([
          web.page
            .evaluate("[star.x, player.x + 30, score]")
            .catch(() => undefined),
          // Nothing answers while the game is paused.
          sleep(1).then(() => undefined),
        ]);
      let held;
      const hold = async (key) => {
        if (held === key) return;
        if (held) await v.key(held, "keyUp");
        if (key) await v.key(key, "rawKeyDown");
        held = key;
      };
      while (now() < end) {
        const state = await read();
        if (!state || state[2] >= count) break;
        const far = state[0] - state[1];
        await hold(
          Math.abs(far) < 12 ? "" : far < 0 ? "ArrowLeft" : "ArrowRight",
        );
        await sleep(0.02);
      }
      if (held) void v.key(held, "keyUp");
    },
    /** Left of a line number, where breakpoints are. */
    async gutter(line) {
      const [, y, , h] = await v.lines(line);
      const x = await page.evaluate(
        () =>
          [...document.querySelectorAll(".editor-instance .monaco-editor")]
            .findLast((item) => item.querySelector(".line-numbers"))
            .getBoundingClientRect().left,
      );
      return [x + 4, y, 20, h];
    },
    /** Presses in the middle of a small place, such as beside a line. */
    async dot(target, label, options) {
      const [x, y, w, h] = target;
      if (label) {
        await sleep(0.25);
        pictures.push({ step, label, box: target, t: now() - began });
      }
      await v.move([x + w / 2, y + h / 2]);
      await v.ring(target);
      await sleep(0.4);
      await v.ring();
      await page.mouse.click(...at, { delay: 60, ...options });
      await sleep(0.45);
    },
    /** Writes a command in the terminal and starts it. */
    async run(text, seconds = 1.2) {
      await v.type(text, 0.06);
      await sleep(0.4);
      await page.keyboard.press("Enter");
      await sleep(seconds);
    },
    /** The menu Terminal hides behind the dots when the window is small. */
    async terminalMenu() {
      await v.menu("", "Terminal", "New Terminal");
      await sleep(2.5);
    },
    /** Opens the values that belong to the whole script. */
    async script() {
      const row = page.locator(".debug-variables .monaco-list-row", {
        hasText: /^Script/,
      });
      if (await row.count()) await v.click(row);
    },
    /** The row of a value under Variables, which may have to come up first. */
    async value(name) {
      const box = await v.place(".debug-variables");
      const row = page.locator(".debug-variables .monaco-list-row", {
        hasText: new RegExp(`^${name} =`),
      });
      await v.move([box[0] + 120, box[1] + box[3] / 2]);
      for (let i = 0; i < 12; i++) {
        const found = (await row.count())
          ? await row.first().boundingBox()
          : undefined;
        if (found && found.y + found.height <= box[1] + box[3]) break;
        await page.mouse.wheel(0, 44);
        await sleep(0.25);
      }
      return row;
    },
    async watchFor(text) {
      const head = page.locator(".pane-header", { hasText: "Watch" });
      await v.point(head, "Watch");
      await v.ring();
      await v.click(head.locator('[aria-label^="Add Expression"]'));
      await v.type(text, 0.1);
      await v.keys("Enter");
    },
    /** Opens the list of repairs and takes one. */
    async quickFix(name) {
      const row = page.locator(".action-widget .monaco-list-row", {
        hasText: name,
      });
      await v.keys("Control+Period");
      for (let i = 0; i < 4 && !(await row.isVisible()); i++) {
        await sleep(0.8);
        if (!(await row.isVisible()))
          await page.keyboard.press("Control+Period");
        await sleep(0.8);
      }
      await v.point(row, name);
      await sleep(0.8);
      await v.ring();
      await page.keyboard.press("Enter");
      await sleep(0.5);
    },
    /** A change that is taken back later is checked while it is there. */
    async check(file, text, save) {
      if (save) await v.save();
      await sleep(0.3);
      const made = fs
        .readFileSync(`${folder || v.project}/${file}`, "utf8")
        .replaceAll("\r\n", "\n");
      if (made !== text) throw Error(`${file} is not as planned:\n${made}`);
    },
    // Source Control
    get message() {
      return page.locator(".scm-view .scm-input .monaco-editor");
    },
    get commit() {
      return page.locator(".scm-view .button-container .monaco-button").first();
    },
    changed: (name) =>
      page.locator(".scm-view .monaco-list-row", {
        has: page.locator(`[aria-label^="${name}"], .label-name`, {
          hasText: name,
        }),
      }),
    /** The name of the branch in the bar at the bottom. */
    get branch() {
      return page.locator('.statusbar-item[id^="status.scm"]').first();
    },
    get terminal() {
      return page.locator(".terminal-wrapper.active .xterm-screen");
    },
    /** The button above the page in VS Code's own browser. */
    get reload() {
      return page.locator('.browser-root [aria-label^="Reload"]');
    },
    /** The place of lines of the open script, counted from 1. */
    async lines(first, last = first) {
      for (let i = 0; i < 40; i++) {
        const box = await page.evaluate(findLines, [first, last]);
        if (Array.isArray(box)) return box;
        // The line is above or below. Turn the wheel over the script.
        if (box?.turn && i > 3) {
          await page.mouse.move(box.x, box.y);
          // One notch is about two lines, no matter how large its number is.
          for (let n = 0; n < Math.abs(box.turn) / 66; n++)
            await page.mouse.wheel(0, Math.sign(box.turn) * 66);
          await sleep(0.35);
        }
        await sleep(0.1);
      }
      throw Error(`Lines ${first} to ${last} are not on the screen`);
    },
    /** Clicks a place in the script. Without a column, the end of the line. */
    async goto(line, column) {
      const [x, y, , h, letter, start] = await v.lines(line);
      const left = column ? start + (column - 1) * letter + 2 : x + 40;
      await v.move([left, y + Math.min(h, 22) / 2]);
      await page.mouse.click(...at);
      if (!column) await page.keyboard.press("End");
      await sleep(0.3);
    },
    shot: (name) =>
      (site?.view ?? page).screenshot({ path: `${out}-${name}.png` }),
    /** Sends a key to the game. */
    key: (key, type) =>
      web.session
        .send("Input.dispatchKeyEvent", {
          type,
          ...(gameKeys[key] ?? {
            key: key.replace("Key", "").toLowerCase(),
            windowsVirtualKeyCode: key.at(-1).charCodeAt(0),
          }),
          code: key,
        })
        .catch(() => 0),
    /** The mouse in the page, without the one on the screen. */
    mouse: (type, spot, down) =>
      web.session.send("Input.dispatchMouseEvent", {
        ...{ type, x: spot[0], y: spot[1], button: "left", clickCount: 1 },
        buttons: down ? 1 : 0,
      }),
    /** The mouse in the game, in pixels of the page. It draws while it is down. */
    async paint(places, label) {
      const [x, y] = await v.place(".browser-container");
      const { mouse } = v;
      const go = async (spot, down) => {
        await v.move([x + spot[0], y + spot[1]]);
        await mouse("mouseMoved", spot, down);
        await sleep(0.15);
      };
      await go(places[0], false);
      if (label)
        pictures.push({
          ...{ step, label, t: now() - began },
          box: [x + places[0][0] - 20, y + places[0][1] - 20, 40, 40],
        });
      await mouse("mousePressed", places[0], true);
      await sleep(0.2);
      for (const spot of places.slice(1)) await go(spot, true);
      await mouse("mouseReleased", places.at(-1), false);
    },
    async play(key, seconds) {
      await v.key(key, "rawKeyDown");
      await sleep(seconds);
      await v.key(key, "keyUp");
    },
    settings: (values) => {
      const file = home + "/data/User/settings.json";
      const all = { ...JSON.parse(fs.readFileSync(file)), ...values };
      fs.writeFileSync(file, JSON.stringify(all, null, 2));
      return sleep(0.6);
    },
  };
  const watching = watch();
  await before?.(v);
  const frames = record ? await film(main, "main") : [];
  // A picture comes only when something changes.
  await page.evaluate(() => {
    document.getElementById("rec-mouse").style.opacity = "0.99";
  });
  await sleep(0.5);
  began = now();

  v.end = async () => {
    await sleep(Math.max(0.8, ready - (now() - began) + 0.5));
    const seconds = Math.round((now() - began) * 100) / 100;
    if (!record) await v.shot("last");
    await v.close();
    if (record) join(seconds);
    return { seconds, cues, pictures };
  };
  v.close = async () => {
    if (v.closed) return;
    v.closed = true;
    await watching;
    if (record) await main.send("Page.stopScreencast").catch(() => 0);
    await browser
      .newBrowserCDPSession()
      .then((session) => session.send("Browser.close"))
      .catch(() => undefined);
    for (let i = 0; i < 100 && child.exitCode === null; i++) await sleep(0.1);
    if (child.exitCode === null)
      execFileSync("taskkill", ["/PID", String(child.pid), "/T", "/F"]);
    await sleep(1);
  };

  /** Puts all pictures behind each other, with the browser on top. */
  function join(seconds) {
    const end = began + seconds;
    const parts = spots.flatMap(({ key, t, film, place }, i) =>
      key
        ? {
            frames: film.frames,
            from: t,
            to: spots[i + 1]?.t ?? end,
            place: place.map((n) => Math.round(n * scale)),
          }
        : [],
    );
    joinFilm({ frames, parts, began, seconds, out });
  }
  return v;
}
