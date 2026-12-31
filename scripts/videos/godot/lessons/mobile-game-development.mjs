// The videos of the course Mobile Game Development, by lesson and task.
import * as c from "../../../learning-content/mobile.mjs";
import { lineWith, number, pick, pieces, run, say, stop } from "../moves.mjs";

const wait = (seconds) => ["wait", seconds];
const toggle = [["click", { tip: "Toggle distraction-free mode" }], wait(0.5)];
/** Opens a script in the whole window. */
const script = (name) => [["double", { item: name }], wait(0.9), ...toggle];
/** Goes back to the scene. */
const leave = [["key", "Ctrl+S"], ...toggle];
const select = (item) => [["click", { item }], wait(0.4)];
const press = (key, after = 1.2) => [
  ["game", "hold", [key], 0.05],
  wait(after),
];
/** Touches a button of a page, such as "Title/Play". */
const touch = (button, after = 0.6) => {
  const [page, name] = button.split("/");
  const place = `Screen/Safe/Pages/${page}/Buttons/${name}`;
  return [["game", "finger", [place], 0.1], wait(after)];
};
const drift = (seconds, most) => [
  ["game", "river", seconds, ...(most ? [most] : [])],
];
/** Drags a finger from one place at the bottom to others. */
const drag = (places, seconds) => [
  ["game", "finger", places.map((x) => [x, 830]), seconds],
];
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
  const starts = marks.map((mark) => {
    const i = text.indexOf(mark);
    if (i < 0) throw Error("Not in the text: " + mark);
    const from = text.lastIndexOf("\n", i);
    return text[from - 1] === "\n" ? from - 1 : from;
  });
  return [0, ...starts].map((from, n) => [
    ...(n ? [] : place),
    ["code", text.slice(from, starts[n])],
  ]);
}
/** Opens the Project Settings, and finds a page of them. */
const settings = (words, page) => [
  ["key", "Ctrl+S"],
  ["click", { menubar: "Project" }],
  ["menu", "Project Settings..."],
  wait(1),
  ...find(words, page),
];
const find = (words, page) => [
  ["click", { hint: "Filter Settings" }],
  ["key", "Ctrl+A"],
  ["type", words],
  wait(0.8),
  ["click", { item: page }],
  wait(0.5),
];
const close = [["click", { text: "Close", cls: "Button" }], wait(0.6)];
const check = (prop, label) => [
  ["click", { prop, child: "CheckBox" }, label],
  wait(0.4),
];

/** Writes into the text field of a setting. */
const field = (prop, words, label) => [
  ["click", { prop, child: "LineEdit" }, label],
  ["key", "Ctrl+A"],
  ["type", words],
  ["key", "Enter"],
  wait(0.4),
];

const open = [
  ["scene", "main.tscn"],
  wait(1),
  ["click", { tab: "2D" }],
  wait(0.6),
];
let count = 0;
/** The finished scripts have to be as planned. */
const lesson = (task, steps, more = {}) => ({
  renderer: c.renderer(),
  place: [707, 130, 506, 900],
  files: { ...c.filesOf(task), ".rec/size.txt": "450x800" },
  // What another run has saved must not be there.
  settings:
    c.settingsOf(task) +
    `\n[application]\n\nconfig/use_custom_user_dir=true\nconfig/custom_user_dir_name="Godot/app_userdata/Otter Run/${Date.now()}-${count++}"\n`,
  before: open,
  steps,
  makes: Object.fromEntries(
    Object.entries(c.projects[task].end).filter(
      ([name, text]) =>
        /\.gd$/.test(name) && text !== c.projects[task].start[name],
    ),
  ),
  ...more,
});

const swipes = keep("2-s1", "finger.gd");
const decides = split(swipes[1], "func decide");
const live = keep("2-s2", "finger.gd");
const moving = split(live[3], "elif event is InputEventScreenDrag");
const safe = split(keep("3-s1", "hud.gd")[0], "var covered");
const ring = split(keep("4-s2", "answer.gd")[0], "func _draw");
const buzz = keep("4-s2", "world.gd");
const ends = keep("5-s1", "main.gd");
const asks = keep("5-s2", "world.gd");
const waits = split(asks[1], "func has_done");
const hand = split(keep("5-s2", "teach.gd")[0], '	if move == "steer"');
const leaves = keep("6-s1", "main.gd", [2, 1, 0]);
const away = split(leaves[2], "func _notification", "func go_on");
const files = split(keep("6-s2", "keep.gd")[0], "func read");
const kept = keep("6-s2", "main.gd", [3, 1, 2, 0]);
const saves = keep("7-s1", "main.gd", [2, 3, 1, 0]);
const quality = split(
  keep("7-s2", "quality.gd")[0],
  "func _process",
  "	if average",
);
const looks = split(keep("8-s1", "check.gd")[0], "func tell");

export default {
  "1-s1": lesson(
    "1-s1",
    [
      say(
        "This river was made for a wide window. On a phone that is held upright, only a small strip is left.",
        "صُنع هذا النهر لنافذة عريضة. وعلى هاتف يُمسك طوليًا لا يبقى منه سوى شريط صغير.",
        1,
      ),
      ...play(wait(2.5)),
      say(
        "Open the Project Settings, and search for window. Make the picture 540 wide and 960 high.",
        "افتح Project Settings وابحث عن window. اجعل عرض الصورة 540 وارتفاعها 960.",
        2,
      ),
      ...settings("display/window", "Window"),
      ...number("size/viewport_width", 540, 0, "Viewport Width"),
      ...number("size/viewport_height", 960, 0, "Viewport Height"),
      say(
        "Stretch decides what happens on other screens. canvas_items makes everything larger, and expand fills the rest instead of black bars.",
        "يحدد Stretch ما يحدث على الشاشات الأخرى. يكبّر canvas_items كل شيء، ويملأ expand الباقي بدلًا من الأشرطة السوداء.",
        3,
      ),
      ...pick("stretch/mode", "canvas_items", "Mode"),
      ...pick("stretch/aspect", "expand", "Aspect"),
      say(
        "And tell the phone that this game stands upright, also when the hand turns.",
        "وأخبر الهاتف أن هذه اللعبة طولية، حتى عندما تدور اليد.",
        4,
      ),
      ...pick("handheld/orientation", "Portrait", "Orientation"),
      ...close,
      say(
        "Now the river fills the whole phone, and one hand is enough to hold it.",
        "الآن يملأ النهر الهاتف كله، وتكفي يد واحدة لحمله.",
        5,
      ),
      ...play(wait(2.5)),
    ],
    {
      has: {
        "project.godot": [
          "window/size/viewport_width=540",
          "window/size/viewport_height=960",
          'window/stretch/mode="canvas_items"',
          'window/stretch/aspect="expand"',
          "window/handheld/orientation=1",
        ],
      },
    },
  ),
  "1-s2": lesson(
    "1-s2",
    [
      say(
        "A log lies across the river, and the otter cannot do anything about it. Not yet.",
        "جذع شجرة يسد النهر، ولا يستطيع القضاعة فعل شيء. ليس بعد.",
        1,
      ),
      ...play(wait(3)),
      say(
        "A phone has no keys. It sends an InputEventScreenTouch when a finger comes down, and another one when it leaves.",
        "لا مفاتيح في الهاتف. يرسل InputEventScreenTouch عندما ينزل الإصبع، وآخر عندما يرتفع.",
        2,
      ),
      ...script("finger.gd"),
      ...keep("1-s2", "finger.gd")[0],
      ["read"],
      ...leave,
      say(
        "Your computer has no fingers either. Let Godot turn every click into a touch, so that you can test here.",
        "وليس لحاسوبك أصابع أيضًا. اجعل Godot يحوّل كل نقرة إلى لمسة لتختبر هنا.",
        3,
      ),
      ...settings("emulate_touch", "Pointing"),
      ...check("emulate_touch_from_mouse", "Emulate Touch From Mouse"),
      ...close,
      say(
        "One tap anywhere, and the otter hops. No button, nothing to aim at.",
        "لمسة واحدة في أي مكان فيقفز القضاعة. لا زر ولا هدف تصوّب نحوه.",
        4,
      ),
      ...play(drift(9)),
    ],
    {
      has: { "project.godot": ["pointing/emulate_touch_from_mouse=true"] },
    },
  ),
  "2-s1": lesson("2-s1", [
    say(
      "Rocks are too high to hop over. The otter has to change its lane, and for that we need a direction.",
      "الصخور أعلى من أن يُقفز فوقها. على القضاعة تغيير مساره، ولذلك نحتاج إلى اتجاه.",
      1,
    ),
    ...play(wait(3)),
    say(
      "Remember where the finger came down. When it leaves, compare both places.",
      "تذكّر أين نزل الإصبع. وعندما يرتفع قارن بين المكانين.",
      2,
    ),
    ...script("finger.gd"),
    ...swipes[0],
    ...decides[0],
    say(
      "No finger keeps completely still. So a short way is a tap, and only more than 50 is a swipe.",
      "لا يبقى أي إصبع ثابتًا تمامًا. لذلك المسافة القصيرة لمسة، وما زاد على 50 فقط سحب.",
      3,
    ),
    ...decides[1],
    ["read"],
    ...leave,
    say(
      "Swipe left, swipe right, and catch the fish on the way.",
      "اسحب يسارًا واسحب يمينًا والتقط السمك في الطريق.",
      4,
    ),
    ...play(drift(9)),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "Look at this slow swipe. The otter waits until the finger leaves, and then it is often too late.",
      "انظر إلى هذا السحب البطيء. ينتظر القضاعة حتى يرتفع الإصبع، وكثيرًا ما يكون الأوان قد فات.",
      1,
    ),
    ...play(drag([330, 200], 1.1), wait(0.5), drag([200, 330], 1.1)),
    say(
      "Every finger has a number. Follow only the first one, and forget the hand that holds the phone.",
      "لكل إصبع رقم. اتبع الأول فقط وتجاهل اليد التي تمسك الهاتف.",
      2,
    ),
    ...script("finger.gd"),
    ...live[0],
    ...live[1],
    ...live[2],
    say(
      "When it leaves without a swipe, it was a tap.",
      "وإذا ارتفع دون سحب فقد كانت لمسة.",
      3,
    ),
    ...moving[0],
    say(
      "InputEventScreenDrag comes while the finger moves. Steer as soon as it is far enough, and begin again from there.",
      "يصل InputEventScreenDrag أثناء حركة الإصبع. غيّر المسار حالما تكفي المسافة، وابدأ من هناك من جديد.",
      4,
    ),
    ...moving[1],
    ["read"],
    ...leave,
    say(
      "Now the otter follows at once. Left and right again work without lifting the finger.",
      "الآن يستجيب القضاعة فورًا. ويمكنك السحب يسارًا ثم يمينًا دون رفع الإصبع.",
      5,
    ),
    ...play(drag([330, 220, 330, 220], 0.45), wait(0.4), drift(8)),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "Phone puts other phones on your desk. Press 2 for a tall one: its camera covers the number of fish.",
      "يضع Phone هواتف أخرى على مكتبك. اضغط 2 للهاتف الطويل: كاميرته تغطي عدد الأسماك.",
      1,
    ),
    ...play(drift(2.5), press("2", 1.8), press("3", 1.5)),
    say(
      "A phone knows which part of its screen is free. This is the safe area, and safe_area gives it to us.",
      "يعرف الهاتف أي جزء من شاشته حر. هذه هي المنطقة الآمنة، وتعطينا إياها safe_area.",
      2,
    ),
    ...script("phone.gd"),
    lineWith(
      c.projects["3-s1"].end["phone.gd"],
      "func safe_area",
      "return screen.grow",
      "The safe area",
    ),
    ["read"],
    ...toggle,
    say(
      "Safe holds everything that players read or touch. Whenever the screen changes, it has to fit again.",
      "يضم Safe كل ما يقرؤه اللاعبون أو يلمسونه. وكلما تغيرت الشاشة وجب أن يتلاءم من جديد.",
      3,
    ),
    ...script("hud.gd"),
    ...safe[0],
    say(
      "Work out how much is covered on each side, and add a small edge to it.",
      "احسب المقدار المغطى في كل جانب، وأضف إليه حافة صغيرة.",
      4,
    ),
    ...safe[1],
    ["read"],
    ...leave,
    say(
      "On every phone, the number is free. The river still goes behind the camera, right up to the edge.",
      "العدد ظاهر على كل هاتف. ويستمر النهر خلف الكاميرا حتى الحافة.",
      5,
    ),
    ...play(drift(2), press("2", 1.8), press("3", 1.5), press("1", 0.8)),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "On the tablet, the river hangs on the left. And on the tall phone, the otter swims far too high.",
      "على الجهاز اللوحي يلتصق النهر باليسار. وعلى الهاتف الطويل يسبح القضاعة عاليًا جدًا.",
      1,
    ),
    ...play(drift(1.5), press("3", 2), press("2", 2)),
    say(
      "The numbers 270 and 700 only fit one phone. Ask for the size of the screen instead.",
      "العددان 270 و700 يناسبان هاتفًا واحدًا فقط. اسأل عن حجم الشاشة بدلًا منهما.",
      2,
    ),
    ...script("world.gd"),
    ...keep("3-s2", "world.gd")[0],
    say(
      "The river lies in the middle, and the otter always 260 above the lower edge, where a thumb is near.",
      "يقع النهر في الوسط، والقضاعة دائمًا على بعد 260 من الحافة السفلى قرب الإبهام.",
      3,
    ),
    ["read"],
    ...leave,
    say(
      "The same three lanes on every screen. A tablet shows more meadow, but nobody gets an easier river.",
      "المسارات الثلاثة نفسها على كل شاشة. يعرض الجهاز اللوحي مرجًا أكبر، لكن لا أحد يحصل على نهر أسهل.",
      4,
    ),
    ...play(drift(1.5), press("3"), drift(2.5), press("2"), drift(2.5)),
  ]),
  "4-s1": lesson(
    "4-s1",
    [
      say(
        "Press T to see how far a thumb gets when one hand holds the phone. Play lies exactly where it cannot reach.",
        "اضغط T لترى إلى أين يصل الإبهام عندما تمسك يد واحدة الهاتف. يقع Play حيث لا يصل تمامًا.",
        1,
      ),
      ...play(press("2"), press("T", 2.5)),
      say(
        "Select Buttons. With Expand it gets all the room that is left, and Shrink End puts it at the bottom.",
        "حدد Buttons. مع Expand يحصل على كل المساحة الباقية، ويضعه Shrink End في الأسفل.",
        2,
      ),
      ...select("Buttons"),
      ["unfold", "Layout", "size_flags_vertical"],
      ["unfold", "Container Sizing", "size_flags_vertical"],
      ...pick("size_flags_vertical", "Shrink End", "Vertical"),
      ["click", { prop: "size_flags_vertical", child: "CheckBox" }, "Expand"],
      wait(0.4),
      say(
        "Leave room between buttons, so that a thumb does not hit two of them.",
        "اترك مسافة بين الأزرار كي لا يصيب الإبهام زرين معًا.",
        3,
      ),
      ["unfold", "Theme Overrides", "theme_override_constants/separation"],
      ["unfold", "Constants", "theme_override_constants/separation"],
      ...number("theme_override_constants/separation", 24, 0, "Separation"),
      say(
        "And make Play 96 high. On a phone, that is about twelve millimeters: larger than a fingertip.",
        "واجعل ارتفاع Play 96. هذا نحو اثني عشر ملليمترًا على الهاتف: أكبر من طرف الإصبع.",
        4,
      ),
      ...select("Play"),
      ["unfold", "Layout", "custom_minimum_size"],
      ...number("custom_minimum_size", 96, 1, "Custom Minimum Size"),
      say(
        "Now the thumb is already there. And the name stays at the top, because nobody has to touch it.",
        "الآن الإبهام في مكانه مسبقًا. ويبقى الاسم في الأعلى لأن لا أحد يحتاج إلى لمسه.",
        5,
      ),
      ...play(
        press("2", 0.8),
        press("T", 2),
        press("T", 0.4),
        touch("Title/Play"),
        drift(2.5),
      ),
    ],
    {
      has: {
        "main.tscn": [
          "size_flags_vertical = 10",
          "theme_override_constants/separation = 24",
          "custom_minimum_size = Vector2(0, 96)",
        ],
      },
    },
  ),
  "4-s2": lesson("4-s2", [
    say(
      "Your thumb covers what you touch. Did the phone notice it? You cannot see it.",
      "يغطي إبهامك ما تلمسه. هل لاحظ الهاتف ذلك؟ لا يمكنك أن ترى.",
      1,
    ),
    ...play(touch("Title/Play", 0.1), drift(3.5)),
    say(
      "So the answer has to be larger than the thumb. ring keeps the place, and lets a number run from 0 to 1.",
      "لذلك يجب أن يكون الرد أكبر من الإبهام. تحفظ ring المكان وتجعل رقمًا يمر من 0 إلى 1.",
      2,
    ),
    ...script("answer.gd"),
    ...ring[0],
    say(
      "The circle grows with it, and fades away.",
      "تكبر الدائرة معه ثم تتلاشى.",
      3,
    ),
    ...ring[1],
    ["read"],
    ...leave,
    say(
      "Call it at the moment when the finger comes down.",
      "استدعها في لحظة نزول الإصبع.",
      4,
    ),
    ...script("finger.gd"),
    ...keep("4-s2", "finger.gd")[0],
    ["read"],
    ...leave,
    say(
      "A phone can also shake. 20 milliseconds for a fish, and 200 for a bump. On the computer, two waves show it.",
      "يستطيع الهاتف أن يهتز أيضًا. 20 ملّي ثانية للسمكة و200 للاصطدام. وعلى الحاسوب تظهر موجتان بدلًا من ذلك.",
      5,
    ),
    ...script("world.gd"),
    ...buzz[0],
    ...buzz[1],
    ["read"],
    ...leave,
    say(
      "Every touch has an answer now, that you can see or feel. And who does not like it, switches Vibration off.",
      "لكل لمسة الآن رد تراه أو تشعر به. ومن لا يعجبه الاهتزاز يوقف Vibration.",
      6,
    ),
    ...play(touch("Title/Play", 0.1), drift(6), wait(2)),
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "The round is over, and we are back in the menu. How many fish were it? And why should I play again?",
      "انتهت الجولة وعدنا إلى القائمة. كم سمكة كانت؟ ولماذا ألعب مرة أخرى؟",
      1,
    ),
    ...play(touch("Title/Play", 0.1), drift(3), wait(2)),
    say(
      "People play on the phone while they wait for the bus. A round has to be short, so the river gets faster and faster.",
      "يلعب الناس بالهاتف وهم ينتظرون الحافلة. يجب أن تكون الجولة قصيرة، لذلك يزداد النهر سرعة.",
      2,
    ),
    ...script("world.gd"),
    ...keep("5-s1", "world.gd")[0],
    ["read"],
    ...leave,
    say(
      "At the end, show the fish and the best number so far.",
      "في النهاية اعرض عدد الأسماك وأفضل عدد حتى الآن.",
      3,
    ),
    ...script("main.gd"),
    ...ends[0],
    ...ends[1],
    say(
      "The button Again starts right away, without a way through the menu.",
      "يبدأ الزر Again فورًا دون المرور بالقائمة.",
      4,
    ),
    ...ends[2],
    ...ends[3],
    ["read"],
    ...leave,
    say(
      "One bump, one tap, and the next river begins. That is how one more round happens.",
      "اصطدام واحد ولمسة واحدة ويبدأ النهر التالي. هكذا تأتي جولة أخرى.",
      5,
    ),
    ...play(
      touch("Title/Play", 0.1),
      drift(7.5),
      wait(2.6),
      touch("End/Again", 0.1),
      drift(4),
    ),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "Somebody starts the game for the first time. Nobody told them how to swipe, and after one second it is over.",
      "شخص يبدأ اللعبة لأول مرة. لم يخبره أحد كيف يسحب، وبعد ثانية ينتهي كل شيء.",
      1,
    ),
    ...play(touch("Title/Play", 2.4)),
    say(
      "Nobody reads a manual at the bus stop. So look for the first rock and the first log in the way.",
      "لا أحد يقرأ دليلًا عند موقف الحافلة. لذلك ابحث عن أول صخرة وأول جذع في الطريق.",
      2,
    ),
    ...script("world.gd"),
    ...asks[0],
    say(
      "The river stops there, and asks for one move. Only this move lets it flow again.",
      "يتوقف النهر هناك ويطلب حركة واحدة. وهذه الحركة وحدها تجعله يجري من جديد.",
      3,
    ),
    ...waits[0],
    ...waits[1],
    ...asks[2],
    ...asks[3],
    ["read"],
    ...leave,
    say(
      "A hand shows the move: from left to right for a swipe, and pressing for a tap.",
      "يد تعرض الحركة: من اليسار إلى اليمين للسحب، والضغط للّمس.",
      4,
    ),
    ...script("teach.gd"),
    ...hand[0],
    ...hand[1],
    ["read"],
    ...leave,
    say(
      "No text, no page with rules. After five seconds, a new player knows the whole game.",
      "لا نص ولا صفحة قواعد. بعد خمس ثوانٍ يعرف اللاعب الجديد اللعبة كلها.",
      5,
    ),
    ...play(touch("Title/Play", 0.1), drift(10)),
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "A friend calls. H leaves the game like on a phone, and brings it back. The otter swims on at once, and hits a rock.",
      "صديق يتصل. يخرج H من اللعبة كما في الهاتف ثم يعيدها. يواصل القضاعة السباحة فورًا ويصطدم بصخرة.",
      1,
    ),
    ...play(touch("Title/Play", 0.1), drift(6, 700), press("H", 1.5), [
      ...press("H", 2),
    ]),
    say(
      "First, pause the game whenever a page is open.",
      "أولًا أوقف اللعبة مؤقتًا كلما كانت صفحة مفتوحة.",
      2,
    ),
    ...script("main.gd"),
    ...away[0],
    say(
      "Before a phone hides the game, it sends APPLICATION_PAUSED. And Android sends GO_BACK_REQUEST for its back gesture.",
      "قبل أن يخفي الهاتف اللعبة يرسل APPLICATION_PAUSED. ويرسل Android إشارة GO_BACK_REQUEST عند إيماءة الرجوع.",
      3,
    ),
    ...away[1],
    say(
      "Nobody comes back with the thumb in place. So count from three before the river flows.",
      "لا أحد يعود وإبهامه في مكانه. لذلك عُدّ من ثلاثة قبل أن يجري النهر.",
      4,
    ),
    ...away[2],
    ...leaves[1],
    say(
      "And going back must not close the whole game.",
      "ويجب ألا يغلق الرجوع اللعبة كلها.",
      5,
    ),
    ...leaves[0],
    ["read"],
    ...leave,
    say(
      "Leave, come back, and nothing was lost. The back gesture opens the pause, too.",
      "اخرج ثم ارجع ولم يضع شيء. وتفتح إيماءة الرجوع الإيقاف المؤقت أيضًا.",
      6,
    ),
    ...play(
      touch("Title/Play", 0.1),
      drift(6, 900),
      press("H"),
      press("H"),
      touch("Pause/Resume", 1.7),
      drift(3),
      press("B", 1.5),
    ),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "When a phone needs memory, it closes games that nobody sees. Then the round is gone, and the best number, too.",
      "عندما يحتاج الهاتف إلى ذاكرة يغلق الألعاب التي لا يراها أحد. فتضيع الجولة وأفضل عدد أيضًا.",
      1,
    ),
    ...play(touch("Title/Play", 0.1), drift(6, 1300), press("H", 0.8)),
    ...play(wait(1.2)),
    say(
      "So write everything into a file. The new file is finished first, and only then takes the place of the old one.",
      "لذلك اكتب كل شيء في ملف. يكتمل الملف الجديد أولًا ثم يحل محل القديم.",
      2,
    ),
    ...script("keep.gd"),
    ...files[0],
    ...files[1],
    ["read"],
    ...leave,
    say(
      "Three things are worth keeping: the best number, whether the moves are known, and the round itself.",
      "ثلاثة أشياء تستحق الحفظ: أفضل عدد، وهل الحركات معروفة، والجولة نفسها.",
      3,
    ),
    ...script("main.gd"),
    ...kept[3],
    say(
      "Keep them after every round, and when the phone hides the game. Later may be too late.",
      "احفظها بعد كل جولة وعندما يخفي الهاتف اللعبة. فقد يفوت الأوان لاحقًا.",
      4,
    ),
    ...kept[1],
    ...kept[2],
    say(
      "At the start, read the file. If there is a round in it, open the pause.",
      "في البداية اقرأ الملف. وإذا كانت فيه جولة فافتح الإيقاف المؤقت.",
      5,
    ),
    ...kept[0],
    ["read"],
    ...leave,
    say(
      "Play, leave, and let the phone close the game. Start it again: the otter waits in the same place.",
      "العب واخرج ودع الهاتف يغلق اللعبة. شغّلها من جديد: ينتظر القضاعة في المكان نفسه.",
      6,
    ),
    ...play(touch("Title/Play", 0.1), drift(8, 1700), press("H", 0.8)),
    ...play(wait(1.2), touch("Pause/Resume", 1.7), drift(3)),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "F counts how many pictures are drawn in a second. This menu does not move at all, and still costs as much as the game.",
      "يعدّ F كم صورة تُرسم في الثانية. لا تتحرك هذه القائمة إطلاقًا ومع ذلك تكلف مثل اللعبة.",
      1,
    ),
    ...play(press("F", 3)),
    say(
      "On a page that stands still, let Godot draw only when something changes.",
      "في صفحة ساكنة اجعل Godot يرسم فقط عندما يتغير شيء.",
      2,
    ),
    ...script("main.gd"),
    ...saves[2],
    say(
      "In the game, 60 pictures a second are enough. Who wants to save the battery chooses 30.",
      "في اللعبة تكفي 60 صورة في الثانية. ومن يريد توفير البطارية يختار 30.",
      3,
    ),
    ...saves[3],
    say(
      "Set 60 at the start, and connect the switch.",
      "اضبط 60 في البداية واربط المفتاح.",
      4,
    ),
    ...saves[1],
    ...saves[0],
    ["read"],
    ...leave,
    say(
      "The menu draws almost nothing now. The game draws 60 pictures, and with the switch only 30.",
      "لا ترسم القائمة الآن شيئًا تقريبًا. وترسم اللعبة 60 صورة، ومع المفتاح 30 فقط.",
      5,
    ),
    ...play(
      press("F", 3),
      touch("Title/Play", 0.1),
      drift(7),
      press("B", 0.8),
      touch("Pause/Home", 0.6),
      touch("Title/Battery", 0.6),
      touch("Title/Play", 0.1),
      drift(4.5),
    ),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "After some minutes, a phone gets warm and makes itself slower. W does that here, and the river begins to stutter.",
      "بعد بضع دقائق يسخن الهاتف ويبطئ نفسه. يفعل W ذلك هنا فيبدأ النهر بالتقطع.",
      1,
    ),
    ...play(
      press("F", 0.4),
      touch("Title/Play", 0.1),
      drift(4),
      press("W", 0.1),
      drift(4),
    ),
    say(
      "The lights on the water are pretty, but nobody needs them. Three levels say how many there may be.",
      "الأضواء على الماء جميلة لكن لا أحد يحتاج إليها. ثلاث درجات تحدد كم يُسمح منها.",
      2,
    ),
    ...script("quality.gd"),
    ...quality[0],
    say(
      "Measure for a second and a half, and take the average. One slow picture alone does not say much.",
      "قِس لمدة ثانية ونصف وخذ المتوسط. صورة بطيئة واحدة لا تعني الكثير.",
      3,
    ),
    ...quality[1],
    say(
      "If it is too slow, go one level down, and never up again in this session. Otherwise it would jump to and fro.",
      "إذا كان بطيئًا جدًا فانزل درجة واحدة ولا تصعد مجددًا في هذه الجلسة. وإلا سيتأرجح ذهابًا وإيابًا.",
      4,
    ),
    ...quality[2],
    ["read"],
    ...leave,
    say(
      "The phone gets warm, some lights go out, and the river flows smoothly again.",
      "يسخن الهاتف فتنطفئ بعض الأضواء ويجري النهر بسلاسة من جديد.",
      5,
    ),
    ...play(
      press("F", 0.4),
      touch("Title/Play", 0.1),
      drift(4),
      press("W", 0.1),
      drift(6.5),
    ),
    ["output", "Milliseconds"],
    ["read"],
  ]),
  "8-s1": lesson(
    "8-s1",
    [
      say(
        "Three phones and three pages make nine pictures. K goes through all of them, but nobody looks closely nine times.",
        "ثلاثة هواتف وثلاث صفحات تعطي تسع صور. يمر K عليها كلها، لكن لا أحد يدقق تسع مرات.",
        1,
      ),
      ...play(press("K", 4.2)),
      say(
        "So let the program look. Every button has to be 72 high, and must lie inside the safe area.",
        "لذلك دع البرنامج ينظر. يجب أن يكون ارتفاع كل زر 72 وأن يقع داخل المنطقة الآمنة.",
        2,
      ),
      ...script("check.gd"),
      ...looks[0],
      ...looks[1],
      ["read"],
      ...leave,
      say(
        "It finds twelve problems in four seconds. The blue buttons are too low for a thumb.",
        "يجد اثنتي عشرة مشكلة في أربع ثوانٍ. الأزرار الزرقاء أقصر مما يحتاج إليه الإبهام.",
        3,
      ),
      ...play(press("K", 4.2)),
      ["output", "Problems"],
      ["read"],
      say(
        "All of them get their look from button.tres. Give it more room at the top and at the bottom.",
        "تأخذ كلها شكلها من button.tres. أعطه مساحة أكبر في الأعلى والأسفل.",
        4,
      ),
      ["double", { item: "button.tres" }],
      wait(0.8),
      ["unfold", "Content Margins", "content_margin_top"],
      ...number("content_margin_top", 20, 0, "Top"),
      ...number("content_margin_bottom", 20, 0, "Bottom"),
      ["key", "Ctrl+S"],
      wait(0.5),
      say(
        "No problems left. Press K after every change, and no phone is forgotten.",
        "لم تبقَ أي مشكلة. اضغط K بعد كل تغيير فلا يُنسى أي هاتف.",
        5,
      ),
      ...play(press("K", 4.2)),
      ["output", "No problems"],
      ["read"],
    ],
    {
      has: {
        "button.tres": [
          "content_margin_top = 20",
          "content_margin_bottom = 20",
        ],
      },
    },
  ),
  "8-s2": lesson(
    "8-s2",
    [
      say(
        "On a phone, people first see a name and an icon. Both are in the Project Settings, under Application.",
        "أول ما يراه الناس على الهاتف اسم وأيقونة. كلاهما في Project Settings ضمن Application.",
        1,
      ),
      ...settings("application/config", "Config"),
      ...field("name", "Otter Run", "Name"),
      ...field("icon", "res://app_icon.svg", "Icon"),
      say(
        "Phones keep pictures in a form of their own. Switch on Import ETC2 ASTC.",
        "تحفظ الهواتف الصور بصيغة خاصة بها. فعّل Import ETC2 ASTC.",
        2,
      ),
      ...find("etc2", "Textures"),
      ...check("vram_compression/import_etc2_astc", "Import ETC2 ASTC"),
      ...close,
      say(
        "Now open Export, and add a preset for Android.",
        "افتح الآن Export وأضف إعدادًا لنظام Android.",
        3,
      ),
      ["key", "Ctrl+S"],
      wait(1.5),
      ["click", { menubar: "Project" }],
      ["menu", "Export..."],
      wait(1),
      ["click", { text: "Add...", cls: "Button" }, "Add"],
      ["menu", "Android"],
      wait(1),
      say(
        "The unique name is the address of your app, and can never change later. And our game only needs one permission: to vibrate.",
        "الاسم الفريد هو عنوان تطبيقك ولا يمكن تغييره لاحقًا. ولا تحتاج لعبتنا إلا إلى إذن واحد: الاهتزاز.",
        4,
      ),
      ["click", { hint: "Filter Options" }],
      ["type", "unique"],
      wait(0.6),
      ...field("package/unique_name", "org.example.otterrun", "Unique Name"),
      ["click", { hint: "Filter Options" }],
      ["key", "Ctrl+A"],
      ["type", "vibrate"],
      wait(0.6),
      ...check("permissions/vibrate", "Vibrate"),
      say(
        "The red lines are a list of what this computer still needs: the export templates, Java and the Android tools. The text shows how to get them.",
        "الأسطر الحمراء قائمة بما ينقص هذا الحاسوب: قوالب التصدير وJava وأدوات Android. ويشرح النص كيف تحصل عليها.",
        5,
      ),
      wait(1),
      ["read"],
      ["click", { at: [1610, 147] }],
      wait(0.8),
      say(
        "And this is what you have made: a game for one thumb, for a short break, and for every phone.",
        "وهذا ما صنعته: لعبة لإبهام واحد ولاستراحة قصيرة ولكل هاتف.",
        6,
      ),
      ...play(press("2", 0.6), touch("Title/Play", 0.1), drift(14)),
    ],
    {
      has: {
        "project.godot": [
          'config/name="Otter Run"',
          'config/icon="uid://',
          "import_etc2_astc=true",
        ],
        "export_presets.cfg": [
          'platform="Android"',
          'package/unique_name="org.example.otterrun"',
          "permissions/vibrate=true",
        ],
      },
    },
  ),
};
