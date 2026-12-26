import { expect, test, type Page } from "@playwright/test";
import videos from "../src/features/video/tasks.json" with { type: "json" };
import { openArabic } from "./open-arabic";

const ids = Object.keys(videos) as (keyof typeof videos)[];
const box = (page: Page) =>
  page.locator(".task-section .video-player").filter({ visible: true }).first();
/** A task is one step of a lesson. The page of a lesson starts with step 1. */
const lesson = "/lesson/godot-4-fundamentals-1";

const groups = Array.from({ length: Math.ceil(ids.length / 10) }, (_, i) =>
  ids.slice(i * 10, i * 10 + 10),
);
for (const [index, group] of groups.entries())
  test(`task videos play, near their end too (${index + 1})`, async ({
    page,
  }) => {
    await page.goto("/#/");
    for (const id of group) {
      const played = await page.evaluate(async (id) => {
        const video = document.createElement("video");
        video.muted = true;
        video.src = `/learning/tasks/${id}.mp4`;
        document.body.append(video);
        await new Promise((done, stop) => {
          video.onloadedmetadata = done;
          video.onerror = stop;
        });
        video.currentTime = video.duration - 1;
        await video.play();
        await new Promise((done) => (video.onended = done));
        const { duration, videoWidth, videoHeight } = video;
        video.remove();
        return { duration, size: [videoWidth, videoHeight] };
      }, id);
      expect(played.size, id).toEqual([1920, 1080]);
      expect(Math.abs(played.duration - videos[id].seconds), id).toBeLessThan(
        0.2,
      );
    }
  });

test("a task shows its video, with each step as a chapter", async ({
  page,
}, info) => {
  await page.goto("/#" + lesson);
  // Another engine is chosen, so the page only tells about the video.
  await expect(box(page)).toHaveCount(0);
  await expect(
    page.getByText("A video shows this task in Godot 4."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Show the video" }).click();
  const player = box(page);
  await expect(player.locator(".video-words h3")).toHaveCount(5);
  await expect(player.locator(".video-words h3").nth(2)).toContainText(
    "Step 2: Add a Sprite2D child",
  );
  await player.getByRole("button", { name: "Next part" }).click();
  await player.getByRole("button", { name: "Next part" }).click();
  await player.getByRole("button", { name: "Play", exact: true }).click();
  await expect
    .poll(() =>
      player
        .locator("video")
        .evaluate((video: HTMLVideoElement) => video.currentTime),
    )
    .toBeGreaterThan(26);
  await expect(player.locator("[aria-current]")).toContainText(
    "Press the plus button.",
  );
  // Only one sentence is on the video after a jump. A busy computer needs a
  // moment to show it, so take the first count that is not zero.
  let shown = 0;
  await expect
    .poll(async () => {
      shown = await player
        .locator("video")
        .evaluate((video: HTMLVideoElement) =>
          [...video.textTracks]
            .filter((track) => track.mode === "showing")
            .reduce((sum, track) => sum + (track.activeCues?.length ?? 0), 0),
        );
      return shown;
    })
    .toBeGreaterThan(0);
  expect(shown).toBe(1);
  await page.screenshot({ path: info.outputPath("task-video.png") });
});

test("the video of a task speaks Arabic on Arabic pages", async ({
  page,
}, info) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:engine-guide", "godot"),
  );
  await openArabic(page, lesson);
  const player = box(page);
  await expect(player.locator(".video-words button").nth(1)).toContainText(
    "العقدة هي لبنة بناء واحدة",
  );
  await expect(player.getByLabel("الترجمة المصاحبة")).toHaveValue("ar");
  const wide = await page.evaluate(
    () => document.documentElement.scrollWidth - innerWidth,
  );
  expect(wide).toBeLessThanOrEqual(0);
  await player.scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("task-arabic.png") });
});

test("a video about sound can be heard, and muted", async ({ page }) => {
  await page.goto("/#/lesson/sound-in-godot-1");
  const player = box(page);
  await expect(player.getByText(/has the sound of the game/)).toBeVisible();
  // Chrome counts the bytes of the sound that it decoded.
  const heard = () =>
    player.locator("video").evaluate(async (element: HTMLVideoElement) => {
      element.muted = true;
      if (!Number.isFinite(element.duration))
        await new Promise((done) => {
          element.onloadedmetadata = done;
          element.load();
        });
      element.currentTime = element.duration - 6;
      await element.play();
      await new Promise((done) => setTimeout(done, 1500));
      element.pause();
      return (element as unknown as { webkitAudioDecodedByteCount: number })
        .webkitAudioDecodedByteCount;
    });
  expect(await heard()).toBeGreaterThan(1000);
  const mute = player.getByRole("button", { name: "Mute" });
  await expect(mute).toHaveAttribute("aria-pressed", "false");
  await mute.click();
  await expect(mute).toHaveAttribute("aria-pressed", "true");

  await page.goto("/#/lesson/hitboxes-in-godot-1");
  await expect(box(page).getByText(/has no sound/)).toBeVisible();
  await expect(box(page).getByRole("button", { name: "Mute" })).toHaveCount(0);
});
