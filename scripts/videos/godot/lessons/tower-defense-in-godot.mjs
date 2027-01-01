// The videos of the course Tower Defense in Godot, by lesson and task.
import * as c from "../../../learning-content/snails.mjs";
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
  ["click", { tab: "2D" }],
  wait(0.4),
];
/** Clicks places in the garden, counted in cells of 60 pixels, or buttons by name. */
const tap = (...places) =>
  places.map((place) => [
    "game",
    "tap",
    Array.isArray(place) ? [place[0] * 60 + 30, place[1] * 60 + 30] : place,
  ]);
/** What must be true in the running game */
const is = (...claims) => claims.map((claim) => ["game", "is", claim]);
const fast = (times) => ["game", "fast", times];
const enter = ["game", "hold", ["Enter"], 0.05];
const play = (...moves) => [
  ...run,
  ...moves.flatMap((move) => (Array.isArray(move[0]) ? move : [move])),
  ["read"],
  ...stop,
];
const open = [
  ["scene", "main.tscn"],
  wait(1),
  ["click", { tab: "2D" }],
  wait(0.6),
  ["click", { item: "Garden" }],
  ["click", { text: "View" }],
  ["menu", "Frame Selection"],
  wait(0.4),
  ["click", { item: "Main" }],
];
/** A new script for the chosen node, if needed with another name than the node */
const attach = (name) => [
  ["click", { tip: "Attach a new or existing script" }, "Attach Script"],
  wait(0.8),
  ...(name ? [["type", name], wait(0.3)] : []),
  // Without a template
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
const lesson = (task, steps, has = {}) => ({
  renderer: c.renderer(),
  place: [480, 300, 960, 540],
  files: c.filesOf(task),
  settings: c.settingsOf(task),
  before: open,
  steps,
  has,
  makes: Object.fromEntries(
    Object.entries(c.projects[task].end).filter(
      ([name, text]) =>
        name.endsWith(".gd") && text !== c.projects[task].start[name],
    ),
  ),
});
const many = (list) => list.flat();
const mode = (name, value, label) => [
  ["click", { item: name }],
  ["unfold", "Process", "process_mode"],
  ...pick("process_mode", value, label),
  wait(0.3),
];
/** Opens the scene of a tower, and chooses what it does. */
const way = (file, name, value) => [
  ["double", { item: file }],
  wait(1),
  ["click", { item: name }],
  wait(0.3),
  ...pick("way", value, "Way"),
  wait(0.3),
  ["key", "Ctrl+S"],
  ["scene", "main.tscn"],
  wait(0.6),
];

const crawl = fresh("1-s1", "snail.gd");
const arrive = keep("1-s2", "snail.gd");
const garden = fresh("1-s2", "main.gd", "func send", "func lose_leaf");
const group = keep("2-s1", "snail.gd");
const look = fresh("2-s1", "tower.gd", "func _process", "func find_target");
const health = keep("2-s2", "snail.gd");
const pebble = fresh("2-s2", "pebble.gd", "func _process");
const shoot = keep("2-s2", "tower.gd");
const place = keep("3-s1", "main.gd");
const reward = keep("3-s2", "snail.gd");
const price = keep("3-s2", "tower.gd");
const pay = keep("3-s2", "main.gd");
const waves = keep("4-s1", "main.gd");
const rounds = keep("4-s2", "main.gd");
const slow = keep("5-s1", "snail.gd");
const water = keep("5-s1", "tower.gd");
const choose = keep("5-s1", "main.gd");
const bees = keep("5-s2", "tower.gd");
const hive = keep("5-s2", "main.gd");
const armor = keep("6-s1", "snail.gd");
const foes = keep("6-s1", "main.gd");
const next = keep("6-s2", "main.gd");
const better = keep("7-s1", "tower.gd");
const mark = keep("7-s1", "main.gd");
const ghost = keep("7-s2", "main.gd");
const speed = keep("8-s1", "main.gd");
const tester = fresh(
  "8-s2",
  "tester.gd",
  "static var",
  "func _process",
  "func can_pay",
);

export default {
  "1-s1": lesson("1-s1", [
    say(
      "A garden, a lettuce, and a way that leads to it. First, Godot has to know this way. Add a Path2D, and call it Path.",
      "حديقة وخسة وطريق يؤدي إليها. أولًا يجب أن يعرف Godot هذا الطريق. أضف Path2D وسمّه Path.",
      1,
    ),
    ...add("Path2D", "Create Path2D"),
    ...rename("Path"),
    say(
      "Choose Add Point, and click the corners of the way, one after the other, up to the lettuce.",
      "اختر Add Point وانقر زوايا الطريق واحدة تلو الأخرى حتى الخسة.",
      2,
    ),
    ["click", { tip: "Add Point" }, "Add Point"],
    ...[
      [-20, 150],
      [210, 150],
      [210, 390],
      [510, 390],
      [510, 210],
      [810, 210],
      [810, 450],
      [900, 450],
    ].map((canvas) => ["click", { canvas }]),
    wait(0.5),
    say(
      "Below Path, add a PathFollow2D with the name Snail. It stands on the path, and follows each turn. Switch Loop off.",
      "تحت Path أضف PathFollow2D باسم Snail. يقف على الطريق ويتبع كل منعطف. أوقف Loop.",
      3,
    ),
    ["click", { item: "Path" }],
    ...add("PathFollow2D", "Create PathFollow2D"),
    ...rename("Snail"),
    ["click", { prop: "loop", child: "CheckBox" }, "Loop"],
    ...add("Sprite2D", "Create Sprite2D"),
    ...rename("Look"),
    ["drag", { item: "snail.svg" }, { prop: "texture" }],
    wait(0.4),
    say(
      "The script of Snail needs only one line that does something: progress is how far it has come, in pixels.",
      "يحتاج سكربت Snail إلى سطر واحد فقط يفعل شيئًا: progress هي المسافة التي قطعها بالبكسل.",
      4,
    ),
    ["click", { item: "Snail" }],
    ...attach(),
    ...many(crawl),
    ...leave,
    say(
      "Run it. The snail finds its way.",
      "شغّل اللعبة. تجد الحلزون طريقها.",
      5,
    ),
    ...play(
      wait(6),
      is("$Path/Snail.position.distance_to(Vector2(210, 390)) < 200"),
    ),
  ]),
  "1-s2": lesson(
    "1-s2",
    [
      say(
        "One snail is not a danger. snail.tscn is ready as a scene of its own, so delete the one in Path.",
        "حلزون واحد ليس خطرًا. المشهد snail.tscn جاهز وحده، لذلك احذف الموجود داخل Path.",
        1,
      ),
      ["click", { item: "Snail" }],
      ["key", "Delete"],
      wait(0.6),
      ["key", "Enter"],
      wait(0.4),
      say(
        "At the end of the way, a snail says that it has arrived, and goes. progress_ratio runs from 0 to 1.",
        "في نهاية الطريق تخبر الحلزون أنها وصلت ثم تختفي. تسير progress_ratio من 0 إلى 1.",
        2,
      ),
      ...script("snail.gd"),
      ...many(arrive),
      ...leave,
      say(
        "Main gets a Timer with the name Clock. It rings every 1.4 seconds, and starts by itself.",
        "يحصل Main على Timer باسم Clock. يرن كل 1.4 ثانية ويبدأ وحده.",
        3,
      ),
      ["click", { item: "Main" }],
      ...add("Timer", "Create Timer"),
      ...rename("Clock"),
      ...number("wait_time", 1.4, 0, "Wait Time"),
      ["click", { prop: "autostart", child: "CheckBox" }, "Autostart"],
      wait(0.3),
      say(
        "The script of Main sends a snail each time, and listens. Whoever arrives eats one of ten leaves.",
        "يرسل سكربت Main حلزونًا كل مرة ويستمع. ومن تصل تأكل ورقة من عشر أوراق.",
        4,
      ),
      ["click", { item: "Main" }],
      ...attach(),
      ...many(garden),
      ...leave,
      say(
        "Run it. Here the game runs four times as fast, so that you can see the leaves get fewer.",
        "شغّل اللعبة. هنا تعمل أسرع أربع مرات لترى الأوراق تقل.",
        5,
      ),
      ...play(fast(4), wait(7.2), is("leaves < 10", "leaves > 0")),
    ],
    { "main.tscn": ["wait_time = 1.4", "autostart = true"] },
  ),
  "2-s1": lesson("2-s1", [
    say(
      "A frog sits in the garden and does nothing. It needs to know which snails there are, so each one joins the group snails.",
      "يجلس ضفدع في الحديقة ولا يفعل شيئًا. يحتاج أن يعرف الحلزونات الموجودة، لذلك تنضم كل واحدة إلى المجموعة snails.",
      1,
    ),
    ...script("snail.gd"),
    ...many(group),
    ...leave,
    say(
      "Give the frog a script, and call it tower.gd, because other towers will use it, too. reach says how far it can see.",
      "أعطِ الضفدع سكربتًا وسمّه tower.gd لأن أبراجًا أخرى ستستعمله أيضًا. وتحدد reach مدى رؤيته.",
      2,
    ),
    ["click", { item: "Frog" }],
    ...attach("tower"),
    ...look[0],
    say(
      "In each picture, it looks for a target, and turns to it.",
      "في كل صورة يبحث عن هدف ويلتفت إليه.",
      3,
    ),
    ...look[1],
    say(
      "Of all snails in reach, it takes the one that has come the farthest. This one is the most dangerous.",
      "من كل الحلزونات في المدى يختار التي قطعت أبعد مسافة. فهي الأخطر.",
      4,
    ),
    ...look[2],
    lineWith(
      end("2-s1", "tower.gd"),
      "if best == null",
      "best = snail",
      "The farthest one",
    ),
    wait(0.8),
    ...leave,
    say("Run it, and watch its eyes.", "شغّل اللعبة وراقب عينيه.", 5),
    ...play(wait(9), is("$Towers/Frog.find_target() != null")),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "Snails get health, and a small bar that shows it. hit takes some away, and at zero, the snail is gone.",
      "تحصل الحلزونات على صحة وشريط صغير يعرضها. تنقص hit منها وعند الصفر تختفي الحلزون.",
      1,
    ),
    ...script("snail.gd"),
    ...many(health),
    ...leave,
    say(
      "Open pebble.tscn, and attach a script. The pebble flies to one snail. If this snail is gone already, the pebble goes, too.",
      "افتح pebble.tscn وأرفق سكربتًا. تطير الحصاة إلى حلزون واحدة. وإن كانت قد اختفت تختفي الحصاة أيضًا.",
      2,
    ),
    ["double", { item: "pebble.tscn" }],
    wait(1),
    ["click", { item: "Pebble" }],
    ...attach(),
    ...many(pebble),
    ...leave,
    ["scene", "main.tscn"],
    wait(0.6),
    say(
      "The frog waits for 0.8 seconds between two shots. shoot makes a pebble, and tells it the target.",
      "ينتظر الضفدع 0.8 ثانية بين رميتين. تصنع shoot حصاة وتخبرها بالهدف.",
      3,
    ),
    ...script("tower.gd"),
    ...many(shoot),
    ...leave,
    say(
      "Run it. Three hits for each snail.",
      "شغّل اللعبة. ثلاث إصابات لكل حلزون.",
      4,
    ),
    ...play(wait(9), is("$Path.get_child_count() < 7")),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "From now on, the player places the frogs. frog.tscn is ready, so delete the old one.",
      "من الآن يضع اللاعب الضفادع. المشهد frog.tscn جاهز، لذلك احذف القديم.",
      1,
    ),
    ["click", { item: "Frog" }],
    ["key", "Delete"],
    wait(0.6),
    ["key", "Enter"],
    wait(0.4),
    say(
      "The garden is a grid with cells of 60 pixels. At the start, all cells of the way are taken.",
      "الحديقة شبكة خلاياها 60 بكسلًا. في البداية كل خلايا الطريق محجوزة.",
      2,
    ),
    ...script("main.gd"),
    ...many(place.slice(0, -1)),
    say(
      "Three small functions know the grid: which cell is here, where is its middle, and is it free?",
      "ثلاث دوال صغيرة تعرف الشبكة: أي خلية هنا، وأين وسطها، وهل هي فارغة؟",
      3,
    ),
    ...place.at(-1),
    lineWith(
      end("3-s1", "main.gd"),
      "func cell_of",
      "not taken.has",
      "The grid",
    ),
    wait(0.6),
    say(
      "A click into a free cell builds a frog there, and the cell is taken.",
      "نقرة في خلية فارغة تبني ضفدعًا هناك فتصبح الخلية محجوزة.",
      4,
    ),
    lineWith(
      end("3-s1", "main.gd"),
      "func _unhandled",
      "add_child(tower)",
      "Click and build",
    ),
    wait(0.8),
    ...leave,
    say(
      "Run it, and place three frogs. On the way, nothing happens.",
      "شغّل اللعبة وضع ثلاثة ضفادع. على الطريق لا يحدث شيء.",
      5,
    ),
    ...play(
      tap([4, 3], [3, 4], [5, 5], [7, 5]),
      wait(5),
      is("$Towers.get_child_count() >= 3", "taken.get(Vector2i(7, 5)) != null"),
    ),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "Free frogs make no decisions. Each tower gets a price, and each snail a reward.",
      "الضفادع المجانية لا تحتاج إلى قرار. يحصل كل برج على سعر وكل حلزون على مكافأة.",
      1,
    ),
    ...script("tower.gd"),
    ...many(price),
    ...leave,
    ...script("snail.gd"),
    ...many(reward),
    ...leave,
    say(
      "The player pays with dew. There are 60 drops at the start, and 5 for each snail.",
      "يدفع اللاعب بالندى. 60 قطرة في البداية و5 لكل حلزون.",
      2,
    ),
    ...script("main.gd"),
    ...many(pay),
    say(
      "build looks at the price first. Not enough dew: nothing happens, and nothing is taken.",
      "تنظر build إلى السعر أولًا. إن لم يكفِ الندى لا يحدث شيء ولا يُؤخذ شيء.",
      3,
    ),
    lineWith(
      end("3-s2", "main.gd"),
      "if dew < tower.price",
      "dew -= tower.price",
      "Pay first",
    ),
    wait(0.8),
    ...leave,
    say(
      "Run it. Two frogs, and then you have to wait for the third one.",
      "شغّل اللعبة. ضفدعان ثم عليك انتظار الثالث.",
      4,
    ),
    ...play(
      tap([4, 3], [4, 5], [5, 5]),
      fast(2),
      wait(6),
      tap([7, 5]),
      wait(2),
      is("$Towers.get_child_count() >= 3", "taken.get(Vector2i(7, 5)) != null"),
    ),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "An endless row is boring. Waves have a beginning, an end, and time to think. Delete the Clock.",
      "الصف الذي لا ينتهي ممل. للموجات بداية ونهاية ووقت للتفكير. احذف Clock.",
      1,
    ),
    ["click", { item: "Clock" }],
    ["key", "Delete"],
    wait(0.6),
    ["key", "Enter"],
    wait(0.4),
    say(
      "Write the waves down as data: how many snails, and the seconds between two of them. So you can change them without touching the rest.",
      "اكتب الموجات كبيانات: كم حلزونًا وكم ثانية بين كل اثنتين. هكذا تغيّرها دون لمس الباقي.",
      2,
    ),
    ...script("main.gd"),
    ...many(waves),
    lineWith(
      end("4-s1", "main.gd"),
      "const WAVES",
      "const WAVES",
      "Three waves",
    ),
    wait(0.6),
    say(
      "await stops this function, and not the game. It sends one, waits, and sends the next. Then it waits until the garden is empty.",
      "توقف await هذه الدالة وليس اللعبة. ترسل واحدة وتنتظر ثم ترسل التالية. ثم تنتظر حتى تخلو الحديقة.",
      3,
    ),
    lineWith(
      end("4-s1", "main.gd"),
      "func start_wave",
      "start_wave()",
      "One wave",
    ),
    wait(1),
    ...leave,
    say(
      "Run it, here three times as fast. After the sixth snail there is a break, and then come ten.",
      "شغّل اللعبة، هنا أسرع ثلاث مرات. بعد الحلزون السادس استراحة ثم تأتي عشر.",
      4,
    ),
    ...play(tap([9, 5], [7, 5]), fast(3), wait(10), is("wave == 2")),
  ]),
  "4-s2": lesson(
    "4-s2",
    [
      say(
        "The player decides when it begins. In Screen, the button Start and the text End are ready. At the end, the garden should stand still.",
        "اللاعب يقرر متى تبدأ. الزر Start والنص End جاهزان. وفي النهاية يجب أن تتوقف الحديقة.",
        1,
      ),
      say(
        "So Main goes on during a pause, with Process Mode Always. Path and Towers are Pausable.",
        "لذلك يعمل Main أثناء التوقف بقيمة Always في Process Mode. أما Path وTowers فقيمتهما Pausable.",
        2,
      ),
      ...mode("Main", "Always", "Process Mode"),
      ...mode("Path", "Pausable"),
      ...mode("Towers", "Pausable"),
      say(
        "Start begins one wave, and is locked until the last snail is gone. Then there is dew, and the button is free again.",
        "يبدأ Start موجة واحدة ويبقى مقفلًا حتى تختفي آخر حلزون. ثم يأتي الندى ويتحرر الزر.",
        3,
      ),
      ...script("main.gd"),
      ...many(rounds),
      say(
        "There are two ways to the end: no leaves, or no more waves. Both use the same function.",
        "هناك طريقان إلى النهاية: لا أوراق أو لا موجات أخرى. وكلاهما يستعمل الدالة نفسها.",
        4,
      ),
      lineWith(
        end("4-s2", "main.gd"),
        "func finish",
        "paused = true",
        "The end",
      ),
      wait(0.8),
      ...leave,
      say(
        "Run it, here faster. Without any frog, the lettuce is soon gone. Enter begins anew.",
        "شغّل اللعبة، هنا أسرع. من دون ضفدع تختفي الخسة قريبًا. ويبدأ Enter من جديد.",
        5,
      ),
      ...play(
        tap("Start"),
        fast(8),
        wait(5),
        tap("Start"),
        wait(7),
        is("$End.visible"),
        enter,
        wait(1),
        is("wave == 0", "leaves == 10"),
      ),
    ],
    { "main.tscn": ["process_mode = 3", "process_mode = 1"] },
  ),
  "5-s1": lesson(
    "5-s1",
    [
      say(
        "Water does not hurt snails, but it makes them slow. The snail counts the seconds itself, and gets blue.",
        "الماء لا يؤذي الحلزونات لكنه يبطئها. تعد الحلزون الثواني بنفسها وتصبح زرقاء.",
        1,
      ),
      ...script("snail.gd"),
      ...many(slow),
      ...leave,
      say(
        "One script for all towers: way says what a tower does. near finds all snails in its reach, and a ring shows the water.",
        "سكربت واحد لكل الأبراج: تحدد way ما يفعله البرج. تجد near كل الحلزونات في المدى وتعرض حلقة الماء.",
        2,
      ),
      ...script("tower.gd"),
      ...many(water),
      ...leave,
      say(
        "In sprinkler.tscn, set Way to water. It has a price, a reach and a pause of its own.",
        "في sprinkler.tscn اضبط Way على water. له سعر ومدى وتوقف خاص به.",
        3,
      ),
      ...way("sprinkler.tscn", "Sprinkler", "water"),
      say(
        "In main.gd, a dictionary knows the towers, and two buttons choose one of them.",
        "في main.gd يعرف Dictionary الأبراج ويختار زران واحدًا منها.",
        4,
      ),
      ...script("main.gd"),
      ...many(choose),
      ...leave,
      say(
        "Run it. Water alone does nothing, but a frog beside it has twice the time.",
        "شغّل اللعبة. الماء وحده لا يفيد، لكن الضفدع بجانبه يحصل على ضعف الوقت.",
        5,
      ),
      ...play(
        tap("Sprinkler", [4, 4], "Start"),
        fast(2),
        wait(6),
        is(
          "$Towers.get_child(0).way == 'water'",
          "$Towers.get_child(0).ring > 0.0 or $Towers.get_child(0).waiting < 1.0",
        ),
      ),
    ],
    { "sprinkler.tscn": ['way = "water"'] },
  ),
  "5-s2": lesson(
    "5-s2",
    [
      say(
        "Bees sting everybody near the hive at the same time. This is made for crowds.",
        "يلسع النحل كل من يقترب من الخلية في الوقت نفسه. هذا مناسب للحشود.",
        1,
      ),
      ...script("tower.gd"),
      ...many(bees),
      ...leave,
      say(
        "In hive.tscn, set Way to bees. Its reach is short, so the place matters.",
        "في hive.tscn اضبط Way على bees. مداها قصير لذلك المكان مهم.",
        2,
      ),
      ...way("hive.tscn", "Hive", "bees"),
      say(
        "In main.gd, add it to the dictionary, and connect its button. Two lines for a whole new tower.",
        "في main.gd أضفها إلى Dictionary واربط زرها. سطران لبرج جديد كامل.",
        3,
      ),
      ...script("main.gd"),
      ...many(hive),
      ...leave,
      say(
        "Run it, and put the hive into a bend. Snails stay near it longer there.",
        "شغّل اللعبة وضع الخلية عند منعطف. تبقى الحلزونات قربها أطول.",
        4,
      ),
      ...play(tap("Hive", [4, 5], "Start"), fast(2), wait(8), is("dew > 10")),
    ],
    { "hive.tscn": ['way = "bees"'] },
  ),
  "6-s1": lesson(
    "6-s1",
    [
      say(
        "Ants are fast and weak, and beetles slow and strong. Both are copies of the snail with other numbers.",
        "النمل سريع وضعيف والخنافس بطيئة وقوية. كلاهما نسخة من الحلزون بأرقام أخرى.",
        1,
      ),
      ["double", { item: "ant.tscn" }],
      wait(1),
      ["click", { item: "Ant" }],
      wait(1),
      ["double", { item: "beetle.tscn" }],
      wait(1),
      ["click", { item: "Beetle" }],
      wait(1),
      say(
        "Armor takes something off each hit, but at least 1 always gets through. In beetle.tscn, set it to 1.",
        "تنقص Armor شيئًا من كل إصابة لكن 1 على الأقل يمر دائمًا. في beetle.tscn اضبطها على 1.",
        2,
      ),
      ...script("snail.gd"),
      ...many(armor),
      ...leave,
      ["scene", "beetle.tscn"],
      wait(0.8),
      ["click", { item: "Beetle" }],
      wait(0.4),
      ...number("armor", 1, 0, "Armor"),
      ["key", "Ctrl+S"],
      ["scene", "main.tscn"],
      wait(0.6),
      say(
        "Now a wave is a list of groups: who comes, how many, and how close. Five waves, each with a new question.",
        "الآن الموجة قائمة مجموعات: من يأتي وكم عددهم وكم يتقاربون. خمس موجات لكل منها سؤال جديد.",
        3,
      ),
      ...script("main.gd"),
      ...many(foes),
      lineWith(end("6-s1", "main.gd"), "const WAVES", "]", "Five waves"),
      wait(0.8),
      ...leave,
      say(
        "Run it, here four times as fast. In the second wave, ants overtake the snails.",
        "شغّل اللعبة، هنا أسرع أربع مرات. في الموجة الثانية يسبق النمل الحلزونات.",
        4,
      ),
      ...play(
        tap([9, 5], [7, 5], "Start"),
        fast(4),
        wait(7.5),
        tap([9, 4], "Start"),
        wait(6),
        is("wave == 2"),
      ),
    ],
    { "beetle.tscn": ["armor = 1"] },
  ),
  "6-s2": lesson("6-s2", [
    say(
      "Nobody can plan for a surprise. The button Start should tell who comes next.",
      "لا أحد يستطيع التخطيط لمفاجأة. يجب أن يخبر الزر Start من سيأتي.",
      1,
    ),
    ...script("main.gd"),
    ...many(next),
    say(
      "next_wave reads the same list that sends the animals. So the text is always right, also when you change a wave.",
      "تقرأ next_wave القائمة نفسها التي ترسل الحيوانات. هكذا يكون النص صحيحًا دائمًا حتى لو غيّرت موجة.",
      2,
    ),
    lineWith(
      end("6-s2", "main.gd"),
      "func next_wave",
      'return "Start',
      "Read the wave",
    ),
    wait(1),
    ...leave,
    say(
      "Run it, and read the button before each wave.",
      "شغّل اللعبة واقرأ الزر قبل كل موجة.",
      3,
    ),
    ...play(
      wait(1),
      tap([9, 5], [7, 5], "Start"),
      fast(6),
      wait(6),
      ["game", "point", "Start"],
      wait(1),
    ),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "Build something new, or make something better? This question is the heart of every tower defense game.",
      "بناء شيء جديد أم تحسين الموجود؟ هذا السؤال هو قلب كل لعبة دفاع أبراج.",
      1,
    ),
    ...script("tower.gd"),
    ...many(better),
    ...leave,
    say(
      "A click on a tower marks it. Two buttons appear, with the prices on them.",
      "نقرة على برج تحدده. يظهر زران عليهما الأسعار.",
      2,
    ),
    ...script("main.gd"),
    ...many(mark),
    say(
      "Each level costs more than the one before. Selling gives half of it back, so a mistake is expensive, but not the end.",
      "كل مستوى يكلف أكثر من سابقه. والبيع يعيد النصف، فالخطأ مكلف لكنه ليس النهاية.",
      3,
    ),
    lineWith(end("7-s1", "main.gd"), "func cost", "/ 2", "Prices"),
    wait(1),
    ...leave,
    say(
      "Run it. Improve one frog, and sell another one.",
      "شغّل اللعبة. حسّن ضفدعًا وبِع آخر.",
      4,
    ),
    ...play(
      tap([9, 5], [7, 5], "Start"),
      fast(4),
      wait(7),
      fast(1),
      tap([9, 5]),
      wait(0.8),
      tap("Improve"),
      wait(0.8),
      tap([7, 5]),
      wait(0.6),
      tap("Sell"),
      wait(1),
      is("not taken.has(Vector2i(7, 5))", "$Towers.get_child(0).level == 2"),
    ),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Before players pay, they want to see what they get. Ghost is a pale picture that follows the mouse.",
      "قبل أن يدفع اللاعبون يريدون رؤية ما سيحصلون عليه. Ghost صورة باهتة تتبع الفأرة.",
      1,
    ),
    ["click", { item: "Ghost" }],
    wait(0.8),
    ...script("main.gd"),
    ...many(ghost),
    say(
      "It jumps from cell to cell, and hides where nobody can build. So it answers a question before it is asked.",
      "تقفز من خلية إلى خلية وتختفي حيث لا يمكن البناء. هكذا تجيب عن السؤال قبل أن يُطرح.",
      2,
    ),
    lineWith(
      end("7-s2", "main.gd"),
      "func show_ghost",
      "Ghost.position",
      "The pale picture",
    ),
    wait(0.8),
    say(
      "And _draw shows the reach of the marked tower as a circle.",
      "وتعرض _draw مدى البرج المحدد كدائرة.",
      3,
    ),
    lineWith(end("7-s2", "main.gd"), "func _draw", "draw_arc", "The reach"),
    wait(0.8),
    ...leave,
    say(
      "Run it, and move over the garden.",
      "شغّل اللعبة وتحرك فوق الحديقة.",
      4,
    ),
    ...play(
      ["game", "point", [330, 210]],
      ["game", "point", [210, 270]],
      ["game", "point", [690, 330]],
      is("$Ghost.visible", "$Ghost.position == Vector2(690, 330)"),
      tap("Hive"),
      ["game", "point", [630, 330]],
      tap("Frog", [9, 5]),
      wait(0.3),
      tap([9, 5]),
      wait(1.5),
      is("marked != null"),
    ),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "When the plan stands, waiting is boring. The button Fast is a toggle: it stays pressed.",
      "عندما تجهز الخطة يصبح الانتظار مملًا. الزر Fast مفتاح: يبقى مضغوطًا.",
      1,
    ),
    ["click", { item: "Fast" }],
    wait(1),
    say(
      "Engine.time_scale makes the whole game faster, because every movement counts with delta.",
      "تجعل Engine.time_scale اللعبة كلها أسرع لأن كل حركة تحسب مع delta.",
      2,
    ),
    ...script("main.gd"),
    ...speed[0],
    say(
      "A new round has to begin with the usual speed. time_scale belongs to the program, and not to the scene.",
      "يجب أن تبدأ الجولة الجديدة بالسرعة المعتادة. تنتمي time_scale إلى البرنامج وليس إلى المشهد.",
      3,
    ),
    ...many(speed.slice(1)),
    ...leave,
    say("Run it, and press Fast.", "شغّل اللعبة واضغط Fast.", 4),
    ...play(
      tap([9, 5], [7, 5], "Start"),
      wait(3),
      tap("Fast"),
      wait(5),
      is("$Fast.button_pressed"),
    ),
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "Is the game fair? You have played it a hundred times, and cannot know any more. So let a program play. Add a Node with the name Tester.",
      "هل اللعبة عادلة؟ لعبتها مئة مرة ولم تعد تعرف. لذلك دع برنامجًا يلعب. أضف Node باسم Tester.",
      1,
    ),
    ...add("Node", "Create Node"),
    ...rename("Tester"),
    ...attach(),

    ...tester[0].slice(0, 1),
    ["quick", tester[0][1][1]],
    say(
      "Three plans: frogs at the start, frogs in the middle, and a mixed team. Each word is a tower, and its cell.",
      "ثلاث خطط: ضفادع في البداية وضفادع في الوسط وفريق مختلط. كل كلمة برج وخليته.",
      2,
    ),
    ...tester[1],
    say(
      "It builds as soon as there is enough dew, starts each wave, and prints the result at the end.",
      "يبني حالما يكفي الندى ويبدأ كل موجة ويطبع النتيجة في النهاية.",
      3,
    ),
    ...tester[2],
    ...tester[3],
    ...leave,
    say(
      "Switch Active on, and run it. All plans win, but the mixed team keeps the most leaves. So thinking pays off.",
      "فعّل Active وشغّل اللعبة. كل الخطط تفوز لكن الفريق المختلط يحفظ أكثر الأوراق. إذن التفكير مفيد.",
      4,
    ),
    ["click", { item: "Tester" }],
    wait(0.4),
    ["click", { prop: "active", child: "CheckBox" }, "Active"],
    wait(0.3),
    ...play(["output", "Results"], wait(36), is("$Tester.turn == 3")),
    wait(3.5),
  ]),
};
