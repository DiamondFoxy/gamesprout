import { expect, type Page } from "@playwright/test";

export async function openArabic(page: Page, route: string, studio = false) {
  await page.addInitScript((studio) => {
    localStorage.setItem("gamedev:first-guide:v1", "done");
    if (!localStorage.getItem("app-preferences"))
      localStorage.setItem(
        "app-preferences",
        JSON.stringify({
          state: {
            preferences: {
              language: "ar",
              theme: studio ? "studio" : "dark",
              scale: 100,
              density: "comfortable",
              accent: "#6c5ce7",
              fontSize: 16,
              codeTheme: "dark",
              frame: "none",
              badge: "",
              profileIcon: "",
              banner: "",
              sidebar: [],
              widgets: [],
              surface: "",
              pinned: [],
            },
          },
          version: 0,
        }),
      );
    // A signed-in account keeps its settings in its own profile.
    if (!localStorage.getItem("test-profile"))
      localStorage.setItem(
        "test-profile",
        JSON.stringify({
          "app-preferences": localStorage.getItem("app-preferences"),
        }),
      );
  }, studio);
  await page.goto("/#" + route);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
}
