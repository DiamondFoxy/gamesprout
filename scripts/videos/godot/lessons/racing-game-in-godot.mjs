// The videos of the course Racing Game in Godot, by lesson and task.
import * as c from "../../../learning-content/race.mjs";
import {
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
const race = (seconds, key) => ["game", "race", seconds, ...(key ? [key] : [])];
const hold = (keys, seconds) => ["game", "hold", keys, seconds];
/** What must be true in the running game */
const is = (...claims) => claims.map((claim) => ["game", "is", claim]);
const play = (...moves) => [
  ...run,
  ...moves.flatMap((move) => (Array.isArray(move[0]) ? move : [move])),
  ["read"],
  ...stop,
];
const open = [
  ["scene", "main.tscn"],
  wait(1),
  ["click", { tab: "3D" }],
  wait(0.6),
  ["click", { item: "Camera" }],
  wait(0.5),
  ["click", { text: "Preview", cls: "CheckBox" }],
  wait(0.5),
];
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
const part = (task, name, first, last, label) =>
  lineWith(end(task, name), first, last, label);
const wheel = (name, prop, label) => [
  ["click", { item: name }],
  wait(0.3),
  ["unfold", "VehicleBody3D Motion", prop],
  ["click", { prop, child: "CheckBox" }, ...(label ? [label] : [])],
  wait(0.2),
];
/** Copies the car of the player: a name, a place and a color. */
const rival = (name, x, z, hex) => [
  ["click", { item: "Car", under: "Cars" }],
  ["key", "Ctrl+D"],
  wait(0.6),
  ...rename(name),
  ["click", { prop: "human", child: "CheckBox" }, "Human"],
  ...color("paint", hex, "Paint"),
  ["unfold", "Transform", "position"],
  ...number("position", x, 0, "Position"),
  ...number("position", z, 2),
];

const drive = fresh("1-s1", "car.gd", "func _physics", "func drive");
const follow = fresh("1-s2", "camera.gd", "func _physics");
const grass = keep("2-s2", "car.gd");
const lapCar = keep("3-s1", "car.gd");
const gates = fresh(
  "3-s1",
  "race.gd",
  "@onready var road",
  "func _physics",
  "func look_for",
);
const clock = keep("3-s2", "race.gd");
const goCar = keep("4-s1", "car.gd");
const go = keep("4-s1", "race.gd");
const rescue = keep("4-s2", "car.gd");
const robot = keep("5-s1", "car.gd");
const cars = keep("5-s1", "race.gd");
const mood = keep("5-s2", "car.gd");
const place = keep("6-s1", "race.gd");
const map = fresh("6-s2", "map.gd", "func _process", "func _draw");
const slide = keep("7-s1", "car.gd");
const pad = fresh("7-s2", "pad.gd");
const turbo = keep("7-s2", "car.gd");
const ghost = keep("8-s1", "race.gd");
const finish = keep("8-s2", "race.gd");

export default {
  "1-s1": lesson(
    "1-s1",
    [
      say(
        "A red car on a meadow. Open car.tscn. It is a VehicleBody3D with four wheels, and each wheel has a spring of its own.",
        "سيارة حمراء على مرج. افتح car.tscn. إنها VehicleBody3D بأربع عجلات ولكل عجلة نابضها.",
        1,
      ),
      wait(1),
      ["double", { item: "car.tscn" }],
      wait(1),
      ["click", { item: "Car" }],
      wait(0.5),
      say(
        "The two wheels in front steer. Switch on Use as Steering for both.",
        "العجلتان الأماميتان توجهان. فعّل Use as Steering لكلتيهما.",
        2,
      ),
      ...wheel("FrontLeft", "use_as_steering", "Use as Steering"),
      ...wheel("FrontRight", "use_as_steering"),
      say(
        "The two at the back push. They get Use as Traction.",
        "والخلفيتان تدفعان. لهما Use as Traction.",
        3,
      ),
      ...wheel("BackLeft", "use_as_traction", "Use as Traction"),
      ...wheel("BackRight", "use_as_traction"),
      say(
        "Now the script car.gd. The arrow keys give two numbers: turn and gas.",
        "الآن السكربت car.gd. تعطي مفاتيح الأسهم رقمين: turn وgas.",
        4,
      ),
      ["click", { item: "Car" }],
      ...attach(),
      ...drive[0],
      ...drive[1],
      say(
        "drive moves the wheels softly, steers less when it is fast, and brakes when nobody gives gas. Godot does the rest.",
        "تحرك drive العجلات بنعومة وتوجه أقل عند السرعة وتفرمل عندما لا يضغط أحد. ويتكفل Godot بالباقي.",
        5,
      ),
      ...drive[2],
      ...leave,
      ["scene", "main.tscn"],
      wait(0.6),
      say(
        "Run the game, and drive. The body leans in the curves, because the springs are real.",
        "شغّل اللعبة وقُد. يميل الهيكل في المنعطفات لأن النوابض حقيقية.",
        6,
      ),
      ...play(
        hold(["Up"], 1),
        hold(["Up", "Left"], 1.4),
        hold(["Up", "Right"], 1),
        hold(["Down"], 0.6),
        is("$Cars/Car.global_position.distance_to(Vector3(0, 0, 32)) > 5.0"),
      ),
    ],
    { "car.tscn": ["use_as_steering = true", "use_as_traction = true"] },
  ),
  "1-s2": lesson("1-s2", [
    say(
      "The car drives out of the picture. The camera should follow, but not stiffly. Select Camera, and attach a script.",
      "تخرج السيارة من الصورة. يجب أن تتبعها الكاميرا ولكن دون جمود. حدد Camera وأرفق سكربتًا.",
      1,
    ),
    ["click", { item: "Camera" }],
    ...attach(),
    ...follow[0],
    say(
      "Its place is 7 meters behind the car, and 3 above. lerp goes a part of the way each time. So the camera is a little late, and you can feel the speed.",
      "مكانها خلف السيارة بسبعة أمتار وفوقها بثلاثة. تقطع lerp جزءًا من الطريق كل مرة، فتتأخر الكاميرا قليلًا وتشعر بالسرعة.",
      2,
    ),
    ...follow[1],
    part("1-s2", "camera.gd", "var place", "lerp", "Behind, and a little late"),
    wait(0.8),
    say(
      "And the faster the car, the wider the view. This small line does more than a faster motor.",
      "وكلما زادت السرعة اتسع المشهد. هذا السطر الصغير يفعل أكثر من محرك أسرع.",
      3,
    ),
    part("1-s2", "camera.gd", "fov =", "fov =", "Wider when fast"),
    wait(0.8),
    ...leave,
    say("Run the game.", "شغّل اللعبة.", 4),
    ...play(
      hold(["Up"], 2.2),
      hold(["Up", "Left"], 1.2),
      hold(["Up"], 1.2),
      is(
        "$Camera.global_position.distance_to($Cars/Car.global_position) < 14.0",
      ),
    ),
  ]),
  "2-s1": lesson(
    "2-s1",
    [
      say(
        "Road is a Path3D. Its curve already leads around the lake, but nobody can see it.",
        "العقدة Road هي Path3D. يلتف منحناها حول البحيرة لكن لا يراه أحد.",
        1,
      ),
      ["click", { item: "Road" }],
      wait(1.2),
      say(
        "Shape below it is a CSGPolygon3D: a flat rectangle, 8 meters wide. Set its Mode to Path, and choose Road as Path Node.",
        "تحتها Shape وهي CSGPolygon3D: مستطيل مسطح عرضه 8 أمتار. اضبط Mode على Path واختر Road في Path Node.",
        2,
      ),
      ["click", { item: "Shape", under: "Road" }],
      wait(0.4),
      ...pick("mode", "Path", "Mode"),
      wait(0.5),
      ["click", { prop: "path_node", child: "Button" }, "Path Node"],
      wait(0.8),
      ["click", { item: "Road" }, "Road"],
      wait(0.3),
      ["click", { text: "OK", cls: "Button" }],
      wait(0.6),
      say(
        "The rectangle is pulled along the curve. Path Joined closes the circle, and PathFollow lets it lie flat on the ground.",
        "يُسحب المستطيل على طول المنحنى. تغلق Path Joined الدائرة وتبقيه PathFollow مسطحًا على الأرض.",
        3,
      ),
      ["click", { prop: "path_joined", child: "CheckBox" }, "Path Joined"],
      ...pick("path_rotation", "PathFollow", "Path Rotation"),
      wait(0.6),
      say(
        "Run the game, and drive one curve. To change the road, you only have to pull points.",
        "شغّل اللعبة وقُد منعطفًا. لتغيير الطريق يكفي أن تسحب النقاط.",
        4,
      ),
      ...play(race(9), is("$Road/Shape.get_meshes().size() > 0")),
    ],
    { "main.tscn": ["mode = 2", "path_joined = true"] },
  ),
  "2-s2": lesson("2-s2", [
    say(
      "Whoever drives across the meadow is as fast as on the road. Then nobody needs the road. Open car.gd.",
      "من يقود عبر المرج يبلغ سرعة الطريق نفسها. عندها لا حاجة إلى الطريق. افتح car.gd.",
      1,
    ),
    ...script("car.gd"),
    ...grass[0],
    say(
      "On grass, the top speed is less than half. The brake does the rest, because we are above it then.",
      "على العشب تكون السرعة القصوى أقل من النصف. وتتكفل الفرامل بالباقي لأننا نتجاوزها.",
      2,
    ),
    ...many(grass.slice(1)),
    say(
      "get_closest_point asks the curve for the nearest place on it. More than 4 meters away is grass.",
      "تسأل get_closest_point المنحنى عن أقرب مكان عليه. والأبعد من 4 أمتار عشب.",
      3,
    ),
    part("2-s2", "car.gd", "func off_road", "> 4.0", "On the road?"),
    wait(1),
    ...leave,
    say(
      "Run the game. First on the road, and then across the meadow.",
      "شغّل اللعبة. أولًا على الطريق ثم عبر المرج.",
      4,
    ),
    ...play(
      race(4),
      hold(["Up", "Left"], 1.2),
      hold(["Up"], 1.5),
      is("$Cars/Car.off_road()"),
    ),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "A race needs laps. But whoever turns around at the line must not get one. So the road is cut into six parts, and they count only in order.",
      "يحتاج السباق إلى لفات. لكن من يستدير عند الخط يجب ألا يحصل على لفة. لذلك نقسم الطريق إلى ستة أجزاء تُحسب بالترتيب فقط.",
      1,
    ),
    ...script("car.gd"),
    ...many(lapCar),
    ...leave,
    say(
      "Attach a script to Main, and call it race.gd. It knows the road, and all cars.",
      "أرفق سكربتًا بـ Main وسمّه race.gd. يعرف الطريق وكل السيارات.",
      2,
    ),
    ["click", { item: "Main" }],
    ...attach("race"),
    ...gates[0],
    ...gates[1],
    ...gates[2],
    say(
      "way is between 0 and 1. Times six, it says in which part the car is. Only the next part counts.",
      "تقع way بين 0 و1. وبضربها في ستة نعرف الجزء الذي فيه السيارة. والجزء التالي فقط يُحسب.",
      3,
    ),
    ...gates[3],
    part("3-s1", "race.gd", "if int(way", "car.gate += 1", "Only the next one"),
    wait(0.8),
    ...leave,
    say("Run the game, and drive a whole lap.", "شغّل اللعبة وقُد لفة كاملة.", 4),
    ...play(race(16.5), is("$Cars/Car.lap == 1")),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "Now the clock. time grows in each step, and begins anew with each lap.",
      "الآن الساعة. تزداد time في كل خطوة وتبدأ من جديد مع كل لفة.",
      1,
    ),
    ...script("race.gd"),
    ...many(clock),
    say(
      "The best lap is written into a file. So tomorrow, there is still somebody to beat: yourself.",
      "تُكتب أفضل لفة في ملف. هكذا يبقى غدًا من تتغلب عليه: نفسك.",
      2,
    ),
    part("3-s2", "race.gd", "func finish_lap", "Best.text", "A new best lap"),
    wait(1),
    say(
      "At the start, the game looks whether there is such a file already.",
      "عند البداية تبحث اللعبة هل يوجد مثل هذا الملف.",
      3,
    ),
    part("3-s2", "race.gd", "if FileAccess", "Best.text", "From the last time"),
    wait(0.8),
    ...leave,
    say(
      "Run the game, and drive a lap. Your best time appears at the top left.",
      "شغّل اللعبة وقُد لفة. يظهر أفضل زمن لك أعلى اليسار.",
      4,
    ),
    ...play(race(17), is("best > 5.0", "best < 20.0")),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "Three, two, one: these seconds make a race exciting. Until then, all cars stand on the brake.",
      "ثلاثة، اثنان، واحد: هذه الثواني تجعل السباق مثيرًا. وحتى ذلك الحين تقف كل السيارات على الفرامل.",
      1,
    ),
    ...script("car.gd"),
    ...many(goCar),
    ...leave,
    say(
      "In race.gd, count_down shows four words, one second each. With Go, it lets everybody start at the same moment.",
      "في race.gd تعرض count_down أربع كلمات لكل منها ثانية. ومع Go ينطلق الجميع في اللحظة نفسها.",
      2,
    ),
    ...script("race.gd"),
    ...many(go),
    part(
      "4-s1",
      "race.gd",
      "func count_down",
      "ready_to_go = true",
      "Everybody at once",
    ),
    wait(1),
    ...leave,
    say(
      "Run the game, and keep the key pressed. Nobody can start too early.",
      "شغّل اللعبة وأبقِ المفتاح مضغوطًا. لا أحد يستطيع الانطلاق مبكرًا.",
      3,
    ),
    ...play(race(8), is("running", "$Cars/Car.ready_to_go")),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "Every car ends on its roof some day, or at a tree. Then the race must not be over.",
      "كل سيارة تنقلب يومًا ما أو تصطدم بشجرة. يجب ألا ينتهي السباق عندها.",
      1,
    ),
    ...script("car.gd"),
    ...many(rescue),
    say(
      "global_basis.y is the direction that is up for the car. If it points to the side, the car lies.",
      "global_basis.y هو الاتجاه الأعلى بالنسبة إلى السيارة. إن أشار إلى الجانب فالسيارة مقلوبة.",
      2,
    ),
    part(
      "4-s2",
      "car.gd",
      "func look_for_trouble",
      "back_to_road",
      "Is something wrong?",
    ),
    wait(1),
    say(
      "back_to_road takes the nearest place of the road, and looks at a point 2 meters ahead. Without speed, it is a fair restart.",
      "تأخذ back_to_road أقرب مكان على الطريق وتنظر إلى نقطة أمامه بمترين. ومن دون سرعة تكون عودة عادلة.",
      3,
    ),
    part("4-s2", "car.gd", "func back_to_road", "look_at", "Back to the road"),
    wait(0.8),
    ...leave,
    say(
      "Run the game, drive into the meadow, and press R.",
      "شغّل اللعبة وقُد إلى المرج واضغط R.",
      4,
    ),
    ...play(
      race(7),
      hold(["Up", "Right"], 1.6),
      hold(["Up"], 0.8),
      hold(["R"], 0.1),
      wait(1.2),
      is("not $Cars/Car.off_road()"),
      race(2),
    ),
  ]),
  "5-s1": lesson(
    "5-s1",
    [
      say(
        "Alone, it is only a drive. The computer gets the same car, with the same rules. It only has to press the keys itself.",
        "وحدك هي مجرد جولة. يحصل الكمبيوتر على السيارة نفسها بالقواعد نفسها. عليه فقط أن يضغط المفاتيح بنفسه.",
        1,
      ),
      ...script("car.gd"),
      ...many(robot),
      say(
        "It looks at a point of the road that lies ahead. Is this point on the left, it steers to the left. In tight curves, it gives less gas.",
        "ينظر إلى نقطة من الطريق أمامه. إن كانت إلى اليسار يوجه يسارًا. وفي المنعطفات الضيقة يخفف السرعة.",
        2,
      ),
      part(
        "5-s1",
        "car.gd",
        "func ask_computer",
        "return Vector2(side",
        "Look ahead",
      ),
      wait(1.2),
      ...leave,
      say(
        "In race.gd, all children of Cars take part now.",
        "في race.gd يشارك الآن كل أبناء Cars.",
        3,
      ),
      ...script("race.gd"),
      ...many(cars),
      ...leave,
      say(
        "Copy your car two times with Ctrl and D: a blue and a yellow one, a little behind, with Human switched off.",
        "انسخ سيارتك مرتين بالضغط على Ctrl وD: زرقاء وصفراء خلفك قليلًا مع إيقاف Human.",
        4,
      ),
      ...rival("Blue", -4, 28.2, "336bd1"),
      ...rival("Yellow", -8, 31.8, "f2bf26"),
      say("Run the game. Now it is a race.", "شغّل اللعبة. الآن هو سباق.", 5),
      ...play(
        race(13),
        is("$Cars.get_child_count() == 3", "$Cars/Blue.gate > 1"),
      ),
    ],
    { "main.tscn": ['name="Blue"', 'name="Yellow"', "human = false"] },
  ),
  "5-s2": lesson(
    "5-s2",
    [
      say(
        "Both drive the same line with the same gas, and push each other. They need two differences: how well they drive, and where.",
        "تسيران على الخط نفسه وبالقوة نفسها وتتدافعان. تحتاجان إلى فرقين: جودة القيادة ومكانها.",
        1,
      ),
      ...script("car.gd"),
      ...many(mood),
      say(
        "skill multiplies the gas. And lane moves the goal to the side of the road.",
        "تضرب skill القوة. وتنقل lane الهدف إلى جانب الطريق.",
        2,
      ),
      part("5-s2", "car.gd", "goal += ", "gas * skill", "Skill and lane"),
      wait(0.8),
      ...leave,
      say(
        "Blue is better, and drives on the left. Yellow is a little slower, and keeps to the right.",
        "الزرقاء أفضل وتسير يسارًا. والصفراء أبطأ قليلًا وتلتزم اليمين.",
        3,
      ),
      ["click", { item: "Blue" }],
      wait(0.4),
      ...number("skill", 0.9, 0, "Skill"),
      ...number("lane", -1.8, 0, "Lane"),
      ["click", { item: "Yellow" }],
      wait(0.4),
      ...number("skill", 0.8),
      ...number("lane", 1.8),
      say(
        "Run the game. You can overtake now, because there is room.",
        "شغّل اللعبة. يمكنك التجاوز الآن لأن هناك مساحة.",
        4,
      ),
      ...play(
        race(14),
        is("$Cars/Blue.lane != $Cars/Yellow.lane", "$Cars/Blue.gate > 1"),
      ),
    ],
    {
      "main.tscn": ["skill = 0.9", "lane = -1.8", "skill = 0.8", "lane = 1.8"],
    },
  ),
  "6-s1": lesson("6-s1", [
    say(
      "Which place am I? For this, each car needs one number: how far it has come in the whole race.",
      "ما مركزي؟ لهذا تحتاج كل سيارة إلى رقم واحد: المسافة التي قطعتها في السباق كله.",
      1,
    ),
    ...script("race.gd"),
    ...many(place),
    say(
      "Whole laps, plus the way in this lap. Just before the line, the last part has counted already, so one length is taken off.",
      "اللفات الكاملة زائد المسافة في هذه اللفة. قبل الخط مباشرة يكون الجزء الأخير قد حُسب، لذلك نطرح طولًا واحدًا.",
      2,
    ),
    part("6-s1", "race.gd", "func way_of", "return car.lap", "How far?"),
    wait(1),
    say(
      "Then it is easy: count the cars that have come farther, and add 1.",
      "بعدها الأمر سهل: عُدّ السيارات التي قطعت أكثر وأضف 1.",
      3,
    ),
    part("6-s1", "race.gd", "func place_of", "return 1", "My place"),
    wait(0.8),
    ...leave,
    say(
      "Run the game, and look at the place at the bottom right.",
      "شغّل اللعبة وانظر إلى المركز أسفل اليمين.",
      4,
    ),
    ...play(race(13), is("place_of(player) >= 1", "place_of(player) <= 3")),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "Where is Blue? A map tells it at a glance. Map is an empty Control in Screen. Attach a script to it.",
      "أين الزرقاء؟ الخريطة تخبرك بنظرة. Map عنصر Control فارغ داخل Screen. أرفق به سكربتًا.",
      1,
    ),
    ["click", { item: "Map" }],
    ...attach(),
    ...map[0],
    say(
      "on_map makes a place on the screen out of a place in the world. From above, x stays x, and z becomes y.",
      "تحول on_map مكانًا في العالم إلى مكان على الشاشة. من الأعلى تبقى x كما هي وتصبح z هي y.",
      2,
    ),
    ...map[1],
    say(
      "The same curve that has made the road draws the line. And each car is a dot in its own color.",
      "المنحنى نفسه الذي صنع الطريق يرسم الخط. وكل سيارة نقطة بلونها.",
      3,
    ),
    ...map[2],
    wait(0.5),
    ...leave,
    say("Run the game.", "شغّل اللعبة.", 4),
    ...play(race(12), is("$Screen/Map.cars.size() == 3")),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "Sliding through a curve is the best feeling in a racing game. It needs only one thing: less grip at the back.",
      "الانزلاق في المنعطف أجمل شعور في ألعاب السباق. يحتاج إلى شيء واحد: تماسك أقل في الخلف.",
      1,
    ),
    ...script("car.gd"),
    ...many(slide),
    say(
      "With Space, the friction of both back wheels falls from 3 to 1.7. And the smoke shows that it works.",
      "مع Space ينخفض احتكاك العجلتين الخلفيتين من 3 إلى 1.7. ويُظهر الدخان أنه يعمل.",
      2,
    ),
    part(
      "7-s1",
      "car.gd",
      "func slide",
      "Smoke.emitting",
      "Less grip, and smoke",
    ),
    wait(1),
    ...leave,
    say(
      "Run the game, and hold Space in the curves.",
      "شغّل اللعبة واضغط Space في المنعطفات.",
      3,
    ),
    ...play(
      race(25, "Space"),
      is("$Cars/Car.global_basis.y.y > 0.5", "$Cars/Car.lap >= 1"),
    ),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Two bright pads lie on the road. Open pad.tscn, and attach a script. Whoever drives over it gets 1.2 seconds of turbo.",
      "لوحتان مضيئتان على الطريق. افتح pad.tscn وأرفق سكربتًا. من يمر فوقها يحصل على 1.2 ثانية من التيربو.",
      1,
    ),
    ["double", { item: "pad.tscn" }],
    wait(1),
    ["click", { item: "Pad" }],
    ...attach(),
    ...many(pad),
    ...leave,
    ["scene", "main.tscn"],
    wait(0.6),
    say(
      "In car.gd, turbo means: a higher top speed, and full gas.",
      "في car.gd يعني التيربو: سرعة قصوى أعلى وقوة كاملة.",
      2,
    ),
    ...script("car.gd"),
    ...many(turbo),
    part("7-s2", "car.gd", "boost -= delta", "gas = 2.0", "Turbo"),
    wait(0.8),
    ...leave,
    say(
      "Run the game. The opponents can use the pads, too. So it matters who comes first.",
      "شغّل اللعبة. يستطيع المنافسون استعمال اللوحات أيضًا. لذلك يهم من يصل أولًا.",
      3,
    ),
    ...play(race(14), is("$Cars/Car.boost != 0.0")),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "The best opponent is your own best lap. Ghost is a pale car without wheels and without a body. It only shows where you were.",
      "أفضل منافس هو أفضل لفة لك. Ghost سيارة شفافة بلا عجلات وبلا جسم. تُظهر فقط أين كنت.",
      1,
    ),
    ...script("race.gd"),
    ...many(ghost),
    say(
      "In each step, the place of the car goes into a list. When the lap was the best one, this list becomes the new ghost.",
      "في كل خطوة يدخل مكان السيارة في قائمة. وإن كانت اللفة هي الأفضل تصبح هذه القائمة الشبح الجديد.",
      2,
    ),
    part(
      "8-s1",
      "race.gd",
      "func follow_trail",
      "best_trail[trail",
      "Show the same step",
    ),
    wait(1.2),
    ...leave,
    say(
      "Run the game. In the second lap, you drive against yourself.",
      "شغّل اللعبة. في اللفة الثانية تسابق نفسك.",
      3,
    ),
    ...play(race(23), is("best_trail.size() > 100", "$Ghost.visible")),
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "After three laps, somebody has won. finish_race writes your place, and lets the computer drive your car home.",
      "بعد ثلاث لفات يفوز أحدهم. تكتب finish_race مركزك وتترك الكمبيوتر يقود سيارتك إلى النهاية.",
      1,
    ),
    ...script("race.gd"),
    ...many(finish),
    part("8-s2", "race.gd", "func finish_race", "place_of(player)", "The end"),
    wait(0.8),
    say(
      "Enter loads the scene again. The best time stays, because it is in a file.",
      "يعيد Enter تحميل المشهد. ويبقى أفضل زمن لأنه في ملف.",
      2,
    ),
    part("8-s2", "race.gd", "func _unhandled", "reload_current", "Once more"),
    wait(0.8),
    ...leave,
    say(
      "Run your whole game, and drive all three laps.",
      "شغّل لعبتك كاملة وقُد اللفات الثلاث.",
      3,
    ),
    ...play(race(60), wait(2), is("player.lap >= 3", "not running")),
  ]),
};
