// Films tasks in the Game Planner of this app, in a browser without a window.
//
//   pnpm build
//   node scripts/videos/planner/record.mjs [--try] <course>-<lesson>-s<n> …
//
// It starts a preview of the build by itself. Nothing is saved anywhere but in the
// browser that it closes in the end. The finished diagram is saved with the button of
// the app, and becomes the start of the next task and a file to download.
// --try works through the steps without filming.
import { chromium } from "@playwright/test";
import { preview } from "vite";
import fs from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { film } from "../film.mjs";
import { finish } from "../finish.mjs";
import { fillSteps, photos } from "../pictures.mjs";

const here = import.meta.dirname;
const base = process.env.PLANNER_REC ?? "C:/dev/gs-media/planner-rec";
const plans = resolve("scripts/learning-content/plans");
const trying = process.argv.includes("--try");
const ids = process.argv.slice(2).filter((id) => !id.startsWith("--"));
/** The video has 1920 by 1080 points, and the pictures count in 1280 by 720. */
const size = { width: 1280, height: 720 };
fs.mkdirSync(base + "/out", { recursive: true });

const server = await preview({
  configLoader: "native",
  preview: { host: "127.0.0.1", port: 1433, strictPort: true },
});
const browser = await chromium.launch();

/** The pointer, and a ring around what is used next. */
const drawn = () =>
  addEventListener("DOMContentLoaded", () => {
    const style = document.createElement("style");
    style.textContent = `
      #cursor,#ring{position:fixed;top:0;left:0;z-index:99999;pointer-events:none}
      #cursor{width:26px;height:26px;filter:drop-shadow(0 1px 2px #0008)}
      #cursor.down{filter:drop-shadow(0 0 7px #ffd54a) drop-shadow(0 0 7px #ffd54a)}
      #ring{border:3px solid #ffd54a;border-radius:8px;opacity:0;transition:opacity .2s}`;
    document.head.append(style);
    const cursor = document.createElement("div");
    cursor.id = "cursor";
    cursor.innerHTML =
      '<svg viewBox="0 0 26 26"><path d="M3 2v19l5-4.5 3.4 7.5 3.4-1.5-3.4-7.3H18z" fill="#fff" stroke="#111" stroke-width="1.5"/></svg>';
    const ring = document.createElement("div");
    ring.id = "ring";
    document.body.append(ring, cursor);
    const follow = (event) => {
      cursor.style.transform = `translate(${event.clientX - 3}px,${event.clientY - 2}px)`;
    };
    // While something is dragged onto the paper, the browser sends only this one.
    for (const kind of ["pointermove", "dragover"])
      addEventListener(kind, follow, true);
    addEventListener("pointerdown", () => cursor.classList.add("down"), true);
    for (const kind of ["pointerup", "dragend"])
      addEventListener(
        kind,
        () => setTimeout(() => cursor.classList.remove("down"), 250),
        true,
      );
  });

const split = (id) => /^(.+?)-(\d+-s\d)$/.exec(id);
const lessonsOf = async (course) =>
  (await import(pathToFileURL(resolve(here, `lessons/${course}.mjs`)))).default;

async function record(id) {
  const [, course, task] = split(id);
  const lesson = (await lessonsOf(course))[task];
  const out = `${base}/out/${id}`;
  for (const file of fs.readdirSync(base + "/out"))
    if (file.startsWith(id + ".") || file.startsWith(id + "-"))
      fs.rmSync(`${base}/out/${file}`, { recursive: true });
  const context = await browser.newContext({
    viewport: size,
    deviceScaleFactor: trying ? 1 : 1.5,
    colorScheme: "dark",
  });
  await context.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
  await context.addInitScript(drawn);
  const page = await context.newPage();
  const problems = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await page.goto("http://127.0.0.1:1433/#/planner?tab=editor");
  const paper = page.locator(".plan-paper");
  await paper.waitFor();
  await page.waitForTimeout(1500);

  const button = (name) =>
    page.getByRole("button", { name, exact: true }).filter({ visible: true });
  const part = (text) =>
    page
      .locator(".react-flow__node")
      .filter({ visible: true })
      .and(page.locator(`[aria-label$=": ${text.replaceAll('"', '\\"')}"]`));
  const field = (name) =>
    // The name of a label ends with what is written in its field.
    page
      .locator("label", { hasText: new RegExp("^\\s*" + name) })
      .locator("input, textarea, select")
      .filter({ visible: true });
  const line = (from, to) =>
    page.locator(`[aria-label="Line from ${from} to ${to}"]`);
  const openFile = async (file) => {
    await page.locator('.plan-files input[type="file"]').setInputFiles(file);
    await page.getByText(/^Opened “/).waitFor();
  };
  if (lesson.start) {
    await openFile(`${plans}/${lesson.start}.drawio`);
    await page.waitForTimeout(400);
  }
  if (lesson.path) {
    await page.goto("http://127.0.0.1:1433/#/planner?tab=" + lesson.path);
    await page.waitForTimeout(800);
  }
  await page.evaluate(
    (top) => scrollTo(0, top),
    lesson.top ?? (lesson.path ? 0 : 175),
  );
  let at = [600, 420];
  await page.mouse.move(...at);
  await page.waitForTimeout(400);

  const folder = out + "-frames";
  const frames = [];
  let cdp;
  if (!trying) {
    fs.mkdirSync(folder);
    cdp = await context.newCDPSession(page);
    cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
      const file = `${folder}/${String(frames.length).padStart(5, "0")}.jpg`;
      fs.writeFileSync(file, Buffer.from(data, "base64"));
      frames.push({ t: metadata.timestamp, file });
      void cdp.send("Page.screencastFrameAck", { sessionId });
    });
    await cdp.send("Page.startScreencast", { format: "jpeg", quality: 95 });
    while (!frames.length) await page.waitForTimeout(20);
  }
  const began = Date.now() / 1000;
  const now = () => Date.now() / 1000 - began;
  const times = [];
  const pictures = [];
  let step = 0;
  let ready = 0;
  const rest = (ms) => page.waitForTimeout(trying ? Math.min(ms, 60) : ms);

  const go = async (x, y) => {
    const far = Math.hypot(x - at[0], y - at[1]);
    const steps = trying ? 4 : Math.round(Math.min(26, Math.max(10, far / 22)));
    const [fromX, fromY] = at;
    for (let i = 1; i <= steps; i++) {
      const share = (1 - Math.cos((i / steps) * Math.PI)) / 2;
      await page.mouse.move(
        fromX + (x - fromX) * share,
        fromY + (y - fromY) * share,
      );
      await rest(16);
    }
    at = [x, y];
  };
  const scroll = async (down) => {
    const top = await page.evaluate(() => scrollY);
    for (let i = 1; i <= 20; i++) {
      const share = (1 - Math.cos((i / 20) * Math.PI)) / 2;
      await page.evaluate(
        (y) => scrollTo({ top: y, behavior: "instant" }),
        top + down * share,
      );
      await rest(16);
    }
    await rest(250);
  };
  /** The box of something, after everything around it moved so that it can be seen. */
  const seen = async (target) => {
    await target.waitFor({ timeout: 5000 });
    let box = await target.boundingBox();
    const inside = await target.evaluate(
      (element) => !!element.closest(".plan-inspector"),
    );
    if (inside) {
      // The panel beside the paper has a scroll bar of its own.
      const moved = await target.evaluate((element) => {
        const panel = element.closest(".plan-inspector");
        const [a, b] = [element, panel].map((e) => e.getBoundingClientRect());
        const over = b.top + 30 - a.top;
        const under = a.bottom + 16 - Math.min(innerHeight, b.bottom);
        const by = over > 0 ? -over : Math.max(0, under);
        panel.scrollBy({ top: by, behavior: "smooth" });
        return Math.abs(by);
      });
      if (moved) await page.waitForTimeout(350);
      box = await target.boundingBox();
    }
    if (box.y + box.height > 700) await scroll(box.y + box.height - 640);
    else if (box.y < 60) await scroll(box.y - 140);
    box = await target.boundingBox();
    if (box.y + box.height / 2 > 715 || box.y + box.height / 2 < 48)
      throw Error(`${id}: ${target} cannot be seen`);
    return box;
  };
  const middle = ({ x, y, width, height }) => [x + width / 2, y + height / 2];
  const mark = (box, label) =>
    pictures.push({
      step,
      label,
      t: now(),
      box: [box.x - 3, box.y - 3, box.width + 6, box.height + 6],
    });
  const ring = async (box, ms = 450) => {
    await page.evaluate(({ x, y, width, height }) => {
      const { style } = document.querySelector("#ring");
      style.transform = `translate(${x - 6}px,${y - 6}px)`;
      style.width = width + 6 + "px";
      style.height = height + 6 + "px";
      style.opacity = 1;
    }, box);
    await rest(ms);
    await page.evaluate(() => {
      document.querySelector("#ring").style.opacity = 0;
    });
  };
  const press = async () => {
    await page.mouse.down();
    await rest(110);
    await page.mouse.up();
  };
  const click = async (target, label) => {
    const box = await seen(target);
    if (label) {
      await rest(150);
      mark(box, label);
    }
    await go(...middle(box));
    await ring(box, 300);
    await press();
    await rest(250);
  };
  const write = async (target, text, label) => {
    await click(target, label);
    await page.keyboard.press("Control+A");
    await page.keyboard.type(text, { delay: trying ? 0 : 26 });
    await page.waitForTimeout(60);
    if ((await target.inputValue()) !== text)
      throw Error(`${id}: “${text}” was not written`);
    await rest(200);
  };
  /** A place of the diagram on the screen. */
  const onPaper = async (x, y) =>
    page.evaluate(
      ([x, y]) => {
        const view = document
          .querySelector(".plan-paper .react-flow__viewport")
          .getBoundingClientRect();
        const { a } = new DOMMatrix(
          getComputedStyle(
            document.querySelector(".plan-paper .react-flow__viewport"),
          ).transform,
        );
        return [view.x + x * a, view.y + y * a];
      },
      [x, y],
    );
  const paperSeen = async () => {
    const box = await paper.boundingBox();
    if (box.y < 60 || box.y > 200) await scroll(box.y - 170);
  };
  const shapes = {
    Step: [170, 56],
    "Start or end": [170, 52],
    Question: [180, 100],
    Data: [150, 76],
    "Input or screen": [170, 56],
    Service: [170, 60],
    Note: [190, 60],
    Heading: [190, 34],
  };
  const acts = {
    /** Shows a subtitle, but only after the one before it can be read. */
    async say(text, _ar, number) {
      await rest(Math.max(0, (ready - now()) * 1000));
      if (number) step = number;
      times.push(Math.round(now() * 100) / 100);
      if (trying) return;
      ready = now() + Math.max(3.4, text.split(" ").length * 0.36);
      await rest(700);
    },
    wait: (seconds) => rest(seconds * 1000),
    read: () => rest(Math.max(0, (ready - now()) * 1000)),
    scroll,
    async show(name, label) {
      const target = (await part(name).count()) ? part(name) : button(name);
      const box = await seen(target.first());
      await go(box.x - 12, box.y + box.height / 2);
      if (label) mark(box, label);
      await ring(box, 1200);
    },
    /** Shows something with a heading or a text. */
    async look(text, label) {
      const target = page.getByText(text, { exact: true }).filter({
        visible: true,
      });
      const box = await seen(target.first());
      if (label) mark(box, label);
      await go(box.x + Math.min(box.width, 300) + 12, box.y + box.height / 2);
      await ring(box, 1200);
    },
    press: (name, label) => click(button(name).first(), label),
    async name(text, label) {
      await write(field("Name of the diagram"), text, label);
    },
    fill: (name, text, label) => write(field(name), text, label),
    /** Drags a new part onto the paper, and writes its text. */
    async put(shape, text, x, y, label) {
      await paperSeen();
      const count = await page.locator(".react-flow__node").count();
      const from = await seen(button(shape));
      if (label) mark(from, label);
      await go(...middle(from));
      const [w, h] = shapes[shape];
      const to = await onPaper(x + w / 2, y + h / 2);
      await page.mouse.down();
      await go(...to);
      await rest(80);
      await page.mouse.up();
      await rest(250);
      if ((await page.locator(".react-flow__node").count()) !== count + 1)
        throw Error(`${id}: “${text}” did not land on the paper`);
      if (text !== shape) await write(field("Text"), text);
    },
    async choose(text, label) {
      await paperSeen();
      const box = await seen(part(text));
      if (label) mark(box, label);
      await go(...middle(box));
      await press();
      await rest(300);
    },
    /** Pulls a line from the edge of a part to another part. */
    async link(from, to, side = "right", label) {
      await paperSeen();
      const start = await seen(part(from));
      const dot = part(from).locator(".react-flow__handle-" + side);
      if (label) mark(start, label);
      await go(...middle(start));
      await go(...middle(await dot.boundingBox()));
      await page.mouse.down();
      // The nearest dot of the other part takes the line.
      const nearest = async ([x, y]) => {
        const all = [];
        for (const place of ["left", "right", "top", "bottom"])
          all.push(
            middle(
              await part(to)
                .locator(".react-flow__handle-" + place)
                .boundingBox(),
            ),
          );
        const far = ([a, b]) => Math.hypot(a - x, b - y);
        return all.sort((a, b) => far(a) - far(b))[0];
      };
      const end = await nearest(at);
      await go(...end);
      // The page can move a little during the way.
      const now = await nearest(end);
      if (Math.hypot(now[0] - end[0], now[1] - end[1]) > 3) {
        console.log(id, "the page moved", end, now);
        await go(...now);
      }
      await rest(120);
      await page.mouse.up();
      // A straight line has no height, so for the browser it is never visible.
      await line(from, to).waitFor({ state: "attached", timeout: 3000 });
      await rest(250);
    },
    line: (text, label) => write(field("Text on the line"), text, label),
    dash: (label) =>
      click(field("Dashed line, for a weak or later connection"), label),
    check: (name, label) => click(field(name), label),
    /** Opens a list that is folded together. */
    unfold: (text, label) =>
      click(page.locator("summary", { hasText: text }).first(), label),
    done: (label) => click(field("This part is finished in my game"), label),
    color: (name, label) => click(button(name), label),
    about: (text, label) => write(field("Explanation"), text, label),
    async move(text, x, y, label) {
      await paperSeen();
      const box = await seen(part(text));
      if (label) mark(box, label);
      await go(...middle(box));
      const [left, top] = await onPaper(x, y);
      await page.mouse.down();
      // A part follows the mouse only after its first small way.
      at = [at[0] + 2, at[1] + 1];
      await page.mouse.move(...at);
      await go(left + box.width / 2, top + box.height / 2);
      await page.waitForTimeout(120);
      await page.mouse.up();
      await rest(300);
      const after = await part(text).boundingBox();
      if (Math.abs(after.x - left) > 12 || Math.abs(after.y - top) > 12)
        throw Error(
          `${id}: “${text}” is at ${after.x}, ${after.y} and not ${left}, ${top}`,
        );
    },
    async wish(text, label) {
      await write(field("Change the diagram with words"), text, label);
      await click(button("Change it"));
      await rest(500);
    },
    async pick(name, option, label) {
      const target = field(name);
      const box = await seen(target);
      if (label) mark(box, label);
      await go(...middle(box));
      await ring(box, 500);
      await target.selectOption({ label: option });
      await rest(400);
    },
    /** Saves with a button of the app, and keeps the file. */
    async save(name, file, label) {
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        click(button(name), label),
      ]);
      fs.mkdirSync(plans, { recursive: true });
      await download.saveAs(`${plans}/${file}`);
      await rest(400);
    },
    async open(file, label) {
      const box = await seen(field("Open a draw.io file"));
      if (label) mark(box, label);
      await go(...middle(box));
      await ring(box, 700);
      await openFile(`${plans}/${file}`);
      await rest(500);
    },
    /** Shows the whole diagram. */
    async fit(label) {
      await paperSeen();
      await click(
        page.locator(".plan-paper .react-flow__controls-fitview"),
        label,
      );
    },
    top: async (y) => scroll(y - (await page.evaluate(() => scrollY))),
  };
  try {
    for (const [what, ...rest] of lesson.steps) await acts[what](...rest);
  } catch (error) {
    await page.screenshot({ path: out + "-fail.png" });
    throw error;
  }
  await rest(Math.max(1200, (ready - now()) * 1000 + 400));
  const seconds = Math.round(now() * 100) / 100;
  if (cdp) await cdp.send("Page.stopScreencast");
  await page.screenshot({ path: out + "-last.png" });
  // The result, for the next task and for the learners.
  if (lesson.gives !== false) {
    if (!(await button("Save as .drawio").count()))
      await button("Editor").click();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      button("Save as .drawio").click(),
    ]);
    await download.saveAs(`${plans}/${task}.drawio`);
    const text = fs.readFileSync(`${plans}/${task}.drawio`, "utf8");
    for (const wanted of lesson.has ?? [])
      if (!text.includes(wanted)) throw Error(`${id}: no “${wanted}”`);
  }
  if (problems.length) throw Error(`${id}: ${problems[0]}`);
  await context.close();
  console.log(id, "ok", seconds);
  return { id, out, lesson, frames, began, seconds, times, pictures };
}

/** Making the files stops the recording of other videos, so it runs after all of them. */
function encode({ id, out, lesson, frames, began, seconds, times, pictures }) {
  if (!pictures.length) throw Error(id + ": no picture has a label");
  fs.writeFileSync(out + ".json", JSON.stringify({ seconds, times }));
  fs.writeFileSync(out + ".lead", "0");
  film({ frames, began, seconds, out });
  finish({ id, engine: "planner", out, steps: lesson.steps });
  photos("planner", id, out, pictures);
  fillSteps("planner", id);
  fs.rmSync(out + ".mkv");
}

let failed = false;
const report = (id, error) => {
  failed = true;
  console.log(id, "FAIL", String(error.message).slice(0, 400));
};
/** Three at a time. A task waits for the ones whose diagrams it opens. */
const running = new Map();
let free = 3;
const waiting = [];
const alone = async (work) => {
  if (free) free--;
  else await new Promise((next) => waiting.push(next));
  try {
    return await work();
  } finally {
    if (waiting.length) waiting.shift()();
    else free++;
  }
};
for (const id of ids) {
  const [, course, task] = split(id);
  const { start, steps } = (await lessonsOf(course))[task];
  const needs = [
    start,
    ...steps.flatMap(([what, file]) =>
      what === "open" ? [file.replace(".drawio", "")] : [],
    ),
  ].flatMap((name) => running.get(`${course}-${name}`) ?? []);
  running.set(
    id,
    Promise.all(needs)
      .then(() => alone(() => record(id)))
      .catch((error) => report(id, error)),
  );
}
const made = await Promise.all(running.values());
if (!trying)
  for (const job of made)
    try {
      if (job) encode(job);
    } catch (error) {
      report(job.id, error);
    }
await browser.close();
await server.close();
process.exit(failed ? 1 : 0);
