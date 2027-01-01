// The videos of the course 3D Adventure in Godot, by lesson and task.
import * as c from "../../../learning-content/forest.mjs";
import {
  add,
  lineWith,
  number,
  pick,
  pieces,
  rename,
  run,
  say,
  stop,
} from "../moves.mjs";

const wait = (seconds) => ["wait", seconds];
const toggle = [["click", { tip: "Toggle distraction-free mode" }], wait(0.5)];
/** Opens a script in the whole window, and goes back to the scene. */
const script = (name) => [["double", { item: name }], wait(0.9), ...toggle];
const leave = [
  ["key", "Ctrl+S"],
  ...toggle,
  ["click", { tab: "3D" }],
  wait(0.5),
];
const hike = (words) => ["game", "hike", words];
const hold = (keys, seconds) => ["game", "hold", keys, seconds];
const play = (...moves) => [...run, ...moves, ["read"], ...stop];
const openMain = [
  ["scene", "main.tscn"],
  wait(1),
  ["click", { tab: "3D" }],
  wait(0.6),
];
/** The view shows what the camera of the game sees. */
const preview = (camera) => [
  ["click", { item: camera }],
  wait(0.5),
  ["click", { text: "Preview", cls: "CheckBox" }],
  wait(0.5),
];
const attach = [
  ["click", { tip: "Attach a new or existing script" }, "Attach Script"],
  wait(0.8),
  ["click", { at: [804, 401] }],
  ["click", { text: "Create", cls: "Button" }],
  wait(1),
  ...toggle,
];
const start = (task, name) => c.projects[task].start[name];
const end = (task, name) => c.projects[task].end[name];
/** The places in which a script changes, each as its own steps */
const keep = (task, name) => pieces(start(task, name), end(task, name));
/** A new script without its first line, which Godot writes itself, cut before these texts */
function fresh(task, name, ...marks) {
  const whole = end(task, name).trimEnd();
  const text = whole.slice(whole.indexOf("\n"));
  const cuts = marks.map((mark) => {
    const i = text.indexOf(mark);
    if (i < 0) throw Error("Not in the text: " + mark);
    const from = text.lastIndexOf("\n", i);
    return text[from - 1] === "\n" ? from - 1 : from;
  });
  return [0, ...cuts].map((from, n) => [
    ...(n ? [] : [["caret", 1, -1]]),
    ["code", text.slice(from, cuts[n])],
  ]);
}
const lesson = (task, steps, more = {}) => ({
  renderer: c.renderer(),
  place: [480, 300, 960, 540],
  files: c.filesOf(task),
  settings: c.settingsOf(task),
  before: openMain,
  steps,
  makes: Object.fromEntries(
    Object.entries(c.projects[task].end).filter(
      ([name, text]) =>
        name.endsWith(".gd") && text !== c.projects[task].start[name],
    ),
  ),
  ...more,
});

const walk = fresh("1-s1", "moss.gd", "const SPEED", "	var keys");
const camera = keep("1-s2", "moss.gd");
const jump = keep("2-s1", "moss.gd");
const turn = keep("2-s2", "moss.gd");
const legs = keep("3-s1", "moss.gd");
const states = keep("3-s2", "moss.gd");
const touch = fresh("4-s1", "mushroom.gd", "func _process", "func _on_body");
const kinds = keep("4-s2", "mushroom.gd");
const bag = fresh("4-s2", "main.gd", "var bag", "func pick", "func show_bag");
const kettle = fresh("5-s1", "kettle.gd", "func _ready", "func _unhandled");
const cook = keep("5-s1", "main.gd");
const recipe = keep("5-s2", "main.gd");
const rounds = fresh("6-s1", "bear.gd", "func _ready", "	var way");
const bake = keep("6-s1", "main.gd");
const hunt = keep("6-s2", "bear.gd");
const home = keep("6-s2", "main.gd");
const save = keep("7-s1", "main.gd");
const load = keep("7-s2", "main.gd");
const grass = keep("8-s1", "grass.gd");
const game = keep("8-s2", "main.gd");
export const parts = {
  ...{ walk, camera, jump, turn, legs, states, touch, kinds, bag, kettle },
  ...{ cook, recipe, rounds, bake, hunt, home, save, load, grass, game },
};
const many = (list) => list.flat();
const kindOf = (name, value, label) => [
  ["click", { item: name }],
  wait(0.4),
  ...pick("kind", value, label),
  wait(0.3),
];

export default {
  "1-s1": lesson("1-s1", [
    say(
      "This is Moss, in a forest made of simple shapes. Moss cannot do anything yet. Open the scene moss.tscn.",
      "هذا Moss في غابة من أشكال بسيطة. لا يستطيع فعل شيء بعد. افتح المشهد moss.tscn.",
      1,
    ),
    ...preview("Camera"),
    wait(1),
    ["double", { item: "moss.tscn" }],
    wait(1),
    say(
      "Its root is a CharacterBody3D, a body that your code moves. Give it a script with the name moss.gd.",
      "جذره CharacterBody3D، وهو جسم يحركه كودك. أعطه سكربتًا باسم moss.gd.",
      2,
    ),
    ["click", { item: "Moss" }],
    ...attach,
    say(
      "First the speed, and gravity: as long as no floor is below, Moss falls faster and faster.",
      "أولًا السرعة والجاذبية: ما دامت لا توجد أرضية تحته يسقط Moss أسرع فأسرع.",
      3,
    ),
    ...walk[0],
    ...walk[1],
    say(
      "In 3D, the ground lies between x and z, and y goes up. So the keys give x and z, and move_and_slide moves the body.",
      "في الأبعاد الثلاثية تقع الأرض بين x وz ويتجه y إلى الأعلى. لذلك تعطي المفاتيح x وz وتحرك move_and_slide الجسم.",
      4,
    ),
    ...walk[2],
    lineWith(end("1-s1", "moss.gd"), "var way", "velocity.z", "x and z"),
    ...leave,
    ...openMain,
    say(
      "Run the game, and walk with the arrow keys. At a tree, Moss slides along.",
      "شغّل اللعبة وامشِ بمفاتيح الأسهم. عند شجرة ينزلق Moss بجانبها.",
      5,
    ),
    ...play(
      hold(["Right"], 0.9),
      hold(["Up"], 1.4),
      hold(["Left"], 1.6),
      hold(["Down"], 0.8),
    ),
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "This camera stands still, and Moss walks out of the picture. Delete it. Moss gets a camera of its own.",
      "هذه الكاميرا ثابتة وMoss يخرج من الصورة. احذفها. سيحصل Moss على كاميرا خاصة به.",
      1,
    ),
    ["click", { item: "Camera" }, "Camera"],
    wait(0.5),
    ["key", "Delete"],
    wait(0.6),
    ["key", "Enter"],
    wait(0.4),
    ["key", "Ctrl+S"],
    say(
      "In moss.tscn, add a Node3D with the name Pivot, 1.4 above the ground, tilted by minus 23 degrees.",
      "في moss.tscn أضف Node3D باسم Pivot على ارتفاع 1.4 ومائلًا بمقدار ناقص 23 درجة.",
      2,
    ),
    ["double", { item: "moss.tscn" }],
    wait(1),
    ["click", { item: "Moss" }],
    ...add("Node3D", "Create Node3D"),
    ...rename("Pivot"),
    ["unfold", "Transform", "position"],
    ...number("position", 1.4, 1, "Position of Pivot"),
    ...number("rotation", -23, 0, "Rotation of Pivot"),
    say(
      "Below it, a SpringArm3D with a length of 7. It gets shorter when a tree is in the way, so the camera never sits inside of one.",
      "وتحته SpringArm3D بطول 7. يقصر عندما تعترضه شجرة فلا تدخل الكاميرا داخلها.",
      3,
    ),
    ...add("SpringArm3D", "Create SpringArm3D"),
    ...rename("Arm"),
    ...number("spring_length", 7, 0, "Spring Length"),
    say(
      "And below the arm, a Camera3D. A Fov of 60 shows less at the sides, and bends less.",
      "وتحت الذراع Camera3D. تعرض Fov بقيمة 60 أقل على الجانبين وتشوّه أقل.",
      4,
    ),
    ...add("Camera3D", "Create Camera3D"),
    ...rename("Camera"),
    ...number("fov", 60, 0, "Fov"),
    ["key", "Ctrl+S"],
    say(
      "Now the script. Up should mean away from the camera, so turn the direction like the pivot. And the right mouse button turns the view.",
      "الآن السكربت. يجب أن يعني الأعلى بعيدًا عن الكاميرا، لذلك أدر الاتجاه مثل Pivot. وزر الفأرة الأيمن يدير المشهد.",
      5,
    ),
    ...script("moss.gd"),
    ...many(camera),
    ...leave,
    ...openMain,
    say(
      "Run the game. Hold the right mouse button to look around, and walk.",
      "شغّل اللعبة. اضغط زر الفأرة الأيمن مطولًا لتنظر حولك وامشِ.",
      6,
    ),
    ...play(
      hike("0,1 turn:-420 0.3"),
      hold(["Up"], 1.2),
      hike("turn:420"),
      hold(["Up"], 1),
    ),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "On the left, three stones lead up to a place that nobody can reach yet. Moss needs a jump. Open moss.gd.",
      "على اليسار ثلاث صخور تؤدي إلى مكان لا يصل إليه أحد بعد. يحتاج Moss إلى قفزة. افتح moss.gd.",
      1,
    ),
    ["click", { item: "Forest" }],
    wait(0.6),
    ...script("moss.gd"),
    say(
      "JUMP is the speed upwards in the first moment.",
      "JUMP هي السرعة إلى الأعلى في اللحظة الأولى.",
      2,
    ),
    ...jump[0],
    ...jump[1],
    say(
      "On the floor, Space gives this speed. And gravity pulls harder on the way down. So a jump feels light, and ends quickly.",
      "على الأرض يعطي Space هذه السرعة. والجاذبية أقوى في النزول. هكذا تبدو القفزة خفيفة وتنتهي بسرعة.",
      3,
    ),
    ...many(jump.slice(2)),
    lineWith(
      end("2-s1", "moss.gd"),
      "var pull",
      "velocity.y = JUMP",
      "Falling and jumping",
    ),
    ...leave,
    say("Run the game, and climb the stones.", "شغّل اللعبة واصعد الصخور.", 4),
    ...play(hike("turn:260 -7,1.4 0.2 ^-9,0.6 0.3 ^-11,1.6 0.3 ^-12.9,3 0.8")),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "Moss walks backwards, and stops like a stone. Both make a figure look lifeless.",
      "يمشي Moss إلى الخلف ويتوقف فجأة كالحجر. وكلاهما يجعل الشخصية بلا حياة.",
      1,
    ),
    ...script("moss.gd"),
    ...turn[0],
    say(
      "move_toward brings the speed a little closer to the goal in each step. GRIP says how much.",
      "تقرب move_toward السرعة من الهدف قليلًا في كل خطوة. وGRIP تحدد المقدار.",
      2,
    ),
    ...many(turn.slice(1)),
    lineWith(
      end("2-s2", "moss.gd"),
      "velocity.x = move",
      "velocity.z = move",
      "Softer",
    ),
    say(
      "atan2 makes an angle out of a direction. lerp_angle turns the body there on the shortest way.",
      "تصنع atan2 زاوية من اتجاه. وتدير lerp_angle الجسم إليها من أقصر طريق.",
      3,
    ),
    lineWith(
      end("2-s2", "moss.gd"),
      "if way",
      "lerp_angle",
      "Look where you go",
    ),
    wait(1),
    ...leave,
    say(
      "Run the game. Moss looks where they go, and slides for a tiny moment at the end.",
      "شغّل اللعبة. ينظر Moss إلى حيث يذهب وينزلق لحظة صغيرة في النهاية.",
      4,
    ),
    ...play(
      hold(["Right"], 0.8),
      hold(["Left"], 1.2),
      hold(["Up"], 1),
      hold(["Down"], 0.8),
      hold(["Right", "Up"], 0.9),
    ),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "Moss floats over the grass. Two feet and one line of mathematics change that.",
      "يطفو Moss فوق العشب. قدمان وسطر رياضيات واحد يغيران ذلك.",
      1,
    ),
    ...script("moss.gd"),
    ...legs[0],
    say(
      "steps grows with the way that Moss has gone. So fast steps belong to fast walking, by themselves.",
      "تزداد steps مع المسافة التي قطعها Moss. هكذا تأتي الخطوات السريعة مع المشي السريع وحدها.",
      2,
    ),
    ...many(legs.slice(1)),
    say(
      "sin goes up and down between minus 1 and 1. One foot gets the number, and the other one the opposite. The body hops a little.",
      "تصعد sin وتهبط بين ناقص 1 و1. تأخذ قدم هذا الرقم والأخرى عكسه. ويقفز الجسم قليلًا.",
      3,
    ),
    lineWith(
      end("3-s1", "moss.gd"),
      "var swing",
      "$Body.position.y",
      "Feet and body",
    ),
    wait(1),
    ...leave,
    say(
      "Run the game, and look at the feet.",
      "شغّل اللعبة وانظر إلى القدمين.",
      4,
    ),
    ...play(
      hike("turn:250"),
      hold(["Right"], 1.4),
      hold(["Left"], 1.8),
      hold(["Right", "Down"], 1),
    ),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "In the air, the feet still walk. Moss needs to know what it is doing: an enum gives these states names.",
      "في الهواء ما زالت القدمان تمشيان. يجب أن يعرف Moss ماذا يفعل: يعطي enum هذه الحالات أسماء.",
      1,
    ),
    ...script("moss.gd"),
    ...states[0],
    say(
      "change_state looks for the state that fits now. If nothing is new, it goes back at once.",
      "تبحث change_state عن الحالة المناسبة الآن. وإن لم يتغير شيء تعود فورًا.",
      2,
    ),
    ...many(states.slice(1)),
    lineWith(
      end("3-s2", "moss.gd"),
      "func change_state",
      "return",
      "Which state is it?",
    ),
    say(
      "Jumping makes the body long, and landing makes it flat. A tween brings it back to normal.",
      "القفز يجعل الجسم طويلًا والهبوط يجعله مسطحًا. ويعيده tween إلى طبيعته.",
      3,
    ),
    lineWith(
      end("3-s2", "moss.gd"),
      "if state == State.AIR",
      "0.85, 1.2",
      "Long and flat",
    ),
    wait(1),
    ...leave,
    say(
      "Run the game, and jump. You can feel how soft Moss is.",
      "شغّل اللعبة واقفز. ستشعر كم هو لين.",
      4,
    ),
    ...play(hike("turn:250 Space 1 Space 0.9 -7,1.4 ^-9,0.6 0.8")),
  ]),
  "4-s1": lesson(
    "4-s1",
    [
      say(
        "Open mushroom.tscn. It is an Area3D: it notices who comes in, and stops nobody.",
        "افتح mushroom.tscn. إنه Area3D: يلاحظ من يدخل ولا يوقف أحدًا.",
        1,
      ),
      ["double", { item: "mushroom.tscn" }],
      wait(1),
      ["click", { item: "Mushroom" }],
      say(
        "It needs a shape: a CollisionShape3D with a sphere instead of the box. A radius of 0.6 is a little larger than what we see. This is kind to the player.",
        "يحتاج إلى شكل: ‏CollisionShape3D مع كرة بدلًا من الصندوق. نصف القطر 0.6 أكبر قليلًا مما نراه. هذا لطيف مع اللاعب.",
        2,
      ),
      ...add("CollisionShape3D", "Create CollisionShape3D"),
      ...rename("Shape"),
      ["click", { prop: "shape", child: "Button", n: 1 }, "Shape"],
      ["menu", "SphereShape3D"],
      wait(0.5),
      ...number("radius", 0.6, 0, "Radius"),
      say(
        "Give the root a script. body_entered is the signal for somebody who comes in.",
        "أعطِ الجذر سكربتًا. body_entered هي إشارة دخول أحدهم.",
        3,
      ),
      ["click", { item: "Mushroom" }],
      ...attach,
      ...touch[0],
      ...touch[1],
      say(
        "Only Moss may pick it. queue_free removes it at the end of this step.",
        "يحق لـ Moss وحده أن يقطفه. وتزيله queue_free في نهاية هذه الخطوة.",
        4,
      ),
      ...touch[2],
      ...leave,
      ...openMain,
      say(
        "Now put it into the forest: select Mushrooms, click the chain, and choose mushroom.tscn. Run the game, and pick it.",
        "ضعه الآن في الغابة: حدد Mushrooms وانقر السلسلة واختر mushroom.tscn. شغّل اللعبة واقطفه.",
        5,
      ),
      ["click", { item: "Mushrooms" }],
      ["click", { tip: "Instantiate" }, "Instantiate Child Scene"],
      wait(1),
      ["type", "mushroom"],
      wait(0.8),
      ["key", "Enter"],
      wait(0.8),
      ["unfold", "Transform", "position"],
      ...number("position", 1, 2, "Position"),
      ...play(hike("0,1 0.5 1.5,-1")),
    ],
    { has: { "mushroom.tscn": ["SphereShape3D", "radius = 0.6"] } },
  ),
  "4-s2": lesson("4-s2", [
    say(
      "Nine mushrooms, all red. Each one should have a kind, and the color that belongs to it. Open mushroom.gd.",
      "تسعة فطريات كلها حمراء. يجب أن يكون لكل واحد نوع ولون يناسبه. افتح mushroom.gd.",
      1,
    ),
    ...script("mushroom.gd"),
    ...kinds[0],
    ...kinds[1],
    say(
      "Before it disappears, it tells its kind with a signal of its own: picked.",
      "قبل أن يختفي يخبر بنوعه بإشارة خاصة به: picked.",
      2,
    ),
    ...many(kinds.slice(2)),
    ...leave,
    say(
      "Main gets the bag, a dictionary. The kind is the key, and the number is the value.",
      "يحصل Main على الحقيبة وهي Dictionary. النوع هو المفتاح والعدد هو القيمة.",
      3,
    ),
    ["click", { item: "Main" }],
    ...attach,
    ...many(bag),
    lineWith(
      end("4-s2", "main.gd"),
      "func pick",
      "show_bag()",
      "One more of this kind",
    ),
    ...leave,
    say(
      "Choose the kinds in the Inspector: three blue ones, and the one on the stones is golden.",
      "اختر الأنواع في Inspector: ثلاثة زرقاء والذي على الصخور ذهبي.",
      4,
    ),
    ...kindOf("Mushroom3", "blue", "Kind"),
    ...kindOf("Mushroom5", "blue"),
    ...kindOf("Mushroom7", "blue"),
    ...kindOf("Mushroom9", "gold"),
    say("Run the game, and fill your bag.", "شغّل اللعبة واملأ حقيبتك.", 5),
    ...play(hike("-2,-4 -6.5,-6 -7,1.5 0.5")),
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "A kettle stands in the clearing. Open kettle.tscn. Around the pot is a large Area3D, and above it a hint.",
      "يقف قدر في الساحة. افتح kettle.tscn. حول القدر Area3D كبيرة وفوقه تلميح.",
      1,
    ),
    ["double", { item: "kettle.tscn" }],
    wait(1),
    ["click", { item: "Hint" }, "Hint"],
    say(
      "Hide the hint. It should only come when Moss stands near.",
      "أخفِ التلميح. يجب أن يظهر فقط عندما يقف Moss قريبًا.",
      2,
    ),
    ["click", { item: "Hint", button: 0 }, "Hide"],
    wait(0.6),
    say(
      "The script remembers whether Moss is near: in with body_entered, and out with body_exited.",
      "يتذكر السكربت إن كان Moss قريبًا: الدخول بـ body_entered والخروج بـ body_exited.",
      3,
    ),
    ["click", { item: "Kettle" }],
    ...attach,
    ...kettle[0],
    ...kettle[1],
    say(
      "E counts only when near is true. The kettle does not cook itself. It only says that it was used.",
      "لا يُحتسب E إلا عندما تكون near صحيحة. لا يطبخ القدر بنفسه. بل يخبر فقط أنه استُعمل.",
      4,
    ),
    ...kettle[2],
    ...leave,
    ...openMain,
    say(
      "In main.gd, connect the signal with a function cook.",
      "في main.gd اربط الإشارة بالدالة cook.",
      5,
    ),
    ...script("main.gd"),
    ...many(cook),
    ...leave,
    say(
      "Run the game. Go to the kettle, press E, and go away again.",
      "شغّل اللعبة. اذهب إلى القدر واضغط E ثم ابتعد.",
      6,
    ),
    ...play(hike("2.6,4 0.6 E 1.6 -3,6 0.6")),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "A recipe is a dictionary, too: three red ones and two blue ones.",
      "الوصفة أيضًا Dictionary: ثلاثة حمراء واثنان أزرقان.",
      1,
    ),
    ...script("main.gd"),
    ...recipe[0],
    ...recipe[1],
    say(
      "cook compares the recipe with the bag. What is missing goes into a list, and the list into the message.",
      "تقارن cook الوصفة بالحقيبة. ما ينقص يدخل في قائمة والقائمة في الرسالة.",
      2,
    ),
    ...many(recipe.slice(2)),
    lineWith(
      end("5-s2", "main.gd"),
      "var missing",
      "Still missing",
      "What is missing?",
    ),
    say(
      "Only when nothing is missing, the mushrooms leave the bag. Never take something away before you have checked everything.",
      "فقط عندما لا ينقص شيء تغادر الفطريات الحقيبة. لا تأخذ شيئًا أبدًا قبل أن تفحص كل شيء.",
      3,
    ),
    lineWith(
      end("5-s2", "main.gd"),
      "bag[kind] -=",
      "light_energy",
      "Take, and cook",
    ),
    wait(1.2),
    ...leave,
    say(
      "Run the game. Ask the kettle first, gather, and cook.",
      "شغّل اللعبة. اسأل القدر أولًا ثم اجمع واطبخ.",
      4,
    ),
    ...play(
      hike(
        "2.6,4 0.4 E 1.2 -2,-4 -6.5,-6 -7,1.5 -2,2 2.6,-1 7.5,-8 11.9,0 3,4 0.4 E 1.6",
      ),
    ),
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "A bear has come. It must find its way between the trees. The node Forest is a NavigationRegion3D, and will hold a map of the ground.",
      "جاء دب. عليه أن يجد طريقه بين الأشجار. العقدة Forest هي NavigationRegion3D وستحمل خريطة للأرض.",
      1,
    ),
    ["click", { item: "Forest" }, "NavigationRegion3D"],
    wait(0.8),
    say(
      "In bear.tscn, add a NavigationAgent3D with the name Guide. It asks the map for the next place to go.",
      "في bear.tscn أضف NavigationAgent3D باسم Guide. يسأل الخريطة عن المكان التالي.",
      2,
    ),
    ["double", { item: "bear.tscn" }],
    wait(1),
    ["click", { item: "Bear" }],
    ...add("NavigationAgent3D", "Create NavigationAgent3D"),
    ...rename("Guide"),
    ["unfold", "Pathfinding", "path_desired_distance"],
    ...number("path_desired_distance", 0.6, 0, "Path Desired Distance"),
    say(
      "The script has four places in a list. When the bear has arrived, it takes the next one.",
      "في السكربت أربعة أماكن في قائمة. عندما يصل الدب يأخذ التالي.",
      3,
    ),
    ["click", { item: "Bear" }],
    ...attach,
    ...rounds[0],
    ...rounds[1],
    say(
      "Do not walk to the goal itself, but to the next place on the way. The rest is the same as with Moss.",
      "لا تمشِ إلى الهدف نفسه بل إلى المكان التالي في الطريق. والباقي كما مع Moss.",
      4,
    ),
    ...rounds[2],
    ...leave,
    ...openMain,
    say(
      "Draw the map at the start, with one line in main.gd. Trees can then be moved as you like.",
      "ارسم الخريطة عند البداية بسطر واحد في main.gd. يمكنك عندها نقل الأشجار كما تشاء.",
      5,
    ),
    ...script("main.gd"),
    ...many(bake),
    ...leave,
    say(
      "Run the game, and watch it. It goes around every tree.",
      "شغّل اللعبة وراقبه. يلتف حول كل شجرة.",
      6,
    ),
    ...play(hike("0,-1.5 0.2 turn:-60 7")),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "Until now, the bear sees nobody. It should follow Moss, but only when it can really see them.",
      "حتى الآن لا يرى الدب أحدًا. يجب أن يتبع Moss ولكن فقط عندما يراه فعلًا.",
      1,
    ),
    ...script("bear.gd"),
    ...many(hunt),
    say(
      "Three questions: Is Moss near? Is Moss in front, and not behind its back? And is there no tree between them?",
      "ثلاثة أسئلة: هل Moss قريب؟ هل هو أمامه وليس خلف ظهره؟ وهل لا توجد شجرة بينهما؟",
      2,
    ),
    lineWith(
      end("6-s2", "bear.gd"),
      "func sees_moss",
      "hit.collider",
      "Near, in front, free",
    ),
    wait(1.4),
    say(
      "While it hunts, its goal is Moss. As soon as it loses sight, it goes on with its rounds.",
      "وهو يطارد يكون هدفه Moss. وبمجرد أن يفقده يواصل جولته.",
      3,
    ),
    lineWith(
      end("6-s2", "bear.gd"),
      "hunting = sees",
      "is_navigation_finished",
      "Hunt, or walk the rounds",
    ),
    wait(1.2),
    ...leave,
    say(
      "Nobody gets hurt: the bear carries Moss home, and begins its rounds again. Add this to main.gd.",
      "لا يتأذى أحد: يحمل الدب Moss إلى البيت ثم يبدأ جولته من جديد. أضف هذا إلى main.gd.",
      4,
    ),
    ...script("main.gd"),
    ...many(home),
    ...leave,
    say(
      "Run the game, and let it catch you once.",
      "شغّل اللعبة ودعه يمسكك مرة.",
      5,
    ),
    ...play(["game", "meet"], wait(1.5)),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "Close the game, and everything is gone. Let us write down what matters: the bag, the picked mushrooms, the soup and the place.",
      "أغلق اللعبة فيضيع كل شيء. لنكتب المهم: الحقيبة والفطريات المقطوفة والحساء والمكان.",
      1,
    ),
    ...script("main.gd"),
    ...save[0],
    ...save[1],
    say(
      "bind adds the name of the mushroom to the signal. So we know which ones are gone, and not only how many.",
      "تضيف bind اسم الفطر إلى الإشارة. هكذا نعرف أيها اختفى وليس عددها فقط.",
      2,
    ),
    ...save[2],
    ...many(save.slice(3)),
    say(
      "save_game puts all of it into one dictionary, with a version number, and writes it as JSON, which people can read.",
      "تضع save_game كل ذلك في Dictionary واحد مع رقم إصدار وتكتبه بصيغة JSON التي يقرؤها الناس.",
      3,
    ),
    lineWith(
      end("7-s1", "main.gd"),
      "var data",
      "store_string",
      "One dictionary",
    ),
    wait(1.4),
    ...leave,
    say(
      "Run the game. It saves after each mushroom, and Output tells you.",
      "شغّل اللعبة. تحفظ بعد كل فطر ويخبرك Output.",
      4,
    ),
    ...play(hike("-2,-4 -6.5,-6 0.5")),
    ["output", "Saved"],
    wait(1),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Saving is one half. Loading has to expect surprises: perhaps there is no file yet, or somebody has broken it.",
      "الحفظ نصف العمل. وعلى التحميل أن يتوقع المفاجآت: ربما لا يوجد ملف بعد أو أن أحدهم أفسده.",
      1,
    ),
    ...script("main.gd"),
    ...many(load),
    lineWith(
      end("7-s2", "main.gd"),
      "if not FileAccess",
      "		return",
      "No file yet",
    ),
    wait(0.6),
    say(
      "No file, or a wrong version: then a new game begins, and nothing crashes.",
      "لا ملف أو إصدار خاطئ: تبدأ لعبة جديدة ولا ينهار شيء.",
      2,
    ),
    lineWith(
      end("7-s2", "main.gd"),
      "var data = JSON",
      "push_warning",
      "Check before you use it",
    ),
    wait(1),
    say(
      "JSON knows only one kind of number, so int makes whole numbers again. Mushrooms that were picked leave the forest.",
      "تعرف JSON نوعًا واحدًا من الأرقام، لذلك تعيد int الأعداد الصحيحة. والفطريات المقطوفة تغادر الغابة.",
      3,
    ),
    lineWith(
      end("7-s2", "main.gd"),
      "for kind in data.bag",
      "queue_free",
      "Put everything back",
    ),
    wait(1),
    ...leave,
    say(
      "Run it, and pick two. Close the game, and run it again: everything is as you have left it. N begins anew.",
      "شغّل اللعبة واقطف اثنين. أغلقها وشغّلها من جديد: كل شيء كما تركته. ويبدأ N من جديد.",
      4,
    ),
    ...play(hike("-7,1.5 -1,10 0.6")),
    ...play(wait(3.5), hike("N 2")),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "A forest needs grass. This script makes 12,000 blades, each as a node. Run the game, and read the numbers at the top right.",
      "تحتاج الغابة إلى عشب. يصنع هذا السكربت 12,000 نصل وكل نصل عقدة. شغّل اللعبة واقرأ الأرقام أعلى اليمين.",
      1,
    ),
    ...play(hike("0,3 1.6")),
    say(
      "12,000 nodes that do nothing but stand there. Godot has to go through all of them for each picture.",
      "12,000 عقدة لا تفعل شيئًا سوى الوقوف. وعلى Godot أن يمر بها كلها في كل صورة.",
      2,
    ),
    ...script("grass.gd"),
    lineWith(
      start("8-s1", "grass.gd"),
      "for i in COUNT",
      "add_child",
      "One node for each blade",
    ),
    wait(1),
    say(
      "A MultiMesh is one thing that is drawn in many places. It only needs the mesh, the number, and a place for each.",
      "الـ MultiMesh شيء واحد يُرسم في أماكن كثيرة. يحتاج فقط إلى الشكل والعدد ومكان لكل واحد.",
      3,
    ),
    ...many(grass),
    lineWith(
      end("8-s1", "grass.gd"),
      "var many",
      "add_child",
      "One node for all",
    ),
    wait(1),
    ...leave,
    say(
      "Run it again. The same meadow, with about 400 nodes, and much less work for the processor.",
      "شغّلها من جديد. المرج نفسه مع نحو 400 عقدة وعمل أقل بكثير للمعالج.",
      4,
    ),
    ...play(hike("0,3 1.6")),
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "Now it becomes a whole game, with a beginning and an end. Show the label Title, which lies ready in Screen.",
      "الآن تصبح لعبة كاملة لها بداية ونهاية. أظهر العنصر Title الجاهز في Screen.",
      1,
    ),
    ["click", { item: "Title" }],
    ["click", { item: "Title", button: 0 }, "Show Title"],
    wait(0.5),
    say(
      "Before the start, the forest should wait. Main goes on during a pause, with Process Mode Always. Moss and the bear are Pausable.",
      "قبل البداية يجب أن تنتظر الغابة. يعمل Main أثناء التوقف بقيمة Always في Process Mode. أما Moss والدب فقيمتهما Pausable.",
      2,
    ),
    ["click", { item: "Main" }],
    ["unfold", "Process", "process_mode"],
    ...pick("process_mode", "Always", "Process Mode"),
    ["click", { item: "Moss" }],
    ["unfold", "Process", "process_mode"],
    ...pick("process_mode", "Pausable"),
    ["click", { item: "Bear" }],
    ["unfold", "Process", "process_mode"],
    ...pick("process_mode", "Pausable"),
    say(
      "The script gets a clock, a pause at the start, and Enter for starting and for one more round.",
      "يحصل السكربت على ساعة وتوقف عند البداية وEnter للبدء ولجولة أخرى.",
      3,
    ),
    ...script("main.gd"),
    ...many(game),
    ...leave,
    say(
      "Run your whole game: start, gather, escape from the bear, and cook. How long do you need?",
      "شغّل لعبتك كاملة: ابدأ واجمع واهرب من الدب واطبخ. كم تحتاج من الوقت؟",
      4,
    ),
    ...play(wait(1), hike("Enter soup 3,4.2 0.3 E 2.5")),
  ]),
};
