import { expect, test, type Page } from "@playwright/test";
import { openArabic } from "./open-arabic";

type User = "learner" | "second" | "admin" | null;
/** Stands in for the desktop app. Chats are stored per account, as in Rust. */
async function openApp(page: Page, first: User) {
  await page.addInitScript((first) => {
    localStorage.setItem("gamedev:first-guide:v1", "done");
    if (!sessionStorage.getItem("user"))
      sessionStorage.setItem("user", String(first));
    const id = sessionStorage.getItem("user")!;
    const user =
      id === "null"
        ? null
        : {
            id,
            name: "Test " + id,
            email: id,
            role: id === "admin" ? "admin" : "free",
            avatar: "",
            username: id,
            must_change: false,
            admin_mode: id === "admin",
          };
    type Store = { on: boolean; chats: Record<string, unknown>[] };
    const load = (): Store =>
      JSON.parse(
        localStorage.getItem("chats:" + id) ?? '{"on":false,"chats":[]}',
      );
    const store = (value: Store) =>
      localStorage.setItem("chats:" + id, JSON.stringify(value));
    let next = 1;
    Object.assign(window, {
      isTauri: true,
      __TAURI_INTERNALS__: {
        metadata: {
          currentWindow: { label: "main" },
          currentWebview: { windowLabel: "main", label: "main" },
        },
        transformCallback: () => next++,
        unregisterCallback() {},
        convertFileSrc: (path: string) => path,
        async invoke(command: string, args: Record<string, unknown> = {}) {
          if (command === "local_profile_snapshot")
            return JSON.parse(localStorage.getItem("test-profile") ?? "{}");
          if (command === "local_content") return { content: {}, revision: 1 };
          if (command === "ai_status")
            return {
              supported: true,
              runtimeInstalled: true,
              runtimeSize: 1,
              ramTotal: 17e9,
              ramFree: 9e9,
              cores: 8,
              models: [
                {
                  id: "standard",
                  name: "Test model",
                  profile: "Standard",
                  ram: 8,
                  context: 4096,
                  size: 1,
                  installed: true,
                  partial: 0,
                },
              ],
              running: "standard",
              context: 4096,
              mode: "auto",
              device: "Test",
            };
          if (command === "ai_chat")
            return { text: "A model answer.", stopped: false };
          if (command === "ai_chats") {
            if (args.owner !== id || !user) throw "Account changed.";
            const saved = load();
            const data = args.data as Record<string, unknown>;
            const chat = saved.chats.find((row) => row.id === data.id);
            const rest = saved.chats.filter((row) => row !== chat);
            if (args.action === "on") saved.on = true;
            if (args.action === "off") saved.on = false;
            if (args.action === "save") {
              if (!saved.on) throw "Saving chats is turned off.";
              saved.chats = [
                { at: 1766620800, ...data, title: chat?.title ?? data.title },
                ...rest,
              ];
            }
            if (args.action === "open") return chat!.entries;
            if (args.action === "rename") chat!.title = data.title;
            if (args.action === "delete") saved.chats = rest;
            if (args.action === "deleteAll") saved.chats = [];
            store(saved);
            return {
              on: saved.on,
              chats: saved.chats.map(({ id, title, at }) => ({
                id,
                title,
                at,
              })),
            };
          }
          if (command !== "local_account") return null;
          const action = String(args.action);
          if (action === "bootstrap") return { user, needsAdmin: false };
          if (action === "session") return user;
          if (action === "accounts") return user ? [user] : [];
          if (action === "linkedAccounts") return { providers: [] };
          return null;
        },
      },
    });
  }, first);
}
const stored = (page: Page, user = "learner") =>
  page.evaluate(
    (user) => localStorage.getItem("chats:" + user) ?? "",
    user as string,
  );
async function ask(page: Page, question: string) {
  await page.getByLabel("Your question").fill(question);
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("log").getByRole("heading", { name: question }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Stop" })).toHaveCount(0);
}
const toggle = (page: Page) => page.getByLabel("Save my chats on this device");

test("chats are saved only after the learner turns it on", async ({
  page,
}, info) => {
  await openApp(page, "learner");
  await page.goto("/#/assistant");
  await expect(toggle(page)).not.toBeChecked();
  await ask(page, "What does a collider do?");
  await expect(page.getByText("Chats are cleared when")).toBeVisible();
  expect(await stored(page)).not.toContain("collider");

  await toggle(page).click();
  await expect(toggle(page)).toBeChecked();
  await expect(
    page.getByText("because you asked it before saving was on"),
  ).toBeVisible();
  await ask(page, "What is a prefab?");
  await expect.poll(() => stored(page)).toContain("What is a prefab?");
  expect(await stored(page)).not.toContain("collider do");

  await page.reload();
  const chat = page.getByRole("button", {
    name: "What is a prefab?",
    exact: true,
  });
  await chat.click();
  await expect(page.getByRole("log")).toContainText("Lessons and guides used");
  await page.getByRole("button", { name: "Rename What is a prefab?" }).click();
  await page.getByLabel("Name of the chat").fill("My prefabs");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await ask(page, "How do I make a door open?");
  await expect.poll(() => stored(page)).toContain("door open");
  // The same chat grew, and kept its name.
  expect(JSON.parse(await stored(page)).chats).toHaveLength(1);
  expect(JSON.parse(await stored(page)).chats[0].title).toBe("My prefabs");
  await page.screenshot({
    path: info.outputPath("saved-chats.png"),
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);

  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Delete My prefabs" }).click();
  await expect(page.getByRole("log")).toHaveCount(0);
  expect(JSON.parse(await stored(page)).chats).toEqual([]);
});

test("turning it off asks what to do with the chats", async ({ page }) => {
  await openApp(page, "learner");
  await page.goto("/#/assistant");
  await toggle(page).click();
  await ask(page, "What is a prefab?");
  const name = page.getByRole("button", {
    name: "What is a prefab?",
    exact: true,
  });
  await expect(name).toBeVisible();
  await toggle(page).click();
  await page.getByRole("button", { name: "Keep them" }).click();
  await expect(toggle(page)).not.toBeChecked();
  await expect(name).toBeVisible();
  await ask(page, "What is a sprite?");
  expect(await stored(page)).not.toContain("sprite");
  await toggle(page).click();
  await expect(toggle(page)).toBeChecked();
  await toggle(page).click();
  await page.getByRole("button", { name: "Delete them all" }).click();
  await expect(name).toHaveCount(0);
  await expect.poll(() => stored(page)).toBe('{"on":false,"chats":[]}');
});

test("error messages, scripts and answers about them are not saved", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Phones do not run a model.");
  await openApp(page, "learner");
  await page.goto("/#/assistant");
  await toggle(page).click();
  await expect(toggle(page)).toBeChecked();
  await page.getByLabel("Attach a script").setInputFiles({
    name: "Player.cs",
    mimeType: "text/plain",
    buffer: Buffer.from("class SecretPlayer {}"),
  });
  await ask(page, "Why does my player fall?");
  const note = page.getByText("Not saved, because it used your file");
  await expect(note).toHaveCount(1);
  // The next answer can repeat the file, so it is not saved either.
  await ask(page, "Design a boss fight for my platform game");
  await expect(note).toHaveCount(2);
  await page.getByRole("button", { name: "Fix an error" }).click();
  await page.getByLabel("Paste the error message").fill("SecretError: line 3");
  await page.getByRole("button", { name: "Find the problem" }).click();
  await page.getByRole("button", { name: "Explain with AI" }).click();
  await expect(note).toHaveCount(3);
  expect(JSON.parse(await stored(page)).chats).toEqual([]);
  await page.getByRole("button", { name: "Start a new chat" }).click();
  await page.getByRole("button", { name: "Ask a question" }).click();
  await ask(page, "What is a prefab?");
  await expect.poll(() => stored(page)).toContain("prefab");
  expect(await stored(page)).not.toMatch(/Secret|player fall|boss/);
});

test("another learner, an admin and a guest do not see the chats", async ({
  page,
}) => {
  await openApp(page, "learner");
  await page.goto("/#/assistant");
  await toggle(page).click();
  await ask(page, "What is a prefab?");
  await expect.poll(() => stored(page)).toContain("prefab");
  for (const other of ["second", "admin"]) {
    await page.evaluate((id) => sessionStorage.setItem("user", id), other);
    await page.reload();
    await expect(toggle(page)).not.toBeChecked();
    await expect(page.getByText("What is a prefab?")).toHaveCount(0);
  }
  await page.evaluate(() => sessionStorage.setItem("user", "null"));
  await page.reload();
  await expect(page.getByText("Guest chats are never saved.")).toBeVisible();
  await expect(toggle(page)).toHaveCount(0);
});

test("saved chats are in Arabic too", async ({ page }, info) => {
  await openApp(page, "learner");
  await openArabic(page, "/assistant");
  await expect(
    page.getByRole("heading", { name: "المحادثات المحفوظة" }),
  ).toBeVisible();
  await page.getByLabel("حفظ محادثاتي على هذا الجهاز").click();
  await page.getByLabel("سؤالك").fill("What is a prefab?");
  await page.getByRole("button", { name: "اسأل", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "What is a prefab?", exact: true }),
  ).toBeVisible();
  await page.locator(".ai-chats").screenshot({
    path: info.outputPath("saved-chats-ar.png"),
  });
});
