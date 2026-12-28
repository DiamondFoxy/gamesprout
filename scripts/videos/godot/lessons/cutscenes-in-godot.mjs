// The videos of the course Cutscenes in Godot, by lesson and task.
import * as c from "../../../learning-content/cutscenes.mjs";
import {
  add,
  number,
  rename,
  retype,
  run,
  say,
  stop,
  write,
} from "../moves.mjs";

/** The view shows what this camera of the game sees. */
const through = (camera) => [
  ["scene", "main.tscn"],
  ["wait", 1],
  ["click", { tab: "3D" }],
  ["wait", 0.6],
  ["click", { item: camera }],
  ["wait", 0.5],
  ["click", { text: "Preview", cls: "CheckBox" }],
  ["wait", 0.5],
  ["click", { item: "Main" }],
  ["wait", 0.5],
];
const toggle = [
  ["click", { tip: "Toggle distraction-free mode" }],
  ["wait", 0.5],
];
/** Opens a script of the project in the whole window. */
const script = (file) => [["double", { item: file }], ["wait", 0.9], ...toggle];
const back = [...toggle, ["click", { tab: "3D" }], ["wait", 0.5]];
/** Gives the chosen node a script without a template. */
const attach = [
  ["click", { tip: "Attach a new or existing script" }, "Attach Script"],
  ["wait", 0.8],
  ["click", { at: [804, 401] }],
  ["click", { text: "Create", cls: "Button" }],
  ["wait", 1],
  ...toggle,
];
const place = (values, label = "Position", prop = "position") => [
  ["unfold", "Transform", "position"],
  ...values.flatMap((value, n) =>
    value === undefined
      ? []
      : number(
          prop,
          value,
          n,
          n === values.findIndex((one) => one !== undefined)
            ? label
            : undefined,
        ),
  ),
];
/** The small key in the first line of a position. */
const key = [0.955, 0.16];
/** Goes to a time in the Animation panel. */
const moment = (seconds) => [
  ["double", { cls: "SpinBox", tip: "Animation position" }, "Time"],
  ...write(seconds),
];
const hold = (keys, seconds) => ["game", "hold", [keys].flat(), seconds];
/** Runs the game, plays it, and closes it when the text was read. */
const play = (...moves) => [...run, ...moves, ["read"], ...stop];

const startOf = (task, file) => c.projects[task].start[file];
const endOf = (task, file) => c.projects[task].end[file];
/** The lines of a finished script, counted from 1, with a new line before them. */
const lines = (text, from, to = from) =>
  "\n" +
  text
    .split("\n")
    .slice(from - 1, to)
    .join("\n");
const end = (text) => ["caret", text.trimEnd().split("\n").length, -1];
const lesson = (
  task,
  steps,
  { files = [], has = [], camera = "Wide", ...more } = {},
) => ({
  renderer: c.renderer(),
  place: [480, 300, 960, 540],
  files: c.filesOf(task),
  before: through(camera),
  steps,
  makes: Object.fromEntries(files.map((file) => [file, endOf(task, file)])),
  has: { "main.tscn": has },
  ...more,
});

const cut = endOf("1-s1", "main.gd");
const dolly = endOf("2-s1", "main.gd");
const soft = endOf("2-s2", "camera.gd");
const walks = endOf("4-s1", "robot.gd");
const turns = endOf("4-s2", "robot.gd");
const together = endOf("4-s2", "main.gd");
const talk = endOf("5-s1", "main.gd");
const curtain = endOf("6-s1", "main.gd");
const night = endOf("6-s2", "main.gd");
const heavy = endOf("7-s2", "main.gd");
const plays = endOf("8-s1", "robot.gd");
const starts = endOf("8-s1", "main.gd");
const skips = endOf("8-s2", "main.gd");

export default {
  "1-s1": lesson(
    "1-s1",
    [
      say(
        "This scene has two cameras, Wide and Close. When it runs, only one of them is used.",
        "في هذا المشهد كاميرتان: Wide و Close. عند التشغيل تُستخدم واحدة فقط.",
        1,
      ),
      ...play(["wait", 1.2]),
      say(
        "A film changes between cameras. This is a cut. Give Main a script.",
        "ينتقل الفيلم بين الكاميرات. هذا هو القطع. أعطِ Main سكربتًا.",
        2,
      ),
      ...attach,
      ["caret", 1, -1],
      say(
        "make_current switches to a camera. Show the wide one, wait two seconds, and then cut to the close one.",
        "تنتقل make_current إلى كاميرا. اعرض الواسعة وانتظر ثانيتين ثم اقطع إلى القريبة.",
        3,
      ),
      ["code", lines(cut, 2, 6)],
      say(
        "This small function waits. await means: go on with the next line only when this is done.",
        "تنتظر هذه الدالة الصغيرة. تعني await: لا تكمل السطر التالي إلا عند الانتهاء.",
        4,
      ),
      ["code", lines(cut, 7, 9)],
      say(
        "Run it. First we see where Bolt is, and then who he is.",
        "شغّلها. نرى أولًا أين Bolt ثم من هو.",
        5,
      ),
      ...play(["wait", 3.4]),
    ],
    { files: ["main.gd"] },
  ),
  "1-s2": lesson(
    "1-s2",
    [
      say(
        "A wide shot shows the place, and a close-up shows a feeling. Between them, a medium shot is missing.",
        "تعرض اللقطة الواسعة المكان وتعرض القريبة الشعور. وتنقص بينهما لقطة متوسطة.",
        1,
      ),
      ["show", { item: "Wide" }, 1.2],
      ["show", { item: "Close" }, 1.2],
      say(
        "Add a Camera3D, and call it Medium. Put it at 1.35 metres height, and 3.4 metres in front of Bolt.",
        "أضف Camera3D وسمّها Medium. ضعها بارتفاع 1.35 متر وعلى بعد 3.4 متر أمام Bolt.",
        2,
      ),
      ...add("Camera3D", "Create"),
      ...rename("Medium"),
      ...place([undefined, 1.35, 3.4]),
      say(
        "Set its Fov to 40. This is the angle that the camera sees.",
        "اضبط Fov على 40. هذه هي الزاوية التي تراها الكاميرا.",
        3,
      ),
      ...number("fov", 40, 0, "Fov"),
      say(
        "The close camera has 75, so we still see the trees. Set 26, and only the face is left.",
        "للكاميرا القريبة 75 فنرى الأشجار أيضًا. اضبط 26 فلا يبقى إلا الوجه.",
        4,
      ),
      ["click", { item: "Close" }],
      ...number("fov", 26),
      say(
        "In the script, put the medium shot in the middle.",
        "في السكربت ضع اللقطة المتوسطة في الوسط.",
        5,
      ),
      ...script("main.gd"),
      ["caret", 5, -1],
      ["code", lines(endOf("1-s2", "main.gd"), 6, 7)],
      say(
        "Run it. Three cuts lead the eye from the yard to the face.",
        "شغّلها. تقود اللقطات العين من الساحة إلى الوجه.",
        6,
      ),
      ...play(["wait", 5]),
    ],
    {
      files: ["main.gd"],
      has: ['name="Medium" type="Camera3D"', "fov = 26.0", "fov = 40.0"],
    },
  ),
  "2-s1": lesson(
    "2-s1",
    [
      say(
        "A camera that comes closer says: look at this. Give Main a script.",
        "الكاميرا التي تقترب تقول: انظر إلى هذا. أعطِ Main سكربتًا.",
        1,
      ),
      ...attach,
      ["caret", 1, -1],
      say(
        "A tween changes a value over time. Here it moves the camera to a new place, in three seconds.",
        "يغيّر tween قيمة مع الوقت. هنا يحرّك الكاميرا إلى مكان جديد خلال ثلاث ثوانٍ.",
        2,
      ),
      ["code", lines(c.dollyPlain, 2, 5)],
      say(
        "Run it. It works, but it begins and ends with a jerk, like a machine.",
        "شغّلها. تعمل لكنها تبدأ وتنتهي بحركة مفاجئة كالآلة.",
        3,
      ),
      ...play(["wait", 3.4]),
      say(
        "A real camera is heavy. TRANS_SINE with EASE_IN_OUT starts softly, and stops softly.",
        "الكاميرا الحقيقية ثقيلة. تبدأ TRANS_SINE مع EASE_IN_OUT برفق وتتوقف برفق.",
        4,
      ),
      ...retype(c.dollyPlain, dolly),
      say(
        "Run it again, and watch the beginning and the end.",
        "شغّلها من جديد وراقب البداية والنهاية.",
        5,
      ),
      ...play(["wait", 3.6]),
    ],
    { files: ["main.gd"], camera: "Camera" },
  ),
  "2-s2": lesson(
    "2-s2",
    [
      say(
        "Bolt walks from side to side, and leaves the picture again and again.",
        "يمشي Bolt من جانب إلى آخر ويغادر الصورة مرارًا.",
        1,
      ),
      ...play(["wait", 3.4]),
      say(
        "Give the camera a script. look_at turns it to a point, here to the chest of Bolt.",
        "أعطِ الكاميرا سكربتًا. تديرها look_at نحو نقطة وهي هنا صدر Bolt.",
        2,
      ),
      ["click", { item: "Camera" }],
      ...attach,
      ["caret", 1, -1],
      ["code", lines(c.looksAt, 2, 4)],
      say(
        "Now he always stays in the middle. But the picture turns as suddenly as he does.",
        "الآن يبقى في الوسط دائمًا. لكن الصورة تنعطف فجأة مثله.",
        3,
      ),
      ...play(["wait", 5]),
      say(
        "A person behind a camera reacts a little later. So remember the point that was seen last, and move it only a part of the way.",
        "يتأخر المصوّر قليلًا في رد فعله. لذلك تذكّر آخر نقطة نظرت إليها وحرّكها جزءًا من الطريق فقط.",
        4,
      ),
      ...retype(c.looksAt, soft),
      say(
        "Run it. The camera follows him, but it stays calm.",
        "شغّلها. تتبعه الكاميرا لكنها تبقى هادئة.",
        5,
      ),
      ...play(["wait", 6]),
    ],
    { files: ["camera.gd"], camera: "Camera" },
  ),
  "3-s1": lesson(
    "3-s1",
    [
      say(
        "Camera flights can also be made without code. Select Moves. Its animation is five seconds long, and still empty.",
        "يمكن صنع حركات الكاميرا بلا سكربت أيضًا. حدد Moves. مدة حركته خمس ثوانٍ وما زالت فارغة.",
        1,
      ),
      ["click", { item: "Moves" }],
      ["wait", 1],
      say(
        "Select the camera. At second 0, click the key beside Position, and create the track.",
        "حدد الكاميرا. عند الثانية 0 انقر المفتاح بجانب Position وأنشئ المسار.",
        2,
      ),
      ["click", { item: "Camera" }],
      ["wait", 0.6],
      ["unfold", "Transform", "position"],
      ["click", { prop: "position", part: key }, "Key of Position"],
      ["wait", 0.8],
      ["click", { text: "Create", cls: "Button" }],
      ["wait", 0.6],
      say(
        "Go to second 4, and move the camera to 1.5, 1.6 and 3.4.",
        "اذهب إلى الثانية 4 وحرّك الكاميرا إلى 1.5 و 1.6 و 3.4.",
        3,
      ),
      ...moment(4),
      ...place([1.5, 1.6, 3.4]),
      say(
        "Click the key again. Two diamonds are on the line now.",
        "انقر المفتاح من جديد. يوجد الآن معيّنان على الخط.",
        4,
      ),
      ["click", { prop: "position", part: key }],
      ["wait", 0.8],
      say(
        "Run it. The camera flies in a line from one key to the other.",
        "شغّلها. تطير الكاميرا في خط من مفتاح إلى الآخر.",
        5,
      ),
      ...play(["wait", 4.6]),
    ],
    {
      camera: "Camera",
      has: ['NodePath("Camera:position")', "Vector3(1.5, 1.6, 3.4)"],
    },
  ),
  "3-s2": lesson(
    "3-s2",
    [
      say(
        "The flight should end with a cut to the face. Even a cut can be a key. Select Moves, and then the camera Close.",
        "يجب أن تنتهي الحركة بقطع إلى الوجه. حتى القطع يمكن أن يكون مفتاحًا. حدد Moves ثم الكاميرا Close.",
        1,
      ),
      ["click", { item: "Moves" }],
      ["wait", 1],
      ["click", { item: "Close" }],
      ["wait", 0.6],
      say(
        "At second 0, this camera is off. Click the key beside Current, and create the track.",
        "عند الثانية 0 تكون هذه الكاميرا متوقفة. انقر المفتاح بجانب Current وأنشئ المسار.",
        2,
      ),
      ["click", { prop: "current", part: [0.955, 0.5] }, "Key of Current"],
      ["wait", 0.8],
      ["click", { text: "Create", cls: "Button" }],
      ["wait", 0.6],
      say(
        "Go to second 3. Switch Current on, and set the second key.",
        "اذهب إلى الثانية 3. شغّل Current وضع المفتاح الثاني.",
        3,
      ),
      ...moment(3),
      ["click", { prop: "current", child: "CheckBox" }, "Current"],
      ["wait", 0.3],
      ["click", { prop: "current", part: [0.955, 0.5] }],
      ["wait", 0.8],
      say(
        "On and off have nothing in between. So this track jumps, and the one of the position glides.",
        "لا يوجد شيء بين التشغيل والإيقاف. لذلك يقفز هذا المسار بينما ينساب مسار الموضع.",
        4,
      ),
      ["read"],
      say(
        "Run it. Flight and cut belong together now, and you can move both with the mouse.",
        "شغّلها. الحركة والقطع معًا الآن ويمكنك تحريكهما بالفأرة.",
        5,
      ),
      ...play(["wait", 4.8]),
    ],
    {
      camera: "Camera",
      has: ['NodePath("Close:current")', '"values": [false, true]'],
    },
  ),
  "4-s1": lesson(
    "4-s1",
    [
      say(
        "Bolt should walk to the mark, and then we cut. Open robot.gd. The time is the distance divided by the speed.",
        "يجب أن يمشي Bolt إلى العلامة ثم نقطع. افتح robot.gd. الزمن هو المسافة مقسومة على السرعة.",
        1,
      ),
      ["show", { item: "Mark" }, 1.2],
      ...script("robot.gd"),
      ["caret", 1, -1],
      ["code", lines(walks, 2, 6)],
      say(
        "Two tweens at the same time: one moves him, and the other one lets him hop, three steps in a second.",
        "حركتان في الوقت نفسه: واحدة تنقله والأخرى تجعله يقفز ثلاث خطوات في الثانية.",
        2,
      ),
      ["code", lines(walks, 7, 9)],
      say(
        "The function ends only when he has arrived. So others can wait for it.",
        "لا تنتهي الدالة إلا عند وصوله. لذلك يمكن للآخرين انتظارها.",
        3,
      ),
      ["code", lines(walks, 10)],
      say(
        "hop lifts only the picture of the robot, and never his real place.",
        "ترفع hop صورة الروبوت فقط ولا تغيّر مكانه الحقيقي.",
        4,
      ),
      ["code", lines(walks, 11, 13)],
      say(
        "In main.gd, wait for the walk, and then cut to the close camera.",
        "في main.gd انتظر المشي ثم اقطع إلى الكاميرا القريبة.",
        5,
      ),
      ...toggle,
      ...script("main.gd"),
      ["caret", 1, -1],
      ["code", lines(endOf("4-s1", "main.gd"), 2, 5)],
      say(
        "Run it. The cut comes exactly when he stops, also when you change his speed.",
        "شغّلها. يأتي القطع بالضبط عندما يتوقف حتى إن غيّرت سرعته.",
        6,
      ),
      ...play(["wait", 4]),
    ],
    { files: ["robot.gd", "main.gd"] },
  ),
  "4-s2": lesson(
    "4-s2",
    [
      say(
        "Rust stands with his back to us, and Bolt walks sideways. They have to turn. atan2 gives the angle to a point.",
        "يقف Rust وظهره إلينا ويمشي Bolt جانبيًا. يجب أن يستديرا. تعطي atan2 الزاوية نحو نقطة.",
        1,
      ),
      ...script("robot.gd"),
      end(startOf("4-s2", "robot.gd")),
      ["code", lines(turns, 15, 17)],
      say(
        "angle_difference finds the shorter way. Without it, a robot sometimes turns nearly a full circle.",
        "تجد angle_difference الطريق الأقصر. بدونها يدور الروبوت أحيانًا دورة كاملة تقريبًا.",
        2,
      ),
      ["code", lines(turns, 18, 21)],
      say(
        "Whoever walks, turns first. Add this line at the beginning of walk_to.",
        "من يمشي يستدير أولًا. أضف هذا السطر في بداية walk_to.",
        3,
      ),
      ["caret", 5, -1],
      ["code", lines(turns, 6)],
      say(
        "In main.gd, the first line has no await. So Bolt walks, and the scene goes on at the same time.",
        "في main.gd لا يوجد await في السطر الأول. لذلك يمشي Bolt ويستمر المشهد في الوقت نفسه.",
        4,
      ),
      ...toggle,
      ...script("main.gd"),
      ["caret", 1, -1],
      ["code", lines(together, 2, 5)],
      say(
        "Rust hears him and turns around. Then Bolt looks at Rust.",
        "يسمعه Rust فيستدير. ثم ينظر Bolt إلى Rust.",
        5,
      ),
      ["code", lines(together, 6, 8)],
      say(
        "Run it. Two robots who look at each other already tell a story.",
        "شغّلها. روبوتان ينظران إلى بعضهما يحكيان قصة.",
        6,
      ),
      ...play(["wait", 5]),
    ],
    { files: ["robot.gd", "main.gd"] },
  ),
  "5-s1": lesson(
    "5-s1",
    [
      say(
        "Now they talk. The box for the words is ready, but hidden. The function say shows it, with a name and a text.",
        "الآن يتحدثان. صندوق الكلمات جاهز لكنه مخفي. تعرضه الدالة say مع اسم ونص.",
        1,
      ),
      ["show", { item: "Speech" }, 1.2],
      ...script("main.gd"),
      end(c.talkEmpty),
      ["code", lines(talk, 9, 13)],
      say(
        "visible_ratio is the part of the text that can be seen. It grows from 0 to 1, with 0.04 seconds for each letter.",
        "‏visible_ratio هو الجزء المرئي من النص. ينمو من 0 إلى 1 بمعدل 0.04 ثانية لكل حرف.",
        2,
      ),
      ["code", lines(talk, 14, 17)],
      say(
        "Then leave some time to read, and hide the box.",
        "ثم اترك وقتًا للقراءة وأخفِ الصندوق.",
        3,
      ),
      ["code", lines(talk, 18, 19)],
      say(
        "The scene itself reads like a script for a theater.",
        "يُقرأ المشهد نفسه كنص مسرحي.",
        4,
      ),
      ["caret", 1, -1],
      ["code", lines(talk, 2, 5)],
      say(
        "Run it. Each line waits for the one before it.",
        "شغّلها. ينتظر كل سطر الذي قبله.",
        5,
      ),
      ...play(["wait", 5]),
    ],
    { files: ["main.gd"] },
  ),
  "5-s2": lesson(
    "5-s2",
    [
      say(
        "Four lines, and only one shot from far away. We cannot see who speaks.",
        "أربعة أسطر ولقطة واحدة من بعيد. لا نرى من يتكلم.",
        1,
      ),
      ...play(["wait", 5]),
      say(
        "There are two more cameras, OnBolt and OnRust. One new line in say cuts to the one who speaks.",
        "هناك كاميرتان أخريان OnBolt و OnRust. سطر جديد واحد في say يقطع إلى المتكلم.",
        2,
      ),
      ...script("main.gd"),
      ["caret", 12, -1],
      ["code", lines(endOf("5-s2", "main.gd"), 13)],
      say(
        "Run it. Something is wrong: both look to the same side, as if they talked to somebody else.",
        "شغّلها. هناك خطأ: ينظر كلاهما إلى الجهة نفسها كأنهما يكلمان شخصًا آخر.",
        3,
      ),
      ...play(["wait", 5]),
      say(
        "Think of a line through both of them. All cameras have to stay on one side of it. This is the 180-degree rule.",
        "تخيّل خطًا يمر بهما. يجب أن تبقى كل الكاميرات في جانب واحد منه. هذه قاعدة 180 درجة.",
        4,
      ),
      ...back,
      ["click", { item: "OnRust" }],
      ["read"],
      say(
        "OnRust stands behind the line. Bring it to the front: Z 1.3, and turn it to minus 66.5.",
        "تقف OnRust خلف الخط. أحضرها إلى الأمام: ‏Z ‏1.3 وأدرها إلى ‎-66.5.",
        5,
      ),
      ...place([undefined, undefined, 1.3]),
      ...place([undefined, -66.5], "Rotation", "rotation"),
      say(
        "Now they look at each other, from cut to cut.",
        "الآن ينظران إلى بعضهما من قطع إلى آخر.",
        6,
      ),
      ...play(["wait", 9.5]),
    ],
    { files: ["main.gd"], has: ["-1.9, 1.75, 1.3)"] },
  ),
  "6-s1": lesson(
    "6-s1",
    [
      say(
        "On this screen lie a black surface and two bars. They wait outside of the picture.",
        "على هذه الشاشة سطح أسود وشريطان. ينتظر الشريطان خارج الصورة.",
        1,
      ),
      ["show", { item: "Black" }, 1.2],
      ["show", { item: "Top" }, 1.2],
      ...script("main.gd"),
      end(c.talkEmpty),
      say(
        "fade changes only one part of the color, the alpha. 1 is black, and 0 cannot be seen.",
        "تغيّر fade جزءًا واحدًا من اللون وهو alpha. تعني 1 أسود و 0 غير مرئي.",
        2,
      ),
      ["code", lines(curtain, 13, 17)],
      say(
        "bars moves both bars at once. They tell the player: now watch, you cannot play.",
        "تحرّك bars الشريطين معًا. يقولان للاعب: شاهد الآن فلا يمكنك اللعب.",
        3,
      ),
      ["code", lines(curtain, 18, 23)],
      say(
        "The order in the scene: out of the black, bars in, the story, bars out, and back into the black.",
        "الترتيب في المشهد: خروج من السواد ثم الأشرطة ثم القصة ثم إخفاء الأشرطة والعودة إلى السواد.",
        4,
      ),
      ["caret", 1, -1],
      ["code", lines(curtain, 2, 9)],
      say(
        "Run it. The same two functions fit to every scene of your game.",
        "شغّلها. تناسب الدالتان نفسهما كل مشاهد لعبتك.",
        5,
      ),
      ...play(["wait", 6]),
    ],
    { files: ["main.gd"] },
  ),
  "6-s2": lesson(
    "6-s2",
    [
      say(
        "A sunny day is not the right mood for a secret. The function night is still empty.",
        "اليوم المشمس ليس الجو المناسب لسر. الدالة night ما زالت فارغة.",
        1,
      ),
      ...play(["wait", 1.4]),
      ...script("main.gd"),
      say(
        "Everything happens at once, in three seconds. First, the sun gets weak.",
        "يحدث كل شيء معًا خلال ثلاث ثوانٍ. أولًا تضعف الشمس.",
        2,
      ),
      ["mark", "\tpass"],
      ["code", lines(night, 11, 12).slice(1)],
      say(
        "It becomes blue, like the moon, and the sky gets dark.",
        "تصبح زرقاء كالقمر وتظلم السماء.",
        3,
      ),
      ["code", lines(night, 13, 14)],
      say(
        "When this is done, a lamp goes on at the house. One warm light in the blue leads the eye.",
        "عندما ينتهي ذلك يضيء مصباح عند البيت. يقود ضوء دافئ واحد وسط الأزرق العين.",
        4,
      ),
      ["code", lines(night, 15, 17)],
      say(
        "Run it. Nobody has moved, but the scene feels different.",
        "شغّلها. لم يتحرك أحد لكن شعور المشهد تغيّر.",
        5,
      ),
      ...play(["wait", 5.4]),
    ],
    { files: ["main.gd"] },
  ),
  "7-s1": lesson(
    "7-s1",
    [
      say(
        "A star falls behind the two robots. But without a sound, it is only a white dot.",
        "يسقط نجم خلف الروبوتين. لكنه بلا صوت مجرد نقطة بيضاء.",
        1,
      ),
      ...play(["wait", 2.6]),
      ...script("main.gd"),
      say(
        "The whistle takes 1.6 seconds, exactly like the fall. Start both together.",
        "مدة الصفير 1.6 ثانية مثل السقوط تمامًا. ابدأهما معًا.",
        2,
      ),
      ["caret", 11, -1],
      ["code", lines(heavy, 12)],
      say(
        "The bang comes after await, in the moment when the star touches the ground.",
        "يأتي الانفجار بعد await في لحظة ملامسة النجم للأرض.",
        3,
      ),
      ["caret", 15, -1],
      ["code", lines(heavy, 16)],
      say(
        "A flash makes the sound visible. The light jumps to 16, and falls back within a second.",
        "يجعل الوميض الصوت مرئيًا. يقفز الضوء إلى 16 ويعود خلال ثانية.",
        4,
      ),
      ["code", lines(heavy, 17, 18)],
      say(
        "Run it, and listen. Picture and sound belong together now.",
        "شغّلها واستمع. الصورة والصوت معًا الآن.",
        5,
      ),
      ...play(["wait", 3.6]),
    ],
    { files: ["main.gd"], camera: "Camera", sound: true },
  ),
  "7-s2": lesson(
    "7-s2",
    [
      say(
        "The hit should be felt. shake moves the picture of the camera a little in every tick, and always less.",
        "يجب أن يُحس بالضربة. تهز shake صورة الكاميرا قليلًا في كل نبضة وبمقدار يتناقص دائمًا.",
        1,
      ),
      ...script("main.gd"),
      end(c.starLoud),
      ["code", lines(heavy, 21, 28)],
      say(
        "At the end, both offsets go back to 0. Otherwise the picture would stay crooked.",
        "في النهاية يعود الإزاحتان إلى 0. وإلا بقيت الصورة مائلة.",
        2,
      ),
      ["code", lines(heavy, 29, 30)],
      say(
        "slow lets the time run at a fifth. The last true means: this timer counts real time. Otherwise it would be slow, too.",
        "تجعل slow الوقت يسير بخُمس سرعته. تعني true الأخيرة أن المؤقت يحسب الوقت الحقيقي. وإلا صار بطيئًا أيضًا.",
        3,
      ),
      ["code", lines(heavy, 31, 35)],
      say(
        "Call both after the bang, without await, so that they work at the same time.",
        "استدعِ كلتيهما بعد الانفجار بلا await كي تعملا في الوقت نفسه.",
        4,
      ),
      ["caret", 18, -1],
      ["code", lines(heavy, 19, 20)],
      say(
        "Run it. Use this only for the largest moment of a scene. And offer a setting to switch the shaking off.",
        "شغّلها. استخدم هذا لأكبر لحظة في المشهد فقط. ووفّر إعدادًا لإيقاف الاهتزاز.",
        5,
      ),
      ...play(["wait", 4]),
    ],
    { files: ["main.gd"], camera: "Camera", sound: true },
  ),
  "8-s1": lesson(
    "8-s1",
    [
      say(
        "All parts are ready in the function scene. Now it belongs into a game. First, Bolt can be played, but only when playable is on.",
        "كل الأجزاء جاهزة في الدالة scene. والآن تنتمي إلى لعبة. أولًا يمكن اللعب بـ Bolt لكن فقط عندما تكون playable مفعّلة.",
        1,
      ),
      ...script("robot.gd"),
      ["caret", 3, -1],
      ["code", lines(plays, 4)],
      end(plays.split("\n").slice(0, 22).join("\n")),
      ["code", lines(plays, 23, 31)],
      say(
        "In main.gd, the game begins with playing. The area Gate starts the scene, but only once.",
        "في main.gd تبدأ اللعبة باللعب. تبدأ المنطقة Gate المشهد لكن مرة واحدة فقط.",
        2,
      ),
      ...toggle,
      ...script("main.gd"),
      ["mark", "\tpass"],
      ["code", lines(starts, 4, 5).slice(1)],
      say(
        "Take the control away first, or the player walks out of the scene. Then show the bars.",
        "خذ التحكم أولًا وإلا مشى اللاعب خارج المشهد. ثم أظهر الأشرطة.",
        3,
      ),
      ["code", lines(starts, 6, 9)],
      say(
        "After the scene, everything goes back in the opposite order: camera, bars, control.",
        "بعد المشهد يعود كل شيء بالترتيب العكسي: الكاميرا ثم الأشرطة ثم التحكم.",
        4,
      ),
      ["code", lines(starts, 10, 13)],
      say(
        "Run it, and walk to the right. The game becomes a film, and then a game again.",
        "شغّلها وامشِ إلى اليمين. تصبح اللعبة فيلمًا ثم لعبة من جديد.",
        5,
      ),
      ...play(
        ["wait", 0.4],
        hold("Right", 1.8),
        ["wait", 11],
        hold("Up", 0.6),
        hold("Right", 0.8),
        ["wait", 0.4],
      ),
    ],
    { files: ["robot.gd", "main.gd"], camera: "Play", sound: true },
  ),
  "8-s2": lesson(
    "8-s2",
    [
      say(
        "Whoever plays this level for the third time wants to skip the scene. Two variables remember what is going on.",
        "من يلعب هذه المرحلة للمرة الثالثة يريد تخطي المشهد. يتذكر متغيران ما يجري.",
        1,
      ),
      ...script("main.gd"),
      ["caret", 1, -1],
      ["code", lines(skips, 2, 4)],
      say(
        "Note when the scene begins, and when it is over.",
        "سجّل متى يبدأ المشهد ومتى ينتهي.",
        2,
      ),
      ["caret", 11, -1],
      ["code", lines(skips, 12)],
      ["caret", 14, -1],
      ["code", lines(skips, 15)],
      say(
        "Do not just stop a scene. The star would be missing later. Instead, cover the picture, and let the time run 30 times faster.",
        "لا توقف المشهد ببساطة. سيكون النجم مفقودًا لاحقًا. بل غطِّ الصورة ودع الوقت يسير أسرع 30 مرة.",
        3,
      ),
      ["caret", 18, -1],
      ["code", lines(skips, 22, 31)],
      say(
        "At the end of the scene, time and sound go back to normal, and the black disappears.",
        "في نهاية المشهد يعود الوقت والصوت إلى طبيعتهما ويختفي السواد.",
        4,
      ),
      ["caret", 16, -1],
      ["code", lines(skips, 17, 19)],
      say(
        "slow also changes the time. While we skip, it has to leave it alone.",
        "تغيّر slow الوقت أيضًا. يجب ألا تلمسه أثناء التخطي.",
        5,
      ),
      ["caret", 91, -1],
      ["code", lines(skips, 92, 93)],
      ["caret", 95, -1],
      ["code", lines(skips, 96)],
      ["caret", 97, 0],
      ["code", "\t"],
      say(
        "Run it, and press Escape during the scene. In a moment, Bolt can be played again. And the star lies there, as it should.",
        "شغّلها واضغط Escape أثناء المشهد. بعد لحظة يمكن اللعب بـ Bolt من جديد. والنجم هناك كما يجب.",
        6,
      ),
      ...play(
        ["wait", 0.4],
        hold("Right", 1.8),
        ["wait", 2.6],
        hold("Escape", 0.1),
        ["wait", 2.8],
        hold("Up", 0.6),
        hold("Right", 0.8),
        ["wait", 0.4],
      ),
    ],
    { files: ["main.gd"], camera: "Play", sound: true },
  ),
};
