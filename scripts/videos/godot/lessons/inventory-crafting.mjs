// The videos of the course Inventory & Crafting, by lesson and task. The game is used with a
// drawn mouse: `carry` drags from one slot to another one, and `walk` goes to a place.
import * as c from "../../../learning-content/inventory.mjs";
import { drop, lineWith, number, pieces, run, say, stop } from "../moves.mjs";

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
const back = [
  ["key", "Ctrl+S"],
  ...toggle,
  ["click", { tab: "2D" }],
  ["wait", 0.5],
];
const G = (...op) => ["game", ...op];
const press = (key, after = 0.5) => [G("hold", [key], 0.1), ["wait", after]];
const walk = (x) => G("walk", x);
const carry = (from, to) => [G("carry", from, to), ["wait", 0.4]];
const tap = (what) => [G("tap", what), ["wait", 0.5]];
/** Places in the game: slots of the bag, the belt and the chest, and the recipes. */
const bag = (n) => "Screen/Window/View:" + n;
const belt = (n) => "Screen/BeltView:" + n;
const chest = (n) => "Chest/Screen/Window/View:" + n;
const make = (n) => "Screen/Window/Craft:" + n;
const play = (...moves) => [...run, ...moves.flat(), ["read"], ...stop];
/** play flattens one level, so a single step is put into a list. */
const one = (...op) => [op];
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
/** The finished scripts have to be as planned, and `has` looks into scenes and items. */
const lesson = (task, steps, more = {}) => ({
  renderer: c.renderer(),
  place: [480, 480, 960, 540],
  files: c.filesOf(task),
  before: open,
  steps,
  makes: Object.fromEntries(
    Object.entries(c.projects[task].end).filter(
      ([name, text]) =>
        name.endsWith(".gd") && text !== c.projects[task].start[name],
    ),
  ),
  ...more,
});
const text = (prop, value, cls = "LineEdit") => [
  ["click", { prop, child: cls }],
  ["key", "Ctrl+A"],
  ["type", value],
  ["wait", 0.3],
];

const adding = keep("2-s1", "bag.gd", [0, 1]);
const showing = split(keep("3-s1", "view.gd")[0], "func refresh");
const dragging = split(keep("4-s1", "slot.gd")[0], "func _can", "func _drop");
const recipe = split(keep("6-s1", "recipe.gd")[0], "func make");
const listing = split(keep("6-s2", "craft.gd")[0], "func refresh");
const joining = keep("4-s2", "slot.gd");
const opening = keep("7-s1", "chest.gd");
const throwing = split(keep("7-s2", "outside.gd")[0], "func _drop");
const saving = split(keep("8-s1", "camp.gd")[0], "func save", "func read");
const choosing = split(keep("5-s1", "belt.gd")[0], "func refresh");

export default {
  "1-s1": lesson(
    "1-s1",
    [
      say(
        "Each item of a game has the same things: a title, a picture, the size of a stack, and a text. Write this plan once.",
        "لكل عنصر في اللعبة الأشياء نفسها: اسم وصورة وحجم الكومة ونص. اكتب هذه الخطة مرة واحدة.",
        1,
      ),
      ...script("item.gd"),
      ...keep("1-s1", "item.gd").flat(),
      ...back,
      say(
        "Now make an apple with this plan. Choose New Resource in the Inspector, and look for Item.",
        "اصنع الآن تفاحة بهذه الخطة. اختر New Resource في Inspector وابحث عن Item.",
        2,
      ),
      ["click", { tip: "Extra resource options" }, "Resource options"],
      ["menu", "New Resource"],
      ["wait", 0.8],
      ["type", "Item"],
      ["wait", 0.7],
      ["click", { text: "Create", cls: "Button" }],
      ["wait", 0.7],
      say(
        "Fill it in. The picture comes from the FileSystem.",
        "املأه. تأتي الصورة من FileSystem.",
        3,
      ),
      ...text("title", "Apple"),
      ...drop("apple.svg", "icon"),
      say(
        "Three apples fit in one stack. The text is for the players.",
        "تتسع الكومة الواحدة لثلاث تفاحات. النص موجّه للاعبين.",
        4,
      ),
      ...number("most", 3),
      ...text("text", "Red and sweet.", "TextEdit"),
      say(
        "Save it as a file. Now the apple belongs to your game.",
        "احفظها كملف. الآن أصبحت التفاحة جزءًا من لعبتك.",
        5,
      ),
      ["click", { tip: "Extra resource options" }],
      ["menu", "Save Resource As..."],
      ["wait", 0.8],
      ["key", "Ctrl+A"],
      ["type", "apple.tres"],
      ["wait", 0.4],
      ["click", { text: "Save", cls: "Button" }],
      ["wait", 1],
      say(
        "Give it to the scene, and run it. For the next item, you only fill in a new file.",
        "أعطها للمشهد وشغّله. للعنصر التالي تملأ ملفًا جديدًا فقط.",
        6,
      ),
      ["click", { item: "Main" }],
      ["wait", 0.4],
      ...drop("apple.tres", "item", "Item"),
      ...play(one("wait", 2)),
    ],
    {
      has: {
        "apple.tres": [
          'title = "Apple"',
          "most = 3",
          'text = "Red and sweet."',
        ],
        "main.tscn": ["apple.tres"],
      },
    },
  ),
  "1-s2": lesson(
    "1-s2",
    [
      say(
        "Three things lie on the ground, but they do not know yet what they are. The script asks for an item, and shows its picture.",
        "ثلاثة أشياء على الأرض لكنها لا تعرف بعد ما هي. يطلب السكربت عنصرًا ويعرض صورته.",
        1,
      ),
      ...script("pickup.gd"),
      ...split(keep("1-s2", "pickup.gd")[0], "func _on_body")[0],
      say(
        "When the hero touches it, say its title, and take it away.",
        "عندما يلمسه البطل اكتب اسمه ثم أزله.",
        2,
      ),
      ...split(keep("1-s2", "pickup.gd")[0], "func _on_body")[1],
      ...back,
      say(
        "Now each thing in the scene has an empty place for an item. The first one becomes an apple.",
        "لكل شيء في المشهد الآن مكان فارغ لعنصر. يصبح الأول تفاحة.",
        3,
      ),
      ["click", { item: "Thing1" }],
      ["wait", 0.4],
      ...drop("apple.tres", "item", "Item"),
      say(
        "The others become wood and a stone. It is always the same scene.",
        "ويصبح الآخران خشبًا وحجرًا. المشهد هو نفسه دائمًا.",
        4,
      ),
      ["click", { item: "Thing2" }],
      ["wait", 0.4],
      ...drop("wood.tres", "item"),
      ["click", { item: "Thing3" }],
      ["wait", 0.4],
      ...drop("stone.tres", "item"),
      say(
        "Run it, and walk to the right. The hero finds all three things.",
        "شغّلها وامشِ إلى اليمين. يجد البطل الأشياء الثلاثة.",
        5,
      ),
      ...play(one("wait", 0.6), [walk(800)]),
      ["output", "What was found"],
    ],
    { has: { "main.tscn": ["apple.tres", "wood.tres", "stone.tres"] } },
  ),
  "2-s1": lesson("2-s1", [
    say(
      "Twelve things lie here, and the bag has eight slots. Each piece of wood takes a slot of its own, so the last things are lost.",
      "هنا اثنا عشر شيئًا وللحقيبة ثماني خانات. تأخذ كل قطعة خشب خانة لنفسها فتضيع الأشياء الأخيرة.",
      1,
    ),
    ...play([walk(925)]),
    say(
      "This is the bag. A slot is empty, or it has an item and a count. But each new thing only looks for an empty slot.",
      "هذه هي الحقيبة. تكون الخانة فارغة أو فيها عنصر وعدد. لكن كل شيء جديد يبحث فقط عن خانة فارغة.",
      2,
    ),
    ...script("bag.gd"),
    lines(
      "2-s1",
      "start",
      "bag.gd",
      "for i in size",
      "count -= 1",
      "Only empty slots",
    ),
    say(
      "First, look for stacks with the same item. mini takes the smaller number: what you have, or what still fits.",
      "ابحث أولًا عن أكوام من العنصر نفسه. تأخذ mini العدد الأصغر: ما لديك أو ما يتسع بعد.",
      3,
    ),
    ...adding[0],
    say(
      "Only the rest goes into empty slots, as much as one stack can hold.",
      "والباقي فقط يذهب إلى الخانات الفارغة بقدر ما تتسع الكومة.",
      4,
    ),
    ...adding[1],
    say(
      "Collect everything again. Twelve things need only four slots. Three apples are a full stack, so the fourth one starts a new one.",
      "اجمع كل شيء مرة أخرى. اثنا عشر شيئًا تحتاج إلى أربع خانات فقط. ثلاث تفاحات كومة كاملة فتبدأ الرابعة كومة جديدة.",
      5,
    ),
    ...play([walk(925)], one("wait", 1)),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "This bag has only two slots. Two piles of eight pieces of wood are sixteen. But only ten arrive, and six are lost.",
      "لهذه الحقيبة خانتان فقط. كومتان من ثماني قطع خشب تساويان ست عشرة. لكن تصل عشر فقط وتضيع ست.",
      1,
    ),
    ...play([walk(760)], one("wait", 0.6)),
    say(
      "The bag knows it. At the end of add, it returns what did not fit. But nobody listens.",
      "الحقيبة تعرف ذلك. في نهاية add تعيد ما لم يتسع. لكن لا أحد يستمع.",
      2,
    ),
    ...script("bag.gd"),
    lines(
      "2-s2",
      "start",
      "bag.gd",
      "return count",
      "return count",
      "What did not fit",
    ),
    say(
      "So the pile keeps this number. It disappears only when nothing is left.",
      "لذلك تحتفظ الكومة بهذا العدد. وتختفي فقط عندما لا يبقى شيء.",
      3,
    ),
    ...other("pickup.gd"),
    ...keep("2-s2", "pickup.gd").flat(),
    say(
      "Collect everything again. Six pieces stay on the ground, and you can come back for them.",
      "اجمع كل شيء مرة أخرى. تبقى ست قطع على الأرض ويمكنك العودة إليها.",
      4,
    ),
    ...play([walk(760)], one("wait", 1.2)),
  ]),
  "3-s1": lesson(
    "3-s1",
    [
      say(
        "A slot knows its bag and its number. It looks into the bag, and shows the picture and how many there are.",
        "تعرف الخانة حقيبتها ورقمها. تنظر في الحقيبة وتعرض الصورة والعدد.",
        1,
      ),
      ...script("slot.gd"),
      ...keep("3-s1", "slot.gd").flat(),
      say(
        "The view makes one slot for each place in the bag, and tells it where it belongs.",
        "يصنع العرض خانة لكل مكان في الحقيبة ويخبرها أين تنتمي.",
        2,
      ),
      ...other("view.gd"),
      ...showing[0],
      say(
        "The bag has a signal, changed. Whenever it comes, all slots look again.",
        "للحقيبة إشارة اسمها changed. وكلما جاءت تنظر كل الخانات من جديد.",
        3,
      ),
      ...showing[1],
      ...back,
      say(
        "Four slots should stand beside each other, so give the grid four columns.",
        "يجب أن تقف أربع خانات بجانب بعضها، لذلك أعطِ الشبكة أربعة أعمدة.",
        4,
      ),
      ["click", { item: "View" }],
      ["wait", 0.4],
      ...number("columns", 4, 0, "Columns"),
      say(
        "Run it, and collect everything. The grid never counts by itself. It only shows what the bag says.",
        "شغّلها واجمع كل شيء. لا تعدّ الشبكة بنفسها أبدًا. إنها تعرض ما تقوله الحقيبة فقط.",
        5,
      ),
      ...play([walk(800)], one("wait", 1)),
    ],
    { has: { "main.tscn": ["columns = 4"] } },
  ),
  "3-s2": lesson(
    "3-s2",
    [
      say(
        "The bag is always open and covers the game. With the key I, it should open and close, and the game should wait meanwhile.",
        "الحقيبة مفتوحة دائمًا وتغطي اللعبة. يجب أن تفتح وتغلق بالمفتاح I وأن تنتظر اللعبة في هذه الأثناء.",
        1,
      ),
      ...script("window.gd"),
      ...keep("3-s2", "window.gd").flat(),
      say(
        "A small text explains each item. Godot shows it when the mouse rests on a slot.",
        "يشرح نص صغير كل عنصر. يعرضه Godot عندما تتوقف الفأرة فوق خانة.",
        2,
      ),
      ...other("slot.gd"),
      ...keep("3-s2", "slot.gd").flat(),
      ...back,
      say(
        "But a paused game also stops the window. So Screen gets the mode Always, and works during the pause.",
        "لكن إيقاف اللعبة يوقف النافذة أيضًا. لذلك يأخذ Screen الوضع Always ويعمل أثناء التوقف.",
        3,
      ),
      ["click", { item: "Screen" }],
      ["wait", 0.4],
      ["unfold", "Process", "process_mode"],
      ["wait", 0.6],
      ["click", { prop: "process_mode", child: "OptionButton" }, "Mode"],
      ["menu", "Always"],
      say(
        "Close the bag for the start, with the eye beside Window.",
        "أغلق الحقيبة عند البداية بالعين بجانب Window.",
        4,
      ),
      ["click", { item: "Window", button: 1 }],
      ["wait", 0.5],
      say(
        "Collect everything, and press I. Hold the mouse on the apple, and read. Meanwhile, nothing can bite you.",
        "اجمع كل شيء واضغط I. ضع الفأرة على التفاحة واقرأ. لا شيء يمكنه أن يعضك في هذه الأثناء.",
        5,
      ),
      ...play(
        [walk(800)],
        press("I"),
        [G("point", bag(0))],
        one("wait", 2),
        [G("point", bag(2))],
        one("wait", 2.2),
      ),
    ],
    { has: { "main.tscn": ["process_mode = 3", "visible = false"] } },
  ),
  "4-s1": lesson("4-s1", [
    say(
      "Godot can drag things already. It only asks three questions. The first one: what is dragged?",
      "يستطيع Godot سحب الأشياء بالفعل. يسأل ثلاثة أسئلة فقط. الأول: ماذا يُسحب؟",
      1,
    ),
    ...script("slot.gd"),
    ...dragging[0],
    say(
      "The second question: may it be dropped here? Yes, if it comes from a slot.",
      "السؤال الثاني: هل يمكن إفلاته هنا؟ نعم إذا جاء من خانة.",
      2,
    ),
    ...dragging[1],
    say(
      "And the third one: what happens then? Both slots change what they have, and both bags say that they changed.",
      "والثالث: ماذا يحدث بعد ذلك؟ تتبادل الخانتان ما فيهما وتعلن الحقيبتان أنهما تغيرتا.",
      3,
    ),
    ...dragging[2],
    say(
      "Drag the wood into an empty slot, and then onto the apples. They change their places.",
      "اسحب الخشب إلى خانة فارغة ثم إلى التفاح. يتبادلان مكانيهما.",
      4,
    ),
    ...play(
      carry(bag(0), bag(5)),
      carry(bag(5), bag(1)),
      carry(bag(3), bag(7)),
      one("wait", 0.6),
    ),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "Equal items should join. So ask first if both are the same, and move only what still fits.",
      "يجب أن تتحد العناصر المتساوية. لذلك اسأل أولًا هل هما الشيء نفسه وانقل فقط ما يتسع بعد.",
      1,
    ),
    ...script("slot.gd"),
    ...joining[0],
    ...joining.slice(1, -1).flat(),
    say(
      "The other way round, the bag can split a stack. Half of it goes into the first empty slot.",
      "وبالعكس تستطيع الحقيبة تقسيم كومة. يذهب نصفها إلى أول خانة فارغة.",
      2,
    ),
    ...other("bag.gd"),
    ...keep("4-s2", "bag.gd").flat(),
    say("The right mouse button does it.", "يفعل ذلك زر الفأرة الأيمن.", 3),
    ...other("slot.gd"),
    ...joining.at(-1),
    say(
      "Click the wood with the right button: five and five. Drop one half onto the other stack, and they join.",
      "انقر الخشب بالزر الأيمن: خمسة وخمسة. أفلت نصفًا على الكومة الأخرى فتتحدان.",
      4,
    ),
    ...run,
    G("right", bag(0)),
    ["wait", 1],
    ...carry(bag(0), bag(1)),
    ...carry(bag(4), bag(1)),
    ["wait", 0.5],
    say(
      "Two apples do not fit onto three others, because three are a full stack. So nothing moves, and nothing is lost.",
      "لا تتسع تفاحتان فوق ثلاث أخرى لأن الثلاث كومة كاملة. فلا يتحرك شيء ولا يضيع شيء.",
      5,
    ),
    ...carry(bag(3), bag(2)),
    ["read"],
    ...stop,
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "The belt of the hero is a second bag with four slots. It uses the same script as the big one.",
      "حزام البطل حقيبة ثانية بأربع خانات. يستخدم السكربت نفسه الذي تستخدمه الحقيبة الكبيرة.",
      1,
    ),
    ["scene", "hero.tscn"],
    ["wait", 1],
    ["click", { item: "Belt" }],
    ["show", { prop: "size" }, "Four slots", 1.6],
    ["scene", "main.tscn"],
    ["wait", 0.8],
    say(
      "This script draws the slots already, because it extends view.gd. Add which slot is chosen, and the keys 1 to 4.",
      "يرسم هذا السكربت الخانات بالفعل لأنه يمتد من view.gd. أضف الخانة المختارة والمفاتيح من 1 إلى 4.",
      2,
    ),
    ...script("belt.gd"),
    ...choosing[0],
    say(
      "The other slots become pale. And the hero holds the picture of what is chosen.",
      "تصبح الخانات الأخرى باهتة. ويمسك البطل صورة الشيء المختار.",
      3,
    ),
    ...choosing[1],
    say(
      "Now drag apples and wood onto the belt. It works at once, because a slot does not care whose bag it is.",
      "اسحب الآن التفاح والخشب إلى الحزام. يعمل ذلك فورًا لأن الخانة لا يهمها لمن الحقيبة.",
      4,
    ),
    ...run,
    ...carry(bag(0), belt(1)),
    ...carry(bag(1), belt(0)),
    say(
      "Press 1 for the wood, and 2 for the apples.",
      "اضغط 1 للخشب و 2 للتفاح.",
      5,
    ),
    ...press("2", 1),
    ...press("1", 1),
    ...press("2", 1),
    ["read"],
    ...stop,
  ]),
  "5-s2": lesson(
    "5-s2",
    [
      say(
        "Every item has a function use. For most of them, nothing happens, and false says that it was not used up.",
        "لكل عنصر دالة use. في معظمها لا يحدث شيء، وتقول false إنه لم يُستهلك.",
        1,
      ),
      ...script("item.gd"),
      lines(
        "5-s2",
        "end",
        "item.gd",
        "## Returns",
        "return false",
        "Every item",
      ),
      say(
        "Food is a special item. Its use heals the hero, but only if the hero is hurt.",
        "الطعام عنصر خاص. استخدامه يشفي البطل ولكن فقط إذا كان مصابًا.",
        2,
      ),
      ...other("food.gd"),
      ...keep("5-s2", "food.gd").flat(),
      say(
        "The space bar uses the chosen item. The belt does not need to know what it is. It only asks if one was used up.",
        "يستخدم مفتاح المسافة العنصر المختار. لا يحتاج الحزام إلى معرفة ما هو. يسأل فقط هل استُهلك واحد.",
        3,
      ),
      ...other("belt.gd"),
      ...keep("5-s2", "belt.gd").flat(),
      say(
        "Put the apples onto the belt, and eat them. Each one gives twenty points of health.",
        "ضع التفاح على الحزام وكُله. تمنح كل تفاحة عشرين نقطة صحة.",
        4,
      ),
      ...play(
        carry(bag(0), belt(0)),
        press("Space", 0.8),
        press("Space", 0.8),
        press("Space", 0.8),
      ),
      ...back,
      say(
        "Stronger apples need no code. Change the number in the file. Now two are enough, and the last one is kept.",
        "لا يحتاج التفاح الأقوى إلى شيفرة. غيّر الرقم في الملف. الآن تكفي اثنتان وتبقى الأخيرة.",
        5,
      ),
      ["double", { item: "apple.tres" }],
      ["wait", 0.8],
      ...number("health", 50, 0, "Health"),
      ...play(
        carry(bag(0), belt(0)),
        press("Space", 0.8),
        press("Space", 0.8),
        press("Space", 0.8),
      ),
    ],
    { has: { "apple.tres": ["health = 50"] } },
  ),
  "6-s1": lesson(
    "6-s1",
    [
      say(
        "A recipe is data, too: what it needs, and what it makes. First ask if the bag has enough of everything.",
        "الوصفة بيانات أيضًا: ما تحتاجه وما تصنعه. اسأل أولًا هل في الحقيبة ما يكفي من كل شيء.",
        1,
      ),
      ...script("recipe.gd"),
      ...recipe[0],
      say(
        "Only then take the things out. And if the new item has no place, everything goes back.",
        "بعد ذلك فقط أخرج الأشياء. وإذا لم يكن للعنصر الجديد مكان يعود كل شيء.",
        2,
      ),
      ...recipe[1],
      ...back,
      say(
        "Fill in the recipe for an axe: two pieces of wood, so drag it twice, and a stone.",
        "املأ وصفة الفأس: قطعتا خشب، لذلك اسحب الخشب مرتين، وحجر.",
        3,
      ),
      ["double", { item: "axe_recipe.tres" }],
      ["wait", 0.8],
      ...drop("wood.tres", "needs", "Needs"),
      ...drop("wood.tres", "needs"),
      ...drop("stone.tres", "needs"),
      say(
        "Press C. Two pieces of wood and a stone are gone, and an axe is there.",
        "اضغط C. اختفت قطعتا خشب وحجر وظهرت فأس.",
        4,
      ),
      ...run,
      ...press("C", 1.2),
      say(
        "There is enough for a second axe. After that, nothing happens, and the last piece of wood is safe.",
        "يوجد ما يكفي لفأس ثانية. بعد ذلك لا يحدث شيء وتبقى آخر قطعة خشب آمنة.",
        5,
      ),
      ...press("C", 1.2),
      ...press("C", 0.6),
      ["read"],
      ...stop,
    ],
    { has: { "axe_recipe.tres": ["needs = ", "stone.tres", "wood.tres"] } },
  ),
  "6-s2": lesson(
    "6-s2",
    [
      say(
        "Nobody should have to know a key for each recipe. So make a button for each one, with its picture and its list.",
        "لا ينبغي أن يحفظ أحد مفتاحًا لكل وصفة. لذلك اصنع زرًا لكل واحدة مع صورتها وقائمتها.",
        1,
      ),
      ...script("craft.gd"),
      ...listing[0],
      say(
        "When the bag changes, ask every recipe again. What cannot be made is switched off.",
        "عندما تتغير الحقيبة اسأل كل وصفة من جديد. ما لا يمكن صنعه يُعطَّل.",
        2,
      ),
      ...listing[1],
      say(
        "Make an axe with a click. The numbers in the bag follow at once.",
        "اصنع فأسًا بنقرة. تتبعها الأعداد في الحقيبة فورًا.",
        3,
      ),
      ...play(tap(make(0)), one("wait", 0.8)),
      ...back,
      say(
        "A second recipe needs no code. Drag the file onto the list.",
        "لا تحتاج الوصفة الثانية إلى شيفرة. اسحب الملف إلى القائمة.",
        4,
      ),
      ["click", { item: "Craft" }],
      ["wait", 0.4],
      ...drop("torch_recipe.tres", "recipes", "Recipes"),
      say(
        "Make a torch from wood and rope. Now the button is pale, and it tells you what to look for: more rope.",
        "اصنع مشعلًا من الخشب والحبل. الآن الزر باهت ويخبرك بما تبحث عنه: مزيد من الحبال.",
        5,
      ),
      ...play(tap(make(1)), one("wait", 1), tap(make(0)), one("wait", 0.8)),
    ],
    { has: { "main.tscn": ["torch_recipe.tres", "axe_recipe.tres"] } },
  ),
  "7-s1": lesson("7-s1", [
    say(
      "A chest is only a second bag that stands in the world. It has the same script, and the same view as yours.",
      "الصندوق مجرد حقيبة ثانية تقف في العالم. له السكربت نفسه والعرض نفسه كحقيبتك.",
      1,
    ),
    ["scene", "chest.tscn"],
    ["wait", 1],
    ["click", { item: "Bag" }],
    ["show", { prop: "things" }, "What lies in it", 1.6],
    ["scene", "main.tscn"],
    ["wait", 0.8],
    say(
      "The chest remembers if the hero is near. And when your bag closes, it closes, too.",
      "يتذكر الصندوق هل البطل قريب. وعندما تُغلق حقيبتك يُغلق هو أيضًا.",
      2,
    ),
    ...script("chest.gd"),
    ...split(opening[0], "func _unhandled")[0],
    say(
      "The key E opens both windows, but only beside the chest.",
      "يفتح المفتاح E النافذتين، ولكن بجانب الصندوق فقط.",
      3,
    ),
    ...split(opening[0], "func _unhandled")[1],
    ...opening.slice(1).flat(),
    say(
      "Collect some wood, walk to the chest, and press E.",
      "اجمع بعض الخشب وامشِ إلى الصندوق واضغط E.",
      4,
    ),
    ...run,
    walk(570),
    walk(150),
    ...press("E", 0.6),
    say(
      "Take the rope, and leave your stones here. Dragging works between both windows, and you did not write one line for it.",
      "خذ الحبل واترك أحجارك هنا. يعمل السحب بين النافذتين ولم تكتب سطرًا واحدًا لذلك.",
      5,
    ),
    ...carry(chest(0), bag(3)),
    ...carry(bag(1), chest(7)),
    ["wait", 1.2],
    ["read"],
    ...stop,
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Behind the windows lies a node that fills the whole screen. What misses the windows falls onto it.",
      "خلف النوافذ توجد عقدة تملأ الشاشة كلها. ما لا يصيب النوافذ يقع عليها.",
      1,
    ),
    ["click", { item: "Outside" }, "Outside"],
    ["wait", 1.2],
    say(
      "It takes everything that comes from a slot.",
      "تأخذ كل ما يأتي من خانة.",
      2,
    ),
    ...script("outside.gd"),
    ...throwing[0],
    say(
      "Then it lays a new thing beside the hero, with the same item and the same count, and empties the slot.",
      "ثم تضع شيئًا جديدًا بجانب البطل بالعنصر نفسه والعدد نفسه وتفرغ الخانة.",
      3,
    ),
    ...throwing[1],
    say(
      "Collect everything, open the bag, and drag the wood out of the window.",
      "اجمع كل شيء وافتح الحقيبة واسحب الخشب خارج النافذة.",
      4,
    ),
    ...run,
    walk(570),
    walk(330),
    ...press("I", 0.5),
    ...carry(bag(0), [250, 230]),
    say(
      "It lies on the ground, and it is not lost. Close the bag, and pick it up again.",
      "إنه على الأرض ولم يضع. أغلق الحقيبة والتقطه من جديد.",
      5,
    ),
    ...press("I", 0.6),
    walk(500),
    ...press("I", 1),
    ["read"],
    ...stop,
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "To save a bag, turn it into a simple list: the path of each item, and how many there are. And turn it back.",
      "لحفظ حقيبة حوّلها إلى قائمة بسيطة: مسار كل عنصر وعدده. ثم أعدها كما كانت.",
      1,
    ),
    ...script("bag.gd"),
    ...keep("8-s1", "bag.gd").flat(),
    say(
      "The camp saves whenever a bag has changed. Deferred means: wait until this step is finished.",
      "يحفظ المخيم كلما تغيرت حقيبة. وتعني Deferred: انتظر حتى تنتهي هذه الخطوة.",
      2,
    ),
    ...other("camp.gd"),
    ...saving[0],
    say(
      "Save the bag, the belt and the chest, and also what lies on the ground. Otherwise, everything could be collected twice.",
      "احفظ الحقيبة والحزام والصندوق وكذلك ما على الأرض. وإلا أمكن جمع كل شيء مرتين.",
      3,
    ),
    ...saving[1],
    say(
      "Reading does the same in the other direction.",
      "تفعل القراءة الشيء نفسه في الاتجاه المعاكس.",
      4,
    ),
    ...saving[2],
    say(
      "Collect the wood, and put it onto the belt. Then stop the game, and start it again. Everything is where you left it.",
      "اجمع الخشب وضعه على الحزام. ثم أوقف اللعبة وشغّلها من جديد. كل شيء حيث تركته.",
      5,
    ),
    ...run,
    walk(440),
    ...press("I", 0.4),
    ...carry(bag(0), belt(1)),
    ["wait", 0.6],
    ...stop,
    ...play(one("wait", 2)),
  ]),
  "8-s2": lesson(
    "8-s2",
    [
      say(
        "The last lesson is a small game. Its goal is the other side of the river. The axe cuts all trees near the hero.",
        "الدرس الأخير لعبة صغيرة. هدفها الضفة الأخرى من النهر. تقطع الفأس كل الأشجار القريبة من البطل.",
        1,
      ),
      ...script("axe.gd"),
      ...keep("8-s2", "axe.gd").flat(),
      ...back,
      say(
        "The raft needs four pieces of wood, and a rope.",
        "يحتاج الطوف إلى أربع قطع خشب وحبل.",
        2,
      ),
      ["double", { item: "raft_recipe.tres" }],
      ["wait", 0.8],
      ...drop("wood.tres", "needs", "Needs"),
      ...drop("wood.tres", "needs"),
      ...drop("wood.tres", "needs"),
      ...drop("wood.tres", "needs"),
      ...drop("rope.tres", "needs"),
      say(
        "Play it. First, make an axe from what lies around, and put it onto the belt.",
        "العبها. اصنع أولًا فأسًا مما حولك وضعها على الحزام.",
        3,
      ),
      ...run,
      walk(480),
      walk(640),
      ...press("I", 0.3),
      ...tap(make(0)),
      ...carry(bag(0), belt(0)),
      ...press("I", 0.3),
      say(
        "With the axe, both trees give wood. And in the chest, there is a rope.",
        "بالفأس تعطي الشجرتان خشبًا. وفي الصندوق حبل.",
        4,
      ),
      walk(440),
      ...[1, 2, 3].flatMap(() => press("Space", 0.35)),
      walk(290),
      ...[1, 2, 3].flatMap(() => press("Space", 0.35)),
      walk(150),
      ...press("E", 0.4),
      ...carry(chest(0), bag(1)),
      say(
        "Build the raft, take it into your hand, and use it at the river. Every item had a reason.",
        "ابنِ الطوف وأمسكه بيدك واستخدمه عند النهر. كان لكل عنصر سبب.",
        5,
      ),
      ...tap(make(1)),
      ...carry(bag(1), belt(1)),
      ...press("I", 0.3),
      ...press("2", 0.3),
      walk(690),
      ...press("Space", 4),
      ["read"],
      ...stop,
    ],
    { has: { "raft_recipe.tres": ["rope.tres", "wood.tres", "needs = "] } },
  ),
};
