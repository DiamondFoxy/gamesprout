// The videos of the course Game Design Basics, by lesson and task. A small program plays
// the mouse, with the step `feed`: how long, how much it carries, and whether it dodges.
import * as c from "../../../learning-content/game-design.mjs";
import { color, lineWith, number, pieces, run, say, stop } from "../moves.mjs";

const toggle = [
  ["click", { tip: "Toggle distraction-free mode" }],
  ["wait", 0.5],
];
/** Opens a script of the project in the whole window. */
const script = (file) => [["double", { item: file }], ["wait", 0.9], ...toggle];
const back = [...toggle, ["click", { tab: "2D" }], ["wait", 0.5]];
const hold = (keys, seconds) => ["game", "hold", [keys].flat(), seconds];
const feed = (seconds, carry, ...dodge) => [
  "game",
  "feed",
  seconds,
  carry,
  ...dodge,
];
const tap = (path) => ["game", "tap", path];
const play = (...moves) => [...run, ...moves, ["read"], ...stop];
const changes = (task, file, order) =>
  pieces(c.projects[task].start[file], c.projects[task].end[file], order);
const lineOf = (task, file, ...marks) =>
  lineWith(c.projects[task].end[file], ...marks);
/** Types a part in steps. Each new step begins with the line that has this text. */
function split(part, ...marks) {
  const [place, [, text]] = [part.slice(0, -1), part.at(-1)];
  const at = marks.map((mark) => {
    const i = text.indexOf(mark);
    if (i < 0) throw Error("Not in the text: " + mark);
    const from = text.lastIndexOf("\n", i);
    return text[from - 1] === "\n" ? from - 1 : from;
  });
  return [0, ...at].map((from, n) => [
    ...(n ? [] : place),
    ["code", text.slice(from, at[n])],
  ]);
}
const open = [
  ["scene", "main.tscn"],
  ["wait", 1],
  ["click", { tab: "2D" }],
  ["wait", 0.6],
];
const lesson = (task, steps, { files = [], ...more } = {}) => ({
  renderer: c.renderer(),
  place: [480, 480, 960, 540],
  files: c.filesOf(task),
  before: open,
  steps,
  makes: Object.fromEntries(
    files.map((file) => [file, c.projects[task].end[file]]),
  ),
  ...more,
});

const first = split(
  changes("1-s1", "main.gd")[0],
  "func _on_cheese",
  "func show_text",
);
const bank = changes("2-s1", "main.gd", [0, 2, 3, 1, 4, 5]);
const carrying = split(bank[3], "func _on_caught");
const pop = changes("3-s1", "main.gd");
const popping = split(pop[0], "	var tween");
const places = changes("4-s2", "main.gd");
const counted = changes("5-s1", "main.gd");
const levels = changes("5-s2", "main.gd", [0, 1, 2, 3, 4, 5]);
const next = split(levels[4], "	if level ==", "	level += 1");
const teach = changes("6-s1", "main.gd");
const lead = changes("6-s2", "main.gd", [2, 0, 1]);
const sleep = changes("7-s1", "cat.gd");
const choice = changes("7-s2", "main.gd");
const best = changes("8-s1", "main.gd", [2, 0, 1]);
const whole = changes("8-s2", "main.gd", [0, 2, 1, 3]);

export default {
  "1-s1": lesson(
    "1-s1",
    [
      say(
        "This is a toy. The mouse can walk, but there is nothing to do. After ten seconds, you have seen it all.",
        "هذه مجرد دمية متحركة. يستطيع الفأر المشي لكن لا يوجد ما يفعله. بعد عشر ثوانٍ تكون قد رأيت كل شيء.",
        1,
      ),
      ...play(hold("Right", 1), hold(["Up", "Right"], 0.8), hold("Down", 0.6)),
      say(
        "A game begins with a goal. First, count the cheese, and listen to every piece.",
        "تبدأ اللعبة بهدف. عُدّ الجبن أولًا واستمع إلى كل قطعة.",
        2,
      ),
      ...script("main.gd"),
      ...first[0],
      say(
        "When the mouse touches a piece, it disappears, and one less is left. This is the first rule.",
        "عندما يلمس الفأر قطعة تختفي ويقلّ العدد المتبقي بواحدة. هذه هي القاعدة الأولى.",
        3,
      ),
      ...first[1],
      say(
        "Now tell the player the goal, how far it is, and when it is reached.",
        "أخبر اللاعب الآن بالهدف وكم بقي منه ومتى يتحقق.",
        4,
      ),
      ...first[2],
      say(
        "Play it again. The room is the same, but now you know where to go, and you want to finish.",
        "العبها من جديد. الغرفة نفسها لكنك تعرف الآن إلى أين تذهب وتريد أن تنهيها.",
        5,
      ),
      ...play(feed(7, 9)),
    ],
    { files: ["main.gd"] },
  ),
  "1-s2": lesson(
    "1-s2",
    [
      say(
        "Everybody reaches this goal, always. So it is not exciting. Drag the scene of the cat from the FileSystem into the room.",
        "يصل الجميع إلى هذا الهدف دائمًا، لذلك ليس مشوقًا. اسحب مشهد القطة من FileSystem إلى الغرفة.",
        1,
      ),
      ["click", { item: "Main" }],
      ["show", { item: "cat.tscn" }, "cat.tscn"],
      ["drag", { item: "cat.tscn" }, { canvas: [480, 235] }],
      ["wait", 0.6],
      say(
        "The place matters. It walks through the middle, at 480 and 235, right between the pieces of cheese.",
        "المكان مهم. تمشي في الوسط عند 480 و 235 بين قطع الجبن تمامًا.",
        2,
      ),
      ["unfold", "Transform", "position"],
      ["show", { prop: "position" }, "Position", 1.6],
      say(
        "Run it, and walk into the cat. Nothing happens. A danger without a rule is only a picture.",
        "شغّلها وامشِ نحو القطة. لا يحدث شيء. الخطر من دون قاعدة مجرد صورة.",
        3,
      ),
      ...play(hold(["Right"], 1.6), hold("Up", 1.2), hold("Left", 0.8)),
      say(
        "So write the rule: who touches the cat begins again.",
        "لذلك اكتب القاعدة: من يلمس القطة يبدأ من جديد.",
        4,
      ),
      ...script("main.gd"),
      ...changes("1-s2", "main.gd")[0],
      ...changes("1-s2", "main.gd")[1],
      say(
        "The goal pulls, and the danger pushes back. Between both, the player begins to plan.",
        "الهدف يجذب والخطر يدفع إلى الخلف. وبينهما يبدأ اللاعب بالتخطيط.",
        5,
      ),
      ...play(feed(2.6, 9), hold("Down", 0.4), feed(4, 9)),
    ],
    {
      files: ["main.gd"],
      has: { "main.tscn": ['name="Cat"', "position = Vector2(480, 235)"] },
    },
  ),
  "2-s1": lesson(
    "2-s1",
    [
      say(
        "There is a hole now, but it has no use. The mouse simply runs from piece to piece, always in the same way.",
        "توجد الآن فتحة لكن لا فائدة منها. يركض الفأر من قطعة إلى أخرى بالطريقة نفسها دائمًا.",
        1,
      ),
      ...play(feed(4, 9)),
      say(
        "New rule: cheese counts only in the hole. Until then, the mouse carries it.",
        "قاعدة جديدة: لا يُحتسب الجبن إلا في الفتحة. حتى ذلك الحين يحمله الفأر.",
        2,
      ),
      ...script("main.gd"),
      ...bank[0],
      ...bank[2],
      say(
        "The first piece is worth 1, the second one 2, the third one 3. Five at once give 15 points, and five single ones only 5.",
        "القطعة الأولى بنقطة والثانية بنقطتين والثالثة بثلاث. خمس قطع معًا تعطي 15 نقطة، وخمس منفردة تعطي 5 فقط.",
        3,
      ),
      ...carrying[0],
      say(
        "But who gets caught loses everything that is carried.",
        "لكن من يُمسك به يخسر كل ما يحمله.",
        4,
      ),
      ...carrying[1],
      ...bank[1],
      ...bank[4],
      ...bank[5],
      say(
        "Now listen to your own head while you play: one more piece, or home? This question is the game.",
        "استمع الآن إلى أفكارك أثناء اللعب: قطعة أخرى أم العودة؟ هذا السؤال هو اللعبة.",
        5,
      ),
      ...play(feed(12, 5)),
    ],
    { files: ["main.gd"] },
  ),
  "2-s2": lesson(
    "2-s2",
    [
      say(
        "After some rounds, everybody finds the best way: always take all five. A question with one answer is no question any more.",
        "بعد عدة جولات يكتشف الجميع أفضل طريقة: خذ الخمس دائمًا. السؤال الذي له جواب واحد لم يعد سؤالًا.",
        1,
      ),
      ...play(feed(7, 5)),
      say(
        "So carrying needs a price. The script of the mouse has the number Weight. Each piece takes so much speed away.",
        "لذلك يجب أن يكون للحمل ثمن. يحتوي سكربت الفأر على الرقم Weight. تُنقص كل قطعة هذا القدر من السرعة.",
        2,
      ),
      ["click", { item: "Mouse" }],
      ["wait", 0.6],
      ["show", { prop: "weight" }, "Weight"],
      say(
        "First try too much: 45. With five pieces, the mouse can hardly walk.",
        "جرّب أولًا قيمة كبيرة جدًا: 45. مع خمس قطع يكاد الفأر لا يستطيع المشي.",
        3,
      ),
      ...number("weight", 45, 0, "Weight"),
      ...play(feed(8, 5)),
      say(
        "Too little is boring, and too much hurts. Go to the middle: 30.",
        "القليل ممل والكثير مزعج. اذهب إلى الوسط: 30.",
        4,
      ),
      ...number("weight", 30, 0),
      say(
        "Try the extremes first, and then halve the way. So you find a good number in a few rounds.",
        "جرّب الطرفين أولًا ثم اقسم المسافة إلى نصفين. هكذا تجد رقمًا جيدًا في بضع جولات.",
        5,
      ),
      ...play(feed(12, 5)),
    ],
    { has: { "main.tscn": ["weight = 30.0"] } },
  ),
  "3-s1": lesson(
    "3-s1",
    [
      say(
        "All rules work, but the game feels dead. A piece of cheese is there, and then it is gone. [silence]",
        "تعمل كل القواعد لكن اللعبة تبدو ميتة. قطعة الجبن موجودة ثم تختفي. [صمت]",
        1,
      ),
      ...play(feed(5, 5)),
      say(
        "Give the ear something. Each piece sounds a little higher than the one before, so you can hear how much you carry.",
        "أعطِ الأذن شيئًا. تصدر كل قطعة صوتًا أعلى قليلًا من التي قبلها، فتسمع كم تحمل.",
        2,
      ),
      ...script("main.gd"),
      ...popping[0],
      say(
        "And something for the eye: the cheese grows and fades, in a fifth of a second.",
        "وشيئًا للعين: يكبر الجبن ويتلاشى خلال خُمس ثانية.",
        3,
      ),
      ...popping[1],
      say(
        "Bad news needs an answer, too. The whole room turns red for a moment, with a deep sound.",
        "الأخبار السيئة تحتاج إلى رد أيضًا. تحمرّ الغرفة كلها للحظة مع صوت عميق.",
        4,
      ),
      ...pop[1],
      say(
        "Play it with closed eyes for a moment. [rising tones] You still know what happens.",
        "العبها وعيناك مغمضتان للحظة. [نغمات صاعدة] ما زلت تعرف ما يحدث.",
        5,
      ),
      ...play(feed(6, 3), hold("Up", 0.9), feed(4, 3)),
    ],
    { files: ["main.gd"], sound: true },
  ),
  "3-s2": lesson(
    "3-s2",
    [
      say(
        "The cat is clever now. When it sees the mouse, it jumps. Play it, and feel how angry you get.",
        "أصبحت القطة ذكية. عندما ترى الفأر تقفز. العب ولاحظ كم تغضب.",
        1,
      ),
      ...play(feed(8, 3)),
      say(
        "You had no chance. The jump takes 0.2 seconds, and people need about that long only to notice it.",
        "لم تكن لديك فرصة. تستغرق القفزة 0.2 ثانية، ويحتاج الناس إلى هذا الوقت تقريبًا لمجرد ملاحظتها.",
        2,
      ),
      ...script("cat.gd"),
      lineOf("3-s2", "cat.gd", "func jump", "look_at", "The jump"),
      say(
        "So the cat has to say what it will do. Show a sign, wait for half a second, and only then jump.",
        "لذلك يجب أن تُظهر القطة ما ستفعله. اعرض إشارة وانتظر نصف ثانية ثم اقفز.",
        3,
      ),
      ...changes("3-s2", "cat.gd")[0],
      say(
        "It jumps to the place where the mouse was when it saw it. Who moves away in time is safe.",
        "تقفز إلى المكان الذي كان فيه الفأر لحظة رؤيته. من يبتعد في الوقت المناسب ينجو.",
        4,
      ),
      lineOf(
        "3-s2",
        "cat.gd",
        'tween_property(self, "position"',
        'tween_property(self, "position"',
        "The old place",
      ),
      say(
        "The cat is as fast as before. But now, a mistake is your own, and you want to try again.",
        "القطة سريعة كما كانت. لكن الخطأ أصبح خطأك أنت، وتريد المحاولة من جديد.",
        5,
      ),
      ...play(feed(13, 3, 1)),
    ],
    { files: ["cat.gd"], sound: true },
  ),
  "4-s1": lesson(
    "4-s1",
    [
      say(
        "Something is unfair here. The cat catches you, although it did not touch you. And you run over cheese without getting it.",
        "هناك شيء غير عادل هنا. تمسك بك القطة مع أنها لم تلمسك، وتمر فوق الجبن دون أن تحصل عليه.",
        1,
      ),
      ...play(hold("Right", 1.9), hold("Up", 0.5), feed(5, 3)),
      say(
        "Make the invisible visible: in the menu Debug, switch on Visible Collision Shapes.",
        "اجعل غير المرئي مرئيًا: فعّل Visible Collision Shapes في قائمة Debug.",
        2,
      ),
      ["click", { menubar: "Debug" }, "Debug"],
      ["menu", "Visible Collision Shapes"],
      ...play(feed(4, 3)),
      say(
        "The circle of the cat is much larger than its picture. Open the cat, and make the radius a little smaller than the body: 34.",
        "دائرة القطة أكبر بكثير من صورتها. افتح القطة واجعل نصف القطر أصغر قليلًا من الجسم: 34.",
        3,
      ),
      ["double", { item: "cat.tscn" }],
      ["wait", 0.9],
      ["click", { item: "Shape" }],
      ["wait", 0.5],
      ["click", { prop: "shape", part: [0.65, 0.5] }],
      ["wait", 0.6],
      ...number("radius", 34, 0, "Radius"),
      ["key", "Ctrl+S"],
      ["wait", 0.4],
      say(
        "With good things, do the opposite. The circle of the cheese may be larger than its picture: 30.",
        "مع الأشياء الجيدة افعل العكس. يمكن أن تكون دائرة الجبن أكبر من صورتها: 30.",
        4,
      ),
      ["double", { item: "cheese.tscn" }],
      ["wait", 0.9],
      ["click", { item: "Shape" }],
      ["wait", 0.5],
      ["click", { prop: "shape", part: [0.65, 0.5] }],
      ["wait", 0.6],
      ...number("radius", 30, 0),
      ["key", "Ctrl+S"],
      ["wait", 0.4],
      say(
        "In doubt, decide for the player. Nobody will ever complain about that.",
        "عند الشك احكم لصالح اللاعب. لن يشتكي أحد من ذلك أبدًا.",
        5,
      ),
      ["click", { tab: "main" }],
      ["wait", 0.6],
      ...play(feed(10, 3, 1)),
    ],
    {
      has: {
        "cat.tscn": ["radius = 34.0"],
        "cheese.tscn": ["radius = 30.0"],
      },
    },
  ),
  "4-s2": lesson(
    "4-s2",
    [
      say(
        "Chance keeps a game fresh. Here, each piece of cheese gets a random place. Run it some times.",
        "العشوائية تبقي اللعبة متجددة. تحصل كل قطعة جبن هنا على مكان عشوائي. شغّلها عدة مرات.",
        1,
      ),
      ...run,
      ["wait", 0.8],
      ["game", "hold", ["R"], 0.1],
      ["wait", 1.2],
      ["game", "hold", ["R"], 0.1],
      ["wait", 1.2],
      ["game", "hold", ["R"], 0.1],
      ["wait", 1],
      ["read"],
      ...stop,
      say(
        "Sometimes all lie beside the hole, and sometimes two lie on top of each other. That is luck, and not a game.",
        "أحيانًا تكون كلها بجانب الفتحة وأحيانًا تكون اثنتان فوق بعضهما. هذا حظ وليس لعبة.",
        2,
      ),
      ...script("main.gd"),
      lineWith(
        c.projects["4-s2"].start["main.gd"],
        "randf_range",
        "randf_range",
        "Pure chance",
      ),
      say(
        "Better: write down nine good places by hand. All of them are possible, and each one is a bit of work.",
        "الأفضل: اكتب تسعة أماكن جيدة بنفسك. كلها ممكنة وكل واحد يتطلب بعض الجهد.",
        3,
      ),
      ...places[0],
      say(
        "Shuffle the list like a deck of cards, and give each piece the next one. No place comes twice.",
        "اخلط القائمة كأوراق اللعب وأعطِ كل قطعة المكان التالي. لا يتكرر أي مكان.",
        4,
      ),
      ...places[1],
      ...places[2],
      say(
        "Five of nine places: 126 different rounds, and none of them is unfair.",
        "خمسة من تسعة أماكن: 126 جولة مختلفة ولا توجد واحدة غير عادلة.",
        5,
      ),
      ...run,
      ["wait", 0.8],
      ["game", "hold", ["R"], 0.1],
      ["wait", 1.2],
      ["game", "hold", ["R"], 0.1],
      feed(8, 3, 1),
      ["read"],
      ...stop,
    ],
    { files: ["main.gd"] },
  ),
  "5-s1": lesson(
    "5-s1",
    [
      say(
        "Is the game too hard? You cannot say, because you have played it a hundred times. So let it measure.",
        "هل اللعبة صعبة جدًا؟ لا يمكنك الحكم لأنك لعبتها مئة مرة. لذلك دعها تقيس.",
        1,
      ),
      ...script("main.gd"),
      ...counted[0],
      say(
        "Two values are enough: how often somebody was caught, and how many seconds a round took.",
        "تكفي قيمتان: كم مرة أُمسك باللاعب وكم ثانية استغرقت الجولة.",
        2,
      ),
      ...counted[1],
      ...counted[2],
      say(
        "At the end of a round, print writes them into the panel Output.",
        "في نهاية الجولة تكتبها print في لوحة Output.",
        3,
      ),
      ...counted[3],
      say(
        "Play three rounds, and read the lines. Then let somebody else play three.",
        "العب ثلاث جولات واقرأ الأسطر. ثم دع شخصًا آخر يلعب ثلاثًا.",
        4,
      ),
      ...run,
      feed(17, 3, 1),
      ["game", "hold", ["R"], 0.1],
      feed(17, 3, 1),
      ["read"],
      ...stop,
      ["output", "Every round is one line"],
      say(
        "Decide before you test what is good. For example: a new player gets caught two or three times, and finishes in less than a minute.",
        "قرّر قبل الاختبار ما هو الجيد. مثلًا: يُمسك باللاعب الجديد مرتين أو ثلاثًا وينتهي في أقل من دقيقة.",
        5,
      ),
    ],
    { files: ["main.gd"] },
  ),
  "5-s2": lesson(
    "5-s2",
    [
      say(
        "Players get better. A game that stays the same soon gets boring. Four levels need four speeds of the cat.",
        "يتحسن اللاعبون. اللعبة التي لا تتغير تصبح مملة سريعًا. تحتاج أربع مراحل إلى أربع سرعات للقطة.",
        1,
      ),
      ...script("main.gd"),
      ...levels[0],
      say(
        "Look at the numbers: 90, 160, 110, 220. After a hard level comes an easier one. There, players feel how good they have become.",
        "انظر إلى الأرقام: 90 و 160 و 110 و 220. بعد مرحلة صعبة تأتي أسهل، وفيها يشعر اللاعبون كم تحسنوا.",
        2,
      ),
      lineOf(
        "5-s2",
        "main.gd",
        "const SPEEDS",
        "const SPEEDS",
        "Easy, hard, easier, hardest",
      ),
      say(
        "static keeps the points and the level when the scene starts again.",
        "تحتفظ static بالنقاط والمرحلة عند إعادة تشغيل المشهد.",
        3,
      ),
      ...levels[1],
      ...levels[2],
      ...levels[3],
      say(
        "At the end of a round, go to the next level. After the last one, show the result.",
        "في نهاية الجولة انتقل إلى المرحلة التالية. وبعد الأخيرة اعرض النتيجة.",
        4,
      ),
      ...next.flat(),
      ...levels[5],
      say(
        "Now you can change the whole curve in one line. Play, look at the numbers, and change it again.",
        "يمكنك الآن تغيير المنحنى كله في سطر واحد. العب وانظر إلى الأرقام ثم غيّره من جديد.",
        5,
      ),
      ...play(feed(26, 3, 1)),
    ],
    { files: ["main.gd"] },
  ),
  "6-s1": lesson(
    "6-s1",
    [
      say(
        "Here, a long text explains everything. Be honest: did you read it?",
        "هنا يشرح نص طويل كل شيء. كن صادقًا: هل قرأته؟",
        1,
      ),
      ...play(["wait", 1], feed(3, 3)),
      say(
        "Delete the text. A good first level explains the game without words.",
        "احذف النص. المرحلة الأولى الجيدة تشرح اللعبة من دون كلمات.",
        2,
      ),
      ["click", { item: "Help" }, "Help"],
      ["key", "Delete"],
      ["wait", 0.8],
      ["click", { text: "Delete", cls: "Button" }],
      ["wait", 0.8],
      say(
        "Lay the cheese in a line that begins at the mouse. Who follows it learns to walk and to collect.",
        "ضع الجبن في خط يبدأ عند الفأر. من يتبعه يتعلم المشي والجمع.",
        3,
      ),
      ...script("main.gd"),
      ...teach[0],
      say(
        "Only in the first level: use this line, and take the cat away. So there is only one new thing at a time.",
        "في المرحلة الأولى فقط: استخدم هذا الخط وأزل القطة. هكذا يوجد شيء جديد واحد في كل مرة.",
        4,
      ),
      ...teach[1],
      say(
        "The mouse gets slower with each piece, and only the hole is left. Players find out both by themselves. Then the cat comes.",
        "يصبح الفأر أبطأ مع كل قطعة ولا تبقى إلا الفتحة. يكتشف اللاعبون الأمرين بأنفسهم. ثم تأتي القطة.",
        5,
      ),
      ...play(feed(20, 5, 1)),
    ],
    { files: ["main.gd"] },
  ),
  "6-s2": lesson(
    "6-s2",
    [
      say(
        "New players collect all cheese, and then stand there. The hole looks like a stain on the floor.",
        "يجمع اللاعبون الجدد كل الجبن ثم يقفون حائرين. تبدو الفتحة كبقعة على الأرض.",
        1,
      ),
      ...play(feed(5, 5)),
      say(
        "The eye goes to what is bright, and to what moves. So make the room darker first: change Modulate of the node Room.",
        "تتجه العين إلى ما هو ساطع وما يتحرك. لذلك اجعل الغرفة أغمق أولًا: غيّر Modulate للعقدة Room.",
        2,
      ),
      ["click", { item: "Room" }],
      ["wait", 0.5],
      ["unfold", "Visibility", "modulate"],
      ...color("modulate", "9e9eb3", "Modulate"),
      say(
        "Show the ring around the hole only when the mouse carries something. It appears exactly when it is needed.",
        "أظهر الحلقة حول الفتحة فقط عندما يحمل الفأر شيئًا. تظهر في اللحظة التي نحتاج إليها.",
        3,
      ),
      ...script("main.gd"),
      ...lead[2],
      say(
        "And let it breathe, without an end: larger and smaller, in 0.8 seconds.",
        "ودعها تنبض بلا نهاية: أكبر ثم أصغر خلال 0.8 ثانية.",
        4,
      ),
      ...lead[0],
      ...lead[1],
      say(
        "No arrow and no text, and still everybody knows the way home.",
        "من دون سهم أو نص ومع ذلك يعرف الجميع طريق العودة.",
        5,
      ),
      ...play(feed(12, 5)),
    ],
    {
      files: ["main.gd"],
      has: { "main.tscn": ["modulate = Color(0.6"] },
    },
  ),
  "7-s1": lesson(
    "7-s1",
    [
      say(
        "The cat hunts all the time. That is like a song with only loud notes. After a while, you do not feel it any more.",
        "تصطاد القطة طوال الوقت. هذا يشبه أغنية كل نغماتها عالية. بعد فترة لا تشعر بها.",
        1,
      ),
      ...script("cat.gd"),
      say(
        "Give it a rhythm with two numbers: how long it is awake, and how long it sleeps.",
        "أعطها إيقاعًا برقمين: كم تبقى مستيقظة وكم تنام.",
        2,
      ),
      ...sleep[0],
      say(
        "fmod goes from 0 to the length of the whole round, again and again. After the awake part, the cat sleeps.",
        "تنتقل fmod من الصفر إلى طول الدورة كاملة مرارًا. بعد وقت الاستيقاظ تنام القطة.",
        3,
      ),
      ...sleep[1],
      say(
        "Save the script, select the cat in the main scene, and set Asleep to 3.",
        "احفظ السكربت وحدد القطة في المشهد الرئيسي واضبط Asleep على 3.",
        4,
      ),
      ["key", "Ctrl+S"],
      ["wait", 0.5],
      ...back,
      ["click", { item: "Cat" }],
      ["wait", 0.6],
      ...number("asleep", 3, 0, "Asleep"),
      say(
        "Now there are moments to breathe, and moments to hurry. Good players wait for the right one.",
        "توجد الآن لحظات للراحة ولحظات للإسراع. ينتظر اللاعبون الجيدون اللحظة المناسبة.",
        5,
      ),
      ...play(feed(12, 5, 1), feed(13, 3, 1)),
    ],
    { files: ["cat.gd"], has: { "main.tscn": ["asleep = 3.0"] } },
  ),
  "7-s2": lesson(
    "7-s2",
    [
      say(
        "Before the second level, the player may choose. Look at both offers. Which one would you take?",
        "قبل المرحلة الثانية يستطيع اللاعب الاختيار. انظر إلى العرضين. أيهما تختار؟",
        1,
      ),
      ...run,
      ["wait", 1.5],
      tap("Choice/Soft"),
      feed(5, 3, 1),
      ["read"],
      ...stop,
      say(
        "Super paws are faster, and also quieter. Nobody ever takes the other one. This only looks like a choice.",
        "الأقدام الخارقة أسرع وأهدأ أيضًا. لا أحد يختار الأخرى. هذا يبدو اختيارًا فقط.",
        2,
      ),
      ...script("main.gd"),
      ["line", 26, 27, "50 and 0, 80 and 80"],
      say(
        "Take the speed away. Now one is good for running, and the other one for sneaking.",
        "أزل السرعة. الآن يصلح أحدهما للركض والآخر للتسلل.",
        3,
      ),
      ...choice[1],
      ...choice[0],
      ["key", "Ctrl+S"],
      ...back,
      say(
        "The words have to tell the truth, too. Change the text of the button.",
        "يجب أن تقول الكلمات الحقيقة أيضًا. غيّر نص الزر.",
        4,
      ),
      ["click", { item: "Soft" }],
      ["wait", 0.5],
      ["click", { prop: "text", child: "TextEdit" }, "Text"],
      ["key", "Ctrl+A"],
      ["type", "Soft paws"],
      ["key", "Enter"],
      ["type", "the cat sees less"],
      ["wait", 0.5],
      ["click", { item: "Main" }],
      say(
        "Ask ten people. If about half of them take each one, and all have a reason, it is a real choice.",
        "اسأل عشرة أشخاص. إذا اختار نحو النصف كل خيار ولكل منهم سبب فهذا اختيار حقيقي.",
        5,
      ),
      ...run,
      feed(12, 5, 1),
      ["wait", 1.2],
      tap("Choice/Soft"),
      feed(9, 3, 1),
      ["read"],
      ...stop,
    ],
    {
      files: ["main.gd"],
      has: { "main.tscn": ["Soft paws\nthe cat sees less"] },
    },
  ),
  "8-s1": lesson(
    "8-s1",
    [
      say(
        "Who has finished the game needs a reason to play it again. Medals give one: 45 points for gold, 30 for silver.",
        "من أنهى اللعبة يحتاج إلى سبب للعبها من جديد. الميداليات تعطي سببًا: 45 نقطة للذهب و 30 للفضة.",
        1,
      ),
      ...script("main.gd"),
      ...best[2],
      say(
        "Remember the best result in a file, so that it is still there tomorrow.",
        "احفظ أفضل نتيجة في ملف كي تبقى موجودة غدًا.",
        2,
      ),
      ...best[0],
      say(
        "At the end, load it, show the medal and the best result, and save when this one is better.",
        "في النهاية حمّلها واعرض الميدالية وأفضل نتيجة واحفظ إذا كانت هذه أفضل.",
        3,
      ),
      ...best[1],
      say(
        "Bronze is for everybody who arrives. Gold needs courage: carry more than three pieces when it is safe.",
        "البرونز لكل من يصل. والذهب يحتاج إلى شجاعة: احمل أكثر من ثلاث قطع عندما يكون ذلك آمنًا.",
        4,
      ),
      lineOf("8-s1", "main.gd", "func medal", "bronze", "Three goals"),
      say(
        "Play all four levels. The next medal is always a little out of reach, and that pulls people back.",
        "العب المراحل الأربع كلها. الميدالية التالية بعيدة قليلًا دائمًا وهذا ما يعيد الناس.",
        5,
      ),
      ...run,
      feed(12.5, 5, 1),
      ["wait", 0.8],
      tap("Choice/Soft"),
      feed(75, 3, 1),
      ["wait", 1],
      ["read"],
      ...stop,
    ],
    { files: ["main.gd"] },
  ),
  "8-s2": lesson(
    "8-s2",
    [
      say(
        "The last step is the frame around the game. It has a name, Cheese Run, and it waits until the player is ready.",
        "الخطوة الأخيرة هي إطار اللعبة. لها اسم هو Cheese Run وتنتظر حتى يستعد اللاعب.",
        1,
      ),
      ...script("main.gd"),
      ...whole[0],
      ...whole[2],
      say(
        "The button Play starts it. The title is shown only once, and not after every round.",
        "يبدأ الزر Play اللعبة. يظهر العنوان مرة واحدة فقط وليس بعد كل جولة.",
        2,
      ),
      ...whole[1],
      say(
        "At the end, a card shows the result. And the way back into the game is one single key.",
        "في النهاية تعرض بطاقة النتيجة. وطريق العودة إلى اللعبة مفتاح واحد فقط.",
        3,
      ),
      ...whole[3],
      say(
        "Now play all of it, like somebody who has never seen it.",
        "العب الآن اللعبة كاملة كشخص لم يرها من قبل.",
        4,
      ),
      ...run,
      ["wait", 0.8],
      tap("Title/Go"),
      feed(12.5, 5, 1),
      ["wait", 0.8],
      tap("Choice/Fast"),
      feed(46, 3, 1),
      say(
        "A goal, a danger, a question, a warning, a curve and a choice. You can find all of them in every good game.",
        "هدف وخطر وسؤال وتحذير ومنحنى واختيار. ستجدها كلها في كل لعبة جيدة.",
        5,
      ),
      ["wait", 1],
      hold("R", 0.1),
      ["read"],
      ...stop,
    ],
    { files: ["main.gd"], sound: true },
  ),
};
