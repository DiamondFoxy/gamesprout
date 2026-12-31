// The videos of the course Intro to Pixel Art. All tasks are in this file. The pictures
// are really painted in the page Pixel Desk, pixel by pixel, and compared with the
// finished project before their text goes into the file.
import { projects } from "../../../learning-content/pixel-desk.mjs";
import { webTools } from "../web-tools.mjs";

const titles = {
  "draw.html": "Paint",
  "look.html": "Look",
  "play.html": "Play",
  "tiles.html": "Tiles",
  "sheet.html": "Sheet",
};
/** The frames in the text of a picture file. */
const framesOf = (text) =>
  [...text.matchAll(/`\s*([^`]+?)\s*`/g)].map(([, rows]) => rows.split(/\s+/));

function tools(v, files, made) {
  const t = webTools(v, files, titles);
  const press = (name, label) =>
    t.tap(`button:text-is("${name}"), button[aria-label="${name}"]`, label);
  const state = () =>
    v.web.evaluate(
      `({ name, frame, mirror, tool, color,
         rows: work[name][frame].map((row) => row.join("")) })`,
    );
  /** Where is a pixel in the page? */
  const pixels = async () => {
    const [, , left] = await t.spot("#paper");
    const { y } = await v.web.locator("#paper").boundingBox();
    const size = await v.web.evaluate("size()");
    return ([i, j]) => [left + 2 + (i + 0.5) * size, y + 2 + (j + 0.5) * size];
  };
  /** The fewest straight lines that make one picture out of another one. */
  const strokes = (now, goal, width, flat) => {
    const open = new Set();
    goal.forEach((row, y) =>
      [...row].forEach((letter, x) => {
        if (x < width && letter !== now[y][x]) open.add(`${x},${y}`);
      }),
    );
    const list = [];
    while (open.size) {
      let best = { gain: 0 };
      for (const key of open) {
        const [x, y] = key.split(",").map(Number);
        for (const [a, b] of flat
          ? [[1, 0]]
          : [
              [1, 0],
              [0, 1],
            ]) {
          let [gain, end] = [0, 0];
          for (let n = 0; ; n++) {
            const [i, j] = [x + a * n, y + b * n];
            if (i >= width || goal[j]?.[i] !== goal[y][x]) break;
            if (open.has(`${i},${j}`)) [gain, end] = [gain + 1, n];
          }
          if (gain > best.gain)
            best = {
              ...{ gain, letter: goal[y][x], from: [x, y] },
              to: [x + a * end, y + b * end],
            };
        }
      }
      const { from, to } = best;
      for (let i = from[0]; i <= to[0]; i++)
        for (let j = from[1]; j <= to[1]; j++) open.delete(`${i},${j}`);
      list.push(best);
    }
    // One color after the other, and each one from the top to the bottom
    const order = [...new Set(list.map(({ letter }) => letter))];
    return list.sort(
      (a, b) =>
        order.indexOf(a.letter) - order.indexOf(b.letter) ||
        a.from[1] - b.from[1] ||
        a.from[0] - b.from[0],
    );
  };
  const pick = async (letter, wish = "Pencil") => {
    const { tool, color } = await state();
    const want = letter === "." ? "Eraser" : wish;
    if (tool !== want) await press(want, want);
    if (letter !== "." && color !== letter)
      await t.tap(`#colors button[title^="${letter}:"]`);
  };
  const me = {
    ...t,
    press,
    state,
    /** Chooses a picture or a frame. */
    choose: (name) => press(name, name),
    /** Paints until the frame looks like this one. `flat` goes row by row. */
    async draw(goal, label = "Paint", flat) {
      const { rows, mirror } = await state();
      const place = await pixels();
      const lines = strokes(
        ...[rows, goal, mirror ? goal.length / 2 : goal.length, flat],
      );
      const [x, y] = await v.place(".browser-container");
      const send = async (type, spot, buttons) => {
        await v.move([x + spot[0], y + spot[1]]);
        await v.mouse(type, spot, buttons);
      };
      for (const [index, { letter, from, to }] of lines.entries()) {
        await pick(letter);
        const [a, b] = [place(from), place(to)];
        if (index === 0) await v.paint([a, b], label);
        else {
          await send("mouseMoved", a, 0);
          await v.mouse("mousePressed", a, 1);
          if (a.join() !== b.join()) await send("mouseMoved", b, 1);
          await v.mouse("mouseReleased", b, 0);
        }
      }
      await v.wait(0.5);
      await me.same(goal);
    },
    async same(goal) {
      const { rows } = await state();
      if (rows.join() !== goal.join())
        throw Error(`Another picture:\n${rows.join("\n")}`);
    },
    /** Pours a color into an area. */
    async pour(letter, spot, label = "Fill") {
      await pick(letter, "Fill");
      await v.paint([(await pixels())(spot)], label);
      await v.wait(0.5);
    },
    /** Takes the text of the page, and puts it into the file. */
    async copy(file) {
      // The film must not change what the computer has copied.
      await v.web.evaluate(() => {
        navigator.clipboard.writeText = async (text) => {
          window.copied = text;
        };
      });
      await t.tap("#copy", "Copy the text");
      const text = await v.web.evaluate("window.copied");
      if (text !== made[file]) throw Error(`${file} is not as planned`);
      await v.wait(0.6);
      await t.open(file);
      await t.whole(file, text);
      await v.wait(1);
    },
    /** The notes of a page must say what the sentence says. */
    async notes(...words) {
      const list = await v.web.locator(".notes li").allInnerTexts();
      if (
        list.length !== words.length ||
        words.some((word, i) => !list[i].includes(word))
      )
        throw Error("Other notes: " + list.join(" | "));
      await t.roll(".notes");
    },
    top: () => t.roll("h1", "start"),
    /** Holds a key in the game. */
    async walk(key, seconds) {
      await v.play(key, seconds);
      await v.wait(0.25);
    },
    /** Goes to the beetle, and strikes. */
    async hunt() {
      await v.key("ArrowRight", "rawKeyDown");
      for (let i = 0; i < 200; i++) {
        const [hero, away] = await v.web.evaluate("[hero.x, enemy.x]");
        if (away - hero < 20) break;
        await v.wait(0.03);
      }
      await v.key("ArrowRight", "keyUp");
      await v.play("Space", 0.08);
      await v.wait(0.6);
      return v.web.evaluate("enemy.away > 0");
    },
  };
  return me;
}

const lesson = (task, steps) => {
  const { start, end } = projects[task];
  const frames = (name) => framesOf(end[name + ".js"]);
  return {
    ...{ name: "PixelKnight", files: start, makes: end },
    settings: {
      "editor.minimap.enabled": false,
      "extensions.ignoreRecommendations": true,
      "editor.autoClosingBrackets": "never",
    },
    steps: (v) =>
      steps(v, tools(v, start, end), (file) => end[file], frames("knight"), {
        frames,
      }),
  };
};

export default {
  "1-s1": lesson("1-s1", async (v, t, end, [body]) => {
    await v.say(
      "In this course, you paint a small knight, and make him the hero of a tiny game. First comes his shape, in one color.",
      "في هذه الدورة ترسم فارسًا صغيرًا وتجعله بطل لعبة صغيرة. نبدأ بشكله بلون واحد.",
    );
    await v.say(
      "Open draw.html in the browser. Each square is one pixel.",
      "افتح draw.html في المتصفح. كل مربع هو بكسل واحد.",
      1,
    );
    await t.run("draw.html");
    await v.say(
      "Press Mirror, and the other side is painted, too.",
      "اضغط Mirror فيُرسم الجانب الآخر أيضًا.",
      2,
    );
    await t.press("Mirror", "Mirror");
    await v.say(
      "Hold the mouse button and pull: a wide cap, a smaller body, two hands and two feet.",
      "اضغط زر الفأرة واسحب: قبعة عريضة، ثم جسم أصغر، ويدان وقدمان.",
      3,
    );
    await t.draw(body, "A wide cap", true);
    await v.point(
      await box(v, "#small"),
      "The real size, two times and four times",
    );
    await v.say(
      "Copy the text, and paste it into knight.js. Each letter is one pixel, and a point is empty.",
      "انسخ النص والصقه في knight.js. كل حرف بكسل واحد، والنقطة فراغ.",
      4,
    );
    await t.copy("knight.js");
    await v.say(
      "look.html shows the shape in four sizes.",
      "تعرض look.html الشكل بأربعة أحجام.",
      5,
    );
    await t.run("look.html");
    await t.notes("Both sides are the same");
    await v.say(
      "Even the smallest one has a cap and feet. But where does he look?",
      "حتى الأصغر له قبعة وقدمان. ولكن إلى أين ينظر؟",
    );
  }),

  "1-s2": lesson("1-s2", async (v, t, end, [shape]) => {
    await v.say(
      "Both sides of the knight are the same. So nobody knows where he looks, or what he can do.",
      "جانبا الفارس متشابهان. فلا أحد يعرف إلى أين ينظر أو ماذا يستطيع أن يفعل.",
      1,
    );
    await t.run("look.html");
    await t.notes("Both sides are the same");
    await v.say(
      "Mirror is off now. Paint a sword on the right, and a short bar to the hand.",
      "الآن Mirror مغلق. ارسم سيفًا على اليمين ومقبضًا قصيرًا يصل إلى اليد.",
      2,
    );
    await t.run("draw.html");
    await t.draw(shape, "The sword");
    await v.say(
      "The gap beside the blade is important. Without it, cap and sword become one large spot.",
      "الفراغ بجانب النصل مهم. بدونه تصبح القبعة والسيف بقعة واحدة كبيرة.",
      3,
    );
    await v.say("Copy it into knight.js.", "انسخه إلى knight.js.", 4);
    await t.copy("knight.js");
    await v.say("Look at the shape again.", "انظر إلى الشكل مرة أخرى.", 5);
    await t.run("look.html");
    await t.notes("Nothing found");
    await v.say(
      "One small difference, and you see who he is. Show it to somebody for one second: what do they say?",
      "اختلاف صغير واحد فتعرف من هو. اعرضه على أحد لثانية واحدة: ماذا يقول؟",
    );
  }),

  "2-s1": lesson("2-s1", async (v, t, end, [flat]) => {
    await v.say(
      "Now the knight gets colors. Only six, so that all pictures of the game fit together.",
      "الآن يحصل الفارس على ألوان. ستة فقط، لتتناسق كل صور اللعبة.",
      1,
    );
    await t.open("colors.js");
    await t.change("colors.js", end("colors.js"), undefined, "Five new colors");
    await v.say(
      "Each color has a letter, and says what it is for.",
      "لكل لون حرف، ومكتوب بجانبه لماذا يُستخدم.",
    );
    await v.say(
      "Open draw.html. The new colors stand beside the sheet.",
      "افتح draw.html. الألوان الجديدة بجانب الورقة.",
      2,
    );
    await t.run("draw.html");
    await v.say(
      "Paint the parts, and leave one dark pixel all around. That is the outline.",
      "ارسم الأجزاء واترك بكسلًا داكنًا حولها. هذا هو الخط الخارجي.",
      3,
    );
    await t.draw(flat, "The parts of the body");
    await v.say("Copy it into knight.js.", "انسخه إلى knight.js.", 4);
    await t.copy("knight.js");
    await v.say(
      "Now look at him in three places.",
      "انظر إليه الآن في ثلاثة أماكن.",
      5,
    );
    await t.run("look.html");
    await t.notes("Meadow: 60%", "Stone: 60%");
    await v.say(
      "At night, he looks good. On the meadow and on the stone, 60 percent of him is lost. You repair that next.",
      "في الليل يبدو جيدًا. لكن على المرج وعلى الحجر يضيع 60 بالمئة منه. ستصلح ذلك بعد قليل.",
    );
  }),

  "2-s2": lesson("2-s2", async (v, t, end) => {
    await v.say(
      "The knight looks good on white, but the game is not white.",
      "يبدو الفارس جيدًا على الأبيض، لكن اللعبة ليست بيضاء.",
      1,
    );
    await t.run("look.html");
    await t.notes("Meadow: 60%", "Stone: 60%");
    await v.say(
      "Close your eyes nearly completely. What has the same brightness runs together, even if the color is different.",
      "أغمض عينيك تقريبًا. ما له السطوع نفسه يختلط، حتى لو اختلف اللون.",
      2,
    );
    await v.say(
      "Make the cap a darker red. One line changes, and not a single pixel.",
      "اجعل القبعة حمراء أغمق. يتغير سطر واحد ولا يتغير أي بكسل.",
      3,
    );
    await t.open("colors.js");
    await t.change("colors.js", end("colors.js"), undefined, "A red cap");
    await v.say("Load the page again.", "حمّل الصفحة مرة أخرى.", 4);
    await t.run("look.html");
    await t.notes("Nothing found");
    await v.say(
      "Now the cap stands out everywhere. The dark outline helps on bright ground, and the bright parts help at night.",
      "الآن تبرز القبعة في كل مكان. الخط الداكن يساعد على الأرض الفاتحة، والأجزاء الفاتحة تساعد في الليل.",
    );
  }),

  "3-s1": lesson("3-s1", async (v, t, end, [dotted]) => {
    await v.say(
      "The knight looks like paper. Light makes him round, and it comes from the top left.",
      "يبدو الفارس كأنه من ورق. الضوء يجعله مجسمًا، ويأتي من أعلى اليسار.",
      1,
    );
    await t.open("colors.js");
    await t.change(
      "colors.js",
      end("colors.js"),
      undefined,
      "Light and shadow",
    );
    await v.say(
      "The shadows are darker, and also a little more violet. Pure gray would look dirty.",
      "الظلال أغمق وتميل قليلًا إلى البنفسجي. الرمادي الخالص يبدو متسخًا.",
      2,
    );
    await v.say(
      "Paint the light at the top left of the cap, and the shadows on the right and at the bottom.",
      "ارسم الضوء أعلى يسار القبعة، والظلال على اليمين وفي الأسفل.",
      3,
    );
    await t.run("draw.html");
    await t.draw(dotted, "Light and shadow");
    await v.say(
      "The cap throws a shadow on the face, too. And there are a few dots, just for fun.",
      "القبعة تلقي ظلًا على الوجه أيضًا. وهناك بضع نقاط للمتعة فقط.",
      4,
    );
    await v.say("Copy it into knight.js.", "انسخه إلى knight.js.", 5);
    await t.copy("knight.js");
    await v.say(
      "Only one side has light. With shadow all around, he would look like a pillow.",
      "جانب واحد فقط مضيء. لو كان الظل من كل الجهات لبدا مثل الوسادة.",
    );
  }),

  "3-s2": lesson("3-s2", async (v, t, end, [clean]) => {
    await v.say(
      "In a small picture, every pixel is loud. look.html finds the ones that stand alone.",
      "في الصورة الصغيرة كل بكسل ملفت. تجد look.html البكسلات الوحيدة.",
      1,
    );
    await t.run("look.html");
    await t.notes("7 single pixels");
    await v.say(
      "Two of them are the eyes, and one is the end of the grip. They have a job, and stay.",
      "اثنان منها هما العينان، وواحد نهاية المقبض. لها وظيفة فتبقى.",
      2,
    );
    await v.say(
      "The other four look like stains. Paint over them, and give the shadow on the face a straight border.",
      "الأربعة الأخرى تبدو كالبقع. ارسم فوقها، واجعل حافة ظل الوجه مستقيمة.",
      3,
    );
    await t.run("draw.html");
    await t.draw(clean, "Paint over the stains");
    await v.say(
      "The areas are clear now, and the eyes get more attention.",
      "المساحات واضحة الآن، والعينان تلفتان النظر أكثر.",
      4,
    );
    await v.say("Copy it into knight.js.", "انسخه إلى knight.js.", 5);
    await t.copy("knight.js");
    await v.say("Look again.", "انظر مرة أخرى.", 6);
    await t.run("look.html");
    await t.notes("Nothing found");
    await v.say(
      "Try it yourself: cover a pixel with your finger. If nothing is missing, it was not needed.",
      "جرّب بنفسك: غطِّ بكسلًا بإصبعك. إن لم ينقص شيء فلم يكن ضروريًا.",
    );
  }),

  "4-s1": lesson("4-s1", async (v, t, end, frames) => {
    await v.say(
      "A figure that never moves looks broken. One pixel is enough to let the knight breathe.",
      "الشخصية التي لا تتحرك تبدو معطلة. بكسل واحد يكفي ليتنفس الفارس.",
    );
    await v.say(
      "Press the plus beside Frames. You get a copy with the number 1.",
      "اضغط علامة الزائد بجانب Frames. تحصل على نسخة رقمها 1.",
      1,
    );
    await t.run("draw.html");
    await t.press("Copy the frame", "Copy the frame");
    await v.say(
      "Move it down one time. The frame before shines through.",
      "حرّكها إلى الأسفل مرة واحدة. الإطار السابق يظهر من خلفها.",
      2,
    );
    await t.press("Move down", "Move down");
    await t.same(frames[1]);
    await v.say(
      "Change between 0 and 1. The body moves, and the feet stay on the ground.",
      "بدّل بين 0 و1. الجسم يتحرك والقدمان تبقيان على الأرض.",
      3,
    );
    for (const name of ["0", "1", "0", "1"]) await t.choose(name);
    await v.say("Copy both into knight.js.", "انسخ الإطارين إلى knight.js.", 4);
    await t.copy("knight.js");
    await v.say(
      "look.html shows both frames side by side.",
      "تعرض look.html الإطارين جنبًا إلى جنب.",
      5,
    );
    await t.run("look.html");
    await t.notes("Nothing found");
    await v.say(
      "Next, you say how long each frame stays.",
      "بعد ذلك تحدد كم يبقى كل إطار.",
    );
  }),

  "4-s2": lesson("4-s2", async (v, t, end, frames) => {
    await v.say(
      "play.html is a small game with your picture. The gray boxes are not painted yet.",
      "play.html لعبة صغيرة فيها صورتك. الصناديق الرمادية لم تُرسم بعد.",
      1,
    );
    await t.run("play.html");
    await v.say(
      "The knight stands like a stone. For a blink, copy frame 1, and paint over the eyes.",
      "يقف الفارس كالحجر. ليرمش انسخ الإطار 1 وارسم فوق العينين.",
      2,
    );
    await t.run("draw.html");
    await t.choose("1");
    await t.press("Copy the frame", "Copy the frame");
    await t.draw(frames[2], "Closed eyes");
    await v.say("Copy it into knight.js.", "انسخه إلى knight.js.", 3);
    await t.copy("knight.js");
    await v.say(
      "In moves.js, each step is a frame and its time in milliseconds. 1000 are one second.",
      "في moves.js كل خطوة هي إطار ومدته بالمللي ثانية. الألف ثانية واحدة.",
      4,
    );
    await t.open("moves.js");
    await t.change("moves.js", end("moves.js"), undefined, "Frame and time");
    await v.say("Load the game again.", "حمّل اللعبة مرة أخرى.", 5);
    await t.run("play.html");
    await v.wait(2.5);
    await v.say(
      "He breathes slowly, and blinks for a moment. The time is a part of the picture, too.",
      "يتنفس ببطء ويرمش للحظة. الوقت أيضًا جزء من الصورة.",
    );
    await v.wait(1.5);
  }),

  "5-s1": lesson("5-s1", async (v, t, end, frames) => {
    await v.say(
      "For a walk, you need only two new frames. The standing one comes between them.",
      "للمشي تحتاج إطارين جديدين فقط. وإطار الوقوف يأتي بينهما.",
    );
    await v.say(
      "Copy frame 0, and move it up one time.",
      "انسخ الإطار 0 وحرّكه إلى الأعلى مرة واحدة.",
      1,
    );
    await t.run("draw.html");
    await t.press("Copy the frame", "Copy the frame");
    await t.press("Move up", "Move up");
    await v.say(
      "Paint the left foot down to the ground. The right one stays in the air.",
      "ارسم القدم اليسرى حتى الأرض. واليمنى تبقى في الهواء.",
      2,
    );
    await t.draw(frames[3], "The left foot");
    await v.say(
      "Do the same once more from frame 0, with the other foot.",
      "كرر ذلك من الإطار 0 مع القدم الأخرى.",
      3,
    );
    await t.choose("0");
    await t.press("Copy the frame", "Copy the frame");
    await t.press("Move up");
    await t.draw(frames[4], "The right foot");
    await v.say("Copy it into knight.js.", "انسخه إلى knight.js.", 4);
    await t.copy("knight.js");
    await v.say(
      "Write the walk: one foot, standing, the other foot, standing.",
      "اكتب المشي: قدم، ثم وقوف، ثم القدم الأخرى، ثم وقوف.",
      5,
    );
    await t.open("moves.js");
    await t.change("moves.js", end("moves.js"), undefined, "The walk");
    await v.say(
      "Open play.html, and walk with the arrow keys.",
      "افتح play.html وامشِ بمفاتيح الأسهم.",
      6,
    );
    await t.run("play.html");
    await t.walk("ArrowRight", 1.8);
    await t.walk("ArrowLeft", 1.8);
    await t.walk("ArrowRight", 0.8);
    await v.say(
      "He goes up one pixel in each step. That gives the walk its weight.",
      "يرتفع بكسلًا واحدًا في كل خطوة. هذا يعطي المشي وزنه.",
    );
  }),

  "5-s2": lesson("5-s2", async (v, t, end, frames) => {
    await v.say(
      "A strong strike begins with a moment before it. So you paint two frames.",
      "الضربة القوية تبدأ بلحظة قبلها. لذلك ترسم إطارين.",
    );
    await v.say(
      "Copy frame 0, move it to the right, and paint the sword behind the back.",
      "انسخ الإطار 0 وحرّكه إلى اليمين وارسم السيف خلف الظهر.",
      1,
    );
    await t.run("draw.html");
    await t.press("Copy the frame", "Copy the frame");
    await t.press("Move right", "Move right");
    await t.draw(frames[5], "The sword behind the back");
    await v.say(
      "Copy frame 0 again, move it to the left two times, and paint the sword straight forward.",
      "انسخ الإطار 0 مرة أخرى وحرّكه إلى اليسار مرتين وارسم السيف ممدودًا إلى الأمام.",
      2,
    );
    await t.choose("0");
    await t.press("Copy the frame", "Copy the frame");
    await t.press("Move left", "Move left");
    await t.press("Move left");
    await t.draw(frames[6], "The sword forward");
    await v.say("Copy it into knight.js.", "انسخه إلى knight.js.", 3);
    await t.copy("knight.js");
    await v.say(
      "Write the strike in moves.js. Both frames stay for about a fifth of a second.",
      "اكتب الضربة في moves.js. يبقى كل إطار نحو خُمس ثانية.",
      4,
    );
    await t.open("moves.js");
    await t.change("moves.js", end("moves.js"), undefined, "The strike");
    await v.say(
      "Open play.html, and press the space key.",
      "افتح play.html واضغط مفتاح المسافة.",
      5,
    );
    await t.run("play.html");
    for (let i = 0; i < 3; i++) {
      await v.play("Space", 0.08);
      await v.wait(1);
    }
    await v.say(
      "He leans back, and strikes. Players can read that, and feel it.",
      "يميل إلى الخلف ثم يضرب. يفهم اللاعبون ذلك ويشعرون به.",
    );
  }),

  "6-s1": lesson("6-s1", async (v, t, end, frames, more) => {
    const [acorn] = more.frames("acorn");
    await v.say(
      "Things to collect are small. This acorn has only 8 by 8 pixels.",
      "الأشياء التي تُجمع صغيرة. لهذه البلوطة 8 في 8 بكسل فقط.",
      1,
    );
    await t.run("draw.html");
    await t.choose("Acorn");
    await v.say(
      "Begin with the outline: a stem, a wide cap, and a body that gets narrow.",
      "ابدأ بالخط الخارجي: ساق، ثم قبعة عريضة، ثم جسم يضيق.",
      2,
    );
    await t.draw(
      acorn.map((row) => row.replace(/[^o]/g, ".")),
      "The outline",
    );
    await v.say(
      "Pour brown into the cap, and gold into the body. One bright pixel is the light.",
      "اسكب البني في القبعة والذهبي في الجسم. بكسل فاتح واحد هو الضوء.",
      3,
    );
    await t.pour("e", [3, 3], "Fill");
    await t.draw(acorn, "Gold, and a spot of light");
    await v.say("Copy it into acorn.js.", "انسخها إلى acorn.js.", 4);
    await t.copy("acorn.js");
    await v.say(
      "Open play.html, and collect some.",
      "افتح play.html واجمع بعضها.",
      5,
    );
    await t.run("play.html");
    await t.walk("ArrowLeft", 0.6);
    await t.walk("ArrowRight", 2.4);
    if ((await v.web.evaluate("points")) < 2) throw Error("No acorns");
    await v.say(
      "The cap is larger than on a real acorn. Small pictures exaggerate what is typical.",
      "القبعة أكبر من قبعة بلوطة حقيقية. الصور الصغيرة تبالغ في ما هو مميز.",
    );
  }),

  "6-s2": lesson("6-s2", async (v, t, end, frames, more) => {
    const beetle = more.frames("beetle");
    await v.say(
      "Here is an enemy. But he wears the red of the knight.",
      "هذا عدو. لكنه يلبس أحمر الفارس.",
      1,
    );
    await t.run("look.html");
    await t.notes("the color b yet", "the color B yet", "Who is the enemy?");
    await v.say(
      "Choose Beetle and Fill, and pour blue into both halves of the shell.",
      "اختر Beetle ثم Fill واسكب الأزرق في نصفي الدرع.",
      2,
    );
    await t.run("draw.html");
    await t.choose("Beetle");
    await t.pour("b", [6, 9], "Fill");
    await t.pour("b", [10, 10]);
    await v.say(
      "Paint the shadow at the bottom right. The light comes from the top left, as with the knight.",
      "ارسم الظل أسفل اليمين. يأتي الضوء من أعلى اليسار كما مع الفارس.",
      3,
    );
    await t.draw(beetle[0], "The shadow");
    await v.say(
      "For the second frame, move all legs by one pixel.",
      "في الإطار الثاني حرّك كل الأرجل بكسلًا واحدًا.",
      4,
    );
    await t.press("Copy the frame", "Copy the frame");
    await t.draw(beetle[1], "The legs");
    await v.say("Copy it into beetle.js.", "انسخها إلى beetle.js.", 5);
    await t.copy("beetle.js");
    await v.say(
      "Open play.html, and go to the beetle.",
      "افتح play.html واذهب إلى الخنفساء.",
      6,
    );
    await t.run("play.html");
    if (!(await t.hunt())) throw Error("The beetle is still there");
    await v.say(
      "Low, wide and blue against high and red. You know who is who without thinking.",
      "منخفضة وعريضة وزرقاء، وهو طويل وأحمر. تعرف من هو من دون تفكير.",
    );
  }),

  "7-s1": lesson("7-s1", async (v, t, end, frames, more) => {
    const [soil] = more.frames("ground");
    await v.say(
      "The ground is one small picture, again and again. Here you see where each one begins.",
      "الأرض صورة صغيرة واحدة تتكرر. هنا ترى أين تبدأ كل واحدة.",
      1,
    );
    await t.run("tiles.html");
    await v.wait(1);
    await t.notes("line at the top", "line at the left", "loud");
    await v.say(
      "Choose Ground, and press Half. The borders meet in the middle, where you can repair them.",
      "اختر Ground واضغط Half. تلتقي الحواف في الوسط حيث يمكنك إصلاحها.",
      2,
    );
    await t.run("draw.html");
    await t.choose("Ground");
    await t.press("Half", "Half");
    await v.wait(0.8);
    await v.say(
      "Paint over the cross with the earth.",
      "ارسم فوق الصليب بلون التراب.",
      3,
    );
    const { rows } = await t.state();
    await t.draw(
      rows.map((row, y) =>
        [...row]
          .map((letter, x) => (soil[y][x] === "e" ? "e" : letter))
          .join(""),
      ),
      "Earth over the lines",
    );
    await v.say(
      "Add some short strokes, at different distances.",
      "أضف بضعة خطوط قصيرة على مسافات مختلفة.",
      4,
    );
    await t.draw(soil, "Short strokes");
    await v.say("Copy it into ground.js.", "انسخها إلى ground.js.", 5);
    await t.copy("ground.js");
    await v.say("Look at the tiles again.", "انظر إلى المربعات مرة أخرى.", 6);
    await t.run("tiles.html");
    await v.wait(1);
    await t.notes("loud");
    await v.say(
      "The grid is gone. The ground is still a little loud, and that comes next.",
      "اختفت الشبكة. ما زالت الأرض ملفتة قليلًا، وهذا هو التالي.",
    );
  }),

  "7-s2": lesson("7-s2", async (v, t, end, frames, more) => {
    const [edge] = more.frames("edge");
    await v.say(
      "The ground is everywhere, but it is not important. Here it is louder than the knight.",
      "الأرض في كل مكان لكنها ليست مهمة. وهي هنا ملفتة أكثر من الفارس.",
      1,
    );
    await t.run("tiles.html");
    await t.notes("loud", "edge is still empty");
    await v.say(
      "Bring the dark earth closer to the earth.",
      "قرّب لون التراب الداكن من لون التراب.",
      2,
    );
    await t.open("colors.js");
    await t.change("colors.js", end("colors.js"), undefined, "A calmer brown");
    await v.say(
      "Choose Edge, pour earth into the whole sheet, and paint grass at the top.",
      "اختر Edge واسكب التراب في الورقة كلها ثم ارسم العشب في الأعلى.",
      3,
    );
    await t.run("draw.html");
    await t.choose("Edge");
    await t.pour("e", [8, 8], "Fill");
    await t.draw(
      edge.map((row, y) => (y < 2 ? row : "e".repeat(16))),
      "Two rows of grass",
    );
    await v.say(
      "Let it hang down with different lengths, and make the tips darker.",
      "دعه يتدلى بأطوال مختلفة واجعل الأطراف أغمق.",
      4,
    );
    await t.draw(edge, "Different lengths");
    await v.say("Copy it into edge.js.", "انسخها إلى edge.js.", 5);
    await t.copy("edge.js");
    await v.say("Look at it again.", "انظر إليها مرة أخرى.", 6);
    await t.run("tiles.html");
    await v.wait(1);
    await t.notes("Nothing found");
    await v.say(
      "Now the knight is the first thing that you see. Strong contrast belongs to what matters.",
      "الآن الفارس أول ما تراه. التباين القوي لما هو مهم.",
    );
  }),

  "8-s1": lesson("8-s1", async (v, t, end) => {
    const now = async (text, label) => {
      await t.change("view.js", text, undefined, label);
    };
    await v.say(
      "Everything is painted, but in the game it looks soft, as if you had forgotten your glasses.",
      "رُسم كل شيء، لكنه يبدو ضبابيًا في اللعبة كأنك نسيت نظارتك.",
      1,
    );
    await t.run("play.html");
    await t.walk("ArrowRight", 1);
    await v.wait(1);
    await t.open("view.js");
    await v.say(
      "Turn off smooth. It mixes neighbors, which is good for photos, but not for pixels.",
      "أوقف smooth. فهو يمزج الجيران، وهذا جيد للصور الفوتوغرافية لا للبكسلات.",
      2,
    );
    let text = projects["8-s1"].start["view.js"].replace(
      "smooth: true",
      "smooth: false",
    );
    await now(text, "No mixing");
    await v.say(
      "With 3.5, some pixels get larger than others. Take a whole number.",
      "مع 3.5 تصبح بعض البكسلات أكبر من غيرها. خذ عددًا صحيحًا.",
      3,
    );
    text = text.replace("zoom: 3.5", "zoom: 4");
    await now(text, "A whole number");
    await v.say(
      "And let the figures stand only on whole pixels.",
      "واجعل الشخصيات تقف على بكسلات كاملة فقط.",
      4,
    );
    await now(end("view.js"), "Whole pixels");
    await v.say("Load the game again.", "حمّل اللعبة مرة أخرى.", 5);
    await t.run("play.html");
    await t.walk("ArrowRight", 1.2);
    await v.say(
      "Every corner is sharp. In Godot, the switch is called Nearest, and in Unity it is called Point.",
      "كل زاوية حادة. في Godot اسم الخيار Nearest، وفي Unity اسمه Point.",
    );
  }),

  "8-s2": lesson("8-s2", async (v, t, end) => {
    await v.say(
      "Engines read one picture with all frames, and cut it by numbers. Here, the numbers are wrong.",
      "تقرأ المحركات صورة واحدة فيها كل الإطارات وتقصها بالأرقام. وهنا الأرقام خاطئة.",
      1,
    );
    await t.run("sheet.html");
    await t.notes("not 15", "3 places");
    await v.say(
      "A frame has 16 pixels, and there are 7 frames for one row.",
      "للإطار 16 بكسل، وهناك 7 إطارات في صف واحد.",
      2,
    );
    await t.open("sheet.js");
    await t.change("sheet.js", end("sheet.js"), undefined, "Size and columns");
    await v.say("Load the page again.", "حمّل الصفحة مرة أخرى.", 3);
    await t.run("sheet.html");
    await t.notes("Nothing found");
    await v.say(
      "Open this page in your usual browser to save the picture. The size of a frame is in the name of the file.",
      "افتح هذه الصفحة في متصفحك المعتاد لحفظ الصورة. مقاس الإطار مكتوب في اسم الملف.",
      4,
    );
    await v.show(await box(v, "#save"), "Save as PNG", 1.6);
    await v.say(
      "And now play your game, with everything that you have painted.",
      "والآن العب لعبتك بكل ما رسمته.",
      5,
    );
    await t.run("play.html");
    await t.walk("ArrowLeft", 0.7);
    await t.hunt();
    await v.wait(1);
    await v.say(
      "You began with a dark shape. Now it is a hero, with a world of its own.",
      "بدأت بشكل داكن. والآن هو بطل له عالمه الخاص.",
    );
  }),
};

/** Where is a part of the page on the screen? */
async function box(v, selector) {
  const [x, y] = await v.place(".browser-container");
  const part = await v.web.locator(selector).first().boundingBox();
  return [x + part.x, y + part.y, part.width, part.height];
}
