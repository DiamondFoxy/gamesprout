// The videos of the course Physics in Godot, by lesson and task.
import * as c from "../../../learning-content/physics.mjs";
import {
  add,
  number,
  pick,
  rename,
  retype,
  run,
  say,
  stop,
} from "../moves.mjs";

const open = [
  ["scene", "main.tscn"],
  ["wait", 1],
  ["click", { tab: "2D" }],
  ["wait", 0.5],
  ["click", { item: "Sky" }],
  ["wait", 0.5],
  ["click", { text: "View" }],
  ["menu", "Frame Selection"],
  ["click", { item: "Main" }],
];
const toggle = [
  ["click", { tip: "Toggle distraction-free mode" }],
  ["wait", 0.5],
];
/** Opens a script of the project in the whole window. */
const script = (file) => [["double", { item: file }], ["wait", 0.9], ...toggle];
const back = [...toggle, ["click", { tab: "2D" }], ["wait", 0.5]];
/** Gives the chosen node a script without a template. */
const attach = [
  ["click", { tip: "Attach a new or existing script" }, "Attach Script"],
  ["wait", 0.8],
  ["click", { at: [804, 401] }],
  ["click", { text: "Create", cls: "Button" }],
  ["wait", 1],
  ...toggle,
];
const shape = (type) => [
  ["click", { prop: "shape", child: "Button", n: 1 }, "Shape"],
  ["menu", type],
  ["wait", 0.5],
];
const size = (w, h) => [
  ["free", "size"],
  ...number("size", w, 0, "Size"),
  ...number("size", h, 1),
];
const place = (x, y, label = "Position") => [
  ["unfold", "Transform", "position"],
  ...number("position", x, 0, label),
  ...number("position", y, 1),
];
/** A setting that lies in a section of the Inspector. */
const inside = (section, prop, value, label) => [
  ["unfold", section, prop],
  ["wait", 0.3],
  ...number(prop, value, 0, label),
];
const material = [
  ["wait", 0.8],
  [
    "click",
    { prop: "physics_material_override", child: "Button", n: 2 },
    "Physics Material",
  ],
  ["menu", "PhysicsMaterial"],
  ["wait", 0.6],
];
/** Chooses the node of a joint in the window that opens. */
const partner = (prop, name, label) => [
  ["click", { prop, child: "Button" }, label],
  ["wait", 0.8],
  ["click", { item: name }, name],
  ["wait", 0.3],
  ["click", { text: "OK", cls: "Button" }],
  ["wait", 0.5],
];
const hold = (keys, seconds) => ["game", "hold", [keys].flat(), seconds];
const press = hold("Space", 0.1);
/** Runs the game, plays it, and closes it when the text was read. */
const play = (...moves) => [...run, ...moves, ["read"], ...stop];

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
  { files = [], has = [], also = {}, ...more } = {},
) => ({
  renderer: c.renderer(),
  place: [480, 300, 960, 540],
  files: c.filesOf(task),
  before: open,
  steps,
  makes: Object.fromEntries(files.map((file) => [file, endOf(task, file)])),
  has: { "main.tscn": has, ...also },
  ...more,
});

const kick = endOf("3-s1", "ball.gd");
const kickFirst = c.kick();
const fly = endOf("3-s2", "rocket.gd");
const vase = endOf("4-s1", "vase.gd");
const shatter = endOf("4-s2", "vase.gd");
const bridge = endOf("5-s2", "main.gd");
const pusher = endOf("6-s1", "hero.gd");
const heap = endOf("7-s2", "main.gd");
const cannon = endOf("8-s1", "cannon.gd");
const slime = endOf("8-s2", "slime.gd");
const rules = endOf("8-s2", "main.gd");

export default {
  "1-s1": lesson(
    "1-s1",
    [
      say(
        "A yard, and nothing in it. We want crates that fall by themselves. Add a RigidBody2D, and call it Crate.",
        "ساحة فارغة. نريد صناديق تسقط وحدها. أضف RigidBody2D وسمّه Crate.",
        1,
      ),
      ...add("RigidBody2D", "Create"),
      ...rename("Crate"),
      say(
        "A rigid body is moved by the physics of Godot, not by your script. It needs a picture: a Sprite2D with crate.svg.",
        "يحرّك محرك الفيزياء في Godot الجسم الصلب لا سكربتك. يحتاج إلى صورة: ‏Sprite2D مع crate.svg.",
        2,
      ),
      ...add("Sprite2D"),
      ...rename("Look"),
      ["drag", { item: "crate.svg" }, { prop: "texture" }],
      ["wait", 0.4],
      say(
        "And it needs a shape, or it falls through the ground. A rectangle of 64 by 64 pixels.",
        "ويحتاج إلى شكل وإلا سقط عبر الأرض. مستطيل بحجم 64 في 64 بكسل.",
        3,
      ),
      ["click", { item: "Crate" }],
      ...add("CollisionShape2D"),
      ...rename("Shape"),
      ...shape("RectangleShape2D"),
      ...size(64, 64),
      say(
        "Select the crate, and put it above the ground: 480 and 390.",
        "حدد الصندوق وضعه فوق الأرض: 480 و 390.",
        4,
      ),
      ["click", { item: "Crate" }],
      ...place(...c.pile[0]),
      say(
        "Ctrl and D makes a copy with all its children. Two copies, each one higher, and a little to the side.",
        "يصنع Ctrl مع D نسخة بكل أبنائها. نسختان، كل واحدة أعلى ومائلة قليلًا إلى الجانب.",
        5,
      ),
      ["click", { item: "Crate" }],
      ["key", "Ctrl+D"],
      ["wait", 0.5],
      ...place(...c.pile[1]),
      ["click", { item: "Crate2" }],
      ["key", "Ctrl+D"],
      ["wait", 0.5],
      ...place(...c.pile[2]),
      say(
        "Run it. They fall, hit each other, and the top one tips over. You wrote no code at all.",
        "شغّلها. تسقط وتتصادم وينقلب الصندوق العلوي. لم تكتب أي سكربت.",
        6,
      ),
      ...play(["wait", 3]),
    ],
    { has: ['name="Crate2" type="RigidBody2D"', "Vector2(460, 130)"] },
  ),
  "1-s2": lesson(
    "1-s2",
    [
      say(
        "A safe, a crate, a parcel and a balloon. Which one is on the ground first? Run it.",
        "خزنة وصندوق وطرد وبالون. أيها يصل إلى الأرض أولًا؟ شغّلها.",
        1,
      ),
      ...play(["wait", 1.8]),
      say(
        "All fall equally fast. Perhaps the safe is too light? Select it, and set Mass to 50.",
        "تسقط كلها بالسرعة نفسها. ربما الخزنة خفيفة جدًا؟ حددها واضبط Mass على 50.",
        2,
      ),
      ["click", { item: "Safe" }],
      ...number("mass", 50, 0, "Mass"),
      ...run,
      say(
        "Still the same. Mass does not make things fall faster. It only counts when things push each other.",
        "ما زالت كما هي. لا تجعل الكتلة الأشياء تسقط أسرع. تهم فقط عندما تدفع الأشياء بعضها.",
      ),
      ["read"],
      ...stop,
      say(
        "A balloon rises. Set its Gravity Scale to minus 0.1. Now gravity pulls it up, very softly.",
        "البالون يصعد. اضبط Gravity Scale على ‎-0.1. الآن تسحبه الجاذبية إلى أعلى برفق شديد.",
        3,
      ),
      ["click", { item: "Balloon" }],
      ...number("gravity_scale", -0.1, 0, "Gravity Scale"),
      say(
        "The parcel has a parachute. Under Linear, set Damp to 5. The faster it falls, the more it is slowed.",
        "للطرد مظلة. في Linear اضبط Damp على 5. كلما أسرع السقوط زاد الإبطاء.",
        4,
      ),
      ["click", { item: "Parcel" }],
      ...inside("Linear", "linear_damp", 5, "Damp"),
      say(
        "Run it again. Two fall together, one glides, and one flies away.",
        "شغّلها من جديد. اثنان يسقطان معًا وواحد ينزلق في الهواء وآخر يطير بعيدًا.",
        5,
      ),
      ...play(["wait", 3.2]),
    ],
    { has: ["mass = 50.0", "gravity_scale = -0.1", "linear_damp = 5.0"] },
  ),
  "2-s1": lesson(
    "2-s1",
    [
      say(
        "Two balls, and both land like stones. Without a material, nothing bounces.",
        "كرتان وكلتاهما تهبط كالحجر. بلا مادة لا يرتد شيء.",
        1,
      ),
      ...play(["wait", 1.6]),
      say(
        "Select Rubber. At Physics Material Override, choose New PhysicsMaterial.",
        "حدد Rubber. في Physics Material Override اختر New PhysicsMaterial.",
        2,
      ),
      ["click", { item: "Rubber" }],
      ...material,
      say(
        "Set Bounce to 0.8. This is how much of its speed the ball keeps.",
        "اضبط Bounce على 0.8. هذا مقدار ما تحتفظ به الكرة من سرعتها.",
        3,
      ),
      ...number("bounce", 0.8, 0, "Bounce"),
      say(
        "Run it. Each jump reaches about 60 percent of the height before, and at last the ball rests.",
        "شغّلها. تصل كل قفزة إلى نحو 60 بالمئة من الارتفاع السابق، وفي النهاية تسكن الكرة.",
        4,
      ),
      ...play(["wait", 5.2]),
      say(
        "With 1, it would hardly ever stop. A football is near 0.7, and a stone near 0.1. Try your own numbers.",
        "مع 1 لن تتوقف تقريبًا. كرة القدم قريبة من 0.7 والحجر من 0.1. جرّب أرقامك.",
        5,
      ),
      ["show", { prop: "bounce" }, 1.6],
    ],
    { has: ["bounce = 0.8", "physics_material_override"] },
  ),
  "2-s2": lesson(
    "2-s2",
    [
      say(
        "Rubber, wood and ice on a ramp. Run it: nothing slides, not even the ice.",
        "مطاط وخشب وجليد على منحدر. شغّلها: لا ينزلق شيء حتى الجليد.",
        1,
      ),
      ...play(["wait", 1.6]),
      say(
        "Without a material, everything has a friction of 1. Give the ice a new PhysicsMaterial, with a Friction of 0.",
        "بلا مادة يكون احتكاك كل شيء 1. أعطِ الجليد PhysicsMaterial جديدة مع Friction بقيمة 0.",
        2,
      ),
      ["click", { item: "Ice" }],
      ...material,
      ...number("friction", 0, 0, "Friction"),
      say(
        "The wooden crate gets 0.3. It should slide, but slowly.",
        "يحصل الصندوق الخشبي على 0.3. يجب أن ينزلق لكن ببطء.",
        3,
      ),
      ["click", { item: "Crate" }],
      ...material,
      ...number("friction", 0.3, 0, "Friction"),
      say(
        "Run it. The ice shoots away, the wood follows slowly, and the rubber stays.",
        "شغّلها. يندفع الجليد بعيدًا ويتبعه الخشب ببطء ويبقى المطاط.",
        4,
      ),
      ...play(["wait", 3.2]),
      say(
        "Two surfaces touch, and the smaller friction counts. An icy ramp would let everything slide, the rubber too.",
        "يتلامس سطحان فيُحسب الاحتكاك الأصغر. المنحدر الجليدي يجعل كل شيء ينزلق حتى المطاط.",
        5,
      ),
      ["show", { item: "Ramp" }, 1.6],
    ],
    { has: ["friction = 0.0", "friction = 0.3"] },
  ),
  "3-s1": lesson(
    "3-s1",
    [
      say(
        "Kick this ball against the crates. Select Ball, and attach a script.",
        "اركل هذه الكرة نحو الصناديق. حدد Ball وأرفق سكربتًا.",
        1,
      ),
      ["click", { item: "Ball" }],
      ...attach,
      ["caret", 1, -1],
      say(
        "A kick has a direction and a strength. 500 to the right and 400 up. In Godot, up is minus.",
        "للركلة اتجاه وقوة. 500 إلى اليمين و 400 إلى أعلى. الأعلى في Godot سالب.",
        2,
      ),
      ["code", lines(kickFirst, 2, 3)],
      say(
        "When the space bar is pressed, apply_central_impulse gives the ball one single push.",
        "عند ضغط مفتاح المسافة تعطي apply_central_impulse الكرة دفعة واحدة فقط.",
        3,
      ),
      ["code", lines(kickFirst, 4, 7)],
      say("Run it, and kick.", "شغّلها واركل.", 4),
      ...play(["wait", 0.4], press, ["wait", 2]),
      say(
        "Now the ball gets heavier: Mass 3. The same kick, and it hardly moves.",
        "الآن تصبح الكرة أثقل: Mass بقيمة 3. الركلة نفسها وبالكاد تتحرك.",
        5,
      ),
      ...back,
      ["click", { item: "Ball" }],
      ...number("mass", 3, 0, "Mass"),
      ...play(["wait", 0.4], press, ["wait", 2.2]),
      say(
        "A push is shared out over the mass. Three times the mass needs three times the kick: 1500 and minus 1200.",
        "تتوزع الدفعة على الكتلة. ثلاثة أضعاف الكتلة تحتاج إلى ثلاثة أضعاف الركلة: 1500 و ‎-1200.",
        6,
      ),
      ...script("ball.gd"),
      ...retype(kickFirst, kick),
      ...play(["wait", 0.4], press, ["wait", 2.4]),
    ],
    { files: ["ball.gd"], has: ["mass = 3.0"] },
  ),
  "3-s2": lesson(
    "3-s2",
    [
      say(
        "A rocket is pushed all the time, not once. Attach a script to Rocket.",
        "يُدفع الصاروخ طوال الوقت لا مرة واحدة. أرفق سكربتًا بـ Rocket.",
        1,
      ),
      ["click", { item: "Rocket" }],
      ...attach,
      ["caret", 1, -1],
      say(
        "apply_central_force works in every tick of the physics. The flame shows when the motor is on.",
        "تعمل apply_central_force في كل نبضة فيزيائية. يظهر اللهب عندما يعمل المحرك.",
        2,
      ),
      ["code", lines(c.fly(500), 2, 9)],
      say(
        "Run it, and hold the up key. Fire, but no flight.",
        "شغّلها واضغط مفتاح الأعلى باستمرار. نار لكن بلا طيران.",
        3,
      ),
      ...play(["wait", 0.3], hold("Up", 1.6), ["wait", 0.3]),
      say(
        "Gravity pulls with 980 for each unit of mass. A thrust of 500 is too weak. Take 1600.",
        "تسحب الجاذبية بمقدار 980 لكل وحدة كتلة. دفع بقيمة 500 ضعيف جدًا. خذ 1600.",
        4,
      ),
      ...retype(c.fly(500), c.fly(1600)),
      ...play(["wait", 0.3], hold("Up", 1), ["wait", 1.6]),
      say(
        "Two more lines push it to the side, with the left and right keys.",
        "سطران آخران يدفعانه إلى الجانب بمفتاحي اليسار واليمين.",
        5,
      ),
      end(c.fly(1600)),
      ["code", lines(fly, 10, 11)],
      say(
        "Short bursts keep it in the air. Can you land it gently?",
        "تبقيه الدفعات القصيرة في الهواء. هل تستطيع الهبوط به برفق؟",
        6,
      ),
      ...play(
        hold("Up", 0.8),
        hold(["Up", "Right"], 0.25),
        ["wait", 0.5],
        hold("Up", 0.5),
        hold("Left", 0.6),
        hold("Up", 0.45),
        ["wait", 0.35],
        hold("Up", 0.5),
        ["wait", 1],
      ),
    ],
    { files: ["rocket.gd"] },
  ),
  "4-s1": lesson(
    "4-s1",
    [
      say(
        "How hard does this vase hit the ground? A rigid body only tells it when you ask. Under Solver, switch Contact Monitor on.",
        "ما قوة ارتطام هذه المزهرية بالأرض؟ لا يخبرك الجسم الصلب إلا إذا سألته. في Solver شغّل Contact Monitor.",
        1,
      ),
      ["click", { item: "Vase" }],
      ["unfold", "Solver", "contact_monitor"],
      ["wait", 0.3],
      [
        "click",
        { prop: "contact_monitor", child: "CheckBox" },
        "Contact Monitor",
      ],
      say(
        "Max Contacts Reported is 0, so nothing would arrive. Set it to 4.",
        "قيمة Max Contacts Reported هي 0 فلا يصل شيء. اضبطها على 4.",
        2,
      ),
      ...number("max_contacts_reported", 4, 0, "Max Contacts Reported"),
      say(
        "Attach a script. The signal body_entered is sent when another body touches the vase.",
        "أرفق سكربتًا. تُرسل الإشارة body_entered عندما يلمس جسم آخر المزهرية.",
        3,
      ),
      ["click", { item: "Vase" }],
      ...attach,
      ["caret", 1, -1],
      ["code", lines(vase, 2, 6)],
      say(
        "After the hit, the vase is already slow. So remember its speed in every tick, before it happens.",
        "بعد الارتطام تكون المزهرية بطيئة. لذلك تذكّر سرعتها في كل نبضة قبل حدوثه.",
        4,
      ),
      ["code", lines(vase, 7, 9)],
      say(
        "In the function, write the speed on the label.",
        "في الدالة اكتب السرعة على الملصق.",
        5,
      ),
      ["code", lines(vase, 10, 12)],
      say(
        "Run it. About 750 pixels for each second. Remember this number for the next task.",
        "شغّلها. نحو 750 بكسل في كل ثانية. تذكّر هذا الرقم للمهمة التالية.",
        6,
      ),
      ...play(["wait", 1.6]),
    ],
    {
      files: ["vase.gd"],
      has: ["contact_monitor = true", "max_contacts_reported = 4"],
    },
  ),
  "4-s2": lesson(
    "4-s2",
    [
      say(
        "Two vases: one falls from high up, the other one from low. Only a hard hit should break one. The shard is a scene of its own.",
        "مزهريتان: تسقط إحداهما من الأعلى والأخرى من مكان منخفض. يجب أن يكسرها الارتطام القوي فقط. القطعة مشهد مستقل.",
        1,
      ),
      ["show", { item: "shard.tscn" }, 1.4],
      ...script("vase.gd"),
      say(
        "Load the shard at the beginning of the script.",
        "حمّل القطعة في بداية السكربت.",
        2,
      ),
      ["caret", 2, -1],
      ["code", lines(shatter, 3)],
      say(
        "Below 500, nothing happens. The vase from low down is slower.",
        "تحت 500 لا يحدث شيء. المزهرية المنخفضة أبطأ.",
        3,
      ),
      ["mark", "\tpass"],
      ["code", lines(shatter, 13, 14).slice(1)],
      say(
        "Make six shards in a half circle, and give each one a speed away from the middle. call_deferred waits until the physics is ready.",
        "اصنع ست قطع في نصف دائرة وأعطِ كل قطعة سرعة بعيدًا عن الوسط. تنتظر call_deferred حتى تنتهي الفيزياء.",
        4,
      ),
      ["code", lines(shatter, 15, 20)],
      say("The whole vase disappears.", "تختفي المزهرية الكاملة.", 5),
      ["code", lines(shatter, 21)],
      say(
        "Run it. The left one breaks, and the right one stays whole.",
        "شغّلها. تنكسر اليسرى وتبقى اليمنى سليمة.",
        6,
      ),
      ...play(["wait", 2.6]),
    ],
    { files: ["vase.gd"] },
  ),
  "5-s1": lesson(
    "5-s1",
    [
      say(
        "An iron ball should swing at this rope. But the rope is only a picture: the ball falls down.",
        "يجب أن تتأرجح كرة حديدية بهذا الحبل. لكن الحبل مجرد صورة: تسقط الكرة.",
        1,
      ),
      ...play(["wait", 1.4]),
      say(
        "Add a PinJoint2D to Main, and call it Pin. It ties two bodies together at one point.",
        "أضف PinJoint2D إلى Main وسمّه Pin. يربط جسمين معًا في نقطة واحدة.",
        2,
      ),
      ...add("PinJoint2D", "Create"),
      ...rename("Pin"),
      say(
        "This point is the hook: 560 and 60.",
        "هذه النقطة هي الخطاف: 560 و 60.",
        3,
      ),
      ...place(560, 60),
      say(
        "Node A is the hook. It is a static body and never moves.",
        "‏Node A هو الخطاف. إنه جسم ثابت لا يتحرك أبدًا.",
        4,
      ),
      ...partner("node_a", "Hook", "Node A"),
      say("Node B is the ball.", "‏Node B هي الكرة.", 5),
      ...partner("node_b", "Ball", "Node B"),
      say(
        "Run it. The distance to the pin stays, so the ball can only swing. With a mass of 20, it sweeps the crates away.",
        "شغّلها. تبقى المسافة إلى الدبوس ثابتة فلا تستطيع الكرة إلا التأرجح. وبكتلة 20 تكنس الصناديق.",
        6,
      ),
      ...play(["wait", 4.4]),
    ],
    {
      has: [
        'node_a = NodePath("../Hook")',
        'node_b = NodePath("../Ball")',
        'name="Pin" type="PinJoint2D"',
      ],
    },
  ),
  "5-s2": lesson(
    "5-s2",
    [
      say(
        "A bridge between two walls is a chain of planks. Placing ten pins by hand is boring, so a script does it.",
        "الجسر بين جدارين سلسلة ألواح. وضع عشرة دبابيس باليد ممل، لذلك يفعله سكربت.",
        1,
      ),
      ["show", { item: "plank.tscn" }, 1.4],
      ...script("main.gd"),
      ["caret", 1, -1],
      say(
        "Nine planks, each 56 pixels wide, side by side. The first neighbour is the left wall.",
        "تسعة ألواح عرض كل منها 56 بكسل جنبًا إلى جنب. الجار الأول هو الجدار الأيسر.",
        2,
      ),
      ["code", lines(bridge, 2, 10)],
      say(
        "Each plank is pinned to the one before it. The last one is pinned to the right wall.",
        "يُثبَّت كل لوح بالذي قبله. ويُثبَّت الأخير بالجدار الأيمن.",
        3,
      ),
      ["code", lines(bridge, 11, 13)],
      say(
        "The function makes a PinJoint2D at the edge between both, and names the two bodies.",
        "تصنع الدالة PinJoint2D عند الحافة بينهما وتحدد الجسمين.",
        4,
      ),
      ["code", lines(bridge, 14, 20)],
      say(
        "Run it. Two crates land on the bridge. It gives way, but it holds.",
        "شغّلها. يهبط صندوقان على الجسر. ينحني لكنه يصمد.",
        5,
      ),
      ...play(["wait", 4]),
    ],
    { files: ["main.gd"] },
  ),
  "6-s1": lesson(
    "6-s1",
    [
      say(
        "This hero walks, but the crate is like a wall. A CharacterBody2D does not push by itself.",
        "يمشي هذا البطل لكن الصندوق كالجدار. لا يدفع CharacterBody2D من تلقاء نفسه.",
        1,
      ),
      ...play(hold("Right", 1.6)),
      ...script("hero.gd"),
      say(
        "How strong is the hero, and how fast may a crate get?",
        "ما قوة البطل؟ وما أقصى سرعة للصندوق؟",
        2,
      ),
      ["caret", 3, -1],
      ["code", lines(pusher, 4, 5)],
      say(
        "After move_and_slide, Godot knows everything that the hero has touched. Go through this list.",
        "بعد move_and_slide يعرف Godot كل ما لمسه البطل. مرّ على هذه القائمة.",
        3,
      ),
      ["caret", 14, -1],
      ["code", lines(pusher, 15, 17)],
      say(
        "Is it a rigid body, and still slow? Then push it to the side. Without the limit, the crate would get faster and faster.",
        "هل هو جسم صلب وما زال بطيئًا؟ إذًا ادفعه إلى الجانب. بلا الحد سيزداد الصندوق سرعة أكثر فأكثر.",
        4,
      ),
      ["code", lines(pusher, 18, 19)],
      say("Run it, and push.", "شغّلها وادفع.", 5),
      ...play(hold("Right", 1.9), ["wait", 0.5]),
    ],
    { files: ["hero.gd"] },
  ),
  "6-s2": lesson(
    "6-s2",
    [
      say(
        "There is a fan in the ground, but no wind. Wind is a place where other rules count: an Area2D.",
        "في الأرض مروحة لكن بلا ريح. الريح مكان تسري فيه قواعد أخرى: ‏Area2D.",
        1,
      ),
      ...add("Area2D", "Create"),
      ...rename("Wind"),
      ...place(600, 270),
      say(
        "It gets a shape as wide as the fan, and 340 pixels high.",
        "تحصل على شكل بعرض المروحة وارتفاع 340 بكسل.",
        2,
      ),
      ...add("CollisionShape2D"),
      ...rename("Shape"),
      ...shape("RectangleShape2D"),
      ...size(128, 340),
      say(
        "Select Wind. Under Gravity, set Space Override to Combine. So the normal gravity stays, and ours is added.",
        "حدد Wind. في Gravity اضبط Space Override على Combine. تبقى الجاذبية العادية وتُضاف جاذبيتنا.",
        3,
      ),
      ["click", { item: "Wind" }],
      ["unfold", "Gravity", "gravity_space_override"],
      ["wait", 0.3],
      ...pick("gravity_space_override", "Combine", "Space Override"),
      say(
        "The direction is up, so Y is minus 1. The strength is 1500, which is more than the normal 980.",
        "الاتجاه إلى أعلى فتكون Y ‎-1. والقوة 1500 وهي أكثر من 980 العادية.",
        4,
      ),
      ...number("gravity_direction", -1, 1, "Direction"),
      ...number("gravity", 1500, 0, "Gravity"),
      say(
        "Under Linear Damp, choose Combine, too, and set 1. Moving air also slows things.",
        "في Linear Damp اختر Combine أيضًا واضبط 1. الهواء المتحرك يبطئ الأشياء أيضًا.",
        5,
      ),
      ["unfold", "Linear Damp", "linear_damp_space_override"],
      ["wait", 0.3],
      ...pick("linear_damp_space_override", "Combine"),
      ...number("linear_damp", 1, 0, "Linear Damp"),
      say(
        "Push the crate onto the fan. It flies up, and lands on the other side. The hero is not lifted, because his script moves him.",
        "ادفع الصندوق فوق المروحة. يطير إلى أعلى ويهبط في الجهة الأخرى. لا يرتفع البطل لأن سكربته هو الذي يحركه.",
        6,
      ),
      ...play(hold("Right", 1.5), ["wait", 3.4]),
    ],
    {
      has: [
        "gravity_space_override = 1",
        "gravity = 1500.0",
        "gravity_direction = Vector2(0, -1)",
        "linear_damp_space_override = 1",
        "linear_damp = 1.0",
      ],
    },
  ),
  "7-s1": lesson(
    "7-s1",
    [
      say(
        "A very fast ball, and a thin wall. Run it, and press the space bar.",
        "كرة سريعة جدًا وجدار رقيق. شغّلها واضغط مفتاح المسافة.",
        1,
      ),
      ...play(["wait", 0.4], press, ["wait", 1.4]),
      say(
        "The ball went through the wall. Look at the numbers: 9000 pixels in a second, and 60 ticks in a second.",
        "مرّت الكرة عبر الجدار. انظر إلى الأرقام: 9000 بكسل في الثانية و 60 نبضة في الثانية.",
        2,
      ),
      ...script("main.gd"),
      ["line", 9, 9, "The speed"],
      say(
        "So it jumps 150 pixels at once, and the wall has only 8. In one tick it is before the wall, and in the next one behind it.",
        "أي أنها تقفز 150 بكسل دفعة واحدة والجدار 8 فقط. في نبضة تكون قبل الجدار وفي التالية خلفه.",
        3,
      ),
      ["read"],
      say(
        "Open ball.tscn. Under Solver, set Continuous CD to Cast Ray. Then Godot also looks at the way between two ticks.",
        "افتح ball.tscn. في Solver اضبط Continuous CD على Cast Ray. عندها ينظر Godot إلى الطريق بين نبضتين أيضًا.",
        4,
      ),
      ...back,
      ["double", { item: "ball.tscn" }],
      ["wait", 1],
      ["click", { item: "Ball" }],
      ["unfold", "Solver", "continuous_cd"],
      ["wait", 0.3],
      ...pick("continuous_cd", "Cast Ray", "Continuous CD"),
      ["key", "Ctrl+S"],
      ["wait", 0.5],
      say(
        "Run main again. The wall holds. Use this only for fast things, because it costs time.",
        "شغّل main من جديد. يصمد الجدار. استخدم هذا للأشياء السريعة فقط لأنه يكلف وقتًا.",
        5,
      ),
      ["click", { tab: "main" }],
      ["wait", 0.6],
      ...play(["wait", 0.4], press, ["wait", 1.6]),
    ],
    { also: { "ball.tscn": ["continuous_cd = 1"] } },
  ),
  "7-s2": lesson(
    "7-s2",
    [
      say(
        "Forty crates. Do they cost time when they only lie there? Let us count who is awake.",
        "أربعون صندوقًا. هل تكلف وقتًا وهي ساكنة فقط؟ لنعدّ المستيقظ منها.",
        1,
      ),
      ...play(["wait", 1.4]),
      ...script("main.gd"),
      say(
        "Go through all children. A rigid body that rests for a while falls asleep, and then sleeping is true.",
        "مرّ على كل الأبناء. الجسم الصلب الذي يسكن فترة ينام وتصبح sleeping صحيحة.",
        2,
      ),
      end(c.heapStart),
      ["code", lines(heap, 11, 16)],
      say("Write the number on the label.", "اكتب العدد على الملصق.", 3),
      ["code", lines(heap, 17)],
      say(
        "The space bar pushes the last crate, the one on top.",
        "يدفع مفتاح المسافة الصندوق الأخير الموجود في الأعلى.",
        4,
      ),
      ["code", lines(heap, 18, 19)],
      say(
        "Run it. 40, and after a moment nearly none. A sleeping crate costs almost nothing.",
        "شغّلها. 40 وبعد لحظة لا أحد تقريبًا. لا يكلف الصندوق النائم شيئًا يُذكر.",
        5,
      ),
      ...run,
      ["wait", 4],
      ["read"],
      say(
        "One push wakes only this tower, because its crates touch each other. So never move bodies in every tick without a reason: they could never sleep.",
        "توقظ الدفعة هذا البرج فقط لأن صناديقه تتلامس. لذلك لا تحرّك الأجسام في كل نبضة بلا سبب: لن تستطيع النوم أبدًا.",
        6,
      ),
      press,
      ["wait", 2.6],
      ["read"],
      ...stop,
    ],
    { files: ["main.gd"] },
  ),
  "8-s1": lesson(
    "8-s1",
    [
      say(
        "Now a game: a cannon, crates and slimes. The up and down keys turn the barrel. clampf keeps it between flat and steep.",
        "والآن لعبة: مدفع وصناديق وكائنات لزجة. يدير مفتاحا الأعلى والأسفل الماسورة. تبقيها clampf بين الأفقي والشديد الميل.",
        1,
      ),
      ["show", { item: "Cannon" }, 1.2],
      ...script("cannon.gd"),
      ["caret", 1, -1],
      ["code", lines(cannon, 2, 8)],
      say(
        "While the space bar is held, the power grows. When it is released, the cannon shoots.",
        "تزداد القوة ما دام مفتاح المسافة مضغوطًا. وعند تركه يطلق المدفع.",
        2,
      ),
      ["code", lines(cannon, 9, 12)],
      say(
        "A red bar shows the power. It is only scaled in its width.",
        "يعرض شريط أحمر القوة. يتغير عرضه فقط.",
        3,
      ),
      ["code", lines(cannon, 13)],
      say(
        "shoot makes a ball in front of the barrel. transform.x is the direction in which the cannon looks.",
        "تصنع shoot كرة أمام الماسورة. ‏transform.x هو الاتجاه الذي ينظر إليه المدفع.",
        4,
      ),
      ["code", lines(cannon, 14, 20)],
      say(
        "Run it. A short press, and then a long one.",
        "شغّلها. ضغطة قصيرة ثم ضغطة طويلة.",
        5,
      ),
      ...play(
        ["wait", 0.5],
        hold("Space", 0.8),
        ["wait", 1.6],
        hold("Up", 0.15),
        hold("Space", 1.5),
        ["wait", 2.4],
      ),
    ],
    { files: ["cannon.gd"] },
  ),
  "8-s2": lesson(
    "8-s2",
    [
      say(
        "The slimes should feel a hit. In slime.gd, add a signal. It tells the game that this one is gone.",
        "يجب أن تشعر الكائنات اللزجة بالضربة. في slime.gd أضف إشارة. تخبر اللعبة بأن هذا اختفى.",
        1,
      ),
      ...script("slime.gd"),
      ["caret", 2, -1],
      ["code", lines(slime, 3)],
      say(
        "It counts if the slime was fast, or the thing that hit it. At more than 200, it vanishes.",
        "تُحسب الضربة إذا كان الكائن سريعًا أو الشيء الذي ضربه. وعند أكثر من 200 يختفي.",
        2,
      ),
      ["mark", "(_body)"],
      ["code", "(body)"],
      ["mark", "\tpass"],
      ["code", lines(slime, 15, 23).slice(1)],
      say(
        "One that falls out of the picture is gone, too. Otherwise nobody could win.",
        "ومن يسقط خارج الصورة يختفي أيضًا. وإلا فلن يستطيع أحد الفوز.",
        3,
      ),
      ["caret", 10, -1],
      ["code", lines(slime, 11, 12)],
      say(
        "Main counts the slimes at the start, and listens to each one.",
        "يعدّ Main الكائنات في البداية ويستمع إلى كل واحد منها.",
        4,
      ),
      ...back,
      ["click", { item: "Main" }],
      ...attach,
      ["caret", 1, -1],
      ["code", lines(rules, 2, 8)],
      say(
        "One less, and a new text. With none left, you have won.",
        "واحد أقل ونص جديد. وعندما لا يبقى أحد تكون قد فزت.",
        5,
      ),
      ["code", lines(rules, 9, 14)],
      say(
        "R begins again. Then run it, and play until all three are gone.",
        "يبدأ R من جديد. ثم شغّلها والعب حتى يختفي الثلاثة.",
        6,
      ),
      ["code", lines(rules, 15, 18)],
      ...play(
        ["wait", 0.5],
        hold("Space", 1.6),
        ["wait", 1.6],
        hold("Down", 0.2),
        hold("Space", 1.6),
        ["wait", 1.2],
        hold("Down", 0.12),
        hold("Space", 1.6),
        ["wait", 1.2],
        hold("Space", 1.6),
        ["wait", 1.6],
      ),
    ],
    { files: ["slime.gd", "main.gd"] },
  ),
};
