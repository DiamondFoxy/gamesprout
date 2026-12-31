// The videos of the course Multiplayer Basics. All tasks are in this file. Every effect
// that a video shows is also asked for in the page, and the video stops when it is not there.
import { projects } from "../../../learning-content/ducks.mjs";
import { webTools } from "../web-tools.mjs";

const titles = { "index.html": "Two Ducks", "test.html": "Network test" };
const LEFT = { A: 0, server: 290, B: 580 };

function tools(v, files) {
  const t = webTools(v, files, titles);
  const me = {
    ...t,
    ask: (code) => v.web.evaluate(code),
    /** Stops the video when something is not as the words say. */
    async sure(code) {
      if (!(await me.ask(code)))
        throw Error(
          `Not true: ${code} ${await me.ask("JSON.stringify([server.ducks, server.text, players[1].own])")}`,
        );
    },
    /** The longest way of duck A from one picture to the next one, in a second. */
    jump: () =>
      v.web.evaluate(
        () =>
          new Promise((done) => {
            const place = () => (0, eval)("players[1].ducks.A");
            let [old, most, count] = [{ ...place() }, 0, 0];
            const look = () => {
              const { x, y } = place();
              most = Math.max(most, Math.hypot(x - old.x, y - old.y));
              old = { x, y };
              if (++count < 60) requestAnimationFrame(look);
              else done(most);
            };
            requestAnimationFrame(look);
          }),
      ),
    /** Waits until something is true. */
    async until(code, seconds = 12) {
      await v.web.waitForFunction(code, undefined, {
        timeout: seconds * 1000,
        polling: 50,
      });
    },
    async hold(key, seconds) {
      await v.badge(
        { ArrowRight: "→", ArrowLeft: "←", ArrowUp: "↑", ArrowDown: "↓" }[key],
      );
      await v.web.keyboard.down(key);
      await v.wait(seconds);
      await v.web.keyboard.up(key);
      await v.badge("");
    },
    async space() {
      await v.badge("Space");
      await v.web.keyboard.press("Space");
      await v.wait(0.25);
      await v.badge("");
    },
    /** Rings a pond, the dots above the ponds, or the text below one. */
    async pond(name, label, part = "pond", seconds = 1.6) {
      const canvas = await v.web.locator("#screen").boundingBox();
      const [left, top] = await v.place(".browser-container");
      const [x, y, width, height] = {
        pond: [LEFT[name], 60, 280, 240],
        text: [LEFT[name], 302, 280, 26],
        dots: [0, 0, 860, 52],
      }[part];
      const box = [left + canvas.x + x, top + canvas.y + y, width, height];
      await v.move([left + canvas.x + 850, top + canvas.y + 350]);
      await v.show(box, label, seconds);
    },
    async press(id, times = 1, label) {
      for (let i = 0; i < times; i++) await t.tap("#" + id, i ? "" : label);
    },
    async meter(label) {
      const { x, y } = await v.web.locator("#panel").boundingBox();
      const [left, top] = await v.place(".browser-container");
      await v.show([left + x - 4, top + y - 2, 330, 58], label);
    },
    letters: async () =>
      Number((await v.web.locator("#panel").innerText()).match(/(\d+)$/)[1]),
  };
  return me;
}

const lesson = (task, steps) => {
  const { start, end } = projects[task];
  return {
    ...{ name: "TwoDucks", files: start, makes: end },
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
/** Opens a script, and writes the lines that are different. */
const edit = async (t, end, file, label, only) => {
  await t.open(file);
  await t.change(file, end(file), only, label);
};
/** One file in several parts. Each one has its own sentence and its step in the text. */
const parts = async (v, t, end, file, list) => {
  for (const [n, [step, only, label, en, ar, rows]] of list.entries()) {
    await v.say(en, ar, step);
    if (n === 0) await t.open(file);
    await t.change(file, end(file), only ?? undefined, label);
    if (rows) await t.show(file, ...rows, label, 1);
  }
};

export default {
  "1-s1": lesson("1-s1", async (v, t, end) => {
    await v.say(
      "Two players, and a server between them. Three programs that share nothing. Player A is a robot, and you are B.",
      "لاعبان وبينهما خادم. ثلاثة برامج لا تشترك في شيء. اللاعب A روبوت، وأنت B.",
      1,
    );
    await t.run();
    await t.hold("ArrowRight", 0.7);
    await t.pond("server", "Knows nobody");
    await v.say(
      "The only way between them is net.js: send turns a message into text, and listen receives it.",
      "الطريق الوحيد بينها هو net.js: الدالة send تحوّل الرسالة إلى نص، وlisten تستقبلها.",
      2,
    );
    await t.open("net.js");
    await t.show("net.js", "function send", "JSON", "Only text travels");
    await parts(v, t, end, "client.js", [
      [
        3,
        ['type: "hello"'],
        "Hello",
        "In client.js, say hello to the server instead of making a duck.",
        "في client.js قل مرحبًا للخادم بدل صنع بطة.",
      ],
      [
        4,
        null,
        "The answer",
        "Wait until there is a duck, and take it out of the answer.",
        "انتظر حتى توجد بطة، وخذها من الجواب.",
      ],
    ]);
    await v.say(
      "In server.js, answer a hello. The server chooses the place.",
      "في server.js أجب عن التحية. الخادم هو من يختار المكان.",
      5,
    );
    await edit(t, end, "server.js", "Welcome");
    await v.say("Load the page again.", "أعد تحميل الصفحة.", 6);
    await t.run();
    await t.hold("ArrowRight", 0.6);
    await t.sure("server.ducks.A && server.ducks.B.x === 180");
    await t.pond("server", "Two ducks");
    await v.say(
      "The server knows both ducks now. But it does not hear that they swim. This comes next.",
      "الخادم يعرف البطتين الآن. لكنه لا يعلم أنهما تسبحان. هذا يأتي لاحقًا.",
    );
  }),

  "1-s2": lesson("1-s2", async (v, t, end) => {
    await v.say(
      "Each player only sees the own duck. In client.js, send your place in every step.",
      "كل لاعب يرى بطته فقط. في client.js أرسل مكانك في كل خطوة.",
      1,
    );
    await edit(t, end, "client.js", "My place", [0]);
    await parts(v, t, end, "server.js", [
      [
        2,
        ['"place"'],
        "A place arrives",
        "In server.js, remember the place that a player sends.",
        "في server.js تذكّر المكان الذي يرسله اللاعب.",
      ],
      [
        3,
        null,
        "The news",
        "Then send all ducks to everybody, in each step.",
        "ثم أرسل كل البط إلى الجميع في كل خطوة.",
      ],
    ]);
    await v.say(
      "Back in client.js, take over the ducks of the others.",
      "نعود إلى client.js: خذ بطات الآخرين من الأخبار.",
      4,
    );
    await edit(t, end, "client.js", "The others");
    await v.say("Load the page, and swim.", "حمّل الصفحة واسبح.", 5);
    await t.run();
    await t.hold("ArrowRight", 0.5);
    await t.hold("ArrowDown", 0.7);
    await t.sure("players[0].ducks.B.y > 90 && players[1].ducks.A");
    await t.pond("A", "Messages", "dots");
    await v.say(
      "Everybody sees everybody. But look what happens when a player changes the own program.",
      "الجميع يرى الجميع. لكن انظر ماذا يحدث عندما يغيّر لاعب برنامجه.",
      6,
    );
    await t.hold("ArrowLeft", 0.9);
    await t.press("cheat", 1, "Player B cheats");
    await t.sure("server.ducks.B.x === 240");
    await t.pond("server", "It believes everything");
    await v.say(
      "The duck is suddenly somewhere else, and the server believes it.",
      "البطة أصبحت فجأة في مكان آخر، والخادم يصدّق ذلك.",
    );
  }),

  "2-s1": lesson("2-s1", async (v, t, end) => {
    await v.say(
      "Whoever may send a place can be anywhere. So players only send their keys from now on.",
      "من يحق له إرسال مكانه يمكنه أن يكون في أي مكان. لذلك يرسل اللاعبون الأزرار فقط من الآن.",
      1,
    );
    await t.run();
    await parts(v, t, end, "client.js", [
      [
        2,
        ["const SPEED", "keys: keysOf"],
        "Only keys",
        "In client.js, take out the movement. Only the keys are sent.",
        "في client.js احذف الحركة. تُرسل المفاتيح فقط.",
      ],
      [
        3,
        null,
        "The whole world",
        "And take over all ducks from the server, also your own one.",
        "وخذ كل البط من الخادم، وبطتك أيضًا.",
      ],
    ]);
    await parts(v, t, end, "server.js", [
      [
        4,
        ["keys: {}"],
        "Keys and speed",
        "In server.js, remember the keys of each player, and the speed.",
        "في server.js تذكّر مفاتيح كل لاعب، والسرعة.",
      ],
      [
        5,
        ['"welcome"', 'type === "keys"'],
        "Keys, not places",
        "The server takes keys now, and no places any more.",
        "الخادم يستقبل المفاتيح الآن، ولا يستقبل أماكن بعد الآن.",
      ],
      [
        6,
        null,
        "The server moves",
        "It moves the ducks itself, and keeps them inside of the pond.",
        "وهو يحرك البط بنفسه ويبقيه داخل البركة.",
      ],
    ]);
    await v.say("Load the page again, and swim.", "أعد تحميل الصفحة واسبح.", 7);
    await t.run();
    await t.hold("ArrowDown", 0.8);
    await t.hold("ArrowLeft", 0.6);
    await t.sure("server.ducks.B.y > 100");
    await v.say(
      "Everything works as before. Now the trick again.",
      "كل شيء يعمل كما كان. والآن الخدعة مرة أخرى.",
    );
    const before = await t.ask("server.ducks.B.x");
    await t.press("cheat", 1, "The trick");
    await t.sure(
      `server.ducks.B.x === ${before} && players[1].ducks.B.x < 230`,
    );
    await t.pond("B", "Nothing happens");
    await v.say(
      "It is gone at once. The server has the authority: it decides, and the players only wish.",
      "اختفت فورًا. السلطة للخادم: هو يقرر، واللاعبون يطلبون فقط.",
    );
  }),

  "2-s2": lesson("2-s2", async (v, t, end) => {
    await v.say(
      "Now there are crumbs, and each one is a point. Watch the points when player B cheats.",
      "الآن يوجد فتات خبز، وكل قطعة نقطة. راقب النقاط عندما يغش اللاعب B.",
      1,
    );
    await t.run();
    await t.press("cheat", 1, "Player B cheats");
    await t.sure("server.points.B >= 6");
    await t.pond("server", "Six points at once", "text");
    await v.say(
      "The trick says six times that it ate a crumb, and sends the key 60 instead of 1.",
      "الخدعة تقول ست مرات إنها أكلت فتاتًا، وترسل الزر 60 بدل 1.",
      2,
    );
    await t.open("cheat.js");
    await t.show("cheat.js", "for (let", "x: 60", "Two lies");
    await parts(v, t, end, "server.js", [
      [
        3,
        ["function allowed"],
        "Only three values",
        "In server.js, only let minus 1, 0 and 1 through.",
        "في server.js اسمح فقط بالقيم ناقص 1 و0 و1.",
      ],
      [
        4,
        ["allowed(message"],
        "Checked",
        "Check the keys with it. And delete the line that believes in eaten crumbs.",
        "افحص المفاتيح بها. واحذف السطر الذي يصدّق أن الفتات أُكل.",
      ],
      [
        5,
        null,
        "It looks for itself",
        "Now the server looks for itself who is at a crumb.",
        "الآن ينظر الخادم بنفسه من وصل إلى الفتات.",
      ],
    ]);
    await v.say(
      "In client.js, nobody has to say any more that something was eaten.",
      "في client.js لم يعد أحد يحتاج إلى أن يقول إنه أكل شيئًا.",
      6,
    );
    await edit(t, end, "client.js", "Only keys");
    await v.say(
      "Load the page again, and cheat as often as you like.",
      "أعد تحميل الصفحة وغشّ كما تشاء.",
      7,
    );
    await t.run();
    await t.press("cheat", 3, "Again and again");
    await t.sure("server.points.B < 3 && server.ducks.B.x <= 262");
    await t.pond("server", "No free points", "text");
    await v.say(
      "The trick brings nothing. Never believe a message: check it, or find it out yourself.",
      "الخدعة لا تجلب شيئًا. لا تصدّق رسالة أبدًا: افحصها، أو اعرف الأمر بنفسك.",
    );
  }),

  "3-s1": lesson("3-s1", async (v, t, end) => {
    await v.say(
      "Until now, messages arrived at once. Set the delay to 250 milliseconds, and hold a key.",
      "حتى الآن كانت الرسائل تصل فورًا. اجعل التأخير 250 ميلي ثانية واضغط زرًا.",
      1,
    );
    await t.run();
    await t.press("delay", 2, "Delay");
    await v.wait(0.8);
    await t.hold("ArrowDown", 1.2);
    await v.wait(0.8);
    await t.pond("A", "On their way", "dots");
    await parts(v, t, end, "client.js", [
      [
        2,
        ["let asked"],
        "Asked when?",
        "Your duck starts half a second later. In client.js, remember when you asked for the last time.",
        "بطتك تبدأ بعد نصف ثانية. في client.js تذكّر متى سألت آخر مرة.",
      ],
      [
        3,
        ["asked >= 500"],
        "Ping",
        "Twice in a second, send a ping with the time of now.",
        "مرتين في الثانية أرسل ping مع الوقت الحالي.",
      ],
    ]);
    await v.say(
      "The server sends the same time back.",
      "الخادم يعيد الوقت نفسه.",
      4,
    );
    await edit(t, end, "server.js", "Pong");
    await v.say(
      "The ping is the time of now minus the time in the message. Only your own clock is needed.",
      "زمن ping هو الوقت الحالي ناقص الوقت الذي في الرسالة. تحتاج إلى ساعتك أنت فقط.",
      5,
    );
    await edit(t, end, "client.js", "There and back");
    await v.say("Try it with 250 milliseconds.", "جرّبه مع 250 ميلي ثانية.", 6);
    await t.run();
    await t.press("delay", 2);
    await v.wait(2);
    await t.sure("Number(players[1].text.match(/\\d+/)[0]) > 380");
    await t.pond("B", "The ping", "text");
    await v.say(
      "About 500 milliseconds, there and back. It changes a little each time. This is called jitter.",
      "نحو 500 ميلي ثانية ذهابًا وإيابًا. ويتغير قليلًا كل مرة. هذا يسمى التذبذب.",
    );
  }),

  "3-s2": lesson("3-s2", async (v, t, end) => {
    await v.say(
      "With 250 milliseconds, duck A trembles. Some messages are faster than others and overtake them.",
      "مع 250 ميلي ثانية ترتجف البطة A. بعض الرسائل أسرع من غيرها فتتجاوزها.",
      1,
    );
    await t.run();
    await t.press("delay", 2, "Delay");
    await v.wait(2);
    await t.pond("B", "It trembles", "pond", 2.4);
    await parts(v, t, end, "server.js", [
      [
        2,
        ["number: 0"],
        "A number",
        "In server.js, give the server a number.",
        "في server.js أعط الخادم رقمًا.",
      ],
      [
        3,
        ["number += 1"],
        "One more",
        "It grows by one in each step.",
        "يزيد واحدًا في كل خطوة.",
      ],
      [
        4,
        null,
        "Sent along",
        "And it travels with the news.",
        "ويسافر مع الأخبار.",
      ],
    ]);
    await parts(v, t, end, "client.js", [
      [
        5,
        ["message.number"],
        "Only newer news",
        "In client.js, only take over news with a higher number.",
        "في client.js خذ فقط الأخبار ذات الرقم الأكبر.",
      ],
      [
        6,
        null,
        "The newest one",
        "Above, make the variable that remembers it.",
        "وفي الأعلى أنشئ المتغير الذي يتذكره.",
      ],
    ]);
    await v.say(
      "Load the page again, with the same delay.",
      "أعد تحميل الصفحة بالتأخير نفسه.",
      7,
    );
    await t.run();
    await t.press("delay", 2);
    await v.wait(2.5);
    await v.say(
      "It is calm now. Then let one of five messages get lost. Those are the red dots.",
      "أصبحت هادئة. والآن اجعل رسالة من كل خمس تضيع. تلك هي النقاط الحمراء.",
      8,
    );
    await t.press("loss", 1, "Lost: 20%");
    await v.wait(1);
    await t.pond("A", "Red ones get lost", "dots", 2.4);
    await v.say(
      "The duck hardly cares, because the next place comes a moment later.",
      "لا تكاد البطة تتأثر، لأن المكان التالي يصل بعد لحظة.",
    );
  }),

  "4-s1": lesson("4-s1", async (v, t, end) => {
    await v.say(
      "Look at the numbers below the ponds. The server sends the whole world 60 times in a second.",
      "انظر إلى الأرقام أسفل البرك. الخادم يرسل العالم كله 60 مرة في الثانية.",
      1,
    );
    await t.run();
    await v.wait(2);
    const before = await t.letters();
    await t.meter("Too much");
    await parts(v, t, end, "server.js", [
      [
        2,
        ["% 6"],
        "Ten in a second",
        "In server.js, only send news in every sixth step, and with rounded numbers.",
        "في server.js أرسل الأخبار كل ست خطوات فقط، وبأرقام مقرّبة.",
      ],
      [
        3,
        null,
        "Whole numbers",
        "rounded makes a whole number out of each place.",
        "الدالة rounded تجعل كل مكان رقمًا صحيحًا.",
      ],
    ]);
    await v.say("Load the page again.", "أعد تحميل الصفحة.", 4);
    await t.run();
    await v.wait(2);
    const now = await t.letters();
    console.log("letters", before, now);
    if (now * 5 > before) throw Error("Not much less");
    await t.meter("A sixth of the letters");
    await v.say(
      "Only a sixth of the letters. But look at the ducks: ten places in a second look like small jumps.",
      "سدس الأحرف فقط. لكن انظر إلى البطات: عشرة أماكن في الثانية تبدو كقفزات صغيرة.",
    );
    await t.pond("B", "Small jumps", "pond", 2.4);
    await v.say(
      "Do not worry. They will be smooth again in the next lesson.",
      "لا تقلق. ستصبح ناعمة من جديد في الدرس القادم.",
    );
  }),

  "4-s2": lesson("4-s2", async (v, t, end) => {
    const quacks = async () => {
      for (let i = 0; i < 10; i++) {
        await t.space();
        await v.wait(0.12);
      }
      await v.wait(1.2);
      const count = await t.ask("server.ducks.B.quacks");
      console.log("quacks", count);
      return count;
    };
    await v.say(
      "Space makes your duck quack. One of five messages gets lost, and I press it ten times.",
      "زر المسافة يجعل بطتك تصيح. رسالة من كل خمس تضيع، وأنا أضغط عشر مرات.",
      1,
    );
    await t.run();
    await t.press("loss", 1, "Lost: 20%");
    if ((await quacks()) >= 10) throw Error("No quack got lost");
    await t.pond("server", "Some are missing");
    await parts(v, t, end, "client.js", [
      [
        2,
        ["let open"],
        "No answer yet",
        "In client.js, make a list of everything that has no answer yet.",
        "في client.js أنشئ قائمة بكل ما لم يصل جوابه بعد.",
      ],
      [
        3,
        ["open.push"],
        "Again and again",
        "A quack goes into this list, and the list is sent again and again.",
        "تدخل الصيحة هذه القائمة، وتُرسل القائمة مرة بعد مرة.",
      ],
      [
        4,
        null,
        "It has arrived",
        "When the answer comes, take it out.",
        "وعندما يأتي الجواب أخرجها منها.",
      ],
    ]);
    await parts(v, t, end, "server.js", [
      [
        5,
        ["function isNew"],
        "Only once",
        "In server.js, answer each time, but say yes only the first time. Because an answer can get lost, too.",
        "في server.js أجب في كل مرة، لكن قل نعم في المرة الأولى فقط. لأن الجواب قد يضيع أيضًا.",
      ],
      [
        6,
        null,
        "Ask first",
        "Ask this before you count a quack.",
        "اسأل هذا قبل أن تحسب الصيحة.",
      ],
    ]);
    await v.say(
      "Load the page again, with the same losses.",
      "أعد تحميل الصفحة مع الضياع نفسه.",
      7,
    );
    await t.run();
    await t.press("loss");
    if ((await quacks()) !== 10) throw Error("Not ten quacks");
    await t.pond("server", "Exactly ten");
    await v.say(
      "Ten. None is missing, and none is counted twice. Use this for everything that happens only once.",
      "عشر. لا واحدة ناقصة ولا واحدة محسوبة مرتين. استعمل هذا لكل ما يحدث مرة واحدة.",
    );
  }),

  "5-s1": lesson("5-s1", async (v, t, end) => {
    await v.say(
      "Ten messages in a second look like ten small jumps. Look at duck A.",
      "عشر رسائل في الثانية تبدو كعشر قفزات صغيرة. انظر إلى البطة A.",
      1,
    );
    await t.run();
    if ((await t.jump()) < 6) throw Error("No jumps");
    await t.pond("B", "Small jumps", "pond", 2.4);
    await v.say(
      "The idea: show everything a quarter of a second late. Then the next place is known already.",
      "الفكرة: اعرض كل شيء متأخرًا ربع ثانية. عندها يكون المكان التالي معروفًا.",
      2,
    );
    const text = end("client.js");
    await t.open("client.js");
    await t.change("client.js", text, [0], "Between two places");
    await parts(v, t, end, "client.js", [
      [
        3,
        ["const past"],
        "The past",
        "Each player keeps the last places in a list, and has a time of the picture.",
        "كل لاعب يحتفظ بآخر الأماكن في قائمة، وله وقت خاص بالصورة.",
      ],
      [
        4,
        ["past.push"],
        "Into the list",
        "New places go into the list. The time begins 250 milliseconds earlier.",
        "الأماكن الجديدة تدخل القائمة. ويبدأ الوقت قبل 250 ميلي ثانية.",
      ],
      [
        5,
        null,
        "The ducks of this time",
        "In each step, the time goes on, and you see the ducks of this time.",
        "في كل خطوة يمضي الوقت، وترى البط في هذا الوقت.",
      ],
    ]);
    await v.say("Load the page again.", "أعد تحميل الصفحة.", 6);
    await t.run();
    await t.hold("ArrowDown", 0.7);
    if ((await t.jump()) > 4) throw Error("Still in jumps");
    await t.pond("B", "They glide", "pond", 2.6);
    await v.say(
      "Still only ten messages, but the ducks glide. They are just a little behind the server.",
      "ما زالت عشر رسائل فقط، لكن البطات تنساب. هي فقط متأخرة قليلًا عن الخادم.",
    );
  }),

  "5-s2": lesson("5-s2", async (v, t, end) => {
    /** How far has the own duck swum a moment after the key? */
    const early = async () => {
      const from = await t.ask("players[1].ducks.B.x");
      await v.badge("→");
      await v.web.keyboard.down("ArrowRight");
      await v.wait(0.25);
      const way = (await t.ask("players[1].ducks.B.x")) - from;
      await v.wait(0.35);
      await v.web.keyboard.up("ArrowRight");
      await v.badge("");
      console.log("way", way);
      return way;
    };
    await v.say(
      "With a slow network, your own duck answers far too late.",
      "مع شبكة بطيئة تستجيب بطتك متأخرة جدًا.",
      1,
    );
    await t.run();
    await t.press("delay", 2, "250 ms");
    await v.wait(1.2);
    if ((await early()) > 1) throw Error("Not late");
    await v.wait(1.2);
    await v.say(
      "The rules of swimming have their own file now, because both sides need them.",
      "قواعد السباحة لها الآن ملف خاص، لأن الطرفين يحتاجان إليها.",
      2,
    );
    await t.open("rules.js");
    await t.show("rules.js", "const SPEED", "}", "For both sides");
    await v.say(
      "In client.js, move the own duck at once. Do not wait for the server.",
      "في client.js حرّك بطتك فورًا. لا تنتظر الخادم.",
      3,
    );
    await edit(t, end, "client.js", "At once");
    await v.say(
      "The same delay again. Look at pond B first, and then at the others.",
      "التأخير نفسه مرة أخرى. انظر إلى البركة B أولًا ثم إلى الأخريات.",
      4,
    );
    await t.run();
    await t.press("delay", 2);
    await v.wait(1.2);
    if ((await early()) < 10) throw Error("Not at once");
    await v.wait(1.5);
    await t.hold("ArrowDown", 0.8);
    await t.pond("B", "Answers at once");
    await v.say(
      "Your duck answers at once, and the others see it later. This is called prediction.",
      "بطتك تستجيب فورًا، والآخرون يرونها لاحقًا. هذا يسمى التنبؤ.",
    );
  }),

  "6-s1": lesson("6-s1", async (v, t, end) => {
    await v.say(
      "Now two programs calculate the same duck. What happens when one of them is wrong?",
      "الآن يحسب برنامجان البطة نفسها. ماذا يحدث إذا أخطأ أحدهما؟",
      1,
    );
    await t.run();
    await t.press("cheat", 1, "A mistake");
    await v.wait(0.8);
    await t.hold("ArrowLeft", 0.4);
    await t.sure("Math.abs(players[1].own.x - server.ducks.B.x) > 50");
    await t.pond("B", "Here");
    await t.pond("server", "And here");
    await parts(v, t, end, "client.js", [
      [
        2,
        ["let orders"],
        "Orders",
        "They stay apart for ever. In client.js, give each player a counter, and a list for orders.",
        "يبقيان مختلفين إلى الأبد. في client.js أعط كل لاعب عدّادًا وقائمة للأوامر.",
      ],
      [
        3,
        ["const order ="],
        "With a number",
        "Each step makes an order with a number, sends it, and remembers it.",
        "كل خطوة تصنع أمرًا برقم وترسله وتتذكره.",
      ],
      [
        4,
        ['send(name, "server", { type: "keys", keys'],
        "Only orders",
        "Take out the old line that sent the keys.",
        "احذف السطر القديم الذي كان يرسل المفاتيح.",
        ["const order =", "move(me.own"],
      ],
    ]);
    await parts(v, t, end, "server.js", [
      [
        5,
        ["function obey"],
        "Obey",
        "In server.js, add obey. One order is one step, and the last number is remembered.",
        "في server.js أضف obey. كل أمر خطوة واحدة، ويُحفظ آخر رقم.",
      ],
      [
        6,
        ["done: {}"],
        "The last number",
        "In the server, done takes the place of keys.",
        "في الخادم تحل done محل keys.",
      ],
      [
        7,
        ["obey(from", "Object.entries(server.keys)"],
        "Call it",
        "Call obey when keys arrive, and take the old movement out.",
        "استدع obey عندما تصل المفاتيح، واحذف الحركة القديمة.",
      ],
      [
        8,
        null,
        "And answer",
        "Send each player the exact place, and the number of the last order.",
        "أرسل لكل لاعب المكان الدقيق ورقم آخر أمر.",
      ],
    ]);
    await parts(v, t, end, "client.js", [
      [
        9,
        ["function correct"],
        "Correct",
        "In client.js, take the place from the server, forget what is done, and repeat the rest.",
        "في client.js خذ المكان من الخادم، وانس ما نُفّذ، وكرر الباقي.",
      ],
      [
        10,
        null,
        "With all news",
        "Do this whenever news arrives.",
        "افعل هذا كلما وصلت أخبار.",
      ],
    ]);
    await v.say(
      "Now with 250 milliseconds, and the same mistake.",
      "والآن مع 250 ميلي ثانية والخطأ نفسه.",
      11,
    );
    await t.run();
    await t.press("delay", 2);
    await v.wait(1);
    await t.hold("ArrowDown", 0.7);
    await v.wait(1);
    await t.press("cheat", 1, "The mistake again");
    await v.wait(1.2);
    await t.sure("Math.abs(players[1].own.x - server.ducks.B.x) < 1");
    await t.pond("B", "Right again");
    await v.say(
      "The duck is right again at once, and it still answers without waiting.",
      "عادت البطة صحيحة فورًا، وما زالت تستجيب دون انتظار.",
    );
  }),

  "6-s2": lesson("6-s2", async (v, t, end) => {
    /** Splashes in the moment when duck A leaves the ring in pond B. */
    const splash = async () => {
      await t.until(
        `(() => { const { A, B } = players[1].ducks; const s = server.ducks;
          if (!A || !B) return false;
          // It must not come back while the message is under way.
          const v = keysOf("A");
          const far = (n) =>
            Math.hypot(s.A.x + v.x * SPEED * n - s.B.x, s.A.y + v.y * SPEED * n - s.B.y);
          return near(A, B) && Math.hypot(A.x - B.x, A.y - B.y) < 40 &&
            !near(s.A, s.B) && far(24) > far(0); })()`,
        25,
      );
      await t.space();
      await t.until("/Hit|Missed/.test(server.ducks.B.note ?? '')", 3);
      const note = await t.ask("server.ducks.B.note");
      console.log("note", note);
      return note;
    };
    /** Swims to the way of duck A. */
    const near = async () => {
      await t.hold("ArrowLeft", 0.5);
      await t.hold("ArrowDown", 0.4);
    };
    await v.say(
      "Space splashes water now. With 250 milliseconds, I press it when the ring touches the other duck in my pond.",
      "زر المسافة يرش الماء الآن. مع 250 ميلي ثانية أضغطه عندما تلمس الحلقة البطة الأخرى في بركتي.",
      1,
    );
    await t.run();
    await t.press("delay", 2, "250 ms");
    await near();
    if ((await splash()) !== "Missed!") throw Error("It was a hit");
    await t.pond("server", "Missed!", "pond", 1);
    await v.say(
      "The server says missed, because it already knows newer places. That is not fair.",
      "الخادم يقول: لم تصب، لأنه يعرف أماكن أحدث. هذا ليس عادلًا.",
    );
    await parts(v, t, end, "server.js", [
      [
        2,
        ["past: []"],
        "The past",
        "In server.js, give the server a list for the past.",
        "في server.js أعط الخادم قائمة للماضي.",
      ],
      [
        3,
        ["past.push"],
        "The last second",
        "It remembers where everybody was in the last second.",
        "يتذكر فيها أين كان الجميع في الثانية الأخيرة.",
      ],
      [
        4,
        null,
        "That moment",
        "For a splash, look back to the moment that the player saw.",
        "وعند الرش ارجع إلى اللحظة التي رآها اللاعب.",
      ],
    ]);
    await v.say("The same splash again.", "الرشة نفسها مرة أخرى.", 5);
    await t.run();
    await t.press("delay", 2);
    await near();
    if ((await splash()) !== "Hit!") throw Error("It was no hit");
    await t.pond("server", "Hit!", "pond", 1);
    await v.say(
      "What you see is what you hit. The price: the other player was perhaps already gone, and is hit anyway.",
      "ما تراه هو ما تصيبه. والثمن: ربما كان اللاعب الآخر قد ابتعد، ومع ذلك يُصاب.",
    );
  }),

  "7-s1": lesson("7-s1", async (v, t, end) => {
    await v.say(
      "I pull the cable of player B. Nobody notices it: the duck stays there for ever.",
      "أفصل كابل اللاعب B. لا أحد يلاحظ ذلك: البطة تبقى هناك إلى الأبد.",
      1,
    );
    await t.run();
    await t.press("cable", 1, "Pull the cable");
    await v.wait(1.5);
    await t.sure("server.ducks.B && !server.ducks.B.away");
    await t.pond("A", "Still there?");
    await parts(v, t, end, "server.js", [
      [
        2,
        ['"out"'],
        "Who is speaking?",
        "In server.js, remember when something came from a player. Who was sent away gets a clear answer.",
        "في server.js تذكّر متى وصل شيء من كل لاعب. ومن أُبعد يحصل على جواب واضح.",
      ],
      [
        3,
        ["heard: {}"],
        "A list for it",
        "The server needs a list for it.",
        "يحتاج الخادم إلى قائمة لذلك.",
      ],
      [
        4,
        ["Object.entries(server.heard)"],
        "How long is it quiet?",
        "After one second a player is quiet, and after six, gone.",
        "بعد ثانية يكون اللاعب صامتًا، وبعد ست ثوانٍ يُحذف.",
      ],
      [
        5,
        ["function leave"],
        "Out of every list",
        "leave takes this player out of every list.",
        "الدالة leave تحذف هذا اللاعب من كل قائمة.",
      ],
      [
        6,
        null,
        "Only who is there",
        "And the points only name those who are there.",
        "والنقاط تذكر الموجودين فقط.",
      ],
    ]);
    await v.say(
      "In client.js, tell the player about it.",
      "في client.js أخبر اللاعب بذلك.",
      7,
    );
    await edit(t, end, "client.js", "You are out");
    await v.say(
      "Load the page again, and pull the cable.",
      "أعد تحميل الصفحة وافصل الكابل.",
      8,
    );
    await t.run();
    await t.press("cable", 1, "Pull it again");
    await t.until("server.ducks.B?.away");
    await t.pond("A", "Pale", "pond", 1.4);
    await t.until("!server.ducks.B");
    await v.wait(0.6);
    await t.pond("A", "Gone", "pond", 1.4);
    await v.say(
      "First pale, then gone. Now I put the cable back in.",
      "أولًا باهتة ثم اختفت. والآن أعيد الكابل.",
    );
    await t.press("cable", 1, "Back in");
    await t.until("players[1].text === 'You are out'", 4);
    await t.pond("B", "A clear answer", "text");
    await v.say(
      "The player knows what is going on. But all points are lost. We change this next.",
      "اللاعب يعرف ما يجري. لكن كل النقاط ضاعت. سنغيّر هذا لاحقًا.",
    );
  }),

  "7-s2": lesson("7-s2", async (v, t, end) => {
    await parts(v, t, end, "client.js", [
      [
        1,
        ["let key"],
        "Two variables",
        "Whoever loses the network should get everything back. In client.js, make two variables for this.",
        "من يفقد الشبكة يجب أن يستعيد كل شيء. في client.js أنشئ متغيرين لذلك.",
      ],
      [
        2,
        ["hello again"],
        "Hello again",
        "Nothing heard for a second? Then say hello again, with the key.",
        "لم تسمع شيئًا منذ ثانية؟ قل مرحبًا من جديد، مع المفتاح.",
      ],
      [
        3,
        ["heard = now"],
        "Something was heard",
        "Each news sets the time.",
        "كل خبر يضبط الوقت.",
      ],
      [
        4,
        null,
        "My key",
        "And the welcome brings the key.",
        "ورسالة الترحيب تجلب المفتاح.",
      ],
    ]);
    await parts(v, t, end, "server.js", [
      [
        5,
        ["function welcome"],
        "The key",
        "In server.js, add welcome. Who has the right key gets everything back.",
        "في server.js أضف welcome. من لديه المفتاح الصحيح يستعيد كل شيء.",
      ],
      [
        6,
        ["gone: {}"],
        "Two lists",
        "It needs a list for the keys, and one for those who are gone.",
        "تحتاج إلى قائمة للمفاتيح وأخرى لمن غادروا.",
      ],
      [
        7,
        ["welcome(from"],
        "Call it",
        "A hello calls welcome now.",
        "رسالة hello تستدعي welcome الآن.",
      ],
      [
        8,
        null,
        "Kept for later",
        "Before leave deletes a player, keep the duck and the points.",
        "قبل أن تحذف leave لاعبًا، احتفظ بالبطة والنقاط.",
      ],
    ]);
    await v.say(
      "Load the page again, and collect some crumbs.",
      "أعد تحميل الصفحة واجمع بعض الفتات.",
      9,
    );
    await t.run();
    // Swims to the nearest crumb, like a player.
    for (let i = 0; i < 40 && (await t.ask("server.points.B")) < 2; i++) {
      const [dx, dy] = await t.ask(`(() => { const b = server.ducks.B;
        const [c] = [...server.crumbs].sort((p, q) =>
          Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y));
        return [c.x - b.x, c.y - b.y]; })()`);
      const [way, key] =
        Math.abs(dx) > Math.abs(dy)
          ? [dx, dx > 0 ? "ArrowRight" : "ArrowLeft"]
          : [dy, dy > 0 ? "ArrowDown" : "ArrowUp"];
      await t.hold(key, Math.min(0.7, Math.max(0.08, Math.abs(way) / 90)));
    }
    const points = await t.ask("server.points.B");
    if (points < 1) throw Error("No points");
    await t.pond("server", "The points", "text");
    await t.press("cable", 1, "Pull the cable");
    await t.until("players[1].text === 'No connection'", 4);
    await t.pond("B", "No connection", "text");
    await t.until("!server.ducks.B");
    await v.say(
      "Player B is gone now. I put the cable back in.",
      "اللاعب B اختفى الآن. أعيد الكابل.",
    );
    await t.press("cable", 1, "Back in");
    await t.until("server.ducks.B && players[1].own", 4);
    await v.wait(0.5);
    await t.sure(`server.points.B >= ${points}`);
    await t.pond("server", "Everything is back", "text");
    await v.say(
      "The same duck, with the same points. The key is the proof, because anybody can type a name.",
      "البطة نفسها بالنقاط نفسها. المفتاح هو الدليل، لأن أي شخص يستطيع كتابة اسم.",
    );
  }),

  "8-s1": lesson("8-s1", async (v, t, end) => {
    await v.say(
      "Now you make a real round. It has four phases: lobby, count, play and end.",
      "الآن تصنع جولة حقيقية. لها أربع مراحل: الردهة والعدّ واللعب والنهاية.",
      1,
    );
    await t.make("round.js", end("round.js"));
    await t.show("round.js", "function enter", "}", "The only way");
    await v.say("Load it before server.js.", "حمّله قبل server.js.", 2);
    await edit(t, end, "index.html", "New script");
    await parts(v, t, end, "server.js", [
      [
        3,
        ['"ready"'],
        "Ready",
        "In server.js, answer to ready instead of ping.",
        "في server.js أجب عن ready بدل ping.",
      ],
      [
        4,
        ["roundStep()"],
        "The clock",
        "In each step, look at the clock of the round.",
        "في كل خطوة انظر إلى ساعة الجولة.",
      ],
      [
        5,
        ['"play"'],
        "Only in the game",
        "Only count crumbs while the game is played.",
        "احسب الفتات أثناء اللعب فقط.",
      ],
      [
        6,
        null,
        "The sign",
        "And send the phase and the line of text with the news.",
        "وأرسل المرحلة وسطر النص مع الأخبار.",
      ],
    ]);
    await parts(v, t, end, "client.js", [
      [
        7,
        ["me.phase = message"],
        "Phase and text",
        "In client.js, take over both.",
        "في client.js خذ الاثنين.",
      ],
      [
        8,
        null,
        "Swim, or ready",
        "Only swim while the game is played. Outside of it, Space means: I am ready.",
        "اسبح أثناء اللعب فقط. وخارجه يعني زر المسافة: أنا جاهز.",
      ],
    ]);
    await v.say(
      "Load the page again, and press Space.",
      "أعد تحميل الصفحة واضغط زر المسافة.",
      9,
    );
    await t.run();
    await t.space();
    await t.pond("server", "Waiting for A", "pond", 1);
    await t.until("round.phase === 'count'", 8);
    await t.pond("B", "Three seconds", "text", 1.2);
    await t.until("round.phase === 'play'", 6);
    for (const [key, seconds] of [
      ["ArrowLeft", 0.9],
      ["ArrowDown", 0.9],
      ["ArrowRight", 1],
      ["ArrowUp", 0.7],
    ])
      await t.hold(key, seconds);
    await t.space();
    await v.say(
      "Everybody begins at the same time, and only the server has a clock.",
      "الجميع يبدأ في الوقت نفسه، والخادم وحده لديه ساعة.",
    );
    await t.hold("ArrowDown", 0.7);
    await t.hold("ArrowLeft", 0.8);
    await t.until("round.phase === 'end'", 25);
    await v.wait(0.6);
    await t.sure("players[0].text === players[1].text");
    await t.pond("B", "The result", "text", 2.4);
    await v.say(
      "Both read the same result. This is a whole game for two.",
      "كلاهما يقرأ النتيجة نفسها. هذه لعبة كاملة للاعبين.",
    );
  }),

  "8-s2": lesson("8-s2", async (v, t, end) => {
    const line = async (text, label) => {
      const box = await v.web.evaluate((text) => {
        const range = document.createRange();
        const node = document.getElementById("panel").firstChild;
        const from = node.data.indexOf(text) - 2;
        const to = node.data.indexOf("\n", from);
        range.setStart(node, Math.max(0, from));
        range.setEnd(node, to < 0 ? node.data.length : to);
        const { x, y, width, height } = range.getBoundingClientRect();
        return [x, y, width, height];
      }, text);
      const [left, top] = await v.place(".browser-container");
      await v.show(
        [left + box[0] - 4, top + box[1] - 2, box[2] + 8, box[3] + 4],
        label,
        2,
      );
    };
    const red = async () =>
      (await v.web.locator("#panel").innerText()).split("✗").length - 1;
    await v.say(
      "At home, every network is perfect. So let two robots play a round in a bad one. The steps have their own file.",
      "في البيت كل شبكة مثالية. لذلك دع روبوتين يلعبان جولة في شبكة سيئة. الخطوات لها ملفها الخاص.",
      1,
    );
    await t.open("steps.js");
    await t.show("steps.js", "function step", "serverStep", "One step");
    await v.say(
      "Make test.js: a long delay, one of five messages lost, and 40 seconds of play in a moment.",
      "أنشئ test.js: تأخير طويل، ورسالة من كل خمس تضيع، و40 ثانية من اللعب في لحظة.",
      2,
    );
    await t.make("test.js", end("test.js"));
    await t.show("test.js", "net.delay", "net.loss", "A bad network");
    await v.say(
      "Make test.html. It loads everything except for the pictures.",
      "أنشئ test.html. يحمّل كل شيء ما عدا الرسوم.",
      3,
    );
    await t.make("test.html", end("test.html"));
    await v.say("Open the test.", "افتح الاختبار.", 4);
    await t.run("test.html");
    if (await red()) throw Error("A rule is red");
    await line("The other duck", "All rules are green");
    await v.say(
      "Everything is green. Now I build in a mistake: the others are only shown 50 milliseconds late.",
      "كل شيء أخضر. والآن أدخل خطأ: الآخرون يظهرون متأخرين 50 ميلي ثانية فقط.",
      5,
    );
    const text = end("client.js");
    await t.open("client.js");
    await t.change(
      "client.js",
      text.replace("LATE = 250", "LATE = 50"),
      undefined,
      "Too short",
    );
    await t.run("test.html");
    if ((await red()) !== 1) throw Error("The rule is not red");
    await line("The other duck", "Found");
    await v.say(
      "The test finds it at once. Put the 250 back.",
      "يجده الاختبار فورًا. أعد 250.",
      6,
    );
    await t.open("client.js");
    await t.change("client.js", text, undefined, "Right again");
    await t.run("test.html");
    if (await red()) throw Error("A rule is red");
    await v.say(
      "Green again. The same ideas have ready parts in Unity, Unreal and Godot.",
      "أخضر من جديد. للأفكار نفسها أجزاء جاهزة في Unity وUnreal وGodot.",
    );
  }),
};
