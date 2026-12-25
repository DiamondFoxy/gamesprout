// Reads the real colours, text sizes and component sizes from the running app
// and writes them to design/design-system/values.json.
// Usage: pnpm preview on port 1420, then node scripts/design/measure.mjs
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const themes = ["dark", "light", "midnight", "studio"];
const colours =
  "bg side card border text muted accent on-accent free pro danger".split(" ");

const read = (element) => {
  const style = getComputedStyle(element);
  const box = element.getBoundingClientRect();
  const side = (name) =>
    ["Top", "Right", "Bottom", "Left"].map((s) => parseFloat(style[name + s]));
  return {
    width: Math.round(box.width * 10) / 10,
    height: Math.round(box.height * 10) / 10,
    background: style.backgroundColor,
    colour: style.color,
    border: style.borderTopWidth + " " + style.borderTopColor,
    radius: parseFloat(style.borderTopLeftRadius),
    padding: side("padding"),
    gap: style.gap,
    font: style.fontFamily.split(",")[0].replaceAll('"', ""),
    size: parseFloat(style.fontSize),
    line: style.lineHeight,
    weight: style.fontWeight,
    opacity: style.opacity,
    filter: style.filter,
    outline:
      style.outlineStyle === "none"
        ? "none"
        : `${style.outlineWidth} ${style.outlineColor} +${style.outlineOffset}`,
  };
};

const browser = await chromium.launch();
async function measure(theme) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  await context.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const parts = {};
  const go = async (path) => {
    await page.goto("http://127.0.0.1:1420/#" + path);
    await page.locator("main h1").first().waitFor();
    await page.waitForTimeout(400);
    // Midnight needs a paid plan, so the theme is set here for every one.
    await page.evaluate(
      ([name, names]) => {
        const root = document.documentElement;
        root.dataset.theme = name;
        for (const colour of names)
          if (!colour.includes("accent"))
            root.style.removeProperty("--" + colour);
      },
      [theme, colours],
    );
    await page.waitForTimeout(300);
  };
  const take = async (name, target) => {
    if (await target.count()) parts[name] = await target.first().evaluate(read);
    else console.error(theme, "has no", name);
  };
  const button = (name) => page.getByRole("button", { name, exact: true });

  await go("/physics");
  await take("title", page.locator("main h1"));
  await take("lead", page.locator(".page-heading p"));
  await take("heading", page.locator(".card h2"));
  await take("card", page.locator("section.card"));
  await take("video", page.locator("details.tour"));
  await take("slider", page.locator("input[type=range]"));
  await take("menu item", page.locator(".sidebar nav a"));
  await take(
    "menu item, current",
    page.locator('.sidebar [aria-current="page"]'),
  );
  await take("primary", page.locator(".work-play .button.primary"));
  await take("secondary", button("Reset values"));
  await button("Reset values").hover();
  await take("secondary, hover", button("Reset values"));
  await page.keyboard.press("Tab");
  await button("Reset values").focus();
  await take("secondary, focus", button("Reset values"));
  await take("chip", button("Moon"));
  await take("chip, chosen", button("Earth"));
  await take("small text", page.locator("main .small"));

  await go("/assistant");
  await take("text area", page.locator("main textarea"));
  await take("select", page.locator("main select"));
  await take("label", page.locator("main aside label"));
  await take("primary, disabled", button("Ask"));

  await go("/glossary");
  await take("input", page.locator("main input"));
  await go("/paths");
  await take("plus badge", page.locator(".badge.pro"));

  await go("/lesson/blender-for-games-1?step=3");
  await take("free badge", page.locator(".badge.free"));
  await take("progress", page.locator("progress"));
  await take("step", page.locator(".task-steps > li"));
  await take("step number", page.locator(".task-step-num"));
  await take("step place", page.locator(".task-chip"));
  if (process.argv[2])
    await page.screenshot({ path: `${process.argv[2]}/step-${theme}.png` });

  const values = await page.evaluate((names) => {
    const style = getComputedStyle(document.documentElement);
    return Object.fromEntries(
      names.map((name) => [name, style.getPropertyValue("--" + name).trim()]),
    );
  }, colours);
  await context.close();
  return [theme, { colours: values, parts }];
}

/** Where everything is on the AI Assistant page, and the icons it uses. */
async function screen(language) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  await context.addInitScript((language) => {
    localStorage.setItem("gamedev:first-guide:v1", "done");
    localStorage.setItem(
      "app-preferences",
      JSON.stringify({
        state: {
          preferences: {
            ...{ language, theme: "dark", accent: "#6c5ce7", scale: 100 },
            ...{ density: "comfortable", fontSize: 16, codeTheme: "dark" },
            ...{ frame: "none", badge: "", profileIcon: "", banner: "" },
            ...{ sidebar: [], widgets: [], surface: "", pinned: [] },
          },
        },
        version: 0,
      }),
    );
  }, language);
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  await page.goto("http://127.0.0.1:1420/#/assistant");
  await page.locator("main textarea").waitFor();
  await page.waitForTimeout(500);
  if (process.argv[2])
    await page.screenshot({
      path: `${process.argv[2]}/screen-${language}.png`,
    });
  const boxes = await page.evaluate(() =>
    [
      ...document.querySelectorAll(
        ".sidebar nav a, main h1, main .page-heading p, main .tour, main .filters button, main .card, main .card h2, main .card p, main label, main textarea, main select, main .card button",
      ),
    ].map((element) => {
      const box = element.getBoundingClientRect();
      const svg = element.matches("a, .tour")
        ? element.querySelector("svg")
        : null;
      return {
        kind: element.tagName.toLowerCase() + "." + element.className,
        text:
          element.tagName === "SELECT"
            ? element.selectedOptions[0].text
            : (element.placeholder ?? element.innerText.trim()),
        box: [box.x, box.y, box.width, box.height].map((n) => Math.round(n)),
        more: !!element.querySelector("svg ~ svg, .lucide-chevron-right"),
        pressed: element.getAttribute("aria-pressed") === "true",
        disabled: element.disabled === true,
        ...(svg && {
          icon: [...svg.classList].find((name) => /^lucide-/.test(name)),
          svg: svg.outerHTML,
        }),
      };
    }),
  );
  await context.close();
  return [language, boxes];
}

const [measured, screens] = await Promise.all([
  Promise.all(themes.map(measure)),
  Promise.all(["en", "ar"].map(screen)),
]);
const result = {
  themes: Object.fromEntries(measured),
  screens: Object.fromEntries(screens),
};
await browser.close();
writeFileSync(
  "design/design-system/values.json",
  JSON.stringify(result, null, 2) + "\n",
);
