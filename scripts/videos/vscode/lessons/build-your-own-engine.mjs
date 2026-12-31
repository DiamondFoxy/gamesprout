// The videos of the course Build Your Own Engine. All tasks are in this file. A video
// writes only the lines that are different, and ends with the project of the task.
import {
  game5,
  loopSlow,
  projects,
} from "../../../learning-content/sheep-engine.mjs";
import { rainPlayer, walkPlayer } from "../sheep-player.mjs";
import { writer } from "../writer.mjs";

/** What all these videos do with the editor and the game. */
function tools(v, files) {
  let opened = false;
  const t = {
    ...writer(v, files),
    /** Opens the page, or loads it again when it is open. */
    async run(name = "index.html", title = "Dot's Meadow") {
      if (opened === name) {
        await v.click(v.page.locator(".tab", { hasText: title }).first());
        await v.wait(0.6);
        await v.click(v.reload, "Reload");
      } else await v.openGame(name);
      opened = name;
      await v.move([1130, 640]);
      await v.wait(1.2);
    },
    /** Holds a key, and shows its name. */
    async hold(key, seconds, name = key) {
      await v.badge(name);
      await v.play(key, seconds);
      await v.badge("");
    },
    /** Asks the game something. */
    ask: (code) => v.web.evaluate(code),
    /** Walks to the right and jumps before gaps, walls and clovers, like a player. */
    async walk(seconds, until = "false") {
      await v.badge("→  Space");
      await v.web.evaluate(walkPlayer(seconds, until));
      await v.badge("");
    },
  };
  return t;
}

const lesson = (task, steps) => {
  const { start, end } = projects[task];
  return {
    ...{ name: "my-engine", files: start, makes: end },
    before: async (v) => {
      for (const folder of ["engine", "game"])
        if (Object.keys(start).some((path) => path.startsWith(folder + "/")))
          await v.page.evaluate(() => 0).then(() => v.file(folder).click());
      await v.wait(0.6);
    },
    steps: (v) =>
      steps(
        v,
        tools(v, start),
        (path) => end[path],
        (path) => start[path],
      ),
  };
};
/** The line for a new part of the engine in the page. */
const load = async (v, t, end, en, ar, number) => {
  await v.say(en, ar, number);
  await t.open("index.html");
  await t.change("index.html", end("index.html"), undefined, "New script");
};

export default {
  "1-s1": lesson("1-s1", async (v, t, end) => {
    await v.say(
      "In this course you build a small game engine, from an empty folder to two finished games.",
      "في هذه الدورة تبني محرك ألعاب صغيرًا، من مجلد فارغ إلى لعبتين كاملتين.",
    );
    await v.say(
      "Open an empty folder and make index.html. The canvas is the field on which we draw.",
      "افتح مجلدًا فارغًا وأنشئ index.html. عنصر canvas هو المساحة التي نرسم عليها.",
      1,
    );
    await t.make("index.html", end("index.html"));
    await t.show("index.html", "<canvas", "game/game.js", "The field");
    await v.say(
      "Make the folder engine. Everything in it will work for any game.",
      "أنشئ المجلد engine. كل ما فيه سيعمل مع أي لعبة.",
      2,
    );
    await v.make("engine", { folder: true });
    await v.say(
      "Make draw.js in it. The pen belongs to the engine, and box fills a rectangle.",
      "أنشئ فيه draw.js. القلم ملك للمحرك، والدالة box تملأ مستطيلًا.",
      3,
    );
    await t.make("engine/draw.js", end("engine/draw.js"), "engine");
    await t.show("engine/draw.js", "function box", "}", "box");
    await v.say(
      "Make the folder game, and game.js in it. The game only says what and where.",
      "أنشئ المجلد game وفيه game.js. اللعبة تقول فقط ماذا وأين.",
      4,
    );
    await v.click(v.file("index.html"));
    await v.make("game", { folder: true });
    await t.make("game/game.js", end("game/game.js"), "game");
    await t.show("game/game.js", "clear(", "5b2c20", "What and where");
    await v.say(
      "Right-click index.html and open the page.",
      "انقر index.html بالزر الأيمن وافتح الصفحة.",
      5,
    );
    await t.run();
    await v.say(
      "Sky, grass and a barn. What is drawn later lies on top.",
      "سماء وعشب وحظيرة. ما يُرسم لاحقًا يظهر في الأعلى.",
    );
    await v.wait(1);
  }),

  "1-s2": lesson("1-s2", async (v, t, end) => {
    await v.say(
      "Now the engine learns circles and text, and you draw a sheep.",
      "الآن يتعلم المحرك الدوائر والنصوص، وترسم أنت خروفًا.",
    );
    await v.say(
      "Open draw.js and add circle and write at the end.",
      "افتح draw.js وأضف circle وwrite في النهاية.",
      1,
    );
    await t.open("engine/draw.js");
    await t.change("engine/draw.js", end("engine/draw.js"), undefined, "New");
    await v.say(
      "In game.js, add a sun and one function for a whole sheep.",
      "في game.js أضف شمسًا ودالة واحدة لخروف كامل.",
      2,
    );
    await t.open("game/game.js");
    const text = end("game/game.js");
    const [shapes] = text.split("\ndrawSheep(100");
    await t.change("game/game.js", shapes, undefined, "drawSheep");
    await v.say(
      "Every part begins at x and y, the corner of the sheep. So the whole sheep can move.",
      "كل جزء يبدأ من x وy، أي زاوية الخروف. لذلك يتحرك الخروف كله معًا.",
    );
    await v.say(
      "At the end, draw three sheep and the title.",
      "في النهاية ارسم ثلاثة خراف والعنوان.",
      3,
    );
    await t.change("game/game.js", text, undefined, "Three sheep");
    await v.say("Open the page.", "افتح الصفحة.", 4);
    await t.run();
    await v.say("One function, three sheep.", "دالة واحدة وثلاثة خراف.");
    await v.say(
      "Change the first 260 to 200, save and reload.",
      "غيّر أول 260 إلى 200 واحفظ وأعد التحميل.",
      5,
    );
    await v.click(v.tab("game.js"));
    await t.change(
      "game/game.js",
      text.replace("drawSheep(100, 260)", "drawSheep(100, 200)"),
      undefined,
      "200",
    );
    await t.run();
    await v.say(
      "One sheep floats, with all its parts. Now put the 260 back.",
      "خروف واحد يطفو بكل أجزائه. الآن أعد الرقم 260.",
    );
    await v.click(v.tab("game.js"));
    await t.change("game/game.js", text);
  }),

  "2-s1": lesson("2-s1", async (v, t, end) => {
    await v.say(
      "Nothing really moves on a screen. A game shows a new picture again and again.",
      "لا شيء يتحرك حقًا على الشاشة. اللعبة تعرض صورة جديدة مرة بعد مرة.",
    );
    await v.say(
      "Make loop.js in the folder engine. The browser calls nextPicture before each new picture.",
      "أنشئ loop.js في المجلد engine. يستدعي المتصفح nextPicture قبل كل صورة جديدة.",
      1,
    );
    await t.make("engine/loop.js", end("engine/loop.js"), "draw.js");
    await t.show(
      "engine/loop.js",
      "const seconds",
      "draw();",
      "Move, then draw",
    );
    await load(
      ...[v, t, end],
      "Load it in index.html, above the game.",
      "حمّله في index.html فوق اللعبة.",
      2,
    );
    await v.say(
      "Replace game.js. update moves the sheep, and draw only draws.",
      "استبدل game.js. الدالة update تحرّك الخروف، وdraw ترسم فقط.",
      3,
    );
    await t.open("game/game.js");
    await t.whole("game/game.js", end("game/game.js"));
    await t.show("game/game.js", "function update", "}", "update");
    await v.say(
      "The speed is multiplied by the seconds. So it is the same on every screen.",
      "نضرب السرعة في عدد الثواني، فتبقى نفسها على كل شاشة.",
    );
    await v.say(
      "Open the page. The sheep walks.",
      "افتح الصفحة. الخروف يمشي.",
      4,
    );
    await t.run();
    await v.wait(4);
    await v.say(
      "Now delete the line with clear, save and reload.",
      "الآن احذف السطر الذي فيه clear واحفظ وأعد التحميل.",
      5,
    );
    await v.click(v.tab("game.js"));
    const text = end("game/game.js");
    await t.change("game/game.js", text.replace('  clear("#9fd8f0");\n', ""));
    await t.run();
    await v.say(
      "The old pictures stay, and the sheep leaves a trail. Each picture must begin empty.",
      "تبقى الصور القديمة ويترك الخروف أثرًا. كل صورة يجب أن تبدأ فارغة.",
    );
    await v.wait(1.5);
    await v.say("Put the line back, and save.", "أعد السطر واحفظ.", 6);
    await v.click(v.tab("game.js"));
    await t.change("game/game.js", text, undefined, "clear");
  }),

  "2-s2": lesson("2-s2", async (v, t, end) => {
    await v.say(
      "Is your game the same on a slow computer? In this task you find out, and repair it.",
      "هل تبقى لعبتك نفسها على حاسوب بطيء؟ في هذه المهمة تكتشف ذلك وتصلحه.",
    );
    await v.say(
      "Replace game.js with a test. The sheep hops alone, and the game measures the height.",
      "استبدل game.js باختبار. الخروف يقفز وحده واللعبة تقيس الارتفاع.",
      1,
    );
    await t.open("game/game.js");
    await t.whole("game/game.js", end("game/game.js"));
    await t.show("game/game.js", "function update", "sheep.y +=", "The hop");
    await v.say(
      "In loop.js, the key L now makes the computer slow, with 10 pictures a second.",
      "في loop.js يجعل المفتاح L الحاسوب بطيئًا، بعشر صور في الثانية.",
      2,
    );
    await t.open("engine/loop.js");
    await t.change("engine/loop.js", loopSlow, undefined, "Slow computer");
    await v.say(
      "Open the page. Read the height, and then press L.",
      "افتح الصفحة. اقرأ الارتفاع ثم اضغط L.",
      3,
    );
    await t.run();
    await v.wait(1.5);
    const fast = await t.ask("lastHop");
    await v.badge("L");
    await v.play("KeyL", 0.1);
    await v.badge("");
    await v.wait(3);
    const slow = await t.ask("lastHop");
    if (!(fast > slow + 10)) throw Error(`Heights ${fast} and ${slow}`);
    await v.say(
      "On a slow computer, the sheep hops lower. A player would lose there.",
      "على الحاسوب البطيء يقفز الخروف أقل. وهناك سيخسر اللاعب.",
    );
    await v.wait(1);
    await v.say(
      "In loop.js, every step gets the same length: a sixtieth of a second.",
      "في loop.js يصبح لكل خطوة الطول نفسه: جزء من ستين من الثانية.",
      4,
    );
    await v.click(v.tab("loop.js"));
    await t.change("engine/loop.js", end("engine/loop.js"), [0], "STEP");
    await v.say(
      "Collect the time that has passed, and pay it out in equal steps.",
      "اجمع الوقت الذي مضى واصرفه في خطوات متساوية.",
      5,
    );
    await t.change(
      "engine/loop.js",
      end("engine/loop.js"),
      undefined,
      "Equal steps",
    );
    await v.say(
      "After a long pause, only a quarter of a second counts. So the game never races.",
      "بعد توقف طويل يُحسب ربع ثانية فقط، فلا تتسابق اللعبة أبدًا.",
    );
    await v.say("Reload, and press L again.", "أعد التحميل واضغط L مجددًا.", 6);
    await t.run();
    await v.wait(1.6);
    const now = await t.ask("lastHop");
    await v.badge("L");
    await v.play("KeyL", 0.1);
    await v.badge("");
    await v.wait(3);
    if ((await t.ask("lastHop")) !== now) throw Error("Not equal");
    await v.say(
      "The pictures are slow, but the height is the same. That is fair.",
      "الصور بطيئة لكن الارتفاع نفسه. هذا عادل.",
    );
    await v.wait(1.5);
  }),

  "3-s1": lesson("3-s1", async (v, t, end) => {
    await v.say(
      "The browser only tells you when a key goes down or up. The engine has to remember the rest.",
      "المتصفح يخبرك فقط متى يُضغط المفتاح أو يُترك. وعلى المحرك أن يتذكر الباقي.",
    );
    await v.say(
      "Make keys.js in the folder engine. held contains all keys that are down.",
      "أنشئ keys.js في المجلد engine. تحتوي held على كل المفاتيح المضغوطة.",
      1,
    );
    await t.make("engine/keys.js", end("engine/keys.js"), "draw.js");
    await t.show("engine/keys.js", "keydown", "keyup", "Down and up");
    await v.say(
      "When another window comes to the front, it forgets them all.",
      "وعندما تظهر نافذة أخرى في الأمام ينساها كلها.",
    );
    await load(
      ...[v, t, end],
      "Load it in index.html, above loop.js.",
      "حمّله في index.html فوق loop.js.",
      2,
    );
    await v.say(
      "Replace game.js. In each step, update asks for both arrow keys.",
      "استبدل game.js. في كل خطوة تسأل update عن مفتاحي السهمين.",
      3,
    );
    await t.open("game/game.js");
    await t.whole("game/game.js", end("game/game.js"));
    await t.show("game/game.js", "function update", "Math.max", "Two keys");
    await v.say(
      "Open the page, and hold the right arrow key.",
      "افتح الصفحة واضغط مطولًا على السهم الأيمن.",
      4,
    );
    await t.run();
    await t.hold("ArrowRight", 2.6, "→");
    await v.wait(0.4);
    await t.hold("ArrowLeft", 1.2, "←");
    await v.say(
      "Hold both, and the sheep stands still. That is right: one step to each side.",
      "اضغط الاثنين معًا فيقف الخروف. هذا صحيح: خطوة إلى كل جهة.",
    );
    await v.badge("←  →");
    await v.key("ArrowRight", "rawKeyDown");
    await v.play("ArrowLeft", 1.8);
    await v.key("ArrowRight", "keyUp");
    await v.badge("");
  }),

  "3-s2": lesson("3-s2", async (v, t, end) => {
    await v.say(
      "Walking needs a key that is held. Jumping needs a fresh press.",
      "المشي يحتاج إلى مفتاح مضغوط، والقفز يحتاج إلى ضغطة جديدة.",
    );
    await v.say(
      "Replace keys.js. The keys get names now: left, right and jump.",
      "استبدل keys.js. للمفاتيح الآن أسماء: left وright وjump.",
      1,
    );
    await t.open("engine/keys.js");
    await t.whole("engine/keys.js", end("engine/keys.js"));
    await t.show("engine/keys.js", "const actions", "};", "Names");
    await v.say(
      "pressed contains only new presses. A key that repeats itself does not count.",
      "تحتوي pressed على الضغطات الجديدة فقط. المفتاح الذي يكرر نفسه لا يُحسب.",
    );
    await t.show("engine/keys.js", "keydown", "});", "New presses");
    await v.say(
      "In loop.js, forget the presses after each step.",
      "في loop.js انسَ الضغطات بعد كل خطوة.",
      2,
    );
    await t.open("engine/loop.js");
    await t.change(
      "engine/loop.js",
      end("engine/loop.js"),
      undefined,
      "Forget",
    );
    await v.say(
      "In game.js, the sheep can jump. A push up, and then it falls faster and faster.",
      "في game.js يستطيع الخروف القفز: دفعة إلى الأعلى ثم يسقط أسرع فأسرع.",
      3,
    );
    await t.open("game/game.js");
    await t.change("game/game.js", game5("isHeld"), undefined, "Jump and fall");
    await v.say(
      "Open the page, and hold Space.",
      "افتح الصفحة واضغط مطولًا على Space.",
      4,
    );
    await t.run();
    await t.hold("Space", 2.8, "Space");
    await v.say(
      "It jumps like a ball. For a jump, we want to know if the press is new.",
      "إنه يقفز كالكرة. للقفز نريد أن نعرف هل الضغطة جديدة.",
    );
    await v.say(
      "Change isHeld to wasPressed in this line, and save.",
      "غيّر isHeld إلى wasPressed في هذا السطر واحفظ.",
      5,
    );
    await v.click(v.tab("game.js"));
    await t.change(
      "game/game.js",
      end("game/game.js"),
      undefined,
      "wasPressed",
    );
    await v.say(
      "Reload, and hold Space again.",
      "أعد التحميل واضغط مطولًا على Space مجددًا.",
      6,
    );
    await t.run();
    await t.hold("Space", 1.8, "Space");
    await v.key("ArrowRight", "rawKeyDown");
    await t.hold("Space", 0.3, "→  Space");
    await v.wait(0.6);
    await v.key("ArrowRight", "keyUp");
    await v.say(
      "One press, one jump. The up key and W work, too.",
      "ضغطة واحدة تعني قفزة واحدة. ويعمل السهم الأعلى وW أيضًا.",
    );
    await t.hold("KeyW", 0.3, "W");
    await v.wait(0.6);
  }),

  "4-s1": lesson("4-s1", async (v, t, end) => {
    await v.say(
      "A picture is a file, and a file needs a moment to load. The game has to wait for it.",
      "الصورة ملف، والملف يحتاج إلى لحظة ليُحمَّل. وعلى اللعبة أن تنتظره.",
    );
    await v.say(
      "The project brings a folder with pictures: a sheep and a cloud.",
      "يأتي المشروع مع مجلد فيه صور: خروف وسحابة.",
      1,
    );
    await v.click(v.file("pictures"), "pictures");
    await v.wait(0.8);
    await v.say(
      "Make pictures.js in the folder engine. A promise is done when its picture is there.",
      "أنشئ pictures.js في المجلد engine. يكتمل الوعد عندما تصل صورته.",
      2,
    );
    await t.make("engine/pictures.js", end("engine/pictures.js"), "draw.js");
    await t.show(
      "engine/pictures.js",
      "function loadPicture(",
      "});",
      "One picture",
    );
    await load(
      ...[v, t, end],
      "Load it in index.html, above loop.js.",
      "حمّله في index.html فوق loop.js.",
      3,
    );
    await v.say(
      "In game.js, draw pictures instead of shapes. The function drawSheep can go.",
      "في game.js ارسم صورًا بدل الأشكال. لم نعد نحتاج إلى drawSheep.",
      4,
    );
    await t.open("game/game.js");
    await t.change("game/game.js", end("game/game.js"), [0], "drawPicture");
    await v.say(
      "At the end, load both pictures first, and then start the loop.",
      "في النهاية حمّل الصورتين أولًا ثم ابدأ الحلقة.",
      5,
    );
    await t.change(
      "game/game.js",
      end("game/game.js"),
      undefined,
      "Load first",
    );
    await v.say("Open the page.", "افتح الصفحة.", 6);
    await t.run();
    await t.hold("ArrowRight", 1, "→");
    await t.hold("Space", 0.3, "Space");
    await v.wait(0.8);
    await v.say(
      "Now a test: write clowd in the list, save and reload.",
      "الآن اختبار: اكتب clowd في القائمة واحفظ وأعد التحميل.",
      7,
    );
    await v.click(v.tab("game.js"));
    const text = end("game/game.js");
    await t.change(
      "game/game.js",
      text.replace('"sheep", "cloud"]', '"sheep", "clowd"]'),
    );
    await t.run();
    await v.say(
      "The engine tells you which picture is missing. That saves a long search.",
      "يخبرك المحرك أي صورة ناقصة، وهذا يوفر بحثًا طويلًا.",
    );
    await v.click(v.tab("game.js"));
    await t.change("game/game.js", text, undefined, "Repaired");
  }),

  "4-s2": lesson("4-s2", async (v, t, end) => {
    await v.say(
      "The sheep slides over the grass. Now it gets legs that walk.",
      "الخروف ينزلق فوق العشب. الآن نجعل أرجله تمشي.",
    );
    await v.say(
      "The file walk.svg has four pictures beside each other. Each one is 48 pixels wide.",
      "في الملف walk.svg أربع صور متجاورة، عرض كل منها 48 بكسلًا.",
      1,
    );
    await v.click(v.file("pictures"));
    await v.wait(0.6);
    await v.show(v.file("walk.svg"), "walk.svg");
    await v.say(
      "At the end of pictures.js, add drawFrame. It cuts one part out of the strip.",
      "في نهاية pictures.js أضف drawFrame. تقص جزءًا واحدًا من الشريط.",
      2,
    );
    await t.open("engine/pictures.js");
    await t.change(
      "engine/pictures.js",
      end("engine/pictures.js"),
      undefined,
      "drawFrame",
    );
    await v.say(
      "To mirror the sheep, the engine turns the paper, draws, and turns it back.",
      "لعكس الخروف يقلب المحرك الورقة ثم يرسم ثم يعيدها.",
    );
    await t.show("engine/pictures.js", "if (toTheLeft)", "}", "Mirror");
    const text = end("game/game.js");
    await v.say(
      "In game.js, the sheep knows how long it walks and where it looks.",
      "في game.js يعرف الخروف منذ متى يمشي وإلى أين ينظر.",
      3,
    );
    await t.open("game/game.js");
    await t.change("game/game.js", text, [0], "New values");
    await v.say(
      "update counts the time and remembers the direction.",
      "تحسب update الوقت وتتذكر الاتجاه.",
      4,
    );
    await t.change("game/game.js", text, [0], "Count");
    await v.say(
      "draw shows ten pictures a second. After the fourth one, it begins again.",
      "تعرض draw عشر صور في الثانية. وبعد الرابعة تبدأ من جديد.",
      5,
    );
    await t.change("game/game.js", text, [0], "Choose a picture");
    await v.say(
      "Load walk in place of sheep, save, and open the page.",
      "حمّل walk بدل sheep واحفظ وافتح الصفحة.",
      6,
    );
    await t.change("game/game.js", text, undefined, "walk");
    await t.run();
    await t.hold("ArrowRight", 2, "→");
    await v.wait(0.5);
    await t.hold("ArrowLeft", 1.6, "←");
    await v.say(
      "The legs walk, and after the last step the sheep still looks to the left.",
      "الأرجل تمشي، وبعد آخر خطوة يبقى الخروف ناظرًا إلى اليسار.",
    );
    await t.hold("ArrowRight", 1, "→");
  }),

  "5-s1": lesson("5-s1", async (v, t, end) => {
    await v.say(
      "Collecting, hitting, reaching a door: behind all of them is one question. Do two boxes touch?",
      "الجمع والإصابة والوصول إلى باب: خلفها كلها سؤال واحد. هل يتلامس صندوقان؟",
    );
    await v.say(
      "Make touch.js in the folder engine. Four comparisons answer the question.",
      "أنشئ touch.js في المجلد engine. أربع مقارنات تجيب عن السؤال.",
      1,
    );
    await t.make("engine/touch.js", end("engine/touch.js"), "draw.js");
    await t.show("engine/touch.js", "function touches", "}", "touches");
    await load(
      ...[v, t, end],
      "Load it in index.html, above loop.js.",
      "حمّله في index.html فوق loop.js.",
      2,
    );
    const text = end("game/game.js");
    await v.say(
      "In game.js, add three clovers. Each one is a box with a place and a size.",
      "في game.js أضف ثلاث أوراق برسيم. كل منها صندوق له مكان وحجم.",
      3,
    );
    await t.open("game/game.js");
    await t.change("game/game.js", text, [0], "Clovers");
    await v.say(
      "In update, keep only the clovers that the sheep does not touch.",
      "في update احتفظ فقط بالبرسيم الذي لا يلمسه الخروف.",
      4,
    );
    await t.change("game/game.js", text, [0], "Eaten");
    await v.say(
      "Draw the clovers, the boxes and the number, and load the picture.",
      "ارسم البرسيم والصناديق والعدد، وحمّل الصورة.",
      5,
    );
    await t.change("game/game.js", text, undefined, "Draw");
    await v.say("Open the page, and eat.", "افتح الصفحة وابدأ الأكل.", 6);
    await t.run();
    await v.key("ArrowRight", "rawKeyDown");
    await v.badge("→  Space");
    for (let i = 0; i < 100 && (await t.ask("sheep.x")) < 292; i++)
      await v.wait(0.02);
    await v.play("Space", 0.1);
    for (let i = 0; i < 150 && (await t.ask("sheep.x")) < 505; i++)
      await v.wait(0.02);
    await v.key("ArrowRight", "keyUp");
    await v.badge("");
    if ((await t.ask("eaten")) !== 3) throw Error("Not all clovers eaten");
    await v.say(
      "Three clovers. Now reload, and press B to see the boxes.",
      "ثلاث أوراق برسيم. أعد التحميل الآن واضغط B لترى الصناديق.",
    );
    await t.run();
    await t.hold("KeyB", 0.1, "B");
    await t.hold("ArrowRight", 0.7, "→");
    await v.say(
      "This is all that the engine sees of the game: boxes.",
      "هذا كل ما يراه المحرك من اللعبة: صناديق.",
    );
    await t.hold("ArrowRight", 0.5, "→");
  }),

  "5-s2": lesson("5-s2", async (v, t, end) => {
    await v.say(
      "To touch is one thing, and to stop is another. Now the ground becomes solid.",
      "التلامس شيء والتوقف شيء آخر. الآن تصبح الأرض صلبة.",
    );
    await v.say(
      "At the end of touch.js, add move. First it goes to the side, and out of every block.",
      "في نهاية touch.js أضف move. أولًا تتحرك إلى الجانب وتخرج من كل كتلة.",
      1,
    );
    await t.open("engine/touch.js");
    await t.change(
      "engine/touch.js",
      end("engine/touch.js"),
      undefined,
      "move",
    );
    await v.say(
      "Then it does the same up or down. Who falls on a block stands on the ground.",
      "ثم تفعل الشيء نفسه إلى الأعلى أو الأسفل. من يسقط على كتلة يقف على الأرض.",
    );
    await t.show(
      "engine/touch.js",
      "thing.y += down",
      "thing.fall = 0",
      "Up or down",
    );
    const text = end("game/game.js");
    await v.say(
      "In game.js, make a list of blocks. The first one is the ground.",
      "في game.js أنشئ قائمة كتل. الأولى هي الأرض.",
      2,
    );
    await t.open("game/game.js");
    await t.whole("game/game.js", text);
    await t.show("game/game.js", "const blocks", "];", "Blocks");
    await v.say(
      "In update, move does the work. The number 260 for the ground is gone.",
      "في update تقوم move بالعمل. اختفى الرقم 260 الخاص بالأرض.",
      3,
    );
    await t.show(
      "game/game.js",
      "sheep.fall += 1400",
      "sheep.x = Math",
      "move",
    );
    await v.say(
      "In draw, all blocks are drawn from the same list.",
      "في draw تُرسم كل الكتل من القائمة نفسها.",
      4,
    );
    await t.show("game/game.js", "of blocks)", "5fae57", "Draw the blocks");
    await v.say(
      "Open the page, and jump up.",
      "افتح الصفحة واقفز إلى الأعلى.",
      5,
    );
    await t.run();
    await t.walk(6, "sheep.x > 441");
    await v.say(
      "It lands on the blocks. Now it walks against the high one, and stops.",
      "إنه يهبط على الكتل. الآن يمشي نحو الكتلة العالية فيتوقف.",
    );
    await t.hold("ArrowRight", 0.8, "→");
    await t.walk(3);
    if ((await t.ask("eaten")) < 3) throw Error("Too few clovers");
    await v.say(
      "Try it from below, too: the head stops, and the sheep falls back.",
      "جرّبها من الأسفل أيضًا: يتوقف الرأس ويسقط الخروف عائدًا.",
    );
  }),

  "6-s1": lesson("6-s1", async (v, t, end) => {
    await v.say(
      "Numbers for every block are slow work. In this task you write a level with letters.",
      "كتابة أرقام لكل كتلة عمل بطيء. في هذه المهمة تكتب مستوى بالحروف.",
    );
    await v.say(
      "Make level.js in the folder engine. It goes through all letters and makes a box for each.",
      "أنشئ level.js في المجلد engine. يمر على كل الحروف وينشئ صندوقًا لكل منها.",
      1,
    );
    await t.make("engine/level.js", end("engine/level.js"), "draw.js");
    await t.show("engine/level.js", 'letter === "#"', "TILE * 2", "Letters");
    await v.say(
      "Make levels.js in the folder game. Can you see the platforms?",
      "أنشئ levels.js في المجلد game. هل ترى المنصات؟",
      2,
    );
    await t.make("game/levels.js", end("game/levels.js"), "game.js");
    await t.show(
      "game/levels.js",
      "const meadow",
      "################",
      "The level",
      2.4,
    );
    await v.say(
      "Load both in index.html: one with the engine, one with the game.",
      "حمّل الاثنين في index.html: واحدًا مع المحرك وواحدًا مع اللعبة.",
      3,
    );
    await t.open("index.html");
    await t.change("index.html", end("index.html"), undefined, "New script");
    await v.say(
      "Replace game.js. The lists are gone, and one line reads the level.",
      "استبدل game.js. اختفت القوائم، وسطر واحد يقرأ المستوى.",
      4,
    );
    await t.open("game/game.js");
    await t.whole("game/game.js", end("game/game.js"));
    await t.show(
      "game/game.js",
      "readLevel(meadow)",
      undefined,
      "Read the level",
    );
    await v.say("Open the page.", "افتح الصفحة.", 5);
    await t.run();
    await t.walk(5);
    await v.say(
      "Now write three more # into an empty line, save and reload.",
      "الآن اكتب ثلاث علامات # أخرى في سطر فارغ واحفظ وأعد التحميل.",
      6,
    );
    await v.click(v.tab("levels.js"));
    const text = end("game/levels.js");
    const more = text.replace(
      /`\n\.{16}\n\.{16}/,
      "`\n................\n...........###..",
    );
    if (more === text) throw Error("No new platform");
    await t.change("game/levels.js", more, undefined, "New platform");
    await t.run();
    await v.say(
      "The new platform is exactly where you wrote it. Then take it away again.",
      "المنصة الجديدة في المكان الذي كتبتها فيه تمامًا. ثم احذفها مجددًا.",
    );
    await v.click(v.tab("levels.js"));
    await t.change("game/levels.js", text);
  }),

  "6-s2": lesson("6-s2", async (v, t, end) => {
    await v.say(
      "Most levels are larger than the window. So the engine needs a camera.",
      "معظم المستويات أكبر من النافذة، لذلك يحتاج المحرك إلى كاميرا.",
    );
    await v.say(
      "Replace levels.js with a level that is twice as wide.",
      "استبدل levels.js بمستوى أعرض بمرتين.",
      1,
    );
    await t.open("game/levels.js");
    await t.whole("game/levels.js", end("game/levels.js"));
    await t.show("game/levels.js", "const meadow", "########", "Twice as wide");
    await v.say(
      "Open the page and walk to the right. The sheep simply leaves.",
      "افتح الصفحة وامشِ إلى اليمين. الخروف يغادر ببساطة.",
      2,
    );
    await t.run();
    await t.walk(3.6);
    await v.say(
      "Make camera.js in the folder engine. In each step it goes a tenth of the way to the sheep.",
      "أنشئ camera.js في المجلد engine. في كل خطوة تقطع عُشر الطريق إلى الخروف.",
      3,
    );
    await t.make("engine/camera.js", end("engine/camera.js"), "draw.js");
    await t.show("engine/camera.js", "function follow", "}", "follow");
    await v.say(
      "throughCamera moves the paper, draws, and moves it back. The level itself never moves.",
      "تحرّك throughCamera الورقة ثم ترسم ثم تعيدها. المستوى نفسه لا يتحرك أبدًا.",
    );
    await t.show(
      "engine/camera.js",
      "function throughCamera",
      "}",
      "throughCamera",
    );
    await load(
      ...[v, t, end],
      "Load it in index.html, above loop.js.",
      "حمّله في index.html فوق loop.js.",
      4,
    );
    const text = end("game/game.js");
    await v.say(
      "In game.js, call follow at the end of update.",
      "في game.js استدعِ follow في نهاية update.",
      5,
    );
    await t.open("game/game.js");
    await t.change("game/game.js", text, [0], "follow");
    await v.say(
      "What belongs to the level goes into throughCamera. The clouds and the number stay outside.",
      "ما يخص المستوى يدخل في throughCamera. وتبقى السحب والعدد خارجها.",
      6,
    );
    await t.change("game/game.js", text, undefined, "Through the camera");
    await v.say(
      "Reload, and walk to the gate.",
      "أعد التحميل وامشِ إلى البوابة.",
      7,
    );
    await t.run();
    await t.walk(9, "touches(sheep, level.gate)");
    if (!(await t.ask("touches(sheep, level.gate)")))
      throw Error("Not at the gate");
    await v.say(
      "The camera glides after the sheep, and stops at the end of the level.",
      "تنزلق الكاميرا خلف الخروف وتتوقف عند نهاية المستوى.",
    );
    await t.hold("ArrowLeft", 2, "←");
  }),

  "7-s1": lesson("7-s1", async (v, t, end) => {
    await v.say(
      "A game has a beginning and an end. The engine shows one scene at a time.",
      "للعبة بداية ونهاية. والمحرك يعرض مشهدًا واحدًا في كل مرة.",
    );
    await v.say(
      "Make scenes.js in the folder engine. show changes the scene and calls its start.",
      "أنشئ scenes.js في المجلد engine. تغيّر show المشهد وتستدعي start الخاصة به.",
      1,
    );
    await t.make("engine/scenes.js", end("engine/scenes.js"), "draw.js");
    await t.show("engine/scenes.js", "function show", "}", "show");
    await load(
      ...[v, t, end],
      "Load it in index.html, above loop.js.",
      "حمّله في index.html فوق loop.js.",
      2,
    );
    await v.say(
      "In loop.js, update and draw now belong to the scene.",
      "في loop.js أصبحت update وdraw تابعتين للمشهد.",
      3,
    );
    await t.open("engine/loop.js");
    await t.change("engine/loop.js", end("engine/loop.js"), undefined, "scene");
    await v.say("Make two gaps in the level.", "اصنع فجوتين في المستوى.", 4);
    await t.open("game/levels.js");
    await t.change(
      "game/levels.js",
      end("game/levels.js"),
      undefined,
      "Two gaps",
    );
    await v.say(
      "Replace game.js. There are three scenes now: title, walk and end.",
      "استبدل game.js. هناك الآن ثلاثة مشاهد: title وwalk وend.",
      5,
    );
    await t.open("game/game.js");
    await t.whole("game/game.js", end("game/game.js"));
    await t.show("game/game.js", "const title", "};", "A scene");
    await v.say(
      "A fall begins the scene again, and the gate leads to the end.",
      "السقوط يبدأ المشهد من جديد، والبوابة تقود إلى النهاية.",
    );
    await t.show(
      "game/game.js",
      "sheep.y > canvas",
      "show(end)",
      "Two ways out",
    );
    await v.say(
      "Open the page, press Space, and fall into the first gap.",
      "افتح الصفحة واضغط Space واسقط في الفجوة الأولى.",
      6,
    );
    await t.run();
    await v.wait(0.8);
    await t.hold("Space", 0.1, "Space");
    await t.hold("ArrowRight", 2.4, "→");
    await v.wait(0.3);
    await v.say(
      "The level begins again. This time, walk home.",
      "يبدأ المستوى من جديد. هذه المرة امشِ إلى البيت.",
    );
    await t.walk(12);
    if (!(await t.ask("scene === end"))) throw Error("Not home");
    await v.say(
      "Home again! From here, Space leads back to the title.",
      "عاد إلى البيت! من هنا يعيدك Space إلى شاشة العنوان.",
    );
    await t.hold("Space", 0.1, "Space");
    await v.wait(1);
  }),

  "7-s2": lesson("7-s2", async (v, t, end) => {
    await v.say(
      "The engine can make sounds without any file. This video is silent, so watch the captions of the game.",
      "يستطيع المحرك صنع أصوات دون أي ملف. هذا الفيديو صامت، فراقب النص داخل اللعبة.",
    );
    await v.say(
      "Make sounds.js in the folder engine. play makes a tone that slides from one pitch to another.",
      "أنشئ sounds.js في المجلد engine. تصنع play نغمة تنزلق من درجة إلى أخرى.",
      1,
    );
    await t.make("engine/sounds.js", end("engine/sounds.js"), "draw.js");
    await t.show(
      "engine/sounds.js",
      "tone.frequency.set",
      "volume.gain.exp",
      "The tone",
    );
    await v.say(
      "A browser allows sound only after a key was pressed. So it begins with the first one.",
      "لا يسمح المتصفح بالصوت إلا بعد ضغط مفتاح، لذلك يبدأ مع أول ضغطة.",
    );
    await load(
      ...[v, t, end],
      "Load it in index.html, above loop.js.",
      "حمّله في index.html فوق loop.js.",
      2,
    );
    const text = end("game/game.js");
    await v.say(
      "In game.js, the jump gets a tone that goes up.",
      "في game.js تحصل القفزة على نغمة صاعدة.",
      3,
    );
    await t.open("game/game.js");
    await t.change("game/game.js", text, [0], "hop");
    await v.say("The clover gets one, too.", "وكذلك البرسيم.", 4);
    await t.change("game/game.js", text, [0], "clover");
    await v.say(
      "A fall goes down, and the way home goes far up.",
      "السقوط نغمة هابطة، والعودة إلى البيت نغمة صاعدة جدًا.",
      5,
    );
    const rest = text.replace("    drawCaption();\n", "");
    await t.change("game/game.js", rest, undefined, "fell and home");
    await v.say(
      "Show the caption after the number. Then open the page and play.",
      "اعرض النص بعد العدد. ثم افتح الصفحة والعب.",
      6,
    );
    await t.change("game/game.js", text, undefined, "Caption");
    await t.run();
    await v.wait(0.6);
    await t.hold("Space", 0.1, "Space");
    await v.wait(0.4);
    await t.walk(4);
    await v.say(
      "Every sound also appears as text at the bottom left. M turns the sound off, and the text stays.",
      "كل صوت يظهر أيضًا نصًا في الأسفل يسارًا. يوقف M الصوت ويبقى النص.",
    );
    await t.hold("KeyM", 0.1, "M");
    await t.walk(9);
    await v.say(
      "So people who cannot hear the game can play it, too.",
      "هكذا يستطيع من لا يسمع اللعبة أن يلعبها أيضًا.",
    );
  }),

  "8-s1": lesson("8-s1", async (v, t, end) => {
    await v.say(
      "Large engines are known for their editors. Yours gets one now, and it is only one more scene.",
      "تشتهر المحركات الكبيرة بمحرراتها. محركك يحصل الآن على واحد، وهو مجرد مشهد آخر.",
    );
    await v.say(
      "Make editor.js in the folder engine. It knows where the mouse is.",
      "أنشئ editor.js في المجلد engine. إنه يعرف مكان الفأرة.",
      1,
    );
    await t.make("engine/editor.js", end("engine/editor.js"), "draw.js");
    await t.show("engine/editor.js", "paint() {", "  },", "paint");
    await v.say(
      "paint changes one letter of the level: the one below the mouse.",
      "تغيّر paint حرفًا واحدًا من المستوى: الحرف الذي تحت الفأرة.",
    );
    await load(
      ...[v, t, end],
      "Load it in index.html, above loop.js.",
      "حمّله في index.html فوق loop.js.",
      2,
    );
    const text = end("game/game.js");
    await v.say(
      "In game.js, the key E changes between painting and playing. The browser keeps the level.",
      "في game.js يبدّل المفتاح E بين الرسم واللعب. ويحتفظ المتصفح بالمستوى.",
      3,
    );
    await t.open("game/game.js");
    await t.change("game/game.js", text, [0], "E");
    await v.say(
      "The scene walk now reads the level from the editor.",
      "مشهد walk يقرأ المستوى الآن من المحرر.",
      4,
    );
    await t.change("game/game.js", text, undefined, "From the editor");
    await v.say(
      "Open the page and press E. With 1 you paint earth, with 2 clover.",
      "افتح الصفحة واضغط E. بالرقم 1 ترسم أرضًا وبالرقم 2 برسيمًا.",
      5,
    );
    await t.run();
    await v.wait(0.4);
    await t.hold("KeyE", 0.1, "E");
    await v.wait(0.5);
    const [left, top] = await t.ask(
      "[canvas.getBoundingClientRect().x, canvas.getBoundingClientRect().y]",
    );
    const square = (x, y) => [left + x * 40 + 20, top + y * 40 + 20];
    await t.hold("Digit1", 0.1, "1");
    await v.paint([square(8, 5), square(9, 5), square(10, 5)], "Earth");
    await t.hold("Digit2", 0.1, "2");
    await v.paint([square(8, 4), square(9, 4)], "Clover");
    await v.wait(0.6);
    const row = await t.ask("editor.text.trim().split('\\n')[5].slice(8, 11)");
    if (row !== "###") throw Error("Not painted: " + row);
    await v.say(
      "Press E again, and play your level.",
      "اضغط E مجددًا والعب مستواك.",
      6,
    );
    await t.hold("KeyE", 0.1, "E");
    await t.walk(3.6);
    await v.say(
      "Reload the page and press Space. Your platform is still there.",
      "أعد تحميل الصفحة واضغط Space. منصتك ما زالت هناك.",
    );
    await t.run();
    await v.wait(0.5);
    await t.hold("Space", 0.1, "Space");
    await v.wait(1.8);
  }),

  "8-s2": lesson("8-s2", async (v, t, end) => {
    await v.say(
      "Is it really an engine? The test: a second game, without one change in the folder engine.",
      "هل هو محرك حقًا؟ الاختبار: لعبة ثانية دون أي تغيير في المجلد engine.",
    );
    await v.say(
      "Make rain.html. It loads only the parts that this game needs.",
      "أنشئ rain.html. تحمّل فقط الأجزاء التي تحتاجها هذه اللعبة.",
      1,
    );
    await t.make("rain.html", end("rain.html"), "index.html");
    await t.show("rain.html", "engine/draw.js", "game/rain.js", "Seven parts");
    await v.say(
      "Make rain.js in the folder game. A basket catches clover that falls from the sky.",
      "أنشئ rain.js في المجلد game. سلة تلتقط برسيمًا يسقط من السماء.",
      2,
    );
    await t.make("game/rain.js", end("game/rain.js"), "game.js");
    await t.show(
      "game/rain.js",
      "clover.y +=",
      "show(start)",
      "The rules",
      2.4,
    );
    await v.say(
      "There is no pen in it, no loop and no list of keys. The engine has all that.",
      "ليس فيها قلم ولا حلقة ولا قائمة مفاتيح. كل ذلك في المحرك.",
    );
    await v.say("Open rain.html, and catch.", "افتح rain.html والتقط.", 3);
    await t.run("rain.html", "Clover Rain");
    await v.wait(0.8);
    await t.hold("Space", 0.1, "Space");
    await v.badge("←  →");
    const points = await v.web.evaluate(rainPlayer(4, 14));
    await v.badge("");
    if (points < 3) throw Error("Only " + points);
    await v.say(
      "A finished game with about seventy lines. Even its sounds came for free.",
      "لعبة كاملة في نحو سبعين سطرًا. حتى أصواتها جاءت مجانًا.",
    );
    await v.say(
      "Press Ctrl, Shift and F, and search for sheep.",
      "اضغط Ctrl وShift وF وابحث عن sheep.",
      4,
    );
    await v.click(v.tab("rain.js"));
    await v.keys("Control+Shift+F");
    await v.type("sheep", 0.09);
    await v.wait(2);
    await v.say(
      "It is only in the folder game. The engine does not know any sheep.",
      "توجد فقط في المجلد game. المحرك لا يعرف أي خروف.",
    );
    await v.show(v.page.locator(".search-view .results"), "Only in game", 2);
    await v.say(
      "Open index.html once more. The first game still works.",
      "افتح index.html مرة أخرى. اللعبة الأولى ما زالت تعمل.",
      5,
    );
    await v.click(v.page.locator(".tab", { hasText: "Clover Rain" }).first());
    await v.click(
      v.page
        .locator(".tab", { hasText: "Clover Rain" })
        .locator(".tab-actions a"),
    );
    await v.wait(0.5);
    await v.click(v.side("Explorer"));
    await t.run("index.html");
    await v.wait(0.5);
    await t.hold("Space", 0.1, "Space");
    await t.walk(3);
    await v.say(
      "Two games, one engine, and you know every line of it.",
      "لعبتان ومحرك واحد، وأنت تعرف كل سطر فيه.",
    );
  }),
};
