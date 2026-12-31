// The videos of the course Building a Game Dev Portfolio. All tasks are in this file. The
// website opens in the browser of Visual Studio Code. Its person and games are made up.
import { projectsOf } from "../../../learning-content/portfolio-site.mjs";
import { webTools } from "../web-tools.mjs";

const projects = projectsOf();
const home = "index.html";
const moth = "lantern-moth.html";
const css = "style.css";
const titles = {
  [home]: "Nila Reed, game developer",
  [moth]: "Lantern Moth, a game",
  "about.html": "About Nila Reed",
};

const lesson = (task, steps) => {
  const { start, end } = projects[task];
  return {
    ...{ name: "Portfolio", files: start, makes: end },
    settings: { "editor.wordWrap": "on", "editor.minimap.enabled": false },
    steps: (v) =>
      steps(
        v,
        webTools(v, start, titles),
        (path) => end[path],
        (path) => start[path],
      ),
  };
};

export default {
  "1-s1": lesson("1-s1", async (v, t, end) => {
    await v.say(
      "In this course you build a website for your games. Nila Reed and her three games are made up. You use your own.",
      "في هذه الدورة تبني موقعًا لألعابك. نيلا ريد وألعابها الثلاث من الخيال، وأنت تستخدم ألعابك.",
    );
    await v.say(
      "Open an empty folder, and make index.html. A website opens this file first.",
      "افتح مجلدًا فارغًا وأنشئ index.html. الموقع يفتح هذا الملف أولًا.",
      1,
    );
    await t.make(home, end(home));
    await v.say(
      "h1 is your name. Below it, one sentence says what you make, and with what.",
      "h1 هو اسمك. وتحته جملة واحدة تقول ماذا تصنع وبماذا.",
      2,
    );
    await t.show(home, "<h1>", "I make small", "Who and what", 2);
    await v.say(
      "The description is for search engines. Visitors read it before they open your page.",
      "الوصف لمحركات البحث. يقرؤه الزوار قبل فتح صفحتك.",
    );
    await t.show(home, "description", undefined, "Description");
    await v.say(
      "Click index.html with the right mouse button, and open it in the browser.",
      "انقر index.html بزر الفأرة الأيمن وافتحه في المتصفح.",
      3,
    );
    await t.run();
    await v.say(
      "Plain, but clear. Read it to somebody: do they know what you make?",
      "بسيطة لكنها واضحة. اقرأها على أحد: هل يعرف ماذا تصنع؟",
    );
  }),

  "1-s2": lesson("1-s2", async (v, t, end) => {
    await v.say(
      "Which games do you show? Three small finished ones say more than ten that nobody can play.",
      "أي ألعاب تعرض؟ ثلاث ألعاب صغيرة مكتملة تقول أكثر من عشر لا يمكن لعبها.",
      1,
    );
    await t.open(home);
    await v.say(
      "Put them into the page. Each article is one game, with the best one first.",
      "ضعها في الصفحة. كل article لعبة واحدة، والأفضل أولًا.",
      2,
    );
    await t.change(home, end(home), undefined, "Three games");
    await v.say(
      "The sentence says what the player does. The last line has the facts: how many people, how long, which tool.",
      "الجملة تقول ماذا يفعل اللاعب. والسطر الأخير للحقائق: كم شخصًا، وكم من الوقت، وأي أداة.",
      3,
    );
    await t.show(home, "Fly from light", 'class="facts"', "Honest facts", 2);
    await v.say("Open the page.", "افتح الصفحة.", 4);
    await t.run();
    await v.say(
      "Every word is there. The look comes next.",
      "كل الكلمات موجودة. والشكل يأتي بعد ذلك.",
    );
  }),

  "2-s1": lesson("2-s1", async (v, t, end) => {
    await v.say(
      "The look should help your games, and not fight against them.",
      "الشكل يجب أن يخدم ألعابك لا أن ينافسها.",
    );
    await v.say(
      "Make style.css, and give five colors a name. Borrow them from your best game.",
      "أنشئ style.css وأعطِ خمسة ألوان أسماء. استعرها من أفضل ألعابك.",
      1,
    );
    await t.make(css, end(css));
    await t.show(css, ":root", "--card", "Five colors", 2);
    await v.say(
      "The page is at most 1000 wide, so lines stay short. 1.6 leaves air between them.",
      "عرض الصفحة 1000 على الأكثر لتبقى الأسطر قصيرة. و1.6 تترك مسافة بينها.",
      2,
    );
    await t.show(css, "max-width", "font: 18px", "Easy to read", 2);
    await v.say(
      "Connect both files in the head of index.html.",
      "اربط الملفين في head داخل index.html.",
      3,
    );
    await t.open(home);
    await t.change(home, end(home), undefined, "Connect");
    await v.say("Open the page.", "افتح الصفحة.", 4);
    await t.run();
    await v.say(
      "The same words, but now they are pleasant to read.",
      "الكلمات نفسها، لكن قراءتها أصبحت مريحة.",
    );
  }),

  "2-s2": lesson("2-s2", async (v, t, end) => {
    await v.say(
      "Games are something to look at. So each one gets a picture from the middle of playing.",
      "الألعاب شيء يُرى. لذلك تحصل كل لعبة على صورة من وسط اللعب.",
    );
    await v.say(
      "The project has a folder with three pictures, all with the same shape.",
      "في المشروع مجلد به ثلاث صور لها الشكل نفسه.",
      1,
    );
    await v.click(v.file("pictures"), "pictures");
    await v.wait(1);
    await v.say(
      "Write an img at the start of each article.",
      "اكتب img في بداية كل article.",
      2,
    );
    await t.open(home);
    await t.change(home, end(home), undefined, "A picture");
    await v.say(
      "In style.css, make a grid with three equal parts.",
      "في style.css أنشئ شبكة من ثلاثة أجزاء متساوية.",
      3,
    );
    await t.open(css);
    await t.change(css, end(css), undefined, "The cards");
    await t.show(css, "display: grid", "gap", "Three parts");
    await v.say(
      "Pictures are as wide as their card.",
      "الصور بعرض البطاقة.",
      4,
    );
    await t.show(css, "img,", "height: auto", "Pictures");
    await v.say("Open the page.", "افتح الصفحة.", 5);
    await t.run();
    await v.say(
      "Three cards, one look. Your eye goes to the games first.",
      "ثلاث بطاقات وشكل واحد. تذهب العين إلى الألعاب أولًا.",
    );
  }),

  "3-s1": lesson("3-s1", async (v, t, end) => {
    await v.say(
      "Many people open your link on a phone. If they have to zoom, they leave.",
      "كثيرون يفتحون رابطك على الهاتف. إن اضطروا للتكبير فسيغادرون.",
    );
    await t.open(home);
    await v.say(
      "Write the line with viewport. Without it, a phone pretends to be a wide screen.",
      "اكتب سطر viewport. من دونه يتظاهر الهاتف بأنه شاشة عريضة.",
      1,
    );
    await t.change(home, end(home), undefined, "viewport");
    await v.say(
      "In style.css, a card is now at least 260 wide. As many as fit stand in a row.",
      "في style.css أصبح عرض البطاقة 260 على الأقل. ويقف في الصف ما يتسع له.",
      2,
    );
    await t.open(css);
    await t.change(css, end(css), [0], "auto-fit");
    await v.say(
      "And the name shrinks on small screens.",
      "والاسم يصغر على الشاشات الصغيرة.",
      3,
    );
    await t.change(css, end(css), undefined, "clamp");
    await v.say(
      "Open the page, and make it narrow.",
      "افتح الصفحة واجعلها ضيقة.",
      4,
    );
    await t.run();
    await t.pull(270);
    await v.wait(1);
    await t.pull(220);
    await v.wait(1.2);
    await v.say(
      "Three cards, two, then one. It is the same page, and nothing sticks out.",
      "ثلاث بطاقات ثم اثنتان ثم واحدة. إنها الصفحة نفسها ولا شيء يخرج عنها.",
    );
    await t.roll("article:last-of-type");
    await v.wait(2);
  }),

  "3-s2": lesson("3-s2", async (v, t, end) => {
    await v.say(
      "Pictures arrive later than words. The page should not jump, and it should make sense without them.",
      "الصور تصل بعد الكلمات. يجب ألا تقفز الصفحة، وأن تكون مفهومة من دونها.",
    );
    await t.open(home);
    await v.say(
      "Write width and height. The browser then keeps the place free.",
      "اكتب width وheight. عندها يحجز المتصفح المكان.",
      1,
    );
    await t.change(home, end(home), [0], "Size and words");
    await v.say(
      "In alt, write what can be seen, as you would say it on the phone.",
      "في alt اكتب ما يُرى، كما لو كنت تصفه على الهاتف.",
      2,
    );
    await t.change(home, end(home), [0], "Words");
    await v.say(
      "Pictures further down load lazily, when somebody comes near them.",
      "الصور في الأسفل تُحمّل عند الحاجة، حين يقترب منها أحد.",
      3,
    );
    await t.change(home, end(home), undefined, "Later");
    await v.say("Open the page.", "افتح الصفحة.", 4);
    await t.run();
    await v.say(
      "It looks the same, and that is right. Read only the headings and the alt texts aloud: does it make sense?",
      "تبدو كما هي، وهذا صحيح. اقرأ العناوين ونصوص alt فقط بصوت عال: هل هي مفهومة؟",
    );
  }),

  "4-s1": lesson("4-s1", async (v, t, end) => {
    await v.say(
      "Movement is what makes a game. A few seconds of film show more than a page of text.",
      "الحركة هي ما يصنع اللعبة. بضع ثوانٍ من الفيديو تعرض أكثر من صفحة نص.",
    );
    await v.say(
      "The project has a film of 8 seconds: only playing, no menu and no desktop.",
      "في المشروع فيديو من 8 ثوانٍ: لعب فقط، دون قائمة ودون سطح المكتب.",
      1,
    );
    await v.click(v.file("video"), "video");
    await v.wait(1);
    await v.say(
      "Put it in place of the first picture. poster is what you see before it starts.",
      "ضعه مكان الصورة الأولى. poster هو ما تراه قبل أن يبدأ.",
      2,
    );
    await t.open(home);
    await t.change(home, end(home), undefined, "video");
    await v.say(
      "Open the page, and press Play.",
      "افتح الصفحة واضغط تشغيل.",
      3,
    );
    await t.run();
    const [, y, x] = await t.spot("video");
    const height = await v.web.evaluate(
      () => document.querySelector("video").offsetHeight,
    );
    await v.paint([[x + 26, y + height / 2 - 42]], "Play");
    await v.move([1130, 708]);
    await v.wait(4);
    if (await v.web.evaluate(() => document.querySelector("video").paused))
      throw Error("The film does not play");
    await v.say(
      "It has no sound, and it begins only when the visitor wants it.",
      "ليس له صوت، ولا يبدأ إلا حين يريد الزائر.",
    );
    await v.wait(1.5);
  }),

  "4-s2": lesson("4-s2", async (v, t, end) => {
    await v.say(
      "Nobody likes to download a file from a stranger. Your best game can be played on the page.",
      "لا أحد يحب تنزيل ملف من شخص غريب. يمكن لعب أفضل ألعابك في الصفحة.",
    );
    await v.say(
      "The game is in the folder play. Make a page for it, with a button.",
      "اللعبة في المجلد play. أنشئ لها صفحة فيها زر.",
      1,
    );
    await t.make(moth, end(moth));
    await t.show(moth, 'class="play"', "</div>", "A place for the game");
    await v.say(
      "Make page.js. Only a click loads the game, and focus gives it the keyboard.",
      "أنشئ page.js. النقر وحده يحمّل اللعبة، وfocus يعطيها لوحة المفاتيح.",
      2,
    );
    await t.make("page.js", end("page.js"));
    await t.show("page.js", "createElement", "replaceChildren", "iframe", 2);
    await v.say("Add the look of the button.", "أضف شكل الزر.", 3);
    await t.open(css);
    await t.change(css, end(css), undefined, "Button and place");
    await v.say(
      "On the first page, the name of the game becomes a link.",
      "في الصفحة الأولى يصبح اسم اللعبة رابطًا.",
      4,
    );
    await t.open(home);
    await t.change(home, end(home), undefined, "A link");
    await v.say(
      "Open the page of the game, and press the button.",
      "افتح صفحة اللعبة واضغط الزر.",
      5,
    );
    await t.run(moth);
    await t.tap(".play button", "Play for 30 seconds");
    await v.badge("←  →");
    await v.play("ArrowRight", 0.65);
    await v.play("ArrowLeft", 1.1);
    await v.play("ArrowRight", 0.8);
    await v.badge("");
    const frame = v.web.frames().find((one) => one.url().includes("play/"));
    if (!frame || (await frame.evaluate("moth.x")) === 320)
      throw Error("The keys did not reach the game");
    await v.say(
      "It is two clicks from your name to playing. Games from an engine need a real host, so link to it there.",
      "نقرتان من اسمك إلى اللعب. ألعاب المحركات تحتاج مضيفًا حقيقيًا، فضع رابطًا إليها هناك.",
    );
  }),

  "5-s1": lesson("5-s1", async (v, t, end) => {
    await v.say(
      "The game shows that you can build. Its story shows how you think.",
      "اللعبة تُظهر أنك تستطيع البناء. وقصتها تُظهر كيف تفكر.",
    );
    await t.open(moth);
    await v.say(
      "First the facts: with whom, how long, with what and when.",
      "أولًا الحقائق: مع من، وكم من الوقت، وبماذا، ومتى.",
      1,
    );
    await t.change(moth, end(moth), [0], "Facts");
    await v.say(
      "Then the question that you wanted to answer.",
      "ثم السؤال الذي أردت الإجابة عنه.",
      2,
    );
    await t.change(moth, end(moth));
    await t.show(moth, "The question", "Can a game", "The question", 2);
    await v.say(
      "What did you do yourself? Three points, each with a reason.",
      "ماذا فعلت بنفسك؟ ثلاث نقاط، لكل منها سبب.",
      3,
    );
    await t.show(moth, "What I did", "</ul>", "What I did", 2);
    await v.say(
      "And what came of it. All six testers understood it: that can be checked.",
      "وماذا كانت النتيجة. فهمها المختبرون الستة كلهم: هذا يمكن التحقق منه.",
      4,
    );
    await t.show(moth, "What came of it", "All six", "The result", 2);
    await v.say("Open the page.", "افتح الصفحة.", 5);
    await t.run(moth);
    await t.roll("h2:last-of-type");
    await v.say(
      "Game first, story below. It should not take longer than a minute to read.",
      "اللعبة أولًا والقصة تحتها. يجب ألا تستغرق قراءتها أكثر من دقيقة.",
    );
  }),

  "5-s2": lesson("5-s2", async (v, t, end) => {
    await v.say(
      "Everybody can say that they improve their games. Two pictures prove it.",
      "الجميع يقول إنه يحسّن ألعابه. صورتان تثبتان ذلك.",
    );
    await v.say(
      "Write the decision: what was wrong, how you noticed it, and what you changed.",
      "اكتب القرار: ما الخطأ، وكيف لاحظته، وماذا غيّرت.",
      1,
    );
    await t.open(moth);
    await t.change(moth, end(moth), undefined, "The decision");
    await v.say(
      "Both pictures lie on the same place. clip-path cuts the upper one off.",
      "الصورتان في المكان نفسه. وclip-path يقص العليا.",
      2,
    );
    await t.open(css);
    await t.change(css, end(css), undefined, "On top of each other");
    await v.say(
      "In page.js, the slider says where the cut is.",
      "في page.js يحدد شريط التمرير موضع القص.",
      3,
    );
    await t.open("page.js");
    await t.change("page.js", end("page.js"), undefined, "The slider");
    await v.say("Open the page, and pull it.", "افتح الصفحة واسحبه.", 4);
    await t.run(moth);
    await t.roll(".compare + label");
    const [x, y, left, width] = await t.spot("#cut");
    await v.paint(
      [
        [x, y],
        [left + width * 0.3, y],
        [left + width * 0.08, y],
        [left + width * 0.5, y],
        [left + width * 0.95, y],
        [left + width * 0.4, y],
      ],
      "Before and after",
    );
    if ((await v.web.locator("#cut").inputValue()) === "50")
      throw Error("The slider did not move");
    await v.say(
      "On the right, the first version with its red enemies. On the left, the calm one.",
      "على اليمين النسخة الأولى بأعدائها الحمر. وعلى اليسار النسخة الهادئة.",
    );
  }),

  "6-s1": lesson("6-s1", async (v, t, end) => {
    await v.say(
      "In a team, nobody can see what was yours. So write it down, honestly.",
      "في الفريق لا يرى أحد ما هو عملك. لذلك اكتبه بصدق.",
      1,
    );
    await t.open(moth);
    await v.say(
      "Add a list at the end: code, pictures, tests, and material from others with its licence.",
      "أضف قائمة في النهاية: الكود والصور والاختبارات ومواد الآخرين مع رخصتها.",
      2,
    );
    await t.change(moth, end(moth), undefined, "Who did what");
    await v.say("Open the page.", "افتح الصفحة.", 3);
    await t.run(moth);
    await t.roll("ul:last-of-type");
    await v.say(
      "Ask your team if they agree with it, and if they want to be named.",
      "اسأل فريقك إن كان يوافق عليها، وإن كان يريد ذكر أسمائه.",
    );
  }),

  "6-s2": lesson("6-s2", async (v, t, end) => {
    await v.say(
      "Somebody likes your games. Now it must be easy to write to you.",
      "أعجبت ألعابك شخصًا ما. الآن يجب أن تكون مراسلتك سهلة.",
    );
    await t.open(home);
    await v.say(
      "Add a footer. Say what you are looking for. mailto opens the mail program.",
      "أضف footer. قل عمّا تبحث. mailto يفتح برنامج البريد.",
      1,
    );
    await t.change(home, end(home), undefined, "Say hello");
    await v.say(
      "Make about.html. Every line under What I can do names something that can be seen.",
      "أنشئ about.html. كل سطر تحت What I can do يذكر شيئًا يمكن رؤيته.",
      2,
    );
    await t.make("about.html", end("about.html"));
    await t.show("about.html", "What I can do", "</ul>", "With proof", 2);
    await v.say(
      "On paper, nobody needs buttons. These rules are only for printing.",
      "على الورق لا يحتاج أحد إلى أزرار. هذه القواعد للطباعة فقط.",
      3,
    );
    await t.open(css);
    await t.change(css, end(css), undefined, "For paper");
    await v.say("Open the new page.", "افتح الصفحة الجديدة.", 4);
    await t.run("about.html");
    await v.say(
      "One page about you. No home address and no birthday: nobody needs them to write to you.",
      "صفحة واحدة عنك. دون عنوان المنزل ودون تاريخ الميلاد: لا يحتاجهما أحد ليراسلك.",
    );
  }),

  "7-s1": lesson("7-s1", async (v, t, end) => {
    await v.say(
      "Some people cannot use a mouse. Try your page with the keyboard alone.",
      "بعض الناس لا يستطيعون استخدام الفأرة. جرّب صفحتك بلوحة المفاتيح وحدها.",
    );
    await t.open(css);
    await v.say(
      "Give the thing with the focus a clear frame.",
      "أعطِ العنصر المحدد إطارًا واضحًا.",
      1,
    );
    await t.change(css, end(css));
    await t.show(css, ":focus-visible", "outline-offset", "A clear frame");
    await v.say(
      "In index.html, the first link jumps to the games.",
      "في index.html أول رابط يقفز إلى الألعاب.",
      2,
    );
    await t.open(home);
    await t.change(home, end(home), undefined, "Skip");
    await v.say(
      "It is hidden, until the Tab key reaches it.",
      "إنه مخفي إلى أن يصل إليه مفتاح Tab.",
      3,
    );
    await t.open(css);
    await t.show(css, ".skip {", "left: 24px", "Hidden", 1.5);
    await v.say(
      "Open the page, and press Tab a few times.",
      "افتح الصفحة واضغط Tab عدة مرات.",
      4,
    );
    await t.run();
    await v.web.evaluate(() => window.focus());
    await v.badge("Tab");
    for (let i = 0; i < 5; i++) {
      await v.web.keyboard.press("Tab");
      await v.wait(1);
    }
    await v.badge("");
    if (await v.web.evaluate(() => document.activeElement === document.body))
      throw Error("Tab did nothing");
    await v.say(
      "You always see where you are, and the order makes sense.",
      "ترى دائمًا أين أنت، والترتيب منطقي.",
    );
  }),

  "7-s2": lesson("7-s2", async (v, t, end) => {
    await v.say(
      "Many people have dark colors on their computer. Your page can follow that wish.",
      "كثيرون يستخدمون ألوانًا داكنة على حواسيبهم. صفحتك تستطيع اتباع هذه الرغبة.",
    );
    await t.open(css);
    await v.say(
      "Because all colors have names, five lines are enough.",
      "لأن لكل الألوان أسماء، تكفي خمسة أسطر.",
      1,
    );
    await t.change(css, end(css));
    await t.show(css, "prefers-color-scheme", "--card: #2a", "Night", 2);
    await v.say(
      "Cards rise under the mouse, but only when nobody has asked for less movement.",
      "ترتفع البطاقات تحت الفأرة، لكن فقط إن لم يطلب أحد حركة أقل.",
      2,
    );
    await t.show(css, "prefers-reduced-motion", "translateY", "Calm", 2);
    await v.say(
      "Open the page. First with a bright system, and then with a dark one.",
      "افتح الصفحة. أولًا بنظام فاتح ثم بنظام داكن.",
      3,
    );
    await t.run();
    await v.web.emulateMedia({ colorScheme: "light" });
    await v.wait(2.2);
    await v.web.emulateMedia({ colorScheme: "dark" });
    await v.wait(2.2);
    await v.say(
      "The page follows at once. Check that the gray text is easy to read in both.",
      "تتبعه الصفحة فورًا. تأكد أن النص الرمادي سهل القراءة في الحالتين.",
    );
  }),

  "8-s1": lesson("8-s1", async (v, t, end) => {
    await v.say(
      "One dead link on a page about careful work is embarrassing. Let the page look for it.",
      "رابط معطل واحد في صفحة عن العمل المتقن أمر محرج. دع الصفحة تبحث عنه.",
    );
    await v.say(
      "Make check.js. It works only when the address ends with a question mark and check.",
      "أنشئ check.js. يعمل فقط حين ينتهي العنوان بعلامة استفهام وكلمة check.",
      1,
    );
    await t.make("check.js", end("check.js"));
    await t.show("check.js", 'all("img")', "Missing picture", "Pictures", 2);
    await v.say("Give the list a frame.", "أعطِ القائمة إطارًا.", 2);
    await t.open(css);
    await t.change(css, end(css), undefined, "The list");
    await v.say("Load it in all three pages.", "حمّله في الصفحات الثلاث.", 3);
    await t.open(home);
    const loaded = projects["8-s1"].start[home].replace(
      "</body>",
      '    <script src="check.js"></script>\n</body>',
    );
    await t.change(home, loaded, undefined, "check.js");
    for (const page of [moth, "about.html"]) {
      await t.open(page);
      await t.change(page, end(page), undefined, "check.js");
    }
    await v.say(
      "Open the page, and write ?check at the end of its address.",
      "افتح الصفحة واكتب ?check في نهاية عنوانها.",
      4,
    );
    await t.run();
    const address = v.page.locator(".browser-url-display");
    await v.click(address, "Address");
    await v.page.keyboard.press("End");
    await v.type("?check", 0.12);
    await v.page.keyboard.press("Enter");
    await v.wait(3.2);
    const found = () => v.web.locator(".check li").count();
    if ((await found()) !== 2) throw Error("Not two mistakes");
    await v.say(
      "Two mistakes: a picture without words, and a page that is missing.",
      "خطآن: صورة بلا وصف، وصفحة غير موجودة.",
    );
    await v.wait(1.2);
    await v.say("Repair both.", "أصلح الاثنين.", 5);
    await t.open(home);
    await t.change(home, end(home), undefined, "Repaired");
    await v.say("Load the page again.", "حمّل الصفحة مرة أخرى.", 6);
    await t.run();
    await v.wait(2);
    if (!/Nothing found/.test(await v.web.locator(".check").innerText()))
      throw Error("Something is still wrong");
    await v.say(
      "Nothing found. A script can count, but only a person can say if your page is clear.",
      "لم يُعثر على شيء. السكربت يعدّ، لكن الإنسان وحده يقول إن كانت صفحتك واضحة.",
    );
  }),

  "8-s2": lesson("8-s2", async (v, t, end) => {
    await v.say(
      "Show your page to somebody for ten seconds. Close it, and ask what they remember.",
      "اعرض صفحتك على شخص لعشر ثوانٍ. أغلقها واسأله ماذا يتذكر.",
      1,
    );
    await t.run();
    await v.wait(3);
    await v.say(
      "Our example: the name is clear, but nobody sees that a game can be played here.",
      "في مثالنا: الاسم واضح، لكن لا أحد يلاحظ أن هناك لعبة يمكن لعبها.",
    );
    await v.say("So put it at the top.", "لذلك ضعها في الأعلى.", 2);
    await t.open(home);
    await t.change(home, end(home), undefined, "At the top");
    await v.say(
      "Open the page, and press the button.",
      "افتح الصفحة واضغط الزر.",
      3,
    );
    await t.run();
    await t.tap("header .button", "Play a game now");
    await v.wait(1);
    await t.tap(".play button", "Play for 30 seconds");
    await v.wait(1);
    await v.say(
      "Repeat it with another person. Then pack the folder as a ZIP.",
      "كرّر ذلك مع شخص آخر. ثم اضغط المجلد في ملف ZIP.",
      4,
    );
    await v.say(
      "A host for websites can show this folder to the world. You decide if and when.",
      "يستطيع مضيف المواقع عرض هذا المجلد للعالم. أنت تقرر هل ومتى.",
    );
  }),
};
