// The videos of the course Your First Game Jam, by lesson and task.
import * as c from "../../../learning-content/jam.mjs";
import { lineWith, number, pieces, run, say, stop } from "../moves.mjs";

const wait = (seconds) => ["wait", seconds];
const toggle = [["click", { tip: "Toggle distraction-free mode" }], wait(0.5)];
/** Opens a script in the whole window. */
const script = (name) => [["double", { item: name }], wait(0.9), ...toggle];
/** Goes back to the scene. */
const leave = [["key", "Ctrl+S"], ...toggle];
const hold = (keys, seconds) => ["game", "hold", keys, seconds];
const press = (key, after = 1) => [["game", "hold", [key], 0.05], wait(after)];
/** Rolls down the hill by itself: seconds, and eat, break or crash. */
const roll = (seconds, want = "eat") => [["game", "snow", seconds, want]];
const play = (...moves) => [
  ...run,
  ...moves.flatMap((move) => (Array.isArray(move[0]) ? move : [move])),
  ["read"],
  ...stop,
];
const keep = (task, name = "main.gd", order) =>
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
const open = [
  ["scene", "main.tscn"],
  wait(1),
  ["click", { tab: "2D" }],
  wait(0.6),
  ["click", { item: "Main" }],
  ["click", { text: "View" }],
  ["menu", "Center Selection"],
  wait(0.4),
];
/** The finished scripts have to be as planned. */
const lesson = (task, steps, more = {}) => ({
  renderer: c.renderer(),
  place: [480, 300, 960, 540],
  files: c.filesOf(task),
  settings: c.settingsOf(task),
  before: task < "2" ? [] : open,
  steps,
  makes: Object.fromEntries(
    Object.entries(c.projects[task].end).filter(
      ([name, text]) =>
        /\.(gd|md)$/.test(name) && text !== c.projects[task].start[name],
    ),
  ),
  ...more,
});

export const tools = { c, keep, split, script, leave, play, roll, press, hold };
export { lesson, lineWith, number, say, wait };

/** A new script, without its first line, which Godot writes itself. */
const rest = (task, name) => {
  const text = c.projects[task].end[name].trimEnd();
  return text.slice(text.indexOf("\n"));
};
const attach = [
  ["click", { tip: "Attach a new or existing script" }, "Attach Script"],
  wait(0.8),
  // Without a template
  ["click", { at: [804, 401] }],
  ["click", { text: "Create", cls: "Button" }],
  wait(1),
  ...toggle,
];
const start = press("Enter", 0.3);
const hill = rest("2-s2", "main.gd");
const cutHill = hill.indexOf("\n\nfunc add_thing");
const grows = keep("3-s1");
const plays = keep("3-s2");
const fast = keep("4-s1");
const star = keep("4-s2");
const juice = keep("5-s2", "main.gd", [4, 0, 1, 2, 3]);
const loud = keep("6-s1");
const keys = keep("6-s2");
const many = (parts) => parts.flat();
const sound = (name, file, volume) => [
  ["click", { item: "Main" }],
  ["click", { tip: "Add/Create a New Node" }],
  ["type", "AudioStreamPlayer"],
  wait(0.6),
  ["click", { text: "Create", cls: "Button" }, "Create " + name],
  wait(0.5),
  ["key", "F2"],
  ["type", name],
  ["key", "Enter"],
  wait(0.3),
  ["show", { prop: "stream" }, "Stream of " + name],
  ["drag", { item: file }, { prop: "stream" }],
  wait(0.4),
  ...number("volume_db", volume, 0, "Volume dB"),
];
/** Begins with the project that another video has made, and with its build. */
const goesOn = (task) => ({
  start: "your-first-game-jam-" + task,
  files: {},
  settings: "",
});
/** Opens the window Export. */
const exporting = [
  ["click", { menubar: "Project" }],
  ["menu", "Export..."],
  wait(1.2),
];
const plan = split(keep("1-s1", "plan.md")[0], "## Ideas", "## Chosen");
const cut = split(
  keep("1-s2", "plan.md")[0],
  "## Only if",
  "## Not in",
  "## Hours",
);

export default {
  "1-s1": lesson("1-s1", [
    say(
      "A game jam gives you a theme and a short time. Our practice jam has 48 hours, and its theme is Bigger.",
      "يمنحك الـ Game Jam موضوعًا ووقتًا قصيرًا. مدة تدريبنا 48 ساعة وموضوعه Bigger أي أكبر.",
      1,
    ),
    ...script("plan.md"),
    ...plan[0],
    say(
      "Write down ideas for ten minutes, and do not judge them. The first ones are the ones that everybody has.",
      "اكتب أفكارًا لمدة عشر دقائق ولا تحكم عليها. الأفكار الأولى هي التي تخطر للجميع.",
      2,
    ),
    ...plan[1],
    say(
      "Now choose one. Can you say in two sentences what the player does, and why the theme is in it?",
      "اختر الآن واحدة. هل تستطيع أن تقول في جملتين ماذا يفعل اللاعب ولماذا يظهر الموضوع فيها؟",
      3,
    ),
    ...plan[2],
    ["read"],
    say(
      "Small, it must avoid trees. Large, it breaks them. So the theme is the rule, and not only the picture.",
      "وهي صغيرة عليها تجنب الأشجار، وهي كبيرة تكسرها. هكذا يصبح الموضوع هو القاعدة وليس الصورة فقط.",
      4,
    ),
    ["read"],
    ...leave,
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "Most jam games fail because they are too large. So cut your idea before you begin.",
      "تفشل معظم ألعاب الـ Jam لأنها كبيرة جدًا. لذلك قلّص فكرتك قبل أن تبدأ.",
      1,
    ),
    ...script("plan.md"),
    say(
      "Must: without these four things, it is not a game. Everything else has to wait.",
      "Must: دون هذه الأشياء الأربعة ليست لعبة. كل شيء آخر عليه أن ينتظر.",
      2,
    ),
    ...cut[0],
    ...cut[1],
    say(
      "Not in this jam is the most important list. It saves your Sunday.",
      "قائمة Not in this jam هي الأهم. إنها تنقذ يومك الأخير.",
      3,
    ),
    ...cut[2],
    say(
      "Give each part its hours, and plan the first finished build long before the end.",
      "أعطِ كل جزء ساعاته، وخطط لأول نسخة جاهزة قبل النهاية بوقت طويل.",
      4,
    ),
    ...cut[3],
    ["read"],
    ...leave,
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "Saturday morning. No pictures yet: a white circle is a good snowball.",
      "صباح السبت. لا صور بعد: دائرة بيضاء كرة ثلج جيدة.",
      1,
    ),
    ["click", { item: "Main" }],
    ["click", { tip: "Add/Create a New Node" }],
    ["type", "Node2D"],
    wait(0.6),
    ["click", { text: "Create", cls: "Button" }, "Create Node2D"],
    wait(0.5),
    ["key", "F2"],
    ["type", "Ball"],
    ["key", "Enter"],
    wait(0.3),
    ["unfold", "Transform", "position"],
    ...number("position", 480, 0, "Position"),
    ...number("position", 130, 1),
    say(
      "Give it a script with the name ball.gd.",
      "أعطها سكربتًا باسم ball.gd.",
      2,
    ),
    ["click", { tip: "Attach a new or existing script" }, "Attach Script"],
    wait(0.8),
    ["click", { at: [804, 401] }],
    ["click", { text: "Create", cls: "Button" }],
    wait(1),
    ...toggle,
    say(
      "It goes left and right with the arrow keys, stays on the hill, and draws a circle.",
      "تتحرك يمينًا ويسارًا بمفاتيح الأسهم وتبقى على التل وترسم دائرة.",
      3,
    ),
    ["caret", 1, -1],
    ["code", rest("2-s1", "ball.gd")],
    ["read"],
    ...leave,
    say(
      "Run it. Ten minutes, and you can already steer something.",
      "شغّل اللعبة. عشر دقائق وتستطيع توجيه شيء ما.",
      4,
    ),
    ...play(hold(["Right"], 0.9), hold(["Left"], 1.4), hold(["Right"], 0.6)),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "The ball does not roll down. The hill comes up instead, which looks the same and is much easier.",
      "الكرة لا تتدحرج إلى الأسفل. بل يصعد التل إليها، وهذا يبدو متماثلًا وهو أسهل بكثير.",
      1,
    ),
    ["double", { item: "thing.gd" }],
    wait(1),
    lineWith(
      c.projects["2-s2"].start["thing.gd"],
      "func _draw",
      "draw_circle",
      "A circle for each thing",
    ),
    say(
      "thing.gd is ready: blue circles are snow, and green ones are trees. Give Main a script of its own.",
      "الملف thing.gd جاهز: الدوائر الزرقاء ثلج والخضراء أشجار. أعطِ Main سكربتًا خاصًا به.",
      2,
    ),
    ["click", { item: "Main" }],
    ...attach,
    say(
      "Count the seconds until the next thing, and move all things up. What is far above goes away.",
      "عُدّ الثواني حتى الشيء التالي وحرّك كل الأشياء إلى الأعلى. وما يبتعد فوقًا يختفي.",
      3,
    ),
    ["caret", 1, -1],
    ["code", hill.slice(0, cutHill)],
    say(
      "Each new thing begins below the window: a tree in 4 of 10 cases, and snow otherwise.",
      "يبدأ كل شيء جديد أسفل النافذة: شجرة في 4 من 10 حالات، وثلج في غير ذلك.",
      4,
    ),
    ["code", hill.slice(cutHill)],
    ["read"],
    ...leave,
    say(
      "The hill moves. Nothing happens yet when they touch, but you can feel the speed already.",
      "التل يتحرك. لا يحدث شيء عند التلامس بعد، لكنك تشعر بالسرعة.",
      5,
    ),
    ...play(...roll(7)),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "Now the theme: Bigger. Whenever the radius changes, it stays between two limits, and the ball is drawn again.",
      "الآن الموضوع: Bigger. كلما تغير radius بقي بين حدين ورُسمت الكرة من جديد.",
      1,
    ),
    ...script("ball.gd"),
    ...many(keep("3-s1", "ball.gd")),
    ["read"],
    ...leave,
    say(
      "In main.gd, compare the distance with both sizes. Smaller means that they touch.",
      "في main.gd قارن المسافة بالحجمين. إذا كانت أصغر فهما يتلامسان.",
      2,
    ),
    ...script("main.gd"),
    ...grows[0],
    ...grows[1],
    say(
      "Snow makes the ball larger. From 40 on, a tree breaks and costs some snow. Below, the game begins again.",
      "الثلج يكبّر الكرة. من 40 فما فوق تنكسر الشجرة وتكلف بعض الثلج. وتحتها تبدأ اللعبة من جديد.",
      3,
    ),
    ...grows[2],
    ["read"],
    ...leave,
    say(
      "Eat seven times, and the trees are not dangerous anymore. This moment is the whole game.",
      "كُل سبع مرات ولن تبقى الأشجار خطيرة. هذه اللحظة هي اللعبة كلها.",
      4,
    ),
    ...play(...roll(9), ...roll(5, "break")),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "A game needs a beginning, an end and a reason to try again. The labels Title and Points are in the scene already.",
      "تحتاج اللعبة إلى بداية ونهاية وسبب للمحاولة من جديد. العنصران Title وPoints موجودان في المشهد.",
      1,
    ),
    ["click", { item: "Title" }],
    wait(1),
    say(
      "playing tells whether the hill moves. Without it, _process stops at once.",
      "يخبر playing هل يتحرك التل. من دونه تتوقف _process فورًا.",
      2,
    ),
    ...script("main.gd"),
    ...plays[0],
    ...plays[1],
    say(
      "Snow is worth 1 point, and a broken tree 5. So large balls play with more risk.",
      "الثلج بنقطة واحدة والشجرة المكسورة بخمس. لذلك تلعب الكرات الكبيرة بمخاطرة أكبر.",
      3,
    ),
    ...plays[2],
    ...plays[3],
    ...plays[4],
    ...plays[5],
    say(
      "start clears the hill and sets everything back. end shows the points. Enter brings you from one to the other.",
      "تنظف start التل وتعيد كل شيء. وتعرض end النقاط. ومفتاح Enter ينقلك من هذه إلى تلك.",
      4,
    ),
    ...plays[6],
    ["read"],
    ...leave,
    say(
      "Saturday noon: this is a complete game. From now on, you could submit at any time.",
      "ظهر السبت: هذه لعبة كاملة. من الآن تستطيع تسليمها في أي وقت.",
      5,
    ),
    ...play(
      wait(1),
      ...start,
      ...roll(6),
      ...roll(8, "crash"),
      wait(1.6),
      ...start,
      ...roll(2),
    ),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "After one minute, the game is boring, because nothing changes. Let it get faster.",
      "بعد دقيقة تصبح اللعبة مملة لأن لا شيء يتغير. اجعلها تتسارع.",
      1,
    ),
    ...script("main.gd"),
    ...fast[0],
    ...fast[1],
    say(
      "7 more in each second, but never more than 640. A limit keeps it possible.",
      "زيادة 7 في كل ثانية لكن دون تجاوز 640. الحد يبقيها ممكنة.",
      2,
    ),
    ["read"],
    say(
      "The faster the hill, the sooner comes the next thing. So the gaps stay equally large, and always fair.",
      "كلما أسرع التل جاء الشيء التالي أبكر. هكذا تبقى الفجوات متساوية وعادلة دائمًا.",
      3,
    ),
    ...fast[2],
    say(
      "And each round begins slowly again.",
      "وتبدأ كل جولة ببطء من جديد.",
      4,
    ),
    ...fast[3],
    ["read"],
    ...leave,
    say(
      "Play three rounds yourself. If you reach one minute each time, take a larger number than 7.",
      "العب ثلاث جولات بنفسك. إذا وصلت إلى دقيقة كل مرة فخذ رقمًا أكبر من 7.",
      5,
    ),
    ...play(...start, ...roll(14, "break")),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "It is Saturday evening, and you have two hours left. So one thing from the second list may come in: the star.",
      "مساء السبت وبقيت لك ساعتان. إذن يمكن إدخال شيء واحد من القائمة الثانية: النجمة.",
      1,
    ),
    ...script("thing.gd"),
    ...many(keep("4-s2", "thing.gd")),
    wait(0.8),
    ...leave,
    say(
      "safe counts five seconds down. As long as it is above 0, the ball is golden.",
      "يعد safe خمس ثوانٍ تنازليًا. وما دام فوق 0 تكون الكرة ذهبية.",
      2,
    ),
    ...script("main.gd"),
    ...star[0],
    ...star[1],
    say(
      "One of twenty things is a star. Rare things feel like a present.",
      "واحد من كل عشرين شيئًا نجمة. الأشياء النادرة تشبه الهدية.",
      3,
    ),
    ...star[2],
    say(
      "With a star, even a small ball breaks trees.",
      "مع النجمة حتى الكرة الصغيرة تكسر الأشجار.",
      4,
    ),
    ...star[3],
    ...star[4],
    ["read"],
    ...leave,
    say(
      "Stop here for today. Sleep is part of the plan, too.",
      "توقف هنا اليوم. النوم جزء من الخطة أيضًا.",
      5,
    ),
    ...play(...start, ...roll(12, "break")),
  ]),
  "5-s1": lesson(
    "5-s1",
    [
      say(
        "Sunday morning: five pictures in one style. Few colors and the same dark line make them belong together.",
        "صباح الأحد: خمس صور بأسلوب واحد. ألوان قليلة والخط الداكن نفسه تجعلها متناسقة.",
        1,
      ),
      ["click", { item: "tree.svg" }],
      wait(0.8),
      say(
        "Select Hill, and drag hill.svg onto Texture.",
        "حدد Hill واسحب hill.svg إلى Texture.",
        2,
      ),
      ["click", { item: "Hill" }],
      wait(0.4),
      ["show", { prop: "texture" }, "Texture"],
      ["drag", { item: "hill.svg" }, { prop: "texture" }],
      wait(0.6),
      say(
        "Draw the ball with its picture, as large as its radius. And let it turn: a small ball turns faster.",
        "ارسم الكرة بصورتها وبحجم radius. واجعلها تدور: الكرة الصغيرة تدور أسرع.",
        3,
      ),
      ...script("ball.gd"),
      ...many(keep("5-s1", "ball.gd")),
      ["read"],
      ...leave,
      say(
        "In thing.gd, pictures take the place of the colors. Their middle lies on the place of the thing.",
        "في thing.gd تحل الصور محل الألوان. ومنتصفها يقع على مكان الشيء.",
        4,
      ),
      ...script("thing.gd"),
      ...many(keep("5-s1", "thing.gd")),
      ["read"],
      ...leave,
      say(
        "The rules are the same as yesterday, and it looks like a new game.",
        "القواعد هي نفسها كالأمس، لكنها تبدو لعبة جديدة.",
        5,
      ),
      ...play(...start, ...roll(10, "break")),
    ],
    { has: { "main.tscn": ["hill.svg"] } },
  ),
  "5-s2": lesson("5-s2", [
    say(
      "An hour for the feeling. First, the ball gets flat when it eats, and becomes round again.",
      "ساعة للإحساس. أولًا تنضغط الكرة عندما تأكل ثم تستدير من جديد.",
      1,
    ),
    ...script("ball.gd"),
    ...many(keep("5-s2", "ball.gd")),
    ["read"],
    ...leave,
    say(
      "Then write shake and burst. The whole hill shakes for a quarter of a second, and Flakes throws snow.",
      "ثم اكتب shake وburst. يهتز التل كله ربع ثانية، وينثر Flakes الثلج.",
      2,
    ),
    ...script("main.gd"),
    ...juice.at(-1),
    say(
      "Call them where something happens: a little for a broken tree, and a lot for a crash.",
      "استدعهما حيث يحدث شيء: قليلًا للشجرة المكسورة وكثيرًا للاصطدام.",
      3,
    ),
    ...many(juice.slice(0, -1)),
    ["read"],
    ...leave,
    say(
      "Three small answers, and each touch counts. Compare it with this morning.",
      "ثلاث استجابات صغيرة فيصبح لكل لمسة معنى. قارنها بهذا الصباح.",
      4,
    ),
    ...play(...start, ...roll(11, "break"), ...roll(6, "crash"), wait(0.8)),
  ]),
  "6-s1": lesson(
    "6-s1",
    [
      say(
        "Two sounds are enough for a jam: one for good things, and one for bad ones. Add a player for eat.wav.",
        "صوتان يكفيان للـ Jam: واحد للأشياء الجيدة وآخر للسيئة. أضف مشغلًا للملف eat.wav.",
        1,
      ),
      ...sound("Eat", "eat.wav", -8),
      say(
        "And a second one for crash.wav. Keep both quiet: many players wear headphones.",
        "وثانيًا للملف crash.wav. أبقهما هادئين: كثير من اللاعبين يضعون سماعات.",
        2,
      ),
      ...sound("Crash", "crash.wav", -4),
      say(
        "Play each one in the line where it happens.",
        "شغّل كل صوت في السطر الذي يحدث فيه الأمر.",
        3,
      ),
      ...script("main.gd"),
      ...many(loud),
      ["read"],
      ...leave,
      say(
        "Listen: you know without looking whether it was snow or a tree.",
        "استمع: تعرف دون النظر هل كان ثلجًا أم شجرة.",
        4,
      ),
      ...play(...start, ...roll(11, "break"), ...roll(6, "crash"), wait(0.8)),
    ],
    { sound: true, has: { "main.tscn": ["eat.wav", "crash.wav"] } },
  ),
  "6-s2": lesson(
    "6-s2",
    [
      say(
        "Somebody will open your game who knows nothing about it. Tell them the keys on the first screen.",
        "سيفتح لعبتك شخص لا يعرف عنها شيئًا. أخبره بالمفاتيح على الشاشة الأولى.",
        1,
      ),
      ...script("main.gd"),
      ...keys[0],
      say(
        "And M switches the sound off. People who test forty games in a row will thank you.",
        "والمفتاح M يوقف الصوت. من يجرب أربعين لعبة متتالية سيشكرك.",
        2,
      ),
      ...keys[1],
      ["read"],
      say(
        "Master is the bus through which all sounds go. So one line is enough for everything.",
        "Master هو المسار الذي تمر عبره كل الأصوات. لذلك يكفي سطر واحد لكل شيء.",
        3,
      ),
      ...leave,
      say(
        "Start with sound, and press M in the middle. The game goes on in silence.",
        "ابدأ بالصوت واضغط M في المنتصف. تستمر اللعبة بصمت.",
        4,
      ),
      ...play(
        wait(2),
        ...start,
        ...roll(5, "break"),
        ...press("M", 0.1),
        ...roll(5, "break"),
      ),
    ],
    { sound: true },
  ),
  "7-s1": lesson(
    "7-s1",
    [
      say(
        "After lunch, we have added a best score, and moved the help into a file of its own: help.txt.",
        "بعد الغداء أضفنا أفضل نتيجة ونقلنا نص المساعدة إلى ملف خاص: help.txt.",
        1,
      ),
      ...play(
        wait(0.6),
        ...start,
        ...roll(5, "break"),
        ...roll(8, "crash"),
        wait(1),
      ),
      ...play(wait(2)),
      say(
        "Now the first build. Open Export in the menu Project, and add a preset for Windows Desktop.",
        "الآن أول نسخة جاهزة. افتح Export من قائمة Project وأضف إعدادًا لـ Windows Desktop.",
        2,
      ),
      ...exporting,
      ["click", { text: "Add..." }, "Add..."],
      ["menu", "Windows Desktop"],
      wait(1),
      say(
        "Press Export Project. Make a folder with the name build, switch Export With Debug off, and save.",
        "اضغط Export Project. أنشئ مجلدًا باسم build وأوقف Export With Debug ثم احفظ.",
        3,
      ),
      [
        "click",
        { text: "Export Project...", cls: "Button" },
        "Export Project...",
      ],
      wait(1.2),
      ["click", { tip: "Create a new folder." }, "Create a new folder"],
      wait(0.6),
      ["type", "build"],
      ["key", "Enter"],
      wait(0.8),
      ["click", { cls: "LineEdit", text: "Snowball Hill.exe" }, "File"],
      ["key", "Ctrl+A"],
      ["type", "SnowballHill.exe"],
      [
        "click",
        { text: "Export With Debug", cls: "CheckBox" },
        "Export With Debug",
      ],
      wait(0.4),
      ["shot", "save"],
      ["click", { text: "Save", cls: "Button" }, "Save"],
      wait(6),
      ["shot", "done"],
      ["click", { text: "Close", cls: "Button" }],
      wait(0.5),
      say(
        "Here it runs without Godot, as others will get it. But look: where is the help?",
        "هنا تعمل دون Godot كما سيحصل عليها الآخرون. لكن انظر: أين نص المساعدة؟",
        4,
      ),
      [
        "outside",
        "exe",
        "build/SnowballHill.exe",
        [
          ["wait", 1.5],
          ["Enter", 0.1],
          ["Right", 0.6],
          ["wait", 1],
          ["crash", 0],
          ["wait", 2],
        ],
      ],
      ["read"],
    ],
    { templates: true },
  ),
  "7-s2": lesson(
    "7-s2",
    [
      say(
        "In the editor, the help is there. In the build, only the best score is left.",
        "في المحرر يظهر نص المساعدة. وفي النسخة الجاهزة لا تبقى سوى أفضل نتيجة.",
        1,
      ),
      ...play(wait(2.2)),
      ["outside", "exe", "build/SnowballHill.exe", [["wait", 2.5]]],
      say(
        "Godot packs scenes, scripts, pictures and sounds. A plain text file is none of them, so it stays at home.",
        "يحزم Godot المشاهد والسكربتات والصور والأصوات. الملف النصي البسيط ليس منها فيبقى خارج الحزمة.",
        2,
      ),
      ...script("main.gd"),
      lineWith(
        c.projects["7-s2"].end["main.gd"],
        "help.txt",
        "help.txt",
        "help.txt",
      ),
      ["read"],
      ...toggle,
      say(
        "Open Export again, and the tab Resources. Write *.txt into the first filter.",
        "افتح Export من جديد ثم التبويب Resources. اكتب *.txt في المرشح الأول.",
        3,
      ),
      ...exporting,
      ["click", { tab: "Resources" }, "Resources"],
      wait(0.8),
      ["click", { at: [1130, 618] }],
      ["type", "*.txt"],
      ["key", "Enter"],
      wait(0.6),
      ["show", { text: "*.txt", cls: "LineEdit" }, "Filter"],
      say(
        "Export once more into the same file.",
        "صدّر مرة أخرى إلى الملف نفسه.",
        4,
      ),
      [
        "click",
        { text: "Export Project...", cls: "Button" },
        "Export Project...",
      ],
      wait(1.2),
      ["click", { text: "Export With Debug", cls: "CheckBox" }],
      wait(0.3),
      ["click", { text: "Save", cls: "Button" }, "Save"],
      wait(1),
      ["click", { text: "OK", cls: "Button" }],
      wait(6),
      ["click", { text: "Close", cls: "Button" }],
      wait(0.5),
      say(
        "Start the new build. The help is there, just as in the editor.",
        "شغّل النسخة الجديدة. نص المساعدة موجود تمامًا كما في المحرر.",
        5,
      ),
      [
        "outside",
        "exe",
        "build/SnowballHill.exe",
        [
          ["wait", 2.5],
          ["Enter", 0.1],
          ["Left", 0.5],
          ["wait", 2],
        ],
      ],
      ["read"],
    ],
    { templates: true, ...goesOn("7-s1") },
  ),
  "8-s1": lesson(
    "8-s1",
    [
      say(
        "In a jam, most people play in the browser. So add a second preset, for the web.",
        "في الـ Jam يلعب معظم الناس في المتصفح. لذلك أضف إعدادًا ثانيًا للويب.",
        1,
      ),
      ...exporting,
      ["click", { text: "Add..." }, "Add..."],
      ["menu", "Web"],
      wait(1),
      ["click", { tab: "Resources" }],
      wait(0.6),
      ["click", { at: [1130, 618] }],
      ["type", "*.txt"],
      ["key", "Enter"],
      wait(0.5),
      say(
        "Export it into a folder of its own, with the name index.html. This is the page that a server looks for.",
        "صدّرها إلى مجلد خاص بالاسم index.html. هذه هي الصفحة التي يبحث عنها الخادم.",
        2,
      ),
      [
        "click",
        { text: "Export Project...", cls: "Button" },
        "Export Project...",
      ],
      wait(1.2),
      ["click", { tip: "Create a new folder." }, "Create a new folder"],
      wait(0.6),
      ["type", "web"],
      ["key", "Enter"],
      wait(0.8),
      ["click", { cls: "LineEdit", text: "Snowball Hill.html" }, "File"],
      ["key", "Ctrl+A"],
      ["type", "index.html"],
      ["click", { text: "Export With Debug", cls: "CheckBox" }],
      wait(0.3),
      ["click", { text: "Save", cls: "Button" }, "Save"],
      wait(7),
      ["click", { text: "Close", cls: "Button" }],
      wait(0.5),
      say(
        "A browser does not run it from a folder. Press Remote Deploy here, and choose Run in Browser.",
        "لا يشغّلها المتصفح من مجلد. اضغط Remote Deploy هنا واختر Run in Browser.",
        3,
      ),
      ["show", { tip: "Remote Deploy" }, "Remote Deploy"],
      wait(1),
      [
        "outside",
        "web",
        "web/index.html",
        [
          ["wait", 2],
          ["Enter", 0.1],
          ["Right", 0.5],
          ["wait", 1],
          ["Left", 0.9],
          ["wait", 1.5],
          ["Right", 0.4],
          ["wait", 2],
        ],
      ],
      say(
        "This is the same game in a browser. Pack all files of the folder web into one ZIP, and it is ready for your page.",
        "هذه اللعبة نفسها في المتصفح. اضغط كل ملفات المجلد web في ملف ZIP واحد فتصبح جاهزة لصفحتك.",
        4,
      ),
      ["click", { item: "web" }],
      wait(1),
      ["read"],
    ],
    { templates: true, ...goesOn("7-s2") },
  ),
  "8-s2": lesson("8-s2", [
    say(
      "The last two hours belong to your page. Write what it is, the keys, the program, and who made what.",
      "الساعتان الأخيرتان لصفحتك. اكتب ما هي اللعبة والمفاتيح والبرنامج ومن صنع ماذا.",
      1,
    ),
    ...script("README.md"),
    ...many(keep("8-s2", "README.md")),
    ["read"],
    ...leave,
    say(
      "A cover has to be read when it is as small as a stamp: the name, one figure, nothing else.",
      "يجب أن يُقرأ الغلاف وهو بحجم طابع بريد: الاسم وشخصية واحدة ولا شيء آخر.",
      2,
    ),
    ["click", { item: "cover.svg" }],
    ["show", { item: "cover.svg" }, "cover.svg"],
    wait(1.5),
    say(
      "Submit two hours before the end. Then open your own page like a stranger, and play from there.",
      "سلّم اللعبة قبل النهاية بساعتين. ثم افتح صفحتك كأنك غريب والعب من هناك.",
      3,
    ),
    ...play(...start, ...roll(7, "break")),
    say(
      "Five minutes for looking back: what was good, what was hard, and what you will change next time.",
      "خمس دقائق للمراجعة: ما كان جيدًا وما كان صعبًا وما ستغيره في المرة القادمة.",
      4,
    ),
    ...script("plan.md"),
    ...many(keep("8-s2", "plan.md")),
    ["read"],
    ...leave,
  ]),
};
