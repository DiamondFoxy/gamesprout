import { expect, test, type Page } from "@playwright/test";
import { openArabic } from "./open-arabic";

const slider = (page: Page, name: string) =>
  page.getByRole("slider", { name, exact: true });
const done = (page: Page) =>
  page.locator(".work-goals").getByRole("img", { name: "Done", exact: true });
const view = (page: Page) =>
  page.locator(".sprite-now svg").getAttribute("viewBox");
const press = async (page: Page, name: string, key: string, times: number) => {
  for (let i = 0; i < times; i++) await slider(page, name).press(key);
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
});

test("a learner finds the grid, plays the walk and makes it run", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/animation");
  await page.getByRole("button", { name: "Sprite sheet" }).click();
  await expect(page).toHaveURL(/tab=sprites/);
  expect(await view(page)).toBe("0 0 48 48");
  await page.screenshot({
    path: info.outputPath("sheet-wrong.png"),
    fullPage: true,
  });
  await press(page, "Columns", "ArrowRight", 1);
  await expect(page.getByText("a part of a pixel")).toBeVisible();
  await press(page, "Columns", "ArrowRight", 1);
  await expect(page.getByText("a part of a pixel")).toHaveCount(0);
  await expect(done(page)).toHaveCount(0);
  await press(page, "Rows", "ArrowRight", 1);
  await expect(done(page)).toHaveCount(1);
  await expect(page.getByText("Each cell is 32 × 32 pixels.")).toBeVisible();

  // Moving the first frame past the last one takes the last one along.
  await press(page, "Last frame", "ArrowLeft", 12);
  await press(page, "First frame", "ArrowRight", 6);
  await expect(slider(page, "Last frame")).toHaveValue("7");
  await press(page, "Last frame", "ArrowRight", 5);
  await expect(done(page)).toHaveCount(2);
  await press(page, "Frames a second", "ArrowRight", 4);
  await expect(done(page)).toHaveCount(3);

  // A wide preview must not show the frame beside it.
  await expect(page.locator(".sprite-now svg")).toHaveCSS("overflow", "hidden");
  const frame = slider(page, "Frame: 7");
  await frame.press("End");
  await expect(slider(page, "Frame: 12")).toBeVisible();
  expect(await view(page)).toBe("160 32 32 32");
  await page.screenshot({
    path: info.outputPath("sheet-right.png"),
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  const seen = new Set<string | null>();
  await expect
    .poll(async () => seen.add(await view(page)).size, { intervals: [30] })
    .toBe(6);
});

test("changing the tab keeps the work and stops the movement", async ({
  page,
}) => {
  await page.goto("/#/animation?tab=sprites");
  await expect(
    page.getByRole("button", { name: "Pause", exact: true }),
  ).toBeVisible();
  await press(page, "Columns", "ArrowRight", 2);
  await page.getByRole("button", { name: "Keyframes" }).click();
  await expect(
    page.getByRole("heading", { name: "Keyframe 2 of 3" }),
  ).toBeVisible();
  await expect(slider(page, "Columns")).toHaveCount(0);
  await slider(page, "Height").press("End");
  await page.getByRole("button", { name: "Sprite sheet" }).click();
  await expect(slider(page, "Columns")).toHaveValue("6");
  await expect(
    page.getByRole("button", { name: "Play", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Keyframes" }).click();
  await expect(slider(page, "Height")).toHaveValue("5");
});

test("a sheet is saved apart from the keyframe animations", async ({
  page,
}) => {
  await page.goto("/#/animation?tab=sprites");
  await press(page, "Columns", "ArrowRight", 2);
  await page.getByLabel("Name of your work").fill("My walk");
  await page.getByRole("button", { name: "Save as new" }).click();
  await expect(page.getByText("Saved “My walk”.")).toBeVisible();
  await page.reload();
  await expect(slider(page, "Columns")).toHaveValue("4");
  await page.getByRole("button", { name: "Open My walk" }).click();
  await expect(slider(page, "Columns")).toHaveValue("6");
  await page.getByRole("button", { name: "Keyframes" }).click();
  await expect(
    page.getByRole("textbox", { name: "Name of your work" }),
  ).toBeVisible();
  await expect(page.getByText("My walk").filter({ visible: true })).toHaveCount(
    0,
  );
});

/** A sheet of 4 by 2 colored cells, with a border of 2 and gaps of 1. */
async function sheet(page: Page, type = "image/png", width = 71, height = 37) {
  const data = await page.evaluate(
    ([type, width, height]) => {
      const canvas = document.createElement("canvas");
      canvas.width = Number(width);
      canvas.height = Number(height);
      const draw = canvas.getContext("2d")!;
      for (let i = 0; i < 8; i++) {
        draw.fillStyle = `hsl(${i * 45} 90% 55%)`;
        draw.fillRect(2 + (i % 4) * 17, 2 + Math.floor(i / 4) * 17, 16, 16);
      }
      return canvas.toDataURL(String(type)).split(",")[1];
    },
    [type, width, height],
  );
  return Buffer.from(data, "base64");
}
const file = (page: Page) => page.locator(".work-values input[type=file]");

test("a learner cuts their own picture and opens it again", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/animation?tab=sprites");
  const uploads: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET") uploads.push(request.url());
  });
  const hero = {
    name: "my hero.png",
    mimeType: "image/png",
    buffer: await sheet(page),
  };
  await file(page).setInputFiles(hero);
  expect(await view(page)).toBe("0 0 71 37");
  await press(page, "Columns", "ArrowRight", 3);
  await press(page, "Rows", "ArrowRight", 1);
  await expect(page.getByText("a part of a pixel")).toBeVisible();
  await press(page, "Border", "ArrowRight", 2);
  await press(page, "Gap", "ArrowRight", 1);
  await expect(page.getByText("Each cell is 16 × 16 pixels.")).toBeVisible();
  await expect(slider(page, "Last frame")).toHaveValue("8");
  await slider(page, "Frame: 1").press("End");
  expect(await view(page)).toBe("53 19 16 16");
  // The picture is really drawn: the last cell has its own color.
  const box = (await page.locator(".sprite-now").boundingBox())!;
  const shot = await page.screenshot();
  const color = await page.evaluate(
    async ([data, x, y]) => {
      const image = new Image();
      image.src = "data:image/png;base64," + data;
      await image.decode();
      const scale = image.width / window.innerWidth;
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const draw = canvas.getContext("2d")!;
      draw.drawImage(image, 0, 0);
      return [
        ...draw.getImageData(Number(x) * scale, Number(y) * scale, 1, 1).data,
      ];
    },
    [shot.toString("base64"), box.x + box.width / 2, box.y + box.height / 2],
  );
  expect(color[0]).toBeGreaterThan(200);
  expect(color[1]).toBeLessThan(80);
  expect(color[2]).toBeGreaterThan(150);
  await page.screenshot({
    path: info.outputPath("own-sheet.png"),
    fullPage: true,
  });

  await page.getByLabel("Name of your work").fill("Hero");
  await page.getByRole("button", { name: "Save as new" }).click();
  await expect(page.getByText("Saved “Hero”.")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Open Hero" }).click();
  const again = page.getByText("Open “my hero.png” again.");
  await expect(again).toBeVisible();
  await expect(slider(page, "Gap")).toHaveValue("1");
  await file(page).setInputFiles(hero);
  await expect(again).toHaveCount(0);
  await expect(slider(page, "Gap")).toHaveValue("1");
  await expect(slider(page, "Columns")).toHaveValue("4");
  await expect(page.locator(".sprite-now image")).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Try these goals" }),
  ).toHaveCount(0);
  expect(uploads).toEqual([]);

  await page.getByRole("button", { name: "Use the example" }).click();
  await expect(slider(page, "Gap")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Try these goals" }),
  ).toBeVisible();
  expect(await view(page)).toBe("0 0 48 48");
});

test("a file that is no picture gives a clear message", async ({ page }) => {
  await page.goto("/#/animation?tab=sprites");
  const alert = page.getByRole("alert");
  const png = await sheet(page);
  for (const [name, buffer, message] of [
    ["notes.png", Buffer.from("not a picture"), "Choose a PNG, WebP or JPG"],
    ["bad.svg", Buffer.from("<svg onload='x'/>"), "Choose a PNG, WebP or JPG"],
    ["half.png", png.subarray(0, 40), "damaged"],
    ["wide.png", await sheet(page, "image/png", 4097, 8), "4096 × 4096"],
    ["big.png", Buffer.alloc(10_000_001), "10 MB"],
  ] as const) {
    await file(page).setInputFiles({ name, mimeType: "image/png", buffer });
    await expect(alert, name).toContainText(message);
    await expect(slider(page, "Columns")).toHaveValue("4");
  }
  for (const type of ["image/webp", "image/jpeg"]) {
    await file(page).setInputFiles({
      name: "good",
      mimeType: type,
      buffer: await sheet(page, type),
    });
    await expect(alert).toHaveCount(0);
    await expect(slider(page, "Columns")).toHaveValue("1");
    await page.getByRole("button", { name: "Use the example" }).click();
  }
});

test("your own picture works in Arabic too", async ({ page }, info) => {
  await openArabic(page, "/animation?tab=sprites");
  // The button itself opens the file chooser, also with the keyboard.
  const chooser = page.waitForEvent("filechooser");
  await page
    .getByRole("button", { name: "افتح ورقة رسوم من عندك" })
    .press("Enter");
  await (
    await chooser
  ).setFiles({
    name: "hero.png",
    mimeType: "image/png",
    buffer: await sheet(page),
  });
  await expect(page.getByRole("slider", { name: "الفراغ" })).toBeVisible();
  await expect(page.getByText("hero.png")).toBeVisible();
  await page.screenshot({ path: info.outputPath("own-ar.png") });
});
