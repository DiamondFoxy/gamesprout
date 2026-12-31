// The videos of the course 2D Game Art & Animation, by lesson and task.
import * as c from "../../../learning-content/art-2d.mjs";
import {
  add,
  color,
  drop,
  number,
  pieces,
  rename,
  run,
  say,
  stop,
  write,
} from "../moves.mjs";

const wait = (seconds) => ["wait", seconds];
const toggle = [["click", { tip: "Toggle distraction-free mode" }], wait(0.5)];
/** Opens a script in the whole window. */
const script = (name) => [["double", { item: name }], wait(0.9), ...toggle];
/** Goes back to the scene. */
const leave = [["key", "Ctrl+S"], ...toggle];
const press = (key, seconds = 0.05) => ["game", "hold", [key].flat(), seconds];
const play = (...moves) => [...run, ...moves, ["read"], ...stop];
const keep = (task, name, order) =>
  pieces(c.projects[task].start[name], c.projects[task].end[name], order);
const choose = (item) => [["click", { item }], wait(0.6)];
const tint = (hex, label) => [
  ["unfold", "Visibility", "modulate"],
  ...color("modulate", hex, label),
];
const xy = (prop, x, y, label) => [
  ...(x === undefined ? [] : number(prop, x, 0, label)),
  ...(y === undefined
    ? []
    : number(prop, y, 1, x === undefined ? label : undefined)),
];
/** Drops another picture on the one that is there. */
const swap = (file) => [
  ["drag", { item: file }, { prop: "texture", child: "EditorResourcePicker" }],
  wait(0.4),
];
const place = (x, y, label = "Position") => [
  ["unfold", "Transform", "position"],
  ...xy("position", x, y, label),
];
const turn = (degrees, label) => [
  ["unfold", "Transform", "rotation"],
  ...number("rotation", degrees, 0, label),
];
/** Gives the chosen node a script without a template. */
const attach = [
  ["click", { tip: "Attach a new or existing script" }, "Attach Script"],
  wait(0.8),
  ["click", { at: [804, 401] }],
  ["click", { text: "Create", cls: "Button" }],
  wait(1),
  ...toggle,
];
/** The lines of a finished script, counted from 1, with a new line before them. */
const lines = (text, from, to = from) =>
  "\n" +
  text
    .split("\n")
    .slice(from - 1, to)
    .join("\n");

// ---------- The Animation panel ----------
/** The small key in the first line of a setting. */
const keyOf = (prop) => ({
  prop,
  part: [0.955, ["position"].includes(prop) ? 0.16 : 0.5],
});
/** Sets the first key of a track, or one more. */
const firstKey = (prop, label) => [
  ["click", keyOf(prop), ...(label ? [label] : [])],
  wait(0.8),
  ["click", { text: "Create", cls: "Button" }],
  wait(0.6),
];
const nextKey = (prop) => [["click", keyOf(prop)], wait(0.6)];
const moment = (seconds, label) => [
  [
    "double",
    { cls: "SpinBox", tip: "Animation position" },
    ...(label ? [label] : []),
  ],
  ...write(seconds),
];
const clip = (name) => [
  ["click", { cls: "OptionButton", tip: "Display list of animations" }, "List"],
  ["menu", name],
  wait(0.6),
];

const open = [
  ["scene", "main.tscn"],
  wait(1),
  ["click", { tab: "2D" }],
  wait(0.6),
];
/** The finished scripts have to be as planned. */
const lesson = (task, steps, has = []) => ({
  renderer: c.renderer(),
  place: [480, 480, 960, 540],
  files: c.filesOf(task),
  before: open,
  steps,
  makes: Object.fromEntries(
    Object.entries(c.projects[task].end).filter(
      ([name, text]) =>
        /\.gd$/.test(name) && text !== c.projects[task].start[name],
    ),
  ),
  has: { "main.tscn": has },
});
const poses = keep("5-s1", "hero.gd");
const soft = keep("5-s2", "hero.gd", [2, 0, 1]);
const dust = keep("7-s1", "hero.gd");
const flash = keep("7-s2", "main.gd");
const mood = keep("8-s1", "main.gd");
const low = c.LOW;
const high = c.PARTS.Body[2][1];

export default {
  "1-s1": lesson(
    "1-s1",
    [
      say(
        "Players see the shape of a figure first, and its details much later. Here, the fox meets a stranger that has no picture yet.",
        "يرى اللاعبون شكل الشخصية أولًا وتفاصيلها لاحقًا. هنا يلتقي الثعلب بغريب ليست له صورة بعد.",
        1,
      ),
      ...choose("Stranger"),
      say(
        "Drag round.svg to Texture. Circles have no corners. They look soft and friendly.",
        "اسحب round.svg إلى Texture. الدوائر بلا زوايا، فتبدو ناعمة وودودة.",
        2,
      ),
      ...drop("round.svg", "texture", "Texture"),
      wait(1.6),
      say(
        "Now square.svg. A square stands firmly. It looks strong and calm, like a wall or a guard.",
        "والآن square.svg. المربع يقف بثبات، فيبدو قويًا وهادئًا كالجدار أو الحارس.",
        3,
      ),
      ...swap("square.svg"),
      wait(1.6),
      say(
        "And pointed.svg. Points warn us, like thorns and teeth. Nobody has to explain that this one is dangerous.",
        "ثم pointed.svg. الأطراف الحادة تحذرنا كالأشواك والأسنان. لا حاجة لشرح أن هذا خطير.",
        4,
      ),
      ...swap("pointed.svg"),
      wait(1.6),
      say(
        "Run it. All three have the same eyes. The shape alone has changed who they are.",
        "شغّلها. للثلاثة العيون نفسها. الشكل وحده غيّر من يكونون.",
        5,
      ),
      ...play(wait(2)),
    ],
    ['path="res://pointed.svg"'],
  ),
  "1-s2": lesson(
    "1-s2",
    [
      say(
        "Orange on green: this looks clear. But is it? Colors can hide a problem.",
        "برتقالي على أخضر: يبدو هذا واضحًا. لكن هل هو كذلك؟ قد تخفي الألوان مشكلة.",
        1,
      ),
      ...play(wait(1.4)),
      say(
        "The layer Grey takes all colors away. Click the eye, and run it again.",
        "تزيل الطبقة Grey كل الألوان. انقر العين وشغّل من جديد.",
        2,
      ),
      ["click", { item: "Grey", button: 0 }, "Eye"],
      ...play(wait(1.6)),
      say(
        "The fox is nearly gone. Fox and hills are equally bright. So make the hills much lighter with Modulate.",
        "كاد الثعلب يختفي. الثعلب والتلال متساويان في السطوع. اجعل التلال أفتح بكثير بواسطة Modulate.",
        3,
      ),
      ...choose("Hills"),
      ...tint("cfe8d2", "Modulate"),
      say(
        "Now the fox stands out, also without any color.",
        "الآن يبرز الثعلب حتى بلا أي لون.",
        4,
      ),
      ...play(wait(1.8)),
      say(
        "Switch the grey layer off. Do this test with every new background.",
        "أوقف الطبقة الرمادية. كرر هذا الاختبار مع كل خلفية جديدة.",
        5,
      ),
      ["click", { item: "Grey", button: 0 }],
      ...play(wait(1.8)),
    ],
    ["Color(0.8117647, 0.9098039, 0.8235294, 1)"],
  ),
  "2-s1": lesson(
    "2-s1",
    [
      say(
        "The camera moves, and the world moves like one flat sheet of paper. And look: at the side, it just ends.",
        "تتحرك الكاميرا فيتحرك العالم كورقة مسطحة واحدة. وانظر: ينتهي عند الجانب فجأة.",
        1,
      ),
      ...play(wait(3.2)),
      say(
        "What is far away moves slowly. Each layer is a Parallax2D. Give the mountains a Scroll Scale of 0.2.",
        "البعيد يتحرك ببطء. كل طبقة هي Parallax2D. أعطِ الجبال Scroll Scale بقيمة 0.2.",
        2,
      ),
      ...choose("Far"),
      ...xy("scroll_scale", 0.2, undefined, "Scroll Scale"),
      say(
        "The picture is 960 wide. With this Repeat Size, it comes again and again, without an end.",
        "عرض الصورة 960. بهذا الحجم في Repeat Size تتكرر بلا نهاية.",
        3,
      ),
      ["unfold", "Repeat", "repeat_size"],
      ...xy("repeat_size", 960, undefined, "Repeat Size"),
      say(
        "The hills are closer, so they get 0.45. The trees are closest, with 0.75.",
        "التلال أقرب فتأخذ 0.45. والأشجار هي الأقرب بقيمة 0.75.",
        4,
      ),
      ...choose("Hills"),
      ...xy("scroll_scale", 0.45),
      ["unfold", "Repeat", "repeat_size"],
      ...xy("repeat_size", 960),
      ...choose("Trees"),
      ...xy("scroll_scale", 0.75),
      ["unfold", "Repeat", "repeat_size"],
      ...xy("repeat_size", 960),
      say(
        "Run it again. Flat pictures, and still you can feel how far away the mountains are.",
        "شغّلها من جديد. صور مسطحة، ومع ذلك تشعر بمدى بعد الجبال.",
        5,
      ),
      ...play(wait(4.5)),
    ],
    ["Vector2(0.2, 0.2)", "Vector2(0.45, 0.45)", "Vector2(0.75, 0.75)"],
  ),
  "2-s2": lesson(
    "2-s2",
    [
      say(
        "All layers have the same green, so they melt into one. In nature, the air makes far things lighter and bluer.",
        "لكل الطبقات اللون الأخضر نفسه فتذوب معًا. في الطبيعة يجعل الهواء البعيد أفتح وأكثر زرقة.",
        1,
      ),
      ...play(wait(1.6)),
      say(
        "The mountains are furthest away. Give them a light blue, close to the color of the sky.",
        "الجبال هي الأبعد. أعطها أزرق فاتحًا قريبًا من لون السماء.",
        2,
      ),
      ...choose("Far"),
      ...tint(c.DAY.Far, "Modulate"),
      say(
        "The hills get a pale green, between the mountains and the trees.",
        "تأخذ التلال أخضر باهتًا بين الجبال والأشجار.",
        3,
      ),
      ...choose("Hills"),
      ...tint(c.DAY.Hills),
      say(
        "Now something very close. Add a Parallax2D named Front. With 1.5, it moves faster than the ground.",
        "والآن شيء قريب جدًا. أضف Parallax2D باسم Front. بقيمة 1.5 يتحرك أسرع من الأرض.",
        4,
      ),
      ...choose("Main"),
      wait(0.6),
      ...add("Parallax2D"),
      ...rename("Front"),
      ...xy("scroll_scale", 1.5, undefined, "Scroll Scale"),
      ["unfold", "Repeat", "repeat_size"],
      ...xy("repeat_size", 960),
      ...tint("27423f"),
      say(
        "Give it a Sprite2D with leaves.svg. Switch Centered off, and move it down to 350.",
        "أعطه Sprite2D مع leaves.svg. أوقف Centered وحرّكه إلى الأسفل عند 350.",
        5,
      ),
      ...add("Sprite2D"),
      ...drop("leaves.svg", "texture"),
      ["unfold", "Offset", "centered"],
      ["click", { prop: "centered", child: "CheckBox" }, "Centered"],
      ...place(undefined, 350),
      say(
        "Dark leaves in front, light mountains behind, and the fox in the middle. The eye finds the way.",
        "أوراق داكنة في الأمام وجبال فاتحة في الخلف والثعلب في الوسط. تجد العين طريقها.",
        6,
      ),
      ...play(wait(4.5)),
    ],
    ['name="Front" type="Parallax2D"', "Vector2(1.5, 1.5)", "Vector2(0, 350)"],
  ),
  "3-s1": lesson(
    "3-s1",
    [
      say(
        "This fox is made of single pictures, like a paper puppet. The head and the tail are missing.",
        "هذا الثعلب مصنوع من صور منفصلة كدمية ورقية. ينقصه الرأس والذيل.",
        1,
      ),
      ["show", { item: "Body" }, 1.2],
      say(
        "Select Body, and add a Sprite2D named Head. A child follows its parent, just as a head follows the body.",
        "حدد Body وأضف Sprite2D باسم Head. يتبع الابن أباه كما يتبع الرأس الجسم.",
        2,
      ),
      ...choose("Body"),
      ...add("Sprite2D"),
      ...rename("Head"),
      ...drop("head.svg", "texture"),
      ...place(10, -134),
      say(
        "The eye is a picture of its own, and a child of the head. So it can blink and look around later.",
        "العين صورة مستقلة وابنة للرأس. لذلك يمكنها أن ترمش وتنظر حولها لاحقًا.",
        3,
      ),
      ...add("Sprite2D"),
      ...rename("Eye"),
      ...drop("eye.svg", "texture"),
      ...place(42, -8),
      say(
        "The tail belongs to the body, too. Show Behind Parent puts it behind the back.",
        "الذيل أيضًا جزء من الجسم. يضعه Show Behind Parent خلف الظهر.",
        4,
      ),
      ...choose("Body"),
      ...add("Sprite2D"),
      ...rename("Tail"),
      ...drop("tail.svg", "texture"),
      ...place(-121, -6),
      ["unfold", "Visibility", "show_behind_parent"],
      [
        "click",
        { prop: "show_behind_parent", child: "CheckBox" },
        "Show Behind Parent",
      ],
      say(
        "Test it: turn the body by 15 degrees. All parts come along. Then set it back to 0.",
        "اختبره: أدر الجسم 15 درجة. تأتي كل الأجزاء معه. ثم أعده إلى 0.",
        5,
      ),
      ...choose("Body"),
      ...turn(15, "Rotation"),
      wait(1.6),
      ...turn(0),
      ...play(wait(2)),
    ],
    ["Vector2(10, -134)", "Vector2(42, -8)", "Vector2(-121, -6)"],
  ),
  "3-s2": lesson(
    "3-s2",
    [
      say(
        "Turn the front arm by minus 60 degrees. It turns around its middle, and leaves the shoulder.",
        "أدر الذراع الأمامية بمقدار ناقص 60 درجة. تدور حول وسطها وتترك الكتف.",
        1,
      ),
      ...choose("ArmFront"),
      ...turn(-60, "Rotation"),
      wait(1.4),
      ...turn(0),
      say(
        "A part turns around its origin. Offset moves the picture away from this point. The arm needs 38 downwards.",
        "يدور الجزء حول نقطة أصله. يحرّك Offset الصورة بعيدًا عن هذه النقطة. تحتاج الذراع إلى 38 نحو الأسفل.",
        2,
      ),
      ["unfold", "Offset", "offset"],
      ...xy("offset", undefined, 38, "Offset"),
      say(
        "Now the arm hangs too low. Move the point up to the shoulder, to minus 30.",
        "الآن تتدلى الذراع إلى الأسفل كثيرًا. ارفع النقطة إلى الكتف عند ناقص 30.",
        3,
      ),
      ...place(undefined, -30),
      say(
        "The lantern moved, too. Put it back into the hand, at 82.",
        "تحرّك الفانوس أيضًا. أعده إلى اليد عند 82.",
        4,
      ),
      ...choose("Lantern"),
      ...place(undefined, 82),
      say(
        "Turn the arm again. This time it stays at the shoulder, like a real arm. This point is called the pivot.",
        "أدر الذراع من جديد. تبقى هذه المرة عند الكتف كذراع حقيقية. تسمى هذه النقطة نقطة الارتكاز.",
        5,
      ),
      ...choose("ArmFront"),
      ...turn(-60),
      ...play(wait(2)),
    ],
    ["offset = Vector2(0, 38)", "position = Vector2(-20, -30)"],
  ),
  "4-s1": lesson(
    "4-s1",
    [
      say(
        "A figure that stands completely still looks dead. Select Moves. Its animation idle is two seconds long, and empty.",
        "الشخصية الثابتة تمامًا تبدو بلا حياة. حدد Moves. مدة حركته idle ثانيتان وهي فارغة.",
        1,
      ),
      ...choose("Moves"),
      wait(0.6),
      say(
        "Select Head. At second 0, click the key beside Position. This creates a track with the first key.",
        "حدد Head. عند الثانية 0 انقر المفتاح بجانب Position. ينشئ هذا مسارًا بأول مفتاح.",
        2,
      ),
      ...choose("Head"),
      ["unfold", "Transform", "position"],
      ...firstKey("position", "Key of Position"),
      say(
        "Go to second 1, move the head 6 pixels down, to minus 56, and set a key again.",
        "اذهب إلى الثانية 1 وأنزل الرأس 6 بكسلات إلى ناقص 56 ثم ضع مفتاحًا.",
        3,
      ),
      ...moment(1, "Time"),
      ...place(undefined, -56),
      ...nextKey("position"),
      say(
        "At second 2, it has to be back at minus 62. When the end is like the start, nobody sees the loop.",
        "عند الثانية 2 يجب أن يعود إلى ناقص 62. عندما تشبه النهاية البداية لا يلاحظ أحد التكرار.",
        4,
      ),
      ...moment(2),
      ...place(undefined, -62),
      ...nextKey("position"),
      say(
        "Switch the loop on, and Autoplay on Load. Then the fox breathes from the start.",
        "شغّل التكرار و Autoplay on Load. عندها يتنفس الثعلب منذ البداية.",
        5,
      ),
      ["click", { tip: "Animation Looping" }, "Loop"],
      ["click", { tip: "Autoplay on Load" }, "Autoplay"],
      ...play(wait(4)),
    ],
    ['NodePath("Body/Head:position")', "loop_mode = 1", "autoplay = "],
  ),
  "4-s2": lesson(
    "4-s2",
    [
      say(
        "The legs of this walk are done. But the fox glides, as if on ice. Something is missing: weight.",
        "سيقان هذه المشية جاهزة. لكن الثعلب ينزلق كأنه على جليد. ينقص شيء: الوزن.",
        1,
      ),
      ...play(wait(2.6)),
      say(
        "When both legs are apart, they are slanted, so the body is low. That is at second 0. Choose walk, and set Body to minus 136.",
        "عندما تتباعد الساقان تكونان مائلتين فينخفض الجسم. هذا عند الثانية 0. اختر walk واضبط Body على ناقص 136.",
        2,
      ),
      ...choose("Moves"),
      ...clip("walk"),
      ...choose("Body"),
      ...place(undefined, low),
      ...firstKey("position", "Key of Position"),
      say(
        "At 0.2, one leg stands straight below the body and lifts it. So it is high: minus 146.",
        "عند 0.2 تقف ساق مستقيمة تحت الجسم وترفعه. لذلك يكون عاليًا: ناقص 146.",
        3,
      ),
      ...moment(0.2, "Time"),
      ...place(undefined, high),
      ...nextKey("position"),
      say(
        "Then the same with the other leg: low at 0.4, high at 0.6, and low at the end.",
        "ثم الشيء نفسه مع الساق الأخرى: منخفض عند 0.4 وعالٍ عند 0.6 ومنخفض في النهاية.",
        4,
      ),
      ...[
        [0.4, low],
        [0.6, high],
        [0.8, low],
      ].flatMap(([time, y]) => [
        ...moment(time),
        ...place(undefined, y),
        ...nextKey("position"),
      ]),
      say(
        "Run it. Ten pixels up and down, and the fox really walks.",
        "شغّلها. عشرة بكسلات صعودًا وهبوطًا فيمشي الثعلب حقًا.",
        5,
      ),
      ...play(wait(3.6)),
    ],
    ['NodePath("Body:position")'],
  ),
  "5-s1": lesson("5-s1", [
    say(
      "In the game, the fox moves, but its legs do not. It only knows one animation: idle.",
      "في اللعبة يتحرك الثعلب لكن ساقيه لا تتحركان. يعرف حركة واحدة فقط: idle.",
      1,
    ),
    ...play(press("Right", 1.2), press("Space", 0.1), wait(0.9)),
    say(
      "Open hero.gd. In one step of the animation, the feet cover 130 pixels each second. Keep this number.",
      "افتح hero.gd. تقطع القدمان في هذه الحركة 130 بكسلًا كل ثانية. احتفظ بهذا الرقم.",
      2,
    ),
    ...script("hero.gd"),
    ...poses[0],
    say(
      "animate looks at what the fox does. In the air it plays jump. 0.1 is the time to blend into it.",
      "تنظر animate إلى ما يفعله الثعلب. في الهواء تشغّل jump. والرقم 0.1 هو زمن الانتقال إليها.",
      3,
    ),
    poses[1][0],
    ["code", poses[1][1][1].split("\n").slice(0, 7).join("\n") + "\n"],
    say(
      "On the ground it walks. The last number is the speed: twice as fast over the ground, twice as fast with the legs.",
      "على الأرض يمشي. الرقم الأخير هو السرعة: ضعف السرعة على الأرض يعني ضعف سرعة الساقين.",
      4,
    ),
    ["code", poses[1][1][1].split("\n").slice(7).join("\n")],
    ...leave,
    say(
      "Run it. Walk, jump and stand: the poses flow into each other, and the feet do not slide.",
      "شغّلها. مشي وقفز ووقوف: تنساب الوضعيات بعضها في بعض ولا تنزلق القدمان.",
      5,
    ),
    ...play(
      press("Right", 1.5),
      wait(0.5),
      press("Left", 0.8),
      press("Space", 0.1),
      wait(1.3),
    ),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "The jump works, but the fox is stiff like wood. Soft things change their shape when they move.",
      "تعمل القفزة لكن الثعلب متصلب كالخشب. تغيّر الأشياء اللينة شكلها عندما تتحرك.",
      1,
    ),
    ...play(press("Space", 0.1), wait(1.2)),
    say(
      "Write a function that pulls the fox into a shape, and lets it swing back to normal in 0.35 seconds.",
      "اكتب دالة تغيّر شكل الثعلب ثم تتركه يعود إلى طبيعته خلال 0.35 ثانية.",
      2,
    ),
    ...script("hero.gd"),
    ...soft[2],
    say(
      "At the jump it gets thin and tall. That is stretch.",
      "عند القفز يصبح نحيفًا وطويلًا. هذا هو التمدد.",
      3,
    ),
    ...soft[0],
    say(
      "At the landing it gets wide and flat. That is squash. Wide times high stays close to 1, so the fox keeps its size.",
      "عند الهبوط يصبح عريضًا ومسطحًا. هذا هو الانضغاط. العرض ضرب الارتفاع يبقى قريبًا من 1 فيحافظ الثعلب على حجمه.",
      4,
    ),
    ...soft[1],
    ...leave,
    say(
      "Run it, and look at the start and the landing. You can feel the ground now.",
      "شغّلها وانظر إلى البداية والهبوط. يمكنك أن تشعر بالأرض الآن.",
      5,
    ),
    ...play(
      press("Space", 0.1),
      wait(1.3),
      press(["Right", "Space"], 0.1),
      press("Right", 0.6),
      wait(1),
    ),
  ]),
  "6-s1": lesson(
    "6-s1",
    [
      say(
        "This tail is no stiff picture any more. It is a skin with five bones, one behind the other.",
        "لم يعد هذا الذيل صورة صلبة. إنه جلد على خمس عظام واحدة تلو الأخرى.",
        1,
      ),
      ["show", { item: "Bones" }, 1],
      say(
        "Turn the bone Two by 40 degrees. All bones after it come along, and the picture bends. Then set it back to 0.",
        "أدر العظمة Two بمقدار 40 درجة. تأتي كل العظام بعدها وتنثني الصورة. ثم أعدها إلى 0.",
        2,
      ),
      ...choose("Two"),
      ...turn(40, "Rotation"),
      wait(1.8),
      ...turn(0),
      say(
        "Let a script do it all the time. Give Bones a script with two numbers: how far, and how late.",
        "دع سكربتًا يفعل ذلك دائمًا. أعطِ Bones سكربتًا برقمين: كم المسافة وكم التأخر.",
        3,
      ),
      ...choose("Bones"),
      ...attach,
      ["caret", 1, -1],
      ["code", lines(c.bonesScript, 2, 8)],
      say(
        "Each bone swings like the one before it, only a little later. This delay makes the wave.",
        "تتأرجح كل عظمة كالتي قبلها لكن متأخرة قليلًا. هذا التأخر يصنع الموجة.",
        4,
      ),
      ["code", lines(c.bonesScript, 9, 12)],
      ...leave,
      say(
        "Run it. The tip arrives last, like the end of a rope. One line of math, and the tail is alive.",
        "شغّلها. يصل الطرف أخيرًا كنهاية حبل. سطر رياضيات واحد والذيل حي.",
        5,
      ),
      ...play(wait(4)),
    ],
    ['script = ExtResource("'],
  ),
  "6-s2": lesson(
    "6-s2",
    [
      say(
        "A firefly flies around the fox, and the fox does not care. A look makes a figure curious.",
        "تطير يراعة حول الثعلب وهو لا يهتم. النظرة تجعل الشخصية فضولية.",
        1,
      ),
      ...play(wait(2.4)),
      say(
        "Give Head a script. It needs the firefly, and the place where the eye belongs.",
        "أعطِ Head سكربتًا. يحتاج إلى اليراعة وإلى مكان العين الأصلي.",
        2,
      ),
      ...choose("Head"),
      ...attach,
      ["caret", 1, -1],
      ["code", lines(c.headScript, 2, 5)],
      say(
        "way points from the head to the firefly. clampf keeps the angle small, because no neck turns all the way.",
        "يشير way من الرأس إلى اليراعة. تُبقي clampf الزاوية صغيرة فلا رقبة تدور بالكامل.",
        3,
      ),
      ["code", lines(c.headScript, 6, 9)],
      say(
        "The head follows softly, and the eye at once. Eyes are always faster than heads.",
        "يتبع الرأس برفق والعين فورًا. العيون دائمًا أسرع من الرؤوس.",
        4,
      ),
      ["code", lines(c.headScript, 10, 11)],
      ...leave,
      say(
        "Run it. Nobody made keys for this. The figure reacts to whatever happens.",
        "شغّلها. لم يضع أحد مفاتيح لهذا. تتفاعل الشخصية مع كل ما يحدث.",
        5,
      ),
      ...play(wait(6)),
    ],
    ['script = ExtResource("'],
  ),
  "7-s1": lesson(
    "7-s1",
    [
      say(
        "The fox lands, but the ground does not notice. Add CPUParticles2D to Hero, and name it Dust.",
        "يهبط الثعلب لكن الأرض لا تشعر. أضف CPUParticles2D إلى Hero وسمّه Dust.",
        1,
      ),
      ...choose("Hero"),
      ...add("CPUParticles2D"),
      ...rename("Dust"),
      ["click", { prop: "emitting", child: "CheckBox" }],
      ...number("amount", 14, 0, "Amount"),
      ["unfold", "Drawing", "texture"],
      ...drop("puff.svg", "texture", "Texture"),
      say(
        "Dust comes once, and all at the same time. So set One Shot, Explosiveness 1, and half a second of life.",
        "يأتي الغبار مرة واحدة ودفعة واحدة. لذلك فعّل One Shot واضبط Explosiveness على 1 والعمر على نصف ثانية.",
        2,
      ),
      ["unfold", "Time", "lifetime"],
      ...number("lifetime", 0.5, 0, "Lifetime"),
      ["click", { prop: "one_shot", child: "CheckBox" }, "One Shot"],
      ...number("explosiveness", 1, 0, "Explosiveness"),
      say(
        "It flies up and to both sides, without falling down.",
        "يطير إلى الأعلى وإلى الجانبين دون أن يسقط.",
        3,
      ),
      ["unfold", "Direction", "direction"],
      ...xy("direction", 0, -1, "Direction"),
      ...number("spread", 85, 0, "Spread"),
      ["unfold", "Gravity", "gravity"],
      ...xy("gravity", undefined, 0),
      ["unfold", "Initial Velocity", "initial_velocity_min"],
      ...number("initial_velocity_max", 150, 0, "Velocity"),
      ...number("initial_velocity_min", 60),
      say(
        "Different sizes look natural. And fade.tres lets each cloud disappear softly.",
        "تبدو الأحجام المختلفة طبيعية. ويجعل fade.tres كل سحابة تختفي برفق.",
        4,
      ),
      ["unfold", "Scale", "scale_amount_min"],
      ...number("scale_amount_min", 0.3, 0, "Scale"),
      ...number("scale_amount_max", 0.7),
      ["unfold", "Color", "color_ramp"],
      ...drop("fade.tres", "color_ramp", "Color Ramp"),
      say(
        "In hero.gd, start it when the fox lands.",
        "في hero.gd شغّله عندما يهبط الثعلب.",
        5,
      ),
      ...script("hero.gd"),
      ...dust[0],
      ...leave,
      say(
        "Run it. Half a second of dust, and the fox has weight.",
        "شغّلها. نصف ثانية من الغبار فيصبح للثعلب وزن.",
        6,
      ),
      ...play(
        press("Space", 0.1),
        wait(1.4),
        press("Space", 0.1),
        press("Right", 0.7),
        wait(1),
      ),
    ],
    ['name="Dust" type="CPUParticles2D"', "one_shot = true", "spread = 85.0"],
  ),
  "7-s2": lesson(
    "7-s2",
    [
      say(
        "Some effects are better drawn by hand. This sheet holds six drawings of one flash, side by side.",
        "بعض المؤثرات أفضل عندما تُرسم باليد. تحتوي هذه اللوحة على ستة رسوم لوميض واحد جنبًا إلى جنب.",
        1,
      ),
      ...choose("Main"),
      wait(0.6),
      ...add("AnimatedSprite2D"),
      wait(0.6),
      ...rename("Burst"),
      say(
        "Click the empty field at Sprite Frames. Godot makes a new list, and its panel opens below.",
        "انقر الحقل الفارغ عند Sprite Frames. ينشئ Godot قائمة جديدة وتُفتح لوحتها في الأسفل.",
        2,
      ),
      ["unfold", "Animation", "sprite_frames"],
      ["click", { prop: "sprite_frames", child: "Button", n: 0 }],
      wait(1),
      say(
        "Add frames from the sprite sheet burst.svg. It has six columns and one row.",
        "أضف الإطارات من اللوحة burst.svg. فيها ستة أعمدة وصف واحد.",
        3,
      ),
      ["click", { at: [1015, 670] }, "Sprite sheet"],
      wait(1),
      ["click", { entry: "burst.svg" }],
      ["click", { text: "Open", cls: "Button" }],
      wait(1),
      ["click", { tip: "Zoom to Fit" }],
      ["double", { at: [1490, 225] }, "Horizontal"],
      ...write(6),
      ["double", { at: [1490, 275] }, "Vertical"],
      ...write(1),
      wait(0.6),
      ["click", { text: "Select All", cls: "Button" }, "Select All"],
      wait(0.6),
      ["click", { at: [739, 851] }, "Add Frames"],
      wait(0.8),
      say(
        "Hand-drawn effects are fast: 16 frames per second, and no loop. Frame 5 is empty, so nothing shows at the start.",
        "المؤثرات المرسومة سريعة: 16 إطارًا في الثانية وبلا تكرار. الإطار 5 فارغ فلا يظهر شيء في البداية.",
        4,
      ),
      ["double", { cls: "SpinBox", tip: "Animation Speed" }, "Speed"],
      ...write(16),
      // Once for back and forth, and once more for no loop.
      ["click", { tip: "Animation Looping" }, "Loop"],
      ["click", { tip: "Animation Looping" }],
      ...number("frame", 5, 0, "Frame"),
      say(
        "The flowers already call flash. Two lines put the flash in their place, and play it.",
        "تستدعي الزهور flash مسبقًا. سطران يضعان الوميض في مكانها ويشغّلانه.",
        5,
      ),
      ...script("main.gd"),
      ...flash[0],
      ...leave,
      say(
        "Run it, and collect two flowers. It takes a third of a second, and it still feels like a reward.",
        "شغّلها واجمع زهرتين. يستغرق ثلث ثانية ومع ذلك تشعر أنه مكافأة.",
        6,
      ),
      ...play(
        press("Right", 1.45),
        wait(0.5),
        press(["Right", "Space"], 0.1),
        press("Right", 1.1),
        wait(1),
      ),
    ],
    ['name="Burst" type="AnimatedSprite2D"', '"loop": 0', '"speed": 16.0'],
  ),
  "8-s1": lesson("8-s1", [
    say(
      "Our layers are white pictures with a color on top. So a script can change the whole mood.",
      "طبقاتنا صور بيضاء فوقها لون. لذلك يستطيع سكربت تغيير الأجواء كلها.",
      1,
    ),
    ...play(wait(1.6)),
    say(
      "Open main.gd. An evening is a list of five colors: a warm sky, and violet instead of green.",
      "افتح main.gd. المساء قائمة من خمسة ألوان: سماء دافئة وبنفسجي بدلًا من الأخضر.",
      2,
    ),
    ...script("main.gd"),
    ...mood[0],
    say(
      "The key E calls change with this list.",
      "يستدعي المفتاح E الدالة change بهذه القائمة.",
      3,
    ),
    mood[1][0],
    ["code", mood[1][1][1].split("\n").slice(0, 4).join("\n") + "\n"],
    say(
      "One tween changes all layers at the same time, in two and a half seconds. And the fireflies come out.",
      "تغيّر tween واحدة كل الطبقات معًا خلال ثانيتين ونصف. وتخرج اليراعات.",
      4,
    ),
    ["code", mood[1][1][1].split("\n").slice(4).join("\n")],
    ...leave,
    say(
      "Run it, and press E. The same pictures, and a completely different feeling.",
      "شغّلها واضغط E. الصور نفسها وشعور مختلف تمامًا.",
      5,
    ),
    ...play(
      press("Right", 0.5),
      press("E"),
      wait(3.4),
      press("Right", 1.2),
      wait(0.8),
    ),
  ]),
  "8-s2": lesson(
    "8-s2",
    [
      say(
        "It is night. With L, the fox lifts the lantern. But the arm just jumps up, and there is no light.",
        "حلّ الليل. مع L يرفع الثعلب الفانوس. لكن الذراع تقفز إلى الأعلى ولا يوجد ضوء.",
        1,
      ),
      ...play(press("L"), wait(1.8)),
      say(
        "Before a big movement, a body goes the other way first. Choose light, and go to 0.35.",
        "قبل الحركة الكبيرة يتحرك الجسم أولًا في الاتجاه المعاكس. اختر light واذهب إلى 0.35.",
        2,
      ),
      ...choose("Moves"),
      ...clip("light"),
      ...choose("ArmFront"),
      ...moment(0.35, "Time"),
      say(
        "Turn the arm back, by 35 degrees, and set a key. This is called anticipation.",
        "أدر الذراع إلى الخلف 35 درجة وضع مفتاحًا. يسمى هذا التمهيد.",
        3,
      ),
      ...turn(35, "Rotation"),
      ...nextKey("rotation"),
      say(
        "The light is a picture named Glow. It is hidden at 0, so set a key for Visible there.",
        "الضوء صورة اسمها Glow. تكون مخفية عند 0 فضع مفتاحًا لـ Visible هناك.",
        4,
      ),
      ...moment(0),
      ...choose("Glow"),
      ["unfold", "Visibility", "visible"],
      ...firstKey("visible", "Key of Visible"),
      say(
        "At 0.6, the lantern is at the top. Make the glow visible there, and set the second key.",
        "عند 0.6 يكون الفانوس في الأعلى. أظهر الوهج هناك وضع المفتاح الثاني.",
        5,
      ),
      ...moment(0.6),
      ["click", { prop: "visible", child: "CheckBox" }, "Visible"],
      ...nextKey("visible"),
      say(
        "Run it, and press L. Back, up, light: now it is a moment that players remember.",
        "شغّلها واضغط L. إلى الخلف ثم إلى الأعلى ثم الضوء: أصبحت لحظة يتذكرها اللاعبون.",
        6,
      ),
      ...play(wait(0.6), press("L"), wait(3.6)),
    ],
    ['Lantern/Glow:visible")', '"values": [false, true]'],
  ),
};
