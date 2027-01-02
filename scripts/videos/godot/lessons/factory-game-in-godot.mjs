// The videos of the course Factory Game in Godot, by lesson and task.
import * as c from "../../../learning-content/juna.mjs";
import { course } from "../course.mjs";

const tools = course(c, "Ground");
const { say, wait, leave, set, is, play, attach } = tools;
const { change, part, fresh } = tools;
/** Each video has a save file of its own. */
const lesson = (task, steps) => {
  const made = tools.lesson(task, steps);
  return {
    ...made,
    settings: made.settings.replace("Juna and the Juice", "gsrec juna " + task),
  };
};
const order = (line) => ["game", "do", line];
/** The middle of a cell on the screen */
const at = (x, y) => ({ world: [x * 60 + 30, y * 60 + 80] });
const choose = (kind) => ["game", "tap", "Bar/" + kind];
const put = (x, y) => ["game", "tap", at(x, y)];
const line = (x, y, to_x, to_y) => ["game", "carry", at(x, y), at(to_x, to_y)];
/** Turns what is built next by a quarter. */
const turn = (times = 1) =>
  Array.from({ length: times }, () => ["game", "hold", ["R"], 0.1]);
/** Parts that stand there already. The subtitle says so. */
const ready = (kind, way, ...cells) =>
  cells.map(([x, y]) =>
    order(`factory.place(Vector2i(${x}, ${y}), '${kind}', ${way})`),
  );
const row = (from, to, y) =>
  Array.from({ length: to - from + 1 }, (_, i) => [from + i, y]);
const on = (x, y) => `factory.tiles[Vector2i(${x}, ${y})]`;
/** Two trees, a press, an oven and a filler, up to the shop */
const whole = [
  ...ready("tree", 0, [1, 3]),
  ...ready("tree", 1, [2, 2]),
  ...ready("belt", 0, ...row(2, 4, 3), ...row(6, 8, 3), ...row(10, 13, 3)),
  ...ready("press", 0, [5, 3]),
  ...ready("oven", 1, [9, 2]),
  ...ready("filler", 0, [9, 3]),
];
const juice = [
  ...ready("tree", 0, [1, 3]),
  ...ready("tree", 1, [2, 2]),
  ...ready("belt", 0, ...row(2, 4, 3), ...row(6, 13, 3)),
  ...ready("press", 0, [5, 3]),
];
const factory = fresh(
  "1-s1",
  "factory.gd",
  "func _physics_process",
  "func _draw",
);
const main = fresh("1-s1", "main.gd");

export default {
  "1-s1": lesson("1-s1", [
    say(
      "Juna, an ant, has a big plan: a juice factory. It begins with a belt. Each cell knows its part, its direction, and what lies on it. Attach a script to Factory.",
      "Juna نملة لديها خطة كبيرة: مصنع عصير. يبدأ بحزام ناقل. كل خلية تعرف جزءها واتجاهها وما عليها. أرفق سكربتًا بـ Factory.",
      1,
    ),
    ["click", { item: "Factory" }],
    wait(0.4),
    ...attach(),
    ...factory[0],
    say(
      "When an item has reached the end of its cell, it is handed on to the next one. No belt knows the whole way.",
      "عندما يصل الشيء إلى نهاية خليته يُسلَّم إلى التالية. لا يعرف أي حزام الطريق كله.",
      2,
    ),
    ...factory[1],
    ...factory[2],
    ...leave,
    ["click", { item: "Main" }],
    ...attach(true),
    ...main[0],
    ...leave,
    say(
      "Run the game. One apple goes around and around.",
      "شغّل اللعبة. تفاحة واحدة تدور وتدور.",
      3,
    ),
    ...play(wait(5), is("factory.tiles.size() == 8")),
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "Now you build yourself: hold the left button and draw, erase with the right one, and turn with R.",
      "الآن تبني بنفسك: اضغط الزر الأيسر وارسم وامسح بالأيمن وأدِر بالحرف R.",
      1,
    ),
    ...change("1-s2", "main.gd"),
    ...part(
      "1-s2",
      "main.gd",
      "func _unhandled_input",
      "show_ghost()",
      "Draw, erase, turn",
    ),
    say(
      "A pale picture shows what would come here. So nobody has to build something to see it.",
      "صورة شاحبة تُظهر ما سيأتي هنا. فلا يحتاج أحد إلى البناء ليرى.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Two lines, and then we lay an apple onto the first cell.",
      "شغّل اللعبة. خطان ثم نضع تفاحة على الخلية الأولى.",
      3,
    ),
    ...play(
      wait(0.3),
      line(2, 2, 9, 2),
      ...turn(),
      line(9, 2, 9, 5),
      is("factory.tiles.size() == 11", `${on(9, 3)}.way == 1`),
      order(`${on(2, 2)}.set('item', 'apple')`),
      wait(5),
      is(`${on(9, 5)}.item == 'apple'`),
    ),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "Where do apples come from? A tree makes one every two seconds. What a part can do stands in a table.",
      "من أين يأتي التفاح؟ تصنع الشجرة واحدة كل ثانيتين. ما يستطيعه الجزء مكتوب في جدول.",
      1,
    ),
    ...change("2-s1", "parts.gd"),
    ...leave,
    ...change("2-s1", "factory.gd"),
    ...part(
      "2-s1",
      "factory.gd",
      "func make",
      "= part.makes",
      "Time goes by, and there it is",
    ),
    say(
      "make knows nothing about apples. Each part that has the word makes in its row works like this.",
      "لا تعرف make شيئًا عن التفاح. كل جزء في صفه كلمة makes يعمل هكذا.",
      2,
    ),
    ...leave,
    say(
      "Run the game. A tree, and a belt beside it.",
      "شغّل اللعبة. شجرة وحزام بجانبها.",
      3,
    ),
    ...play(
      choose("Tree"),
      put(2, 3),
      choose("Belt"),
      line(3, 3, 11, 3),
      wait(6),
      is(
        "factory.tiles.size() == 10",
        `${on(3, 3)}.item == 'apple' or ${on(4, 3)}.item == 'apple' or ${on(5, 3)}.item == 'apple' or ${on(6, 3)}.item == 'apple'`,
      ),
    ),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "A factory needs somebody who wants its things. At the right, there is a shop, and it pays one coin for an apple.",
      "يحتاج المصنع إلى من يريد أشياءه. على اليمين متجر يدفع قطعة واحدة للتفاحة.",
      1,
    ),
    ...change("2-s2", "parts.gd"),
    ...leave,
    ...change("2-s2", "factory.gd"),
    ...leave,
    say(
      "The shop sends the signal sold. Main counts the money, and how many of each thing there were.",
      "يرسل المتجر الإشارة sold. يعد Main المال وكم كان من كل شيء.",
      2,
    ),
    ...change("2-s2", "main.gd"),
    ...part("2-s2", "main.gd", "func sold", "show_all()", "Money, and numbers"),
    ...leave,
    say(
      "Run the game, and sell your first apples.",
      "شغّل اللعبة وبع أول تفاحاتك.",
      3,
    ),
    ...play(
      choose("Tree"),
      put(5, 3),
      choose("Belt"),
      line(6, 3, 13, 3),
      wait(9),
      is("money >= 2"),
    ),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "Apples are cheap, and juice is worth five times as much. A press needs two apples for it.",
      "التفاح رخيص والعصير يساوي خمسة أضعاف. تحتاج المعصرة إلى تفاحتين لذلك.",
      1,
    ),
    ...change("3-s1", "parts.gd"),
    ...leave,
    ...change("3-s1", "factory.gd"),
    ...part(
      "3-s1",
      "factory.gd",
      'if part.has("needs")',
      "return",
      "Is everything there?",
    ),
    say(
      "We take away from a copy of the list what has come already. If something is left, it is still missing.",
      "نأخذ من نسخة القائمة ما وصل بالفعل. وإن بقي شيء فهو ما زال ناقصًا.",
      2,
    ),
    ...leave,
    ...change("3-s1", "main.gd"),
    ...leave,
    say(
      "Run the game. Two trees, a press, and belts.",
      "شغّل اللعبة. شجرتان ومعصرة وأحزمة.",
      3,
    ),
    ...play(
      choose("Belt"),
      line(4, 3, 13, 3),
      choose("Tree"),
      put(3, 3),
      choose("Press"),
      put(7, 3),
      ...turn(),
      choose("Tree"),
      put(4, 2),
      wait(10),
      is("counts.get('juice', 0) >= 1"),
    ),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "Until now, things disappeared when they met. takes asks first: is there a place, and do you need this?",
      "حتى الآن كانت الأشياء تختفي عندما تلتقي. تسأل takes أولًا: هل هناك مكان وهل تحتاج هذا؟",
      1,
    ),
    ...change("3-s2", "factory.gd"),
    ...part("3-s2", "factory.gd", "func takes", "!= way", "Only when it fits"),
    say(
      "Whoever is not taken waits, and then the one behind waits, too. This is how a traffic jam is made, all by itself.",
      "من لا يُقبل ينتظر ثم ينتظر الذي خلفه أيضًا. هكذا ينشأ الازدحام من تلقاء نفسه.",
      2,
    ),
    ...leave,
    say(
      "Run the game. This belt ends nowhere.",
      "شغّل اللعبة. هذا الحزام لا ينتهي إلى مكان.",
      3,
    ),
    ...play(
      choose("Tree"),
      put(3, 3),
      choose("Belt"),
      line(4, 3, 8, 3),
      wait(10),
      is(
        `${on(8, 3)}.item == 'apple'`,
        `${on(7, 3)}.item == 'apple'`,
        `${on(6, 3)}.item == 'apple'`,
      ),
    ),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "One tree, and two ways: a splitter gives one thing to the left and the next one to the right.",
      "شجرة واحدة وطريقان: الموزّع يعطي شيئًا إلى اليسار والتالي إلى اليمين.",
      1,
    ),
    ...change("4-s1", "parts.gd"),
    ...leave,
    ...change("4-s1", "factory.gd"),
    ...part(
      "4-s1",
      "factory.gd",
      'if tile.kind == "splitter"',
      "return false",
      "Left, right, left",
    ),
    say(
      "If one side is full, it takes the other one. So nothing stops as long as there is a way.",
      "إذا امتلأ جانب يأخذ الآخر. فلا يتوقف شيء ما دام هناك طريق.",
      2,
    ),
    ...leave,
    say(
      "Run the game. The splitter stands at the end of the belt.",
      "شغّل اللعبة. يقف الموزّع في نهاية الحزام.",
      3,
    ),
    ...play(
      choose("Tree"),
      put(3, 3),
      choose("Belt"),
      line(4, 3, 5, 3),
      choose("Splitter"),
      put(6, 3),
      choose("Belt"),
      ...turn(),
      line(6, 4, 6, 6),
      ...turn(2),
      line(6, 2, 6, 0),
      wait(9),
      is(
        `${on(6, 0)}.item == 'apple' or ${on(6, 1)}.item == 'apple' or ${on(6, 2)}.item == 'apple'`,
        `${on(6, 6)}.item == 'apple' or ${on(6, 5)}.item == 'apple' or ${on(6, 4)}.item == 'apple'`,
      ),
    ),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "If everything is free, nobody has to think. So each part has a price, and you begin with 100 coins.",
      "إذا كان كل شيء مجانيًا فلا يحتاج أحد إلى التفكير. لذلك لكل جزء سعر وتبدأ بمئة قطعة.",
      1,
    ),
    ...change("4-s2", "main.gd"),
    ...part(
      "4-s2",
      "main.gd",
      "var price: int",
      "money -= price",
      "Only the difference",
    ),
    say(
      "When you take something away, you get all of it back. Who may make mistakes for free tries more.",
      "عندما تزيل شيئًا تستعيد ثمنه كله. من يخطئ مجانًا يجرب أكثر.",
      2,
    ),
    ...leave,
    say(
      "Run the game. We build a press, take it away, and then have only 15 coins.",
      "شغّل اللعبة. نبني معصرة ونزيلها ثم لا يبقى لدينا إلا 15 قطعة.",
      3,
    ),
    ...play(
      choose("Press"),
      put(6, 2),
      wait(0.5),
      is("money == 70"),
      ["game", "right", at(6, 2)],
      wait(0.6),
      is("money == 100"),
      set("money = 15"),
      order("show_all()"),
      wait(0.6),
      put(8, 4),
      wait(0.8),
      is("$Say.text == 'This costs 30.'", "money == 15"),
      wait(0.5),
    ),
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "Juice in a cup is worth 20 coins. An oven makes cups, and a filler needs one cup and one juice.",
      "العصير في كوب يساوي 20 قطعة. يصنع الفرن الأكواب وتحتاج آلة التعبئة إلى كوب واحد وعصير واحد.",
      1,
    ),
    ...change("5-s1", "parts.gd"),
    ...leave,
    say(
      "And this is all! The factory already knows parts that make something, and parts that need something.",
      "وهذا كل شيء! المصنع يعرف بالفعل أجزاء تصنع شيئًا وأجزاء تحتاج شيئًا.",
      2,
    ),
    say(
      "Run the game. The juice is laid ready. We add the filler and the oven.",
      "شغّل اللعبة. العصير جاهز. نضيف آلة التعبئة والفرن.",
      3,
    ),
    ...play(
      ...juice,
      set("money = 200"),
      choose("Filler"),
      put(9, 3),
      choose("Oven"),
      ...turn(),
      put(9, 2),
      wait(13),
      is("counts.get('drink', 0) >= 1"),
    ),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "What should I build next? A goal answers this question, and pays for the next step.",
      "ماذا أبني بعد ذلك؟ الهدف يجيب عن هذا السؤال ويدفع ثمن الخطوة التالية.",
      1,
    ),
    ...change("5-s2", "main.gd"),
    ...part(
      "5-s2",
      "main.gd",
      "if goal < GOALS.size() and",
      "Goal reached",
      "Enough of it?",
    ),
    say(
      "First ten of juice, then five drinks, and then 25. Each goal is a little too large for the old factory.",
      "أولًا عشرة عصائر ثم خمسة مشروبات ثم 25. كل هدف أكبر قليلًا من المصنع القديم.",
      2,
    ),
    ...leave,
    say(
      "Run the game. A juice factory and eight sold ones are laid ready.",
      "شغّل اللعبة. مصنع عصير وثمانية مبيعة جاهزة.",
      3,
    ),
    ...play(
      ...juice,
      set('counts = {"juice": 8}'),
      order("show_all()"),
      wait(13),
      is("goal == 1", "money > 140"),
    ),
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "Is my factory good? A number says it: how many things are sold in a minute.",
      "هل مصنعي جيد؟ رقم يقول ذلك: كم شيئًا يُباع في الدقيقة.",
      1,
    ),
    ...change("6-s1", "main.gd"),
    ...part(
      "6-s1",
      "main.gd",
      "func _process",
      "in a minute",
      "The last 30 seconds, times two",
    ),
    say(
      "We remember when each thing was sold, and forget what is older than 30 seconds.",
      "نتذكر متى بيع كل شيء وننسى ما هو أقدم من 30 ثانية.",
      2,
    ),
    ...leave,
    say(
      "Run the game, three times as fast here. The whole factory is laid ready.",
      "شغّل اللعبة، هنا أسرع بثلاث مرات. المصنع كله جاهز.",
      3,
    ),
    ...play(
      ...whole,
      ["game", "fast", 3],
      wait(14),
      is("last.size() >= 4"),
      ["game", "fast", 1],
      wait(0.6),
    ),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "Somewhere, it is stuck. But where? Parts that cannot get rid of their things for more than a second become red.",
      "هناك ازدحام في مكان ما. لكن أين؟ الأجزاء التي لا تستطيع تسليم أشيائها أكثر من ثانية تصبح حمراء.",
      1,
    ),
    ...change("6-s2", "factory.gd"),
    ...part(
      "6-s2",
      "factory.gd",
      "if hand_on(cell, tile)",
      "+= delta",
      "How long already?",
    ),
    say(
      "Look for the place where red ends. There is the part that is too slow.",
      "ابحث عن المكان الذي ينتهي عنده الأحمر. هناك الجزء البطيء.",
      2,
    ),
    ...leave,
    say(
      "Run the game, four times as fast here. The red ends at the filler, which waits for cups.",
      "شغّل اللعبة، هنا أسرع بأربع مرات. ينتهي الأحمر عند آلة التعبئة التي تنتظر الأكواب.",
      3,
    ),
    ...play(
      ...whole,
      ["game", "fast", 4],
      wait(13),
      is(
        `${on(2, 3)}.stuck > 1.0 or ${on(3, 3)}.stuck > 1.0 or ${on(4, 3)}.stuck > 1.0`,
      ),
      ["game", "fast", 1],
      wait(0.8),
    ),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "Red belts are twice as fast, and cost five coins. Do they help? Only where a belt is really the problem!",
      "الأحزمة الحمراء أسرع بمرتين وتكلف خمس قطع. هل تساعد؟ فقط حيث يكون الحزام هو المشكلة حقًا!",
      1,
    ),
    ...change("7-s1", "parts.gd"),
    ...leave,
    ...change("7-s1", "factory.gd"),
    ...part(
      "7-s1",
      "factory.gd",
      "func speed_of",
      "Cells in a second",
      "Four instead of two",
    ),
    say(
      "You can draw over old belts. Then you only pay the difference.",
      "يمكنك الرسم فوق الأحزمة القديمة. عندها تدفع الفرق فقط.",
      2,
    ),
    ...leave,
    say(
      "Run the game. The same way, above slow, and below fast.",
      "شغّل اللعبة. الطريق نفسه: بطيء في الأعلى وسريع في الأسفل.",
      3,
    ),
    ...play(
      ...ready("belt", 0, ...row(2, 12, 2)),
      choose("Fast"),
      line(2, 4, 12, 4),
      is("money == 45"),
      order(`${on(2, 2)}.set('item', 'apple')`),
      order(`${on(2, 4)}.set('item', 'apple')`),
      wait(2.9),
      is(`${on(12, 4)}.item == 'apple'`, `${on(12, 2)}.item == ''`),
      wait(3),
    ),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Two belts cannot cross each other. With two tunnels, one goes below the other one.",
      "لا يستطيع حزامان أن يتقاطعا. مع نفقين يمر أحدهما تحت الآخر.",
      1,
    ),
    ...change("7-s2", "parts.gd"),
    ...leave,
    ...change("7-s2", "factory.gd"),
    ...part(
      "7-s2",
      "factory.gd",
      'if tile.kind == "tunnel"',
      "return false",
      "In here, and out there",
    ),
    say(
      "It looks for the next tunnel in the same direction, at most five cells away.",
      "يبحث عن النفق التالي في الاتجاه نفسه على بعد خمس خلايا كحد أقصى.",
      2,
    ),
    ...leave,
    say(
      "Run the game. A belt from the top to the bottom is laid ready.",
      "شغّل اللعبة. حزام من الأعلى إلى الأسفل جاهز.",
      3,
    ),
    ...play(
      ...ready(
        "belt",
        1,
        [7, 0],
        [7, 1],
        [7, 2],
        [7, 3],
        [7, 4],
        [7, 5],
        [7, 6],
      ),
      ...ready("tree", 0, [2, 3]),
      choose("Belt"),
      line(3, 3, 4, 3),
      choose("Tunnel"),
      put(5, 3),
      put(9, 3),
      choose("Belt"),
      line(10, 3, 13, 3),
      wait(7),
      is("counts.get('apple', 0) >= 1"),
    ),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "Nobody finishes a factory in one evening. We save each part with its place and direction, after each change.",
      "لا ينهي أحد مصنعًا في مساء واحد. نحفظ كل جزء بمكانه واتجاهه بعد كل تغيير.",
      1,
    ),
    ...change("8-s1", "main.gd"),
    ...part(
      "8-s1",
      "main.gd",
      "func save_factory",
      "store_string",
      "Four values for each part",
    ),
    say(
      "What lies on the belts is not saved. After a few seconds, it is there again.",
      "ما على الأحزمة لا يُحفظ. بعد ثوان قليلة يعود.",
      2,
    ),
    ...leave,
    say(
      "Run the game. We build, and then load the scene again.",
      "شغّل اللعبة. نبني ثم نحمّل المشهد من جديد.",
      3,
    ),
    ...play(
      choose("Tree"),
      put(6, 3),
      choose("Belt"),
      line(7, 3, 13, 3),
      is("money == 73"),
      order("get_tree().reload_current_scene()"),
      wait(1.5),
      is("factory.tiles.size() == 9", "money >= 73"),
      wait(4),
    ),
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "The same goals on another ground are a new game. Here, rocks are in the way, and nothing can be built on them.",
      "الأهداف نفسها على أرض أخرى لعبة جديدة. هنا صخور في الطريق ولا يمكن البناء عليها.",
      1,
    ),
    ...change("8-s2", "factory.gd"),
    ...leave,
    ...change("8-s2", "main.gd"),
    ...part("8-s2", "main.gd", "const MAPS", "]", "Only places of rocks"),
    say(
      "The first map forgives everything. The second one has a single gap, and the third one asks for a plan.",
      "الخريطة الأولى تسامح في كل شيء. للثانية فجوة واحدة والثالثة تحتاج خطة.",
      2,
    ),
    ...leave,
    say(
      "Run the game. With N, the next map comes.",
      "شغّل اللعبة. مع الحرف N تأتي الخريطة التالية.",
      3,
    ),
    ...play(
      wait(0.5),
      ["game", "hold", ["N"], 0.1],
      wait(0.8),
      is("map == 1", "factory.rocks.size() == 6"),
      choose("Tree"),
      put(5, 3),
      choose("Belt"),
      line(6, 3, 13, 3),
      wait(7),
      is("money > 72"),
      ["game", "hold", ["N"], 0.1],
      wait(1.2),
      is("map == 2"),
    ),
  ]),
};
