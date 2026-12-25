import { execFileSync } from "node:child_process";
import { expect, test } from "vitest";
import { productName } from "../package.json";
import { appConfig } from "./app.config";
import { tr } from "./i18n";
import { usePreferences } from "./lib/preferences";

test("the app name comes from package.json", () => {
  expect(appConfig.name).toBe(productName);
  expect(tr("{app} logo")).toBe(productName + " logo");
  usePreferences.getState().set({ language: "ar" });
  expect(tr("{app} logo")).toBe(`شعار \u2068${productName}\u2069`);
  usePreferences.setState(usePreferences.getInitialState());
});
test("no file repeats the name or kept an old one", () => {
  expect(
    execFileSync("node", ["scripts/app-name.mjs", "--check"], {
      encoding: "utf8",
    }),
  ).toContain("the same everywhere");
});
