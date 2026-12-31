// The videos of the course C# for Game Developers. All tasks are in this file. The game
// runs in the terminal, and the recorder answers its questions like a player.
import { projects } from "../../../learning-content/snail-post.mjs";
import { writer } from "../writer.mjs";

const program = "Program.cs";

/** What these videos do with the terminal. */
function tools(v, files) {
  let state = "closed";
  const code = writer(v, files);
  const screen = async () =>
    (
      await v.page
        .locator(".terminal-wrapper.active .xterm-rows")
        .innerText()
        .catch(() => "")
    ).replaceAll("\u00a0", " ");
  const t = {
    ...code,
    async change(...how) {
      await code.change(...how);
      await v.page.keyboard.press("Home"); // A long line had moved the page
    },
    screen,
    /** Waits until the terminal shows a text. A long line is broken there. */
    async until(text, seconds = 45) {
      const plain = (value) => value.replace(/\s/g, "");
      for (let i = 0; i < seconds * 5; i++) {
        if (plain(await screen()).includes(plain(text))) return;
        await v.wait(0.2);
      }
      throw Error(`The terminal never showed ${text}:\n${await screen()}`);
    },
    async terminal() {
      if (state === "closed") {
        await v.terminalMenu();
        // Pulls the edge to the left, so the lines of the game fit.
        const panel = v.page.locator(".part.panel");
        const { x: left, y, height } = await panel.boundingBox();
        // There is a small gap between the two parts, and its middle is the handle.
        const edges = await v.page
          .locator(".monaco-sash.vertical")
          .evaluateAll((all) =>
            all.map((edge) => edge.getBoundingClientRect().toJSON()),
          );
        const near = edges
          .filter((edge) => edge.height > height / 2)
          .map((edge) => edge.x + edge.width / 2)
          .sort((a, b) => Math.abs(a - left) - Math.abs(b - left));
        const x = near[0];
        const middle = y + height * 0.7;
        await v.move([x, middle]);
        await v.wait(0.5); // The edge wakes up after a moment
        await v.page.mouse.down();
        await v.move([x - 270, middle]);
        await v.page.mouse.up();
        if ((await panel.boundingBox()).x > left - 200)
          throw Error("The terminal did not get wider");
        await v.wait(0.6);
      }
      if (state === "hidden") {
        await v.keys("Control+J");
        await v.wait(0.8);
      }
      state = "open";
      await v.click(v.terminal);
    },
    /** Gives the code the whole window again. */
    async hide() {
      if (state !== "open") return;
      await v.keys("Control+J");
      state = "hidden";
      await v.wait(0.5);
    },
    /** Starts the program and waits for its first words. */
    async run(wait, command = "dotnet run") {
      await t.terminal();
      await v.run("clear", 0.6);
      await v.run(command, 0.4);
      await t.until(wait);
      await v.wait(0.6);
    },
    async answer(text, wait) {
      await v.type(text, 0.16);
      await v.page.keyboard.press("Enter");
      await t.until(wait);
      await v.wait(0.9);
    },
    result: (label, seconds = 2) => v.show(v.terminal, label, seconds),
    /** Walks with single keys: l, r, u and d. */
    async walk(way) {
      const names = { l: "Left", r: "Right", u: "Up", d: "Down" };
      await v.badge("←  ↑  ↓  →");
      for (const step of way) {
        await v.page.keyboard.press("Arrow" + names[step]);
        await v.wait(0.16);
      }
      await v.badge("");
    },
  };
  return t;
}

const lesson = (task, steps) => {
  const { start, end } = projects[task];
  return {
    ...{ name: "SnailPost", files: start, makes: end },
    settings: {
      "workbench.panel.defaultLocation": "right",
      "extensions.ignoreRecommendations": true,
    },
    steps: (v) => steps(v, tools(v, start), (file = program) => end[file]),
  };
};

export default {
  "1-s1": lesson("1-s1", async (v, t, end) => {
    await v.say(
      "Unity, Godot and many other tools speak C#. You learn it here with a small game in the terminal.",
      "يونتي وغودو وأدوات كثيرة أخرى تتحدث C#. تتعلمها هنا بلعبة صغيرة في الطرفية.",
    );
    await v.say(
      "Open an empty folder called SnailPost, and choose Terminal, New Terminal.",
      "افتح مجلدًا فارغًا اسمه SnailPost، واختر Terminal ثم New Terminal.",
      1,
    );
    await t.terminal();
    await v.say(
      "Write: dotnet new console. It makes a project with the name of the folder.",
      "اكتب: dotnet new console. ينشئ مشروعًا باسم المجلد.",
      2,
    );
    await v.run("clear", 0.6);
    await v.run("dotnet new console", 0.5);
    await v.file(program).waitFor({ timeout: 40000 });
    await v.wait(3);
    await t.result("A new project");
    await t.hide();
    await v.say(
      "Open Program.cs, and write two sentences of your own. Two slashes begin a note for people.",
      "افتح Program.cs واكتب جملتين من عندك. الشرطتان المائلتان تبدآن ملاحظة للناس.",
      3,
    );
    await t.open(program);
    await t.whole(program, end());
    await t.show(program, "Console", "Pip the snail", "Two sentences");
    await v.say(
      "Save, and start it with: dotnet run. It builds the project, and then runs it.",
      "احفظ وشغّله بواسطة: dotnet run. يبني المشروع ثم يشغّله.",
      4,
    );
    await t.run("a letter for you");
    await t.result("dotnet run");
    await v.say(
      "Your first C# program. Change a sentence, save, and start it again.",
      "أول برنامج C# لك. غيّر جملة واحفظ وشغّله مرة أخرى.",
    );
  }),

  "1-s2": lesson("1-s2", async (v, t, end) => {
    await v.say(
      "A game is a pile of values that change. Each one has a name and a type.",
      "اللعبة مجموعة قيم تتغير. لكل قيمة اسم ونوع.",
    );
    await v.say(
      "Write four values. int is a whole number, double has a point, bool is yes or no, string is text.",
      "اكتب أربع قيم. int عدد صحيح، وdouble بفاصلة، وbool نعم أو لا، وstring نص.",
      1,
    );
    await t.open(program);
    await t.whole(program, end());
    await t.show(program, "string name", "bool raining", "Four types", 2);
    await v.say(
      "Plus and equals adds to what is there. 5 letters become 7.",
      "علامة += تضيف إلى الموجود. خمس رسائل تصبح سبعًا.",
      2,
    );
    await t.show(program, "letters += 2", undefined, "Add to it");
    await v.say(
      "With a dollar sign, you write values into a text, in curly brackets.",
      "بعلامة الدولار تكتب القيم داخل النص بين أقواس معقوفة.",
      3,
    );
    await t.show(program, "{name} carries", "10 / speed", "Values in a text");
    await v.say(
      "Two whole numbers give a whole number. The percent sign gives what is left.",
      "عددان صحيحان يعطيان عددًا صحيحًا. وعلامة النسبة تعطي الباقي.",
      4,
    );
    await t.show(program, "Each of 3", undefined, "What is left");
    await v.say("Start it.", "شغّله.", 5);
    await t.run("is left.");
    await t.result("Seven letters");
    await v.say(
      "7 letters for 3 houses: each one gets 2, and 1 is left.",
      "سبع رسائل لثلاثة بيوت: لكل بيت اثنتان، وتبقى واحدة.",
    );
  }),

  "2-s1": lesson("2-s1", async (v, t, end) => {
    await v.say(
      "Until now the program talked. Now it asks, and the player answers.",
      "حتى الآن كان البرنامج يتكلم. الآن يسأل، واللاعب يجيب.",
    );
    await t.open(program);
    await v.say(
      "Ask for the name. Write stays on its line, and ReadLine waits for Enter.",
      "اسأل عن الاسم. Write يبقى على سطره، وReadLine ينتظر Enter.",
      1,
    );
    await t.change(program, end(), [0]);
    await v.say(
      "Ask for a number. An answer is always text, and TryParse tries to make a number from it.",
      "اسأل عن عدد. الإجابة دائمًا نص، وTryParse يحاول تحويلها إلى عدد.",
      2,
    );
    await t.change(program, end(), [0], "TryParse");
    await v.say("Then show the result.", "ثم اعرض النتيجة.", 3);
    await t.change(program, end());
    await t.show(program, "{name} carries", undefined, "The result");
    await v.say(
      "Start it. Write a name and a number.",
      "شغّله. اكتب اسمًا وعددًا.",
      4,
    );
    await t.run("your snail?");
    await t.answer("Dot", "How many letters");
    await t.answer("4", "carries 4 letters");
    await t.result("An answer");
    await v.say(
      "Once more, and now write letters in place of a number.",
      "مرة أخرى، والآن اكتب حروفًا بدل العدد.",
      5,
    );
    await t.run("your snail?");
    await t.answer("Dot", "How many letters");
    await t.answer("abc", "carries 0 letters");
    await t.result("No crash");
    await v.say(
      "False and 0, but no crash. Never trust what is written, always check it.",
      "النتيجة False و0، لكن دون انهيار. لا تثق بما يُكتب، بل افحصه دائمًا.",
    );
  }),

  "2-s2": lesson("2-s2", async (v, t, end) => {
    await v.say(
      "Every rule of a game begins with a question. In C#, that is if.",
      "كل قاعدة في لعبة تبدأ بسؤال. في C# هذا هو if.",
    );
    await t.open(program);
    await v.say(
      "If the name is empty, take Pip. Two equal signs compare, and one would change the name.",
      "إذا كان الاسم فارغًا فاستخدم Pip. علامتا يساوي تقارنان، والواحدة تغيّر الاسم.",
      1,
    );
    await t.change(program, end(), [0], "if");
    await v.say(
      "Now wrong numbers. The exclamation mark means not, and the two lines mean or.",
      "الآن الأعداد الخاطئة. علامة التعجب تعني ليس، والخطان يعنيان أو.",
      2,
    );
    await t.change(program, end(), [0], "if and else if");
    await v.say(
      "Chance chooses the weather. Next(3) gives 0, 1 or 2, and the underscore stands for the rest.",
      "الصدفة تختار الطقس. Next(3) يعطي 0 أو 1 أو 2، والشرطة السفلية تعني الباقي.",
      3,
    );
    await t.change(program, end());
    await t.show(program, "string weather", "};", "switch", 2);
    await v.say(
      "Snails love rain. On rainy days there are 12 energy, and else 8.",
      "الحلزون يحب المطر. في اليوم الممطر الطاقة 12، وإلا فهي 8.",
      4,
    );
    await t.show(program, "int energy", undefined, "A short question");
    await v.say(
      "Start it, and try a number that is too large, and then no number.",
      "شغّله وجرّب عددًا كبيرًا جدًا، ثم شيئًا ليس عددًا.",
      5,
    );
    await t.run("your snail?");
    await t.answer("Dot", "How many letters");
    await t.answer("9", "energy.");
    await t.result("Too many");
    await t.run("your snail?");
    await t.answer("", "How many letters");
    await t.answer("abc", "energy.");
    await t.result("No number");
    await v.say(
      "Any answer works now, and the weather changes from day to day.",
      "أي إجابة تعمل الآن، والطقس يتغير من يوم إلى آخر.",
    );
  }),

  "3-s1": lesson("3-s1", async (v, t, end) => {
    await v.say(
      "Nobody knows how long the walk takes. A while loop goes on as long as its question is true.",
      "لا أحد يعرف كم يستغرق المشي. حلقة while تستمر ما دام سؤالها صحيحًا.",
    );
    await t.open(program);
    await v.say(
      "Walk while there are letters and energy. Each round costs 1 energy and makes 1 meter.",
      "امشِ ما دامت هناك رسائل وطاقة. كل دورة تكلف طاقة واحدة وتقطع مترًا.",
      1,
    );
    await t.change(program, end());
    await t.show(program, "while (letters", "way += 1", "while", 2);
    await v.say(
      "There is a house every 3 meters. There, nothing is left when you divide by 3.",
      "هناك بيت كل ثلاثة أمتار. عندها لا يبقى شيء عند القسمة على 3.",
      2,
    );
    await t.show(program, "if (way % 3", "left.", "Every third meter", 2);
    await v.say(
      "Below the loop, say how it ended.",
      "تحت الحلقة، قل كيف انتهت.",
      3,
    );
    await t.show(program, "All letters", undefined, "The end");
    await v.say("Start it with 2 letters.", "شغّله برسالتين.", 4);
    await t.run("your snail?");
    await t.answer("Dot", "How many letters");
    await t.answer("2", "All letters are there!");
    await t.result("Two letters");
    await v.say("And now with 5.", "والآن بخمس رسائل.", 5);
    await t.run("your snail?");
    await t.answer("Dot", "How many letters");
    await t.answer("5", "tired and sleeps");
    await t.result("Too far");
    await v.say(
      "Five houses need 15 energy, and the snail has at most 12. One no is enough to end the loop.",
      "خمسة بيوت تحتاج 15 طاقة، ولدى الحلزون 12 على الأكثر. رفض واحد يكفي لإنهاء الحلقة.",
    );
  }),

  "3-s2": lesson("3-s2", async (v, t, end) => {
    const full = end();
    const plain = full
      .replace(/ {8}bool house.*\n/, "")
      .replace('house ? "^ " : ". "', '". "');
    const rows = plain.replace(/ {4}for \(int meter[\s\S]*?\n {4}}\n/, "");
    await v.say(
      "Maps and pictures are drawn row by row. One loop counts the rows, and one in it the places.",
      "الخرائط والصور تُرسم صفًا بعد صف. حلقة تعد الصفوف، وأخرى داخلها تعد الأماكن.",
    );
    await t.open(program);
    await v.say(
      "The outer loop counts 0, 1 and 2. WriteLine without a text ends the line.",
      "الحلقة الخارجية تعد 0 و1 و2. وWriteLine دون نص ينهي السطر.",
      1,
    );
    await t.change(program, rows, undefined, "Three rows");
    await v.say(
      "The inner loop writes 16 points for each row.",
      "الحلقة الداخلية تكتب 16 نقطة لكل صف.",
      2,
    );
    await t.change(program, plain, undefined, "16 places");
    await v.say("Start it.", "شغّله.", 3);
    await t.run("your snail?");
    await t.answer("Dot", "How many letters");
    await t.answer("2", "All letters are there!");
    await t.result("Grass");
    await t.hide();
    await v.say(
      "Now the houses: only in the middle row, and on every third meter.",
      "الآن البيوت: في الصف الأوسط فقط، وعند كل متر ثالث.",
      4,
    );
    await t.change(program, full, undefined, "A house or grass");
    await v.say("Start it again.", "شغّله مرة أخرى.", 5);
    await t.run("your snail?");
    await t.answer("Dot", "How many letters");
    await t.answer("2", "All letters are there!");
    await t.result("Five houses");
    await v.say(
      "Five houses, exactly where the letters are delivered.",
      "خمسة بيوت، تمامًا حيث تُسلَّم الرسائل.",
    );
  }),

  "4-s1": lesson("4-s1", async (v, t, end) => {
    await v.say(
      "We want to draw the garden twice. Do not copy the lines: give them a name.",
      "نريد رسم الحديقة مرتين. لا تنسخ الأسطر، بل أعطها اسمًا.",
    );
    await t.open(program);
    await v.say(
      "Write them as a method at the end. void gives nothing back, and snail is what it must know.",
      "اكتبها كدالة في النهاية. void لا تعيد شيئًا، وsnail هو ما يجب أن تعرفه.",
      1,
    );
    await t.whole(program, end());
    await t.show(program, "void DrawGarden", "else Console", "A method", 2.5);
    await v.say(
      "Call it where the loops were. The snail starts at meter 0.",
      "استدعها حيث كانت الحلقتان. يبدأ الحلزون عند المتر 0.",
      2,
    );
    await t.show(program, "DrawGarden(0)", undefined, "Before the walk");
    await v.say(
      "Call it once more after the walk, with the way that was made.",
      "استدعها مرة أخرى بعد المشي، مع المسافة المقطوعة.",
      3,
    );
    await t.show(program, "DrawGarden(way)", undefined, "After the walk");
    await v.say("Start it.", "شغّله.", 4);
    await t.run("your snail?");
    await t.answer("Dot", "How many letters");
    await t.answer("2", "All letters are there!");
    await v.wait(0.5);
    await t.result("Two gardens", 3);
    await v.say(
      "Two gardens from one method. In Unity, Start and Update are such methods, too.",
      "حديقتان من دالة واحدة. في يونتي، Start وUpdate دالتان من هذا النوع أيضًا.",
    );
  }),

  "4-s2": lesson("4-s2", async (v, t, end) => {
    await v.say(
      "A method can also give an answer back. This one asks until the answer is good.",
      "يمكن للدالة أن تعيد جوابًا أيضًا. هذه تسأل حتى تكون الإجابة صالحة.",
    );
    await t.open(program);
    await v.say(
      "Write it at the end. int in front says what comes back, and return ends the loop and the method.",
      "اكتبها في النهاية. int في البداية يقول ما الذي يعود، وreturn ينهي الحلقة والدالة.",
      1,
    );
    await t.whole(program, end());
    await t.show(program, "int AskNumber(", "Please write", "return", 2.8);
    await v.say(
      "Now one line is enough in place of all the old checks.",
      "الآن يكفي سطر واحد بدل كل الفحوص القديمة.",
      2,
    );
    await t.show(program, "int letters = Ask", undefined, "One line");
    await v.say(
      "Start it, and answer badly twice.",
      "شغّله وأجب إجابة سيئة مرتين.",
      3,
    );
    await t.run("your snail?");
    await t.answer("Dot", "(1 to 5)");
    await t.answer("abc", "Please write a number");
    await t.answer("9", "Please write a number");
    await t.answer("2", "All letters are there!");
    await t.result("Until it is good", 2.5);
    await v.say(
      "The rest of the game can trust this number, whatever the player writes.",
      "بقية اللعبة تستطيع الوثوق بهذا العدد، مهما كتب اللاعب.",
    );
  }),

  "5-s1": lesson("5-s1", async (v, t, end) => {
    await v.say(
      "One variable for each letter does not work. A list holds as many as you like.",
      "متغير لكل رسالة لا ينفع. القائمة تحمل ما تشاء من الرسائل.",
    );
    await t.open(program);
    await v.say(
      "Three names in square brackets make a list. Add puts one more at its end.",
      "ثلاثة أسماء بين قوسين مربعين تصنع قائمة. وAdd تضيف واحدًا في نهايتها.",
      1,
    );
    await t.whole(program, end());
    await t.show(program, "List<string>", "bag.Add", "A list", 2);
    await v.say(
      "Show what is in the bag. The first place is 0, so people see i plus 1.",
      "اعرض ما في الحقيبة. المكان الأول هو 0، لذلك يرى الناس i زائد 1.",
      2,
    );
    await t.show(program, "for (int i", "{i + 1}", "Count from 0", 2);
    await v.say(
      "The player chooses, and that letter leaves the bag. Do not forget to take 1 away.",
      "يختار اللاعب، وتخرج تلك الرسالة من الحقيبة. لا تنسَ طرح 1.",
      3,
    );
    await t.show(program, "int choice", "is happy", "Take one out", 2);
    await v.say(
      "At the end, say how it went.",
      "في النهاية، قل كيف سار الأمر.",
      4,
    );
    await t.show(program, "All letters", undefined, "How it ended");
    await v.say("Start it, and empty the bag.", "شغّله وأفرغ الحقيبة.", 5);
    await t.run("your snail?");
    await t.answer("Dot", "(1 to 4)");
    await t.answer("4", "Owl is happy");
    await t.answer("1", "Mole is happy");
    await t.result("The bag gets lighter", 1.5);
    await t.answer("2", "Bee is happy");
    await t.answer("1", "All letters are there!");
    await v.say(
      "The list gets shorter with each letter, and the program needs no other change.",
      "تقصر القائمة مع كل رسالة، ولا يحتاج البرنامج أي تغيير آخر.",
    );
  }),

  "5-s2": lesson("5-s2", async (v, t, end) => {
    await v.say(
      "Where does Mole live? A dictionary answers such questions without searching.",
      "أين يسكن Mole؟ القاموس يجيب عن مثل هذه الأسئلة دون بحث.",
    );
    await t.open(program);
    await v.say(
      "Write the address of each animal: a name, and the meter.",
      "اكتب عنوان كل حيوان: اسم، ثم المتر.",
      1,
    );
    await t.whole(program, end());
    await t.show(program, "Dictionary<", "};", "Addresses", 2);
    await v.say(
      "Fox gets a letter, too, but has no address. That happens in real games as well.",
      "Fox له رسالة أيضًا، لكن دون عنوان. هذا يحدث في الألعاب الحقيقية كذلك.",
      2,
    );
    await t.show(program, '"Fox"', "int place", "Fox");
    await v.say(
      "TryGetValue asks first and never fails. Then the way costs energy.",
      "TryGetValue يسأل أولًا ولا يفشل أبدًا. ثم تكلف المسافة طاقة.",
      3,
    );
    await t.show(program, "if (!garden", "place = meter", "TryGetValue", 2.5);
    await v.say(
      "Draw all addresses on one line. foreach goes through all of them.",
      "ارسم كل العناوين على سطر واحد. foreach تمر عليها كلها.",
      4,
    );
    await t.show(program, "void DrawGarden", "string.Join", "foreach", 2);
    await v.say(
      "Start it. First Fox, and then from left to right.",
      "شغّله. أولًا Fox، ثم من اليسار إلى اليمين.",
      5,
    );
    await t.run("your snail?");
    await t.answer("Dot", "(1 to 5)");
    await t.answer("4", "Nobody knows Fox");
    await t.result("No address", 1.5);
    await t.answer("2", "Frog is happy");
    await t.answer("1", "Mole is happy");
    await t.answer("2", "Owl is happy");
    await t.answer("1", "All letters are there!");
    await t.result("A good order", 2);
    await v.say(
      "From left to right costs 13 of 15 energy. A large detour would be too much.",
      "من اليسار إلى اليمين يكلف 13 من 15 طاقة. والالتفاف الطويل كثير جدًا.",
    );
  }),

  "6-s1": lesson("6-s1", async (v, t, end) => {
    await v.say(
      "The name is in the list, and the address in the dictionary. A class keeps both together.",
      "الاسم في القائمة، والعنوان في القاموس. الصنف يجمعهما معًا.",
    );
    await v.say(
      "Make Letter.cs. The part with the name of the class is the constructor. It fills in a new letter.",
      "أنشئ Letter.cs. الجزء الذي يحمل اسم الصنف هو الباني، ويملأ رسالة جديدة.",
      1,
    );
    await t.make("Letter.cs", end("Letter.cs"));
    await t.show("Letter.cs", "public Letter(", "WayFrom", "The plan", 2.5);
    await v.say(
      "In Program.cs, each new makes one more object from this plan.",
      "في Program.cs، كل new يصنع كائنًا آخر من هذا المخطط.",
      2,
    );
    await t.open(program);
    await t.change(program, end(), [0], "Four objects");
    await v.say(
      "In the round, a letter tells its own name and its own way.",
      "في الدورة، تخبر الرسالة باسمها ومسافتها.",
      3,
    );
    await t.change(program, end(), [0, 1], "The letter knows it");
    await v.say(
      "The drawing goes through the letters in the bag.",
      "الرسم يمر على الرسائل التي في الحقيبة.",
      4,
    );
    await t.change(program, end(), undefined, "Only those in the bag");
    await v.say("Start it.", "شغّله.", 5);
    await t.run("your snail?");
    await t.answer("Dot", "(1 to 4)");
    await t.answer("2", "Frog is happy");
    await t.answer("1", "Mole is happy");
    await t.result("Each way", 2);
    await t.answer("2", "Owl is happy");
    await t.answer("1", "All letters are there!");
    await v.say(
      "One class is the plan, and four objects are in the bag. A script in Unity is a class, too.",
      "صنف واحد هو المخطط، وأربعة كائنات في الحقيبة. السكربت في يونتي صنف أيضًا.",
    );
  }),

  "6-s2": lesson("6-s2", async (v, t, end) => {
    await v.say(
      "Many things in games are nearly the same. A child class changes only what is special.",
      "أشياء كثيرة في الألعاب متشابهة. الصنف الابن يغيّر ما هو مميز فقط.",
    );
    await v.say(
      "In Letter.cs, virtual means that a child may answer differently.",
      "في Letter.cs، كلمة virtual تعني أن الابن قد يجيب بشكل مختلف.",
      1,
    );
    await t.open("Letter.cs");
    await t.change("Letter.cs", end("Letter.cs"), undefined, "virtual");
    await v.say(
      "Make Kinds.cs. A parcel is heavy, and an express letter is worth 30 when it is the first one.",
      "أنشئ Kinds.cs. الطرد ثقيل، والرسالة السريعة تساوي 30 إن كانت الأولى.",
      2,
    );
    await t.make("Kinds.cs", end("Kinds.cs"));
    await t.show("Kinds.cs", "class Parcel", "=> 25", "override", 2.5);
    await v.say(
      "All kinds fit into the same list. Add points and a number.",
      "كل الأنواع تدخل في القائمة نفسها. أضف points وnumber.",
      3,
    );
    await t.open(program);
    await t.change(program, end(), [0, 1, 2, 3], "Three kinds");
    await v.say(
      "Sum adds up the weight of everything in the bag. The round never asks for the kind.",
      "Sum تجمع وزن كل ما في الحقيبة. والدورة لا تسأل عن النوع أبدًا.",
      4,
    );
    await t.change(program, end(), [1, 2, 3], "The same round");
    await v.say("Show the kind in the list.", "اعرض النوع في القائمة.", 5);
    await t.change(program, end(), undefined, "Name of the kind");
    await v.say(
      "Start it. Express first, then the heavy parcel.",
      "شغّله. السريعة أولًا، ثم الطرد الثقيل.",
      6,
    );
    await t.run("your snail?");
    await t.answer("Dot", "(1 to 4)");
    await t.answer("1", "Mole is happy");
    await t.answer("2", "Bee is happy");
    await t.answer("2", "Owl is happy");
    await t.answer("1", "points: 75");
    await t.result("75 points", 2);
    await v.say(
      "75 points, and the energy is used up exactly. No other order is as good.",
      "75 نقطة، والطاقة استُهلكت بالضبط. لا يوجد ترتيب أفضل.",
    );
  }),

  "7-s1": lesson("7-s1", async (v, t, end) => {
    await v.say(
      "This project has two mistakes. You find both by reading what C# tells you.",
      "في هذا المشروع خطآن. تجدهما بقراءة ما تقوله لك C#.",
    );
    await v.say("Start it.", "شغّله.", 1);
    await t.run("The build failed");
    await t.result("CS1003", 2.5);
    await v.say(
      "Error CS1003. In the brackets are the file, the line and the letter in it.",
      "الخطأ CS1003. بين القوسين الملف والسطر وموضع الحرف فيه.",
    );
    await t.hide();
    await v.say(
      "Go to that line. A semicolon is missing at its end.",
      "اذهب إلى ذلك السطر. تنقص فاصلة منقوطة في نهايته.",
      2,
    );
    await t.open(program);
    await t.change(program, end(), [0], "The semicolon");
    await v.say(
      "Start it again, and choose the last letter.",
      "شغّله مرة أخرى واختر الرسالة الأخيرة.",
      3,
    );
    await t.run("your snail?");
    await t.answer("Dot", "(1 to 4)");
    await t.answer("4", "Unhandled exception");
    await v.wait(1);
    await t.result("What and where", 2.5);
    await v.say(
      "It crashes: index was out of range. The first line with Program.cs says where.",
      "ينهار: الفهرس خارج النطاق. أول سطر فيه Program.cs يقول أين.",
    );
    await t.hide();
    await v.say(
      "The player says 4, but the last place in the list is 3. Take 1 away.",
      "اللاعب يقول 4، لكن آخر مكان في القائمة هو 3. اطرح 1.",
      4,
    );
    await t.change(program, end(), undefined, "One less");
    await v.say("Try the same once more.", "جرّب الشيء نفسه مرة أخرى.", 5);
    await t.run("your snail?");
    await t.answer("Dot", "(1 to 4)");
    await t.answer("4", "Owl is happy");
    await t.result("Repaired", 2);
    await v.say(
      "An error comes before the start, and an exception in the middle of the game. Read the first line first.",
      "الخطأ يأتي قبل التشغيل، والاستثناء وسط اللعبة. اقرأ السطر الأول أولًا.",
    );
  }),

  "7-s2": lesson("7-s2", async (v, t, end) => {
    await v.say(
      "When the program ends, all its values are gone. A file keeps the best result.",
      "عندما ينتهي البرنامج تختفي كل قيمه. الملف يحفظ أفضل نتيجة.",
    );
    await v.say(
      "Make Save.cs. JSON turns an object into text and back. catch is for a file that is broken.",
      "أنشئ Save.cs. يحوّل JSON الكائن إلى نص ثم يعيده. وcatch للملف التالف.",
      1,
    );
    await t.make("Save.cs", end("Save.cs"));
    await t.show(
      "Save.cs",
      "        try",
      "return new Save();",
      "try and catch",
      2,
    );
    await v.say("Load it at the start.", "حمّله في البداية.", 2);
    await t.open(program);
    await t.change(program, end(), [0], "Load");
    await v.say(
      "Write it when the round is over.",
      "اكتبه عندما تنتهي الجولة.",
      3,
    );
    await t.change(program, end(), undefined, "Write");
    await v.say("Play a round.", "العب جولة.", 4);
    await t.run("your snail?");
    await t.answer("Dot", "(1 to 4)");
    for (const [answer, wait] of [
      ["1", "Mole is happy"],
      ["2", "Bee is happy"],
      ["2", "Owl is happy"],
      ["1", "points: 75"],
    ])
      await t.answer(answer, wait);
    await v.say("The next day knows it.", "اليوم التالي يعرفها.");
    await t.run("Day 2");
    await t.result("Day 2", 2);
    await t.answer("Dot", "(1 to 4)");
    for (const [answer, wait] of [
      ["1", "Mole is happy"],
      ["2", "Bee is happy"],
      ["2", "Owl is happy"],
      ["1", "points: 75"],
    ])
      await t.answer(answer, wait);
    await t.hide();
    await v.say(
      "Now break save.json on purpose, and start the game.",
      "الآن أفسد save.json عن قصد وشغّل اللعبة.",
      5,
    );
    await v.click(v.file("save.json"), "save.json");
    await v.wait(0.6);
    await v.goto(1);
    await v.keys("Control+A");
    await v.type("oh no", 0.12);
    await v.save();
    await t.run("cannot be read");
    await t.result("A broken file", 2);
    await v.say(
      "The results are lost, but the game still starts. That is what players expect.",
      "ضاعت النتائج، لكن اللعبة ما زالت تعمل. هذا ما يتوقعه اللاعبون.",
    );
  }),

  "8-s1": lesson("8-s1", async (v, t, end) => {
    await v.say(
      "Now it becomes a real game: a map, and a snail that follows the arrow keys.",
      "الآن تصبح لعبة حقيقية: خريطة، وحلزون يتبع مفاتيح الأسهم.",
    );
    await v.say(
      "The houses are on the map, so a letter needs no meter any more.",
      "البيوت على الخريطة، فلا تحتاج الرسالة إلى المتر بعد الآن.",
      1,
    );
    await t.open("Letter.cs");
    await t.whole("Letter.cs", end("Letter.cs"));
    await v.say("The same in Kinds.cs.", "والأمر نفسه في Kinds.cs.", 2);
    await t.open("Kinds.cs");
    await t.whole("Kinds.cs", end("Kinds.cs"));
    await v.say(
      "Make Game.cs with the rules: the map, and what one step does.",
      "أنشئ Game.cs وفيه القواعد: الخريطة وما تفعله الخطوة.",
      3,
    );
    await t.make("Game.cs", end("Game.cs"));
    await t.show("Game.cs", "// #", "    ];", "The map", 2);
    await t.show("Game.cs", "public void Move", "Energy -=", "One step", 2);
    await v.say(
      "Program.cs only draws and reads keys. ReadKey does not wait for Enter.",
      "Program.cs يرسم ويقرأ المفاتيح فقط. وReadKey لا ينتظر Enter.",
      4,
    );
    await t.open(program);
    await t.whole(program, end());
    await t.show(program, "switch (Console", "Escape", "Single keys", 2);
    await v.say(
      "Start it, and walk with the arrow keys.",
      "شغّله وامشِ بمفاتيح الأسهم.",
      5,
    );
    await t.run("Use the arrow keys");
    await t.walk("ddrrr");
    await t.until("Frog is happy");
    await t.result("Snail Post", 1.5);
    await t.walk("luuuuu");
    await t.until("Mole is happy");
    await t.walk("rrrrrrrddrrrrruur");
    await t.until("Bee is happy");
    await t.walk("rrddddd");
    await t.until("All letters are there!");
    await v.say(
      "All four letters, with 7 energy left. The rules know nothing of the screen, and that helps in the next task.",
      "الرسائل الأربع كلها، وبقيت 7 طاقة. القواعد لا تعرف شيئًا عن الشاشة، وهذا يفيد في المهمة التالية.",
    );
  }),

  "8-s2": lesson("8-s2", async (v, t, end) => {
    await v.say(
      "A mistake hides in the game. Small tests find it in a second.",
      "يختبئ خطأ في اللعبة. اختبارات صغيرة تجده في ثانية.",
    );
    await v.say(
      "Make Tests.cs. Each check says what must be true, and plays a few steps for it.",
      "أنشئ Tests.cs. كل فحص يقول ما يجب أن يكون صحيحًا ويلعب بضع خطوات من أجله.",
      1,
    );
    await t.make("Tests.cs", end("Tests.cs"));
    await t.show("Tests.cs", "Check(", "Without energy", "Six tests", 2);
    await v.say(
      "In Program.cs, the word test starts them in place of the game.",
      "في Program.cs، تشغّل كلمة test الاختبارات بدل اللعبة.",
      2,
    );
    await t.open(program);
    await t.change(program, end(), undefined, "args");
    await v.say(
      "Write: dotnet run, two dashes, test.",
      "اكتب: dotnet run ثم شرطتين ثم test.",
      3,
    );
    await t.run("1 failed.", "dotnet run -- test");
    await t.result("One is wrong", 2.5);
    await v.say(
      "At the right edge, the game asks for a place that does not exist.",
      "عند الحافة اليمنى، تطلب اللعبة مكانًا غير موجود.",
    );
    await t.hide();
    await v.say(
      "A row of 20 ends at place 19. Greater than must become greater or equal.",
      "صف من 20 ينتهي عند المكان 19. أكبر من يجب أن تصبح أكبر من أو يساوي.",
      4,
    );
    await t.open("Game.cs");
    await t.change("Game.cs", end("Game.cs"), undefined, "Greater or equal");
    await v.say("Start the tests again.", "شغّل الاختبارات مرة أخرى.", 5);
    await t.run("All tests passed.", "dotnet run -- test");
    await t.result("All passed", 2);
    await v.say(
      "Now play it yourself: at the edge, the snail simply stops.",
      "الآن العبها بنفسك: عند الحافة يتوقف الحلزون ببساطة.",
    );
    await t.run("Use the arrow keys");
    await t.walk("ddd" + "r".repeat(21));
    await v.wait(0.5);
    await v.say(
      "Run the tests after every change. They play for you, and never get tired.",
      "شغّل الاختبارات بعد كل تغيير. إنها تلعب عنك ولا تتعب أبدًا.",
    );
  }),
};
