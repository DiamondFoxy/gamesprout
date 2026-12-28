// The videos of the course Puzzle Game Design, by lesson and task. The step `keys` presses
// arrow keys, such as RRDL, and most levels are played in their shortest way.
import * as c from "../../../learning-content/puzzle.mjs";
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
/** Arrow keys, such as RRDL. */
const walk = (way, pause = 0.28) => [
  ["game", "keys", way, pause],
  ["wait", 0.4],
];
const WAY = {
  one: "RRRR",
  around: "RRUUU",
  corner: "RRRRUURULLLL",
  lost: "URRRRURD",
  door: "RRDRRRRURD",
  loan: "UURURDRRDRDRU",
  ice: "ULUULLDRURRDDLULURDRU",
};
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

const order = split(keep("6-s2", "levels.gd")[0], '	"loan"');
const pushing = keep("1-s1", "rules.gd", [1, 0]);
const back = keep("2-s1", "rules.gd");
const corner = split(keep("2-s2", "rules.gd")[0], "	var side");
const teaching = keep("3-s1", "levels.gd", [1, 2, 0]);
const small = split(teaching[2], '	"corner"');
const door = keep("3-s2", "rules.gd", [1, 2, 0]);
const both = keep("4-s1", "levels.gd", [1, 0]);
const learned = split(both[1], '	"loan"');
const solving = split(
  keep("5-s1", "solver.gd")[0],
  "	while looked",
  "			if rules.is_solved",
);
const table = keep("6-s1", "main.gd", [1, 0]);
const measured = split(table[1], "		var solver");
const helping = keep("7-s1", "main.gd");
const hint = split(helping[1], "	var here :=", "	rules.load_state(here)");
const stars = keep("8-s1", "main.gd", [1, 0]);
const saving = split(stars[1], "	var all := {}", "	FileAccess.open");
const making = split(keep("8-s2", "maker.gd")[0], "		if way.size()");

export default {
  "1-s1": lesson("1-s1", [
    say(
      "The box should go onto the green circle. But until now, it is like a wall.",
      "يجب أن يصل الصندوق إلى الدائرة الخضراء. لكنه حتى الآن مثل الجدار.",
      1,
    ),
    ...play(walk("RRUUU")),
    say(
      "A push looks at the cell behind the box. If there is a wall or another box, nothing moves.",
      "تنظر الدفعة إلى الخلية خلف الصندوق. إذا كان هناك جدار أو صندوق آخر فلا يتحرك شيء.",
      2,
    ),
    ...script("rules.gd"),
    ...pushing[1],
    say(
      "In step, the hero may go on only when the push worked.",
      "في step لا يتابع البطل إلا إذا نجحت الدفعة.",
      3,
    ),
    ...pushing[0],
    say(
      "Push the box onto the circle, and it becomes green.",
      "ادفع الصندوق إلى الدائرة فيصبح أخضر.",
      4,
    ),
    ...run,
    ...walk(WAY.around, 0.45),
    say(
      "At the wall, both stop. And you can never pull it back. That is why every push is a decision.",
      "عند الجدار يتوقف كلاهما. ولا يمكنك سحبه أبدًا. لذلك فإن كل دفعة قرار.",
      5,
    ),
    ...walk("UU", 0.5),
    ["read"],
    ...stop,
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "The box lies on its goal, but nothing happens. Did you win? Nobody knows.",
      "الصندوق على هدفه لكن لا يحدث شيء. هل فزت؟ لا أحد يعرف.",
      1,
    ),
    ...play(walk(WAY.one)),
    say(
      "Look for a goal without a box. One of them is enough for a no. If there is none, the level is solved.",
      "ابحث عن هدف بلا صندوق. واحد يكفي للقول لا. وإذا لم يوجد أي منها فقد حُلّ المستوى.",
      2,
    ),
    ...script("rules.gd"),
    ...keep("1-s2", "rules.gd").flat(),
    say(
      "Now the game says it, and also how many steps you needed.",
      "الآن تقول اللعبة ذلك وتذكر عدد خطواتك.",
      3,
    ),
    ...run,
    ...walk(WAY.one),
    ["wait", 0.8],
    say(
      "With N, the next level begins at once. Never let players wait between two puzzles.",
      "باستخدام N يبدأ المستوى التالي فورًا. لا تجعل اللاعبين ينتظرون بين لغزين.",
      4,
    ),
    ...press("N", 0.6),
    ...walk(WAY.around),
    ["read"],
    ...stop,
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "One wrong push, and the level is lost. So people are afraid to try things. Give them a list of everything that was.",
      "دفعة خاطئة واحدة ويضيع المستوى. لذلك يخاف الناس من التجربة. أعطهم قائمة بكل ما كان.",
      1,
    ),
    ...script("rules.gd"),
    ...back[0],
    say(
      "Before each step, write down where the hero and the boxes are. Keep the note only if something moved.",
      "قبل كل خطوة سجّل مكان البطل والصناديق. احتفظ بالملاحظة فقط إذا تحرك شيء.",
      2,
    ),
    ...back[1],
    ...back[2],
    say(
      "To undo a step, take the last note out of the list, and put everything back.",
      "للتراجع عن خطوة أخرج آخر ملاحظة من القائمة وأعد كل شيء إلى مكانه.",
      3,
    ),
    ...back[3],
    say("The key Z does it.", "يفعل ذلك المفتاح Z.", 4),
    ...other("main.gd"),
    ...keep("2-s1", "main.gd").flat(),
    say(
      "Push the box into the corner. Then hold Z, and time runs backwards. Now everybody dares to try.",
      "ادفع الصندوق إلى الزاوية. ثم اضغط Z فيعود الزمن إلى الوراء. الآن يجرؤ الجميع على المحاولة.",
      5,
    ),
    ...run,
    ...walk(WAY.lost, 0.25),
    ["wait", 0.8],
    ...presses("Z", 8, 0.2),
    ["read"],
    ...stop,
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "This box will never come out of the corner again. But the game does not say so, and people think for ten more minutes.",
      "لن يخرج هذا الصندوق من الزاوية أبدًا. لكن اللعبة لا تقول ذلك فيفكر الناس عشر دقائق أخرى.",
      1,
    ),
    ...play(walk(WAY.lost, 0.22)),
    say(
      "On a goal, a box may stand in a corner.",
      "على الهدف يجوز أن يقف الصندوق في زاوية.",
      2,
    ),
    ...script("rules.gd"),
    ...corner[0],
    say(
      "Otherwise, look for a wall at its side, and for one above or below. Both together are a corner.",
      "وإلا فابحث عن جدار بجانبه وعن آخر فوقه أو تحته. الاثنان معًا زاوية.",
      3,
    ),
    ...corner[1],
    say(
      "Now the box becomes red, at the very moment of the mistake.",
      "الآن يصبح الصندوق أحمر في لحظة الخطأ نفسها.",
      4,
    ),
    ...run,
    ...walk(WAY.lost, 0.22),
    ["wait", 1],
    say(
      "Take it back, and find the right way.",
      "تراجع وابحث عن الطريق الصحيح.",
      5,
    ),
    ...presses("Z", 8, 0.12),
    ...walk(WAY.corner, 0.25),
    ["read"],
    ...stop,
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "This is supposed to be the first level. Three boxes, three goals, and no idea where to begin.",
      "من المفترض أن يكون هذا أول مستوى. ثلاثة صناديق وثلاثة أهداف ولا فكرة من أين تبدأ.",
      1,
    ),
    ...play(walk("LLRRU", 0.35)),
    say(
      "Begin with a corridor. Only one thing is possible here, and it is the rule of the game.",
      "ابدأ بممر. لا يمكن هنا إلا شيء واحد وهو قاعدة اللعبة.",
      2,
    ),
    ...script("levels.gd"),
    ...teaching[1],
    say(
      "In the second level, the box has to go up. So you have to walk around it first.",
      "في المستوى الثاني يجب أن يصعد الصندوق. لذلك عليك أن تدور حوله أولًا.",
      3,
    ),
    ...small[0],
    say(
      "In the third one, there is a corner in which a box is lost. A small mistake, and a big lesson.",
      "في الثالث توجد زاوية يضيع فيها الصندوق. خطأ صغير ودرس كبير.",
      4,
    ),
    ...small[1],
    say(
      "Play all three. In twenty seconds, you know everything, and nobody explained anything.",
      "العب الثلاثة. في عشرين ثانية تعرف كل شيء ولم يشرح أحد شيئًا.",
      5,
    ),
    ...teaching[0],
    ...run,
    ...walk(WAY.one, 0.25),
    ...press("N", 0.4),
    ...walk(WAY.around, 0.25),
    ...press("N", 0.4),
    ...walk(WAY.corner, 0.25),
    ["read"],
    ...stop,
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "Here is a yellow plate and a door. But the door is always open, so the first box has nothing to do.",
      "هنا لوحة صفراء وباب. لكن الباب مفتوح دائمًا فليس للصندوق الأول ما يفعله.",
      1,
    ),
    ...play(walk("DRRRRRRURD", 0.22)),
    say(
      "The door is open while something lies on every plate. It can be a box, or the hero.",
      "الباب مفتوح ما دام هناك شيء على كل لوحة. قد يكون صندوقًا أو البطل.",
      2,
    ),
    ...script("rules.gd"),
    ...door[1],
    ...door[2],
    say("A closed door is like a wall.", "الباب المغلق مثل الجدار.", 3),
    ...door[0],
    say(
      "Step on the plate, and the door opens. Leave it, and the door closes in front of you.",
      "قف على اللوحة فينفتح الباب. اتركها فينغلق أمامك.",
      4,
    ),
    ...run,
    ...walk("DRRRU", 0.35),
    ["wait", 0.8],
    ...walk("DR", 0.5),
    say(
      "So you need somebody who stays there. Suddenly, a box is not only a box. It is a stone that holds a door.",
      "لذلك تحتاج إلى من يبقى هناك. فجأة لم يعد الصندوق مجرد صندوق. إنه حجر يمسك بابًا.",
      5,
    ),
    ...press("R", 0.5),
    ...walk(WAY.door, 0.35),
    ["read"],
    ...stop,
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "A new player meets a door here for the first time, together with two boxes and 28 steps. That is too much at once.",
      "يقابل اللاعب الجديد هنا بابًا للمرة الأولى مع صندوقين و 28 خطوة. هذا كثير دفعة واحدة.",
      1,
    ),
    ...play(walk("RRDLLR", 0.35)),
    say(
      "So put a level before it that is only about the door.",
      "لذلك ضع قبله مستوى يدور حول الباب فقط.",
      2,
    ),
    ...script("levels.gd"),
    ...learned[0],
    say(
      "In the second one, the box has to come from above, and turn around a corner. Door and pushing join.",
      "في الثاني يجب أن يأتي الصندوق من الأعلى وينعطف. يجتمع الباب والدفع.",
      3,
    ),
    ...learned[1],
    say(
      "The order is: alone, combined, hard.",
      "الترتيب هو: وحده، ثم معًا، ثم الصعب.",
      4,
    ),
    ...both[0],
    say(
      "Play the first two. When you see the hard level after them, you already have an idea.",
      "العب الأولين. عندما ترى المستوى الصعب بعدهما تكون لديك فكرة بالفعل.",
      5,
    ),
    ...run,
    ...walk(WAY.door, 0.25),
    ...press("N", 0.5),
    ...walk(WAY.loan, 0.25),
    ...press("N", 1.5),
    ["read"],
    ...stop,
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "After some levels, everybody knows how boxes move. Time for a twist. Until now, this ice is only paint.",
      "بعد بعض المستويات يعرف الجميع كيف تتحرك الصناديق. حان وقت المفاجأة. حتى الآن هذا الجليد مجرد لون.",
      1,
    ),
    ...play(walk("RRRRR", 0.35)),
    say(
      "On ice, a box goes on as long as the next cell is free.",
      "على الجليد يستمر الصندوق ما دامت الخلية التالية خالية.",
      2,
    ),
    ...script("rules.gd"),
    ...keep("4-s2", "rules.gd").flat(),
    say(
      "One push, and it slides over the whole ice.",
      "دفعة واحدة وينزلق فوق الجليد كله.",
      3,
    ),
    ...run,
    ...walk("RR", 0.6),
    ["wait", 0.6],
    say(
      "In the next level, that is a problem. The box does not stop where you want it. You need 21 steps, and without ice only 13.",
      "في المستوى التالي هذه مشكلة. لا يتوقف الصندوق حيث تريد. تحتاج إلى 21 خطوة، ومن دون الجليد 13 فقط.",
      4,
    ),
    ...press("N", 0.6),
    ...walk(WAY.ice, 0.28),
    ["read"],
    ...stop,
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "Can your level still be solved? Let a program find out. A state is everything that can change: the hero and the boxes.",
      "هل ما زال مستواك قابلًا للحل؟ دع برنامجًا يكتشف ذلك. الحالة هي كل ما يمكن أن يتغير: البطل والصناديق.",
      1,
    ),
    ...script("rules.gd"),
    lines("5-s1", "end", "rules.gd", "func state", "return [hero", "One state"),
    say(
      "Begin with the state of now, and put it into a queue. came remembers from where each state was reached.",
      "ابدأ بالحالة الحالية وضعها في طابور. يتذكر came من أين وصلنا إلى كل حالة.",
      2,
    ),
    ...other("solver.gd"),
    ...solving[0],
    say(
      "Then take one after the other, and try all four sides. What is known already is left out.",
      "ثم خذ واحدة بعد أخرى وجرّب الجهات الأربع. ما هو معروف بالفعل يُترك.",
      3,
    ),
    ...solving[1],
    say(
      "The first solved state is also the nearest one. Go back from there, and you have the shortest way.",
      "أول حالة محلولة هي الأقرب أيضًا. ارجع منها فتحصل على أقصر طريق.",
      4,
    ),
    ...solving[2],
    say(
      "Press S. The program plays the level, in the best possible way.",
      "اضغط S. يلعب البرنامج المستوى بأفضل طريقة ممكنة.",
      5,
    ),
    ...play(press("S", 3), press("N", 0.4), press("S", 4)),
    ["output", "Steps and places"],
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "This level was planned with 28 steps. Ask the program. It needs only 16.",
      "خُطط لهذا المستوى بـ 28 خطوة. اسأل البرنامج. يحتاج إلى 16 فقط.",
      1,
    ),
    ...play(press("S", 3.4)),
    ["output", "16 steps"],
    say(
      "Watch it again. In the middle, it walks through a gap. Nobody wanted that one.",
      "شاهده مرة أخرى. في الوسط يمر عبر فجوة. لم يردها أحد.",
      2,
    ),
    ...play(press("S", 3.4)),
    say("Close it with one wall.", "أغلقها بجدار واحد.", 3),
    ...script("levels.gd"),
    ...keep("5-s2", "levels.gd").flat(),
    say(
      "Ask again: 28 steps. Now players have to find the idea of the level, and not the hole in it.",
      "اسأل مرة أخرى: 28 خطوة. الآن على اللاعبين أن يجدوا فكرة المستوى لا الثغرة فيه.",
      4,
    ),
    ...play(press("S", 5)),
    ["output", "28 steps"],
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "You know all your solutions, so every level looks easy to you. Let the program measure them, one after the other.",
      "أنت تعرف كل حلولك فيبدو لك كل مستوى سهلًا. دع البرنامج يقيسها واحدًا بعد الآخر.",
      1,
    ),
    ...script("main.gd"),
    ...measured[0],
    say(
      "Two numbers are important: how long the shortest way is, and how many places there are to get lost.",
      "رقمان مهمان: طول أقصر طريق وعدد الأماكن التي يمكن أن تضيع فيها.",
      2,
    ),
    ...measured[1],
    say("Call it with the key T.", "استدعها بالمفتاح T.", 3),
    ...table[0],
    say(
      "Run it, and press T. Ten levels are solved in a moment.",
      "شغّلها واضغط T. تُحل عشرة مستويات في لحظة.",
      4,
    ),
    ...play(press("T", 3)),
    say(
      "The longest one has 38 steps, and nearly five thousand places. And it is number two in the game!",
      "أطولها 38 خطوة ونحو خمسة آلاف مكان. وهو رقم اثنين في اللعبة!",
      5,
    ),
    ["output", "The table"],
    ["wait", 1],
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "Four steps, and then 38. After that 2, and then 28. This order makes people angry, and then bored.",
      "أربع خطوات ثم 38. بعدها 2 ثم 28. هذا الترتيب يغضب الناس ثم يملّهم.",
      1,
    ),
    ...play(press("T", 3)),
    ["output", "Up and down"],
    say(
      "Begin with pushing, and let it become harder slowly.",
      "ابدأ بالدفع ودعه يزداد صعوبة ببطء.",
      2,
    ),
    ...script("levels.gd"),
    ...order[0],
    say(
      "Then come the door and the ice. Each new rule begins with an easy level. The two hardest levels are the finale.",
      "ثم يأتي الباب والجليد. تبدأ كل قاعدة جديدة بمستوى سهل. وأصعب مستويين هما الخاتمة.",
      3,
    ),
    ...order[1],
    say(
      "Measure again. The numbers rise like stairs, with a place to rest at every new rule.",
      "قِس مرة أخرى. ترتفع الأرقام مثل الدرج مع مكان للراحة عند كل قاعدة جديدة.",
      4,
    ),
    ...play(press("T", 3)),
    ["output", "A good curve"],
    ["wait", 1],
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "Count the seconds in which nothing happens. After a while, offer help. But only offer it.",
      "عُدّ الثواني التي لا يحدث فيها شيء. بعد مدة اعرض المساعدة. ولكن اعرضها فقط.",
      1,
    ),
    ...script("main.gd"),
    ...helping[0],
    say(
      "Your solver knows the way from every place. And if there is none any more, that is a good hint, too.",
      "يعرف برنامجك الطريق من كل مكان. وإذا لم يعد هناك طريق فهذه مساعدة جيدة أيضًا.",
      2,
    ),
    ...hint[0],
    say(
      "Follow the solution until a box moves. That is the box which comes next.",
      "اتبع الحل حتى يتحرك صندوق. هذا هو الصندوق التالي.",
      3,
    ),
    ...hint[1],
    say(
      "Put everything back, as if nothing had happened.",
      "أعد كل شيء إلى مكانه كأن شيئًا لم يحدث.",
      4,
    ),
    ...hint[2],
    say(
      "Go to level 3, make one step, and think. After ten seconds, the game offers help. Press H, and a frame shows the box.",
      "اذهب إلى المستوى 3 وتحرك خطوة وفكّر. بعد عشر ثوانٍ تعرض اللعبة المساعدة. اضغط H فيُظهر إطار الصندوق.",
      5,
    ),
    ...run,
    ...presses("N", 2, 0.4),
    ...walk("U", 0.3),
    ["wait", 10.6],
    ...press("H", 1.8),
    ...walk("RRRRURD", 0.25),
    ...press("H", 2.2),
    ["read"],
    ...stop,
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Somebody asks for a second hint, and gets the same one again.",
      "يطلب أحدهم مساعدة ثانية فيحصل على المساعدة نفسها.",
      1,
    ),
    ...play(press("N", 0.5), presses("H", 2, 1)),
    say(
      "So remember first if a box is marked already.",
      "لذلك تذكّر أولًا هل يوجد صندوق مُعلَّم بالفعل.",
      2,
    ),
    ...script("main.gd"),
    ...keep("7-s2", "main.gd")[0],
    say(
      "Only then, show also the side to which it has to go.",
      "عندها فقط أظهر أيضًا الجهة التي يجب أن يذهب إليها.",
      3,
    ),
    ...keep("7-s2", "main.gd")[1],
    say(
      "First the box, and then the arrow. Most people need only the first one.",
      "الصندوق أولًا ثم السهم. يحتاج معظم الناس إلى الأول فقط.",
      4,
    ),
    ...run,
    ...press("N", 0.5),
    ...walk("RRU", 0.3),
    ...presses("H", 2, 1.4),
    say(
      "Make the step, and the arrow goes away. The solution still belongs to the player.",
      "تحرك فيختفي السهم. ما زال الحل ملكًا للاعب.",
      5,
    ),
    ...walk("U", 0.6),
    ["wait", 0.8],
    ["read"],
    ...stop,
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "Your solver knows the best number for each level. Who reaches it gets three stars. Who comes near gets two.",
      "يعرف برنامجك أفضل رقم لكل مستوى. من يصل إليه يحصل على ثلاث نجوم. ومن يقترب يحصل على اثنتين.",
      1,
    ),
    ...script("main.gd"),
    ...saving[0],
    say(
      "Read the old stars, and keep the better number.",
      "اقرأ النجوم القديمة واحتفظ بالرقم الأفضل.",
      2,
    ),
    ...saving[1],
    say("Then save them.", "ثم احفظها.", 3),
    ...saving[2],
    say("Show them when the level is solved.", "اعرضها عندما يُحل المستوى.", 4),
    ...stars[0],
    say(
      "With a detour, there is one star. Everybody may go on. But some people press R, and look for the best way.",
      "مع الالتفاف توجد نجمة واحدة. يمكن للجميع المتابعة. لكن بعضهم يضغط R ويبحث عن أفضل طريق.",
      5,
    ),
    ...run,
    ...press("N", 0.4),
    ...walk("UDUDRRUUU", 0.25),
    ["wait", 1.4],
    ...press("R", 0.5),
    ...walk(WAY.around, 0.3),
    ["wait", 1.2],
    ["read"],
    ...stop,
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "This program draws rooms by chance. Zero of zero steps means: there is no solution. Most of them are rubbish.",
      "يرسم هذا البرنامج غرفًا بالصدفة. صفر من صفر خطوة يعني: لا يوجد حل. معظمها بلا قيمة.",
      1,
    ),
    ...play(presses("M", 4, 0.9)),
    say(
      "But you have a judge. Draw many rooms, and let the solver look at each of them.",
      "لكن لديك حَكَمًا. ارسم غرفًا كثيرة ودع البرنامج ينظر في كل واحدة منها.",
      2,
    ),
    ...script("maker.gd"),
    ...making[0],
    say("Keep the one with the longest way.", "احتفظ بصاحبة أطول طريق.", 3),
    ...making[1],
    say(
      "Press M. Two hundred rooms later, there is a real puzzle.",
      "اضغط M. بعد مئتي غرفة يظهر لغز حقيقي.",
      4,
    ),
    ...run,
    ...press("M", 3.5),
    say(
      "Press S, and see how it is solved. The program searches, and you choose. Good taste is still your job.",
      "اضغط S وشاهد كيف يُحل. البرنامج يبحث وأنت تختار. الذوق الجيد ما زال مهمتك.",
      5,
    ),
    ...press("S", 6.5),
    ["read"],
    ...stop,
  ]),
};
