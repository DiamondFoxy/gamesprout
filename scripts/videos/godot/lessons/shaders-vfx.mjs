// The videos of the course Shaders & VFX, by lesson and task.
import * as c from "../../../learning-content/shaders.mjs";
import {
  color,
  drop,
  lineWith,
  number,
  pieces,
  run,
  say,
  stop,
} from "../moves.mjs";

const wait = (seconds) => ["wait", seconds];
const toggle = [["click", { tip: "Toggle distraction-free mode" }], wait(0.5)];
/** Opens a script in the whole window. */
const script = (name) => [["double", { item: name }], wait(0.9), ...toggle];
/** Goes back to the scene. */
const leave = [["key", "Ctrl+S"], ...toggle];
/**
 * Opens a shader. Its editor lies at the bottom, and is made as large as the window. The
 * second time in one video, the first switch is on already.
 */
const shader = (name, again = false) => [
  ["double", { item: name }],
  wait(1.2),
  ["shader", true],
  ...(again ? [] : [["click", { at: [1404, 1042] }], wait(0.6)]),
  ["click", { at: [1350, 1042] }],
  wait(0.6),
];
const close = [
  ["key", "Ctrl+S"],
  wait(0.6),
  ["shader", false],
  ["key", "Ctrl+Shift+F11"],
  wait(0.6),
  ["click", { tab: "Shader Editor" }],
  wait(0.5),
];
const press = (key, after = 0.6) => [
  ["game", "hold", [key], 0.05],
  wait(after),
];
const presses = (key, count, after = 0.6) =>
  Array.from({ length: count }, () => press(key, after)).flat();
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
const scene = (name) => [["double", { item: name }], wait(1)];
const open = [
  ["scene", "main.tscn"],
  wait(1),
  ["click", { tab: "2D" }],
  wait(0.6),
];
/** The finished scripts and shaders have to be as planned. */
const lesson = (task, steps, more = {}) => ({
  renderer: c.renderer(),
  place: [480, 480, 960, 540],
  files: c.filesOf(task),
  before: open,
  steps,
  makes: Object.fromEntries(
    Object.entries(c.projects[task].end).filter(
      ([name, text]) =>
        /\.gd(shader)?$/.test(name) && text !== c.projects[task].start[name],
    ),
  ),
  ...more,
});

const flash = keep("3-s1", "ghost.gdshader");
const outline = keep("4-s1", "ghost.gdshader");
const around = split(outline[1], "	COLOR = mix(");
const holes = keep("4-s2", "ghost.gdshader");
const mirror = keep("5-s1", "water.gdshader");
const waves = keep("5-s2", "water.gdshader");
const wave = split(keep("7-s1", "ring.gdshader")[0], "	COLOR = texture");
const order = split(
  whole("7-s2", "main.gd", "	burst(FLASH, place)", "	burst(SMOKE, place)"),
  "	burst(RING, place)",
  "	await get_tree().create_timer(0.2)",
);
const limits = keep("8-s1", "main.gd", [2, 0, 1]);
const calm = keep("8-s2", "main.gd");

/** Types all lines again from one text to another one. */
function whole(task, name, first, last) {
  const rows = (when) => c.projects[task][when][name].split("\n");
  const [old, now] = [rows("start"), rows("end")];
  const find = (list, text, from = 0) =>
    list.findIndex((row, n) => n >= from && row === text);
  const [a, b] = [find(old, first), find(now, first)];
  return [
    ["mark", a + 1, 0, find(old, last, a) + 1, -1],
    ["code", now.slice(b, find(now, last, b) + 1).join("\n")],
  ];
}

export default {
  "1-s1": lesson("1-s1", [
    say(
      "This sky has one single color. A shader can give each pixel a color of its own.",
      "لهذه السماء لون واحد فقط. يستطيع الـ shader أن يعطي كل بكسل لونًا خاصًا به.",
      1,
    ),
    ...play(wait(3.5)),
    say(
      "This is a shader. fragment runs once for every pixel, on the graphics card. COLOR is the result.",
      "هذا shader. تعمل fragment مرة لكل بكسل على بطاقة الرسوميات. و COLOR هو الناتج.",
      2,
    ),
    ...shader("sky.gdshader"),
    lines(
      "1-s1",
      "start",
      "sky.gdshader",
      "void fragment",
      "}",
      "Once for each pixel",
    ),
    say(
      "Each pixel knows its place: UV. It goes from 0 to 1, to the right and down. Show it as red and green.",
      "يعرف كل بكسل مكانه: UV. وهو من 0 إلى 1 نحو اليمين ونحو الأسفل. أظهره بالأحمر والأخضر.",
      3,
    ),
    ...keep("1-s1", "sky.gdshader").flat(),
    ...close,
    say(
      "Black is 0 and 0. Red grows to the right, green grows downward. Now you can see where a pixel is.",
      "الأسود هو 0 و 0. يزداد الأحمر نحو اليمين والأخضر نحو الأسفل. الآن ترى أين يقع كل بكسل.",
      4,
    ),
    ...play(wait(5)),
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "Use the place to paint an evening. First, two colors that can be changed from outside: uniforms.",
      "استخدم المكان لترسم مساءً. أولًا لونان يمكن تغييرهما من الخارج: uniform.",
      1,
    ),
    ...shader("sky.gdshader"),
    ...keep("1-s2", "sky.gdshader")[0],
    say(
      "mix goes from the first color to the second one. UV.y says how far: 0 at the top, and 1 below.",
      "تنتقل mix من اللون الأول إلى الثاني. وتحدد UV.y المقدار: 0 في الأعلى و 1 في الأسفل.",
      2,
    ),
    ...keep("1-s2", "sky.gdshader")[1],
    ...close,
    say(
      "One line of code, and the sun has just gone down.",
      "سطر واحد من الكود، وكأن الشمس غربت للتو.",
      3,
    ),
    ...play(wait(3.5)),
    say(
      "Select Sky and open its material. Your uniforms are there, with a color picker. Try another evening.",
      "اختر Sky وافتح مادته. ستجد المتغيرات هناك مع منتقي الألوان. جرّب مساءً آخر.",
      4,
    ),
    ["click", { item: "Sky" }],
    wait(0.6),
    ["unfold", "Material", "material"],
    ["click", { prop: "material", child: "Button", n: 0 }],
    wait(0.7),
    ["unfold", "Shader Parameters", "shader_parameter/top"],
    ...color("shader_parameter/top", "0f4c5c", "Top"),
    ["read"],
    wait(1.5),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "The grass stands completely still. Besides fragment, a shader has vertex. It moves the corners of a picture.",
      "يقف العشب ساكنًا تمامًا. إلى جانب fragment يوجد في الـ shader ‏vertex. وهي تحرك زوايا الصورة.",
      1,
    ),
    ...play(wait(3)),
    say(
      "TIME counts the seconds. A sine makes it swing between minus one and one. Multiply it by the strength.",
      "يعدّ TIME الثواني. ويجعله الجيب يتأرجح بين سالب واحد وواحد. اضربه في القوة.",
      2,
    ),
    ...shader("grass.gdshader"),
    ["caret", 7, -1],
    ["code", "\n	VERTEX.x += sin(TIME * speed) * strength;"],
    ...close,
    say(
      "It moves. But the roots slide over the ground, too.",
      "إنه يتحرك. لكن الجذور تنزلق على الأرض أيضًا.",
      3,
    ),
    ...play(wait(4)),
    say(
      "The top has a UV.y of 0, and the roots have 1. So high is 1 at the top, and 0 at the ground.",
      "قيمة UV.y في الأعلى 0 وعند الجذور 1. إذن high تساوي 1 في الأعلى و 0 عند الأرض.",
      4,
    ),
    ...shader("grass.gdshader", true),
    ["caret", 7, -1],
    ["code", "\n	float high = 1.0 - UV.y;"],
    ["mark", " * strength;"],
    ["code", " * strength * high;"],
    ...close,
    say(
      "Now the roots stay, and only the tips move in the wind.",
      "الآن تبقى الجذور مكانها وتتحرك الأطراف وحدها مع الريح.",
      5,
    ),
    ...play(wait(5)),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "Ten plants, and all of them bend at the same moment. Real wind comes from one side.",
      "عشر نباتات تنحني كلها في اللحظة نفسها. الريح الحقيقية تأتي من جهة واحدة.",
      1,
    ),
    ...play(wait(5)),
    say(
      "MODEL_MATRIX knows where a plant stands in the world. Its last column is the place.",
      "تعرف MODEL_MATRIX أين تقف النبتة في العالم. وعمودها الأخير هو المكان.",
      2,
    ),
    ...shader("grass.gdshader"),
    ["caret", 8, -1],
    ["code", "\n	float place = MODEL_MATRIX[3].x;"],
    say(
      "Take the place away from the time. Plants farther to the right do the same thing a little later.",
      "اطرح المكان من الزمن. تفعل النباتات الأبعد نحو اليمين الشيء نفسه بعد قليل.",
      3,
    ),
    ["mark", "speed) *"],
    ["code", "speed - place * 0.01) *"],
    ...close,
    say(
      "Now you can see the wind run across the grass, from left to right.",
      "الآن يمكنك أن ترى الريح تعبر العشب من اليسار إلى اليمين.",
      4,
    ),
    ...play(wait(6)),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "The spell hits, and the ghost shows nothing. After three hits, it is suddenly gone.",
      "تصيب التعويذة الشبح ولا يظهر عليه شيء. وبعد ثلاث إصابات يختفي فجأة.",
      1,
    ),
    ...play(...presses("Space", 3, 0.9), wait(0.6)),
    say(
      "In its shader, add flash. At 1, every pixel of the ghost is white. At 0, it looks as before.",
      "أضف flash في الـ shader الخاص به. عند 1 يصبح كل بكسل من الشبح أبيض. وعند 0 يبدو كما كان.",
      2,
    ),
    ...shader("ghost.gdshader"),
    ...flash.flat(),
    ...close,
    say(
      "The script sets it to 1 when a spell hits, and a tween brings it back to 0.",
      "يضبطه الـ script على 1 عند الإصابة، ويعيده tween إلى 0.",
      3,
    ),
    ...script("ghost.gd"),
    ...keep("3-s1", "ghost.gd").flat(),
    ...leave,
    say(
      "Now you feel the hit. But wait: all three ghosts flash, and only one was hit. That comes next.",
      "الآن تشعر بالإصابة. لكن انتظر: تومض الأشباح الثلاثة وقد أصيب واحد فقط. سنحل ذلك بعد قليل.",
      4,
    ),
    ...play(...presses("Space", 2, 1.2), press("Right"), press("Space", 1)),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "One ghost is hit, and all of them flash. They share one material, so they share its numbers.",
      "يصاب شبح واحد فتومض كلها. فهي تشترك في مادة واحدة، لذلك تشترك في أرقامها.",
      1,
    ),
    ...play(...presses("Space", 2, 1.1)),
    say(
      "In _ready, let each ghost make a copy of the material. From now on, it has its own flash.",
      "في _ready اجعل كل شبح ينسخ المادة. من الآن فصاعدًا له وميضه الخاص.",
      2,
    ),
    ...script("ghost.gd"),
    ...keep("3-s2", "ghost.gd").flat(),
    ...leave,
    say(
      "Only the one that was hit is white. Choose another one with the arrow keys, and hit it, too.",
      "الأبيض هو المصاب وحده. اختر شبحًا آخر بمفاتيح الأسهم وأصبه أيضًا.",
      3,
    ),
    ...play(
      press("Space", 1.1),
      press("Right"),
      press("Space", 1.1),
      press("Right"),
      press("Space", 1.1),
    ),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "Which ghost will the next spell hit? The game knows it, but nobody can see it.",
      "أي شبح ستصيبه التعويذة التالية؟ تعرف اللعبة ذلك، لكن لا أحد يراه.",
      1,
    ),
    ...play(press("Right"), press("Space", 1.2)),
    say(
      "Add a color for the edge, and its width. A width of 0 means no outline.",
      "أضف لونًا للحافة وعرضًا لها. العرض 0 يعني بلا إطار.",
      2,
    ),
    ...shader("ghost.gdshader"),
    ...outline[0],
    say(
      "Each pixel looks in eight directions. Is there a piece of the ghost near it? Then near becomes 1.",
      "ينظر كل بكسل في ثمانية اتجاهات. هل يوجد جزء من الشبح قريبًا منه؟ عندها تصبح near ‏1.",
      3,
    ),
    ...around[0],
    say(
      "The edge color goes behind the ghost. So it can only be seen where the ghost is empty.",
      "يوضع لون الحافة خلف الشبح. لذلك لا يُرى إلا حيث يكون الشبح فارغًا.",
    ),
    ...around[1],
    ...close,
    say(
      "In ghost.gd, choose sets the width: 5 for the chosen ghost, and 0 for all others.",
      "في ghost.gd تضبط choose العرض: 5 للشبح المختار و 0 للبقية.",
      4,
    ),
    ...script("ghost.gd"),
    ...keep("4-s1", "ghost.gd").flat(),
    ...leave,
    say(
      "The golden line jumps from ghost to ghost. Now everybody knows who is next.",
      "يقفز الخط الذهبي من شبح إلى آخر. الآن يعرف الجميع من التالي.",
      5,
    ),
    ...play(...presses("Right", 4, 0.8), press("Space", 0.9)),
  ]),
  "4-s2": lesson(
    "4-s2",
    [
      say(
        "After the third hit, the ghost is just gone. It should burn away like paper.",
        "بعد الإصابة الثالثة يختفي الشبح ببساطة. ينبغي أن يحترق مثل الورق.",
        1,
      ),
      ...play(...presses("Space", 3, 0.7), wait(0.8)),
      say(
        "Three new uniforms: a picture with noise, the color of the glowing edge, and gone, from 0 to 1.",
        "ثلاثة متغيرات جديدة: صورة noise، ولون الحافة المتوهجة، و gone من 0 إلى 1.",
        2,
      ),
      ...shader("ghost.gdshader"),
      ...holes[0],
      say(
        "Each pixel reads its grain from the noise. Where it is below gone, the ghost has a hole. Just above it, it glows.",
        "يقرأ كل بكسل حبيبته من الـ noise. حيث تكون أقل من gone يصبح في الشبح ثقب. وفوقها بقليل يتوهج.",
        3,
      ),
      ...holes[1],
      ...close,
      say(
        "Open the material ghost_look, and drag noise.tres to Noise.",
        "افتح المادة ghost_look واسحب noise.tres إلى Noise.",
        4,
      ),
      ["double", { item: "ghost_look.tres" }],
      wait(0.8),
      ["unfold", "Shader Parameters", "shader_parameter/noise"],
      ...drop("noise.tres", "shader_parameter/noise", "Noise"),
      ["key", "Ctrl+S"],
      wait(0.6),
      say(
        "In vanish, let a tween move gone to 1. The ghost is deleted only when that has finished.",
        "في vanish دع tween ينقل gone إلى 1. ولا يُحذف الشبح إلا بعد انتهائه.",
        5,
      ),
      ...script("ghost.gd"),
      ...keep("4-s2", "ghost.gd").flat(),
      ...leave,
      say(
        "It burns away from many places at once, and no two pieces are the same.",
        "يحترق من أماكن كثيرة في وقت واحد، ولا تتشابه قطعتان.",
        6,
      ),
      ...play(
        ...presses("Space", 3, 0.6),
        wait(0.9),
        presses("Space", 3, 0.6),
        ["wait", 1],
      ),
    ],
    { has: { "ghost_look.tres": ["shader_parameter/noise = ExtResource"] } },
  ),
  "5-s1": lesson("5-s1", [
    say(
      "This is supposed to be a lake. A lake shows what stands behind it, upside down.",
      "يفترض أن تكون هذه بحيرة. والبحيرة تُظهر ما يقف خلفها مقلوبًا.",
      1,
    ),
    ...play(wait(3)),
    say(
      "hint_screen_texture gives the shader a picture of everything that was drawn before the water.",
      "يعطي hint_screen_texture الـ shader صورة لكل ما رُسم قبل الماء.",
      2,
    ),
    ...shader("water.gdshader"),
    ...mirror[0],
    say(
      "At the shore, UV.y is 0, and we look at the same place. Farther down, we look higher and higher up.",
      "عند الشاطئ UV.y تساوي 0 فننظر إلى المكان نفسه. وكلما نزلنا نظرنا إلى أعلى فأعلى.",
      3,
    ),
    ...mirror[1],
    ...close,
    say(
      "The hills, the wizard and the ghosts are in the lake. And they move there, too.",
      "التلال والساحر والأشباح في البحيرة. وهي تتحرك فيها أيضًا.",
      4,
    ),
    ...play(press("Right", 1), press("Space", 1.2), wait(1.5)),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "This lake is as flat as a mirror. Water never stands so still.",
      "هذه البحيرة ملساء كالمرآة. والماء لا يسكن هكذا أبدًا.",
      1,
    ),
    ...play(wait(3)),
    say(
      "Add two sines with different speeds, and push the place to the side. Close to us, the waves are larger.",
      "اجمع جيبين بسرعتين مختلفتين وادفع المكان جانبًا. والأمواج القريبة منا أكبر.",
      2,
    ),
    ...shader("water.gdshader"),
    ...waves[0],
    ...close,
    say(
      "The picture trembles. One sine alone would look like a machine. Two of them look like water.",
      "ترتجف الصورة. جيب واحد وحده يبدو كآلة. واثنان يبدوان كالماء.",
      3,
    ),
    ...play(wait(4.5)),
    say(
      "Now the shore: a thin bright line that moves up and down a little.",
      "والآن الشاطئ: خط رفيع مضيء يرتفع وينخفض قليلًا.",
      4,
    ),
    ...shader("water.gdshader", true),
    ...waves[1],
    ...close,
    say(
      "Now the lake begins somewhere. This small line does more than all the waves.",
      "الآن للبحيرة بداية. هذا الخط الصغير يفعل أكثر من كل الأمواج.",
      5,
    ),
    ...play(wait(5)),
  ]),
  "6-s1": lesson(
    "6-s1",
    [
      say(
        "Each hit should throw sparks. But these ones only drip down, and they never stop.",
        "ينبغي أن تنثر كل إصابة شررًا. لكن هذا الشرر يقطر فقط ولا يتوقف أبدًا.",
        1,
      ),
      ...play(press("Space", 1.6), press("Right"), press("Space", 2.2)),
      say(
        "Open sparks.tscn. One Shot means once only. With an Explosiveness of 1, all sparks start together.",
        "افتح sparks.tscn. ‏One Shot تعني مرة واحدة فقط. ومع Explosiveness بقيمة 1 ينطلق كل الشرر معًا.",
        2,
      ),
      ...scene("sparks.tscn"),
      ["click", { item: "Sparks" }],
      wait(0.5),
      ["unfold", "Time", "one_shot"],
      ...number("lifetime", 0.6),
      ["click", { prop: "one_shot", child: "CheckBox" }, "One Shot"],
      wait(0.4),
      ...number("explosiveness", 1, 0, "Explosiveness"),
      ...number("amount", 24, 0, "Amount"),
      say(
        "A Spread of 180 degrees means all directions. And each spark gets its own speed, between 120 and 380.",
        "‏Spread بقيمة 180 درجة تعني كل الاتجاهات. ولكل شرارة سرعتها بين 120 و 380.",
        3,
      ),
      ["unfold", "Direction", "spread"],
      ...number("spread", 180, 0, "Spread"),
      ["unfold", "Initial Velocity", "initial_velocity_max"],
      ...number("initial_velocity_max", 380, 0, "Speed"),
      ...number("initial_velocity_min", 120),
      ["key", "Ctrl+S"],
      wait(0.5),
      ["click", { tab: "main" }],
      wait(0.6),
      say(
        "One short burst in all directions, and then gravity pulls the sparks down.",
        "انفجار قصير في كل الاتجاهات، ثم تسحب الجاذبية الشرر إلى الأسفل.",
        4,
      ),
      ...play(
        press("Space", 1),
        press("Right"),
        press("Space", 1),
        press("Right"),
        ...presses("Space", 3, 0.8),
      ),
    ],
    {
      has: {
        "sparks.tscn": [
          "one_shot = true",
          "explosiveness = 1.0",
          "amount = 24",
          "lifetime = 0.6",
          "spread = 180.0",
          "initial_velocity_min = 120.0",
          "initial_velocity_max = 380.0",
        ],
      },
    },
  ),
  "6-s2": lesson(
    "6-s2",
    [
      say(
        "This should be a camp fire. It moves like fire already, but it looks like white smoke.",
        "يفترض أن تكون هذه نار مخيم. حركتها كالنار بالفعل، لكنها تبدو كدخان أبيض.",
        1,
      ),
      ...play(wait(3.5)),
      say(
        "Open fire.tscn. Drag fire_colors.tres to Color Ramp: from yellow through red to nothing, during the life of a particle.",
        "افتح fire.tscn. اسحب fire_colors.tres إلى Color Ramp: من الأصفر عبر الأحمر إلى لا شيء خلال عمر الجسيم.",
        2,
      ),
      ...scene("fire.tscn"),
      ["click", { item: "Fire" }],
      wait(0.5),
      ["unfold", "Color", "color_ramp"],
      ...drop("fire_colors.tres", "color_ramp", "Color Ramp"),
      say(
        "fire_size.tres goes to Scale Amount Curve. The flames become thin at the top.",
        "يذهب fire_size.tres إلى Scale Amount Curve. تصبح الألسنة رفيعة في الأعلى.",
        3,
      ),
      ["unfold", "Scale", "scale_amount_curve"],
      ...drop("fire_size.tres", "scale_amount_curve", "Scale Amount Curve"),
      say(
        "And light.tres is a material that adds its colors to the picture. Where many flames meet, it becomes bright.",
        "و light.tres مادة تضيف ألوانها إلى الصورة. حيث تلتقي ألسنة كثيرة يصبح المكان مضيئًا.",
        4,
      ),
      ["unfold", "Material", "material"],
      ...drop("light.tres", "material", "Material"),
      ["key", "Ctrl+S"],
      wait(0.5),
      ["click", { tab: "main" }],
      wait(0.6),
      say(
        "The same particles, and now it is a fire. You can even see it in the lake.",
        "الجسيمات نفسها، والآن هي نار. بل يمكنك أن تراها في البحيرة.",
        5,
      ),
      ...play(wait(5)),
    ],
    {
      has: {
        "fire.tscn": [
          "color_ramp = ExtResource",
          "scale_amount_curve = ExtResource",
          "material = ExtResource",
        ],
      },
    },
  ),
  "7-s1": lesson("7-s1", [
    say(
      "The last hit should push the air away. The square for it is there already, but it only shows what is behind it.",
      "ينبغي أن تدفع الإصابة الأخيرة الهواء بعيدًا. المربع المخصص لذلك موجود، لكنه يُظهر ما خلفه فقط.",
      1,
    ),
    ...play(...presses("Space", 3, 0.6), wait(1.2)),
    say(
      "far is how far a pixel is from the middle. ring is strong where far fits the age, and weak everywhere else.",
      "‏far هي بُعد البكسل عن الوسط. و ring قوية حيث تناسب far العمر، وضعيفة في كل مكان آخر.",
      2,
    ),
    ...shader("ring.gdshader"),
    ...wave[0],
    say(
      "There, read the screen a little closer to the middle. That bends the picture outward. And add some light.",
      "هناك اقرأ الشاشة أقرب قليلًا إلى الوسط. هذا يحني الصورة نحو الخارج. وأضف بعض الضوء.",
      3,
    ),
    ...wave[1],
    ...close,
    say(
      "With S, the game runs in slow motion. Look how the wave bends the grass and the lake.",
      "مع S تعمل اللعبة ببطء شديد. انظر كيف تحني الموجة العشب والبحيرة.",
      4,
    ),
    ...play(
      ...presses("Space", 3, 0.6),
      wait(1),
      ...presses("Space", 2, 0.7),
      press("Space", 0.1),
      press("S", 4),
      press("S", 0.8),
    ),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Now there is a flash, sparks, a wave and smoke. All of them start at once, and hide each other.",
      "الآن يوجد وميض وشرر وموجة ودخان. تبدأ كلها معًا وتخفي بعضها بعضًا.",
      1,
    ),
    ...play(...presses("Space", 2, 0.6), press("Space", 0.1), press("S", 4)),
    say(
      "Give them an order. First only the flash. It lasts a few pictures, and calls the eye.",
      "رتّبها. أولًا الوميض وحده. يدوم بضع صور ويلفت العين.",
      2,
    ),
    ...script("main.gd"),
    ...order[0],
    say(
      "Then the blow: the wave, the sparks, and a short shake.",
      "ثم الضربة: الموجة والشرر واهتزاز قصير.",
      3,
    ),
    ...order[1],
    say(
      "And at the end the smoke, which stays for a moment and tells that it is over.",
      "وفي النهاية الدخان الذي يبقى لحظة ويخبر أن الأمر انتهى.",
      4,
    ),
    ...order[2],
    ...leave,
    say(
      "The same four effects, one after the other. First in slow motion, then as in the game.",
      "المؤثرات الأربعة نفسها، واحد بعد الآخر. ببطء أولًا ثم كما في اللعبة.",
      5,
    ),
    ...play(
      ...presses("Space", 2, 0.6),
      press("Space", 0.1),
      press("S", 4),
      press("S", 0.6),
      ...presses("Space", 3, 0.6),
      wait(1.4),
    ),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "T starts sixty bursts at once. The sparks are gone soon, but look at the number: all effects are still there.",
      "يبدأ T ستين انفجارًا دفعة واحدة. يختفي الشرر سريعًا، لكن انظر إلى الرقم: كل المؤثرات ما زالت موجودة.",
      1,
    ),
    ...play(press("T", 2.2), press("T", 2.2), press("T", 2.5)),
    say(
      "finished comes when the last spark is gone. Connect it to queue_free, so that the effect deletes itself.",
      "تأتي finished عندما تختفي آخر شرارة. اربطها بـ queue_free كي يحذف المؤثر نفسه.",
      2,
    ),
    ...script("main.gd"),
    ...limits[2],
    say(
      "And set a limit. When twenty effects are running, nobody would see one more.",
      "وضع حدًا. عندما يعمل عشرون مؤثرًا لن يلاحظ أحد مؤثرًا إضافيًا.",
      3,
    ),
    ...limits[0],
    ...limits[1],
    ...leave,
    say(
      "Never more than twenty, and then back to zero. The game can run like this for hours.",
      "لا يزيد أبدًا على عشرين ثم يعود إلى الصفر. يمكن أن تعمل اللعبة هكذا لساعات.",
      4,
    ),
    ...play(press("T", 2.2), press("T", 2.2), press("T", 2.5)),
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "Bright flashes can hurt people. Some get a headache, and a few can have a seizure. Give them a choice.",
      "قد تؤذي الومضات الساطعة بعض الناس. يصاب بعضهم بالصداع وقد يصاب قلة منهم بنوبة. امنحهم خيارًا.",
      1,
    ),
    ...play(...presses("Space", 3, 0.5), wait(1)),
    say(
      "look.gd has one variable that all scripts can read: calm. In ghost.gd, a hit is only a little brighter then.",
      "في look.gd متغير واحد تقرؤه كل الـ scripts: ‏calm. عندها تكون الإصابة في ghost.gd أكثر سطوعًا بقليل فقط.",
      2,
    ),
    ...script("ghost.gd"),
    ...keep("8-s2", "ghost.gd").flat(),
    ...leave,
    say(
      "In main.gd, calm stops the shaking, and C switches it on and off.",
      "في main.gd يوقف calm الاهتزاز، ويشغّله المفتاح C ويطفئه.",
      3,
    ),
    ...script("main.gd"),
    ...calm.slice(0, -1).flat(),
    say(
      "The big flash is left out completely. The wave, the sparks and the smoke still tell what happened.",
      "يُحذف الوميض الكبير تمامًا. وما زالت الموجة والشرر والدخان تخبر بما حدث.",
      4,
    ),
    ...calm.at(-1),
    ...leave,
    say(
      "With C, the same game becomes calm, and nobody misses anything.",
      "مع C تصبح اللعبة نفسها هادئة ولا يفوت أحدًا شيء.",
      5,
    ),
    ...play(
      press("C", 0.4),
      ...presses("Space", 3, 0.6),
      wait(1),
      ...presses("Space", 3, 0.6),
      wait(1),
    ),
  ]),
};
