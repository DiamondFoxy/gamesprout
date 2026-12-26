import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { openArabic } from "./open-arabic";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
});
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).filter({ visible: true });
const part = (page: Page, text: string) =>
  page.locator(".react-flow__node").filter({ hasText: text });
const wide = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
async function plan(page: Page, idea: string) {
  await page.getByLabel("Your idea").fill(idea);
  await button(page, "Make a plan").click();
}

/** Plays the desktop app's part, with a model that always gives these answers. */
async function desktop(page: Page, model: string | null, answers: string[]) {
  test.skip(test.info().project.name === "phone", "Desktop app only");
  await page.addInitScript(
    ({ model, answers }) => {
      const asked: unknown[] = [];
      const user = {
        ...{ id: "33333333-3333-4333-8333-333333333333", name: "Plan Tester" },
        ...{ email: "plan-tester", role: "free", avatar: "" },
        ...{ username: "plan_tester", must_change: false, admin_mode: false },
      };
      let next = 1;
      Object.assign(window, {
        asked,
        isTauri: true,
        __TAURI_INTERNALS__: {
          metadata: {
            currentWindow: { label: "main" },
            currentWebview: { windowLabel: "main", label: "main" },
          },
          transformCallback: () => next++,
          unregisterCallback: () => undefined,
          convertFileSrc: (path: string) => path,
          invoke: async (command: string, args: Record<string, string>) => {
            if (command === "ai_status")
              return {
                ...{ supported: true, runtimeInstalled: true, runtimeSize: 1 },
                ...{ ramTotal: 17e9, ramFree: 9e9, cores: 8, models: [] },
                ...{ running: model, context: 4096, mode: "auto", device: "" },
              };
            if (command === "ai_chat") {
              asked.push(args);
              const text = answers.shift();
              if (!text) throw "The AI is not responding. Start it again.";
              return { text, stopped: text === "stopped" };
            }
            if (command === "local_account") {
              if (args.action === "bootstrap")
                return { user, needsAdmin: false };
              if (args.action === "session") return user;
              if (args.action === "accounts") return [user];
              if (args.action === "linkedAccounts") return { providers: [] };
            }
            if (command === "local_profile_snapshot") return {};
            return null;
          },
        },
      });
    },
    { model, answers },
  );
}
const asked = (page: Page) =>
  page.evaluate(
    () =>
      (window as unknown as { asked: { schema: { type: string } }[] }).asked,
  );

test("an idea becomes a plan that can be changed and saved", async ({
  page,
}, info) => {
  await page.goto("/#/planner?tab=idea");
  await expect(button(page, "Make a plan")).toBeDisabled();
  await button(page, "A simple puzzle game for phones without enemies").click();
  await expect(page.getByLabel("Your idea")).toHaveValue(/puzzle/);
  await plan(
    page,
    "A 3D multiplayer survival game where friends craft tools and build a base",
  );
  await expect(page.getByText("Size of this game: Large")).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Kind of game" }),
  ).toHaveValue("survival");
  await expect(page.getByRole("combobox", { name: "Players" })).toHaveValue(
    "friends",
  );
  await expect(page.getByText(/Found in your text:/)).toContainText("craft");
  for (const name of ["Architecture", "Development roadmap", "Gameplay loop"])
    await expect(
      page.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Database design" }),
  ).toHaveCount(0);
  await page.getByRole("combobox", { name: "Players" }).selectOption("many");
  await expect(
    page.getByRole("heading", { name: "Database design" }),
  ).toBeVisible();
  await expect(page.getByText("Size of this game: Very large")).toBeVisible();

  await page.getByText("Change the systems of this game").click();
  // Crafting cannot work without it.
  await expect(page.getByLabel(/^Inventory/)).toBeDisabled();
  await page.getByLabel(/^Quests/).check();
  await page.getByLabel(/^Hunger, warmth/).uncheck();
  await page.getByLabel("Name of the game").fill("Night Camp");
  expect(await wide(page)).toBeLessThanOrEqual(0);
  await page.screenshot({ path: info.outputPath("plan.png"), fullPage: true });

  const text = page.waitForEvent("download");
  await button(page, "Save the plan as text").click();
  const plain = readFileSync(await (await text).path(), "utf8");
  expect((await text).suggestedFilename()).toBe("Night Camp.md");
  expect(plain).toContain("# Night Camp");
  expect(plain).toContain("- [ ] Quests: ");
  expect(plain).not.toContain("Hunger, warmth and energy:");
  const file = page.waitForEvent("download");
  await button(page, "Save all diagrams for draw.io").click();
  const saved = await (await file).path();
  expect(readFileSync(saved, "utf8").match(/<diagram /g)).toHaveLength(5);

  await page.getByLabel("Name of your work").fill("Camp");
  await button(page, "Save as new").click();
  await button(page, "Open the diagram: Multiplayer network").click();
  await expect(page.getByLabel("Name of the diagram")).toHaveValue(
    "Night Camp: network",
  );
  await expect(part(page, "Game servers")).toBeVisible();
  // The file with five pages opens again.
  await page.getByLabel("Open a draw.io file").setInputFiles({
    name: "plan.drawio",
    mimeType: "application/xml",
    buffer: readFileSync(saved),
  });
  await expect(
    page.getByRole("group", { name: "Pages" }).getByRole("button"),
  ).toHaveCount(5);

  await page.goto("/#/planner?tab=idea");
  await page.reload();
  await expect(page.getByLabel("Your idea")).toHaveValue("");
  await button(page, "Open Camp").click();
  await expect(page.getByLabel("Name of the game")).toHaveValue("Night Camp");
  await expect(page.getByRole("combobox", { name: "Players" })).toHaveValue(
    "many",
  );
});

test("asks for the kind when no word names it, and refuses other topics", async ({
  page,
}) => {
  await page.goto("/#/planner?tab=idea");
  await plan(page, "What is the weather forecast for tomorrow?");
  await expect(page.getByText(/I specialize in gaming/)).toBeVisible();
  await plan(page, "My grandma crosses a desert with one bottle");
  await expect(
    page.getByRole("heading", { name: "Which kind of game is the closest?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Story-driven adventure" }).click();
  await expect(
    page.getByRole("combobox", { name: "Kind of game" }),
  ).toHaveValue("adventure");
});

test("the idea generator hands its idea to the planner", async ({ page }) => {
  await page.goto("/#/assistant?tab=ideas");
  const pitch = await page.locator(".ai-ideas p").first().innerText();
  await page.getByRole("link", { name: "Plan this game" }).click();
  await expect(page.getByLabel("Your idea")).toHaveValue(pitch);
  await button(page, "Make a plan").click();
  await expect(page.getByText(/^Size of this game/)).toBeVisible();
});

test("words change a diagram, in one step back", async ({ page }) => {
  await page.goto("/#/planner?tab=editor");
  await expect(part(page, "Player")).toBeVisible();
  const wish = page.getByLabel("Change the diagram with words");
  await wish.fill("Add Shop after Player, connect Shop to Interface");
  await wish.press("Enter");
  await expect(page.getByText("Added “Shop”.")).toBeVisible();
  await expect(
    page.getByText("Connected “Shop” to “Interface”."),
  ).toBeVisible();
  await expect(part(page, "Shop")).toBeVisible();
  await wish.fill("Remove the dragon");
  await wish.press("Enter");
  await expect(
    page.getByText(/I could not do this: “Remove the dragon”/),
  ).toBeVisible();
  await button(page, "Undo").click();
  await expect(part(page, "Shop")).toHaveCount(0);
  expect(await wide(page)).toBeLessThanOrEqual(0);
});

test("the planner works in Arabic", async ({ page }) => {
  await openArabic(page, "/planner?tab=idea");
  await page
    .getByLabel("فكرتك")
    .fill("لعبة بقاء ثلاثية الأبعاد فيها صناعة وبدون أعداء");
  await button(page, "أنشئ خطة").click();
  await expect(page.getByLabel("نوع اللعبة")).toHaveValue("survival");
  await expect(page.getByText(/وُجد في نصك/)).toContainText("Crafting");
  await page.goto("/#/planner?tab=editor");
  const wish = page.getByLabel("غيّر المخطط بالكلمات");
  await wish.fill("أضف متجر بعد Player");
  await wish.press("Enter");
  await expect(part(page, "متجر")).toBeVisible();
});

test("a model reads ideas without usual words", async ({ page }) => {
  await desktop(page, "standard", [
    JSON.stringify({
      ...{ kind: "survival", view: "3d", players: "one", title: "Dry" },
      systems: ["stamina", "dialogue", "server"],
    }),
  ]);
  await page.goto("/#/planner?tab=idea");
  await expect(page.getByText(/The local AI helps/)).toBeVisible();
  // A clear word needs no model.
  await plan(page, "A 2D platformer");
  await expect(
    page.getByRole("combobox", { name: "Kind of game" }),
  ).toHaveValue("platformer");
  expect(await asked(page)).toHaveLength(0);
  await page
    .getByLabel("Your idea")
    .fill("My grandma crosses a desert with one bottle");
  await button(page, "Make the plan again").click();
  await expect(
    page.getByRole("combobox", { name: "Kind of game" }),
  ).toHaveValue("survival");
  await expect(page.getByLabel("Name of the game")).toHaveValue("Dry");
  expect((await asked(page))[0].schema.type).toBe("object");
  // Its other thoughts are only proposed, and never the online parts.
  const more = page.getByRole("group", { name: "Ideas of the AI" });
  await expect(more.getByRole("button")).toHaveCount(1);
  await more.getByRole("button", { name: "Add Dialogue" }).click();
  await expect(more).toHaveCount(0);
  // Without an answer, the learner still gets on.
  await page.getByLabel("Your idea").fill("A cloud that is sad");
  await button(page, "Make the plan again").click();
  await expect(page.getByText(/The AI is not responding/)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /Which kind of game/ }),
  ).toBeVisible();
});

test("a small model is not asked", async ({ page }) => {
  await desktop(page, "lite", ["{}"]);
  await page.goto("/#/planner?tab=idea");
  await expect(page.getByText(/The running model is too small/)).toBeVisible();
  await plan(page, "A cloud that is sad");
  await expect(
    page.getByRole("heading", { name: /Which kind of game/ }),
  ).toBeVisible();
  expect(await asked(page)).toHaveLength(0);
});

test("the steps of a model wait for a yes", async ({ page }) => {
  const steps = JSON.stringify({
    steps: [
      { do: "remove", part: "Enemies" },
      { do: "remove", part: "Dragon" },
    ],
  });
  await desktop(page, "advanced", [steps, steps, '{"steps":[]}']);
  await page.goto("/#/planner?tab=editor");
  const wish = page.getByLabel("Change the diagram with words");
  const enemies = part(page, "Enemies");
  for (const answer of ["Discard", "Accept"]) {
    await wish.fill("My game is peaceful");
    await wish.press("Enter");
    await expect(page.getByText("The AI proposes:")).toBeVisible();
    await expect(page.getByText("Removed “Enemies”.")).toHaveCount(1);
    await expect(enemies).toHaveCount(1);
    await button(page, answer).click();
  }
  await expect(enemies).toHaveCount(0);
  await wish.fill("Sing a song");
  await wish.press("Enter");
  await expect(page.getByText(/I could not do this/)).toBeVisible();
  await button(page, "Undo").click();
  await expect(enemies).toHaveCount(1);
});
