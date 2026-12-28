import { expect, test, type Locator, type Page } from "@playwright/test";

// Real touch events, as a phone sends them. A mouse in these tests would hide
// that the browser can take a finger away to scroll the page.
test.skip(({ isMobile }) => !isMobile, "A computer has a mouse.");

type Spot = { x: number; y: number };
async function touch(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  const send = (type: string, spots: Spot[]) =>
    cdp.send("Input.dispatchTouchEvent", {
      type: type as "touchStart",
      touchPoints: spots.map(({ x, y }, id) => ({ x, y, id })),
    });
  return {
    down: (...spots: Spot[]) => send("touchStart", spots),
    move: (...spots: Spot[]) => send("touchMove", spots),
    up: (...left: Spot[]) => send("touchEnd", left),
    cancel: () => send("touchCancel", []),
    /** Slowly enough for the browser to decide who gets the finger. */
    async glide(from: Spot, to: Spot, ...still: Spot[]) {
      for (let i = 1; i <= 10; i++) {
        const part = i / 10;
        await send("touchMove", [
          {
            x: from.x + (to.x - from.x) * part,
            y: from.y + (to.y - from.y) * part,
          },
          ...still,
        ]);
        await page.waitForTimeout(16);
      }
    },
  };
}
const middle = async (target: Locator): Promise<Spot> => {
  const box = (await target.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};
const by = ({ x, y }: Spot, right: number, down: number) => ({
  x: x + right,
  y: y + down,
});
const slider = (page: Page, name: string) =>
  page.getByRole("slider", { name, exact: true });
const value = async (page: Page, name: string) =>
  Number(await slider(page, name).inputValue());
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const scrolled = (page: Page) => page.evaluate(() => scrollY);

async function open(page: Page, path: string, picture: string) {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/" + path);
  const target = page.locator(picture);
  await expect(target).toBeVisible();
  // In the middle, so the page could scroll both ways.
  await target.evaluate((element) =>
    element.scrollIntoView({ block: "center" }),
  );
  await page.waitForTimeout(150);
  return target;
}

test("the crate is pulled with a finger", async ({ page }) => {
  await open(page, "physics?tab=joints", ".work-room svg");
  const finger = await touch(page);
  const crate = page.locator(".crate.yours");
  const top = await scrolled(page);
  const from = await middle(crate);
  await finger.down(from);
  await finger.glide(from, by(from, -60, -30));
  expect(await scrolled(page)).toBe(top);
  const held = await middle(crate);
  await finger.up();
  expect(Math.abs(held.x - from.x)).toBeGreaterThan(30);
  expect(await value(page, "Sideways")).toBeLessThan(0);
});

test("a keyframe is moved with a finger", async ({ page }) => {
  await open(page, "animation", ".keyframe >> nth=1");
  const finger = await touch(page);
  const top = await scrolled(page);
  const from = await middle(page.locator(".keyframe").nth(1));
  await finger.down(from);
  // Not perfectly level, like a real finger.
  await finger.glide(from, by(from, 50, 25));
  await finger.up();
  expect(await scrolled(page)).toBe(top);
  expect(await value(page, "Keyframe time")).toBeGreaterThan(1.2);
});

/**
 * A busy phone gets the last move and the letting go before it has drawn anything. The
 * thing must stay where the finger was, and not jump back to the last picture.
 */
for (const [name, path, picture, target, slide] of [
  ["arm", "animation?tab=bones", ".arm", ".limb", "Upper arm"],
  ["crate", "physics?tab=joints", ".work-room svg", "svg .held", "Sideways"],
])
  test(`a quick pull of the ${name} is not lost`, async ({ page }) => {
    await open(page, path, picture);
    const before = await value(page, slide);
    const thing = page.locator(target).first();
    const from = await middle(thing);
    await page.mouse.move(from.x, from.y);
    await thing.evaluate((element) =>
      element.addEventListener("pointerdown", (event) => {
        const { pointerId, clientX, clientY } = event as PointerEvent;
        setTimeout(() => {
          for (const [type, moved] of [
            ["pointermove", 20],
            ["pointermove", 60],
            ["pointerup", 60],
          ] as const)
            element.dispatchEvent(
              new PointerEvent(type, {
                ...{ pointerId, bubbles: true, isPrimary: true },
                clientX: clientX + moved,
                clientY: clientY - moved,
              }),
            );
        }, 50);
      }),
    );
    await page.mouse.down();
    await page.waitForTimeout(300);
    expect(Math.abs((await value(page, slide)) - before)).toBeGreaterThan(
      slide === "Upper arm" ? 15 : 0.3,
    );
    await page.mouse.up();
  });

test("bones and the hand are pulled with a finger", async ({ page }) => {
  await open(page, "animation?tab=bones", ".arm");
  const finger = await touch(page);
  const top = await scrolled(page);
  let from = await middle(page.locator(".limb").first());
  await finger.down(from);
  await finger.glide(from, by(from, 60, -50));
  await finger.up();
  expect(await value(page, "Upper arm")).toBeGreaterThan(-50);
  await button(page, "Reset values").click();
  await button(page, "Pull the hand").click();
  await page.evaluate((y) => scrollTo(0, y), top);
  await page.waitForTimeout(100);
  const hand = page.locator("circle.hand");
  from = await middle(hand);
  await finger.down(from);
  await finger.glide(from, await middle(page.locator(".arm .ball")));
  await finger.up();
  await expect(page.locator(".work-room [role=status]")).toHaveText(
    "The hand touches the ball.",
  );
  expect(await scrolled(page)).toBe(top);
});

test("one finger looks around in 3D sideways and scrolls up and down", async ({
  page,
}) => {
  const picture = await open(page, "animation?tab=3d", ".space");
  const finger = await touch(page);
  const top = await scrolled(page);
  const from = await middle(picture);
  await finger.down(from);
  await finger.glide(from, by(from, 80, 10));
  await finger.up();
  const around = await value(page, "Camera around");
  expect(around).toBeGreaterThan(-10);
  expect(await scrolled(page)).toBe(top);
  await finger.down(from);
  await finger.glide(from, by(from, 5, -150));
  await finger.up();
  await expect.poll(() => scrolled(page)).toBeGreaterThan(top + 50);
  expect(Math.abs((await value(page, "Camera around")) - around)).toBeLessThan(
    10,
  );
});

for (const [name, path, picture] of [
  ["crate", "physics", ".work-room svg"],
  ["joint", "physics?tab=joints", ".work-room svg"],
  ["strike", "physics?tab=hits", ".work-room svg"],
  ["keyframes", "animation", ".work-room svg"],
  ["sprite sheet", "animation?tab=sprites", ".sprite-pictures"],
  ["bones", "animation?tab=bones", ".arm"],
  ["cutscene", "cinematics", ".work-room svg"],
])
  test(`one finger scrolls past the picture: ${name}`, async ({ page }) => {
    const target = await open(page, path, picture);
    const top = await scrolled(page);
    const box = (await target.boundingBox())!;
    // The corner is empty in every picture.
    const from = { x: box.x + 14, y: box.y + box.height - 14 };
    const finger = await touch(page);
    await finger.down(from);
    await finger.glide(from, by(from, 0, -140));
    await finger.up();
    await expect.poll(() => scrolled(page)).toBeGreaterThan(top + 50);
  });

test("a slider moves with a finger", async ({ page }) => {
  await open(page, "animation?tab=bones", ".arm");
  const lower = slider(page, "Lower arm");
  await lower.evaluate((element) => element.scrollIntoView({ block: "end" }));
  await page.mouse.wheel(0, 120);
  await page.waitForTimeout(300);
  const box = (await lower.boundingBox())!;
  const from = {
    x: box.x + (box.width * (40 + 150)) / 300,
    y: box.y + box.height / 2,
  };
  const finger = await touch(page);
  await finger.down(from);
  await finger.glide(from, by(from, 60, 8));
  await finger.up();
  expect(await value(page, "Lower arm")).toBeGreaterThan(70);
});

test("a second finger or a call leaves nothing stuck", async ({ page }) => {
  await open(page, "animation?tab=bones", ".arm");
  await button(page, "Pull the hand").click();
  await page
    .locator(".arm")
    .evaluate((element) => element.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(150);
  const finger = await touch(page);
  const hand = page.locator("circle.hand");
  const from = await middle(hand);
  const there = by(from, 0, -60);
  await finger.down(from);
  await finger.glide(from, there);
  await page.waitForTimeout(80);
  const alone = await middle(hand);
  // The second finger lands on the hand as well, a little beside the first.
  const second = by(there, 8, 6);
  await finger.down(there, second);
  await finger.move(there, by(second, 30, 30));
  await page.waitForTimeout(50);
  const both = await middle(hand);
  expect(Math.hypot(both.x - alone.x, both.y - alone.y)).toBeLessThan(3);
  await finger.cancel();
  await page.waitForTimeout(50);
  const after = await middle(hand);
  // The next touch beside the hand must not move it.
  const empty = by(await middle(page.locator(".arm")), -120, 80);
  await finger.down(empty);
  await finger.move(by(empty, 10, 0));
  await finger.up();
  expect(await middle(hand)).toEqual(after);
});

test("everything that is pulled is large enough for a finger", async ({
  page,
}) => {
  const small: string[] = [];
  for (const [path, target] of [
    ["physics?tab=joints", ".crate.yours"],
    ["animation", ".keyframe >> nth=1"],
    ["animation?tab=bones", ".limb.held >> nth=0"],
    ["animation?tab=bones&pull", "circle.hand"],
  ]) {
    await page.goto("about:blank");
    const picture = await open(
      page,
      path.replace("&pull", ""),
      path.includes("bones") ? ".arm" : target,
    );
    if (path.endsWith("pull")) {
      await button(page, "Pull the hand").click();
      await picture.evaluate((element) =>
        element.scrollIntoView({ block: "center" }),
      );
    }
    // Which points around the middle belong to it? 24 px is the least that
    // the accessibility rules allow, and a keyframe has 28.
    const width = await page.locator(target).evaluate((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      const at = [x + width / 2, y + height / 2];
      const thing = element.closest(".held, .keyframe");
      const hit = (right: number, down: number) => {
        const found = document.elementFromPoint(at[0] + right, at[1] + down);
        return found?.closest(".held, .keyframe") === thing;
      };
      const reach = (right: number, down: number) => {
        let n = 0;
        while (n < 60 && hit(right * n, down * n)) n++;
        return n;
      };
      // The narrowest way through the middle.
      return Math.min(
        ...[0, 30, 60, 90, 120, 150].map((angle) => {
          const [c, s] = [Math.cos, Math.sin].map((f) =>
            f((angle * Math.PI) / 180),
          );
          return reach(c, s) + reach(-c, -s) - 1;
        }),
      );
    });
    if (width < 28) small.push(`${path}: ${width} px`);
  }
  expect(small).toEqual([]);
});
