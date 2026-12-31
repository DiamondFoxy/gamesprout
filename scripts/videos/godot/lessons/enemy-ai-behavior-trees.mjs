// The videos of the course Enemy AI & Behavior Trees, by lesson and task.
import * as c from "../../../learning-content/geese.mjs";
import { lineWith, number, pieces, run, say, stop } from "../moves.mjs";

const wait = (seconds) => ["wait", seconds];
const toggle = [["click", { tip: "Toggle distraction-free mode" }], wait(0.5)];
/** Opens a script in the whole window. */
const script = (name) => [["double", { item: name }], wait(0.9), ...toggle];
/** Goes back to the scene. */
const leave = [["key", "Ctrl+S"], ...toggle];
const select = (item) => [["click", { item }], wait(0.4)];
/** Runs the garden. The words are explained at "garden" in game.gd. */
const play = (words) => [...run, ["game", "garden", words], ["read"], ...stop];
/** The changes of a script. All of them are typed in this order. */
const typed = (task, name = "goose.gd", order) =>
  pieces(c.projects[task].start[name], c.projects[task].end[name], order);
/** Types a part in steps. Each new step begins with the line that has this text. */
function split(part, ...marks) {
  const [place, [, text]] = [part.slice(0, -1), part.at(-1)];
  const starts = marks.map((mark) => {
    const i = text.indexOf(mark);
    if (i < 0) throw Error("Not in the text: " + mark);
    const from = text.lastIndexOf("\n", i);
    return text[from - 1] === "\n" ? from - 1 : from;
  });
  return [0, ...starts].map((from, n) => [
    ...(n ? [] : place),
    ["code", text.slice(from, starts[n])],
  ]);
}
const lines = (task, name, first, last, label) =>
  lineWith(c.projects[task].start[name], first, last, label);
const open = [
  ["scene", "main.tscn"],
  wait(1),
  ["click", { tab: "2D" }],
  wait(0.5),
  ["click", { item: "Lawn" }],
  ["click", { text: "View" }],
  ["menu", "Frame Selection"],
  wait(0.5),
  ["click", { item: "Garden" }],
];
/** The finished scripts have to be as planned. */
const lesson = (task, steps, more = {}) => ({
  renderer: c.renderer(),
  place: [480, 300, 960, 540],
  files: c.filesOf(task),
  before: open,
  steps,
  makes: Object.fromEntries(
    Object.entries(c.projects[task].end).filter(
      ([name, text]) =>
        /\.gd$/.test(name) && text !== c.projects[task].start[name],
    ),
  ),
  ...more,
});

/** Gets seen near the first point, and hides in the hole. */
const SEEN = "150,440 =CHASE 64,476";
/** The same for a goose that needs a moment until it is sure. */
const SURE = "seen 64,476";
/** Waits behind the hedge, and makes a sound there. */
const BEHIND = "@290,350 110,400 150,260 178,220";
const round = split(typed("1-s1")[0], "func _physics", "func walk_to");
const rest = typed("1-s2");
const cone = typed("2-s1", "goose.gd", [0, 1, 2, 5, 3, 4, 6]);
const hedge = typed("2-s2", "goose.gd", [1, 0, 2]);
const states = typed("3-s1");
const chase = split(states[3], "		State.CHASE:");
const search = typed("3-s2");
const looks = split(search[3], "		State.SEARCH:");
const ears = typed("4-s1", "goose.gd", [2, 0, 1]);
const alarm = typed("4-s2", "goose.gd", [0, 1, 5, 2, 3, 4, 6]);
const guide = typed("5-s1", "goose.gd", [0, 2, 1]);
const mud = typed("5-s2");
const branch = split(typed("6-s1", "branch.gd")[0], "## All parts");
const tree = typed("6-s1", "goose.gd", [0, 2, 1, 3, 4, 5, 6, 8, 7]);
const bread = typed("6-s2", "goose.gd", [0, 2, 1]);
const eat = split(bread[2], "func eat");
const board = typed("7-s1", "flock.gd");
const call = typed("7-s1", "goose.gd", [1, 2, 3, 0]);
const circle = split(typed("7-s2", "flock.gd")[0], "## Away from");
const places = typed("7-s2");
const signs = typed("8-s1", "sign.gd");
const honk = typed("8-s1", "goose.gd", [3, 0, 1, 2]);
const fair = split(
  typed("8-s2", "fair.gd")[0],
  "func _unhandled",
  "## Plays one",
);

export default {
  "1-s1": lesson(
    "1-s1",
    [
      say(
        "You are the raccoon, and these pears look good. The goose does not care at all.",
        "أنت الراكون وهذه الإجاصات تبدو لذيذة. والإوزة لا تهتم على الإطلاق.",
        1,
      ),
      ...play("150,440 285,440 310,215 285,430 64,476 0.5"),
      say(
        "So it gets a round. Route has four points. The goose needs a speed, the next number, and the list of points.",
        "لذلك ستحصل على جولة. في Route أربع نقاط. تحتاج الإوزة إلى سرعة ورقم النقطة التالية وقائمة النقاط.",
        2,
      ),
      ...select("Route"),
      ...script("goose.gd"),
      ...round[0],
      say(
        "It walks to its point. When it is near, it takes the next number. After the last one, it begins again.",
        "تمشي إلى نقطتها. وعندما تقترب تأخذ الرقم التالي. وبعد الأخير تبدأ من جديد.",
        3,
      ),
      ...round[1],
      say(
        "Walking is a direction and a speed. The goose also turns that way.",
        "المشي هو اتجاه وسرعة. وتستدير الإوزة أيضًا إلى تلك الجهة.",
        4,
      ),
      ...round[2],
      ["read"],
      ...leave,
      say(
        "Look, it walks! But on the way to the last point, a hedge stops it.",
        "انظر، إنها تمشي! لكن في الطريق إلى النقطة الأخيرة يوقفها سياج.",
        5,
      ),
      ...play("@600,200 3"),
      say(
        "It only knows straight ways. So move Point4 to 600 and 430, where no hedge is between.",
        "إنها لا تعرف إلا الطرق المستقيمة. لذا انقل Point4 إلى 600 و 430 حيث لا يوجد سياج بينهما.",
        6,
      ),
      ["click", { tab: "2D" }],
      wait(0.6),
      ...select("Point4"),
      ...number("position", 600, 0, "Position"),
      ...number("position", 430, 1),
      say(
        "Now it walks around the hedge, again and again.",
        "الآن تدور حول السياج مرة بعد مرة.",
        7,
      ),
      ...play("@600,200 @600,430 2.5"),
    ],
    { has: { "main.tscn": ["position = Vector2(600, 430)"] } },
  ),
  "1-s2": lesson("1-s2", [
    say(
      "The goose never stops. It looks like a toy train.",
      "لا تتوقف الإوزة أبدًا. تبدو كقطار لعبة.",
      1,
    ),
    ...play("@290,430 2"),
    say(
      "Give it two seconds of rest, and two clocks. One counts down, and one counts up.",
      "أعطها ثانيتين من الراحة وساعتين. واحدة تعد تنازليًا وأخرى تعد تصاعديًا.",
      2,
    ),
    ...script("goose.gd"),
    ...rest[0],
    ...rest[1],
    say(
      "During a pause, it only looks around. Return leaves the function before it walks.",
      "أثناء التوقف تنظر حولها فقط. تغادر return الدالة قبل أن تمشي.",
      3,
    ),
    ...rest[2],
    say(
      "At each point, a new pause begins.",
      "وعند كل نقطة يبدأ توقف جديد.",
      4,
    ),
    ...rest[3],
    say(
      "The cosine swings between 1 and minus 1. So the goose turns left and right.",
      "يتأرجح جيب التمام بين 1 وناقص 1. لذلك تستدير الإوزة يسارًا ويمينًا.",
      5,
    ),
    ...rest[4],
    ["read"],
    ...leave,
    say(
      "Stop, look, go on. It only waits, but it seems to think. And you get a moment to run past.",
      "تتوقف وتنظر وتتابع. إنها تنتظر فقط لكنها تبدو كأنها تفكر. وأنت تحصل على لحظة لتمر.",
      6,
    ),
    ...play("@290,240 3.5"),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "Dance in front of the goose if you like. It is blind.",
      "ارقص أمام الإوزة إن شئت. إنها عمياء.",
      1,
    ),
    ...play("150,440 150,380 200,440 150,440 0.3"),
    say(
      "Eyes need two numbers: how far they see, and how many degrees to each side.",
      "تحتاج العينان إلى رقمين: إلى أي مدى تريان، وكم درجة إلى كل جانب.",
      2,
    ),
    ...script("goose.gd"),
    ...cone[0],
    ...cone[1],
    ...cone[2],
    say(
      "Then ask two questions. Is the raccoon near enough? And is it in front of the beak?",
      "ثم اطرح سؤالين. هل الراكون قريب بما يكفي؟ وهل هو أمام المنقار؟",
      3,
    ),
    ...cone[5],
    say(
      "Look at every step, keep the answer, and draw again.",
      "انظر في كل خطوة واحفظ الجواب وارسم من جديد.",
      4,
    ),
    ...cone[3],
    ...cone[4],
    say(
      "Show what the goose sees. Twelve triangles make a cone, and it is red while you are inside.",
      "أظهر ما تراه الإوزة. اثنا عشر مثلثًا تصنع مخروطًا، ويكون أحمر ما دمت داخله.",
      5,
    ),
    ...cone[6],
    ["read"],
    ...leave,
    say(
      "In front, it sees you. Behind its back, you are safe. Now you can see your danger.",
      "أمامها تراك. وخلف ظهرها أنت في أمان. الآن تستطيع رؤية الخطر.",
      6,
    ),
    ...play("150,440 0.8 @290,350 290,460 2"),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "Hide behind the hedge. The goose looks right through it, and that is not fair.",
      "اختبئ خلف السياج. تنظر الإوزة من خلاله مباشرة، وهذا ليس عدلًا.",
      1,
    ),
    ...play("150,400 160,190 @290,240 2.5"),
    say(
      "Send a ray in one direction. It ends at the first hedge, or at the end of the sight.",
      "أرسل شعاعًا في اتجاه واحد. ينتهي عند أول سياج أو عند نهاية النظر.",
      2,
    ),
    ...script("goose.gd"),
    ...hedge[1],
    say(
      "Now there is a third question: does the ray reach the raccoon?",
      "الآن يوجد سؤال ثالث: هل يصل الشعاع إلى الراكون؟",
      3,
    ),
    ...hedge[0],
    say(
      "The edge of the cone uses the same ray. So it ends where the sight ends.",
      "وتستخدم حافة المخروط الشعاع نفسه. لذلك تنتهي حيث ينتهي النظر.",
      4,
    ),
    ...hedge[2],
    ["read"],
    ...leave,
    say(
      "The same place, the same goose. The hedge cuts off the cone, and it stays yellow.",
      "المكان نفسه والإوزة نفسها. يقطع السياج المخروط فيبقى أصفر.",
      5,
    ),
    ...play("150,400 160,190 @290,240 2.5"),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "The goose sees you, and it does nothing about it.",
      "تراك الإوزة ولا تفعل شيئًا.",
      1,
    ),
    ...play("150,440 2"),
    say(
      "Give each kind of behavior a name. An enum is a list of such names.",
      "أعطِ كل نوع من السلوك اسمًا. و enum هي قائمة بهذه الأسماء.",
      2,
    ),
    ...script("goose.gd"),
    ...states[0],
    say(
      "Add a speed for running, and the state at the beginning.",
      "أضف سرعة للركض والحالة في البداية.",
      3,
    ),
    ...states[1],
    ...states[2],
    say(
      "In each state, write what the goose does, and what brings it into another state. It sees you? Chase.",
      "في كل حالة اكتب ما تفعله الإوزة وما ينقلها إلى حالة أخرى. هل تراك؟ إذن تطاردك.",
      4,
    ),
    ...chase[0],
    say(
      "In the chase, it runs to you. When it cannot see you, it goes back to its round.",
      "وفي المطاردة تركض إليك. وعندما لا تراك تعود إلى جولتها.",
    ),
    ...chase[1],
    ["read"],
    ...leave,
    say(
      "Patrol. Chase. And in your hole, nobody sees you, so it is patrol again.",
      "دورية ثم مطاردة. وفي جحرك لا يراك أحد فتعود الدورية.",
      5,
    ),
    ...play(SEEN + " 2.5"),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "You are in your hole, and the goose has already forgotten you. How silly!",
      "أنت في جحرك والإوزة نسيتك بالفعل. يا للسخافة!",
      1,
    ),
    ...play(SEEN + " 1.5"),
    say(
      "Add a third state, and how many seconds the goose is patient.",
      "أضف حالة ثالثة وعدد ثواني صبر الإوزة.",
      2,
    ),
    ...script("goose.gd"),
    ...search[0],
    ...search[1],
    say(
      "It needs a memory: a clue where you were, and hope that gets smaller.",
      "تحتاج إلى ذاكرة: دليل على مكانك الأخير وأمل يتناقص.",
      3,
    ),
    ...search[2],
    say(
      "While it sees you, it keeps your place. When it loses you, it begins to search there.",
      "ما دامت تراك تحفظ مكانك. وعندما تفقدك تبدأ البحث هناك.",
      4,
    ),
    ...looks[0],
    say(
      "Searching means: run to the clue, look around, and give up when there is no hope left.",
      "البحث يعني: اركض إلى الدليل وانظر حولك واستسلم عندما ينفد الأمل.",
      5,
    ),
    ...looks[1],
    say(
      "And this happens when a search begins.",
      "وهذا ما يحدث عندما يبدأ البحث.",
      6,
    ),
    ...search[4],
    ["read"],
    ...leave,
    say(
      "Now it stands at your hole and looks for you. Do not move! Then it gives up.",
      "الآن تقف عند جحرك وتبحث عنك. لا تتحرك! ثم تستسلم.",
      7,
    ),
    ...play(SEEN + " =SEARCH =PATROL 1.5"),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "The ring shows how far your steps can be heard. But the goose is deaf.",
      "تُظهر الحلقة إلى أي مدى تُسمع خطواتك. لكن الإوزة صمّاء.",
      1,
    ),
    ...play("@290,350 220,440 290,380 290,440 1"),
    say(
      "Running is loud, 130 pixels. Sneaking is only 25, and standing is silent.",
      "الركض عالي الصوت: 130 بكسل. والتسلل 25 فقط، والوقوف صامت.",
      2,
    ),
    ...script("raccoon.gd"),
    lines("4-s1", "raccoon.gd", "	noise = 0.0", "	noise = 0.0", "How loud it is"),
    ["read"],
    ...toggle,
    say(
      "The goose hears you when it is inside this ring.",
      "تسمعك الإوزة عندما تكون داخل هذه الحلقة.",
      3,
    ),
    ...script("goose.gd"),
    ...ears[2],
    say(
      "A sound only tells where, and not who. So the goose goes there and searches.",
      "الصوت يخبر عن المكان فقط لا عن الفاعل. لذلك تذهب الإوزة إلى هناك وتبحث.",
      4,
    ),
    ...ears[0],
    say(
      "Do the same while it searches. Each sound is a new clue.",
      "افعل الشيء نفسه أثناء البحث. كل صوت دليل جديد.",
      5,
    ),
    ...ears[1],
    ["read"],
    ...leave,
    say(
      "Run behind it, and it comes to look. Quickly home!",
      "اركض خلفها فتأتي لتنظر. أسرع إلى البيت!",
      6,
    ),
    ...play("@290,350 200,440 =SEARCH 64,476 2.5"),
    say(
      "Now hold Shift and sneak. The ring is tiny, and the goose hears nothing.",
      "والآن اضغط Shift وتسلل. الحلقة صغيرة جدًا والإوزة لا تسمع شيئًا.",
    ),
    ...play("@290,350 ~200,440 ~250,410 1"),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "One step into the cone, and it is already chasing. You had no chance to react.",
      "خطوة واحدة داخل المخروط وها هي تطاردك. لم تكن لديك فرصة للتصرف.",
      1,
    ),
    ...play("115,460 =CHASE 64,476 1.5"),
    say(
      "Give it an alarm between 0 and 1. 0 is calm, and 1 is sure.",
      "أعطها إنذارًا بين 0 و 1. الصفر هدوء والواحد يقين.",
      2,
    ),
    ...script("goose.gd"),
    ...alarm[0],
    ...alarm[1],
    say(
      "While it sees you, the alarm goes up, and faster when you are near. Out of sight, it goes down.",
      "ما دامت تراك يرتفع الإنذار، وأسرع عندما تكون قريبًا. وبعيدًا عن نظرها ينخفض.",
      3,
    ),
    ...alarm[5],
    say(
      "Now the question is not whether it sees you, but whether it is sure.",
      "الآن السؤال ليس هل تراك بل هل هي متأكدة.",
      4,
    ),
    ...alarm[2],
    ...alarm[3],
    ...alarm[4],
    say(
      "And the cone shows it to everybody, from yellow to red.",
      "ويُظهر المخروط ذلك للجميع، من الأصفر إلى الأحمر.",
      5,
    ),
    ...alarm[6],
    ["read"],
    ...leave,
    say(
      "The cone gets orange. Back! That was close. But if you stay, it becomes sure.",
      "يصبح المخروط برتقاليًا. تراجع! كان ذلك وشيكًا. لكن إن بقيت تصبح متأكدة.",
      6,
    ),
    ...play("125,450 0.2 64,476 1 seen 64,476 1.5"),
  ]),
  "5-s1": lesson(
    "5-s1",
    [
      say(
        "You make a sound behind the hedge. The goose runs straight at you, and the hedge wins.",
        "تصدر صوتًا خلف السياج. تركض الإوزة نحوك مباشرة ويفوز السياج.",
        1,
      ),
      ...play(BEHIND + " =SEARCH 2.5"),
      say(
        "It needs a map. Select Ground, and click Bake NavigationPolygon. Colored ground is free, with a gap at each hedge.",
        "إنها تحتاج إلى خريطة. اختر Ground واضغط Bake NavigationPolygon. الأرض الملونة سالكة مع فجوة عند كل سياج.",
        2,
      ),
      ...select("Ground"),
      [
        "click",
        { text: "Bake NavigationPolygon", cls: "Button" },
        "Bake NavigationPolygon",
      ],
      wait(1),
      ["read"],
      say(
        "The goose has a child called Guide. It finds ways on this map.",
        "للإوزة عقدة ابن اسمها Guide. وهي تجد الطرق على هذه الخريطة.",
        3,
      ),
      ...script("goose.gd"),
      ...guide[0],
      say(
        "Tell the guide your goal, and it answers with the next corner. The goose walks there.",
        "أخبر الدليل بهدفك فيجيبك بالزاوية التالية. وتمشي الإوزة إليها.",
        4,
      ),
      ...guide[2],
      say(
        "The guide stops a few steps early. So a point counts as reached at 20 pixels.",
        "يتوقف الدليل قبل الهدف بخطوات قليلة. لذا تُحسب النقطة مبلوغة عند 20 بكسل.",
        5,
      ),
      ...guide[1],
      ["read"],
      ...leave,
      say(
        "The same sound again. And now it comes around the hedge. Better run!",
        "الصوت نفسه مرة أخرى. والآن تأتي من حول السياج. من الأفضل أن تهرب!",
        6,
      ),
      ...play(BEHIND + " =SEARCH 0.7 110,60 330,50 1.2"),
    ],
    {
      // The map is baked: it has more than one part.
      has: {
        "main.tscn": ['id="ground"]\nvertices = PackedVector2Array('],
      },
    },
  ),
  "5-s2": lesson(
    "5-s2",
    [
      say(
        "Today, the round leads past the mud. And the goose walks right through the middle.",
        "اليوم تمر الجولة بجانب الوحل. والإوزة تمشي في وسطه مباشرة.",
        1,
      ),
      ...play("@800,410 0.8"),
      say(
        "What is it thinking? Draw its plan. The way is a list of corners, with lines between them.",
        "بماذا تفكر؟ ارسم خطتها. الطريق قائمة زوايا بينها خطوط.",
        2,
      ),
      ...script("goose.gd"),
      ...mud[0],
      ["read"],
      ...leave,
      say(
        "Mud is a region of its own. A travel cost of 4 means: one step here counts like four on the grass.",
        "الوحل منطقة مستقلة. وتكلفة السير 4 تعني أن الخطوة هنا تساوي أربعًا على العشب.",
        3,
      ),
      ["click", { tab: "2D" }],
      wait(0.6),
      ...select("Mud"),
      ...number("travel_cost", 4, 0, "Travel Cost"),
      say(
        "Look at the blue line. The way around is longer, but it is faster. Now the goose looks clever.",
        "انظر إلى الخط الأزرق. الطريق حول الوحل أطول لكنه أسرع. الآن تبدو الإوزة ذكية.",
        4,
      ),
      ...play("@850,400 1"),
    ],
    { has: { "main.tscn": ["travel_cost = 4.0"] } },
  ),
  "6-s1": lesson("6-s1", [
    say(
      "Three states, and the same questions in several places. Each new state makes this longer.",
      "ثلاث حالات والأسئلة نفسها في عدة أماكن. وكل حالة جديدة تجعل هذا أطول.",
      1,
    ),
    ...script("goose.gd"),
    lines(
      "6-s1",
      "goose.gd",
      "	match state",
      "				state = State.PATROL",
      "All states",
    ),
    ["read"],
    ...toggle,
    say(
      "A tree needs only two kinds of knots. The first one asks its parts, until one says yes.",
      "تحتاج الشجرة إلى نوعين فقط من العقد. الأولى تسأل أجزاءها حتى يقول أحدها نعم.",
      2,
    ),
    ...script("branch.gd"),
    ...branch[0],
    say(
      "The second one needs a yes from every part. With one no, it stops.",
      "والثانية تحتاج إلى نعم من كل جزء. ومع أول لا تتوقف.",
      3,
    ),
    ...branch[1],
    ["read"],
    ["key", "Ctrl+S"],
    ...toggle,
    say(
      "This is the whole goose: sure? Chase. A clue? Search. Otherwise, patrol.",
      "هذه هي الإوزة كلها: متأكدة؟ طاردي. لديك دليل؟ ابحثي. وإلا فقومي بالدورية.",
      4,
    ),
    ...script("goose.gd"),
    ...tree[0],
    ...tree[2],
    say(
      "The state and the whole match can go. One line asks the tree.",
      "يمكن حذف الحالة وكل match. سطر واحد يسأل الشجرة.",
      5,
    ),
    ...tree[1],
    ...tree[3],
    say(
      "Patrol now says what it does, and answers yes. The other parts are ready below.",
      "تقول الدورية الآن ما تفعله وتجيب بنعم. والأجزاء الأخرى جاهزة في الأسفل.",
      6,
    ),
    ...tree[4],
    ...tree[5],
    ...tree[6],
    say(
      "Eyes and ears fill the memory at one place.",
      "تملأ العينان والأذنان الذاكرة في مكان واحد.",
      7,
    ),
    ...tree[8],
    ...tree[7],
    ["read"],
    ...leave,
    say(
      "Chase, search, patrol. It behaves as before, but now you can read it like a sentence.",
      "مطاردة ثم بحث ثم دورية. تتصرف كما كانت لكنك تستطيع الآن قراءتها كجملة.",
      8,
    ),
    ...play(SURE + " =SEARCH =PATROL 1"),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "Press B to drop some bread. The goose does not even look at it.",
      "اضغط B لإسقاط قطعة خبز. لا تنظر الإوزة إليها حتى.",
      1,
    ),
    ...play("150,440 B 64,476 3"),
    say(
      "A new branch needs a question: is there bread nearby?",
      "يحتاج الفرع الجديد إلى سؤال: هل يوجد خبز قريب؟",
      2,
    ),
    ...script("goose.gd"),
    ...bread[0],
    ...eat[0],
    say(
      "And an action: go there, and eat until nothing is left.",
      "وإلى فعل: اذهبي إليه وكلي حتى لا يبقى شيء.",
      3,
    ),
    ...eat[1],
    say(
      "Put it at the very top. For this goose, bread is more important than you.",
      "ضعه في الأعلى تمامًا. فالخبز أهم منك عند هذه الإوزة.",
      4,
    ),
    ...bread[1],
    ["read"],
    ...leave,
    say(
      "It chases you, you drop the bread, and it forgets everything. Two functions and one line.",
      "تطاردك فتُسقط الخبز فتنسى كل شيء. دالتان وسطر واحد.",
      5,
    ),
    ...play("seen B 64,476 =EAT 4"),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "Now there are three geese. One chases you, and the others know nothing about it.",
      "الآن توجد ثلاث إوزات. واحدة تطاردك والأخريان لا تعرفان شيئًا.",
      1,
    ),
    ...play(SURE + " 3"),
    say(
      "Give them a common board. It keeps one place, and how long this news is fresh.",
      "أعطها لوحة مشتركة. تحفظ مكانًا واحدًا ومدة بقاء الخبر حديثًا.",
      2,
    ),
    ...script("flock.gd"),
    ...board[0],
    ["read"],
    ["key", "Ctrl+S"],
    ...toggle,
    say(
      "Whoever chases you writes your place on the board.",
      "من تطاردك تكتب مكانك على اللوحة.",
      3,
    ),
    ...script("goose.gd"),
    ...call[1],
    ...call[2],
    say(
      "The others ask: is there fresh news, and is it near? Then they run there and look around.",
      "وتسأل الأخريات: هل يوجد خبر حديث وهل هو قريب؟ عندها تركض إلى هناك وتنظر حولها.",
      4,
    ),
    ...call[3],
    say(
      "This branch belongs below the chase. Who sees you does not have to ask.",
      "مكان هذا الفرع تحت المطاردة. فمن يراك لا يحتاج إلى السؤال.",
      5,
    ),
    ...call[0],
    ["read"],
    ...leave,
    say(
      "One sees you, and help comes running. This board is called a blackboard.",
      "تراك واحدة فتأتي المساعدة راكضة. تُسمى هذه اللوحة blackboard.",
      6,
    ),
    ...play(SURE + " =HELP 4"),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "They all run to the same place, and end up on one heap.",
      "تركض كلها إلى المكان نفسه وتنتهي في كومة واحدة.",
      1,
    ),
    ...play(SURE + " =HELP 3.5"),
    say(
      "Divide a circle around the raccoon. The nearest goose keeps its side, and the others get the next parts.",
      "قسّم دائرة حول الراكون. تحتفظ أقرب إوزة بجهتها وتأخذ الأخريات الأجزاء التالية.",
      2,
    ),
    ...script("flock.gd"),
    ...circle[0],
    say(
      "And push geese apart that are too close. The closer they are, the stronger the push.",
      "وأبعد الإوزات القريبة جدًا عن بعضها. كلما اقتربت زادت قوة الدفع.",
      3,
    ),
    ...circle[1],
    ["read"],
    ["key", "Ctrl+S"],
    ...toggle,
    say(
      "Helping geese now ask for their own place.",
      "تسأل الإوزات المساعِدة الآن عن مكانها الخاص.",
      4,
    ),
    ...script("goose.gd"),
    ...places[0],
    say(
      "The push is mixed into every step. limit_length keeps the speed honest.",
      "يُمزج الدفع في كل خطوة. وتحافظ limit_length على السرعة الصحيحة.",
      5,
    ),
    ...places[1],
    ["read"],
    ...leave,
    say(
      "Now they stand around your hole. It looks like a clever plan, but each one only knows its place.",
      "الآن تقف حول جحرك. تبدو خطة ذكية لكن كل واحدة تعرف مكانها فقط.",
      6,
    ),
    ...play(SURE + " =HELP 3.5"),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "You see everything that the geese think. That is good for you, but too much for players.",
      "ترى كل ما تفكر به الإوزات. هذا جيد لك لكنه كثير على اللاعبين.",
      1,
    ),
    ...play(SURE + " 2"),
    say(
      "Players need small signs. Only what is special gets one.",
      "يحتاج اللاعبون إلى علامات صغيرة. والمميز فقط يأخذ علامة.",
      2,
    ),
    ...script("sign.gd"),
    ...signs[0],
    ...signs[1],
    say(
      "With thoughts, it shows the word. Without them, it shows the sign.",
      "مع الأفكار تظهر الكلمة. وبدونها تظهر العلامة.",
      3,
    ),
    ...signs[2],
    ...signs[3],
    ["read"],
    ["key", "Ctrl+S"],
    ...toggle,
    say(
      "Hide the cone and the line, too. The garden already knows the key F1.",
      "أخفِ المخروط والخط أيضًا. فالحديقة تعرف المفتاح F1 بالفعل.",
      4,
    ),
    ...script("goose.gd"),
    ...honk[3],
    say(
      "And be fair. When a chase begins, the goose stands still for half a second first.",
      "وكن عادلًا. عندما تبدأ المطاردة تقف الإوزة أولًا نصف ثانية.",
      5,
    ),
    ...honk[0],
    ...honk[1],
    ...honk[2],
    ["read"],
    ...leave,
    say(
      "F1, and only the signs are left. A shock, a moment to run, and a goose that wonders where you are.",
      "اضغط F1 فتبقى العلامات فقط. صدمة ثم لحظة للهرب ثم إوزة تتساءل أين أنت.",
      6,
    ),
    ...play("F1 seen 0.2 64,476 =? 3"),
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "Is the garden fair? You know it by heart, so ask somebody else. This test player is ready for you.",
      "هل الحديقة عادلة؟ أنت تحفظها فاسأل غيرك. هذا اللاعب الآلي جاهز لك.",
      1,
    ),
    ...script("bot.gd"),
    lines("8-s2", "bot.gd", "# A test", "# and runs", "What it can do"),
    ["read"],
    ...toggle,
    say(
      "Write three levels. Only three numbers change: how far a goose sees, how fast it runs, and how slowly it understands.",
      "اكتب ثلاثة مستويات. تتغير ثلاثة أرقام فقط: مدى الرؤية وسرعة الركض وبطء الفهم.",
      2,
    ),
    ...script("fair.gd"),
    ...fair[0],
    say(
      "T starts the test, twenty times as fast. Each level gets ten nights.",
      "يبدأ T الاختبار بسرعة عشرين ضعفًا. وكل مستوى يحصل على عشر ليالٍ.",
      3,
    ),
    ...fair[1],
    say(
      "One night ends when the raccoon is caught, or home with all pears, or when the sun comes up.",
      "تنتهي الليلة عندما يُمسك الراكون أو يعود بكل الإجاصات أو تشرق الشمس.",
      4,
    ),
    ...fair[2],
    ["read"],
    ...leave,
    say(
      "Press T, and look at that. Thirty nights in about a minute.",
      "اضغط T وانظر إلى ذلك. ثلاثون ليلة في نحو دقيقة.",
      5,
    ),
    ...run,
    ["game", "garden", "T 1 done 0.5"],
    ["read"],
    ...stop,
    say(
      "Easy catches rarely, and hard catches often. If it is also fun, only people can tell you.",
      "السهل نادرًا ما يمسك والصعب يمسك كثيرًا. أما المتعة فلا يخبرك بها إلا الناس.",
      6,
    ),
    ["output", "Caught"],
    ["read"],
  ]),
};
