import { expect, test, type Page } from "@playwright/test";
import { openArabic } from "./open-arabic";

/** Stands in for the desktop app, which stores each account on its own. */
async function openApp(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("gamedev:first-guide:v1", "done");
    const id = sessionStorage.getItem("user") ?? "learner";
    const key = "profile:" + id;
    const user =
      id === "guest"
        ? null
        : {
            id,
            name: "Test " + id,
            email: id,
            role: "free",
            avatar: "",
            username: id,
            must_change: false,
            admin_mode: false,
          };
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
          const saved = JSON.parse(localStorage.getItem(key) ?? "{}") as Record<
            string,
            string | null
          >;
          if (command === "local_profile_snapshot") return saved;
          if (command === "local_state_batch") {
            if (args.owner !== (user?.id ?? null)) throw "Account changed.";
            if (sessionStorage.getItem("full")) throw "database is full";
            Object.assign(saved, args.values);
            localStorage.setItem(key, JSON.stringify(saved));
            return null;
          }
          if (command === "local_content") return { content: {}, revision: 1 };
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
  });
}
const card = (page: Page) => page.locator(".saved-work");
const button = (page: Page, name: string) =>
  card(page).getByRole("button", { name, exact: true });
const slider = (page: Page, name: string) =>
  page.getByRole("slider", { name, exact: true });
async function save(page: Page, name: string) {
  await card(page).getByLabel("Name of your work").fill(name);
  await button(page, "Save as new").click();
  await expect(card(page).getByText(`Saved “${name}”.`)).toBeVisible();
}

test("a physics setup is saved, changed, renamed and deleted", async ({
  page,
}, info) => {
  await openApp(page);
  await page.goto("/#/physics");
  await page.getByRole("button", { name: "Moon" }).click();
  await save(page, "Moon crate");
  await expect(card(page)).toContainText("Open now");
  await page.reload();
  await expect(slider(page, "Gravity")).toHaveValue("9.81");
  await button(page, "Open Moon crate").click();
  await expect(slider(page, "Gravity")).toHaveValue("1.62");

  await slider(page, "Mass").press("End");
  await expect(card(page)).toContainText("Not saved yet");
  // Answering "no" keeps the change.
  page.once("dialog", (dialog) => void dialog.dismiss());
  await button(page, "Open Moon crate").click();
  await expect(slider(page, "Mass")).toHaveValue("10");
  await button(page, "Save changes to Moon crate").click();
  await expect(card(page)).toContainText("Open now");
  await page.screenshot({
    path: info.outputPath("saved-work.png"),
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);

  await button(page, "Rename Moon crate").click();
  await card(page).getByLabel("New name").fill("Heavy crate");
  await button(page, "Save").click();
  await page.reload();
  await button(page, "Open Heavy crate").click();
  await expect(slider(page, "Mass")).toHaveValue("10");
  await card(page).getByLabel("Name of your work").fill("heavy crate");
  await button(page, "Save as new").click();
  await expect(card(page).getByRole("alert")).toContainText("already have");

  page.once("dialog", (dialog) => void dialog.accept());
  await button(page, "Delete Heavy crate").click();
  await page.reload();
  await expect(button(page, "Save as new")).toBeVisible();
  await expect(card(page).getByRole("listitem")).toHaveCount(0);
});

test("an animation and a cutscene open as they were saved", async ({
  page,
}) => {
  await openApp(page);
  await page.goto("/#/animation");
  await page.getByRole("button", { name: "12 frames a second" }).click();
  await page.getByLabel("Loop", { exact: true }).uncheck();
  await slider(page, "Height").press("End");
  await save(page, "High jump");
  await page.goto("/#/cinematics");
  await page.getByRole("button", { name: "Add shot" }).click();
  await page.getByRole("button", { name: "Tower", exact: true }).click();
  await save(page, "Tower intro");
  await expect(button(page, "Open High jump")).toHaveCount(0);
  await page.reload();
  await button(page, "Open Tower intro").click();
  await expect(page.locator(".storyboard li")).toHaveCount(4);
  await expect(page.locator(".storyboard")).toContainText("Tower");
  await page.goto("/#/animation");
  await button(page, "Open High jump").click();
  await expect(page.getByLabel("Loop", { exact: true })).not.toBeChecked();
  await expect(
    page.getByRole("button", { name: "12 frames a second" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /^Keyframe 2 at/ }).click();
  await expect(slider(page, "Height")).toHaveValue("5");
});

test("accounts and guests do not see each other's work", async ({ page }) => {
  await openApp(page);
  await page.goto("/#/physics");
  await save(page, "Private crate");
  for (const other of ["second", "guest"]) {
    await page.evaluate((id) => sessionStorage.setItem("user", id), other);
    await page.reload();
    await expect(button(page, "Save as new")).toBeVisible();
    await expect(page.getByText("Private crate")).toHaveCount(0);
  }
  await expect(card(page)).toContainText("every guest here can open it");
  await save(page, "Guest crate");
  await page.evaluate(() => sessionStorage.setItem("user", "learner"));
  await page.reload();
  await expect(button(page, "Open Private crate")).toBeVisible();
  await expect(page.getByText("Guest crate")).toHaveCount(0);
});

test("a problem with the device is shown", async ({ page }) => {
  await openApp(page);
  await page.goto("/#/physics");
  await expect(card(page)).toBeVisible();
  await page.evaluate(() => sessionStorage.setItem("full", "1"));
  await card(page).getByLabel("Name of your work").fill("Crate");
  await button(page, "Save as new").click();
  await expect(card(page).getByRole("alert")).toContainText(
    "could not be saved",
  );
});

test("the web version keeps a guest's work, also in Arabic", async ({
  page,
}, info) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
  await openArabic(page, "/physics");
  await card(page).getByLabel("اسم عملك").fill("صندوق القمر");
  await button(page, "حفظ كعمل جديد").click();
  await expect(button(page, "افتح صندوق القمر")).toBeVisible();
  await card(page).screenshot({ path: info.outputPath("saved-work-ar.png") });
  await page.reload();
  await expect(button(page, "افتح صندوق القمر")).toBeVisible();
});
