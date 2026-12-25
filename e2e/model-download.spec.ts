import { expect, test, type Page } from "@playwright/test";
import { openArabic } from "./open-arabic";

/** Stands in for the desktop app with a 2.0 GB model. */
async function openApp(page: Page, partial: number, installed = false) {
  await page.addInitScript(
    ({ partial, installed }) => {
      localStorage.setItem("gamedev:first-guide:v1", "done");
      const state = { partial, installed, pause: () => undefined as void };
      let next = 1;
      const callbacks = new Map<number, (value: unknown) => void>();
      Object.assign(window, {
        isTauri: true,
        __TAURI_INTERNALS__: {
          metadata: {
            currentWindow: { label: "main" },
            currentWebview: { windowLabel: "main", label: "main" },
          },
          transformCallback(callback: (value: unknown) => void) {
            callbacks.set(next, callback);
            return next++;
          },
          unregisterCallback() {},
          convertFileSrc: (path: string) => path,
          async invoke(command: string, args: Record<string, unknown> = {}) {
            if (command === "local_profile_snapshot")
              return JSON.parse(localStorage.getItem("test-profile") ?? "{}");
            if (command === "local_content")
              return { content: {}, revision: 1 };
            if (command === "local_account")
              return args.action === "bootstrap"
                ? { user: null, needsAdmin: false }
                : null;
            if (command === "ai_status")
              return {
                supported: true,
                runtimeInstalled: true,
                runtimeSize: 3e7,
                ramTotal: 16 * 1024 ** 3,
                ramFree: 8 * 1024 ** 3,
                cores: 8,
                models: [
                  {
                    id: "standard",
                    name: "Test model",
                    profile: "Standard",
                    ram: 8,
                    context: 4096,
                    size: 2e9,
                    installed: state.installed,
                    partial: state.partial,
                  },
                  {
                    id: "advanced",
                    name: "Larger test model",
                    profile: "Advanced",
                    // Only the last test has a computer that fits this one.
                    ram: state.installed ? 12 : 24,
                    context: 8192,
                    size: 3e9,
                    installed: false,
                    partial: 0,
                  },
                ],
                running: null,
                context: null,
                mode: null,
                device: null,
              };
            if (command === "ai_download") {
              const { id } = args.onProgress as { id: number };
              state.partial = Math.max(state.partial, 5e8);
              callbacks.get(id)?.({
                index: 0,
                message: { file: "Test", received: state.partial, total: 2e9 },
              });
              return new Promise((_, reject) => {
                state.pause = () =>
                  reject("Download paused. The part that is done is kept.");
              });
            }
            if (command === "ai_cancel_download") return state.pause();
            if (command === "ai_remove") state.partial = 0;
            return null;
          },
        },
      });
    },
    { partial, installed },
  );
}
const desktopOnly = () =>
  test.skip(
    test.info().project.name !== "desktop",
    "Phones do not run a model.",
  );

test("a paused download can continue or be deleted", async ({ page }, info) => {
  desktopOnly();
  await openApp(page, 0);
  await page.goto("/#/assistant");
  await expect(page.getByText("already downloaded")).toHaveCount(0);
  await page.getByRole("button", { name: "Download 2.0 GB" }).click();
  await expect(
    page.getByText("Downloading Test: 500 MB of 2.0 GB"),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Delete unfinished download" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Pause download" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Download paused" }),
  ).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(
    page.getByText("500 MB of 2.0 GB is already downloaded."),
  ).toBeVisible();
  const again = page.getByRole("button", {
    name: "Continue download (1.5 GB left)",
  });
  await expect(again).toBeVisible();
  await page.locator(".ai-model").screenshot({
    path: info.outputPath("download-paused.png"),
  });
  await again.click();
  await page.getByRole("button", { name: "Pause download" }).click();
  page.once("dialog", (dialog) => void dialog.dismiss());
  const remove = page.getByRole("button", {
    name: "Delete unfinished download",
  });
  await remove.click();
  await expect(again).toBeVisible();
  page.once("dialog", (dialog) => void dialog.accept());
  await remove.click();
  await expect(
    page.getByRole("button", { name: "Download 2.0 GB" }),
  ).toBeVisible();
  await expect(remove).toHaveCount(0);
});

test("an unfinished download from last time continues in Arabic", async ({
  page,
}, info) => {
  desktopOnly();
  await openApp(page, 12e8);
  await openArabic(page, "/assistant");
  await expect(
    page.getByRole("button", { name: /^متابعة التنزيل .*800 MB/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "حذف التنزيل غير المكتمل" }),
  ).toBeVisible();
  await page.locator(".ai-model").screenshot({
    path: info.outputPath("download-ar.png"),
  });
});

test("a downloaded model is chosen before a larger recommended one", async ({
  page,
}) => {
  desktopOnly();
  await openApp(page, 0, true);
  await page.goto("/#/assistant");
  await expect(page.getByRole("button", { name: "Turn on" })).toBeVisible();
  const model = page.getByLabel("Model");
  await expect(model).toHaveValue("standard");
  await model.selectOption("advanced");
  await expect(
    page.getByRole("button", { name: "Download 3.0 GB" }),
  ).toBeVisible();
});
