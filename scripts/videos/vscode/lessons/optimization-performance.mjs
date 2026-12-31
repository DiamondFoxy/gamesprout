// The videos of the course Optimization & Performance. All tasks are in this file. The
// numbers on the page are really measured, and a video stops when a change did not help.
import { projects } from "../../../learning-content/bees.mjs";
import { webTools } from "../web-tools.mjs";

const titles = { "index.html": "Busy Meadow", "test.html": "Speed test" };

function tools(v, files) {
  const t = webTools(v, files, titles);
  const old = {};
  const me = {
    ...t,
    /** The number behind a word on the page */
    async value(name) {
      const text = await v.web.locator("body").innerText();
      const found = text.match(new RegExp(`${name}:?\\s+([\\d.]+)`));
      if (!found) throw Error(`No ${name} on the page:\n${text}`);
      return Number(found[1]);
    },
    async remember(...names) {
      for (const name of names) old[name] = await me.value(name);
      console.log("before", JSON.stringify(old));
    },
    /** Is the number now smaller by at least this factor? */
    async less(name, factor, before = name) {
      const now = await me.value(name);
      console.log("after", name, now, "before", old[before]);
      if (now * factor > old[before])
        throw Error(`${name} is ${now}, and was ${old[before]}`);
    },
    async same(name) {
      const now = await me.value(name);
      if (now !== old[name])
        throw Error(`${name} is ${now}, and was ${old[name]}`);
    },
    /** The test needs a moment until it shows its numbers. */
    async panel() {
      await v.web.waitForFunction(() =>
        document.getElementById("panel").textContent.includes("Collected"),
      );
      await v.wait(0.5);
    },
    /** Rings the lines of the panel from one word to another one. */
    async ring(first, last = first, label = first, seconds = 1.6) {
      const find = ([first, last]) => {
        const range = document.createRange();
        const node = document.getElementById("panel").firstChild;
        const start = node.data.indexOf(first);
        const end = node.data.indexOf("\n", node.data.indexOf(last, start));
        range.setStart(node, start);
        range.setEnd(node, end < 0 ? node.data.length : end);
        const box = range.getBoundingClientRect();
        const below = box.bottom + 8 - innerHeight;
        return [box.x, box.y, box.width, box.height, below];
      };
      let [x, y, width, height, below] = await v.web.evaluate(find, [
        first,
        last,
      ]);
      // Lines below the edge of the page are rolled into view.
      if (below > 0) {
        await v.web.evaluate(
          (below) => scrollBy({ top: below, behavior: "smooth" }),
          below,
        );
        await v.wait(1);
        [x, y, width, height, below] = await v.web.evaluate(find, [
          first,
          last,
        ]);
        if (below > 1) throw Error(`${first} stays below the page`);
      }
      const [left, top] = await v.place(".browser-container");
      await v.point(
        [left + x - 6, top + y - 3, width + 12, height + 6],
        label,
        seconds,
      );
    },
    /** Are the rules of the test green or red? */
    async rules(...colors) {
      await t.roll("p:last-of-type");
      const now = await v.web
        .locator("p")
        .evaluateAll((all) => all.map((line) => line.className));
      if (colors.some((color, i) => now[i] !== color))
        throw Error("Other rules: " + now.join());
      await v.wait(1.2);
    },
    async above() {
      const usual = await me.value("Usual");
      console.log("slow", usual);
      if (usual < 17) throw Error(`Not above the budget: ${usual}`);
    },
    /** Waits for another quality. */
    async until(right) {
      for (let i = 0; i < 100; i++) {
        if (right(await me.value("Quality"))) return v.wait(1.5);
        await v.wait(0.2);
      }
      throw Error("The quality stays the same");
    },
  };
  return me;
}

const lesson = (task, steps) => {
  const { start, end } = projects[task];
  return {
    ...{ name: "BusyMeadow", files: start, makes: end },
    settings: {
      "editor.minimap.enabled": false,
      "extensions.ignoreRecommendations": true,
      "editor.autoClosingBrackets": "never",
      // It would cover the last line, and catch the click.
      "editor.scrollbar.horizontal": "hidden",
    },
    steps: (v) => steps(v, tools(v, start), (file) => end[file]),
  };
};

export default {
  "1-s1": lesson("1-s1", async (v, t, end) => {
    await v.say(
      "In this course, you make a slow game fast. It is a meadow with 2,000 bees.",
      "في هذه الدورة تجعل لعبة بطيئة سريعة. إنها مرج فيه 2000 نحلة.",
      1,
    );
    await t.run("index.html");
    await v.say(
      "Is it slow? Nobody knows, because there is no number yet.",
      "هل هي بطيئة؟ لا أحد يعرف، لأنه لا يوجد رقم بعد.",
    );
    await v.say(
      "Make meter.js. A picture may take 1000 divided by 60 milliseconds. That is the budget.",
      "أنشئ meter.js. يمكن للصورة الواحدة أن تأخذ 1000 مقسومة على 60 من الميلي ثانية. هذه هي الميزانية.",
      2,
    );
    await t.make("meter.js", end("meter.js"));
    await t.show("meter.js", "const BUDGET", "const BUDGET", "The budget");
    await v.say(
      "Load it in index.html, after the bees.",
      "حمّله في index.html بعد النحل.",
      3,
    );
    await t.open("index.html");
    await t.change("index.html", end("index.html"), undefined, "New script");
    await v.say(
      "In game.js, look at the clock before the work and after it. The difference is the time.",
      "في game.js انظر إلى الساعة قبل العمل وبعده. الفرق هو الوقت.",
      4,
    );
    await t.open("game.js");
    await t.change("game.js", end("game.js"), undefined, "Before and after");
    await v.say("Load the page again.", "أعد تحميل الصفحة.", 5);
    await t.run("index.html");
    await v.wait(2);
    await t.ring("Work", "Work", "Work and budget");
    await v.say(
      "Now there is a number. Yours is different, so only compare numbers from the same computer.",
      "الآن يوجد رقم. رقمك مختلف، لذلك قارن فقط أرقام الحاسوب نفسه.",
    );
  }),

  "1-s2": lesson("1-s2", async (v, t, end) => {
    await v.say(
      "Look closely: about every second, the bees stop for a moment. The number hardly shows it.",
      "انظر جيدًا: كل ثانية تقريبًا يتوقف النحل لحظة. والرقم لا يكاد يُظهر ذلك.",
      1,
    );
    await t.run("index.html");
    await v.wait(3);
    await v.say(
      "In meter.js, keep the last 300 times in a list.",
      "في meter.js احتفظ بآخر 300 زمن في قائمة.",
      2,
    );
    await t.open("meter.js");
    const text = end("meter.js");
    const [first] = text.split("\n// Sorted");
    await t.change("meter.js", first, undefined, "A list");
    await v.say(
      "Sort a copy of the list. The middle is the usual time, and near the end are the bad ones.",
      "رتّب نسخة من القائمة. الوسط هو الزمن المعتاد، وقرب النهاية توجد الأزمنة السيئة.",
      3,
    );
    await t.change("meter.js", text, undefined, "Sorted");
    await v.say(
      "Load the page again, and wait a moment.",
      "أعد تحميل الصفحة وانتظر قليلًا.",
      4,
    );
    await t.run("index.html");
    await v.wait(4);
    await t.remember("Worst of 100");
    await t.less("Usual", 1.15, "Worst of 100");
    await t.ring("Usual", "Worst", "Usual and worst");
    await v.say(
      "One of 100 pictures takes much longer. Players feel exactly this one.",
      "صورة واحدة من كل 100 تستغرق وقتًا أطول بكثير. وهذه بالذات يشعر بها اللاعب.",
    );
  }),

  "2-s1": lesson("2-s1", async (v, t, end) => {
    await v.say(
      "Which part is the slowest one? Guess first, and write it down.",
      "أي جزء هو الأبطأ؟ خمّن أولًا واكتب تخمينك.",
      1,
    );
    await t.open("game.js");
    await t.show("game.js", "function step", "moveSparks", "Your guess?", 1.6);
    await v.say(
      "In meter.js, add measure and list. measure starts a function, and remembers its time.",
      "في meter.js أضف measure وlist. الدالة measure تشغّل دالة وتتذكر زمنها.",
      2,
    );
    await t.open("meter.js");
    const text = end("meter.js");
    await t.change("meter.js", text, [1], "measure");
    await v.say(
      "Show the list below the budget.",
      "اعرض القائمة أسفل الميزانية.",
      3,
    );
    await t.change("meter.js", text, undefined, "The list");
    await v.say(
      "In game.js, call every part through measure. There are no brackets after the name.",
      "في game.js استدعِ كل جزء عبر measure. لا أقواس بعد الاسم.",
      4,
    );
    await t.open("game.js");
    await t.change("game.js", end("game.js"), undefined, "Through measure");
    await v.say("Do the same in draw.js.", "افعل الشيء نفسه في draw.js.", 5);
    await t.open("draw.js");
    await t.change("draw.js", end("draw.js"), undefined, "Through measure");
    await v.say("Load the page again.", "أعد تحميل الصفحة.", 6);
    await t.run("index.html");
    await v.wait(3);
    await t.ring("Budget", "drawFlowers", "The slowest at the top");
    await v.say(
      "Was your guess right? Begin at the top. What is far down is not worth your time.",
      "هل كان تخمينك صحيحًا؟ ابدأ من الأعلى. ما هو في الأسفل لا يستحق وقتك.",
    );
  }),

  "2-s2": lesson("2-s2", async (v, t, end) => {
    await v.say(
      "Each run is different, because the bees use chance. So you cannot compare two runs. The step has its own file now.",
      "كل تشغيل مختلف لأن النحل يعتمد على المصادفة، فلا يمكنك المقارنة. الخطوة لها الآن ملفها الخاص.",
      1,
    );
    await t.open("step.js");
    await t.show("step.js", "function step", "moveSparks", "One step");
    await v.say(
      "In bees.js, make your own chance. It calculates each number from the last one, and always begins with 7.",
      "في bees.js اصنع مصادفتك الخاصة. تحسب كل رقم من الذي قبله وتبدأ دائمًا من 7.",
      2,
    );
    await t.open("bees.js");
    await t.change("bees.js", end("bees.js"), undefined, "Repeats itself");
    await v.say(
      "Make test.js. It takes 300 steps without any picture, and measures them.",
      "أنشئ test.js. ينفذ 300 خطوة بلا أي صورة ويقيسها.",
      3,
    );
    await t.make("test.js", end("test.js"));
    await t.show("test.js", "for (let i", "step();", "300 steps");
    await v.say(
      "Make test.html for it, without draw.js.",
      "أنشئ له test.html بدون draw.js.",
      4,
    );
    await t.make("test.html", end("test.html"));
    await v.say("Open the test.", "افتح الاختبار.", 5);
    await t.run("test.html");
    await t.panel();
    await t.remember("Collected");
    await t.ring("One step", "Collected", "The first run");
    await v.say(
      "Load it again. The time changes a little, but Collected is the same.",
      "أعد تحميله. يتغير الزمن قليلًا، لكن Collected هو نفسه.",
    );
    await t.run("test.html");
    await t.panel();
    await t.same("Collected");
    await t.ring("One step", "Collected", "The second run");
    await v.say(
      "Write down the time of one step. All later tasks are compared with it.",
      "اكتب زمن الخطوة الواحدة. ستُقارن به كل المهام القادمة.",
      6,
    );
  }),

  "3-s1": lesson("3-s1", async (v, t, end) => {
    await v.say(
      "Each of 2,000 bees asks all 2,000 bees whether they are close. That makes four million questions in every step.",
      "كل نحلة من 2000 تسأل كل النحل: هل أنتم قريبون؟ هذا أربعة ملايين سؤال في كل خطوة.",
      1,
    );
    await t.run("test.html");
    await t.panel();
    await t.remember("One step", "keepApart");
    await t.ring("keepApart");
    await v.say(
      "In bees.js, put each bee into the list of its square. Then it only asks nine squares.",
      "في bees.js ضع كل نحلة في قائمة مربعها. ثم تسأل تسعة مربعات فقط.",
      2,
    );
    await t.open("bees.js");
    const text = end("bees.js");
    const [a, rest] = text.split("function squareOf");
    const tail = rest.slice(rest.indexOf("\n}\n") + 3);
    await t.change("bees.js", a + tail, undefined, "Squares");
    await v.say(
      "squareOf calculates the number of a square from a place.",
      "الدالة squareOf تحسب رقم المربع من المكان.",
      3,
    );
    await t.change("bees.js", text, undefined, "Which square?");
    await v.say("Load the test again.", "أعد تحميل الاختبار.", 4);
    await t.run("test.html");
    await t.panel();
    await t.less("keepApart", 4);
    await t.ring("keepApart", "keepApart", "Much faster");
    await v.say("The bees fly as before.", "النحل يطير كما كان.", 5);
    await t.run("index.html");
    await v.wait(2);
    await v.say(
      "Nothing is calculated faster here. We only ask fewer questions.",
      "لا شيء هنا يُحسب أسرع. نحن فقط نسأل أسئلة أقل.",
    );
  }),

  "3-s2": lesson("3-s2", async (v, t, end) => {
    await v.say(
      "Now think is at the top. It calculates the distance to 200 flowers, also for bees that are not hungry.",
      "الآن think في الأعلى. تحسب المسافة إلى 200 زهرة حتى للنحل الشبعان.",
      1,
    );
    await t.run("test.html");
    await t.panel();
    await t.remember("think", "Collected");
    await t.ring("think");
    await v.say(
      "Ask the cheap questions first: is the bee full, is the flower empty? Then go on with the next one.",
      "اسأل الأسئلة الرخيصة أولًا: هل النحلة شبعانة؟ هل الزهرة فارغة؟ ثم انتقل إلى التالية.",
      2,
    );
    await t.open("bees.js");
    const text = end("bees.js");
    const [begin] = projects["3-s2"].start["bees.js"].split("function makeRow");
    const old = projects["3-s2"].start["bees.js"].slice(begin.length);
    const [first] = text.split("function makeRow");
    await t.change("bees.js", first + old, undefined, "Cheap first");
    await v.say(
      "And compare the squares of the distances. What is nearer also has the smaller square, so no root is needed.",
      "وقارن مربعات المسافات. الأقرب له المربع الأصغر أيضًا، فلا حاجة إلى الجذر.",
      3,
    );
    await t.show("bees.js", "const x = flower.x", "if (far < best", "No root");
    await v.say(
      "Do the same for the ground. One root at the end is enough.",
      "افعل الشيء نفسه للأرض. جذر واحد في النهاية يكفي.",
      4,
    );
    await t.change("bees.js", text, undefined, "One root");
    await v.say("Load the test again.", "أعد تحميل الاختبار.", 5);
    await t.run("test.html");
    await t.panel();
    await t.less("think", 4);
    await t.same("Collected");
    await t.ring("One step", "Collected", "Faster, and the same result");
    await v.say(
      "Collected is the same. That proves that the bees still do the same.",
      "Collected هو نفسه. هذا يثبت أن النحل ما زال يفعل الشيء نفسه.",
    );
  }),

  "4-s1": lesson("4-s1", async (v, t, end) => {
    await v.say(
      "This line makes more than 2,000 lists in every step, and throws them away.",
      "هذا السطر يصنع أكثر من 2000 قائمة في كل خطوة ثم يرميها.",
      1,
    );
    await t.run("test.html");
    await t.panel();
    await t.remember("keepApart", "Collected");
    await t.open("bees.js");
    await t.show(
      "bees.js",
      "const squares",
      "const squares",
      "In every step",
      2,
    );
    await v.say(
      "Make the lists once, above the function. In each step, only empty them.",
      "اصنع القوائم مرة واحدة فوق الدالة. وفي كل خطوة أفرغها فقط.",
      2,
    );
    await t.change("bees.js", end("bees.js"), undefined, "Used again");
    await v.say("Load the test again.", "أعد تحميل الاختبار.", 3);
    await t.run("test.html");
    await t.panel();
    await t.same("Collected");
    await t.ring("keepApart", "keepApart", "About the same");
    await v.say(
      "The time is about the same. But 140,000 lists in a second are not made any more, and nobody has to clean them up.",
      "الزمن هو نفسه تقريبًا. لكن 140000 قائمة في الثانية لم تعد تُصنع، ولا يحتاج أحد إلى تنظيفها.",
    );
  }),

  "4-s2": lesson("4-s2", async (v, t, end) => {
    await v.say(
      "Each grain of pollen is a new object, and each step copies all of them. We use a pool instead.",
      "كل حبة لقاح كائن جديد، وكل خطوة تنسخها كلها. سنستخدم مخزنًا بدلًا من ذلك.",
    );
    await t.run("test.html");
    await t.panel();
    await t.remember("moveSparks", "Collected");
    await t.ring("moveSparks");
    await t.open("bees.js");
    const text = end("bees.js");
    const start = projects["4-s2"].start["bees.js"];
    await v.say(
      "Delete the line with sparks at the top.",
      "احذف السطر الذي فيه sparks في الأعلى.",
      1,
    );
    await t.change(
      "bees.js",
      start.replace("let sparks = [];\n", ""),
      undefined,
      "Gone",
    );
    await v.say(
      "Make 8,000 grains once. next says which one is taken now. After the last one comes the first.",
      "اصنع 8000 حبة مرة واحدة. next تحدد أي حبة نأخذ الآن. وبعد الأخيرة تأتي الأولى.",
      2,
    );
    const cut = (all) => all.slice(all.indexOf("function moveSparks"));
    await t.change(
      "bees.js",
      text.replace(cut(text), () => cut(start)),
      undefined,
      "The pool",
    );
    await v.say(
      "moveSparks changes the grains, and skips those without life.",
      "الدالة moveSparks تغيّر الحبات وتتخطى التي انتهت حياتها.",
      3,
    );
    await t.change("bees.js", text, undefined, "No copies");
    await v.say("Only draw the living ones.", "ارسم الحبات الحية فقط.", 4);
    await t.open("draw.js");
    await t.change("draw.js", end("draw.js"), undefined, "Still alive?");
    await v.say("Load the test again.", "أعد تحميل الاختبار.", 5);
    await t.run("test.html");
    await t.panel();
    await t.same("Collected");
    await t.less("moveSparks", 1.3);
    await t.ring("moveSparks", "moveSparks", "Faster");
    await v.say("The dust looks as before.", "الغبار يبدو كما كان.", 6);
    await t.run("index.html");
    await v.wait(2);
    await v.say(
      "Bullets and enemies in large games work in the same way.",
      "الرصاص والأعداء في الألعاب الكبيرة يعملون بالطريقة نفسها.",
    );
  }),

  "5-s1": lesson("5-s1", async (v, t, end) => {
    await v.say(
      "All bees look for a flower in every step. But nobody sees whether a bee decides a tenth of a second later.",
      "كل النحل يبحث عن زهرة في كل خطوة. لكن لا أحد يلاحظ إن قررت نحلة بعد عُشر ثانية.",
    );
    await t.run("test.html");
    await t.panel();
    await t.remember("think");
    await t.ring("think");
    await v.say(
      "In bees.js, let the loop begin at another bee each time, and jump by eight.",
      "في bees.js اجعل الحلقة تبدأ كل مرة من نحلة أخرى وتقفز ثماني نحلات.",
      1,
    );
    await t.open("bees.js");
    await t.change("bees.js", end("bees.js"), undefined, "One of eight");
    await v.say(
      "Step 0 takes the bees 0, 8 and 16. Step 1 takes 1, 9 and 17. After eight steps, everybody had a turn.",
      "الخطوة 0 تأخذ النحلات 0 و8 و16. والخطوة 1 تأخذ 1 و9 و17. بعد ثماني خطوات يأخذ الجميع دوره.",
      2,
    );
    await t.show("bees.js", "steps % GROUPS", "steps % GROUPS", "Takes turns");
    await v.say("Load the test again.", "أعد تحميل الاختبار.", 3);
    await t.run("test.html");
    await t.panel();
    await t.less("think", 3);
    await t.ring("think", "think", "Much faster");
    await v.say(
      "And the meadow? Can you see a difference?",
      "والمرج؟ هل ترى فرقًا؟",
      4,
    );
    await t.run("index.html");
    await v.wait(3);
    await v.say(
      "Not everything may wait. The hero has to answer to a key at once.",
      "ليس كل شيء يمكنه الانتظار. على البطل أن يستجيب للمفتاح فورًا.",
    );
  }),

  "5-s2": lesson("5-s2", async (v, t, end) => {
    await v.say(
      "Here is the pause from the first lesson: once in every second, the whole ground is calculated at once.",
      "هذا هو التوقف من الدرس الأول: كل ثانية تُحسب الأرض كلها دفعة واحدة.",
      1,
    );
    await t.run("index.html");
    await v.wait(4);
    await t.remember("makeGround");
    await t.ring("makeGround", "makeGround", "All at once");
    await v.say(
      "In bees.js, make all rows once at the start. After that, growGround makes one row in each step.",
      "في bees.js احسب كل الصفوف مرة في البداية. بعد ذلك تحسب growGround صفًا واحدًا في كل خطوة.",
      2,
    );
    await t.open("bees.js");
    await t.change("bees.js", end("bees.js"), undefined, "One row");
    await v.say(
      "In step.js, the line with 60 goes away, and growGround runs in each step.",
      "في step.js يختفي السطر الذي فيه 60، وتعمل growGround في كل خطوة.",
      3,
    );
    await t.open("step.js");
    await t.change("step.js", end("step.js"), undefined, "A small bite");
    await v.say("Load the page again.", "أعد تحميل الصفحة.", 4);
    await t.run("index.html");
    await v.wait(4);
    await t.less("growGround", 5, "makeGround");
    await t.ring("growGround", "growGround", "A small bite");
    await v.say(
      "The work is not less. But it is shared, and the pause is gone.",
      "العمل ليس أقل. لكنه موزع، والتوقف اختفى.",
    );
  }),

  "6-s1": lesson("6-s1", async (v, t, end) => {
    await v.say(
      "The steps are fast now, so drawing is at the top. Each bee has two wings, a body and two stripes.",
      "الخطوات سريعة الآن، فأصبح الرسم في الأعلى. لكل نحلة جناحان وجسم وخطان.",
      1,
    );
    await t.run("index.html");
    await v.wait(3);
    await t.remember("drawBees");
    await t.ring("drawBees");
    await v.say(
      "In draw.js, draw one bee into a small picture of its own.",
      "في draw.js ارسم نحلة واحدة في صورة صغيرة خاصة بها.",
      2,
    );
    await t.open("draw.js");
    const text = end("draw.js");
    const copy = "pen.drawImage(stamp, bee.x - 6, bee.y - 7);";
    await t.change(
      "draw.js",
      text.replace(copy, "drawBee(pen, bee.x, bee.y);"),
      undefined,
      "One bee",
    );
    await v.say(
      "Then copy this picture for each bee.",
      "ثم انسخ هذه الصورة لكل نحلة.",
      3,
    );
    await t.change("draw.js", text, undefined, "A copy");
    await v.say("Load the page again.", "أعد تحميل الصفحة.", 4);
    await t.run("index.html");
    await v.wait(3);
    await t.less("drawBees", 1.5);
    await t.ring("drawBees", "drawBees", "Faster");
    await v.say(
      "The bees look the same. Sprites and baked light in engines are the same idea.",
      "النحل يبدو كما هو. الرسوم الجاهزة والإضاءة المحسوبة مسبقًا في المحركات هي الفكرة نفسها.",
    );
  }),

  "6-s2": lesson("6-s2", async (v, t, end) => {
    await v.say(
      "The ground has more than 9,000 squares, and all are painted in each picture. But only one row can be new.",
      "في الأرض أكثر من 9000 مربع، وكلها تُرسم في كل صورة. لكن صفًا واحدًا فقط يمكن أن يكون جديدًا.",
    );
    await t.run("index.html");
    await v.wait(3);
    await t.remember("drawGround");
    await t.ring("drawGround");
    await v.say(
      "In draw.js, make a second canvas. It keeps the ground from picture to picture.",
      "في draw.js أنشئ لوحة ثانية. تحتفظ بالأرض من صورة إلى صورة.",
      1,
    );
    await t.open("draw.js");
    await t.change("draw.js", end("draw.js"), undefined, "The carpet");
    await t.show("draw.js", "// The ground has", "const brush", "The carpet");
    await v.say(
      "paintRow paints one row. At the start, it paints all of them once.",
      "الدالة paintRow ترسم صفًا واحدًا. وفي البداية ترسم الصفوف كلها مرة واحدة.",
      2,
    );
    await t.show("draw.js", "function paintRow", "paintRow(y);", "One row");
    await v.say(
      "Now drawGround paints one row, and copies the rest.",
      "الآن ترسم drawGround صفًا واحدًا وتنسخ الباقي.",
      3,
    );
    await t.show("draw.js", "function drawGround", "carpet, 0", "And a copy");
    await v.say("Load the page again.", "أعد تحميل الصفحة.", 4);
    await t.run("index.html");
    await v.wait(3);
    await t.less("drawGround", 4);
    await t.ring("drawGround", "drawGround", "Nearly nothing");
    await v.say(
      "Do the same with a score: write it again only when the number has changed.",
      "افعل الشيء نفسه مع النقاط: اكتبها من جديد فقط عندما يتغير الرقم.",
    );
  }),

  "7-s1": lesson("7-s1", async (v, t, end) => {
    await v.say(
      "The meadow is 16 times as large now, with 12,000 bees. All are drawn, although you see only a few.",
      "أصبح المرج أكبر 16 مرة وفيه 12000 نحلة. تُرسم كلها مع أنك ترى القليل منها.",
      1,
    );
    await t.run("index.html");
    await v.wait(3);
    await t.remember("drawBees", "drawFlowers");
    await t.ring("Usual", "drawBees", "Also what nobody sees");
    await v.say(
      "In draw.js, add seen. It answers whether a place is in the view, with a small edge around it.",
      "في draw.js أضف seen. تجيب هل المكان داخل المشهد، مع حافة صغيرة حوله.",
      2,
    );
    await t.open("draw.js");
    const text = end("draw.js");
    const start = projects["7-s1"].start["draw.js"];
    const from = text.indexOf("// Is it in the view");
    const question = text.slice(from, text.indexOf("function drawFlowers"));
    await t.change(
      "draw.js",
      start.replace(
        "function drawFlowers",
        () => question + "function drawFlowers",
      ),
      undefined,
      "In the view?",
    );
    await v.say(
      "Ask it before a flower is drawn.",
      "اسألها قبل رسم الزهرة.",
      3,
    );
    const bees = text.indexOf("function drawBees");
    await t.change(
      "draw.js",
      text.slice(0, bees) + start.slice(start.indexOf("function drawBees")),
      undefined,
      "Flowers",
    );
    await v.say(
      "Ask it for the bees and the dust, too.",
      "واسألها عن النحل والغبار أيضًا.",
      4,
    );
    await t.change("draw.js", text, undefined, "Bees and dust");
    await v.say("Load the page again.", "أعد تحميل الصفحة.", 5);
    await t.run("index.html");
    await v.wait(3);
    await t.less("drawBees", 2);
    await t.less("drawFlowers", 2);
    await v.say(
      "The picture is the same, with a small part of the work.",
      "الصورة نفسها بجزء صغير من العمل.",
    );
  }),

  "7-s2": lesson("7-s2", async (v, t, end) => {
    await v.say(
      "The view has its own file now. So the rules of the bees can ask it, too.",
      "للمشهد الآن ملفه الخاص. فتستطيع قواعد النحل أن تسأله أيضًا.",
      1,
    );
    await t.open("view.js");
    await t.show("view.js", "function seen", "}", "In the view?");
    await v.say(
      "keepApart is the slowest part again, because there are six times as many bees.",
      "عادت keepApart أبطأ جزء، لأن عدد النحل أصبح ستة أضعاف.",
      2,
    );
    await t.run("test.html");
    await t.panel();
    await t.remember("keepApart");
    await t.ring("keepApart");
    await v.say(
      "In bees.js, make a list of the bees in the view. Only these push each other.",
      "في bees.js أنشئ قائمة بالنحل داخل المشهد. هذه فقط يدفع بعضها بعضًا.",
      3,
    );
    await t.open("bees.js");
    await t.change("bees.js", end("bees.js"), undefined, "Only near ones");
    await v.say("Load the test again.", "أعد تحميل الاختبار.", 4);
    await t.run("test.html");
    await t.panel();
    await t.less("keepApart", 1.8);
    await t.ring("keepApart", "keepApart", "Faster");
    await v.say(
      "In the view, nothing has changed.",
      "داخل المشهد لم يتغير شيء.",
      5,
    );
    await t.run("index.html");
    await v.wait(3);
    await v.say(
      "The bees outside still fly and eat. Only what nobody can notice is gone.",
      "النحل في الخارج ما زال يطير ويأكل. اختفى فقط ما لا يستطيع أحد ملاحظته.",
    );
  }),

  "8-s1": lesson("8-s1", async (v, t, end) => {
    await v.say(
      "Games get slow in small steps, and nobody notices the day. A test with limits does. First, count the comparisons.",
      "تصبح الألعاب بطيئة بخطوات صغيرة ولا أحد يلاحظ متى. الاختبار ذو الحدود يلاحظ. أولًا عُدّ المقارنات.",
      1,
    );
    await t.open("bees.js");
    await t.change("bees.js", end("bees.js"), undefined, "Count");
    await v.say(
      "In test.js, write two rules. Each one has a name, a value and a limit.",
      "في test.js اكتب قاعدتين. لكل واحدة اسم وقيمة وحد.",
      2,
    );
    await t.open("test.js");
    await t.change("test.js", end("test.js"), undefined, "The rules");
    await v.say("Open the test.", "افتح الاختبار.", 3);
    await t.run("test.html");
    await t.rules("good", "good");
    await v.say(
      "Both lines are green. Now somebody makes a mistake: all bees push each other again, also those that nobody sees.",
      "السطران أخضران. الآن يخطئ أحدهم: كل النحل يتدافع من جديد، حتى الذي لا يراه أحد.",
      4,
    );
    await t.open("bees.js");
    await t.change(
      "bees.js",
      end("bees.js").replace("bees.filter(seen)", "bees"),
      undefined,
      "A mistake",
    );
    await t.run("test.html");
    await t.rules("bad");
    await v.say(
      "The meadow looks right, and on this fast computer, even the time is fine. But the count is far too high.",
      "المرج يبدو صحيحًا، وحتى الزمن جيد على هذا الحاسوب السريع. لكن العدد أكبر بكثير من المسموح.",
    );
    await v.say(
      "Put the filter back, and it is green again.",
      "أعد filter فيعود أخضر.",
      5,
    );
    await t.open("bees.js");
    await t.change("bees.js", end("bees.js"), undefined, "Right again");
    await t.run("test.html");
    await t.rules("good", "good");
    await v.say(
      "The number of comparisons is the same on every computer. So you can trust this rule most.",
      "عدد المقارنات هو نفسه على كل حاسوب. لذلك هذه القاعدة هي الأكثر ثقة.",
    );
  }),

  "8-s2": lesson("8-s2", async (v, t, end) => {
    await v.say(
      "The meadow has shadows now. Press Slow computer: each picture takes five times as long.",
      "للمرج الآن ظلال. اضغط Slow computer: كل صورة تستغرق خمسة أضعاف الوقت.",
      1,
    );
    await t.run("index.html");
    await v.wait(1);
    await t.tap("#slow", "Slow computer");
    for (let i = 0; i < 60 && (await t.value("Usual")) < 17; i++)
      await v.wait(0.25);
    await v.wait(0.5);
    await t.ring("Usual", "Budget", "Above the budget");
    await t.above();
    await v.say(
      "Make quality.js. When the time is close to the budget, the quality falls. It only rises after many good reports.",
      "أنشئ quality.js. عندما يقترب الزمن من الميزانية تنخفض الجودة. ولا ترتفع إلا بعد تقارير جيدة كثيرة.",
      2,
    );
    await t.make("quality.js", end("quality.js"));
    await t.show("quality.js", "if (usual", "if (calm", "A large gap");
    await v.say("Load it in index.html.", "حمّله في index.html.", 3);
    await t.open("index.html");
    await t.change("index.html", end("index.html"), undefined, "New script");
    await v.say(
      "In meter.js, call adapt with the usual time, and show the quality.",
      "في meter.js استدعِ adapt بالزمن المعتاد واعرض الجودة.",
      4,
    );
    await t.open("meter.js");
    await t.change("meter.js", end("meter.js"), undefined, "adapt");
    await v.say(
      "Shadows need quality 2, and dust needs quality 3.",
      "الظلال تحتاج جودة 2، والغبار يحتاج جودة 3.",
      5,
    );
    await t.open("draw.js");
    await t.change("draw.js", end("draw.js"), undefined, "Only beauty");
    await v.say(
      "Load the page again, and press Slow computer.",
      "أعد تحميل الصفحة واضغط Slow computer.",
      6,
    );
    await t.run("index.html");
    await v.wait(1);
    await t.tap("#slow", "Slow computer");
    await t.until((quality) => quality < 3);
    await t.ring("Quality", "Budget", "Less beauty, less work");
    await v.say(
      "The game takes shadows and dust away. All bees are still there.",
      "تزيل اللعبة الظلال والغبار. وكل النحل ما زال هناك.",
    );
    await t.tap("#slow", "Fast again");
    await t.until((quality) => quality === 3);
    await t.ring("Quality", "Quality", "Everything is back");
    await v.say(
      "And when there is time again, everything comes back.",
      "وعندما يتوفر الوقت من جديد يعود كل شيء.",
    );
  }),
};
