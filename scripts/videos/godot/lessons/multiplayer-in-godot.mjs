// The videos of the course Multiplayer in Godot, by lesson and task. The game runs in two
// windows on this computer, and both are filmed. They use one port, so record these tasks
// one at a time.
import * as c from "../../../learning-content/multiplayer.mjs";
import {
  add,
  lineWith,
  number,
  pieces,
  rename,
  say,
  write,
} from "../moves.mjs";

const toggle = [
  ["click", { tip: "Toggle distraction-free mode" }],
  ["wait", 0.5],
];
/** Opens a script of the project in the whole window. */
const script = (file) => [["double", { item: file }], ["wait", 0.9], ...toggle];
const back = [...toggle, ["click", { tab: "2D" }], ["wait", 0.5]];
/** Starts the game. With a scene of a player open, it has to be the main scene. */
const start = (whole = false) => [
  ["key", "Ctrl+S"],
  ["lock"],
  whole
    ? ["click", { tip: "Run the project's main scene" }, "Run Project"]
    : [
        "click",
        { tip: "Play the currently edited scene" },
        "Run Current Scene",
      ],
  ["wait", 3],
];
const close = [
  ["read"],
  ["click", { tip: "Stop the currently running project" }],
  ["stopped"],
  ["unlock"],
  ["wait", 0.5],
];
const one = (...op) => ["game", ...op];
const two = (...op) => ["game2", ...op];
const hold = (key, seconds) => ["hold", [key].flat(), seconds];
const meet = [one("tap", "Menu/Host"), two("tap", "Menu/Join"), ["wait", 0.7]];
/** The first window hosts, the second one joins, and then both play. */
const play = (...moves) => [...start(), ...meet, ...moves, ...close];
const playAll = (...moves) => [...start(true), ...meet, ...moves, ...close];

/** The places in which the script of a task changes. */
const changes = (task, file, order) =>
  pieces(c.projects[task].start[file], c.projects[task].end[file], order);
/** Types a part in steps. Each new step begins with the line that has this text. */
function split(part, ...marks) {
  const [[place], [, text]] = [part.slice(0, -1), part.at(-1)];
  const at = marks.map((mark) => {
    const i = text.indexOf(mark);
    if (i < 0) throw Error("Not in the text: " + mark);
    // The empty line above belongs to the new step.
    let from = text.lastIndexOf("\n", i);
    if (text[from - 1] === "\n") from--;
    return from;
  });
  return [0, ...at].map((from, n) => [
    ...(n ? [] : [place]),
    ["code", text.slice(from, at[n])],
  ]);
}
/** Marks lines of a finished script, from one text to another one. */
const lineOf = (task, file, ...marks) =>
  lineWith(c.projects[task].end[file], ...marks);
const open = [
  ["scene", "main.tscn"],
  ["wait", 1],
  ["click", { tab: "2D" }],
  ["wait", 0.6],
];
const lesson = (task, steps, { files = [], ...more } = {}) => ({
  renderer: c.renderer(),
  windows: 2,
  settings: '\n[application]\n\nrun/main_scene="res://main.tscn"\n',
  files: c.filesOf(task),
  before: open,
  steps,
  makes: Object.fromEntries(
    files.map((file) => [file, c.projects[task].end[file]]),
  ),
  ...more,
});

const connect = split(
  changes("1-s2", "main.gd")[0],
  "func host",
  "func join",
  "func start",
  "func _on_peer",
);
const spawns = changes("2-s1", "main.gd", [0, 3, 1, 2]);
const making = split(spawns[3], "func make_player");
const owner = changes("2-s2", "player.gd");
const smooth = changes("3-s2", "player.gd", [0, 1, 2, 4, 3]);
const waving = split(changes("4-s1", "player.gd")[0], "@rpc");
const chat = changes("4-s2", "main.gd", [1, 0]);
const talking = split(
  chat[1],
  '@rpc("any_peer"',
  '@rpc("call_local", "reliable")\nfunc show_line',
);
const stars = changes("5-s1", "main.gd", [0, 1, 4, 2, 3]);
const catching = split(
  stars[4],
  "func _on_star_taken",
  '@rpc("call_local", "reliable")',
);
const buying = changes("5-s2", "main.gd");
const pinging = changes("6-s1", "main.gd", [0, 2, 1]);
const measure = split(pinging[2], '@rpc("any_peer"');
const guess = changes("6-s2", "player.gd");
const leaving = changes("7-s1", "main.gd");
const late = changes("7-s2", "main.gd");
const ready = split(
  changes("8-s1", "main.gd")[0],
  '@rpc("any_peer"',
  "func begin",
  '@rpc("call_local", "reliable")\nfunc show_text',
);
const round = changes("8-s2", "main.gd", [0, 6, 1, 2, 3, 4, 5]);
const ending = split(round[6], "func finish", '@rpc("call_local"');

export default {
  "1-s1": lesson(
    "1-s1",
    [
      say(
        "To test a game for two, you need it two times. Open the menu Debug, and choose Customize Run Instances.",
        "لاختبار لعبة لاعبين تحتاج إلى تشغيلها مرتين. افتح قائمة Debug واختر Customize Run Instances.",
        1,
      ),
      ["click", { menubar: "Debug" }, "Debug"],
      ["menu", "Customize Run Instances..."],
      ["wait", 0.8],
      say(
        "Switch on Enable Multiple Instances, and set the number to 2.",
        "فعّل Enable Multiple Instances واضبط العدد على 2.",
        2,
      ),
      [
        "click",
        { text: "Enable Multiple Instances" },
        "Enable Multiple Instances",
      ],
      ["double", { cls: "SpinBoxLineEdit" }, "Number of windows"],
      ...write(2),
      ["wait", 0.6],
      ["click", { text: "OK", cls: "Button" }],
      say(
        "Run the scene. Two windows open. Move the beetle in the first one.",
        "شغّل المشهد. تُفتح نافذتان. حرّك الخنفساء في الأولى.",
        3,
      ),
      ...start(),
      one(...hold("Right", 0.8)),
      one(...hold("Down", 0.4)),
      ["wait", 0.5],
      say(
        "Nothing happens in the second window. These are two programs, and they know nothing of each other.",
        "لا يحدث شيء في النافذة الثانية. هذان برنامجان لا يعرف أحدهما شيئًا عن الآخر.",
      ),
      two(...hold("Left", 0.7)),
      ...close,
      say(
        "Let us make that visible. This line shows the number that Windows gave to each program.",
        "لنجعل ذلك مرئيًا. يعرض هذا السطر الرقم الذي أعطاه النظام لكل برنامج.",
        4,
      ),
      ...script("main.gd"),
      ...changes("1-s1", "main.gd")[0],
      say(
        "Two different numbers. Everything that both should know has to be sent. That is what this course is about.",
        "رقمان مختلفان. كل ما يجب أن يعرفه الاثنان يجب إرساله. هذا هو موضوع هذه الدورة.",
        5,
      ),
      ...start(),
      ["wait", 2.5],
      ...close,
    ],
    { files: ["main.gd"], windows: "later" },
  ),
  "1-s2": lesson(
    "1-s2",
    [
      say(
        "The scene has two buttons, Host and Join. One window becomes the server, and the other one its guest.",
        "في المشهد زران: Host و Join. تصبح إحدى النافذتين الخادم والأخرى ضيفه.",
        1,
      ),
      ["show", { item: "Menu" }, "Menu"],
      ...script("main.gd"),
      ...connect[0],
      say(
        "The host opens a server at port 7000. The address 127.0.0.1 means: only this computer can reach it.",
        "يفتح المضيف خادمًا على المنفذ 7000. يعني العنوان 127.0.0.1 أن هذا الجهاز وحده يصل إليه.",
        2,
      ),
      ...connect[1],
      say(
        "The guest calls the same address and the same port.",
        "يتصل الضيف بالعنوان نفسه والمنفذ نفسه.",
        3,
      ),
      ...connect[2],
      say(
        "Both give their connection to Godot. From now on, everybody has a number. The server is always 1.",
        "يسلّم كلاهما الاتصال إلى Godot. من الآن لكل واحد رقم. والخادم رقمه 1 دائمًا.",
        4,
      ),
      ...connect[3],
      ...connect[4],
      say(
        "Run it. Host in the first window, and then join in the second one.",
        "شغّلها. اضغط Host في النافذة الأولى ثم Join في الثانية.",
        5,
      ),
      ...play(["wait", 1.5]),
    ],
    { files: ["main.gd"] },
  ),
  "2-s1": lesson(
    "2-s1",
    [
      say(
        "When the server adds a player, all others should get one, too. The node MultiplayerSpawner does that.",
        "عندما يضيف الخادم لاعبًا يجب أن يحصل عليه الآخرون أيضًا. تقوم العقدة MultiplayerSpawner بذلك.",
        1,
      ),
      ["click", { item: "Main" }],
      ...add("MultiplayerSpawner", "Create"),
      ...rename("Spawner"),
      say(
        "Spawn Path tells below which node the players appear. Choose Players.",
        "يحدد Spawn Path العقدة التي يظهر اللاعبون تحتها. اختر Players.",
        2,
      ),
      ["click", { prop: "spawn_path", child: "Button" }, "Spawn Path"],
      ["wait", 0.8],
      ["click", { item: "Players" }],
      ["click", { text: "OK", cls: "Button" }],
      ["wait", 0.5],
      say(
        "In the script, load the scene of a player, and write down four colors.",
        "في السكربت حمّل مشهد اللاعب واكتب أربعة ألوان.",
        3,
      ),
      ...script("main.gd"),
      ...spawns[0],
      say(
        "Only the server adds players. It sends a small note: the number of the guest, and which place is free.",
        "الخادم وحده يضيف اللاعبين. يرسل ملاحظة صغيرة: رقم الضيف والمكان الفارغ.",
        4,
      ),
      ...making[0],
      say(
        "make_player runs in every window, with the same note. So all of them build the same beetle.",
        "تعمل make_player في كل نافذة بالملاحظة نفسها، فتبني جميعها الخنفساء نفسها.",
        5,
      ),
      ...making[1],
      ...spawns[1],
      ...spawns[2],
      say(
        "Run it. The host is yellow, and the guest is blue, in both windows.",
        "شغّلها. المضيف أصفر والضيف أزرق في كلتا النافذتين.",
        6,
      ),
      ...play(["wait", 1.8]),
    ],
    {
      files: ["main.gd"],
      has: {
        "main.tscn": [
          'type="MultiplayerSpawner"',
          'spawn_path = NodePath("../Players")',
        ],
      },
    },
  ),
  "2-s2": lesson(
    "2-s2",
    [
      say(
        "The beetles can walk now. But one key moves both of them, because both listen to the keyboard.",
        "تستطيع الخنافس المشي الآن. لكن المفتاح الواحد يحرّك الاثنتين لأن كلتيهما تستمع إلى لوحة المفاتيح.",
        1,
      ),
      ...play(one(...hold("Down", 0.6)), one(...hold("Up", 0.5))),
      say(
        "Every node has one owner, its authority. Give the beetle to the guest with this number.",
        "لكل عقدة مالك واحد هو authority. امنح الخنفساء للضيف صاحب هذا الرقم.",
        2,
      ),
      ...script("main.gd"),
      ...changes("2-s2", "main.gd")[0],
      ...toggle,
      say(
        "In the script of the player, show the word you only to the owner.",
        "في سكربت اللاعب أظهر كلمة you للمالك فقط.",
        3,
      ),
      ...script("player.gd"),
      ...owner[0],
      say(
        "And if this window is not the owner, stop here, before the keys are read.",
        "وإذا لم تكن هذه النافذة هي المالك فتوقف هنا قبل قراءة المفاتيح.",
        4,
      ),
      ...owner[1],
      say(
        "Now everybody moves only their own beetle. The other window does not see it yet. That comes next.",
        "الآن يحرّك كل واحد خنفساءه فقط. لا ترى النافذة الأخرى ذلك بعد. هذا في الدرس التالي.",
        5,
      ),
      ...play(
        one(...hold("Down", 0.6)),
        two(...hold("Up", 0.6)),
        two(...hold("Right", 0.5)),
      ),
    ],
    { files: ["main.gd", "player.gd"] },
  ),
  "3-s1": lesson(
    "3-s1",
    [
      say(
        "The position has to travel to the others. Open the scene of the player.",
        "يجب أن ينتقل الموضع إلى الآخرين. افتح مشهد اللاعب.",
        1,
      ),
      ["double", { item: "player.tscn" }],
      ["wait", 1],
      ["click", { item: "Player" }],
      say(
        "Add a MultiplayerSynchronizer. It sends values from the owner to all others.",
        "أضف MultiplayerSynchronizer. يرسل القيم من المالك إلى جميع الآخرين.",
        2,
      ),
      ...add("MultiplayerSynchronizer", "Create"),
      ...rename("Synchronizer"),
      say(
        "Below, the panel Replication has opened. Write colon position, and click Add from path.",
        "فُتحت في الأسفل لوحة Replication. اكتب نقطتين ثم position واضغط Add from path.",
        3,
      ),
      ["click", { hint: ":property" }, "Path"],
      ["type", ":position"],
      ["click", { text: "Add from path" }, "Add from path"],
      ["wait", 0.6],
      ["show", { item: "Player:position" }, "The shared value", 1.4],
      say(
        "Always means: many times a second. Run the whole project now, because this scene is only the player.",
        "تعني Always: مرات كثيرة في الثانية. شغّل المشروع كله الآن لأن هذا المشهد هو اللاعب فقط.",
        4,
      ),
      ...playAll(
        one(...hold("Down", 0.6)),
        two(...hold(["Right", "Up"], 0.6)),
        ["both", hold("Right", 0.7), hold("Down", 0.7)],
        ["wait", 0.4],
      ),
      say(
        "Not one line of code, and both windows show the same garden.",
        "من دون سطر واحد من الكود تعرض النافذتان الحديقة نفسها.",
        5,
      ),
    ],
    {
      has: {
        "player.tscn": [
          'NodePath(".:position")',
          'type="MultiplayerSynchronizer"',
        ],
      },
    },
  ),
  "3-s2": lesson(
    "3-s2",
    [
      say(
        "Sixty messages a second are too many for many players. Send only ten: set Replication Interval to 0.1.",
        "ستون رسالة في الثانية كثيرة عند وجود لاعبين كثر. أرسل عشرًا فقط: اضبط Replication Interval على 0.1.",
        1,
      ),
      ["double", { item: "player.tscn" }],
      ["wait", 1],
      ["click", { item: "Synchronizer" }],
      ["wait", 0.5],
      ...number("replication_interval", 0.1, 0, "Replication Interval"),
      say(
        "Now watch the blue beetle in the first window. It jumps from place to place.",
        "راقب الآن الخنفساء الزرقاء في النافذة الأولى. إنها تقفز من مكان إلى آخر.",
        2,
      ),
      ...playAll(two(...hold("Down", 0.7)), two(...hold("Right", 1.2))),
      say(
        "So do not send the position itself. The owner writes it into goal, and the others only glide to it.",
        "لذلك لا ترسل الموضع نفسه. يكتبه المالك في goal وينزلق الآخرون نحوه فقط.",
        3,
      ),
      ...script("player.gd"),
      ...smooth[0],
      ...smooth[1],
      ...smooth[2],
      ...smooth[4],
      say(
        "lerp goes a part of the way in every tick: fast when goal is far away, and slowly near it.",
        "تقطع lerp جزءًا من الطريق في كل خطوة: سريعًا عندما يكون goal بعيدًا وببطء بالقرب منه.",
        4,
      ),
      ...smooth[3],
      say(
        "In the panel Replication, remove position, and add goal.",
        "في لوحة Replication احذف position وأضف goal.",
        5,
      ),
      ["key", "Ctrl+S"],
      ...back,
      ["click", { item: "Synchronizer" }],
      ["wait", 0.6],
      ["click", { item: "Player:position", button: 0 }, "Remove"],
      ["wait", 0.7],
      ["click", { text: "OK", cls: "Button" }],
      ["wait", 0.5],
      ["click", { hint: ":property" }, "Path"],
      ["type", ":goal"],
      ["click", { text: "Add from path" }],
      ["wait", 0.6],
      say(
        "Still ten messages a second, but it looks smooth. The price: the others see it a tenth of a second later.",
        "ما زالت عشر رسائل في الثانية لكن الحركة تبدو ناعمة. الثمن: يراها الآخرون متأخرة عُشر ثانية.",
        6,
      ),
      ...playAll(
        two(...hold("Down", 0.7)),
        two(...hold("Right", 1.2)),
        two(...hold("Up", 0.5)),
      ),
    ],
    {
      files: ["player.gd"],
      has: {
        "player.tscn": ['NodePath(".:goal")', "replication_interval = 0.1"],
      },
    },
  ),
  "4-s1": lesson(
    "4-s1",
    [
      say(
        "A position changes all the time. A greeting happens once. For that, one window calls a function in all others.",
        "يتغير الموضع طوال الوقت، أما التحية فتحدث مرة واحدة. لذلك تستدعي نافذة دالة في جميع النوافذ الأخرى.",
        1,
      ),
      ...script("player.gd"),
      say(
        "When the owner presses Enter, call wave with rpc behind it. That means: call it over the network.",
        "عندما يضغط المالك Enter استدعِ wave ومعها rpc. يعني ذلك: استدعها عبر الشبكة.",
        2,
      ),
      ...waving[0],
      say(
        "The line with @rpc allows it. call_local means: do it in my own window, too.",
        "يسمح السطر ‏@rpc بذلك. وتعني call_local: نفّذها في نافذتي أيضًا.",
        3,
      ),
      ...waving[1],
      say(
        "Run it. Each beetle says hello, and both windows see who it was.",
        "شغّلها. تلقي كل خنفساء التحية وترى النافذتان من كانت.",
        4,
      ),
      ...play(
        one(...hold("Enter", 0.1)),
        ["wait", 1.3],
        two(...hold("Enter", 0.1)),
        ["wait", 1.3],
        ["both", hold("Enter", 0.1), hold("Enter", 0.1)],
        ["wait", 1.2],
      ),
      say(
        "Only the owner may call it, because nothing else is written in the brackets. That is the safe setting.",
        "يحق للمالك فقط استدعاؤها لأنه لم يُكتب شيء آخر بين القوسين. هذا هو الإعداد الآمن.",
        5,
      ),
      lineOf("4-s1", "player.gd", "@rpc(", "func wave", "Who may call it"),
    ],
    { files: ["player.gd"] },
  ),
  "4-s2": lesson(
    "4-s2",
    [
      say(
        "Now a chat. A guest does not write into the windows of others. It asks the server, with rpc_id and the number 1.",
        "والآن محادثة. لا يكتب الضيف في نوافذ الآخرين بل يطلب من الخادم باستخدام rpc_id والرقم 1.",
        1,
      ),
      ...script("main.gd"),
      ...talking[0],
      say(
        "any_peer allows everybody to call this. reliable means: a lost message is sent again.",
        "تسمح any_peer للجميع باستدعائها. وتعني reliable: تُرسل الرسالة الضائعة من جديد.",
        2,
      ),
      ...talking[1],
      say(
        "Then the server shows the line in all windows.",
        "ثم يعرض الخادم السطر في جميع النوافذ.",
        3,
      ),
      ...talking[2],
      ...chat[0],
      say(
        "The server asks Godot who called, and does not trust a name in the text. It also cuts long lines.",
        "يسأل الخادم Godot عمّن استدعاه ولا يثق باسم داخل النص. كما يقصّ الأسطر الطويلة.",
        4,
      ),
      lineOf(
        "4-s2",
        "main.gd",
        "get_remote_sender_id",
        "text.left",
        "Who called",
      ),
      say(
        "Run it, and talk. The number in front of each line comes from the server, so nobody can pretend to be somebody else.",
        "شغّلها وتحدث. يأتي الرقم أمام كل سطر من الخادم، فلا يستطيع أحد انتحال شخصية غيره.",
        5,
      ),
      ...play(
        two("write", "Chat", "hello"),
        one("write", "Chat", "nice garden"),
        two("write", "Chat", "thank you"),
        ["wait", 0.8],
      ),
    ],
    { files: ["main.gd"] },
  ),
  "5-s1": lesson(
    "5-s1",
    [
      say(
        "Two players touch a star at the same moment. Who gets it? One computer has to decide, and that is the server.",
        "يلمس لاعبان نجمة في اللحظة نفسها. من يحصل عليها؟ يجب أن يقرر جهاز واحد وهو الخادم.",
        1,
      ),
      ...script("star.gd"),
      ...changes("5-s1", "star.gd")[0],
      say(
        "So only the server listens to the touch. It removes the star, and tells who took it.",
        "لذلك يستمع الخادم وحده إلى اللمس. يحذف النجمة ويخبر من أخذها.",
        2,
      ),
      ["line", 5, 12, "Only on the server"],
      ...toggle,
      say(
        "In the main script, points keeps a number for every player. Stars are spawned like players, with their place.",
        "في السكربت الرئيسي تحفظ points رقمًا لكل لاعب. وتُنشأ النجوم كاللاعبين مع مكانها.",
        3,
      ),
      ...script("main.gd"),
      ...stars[0],
      ...stars[1],
      ...catching[0],
      say(
        "The server counts, sends the points to everybody, and adds a new star.",
        "يعدّ الخادم ويرسل النقاط إلى الجميع ويضيف نجمة جديدة.",
        4,
      ),
      ...catching[1],
      ...catching[2],
      ...stars[2],
      ...stars[3],
      say(
        "Run it, and race. Both windows always show the same points, because only one of them counts.",
        "شغّلها وتسابقا. تعرض النافذتان النقاط نفسها دائمًا لأن واحدة فقط تعدّ.",
        5,
      ),
      ...play([
        "both",
        ["chase", "Stars", 7, "Players/me"],
        ["chase", "Stars", 7, "Players/me"],
      ]),
    ],
    { files: ["main.gd", "star.gd"] },
  ),
  "5-s2": lesson(
    "5-s2",
    [
      say(
        "This button gives more speed for 3 stars. But here, the window of the buyer decides. Press it with no stars at all.",
        "يمنح هذا الزر سرعة أكبر مقابل 3 نجوم. لكن نافذة المشتري هي من يقرر هنا. اضغطه من دون أي نجمة.",
        1,
      ),
      ...play(
        two("tap", "Buy"),
        two(...hold("Down", 0.3)),
        two(...hold("Right", 0.8)),
      ),
      say(
        "It works, and that is bad. Everybody can change the program on their own computer. So a guest may only ask.",
        "إنه يعمل وهذا سيئ. يستطيع أي شخص تغيير البرنامج على جهازه. لذلك يحق للضيف أن يطلب فقط.",
        2,
      ),
      ...script("main.gd"),
      ...buying[0],
      say(
        "The server finds out who asks, and looks into its own list of points. With less than 3, nothing happens.",
        "يعرف الخادم من يطلب وينظر في قائمة النقاط الخاصة به. إذا كانت أقل من 3 فلا يحدث شيء.",
        3,
      ),
      ...buying[1],
      say(
        "And make_fast lost its any_peer. Now only the server may call it. An own call of a guest is refused by Godot.",
        "وفقدت make_fast كلمة any_peer. الآن يحق للخادم وحده استدعاؤها، ويرفض Godot استدعاء الضيف لها.",
        4,
      ),
      lineOf(
        "5-s2",
        "main.gd",
        "func make_fast",
        "speed = 480",
        "Only the server",
      ),
      say(
        "First without stars: nothing happens. Then collect three, and try again.",
        "أولًا من دون نجوم: لا يحدث شيء. ثم اجمع ثلاثًا وحاول من جديد.",
        5,
      ),
      ...play(
        two("tap", "Buy"),
        two(...hold("Down", 0.4)),
        two("collect", 3),
        two("tap", "Buy"),
        ["wait", 0.4],
        two("chase", "Stars", 2.5, "Players/me"),
      ),
    ],
    { files: ["main.gd"] },
  ),
  "6-s1": lesson(
    "6-s1",
    [
      say(
        "On one computer, messages arrive at once. Between two cities, they need time. DELAY plays this long way: 0.15 seconds.",
        "على جهاز واحد تصل الرسائل فورًا. بين مدينتين تحتاج إلى وقت. يمثّل DELAY هذا الطريق الطويل: 0.15 ثانية.",
        1,
      ),
      ...script("main.gd"),
      ...pinging[0],
      say(
        "Twice a second, the guest sends the time of its clock to the server.",
        "مرتين في الثانية يرسل الضيف وقت ساعته إلى الخادم.",
        2,
      ),
      ...measure[0],
      say(
        "The server sends the same number back. The difference to the time now is the ping: the way there, and the way back.",
        "يعيد الخادم الرقم نفسه. الفرق عن الوقت الحالي هو ping: طريق الذهاب وطريق العودة.",
        3,
      ),
      ...measure[1],
      say(
        "Connect the timer. unreliable is right here: a lost ping does not matter, because the next one comes soon.",
        "صل المؤقت. الوضع unreliable مناسب هنا: لا يهم ضياع رسالة لأن التالية تأتي قريبًا.",
        4,
      ),
      ...pinging[1],
      say(
        "Run it. The guest shows about 300 milliseconds. Without the delay, only a few are left.",
        "شغّلها. يعرض الضيف نحو 300 ملي ثانية. من دون التأخير لا يبقى إلا القليل.",
        5,
      ),
      ...play(["wait", 3]),
    ],
    { files: ["main.gd"] },
  ),
  "6-s2": lesson(
    "6-s2",
    [
      say(
        "Here, the server moves everybody, so nobody can cheat. But every message takes 0.15 seconds. The guest presses a key, and waits.",
        "هنا يحرّك الخادم الجميع فلا يستطيع أحد الغش. لكن كل رسالة تستغرق 0.15 ثانية. يضغط الضيف مفتاحًا وينتظر.",
        1,
      ),
      ...play(
        two(...hold("Right", 0.4)),
        ["wait", 0.6],
        two(...hold("Down", 0.4)),
        ["wait", 0.6],
      ),
      say(
        "The solution is called prediction. The guest takes the step at once, and remembers each wish with a number.",
        "يُسمى الحل التوقّع. ينفّذ الضيف الخطوة فورًا ويتذكر كل طلب مع رقم.",
        2,
      ),
      ...script("player.gd"),
      ...guess[0],
      ...guess[1],
      say(
        "The number travels to the server, and comes back with the answer.",
        "ينتقل الرقم إلى الخادم ويعود مع الجواب.",
        3,
      ),
      ...guess.slice(2, 7).flat(),
      say(
        "The answer is old. So take the place from the server, and repeat all wishes that it did not know yet.",
        "الجواب قديم. لذلك خذ الموضع من الخادم وأعد كل الطلبات التي لم يكن يعرفها بعد.",
        4,
      ),
      ...guess[7],
      say(
        "Now the guest moves without waiting. The first window sees it a moment later, and the server still has the last word.",
        "يتحرك الضيف الآن من دون انتظار. تراه النافذة الأولى بعد لحظة، وتبقى الكلمة الأخيرة للخادم.",
        5,
      ),
      ...play(
        two(...hold("Right", 0.4)),
        ["wait", 0.5],
        two(...hold("Down", 0.4)),
        ["wait", 0.5],
        two(...hold("Left", 0.8)),
      ),
    ],
    { files: ["player.gd"] },
  ),
  "7-s1": lesson(
    "7-s1",
    [
      say(
        "People leave, and cables get pulled out. Now the beetle of a guest who left stays there for ever.",
        "يغادر الناس وتُنزع الكابلات. تبقى خنفساء الضيف الذي غادر مكانها إلى الأبد.",
        1,
      ),
      ...script("main.gd"),
      lineOf(
        "7-s1",
        "main.gd",
        "$Leave.pressed",
        "connection_failed",
        "Four ways to say goodbye",
      ),
      say(
        "When a guest is gone, the server removes its beetle. The spawner removes it in all other windows.",
        "عندما يغادر ضيف يحذف الخادم خنفساءه، ويحذفها spawner في جميع النوافذ الأخرى.",
        2,
      ),
      ...leaving[0],
      say(
        "leave tidies up: close the connection, remove everything that came over the network, and show the menu with a reason.",
        "تنظّف leave المكان: أغلق الاتصال واحذف كل ما جاء عبر الشبكة واعرض القائمة مع السبب.",
        3,
      ),
      ...leaving[1],
      say(
        "Run it. The guest leaves, and comes back with a new number.",
        "شغّلها. يغادر الضيف ثم يعود برقم جديد.",
        4,
      ),
      ...start(),
      ...meet,
      two("tap", "Leave"),
      ["wait", 1.2],
      two("tap", "Menu/Join"),
      ["wait", 1.2],
      say(
        "Now the host leaves. The guest does not hang. It gets a message, and can go on.",
        "الآن يغادر المضيف. لا يتجمّد الضيف بل تصله رسالة ويستطيع المتابعة.",
        5,
      ),
      one("tap", "Leave"),
      ["wait", 1.2],
      ...close,
    ],
    { files: ["main.gd"] },
  ),
  "7-s2": lesson(
    "7-s2",
    [
      say(
        "The host plays alone for a while. Then a guest joins, and sees the beetles and the star, but no points.",
        "يلعب المضيف وحده لبعض الوقت. ثم ينضم ضيف فيرى الخنافس والنجمة لكنه لا يرى النقاط.",
        1,
      ),
      ...start(),
      one("tap", "Menu/Host"),
      one("collect", 2),
      two("tap", "Menu/Join"),
      ["wait", 1.6],
      ...close,
      say(
        "The points were sent before the guest was there. So send them once more, only to the new one.",
        "أُرسلت النقاط قبل وصول الضيف. لذلك أرسلها مرة أخرى إلى الجديد وحده.",
        2,
      ),
      ...script("main.gd"),
      ...late[0],
      say(
        "And when somebody leaves, take their number out of the list, and tell all others.",
        "وعندما يغادر أحدهم احذف رقمه من القائمة وأخبر الآخرين.",
        3,
      ),
      ...late[1],
      say(
        "Try it again. The guest knows everything from the first moment.",
        "جرّب من جديد. يعرف الضيف كل شيء من اللحظة الأولى.",
        4,
      ),
      ...start(),
      one("tap", "Menu/Host"),
      one("collect", 2),
      two("tap", "Menu/Join"),
      ["wait", 1.6],
      say(
        "Ask yourself for each value: how does somebody learn it who comes later?",
        "اسأل نفسك عن كل قيمة: كيف يعرفها من يصل متأخرًا؟",
        5,
      ),
      two("tap", "Leave"),
      ["wait", 1],
      ...close,
    ],
    { files: ["main.gd"] },
  ),
  "8-s1": lesson(
    "8-s1",
    [
      say(
        "A game should not start before everybody is there. The button Ready tells the server: I can begin.",
        "يجب ألا تبدأ اللعبة قبل حضور الجميع. يخبر الزر Ready الخادم: أستطيع البدء.",
        1,
      ),
      ...script("main.gd"),
      ...ready[0],
      say(
        "The server writes down who is ready, and shows the number in all windows.",
        "يدوّن الخادم من هو جاهز ويعرض العدد في جميع النوافذ.",
        2,
      ),
      ...ready[1],
      say(
        "When all are ready, the round begins: all points at zero, and three stars.",
        "عندما يصبح الجميع جاهزين تبدأ الجولة: كل النقاط صفر وثلاث نجوم.",
        3,
      ),
      ...ready[2],
      say(
        "show_text writes the same line everywhere.",
        "تكتب show_text السطر نفسه في كل مكان.",
        4,
      ),
      ...ready[3],
      say(
        "Run it. One is ready and waits. With the second one, it begins.",
        "شغّلها. أحدهما جاهز وينتظر. ومع الثاني تبدأ اللعبة.",
        5,
      ),
      ...play(
        one("tap", "Ready"),
        ["wait", 1.2],
        two("tap", "Ready"),
        ["wait", 0.8],
        [
          "both",
          ["chase", "Stars", 3, "Players/me"],
          ["chase", "Stars", 3, "Players/me"],
        ],
      ),
    ],
    { files: ["main.gd"] },
  ),
  "8-s2": lesson(
    "8-s2",
    [
      say(
        "The last part: a round of 15 seconds. The clock runs only on the server, and everybody sees its time.",
        "الجزء الأخير: جولة من 15 ثانية. تعمل الساعة على الخادم فقط ويرى الجميع وقتها.",
        1,
      ),
      ...script("main.gd"),
      ...round[0],
      ...ending[0],
      say(
        "At the end, the server removes the stars, and looks for the most points. Two can also win together.",
        "في النهاية يحذف الخادم النجوم ويبحث عن أكثر النقاط. يمكن أن يفوز اثنان معًا أيضًا.",
        2,
      ),
      ...ending[1],
      say(
        "Then all get the button Ready again, for the next round.",
        "ثم يحصل الجميع على الزر Ready من جديد للجولة التالية.",
        3,
      ),
      ...ending[2],
      say(
        "Connect the clock, and start it at the beginning of a round. Without time left, no new stars come.",
        "صل الساعة وشغّلها عند بداية الجولة. عند انتهاء الوقت لا تأتي نجوم جديدة.",
        4,
      ),
      ...round.slice(1, 6).flat(),
      say(
        "Play a whole round. This is a small game, but it does everything that a large one needs.",
        "العب جولة كاملة. إنها لعبة صغيرة لكنها تفعل كل ما تحتاجه لعبة كبيرة.",
        5,
      ),
      ...play(
        one("tap", "Ready"),
        two("tap", "Ready"),
        ["wait", 0.3],
        [
          "both",
          ["chase", "Stars", 14, "Players/me"],
          ["chase", "Stars", 14, "Players/me"],
        ],
        ["wait", 3.5],
      ),
    ],
    { files: ["main.gd"] },
  ),
};
