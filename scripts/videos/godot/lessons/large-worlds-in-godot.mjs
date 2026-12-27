// The videos of the course Large Worlds in Godot, by lesson and task. The numbers in
// the game are measured while it is recorded, so record these tasks one at a time.
import * as c from "../../../learning-content/worlds.mjs";
import {
  add,
  color,
  lineWith,
  number,
  pick,
  pieces,
  rename,
  run,
  say,
  stop,
} from "../moves.mjs";

const open = [
  ["scene", "main.tscn"],
  ["wait", 1],
  ["click", { tab: "3D" }],
  ["wait", 0.5],
  ["click", { item: "Camera" }],
  ["wait", 0.5],
  ["click", { text: "Preview", cls: "CheckBox" }],
  ["wait", 0.4],
  ["click", { item: "Main" }],
];
const open2D = [
  ["scene", "main.tscn"],
  ["wait", 1],
  ["click", { tab: "2D" }],
  ["wait", 0.5],
  ["click", { item: "Hero" }],
  ["wait", 0.5],
  ["click", { text: "View" }],
  ["menu", "Center Selection"],
  ["click", { item: "Main" }],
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
/** Some sections have their switch in the title. */
const switchOn = (setting, label) => [
  "click",
  { section: setting, check: true },
  label,
];
const lines = (text, from, to) =>
  text
    .split("\n")
    .slice(from - 1, to)
    .join("\n");
const parts = (task, file, order) =>
  pieces(c.projects[task].start[file], c.projects[task].end[file], order);
/** Marks lines of a script as it is before or after the task. */
const before = (task, file, ...words) =>
  lineWith(c.projects[task].start[file], ...words);
const after = (task, file, ...words) =>
  lineWith(c.projects[task].end[file], ...words);
const made = (task, ...files) => ({
  makes: Object.fromEntries(
    files.map((file) => [file, c.projects[task].end[file]]),
  ),
});
const hold = (keys, seconds) => ["game", "hold", [keys].flat(), seconds];
/** Runs the game long enough for the smoothed numbers to settle. */
const measure = [...run, ["wait", 2.5]];
const fly = [...run, ["wait", 7]];
const lesson = (task, steps, more = {}) => ({
  renderer: c.renderer(task),
  place: [480, 300, 960, 540],
  files: c.filesOf(task),
  before: open,
  steps,
  ...more,
});
const land = parts("3-s1", "land.gd");
const forest = parts("3-s2", "forest.gd", [0, 3, 2, 1]);
const flat = parts("1-s1", "world.gd");
const kept = parts("1-s2", "world.gd");
const hills = parts("2-s1", "land.gd");
const pool = parts("5-s2", "sparks.gd");
const shift = parts("6-s1", "far.gd", [1, 0]);

export default {
  "1-s1": lesson(
    "1-s1",
    [
      say(
        "A world of 2500 chunks, and all of them are there at once. Run it, and look at the frame.",
        "عالم من 2500 قطعة وكلها موجودة معًا. شغّله وانظر إلى زمن الإطار.",
        1,
      ),
      ...measure,
      hold("Right", 1),
      ["read"],
      ...stop,
      say(
        "You only see six of them. Open world.gd. NEAR says how many chunks around the hero are needed.",
        "لا ترى منها سوى ست. افتح world.gd. تحدد NEAR كم قطعة نحتاج حول البطل.",
        2,
      ),
      ...script("world.gd"),
      ...flat[0],
      say(
        "Delete the loop that builds the whole world at the start.",
        "احذف الحلقة التي تبني العالم كله في البداية.",
        3,
      ),
      ...flat[1],
      say(
        "In each frame, find the chunk below the hero. Add what is missing around it, and remove what is far away.",
        "في كل إطار اعثر على القطعة تحت البطل. أضف الناقص حولها واحذف البعيد.",
        4,
      ),
      ...flat[2],
      say(
        "Run it again and walk. The world has no end now, and about 50 chunks are enough.",
        "شغّله من جديد وامشِ. لم يعد للعالم نهاية، وتكفي نحو 50 قطعة.",
        5,
      ),
      ...run,
      ["wait", 0.5],
      hold("Right", 2.5),
      hold("Down", 1.5),
      ["wait", 1],
      ["read"],
      ...stop,
      say(
        "Remove one row later than you add. Otherwise chunks come and go when you walk along a border.",
        "احذف متأخرًا بصف واحد عن الإضافة. وإلا ظهرت القطع واختفت عند المشي على الحد.",
      ),
    ],
    { ...made("1-s1", "world.gd"), before: open2D },
  ),
  "1-s2": lesson(
    "1-s2",
    [
      say(
        "Take the gem, walk away, and come back.",
        "خذ الجوهرة وابتعد ثم عد.",
        1,
      ),
      ...run,
      hold(["Right", "Down"], 0.26),
      ["wait", 0.6],
      hold("Left", 2.1),
      hold("Right", 2.1),
      ["wait", 0.5],
      say(
        "It is there again, and it was counted twice. The new chunk does not know what happened to the old one.",
        "إنها هناك من جديد وحُسبت مرتين. لا تعرف القطعة الجديدة ما حدث للقديمة.",
      ),
      ["read"],
      ...stop,
      say(
        "So the world has to remember. Add a dictionary for the places where a gem was taken.",
        "لذلك يجب أن يتذكر العالم. أضف قاموسًا للأماكن التي أُخذت منها جوهرة.",
        2,
      ),
      ...script("world.gd"),
      ...kept[0],
      say(
        "When a chunk is built, look it up. If the gem is gone, hide it.",
        "عند بناء قطعة ابحث فيه. إن كانت الجوهرة قد أُخذت فأخفها.",
        3,
      ),
      ...kept[1],
      say(
        "And when the hero takes one, write it down.",
        "وعندما يأخذ البطل واحدة سجّل ذلك.",
        4,
      ),
      ...kept[2],
      say(
        "Run it, and go the same way. The gem stays taken.",
        "شغّله واسلك الطريق نفسه. تبقى الجوهرة مأخوذة.",
        5,
      ),
      ...run,
      hold(["Right", "Down"], 0.26),
      ["wait", 0.6],
      hold("Left", 2.1),
      hold("Right", 2.1),
      ["wait", 1],
      ["read"],
      ...stop,
      say(
        "Only write down what the player has changed. Everything else can be built again from the same numbers.",
        "سجّل فقط ما غيّره اللاعب. كل ما عدا ذلك يمكن بناؤه من الأرقام نفسها.",
      ),
    ],
    { ...made("1-s2", "world.gd"), before: open2D },
  ),
  "2-s1": lesson(
    "2-s1",
    [
      say(
        "45,000 triangles, and all of them lie flat. Now make a land out of them.",
        "‏45 ألف مثلث وكلها مسطحة. اصنع منها الآن أرضًا.",
        1,
      ),
      ...run,
      ["wait", 1.5],
      ["read"],
      ...stop,
      say(
        "Add two noises: one with many small hills, and one with few large mountains.",
        "أضف ضجيجين: واحدًا بتلال صغيرة كثيرة وآخر بجبال كبيرة قليلة.",
        2,
      ),
      ...script("land.gd"),
      ...hills[0],
      say(
        "The height is the sum of both. maxf leaves the mountains only where the noise is above zero.",
        "الارتفاع مجموع الاثنين. تترك maxf الجبال فقط حيث الضجيج فوق الصفر.",
        3,
      ),
      ...hills[1],
      after("2-s1", "land.gd", "var y :=", "return y +", "Hills and mountains"),
      say(
        "The color follows the height: snow above, rock below it, and grass in the valleys.",
        "يتبع اللون الارتفاع: ثلج في الأعلى وصخر تحته وعشب في الوديان.",
        4,
      ),
      ...hills[2],
      say(
        "Run it. The number of triangles is the same as before.",
        "شغّله. عدد المثلثات هو نفسه كما كان.",
        5,
      ),
      ...run,
      ["wait", 3],
      ["read"],
      ...stop,
      say(
        "The same seed always gives the same land. So a whole world fits into one number.",
        "البذرة نفسها تعطي دائمًا الأرض نفسها. لذلك يتسع رقم واحد لعالم كامل.",
      ),
    ],
    made("2-s1", "land.gd"),
  ),
  "2-s2": lesson(
    "2-s2",
    [
      say(
        "The balls fall through the hills. A picture of a land is not a floor yet.",
        "تسقط الكرات عبر التلال. صورة الأرض ليست أرضية بعد.",
        1,
      ),
      ...run,
      ["wait", 3],
      ["read"],
      ...stop,
      say(
        "Open valley.gd. While it builds the picture, it also collects all heights in a list.",
        "افتح valley.gd. أثناء بناء الصورة يجمع كل الارتفاعات في قائمة.",
        2,
      ),
      ...script("valley.gd"),
      before("2-s2", "valley.gd", "heights.append", undefined, "The heights"),
      say(
        "There is a shape just for this: HeightMapShape3D. It needs the size and the heights, and no triangles.",
        "يوجد شكل لهذا بالذات: ‏HeightMapShape3D. يحتاج إلى الحجم والارتفاعات، لا إلى مثلثات.",
        3,
      ),
      ...parts("2-s2", "valley.gd")[0],
      say(
        "Run it again. The balls roll down into the valleys.",
        "شغّله من جديد. تتدحرج الكرات إلى الوديان.",
        4,
      ),
      ...run,
      ["wait", 6],
      ["read"],
      ...stop,
      say(
        "Picture and shape come from the same heights. So nothing floats, and nothing sinks in.",
        "تأتي الصورة والشكل من الارتفاعات نفسها. لذلك لا يطفو شيء ولا يغوص.",
      ),
    ],
    made("2-s2", "valley.gd"),
  ),
  "3-s1": lesson(
    "3-s1",
    [
      say(
        "An endless land. The average is fine, but watch the flight: it jerks at each new row.",
        "أرض بلا نهاية. المتوسط جيد، لكن راقب الطيران: يتقطع عند كل صف جديد.",
        1,
      ),
      ...fly,
      ["read"],
      ...stop,
      say(
        "Open land.gd. order builds the chunk at once, and the picture has to wait for it.",
        "افتح land.gd. تبني order القطعة فورًا وعلى الصورة أن تنتظرها.",
        2,
      ),
      ...script("land.gd"),
      before(
        "3-s1",
        "land.gd",
        "show_chunk(place, build(place))",
        undefined,
        "Everything waits",
      ),
      say(
        "Hand the work to another thread. First a list for the tasks that are running.",
        "سلّم العمل إلى خيط آخر. أولًا قائمة للمهام الجارية.",
        3,
      ),
      ...land[0],
      say(
        "In each frame, take the finished ones off the list.",
        "في كل إطار أزل المنتهية من القائمة.",
      ),
      ...land[1],
      say(
        "build may run beside the game. But only the game itself may add nodes, so call show_chunk deferred.",
        "يمكن أن تعمل build بجانب اللعبة. لكن اللعبة وحدها تضيف العقد، لذلك استدعِ show_chunk مؤجلة.",
        4,
      ),
      ...land[2],
      after(
        "3-s1",
        "land.gd",
        "tasks.append",
        "show_chunk.call_deferred",
        "In the background",
      ),
      say(
        "Run it again, and compare the longest frame.",
        "شغّله من جديد وقارن أطول إطار.",
        5,
      ),
      ...fly,
      ["read"],
      ...stop,
      say(
        "The land is built as slowly as before. But nobody has to wait for it.",
        "تُبنى الأرض بالبطء نفسه. لكن لا أحد ينتظرها.",
      ),
    ],
    made("3-s1", "land.gd"),
  ),
  "3-s2": lesson(
    "3-s2",
    [
      say(
        "A forest with 250 trees in each chunk. Adding nodes cannot move to another thread here.",
        "غابة فيها 250 شجرة في كل قطعة. لا يمكن هنا نقل إضافة العقد إلى خيط آخر.",
        1,
      ),
      ...fly,
      ["read"],
      ...stop,
      say(
        "So do it in small portions. A list keeps the trees that still have to be planted.",
        "لذلك افعل ذلك على دفعات صغيرة. تحفظ قائمة الأشجار التي لم تُزرع بعد.",
        2,
      ),
      ...script("forest.gd"),
      ...forest[0],
      say(
        "work plants trees for one millisecond. Then it stops, and goes on in the next frame.",
        "تزرع work الأشجار لمدة ملّي ثانية واحدة، ثم تتوقف وتكمل في الإطار التالي.",
        3,
      ),
      ...forest[3],
      ["wait", 0.3],
      say(
        "Do not plant a tree at once any more. Write it onto the list, and call work in each frame.",
        "لا تزرع الشجرة فورًا بعد الآن. اكتبها في القائمة واستدعِ work في كل إطار.",
        4,
      ),
      ...forest[2],
      ...forest[1],
      after("3-s2", "forest.gd", "work()", undefined, "In each frame"),
      say(
        "Run it again. The longest frame is much shorter.",
        "شغّله من جديد. أصبح أطول إطار أقصر بكثير.",
        5,
      ),
      ...fly,
      ["read"],
      ...stop,
      say(
        "The rest comes from removing old chunks, which still happens at once. You could do that in portions, too.",
        "يأتي الباقي من حذف القطع القديمة الذي ما زال يحدث دفعة واحدة. يمكنك تقسيمه أيضًا.",
      ),
    ],
    made("3-s2", "forest.gd"),
  ),
  "4-s1": lesson(
    "4-s1",
    [
      say(
        "169 chunks of hills, all with the same detail. The far ones are only a few points high.",
        "‏169 قطعة تلال وكلها بالتفاصيل نفسها. البعيدة ارتفاعها بضع نقاط فقط.",
        1,
      ),
      ...measure,
      ["read"],
      ...stop,
      say(
        "Open view.gd. squares says how many squares a chunk has on each side. At the moment always 32.",
        "افتح view.gd. تحدد squares عدد المربعات في كل جانب من القطعة. الآن 32 دائمًا.",
        2,
      ),
      ...script("view.gd"),
      before("4-s1", "view.gd", "return 32", undefined, "Always 32"),
      say(
        "Near the camera 32, then 16, and far away 8. Half on each side means a quarter of the triangles.",
        "قرب الكاميرا 32 ثم 16 وفي البعيد 8. نصف العدد في كل جانب يعني ربع المثلثات.",
        3,
      ),
      ...parts("4-s1", "view.gd")[0],
      say(
        "Run it again, and compare the hills at the back.",
        "شغّله من جديد وقارن التلال في الخلف.",
        4,
      ),
      ...measure,
      ["read"],
      ...stop,
      say(
        "Look closely: thin gaps appear where fine and coarse chunks meet. Games hide them with an edge that hangs down.",
        "انظر جيدًا: تظهر فجوات رفيعة حيث تلتقي القطع الدقيقة والخشنة. تخفيها الألعاب بحافة متدلية.",
      ),
    ],
    made("4-s1", "view.gd"),
  ),
  "4-s2": lesson(
    "4-s2",
    [
      say(
        "Here you see the end of the world: behind the last hills there is only darkness.",
        "هنا ترى نهاية العالم: خلف آخر التلال لا يوجد سوى الظلام.",
        1,
      ),
      ...measure,
      ["read"],
      ...stop,
      say(
        "Select World, open its Environment, and switch Fog on.",
        "حدد World وافتح Environment وشغّل Fog.",
        2,
      ),
      ["click", { item: "World" }],
      ["wait", 0.5],
      ["click", { prop: "environment", child: "Button", n: 0 }],
      ["wait", 0.6],
      switchOn("fog_enabled", "Fog"),
      ["wait", 0.6],
      say(
        "Set Mode to Depth. The fog begins at 60 metres, and at 170 it hides everything.",
        "اضبط Mode على Depth. يبدأ الضباب عند 60 مترًا ويخفي كل شيء عند 170.",
        3,
      ),
      ...pick("fog_mode", "Depth", "Mode"),
      ["wait", 0.4],
      ...color("fog_light_color", "a3a8ad", "Light Color"),
      ...number("fog_depth_begin", 60, 0, "Depth Begin"),
      ...number("fog_depth_end", 170, 0, "Depth End"),
      say(
        "What the fog hides does not have to be drawn. Set Far of the camera to 180.",
        "ما يخفيه الضباب لا يحتاج إلى رسم. اضبط Far للكاميرا على 180.",
        4,
      ),
      ["click", { item: "Camera" }],
      ["wait", 0.5],
      ...number("far", 180, 0, "Far"),
      say(
        "Run it again. The world now seems to go on behind the fog.",
        "شغّله من جديد. يبدو الآن أن العالم يستمر خلف الضباب.",
        5,
      ),
      ...measure,
      ["read"],
      ...stop,
      say(
        "Choose the color of the sky at the horizon. Then nobody sees where the land ends.",
        "اختر لون السماء عند الأفق. فلا يرى أحد أين تنتهي الأرض.",
      ),
    ],
    {
      has: {
        "main.tscn": [
          "fog_enabled = true",
          "fog_mode = 1",
          "fog_depth_begin = 60.0",
          "fog_depth_end = 170.0",
          "far = 180.0",
        ],
      },
    },
  ),
  "5-s1": lesson(
    "5-s1",
    [
      say(
        "676,000 blades of grass. MultiMesh makes them cheap for the processor, but not for the graphics card.",
        "‏676 ألف عشبة. تجعلها MultiMesh رخيصة على المعالج لكن ليس على بطاقة الرسوميات.",
        1,
      ),
      ...measure,
      ["read"],
      ...stop,
      say(
        "Far away, a blade is thinner than a point of the screen. Nobody misses it there.",
        "في البعيد تكون العشبة أرفع من نقطة على الشاشة. لا يفتقدها أحد هناك.",
        2,
      ),
      ...script("meadow.gd"),
      before(
        "5-s1",
        "meadow.gd",
        "var grass",
        "grass.position",
        "One meadow for each chunk",
      ),
      say(
        "One line is enough: this grass can only be seen up to 60 metres.",
        "يكفي سطر واحد: يُرى هذا العشب حتى 60 مترًا فقط.",
        3,
      ),
      ...parts("5-s1", "meadow.gd")[0],
      say("Run it again.", "شغّله من جديد.", 4),
      ...measure,
      say(
        "A fifth of the triangles. The ground has nearly the same green, so the border is hard to see.",
        "خُمس المثلثات. للأرض لون أخضر قريب، لذلك يصعب رؤية الحد.",
      ),
      ["read"],
      ...stop,
      say(
        "This only works because the meadow is cut into chunks. A single one would be there or not.",
        "ينجح هذا فقط لأن المرج مقسم إلى قطع. لو كان واحدًا لكان موجودًا كله أو غائبًا كله.",
      ),
    ],
    made("5-s1", "meadow.gd"),
  ),
  "5-s2": lesson(
    "5-s2",
    [
      say(
        "300 sparks appear in each step, and 300 disappear. Look at the last number.",
        "تظهر 300 شرارة في كل خطوة وتختفي 300. انظر إلى الرقم الأخير.",
        1,
      ),
      ...measure,
      ["read"],
      ...stop,
      say(
        "New nodes are made, and old ones are deleted, all the time. Instead, keep the old ones in a list.",
        "تُصنع عقد جديدة وتُحذف القديمة طوال الوقت. احتفظ بالقديمة في قائمة بدلًا من ذلك.",
        2,
      ),
      ...script("sparks.gd"),
      ...pool[0],
      say(
        "take first looks whether an old spark is waiting. Only if not, it makes a new one.",
        "تنظر take أولًا هل تنتظر شرارة قديمة. وإن لم توجد فقط تصنع واحدة جديدة.",
        3,
      ),
      ...pool[1],
      say(
        "give does not delete it any more. It hides the spark, and puts it back.",
        "لم تعد give تحذفها. تخفي الشرارة وتعيدها إلى القائمة.",
        4,
      ),
      ...pool[2],
      say(
        "Run it again. This is called object pooling.",
        "شغّله من جديد. يُسمى هذا object pooling.",
        5,
      ),
      ...measure,
      ["read"],
      ...stop,
      say(
        "It is worth it for hundreds of things in a second. For ten of them, the simple way is better.",
        "يستحق ذلك لمئات الأشياء في الثانية. أما لعشرة منها فالطريقة البسيطة أفضل.",
      ),
    ],
    made("5-s2", "sparks.gd"),
  ),
  "6-s1": lesson(
    "6-s1",
    [
      say(
        "This robot stands 10,000 kilometres away from the middle of the world. Something is wrong with it.",
        "يقف هذا الروبوت على بُعد 10 آلاف كيلومتر من منتصف العالم. فيه شيء خاطئ.",
        1,
      ),
      ...run,
      ["wait", 4],
      ["read"],
      ...stop,
      say(
        "Places are stored with about seven digits. So far away, the smallest step is a whole metre.",
        "تُخزَّن الأماكن بنحو سبعة أرقام. في هذا البعد تكون أصغر خطوة مترًا كاملًا.",
        2,
      ),
      ...script("far.gd"),
      before("6-s1", "far.gd", "10000000", undefined, "Too many digits"),
      say(
        "The trick: the player does not go far away. The world comes to the player. Move everything by the same way.",
        "الحيلة: لا يبتعد اللاعب، بل يأتي العالم إليه. حرّك كل شيء بالمقدار نفسه.",
        3,
      ),
      ...shift[1],
      say(
        "Do it when the player is more than 1000 metres away. Nobody notices it, because all distances stay the same.",
        "افعل ذلك عندما يبعد اللاعب أكثر من 1000 متر. لا يلاحظ أحد ذلك لأن كل المسافات تبقى كما هي.",
        4,
      ),
      ...shift[0],
      say("Run it again.", "شغّله من جديد.", 5),
      ...run,
      ["wait", 4],
      ["read"],
      ...stop,
      say(
        "This is called a floating origin. In 3D you need it from about ten kilometres on.",
        "يُسمى هذا floating origin. تحتاج إليه في 3D ابتداءً من نحو عشرة كيلومترات.",
      ),
    ],
    made("6-s1", "far.gd"),
  ),
  "6-s2": lesson(
    "6-s2",
    [
      say(
        "700 balls that never come to rest. The physics works for all of them, also far away.",
        "‏700 كرة لا تهدأ أبدًا. تعمل الفيزياء لها كلها حتى البعيدة.",
        1,
      ),
      ...measure,
      ["read"],
      ...stop,
      say(
        "freeze lets a ball stand still, without any work. Its place and its shape stay.",
        "تجعل freeze الكرة ثابتة بلا أي عمل. ويبقى مكانها وشكلها.",
        2,
      ),
      ...script("bowls.gd"),
      say(
        "Freeze every ball that is more than 40 metres away from the camera.",
        "جمّد كل كرة تبعد أكثر من 40 مترًا عن الكاميرا.",
        3,
      ),
      ...parts("6-s2", "bowls.gd")[0],
      say(
        "Run it again. Can you see which balls stand still?",
        "شغّله من جديد. هل ترى أي الكرات ثابتة؟",
        4,
      ),
      ...measure,
      ["read"],
      ...stop,
      say(
        "Balls that lie still fall asleep by themselves. Freeze only what would go on moving.",
        "الكرات الساكنة تنام من تلقاء نفسها. جمّد فقط ما كان سيستمر في الحركة.",
      ),
    ],
    made("6-s2", "bowls.gd"),
  ),
  "7-s1": lesson(
    "7-s1",
    [
      say(
        "2000 villagers, and each looks around in 12 directions in every frame.",
        "‏2000 قروي وكل منهم ينظر في 12 اتجاهًا في كل إطار.",
        1,
      ),
      ...measure,
      ["read"],
      ...stop,
      say(
        "Open people.gd. All live equally often, the one beside you and the one at the horizon.",
        "افتح people.gd. يعيش الجميع بالقدر نفسه، القريب منك ومن هو في الأفق.",
        2,
      ),
      ...script("people.gd"),
      before(
        "7-s1",
        "people.gd",
        "live(people[i], delta)",
        undefined,
        "All alike",
      ),
      say(
        "Near the camera nothing changes. Far away, each lives only in every 30th frame, but 30 times as long.",
        "قرب الكاميرا لا يتغير شيء. وفي البعيد يعيش كل منهم مرة كل 30 إطارًا لكن أطول 30 مرة.",
        3,
      ),
      ...parts("7-s1", "people.gd")[0],
      after("7-s1", "people.gd", "var far", "delta * 30.0", "Near and far"),
      say(
        "Run it again. The far ones move in small steps, and from here nobody sees it.",
        "شغّله من جديد. يتحرك البعيدون بخطوات صغيرة ولا يرى ذلك أحد من هنا.",
        4,
      ),
      ...measure,
      ["read"],
      ...stop,
      say(
        "Large games go further: very far away, a villager is only a number in a list.",
        "تذهب الألعاب الكبيرة أبعد: في البعيد جدًا يصبح القروي مجرد رقم في قائمة.",
      ),
    ],
    made("7-s1", "people.gd"),
  ),
  "7-s2": lesson(
    "7-s2",
    [
      say(
        "400 guards look for a way to the cube, around all walls, 60 times in a second.",
        "يبحث 400 حارس عن طريق إلى المكعب حول كل الجدران، 60 مرة في الثانية.",
        1,
      ),
      ...measure,
      ["read"],
      ...stop,
      say(
        "But the cube only moves a little in this time. An old way is still nearly right.",
        "لكن المكعب يتحرك قليلًا فقط في هذا الوقت. الطريق القديم ما زال صحيحًا تقريبًا.",
        2,
      ),
      ...script("guards.gd"),
      before("7-s2", "guards.gd", "ways[i] = find", undefined, "400 ways"),
      say(
        "Twice in a second is enough. Plus i lets the guards take turns.",
        "تكفي مرتان في الثانية. وإضافة i تجعل الحراس يتناوبون.",
        3,
      ),
      ...parts("7-s2", "guards.gd")[0],
      say(
        "Run it again. They still find the cube.",
        "شغّله من جديد. ما زالوا يجدون المكعب.",
        4,
      ),
      ...run,
      ["wait", 5],
      ["read"],
      ...stop,
      say(
        "In a large world, also bake one navigation region for each chunk, so that it loads with its chunk.",
        "في عالم كبير جهّز أيضًا منطقة ملاحة لكل قطعة كي تُحمَّل معها.",
      ),
    ],
    made("7-s2", "guards.gd"),
  ),
  "8-s1": lesson(
    "8-s1",
    [
      say(
        "The camera flies over maps, and each is kept forever. Watch the memory.",
        "تطير الكاميرا فوق خرائط وتُحفظ كل منها إلى الأبد. راقب الذاكرة.",
        1,
      ),
      ...fly,
      ["read"],
      ...stop,
      say(
        "So set a budget. Here it is 8 maps, about 32 megabytes.",
        "لذلك حدد ميزانية. هنا 8 خرائط، أي نحو 32 ميغابايت.",
        2,
      ),
      ...script("maps.gd"),
      say(
        "A dictionary keeps its order. So the first key is the oldest map: free it, and forget it.",
        "يحافظ القاموس على ترتيبه. لذلك أول مفتاح هو أقدم خريطة: حررها وانسها.",
        3,
      ),
      ...parts("8-s1", "maps.gd")[0],
      after("8-s1", "maps.gd", "maps.size() > 8", "maps.erase", "The budget"),
      say(
        "Run it again. The number grows, and then it stands still.",
        "شغّله من جديد. يكبر الرقم ثم يثبت.",
        4,
      ),
      ...fly,
      ["read"],
      ...stop,
      say(
        "Choose the budget by the weakest device that you want to support, not by your own.",
        "اختر الميزانية حسب أضعف جهاز تريد دعمه، لا حسب جهازك.",
      ),
    ],
    made("8-s1", "maps.gd"),
  ),
  "8-s2": lesson(
    "8-s2",
    [
      say(
        "The village is loaded at 20 metres, and removed at 20 metres. The red ball walks along this border.",
        "تُحمَّل القرية عند 20 مترًا وتُزال عند 20 مترًا. وتمشي الكرة الحمراء على هذا الحد.",
        1,
      ),
      ...run,
      ["wait", 6.5],
      ["read"],
      ...stop,
      say(
        "Each time it crosses the border, everything is loaded again. In a real game, that would jerk each time.",
        "كلما عبرت الحد حُمّل كل شيء من جديد. في لعبة حقيقية سيتقطع ذلك كل مرة.",
        2,
      ),
      ...script("border.gd"),
      before(
        "8-s2",
        "border.gd",
        "const LOAD",
        "const REMOVE",
        "The same border",
      ),
      say(
        "Remove it only at 30 metres. Between the two borders, everything stays as it is.",
        "أزلها عند 30 مترًا فقط. وبين الحدين يبقى كل شيء كما هو.",
        3,
      ),
      ...parts("8-s2", "border.gd")[0],
      say("Run it again: loaded once.", "شغّله من جديد: حُمّلت مرة واحدة.", 4),
      ...run,
      ["wait", 6.5],
      ["read"],
      ...stop,
      say(
        "A heating works like this, too. It goes on at 19 degrees, and off at 21.",
        "هكذا تعمل التدفئة أيضًا. تعمل عند 19 درجة وتتوقف عند 21.",
      ),
    ],
    made("8-s2", "border.gd"),
  ),
  "9-s1": lesson(
    "9-s1",
    [
      say(
        "400 lamps, and each throws shadows. Most of them are far away.",
        "‏400 مصباح وكل منها يلقي ظلالًا. معظمها بعيد.",
        1,
      ),
      ...measure,
      ["read"],
      ...stop,
      say("Open lamp.tscn, and select Light.", "افتح lamp.tscn وحدد Light.", 2),
      ["double", { item: "lamp.tscn" }],
      ["wait", 1.2],
      ["click", { item: "Light" }],
      ["wait", 0.5],
      say(
        "Switch Distance Fade on. The light now fades from 40 metres on. Let its shadow end at 25 already.",
        "شغّل Distance Fade. يتلاشى الضوء الآن ابتداءً من 40 مترًا. اجعل ظله ينتهي عند 25.",
        3,
      ),
      switchOn("distance_fade_enabled", "Distance Fade"),
      ["wait", 0.6],
      ...number("distance_fade_shadow", 25, 0, "Shadow"),
      ["key", "Ctrl+S"],
      ["wait", 0.5],
      say(
        "Back in main, run it again. The bulbs still glow, because they are not lights but bright things.",
        "عد إلى main وشغّله من جديد. ما زالت المصابيح تتوهج لأنها ليست أضواء بل أشياء مضيئة.",
        4,
      ),
      ["scene", "main.tscn"],
      ["wait", 0.6],
      ...measure,
      ["read"],
      ...stop,
      say(
        "So a city at night can have thousands of lamps, and only the near ones cost something.",
        "لذلك يمكن أن تضم مدينة في الليل آلاف المصابيح ولا يكلف منها إلا القريب.",
      ),
    ],
    {
      has: {
        "lamp.tscn": [
          "distance_fade_enabled = true",
          "distance_fade_shadow = 25.0",
        ],
      },
    },
  ),
  "9-s2": lesson(
    "9-s2",
    [
      say(
        "This is the land that jerks. But the average looks great. So the average is not enough.",
        "هذه هي الأرض التي تتقطع. لكن المتوسط يبدو رائعًا. إذًا لا يكفي المتوسط.",
        1,
      ),
      ...run,
      ["wait", 4],
      ["read"],
      ...stop,
      say(
        "Add a Node named Ride, with a script. It writes down the time of every frame, for ten seconds.",
        "أضف Node باسم Ride مع سكربت. يسجل زمن كل إطار لمدة عشر ثوانٍ.",
        2,
      ),
      ...add("Node"),
      ...rename("Ride"),
      ...attach,
      ["caret", 1, -1],
      ["code", "\n" + lines(c.ride, 2, 10)],
      say(
        "Sort the times. The value at 99 percent is the one that only the worst frames exceed.",
        "رتّب الأزمنة. القيمة عند 99 بالمئة لا تتجاوزها إلا أسوأ الإطارات.",
        3,
      ),
      ["code", "\n" + lines(c.ride, 11, 15)],
      lineWith(c.ride, "var worst", undefined, "The worst 1 %"),
      say(
        "Show the average, the worst percent, and the longest frame together.",
        "اعرض المتوسط وأسوأ واحد بالمئة وأطول إطار معًا.",
        4,
      ),
      ["code", "\n" + lines(c.ride, 16, 17)],
      say(
        "Run it. The flight is always the same, so you can compare it after each change.",
        "شغّله. الطيران هو نفسه دائمًا، فيمكنك المقارنة بعد كل تغيير.",
        5,
      ),
      ...run,
      ["wait", 10],
      ["read"],
      ...stop,
      say(
        "A half millisecond on average, and still a jerk that everybody feels. Measure both, and be honest with both.",
        "نصف ملّي ثانية في المتوسط ومع ذلك تقطع يشعر به الجميع. قِس الاثنين وكن صادقًا فيهما.",
      ),
    ],
    made("9-s2", "ride.gd"),
  ),
};
