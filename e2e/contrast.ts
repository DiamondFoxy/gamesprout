import type { Page } from "@playwright/test";
import { presets, themeStyle } from "../src/features/settings/themes";

/** Every theme. A new one in `presets` is measured as well. */
export const styles = [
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
export type Pair = [shape: string, paint: "fill" | "stroke", behind: string];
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
    [0, 1, 2].map(
      (i) =>
        (top[i] * (top[3] ?? 255) + below[i] * (255 - (top[3] ?? 255))) / 255,
    );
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
  /** All colours behind an element. A blend has more than one, and nothing can
      be said about a photo. */
  const behind = (element: Element | null): number[][] => {
    if (!element) return [read(root.getPropertyValue("--bg"))];
    const style = getComputedStyle(element);
    if (style.backgroundImage.includes("url(")) return [];
    const own = read(style.backgroundColor);
    const plain =
      own[3] === 255
        ? [own.slice(0, 3)]
        : behind(element.parentElement).map((below) => over(own, below));
    // A small background, such as a line, is not behind the words.
    const blend =
      style.backgroundSize === "auto" &&
      style.backgroundImage.match(/(rgba?|color)\([^)]*\)/g);
    return blend
      ? blend.flatMap((color) => plain.map((below) => over(read(color), below)))
      : plain;
  };
  /** How much of it is left when it and what it is in are see-through. */
  const strength = (element: Element | null): number =>
    element
      ? Number(getComputedStyle(element).opacity) *
        strength(element.parentElement)
      : 1;
  const wrong = new Set<string>();
  const judge = (name: string, a: number[], all: number[][], least: number) => {
    const value = Math.min(...all.map((b) => ratio(over(a, b), b)));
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
      [
        style
          ? read(
              style.fill === "none" || below.matches("line")
                ? style.stroke
                : style.fill,
            )
          : (below as number[]),
      ],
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
  /** Where it is, so that its style is easy to find. */
  const place = (element: Element) =>
    [element.parentElement!, element]
      .map((one) => [one.localName, ...one.classList].slice(0, 4).join("."))
      .join(" > ");
  const faded = (color: number[], element: Element) => [
    ...color.slice(0, 3),
    color[3] * strength(element),
  ];
  // The code editor dims the number of an empty last line on purpose.
  const skip = (element: Element) =>
    !seen(element) ||
    element.closest(
      ":disabled, [aria-disabled=true], option, .dimmed-line-number",
    );
  for (const icon of document.querySelectorAll("svg.lucide"))
    if (!skip(icon))
      judge(
        `icon ${place(icon)}`,
        faded(read(getComputedStyle(icon).color), icon),
        behind(icon),
        3,
      );

  const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (words.nextNode()) {
    const text = words.currentNode.textContent!.trim();
    const element = words.currentNode.parentElement!;
    if (!text || skip(element)) continue;
    const style = getComputedStyle(element);
    const picture = element.closest("svg");
    judge(
      `text "${text.slice(0, 24)}" ${place(element)}`,
      faded(read(picture ? style.fill : style.color), element),
      behind(picture ?? element),
      4.5,
    );
  }
  return [...wrong];
}

/** Opens a page that does not move, as a guest. */
export async function openStill(page: Page, path: string) {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/" + path);
}

/** Puts on every theme and returns what is hard to see, with the theme. */
export async function measureThemes(
  page: Page,
  pairs: Pair[] = [],
  picture?: (id: string) => string,
) {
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
    if (picture && ["pure-light", "high-contrast", "royal-gold"].includes(id))
      await page.screenshot({ path: picture(id) });
  }
  return wrong;
}
