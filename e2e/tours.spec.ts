import { expect, test, type Page } from "@playwright/test";
import tours from "../src/features/workspace/tours.json" with { type: "json" };
import { openArabic } from "./open-arabic";

const player = (page: Page) => page.locator(".tour video");
const subtitles = (page: Page) =>
  player(page).evaluate((video: HTMLVideoElement) =>
    [...video.textTracks].map(({ language, mode, cues }) => ({
      language,
      mode,
      cues: cues ? [...cues].map((cue) => (cue as VTTCue).text) : [],
    })),
  );

for (const [id, { path, cues, seconds }] of Object.entries(tours))
  test(`${id}: the video loads only when it is opened, plays, and can be read`, async ({
    page,
  }, info) => {
    const loaded: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/tours/")) loaded.push(request.url());
    });
    await page.goto("/#/" + path);
    const summary = page.locator(".tour summary");
    await expect(summary).toContainText(
      `Watch a short video (${Math.round(seconds)} seconds)`,
    );
    await expect(player(page)).toHaveCount(0);
    expect(loaded).toEqual([]);

    // Opened with the keyboard: the text is there, and nothing plays by itself.
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".tour .video-words li")).toHaveCount(
      cues.length,
    );
    for (const { text } of cues)
      await expect(page.locator(".tour")).toContainText(text);
    await expect(player(page)).toHaveJSProperty("paused", true);
    expect(loaded.filter((url) => /webm|mp4/.test(url))).toEqual([]);
    const wide =
      (await page.evaluate(() => document.documentElement.scrollWidth)) -
      page.viewportSize()!.width;
    expect(wide).toBeLessThanOrEqual(0);

    await player(page).evaluate((video: HTMLVideoElement) => video.play());
    await expect
      .poll(() =>
        player(page).evaluate((video: HTMLVideoElement) => video.currentTime),
      )
      .toBeGreaterThan(0.8);
    expect(
      Math.abs(
        (await player(page).evaluate(
          (video: HTMLVideoElement) => video.duration,
        )) - seconds,
      ),
    ).toBeLessThan(0.2);
    await expect
      .poll(async () => (await subtitles(page))[0])
      .toEqual({
        language: "en",
        mode: "showing",
        cues: cues.map((cue) => cue.text),
      });
    await page.screenshot({ path: info.outputPath("tour.png") });
    // The other language can be chosen in the player.
    await page.getByLabel("Subtitles").selectOption("ar");
    await expect
      .poll(async () => (await subtitles(page))[1].cues.length)
      .toBe(cues.length);
  });

test("Arabic pages start with Arabic subtitles and Arabic text", async ({
  page,
}, info) => {
  await openArabic(page, "/physics");
  await page.locator(".tour summary").click();
  await expect(page.locator(".tour .video-words li").nth(1)).toContainText(
    "اختر القمر",
  );
  await player(page).evaluate((video: HTMLVideoElement) => video.play());
  await expect
    .poll(async () => {
      const [english, arabic] = await subtitles(page);
      return [english.mode, arabic.mode, arabic.cues[1]?.slice(0, 10)];
    })
    .toEqual(["disabled", "showing", "اختر القمر"]);
  await page.waitForTimeout(800);
  await page.screenshot({ path: info.outputPath("arabic.png") });
});

test("every tab of a lab has its own video, also in Arabic", async ({
  page,
}, info) => {
  await openArabic(page, "/animation");
  const summary = page.locator(".tour summary").filter({ visible: true });
  const line = page
    .locator(".tour .video-words li")
    .filter({ visible: true })
    .first();
  await summary.click();
  await expect(line).toContainText("ثلاث وضعيات");
  await page.getByRole("button", { name: "العظام", exact: true }).click();
  await expect(summary).toHaveCount(1);
  await expect(line).toHaveCount(0);
  await summary.click();
  await expect(line).toContainText("لهذه الذراع عظمتان");
  await page.screenshot({ path: info.outputPath("bones.png") });
  await page.getByRole("button", { name: "أساسيات 3D", exact: true }).click();
  await summary.click();
  await expect(line).toContainText("هذا صندوق ثلاثي الأبعاد");
});
