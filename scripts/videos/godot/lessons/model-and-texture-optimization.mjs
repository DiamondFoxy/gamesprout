// The Godot videos of the course Model and Texture Optimization. All but two show
// measured numbers, so record these tasks one at a time.
import * as c from "../../../learning-content/props.mjs";
import { drop, pieces, run, say, stop } from "../moves.mjs";

const open = [
  ["scene", "main.tscn"],
  ["wait", 1],
  ["click", { tab: "3D" }],
  ["wait", 0.5],
  ["click", { item: "Camera" }],
  ["wait", 0.5],
  ["click", { text: "Preview", cls: "CheckBox" }],
  ["wait", 0.4],
  ["click", { item: "World" }],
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
const endOf = (task, file) => c.projects[task].end[file];
const changes = (task, file, order) =>
  pieces(c.projects[task].start[file], endOf(task, file), order);
const made = (task, ...files) => ({
  makes: Object.fromEntries(files.map((file) => [file, endOf(task, file)])),
});
/** Runs the game long enough for the smoothed numbers to settle. */
const measure = [...run, ["wait", 3], ["read"], ...stop];
const lesson = (task, steps, more = {}) => ({
  renderer: c.renderer(task),
  place: [480, 300, 960, 540],
  files: c.filesOf(task),
  before: open,
  steps,
  ...more,
});
const lines = (text, from, to) =>
  text
    .split("\n")
    .slice(from - 1, to)
    .join("\n");
const rowOf = (text, words) =>
  text.split("\n").findIndex((row) => row.includes(words)) + 1;
const joined = rowOf(c.townBlocks, "\tjoin(middle");
const streamed = c.galleryStream;
const forest = changes("6-s2", "forest.gd");
const gallery = changes("7-s2", "gallery.gd");

export default {
  "4-s2": lesson(
    "4-s2",
    [
      say(
        "1,500 wells, all from the wasteful file. Run it, and look at the numbers.",
        "‏1500 بئر كلها من الملف المُهدِر. شغّلها وانظر إلى الأرقام.",
        1,
      ),
      ...measure,
      say(
        "Godot already draws simpler shapes far away. Even so, there are eight million triangles, and 204 draw calls, because every well has six materials.",
        "يرسم Godot مسبقًا أشكالًا أبسط في البعيد. ومع ذلك هناك ثمانية ملايين مثلث و 204 أوامر رسم لأن لكل بئر ست خامات.",
        2,
      ),
      say(
        "Open village.gd, and take the other file, well.glb.",
        "افتح village.gd وخذ الملف الآخر well.glb.",
        3,
      ),
      ...script("village.gd"),
      ...changes("4-s2", "village.gd")[0],
      say("Run it again.", "شغّلها من جديد.", 4),
      ...measure,
      say(
        "About a quarter of the draw calls, less memory, and a shorter frame. The wells look the same.",
        "نحو ربع أوامر الرسم وذاكرة أقل وإطار أقصر. وتبدو الآبار كما كانت.",
      ),
    ],
    made("4-s2", "village.gd"),
  ),
  "5-s1": lesson(
    "5-s1",
    [
      say(
        "2,000 wells. For this comparison, the simpler shapes of Godot are switched off. Run it.",
        "‏2000 بئر. من أجل هذه المقارنة أوقفنا الأشكال الأبسط التي يصنعها Godot. شغّلها.",
        1,
      ),
      ...measure,
      say(
        "Seven million triangles. But well.glb also holds the two far shapes from Blender.",
        "سبعة ملايين مثلث. لكن well.glb يحمل أيضًا الشكلين البعيدين من Blender.",
        2,
      ),
      ...script("village.gd"),
      say(
        "add_shape gives each one a range: where it begins, and where it ends.",
        "تعطي add_shape كل شكل مجالًا: أين يبدأ وأين ينتهي.",
      ),
      [
        "line",
        ...["visibility_range_begin", "visibility_range_end"].map(
          (word) =>
            c.villageNear.split("\n").findIndex((row) => row.includes(word)) +
            1,
        ),
        "From … to",
      ],
      say(
        "The good shape up to 20 metres, the next one up to 50, and the last one for the rest. 0 means without an end.",
        "الشكل الجيد حتى 20 مترًا والتالي حتى 50 والأخير لما بعد ذلك. ويعني 0 بلا نهاية.",
        3,
      ),
      ...changes("5-s1", "village.gd").flat(),
      say("Run it again.", "شغّلها من جديد.", 4),
      ...measure,
      say(
        "Less than a third of the triangles. When do you need your own shapes? When the automatic ones look bad, or when far things should lose whole parts.",
        "أقل من ثلث المثلثات. متى تحتاج إلى أشكالك الخاصة؟ عندما تبدو التلقائية سيئة أو عندما يجب أن تفقد الأشياء البعيدة أجزاء كاملة.",
      ),
    ],
    made("5-s1", "village.gd"),
  ),
  "5-s2": lesson(
    "5-s2",
    [
      say(
        "A town with 1,600 houses, and no two are the same. Run it.",
        "مدينة فيها 1600 منزل ولا يتشابه منزلان. شغّلها.",
        1,
      ),
      ...measure,
      say(
        "Only 33,000 triangles, but 2,771 draw calls. Different things cannot be drawn together. So join them, but only far away.",
        "‏33 ألف مثلث فقط لكن 2771 أمر رسم. لا يمكن رسم أشياء مختلفة معًا. لذلك ادمجها لكن في البعيد فقط.",
        2,
      ),
      ...script("town.gd"),
      say(
        "join makes one mesh out of a block of 16 houses. Each house writes its color into its corners, as the well did in Blender.",
        "تصنع join شبكة واحدة من مجموعة من 16 منزلًا. يكتب كل منزل لونه في رؤوسه كما فعلت البئر في Blender.",
        3,
      ),
      ["caret", joined - 1, -1],
      ["code", "\n" + lines(c.townBlocks, joined + 1, 99).trimEnd()],
      say(
        "Up to 40 metres you see the houses, and beyond that the block. This is called HLOD, a level of detail for a whole group.",
        "حتى 40 مترًا ترى المنازل وبعدها المجموعة. يسمى هذا HLOD، أي مستوى تفاصيل لمجموعة كاملة.",
        4,
      ),
      ...["visibility_range_end", "visibility_range_begin"].map((word) => [
        "line",
        c.townBlocks.split("\n").findIndex((row) => row.includes(word)),
        "40 metres",
      ]),
      say(
        "Call it for every block, and run it again.",
        "استدعها لكل مجموعة وشغّل من جديد.",
        5,
      ),
      ["caret", joined - 1, -1],
      ["code", "\n" + lines(c.townBlocks, joined, joined)],
      ...measure,
      say(
        "2,771 draw calls became 542, and the frame needs a third of the time.",
        "أصبح 2771 أمر رسم 542 أمرًا ويحتاج الإطار إلى ثلث الزمن.",
      ),
    ],
    made("5-s2", "town.gd"),
  ),
  "6-s2": lesson(
    "6-s2",
    [
      say(
        "1,500 trees, and each one is a real model. Run it.",
        "‏1500 شجرة وكل واحدة نموذج حقيقي. شغّلها.",
        1,
      ),
      ...measure,
      say(
        "27 million triangles, and the graphics card is busy. card.tres is a flat square with your picture. Billboard turns it to the camera.",
        "‏27 مليون مثلث وبطاقة الرسوميات مشغولة. ‏card.tres مربع مسطح عليه صورتك. يديره Billboard نحو الكاميرا.",
        2,
      ),
      ["double", { item: "card.tres" }, "card.tres"],
      ["wait", 0.8],
      ...script("forest.gd"),
      say("The model ends at 25 metres.", "ينتهي النموذج عند 25 مترًا.", 3),
      ...forest[0],
      say(
        "There, the picture begins, in the same place. It is two metres higher, because its middle is there.",
        "هناك تبدأ الصورة في المكان نفسه. هي أعلى بمترين لأن منتصفها هناك.",
        4,
      ),
      ...forest[1],
      say("Run it again.", "شغّلها من جديد.", 5),
      ...measure,
      say(
        "Can you see where the pictures begin? The graphics card needs a tenth of the time. Such pictures are called impostors.",
        "هل ترى أين تبدأ الصور؟ تحتاج بطاقة الرسوميات إلى عُشر الزمن. تسمى مثل هذه الصور impostors.",
      ),
    ],
    made("6-s2", "forest.gd"),
  ),
  "7-s1": lesson(
    "7-s1",
    [
      say(
        "Rusty copper. Three gray pictures tell where it is metal, where it is rough, and where dark gaps are. Run it.",
        "نحاس صدئ. تخبر ثلاث صور رمادية أين المعدن وأين الخشونة وأين الشقوق الداكنة. شغّله.",
        1,
      ),
      ...measure,
      say(
        "Remember the memory: 83.0 megabytes. Each gray picture is stored with red, green and blue, and all three are the same. What a waste.",
        "تذكّر الذاكرة: 83.0 ميغابايت. تُخزَّن كل صورة رمادية بالأحمر والأخضر والأزرق وكلها متشابهة. يا له من هدر.",
        2,
      ),
      say(
        "An EditorScript works in the editor, not in the game. This one puts each picture into one color of a new picture.",
        "يعمل EditorScript في المحرر لا في اللعبة. يضع هذا كل صورة في لون واحد من صورة جديدة.",
        3,
      ),
      ...script("pack.gd"),
      ["caret", 3, -1],
      ["code", "\n" + lines(c.pack, 4, 8)],
      ["code", "\n" + lines(c.pack, 9, 14)],
      ["code", "\n" + lines(c.pack, 15, 16)],
      say(
        "Ctrl, Shift and X runs it, and orm.png lies in the project. The name says the order: occlusion, roughness, metallic.",
        "يشغّله Ctrl مع Shift و X فتظهر orm.png في المشروع. يخبر الاسم بالترتيب: الظلال ثم الخشونة ثم المعدنية.",
        4,
      ),
      ["key", "Ctrl+S"],
      ["wait", 0.6],
      ["key", "Ctrl+Shift+X"],
      ["wait", 4],
      ...toggle,
      ["click", { tab: "3D" }],
      ["wait", 0.5],
      ["double", { item: "packed.tres" }, "packed.tres"],
      ["wait", 0.8],
      say(
        "packed.tres is an ORM material. Its section ORM takes the new picture.",
        "‏packed.tres خامة من نوع ORM. يأخذ قسمها ORM الصورة الجديدة.",
        5,
      ),
      ["click", { section: "ORM" }],
      ["wait", 0.4],
      ...drop("orm.png", "orm_texture", "Texture"),
      say(
        "Give this material to the ball, and run it again.",
        "أعطِ هذه الخامة للكرة وشغّله من جديد.",
        6,
      ),
      ["click", { item: "Ball" }],
      ["wait", 0.5],
      ["show", { prop: "material_override" }, "Material Override"],
      [
        "drag",
        { item: "packed.tres" },
        { prop: "material_override", part: [0.8, 0.5] },
      ],
      ["wait", 0.6],
      ...measure,
      say(
        "It looks the same, with 81.6 megabytes instead of 83. That is two of three pictures, for every such material in your game.",
        "يبدو كما كان مع 81.6 ميغابايت بدلًا من 83. وفّرنا صورتين من ثلاث لكل خامة كهذه في لعبتك.",
      ),
    ],
    {
      makes: { "pack.gd": c.pack },
      has: {
        "packed.tres": ["orm.png"],
        "main.tscn": ["packed.tres"],
      },
    },
  ),
  "7-s2": lesson(
    "7-s2",
    [
      say(
        "A gallery with 16 large pictures. The camera walks through it. Run it.",
        "معرض فيه 16 صورة كبيرة. تمشي الكاميرا فيه. شغّله.",
        1,
      ),
      ...run,
      ["wait", 4],
      ["read"],
      ...stop,
      say(
        "337 megabytes, all the time, although you see only a few pictures from close up.",
        "‏337 ميغابايت طوال الوقت مع أنك ترى بضع صور فقط من قريب.",
        2,
      ),
      ...script("gallery.gd"),
      say(
        "Every picture also exists with 64 pixels. Begin with the small ones, and remember the boards.",
        "لكل صورة نسخة من 64 بكسلًا أيضًا. ابدأ بالصغيرة واحفظ اللوحات.",
        3,
      ),
      ...gallery.slice(0, -1).flat(),
      say(
        "Far away, a board shows the small picture. Then nobody uses the large one, and Godot removes it from memory.",
        "في البعيد تعرض اللوحة الصورة الصغيرة. عندها لا يستخدم أحد الكبيرة فيزيلها Godot من الذاكرة.",
        4,
      ),
      gallery.at(-1)[0],
      [
        "code",
        "\n" +
          lines(
            streamed,
            rowOf(streamed, "boards.append"),
            rowOf(streamed, "elif") - 1,
          ),
      ],
      say(
        "Nearer than 10 metres, the large one is loaded in the background, and shown when it is ready. Run it.",
        "عند أقل من 10 أمتار تُحمَّل الكبيرة في الخلفية وتظهر عندما تجهز. شغّله.",
        5,
      ),
      ["code", "\n" + lines(streamed, rowOf(streamed, "elif"), 99).trimEnd()],
      ...run,
      ["wait", 7],
      ["read"],
      ...stop,
      say(
        "Now the memory depends on what is near, and not on how large the game is. That is called streaming.",
        "تعتمد الذاكرة الآن على ما هو قريب لا على حجم اللعبة. يسمى ذلك streaming.",
      ),
    ],
    made("7-s2", "gallery.gd"),
  ),
  "8-s1": lesson(
    "8-s1",
    [
      say(
        "A street of cobblestones. Run it, and look at the graphics card.",
        "شارع من الحجارة. شغّله وانظر إلى بطاقة الرسوميات.",
        1,
      ),
      ...measure,
      say(
        "One single box, but its material does a lot, for each point of the screen. Click look.tres.",
        "صندوق واحد فقط لكن خامته تعمل كثيرًا لكل نقطة من الشاشة. انقر look.tres.",
        2,
      ),
      ["double", { item: "look.tres" }, "look.tres"],
      ["wait", 0.8],
      say(
        "Height with Deep Parallax searches for the depth of the gaps, in up to 64 steps. Switch it off.",
        "يبحث Height مع Deep Parallax عن عمق الفجوات في ما يصل إلى 64 خطوة. أوقفه.",
        3,
      ),
      ["click", { section: "heightmap_enabled", check: true }, "Height"],
      ["wait", 0.6],
      say(
        "Clearcoat is a second shine on top, as on a car. Stones do not have that.",
        "‏Clearcoat لمعان ثانٍ في الأعلى كما في السيارات. لا تملك الحجارة ذلك.",
        4,
      ),
      ["click", { section: "clearcoat_enabled", check: true }, "Clearcoat"],
      ["wait", 0.6],
      say("Run it again.", "شغّله من جديد.", 5),
      ...measure,
      say(
        "More than a quarter less work, and the normal map still makes the stones round. Give expensive looks only to what the player examines.",
        "عمل أقل بأكثر من الربع وما زالت خريطة normal تجعل الحجارة مستديرة. أعطِ المظهر المكلف فقط لما يتفحصه اللاعب.",
      ),
    ],
    {},
  ),
  "8-s2": lesson(
    "8-s2",
    [
      say(
        "You have learned many ways to save. But where to begin? Let the game write a list.",
        "تعلمت طرقًا كثيرة للتوفير. لكن من أين تبدأ؟ دع اللعبة تكتب قائمة.",
      ),
      say(
        "Give the label Report a script, with a budget: 5,000 triangles for one model.",
        "أعطِ النص Report سكربتًا مع ميزانية: 5000 مثلث للنموذج الواحد.",
        1,
      ),
      ["click", { item: "Report" }],
      ...attach,
      ["caret", 1, -1],
      ["code", "\n" + lines(c.report, 2, 3)],
      say(
        "Go through all meshes below Models, and count their triangles. Three indices make one.",
        "مُر على كل الشبكات تحت Models وعدّ مثلثاتها. كل ثلاثة فهارس تصنع مثلثًا.",
        2,
      ),
      ["code", "\n" + lines(c.report, 4, 10)],
      say(
        "Remember the count, the name, and the number of materials.",
        "احفظ العدد والاسم وعدد الخامات.",
        3,
      ),
      ["code", "\n" + lines(c.report, 11, 11)],
      say(
        "Sort the list, so that the most expensive model comes first, and mark what is above the budget.",
        "رتّب القائمة كي يأتي أغلى نموذج أولًا وعلّم ما يتجاوز الميزانية.",
        4,
      ),
      ["code", "\n" + lines(c.report, 12, 15)],
      say("Run it.", "شغّلها.", 5),
      ...run,
      ["wait", 2.5],
      ["read"],
      ...stop,
      say(
        "The old well leads the list, as it should, and the new one is far below. Put your own models under Models, and begin at the top.",
        "تتصدر البئر القديمة القائمة كما يجب والجديدة أدنى بكثير. ضع نماذجك تحت Models وابدأ من الأعلى.",
      ),
    ],
    made("8-s2", "report.gd"),
  ),
};
