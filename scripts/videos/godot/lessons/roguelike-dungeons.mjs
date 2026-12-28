// The videos of the course Roguelike Dungeons, by lesson and task. The step `delve` walks
// through a dungeon with real keys: how long, how fast, and where it stops.
import * as c from "../../../learning-content/roguelike.mjs";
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
const delve = (seconds, pause = 0.1, ...more) => [
  ["game", "delve", seconds, pause, ...more],
  ["wait", 0.4],
];
/** Goes to the nearest monster, and stops so many cells before it. */
const hunt = (seconds, near, pause = 0.12) => delve(seconds, pause, 1, near);
const gift = (n) => [
  ["game", "tap", "Screen/Choice/Gift" + n],
  ["wait", 0.5],
];
const play = (...moves) => [...run, ...moves.flat(), ["read"], ...stop];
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

const dice = keep("1-s1", "dungeon.gd");
const placing = keep("1-s2", "dungeon.gd", [1, 0]);
const digging = keep("2-s1", "dungeon.gd", [1, 0]);
const corridor = split(digging[1], "	for i in range(1", "		for x in range(a.x");
const wave = keep("3-s1", "dungeon.gd", [1, 0]);
const queue = split(wave[1], "		for side in SIDES");
const stairs = split(keep("3-s2", "dungeon.gd")[0], "	for cell in far");
const chance = split(keep("4-s1", "dungeon.gd")[0], "	var number :=");
const help = keep("4-s2", "dungeon.gd", [1, 0]);
const helping = split(help[1], "	var far :=");
const turns = keep("5-s1", "run.gd", [2, 0, 1]);
const chasing = keep("5-s2", "run.gd", [3, 0, 1, 2]);
const sight = split(
  keep("7-s1", "run.gd")[0],
  "## Goes from here",
  "	for i in range(1, steps)",
);
const budget = keep("6-s1", "dungeon.gd", [2, 0, 1]);
const buying = split(budget[2], "	while points");
const gifts = keep("6-s2", "run.gd", [1, 0]);
const giving = split(gifts[1], "func take", "	gifts = []");
const daily = keep("8-s1", "main.gd", [1, 2, 0]);
const best = split(daily[2], "	FileAccess.open(FILE, FileAccess.WRITE)");

export default {
  "1-s1": lesson("1-s1", [
    say(
      "This is dungeon number 7. But each time you press R, it looks different. So nobody can find it again.",
      "هذا هو الزنزانة رقم 7. لكن في كل مرة تضغط R تبدو مختلفة. فلا يمكن لأحد أن يجدها مرة أخرى.",
      1,
    ),
    ...play(presses("R", 3, 1)),
    say("Give the dungeon dice of its own.", "أعطِ الزنزانة نردًا خاصًا بها.", 2),
    ...script("dungeon.gd"),
    ...dice[0],
    say(
      "The seed says where the list of random numbers begins. The same seed always gives the same list.",
      "تحدد البذرة أين تبدأ قائمة الأرقام العشوائية. البذرة نفسها تعطي القائمة نفسها دائمًا.",
      3,
    ),
    ...dice[1],
    say(
      "Every random number has to come from these dice, and not from the common ones.",
      "يجب أن يأتي كل رقم عشوائي من هذا النرد وليس من النرد العام.",
      4,
    ),
    ...dice.slice(2).flat(),
    say(
      "Now R changes nothing. With N, you get the next number, and a new dungeon.",
      "الآن لا يغير R شيئًا. وباستخدام N تحصل على الرقم التالي وزنزانة جديدة.",
      5,
    ),
    ...play(presses("R", 2, 0.9), presses("N", 3, 0.9)),
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "Six rooms are placed anywhere. Many lie on top of each other, and become one strange hall.",
      "توضع ست غرف في أي مكان. يقع كثير منها فوق بعضه ويصبح قاعة غريبة واحدة.",
      1,
    ),
    ...play(presses("N", 3, 1)),
    say(
      "So ask first if a new room touches another one. It is made one cell bigger for that, so that a wall fits between them.",
      "لذلك اسأل أولًا هل تلمس الغرفة الجديدة غرفة أخرى. نكبّرها خلية واحدة لهذا الغرض كي يتسع جدار بينهما.",
      2,
    ),
    ...script("dungeon.gd"),
    ...placing[1],
    say(
      "Then try 200 places, and keep the first six that are free. A limit is important: perhaps there is no place left.",
      "ثم جرّب 200 مكان واحتفظ بأول ستة أماكن خالية. الحد مهم: ربما لا يبقى مكان.",
      3,
    ),
    ...placing[0],
    say(
      "Six rooms, with a wall between all of them, in every dungeon.",
      "ست غرف مع جدار بينها كلها في كل زنزانة.",
      4,
    ),
    ...play(presses("N", 5, 0.8)),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "The rooms are islands. Sort them from left to right first, so that the ways between them stay short.",
      "الغرف جزر. رتبها أولًا من اليسار إلى اليمين كي تبقى الطرق بينها قصيرة.",
      1,
    ),
    ...script("dungeon.gd"),
    ...corridor[0],
    say(
      "Then take each room, and the one before it. A corridor goes from the middle of one to the middle of the other.",
      "ثم خذ كل غرفة والغرفة التي قبلها. يمتد الممر من وسط الأولى إلى وسط الأخرى.",
      2,
    ),
    ...corridor[1],
    say(
      "First to the side, and then up or down. That makes a corner like the letter L.",
      "أولًا إلى الجانب ثم إلى الأعلى أو الأسفل. فينتج منعطف يشبه الحرف L.",
      3,
    ),
    ...corridor[2],
    say("Call it after the rooms.", "استدعها بعد الغرف.", 4),
    ...digging[0],
    say(
      "Now each room is joined to one that you can reach already. So you can reach all of them.",
      "كل غرفة الآن متصلة بغرفة يمكنك الوصول إليها. لذلك يمكنك الوصول إليها كلها.",
      5,
    ),
    ...play(presses("N", 4, 1)),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "The hero stands in the first room, but cannot walk yet. run.gd knows the rules, and step is called for each arrow key.",
      "يقف البطل في الغرفة الأولى لكنه لا يستطيع المشي بعد. يعرف run.gd القواعد وتُستدعى step عند كل ضغطة سهم.",
      1,
    ),
    ...script("run.gd"),
    lines("2-s2", "start", "run.gd", "func step", "pass", "One step"),
    say(
      "Work out the next cell. If it has no ground, there is a wall, and nothing happens. Otherwise, go there.",
      "احسب الخلية التالية. إذا لم تكن فيها أرض فهناك جدار ولا يحدث شيء. وإلا فاذهب إليها.",
      2,
    ),
    ...keep("2-s2", "run.gd").flat(),
    say("Run it, and use the arrow keys.", "شغّلها واستخدم مفاتيح الأسهم.", 3),
    ...run,
    ...presses("Right", 2, 0.25),
    ...presses("Left", 6, 0.2),
    say(
      "The hero stops exactly at the wall. No physics is needed for that. And the corridors lead through the whole dungeon.",
      "يتوقف البطل عند الجدار تمامًا. لا حاجة إلى الفيزياء لذلك. وتقود الممرات عبر الزنزانة كلها.",
      4,
    ),
    ...delve(8, 0.1),
    ["read"],
    ...stop,
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "Can you really reach every room? With W, a wave should show it. Until now, it knows only the cell of the hero.",
      "هل يمكنك حقًا الوصول إلى كل غرفة؟ باستخدام W يجب أن تُظهر موجة ذلك. حتى الآن تعرف خلية البطل فقط.",
      1,
    ),
    ...play(press("W", 1.2)),
    say(
      "Put the first cell into a queue. Then take out the front one, again and again.",
      "ضع الخلية الأولى في طابور. ثم أخرج الأمامية مرة بعد مرة.",
      2,
    ),
    ...script("dungeon.gd"),
    ...queue[0],
    say(
      "Each new neighbor is one step farther, and waits at the end of the queue. So the wave grows evenly.",
      "كل جار جديد أبعد بخطوة وينتظر في آخر الطابور. هكذا تكبر الموجة بانتظام.",
      3,
    ),
    ...queue[1],
    say(
      "The wave runs through the dungeon. But one room stays dark. Nobody can get there!",
      "تسري الموجة في الزنزانة. لكن غرفة واحدة تبقى مظلمة. لا يمكن لأحد الوصول إليها!",
      4,
    ),
    ...play(press("W", 2)),
    say(
      "The loop for the corridors ends one room too early. Repair it, and test it with the wave.",
      "تنتهي حلقة الممرات قبل الأوان بغرفة واحدة. أصلحها واختبرها بالموجة.",
      5,
    ),
    ...wave[0],
    ...play(press("W", 1.6), press("N", 0.4), press("W", 1.2)),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "The stairs lie anywhere. Sometimes they are so near that the level is over before it began.",
      "يقع الدرج في أي مكان. أحيانًا يكون قريبًا جدًا فينتهي المستوى قبل أن يبدأ.",
      1,
    ),
    ...play(presses("N", 4, 0.9)),
    say(
      "Start the wave at the beginning of the level. Now you know how far each cell is.",
      "أطلق الموجة من بداية المستوى. الآن تعرف بُعد كل خلية.",
      2,
    ),
    ...script("dungeon.gd"),
    ...stairs[0],
    say(
      "Look at all of them, and keep the one with the highest number.",
      "انظر إليها كلها واحتفظ بصاحبة أعلى رقم.",
      3,
    ),
    ...stairs[1],
    say(
      "The stairs stand on the highest number now, in every dungeon.",
      "يقف الدرج الآن على أعلى رقم في كل زنزانة.",
      4,
    ),
    ...run,
    ...press("W", 1.6),
    ...press("N", 0.8),
    ...press("N", 0.8),
    say(
      "Walk there, and you see all of it on your way. Then the next level begins.",
      "امشِ إلى هناك فترى كل شيء في طريقك. ثم يبدأ المستوى التالي.",
      5,
    ),
    ...delve(15, 0.09, 1),
    ["wait", 1],
    ["read"],
    ...stop,
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "In this dungeon, swords are as common as coins. The key T counts the finds in a thousand dungeons.",
      "في هذه الزنزانة السيوف شائعة مثل العملات. يعدّ المفتاح T الموجودات في ألف زنزانة.",
      1,
    ),
    ...play(press("T", 3)),
    ["output", "1000 dungeons"],
    say(
      "Give each thing shares: six for coins, two for potions, and one for the sword. First, add them up.",
      "أعطِ كل شيء حصصًا: ست للعملات واثنتان للجرعات وواحدة للسيف. اجمعها أولًا.",
      2,
    ),
    ...script("dungeon.gd"),
    ...chance[0],
    say(
      "Throw a number up to nine. Then take away one share after the other. Where nothing is left, there is your find.",
      "ارمِ رقمًا حتى تسعة. ثم اطرح حصة بعد أخرى. حيث لا يبقى شيء يكون ما وجدته.",
      3,
    ),
    ...chance[1],
    say(
      "Count again. Six thousand coins, two thousand potions, and one thousand swords.",
      "عُدّ مرة أخرى. ستة آلاف عملة وألفا جرعة وألف سيف.",
      4,
    ),
    ...play(press("T", 3)),
    ["output", "Six, two, one"],
    say(
      "Now a sword is a small feast. Go and look for it.",
      "أصبح السيف الآن فرحة صغيرة. اذهب وابحث عنه.",
      5,
    ),
    ...play(delve(7, 0.09)),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "Chance can be cruel. In 82 of a thousand dungeons, there is no potion at all.",
      "قد تكون الصدفة قاسية. في 82 من ألف زنزانة لا توجد أي جرعة.",
      1,
    ),
    ...play(press("T", 3)),
    ["output", "82 are unfair"],
    say(
      "So repair the bad throws. If there is a potion already, nothing has to be done.",
      "لذلك أصلح الرميات السيئة. إذا وُجدت جرعة بالفعل فلا حاجة إلى شيء.",
      2,
    ),
    ...script("dungeon.gd"),
    ...helping[0],
    say(
      "Otherwise, the wave finds the first free cell that is halfway to the stairs. That is where help is needed most.",
      "وإلا فتجد الموجة أول خلية خالية في منتصف الطريق إلى الدرج. هناك تكون المساعدة أكثر ضرورة.",
      3,
    ),
    ...helping[1],
    say("Call it after the loot.", "استدعها بعد الغنائم.", 4),
    ...help[0],
    say(
      "Count again: zero. The other dungeons did not change, because they needed no help.",
      "عُدّ مرة أخرى: صفر. لم تتغير الزنزانات الأخرى لأنها لم تحتج إلى مساعدة.",
      5,
    ),
    ...play(press("T", 3)),
    ["output", "Fair for everybody"],
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "The hero walks through the rat, as if it were air.",
      "يمشي البطل عبر الجرذ كأنه هواء.",
      1,
    ),
    ...play(hunt(8, -1)),
    say(
      "Write four small functions: who stands there, an attack, the turn of the monsters, and what a bite does.",
      "اكتب أربع دوال صغيرة: من يقف هناك، وهجوم، ودور الوحوش، وما تفعله العضة.",
      2,
    ),
    ...script("run.gd"),
    ...turns[2],
    say(
      "In step, a monster in the way is hit. Only an empty cell is entered.",
      "في step يُضرب الوحش الذي في الطريق. ولا يدخل البطل إلا خلية فارغة.",
      3,
    ),
    ...turns[0],
    say(
      "After that, it is the turn of the monsters. Time passes only with your steps.",
      "بعد ذلك يأتي دور الوحوش. لا يمر الوقت إلا مع خطواتك.",
      4,
    ),
    ...turns[1],
    say(
      "Go to a rat, and walk into it. Two hits, and it is gone. But it bites, too. Look at the hearts.",
      "اذهب إلى جرذ وامشِ نحوه. ضربتان ويختفي. لكنه يعض أيضًا. انظر إلى القلوب.",
      5,
    ),
    ...run,
    ...hunt(8, 1),
    ["wait", 0.8],
    ...delve(1.2, 0.8),
    ...hunt(8, 1),
    ["wait", 0.5],
    ...delve(1.2, 0.8),
    ["read"],
    ...stop,
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "A monster only has to look at its neighbors, and go where the number is smaller. But never where another one stands.",
      "على الوحش أن ينظر إلى جيرانه فقط ويذهب حيث الرقم أصغر. ولكن ليس حيث يقف وحش آخر.",
      1,
    ),
    ...script("run.gd"),
    ...chasing.at(-1),
    say(
      "One wave begins at the hero, and it is enough for all monsters together.",
      "تبدأ موجة واحدة عند البطل وتكفي كل الوحوش معًا.",
      2,
    ),
    ...chasing[0],
    say(
      "One step away, it bites. Up to six, it comes nearer. And farther away, it sleeps.",
      "على بُعد خطوة يعض. وحتى ست خطوات يقترب. وأبعد من ذلك ينام.",
      3,
    ),
    ...chasing.slice(1, -1).flat(),
    say(
      "Come near, and walk away again. The rat follows, around every corner.",
      "اقترب ثم ابتعد. يتبعك الجرذ حول كل زاوية.",
      4,
    ),
    ...run,
    ...hunt(8, 4),
    ["wait", 0.5],
    ["game", "back", 5, 0.4],
    say(
      "Fight it here. In a corridor, only one monster at a time can reach you. So the place is a decision, too.",
      "قاتله هنا. في الممر لا يصل إليك إلا وحش واحد في كل مرة. لذلك فالمكان قرار أيضًا.",
      5,
    ),
    ...delve(6, 0.2),
    ["read"],
    ...stop,
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "Until now, there is a rat in each room, on every depth. But rats, bats and ogres have different costs.",
      "حتى الآن يوجد جرذ في كل غرفة وعلى كل عمق. لكن للجرذان والخفافيش والغيلان أثمان مختلفة.",
      1,
    ),
    ...script("dungeon.gd"),
    lines(
      "6-s1",
      "start",
      "dungeon.gd",
      "const COSTS",
      "const COSTS",
      "The costs",
    ),
    say(
      "Give each depth some points. The deeper, the more.",
      "أعطِ كل عمق بعض النقاط. كلما كان أعمق زادت.",
      2,
    ),
    ...buying[0],
    say(
      "Then go shopping: take a random monster, and pay for it, until nothing is left.",
      "ثم اذهب للتسوق: خذ وحشًا عشوائيًا وادفع ثمنه حتى لا يبقى شيء.",
      3,
    ),
    ...buying[1],
    say("The dungeon hands its depth over.", "تمرر الزنزانة عمقها.", 4),
    ...budget[0],
    ...budget[1],
    say(
      "Go down. Now bats and ogres wait there. You wrote one line, and the whole game has a curve.",
      "انزل. تنتظرك هناك الآن خفافيش وغيلان. كتبت سطرًا واحدًا فأصبح للعبة كلها منحنى صعوبة.",
      5,
    ),
    ...run,
    ...delve(18, 0.08, 1),
    ["wait", 1],
    ...delve(18, 0.08, 1),
    ["wait", 1.6],
    ["read"],
    ...stop,
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "At the stairs, the game should offer two of three gifts. Copy the list, and take one of them away.",
      "عند الدرج يجب أن تعرض اللعبة هديتين من ثلاث. انسخ القائمة وأزل واحدة منها.",
      1,
    ),
    ...script("run.gd"),
    ...giving[0],
    say(
      "Each gift does something else: more hearts, all hearts full, or a sharper sword.",
      "تفعل كل هدية شيئًا مختلفًا: قلوب أكثر، أو كل القلوب ممتلئة، أو سيف أمضى.",
      2,
    ),
    ...giving[1],
    say(
      "Then the list is empty again, and the hero goes down.",
      "ثم تصبح القائمة فارغة من جديد وينزل البطل.",
      3,
    ),
    ...giving[2],
    ...gifts.slice(2).flat(),
    say(
      "And in step, the stairs do not lead down at once. They call offer.",
      "وفي step لا يقود الدرج إلى الأسفل مباشرة. بل يستدعي offer.",
      4,
    ),
    ...gifts[0],
    say(
      "Go to the stairs, and choose. Hurt heroes want hearts. Strong ones want a better sword.",
      "اذهب إلى الدرج واختر. البطل المصاب يريد القلوب. والقوي يريد سيفًا أفضل.",
      5,
    ),
    ...run,
    ...delve(18, 0.08),
    ["wait", 1.2],
    ...gift(2),
    ["wait", 1],
    ...delve(18, 0.08),
    ["wait", 1.2],
    ["read"],
    ...stop,
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "You see the whole dungeon at once. So there is nothing to discover.",
      "ترى الزنزانة كلها دفعة واحدة. فلا يوجد شيء لتكتشفه.",
      1,
    ),
    ...play([["wait", 1.5]]),
    ...script("run.gd"),
    say(
      "Light up only cells that are near, and that the hero can see.",
      "أضئ فقط الخلايا القريبة التي يستطيع البطل رؤيتها.",
      2,
    ),
    ...sight[0],
    say(
      "What can the hero see? Go from the hero to the cell, step by step.",
      "ماذا يستطيع البطل أن يرى؟ اذهب من البطل إلى الخلية خطوة بخطوة.",
      3,
    ),
    ...sight[1],
    say(
      "If one of the cells between them is a wall, the way of the light ends there.",
      "إذا كانت إحدى الخلايا بينهما جدارًا فهناك ينتهي طريق الضوء.",
      4,
    ),
    ...sight[2],
    say(
      "Walk to a door. The next room appears only when you stand in it.",
      "امشِ إلى باب. لا تظهر الغرفة التالية إلا عندما تقف فيه.",
      5,
    ),
    ...play(delve(9, 0.14)),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "The hero forgets each room at once. So keep a second list, for everything that was ever seen.",
      "ينسى البطل كل غرفة فورًا. لذلك احتفظ بقائمة ثانية لكل ما رآه يومًا.",
      1,
    ),
    ...script("run.gd"),
    ...keep("7-s2", "run.gd")[0],
    say(
      "Each look adds the lit cells to it. And a new level begins without any memory.",
      "تضيف كل نظرة الخلايا المضاءة إليها. ويبدأ المستوى الجديد بلا ذاكرة.",
      2,
    ),
    ...keep("7-s2", "run.gd").slice(1).flat(),
    say(
      "The map draws known places in a dark blue.",
      "ترسم الخريطة الأماكن المعروفة بأزرق داكن.",
      3,
    ),
    ...other("map.gd"),
    ...keep("7-s2", "map.gd").flat(),
    say(
      "Now the way behind you stays. But monsters are drawn only in the light, because nobody knows where they are now.",
      "الآن يبقى الطريق خلفك. لكن الوحوش تُرسم في الضوء فقط لأن أحدًا لا يعرف أين هي الآن.",
      4,
    ),
    ...play(delve(7.5, 0.13)),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "The date is the same for everybody. hash makes a number out of it, and so all players get the same dungeon today.",
      "التاريخ واحد للجميع. تصنع hash منه رقمًا، فيحصل كل اللاعبين على الزنزانة نفسها اليوم.",
      1,
    ),
    ...script("main.gd"),
    ...daily[1],
    say(
      "A hero who died is gone. But the best depth of each dungeon should stay. Read the old list, and keep the better number.",
      "البطل الذي مات قد رحل. لكن أفضل عمق لكل زنزانة يجب أن يبقى. اقرأ القائمة القديمة واحتفظ بالرقم الأفضل.",
      2,
    ),
    ...best[0],
    say("Then save it, and show it.", "ثم احفظه واعرضه.", 3),
    ...best[1],
    say("That happens when a run is over.", "يحدث ذلك عندما تنتهي الجولة.", 4),
    ...daily[0],
    say(
      "Press D, and play the dungeon of this day, until the end.",
      "اضغط D والعب زنزانة هذا اليوم حتى النهاية.",
      5,
    ),
    ...run,
    ...press("D", 0.8),
    ...Array.from({ length: 12 }, () => [
      ["game", "rush", 18, 0.06],
      ["game", "choose"],
    ]).flat(),
    ["wait", 1.5],
    ["read"],
    ...stop,
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "Every game needs an end. On the last depth, the stairs are a crown, and the run is won.",
      "تحتاج كل لعبة إلى نهاية. في العمق الأخير يكون الدرج تاجًا وتُربح الجولة.",
      1,
    ),
    ...script("run.gd"),
    ...keep("8-s2", "run.gd").flat(),
    say(
      "Is the game fair? Press B. A program plays a hundred runs, with your rules, and without a picture.",
      "هل اللعبة عادلة؟ اضغط B. يلعب برنامج مئة جولة بقواعدك ودون صورة.",
      2,
    ),
    ...play(press("B", 6)),
    ["output", "14 on depth 1"],
    say(
      "14 runs end on the first level, and only 2 on the last one. That is the wrong way round. Turn the curve around.",
      "تنتهي 14 جولة في المستوى الأول واثنتان فقط في الأخير. هذا معكوس. اقلب المنحنى.",
      3,
    ),
    ...other("dungeon.gd"),
    ...keep("8-s2", "dungeon.gd").flat(),
    say(
      "Now nobody dies on the first level, and the last one is dangerous. One number changed, and a hundred runs prove it.",
      "الآن لا يموت أحد في المستوى الأول والأخير خطير. تغيّر سطر واحد ومئة جولة تثبت ذلك.",
      4,
    ),
    ...play(press("B", 6)),
    ["output", "A better curve"],
    say(
      "And now play it yourself, down to the crown.",
      "والآن العبها بنفسك حتى التاج.",
      5,
    ),
    ...run,
    ...[1, 2, 3].flatMap(() => [
      ["game", "delve", 25, 0.05],
      ["wait", 0.3],
      ...gift(1),
    ]),
    ["game", "delve", 25, 0.05],
    ["wait", 2],
    ["read"],
    ...stop,
  ]),
};
