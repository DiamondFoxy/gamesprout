import { expect, test, type Page } from "@playwright/test";
import { signInAs } from "./sign-in";
import { openArabic } from "./open-arabic";

/** Both tasks of each lesson. */
const goals = [
  [
    "Get VS Code, a free editor for code, and find its five main parts.",
    "Set bigger letters, automatic saving and colours that you like.",
  ],
  [
    "Make a project folder with a web page and open the page inside VS Code.",
    "Write a script that draws the player and change it while you watch.",
  ],
  [
    "Put the player, the star and the game into three small scripts.",
    "Jump to any file, function or word, and rename something everywhere at once.",
  ],
  [
    "Add one extension, and check who made it before you do.",
    "Find the right extension for your game engine and suggest it to your team.",
  ],
  [
    "Move between folders and make a new one, only by writing.",
    "Write a tool that makes places for stars, and let it run again by itself.",
  ],
  [
    "Start the game with F5, stop it at one line and look at its values.",
    "Watch a value change, and stop only when something interesting happens.",
  ],
  [
    "Make two mistakes on purpose, read the messages and repair them.",
    "Find a mistake that shows only while the game runs.",
  ],
  [
    "Let VS Code put every space and every line in the right place.",
    "Copy, move, comment out and change many words at once, and give each star a colour.",
  ],
  [
    "Turn your folder into a Git repository and save the first version.",
    "Look at a change, take it back, and try an idea in its own branch.",
  ],
  [
    "Compare a new version of a script with yours before you use it.",
    "Pack the project into one file and test the copy.",
  ],
  [
    "Open the folder of a Godot project and change a script.",
    "Set up Godot so that a double click on a script opens VS Code at the right line.",
  ],
  [
    "Plan, write, test and save a new part of the game by yourself.",
    "Give your game a version number and let somebody play it.",
  ],
];
const course = "visual-studio-code-for-games";
const menu = (page: Page) =>
  page.getByRole("navigation", { name: "Task sections" });

for (const role of ["guest", "free", "admin"] as const)
  test(`${role}: every task has its goal, pictures and video`, async ({
    page,
  }, info) => {
    test.setTimeout(150_000);
    if (role !== "guest") await signInAs(page, role);
    for (const [index, tasks] of goals.entries())
      for (const [number, goal] of tasks.entries()) {
        const task = `${index + 1}-s${number + 1}`;
        await page.goto(`/#/lesson/${course}-${index + 1}?step=${number + 1}`);
        await expect(page.getByText(goal).first()).toBeVisible();
        await expect(page.getByText("This lesson is only for")).toContainText(
          "VS Code",
        );
        await expect(page.locator("main div.slot")).toHaveCount(0);
        const video = page.locator(".video-box video");
        await expect(video).toHaveAttribute(
          "poster",
          new RegExp(`${course}-${task}\\.jpg$`),
        );
        const broken = await page.evaluate(async () => {
          const images = [
            ...document.querySelectorAll<HTMLImageElement>(
              "main .task-section img:not(.term-tooltip img)",
            ),
          ];
          for (const image of images) image.loading = "eager";
          await Promise.all(
            images.map((image) => image.decode().catch(() => undefined)),
          );
          return images
            .filter((image) => image.isConnected && !image.naturalWidth)
            .map((image) => image.src);
        });
        expect(broken, goal).toEqual([]);
        // A phone screen stretches to fit, so compare with the size we asked for.
        const wide =
          (await page.evaluate(() => document.documentElement.scrollWidth)) -
          page.viewportSize()!.width;
        expect(wide, goal).toBeLessThanOrEqual(0);
        if (role === "guest")
          await page.screenshot({
            path: info.outputPath(task + ".png"),
            fullPage: true,
          });
      }
    await page.locator(".task-steps input").first().check();
    await expect(menu(page)).toContainText("1/6");
  });

test("a video of the course plays with subtitles", async ({ page }) => {
  await page.goto(`/#/lesson/${course}-3?step=1`);
  const video = page.locator(".video-box video");
  await video.evaluate((item: HTMLVideoElement) => {
    item.muted = true;
    return item.play();
  });
  await expect
    .poll(() => video.evaluate((item: HTMLVideoElement) => item.currentTime))
    .toBeGreaterThan(1);
});

test("a learner finds the course, passes a lesson and keeps the pass", async ({
  page,
}) => {
  await page.goto("/#/paths");
  await page.getByRole("button", { name: "Programming", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Visual Studio Code for Games" }),
  ).toBeVisible();
  await page.goto(`/#/lesson/${course}-5?step=2`);
  await page.getByRole("button", { name: "I've done it" }).click();
  await page.getByLabel("Ctrl+C", { exact: true }).check();
  await page.getByLabel(/^Terminal ▸ New Terminal$/).check();
  await page.getByRole("button", { name: "Check answers" }).click();
  await expect(page.getByText(/[23] of 3 correct/)).toBeVisible();
  await page.waitForTimeout(700);
  await page.reload();
  await expect(menu(page)).toContainText("Complete ✓");
});

test("the code names its language and downloads with the right ending", async ({
  page,
}) => {
  await page.goto(`/#/lesson/${course}-3?step=1`);
  await expect(page.locator(".task-code-bar").first()).toContainText(
    "JavaScript",
  );
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page
      .locator(".task-code-bar")
      .first()
      .getByRole("button", { name: /Download/ })
      .click(),
  ]);
  expect(file.suggestedFilename()).toMatch(/\.js$/);
});

for (const [words, title] of [
  ["visual studio code", "Visual Studio Code for Games"],
  ["breakpoint", "Look inside a running game"],
  ["git branch", "Keep every version with Git"],
  ["فهم رسائل الخطأ", "Understand error messages"],
  ["استخدام الطرفية", "Use the terminal"],
])
  test("search finds “" + title + "” with: " + words, async ({ page }) => {
    if (/[a-z]/.test(words)) await page.goto("/#/");
    else await openArabic(page, "/");
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("combobox").fill(words);
    await expect(
      dialog.getByRole("option", { name: new RegExp(title) }).first(),
    ).toBeVisible();
  });
