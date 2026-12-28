import { readdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { deflateSync, strToU8 } from "fflate";
import { openArabic } from "./open-arabic";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
});
const part = (page: Page, text: string) =>
  page.locator(".react-flow__node").filter({ hasText: text });
const line = (page: Page, from: string, to: string) =>
  page.locator(`.react-flow__edge[aria-label="Line from ${from} to ${to}"]`);
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).filter({ visible: true });
/** Works with the keyboard, and on phones where parts are very small. */
async function choose(page: Page, text: string) {
  await part(page, text).focus();
  await part(page, text).press("Enter");
  await expect(
    page.getByRole("heading", { name: "Chosen part" }),
  ).toBeVisible();
}
async function openStart(page: Page, name: string) {
  await page.goto("/#/planner");
  await button(page, "Open the diagram: " + name).click();
  await expect(page.getByLabel("Name of the diagram")).toHaveValue(/./);
}
const wide = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test("a learner changes a diagram, and can undo it", async ({ page }, info) => {
  await openStart(page, "Character state machine");
  await expect(page.locator(".react-flow__node")).toHaveCount(7);
  await choose(page, "Jump");
  await expect(page.getByLabel("Explanation")).toHaveValue(/Goes up/);
  await page
    .getByRole("textbox", { name: "Text", exact: true })
    .fill("High jump");
  await expect(part(page, "High jump")).toBeVisible();
  await page.getByLabel("This part is finished in my game").check();
  await expect(page.getByText("1 of 7 parts finished")).toBeVisible();
  await button(page, "Red").click();
  await expect(part(page, "High jump").locator("path").first()).toHaveAttribute(
    "fill",
    "#f8cecc",
  );

  await page.getByLabel("Draw a line to").selectOption({ label: "Dead" });
  await button(page, "Connect").click();
  await expect(line(page, "High jump", "Dead")).toHaveCount(1);
  await page.screenshot({
    path: info.outputPath("editor.png"),
    fullPage: true,
  });
  for (let i = 0; i < 4; i++) await button(page, "Undo").click();
  await expect(line(page, "High jump", "Dead")).toHaveCount(0);
  await expect(part(page, "High jump")).toHaveCount(0);
  await expect(page.getByText("0 of 7 parts finished")).toBeVisible();
  for (let i = 0; i < 4; i++) await button(page, "Redo").click();
  await expect(line(page, "High jump", "Dead")).toHaveCount(1);
  expect(await wide(page)).toBeLessThanOrEqual(0);
});

test("parts and lines can be added and removed", async ({ page }) => {
  await page.goto("/#/planner?tab=editor");
  await button(page, "Empty diagram").click();
  await expect(page.locator(".react-flow__node")).toHaveCount(0);
  await expect(button(page, "Save as PDF")).toBeDisabled();
  await button(page, "Start or end").click();
  await button(page, "Question").click();
  await expect(page.locator(".react-flow__node")).toHaveCount(2);
  await button(page, "Connect").click();
  const link = line(page, "Question", "Start or end");
  await expect(link).toHaveCount(1);
  await link.focus();
  await link.press("Enter");
  await page.getByLabel("Text on the line").fill("yes");
  await expect(page.locator(".react-flow__edge")).toContainText("yes");
  await page.getByLabel(/Dashed line/).check();
  await expect(page.locator(".plan-line")).toHaveAttribute(
    "stroke-dasharray",
    "6 4",
  );
  await button(page, "Turn the arrow").click();
  await expect(line(page, "Start or end", "Question")).toHaveCount(1);
  await part(page, "Question").focus();
  await part(page, "Question").press("Enter");
  await part(page, "Question").press("Delete");
  await expect(page.locator(".react-flow__node")).toHaveCount(1);
  await expect(page.locator(".react-flow__edge")).toHaveCount(0);
});

test("the mouse moves, connects and adds parts", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "A phone has no mouse.");
  await page.goto("/#/planner?tab=editor");
  await button(page, "Empty diagram").click();
  const paper = page.locator(".plan-paper");
  const box = (await paper.boundingBox())!;
  const drag = async (shape: string, x: number, y: number) =>
    button(page, shape).dragTo(paper, { targetPosition: { x, y } });
  await drag("Step", 200, 200);
  await drag("Data", 600, 200);
  await expect(page.locator(".react-flow__node")).toHaveCount(2);
  const [one, two] = [part(page, "Step"), part(page, "Data")];
  const at = (await one.boundingBox())!;
  expect(Math.abs(at.x + at.width / 2 - box.x - 200)).toBeLessThan(25);

  await one.hover();
  const dot = (await one.locator(".react-flow__handle-right").boundingBox())!;
  const to = (await two.boundingBox())!;
  await page.mouse.move(dot.x + dot.width / 2, dot.y + dot.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + 3, to.y + to.height / 2, { steps: 12 });
  await page.mouse.up();
  await expect(line(page, "Step", "Data")).toHaveCount(1);

  await one.hover();
  await page.mouse.down();
  await page.mouse.move(at.x + at.width / 2, at.y + 200, { steps: 8 });
  await page.mouse.up();
  const moved = (await one.boundingBox())!;
  expect(moved.y - at.y).toBeGreaterThan(120);
  await expect(line(page, "Step", "Data")).toHaveCount(1);
  // One movement is one step back.
  await button(page, "Undo").click();
  await expect
    .poll(async () => Math.abs((await one.boundingBox())!.y - at.y))
    .toBeLessThan(3);
});

test("a diagram is saved in five formats", async ({ page }) => {
  await openStart(page, "Quest system");
  const save = async (name: string) => {
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      button(page, name).click(),
    ]);
    return {
      name: file.suggestedFilename(),
      bytes: readFileSync(await file.path()),
    };
  };
  const plan = await save("Save as .drawio");
  expect(plan.name).toBe("Quest system.drawio");
  expect(plan.bytes.toString()).toMatch(/^<mxfile .*tooltip="The villager/s);
  const xml = await save("Save as XML");
  expect(xml.name).toBe("Quest system.xml");
  expect(xml.bytes.equals(plan.bytes)).toBe(true);
  const svg = await save("Save as SVG");
  expect(svg.bytes.toString()).toMatch(/^<svg .*Talk to a villager.*<\/svg>$/s);
  const png = await save("Save as PNG");
  expect(png.bytes.subarray(1, 4).toString()).toBe("PNG");
  // Twice as large as the drawing.
  expect(png.bytes.readUInt32BE(16)).toBeGreaterThan(1300);
  const pdf = await save("Save as PDF");
  expect(pdf.bytes.subarray(0, 5).toString()).toBe("%PDF-");
  expect(pdf.bytes.length).toBeGreaterThan(20_000);
});

const file = (name: string, text: string | Buffer) => ({
  name,
  mimeType: "application/xml",
  buffer: Buffer.from(text),
});
test("a file that draw.io saved opens as it was", async ({ page }) => {
  await openStart(page, "Character state machine");
  const [before] = await Promise.all([
    page.waitForEvent("download"),
    button(page, "Save as .drawio").click(),
  ]);
  const ours = readFileSync(await before.path(), "utf8");
  await button(page, "Empty diagram").click();
  await page
    .getByLabel("Open a draw.io file")
    .setInputFiles("e2e/files/saved-by-drawio.drawio");
  await expect(page.locator(".react-flow__node")).toHaveCount(7);
  await expect(page.locator(".react-flow__edge")).toHaveCount(10);
  await expect(page.getByLabel("Name of the diagram")).toHaveValue(
    "Character state machine",
  );
  await expect(
    line(page, "Hurt", "Idle").locator(".plan-line"),
  ).toHaveAttribute("stroke-dasharray", "6 4");
  await choose(page, "Hurt");
  await expect(page.getByLabel("Explanation")).toHaveValue(/without control/);
  const [after] = await Promise.all([
    page.waitForEvent("download"),
    button(page, "Save as .drawio").click(),
  ]);
  // Only the names of the cells are new.
  const plain = (text: string) =>
    text.replace(/ (id|source|target)="[^"]*"/g, "");
  expect(plain(readFileSync(await after.path(), "utf8"))).toBe(plain(ours));
});

test("other draw.io files open, also packed ones", async ({ page }) => {
  let alerts = 0;
  page.on("dialog", (dialog) => {
    alerts++;
    void dialog.dismiss();
  });
  const input = page.getByLabel("Open a draw.io file");
  await page.goto("/#/planner?tab=editor");
  await input.setInputFiles("e2e/files/lanes.drawio");
  await expect(page.getByText("Opened “First”.")).toContainText(
    "1 things were left out",
  );
  await expect(page.locator(".react-flow__node")).toHaveCount(3);
  await expect(part(page, "Inside").locator("text")).toHaveText([
    "Inside",
    "the lane",
  ]);
  await expect(page.locator(".react-flow__edge")).toContainText("asks");
  await button(page, "Second").click();
  await expect(page.locator(".react-flow__node")).toHaveCount(1);

  const text = readFileSync("e2e/files/lanes.drawio", "utf8");
  const model = /<mxGraphModel>.*?<\/mxGraphModel>/s.exec(text)![0];
  const packed = Buffer.from(
    deflateSync(strToU8(encodeURIComponent(model))),
  ).toString("base64");
  await input.setInputFiles(
    file(
      "old.drawio",
      `<mxfile><diagram name="Packed" id="a">${packed}</diagram></mxfile>`,
    ),
  );
  await expect(page.getByLabel("Name of the diagram")).toHaveValue("Packed");
  await expect(part(page, "Inside")).toHaveCount(1);

  // Broken files change nothing.
  for (const wrong of [
    "hello",
    "<svg/>",
    "<mxfile/>",
    '<mxfile><diagram name="x">AAAA</diagram></mxfile>',
    "<mxfile><diagram><mxGraphModel><root>",
  ]) {
    await input.setInputFiles(file("wrong.xml", wrong));
    await expect(page.locator(".plan-files").getByRole("alert")).toContainText(
      "not a draw.io file",
    );
    await expect(page.getByLabel("Name of the diagram")).toHaveValue("Packed");
    await input.setInputFiles("e2e/files/lanes.drawio");
    await expect(page.getByLabel("Name of the diagram")).toHaveValue("First");
    await button(page, "Undo").click();
  }
  expect(alerts).toBe(0);
});

test("a plan is saved, and a new start does not write over it", async ({
  page,
}) => {
  await openStart(page, "Gameplay loop");
  await page.getByLabel("Name of the diagram").fill("My loop");
  const card = page.locator(".saved-work").filter({ visible: true });
  await card.getByLabel("Name of your work").fill("Loop");
  await button(page, "Save as new").click();
  await expect(card.getByText("Saved “Loop”.")).toBeVisible();
  await button(page, "Start diagrams").click();
  await button(page, "Open the diagram: Dialogue tree").click();
  await expect(card.getByText("Open now")).toHaveCount(0);
  await expect(button(page, "Save changes to Loop")).toHaveCount(0);
  await page.getByLabel("Name of the diagram").fill("My talk");
  await page.waitForTimeout(700);
  await page.reload();
  await expect(card.getByText("Not saved last time")).toBeVisible();
  await card
    .getByRole("button", { name: /^Continue/ })
    .first()
    .click();
  await expect(page.getByLabel("Name of the diagram")).toHaveValue("My talk");
  page.once("dialog", (dialog) => void dialog.accept());
  await button(page, "Open Loop").click();
  await expect(page.getByLabel("Name of the diagram")).toHaveValue("My loop");
});

test("every game template opens, as 2D and 3D", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/#/planner?tab=games");
  const names = page.getByRole("button", { name: /^Show the template: / });
  await expect(names).toHaveCount(23);
  for (let i = 0; i < 23; i++) {
    await names.nth(i).click();
    await expect(page.locator(".plan-guide .card")).toHaveCount(17);
    const picture = page.locator(".plan-picture").filter({ visible: true });
    for (const view of ["2D", "3D"]) {
      const choice = button(page, view);
      if (await choice.count()) await choice.click();
      expect(
        await picture.evaluate(async (image: HTMLImageElement) => {
          await image.decode();
          return image.naturalWidth;
        }),
      ).toBeGreaterThan(300);
    }
    expect(await wide(page)).toBeLessThanOrEqual(0);
    await button(page, "All game templates").click();
  }
  await button(page, "Show the template: Survival").click();
  await button(page, "Godot").click();
  await expect(page.locator(".plan-systems")).toContainText(
    "CharacterBody3D or CharacterBody2D with move_and_slide.",
  );
  await button(page, "Change this plan in the editor").click();
  await expect(page.getByLabel("Name of the diagram")).toHaveValue(
    "Survival 3D",
  );
  await choose(page, "Crafting");
  await expect(page.getByLabel("Explanation")).toHaveValue(/To do: Recipes/);
});

test("the planner is found by search", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  await page
    .getByRole("searchbox")
    .or(page.getByRole("combobox"))
    .first()
    .fill("game planner");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Game Planner" }),
  ).toBeVisible();
});

test("the editor speaks Arabic", async ({ page }) => {
  await openArabic(page, "/planner?tab=editor");
  await expect(
    page.getByRole("heading", { name: "مخطط الألعاب" }),
  ).toBeVisible();
  await button(page, "سؤال").click();
  await expect(page.locator(".react-flow__node").last()).toContainText("سؤال");
  expect(await wide(page)).toBeLessThanOrEqual(0);
});

test("the diagrams of the course Plan Your Game open completely", async ({
  page,
}) => {
  const folder = "scripts/learning-content/plans/";
  const files = readdirSync(folder).filter((name) => name.endsWith(".drawio"));
  expect(files).toHaveLength(17);
  await page.goto("/#/planner?tab=editor");
  await expect(page.locator(".plan-paper")).toBeVisible();
  for (const name of files) {
    const text = readFileSync(folder + name, "utf8");
    await button(page, "Empty diagram").click();
    await expect(page.locator(".react-flow__node")).toHaveCount(0);
    await page.getByLabel("Open a draw.io file").setInputFiles(folder + name);
    const parts = page.locator(".react-flow__node");
    await expect(parts, name).toHaveCount(text.match(/vertex="1"/g)!.length);
    await expect(page.locator(".react-flow__edge"), name).toHaveCount(
      text.match(/edge="1"/g)?.length ?? 0,
    );
    // Every part got a text of its own while the videos were made.
    for (const label of await parts.evaluateAll((all) =>
      all.map((part) => part.getAttribute("aria-label")!),
    )) {
      const [shape, ...words] = label.split(": ");
      expect(words.join(": "), name).not.toBe(shape);
    }
  }
});
