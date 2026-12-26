import { expect, test, type Page } from "@playwright/test";
import tours from "../src/features/workspace/tours.json" with { type: "json" };
import { openArabic } from "./open-arabic";

const { cues, seconds } = tours.physics;
const video = (page: Page) => page.locator(".tour video");
const now = (page: Page) =>
  video(page).evaluate((element: HTMLVideoElement) => element.currentTime);
const place = (page: Page) =>
  page.getByRole("slider", { name: "Place in the video" });
const shownPlace = async (page: Page) => Number(await place(page).inputValue());
const sentence = (page: Page, index: number) =>
  page.locator(".video-words button").nth(index);

async function open(page: Page) {
  await page.goto("/#/physics");
  await page.locator(".tour summary").click();
  await expect(place(page)).toBeVisible();
}

test("a sentence plays its moment, and the words follow the video", async ({
  page,
}) => {
  await open(page);
  await sentence(page, 2).click();
  await expect.poll(() => now(page)).toBeGreaterThan(cues[2].from + 0.3);
  await expect(sentence(page, 2)).toHaveAttribute("aria-current", "true");
  await video(page).press("k");
  await expect(video(page)).toHaveJSProperty("paused", true);
  // The parts of the video: forward, and back to the start of this part.
  await page.getByRole("button", { name: "Next part" }).click();
  await expect.poll(() => shownPlace(page)).toBeCloseTo(cues[4].from, 0);
  await expect(page.getByRole("button", { name: "Next part" })).toBeDisabled();
  await page.getByRole("button", { name: "Previous part" }).click();
  await expect.poll(() => shownPlace(page)).toBeCloseTo(cues[1].from, 0);
  await expect(page.locator(".video-words h3")).toHaveText([
    "The first throw",
    "Change the values",
    "Compare and practise",
  ]);
});

test("works with the keyboard only", async ({ page }) => {
  await open(page);
  await video(page).focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => shownPlace(page)).toBe(5);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowLeft");
  await expect.poll(() => shownPlace(page)).toBe(5);
  await page.keyboard.press("Space");
  await expect.poll(() => now(page)).toBeGreaterThan(5.2);
  await page.keyboard.press("Space");
  await expect(video(page)).toHaveJSProperty("paused", true);
  await page.keyboard.press("c");
  await expect(page.getByLabel("Subtitles")).toHaveValue("off");
  // Space on a button presses this button once, and not the video too.
  const play = page
    .locator(".video-bar")
    .getByRole("button", { name: "Play", exact: true });
  await play.focus();
  await page.keyboard.press("Space");
  await expect(video(page)).toHaveJSProperty("paused", false);
});

test("continues where the learner stopped, with speed, subtitles and notes", async ({
  page,
}, info) => {
  await open(page);
  await page.getByLabel("Speed").selectOption("1.5");
  await page.getByLabel("Subtitles").selectOption("ar");
  await sentence(page, 3).click();
  await expect.poll(() => now(page)).toBeGreaterThan(cues[3].from + 0.3);
  await expect(video(page)).toHaveJSProperty("playbackRate", 1.5);
  await video(page).press("k");
  await expect(video(page)).toHaveJSProperty("paused", true);
  const stopped = await now(page);
  await page.getByRole("button", { name: /^Bookmark / }).click();
  await page.getByLabel(/^Note at /).fill("Friction is 0 here");
  await page.waitForTimeout(700);

  await page.reload();
  await page.locator(".tour summary").click();
  await expect(page.getByText(/^You stopped at 0:1\d\./)).toBeVisible();
  await expect(page.getByLabel(/^Note at /)).toHaveValue("Friction is 0 here");
  await expect(page.getByLabel("Speed")).toHaveValue("1.5");
  await expect(page.getByLabel("Subtitles")).toHaveValue("ar");
  await page.screenshot({
    path: info.outputPath("player.png"),
    fullPage: true,
  });
  await page
    .locator(".video-bar")
    .getByRole("button", { name: "Play", exact: true })
    .click();
  await expect.poll(() => now(page)).toBeGreaterThan(stopped);
  expect(await now(page)).toBeLessThan(stopped + 3);
  await expect(video(page)).toHaveJSProperty("playbackRate", 1.5);
  expect(
    await video(page).evaluate((element: HTMLVideoElement) =>
      [...element.textTracks].map(({ mode }) => mode),
    ),
  ).toEqual(["disabled", "showing"]);

  await page.getByRole("button", { name: /^Delete the bookmark/ }).click();
  await expect(page.getByLabel(/^Note at /)).toHaveCount(0);
  // Seen to the end: the next time starts from the beginning.
  await place(page).focus();
  await page.keyboard.press("End");
  // It plays already. When it has ended by now, play() would start it again.
  await video(page).evaluate((element: HTMLVideoElement) => {
    if (!element.ended) void element.play();
  });
  await expect(page.getByText("You watched this video.")).toBeVisible();
  await page.waitForTimeout(700);
  await page.reload();
  await page.locator(".tour summary").click();
  await expect(page.getByText("You watched this video.")).toBeVisible();
  await expect.poll(() => shownPlace(page)).toBe(0);
  expect(seconds).toBeGreaterThan(20);
});

test("full screen shows the video with its buttons", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Full screen" }).click();
  const leave = page.getByRole("button", { name: "Leave full screen" });
  await expect(leave).toBeInViewport({ ratio: 1 });
  await expect(video(page)).toBeInViewport({ ratio: 0.99 });
  await leave.click();
  await expect(page.getByRole("button", { name: "Full screen" })).toBeVisible();
});

test("a question about a part is prepared for the assistant", async ({
  page,
}) => {
  await open(page);
  await sentence(page, 1).click();
  await expect(sentence(page, 1)).toHaveAttribute("aria-current", "true");
  await video(page).press("k");
  await page
    .getByRole("link", { name: "Ask the assistant about this part" })
    .click();
  await expect(page.getByLabel("Your question")).toHaveValue(
    "Explain this: " + cues[1].text,
  );
});

test("pausing before the video has loaded keeps the place", async ({
  page,
}) => {
  let load = () => {};
  const wait = new Promise<void>((done) => (load = done));
  await page.route(/\/tours\/.*\.(webm|mp4)$/, async (route) => {
    await wait;
    await route.continue();
  });
  await open(page);
  await sentence(page, 2).click();
  await video(page).press("k");
  load();
  await expect
    .poll(() =>
      video(page).evaluate((element: HTMLVideoElement) => element.readyState),
    )
    .toBeGreaterThan(0);
  await expect.poll(() => now(page)).toBeCloseTo(cues[2].from, 1);
  expect(await shownPlace(page)).toBeCloseTo(cues[2].from, 0);
});

test("a missing video says so", async ({ page }) => {
  await page.route(/\/tours\/.*\.(webm|mp4)$/, (route) =>
    route.fulfill({ status: 404 }),
  );
  await open(page);
  await page
    .locator(".video-bar")
    .getByRole("button", { name: "Play", exact: true })
    .click();
  await expect(page.getByRole("alert")).toHaveText(
    "This video cannot be played here.",
  );
});

test("the player fits on small screens and in Arabic", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await openArabic(page, "/physics");
  await page.locator(".tour summary").click();
  await expect(page.locator(".video-more")).toBeVisible();
  await page.getByRole("button", { name: /^وضع علامة/ }).click();
  const outside = await page
    .locator(".video-player :is(button, input, select, a, h2, p)")
    .evaluateAll((all) =>
      all
        .filter((element) => {
          const { left, right } = element.getBoundingClientRect();
          return left < 0 || right > innerWidth + 0.5;
        })
        .map((element) => element.outerHTML.slice(0, 80)),
    );
  expect(outside).toEqual([]);
  await page
    .locator(".tour")
    .screenshot({ path: info.outputPath("small-arabic.png") });
});

test("the video of a task uses the same player", async ({ page }, info) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:engine-guide", "unity"),
  );
  await page.goto("/#/lesson/unity-2d-starter-path-1");
  const player = page.locator(".task-video .video-player");
  await player.scrollIntoViewIfNeeded();
  await expect(player.getByLabel("Speed")).toBeVisible();
  await player.getByRole("button", { name: "Play", exact: true }).click();
  await expect
    .poll(() =>
      player
        .locator("video")
        .evaluate((element: HTMLVideoElement) => element.currentTime),
    )
    .toBeGreaterThan(0.3);
  await page.screenshot({ path: info.outputPath("task.png") });
});
