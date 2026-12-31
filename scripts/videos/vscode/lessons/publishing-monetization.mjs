// The videos of the course Publishing & Monetization. All tasks are in this file. The
// game, the people and all numbers are made up, and nothing is sent to a store.
import { projects } from "../../../learning-content/release-kit.mjs";
import { webTools } from "../web-tools.mjs";

const titles = {
  "store.html": "Store page",
  "sizes.html": "The small picture",
  "pay.html": "Ways to pay",
  "price.html": "What is left",
  "shop.html": "The shop in the game",
  "tell.html": "What players must know",
  "bugs.html": "What to repair first",
  "plan.html": "The way to the release",
  "numbers.html": "The first two weeks",
  "game/index.html": "Lantern Moth",
};

function tools(v, files) {
  const t = webTools(v, files, titles);
  return {
    ...t,
    /** The notes of a page must say what the sentence says. */
    async notes(count) {
      const list = v.web.locator(".notes li");
      if ((await list.count()) !== count)
        throw Error("Other notes: " + (await list.allInnerTexts()).join(" | "));
      await t.roll(".notes");
    },
    top: () => t.roll("h1", "start"),
    /** A click below the files, so a new file does not go into a folder. */
    async root() {
      const [x, y, w, h] = await v.place(".explorer-folders-view");
      await v.move([x + w / 2, y + h - 16]);
      await v.page.mouse.click(x + w / 2, y + h - 16);
      await v.wait(0.4);
    },
    folder: async (name = "game") => {
      await v.click(v.file(name), name);
      await v.wait(0.7);
    },
    /** Shows a text with headings and tables as people will read it. */
    async preview() {
      await v.click(
        v.page.locator('[aria-label^="Open Preview to the Side"]').first(),
        "Open Preview to the Side",
      );
      await v.move([1130, 708]);
      await v.wait(3);
    },
    /** VS Code shows a picture first. This opens its text. */
    async openText(name) {
      await v.click(v.file(name), name, { button: "right" });
      await v.choose("Open With...");
      await v.wait(0.8);
      await v.click(
        v.page.locator(".quick-input-list .monaco-list-row", {
          hasText: "Text Editor",
        }),
        "Text Editor",
      );
      await v.wait(1);
    },
    /** Moves the mouse over the page, and out of it at the end. */
    async lead(places) {
      const [x, y] = await v.place(".browser-container");
      for (const [index, place] of places.entries()) {
        await v.move([x + place[0], y + place[1]]);
        await v.web.mouse.move(...place);
        // At the last place, the mouse leaves before the moth is there.
        await v.wait(index < places.length - 1 ? 1.5 : 0.1);
      }
      await v.move([1130, 708]);
      await v.web.evaluate(() =>
        document
          .querySelector("canvas")
          .dispatchEvent(new PointerEvent("pointerleave")),
      );
      await v.wait(1.5);
    },
    /** Holds a key in the game. */
    async fly(key, seconds) {
      await v.play(key, seconds);
      await v.wait(0.15);
    },
  };
}

const lesson = (task, steps, settings = {}) => {
  const { start, end } = projects[task];
  return {
    ...{ name: "ReleaseKit", files: start, makes: end },
    settings: {
      "editor.wordWrap": "on",
      "editor.minimap.enabled": false,
      "extensions.ignoreRecommendations": true,
      "editor.autoClosingBrackets": "never",
      ...settings,
    },
    steps: (v) => steps(v, tools(v, start), (path) => end[path]),
  };
};

export default {
  "1-s1": lesson("1-s1", async (v, t, end) => {
    await v.say(
      "A game that nobody finds is not played. In this course, you prepare everything for its release, in one folder.",
      "لعبة لا يجدها أحد لا يلعبها أحد. في هذه الدورة تجهّز كل شيء لإصدارها في مجلد واحد.",
    );
    await v.say(
      "Open store.html in the browser. It shows the texts from store.js, and what is wrong with them.",
      "افتح store.html في المتصفح. تعرض النصوص من store.js وما الخطأ فيها.",
      1,
    );
    await t.run("store.html");
    await t.notes(5);
    await v.say(
      "Best, amazing, epic: every game says that. And nobody knows what the player does.",
      "الأفضل، مذهل، ملحمي: كل لعبة تقول ذلك. ولا أحد يعرف ماذا يفعل اللاعب.",
    );
    await t.open("store.js");
    await v.say(
      "Begin with the player, and then say what is special, as a fact.",
      "ابدأ باللاعب، ثم اذكر المميز كحقيقة.",
      2,
    );
    await t.change("store.js", end("store.js"), undefined, "The new text");
    await v.say(
      "The long text says what the game is, what it is not, and how to play.",
      "النص الطويل يقول ما هي اللعبة وما ليست عليه وكيف تُلعب.",
      3,
    );
    await t.show("store.js", "about: [", "],", "The long text", 2);
    await v.say("Load the page again.", "حمّل الصفحة مرة أخرى.", 4);
    await t.run("store.html");
    await t.notes(1);
    await v.say(
      "Nothing found. Now read it to somebody: what would they do in this game?",
      "لم يُعثر على شيء. الآن اقرأه على أحد: ماذا سيفعل في هذه اللعبة؟",
    );
  }),

  "1-s2": lesson("1-s2", async (v, t, end) => {
    await v.say(
      "Stores show your game to people who liked similar ones. Tags tell them who that is.",
      "تعرض المتاجر لعبتك على من أحبوا ألعابًا مشابهة. والوسوم تخبرها من هم.",
      1,
    );
    await t.run("store.html");
    await t.notes(3);
    await v.say(
      "Game and fun fit everything. So they help nobody.",
      "لعبة وممتع يناسبان كل شيء. لذلك لا يفيدان أحدًا.",
      2,
    );
    await t.open("store.js");
    await v.say(
      "Write six that are true: the kind of game, how it feels, and what it looks like.",
      "اكتب ستة وسوم صادقة: نوع اللعبة وشعورها وشكلها.",
      3,
    );
    await t.change("store.js", end("store.js"), undefined, "Six tags");
    await v.say("Load the page again.", "حمّل الصفحة مرة أخرى.", 4);
    await t.run("store.html");
    await t.notes(1);
    await t.top();
    await v.say(
      "A tag is a promise. For each one, you should know a moment in the game that keeps it.",
      "الوسم وعد. لكل وسم يجب أن تعرف لحظة في اللعبة تفي به.",
    );
  }),

  "2-s1": lesson("2-s1", async (v, t, end) => {
    const cover = "pictures/cover.svg";
    await v.say(
      "In a list, your cover is as small as a stamp. Look at it in four sizes.",
      "في القوائم يكون غلافك صغيرًا كطابع بريد. انظر إليه بأربعة أحجام.",
      1,
    );
    await t.run("sizes.html");
    await v.wait(1);
    await t.roll("img:last-of-type");
    await v.say(
      "The name cannot be read, and the moth is only a dot.",
      "لا يمكن قراءة الاسم، والعثة مجرد نقطة.",
    );
    await v.say(
      "Open cover.svg as text. The lamp and the moth get larger, and move together.",
      "افتح cover.svg كنص. يكبر المصباح والعثة ويقتربان.",
      2,
    );
    await t.folder("pictures");
    await t.openText("cover.svg");
    await v.goto(1);
    await v.page.keyboard.press("Control+A");
    await v.paste(end(cover).trimEnd());
    await v.page.keyboard.press("Delete"); // VS Code adds a sign after an SVG
    await v.page.keyboard.press("Control+Home");
    await t.wrote(cover, end(cover));
    await v.save();
    await t.show(cover, "scale(1.4)", "scale(1.2)", "Larger", 1.5);
    await v.say(
      "The name stands in two lines now, thick and white on a dark sky.",
      "أصبح الاسم في سطرين، سميكًا وأبيض على سماء داكنة.",
      3,
    );
    await t.show(cover, 'fill="#ffffff"', "Moth<", "The name", 2);
    await v.say("Load the page again.", "حمّل الصفحة مرة أخرى.", 4);
    await t.run("sizes.html");
    await v.wait(1);
    await t.roll("img:last-of-type");
    await v.say(
      "Even at a width of 100, you can read it. One name and one thing are enough.",
      "حتى بعرض 100 يمكنك قراءته. اسم واحد وشيء واحد يكفيان.",
    );
  }),

  "2-s2": lesson("2-s2", async (v, t, end) => {
    await v.say(
      "Many people only look at the pictures. Which story do these tell?",
      "كثيرون ينظرون إلى الصور فقط. أي قصة تحكيها هذه؟",
      1,
    );
    await t.run("store.html");
    await v.wait(1.5);
    await t.notes(3);
    await v.say(
      "A menu first, and then the same moment twice.",
      "قائمة أولًا، ثم اللحظة نفسها مرتين.",
    );
    await t.open("store.js");
    await v.say(
      "Write a sentence for each picture. Each one must show something that the others do not.",
      "اكتب جملة لكل صورة. يجب أن تعرض كل واحدة شيئًا لا تعرضه الأخرى.",
      2,
    );
    await t.change("store.js", end("store.js"), undefined, "Five pictures");
    await v.say("Load the page again.", "حمّل الصفحة مرة أخرى.", 3);
    await t.run("store.html");
    await t.notes(1);
    await t.top();
    await v.say(
      "Reach the light, hurry, the sun comes up, one more try. The game explains itself.",
      "الحق بالضوء، أسرع، تشرق الشمس، محاولة أخرى. اللعبة تشرح نفسها.",
    );
  }),

  "3-s1": lesson("3-s1", async (v, t, end) => {
    await v.say(
      "Pay once, ads, a shop, or pay what you want? The answer changes the game itself.",
      "دفعة واحدة أم إعلانات أم متجر أم ادفع ما تشاء؟ الجواب يغيّر اللعبة نفسها.",
    );
    await t.open("pay.js");
    await v.say(
      "Each way gets a number from 0 to 3 for each of five questions.",
      "تحصل كل طريقة على رقم من 0 إلى 3 لكل سؤال من خمسة.",
      1,
    );
    await t.show("pay.js", "const ways", "};", "Four ways", 2);
    await v.say(
      "Now say how important each question is for you.",
      "الآن قل ما مدى أهمية كل سؤال لك.",
      2,
    );
    await t.change("pay.js", end("pay.js"), undefined, "The weights");
    await v.say("Open pay.html.", "افتح pay.html.", 3);
    await t.run("pay.html");
    await t.notes(1);
    await v.say(
      "Pay once has 29, and pay what you want has 26. An ad in thirty seconds would destroy this game.",
      "الدفعة الواحدة 29، وادفع ما تشاء 26. إعلان وسط ثلاثين ثانية سيفسد هذه اللعبة.",
    );
    await v.say(
      "What must be important so that another way wins? Then write your reason in one sentence.",
      "ما الذي يجب أن يكون مهمًا كي تفوز طريقة أخرى؟ ثم اكتب سببك في جملة واحدة.",
      4,
    );
  }),

  "3-s2": lesson("3-s2", async (v, t, end) => {
    await v.say(
      "The game costs 4.99. How much of it is yours?",
      "سعر اللعبة 4.99. كم منه لك؟",
      1,
    );
    await t.run("price.html");
    await v.wait(1);
    await v.say(
      "This page believes that you keep everything. It is wrong.",
      "هذه الصفحة تظن أنك تحتفظ بكل شيء. وهي مخطئة.",
    );
    await t.open("price.js");
    await v.say(
      "The tax is already in the price, so divide. Then some players give the game back, and the store keeps its share.",
      "الضريبة داخل السعر أصلًا، لذلك اقسم. ثم يعيد بعض اللاعبين اللعبة، ويحتفظ المتجر بحصته.",
      2,
    );
    await t.change("price.js", end("price.js"), undefined, "Three steps");
    await v.wait(1);
    await v.say("Load the page again.", "حمّل الصفحة مرة أخرى.", 3);
    await t.run("price.html");
    await v.wait(1.5);
    if (!/225 copies/.test(await v.web.locator("main").innerText()))
      throw Error("Another result");
    await v.say(
      "2.68 are left. To pay costs of 600, 225 people have to buy it.",
      "يبقى 2.68. لتغطية تكاليف 600 يجب أن يشتريها 225 شخصًا.",
    );
    await t.roll(".notes");
    await v.say(
      "With half the price, you need twice as many. All numbers are examples: look up those of your store and country.",
      "بنصف السعر تحتاج إلى ضعف العدد. كل الأرقام أمثلة: ابحث عن أرقام متجرك وبلدك.",
      4,
    );
  }),

  "4-s1": lesson("4-s1", async (v, t, end) => {
    await v.say(
      "Some shops in games push people to pay without thinking. This one uses three tricks.",
      "بعض المتاجر في الألعاب تدفع الناس إلى الدفع دون تفكير. هذا يستخدم ثلاث حيل.",
      1,
    );
    await t.run("shop.html");
    await t.notes(4);
    await v.wait(1);
    await v.say(
      "Gems hide the price. A box hides what is inside. Faster wings are for sale, and a clock is running.",
      "الجواهر تخفي السعر. والصندوق يخفي ما بداخله. والأجنحة الأسرع للبيع، والساعة تدق.",
    );
    await t.open("shop.js");
    await v.say(
      "Say what is in the box, and what it costs in money.",
      "قل ماذا في الصندوق وكم يكلف بالنقود.",
      2,
    );
    await t.change("shop.js", end("shop.js"));
    await t.show("shop.js", "Box of wings", undefined, "A clear box", 2);
    await v.say(
      "Golden wings only look different. And the night of colors has no clock.",
      "الأجنحة الذهبية تختلف في الشكل فقط. وليلة الألوان بلا ساعة.",
      3,
    );
    await t.show("shop.js", "Golden wings", "Night of colors", "Fair", 2);
    await v.say("Load the page again.", "حمّل الصفحة مرة أخرى.", 4);
    await t.run("shop.html");
    await t.notes(1);
    await v.say(
      "Somebody who buys nothing can still enjoy the whole game.",
      "من لا يشتري شيئًا يستمتع باللعبة كاملة.",
    );
  }),

  "4-s2": lesson("4-s2", async (v, t, end) => {
    await v.say(
      "A store asks what is in your game, to set an age for it. And every part needs a permission.",
      "يسأل المتجر عما في لعبتك ليحدد لها عمرًا. وكل جزء يحتاج إلى إذن.",
      1,
    );
    await t.run("tell.html");
    await v.wait(1.2);
    await t.notes(5);
    await v.say(
      "Two answers are missing. And the music may not be sold: NC means no earning of money.",
      "ينقص جوابان. ولا يجوز بيع الموسيقى: NC تعني عدم كسب المال.",
    );
    await t.open("tell.js");
    await v.say(
      "Answer only what is true today.",
      "أجب فقط بما هو صحيح اليوم.",
      2,
    );
    await t.change("tell.js", end("tell.js"), [0, 1], "Two answers");
    await v.say(
      "The song goes. Four notes of your own are better than somebody else's song.",
      "تُحذف الأغنية. أربع نغمات من صنعك أفضل من أغنية غيرك.",
      3,
    );
    await t.change("tell.js", end("tell.js"), undefined, "Your own");
    await v.say("Load the page again.", "حمّل الصفحة مرة أخرى.", 4);
    await t.run("tell.html");
    await t.notes(1);
    await v.say(
      "Keep this list. When something is unclear, ask somebody who knows the law of your country.",
      "احتفظ بهذه القائمة. إن كان شيء غير واضح فاسأل من يعرف قانون بلدك.",
    );
  }),

  "5-s1": lesson("5-s1", async (v, t, end) => {
    const text = end("test.md");
    const half = text.indexOf("\n## Results");
    await v.say(
      "You know your game too well. So let five people play who have never seen it. First, play it yourself.",
      "أنت تعرف لعبتك أكثر من اللازم. لذلك دع خمسة لم يروها قط يلعبون. العبها أنت أولًا.",
      1,
    );
    await t.folder();
    await t.run("game/index.html");
    await v.badge("←  →");
    await t.fly("ArrowRight", 0.7);
    await t.fly("ArrowLeft", 1.2);
    await t.fly("ArrowRight", 0.8);
    await v.badge("");
    await v.say(
      "Make test.md. One question, whom you ask, and rules for yourself: do not help.",
      "أنشئ test.md. سؤال واحد، ومن تسأل، وقواعد لك أنت: لا تساعد.",
      2,
    );
    await t.root();
    await t.make("test.md", text.slice(0, half).trimEnd() + "\n");
    await v.wait(1.5);
    await v.say(
      "Open the preview. The marks become headings, lists and tables.",
      "افتح المعاينة. تصبح العلامات عناوين وقوائم وجداول.",
      3,
    );
    await t.preview();
    await v.say(
      "After the test, one line for each person. Write what they did, and not what they said to be kind.",
      "بعد الاختبار، سطر لكل شخص. اكتب ما فعلوه لا ما قالوه مجاملةً.",
      4,
    );
    await t.change("test.md", text);
    await v.wait(2.5);
    await v.say(
      "Four of five understood the rule. But two left the window, and the moth flew on alone.",
      "أربعة من خمسة فهموا القاعدة. لكن اثنين تركا النافذة وظلت العثة تطير وحدها.",
    );
  }),

  "5-s2": lesson("5-s2", async (v, t, end) => {
    await v.say(
      "Five mistakes, and one week. Which ones do you repair before the release?",
      "خمسة أخطاء وأسبوع واحد. أيها تصلح قبل الإصدار؟",
      1,
    );
    await t.run("bugs.html");
    await t.notes(2);
    await v.say(
      "Here, everything is urgent. Then nothing is.",
      "هنا كل شيء عاجل. إذن لا شيء عاجل.",
    );
    await t.open("bugs.js");
    await v.say(
      "Harm counts twice. One player who loses something is worse than three who see a small mistake.",
      "الضرر يُحسب مرتين. لاعب يخسر شيئًا أسوأ من ثلاثة يرون خطأ صغيرًا.",
      2,
    );
    await t.change("bugs.js", end("bugs.js"));
    await t.show("bugs.js", "return bug.harm *", undefined, "The score", 2);
    await v.say(
      "What stops the game is always repaired, and all with 8 points or more.",
      "ما يوقف اللعبة يُصلح دائمًا، وكذلك كل ما له 8 نقاط أو أكثر.",
      3,
    );
    await t.show("bugs.js", "bug.harm === 3", undefined, "The rule", 2);
    await v.say("Load the page again.", "حمّل الصفحة مرة أخرى.", 4);
    await t.run("bugs.html");
    await t.notes(1);
    await v.say(
      "Two for now, three for later. A rule decides better than your mood.",
      "اثنان الآن وثلاثة لاحقًا. القاعدة تقرر أفضل من مزاجك.",
    );
  }),

  "6-s1": lesson("6-s1", async (v, t, end) => {
    const game = "game/game.js";
    await v.say(
      "It does not work, somebody writes. But which version do they have? Give your game a number.",
      "يكتب أحدهم: لا تعمل. لكن أي نسخة لديه؟ أعطِ لعبتك رقمًا.",
      1,
    );
    await t.folder();
    await t.open(game);
    await t.change(game, end(game), [0], "The version");
    await v.say(
      "Repair the two mistakes: Enter begins a new night, and all keys are let go when the window changes.",
      "أصلح الخطأين: Enter يبدأ ليلة جديدة، وتُترك كل المفاتيح عند تغيير النافذة.",
      2,
    );
    await t.change(game, end(game), [0, 1], "Repaired");
    await v.say(
      "Draw the number small in the corner.",
      "ارسم الرقم صغيرًا في الزاوية.",
      3,
    );
    await t.change(game, end(game), undefined, "In the corner");
    await v.say(
      "Make CHANGELOG.md. The newest version stands at the top, in words for players.",
      "أنشئ CHANGELOG.md. أحدث نسخة في الأعلى، بكلمات يفهمها اللاعبون.",
      4,
    );
    await t.make("game/CHANGELOG.md", end("game/CHANGELOG.md"), "game");
    await v.wait(1);
    await v.say(
      "Open the game, and let the night end.",
      "افتح اللعبة ودع الليلة تنتهي.",
      5,
    );
    await t.run("game/index.html");
    // The night has 30 seconds. The video shows its end.
    await v.web.evaluate("left = 2.5");
    await v.wait(3.5);
    await v.badge("Enter");
    await v.web.keyboard.press("Enter");
    await v.wait(1.2);
    await v.badge("");
    if ((await v.web.evaluate("left")) < 20) throw Error("No new night");
    await v.say(
      "Enter begins a new night, and Version 1.0.0 stands at the bottom.",
      "يبدأ Enter ليلة جديدة، وفي الأسفل Version 1.0.0.",
    );
  }),

  "6-s2": lesson(
    "6-s2",
    async (v, t, end) => {
      await v.say(
        "The game works here, because everything is here. Does it work where nothing is?",
        "تعمل اللعبة هنا لأن كل شيء هنا. هل تعمل حيث لا يوجد شيء؟",
      );
      await v.say(
        "Make README.md in the folder game: how to start, how to play, and where to write.",
        "أنشئ README.md في المجلد game: كيف تبدأ وكيف تلعب وأين تكتب.",
        1,
      );
      await t.folder();
      await t.make("game/README.md", end("game/README.md"), "game");
      await v.wait(1.2);
      await v.say(
        "Open the terminal, and pack the folder. The version belongs into the name.",
        "افتح الطرفية واضغط المجلد. رقم النسخة جزء من الاسم.",
        2,
      );
      await v.terminalMenu();
      await v.click(v.terminal);
      await v.run("clear", 0.6);
      await v.run("Compress-Archive game LanternMoth-1.0.0.zip", 1.5);
      await v.file("LanternMoth-1.0.0.zip").waitFor({ timeout: 15000 });
      await v.wait(1);
      await v.say(
        "Unpack it into a new folder, like somebody who has just got it.",
        "فك ضغطه في مجلد جديد، كأنك شخص حصل عليه للتو.",
        3,
      );
      await v.run("Expand-Archive LanternMoth-1.0.0.zip try", 1.5);
      await v.file("try").waitFor({ timeout: 15000 });
      await v.wait(0.8);
      await v.say(
        "Open the game from the new folder.",
        "افتح اللعبة من المجلد الجديد.",
        4,
      );
      await v.keys("Control+J");
      await v.wait(0.5);
      await t.folder("game"); // Closes the first one, so there is only one game
      await t.folder("try");
      await v.wait(0.5);
      if (!(await v.file("index.html").first().isVisible()))
        await v.click(v.file("game").last(), "game");
      await t.run("game/index.html");
      if (!/\/try\/game\//.test(v.web.url())) throw Error(v.web.url());
      await v.badge("←  →");
      await t.fly("ArrowRight", 0.7);
      await t.fly("ArrowLeft", 1.2);
      await v.badge("");
      await v.say(
        "It works without the project. Now send the file to one person with another computer.",
        "تعمل من دون المشروع. الآن أرسل الملف إلى شخص لديه حاسوب آخر.",
      );
    },
    { "explorer.compactFolders": false },
  ),

  "7-s1": lesson("7-s1", async (v, t, end) => {
    await v.say(
      "Ten days until the release, on a Saturday. What can go wrong?",
      "عشرة أيام حتى الإصدار، يوم سبت. ما الذي قد يسوء؟",
      1,
    );
    await t.run("plan.html");
    await t.notes(5);
    await v.wait(1.5);
    await v.say(
      "The store needs days for its review, and there is no room for a surprise.",
      "يحتاج المتجر أيامًا للمراجعة، ولا مجال لأي مفاجأة.",
    );
    await t.open("plan.js");
    await v.say(
      "Take a Tuesday. If something breaks, you can repair it on the next day.",
      "اختر يوم ثلاثاء. إن تعطل شيء فستصلحه في اليوم التالي.",
      2,
    );
    await t.change("plan.js", end("plan.js"), [0], "A Tuesday");
    await v.say(
      "Then plan backwards. The store page comes first, and there are five free days.",
      "ثم خطط إلى الوراء. صفحة المتجر أولًا، وهناك خمسة أيام حرة.",
      3,
    );
    await t.change("plan.js", end("plan.js"), undefined, "Eight tasks");
    await v.wait(1);
    await v.say("Load the page again.", "حمّل الصفحة مرة أخرى.", 4);
    await t.run("plan.html");
    await v.wait(1.5);
    await t.notes(1);
    await v.say(
      "The dates count back to February. Look only at the next task now.",
      "تعود التواريخ إلى فبراير. انظر الآن إلى المهمة التالية فقط.",
    );
  }),

  "7-s2": lesson("7-s2", async (v, t, end) => {
    await v.say(
      "Somebody wants to write about your game, and has ten minutes. Give them one page with everything.",
      "شخص يريد الكتابة عن لعبتك ولديه عشر دقائق. أعطه صفحة واحدة فيها كل شيء.",
    );
    await v.say(
      "Make press.md: one sentence, a picture, the facts, and three things worth telling.",
      "أنشئ press.md: جملة وصورة والحقائق وثلاثة أشياء تستحق أن تُروى.",
      1,
    );
    await t.root();
    await t.make("press.md", end("press.md"));
    await t.show("press.md", "Made by", "Contact", "The facts", 1.5);
    await v.say(
      "Open the preview. This is what people see.",
      "افتح المعاينة. هذا ما يراه الناس.",
      2,
    );
    await t.preview();
    await v.wait(2);
    await v.say(
      "Now one letter, to one person. Say why you write to exactly them.",
      "الآن رسالة واحدة إلى شخص واحد. قل لماذا تكتب إليه بالذات.",
      3,
    );
    await t.make("letter.md", end("letter.md"));
    await v.wait(2);
    await v.say(
      "Take the name out. If the letter still fits everybody, write it again. Sam is made up, so we send nothing.",
      "احذف الاسم. إن ظلت الرسالة تناسب الجميع فاكتبها من جديد. سام من الخيال، لذلك لا نرسل شيئًا.",
    );
  }),

  "8-s1": lesson("8-s1", async (v, t, end) => {
    const game = "game/game.js";
    const log = "game/CHANGELOG.md";
    await v.say(
      "The game is out, and three people write. Answer calmly, also when it hurts.",
      "صدرت اللعبة وكتب ثلاثة أشخاص. أجب بهدوء، حتى حين يؤلم.",
      1,
    );
    await t.make("answers.md", end("answers.md"));
    await t.show("answers.md", "Ravi:", "1.0.1", "Thank you", 2);
    await t.show("answers.md", "Tom:", "when you open", "A question", 2);
    await v.say(
      "Ravi is right. When the mouse leaves the game, the moth has to forget its goal.",
      "رافي محق. حين تغادر الفأرة اللعبة يجب أن تنسى العثة هدفها.",
      2,
    );
    await t.folder();
    await t.open(game);
    await t.change(game, end(game), [1], "The repair");
    await v.say(
      "The last text becomes larger. And the version is 1.0.1 now.",
      "يصبح النص الأخير أكبر. والنسخة الآن 1.0.1.",
      3,
    );
    await t.change(game, end(game), undefined, "1.0.1");
    await v.say(
      "Write it into the list of changes.",
      "اكتب ذلك في قائمة التغييرات.",
      4,
    );
    await t.open(log);
    await t.change(log, end(log), undefined, "What is new");
    await v.say(
      "Open the game, lead the moth with the mouse, and leave the window.",
      "افتح اللعبة وقُد العثة بالفأرة ثم اخرج من النافذة.",
      5,
    );
    await t.run("game/index.html");
    const { width, height } = await v.web.evaluate(() => ({
      width: innerWidth,
      height: innerHeight,
    }));
    await t.lead([
      [width * 0.7, height * 0.7],
      [width * 0.15, height * 0.35],
    ]);
    if (await v.web.evaluate("goal")) throw Error("The goal is still there");
    await v.say(
      "The moth stops. A small repair on the third day does more than any ad.",
      "تتوقف العثة. إصلاح صغير في اليوم الثالث يفيد أكثر من أي إعلان.",
    );
  }),

  "8-s2": lesson("8-s2", async (v, t, end) => {
    await v.say(
      "204 people have bought the game in two weeks. Is that many?",
      "اشترى اللعبة 204 أشخاص في أسبوعين. هل هذا كثير؟",
      1,
    );
    await t.run("numbers.html");
    await v.wait(1.5);
    await t.open("numbers.js");
    await v.say(
      "Percent say more. Divide the part by the whole.",
      "النسبة المئوية تقول أكثر. اقسم الجزء على الكل.",
      2,
    );
    await t.change("numbers.js", end("numbers.js"), undefined, "Percent");
    await v.say("Load the page again.", "حمّل الصفحة مرة أخرى.", 3);
    await t.run("numbers.html");
    await v.wait(1);
    if (!/3\.1%/.test(await v.web.locator("main").innerText()))
      throw Error("Another result");
    await v.say(
      "Of 100 visitors, 3 have bought it. Now look at the green days.",
      "من كل 100 زائر اشترى 3. انظر الآن إلى الأيام الخضراء.",
    );
    await t.roll(".notes");
    await v.say(
      "A video brought 1,500 visitors, and 2 of 100 bought the game. With the new first picture, it was almost 5 of 100.",
      "جلب مقطع فيديو 1500 زائر، واشترى 2 من كل 100. ومع الصورة الأولى الجديدة كانوا نحو 5 من كل 100.",
      4,
    );
    await v.say(
      "So change one thing, and compare again. These numbers are made up, and yours can be much smaller.",
      "لذلك غيّر شيئًا واحدًا وقارن من جديد. هذه الأرقام من الخيال، وقد تكون أرقامك أصغر بكثير.",
    );
  }),
};
