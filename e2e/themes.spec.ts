import { expect, test, type Page } from "@playwright/test";
import { presets, themeStyle } from "../src/features/settings/themes";

// Every lab has to be readable in every theme. A new theme in `presets` is
// measured as well. A new lab needs a line in `labs`.
const styles = [
  ...presets.map(({ id, colors }) => ({
    id,
    data: "dark",
    values: themeStyle(colors),
  })),
  // The older themes come from the style sheets.
  ...["dark", "light", "midnight", "studio"].map((data) => ({
    id: "older " + data,
    data,
    values: {} as Record<string, string>,
  })),
];

/** A shape, the colour that shows it, and the shape or colour behind it. */
type Pair = [shape: string, paint: "fill" | "stroke", behind: string];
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

/** Runs in the page: everything that has less contrast than it needs. */
function measure(pairs: Pair[]) {
  const pen = Object.assign(document.createElement("canvas"), {
    width: 1,
    height: 1,
  }).getContext("2d", { willReadFrequently: true })!;
  const known = new Map<string, number[]>();
  const read = (color: string) => {
    let found = known.get(color);
    if (!found) {
      pen.clearRect(0, 0, 1, 1);
      pen.fillStyle = color;
      pen.fillRect(0, 0, 1, 1);
      found = [...pen.getImageData(0, 0, 1, 1).data];
      known.set(color, found);
    }
    return found;
  };
  const over = (top: number[], below: number[]) =>
    [0, 1, 2].map((i) => (top[i] * top[3] + below[i] * (255 - top[3])) / 255);
  const light = (color: number[]) => {
    const [r, g, b] = color.map((value) => {
      const part = value / 255;
      return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
    });
    return r * 0.2126 + g * 0.7152 + b * 0.0722;
  };
  const ratio = (a: number[], b: number[]) => {
    const [low, high] = [light(a), light(b)].sort((x, y) => x - y);
    return (high + 0.05) / (low + 0.05);
  };
  const root = getComputedStyle(document.documentElement);
  const behind = (element: Element | null): number[] => {
    if (!element) return read(root.getPropertyValue("--bg"));
    const own = read(getComputedStyle(element).backgroundColor);
    return own[3] === 255
      ? own.slice(0, 3)
      : over(own, behind(element.parentElement));
  };
  const wrong = new Set<string>();
  const judge = (name: string, a: number[], b: number[], least: number) => {
    const value = ratio(a, b);
    if (value < least)
      wrong.add(`${name} has ${value.toFixed(2)}, needs ${least}`);
  };
  const seen = (element: Element) =>
    element.checkVisibility({ opacityProperty: true });
  const one = (selector: string) => {
    const found = [...document.querySelectorAll(selector)].find(seen);
    if (!found) wrong.add(selector + " is missing");
    return found;
  };

  for (const [shape, paint, back] of pairs) {
    const front = one(shape);
    const below = back.startsWith("--")
      ? read(root.getPropertyValue(back))
      : one(back);
    if (!front || !below) continue;
    const style = below instanceof Element && getComputedStyle(below);
    judge(
      `${shape} on ${back}`,
      read(getComputedStyle(front)[paint]),
      style
        ? read(
            style.fill === "none" || below.matches("line")
              ? style.stroke
              : style.fill,
          )
        : (below as number[]),
      3,
    );
  }
  // Parts of the page that are boxes and not shapes.
  const boxes: [string, string, string?][] = [
    [".sidebar nav a.active svg", "color"],
    [".timeline .playhead", "backgroundColor"],
    [".timeline .keyframe", "borderTopColor", "::before"],
    [".shot-bar i", "backgroundColor"],
    [".shot-bar span", "borderTopColor"],
    [".shot-bar b", "backgroundColor"],
    ['.storyboard button[aria-pressed="true"]', "borderTopColor"],
    [".physics-legend .yours", "backgroundColor", "::before"],
    [".physics-legend .original", "borderTopColor", "::before"],
  ];
  for (const [selector, property, part] of boxes)
    for (const element of document.querySelectorAll(selector))
      if (seen(element))
        judge(
          selector,
          read(getComputedStyle(element, part)[property as "backgroundColor"]),
          behind(element.parentElement),
          3,
        );
  for (const line of document.querySelectorAll(".timeline .track"))
    if (seen(line))
      judge(
        "the line of the timeline",
        read(
          getComputedStyle(line).backgroundImage.match(
            /(rgb|color)\([^)]*\)/,
          )![0],
        ),
        behind(line.parentElement),
        3,
      );
  for (const icon of document.querySelectorAll(".work-goals svg"))
    if (seen(icon))
      judge("goal icon", read(getComputedStyle(icon).color), behind(icon), 3);

  const words = document.createTreeWalker(
    document.querySelector("main")!,
    NodeFilter.SHOW_TEXT,
  );
  while (words.nextNode()) {
    const text = words.currentNode.textContent!.trim();
    const element = words.currentNode.parentElement!;
    if (!text || !seen(element) || element.closest(":disabled, option"))
      continue;
    const style = getComputedStyle(element);
    const picture = element.closest("svg");
    const back = behind(picture ?? element);
    judge(
      `text "${text.slice(0, 30)}"`,
      over(read(picture ? style.fill : style.color), back),
      back,
      4.5,
    );
  }
  return [...wrong];
}

for (const { path, pairs, prepare } of labs)
  test(`the lab can be read in every theme: ${path}`, async ({
    page,
  }, info) => {
    await page.addInitScript(() =>
      localStorage.setItem("gamedev:first-guide:v1", "done"),
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#/" + path);
    await expect(
      page.locator(".work-layout").filter({ visible: true }),
    ).toBeVisible();
    await prepare?.(page);
    await page.addStyleTag({
      content:
        "*, *::before, *::after { transition: none !important; animation: none !important }",
    });
    const wrong: string[] = [];
    for (const { id, data, values } of styles) {
      await page.evaluate(
        ([data, values, names]) => {
          const root = document.documentElement;
          for (const name of names) root.style.removeProperty(name);
          root.dataset.theme = data;
          for (const [name, value] of Object.entries(values))
            root.style.setProperty(name, value);
        },
        [data, values, Object.keys(styles[0].values)] as const,
      );
      for (const line of await page.evaluate(measure, pairs))
        wrong.push(`${id}: ${line}`);
      if (["pure-light", "high-contrast", "royal-gold"].includes(id))
        await page.screenshot({ path: info.outputPath(id + ".png") });
    }
    expect(wrong).toEqual([]);
  });
