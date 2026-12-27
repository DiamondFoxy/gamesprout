// The Godot videos of the course Animation in Blender and Godot. The crowds show measured
// numbers, so record the tasks of the lessons 9 and 10 one at a time.
import * as c from "../../../learning-content/animation.mjs";
import { add, pieces, rename, run, say, stop } from "../moves.mjs";

const open = (node = "World") => [
  ["scene", "main.tscn"],
  ["wait", 1],
  ["click", { tab: "3D" }],
  ["wait", 0.5],
  ["click", { item: "Camera" }],
  ["wait", 0.5],
  ["click", { text: "Preview", cls: "CheckBox" }],
  ["wait", 0.4],
  ["click", { item: node }],
];
const toggle = [
  ["click", { tip: "Toggle distraction-free mode" }],
  ["wait", 0.5],
];
const script = (file) => [["double", { item: file }], ["wait", 0.9], ...toggle];
const attach = [
  ["click", { tip: "Attach a new or existing script" }, "Attach Script"],
  ["wait", 0.8],
  ["click", { at: [804, 401] }],
  ["click", { text: "Create", cls: "Button" }],
  ["wait", 1],
  ...toggle,
];
const lines = (text, from, to) =>
  text
    .split("\n")
    .slice(from - 1, to)
    .join("\n");
const startOf = (task, file) => c.projects[task].start[file];
const endOf = (task, file) => c.projects[task].end[file];
const changes = (task, file) => pieces(startOf(task, file), endOf(task, file));
const made = (task, ...files) => ({
  makes: Object.fromEntries(files.map((file) => [file, endOf(task, file)])),
});
const tap = (key, pause = 1.6) => [
  ["game", "hold", [key], 0.1],
  ["wait", pause],
];
/** Runs the game long enough for the smoothed numbers to settle. */
const measure = [...run, ["wait", 3]];
const lesson = (task, steps, more = {}) => ({
  renderer: c.renderer(task),
  place: [480, 300, 960, 540],
  files: c.filesOf(task),
  before: open(),
  steps,
  ...more,
});
const rate = changes("10-s1", "crowd.gd");
const manual = c.crowdRare
  .split("\n")
  .findIndex((row) => row.includes("MANUAL"));
const poses = endOf("10-s2", "crowd.gd");

export default {
  "6-s1": lesson(
    "6-s1",
    [
      say(
        "Pip stands in a Godot scene, with stiff arms. His five movements came with him, in an AnimationPlayer.",
        "يقف بيب في مشهد Godot بذراعين متصلبتين. جاءت معه حركاته الخمس في AnimationPlayer.",
      ),
      ["read"],
      say(
        "Give Main a script. player is the short name for this AnimationPlayer.",
        "أعطِ Main سكربتًا. ‏player هو الاسم القصير لهذا الـ AnimationPlayer.",
        1,
      ),
      ["click", { item: "Main" }],
      ...attach,
      ["caret", 1, -1],
      ["code", "\n" + lines(c.moves, 2, 3)],
      say(
        "Standing, walking and running have to repeat. A jump must not. Then play Idle.",
        "الوقوف والمشي والجري يجب أن تتكرر. أما القفزة فلا. ثم شغّل Idle.",
        2,
      ),
      ["code", "\n" + lines(c.moves, 4, 8)],
      say("Four keys choose the movement.", "تختار أربعة مفاتيح الحركة.", 3),
      ["code", "\n" + lines(c.moves, 9, 12)],
      say(
        "The second number is the blend time. For 0.2 seconds, the old and the new movement mix, so nothing snaps.",
        "الرقم الثاني هو زمن المزج. تمتزج الحركة القديمة والجديدة 0.2 ثانية فلا يقفز شيء فجأة.",
        4,
      ),
      ["code", "\n" + lines(c.moves, 13, 14)],
      say(
        "After the jump, Idle waits in the queue.",
        "بعد القفزة تنتظر Idle في الطابور.",
        5,
      ),
      ["code", "\n" + lines(c.moves, 15, 16)],
      say(
        "Run it. 2 walks, 3 runs, 4 jumps, and 1 stands.",
        "شغّله. ‏2 يمشي و 3 يجري و 4 يقفز و 1 يقف.",
        6,
      ),
      ...run,
      ...tap("2", 2.2),
      ...tap("3", 2.2),
      ...tap("4", 2.6),
      ...tap("2", 1.5),
      ...tap("1", 1),
      ["read"],
      ...stop,
      say(
        "One figure, four keys. Players and enemies in your games work the same way.",
        "شخصية واحدة وأربعة مفاتيح. يعمل اللاعبون والأعداء في ألعابك بالطريقة نفسها.",
      ),
    ],
    made("6-s1", "main.gd"),
  ),
  "6-s2": lesson(
    "6-s2",
    [
      say(
        "Between walking and running there are many speeds. An AnimationTree mixes movements for all of them.",
        "بين المشي والجري سرعات كثيرة. يمزج AnimationTree الحركات لها كلها.",
        1,
      ),
      ["click", { item: "Main" }],
      ...add("AnimationTree", "Create"),
      ...rename("Blend"),
      say(
        "Give it a script. A blend space is a line of speeds, from 0 to 2.3 metres per second.",
        "أعطه سكربتًا. مساحة المزج خط من السرعات، من 0 إلى 2.3 متر في الثانية.",
        2,
      ),
      ...attach,
      ["click", { tab: "AnimationTree" }],
      ["caret", 1, -1],
      ["code", "\n" + lines(c.blend, 2, 8)],
      say(
        "Three movements lie on this line: standing at 0, walking at 0.9, and running at 2.3.",
        "تقع ثلاث حركات على هذا الخط: الوقوف عند 0 والمشي عند 0.9 والجري عند 2.3.",
        3,
      ),
      ["code", "\n" + lines(c.blend, 9, 11)],
      say(
        "Walking takes a whole second, running only two thirds. Stretch them to one length. Otherwise the left foot of one mixes with the right foot of the other.",
        "يستغرق المشي ثانية كاملة والجري ثلثيها فقط. مدّدها إلى طول واحد. وإلا امتزجت القدم اليسرى لحركة مع اليمنى للأخرى.",
        4,
      ),
      ["code", "\n" + lines(c.blend, 12, 17)],
      ["code", "\n" + lines(c.blend, 18, 20)],
      say(
        "The arrow keys change the speed, and the tree gets it as its blend position.",
        "تغيّر مفاتيح الأسهم السرعة وتحصل عليها الشجرة كموضع مزج.",
        5,
      ),
      ["code", "\n" + lines(c.blend, 21, 25)],
      say(
        "Run it, and hold the arrow key up. Standing becomes walking, and walking becomes running.",
        "شغّله واضغط مطولًا على سهم الأعلى. يصبح الوقوف مشيًا ثم يصبح المشي جريًا.",
        6,
      ),
      ...run,
      ["game", "hold", ["Up"], 0.9],
      ["wait", 1.8],
      ["game", "hold", ["Up"], 0.7],
      ["wait", 1.8],
      ["game", "hold", ["Up"], 0.8],
      ["wait", 1.8],
      ["game", "hold", ["Down"], 2],
      ["read"],
      ...stop,
      say(
        "Three movements are enough for every speed. That saves work, and memory.",
        "تكفي ثلاث حركات لكل السرعات. يوفّر ذلك العمل والذاكرة.",
      ),
    ],
    {
      ...made("6-s2", "blend.gd"),
      has: { "main.tscn": ['[node name="Blend" type="AnimationTree"'] },
    },
  ),
  "7-s1": lesson(
    "7-s1",
    [
      say(
        "Here Pip really walks over the ground. Run it, and watch the feet on the white lines.",
        "هنا يمشي بيب فعلًا على الأرض. شغّله وراقب القدمين على الخطوط البيضاء.",
        1,
      ),
      ...run,
      ["wait", 2],
      say(
        "At 0.9 metres per second, all is well. Faster, and the feet slide like on ice.",
        "عند 0.9 متر في الثانية كل شيء جيد. أسرع من ذلك تنزلق القدمان كأنهما على الجليد.",
        2,
      ),
      ["game", "hold", ["Up"], 1],
      ["wait", 4],
      ["read"],
      ...stop,
      say(
        "WALK is the speed at which this movement fits. In Blender, a foot on the ground goes back 0.9 metres in one second.",
        "‏WALK هي السرعة التي تناسب هذه الحركة. في Blender ترجع القدم على الأرض 0.9 متر في الثانية.",
        3,
      ),
      ...script("main.gd"),
      ["line", 3, "0.9"],
      say(
        "So twice as fast needs twice as many steps. speed_scale does it, with one line.",
        "إذن تحتاج السرعة المضاعفة إلى ضعف الخطوات. يفعل speed_scale ذلك بسطر واحد.",
        4,
      ),
      ...changes("7-s1", "main.gd")[0],
      say(
        "Run it again, first fast, and then slowly.",
        "شغّله من جديد، سريعًا أولًا ثم ببطء.",
        5,
      ),
      ...run,
      ["game", "hold", ["Up"], 1],
      ["wait", 3.5],
      ["game", "hold", ["Down"], 1.6],
      ["wait", 3],
      ["read"],
      ...stop,
      say(
        "Now the steps belong to the way. Players notice sliding feet at once, even if they cannot say what is wrong.",
        "تنتمي الخطوات الآن إلى الطريق. يلاحظ اللاعبون انزلاق القدمين فورًا حتى لو لم يعرفوا ما الخطأ.",
      ),
    ],
    made("7-s1", "main.gd"),
  ),
  "7-s2": lesson(
    "7-s2",
    [
      say(
        "Space lets Pip leap 80 centimetres. Run it, and look where he stands afterwards.",
        "يجعل مفتاح المسافة بيب يثب 80 سنتيمترًا. شغّله وانظر أين يقف بعدها.",
        1,
      ),
      ...run,
      ...tap("Space", 2.4),
      ...tap("Space", 2.4),
      ["read"],
      ...stop,
      say(
        "He jumps back. Only the bones went forward, and the node Pip never left its place.",
        "يعود فجأة إلى الخلف. تقدمت العظام فقط ولم تغادر العقدة Pip مكانها.",
        2,
      ),
      ...script("main.gd"),
      say(
        "Name the root bone as root motion track. Now this bone stays in the middle, and Godot tells you its way.",
        "سمِّ العظمة الجذرية مسارًا لـ root motion. تبقى هذه العظمة الآن في الوسط ويخبرك Godot بمسارها.",
        3,
      ),
      ...changes("7-s2", "main.gd")[0],
      say(
        "In every frame, add this way to the position of Pip. basis turns it, so he also leaps forward when he looks elsewhere.",
        "في كل إطار أضف هذا المسار إلى موضع Pip. يديره basis كي يثب إلى الأمام حتى عندما ينظر إلى اتجاه آخر.",
        4,
      ),
      ...changes("7-s2", "main.gd")[1],
      say("Run it, and leap twice.", "شغّله وثِب مرتين.", 5),
      ...run,
      ...tap("Space", 2.2),
      ...tap("Space", 2.2),
      ["read"],
      ...stop,
      say(
        "While the knees bend, nothing moves, and in the air he flies. A constant speed in code could never fit so well. For a simple walk, code is enough, and cheaper.",
        "عندما تنثني الركبتان لا يتحرك شيء وفي الهواء يطير. لا يمكن لسرعة ثابتة في الكود أن تناسب هكذا. أما المشي البسيط فيكفيه الكود وهو أرخص.",
      ),
    ],
    made("7-s2", "main.gd"),
  ),
  "8-s1": lesson(
    "8-s1",
    [
      say(
        "This is Mo. He has long legs, long arms, and no movements at all. But his bones have the same names as those of Pip.",
        "هذا مو. ساقاه وذراعاه طويلة وليست له أي حركات. لكن أسماء عظامه هي نفسها أسماء عظام بيب.",
      ),
      ["read"],
      say(
        "The script makes an AnimationPlayer for Mo, and hands him the library of Pip. Nothing is copied.",
        "ينشئ السكربت AnimationPlayer لـ مو ويعطيه مكتبة بيب. لا يُنسخ شيء.",
        1,
      ),
      ...script("main.gd"),
      ["line", 4, 6, "One library for both"],
      say(
        "Run it. Both jump. But look at Mo's feet when he lands: they hang in the air.",
        "شغّله. يقفز الاثنان. لكن انظر إلى قدمي مو عند الهبوط: هما معلقتان في الهواء.",
        2,
      ),
      ...run,
      ["wait", 4],
      ["read"],
      ...stop,
      say(
        "Turning a knee fits every leg. But the root bone goes down 11 centimetres, and for long legs, that is too little.",
        "تناسب إدارة الركبة كل ساق. لكن العظمة الجذرية تنزل 11 سنتيمترًا، وهذا قليل على ساقين طويلتين.",
        3,
      ),
      say(
        "Mo's legs are 1.55 times as long. motion_scale of his skeleton stretches all ways by that number.",
        "ساقا مو أطول بمقدار 1.55 مرة. يمدد motion_scale في هيكله كل المسافات بهذا الرقم.",
        4,
      ),
      ...changes("8-s1", "main.gd")[0],
      say("Run it again.", "شغّله من جديد.", 5),
      ...run,
      ["wait", 4],
      ["read"],
      ...stop,
      say(
        "This is retargeting. Make movements once, and use them for a whole town. When the bones have other names, the import window can translate them.",
        "هذا هو retargeting. اصنع الحركات مرة واحدة واستخدمها لمدينة كاملة. وإذا اختلفت أسماء العظام فيمكن لنافذة الاستيراد ترجمتها.",
      ),
    ],
    made("8-s1", "main.gd"),
  ),
  "8-s2": lesson(
    "8-s2",
    [
      say(
        "How much memory do movements need? This label saves each one, and shows its size. Run it.",
        "كم ذاكرة تحتاج الحركات؟ يحفظ هذا النص كل حركة ويعرض حجمها. شغّله.",
        1,
      ),
      ...run,
      ["wait", 2.5],
      ["read"],
      ...stop,
      say(
        "48 kilobytes. That is little for one Pip. A big game has thousands of movements. Double-click pip-moves.glb.",
        "‏48 كيلوبايت. هذا قليل لبيب واحد. لكن للعبة الكبيرة آلاف الحركات. انقر pip-moves.glb نقرًا مزدوجًا.",
        2,
      ),
      ["double", { item: "pip-moves.glb" }],
      ["wait", 1.5],
      say(
        "Select the AnimationPlayer. The optimizer is on already: it removes keys that nobody would miss.",
        "حدد AnimationPlayer. المحسّن مشغّل مسبقًا: يحذف المفاتيح التي لن يفتقدها أحد.",
        3,
      ),
      ["click", { item: "AnimationPlayer" }],
      ["wait", 0.8],
      ["show", { at: [1518, 407] }, "Optimizer"],
      say(
        "Below it is Compression. It stores the keys with fewer digits. Switch it on, and click Reimport.",
        "تحته Compression. يخزّن المفاتيح بأرقام أقل. شغّله وانقر Reimport.",
        4,
      ),
      ["click", { at: [1518, 630] }, "Compression"],
      ["wait", 0.6],
      ["shot", "a"],
      ["click", { text: "Reimport", cls: "Button" }, "Reimport"],
      ["wait", 3],
      say("Run it again.", "شغّله من جديد.", 5),
      ...run,
      ["wait", 2.5],
      ["read"],
      ...stop,
      say(
        "25 kilobytes, about half. Pip walks as before. For movements seen from very close, such as hands, compare carefully, and leave it off if they tremble.",
        "‏25 كيلوبايت أي نحو النصف. يمشي بيب كما كان. للحركات القريبة جدًا مثل اليدين قارن بعناية واتركه مغلقًا إذا ارتجفت.",
      ),
    ],
    {},
  ),
  "9-s1": lesson(
    "9-s1",
    [
      say(
        "300 figures walk. Run it, and look at the triangles.",
        "تمشي 300 شخصية. شغّلها وانظر إلى المثلثات.",
        1,
      ),
      ...measure,
      ["read"],
      ...stop,
      say(
        "1.2 million. Godot makes simpler shapes of every mesh when it imports a file, and takes them for far figures. That is called LOD, and it also works for meshes with bones.",
        "‏1.2 مليون. يصنع Godot أشكالًا أبسط لكل شبكة عند الاستيراد ويستخدمها للشخصيات البعيدة. يسمى ذلك LOD ويعمل أيضًا مع الشبكات ذات العظام.",
        2,
      ),
      ...script("crowd.gd"),
      say(
        "By default it is careful. lod_bias 0.25 takes the simpler shapes at a quarter of the distance.",
        "هو حذر افتراضيًا. تأخذ القيمة 0.25 في lod_bias الأشكال الأبسط عند ربع المسافة.",
        3,
      ),
      ["caret", 12, -1],
      ["code", "\n" + lines(c.crowdParts, 13, 15)],
      say(
        "And beyond 10 metres, nobody sees eyes and a mouth. visibility_range_end hides them there.",
        "وبعد 10 أمتار لا يرى أحد العينين والفم. يخفيها visibility_range_end هناك.",
        4,
      ),
      ["code", "\n" + lines(c.crowdParts, 16, 18)],
      say("Run it again.", "شغّلها من جديد.", 5),
      ...measure,
      ["read"],
      ...stop,
      say(
        "Only a third of the triangles, and the crowd looks the same. On this computer, the frame did not get faster, because the bones take the time, not the triangles. The next lessons look after them.",
        "ثلث المثلثات فقط ويبدو الحشد كما كان. على هذا الحاسوب لم يصبح الإطار أسرع لأن العظام تأخذ الوقت وليس المثلثات. تهتم بها الدروس التالية.",
      ),
    ],
    made("9-s1", "crowd.gd"),
  ),
  "9-s2": lesson(
    "9-s2",
    [
      say(
        "Now the 300 stand on all sides of the camera. You see less than half of them. Run it.",
        "تقف الآن الـ 300 على كل جوانب الكاميرا. ترى أقل من نصفها. شغّلها.",
        1,
      ),
      ...measure,
      ["read"],
      ...stop,
      say(
        "Godot does not draw the others. But it still moves all their bones, and nobody sees it.",
        "لا يرسم Godot الأخرى. لكنه ما زال يحرك كل عظامها ولا يرى ذلك أحد.",
        2,
      ),
      ...script("crowd.gd"),
      say(
        "A VisibleOnScreenEnabler3D is a box around the figure. While the camera sees the box, a node is switched on.",
        "‏VisibleOnScreenEnabler3D صندوق حول الشخصية. ما دامت الكاميرا ترى الصندوق تبقى عقدة ما مشغّلة.",
        3,
      ),
      ["caret", 12, -1],
      ["code", "\n" + lines(c.crowdSeen, 13, 16)],
      say(
        "This node is the AnimationPlayer. Outside of the picture, it stops.",
        "هذه العقدة هي AnimationPlayer. خارج الصورة يتوقف.",
        4,
      ),
      ["code", "\n" + lines(c.crowdSeen, 17, 17)],
      say("Run it again.", "شغّلها من جديد.", 5),
      ...measure,
      ["read"],
      ...stop,
      say(
        "Far less than before, and the picture is the same. Make the box a little larger than the figure, or an arm freezes at the edge.",
        "أقل بكثير من قبل والصورة هي نفسها. اجعل الصندوق أكبر قليلًا من الشخصية وإلا تجمدت ذراع عند الحافة.",
      ),
    ],
    made("9-s2", "crowd.gd"),
  ),
  "10-s1": lesson(
    "10-s1",
    [
      say(
        "In this crowd, everyone is visible. So nobody may stop. Run it, and remember the time of the frame.",
        "في هذا الحشد الجميع مرئيون. لذلك لا يجوز أن يتوقف أحد. شغّله وتذكّر زمن الإطار.",
        1,
      ),
      ...measure,
      ["read"],
      ...stop,
      say(
        "But a small figure in the distance does not need new bones in every frame. First, collect all players.",
        "لكن شخصية صغيرة في البعيد لا تحتاج إلى عظام جديدة في كل إطار. اجمع أولًا كل المشغّلات.",
        2,
      ),
      ...script("crowd.gd"),
      ...rate[0],
      say(
        "MANUAL means: a player moves only when your code says so.",
        "تعني MANUAL: لا يتحرك المشغّل إلا عندما يقول كودك ذلك.",
        3,
      ),
      ["caret", manual, -1],
      ["code", "\n" + lines(c.crowdRare, manual + 1, manual + 2)],
      say(
        "Near figures move in every frame. Far ones take turns, and make up for the time: one step in four frames, four times as long.",
        "تتحرك الشخصيات القريبة في كل إطار. أما البعيدة فتتناوب وتعوّض الوقت: خطوة كل أربعة إطارات أطول بأربع مرات.",
        4,
      ),
      ["code", "\n" + lines(c.crowdRare, manual + 3, 99).trimEnd()],
      say("Run it again.", "شغّله من جديد.", 5),
      ...measure,
      ["read"],
      ...stop,
      say(
        "The frame is shorter, and at this distance, you hardly see a difference. Look for it, and change the 8 metres to what your game needs.",
        "الإطار أقصر وعلى هذه المسافة لا تكاد ترى فرقًا. ابحث عنه وغيّر الأمتار الثمانية إلى ما تحتاجه لعبتك.",
      ),
    ],
    made("10-s1", "crowd.gd"),
  ),
  "10-s2": lesson(
    "10-s2",
    [
      say(
        "1000 figures, each with 16 bones and an AnimationPlayer. Run it.",
        "‏1000 شخصية لكل منها 16 عظمة و AnimationPlayer. شغّلها.",
        1,
      ),
      ...run,
      // A slow game needs longer until the smoothed numbers settle.
      ["wait", 9],
      ["read"],
      ...stop,
      say(
        "Too slow for a large crowd. Far figures need no bones. Eight frozen poses are enough. Write the script anew.",
        "بطيء جدًا لحشد كبير. لا تحتاج الشخصيات البعيدة إلى عظام. تكفي ثماني وضعيات مجمّدة. اكتب السكربت من جديد.",
        2,
      ),
      ...script("crowd.gd"),
      [
        "mark",
        1,
        0,
        startOf("10-s2", "crowd.gd").trimEnd().split("\n").length,
        -1,
      ],
      ["code", lines(poses, 1, 4) + "\n"],
      say(
        "This function freezes a figure: bake_mesh_from_current_skeleton_pose gives the skin as it looks now, without bones.",
        "تجمّد هذه الدالة شخصية: يعطي bake_mesh_from_current_skeleton_pose الجلد كما يبدو الآن بلا عظام.",
        3,
      ),
      [
        "code",
        "\n" +
          poses
            .slice(poses.indexOf("func pose"), poses.indexOf("\nfunc _process"))
            .trimEnd(),
      ],
      say(
        "One Pip walks through eight moments of his walk, and each is frozen. Then he goes.",
        "يمر بيب واحد بثماني لحظات من مشيه وتُجمّد كل واحدة. ثم يذهب.",
        4,
      ),
      ["caret", 4, -1],
      ["code", "\n" + lines(poses, 5, 14)],
      say(
        "Eight MultiMeshes draw 125 figures each, every one of them in a single go.",
        "ترسم ثماني MultiMesh كل منها 125 شخصية دفعة واحدة.",
        5,
      ),
      ["code", "\n" + lines(poses, 15, 26)],
      say(
        "And the walk itself: eight times a second, every group takes the next pose.",
        "والمشي نفسه: ثماني مرات في الثانية تأخذ كل مجموعة الوضعية التالية.",
        6,
      ),
      [
        "caret",
        poses.slice(0, poses.indexOf("\nfunc _process")).split("\n").length - 1,
        -1,
      ],
      ["code", "\n\n" + poses.slice(poses.indexOf("func _process")).trimEnd()],
      say("Run it again.", "شغّلها من جديد.", 7),
      ...measure,
      ["read"],
      ...stop,
      say(
        "About a tenth of the time. The price: eight poses are not smooth, and all do the same. So use real figures near the camera, and frozen ones behind them.",
        "نحو عُشر الزمن. الثمن: ثماني وضعيات ليست ناعمة والكل يفعل الشيء نفسه. لذلك استخدم شخصيات حقيقية قرب الكاميرا ومجمّدة خلفها.",
      ),
    ],
    made("10-s2", "crowd.gd"),
  ),
};
