// What videos about web pages do: they open pages in the browser of VS Code, roll them,
// and click in them.
import { short, writer } from "./writer.mjs";

/** `titles` has the name of the tab for each page. */
export function webTools(v, files, titles) {
  const opened = new Set();
  const code = writer(v, files);
  const t = {
    ...code,
    /** Shows a file that is open already, or opens it. */
    async open(path) {
      const tab = v.tab(short(path));
      if (await tab.isVisible().catch(() => false))
        await v.click(tab, short(path));
      else await code.open(path);
      await v.wait(0.4);
    },
    /** Opens a page, or loads it again when it is open. */
    async run(name = "index.html") {
      if (opened.has(name)) {
        await v.click(
          v.page.locator(".tab", { hasText: titles[name] }).first(),
          titles[name],
        );
        await v.wait(0.6);
        await v.click(v.reload, "Reload");
      } else await v.openGame(short(name));
      opened.add(name);
      await v.move([1130, 708]);
      await t.film();
      await v.wait(1.2);
    },
    /** The browser sometimes refuses the film once. Then it gets a second chance. */
    async film() {
      for (let i = 0; i < 20; i++) {
        const ready = await v.web.evaluate(() => {
          const film = document.querySelector("video");
          if (film?.error) film.load();
          return !film || film.readyState > 2;
        });
        if (ready) return;
        await v.wait(0.2);
      }
      throw Error("The film does not load");
    },
    /** Rolls the page until a part of it can be seen. */
    async roll(selector, block = "center") {
      await v.web.evaluate(
        ([selector, block]) =>
          document
            .querySelector(selector)
            .scrollIntoView({ behavior: "smooth", block }),
        [selector, block],
      );
      await v.wait(1.1);
    },
    async spot(selector) {
      const { x, y, width, height } = await v.web
        .locator(selector)
        .first()
        .boundingBox();
      return [x + width / 2, y + height / 2, x, width];
    },
    /** Clicks something in the page. */
    async tap(selector, label) {
      const [x, y] = await t.spot(selector);
      await v.paint([[x, y]], label);
      await v.wait(0.8);
    },
    /** Pulls the edge between the Explorer and the page. */
    async pull(by) {
      const [x, y, w, h] = await v.place(".part.sidebar");
      const edges = await v.page
        .locator(".monaco-sash.vertical")
        .evaluateAll((all) =>
          all.map((edge) => edge.getBoundingClientRect().toJSON()),
        );
      const near = edges
        .filter((edge) => edge.height > h / 2)
        .map((edge) => edge.x + edge.width / 2)
        .sort((a, b) => Math.abs(a - x - w) - Math.abs(b - x - w))[0];
      await v.move([near, y + h * 0.7]);
      await v.wait(0.5);
      await v.page.mouse.down();
      for (let i = 1; i <= 4; i++) {
        await v.move([near + (by * i) / 4, y + h * 0.7]);
        await v.wait(0.4);
      }
      await v.page.mouse.up();
      await v.wait(0.8);
    },
  };
  return t;
}
