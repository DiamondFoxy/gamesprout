// Records the short videos of the app with Playwright and ffmpeg:
//   pnpm build && pnpm preview --host 127.0.0.1 --port 1420
//   node scripts/tours/record.mjs [physics animation cinematics assistant]
// The start of every subtitle is measured while recording, so words and picture match.
// It writes public/tours/<id>.webm, .mp4 and .jpg and src/features/workspace/tours.json.
// Run node scripts/tours/subtitles.mjs afterwards.
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const data = "src/features/workspace/tours.json";
const out = "public/tours";
// Only the page itself is kept, without the menu and the top bar.
const crop = { x: 188, y: 43, width: 960, height: 640 };

const tours = {
  async physics({ page, say, click, slide, scroll }) {
    await say(
      "The purple crate is thrown into the room. The dashed crate keeps the original values.",
    );
    await click(page.getByRole("button", { name: "Throw again", exact: true }));
    await say("Choose Moon. With less gravity, the crate flies farther.");
    await click(page.getByRole("button", { name: "Moon", exact: true }));
    await say("Go back to Earth and raise Bounce. The crate jumps higher.");
    await click(page.getByRole("button", { name: "Earth", exact: true }));
    await slide("Bounce", 0.9);
    await say("Lower Friction to 0. Now the floor is like ice.");
    await scroll(200);
    await slide("Friction", 0);
    await say("The table compares your crate with the original one.");
    await scroll(120);
    await say(
      "Further down are small goals, and the place of each setting in Unity, Unreal and Godot.",
    );
    await scroll(560);
  },
  async animation({ page, say, click, slide, choose, drag }) {
    await say(
      "The box moves between three poses. Each diamond on the timeline is a keyframe.",
    );
    await say("Drag a keyframe to the right. The box reaches this pose later.");
    await drag(page.getByRole("button", { name: /^Keyframe 2/ }), 110);
    await say("Raise Height. The dashed box shows the pose you are changing.");
    await slide("Height", 4.6);
    await say(
      "Choose another easing. Dots that are close together mean slow movement.",
    );
    await choose(page.getByLabel("Easing to the next keyframe"), "both");
    await say("Try 6 frames a second. The movement now goes in small jumps.");
    await click(
      page.getByRole("button", { name: "6 frames a second" }).first(),
    );
  },
  async cinematics({ page, say, click, scroll }) {
    await say(
      "This cutscene has three camera shots. It plays from left to right.",
    );
    await say("Choose a shot in the storyboard to change it.");
    await scroll(330);
    await click(page.locator(".storyboard button").first());
    await say("Close-up fills the picture. It is good for feelings.");
    await scroll(-330);
    await click(page.getByRole("button", { name: "Close-up", exact: true }));
    await say("Dolly moves the camera closer during the shot.");
    await click(page.getByRole("button", { name: "Dolly", exact: true }));
    await say("Fade goes dark before the next shot.");
    await scroll(110);
    await click(page.getByRole("button", { name: "Fade", exact: true }));
    await say("Play the cutscene again to see your changes.");
    await scroll(-110);
    await click(page.getByRole("button", { name: /^Play/ }));
    await page.waitForTimeout(6000);
  },
  async assistant({ page, say, click, choose, type, scroll }) {
    await say("Choose your engine first, so the answers fit your project.");
    await choose(page.getByRole("combobox", { name: /^Engine/ }), "unity");
    await say("Type your question and press Ask.");
    await type(
      page.getByLabel("Your question"),
      "Why does my player fall through the floor?",
    );
    await click(page.getByRole("button", { name: "Ask", exact: true }));
    await say(
      "The answer comes from the checked lessons and guides inside the app.",
    );
    await scroll(150);
    await say("Did you get an error message? Paste it under Fix an error.");
    await scroll(-150);
    await click(page.getByRole("button", { name: "Fix an error" }));
    await say("Need a new project? Game ideas makes one for you.");
    await click(page.getByRole("button", { name: "Game ideas" }));
    await page.waitForTimeout(900);
    await click(page.getByRole("button", { name: "New idea" }));
  },
};

mkdirSync(out, { recursive: true });
const wanted = process.argv.slice(2);
const names = wanted.length ? wanted : Object.keys(tours);
const browser = await chromium.launch();

async function record(id) {
  const context = await browser.newContext({
    viewport: { width: 1148, height: 683 },
  });
  await context.addInitScript(() => {
    localStorage.setItem("gamedev:first-guide:v1", "done");
    addEventListener("DOMContentLoaded", () => {
      const style = document.createElement("style");
      // The videos must not show themselves.
      style.textContent = `.tour{display:none!important}
        #cursor{position:fixed;z-index:99999;left:0;top:0;width:26px;height:26px;pointer-events:none}
        #cursor.down{filter:drop-shadow(0 0 7px #ffd54a) drop-shadow(0 0 7px #ffd54a)}`;
      document.head.append(style);
      const cursor = document.createElement("div");
      cursor.id = "cursor";
      cursor.innerHTML =
        '<svg viewBox="0 0 26 26"><path d="M3 2v19l5-4.5 3.4 7.5 3.4-1.5-3.4-7.3H18z" fill="#fff" stroke="#111" stroke-width="1.5"/></svg>';
      document.body.append(cursor);
      addEventListener(
        "pointermove",
        (event) => {
          cursor.style.transform = `translate(${event.clientX - 3}px,${event.clientY - 2}px)`;
        },
        true,
      );
      addEventListener("pointerdown", () => cursor.classList.add("down"), true);
      addEventListener(
        "pointerup",
        () => setTimeout(() => cursor.classList.remove("down"), 250),
        true,
      );
    });
  });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:1420/#/${id}`);
  await page.getByRole("heading", { level: 1 }).waitFor();
  await page.waitForTimeout(3200);
  let at = [640, 420];
  await page.mouse.move(...at);

  const folder = mkdtempSync(join(tmpdir(), "tour-"));
  const frames = [];
  const cdp = await context.newCDPSession(page);
  cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    const file = `${frames.length}.jpg`.padStart(9, "0");
    writeFileSync(join(folder, file), Buffer.from(data, "base64"));
    frames.push([file, metadata.timestamp]);
    void cdp.send("Page.screencastFrameAck", { sessionId });
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 95 });
  while (!frames.length) await page.waitForTimeout(20);
  const began = Date.now();
  const cues = [];
  let ready = 0;
  const now = () => (Date.now() - began) / 1000;

  const go = async (x, y) => {
    const steps = 22;
    const [fromX, fromY] = at;
    for (let i = 1; i <= steps; i++) {
      const part = (1 - Math.cos((i / steps) * Math.PI)) / 2;
      await page.mouse.move(
        fromX + (x - fromX) * part,
        fromY + (y - fromY) * part,
      );
      await page.waitForTimeout(16);
    }
    at = [x, y];
  };
  const middle = async (target) => {
    const box = await target.boundingBox();
    return [box.x + box.width / 2, box.y + box.height / 2];
  };
  const press = async () => {
    await page.mouse.down();
    await page.waitForTimeout(110);
    await page.mouse.up();
  };
  const tools = {
    page,
    /** Shows a subtitle, but only after the one before it can be read. */
    async say(text) {
      await page.waitForTimeout(Math.max(0, (ready - now()) * 1000));
      cues.push({ from: Math.round(now() * 100) / 100, text });
      ready = now() + Math.max(3.4, text.split(" ").length * 0.36);
      await page.waitForTimeout(700);
    },
    async click(target) {
      await go(...(await middle(target)));
      await press();
    },
    async slide(name, value) {
      const slider = page.getByRole("slider", { name, exact: true });
      const [box, min, max, old] = await Promise.all([
        slider.boundingBox(),
        slider.getAttribute("min"),
        slider.getAttribute("max"),
        slider.inputValue(),
      ]);
      const x = (amount) =>
        box.x + 7 + ((amount - min) / (max - min)) * (box.width - 14);
      const y = box.y + box.height / 2;
      await go(x(Number(old)), y);
      await page.mouse.down();
      await go(x(value), y);
      await page.mouse.up();
    },
    async drag(target, right) {
      const [x, y] = await middle(target);
      await go(x, y);
      await page.mouse.down();
      await go(x + right, y);
      await page.mouse.up();
    },
    async choose(target, value) {
      await go(...(await middle(target)));
      await page.waitForTimeout(250);
      await target.selectOption(value);
    },
    async type(target, text) {
      await go(...(await middle(target)));
      await press();
      await page.keyboard.type(text, { delay: 45 });
    },
    async scroll(down) {
      for (let i = 0; i < 25; i++) {
        await page.mouse.wheel(0, down / 25);
        await page.waitForTimeout(16);
      }
      await page.waitForTimeout(250);
    },
  };
  await tours[id](tools);
  await page.waitForTimeout(Math.max(900, (ready - now()) * 1000 + 600));
  const seconds = Math.round(now() * 100) / 100;
  await cdp.send("Page.stopScreencast");
  await context.close();
  return { id, folder, frames, seconds, cues };
}

/** Encoding stops the recording of other videos, so it runs after all of them. */
function encode({ id, folder, frames, seconds, cues }) {
  const first = frames[0][1];
  writeFileSync(
    join(folder, "list.txt"),
    frames
      .map(([file, time], i) => {
        const next =
          frames[i + 1]?.[1] ?? Math.max(time + 0.04, first + seconds);
        return `file '${file}'\nduration ${Math.max(0.001, next - time).toFixed(4)}`;
      })
      .join("\n") + `\nfile '${frames.at(-1)[0]}'\n`,
  );
  const picture = `crop=${crop.width}:${crop.height}:${crop.x}:${crop.y},fps=30`;
  const make = (...rest) =>
    execFileSync(
      "ffmpeg",
      [
        ...["-loglevel", "error", "-y", "-f", "concat", "-safe", "0"],
        ...["-i", join(folder, "list.txt"), "-an", "-map_metadata", "-1"],
        ...rest,
      ],
      { stdio: "inherit" },
    );
  const file = `${out}/${id}`;
  // The screenshots use the full colour range. The Windows app cannot decode
  // VP9 with that on every graphics card, so use the normal range for video.
  const colour =
    "scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p";
  const video = [
    ...["-vf", `${picture},${colour}`, "-t", String(seconds)],
    ...["-color_range", "tv", "-colorspace", "bt709"],
    ...["-color_primaries", "bt709", "-color_trc", "bt709"],
  ];
  make(
    ...video,
    ...["-c:v", "libvpx-vp9", "-crf", "40", "-b:v", "0", "-row-mt", "1"],
    `${file}.webm`,
  );
  make(
    ...video,
    ...["-c:v", "libx264", "-crf", "27", "-preset", "slow"],
    ...["-movflags", "+faststart", `${file}.mp4`],
  );
  make("-vf", picture, "-frames:v", "1", "-q:v", "5", `${file}.jpg`);
  rmSync(folder, { recursive: true });
  console.log(id, seconds + " s", frames.length + " frames");
  return { seconds, cues };
}

const recorded = await Promise.all(names.map(record));
await browser.close();
const made = recorded.map((item) => [item.id, encode(item)]);
let old = {};
try {
  old = JSON.parse(readFileSync(data, "utf8"));
} catch {
  // The first recording.
}
const all = { ...old, ...Object.fromEntries(made) };
writeFileSync(
  data,
  JSON.stringify(
    Object.fromEntries(
      Object.keys(tours).flatMap((id) => (all[id] ? [[id, all[id]]] : [])),
    ),
    null,
    2,
  ) + "\n",
);
