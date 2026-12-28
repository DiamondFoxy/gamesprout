// The videos of the course Level Design 101, by lesson and task. A small program plays the
// levels, with the step `runner`: how long, how many frames it may be late, and columns in
// which it jumps anyway.
import * as c from "../../../learning-content/level-design.mjs";
import { color, lineWith, pieces, run, say, stop } from "../moves.mjs";

const toggle = [
  ["click", { tip: "Toggle distraction-free mode" }],
  ["wait", 0.5],
];
/** Opens the level in the whole window. */
const script = [["double", { item: "level.gd" }], ["wait", 0.9], ...toggle];
const back = [...toggle, ["click", { tab: "2D" }], ["wait", 0.5]];
const hold = (keys, seconds) => ["game", "hold", [keys].flat(), seconds];
const runner = (seconds, ...more) => ["game", "runner", seconds, ...more];
/** Shows the whole level, and goes back to the hero. */
const whole = (seconds = 2.5) => [
  hold("M", 0.1),
  ["wait", seconds],
  hold("M", 0.1),
  ["wait", 0.3],
];
const play = (...moves) => [...run, ...moves, ["read"], ...stop];
/** The rows of a map are long, so they are typed faster than code. */
const keep = (task, order) =>
  pieces(
    c.projects[task].start["level.gd"],
    c.projects[task].end["level.gd"],
    order,
  ).map((part) =>
    part.map((op) =>
      op[0] === "code" && /[.#]{8}/.test(op[1]) ? ["quick", op[1]] : op,
    ),
  );
const lineOf = (task, when, ...marks) =>
  lineWith(c.projects[task][when]["level.gd"], ...marks);
const open = [
  ["scene", "main.tscn"],
  ["wait", 1],
  ["click", { tab: "2D" }],
  ["wait", 0.6],
];
const lesson = (task, steps, more = {}) => ({
  renderer: c.renderer(),
  place: [480, 480, 960, 540],
  files: c.filesOf(task),
  before: open,
  steps,
  makes: { "level.gd": c.projects[task].end["level.gd"] },
  ...more,
});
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
const measured = keep("1-s2", [2, 0, 1]);
const heat = keep("7-s1");
const marking = split(heat[1], "func _on_fell", "func _draw");

export default {
  "1-s1": lesson("1-s1", [
    say(
      "This level is a flat line from the start to the goal. You reach it in four seconds, and remember nothing.",
      "هذه المرحلة خط مستوٍ من البداية إلى الهدف. تصل إليه في أربع ثوانٍ ولا تتذكر شيئًا.",
      1,
    ),
    ...play(runner(8)),
    say(
      "The level is a drawing made of letters. A hash is ground, a point is air, S is the start, and G is the goal.",
      "المرحلة رسم من الحروف. الرمز # أرض والنقطة هواء و S البداية و G الهدف.",
      2,
    ),
    ...script,
    lineOf("1-s1", "start", "# S start", "# T tower", "The letters"),
    say(
      "Draw a gap, two steps, and some coins. Do not think about pictures now. Gray blocks are changed in seconds.",
      "ارسم فجوة ودرجتين وبعض العملات. لا تفكر في الصور الآن. تتغير الكتل الرمادية في ثوانٍ.",
      3,
    ),
    ...keep("1-s1")[0],
    say(
      "Run it. Now your hands have something to do.",
      "شغّلها. الآن لدى يديك ما تفعله.",
      4,
    ),
    ...run,
    runner(8),
    ["wait", 0.5],
    say(
      "With the key M, you see the whole level. Is there something new to do every few steps?",
      "باستخدام المفتاح M ترى المرحلة كلها. هل يوجد شيء جديد كل بضع خطوات؟",
      5,
    ),
    ...whole(3),
    ["read"],
    ...stop,
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "Nobody can finish this level. The gap is too wide, and the wall is too high.",
      "لا أحد يستطيع إنهاء هذه المرحلة. الفجوة واسعة جدًا والجدار عالٍ جدًا.",
      1,
    ),
    ...play(runner(5)),
    say(
      "Do not guess how far the hero jumps. Speed, jump and gravity tell it, so let Godot work it out.",
      "لا تخمّن مدى قفزة البطل. السرعة والقفز والجاذبية تحدد ذلك، فدع Godot يحسبها.",
      2,
    ),
    ...script,
    ...measured[2],
    say(
      "Run it, and read the panel Output: two and a half blocks up, and four blocks far.",
      "شغّلها واقرأ لوحة Output: كتلتان ونصف إلى الأعلى وأربع كتل إلى الأمام.",
      3,
    ),
    ...play(["wait", 1]),
    ["output", "The two numbers"],
    say(
      "That is only possible with a perfect jump. Take about three quarters: three blocks far, and two blocks up.",
      "هذا ممكن فقط بقفزة مثالية. خذ نحو ثلاثة أرباعها: ثلاث كتل إلى الأمام وكتلتان إلى الأعلى.",
      4,
    ),
    ...measured[0],
    ...measured[1],
    say(
      "Now it can be done, and still it feels like a real jump. Write both numbers on a piece of paper beside your screen.",
      "الآن يمكن إنهاؤها وما زالت القفزة تبدو حقيقية. اكتب الرقمين على ورقة بجانب شاشتك.",
      5,
    ),
    ...play(runner(9)),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "Nearly everybody walks down here, because down is easy. After a long way, there is only a wall.",
      "ينزل الجميع تقريبًا هنا لأن النزول سهل. وبعد طريق طويل لا يوجد إلا جدار.",
      1,
    ),
    ...play(runner(6)),
    say(
      "The right way goes over the platform. But nothing says so. Look at it from above.",
      "الطريق الصحيح يمر فوق المنصة. لكن لا شيء يقول ذلك. انظر إليها من الأعلى.",
      2,
    ),
    ...run,
    ...whole(3),
    ["read"],
    ...stop,
    say(
      "Put coins on the way, like crumbs, and a tower that can be seen from the start. People walk to what stands out.",
      "ضع عملات على الطريق كفتات الخبز وبرجًا يُرى من البداية. يتجه الناس إلى ما يبرز.",
      3,
    ),
    ...script,
    ...keep("2-s1")[0],
    say(
      "Run it. The first coin already hangs over the edge, and it says: jump here.",
      "شغّلها. أول عملة معلقة فوق الحافة وتقول: اقفز هنا.",
      4,
    ),
    ...play(runner(9, 0, [9])),
    say(
      "The way below may stay. But a dead end needs a present, or people feel fooled.",
      "يمكن أن يبقى الطريق السفلي. لكن الطريق المسدود يحتاج إلى هدية وإلا شعر الناس بالخداع.",
      5,
    ),
    lineOf(
      "2-s1",
      "end",
      ".........o....#",
      ".........o....#",
      "The first coin",
    ),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "Who just walks over this edge lands in the spikes. Nothing tells you that you have to jump, and how far.",
      "من يمشي فوق هذه الحافة فقط يسقط على الأشواك. لا شيء يخبرك بأن عليك القفز وإلى أي مدى.",
      1,
    ),
    ...play(hold("Right", 2.4), ["wait", 0.5]),
    say(
      "Coins can draw a jump into the air. The first one hangs where the jump begins, and the last one where it ends.",
      "تستطيع العملات رسم القفزة في الهواء. الأولى حيث تبدأ القفزة والأخيرة حيث تنتهي.",
      2,
    ),
    ...script,
    ...keep("2-s2")[0],
    ...keep("2-s2")[1],
    say(
      "The second arc is flatter and shorter. So the player learns two different jumps, without a word.",
      "القوس الثاني أكثر تسطحًا وأقصر. هكذا يتعلم اللاعب قفزتين مختلفتين من دون كلمة.",
      3,
    ),
    ...keep("2-s2")[2],
    say(
      "Run it. Look at the coins, and not at the ground.",
      "شغّلها. انظر إلى العملات لا إلى الأرض.",
      4,
    ),
    ...play(runner(8)),
    say(
      "Do not let the line of coins lie. If it leads into danger only once, nobody will follow it again.",
      "لا تدع خط العملات يكذب. إذا قاد إلى الخطر مرة واحدة فلن يتبعه أحد بعدها.",
      5,
    ),
    lineOf("2-s2", "end", "S..........o", "S..........o", "The arc"),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "Here, spikes lie everywhere. It is hard, but it has no thought behind it.",
      "الأشواك هنا في كل مكان. المرحلة صعبة لكن لا فكرة وراءها.",
      1,
    ),
    ...play(runner(5)),
    say(
      "Good levels have one idea, and tell it in four steps. First show it, where nothing bad can happen: one spike, and much room.",
      "للمراحل الجيدة فكرة واحدة تُروى بأربع خطوات. أولًا أظهرها حيث لا يحدث شيء سيئ: شوكة واحدة ومساحة كبيرة.",
      2,
    ),
    ...script,
    ...keep("3-s1").flat(),
    say(
      "Second, make it a little harder: two in a row, two times. Third, change it: too many to jump over, but there is a platform.",
      "ثانيًا اجعلها أصعب قليلًا: اثنتان متتاليتان مرتين. ثالثًا غيّرها: أكثر مما يمكن القفز فوقه لكن توجد منصة.",
      3,
    ),
    lineOf("3-s1", "end", "S.....^", "S.....^", "Show, repeat, change, finish"),
    say(
      "And at last, a small exam that needs all of it.",
      "وأخيرًا اختبار صغير يحتاج إلى كل ذلك.",
      4,
    ),
    ...play(runner(15)),
    say(
      "Look at it once more as a whole. You can see the four parts, and the quiet place before the last one.",
      "انظر إليها مرة أخرى كاملة. يمكنك رؤية الأجزاء الأربعة والمكان الهادئ قبل الأخير.",
      5,
    ),
    ...run,
    ...whole(3),
    ["read"],
    ...stop,
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "Two platforms over two gaps. Everybody has seen this a hundred times.",
      "منصتان فوق فجوتين. رأى الجميع هذا مئة مرة.",
      1,
    ),
    ...run,
    ...whole(2.5),
    ["read"],
    ...stop,
    say(
      "The second idea is a platform that moves. First it moves over safe ground, with two coins. Falling costs nothing here.",
      "الفكرة الثانية منصة متحركة. تتحرك أولًا فوق أرض آمنة مع عملتين. لا يكلّف السقوط شيئًا هنا.",
      2,
    ),
    ...script,
    ...keep("3-s2")[0],
    say(
      "Then over a gap. And in the end together with the first idea: spikes.",
      "ثم فوق فجوة. وفي النهاية مع الفكرة الأولى: الأشواك.",
      3,
    ),
    ...keep("3-s2")[1],
    say(
      "Run it. You wait, you ride, and you jump. The same few parts feel new again.",
      "شغّلها. تنتظر وتركب وتقفز. تبدو الأجزاء القليلة نفسها جديدة من جديد.",
      4,
    ),
    ...play(runner(20)),
    say(
      "Three ideas are enough for a whole level. When you want a fourth one, begin a new level.",
      "تكفي ثلاث أفكار لمرحلة كاملة. عندما تريد فكرة رابعة ابدأ مرحلة جديدة.",
      5,
    ),
    lineOf(
      "3-s2",
      "end",
      "...M....######",
      "...M....######",
      "A gap, and then spikes",
    ),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "Jump after jump after jump. Watch your shoulders while you play: they go up, and stay there.",
      "قفزة بعد قفزة بعد قفزة. راقب كتفيك أثناء اللعب: يرتفعان ويبقيان كذلك.",
      1,
    ),
    ...play(runner(15)),
    say(
      "After about five hard jumps, people need a place where nothing happens. Make the ground in the middle wide: nine blocks.",
      "بعد نحو خمس قفزات صعبة يحتاج الناس إلى مكان لا يحدث فيه شيء. وسّع الأرض في الوسط: تسع كتل.",
      2,
    ),
    ...script,
    ...keep("4-s1").flat(),
    say(
      "Three coins make it friendly. They are a reward for what you have done, and not a new task.",
      "ثلاث عملات تجعله وديًا. إنها مكافأة على ما أنجزته وليست مهمة جديدة.",
      3,
    ),
    lineOf("4-s1", "end", "ooo", "ooo", "A quiet place"),
    say(
      "Run it. In the middle, you breathe out, and look at what comes next.",
      "شغّلها. في الوسط تتنفس وتنظر إلى ما سيأتي.",
      4,
    ),
    ...run,
    runner(16),
    say(
      "From above, it looks like a rhythm: hard, quiet, hard, and the goal.",
      "من الأعلى تبدو كإيقاع: صعب ثم هادئ ثم صعب ثم الهدف.",
      5,
    ),
    ...whole(3),
    ["read"],
    ...stop,
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "One mistake near the end, and everything begins again. The second time, the first half is no fun, only work.",
      "خطأ واحد قرب النهاية ويبدأ كل شيء من جديد. في المرة الثانية لا يكون النصف الأول ممتعًا بل عملًا فقط.",
      1,
    ),
    ...play(runner(9), hold("Right", 1.6), ["wait", 1]),
    say(
      "A checkpoint is a promise: this part is done. Its best place is the quiet one, before the next hard part.",
      "نقطة الحفظ وعد: هذا الجزء انتهى. أفضل مكان لها هو المكان الهادئ قبل الجزء الصعب التالي.",
      2,
    ),
    ...script,
    ...keep("4-s2").flat(),
    say(
      "Not directly at an edge, or people fall down again at once. And another one shortly before the goal.",
      "ليس عند الحافة مباشرة وإلا سقط الناس من جديد فورًا. وواحدة أخرى قبل الهدف بقليل.",
      3,
    ),
    lineOf(
      "4-s2",
      "end",
      ".C..............",
      ".C..............",
      "Two checkpoints",
    ),
    say(
      "Run it, and fall after the flag. Now you go on from there.",
      "شغّلها واسقط بعد العلم. الآن تكمل من هناك.",
      4,
    ),
    ...play(runner(7.4), hold("Right", 1.8), ["wait", 0.6], runner(9)),
    say(
      "Count the seconds from a mistake back to the same place. Ten are fine. Thirty are too many.",
      "عُدّ الثواني من الخطأ حتى العودة إلى المكان نفسه. عشر ثوانٍ جيدة وثلاثون كثيرة.",
      5,
    ),
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "This large block is just in the way. Everybody walks below it, and nobody looks up.",
      "هذه الكتلة الكبيرة تعترض الطريق فقط. يمشي الجميع تحتها ولا ينظر أحد إلى الأعلى.",
      1,
    ),
    ...play(runner(8)),
    say(
      "Make it hollow, and hide five coins inside. A question mark is a wall that you can walk through.",
      "اجعلها مجوفة وأخفِ خمس عملات داخلها. علامة الاستفهام جدار يمكن المرور عبره.",
      2,
    ),
    ...script,
    ...keep("5-s1")[0],
    ...keep("5-s1")[1],
    say(
      "A secret needs a hint. The platform asks: why am I here? And one coin hangs exactly in front of the wall.",
      "يحتاج السر إلى تلميح. تسأل المنصة: لماذا أنا هنا؟ وتوجد عملة أمام الجدار تمامًا.",
      3,
    ),
    lineOf("5-s1", "end", "o.??", "o.??", "The hint"),
    say(
      "Run it. When the wall fades, players feel clever, and not lucky.",
      "شغّلها. عندما يتلاشى الجدار يشعر اللاعبون بالذكاء لا بالحظ.",
      4,
    ),
    ...play(runner(5, 0, [5, 8]), hold("Left", 2.4), runner(6)),
    say(
      "Never hide something that is needed for the goal. A secret is a present, and presents are not a duty.",
      "لا تُخفِ أبدًا شيئًا ضروريًا للوصول إلى الهدف. السر هدية والهدايا ليست واجبًا.",
      5,
    ),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "The way leads over the roof, and then comes a hard part. Who falls there has to climb over the roof again, every time.",
      "يمر الطريق فوق السطح ثم يأتي جزء صعب. من يسقط هناك عليه تسلق السطح من جديد كل مرة.",
      1,
    ),
    ...play(runner(5.2, 0, [3, 6, 9]), hold("Right", 1.6), ["wait", 1]),
    say(
      "Below the roof is a tunnel, closed by a wall. Make a door of it, and put a switch on the other side.",
      "يوجد نفق تحت السطح يغلقه جدار. اجعله بابًا وضع مفتاحًا على الجانب الآخر.",
      2,
    ),
    ...script,
    ...keep("5-s2").flat(),
    say(
      "So you see the door first, and wonder. Later, you open it from behind, and suddenly the level is a circle.",
      "هكذا ترى الباب أولًا وتتساءل. لاحقًا تفتحه من الخلف فتصبح المرحلة دائرة فجأة.",
      3,
    ),
    lineOf("5-s2", "end", "S.........D", "S.........D", "Door and switch"),
    say(
      "Run it, and fall after the switch. The way back takes only a moment now.",
      "شغّلها واسقط بعد المفتاح. لم يعد الرجوع يستغرق إلا لحظة.",
      4,
    ),
    ...play(
      runner(5.6, 0, [3, 6, 9]),
      hold("Right", 1.4),
      ["wait", 0.5],
      runner(9),
    ),
    say(
      "A shortcut does the same as a checkpoint, but the player has built it. That feels much better.",
      "يفعل الاختصار ما تفعله نقطة الحفظ لكن اللاعب صنعه بنفسه. هذا شعور أفضل بكثير.",
      5,
    ),
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "Five slimes in a row. After the second one, you only jump without thinking.",
      "خمسة كائنات لزجة في صف. بعد الثاني تقفز فقط دون تفكير.",
      1,
    ),
    ...play(runner(9)),
    say(
      "Each enemy needs a job. The first one is alone, on open ground. Its job is to show how it moves.",
      "يحتاج كل عدو إلى وظيفة. الأول وحده على أرض مفتوحة. وظيفته أن يُظهر كيف يتحرك.",
      2,
    ),
    ...script,
    ...keep("6-s1").flat(),
    say(
      "The second one guards three coins above the way. You can leave it alone, or be brave.",
      "الثاني يحرس ثلاث عملات فوق الطريق. يمكنك تركه أو أن تكون شجاعًا.",
      3,
    ),
    lineOf(
      "6-s1",
      "end",
      "E....................E..E",
      "E....................E..E",
      "Three jobs",
    ),
    say(
      "And the last two close the way together, right before the goal.",
      "والأخيران يغلقان الطريق معًا قبل الهدف مباشرة.",
      4,
    ),
    ...play(runner(5.4), runner(8)),
    say(
      "Three jobs instead of five enemies: teach, tempt, and test. Take one away, and ask what is missing.",
      "ثلاث وظائف بدل خمسة أعداء: التعليم والإغراء والاختبار. أزل واحدًا واسأل ماذا ينقص.",
      5,
    ),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "Three times the same slime on the same ground. So it is three times the same moment.",
      "الكائن نفسه ثلاث مرات على الأرض نفسها. إذن هي اللحظة نفسها ثلاث مرات.",
      1,
    ),
    ...play(runner(9)),
    say(
      "You do not need new enemies. Change the ground. Here, it stands on a small island, and you have to land beside it.",
      "لا تحتاج إلى أعداء جدد. غيّر الأرض. هنا يقف على جزيرة صغيرة وعليك الهبوط بجانبه.",
      2,
    ),
    ...script,
    ...keep("6-s2").flat(),
    say(
      "And here are two at different distances. One jump is not enough, so you have to look for the gap between them.",
      "وهنا اثنان على مسافتين مختلفتين. لا تكفي قفزة واحدة فعليك البحث عن الفراغ بينهما.",
      3,
    ),
    lineOf("6-s2", "end", "E..E", "E..E", "The same enemy"),
    say(
      "Run it. One enemy, three different questions.",
      "شغّلها. عدو واحد وثلاثة أسئلة مختلفة.",
      4,
    ),
    ...play(runner(11)),
    say(
      "Always look at enemy and ground together. On an open field, even a dragon is boring.",
      "انظر دائمًا إلى العدو والأرض معًا. في حقل مفتوح يكون حتى التنين مملًا.",
      5,
    ),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "Where do people fall? Ask them, and they say: everywhere. So let the level remember it.",
      "أين يسقط الناس؟ اسألهم فيقولون: في كل مكان. لذلك دع المرحلة تتذكر.",
      1,
    ),
    ...script,
    ...heat[0],
    say(
      "The signal fell gives the last place where the hero stood. static keeps the list when you press R.",
      "تعطي الإشارة fell آخر مكان وقف فيه البطل. وتحتفظ static بالقائمة عند الضغط على R.",
      2,
    ),
    ...marking[0],
    ...marking[1],
    say(
      "Draw a red circle for each fall. Where many of them overlap, the red gets darker.",
      "ارسم دائرة حمراء لكل سقوط. حيث تتداخل دوائر كثيرة يصبح الأحمر أغمق.",
      3,
    ),
    ...marking[2],
    say(
      "Now play. Here, a small program plays, three times as fast. It jumps a little early or late, like people do.",
      "العب الآن. هنا يلعب برنامج صغير أسرع بثلاث مرات. يقفز مبكرًا أو متأخرًا قليلًا كما يفعل الناس.",
      4,
    ),
    ...run,
    runner(26, 7, [], 1, 3),
    say(
      "Press M. One place is much darker than all others. There, you have to work, and nowhere else.",
      "اضغط M. مكان واحد أغمق بكثير من غيره. هناك يجب أن تعمل ولا مكان آخر.",
      5,
    ),
    ...whole(3.5),
    ["read"],
    ...stop,
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "The dark place is a gap of four blocks. You know this number: it is the longest jump that is possible.",
      "المكان الداكن فجوة من أربع كتل. تعرف هذا الرقم: إنه أطول قفزة ممكنة.",
      1,
    ),
    ...script,
    lineOf(
      "7-s2",
      "start",
      "########...########....####",
      "########...########....####",
      "Two gaps of four",
    ),
    say(
      "Make both gaps three blocks wide, and the island between them two blocks longer. Leave everything else as it is.",
      "اجعل الفجوتين بعرض ثلاث كتل والجزيرة بينهما أطول بكتلتين. واترك كل شيء آخر كما هو.",
      2,
    ),
    ...keep("7-s2")[0],
    say(
      "Test it again, in the same way and for the same time. Otherwise, you cannot compare.",
      "اختبرها من جديد بالطريقة نفسها والوقت نفسه، وإلا فلن تستطيع المقارنة.",
      3,
    ),
    ...run,
    runner(26, 7, [], 1, 3),
    say(
      "Look at the map. The dark place is gone, and the level is as long as before.",
      "انظر إلى الخريطة. اختفى المكان الداكن وبقيت المرحلة طويلة كما كانت.",
      4,
    ),
    ...whole(3),
    ["read"],
    ...stop,
    say(
      "Change one place, and test. Then the next one. That is what level designers do most of the day.",
      "غيّر مكانًا واحدًا واختبر. ثم التالي. هذا ما يفعله مصممو المراحل معظم اليوم.",
      5,
    ),
  ]),
  "8-s1": lesson(
    "8-s1",
    [
      say(
        "The gray level is fun. Only now it gets its clothes. Earlier, every change would have cost pictures, too.",
        "المرحلة الرمادية ممتعة. الآن فقط تحصل على ثيابها. قبل ذلك كان كل تغيير سيكلّف صورًا أيضًا.",
        1,
      ),
      ...play(runner(6)),
      say(
        "One line puts grass and earth on all blocks. The shapes stay exactly the same, so no jump changes.",
        "سطر واحد يضع العشب والتراب على كل الكتل. تبقى الأشكال نفسها تمامًا فلا تتغير أي قفزة.",
        2,
      ),
      ...script,
      ...keep("8-s1")[0],
      ["key", "Ctrl+S"],
      ...back,
      say(
        "Give the sky a friendly blue: select Sky, and change its color.",
        "امنح السماء لونًا أزرق ودودًا: حدد Sky وغيّر لونها.",
        3,
      ),
      ["click", { item: "Sky" }],
      ["wait", 0.5],
      ...color("color", "a8d9f7", "Color"),
      say(
        "Hills belong into the background. Add a Sprite2D below Back, and drag the picture onto it. It is pale, so nobody tries to jump on it.",
        "التلال تنتمي إلى الخلفية. أضف Sprite2D تحت Back واسحب الصورة إليها. إنها باهتة فلا يحاول أحد القفز عليها.",
        4,
      ),
      ["click", { item: "Back" }],
      ["wait", 0.4],
      ...hills(),
      say(
        "Ground is strong and has a clear edge. Background is pale and soft. Then everybody sees at once where to stand.",
        "الأرض قوية اللون ولها حافة واضحة. والخلفية باهتة وناعمة. فيرى الجميع فورًا أين يقفون.",
        5,
      ),
      ...play(runner(12)),
    ],
    {
      has: {
        "main.tscn": [
          'name="Hills" type="Sprite2D" parent="Back"',
          "color = Color(0.6",
        ],
      },
    },
  ),
  "8-s2": lesson("8-s2", [
    say(
      "The level ends like it began, and that is a pity. The end is what people remember.",
      "تنتهي المرحلة كما بدأت، وهذا مؤسف. النهاية هي ما يتذكره الناس.",
      1,
    ),
    ...run,
    ...whole(3),
    ["read"],
    ...stop,
    say(
      "Draw a finale. First a flag and a quiet place, then the platform over spikes, then an enemy on an island.",
      "ارسم خاتمة. أولًا علم ومكان هادئ ثم المنصة فوق الأشواك ثم عدو على جزيرة.",
      2,
    ),
    ...script,
    ...keep("8-s2").flat(),
    say(
      "All of it was there before, one by one. A finale is no new lesson, but an exam.",
      "كل ذلك كان موجودًا من قبل واحدًا تلو الآخر. الخاتمة ليست درسًا جديدًا بل اختبار.",
      3,
    ),
    lineOf("8-s2", "end", "T..G", "T..G", "The tower and the goal"),
    say(
      "And a tower high above. You see it from far away, and climb to it at last.",
      "وبرج عالٍ في الأعلى. تراه من بعيد وتصعد إليه أخيرًا.",
      4,
    ),
    ...run,
    runner(40),
    ["wait", 0.6],
    say(
      "Your first whole level. Show it to somebody, and say nothing.",
      "أول مرحلة كاملة لك. اعرضها على أحد ولا تقل شيئًا.",
      5,
    ),
    ...whole(3),
    ["read"],
    ...stop,
  ]),
};
/** Adds the picture of the hills behind the level. */
function hills() {
  return [
    ["click", { tip: "Add/Create a New Node" }],
    ["type", "Sprite2D"],
    ["wait", 0.6],
    ["click", { text: "Create", cls: "Button" }, "Create"],
    ["wait", 0.5],
    ["key", "F2"],
    ["type", "Hills"],
    ["key", "Enter"],
    ["wait", 0.3],
    ["drag", { item: "hills.svg" }, { prop: "texture" }],
    ["wait", 0.5],
    ["unfold", "Transform", "position"],
    ...["480", "390"].flatMap((value, n) => [
      ["double", { prop: "position", child: "EditorSpinSlider", n }],
      ["key", "Ctrl+A"],
      ["type", value],
      ["key", "Enter"],
      ["wait", 0.3],
    ]),
  ];
}
