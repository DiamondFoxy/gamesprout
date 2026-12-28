// The videos of the course Boss Battle Design, by lesson and task. The step `duel` lets
// the recorder fight: it waits like a person before it moves (see game.gd).
import * as c from "../../../learning-content/boss.mjs";
import { lineWith, pieces, run, say, stop } from "../moves.mjs";

const toggle = [
  ["click", { tip: "Toggle distraction-free mode" }],
  ["wait", 0.5],
];
/** Opens a script in the whole window. */
const script = (name) => [["double", { item: name }], ["wait", 0.9], ...toggle];
/** Opens one more script, when one is open in the whole window already. */
const other = (name) => [
  ["key", "Ctrl+S"],
  ...toggle,
  ["double", { item: name }],
  ["wait", 0.9],
  ...toggle,
];
const press = (key, after = 0.6) => [
  ["game", "hold", [key], 0.05],
  ["wait", after],
];
const presses = (key, count, after = 0.6) =>
  Array.from({ length: count }, () => press(key, after)).flat();
/** Fights for some seconds. */
const duel = (seconds, how = {}) => ["game", "duel", seconds, how];
const hold = (key, seconds) => ["game", "hold", [key], seconds];
const play = (...moves) => [
  ...run,
  ...moves.flatMap((move) => (Array.isArray(move[0]) ? move : [move])),
  ["read"],
  ...stop,
];
const keep = (task, name, order) =>
  pieces(c.projects[task].start[name], c.projects[task].end[name], order);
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
const lines = (task, when, name, ...marks) =>
  lineWith(c.projects[task][when][name], ...marks);
const open = [
  ["scene", "main.tscn"],
  ["wait", 1],
  ["click", { tab: "2D" }],
  ["wait", 0.6],
];
/** The finished scripts have to be as planned. */
const lesson = (task, steps) => ({
  renderer: c.renderer(),
  place: [480, 480, 960, 540],
  files: c.filesOf(task),
  before: open,
  steps,
  makes: Object.fromEntries(
    Object.entries(c.projects[task].end).filter(
      ([name, text]) => text !== c.projects[task].start[name],
    ),
  ),
});

const wave = keep("3-s1", "fight.gd");
const spear = keep("4-s2", "fight.gd");
const barred = keep("2-s1", "main.gd");
const bars = [barred[0], ...split(barred[1], "	$Screen/Late.value")];
const phases = keep("5-s1", "fight.gd");
const roar = keep("5-s2", "fight.gd", [3, 1, 2, 0]);
const safe = keep("6-s1", "fight.gd", [2, 0, 1]);
const weight = keep("7-s1", "main.gd", [1, 0]);
const feel = split(weight[0], "	if still > 0.0");
const sounds = keep("7-s2", "main.gd");
const heard = split(sounds[1], '	if what == "roar"');
const again = keep("8-s1", "main.gd", [1, 2, 0]);
const measuring = keep("8-s2", "main.gd", [1, 0]);
const counted = split(measuring[1], "		seconds += one.seconds");

export default {
  "1-s1": lesson("1-s1", [
    say(
      "The fist comes without any sign. You cannot learn anything from this, except that the game is unfair.",
      "تأتي القبضة بلا أي إشارة. لا يمكنك أن تتعلم من هذا شيئًا سوى أن اللعبة غير عادلة.",
      1,
    ),
    ...play(duel(9, { near: 300 })),
    say(
      "The rules know a warning already. After it comes the blow. But nobody ever begins one.",
      "تعرف القواعد التحذير بالفعل. وبعده تأتي الضربة. لكن لا أحد يبدأ تحذيرًا أبدًا.",
      2,
    ),
    ...script("fight.gd"),
    lines(
      "1-s1",
      "start",
      "fight.gd",
      "func next",
      "			tire()",
      "What comes next",
    ),
    say(
      "So do not strike at once. Warn first, for 0.8 seconds.",
      "لذلك لا تضرب فورًا. حذّر أولًا لمدة 0.8 ثانية.",
      3,
    ),
    ...keep("1-s1", "fight.gd").flat(),
    say(
      "The arms go up, the eyes glow, and then it strikes. Everybody understands that in one second.",
      "ترتفع الذراعان وتلمع العينان ثم يضرب. يفهم الجميع ذلك في ثانية واحدة.",
      4,
    ),
    ...play(duel(9, { near: 300 })),
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "You see the warning, and you run. But the fist follows you, and hits you anywhere.",
      "ترى التحذير فتركض. لكن القبضة تتبعك وتصيبك في أي مكان.",
      1,
    ),
    ...play(
      hold("Right", 1),
      hold("Left", 1.6),
      hold("Right", 1.6),
      hold("Left", 1.4),
    ),
    say(
      "The boss chooses the place in the moment of the blow. That is too late for you.",
      "يختار الزعيم المكان في لحظة الضربة. هذا متأخر جدًا عليك.",
      2,
    ),
    ...script("fight.gd"),
    lines("1-s2", "start", "fight.gd", "func blow", "	aim()", "Too late"),
    say(
      "It should choose when the warning begins.",
      "يجب أن يختار عندما يبدأ التحذير.",
      3,
    ),
    ...keep("1-s2", "fight.gd")[0],
    say(
      "And then it must not change its mind any more. Take the line out of blow.",
      "وبعدها يجب ألا يغيّر رأيه. احذف السطر من blow.",
      4,
    ),
    ...keep("1-s2", "fight.gd")[1],
    say(
      "Now there is a red area. Walk one step out of it, and the fist lands beside you. That feels great.",
      "الآن توجد منطقة حمراء. اخطُ خطوة خارجها فتسقط القبضة بجانبك. هذا شعور رائع.",
      5,
    ),
    ...play(duel(12, { near: 330 })),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "You strike, but nothing answers. Is the boss too strong? Does the sword work at all?",
      "تضرب لكن لا شيء يجيب. هل الزعيم قوي جدًا؟ هل يعمل السيف أصلًا؟",
      1,
    ),
    ...play(duel(6)),
    say(
      "A blow counts when the hero is near enough.",
      "تُحسب الضربة عندما يكون البطل قريبًا بما يكفي.",
      2,
    ),
    ...script("fight.gd"),
    ...keep("2-s1", "fight.gd").flat(),
    say(
      "The red bar shows the health at once.",
      "يُظهر الشريط الأحمر الصحة فورًا.",
      3,
    ),
    ...other("main.gd"),
    ...bars[0],
    ...bars[1],
    say(
      "Behind it lies a yellow bar. It follows slowly, with sixty points in a second.",
      "وخلفه شريط أصفر. يتبعه ببطء بمعدل ستين نقطة في الثانية.",
      4,
    ),
    ...bars[2],
    say(
      "Strike a few times, and stop. The yellow piece is what you have just done.",
      "اضرب عدة مرات ثم توقف. القطعة الصفراء هي ما فعلته للتو.",
      5,
    ),
    ...play(duel(9)),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "Stand beside the boss, and press Space without end. That is a victory, but it is no fight.",
      "قف بجانب الزعيم واضغط المسافة بلا توقف. هذا فوز لكنه ليس قتالًا.",
      1,
    ),
    ...play(duel(10, { always: true })),
    say(
      "Say when it can be hurt: only while it rests after a blow.",
      "حدّد متى يمكن إيذاؤه: فقط وهو يستريح بعد ضربة.",
      2,
    ),
    ...script("fight.gd"),
    ...keep("2-s2", "fight.gd")[0],
    say(
      "All other blows bounce off a shield.",
      "كل الضربات الأخرى ترتد عن درع.",
      3,
    ),
    ...keep("2-s2", "fight.gd")[1],
    say(
      "Strike while it warns, and you see the shield. Nothing happens to the bar.",
      "اضرب وهو يحذّر فترى الدرع. لا يحدث شيء للشريط.",
      4,
    ),
    ...run,
    duel(5, { always: true, dodge: false }),
    say(
      "So watch, step aside, and strike when it hangs down. Watch, dodge, strike. This is the rhythm of nearly every boss.",
      "لذلك راقب وتنحَّ واضرب عندما يتدلى. راقب، تفادَ، اضرب. هذا إيقاع كل زعيم تقريبًا.",
      5,
    ),
    duel(9),
    ["read"],
    ...stop,
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "One step to the side, again and again. After half a minute, you do not have to think any more.",
      "خطوة إلى الجانب مرة بعد مرة. بعد نصف دقيقة لا تحتاج إلى التفكير.",
      1,
    ),
    ...play(duel(7)),
    say(
      "Add a second attack. First its times: the warning, the blow and the rest.",
      "أضف هجومًا ثانيًا. أولًا أوقاته: التحذير والضربة والراحة.",
      2,
    ),
    ...script("attacks.gd"),
    ...keep("3-s1", "attacks.gd").flat(),
    say(
      "Then its shape. It is as wide as the whole room, but only 45 pixels high.",
      "ثم شكله. عرضه عرض الغرفة كلها لكن ارتفاعه 45 بكسلًا فقط.",
      3,
    ),
    ...other("fight.gd"),
    ...wave.flat(),
    say(
      "A column means walk. A strip on the ground means jump. The shape already tells you the answer.",
      "العمود يعني امشِ. والشريط على الأرض يعني اقفز. الشكل نفسه يخبرك بالجواب.",
      4,
    ),
    ...play(duel(15)),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "Here, chance places the rocks. Sometimes there is a wide gap, and sometimes none at all.",
      "هنا تضع الصدفة الصخور. أحيانًا توجد فجوة واسعة وأحيانًا لا توجد أي فجوة.",
      1,
    ),
    ...play(duel(12, { strike: false, near: 400 })),
    say(
      "Let chance decide only one thing: where the first column stands.",
      "دع الصدفة تقرر شيئًا واحدًا فقط: أين يقف العمود الأول.",
      2,
    ),
    ...script("fight.gd"),
    ...keep("3-s2", "fight.gd")[0],
    say(
      "The others follow every 240 pixels. Each is 150 wide, so there are always 90 left for you.",
      "تتبعه الأعمدة الأخرى كل 240 بكسلًا. عرض كل منها 150 فتبقى لك دائمًا 90.",
      3,
    ),
    ...keep("3-s2", "fight.gd")[1],
    say(
      "The place is new each time, but there is always a gap near you. Look for it, and go.",
      "المكان جديد كل مرة لكن توجد دائمًا فجوة قريبة منك. ابحث عنها واذهب.",
      4,
    ),
    ...play(duel(15, { strike: false, near: 400 })),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "What comes next? Nobody can know, because chance chooses. So you can never become better than your reaction.",
      "ماذا يأتي بعد ذلك؟ لا أحد يعرف لأن الصدفة تختار. لذلك لن تصبح أبدًا أفضل من سرعة رد فعلك.",
      1,
    ),
    ...play(duel(11)),
    say(
      "Write a fixed order. The easy fist comes twice, so that everybody finds the beginning.",
      "اكتب ترتيبًا ثابتًا. تأتي القبضة السهلة مرتين ليجد الجميع البداية.",
      2,
    ),
    ...script("attacks.gd"),
    ...keep("4-s1", "attacks.gd").flat(),
    say(
      "Take one after the other. When the list is over, the percent sign leads back to its start.",
      "خذ واحدًا بعد الآخر. عندما تنتهي القائمة تعيدك علامة النسبة إلى البداية.",
      3,
    ),
    ...other("fight.gd"),
    ...keep("4-s1", "fight.gd").flat(),
    say(
      "Fist, fist, wave, rocks. Say it aloud. In the third round, you move before the warning comes, and feel like a master.",
      "قبضة، قبضة، موجة، صخور. قلها بصوت عالٍ. في الجولة الثالثة تتحرك قبل التحذير وتشعر أنك خبير.",
      4,
    ),
    ...play(duel(15)),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "Every fight has a corner in which nothing happens. Players find it, and wait there.",
      "في كل قتال زاوية لا يحدث فيها شيء. يجدها اللاعبون وينتظرون فيها.",
      1,
    ),
    ...play(duel(9, { near: 40 })),
    say(
      "Count how long the hero is far away. Near the boss, it goes back to zero.",
      "احسب كم يبقى البطل بعيدًا. بالقرب من الزعيم يعود العدد إلى الصفر.",
      2,
    ),
    ...script("fight.gd"),
    ...spear[0],
    say(
      "After three seconds, the spear comes, whatever the pattern says.",
      "بعد ثلاث ثوانٍ يأتي الرمح مهما كان الترتيب.",
      3,
    ),
    ...spear[1],
    say(
      "Go into the corner again. The whole left side becomes red.",
      "اذهب إلى الزاوية مرة أخرى. يصبح الجانب الأيسر كله أحمر.",
      4,
    ),
    ...run,
    say(
      "There is only one safe place, and it is near the boss. The fight has brought you back.",
      "يوجد مكان آمن واحد فقط وهو قرب الزعيم. لقد أعادك القتال.",
      5,
    ),
    duel(18, { near: 40, until: "spear" }),
    ["read"],
    ...stop,
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "Write two phases as data. The attacks are the same, but the order is new, and the warnings are shorter.",
      "اكتب مرحلتين كبيانات. الهجمات نفسها لكن الترتيب جديد والتحذيرات أقصر.",
      1,
    ),
    ...script("attacks.gd"),
    ...keep("5-s1", "attacks.gd").flat(),
    say(
      "Which phase is it? Only the health decides.",
      "أي مرحلة هذه؟ الصحة وحدها تقرر.",
      2,
    ),
    ...other("fight.gd"),
    ...phases[1],
    say(
      "The pattern now comes from the phase.",
      "يأتي الترتيب الآن من المرحلة.",
      3,
    ),
    ...phases[0],
    say("And so does the speed.", "وكذلك السرعة.", 4),
    ...phases[2],
    say(
      "At half of its health, the golem becomes red, and everything goes faster. You know all attacks, and still have to learn again.",
      "عند نصف صحته يصبح العملاق أحمر ويتسارع كل شيء. تعرف كل الهجمات ومع ذلك عليك أن تتعلم من جديد.",
      5,
    ),
    ...play(duel(24)),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "Half of the boss is done, and nobody tells you. In the middle of your blows, the rules change.",
      "أنجزت نصف الزعيم ولا أحد يخبرك. وسط ضرباتك تتغير القواعد.",
      1,
    ),
    ...play(duel(14)),
    say(
      "A roar is a break. All red areas go away, and the new pattern begins from the start.",
      "الزئير استراحة. تختفي كل المناطق الحمراء ويبدأ الترتيب الجديد من أوله.",
      2,
    ),
    ...script("fight.gd"),
    ...roar[3],
    say(
      "Compare the phase before and after each blow. If it is another one, roar.",
      "قارن المرحلة قبل كل ضربة وبعدها. إذا اختلفت فازأر.",
      3,
    ),
    ...roar[1],
    ...roar[2],
    say(
      "After the roar, it goes on like after a rest.",
      "بعد الزئير يستمر كما بعد الراحة.",
      4,
    ),
    ...roar[0],
    say(
      "Everybody sees it now: a new color, a text, and a moment to breathe. This is a reward and a warning at once.",
      "الآن يراه الجميع: لون جديد ونص ولحظة لالتقاط الأنفاس. هذه مكافأة وتحذير معًا.",
      5,
    ),
    ...play(duel(18)),
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "Look closely when the fist hits. It vanishes in the same moment. Otherwise it would take a heart in every picture.",
      "انظر جيدًا عندما تصيبك القبضة. تختفي في اللحظة نفسها. وإلا لأخذت قلبًا في كل صورة.",
      1,
    ),
    ...play(duel(6, { dodge: false, strike: false, near: 400 })),
    say(
      "Leave it there. Instead, the hero is safe for one second.",
      "اتركها هناك. وبدلًا من ذلك يكون البطل آمنًا لثانية واحدة.",
      2,
    ),
    ...script("fight.gd"),
    ...safe[2],
    say("This time runs out in each step.", "ينفد هذا الوقت مع كل خطوة.", 3),
    ...safe[0],
    say(
      "And as long as it runs, nothing can hurt.",
      "وما دام مستمرًا فلا شيء يؤذي.",
      4,
    ),
    ...safe[1],
    say(
      "The fist stays, one heart is gone, and the hero blinks. One mistake, one heart.",
      "تبقى القبضة ويضيع قلب واحد ويومض البطل. خطأ واحد، قلب واحد.",
      5,
    ),
    ...play(duel(8, { dodge: false, strike: false, near: 400 })),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "Is the second phase hard, or impossible? This function plays one attack, and moves only after a quarter of a second, like you.",
      "هل المرحلة الثانية صعبة أم مستحيلة؟ تلعب هذه الدالة هجومًا واحدًا ولا تتحرك إلا بعد ربع ثانية مثلك.",
      1,
    ),
    ...script("check.gd"),
    lines(
      "6-s2",
      "start",
      "check.gd",
      "func works",
      "	return fight.hearts",
      "One try",
    ),
    say(
      "Let it try everything: stand still, jump, and walk to both sides, shorter and longer.",
      "دعها تجرب كل شيء: الوقوف والقفز والمشي إلى الجهتين أقصر وأطول.",
      2,
    ),
    ...keep("6-s2", "check.gd").flat(),
    say("Ask it with the key C.", "اسألها بالمفتاح C.", 3),
    ...play(press("C", 2.5)),
    ["output", "Not fair"],
    say(
      "Nobody can escape from the fist, from no place at all. It was not your fault!",
      "لا أحد يستطيع الهرب من القبضة، من أي مكان على الإطلاق. لم يكن الذنب ذنبك!",
    ),
    say(
      "So each attack gets its own shortest warning. The spear needs the most, because the way is long.",
      "لذلك يحصل كل هجوم على أقصر تحذير خاص به. يحتاج الرمح إلى أطولها لأن الطريق طويل.",
      4,
    ),
    ...other("attacks.gd"),
    ...keep("6-s2", "attacks.gd").flat(),
    say("And begin never goes below it.", "ولا تنزل begin تحته أبدًا.", 5),
    ...other("fight.gd"),
    ...keep("6-s2", "fight.gd").flat(),
    say(
      "Zero, four times. The boss is still fast. But now, whoever loses can do it better.",
      "صفر، أربع مرات. ما زال الزعيم سريعًا. لكن من يخسر الآن يستطيع أن يتحسن.",
      6,
    ),
    ...play(press("C", 2.5)),
    ["output", "Fair"],
    ["wait", 1],
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "Everything works, and yet your sword feels like paper.",
      "كل شيء يعمل ومع ذلك يبدو سيفك كالورق.",
      1,
    ),
    ...play(duel(7)),
    say(
      "The rules tell what happens. For a hit of yours, stop for a moment, and shake a little. When you are hit, stop longer, and shake more.",
      "تخبرك القواعد بما يحدث. عند ضربتك توقف لحظة واهتز قليلًا. وعندما تُصاب توقف أطول واهتز أكثر.",
      2,
    ),
    ...script("main.gd"),
    ...weight[1],
    say(
      "The picture jumps around by chance, and calms down quickly.",
      "تقفز الصورة عشوائيًا وتهدأ بسرعة.",
      3,
    ),
    ...feel[0],
    say(
      "And while the picture stands still, the fight waits.",
      "وبينما تقف الصورة ينتظر القتال.",
      4,
    ),
    ...feel[1],
    say(
      "Your blows are short and hard now. And the fist makes the whole room tremble. Not one rule has changed.",
      "ضرباتك الآن قصيرة وقوية. والقبضة تهز الغرفة كلها. لم تتغير قاعدة واحدة.",
      5,
    ),
    ...play(duel(6), duel(5, { dodge: false }), duel(5)),
  ]),
  "7-s2": {
    ...lesson("7-s2", [
      say(
        "There is music, but the fight itself makes no sound.",
        "توجد موسيقى لكن القتال نفسه بلا صوت.",
        1,
      ),
      ...play(duel(6)),
      say(
        "Write down which word belongs to which sound.",
        "اكتب أي كلمة تنتمي إلى أي صوت.",
        2,
      ),
      ...script("main.gd"),
      ...sounds[0],
      say(
        "When something happens, play its sound.",
        "عندما يحدث شيء شغّل صوته.",
        3,
      ),
      ...heard[0],
      say(
        "After the roar, the music goes a little faster. Nobody notices it, but everybody feels it.",
        "بعد الزئير تتسارع الموسيقى قليلًا. لا يلاحظ ذلك أحد لكن الجميع يشعر به.",
        4,
      ),
      ...heard[1],
      say(
        "Listen to the bell. It comes with every warning, so your ears help your eyes.",
        "استمع إلى الجرس. يأتي مع كل تحذير فتساعد أذناك عينيك.",
        5,
      ),
      ...run,
      ["read"],
      duel(22),
      ["wait", 0.5],
      ...stop,
    ]),
    sound: 0.8,
  },
  "8-s1": lesson("8-s1", [
    say(
      "You lose, press R, and nothing happens. Six seconds, and that twenty times in one evening.",
      "تخسر وتضغط R ولا يحدث شيء. ست ثوانٍ، وعشرون مرة في مساء واحد.",
      1,
    ),
    ...run,
    duel(30, { dodge: false }),
    ...presses("R", 7, 0.9),
    ["read"],
    ...stop,
    say("Take the waiting out.", "احذف الانتظار.", 2),
    ...script("main.gd"),
    ...again[1],
    say(
      "Do not write game over. Tell people how much of the boss was left, and remember their best try.",
      "لا تكتب انتهت اللعبة. أخبر الناس كم بقي من الزعيم وتذكّر أفضل محاولة لهم.",
      3,
    ),
    ...again[2],
    say(
      "Read it again at the start, so that it is still there tomorrow.",
      "اقرأها مرة أخرى عند البداية لتبقى موجودة غدًا.",
      4,
    ),
    ...again[0],
    say(
      "Now a defeat sounds different: nearly! One key, and you are back in the same second.",
      "الآن للهزيمة وقع آخر: كدت تفوز! مفتاح واحد فتعود في الثانية نفسها.",
      5,
    ),
    ...run,
    duel(30, { dodge: false }),
    ["wait", 1.6],
    ...press("R", 0.4),
    duel(6),
    ["read"],
    ...stop,
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "You know your boss too well to judge it. This test player waits before each move, as if it saw everything for the first time.",
      "تعرف زعيمك أكثر من أن تحكم عليه. ينتظر لاعب الاختبار هذا قبل كل حركة كأنه يرى كل شيء لأول مرة.",
      1,
    ),
    ...script("bot.gd"),
    lines(
      "8-s2",
      "end",
      "bot.gd",
      "		if seen == 0.0",
      "		seen +=",
      "Slow like a person",
    ),
    say(
      "Let it fight a hundred times, without any picture.",
      "دعه يقاتل مئة مرة بلا أي صورة.",
      2,
    ),
    ...other("main.gd"),
    ...counted[0],
    say(
      "Count the victories, the seconds, and which attack took the hearts.",
      "عُدّ الانتصارات والثواني وأي هجوم أخذ القلوب.",
      3,
    ),
    ...counted[1],
    say("Call it with the key M.", "استدعها بالمفتاح M.", 4),
    ...measuring[0],
    say(
      "A hundred fights take less than a second. And not even one in four was won. That is too hard for a first boss.",
      "تستغرق مئة معركة أقل من ثانية. ولم يُربح منها حتى الربع. هذا صعب جدًا على زعيم أول.",
      5,
    ),
    ...play(press("M", 2.5)),
    ["output", "Too hard"],
    say(
      "Change one number only: the health of the golem.",
      "غيّر رقمًا واحدًا فقط: صحة العملاق.",
      6,
    ),
    ...other("fight.gd"),
    ...keep("8-s2", "fight.gd").flat(),
    say(
      "Measure again, more than once. About half of them win now. You do not guess any more how hard your boss is. You know it.",
      "قِس مرة أخرى، أكثر من مرة. يفوز الآن نحو نصفها. لم تعد تخمن مدى صعوبة زعيمك. أنت تعرفها.",
      7,
    ),
    ...play(presses("M", 3, 1.6)),
    ["output", "Just right"],
    ["wait", 1],
  ]),
};
