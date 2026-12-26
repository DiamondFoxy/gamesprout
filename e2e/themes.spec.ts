import { expect, test, type Page } from "@playwright/test";
import { measureThemes, openStill, type Pair } from "./contrast";

// Everything has to be readable in every theme. A new lab needs a line in
// `labs`, and a new page a line in the list at the end.
const press = (page: Page, name: string) =>
  page
    .locator(".work-layout")
    .getByRole("button", { name, exact: true })
    .filter({ visible: true })
    .click();
const slider = (page: Page, name: string) =>
  page.getByRole("slider", { name, exact: true });
const labs: {
  path: string;
  pairs: Pair[];
  prepare?: (page: Page) => Promise<void>;
}[] = [
  {
    path: "physics",
    pairs: [
      [".floor", "fill", "--bg"],
      [".path.yours", "stroke", "--bg"],
      [".path.original", "stroke", "--bg"],
      [".crate.yours", "fill", "--bg"],
      [".crate.original", "stroke", "--bg"],
    ],
  },
  {
    path: "physics?tab=joints",
    pairs: [
      [".crate.yours", "fill", "--bg"],
      [".joint", "stroke", "--bg"],
      [".hook", "fill", "--bg"],
    ],
  },
  {
    path: "physics?tab=hits",
    // The hitbox is awake.
    prepare: (page) => page.getByRole("slider", { name: /^Time/ }).fill("0.35"),
    pairs: [
      [".fight-box.hero polygon", "stroke", "--bg"],
      [".fight-box.body polygon", "stroke", "--bg"],
      [".fight-box.hit polygon", "stroke", "--bg"],
    ],
  },
  {
    path: "animation",
    pairs: [
      [".floor", "fill", "--bg"],
      [".dots circle", "fill", "--bg"],
      [".box.now rect", "fill", "--bg"],
      [".box.now circle", "fill", ".box.now rect"],
    ],
  },
  { path: "animation?tab=sprites", pairs: [[".cell.now", "stroke", "--card"]] },
  {
    path: "animation?tab=bones",
    prepare: (page) => press(page, "Pull the hand"),
    pairs: [
      [".robot rect", "stroke", "--bg"],
      [".robot .eye", "fill", ".robot rect"],
      [".limb line:last-child", "stroke", "--bg"],
      [".limb line:last-child", "stroke", ".limb .edge"],
      [".arm .bone", "fill", ".limb line:last-child"],
      [".arm circle.hand", "fill", "--bg"],
      [".arm .ball", "stroke", "--bg"],
    ],
  },
  {
    path: "animation?tab=3d",
    // The box fits, and the camera looks at its face.
    prepare: async (page) => {
      await slider(page, "Position X").fill("2");
      await slider(page, "Position Y").fill("1");
      await slider(page, "Position Z").fill("1");
      await press(page, "Turn");
      await slider(page, "Rotation Y").fill("45");
      await press(page, "Scale");
      await slider(page, "Scale X").fill("2");
      await slider(page, "Camera around").fill("170");
      await slider(page, "Camera height").fill("30");
    },
    pairs: [
      [".floor .axis-x", "stroke", "--bg"],
      [".floor .axis-z", "stroke", "--bg"],
      [".arrows .axis-x line", "stroke", "--bg"],
      [".arrows .axis-y line", "stroke", "--bg"],
      [".arrows .axis-z line", "stroke", "--bg"],
      [".space .side-top path", "fill", "--bg"],
      [".space .eyes", "fill", ".space .side-front path"],
      [".space .target.fits", "stroke", "--bg"],
    ],
  },
  {
    path: "cinematics",
    pairs: [],
    prepare: async (page) => {
      await press(page, "Blend");
      await expect(page.locator(".shot-bar b")).toBeVisible();
    },
  },
];

for (const { path, pairs, prepare } of labs)
  test(`the lab can be read in every theme: ${path}`, async ({
    page,
  }, info) => {
    await openStill(page, path);
    await expect(
      page.locator(".work-layout").filter({ visible: true }),
    ).toBeVisible();
    await prepare?.(page);
    expect(
      await measureThemes(page, pairs, (id) => info.outputPath(id + ".png")),
    ).toEqual([]);
  });

for (const path of [
  "",
  "create",
  "create/store",
  "create/tutorials",
  "paths",
  "lesson/unity-2d-starter-path-1",
  "lesson/unity-2d-starter-path-1?step=1",
  "chapters",
  "chapters/2d/4",
  "glossary",
  "engine",
  "vscode",
  "planner",
  "planner?tab=idea",
  "planner?tab=games&game=puzzle",
  "planner?tab=editor",
  "rewards",
  "unlocks",
  "pro",
  "settings",
  "code-lab",
  "assistant",
  "resources",
  "help",
  "more",
  "profile",
  "review",
  "my-code",
])
  test(`the page can be read in every theme: ${path || "home"}`, async ({
    page,
  }, info) => {
    await openStill(page, path);
    await expect(
      page
        .locator("main")
        .getByRole("heading")
        .filter({ visible: true })
        .first(),
    ).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(
      await measureThemes(page, [], (id) => info.outputPath(id + ".png")),
    ).toEqual([]);
  });
