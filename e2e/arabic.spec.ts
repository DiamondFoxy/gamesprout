import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { strFromU8, unzipSync } from "fflate";
import { signInAs } from "./sign-in";

async function open(page: Page, route: string, studio = false) {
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

/** Finds text that is cut off, and controls that leave the page sideways. */
const problems = (page: Page) =>
  page.evaluate(() => {
    const found: string[] = [];
    const width = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > width + 1)
      found.push("page scrolls sideways");
    for (const item of document.querySelectorAll<HTMLElement>(
      "h1,h2,h3,p,button,a,label,summary,dt,dd,legend,strong,select",
    )) {
      if (!item.checkVisibility() || item.closest(".skip")) continue;
      const box = item.getBoundingClientRect();
      const name = item.tagName + " " + item.textContent?.trim().slice(0, 40);
      if (!box.width) continue;
      // Rows of tabs on a phone are swiped sideways inside their own box.
      let row = item.parentElement;
      while (row && !/auto|scroll/.test(getComputedStyle(row).overflowX))
        row = row.parentElement;
      if (row && row !== document.documentElement && row !== document.body)
        continue;
      if (box.left < -1 || box.right > width + 1)
        found.push("outside: " + name);
      const style = getComputedStyle(item);
      if (item.textContent?.trim() && parseFloat(style.fontSize) < 9)
        found.push("too small: " + name);
      if (
        style.display !== "inline" &&
        style.overflowX !== "visible" &&
        item.scrollWidth > item.clientWidth + 1
      )
        found.push("cut off: " + name);
    }
    return found;
  });

/** English sentences left in a translated screen, except lesson content. */
const english = (page: Page) =>
  page.evaluate(() => {
    const left: string[] = [];
    const walker = document.createTreeWalker(document.body, 4);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement!;
      const text = node.textContent!.trim();
      if (
        /[A-Za-z]{3,} [A-Za-z]{2,}/.test(text) &&
        !/\p{Script=Arabic}/u.test(text) &&
        parent.checkVisibility() &&
        !parent.closest(
          '[dir="auto"], [lang="en"], .slot, pre, script, option, textarea, .react-flow__attribution, .ai-text[dir="ltr"]',
        )
      )
        left.push(text.slice(0, 60));
    }
    return left;
  });

const screens = [
  ["home", "/", "مرحبًا بك في"],
  ["display settings", "/settings", "الإعدادات"],
  ["appearance settings", "/settings?tab=Appearance", "الإعدادات"],
  ["general settings", "/settings?tab=General", "الإعدادات"],
  ["account settings", "/settings?tab=Account", "الإعدادات"],
  ["notification settings", "/settings?tab=Notifications", "الإعدادات"],
  ["about", "/settings?tab=About", "الإعدادات"],
  ["assistant", "/assistant", "المساعد الذكي"],
  ["error help", "/assistant?tab=fix", "المساعد الذكي"],
  ["game ideas", "/assistant?tab=ideas", "المساعد الذكي"],
  ["resources", "/resources", "موارد مجانية"],
  ["physics", "/physics", "مختبر الفيزياء"],
  ["animation", "/animation", "مختبر التحريك"],
  ["cinematics", "/cinematics", "مختبر المشاهد السينمائية"],
  ["plans", "/pro", "الباقات والأسعار"],
  ["more", "/more", "المزيد"],
  ["tutorials", "/paths", "الدروس التعليمية"],
  ["tutorials without results", "/paths?q=zzzz", "الدروس التعليمية"],
  ["course", "/paths/unity-2d-starter-path", "Unity 2D Starter Path"],
  ["paid course", "/paths/unreal-engine-5-blueprints", "Unreal Engine 5"],
  ["missing course", "/paths/not-a-course", "المسار غير موجود"],
  ["help", "/help", "المساعدة والدعم"],
  ["help articles", "/help/faq?article=recovery-code", "المساعدة والدعم"],
  ["contact support", "/help/contact", "المساعدة والدعم"],
  ["bug report", "/help/bug?task=Test", "المساعدة والدعم"],
  ["keyboard shortcuts", "/help/shortcuts", "المساعدة والدعم"],
  ["help about", "/help/about", "المساعدة والدعم"],
  ["engine connect", "/engine", "ربط المحركات"],
  ["create", "/create", "إنشاء"],
  ["community store", "/create/store", "متجر المجتمع"],
  ["visual tutorials", "/create/tutorials", "دروس البرمجة المرئية"],
  ["rewards", "/rewards", "المكافآت ومتجر الجواهر"],
  ["unlocks", "/unlocks", "الميزات المفتوحة"],
  ["glossary", "/glossary", "مصطلحات تطوير الألعاب"],
  ["glossary without results", "/glossary?term=zzzz", "مصطلحات تطوير الألعاب"],
  ["chapters", "/chapters", "الفصول"],
  ["chapter", "/chapters/2d", "الفصل"],
  ["paid lesson", "/lesson/2d-game-art-animation-1", "درس متقدم"],
  ["code lab", "/code-lab", "مختبر الأكواد"],
  ["unreal code lab", "/code-lab?track=unreal", "مختبر الأكواد"],
  ["paid exercise", "/code-lab?exercise=unity-8", "مختبر الأكواد"],
  ["empty my code", "/my-code", "أكوادي"],
  ["empty mistakes", "/review", "مراجعة الأخطاء"],
  ["missing lesson", "/lesson/not-a-lesson", "الدرس غير موجود"],
] as const;
for (const [name, route, heading] of screens)
  test(`Arabic ${name} is translated and fits`, async ({ page }, info) => {
    await open(page, route);
    await expect(page.locator("main h1").first()).toContainText(heading);
    await page.waitForLoadState("networkidle");
    await page.screenshot({
      path: info.outputPath(name.replaceAll(" ", "-") + ".png"),
      fullPage: true,
    });
    expect(await problems(page)).toEqual([]);
    expect(await english(page)).toEqual([]);
  });

/** Checks the page as it is now, after a step in a test. */
async function translated(page: Page, path: string) {
  await page.screenshot({ path });
  expect(await problems(page)).toEqual([]);
  expect(await english(page)).toEqual([]);
}

test("Arabic sign-in on the web is translated and fits", async ({
  page,
}, info) => {
  await open(page, "/signin");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading").first()).toHaveText("تسجيل الدخول");
  // Not pressed: a build with sign-in set up would open the real website.
  await expect(
    dialog.getByRole("button", { name: /المتابعة باستخدام .*Google/ }),
  ).toBeVisible();
  await expect(dialog).toHaveCSS("direction", "rtl");
  const box = (await dialog.boundingBox())!;
  const middle = box.x + box.width / 2;
  expect(Math.abs(middle - page.viewportSize()!.width / 2)).toBeLessThan(12);
  await translated(page, info.outputPath("signin-web.png"));
  await dialog.getByRole("link", { name: "المتابعة كضيف" }).click();
  await expect(dialog).toHaveCount(0);
});

test("Arabic sign-in in the installed app is translated and fits", async ({
  page,
}, info) => {
  await signInAs(page, "guest");
  await open(page, "/signin");
  const dialog = page.getByRole("dialog");
  const press = (name: string) =>
    dialog.getByRole("button", { name, exact: true }).click();
  await dialog.getByLabel("اسم المستخدم أو البريد الإلكتروني").fill("learner");
  await dialog.getByLabel("كلمة المرور", { exact: true }).fill("wrong-pass");
  await dialog.locator("form button").click();
  await expect(dialog.getByRole("alert")).toHaveText(
    "اسم المستخدم أو بيانات الدخول غير صحيحة.",
  );
  await translated(page, info.outputPath("signin-wrong.png"));
  await press("هل نسيت كلمة المرور؟");
  await expect(dialog.getByLabel("رمز الاسترداد")).toBeVisible();
  await translated(page, info.outputPath("signin-recover.png"));
  await press("العودة إلى تسجيل الدخول");
  await press("المسؤول");
  await translated(page, info.outputPath("signin-admin.png"));
  await press("مستخدم");
  await press("إنشاء حساب مجاني");
  await dialog.getByLabel("الاسم", { exact: true }).fill("Test");
  await dialog.getByLabel("اسم المستخدم أو البريد الإلكتروني").fill("learner");
  await dialog.getByLabel("كلمة المرور الجديدة").fill("Test-only-31");
  await dialog.getByLabel("تأكيد كلمة المرور").fill("different");
  await dialog.locator("form button").click();
  await expect(dialog.getByRole("alert")).toHaveText(
    "كلمتا المرور غير متطابقتين.",
  );
  await translated(page, info.outputPath("signin-create.png"));
  await dialog.getByLabel("تأكيد كلمة المرور").fill("Test-only-31");
  await dialog.locator("form button").click();
  await expect(
    dialog.getByRole("heading", { name: "احفظ رمز الاسترداد" }),
  ).toBeVisible();
  await translated(page, info.outputPath("signin-code.png"));
  // The code is shown once, so it must stay until the learner has saved it.
  await expect(dialog.getByText("TEST-CODE-1234")).toBeVisible();
  await press("حفظت الرمز");
  await expect(dialog).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});

test("Arabic course search, filters and full list work", async ({ page }) => {
  await open(page, "/paths");
  await page.getByRole("button", { name: /^عرض كل المسارات/ }).click();
  expect(await page.locator(".path-card").count()).toBeGreaterThan(20);
  expect(await problems(page)).toEqual([]);
  expect(await english(page)).toEqual([]);
  await page
    .getByRole("button", { name: "تصميم الألعاب", exact: true })
    .click();
  await expect(page.getByText("Game Design Basics").first()).toBeVisible();
  await page.getByRole("searchbox", { name: "البحث في الدروس" }).fill("zzzz");
  await expect(page.getByText("لا توجد مسارات تطابق بحثك.")).toBeVisible();
});

test("Arabic help search finds Arabic and English words", async ({ page }) => {
  await open(page, "/help/faq");
  const search = page.getByLabel("البحث في مقالات المساعدة");
  await search.fill("رمز الاسترداد");
  const article = page.getByText("إعادة تعيين كلمة المرور برمز الاسترداد");
  await expect(article).toBeVisible();
  await search.fill("recovery code");
  await expect(article).toBeVisible();
  await article.click();
  expect(await problems(page)).toEqual([]);
  expect(await english(page)).toEqual([]);
});

test("an Arabic support ticket can be saved and opened again", async ({
  page,
}, info) => {
  await open(page, "/help/contact");
  await page.getByLabel("الاسم", { exact: true }).fill("متعلم");
  await page.getByLabel("البريد الإلكتروني").fill("learner@example.test");
  await page.getByLabel("الموضوع").fill("حفظ التقدّم");
  await page.getByLabel("الرسالة", { exact: true }).fill("لم يُحفظ الدرس.");
  await page.getByRole("button", { name: "حفظ الطلب", exact: true }).click();
  await expect(page.getByText("الحالة · محفوظ على الجهاز")).toBeVisible();
  await translated(page, info.outputPath("ticket.png"));
  await page.reload();
  await page.getByRole("button", { name: /حفظ التقدّم · / }).click();
  await expect(page.getByRole("heading", { name: /^الطلب / })).toBeVisible();
});

/** Answers every question with the answers in the content file. */
async function answer(page: Page, file: string) {
  const { questions } = JSON.parse(readFileSync(file, "utf8")) as {
    questions: { type: string; correct?: number; options: string[] }[];
  };
  for (const [index, question] of questions.entries()) {
    const card = page.locator(".task-question").nth(index);
    if (question.type !== "order") {
      await card.locator("input").nth(question.correct!).check();
      continue;
    }
    for (const [place, option] of question.options.entries())
      for (let turn = 0; turn < question.options.length; turn++) {
        const texts = await card
          .locator("li > span:first-child")
          .allInnerTexts();
        if (texts.indexOf(option) <= place) break;
        await card
          .getByRole("button", { name: /^انقل إلى أعلى/ })
          .nth(texts.indexOf(option))
          .click();
      }
  }
}

for (const [name, route, file, passed] of [
  ["glossary term", "/glossary/actor", "glossary/actor", "تعلّمته ✓"],
  ["chapter section", "/chapters/2d/1", "chapters/2d-1", "اكتمل القسم!"],
  [
    "lesson",
    "/lesson/unity-2d-starter-path-1",
    "tutorials/unity-2d-starter-path-1-s1",
    "اكتملت الخطوة.",
  ],
] as const)
  test(`an Arabic ${name} can be finished`, async ({ page }, info) => {
    await open(page, route);
    await expect(page.locator(".task-question").first()).toBeVisible();
    await page.waitForLoadState("networkidle");
    await page.screenshot({
      path: info.outputPath("task.png"),
      fullPage: true,
    });
    expect(await problems(page)).toEqual([]);
    expect(await english(page)).toEqual([]);
    // Menu paths are English, so they read from left to right.
    await expect(page.locator(".task-crumbs").first()).toHaveCSS(
      "direction",
      "ltr",
    );
    await page.getByRole("button", { name: "أنجزتها", exact: true }).click();
    await answer(page, "content/learning/" + file + ".json");
    await page.getByRole("button", { name: "تحقق من الإجابات" }).click();
    await expect(page.locator(".task-section .status")).toContainText(passed);
    await page.screenshot({
      path: info.outputPath("passed.png"),
      fullPage: true,
    });
    expect(await problems(page)).toEqual([]);
    expect(await english(page)).toEqual([]);
  });

test("the Arabic daily reward can be claimed and spent", async ({
  page,
}, info) => {
  await open(page, "/rewards");
  await page.getByRole("button", { name: "استلم المكافأة اليومية" }).click();
  await expect(page.getByText("تم استلام المكافأة اليومية.")).toBeVisible();
  await expect(page.locator(".app-header, main").first()).toContainText("25");
  await page
    .getByRole("button", { name: "استخدم", exact: true })
    .first()
    .click();
  await expect(page.locator("main .status")).toContainText("تم استخدام");
  await translated(page, info.outputPath("claimed.png"));
});

test("a word in a lesson explains itself in Arabic", async ({ page }, info) => {
  await open(page, "/lesson/unity-2d-starter-path-1");
  await page.locator(".lesson-text .term button").first().focus();
  const tip = page.locator(".term-tooltip:visible");
  await expect(tip.getByText("أين تجده")).toBeVisible();
  await expect(tip).toHaveCSS("direction", "rtl");
  const box = (await tip.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  await translated(page, info.outputPath("tip.png"));
});

test("an Arabic Code Lab exercise can be checked, explained and saved", async ({
  page,
}, info) => {
  await open(page, "/code-lab?track=web");
  const press = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const editor = page.getByRole("textbox", { name: "محرر الأكواد" });
  await expect(page.locator(".lab-editor")).toHaveCSS("direction", "ltr");
  await press("شغّل الفحوصات");
  const results = page.getByRole("list", { name: "نتائج فحص الكود" });
  await expect(results).toContainText("لم ينجح");
  await expect(results).toContainText("يحتوي على");
  await expect(
    page.getByRole("button", { name: /^اعرض الحل · المحاولات: \u2068?1/ }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: /^التلميح/ })
    .first()
    .click();
  await expect(page.locator(".lab-workspace .status")).toContainText(
    "لا تكفي جواهرك",
  );
  await editor.press("Control+a");
  await page.keyboard.insertText("game.player.speed = 160;");
  await press("شغّل الفحوصات");
  await expect(results).not.toContainText("لم ينجح");
  await press("اشرح الكود");
  await expect(
    page.getByText("يحدد قيمة يمكن للتعليمات اللاحقة قراءتها."),
  ).toBeVisible();
  const preview = page.frameLocator(".lab-canvas");
  await expect(preview.locator("canvas")).toBeVisible();
  await expect(preview.locator("#message")).toContainText("انقر على لوحة");
  await press("احفظ في أكوادي");
  await expect(page.getByText("تم الحفظ في أكوادي.")).toBeVisible();
  await page.screenshot({ path: info.outputPath("lab.png"), fullPage: true });
  expect(await problems(page)).toEqual([]);
  expect(await english(page)).toEqual([]);

  await page.locator("main").getByRole("link", { name: "أكوادي" }).click();
  await press("إعادة التسمية");
  await translated(page, info.outputPath("rename.png"));
  await page.getByLabel("اسم المقطع").fill("تجربتي");
  await press("احفظ الاسم");
  await expect(page.getByRole("heading", { name: "تجربتي" })).toBeVisible();
  await expect(page.getByText("تمت إعادة تسمية المقطع.")).toBeVisible();
  await translated(page, info.outputPath("my-code.png"));
  let question = "";
  page.once("dialog", (dialog) => {
    question = dialog.message();
    void dialog.accept();
  });
  await press("احذف المقطع");
  await expect(page.getByText(/^احفظ نصًا برمجيًا من مختبر/)).toBeVisible();
  expect(question).toBe("هل تريد حذف هذا المقطع المحفوظ؟");
});

test("a wrong answer appears on the Arabic mistakes page", async ({
  page,
}, info) => {
  await open(page, "/lesson/unity-2d-starter-path-1");
  const card = page.locator(".knowledge-card").first();
  await card
    .getByRole("radio", { name: "Add a separate mechanic first" })
    .check();
  await card.getByRole("button", { name: "تحقق من الإجابة" }).click();
  await expect(card.getByText(/إجابة غير صحيحة/)).toBeVisible();
  await page.getByRole("link", { name: "مراجعة الأخطاء" }).first().click();
  await expect(page.locator("main h1")).toHaveText("مراجعة الأخطاء");
  await expect(
    page.getByText("تحتاج إلى تدريب", { exact: false }).last(),
  ).toBeVisible();
  await page.screenshot({
    path: info.outputPath("review.png"),
    fullPage: true,
  });
  expect(await problems(page)).toEqual([]);
  expect(await english(page)).toEqual([]);
  await page
    .locator("main")
    .getByRole("link", { name: "راجع", exact: true })
    .click();
  await expect(page.locator("main h1")).toContainText("Setting Up");
});

test("Arabic glossary categories filter the list", async ({ page }) => {
  await open(page, "/glossary");
  await page.getByRole("button", { name: "الصوت", exact: true }).click();
  const tags = page.locator(".glossary-grid .tag");
  await expect(tags.first()).toHaveText("الصوت");
  expect(new Set(await tags.allInnerTexts())).toEqual(new Set(["الصوت"]));
});

test("Arabic studio home is translated and fits", async ({ page }, info) => {
  await open(page, "/", true);
  await expect(page.locator("main h1").first()).toHaveText("الرئيسية");
  await expect(page.locator(".studio-next h3").first()).toBeVisible();
  await page.screenshot({
    path: info.outputPath("studio.png"),
    fullPage: true,
  });
  expect(await problems(page)).toEqual([]);
  expect(await english(page)).toEqual([]);
});

test("the language setting changes the page and stays after a reload", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("gamedev:first-guide:v1", "done"),
  );
  await page.goto("/#/settings?tab=General");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await page.getByLabel("Language").selectOption("ar");
  await expect(page.locator("main h1")).toHaveText("الإعدادات");
  await expect(page.getByText("لم يراجعها متحدث متقن بعد")).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.getByRole("combobox", { name: /^اللغة/ }).selectOption("en");
  await expect(page.locator("main h1")).toHaveText("Settings");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("the menu sits on the right and its panel opens to the left", async ({
  page,
}, info) => {
  test.skip(info.project.name === "phone", "The side menu is for wide screens");
  await open(page, "/");
  const menu = page.locator("aside.sidebar");
  const box = (await menu.boundingBox())!;
  expect(box.x + box.width).toBeGreaterThan(1400);
  await menu.getByRole("link", { name: "الإعدادات", exact: true }).focus();
  await page.keyboard.press("ArrowLeft");
  const panel = page.locator(".nav-flyout-panel");
  await expect(panel).toBeVisible();
  const place = (await panel.boundingBox())!;
  expect(place.x + place.width).toBeLessThanOrEqual(box.x + 20);
  await expect(panel.getByRole("link", { name: "العرض" })).toBeFocused();
});

test("an error log and its place keep their own direction", async ({
  page,
}) => {
  await open(page, "/assistant?tab=fix");
  await page
    .getByLabel("الصق رسالة الخطأ")
    .fill(
      "NullReferenceException: Object reference not set\nPlayer.Update () (at Assets/Player.cs:8)",
    );
  await page.getByRole("button", { name: "اعثر على المشكلة" }).click();
  const place = page.getByText("Assets/Player.cs:8").last();
  await expect(place).toHaveCSS("direction", "ltr");
});

test("licence names line up with the other facts", async ({ page }) => {
  await open(page, "/resources?q=kenney");
  const facts = page.locator(".resource-card dd");
  await expect(facts).toHaveCount(4);
  const edges = await facts.evaluateAll((items) =>
    items.map((item) => {
      const range = document.createRange();
      range.selectNodeContents(item);
      return Math.round(range.getBoundingClientRect().right);
    }),
  );
  expect(Math.max(...edges) - Math.min(...edges)).toBeLessThanOrEqual(3);
});

test("a game can be built, played and exported in Arabic", async ({
  page,
}, info) => {
  await open(page, "/create");
  await page.getByRole("button", { name: "لعبة منصات", exact: true }).click();
  await expect(page.locator("main h1")).toHaveText("لعبة منصات");
  await translated(page, info.outputPath("studio.png"));
  await page.screenshot({
    path: info.outputPath("studio-full.png"),
    fullPage: true,
  });
  const graph = page.getByLabel("مخطط العقد");
  await expect(graph).toHaveCSS("direction", "ltr");
  await expect(
    graph.locator(".react-flow__node").filter({ hasText: /^عند التصادم/ }),
  ).toBeVisible();
  await page.getByLabel("العقدة", { exact: true }).selectOption("Add Score");
  await page.getByRole("button", { name: "أضف عقدة", exact: true }).click();
  await page
    .getByLabel("من عقدة")
    .selectOption({ label: "عند التصادم (مخرج 4)" });
  await page
    .getByLabel("إلى عقدة")
    .selectOption({ label: "إضافة نقاط (مدخل 5)" });
  await page.getByRole("button", { name: "وصّل العقد" }).click();
  await page.getByRole("button", { name: "اشرح هذه العقدة" }).click();
  await expect(page.locator("main").getByRole("status")).toContainText(
    "تضيف القيمة إلى النقاط",
  );
  await page.getByRole("button", { name: "تشغيل", exact: true }).click();
  // Left stays on the left, so the buttons match the way the player moves.
  const left = page.getByRole("button", { name: "يسار", exact: true });
  const right = page.getByRole("button", { name: "يمين", exact: true });
  expect((await left.boundingBox())!.x).toBeLessThan(
    (await right.boundingBox())!.x,
  );
  const scene = page.getByLabel("مشهد اللعبة", { exact: true });
  await scene.focus();
  await page.keyboard.down("ArrowRight");
  await expect(scene).toHaveAttribute("data-score", /^[1-9]/);
  await page.keyboard.up("ArrowRight");
  await scene.screenshot({ path: info.outputPath("scene.png") });
  await page.getByRole("button", { name: "أصوات", exact: true }).click();
  await page.getByLabel("ابحث في الأصوات").fill("عملة");
  await expect(
    page.getByRole("button", { name: "استمع إلى عملة" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "لماذا لا تعمل لعبتي؟" }).click();
  await translated(page, info.outputPath("sounds.png"));
  const waiting = page.waitForEvent("download");
  await page.getByRole("button", { name: "صدّر للويب" }).click();
  const files = unzipSync(readFileSync(await (await waiting).path()));
  const html = strFromU8(files["index.html"]);
  expect(html).toContain('<html lang="ar">');
  const game = await page.context().newPage();
  const errors: string[] = [];
  game.on("pageerror", (error) => errors.push(error.message));
  await game.setContent(html);
  await expect(game.locator("canvas")).toHaveAttribute("data-score", "0");
  await expect(game).toHaveTitle("لعبتي");
  await game.screenshot({ path: info.outputPath("exported.png") });
  expect(errors).toEqual([]);
  await game.close();
  await page.reload();
  await page.getByRole("button", { name: "لعبة منصات" }).last().click();
  await expect(page.getByLabel("اسم المشروع")).toHaveValue("لعبة منصات");
});

test("the Arabic engine plugin explains what it adds", async ({
  page,
}, info) => {
  await open(page, "/pro");
  await page.getByRole("button", { name: /بلس.*تجريبي|تجريبي.*بلس/ }).click();
  await page.goto("/#/engine");
  const unreal = page.locator(".plugin-card").filter({ hasText: "Unreal" });
  await unreal.getByRole("button", { name: "ثبّت الإضافة…" }).click();
  await expect(unreal.getByRole("group")).toContainText(
    "Plugins/GameDevLearningHelper",
  );
  await unreal.scrollIntoViewIfNeeded();
  await translated(page, info.outputPath("plugin.png"));
  const waiting = page.waitForEvent("download");
  await unreal.getByRole("button", { name: "نزّل ملف ZIP بدلًا من ذلك" }).click();
  expect((await waiting).suggestedFilename()).toBe("unreal-helper.zip");
  await expect(page.locator("main .status").first()).toContainText(
    "فك ضغط الأداة المساعدة",
  );
});

test("the assistant finds lessons for an Arabic question", async ({
  page,
}, info) => {
  await open(page, "/assistant");
  const ask = async (question: string) => {
    await page.getByLabel("سؤالك").fill(question);
    await page.keyboard.press("Enter");
  };
  const log = page.getByRole("log");
  await ask("ما هو المصادم؟");
  await expect(
    log.getByRole("link", { name: /Collider/ }).first(),
  ).toBeVisible();
  await expect(log.locator(".ai-text").first()).toHaveCSS("direction", "ltr");
  await translated(page, info.outputPath("assistant-answer.png"));
  await ask("أعطني وصفة كبسة");
  await expect(log).toContainText("أنا متخصص");
  await page.screenshot({ path: info.outputPath("assistant-refused.png") });
});

test("Arabic words find English courses, terms and lessons", async ({
  page,
}, info) => {
  await open(page, "/glossary");
  await page
    .getByRole("searchbox", { name: "البحث في المصطلحات" })
    .fill("المصادم");
  const terms = page.locator(".glossary-grid h3");
  await expect(terms.first()).toHaveText("Collider");
  await translated(page, info.outputPath("search-glossary.png"));

  await page.goto("/#/paths");
  await page
    .getByRole("searchbox", { name: "البحث في الدروس" })
    .fill("قتال الزعيم");
  await expect(
    page.getByRole("heading", { name: "Boss Battle Design" }),
  ).toBeVisible();
  await translated(page, info.outputPath("search-tutorials.png"));

  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "ابحث في التطبيق" });
  await dialog.getByRole("combobox").fill("المصادم");
  const results = dialog.getByRole("option");
  await expect(
    results.filter({ hasText: /^\s*Collider\s*$/ }).first(),
  ).toBeVisible();
  await page.screenshot({ path: info.outputPath("search-top.png") });
  await dialog.getByRole("combobox").fill("وصفة كبسة");
  await expect(results).toHaveCount(0);
  await expect(dialog.getByRole("status")).toBeVisible();
  // Pages that are already in Arabic are still found by their own words.
  await dialog.getByRole("combobox").fill("مختبر الفيزياء");
  await expect(results.first()).toContainText("مختبر الفيزياء");
  await dialog.getByRole("combobox").fill("المصادم");
  await results
    .filter({ hasText: /^\s*Collider\s*$/ })
    .first()
    .click();
  await expect(page).toHaveURL(/glossary\/collider/);
});
test("English searches do not load the Arabic word list", async ({ page }) => {
  const lists: string[] = [];
  page.on("request", (request) => {
    if (/arabic-match/.test(request.url())) lists.push(request.url());
  });
  await open(page, "/glossary");
  const search = page.getByRole("searchbox", { name: "البحث في المصطلحات" });
  await search.fill("collider");
  await expect(page.locator(".glossary-grid h3").first()).toHaveText(
    "Collider",
  );
  expect(lists).toEqual([]);
  await search.fill("مصادم");
  await expect(page.locator(".glossary-grid h3").first()).toHaveText(
    "Collider",
  );
  expect(lists).toHaveLength(1);
});

test("Arabic admin Dashboard and Users are translated and work", async ({
  page,
}, info) => {
  await signInAs(page, "admin");
  await open(page, "/admin");
  await expect(page.locator("main h1")).toHaveText("لوحة الإدارة");
  await expect(page.getByText("الدروس المكتملة اليوم")).toBeVisible();
  await expect(page.locator(".admin-chart-line").first()).toContainText(
    "ديسمبر",
  );
  await translated(page, info.outputPath("admin-dashboard.png"));

  await page.getByRole("button", { name: "المستخدمون", exact: true }).click();
  const rows = page.locator(".admin-table tbody tr");
  await expect(rows).toHaveCount(2);
  await translated(page, info.outputPath("admin-users.png"));
  await page.getByLabel("البحث في المستخدمين").fill("learner@");
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText("مقفل");
  await expect(rows).toContainText("لم يحدث بعد");

  // The question before a reset, its result and an error are in Arabic too.
  let asked = "";
  page.on("dialog", (dialog) => {
    asked = dialog.message();
    void dialog.accept();
  });
  await rows.getByRole("button", { name: "إعادة تعيين كلمة المرور" }).click();
  await expect(page.getByText("TEMP-1234")).toBeVisible();
  expect(asked).toMatch(/كلمة مرور مؤقتة.*Sample Learner/);
  await translated(page, info.outputPath("admin-reset.png"));
  await rows.getByRole("combobox").selectOption("pro");
  await expect(page.getByText("يجب أن يغيّر دورك مسؤول آخر.")).toBeVisible();

  await page.getByRole("button", { name: "إضافة مستخدم" }).click();
  await expect(page.getByLabel("كلمة المرور")).toBeVisible();
  await translated(page, info.outputPath("admin-add-user.png"));
  await page.getByLabel("البحث في المستخدمين").fill("zzzz");
  await expect(page.getByText("لا يوجد مستخدمون مطابقون.")).toBeVisible();
});
for (const lang of ["ar", "en"])
  test(
    "the admin top bar has no overlapping parts in " + lang,
    async ({ page }, info) => {
      test.skip(
        info.project.name === "phone",
        "The top bar is for wide screens",
      );
      await signInAs(page, "admin");
      await open(page, "/admin");
      if (lang === "en") {
        await page.goto("/#/settings?tab=General");
        await page.locator('select:has(option[value="ar"])').selectOption("en");
        await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
      }
      for (const width of [1920, 1440, 1400, 1280, 1240, 1100, 1024, 900]) {
        await page.setViewportSize({ width, height: 800 });
        const bad = await page.evaluate(() => {
          const parts = [".brand", ".view-as", ".titlebar > .bar:last-child"]
            .map((name) => document.querySelector(name)!)
            .filter((part) => part.checkVisibility())
            .map((part) => part.getBoundingClientRect())
            .sort((a, b) => a.left - b.left);
          const over = parts.some(
            (part, i) => i && part.left < parts[i - 1].right,
          );
          const out = parts[0].left < 0 || parts.at(-1)!.right > innerWidth + 1;
          return over || out
            ? parts.map((part) => [
                Math.round(part.left),
                Math.round(part.right),
              ])
            : [];
        });
        expect(bad, "at " + width).toEqual([]);
      }
    },
  );

for (const [section, name] of [
  ["Content", "content"],
  ["Glossary", "glossary"],
  ["Code Lab", "code-lab"],
  ["Media Library", "media"],
  ["Rewards & Shop", "rewards"],
  ["Appearance", "appearance"],
  ["Plans & Pricing", "plans"],
  ["Support", "support"],
  ["App Settings", "app-settings"],
])
  test(
    "Arabic admin section is translated and fits: " + section,
    async ({ page }, info) => {
      await signInAs(page, "admin");
      await open(page, "/admin?section=" + encodeURIComponent(section));
      await expect(page.locator(".admin-content h2").first()).toHaveText(
        /\p{Script=Arabic}/u,
      );
      await expect(page.locator(".admin-content .skeleton")).toHaveCount(0);
      await expect(page.getByText("هذه الصفحة بالإنجليزية")).toHaveCount(0);
      await translated(page, info.outputPath("admin-" + name + ".png"));
    },
  );
test("Arabic admin content editor saves a draft and explains mistakes", async ({
  page,
}, info) => {
  await signInAs(page, "admin");
  await open(page, "/admin?section=Content");
  const form = page.locator(".admin-content form");
  for (const name of ["الدروس", "الأسئلة", "المسارات"]) {
    await page
      .locator(".admin-content")
      .getByRole("button", { name, exact: true })
      .click();
    await page.locator(".admin-records button").first().click();
    await translated(page, info.outputPath("records.png"));
  }
  await form.getByLabel("الترتيب").fill("-1");
  await form.getByRole("button", { name: "حفظ المسودة" }).click();
  await expect(page.locator(".auth-notice")).toContainText("أدخل رقمًا صالحًا");
  await form.getByLabel("الترتيب").fill("2");
  await form.getByRole("button", { name: "حفظ المسودة" }).click();
  await expect(
    page.getByText("تم حفظ المسودة. استخدم «حفظ التغييرات» لنشرها."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "حفظ التغييرات" }),
  ).toBeEnabled();
});
test("Arabic admin lesson editor shows its four sections", async ({
  page,
}, info) => {
  await signInAs(page, "admin");
  await open(page, "/admin?section=Content");
  const editor = page.locator(".learning-editor");
  for (const [index, name] of ["ماذا", "أين", "كيف", "الأسئلة"].entries()) {
    await editor
      .getByRole("button", { name: new RegExp(name) })
      .first()
      .click();
    await editor.scrollIntoViewIfNeeded();
    await translated(page, info.outputPath("editor-" + (index + 1) + ".png"));
  }
  await expect(editor.getByText("الأقسام الأربعة مكتملة.")).toBeVisible();
  await editor.getByLabel("نص السؤال").first().fill("");
  await expect(editor.getByRole("alert")).toContainText("سؤال غير مكتمل");
  await editor.getByRole("button", { name: /كيف/ }).first().click();
  await editor.getByLabel("التحقق من النجاح").fill("");
  await expect(editor.getByRole("alert")).toContainText("لا توجد طريقة تحقق");
  await translated(page, info.outputPath("editor-problem.png"));
});
test("Arabic plan prices explain mistakes and save a draft", async ({
  page,
}, info) => {
  await signInAs(page, "admin");
  await open(page, "/admin?section=Plans%20%26%20Pricing");
  const save = page.getByRole("button", { name: "حفظ المسودة" });
  const price = page.getByLabel("سعر باقة برو في الشهر");
  await price.fill("-2");
  await save.click();
  await expect(page.locator(".admin-content").getByRole("alert")).toHaveText(
    "سعر باقة برو في الشهر: أدخل رقمًا من 0 إلى 100000.",
  );
  await translated(page, info.outputPath("plans-problem.png"));
  await price.fill("5.49");
  await save.click();
  await expect(
    page.getByText("تم حفظ المسودة. استخدم «حفظ التغييرات» لنشرها."),
  ).toBeVisible();
});
test("Arabic support settings and a ticket reply work", async ({
  page,
}, info) => {
  await signInAs(page, "admin");
  await open(page, "/admin?section=Support");
  const admin = page.locator(".admin-content");
  const save = admin.getByRole("button", { name: "حفظ إعدادات الدعم" });
  await admin.getByText("تعديل مقالات الأسئلة الشائعة").click();
  const articles = admin.getByLabel("سجلات المقالات (JSON)");
  const original = await articles.inputValue();
  await articles.fill("[{");
  await save.click();
  await expect(admin.getByRole("alert")).toContainText("بصيغة JSON صالحة");
  await articles.fill(original);
  await admin.getByLabel("البريد الإلكتروني للدعم").fill("not-an-email");
  await save.click();
  await expect(admin.getByRole("alert")).toContainText("بريدًا إلكترونيًا صالحًا");
  await admin.getByLabel("البريد الإلكتروني للدعم").fill("help@example.com");
  await save.click();
  await expect(admin.getByText("تم حفظ إعدادات الدعم.")).toBeVisible();
  await admin.getByText("تعديل مقالات الأسئلة الشائعة").click();
  await admin.getByText("محفوظ على الجهاز").click();
  await admin.getByRole("button", { name: "الرد على الطلب" }).click();
  await admin
    .getByLabel("الرد", { exact: true })
    .fill("حدّث التطبيق ثم أعد المحاولة.");
  await admin.getByRole("button", { name: "حفظ الرد" }).click();
  await expect(admin.getByText("تم حفظ الرد على هذا الجهاز.")).toBeVisible();
  await admin.locator("details[open]").last().scrollIntoViewIfNeeded();
  await translated(page, info.outputPath("support-ticket.png"));
});
test("Arabic user testing results are translated and import sessions", async ({
  page,
}, info) => {
  await signInAs(page, "admin");
  await open(page, "/admin/user-testing");
  await page.getByRole("button", { name: "عرض البيانات التجريبية" }).click();
  await expect(page.getByRole("cell", { name: "4 من 6" })).toBeVisible();
  const file = page.getByLabel("استيراد النتائج");
  const upload = (value: unknown) =>
    file.setInputFiles({
      name: "results.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(value)),
    });
  await upload([{}]);
  await expect(page.getByText(/^اختر ملف JSON صالحًا/)).toBeVisible();
  const session = {
    id: "33333333-3333-4333-8333-333333333333",
    demo: false,
    consent: true,
    tester: "SAMPLE",
    experience: "Experienced",
    tasks: Array.from({ length: 6 }, () => ({
      seconds: 5,
      clicks: 3,
      success: true,
      difficulty: 2,
      comment: "",
    })),
    sus: Array(10).fill(3),
    nps: 8,
    feedback: Array(5).fill(""),
  };
  await upload([{ ...session, language: "fr" }]);
  await expect(page.getByText(/^اختر ملف JSON صالحًا/)).toBeVisible();
  await upload([session]);
  await expect(page.getByText("تم استيراد الجلسات")).toBeVisible();
  await expect(page.getByText("المهام المكتملة: 6 من 6")).toBeVisible();
  await translated(page, info.outputPath("user-testing.png"));
});
test("an Arabic tester finishes all six tasks", async ({ page }, info) => {
  await open(page, "/");
  await page.goto("/?test=1#/");
  const panel = page.locator(".study-panel");
  await panel.getByLabel("أوافق على المشاركة.").check();
  await panel.getByLabel("رمز المختبِر").fill("SAMPLE");
  await panel.getByLabel("الخبرة").selectOption("لدي بعض الخبرة");
  await translated(page, info.outputPath("study-start.png"));
  await panel.getByRole("button", { name: "ابدأ الاختبار" }).click();
  // Each name in the directions is the name on the button.
  const press = async (name: string) => {
    await expect(panel).toContainText(name);
    await page
      .locator(".study-workspace-content")
      .getByRole("button", { name, exact: true })
      .first()
      .click();
  };
  const next = async () => {
    await expect(panel.getByText("تم اكتشاف إنجاز المهمة.")).toBeVisible();
    await panel.getByRole("button", { name: "المهمة التالية" }).click();
  };
  await translated(page, info.outputPath("study-task.png"));
  await panel.getByRole("link", { name: "افتح الإنشاء" }).click();
  await press("لعبة منصات");
  await press("تشغيل");
  await next();
  await page.locator(".studio-node-help").filter({ hasText: /^قفز/ }).click();
  await page.getByLabel("ارتفاع القفزة").fill("440");
  await next();
  await press("أضف عملة");
  await page
    .getByLabel("العقدة", { exact: true })
    .selectOption({ label: "إضافة نقاط" });
  await page.getByRole("button", { name: "أضف عقدة", exact: true }).click();
  const pick = async (name: string, node: string) => {
    const list = page.getByLabel(name);
    const option = list.locator("option").filter({ hasText: node }).last();
    await list.selectOption((await option.getAttribute("value"))!);
  };
  await pick("من عقدة", "عند التصادم");
  await pick("إلى عقدة", "إضافة نقاط");
  await press("وصّل العقد");
  await next();
  await press("لماذا لا تعمل لعبتي؟");
  await next();
  await press("صدّر للويب");
  await next();
  await panel.getByRole("link", { name: "افتح مقارنة الباقات" }).click();
  await page.locator(".pro-plan h2").scrollIntoViewIfNeeded();
  await next();
  await translated(page, info.outputPath("study-questions.png"));
  for (const answer of await panel.locator("select[name^=sus]").all())
    await answer.selectOption("3");
  await panel.getByLabel(/^ما مدى احتمال/).fill("8");
  await panel.getByRole("button", { name: "إنهاء الجلسة" }).click();
  await expect(panel.getByText("تم حفظ جلستك على هذا الجهاز.")).toBeVisible();
  const [record] = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("gamedev:stage6:records")!) as Record<
        string,
        unknown
      >[],
  );
  expect(record).toMatchObject({
    experience: "Some experience",
    language: "ar",
  });
});
