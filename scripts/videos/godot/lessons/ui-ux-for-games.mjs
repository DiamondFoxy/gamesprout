// The videos of the course UI/UX for Games, by lesson and task.
import * as c from "../../../learning-content/ui.mjs";
import {
  add,
  color,
  drop,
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
/** Opens a script in the whole window. */
const script = (name) => [["double", { item: name }], wait(0.9), ...toggle];
/** Goes back to the scene. */
const leave = [["key", "Ctrl+S"], ...toggle];
const select = (item) => [["click", { item }], wait(0.4)];
const under = (item, parent) => [["click", { item, under: parent }], wait(0.4)];
const go = (key, seconds) => [["game", "hold", [key], seconds], wait(0.15)];
const press = (key, after = 0.8) => [
  ["game", "hold", [key], 0.05],
  wait(after),
];
/** Clicks a button of a page, such as "Title/Play". */
const tap = (button, after = 0.9) => [
  ["game", "tap", "Screen/Middle/Pages/" + button],
  wait(after),
];
const early = (button, after = 0.9) => [
  ["game", "tap", "Middle/Pages/" + button],
  wait(after),
];
const pad = (buttons, pause = 0.6) => [["game", "pad", buttons, pause]];
/** Shows the game in windows of other shapes. */
const shapes = [
  ["game", "size", 1240, 500],
  wait(2),
  ["game", "size", 700, 560],
  wait(2),
  ["game", "size", 960, 540],
  wait(0.8),
];
/** A way past three berries, which the owl does not reach. */
const walk = [
  go("Down", 0.4),
  go("Right", 0.4),
  go("Down", 0.2),
  go("Right", 0.35),
  go("Right", 0.55),
].flat();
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
/** Gives a control one of the places in the menu above the 2D view. */
const preset = (name) => [
  ["click", { tip: "Presets for the anchor and offset values" }],
  wait(0.6),
  ["click", { tip: name, cls: "Button", exact: true }, name],
  wait(0.5),
  ["key", "Escape"],
  wait(0.3),
];
const text = (words) => [
  ["click", { prop: "text", child: "TextEdit" }, "Text"],
  ["key", "Ctrl+A"],
  ["type", words],
  wait(0.4),
];
const look = (name) => [
  ["unfold", "Theme", "theme_type_variation"],
  ["click", { prop: "theme_type_variation", child: "Button" }],
  ["menu", name],
  wait(0.3),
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
  place: [480, 480, 960, 540],
  files: c.filesOf(task),
  // Settings from another run must not be there.
  settings:
    c.settingsOf(task) +
    `\n[application]\n\nconfig/use_custom_user_dir=true\nconfig/custom_user_dir_name="Godot/app_userdata/Berry Night/${Date.now()}-${count++}"\n`,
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

const menu = split(
  keep("1-s2", "main.gd")[0],
  "func press",
  "func open",
  "func show_page",
);
const shown = split(
  keep("4-s1", "hud.gd")[0],
  "func show_health",
  "func show_berries",
);
const juice = keep("4-s2", "hud.gd", [0, 2, 1]);
const breaks = keep("5-s1", "main.gd");
const stops = split(breaks[1], "func _unhandled_input");
const ends = keep("5-s2", "main.gd");
const focus = keep("6-s1", "main.gd", [0, 5, 4, 3, 2, 1]);
const devices = keep("6-s2", "main.gd");
const kinds = split(devices[2], "func use");
const stays = split(
  keep("7-s1", "settings.gd")[0],
  "func set_volume",
  "func keep",
);
const keys = keep("7-s2", "settings.gd", [0, 1, 3, 2]);
const waits = split(keys[3], "func set_key");
const easy = keep("8-s2", "settings.gd", [0, 2, 1]);
const large = split(easy[2], "func set_calm");
const still = keep("8-s2", "hud.gd");

export default {
  "1-s1": lesson(
    "1-s1",
    [
      say(
        "Every screen begins with simple boxes. A VBoxContainer puts things below each other. Name it Title.",
        "تبدأ كل شاشة بصناديق بسيطة. يضع VBoxContainer الأشياء بعضها تحت بعض. سمّه Title.",
        1,
      ),
      ["click", { item: "Main" }],
      ...add("VBoxContainer"),
      ...rename("Title"),
      say(
        "Inside it, a Label with the name of the game.",
        "وبداخله Label باسم اللعبة.",
        2,
      ),
      ...add("Label"),
      ...rename("Name"),
      ...text("Berry Night"),
      say(
        "And three buttons: Play, Settings and Quit. The box gives each of them its place.",
        "وثلاثة أزرار: Play وSettings وQuit. يمنح الصندوق كل زر مكانه.",
        3,
      ),
      ...["Play", "Settings", "Quit"].flatMap((name) => [
        ...select("Title"),
        ...add("Button"),
        ...rename(name),
        ...text(name),
      ]),
      say(
        "The whole menu still sits in the corner. Select Title, open the anchor presets, and choose Center.",
        "ما زالت القائمة كلها في الزاوية. حدد Title وافتح إعدادات المراسي الجاهزة واختر Center.",
        4,
      ),
      ...select("Title"),
      ...preset("Center"),
      say(
        "It is plain, but it has everything that a player needs here. The look comes later.",
        "إنها بسيطة، لكن فيها كل ما يحتاج إليه اللاعب هنا. أما الشكل فيأتي لاحقًا.",
        5,
      ),
      ...play(
        ["game", "point", "Title/Play"],
        wait(0.6),
        ["game", "point", "Title/Settings"],
        wait(0.6),
        ["game", "point", "Title/Quit"],
        wait(0.6),
      ),
    ],
    {
      has: {
        "main.tscn": [
          '[node name="Name" type="Label" parent="Title"',
          '[node name="Quit" type="Button" parent="Title"',
          "anchors_preset = 8",
          'text = "Berry Night"',
          'text = "Quit"',
        ],
      },
    },
  ),
  "1-s2": lesson("1-s2", [
    say(
      "Three pages lie on top of each other: the title, the settings and the credits. Only one should show.",
      "ثلاث صفحات بعضها فوق بعض: العنوان والإعدادات وأسماء الصانعين. يجب أن تظهر واحدة فقط.",
      1,
    ),
    ...play(wait(1.5)),
    say(
      "The list called way remembers where the player went. All buttons tell the same function their name.",
      "تتذكر القائمة way أين ذهب اللاعب. وتخبر كل الأزرار الدالة نفسها باسمها.",
      2,
    ),
    ...script("main.gd"),
    ...menu[0],
    say(
      "Settings and Credits open their page. Back goes back, and Quit closes the game.",
      "يفتح Settings وCredits صفحتيهما. ويعود Back إلى الخلف، ويغلق Quit اللعبة.",
      3,
    ),
    ...menu[1],
    say(
      "Opening adds a page to the way. Going back takes the last one away. So one Back works everywhere.",
      "يضيف الفتح صفحة إلى الطريق، ويزيل الرجوع آخر صفحة. لذلك يعمل زر رجوع واحد في كل مكان.",
      4,
    ),
    ...menu[2],
    ...menu[3],
    ...leave,
    say(
      "Open every page, and come back. No page is a dead end.",
      "افتح كل صفحة ثم ارجع. لا توجد صفحة بلا مخرج.",
      5,
    ),
    ...play(
      wait(0.5),
      early("Title/Settings"),
      early("Settings/Back"),
      early("Title/Credits"),
      early("Credits/Back"),
    ),
  ]),
  "2-s1": lesson(
    "2-s1",
    [
      say(
        "This display looks right, until the window has another shape. The counter stays in the middle, or is cut off.",
        "تبدو هذه الشاشة صحيحة حتى يتغير شكل النافذة. عندها يبقى العداد في الوسط أو يختفي جزء منه.",
        1,
      ),
      ...play(wait(1), ...shapes),
      say(
        "Every control hangs on anchors. Give Berries the anchors at the top right.",
        "كل عنصر معلّق بمراسٍ. أعطِ Berries المراسي في أعلى اليمين.",
        2,
      ),
      ...select("Berries"),
      ...preset("Top Right"),
      say(
        "And Pause the ones at the bottom right. The hearts are fine: the top left is where everything starts.",
        "وأعطِ Pause مراسي أسفل اليمين. القلوب في مكانها الصحيح: فأعلى اليسار هو نقطة البداية.",
        3,
      ),
      ...select("Pause"),
      ...preset("Bottom Right"),
      say(
        "Now try all shapes again: wide like a phone, and narrow like an old screen. Everything holds on to its corner.",
        "جرّب الآن كل الأشكال من جديد: عريضة كالهاتف وضيقة كشاشة قديمة. كل شيء يتمسك بزاويته.",
        4,
      ),
      ...play(wait(1), ...shapes),
    ],
    { has: { "main.tscn": ["anchors_preset = 1", "anchors_preset = 3"] } },
  ),
  "2-s2": lesson(
    "2-s2",
    [
      say(
        "The hearts touch the edge, and the sign cannot hold a long text. Other languages often need more room.",
        "تلامس القلوب الحافة، ولا تتسع اللافتة لنص طويل. وكثيرًا ما تحتاج اللغات الأخرى إلى مساحة أكبر.",
        1,
      ),
      ...play(wait(5)),
      say(
        "Edge is a MarginContainer. Give it 24 pixels on each side, and all that is in it moves away from the edge.",
        "Edge هو MarginContainer. أعطه 24 بكسل في كل جانب فيبتعد كل ما بداخله عن الحافة.",
        2,
      ),
      ...select("Edge"),
      ["unfold", "Theme Overrides", "theme_override_constants/margin_left"],
      ["unfold", "Constants", "theme_override_constants/margin_left"],
      ...["left", "top", "right", "bottom"].flatMap((side) =>
        number(
          "theme_override_constants/margin_" + side,
          24,
          0,
          side === "left" ? "Margin Left" : undefined,
        ),
      ),
      say(
        "Hang the sign at the bottom in the middle. From there, it grows upward, and never out of the screen.",
        "علّق اللافتة في أسفل الوسط. من هناك تكبر إلى الأعلى ولا تخرج من الشاشة أبدًا.",
        3,
      ),
      ...select("Sign"),
      ...preset("Center Bottom"),
      say(
        "Select Words. Let the text wrap between words, and give it a width of 480 pixels.",
        "حدد Words. اجعل النص ينتقل إلى سطر جديد بين الكلمات، وأعطه عرضًا قدره 480 بكسل.",
        4,
      ),
      ...select("Words"),
      ...pick("autowrap_mode", "Word (Smart)", "Autowrap Mode"),
      ["unfold", "Layout", "custom_minimum_size"],
      ...number("custom_minimum_size", 480, 0, "Custom Minimum Size"),
      say(
        "Short or long, the box makes room for its words. You never have to measure them.",
        "سواء كان النص قصيرًا أو طويلًا، يفسح الصندوق مكانًا لكلماته. لا تحتاج إلى قياسها أبدًا.",
        5,
      ),
      ...play(wait(6)),
    ],
    {
      has: {
        "main.tscn": [
          "margin_bottom = 24",
          "anchors_preset = 7",
          "autowrap_mode = 3",
          "custom_minimum_size = Vector2(480, 0)",
        ],
      },
    },
  ),
  "3-s1": lesson(
    "3-s1",
    [
      say(
        "Gray buttons in every menu. Changing each one by hand would take forever. A theme changes all of them.",
        "أزرار رمادية في كل قائمة. تغيير كل زر يدويًا يستغرق وقتًا طويلًا. السمة تغيّرها كلها.",
        1,
      ),
      ...play(wait(1.5)),
      say(
        "Select Main, and drag theme.tres into its Theme. Everything inside Main now uses it.",
        "حدد Main واسحب theme.tres إلى خاصية Theme. كل ما بداخل Main يستخدمها الآن.",
        2,
      ),
      ...select("Main"),
      ["unfold", "Theme", "theme"],
      ...drop("theme.tres", "theme", "Theme"),
      wait(0.6),
      say(
        "The theme takes the look of a button from button.tres. Open it, and give it a color of the night.",
        "تأخذ السمة شكل الزر من button.tres. افتحه وأعطه لونًا من ألوان الليل.",
        3,
      ),
      ["double", { item: "button.tres" }],
      wait(0.8),
      ...color("bg_color", "4a3f8f", "BG Color"),
      say(
        "Round the four corners. Look at the scene: one file, and every button changes with it.",
        "اجعل الزوايا الأربع مستديرة. انظر إلى المشهد: ملف واحد، وتتغير معه كل الأزرار.",
        4,
      ),
      ["unfold", "Corner Radius", "corner_radius_top_left"],
      ...["top_left", "top_right", "bottom_right", "bottom_left"].flatMap(
        (corner) => number("corner_radius_" + corner, 14),
      ),
      ["key", "Ctrl+S"],
      wait(0.6),
      say(
        "All pages have the same look now, also the ones that you will make later.",
        "لكل الصفحات الآن المظهر نفسه، وكذلك الصفحات التي ستصنعها لاحقًا.",
        5,
      ),
      ...play(
        wait(0.8),
        early("Title/Settings"),
        early("Settings/Back"),
        early("Title/Credits"),
      ),
    ],
    {
      has: {
        "main.tscn": ["theme = ExtResource("],
        "button.tres": ["corner_radius_bottom_left = 14"],
      },
    },
  ),
  "3-s2": lesson(
    "3-s2",
    [
      say(
        "Look at this menu for one second. What should you press? Everything looks equally important.",
        "انظر إلى هذه القائمة ثانية واحدة. ماذا تضغط؟ كل شيء يبدو بالأهمية نفسها.",
        1,
      ),
      ...play(wait(2)),
      say(
        "This theme has more kinds of text and buttons. Select Heading, and choose the type variation BigTitle.",
        "في هذه السمة أنواع أخرى من النصوص والأزرار. حدد Heading واختر النوع BigTitle.",
        2,
      ),
      ...under("Heading", "Title"),
      ...look("BigTitle"),
      say(
        "Play is what most people want, so it becomes the MainButton: larger, and in the only bright color.",
        "Play هو ما يريده معظم الناس، لذلك يصبح MainButton: أكبر وباللون الساطع الوحيد.",
        3,
      ),
      ...under("Play", "Title"),
      ...look("MainButton"),
      say(
        "Quit and Back are needed rarely. QuietButton keeps them readable, but they do not shout.",
        "نادرًا ما نحتاج إلى Quit وBack. يبقيهما QuietButton مقروءين لكن دون أن يلفتا النظر.",
        4,
      ),
      ...under("Quit", "Title"),
      ...look("QuietButton"),
      ...["Settings", "Credits"].flatMap((page) => [
        ...under("Heading", page),
        ...look("BigTitle"),
        ...under("Back", page),
        ...look("QuietButton"),
      ]),
      say(
        "Now the eye goes from the name to Play, and then to the rest. That is visual hierarchy.",
        "تنتقل العين الآن من الاسم إلى Play ثم إلى الباقي. هذا هو التسلسل البصري.",
        5,
      ),
      ...play(wait(1.5), early("Title/Settings"), early("Settings/Back")),
    ],
    {
      has: {
        "main.tscn": [
          'theme_type_variation = &"BigTitle"',
          'theme_type_variation = &"MainButton"',
          'theme_type_variation = &"QuietButton"',
        ],
      },
    },
  ),
  "4-s1": lesson("4-s1", [
    say(
      "The hedgehog eats berries, and the owl hurts it. But the display does not know: three hearts and a zero.",
      "يأكل القنفذ التوت وتؤذيه البومة. لكن الشاشة لا تعرف ذلك: ثلاثة قلوب وصفر.",
      1,
    ),
    ...play(...walk, wait(1)),
    say(
      "The world sends signals when something changes. Look at the three lines at the top.",
      "يرسل العالم إشارات عندما يتغير شيء. انظر إلى الأسطر الثلاثة في الأعلى.",
      2,
    ),
    ...script("world.gd"),
    lineWith(
      c.projects["4-s1"].end["world.gd"],
      "signal health_changed",
      "signal ended",
      "Signals",
    ),
    ["read"],
    ...toggle,
    say(
      "show_health gives every heart its picture: full, or empty.",
      "تعطي show_health كل قلب صورته: ممتلئ أو فارغ.",
      3,
    ),
    ...script("hud.gd"),
    ...shown[0],
    ...shown[1],
    say(
      "show_berries writes the number. The display never asks the world. It only shows what it is told.",
      "تكتب show_berries العدد. لا تسأل الشاشة العالم أبدًا، بل تعرض ما يُقال لها فقط.",
      4,
    ),
    ...shown[2],
    ...leave,
    say(
      "Main connects the two. Now berries count, and hearts get lost.",
      "تربط Main بين الاثنين. الآن يُحسب التوت وتُفقد القلوب.",
      5,
    ),
    ...script("main.gd"),
    ...keep("4-s1", "main.gd")[0],
    ...leave,
    ...play(...walk, wait(4.5)),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "The number is right, but did you see it change? Players look at the hedgehog, not at the corner.",
      "العدد صحيح، لكن هل لاحظت تغيره؟ ينظر اللاعبون إلى القنفذ لا إلى الزاوية.",
      1,
    ),
    ...play(...walk, wait(0.5)),
    say(
      "First, keep the last health. Only then can the display see that it became less.",
      "أولًا احتفظ بآخر قيمة للصحة. عندها فقط تعرف الشاشة أنها نقصت.",
      2,
    ),
    ...script("hud.gd"),
    ...juice[0],
    say(
      "hop makes a part larger, and lets it spring back. Movement catches the eye, even at the edge.",
      "تكبّر hop جزءًا ثم تدعه يرتد. تجذب الحركة العين حتى عند الحافة.",
      3,
    ),
    ...juice[2],
    say(
      "When a heart is lost, it hops, and the whole screen flashes red for half a second.",
      "عند فقدان قلب يقفز القلب، وتومض الشاشة كلها بالأحمر نصف ثانية.",
      4,
    ),
    ...juice[1],
    ...leave,
    say(
      "Now nobody misses it. A small answer for a berry, and a large one for the owl.",
      "لن يفوت ذلك أحدًا الآن. رد صغير لحبة التوت ورد كبير للبومة.",
      5,
    ),
    ...play(...walk, wait(4.5)),
  ]),
  "5-s1": lesson(
    "5-s1",
    [
      say(
        "The doorbell rings, and the owl does not care. Press Pause or Escape: nothing happens.",
        "يرن جرس الباب ولا تهتم البومة. اضغط Pause أو Escape: لا يحدث شيء.",
        1,
      ),
      ...play(
        tap("Title/Play", 0.4),
        go("Left", 0.6),
        press("Escape", 0.4),
        ["game", "tap", "Screen/Hud/Row/Pause"],
        wait(1.6),
      ),
      say(
        "Pause stops everything, also the menu. So Main always works on, and only World can be paused.",
        "يوقف الإيقاف المؤقت كل شيء حتى القائمة. لذلك تعمل Main دائمًا ويتوقف World وحده.",
        2,
      ),
      ...select("Main"),
      ["unfold", "Process", "process_mode"],
      ...pick("process_mode", "Always", "Mode"),
      ...select("World"),
      ["unfold", "Process", "process_mode"],
      ...pick("process_mode", "Pausable", "Mode"),
      say(
        "The button Pause opens its page. And one line pauses the game whenever any page is open.",
        "يفتح الزر Pause صفحته. ويوقف سطر واحد اللعبة كلما كانت أي صفحة مفتوحة.",
        3,
      ),
      ...script("main.gd"),
      ...breaks[0],
      ...stops[0],
      say(
        "ui_cancel is the Escape key. It opens the pause, and goes back from every other page.",
        "ui_cancel هو مفتاح Escape. يفتح الإيقاف المؤقت ويعود من كل صفحة أخرى.",
        4,
      ),
      ...stops[1],
      ...leave,
      say(
        "The owl hangs in the air. Look into the settings, go back twice, and it flies on.",
        "تتوقف البومة في الهواء. ادخل إلى الإعدادات وارجع مرتين، فتواصل طيرانها.",
        5,
      ),
      ...play(
        tap("Title/Play", 0.4),
        go("Left", 0.6),
        wait(0.7),
        press("Escape", 1.4),
        tap("Pause/Settings"),
        press("Escape"),
        press("Escape", 1.6),
      ),
    ],
    { has: { "main.tscn": ["process_mode = 3", "process_mode = 1"] } },
  ),
  "5-s2": lesson("5-s2", [
    say(
      "One wrong click on Main menu, and all your berries are gone. And after the last heart, the game just freezes.",
      "نقرة خاطئة واحدة على Main menu فيضيع كل توتك. وبعد آخر قلب تتجمد اللعبة فحسب.",
      1,
    ),
    ...play(
      tap("Title/Play", 0.3),
      ...walk,
      press("Escape", 0.8),
      tap("Pause/Home", 1.2),
    ),
    say(
      "Ask first, but only where something gets lost. Home opens the question, and Leave really leaves.",
      "اسأل أولًا، لكن فقط عندما يضيع شيء. يفتح Home السؤال، ويغادر Leave فعلًا.",
      2,
    ),
    ...script("main.gd"),
    ...ends[0],
    ...ends[1],
    ...ends[2],
    say(
      "At the end, a page counts the berries up. The largest button there is Play again.",
      "في النهاية تعدّ صفحة حبات التوت تصاعديًا. وأكبر زر فيها هو Play again.",
      3,
    ),
    ...ends[3],
    ...ends[4],
    ...leave,
    say(
      "The question names what gets lost. The safe answer is the large one, and Escape means no.",
      "يذكر السؤال ما سيضيع. الإجابة الآمنة هي الكبيرة، وEscape يعني لا.",
      4,
    ),
    ...play(
      tap("Title/Play", 0.3),
      ...walk,
      press("Escape", 0.8),
      tap("Pause/Home", 1.8),
      tap("Question/Back", 1),
      press("Escape", 0.6),
    ),
    say(
      "And when the night is over, one click starts the next one.",
      "وعندما تنتهي الليلة تبدأ نقرة واحدة الليلة التالية.",
      5,
    ),
    ...play(
      tap("Title/Play", 0.3),
      ...walk,
      wait(10.5),
      wait(1.5),
      tap("End/Again", 1.2),
    ),
  ]),
  "6-s1": lesson(
    "6-s1",
    [
      say(
        "Put the mouse away. With arrow keys or a controller, nothing in this menu moves.",
        "اترك الفأرة. لا يتحرك شيء في هذه القائمة بأسهم اللوحة أو بيد التحكم.",
        1,
      ),
      ...play(press("Down"), press("Down"), pad("a b"), wait(0.4)),
      say(
        "One control has the focus: it gets the keys. choose_first gives it to the first one of a page.",
        "عنصر واحد يملك التركيز: إليه تصل المفاتيح. تمنحه choose_first لأول عنصر في الصفحة.",
        2,
      ),
      ...script("main.gd"),
      ...focus[0],
      ...focus[5],
      ...focus[4],
      say(
        "Remember what was chosen on a page. Who comes back wants to go on in the same place.",
        "تذكّر ما كان محددًا في الصفحة. فمن يرجع يريد أن يواصل من المكان نفسه.",
        3,
      ),
      ...focus[3],
      say(
        "Godot already knows the arrows of a controller. Add its buttons: A chooses, and B goes back.",
        "يعرف Godot أسهم يد التحكم مسبقًا. أضف أزرارها: A يختار وB يعود.",
        4,
      ),
      ...focus[2],
      ...focus[1],
      ...leave,
      say(
        "The frame around the chosen button is far too weak. Open chosen.tres, and make its border white.",
        "الإطار حول الزر المحدد ضعيف جدًا. افتح chosen.tres واجعل حدّه أبيض.",
        5,
      ),
      ["double", { item: "chosen.tres" }],
      wait(0.8),
      ["unfold", "Border", "border_color"],
      ...color("border_color", "ffffff", "Border Color"),
      ["key", "Ctrl+S"],
      wait(0.5),
      say(
        "All of this with a controller. You always see where you are, and Settings is still chosen when you come back.",
        "كل هذا بيد التحكم. ترى دائمًا أين أنت، ويبقى Settings محددًا عندما ترجع.",
        6,
      ),
      ...play(
        wait(0.5),
        pad("down a", 0.9),
        pad("left left down b", 0.7),
        wait(0.6),
        pad("up a", 0.8),
        ["game", "stick", -1, 0, 0.7],
        ["game", "stick", 0.7, 0.7, 0.6],
        pad("b", 1),
      ),
    ],
    { has: { "chosen.tres": ["border_color = Color(1, 1, 1, 1)"] } },
  ),
  "6-s2": lesson("6-s2", [
    say(
      "Arrow keys, says the hint. That helps nobody who holds a phone or a controller.",
      "يقول التلميح: مفاتيح الأسهم. لا يفيد ذلك من يمسك هاتفًا أو يد تحكم.",
      1,
    ),
    ...play(
      tap("Title/Play", 0.6),
      [
        "game",
        "finger",
        [
          [150, 400],
          [230, 400],
        ],
        0.8,
      ],
      wait(1),
    ),
    say(
      "Write one hint for each device. The game starts with the keys.",
      "اكتب تلميحًا لكل جهاز. تبدأ اللعبة بالمفاتيح.",
      2,
    ),
    ...script("main.gd"),
    ...devices[0],
    ...devices[1],
    say(
      "Do not ask the players what they use. Just look at the last event: a key, a button or a finger.",
      "لا تسأل اللاعبين عما يستخدمونه. انظر فقط إلى آخر حدث: مفتاح أو زر أو إصبع.",
      3,
    ),
    ...kinds[0],
    say(
      "For touch, a stick appears, and all buttons get higher. A fingertip is much larger than a mouse arrow.",
      "عند اللمس تظهر عصا وتصبح كل الأزرار أعلى. فطرف الإصبع أكبر بكثير من سهم الفأرة.",
      4,
    ),
    ...kinds[1],
    ...leave,
    say(
      "A finger, a controller, the keys. The game changes with you, at any moment.",
      "إصبع أو يد تحكم أو مفاتيح. تتغير اللعبة معك في أي لحظة.",
      5,
    ),
    ...play(
      wait(0.5),
      ["game", "finger", ["Screen/Middle/Pages/Title/Settings"], 0.1],
      wait(0.8),
      ["game", "finger", ["Screen/Middle/Pages/Settings/Back"], 0.1],
      wait(0.8),
      ["game", "finger", ["Screen/Middle/Pages/Title/Play"], 0.1],
      wait(0.6),
      [
        "game",
        "finger",
        [
          [150, 400],
          [220, 400],
          [150, 460],
          [90, 400],
        ],
        0.6,
      ],
      wait(0.6),
      pad("b", 1.4),
      pad("a", 0.6),
      go("Right", 0.8),
      wait(0.8),
    ),
  ]),
  "7-s1": lesson(
    "7-s1",
    [
      say(
        "This slider can be moved, but it does nothing. Let us give it a voice, and a memory.",
        "يمكن تحريك هذا المنزلق لكنه لا يفعل شيئًا. لنعطه صوتًا وذاكرة.",
        1,
      ),
      ...play(tap("Title/Settings"), [
        "game",
        "slide",
        "Screen/Middle/Pages/Settings/Sound/Slider",
        0.3,
      ]),
      say(
        "A ConfigFile is a small text file. At the start, read the volume from it, or take 80.",
        "ملف ConfigFile ملف نصي صغير. في البداية اقرأ منه مستوى الصوت أو خذ 80.",
        2,
      ),
      ...script("settings.gd"),
      ...stays[0],
      say(
        "set_volume shows the number, changes the sound at once, and plays a tick, so that you hear your choice.",
        "تعرض set_volume الرقم وتغيّر الصوت فورًا وتشغّل نغمة قصيرة لتسمع اختيارك.",
        3,
      ),
      ...stays[1],
      say(
        "Then keep writes it down. There is no button Save that somebody could forget.",
        "ثم تحفظه keep. لا يوجد زر حفظ قد ينساه أحد.",
        4,
      ),
      ...stays[2],
      ...leave,
      say(
        "Louder, softer, and you hear every step.",
        "أعلى ثم أخفض، وتسمع كل خطوة.",
        5,
      ),
      ...play(
        tap("Title/Settings"),
        ...[0.96, 0.6, 0.3].flatMap((part) => [
          ["game", "slide", "Screen/Middle/Pages/Settings/Sound/Slider", part],
          wait(0.7),
        ]),
      ),
      say(
        "Close the game, and start it again. It still knows.",
        "أغلق اللعبة وشغّلها من جديد. ما زالت تتذكر.",
        6,
      ),
      ...play(tap("Title/Settings", 1.6)),
    ],
    { sound: true },
  ),
  "7-s2": lesson("7-s2", [
    say(
      "Some players use the left hand, others have another keyboard. So let them choose their own keys.",
      "بعض اللاعبين يستخدمون اليد اليسرى، وآخرون لديهم لوحة مفاتيح مختلفة. دعهم يختارون مفاتيحهم.",
      1,
    ),
    ...script("settings.gd"),
    ...keys[0],
    ...keys[1],
    say(
      "A click on a key button starts to wait. The next key that is pressed becomes the new one.",
      "تبدأ النقرة على زر المفتاح الانتظار. والمفتاح التالي الذي يُضغط يصبح الجديد.",
      2,
    ),
    ...waits[0],
    say(
      "set_key takes the old key out of the action, and puts the new one in. The controller stays as it is.",
      "تزيل set_key المفتاح القديم من الإجراء وتضع الجديد. وتبقى يد التحكم كما هي.",
      3,
    ),
    ...waits[1],
    say(
      "At the start, connect the four buttons, and load the keys from the file.",
      "في البداية اربط الأزرار الأربعة وحمّل المفاتيح من الملف.",
      4,
    ),
    ...keys[2],
    ...leave,
    say(
      "Left becomes A, and right becomes D. No other line of the game had to change.",
      "يصبح اليسار A واليمين D. لم يحتج أي سطر آخر في اللعبة إلى تغيير.",
      5,
    ),
    ...play(
      tap("Title/Settings", 0.6),
      tap("Settings/Keys/left", 0.8),
      press("A"),
      tap("Settings/Keys/right", 0.8),
      press("D"),
      tap("Settings/Back", 0.5),
      tap("Title/Play", 0.4),
      go("A", 0.7),
      go("D", 1.1),
      wait(0.5),
    ),
  ]),
  "8-s1": lesson(
    "8-s1",
    [
      say(
        "Some berries are rotten. Can you tell which ones? The key G takes the colors away, as some people see it.",
        "بعض التوت فاسد. هل تعرف أيّه؟ يزيل المفتاح G الألوان، فيقترب المشهد مما يراه بعض الناس.",
        1,
      ),
      ...play(tap("Title/Play", 1), press("G", 2.2), press("G", 0.6)),
      say(
        "Never tell something with color alone. Give World the other picture: these berries have a cross.",
        "لا تعبّر عن شيء باللون وحده. أعطِ World الصورة الأخرى: على هذا التوت علامة.",
        2,
      ),
      ...select("World"),
      ["show", { prop: "rotten" }, "Rotten"],
      [
        "drag",
        { item: "rotten_marked.svg" },
        { prop: "rotten", child: "EditorResourcePicker" },
      ],
      wait(0.6),
      say(
        "Now the text. Contrast compares how bright two colors are. From 4.5 on, small text is easy to read.",
        "والآن النص. يقارن التباين بين سطوع لونين. ابتداءً من 4.5 يسهل قراءة النص الصغير.",
        3,
      ),
      ...script("check.gd"),
      ...keep("8-s1", "check.gd")[0],
      ...leave,
      say(
        "Press C in the settings. The panel is too bright for these texts.",
        "اضغط C في الإعدادات. اللوحة ساطعة أكثر مما يناسب هذه النصوص.",
        4,
      ),
      ...play(tap("Title/Settings", 0.6), press("C", 0.6)),
      ["output", "Contrast"],
      ["read"],
      say(
        "Open panel.tres, and make it much darker.",
        "افتح panel.tres واجعلها أغمق بكثير.",
        5,
      ),
      ["double", { item: "panel.tres" }],
      wait(0.8),
      ...color("bg_color", "2a2350", "BG Color"),
      ["key", "Ctrl+S"],
      wait(0.5),
      say(
        "All texts are good now. And without any color, you still know what to eat.",
        "كل النصوص جيدة الآن. وحتى بلا ألوان تعرف ماذا تأكل.",
        6,
      ),
      ...play(
        tap("Title/Settings", 0.6),
        press("C", 0.8),
        tap("Settings/Back", 0.4),
        tap("Title/Play", 0.8),
        press("G", 2),
      ),
      ["show", { cls: "EditorLog" }, "Contrast"],
      ["read"],
    ],
    {
      has: {
        "main.tscn": ['path="res://rotten_marked.svg"'],
        "panel.tres": ["bg_color = Color(0.164"],
      },
    },
  ),
  "8-s2": lesson("8-s2", [
    say(
      "Two wishes that many games forget: larger text, and less movement. The page is ready for both.",
      "رغبتان تنساهما ألعاب كثيرة: نص أكبر وحركة أقل. الصفحة جاهزة لكلتيهما.",
      1,
    ),
    ...script("settings.gd"),
    ...easy[0],
    say(
      "Because of the theme, a few lines are enough. They change the size of every kind of text.",
      "بفضل السمة تكفي أسطر قليلة. فهي تغيّر حجم كل نوع من النصوص.",
      2,
    ),
    ...large[0],
    say(
      "set_group tells everything in the group moves to stay calm.",
      "تخبر set_group كل ما في المجموعة moves أن يبقى هادئًا.",
      3,
    ),
    ...large[1],
    say(
      "Load both at the start, like the volume.",
      "حمّل الاثنين في البداية مثل مستوى الصوت.",
      4,
    ),
    ...easy[1],
    ...leave,
    say(
      "The world already listens. In the display, hop now does nothing when it should be calm.",
      "العالم يستمع مسبقًا. وفي الشاشة لا تفعل hop شيئًا عندما يُطلب الهدوء.",
      5,
    ),
    ...script("hud.gd"),
    ...still[0],
    ...still[1],
    ...leave,
    say(
      "Every box makes room for the large text. And when the owl hits, the camera stays still.",
      "يفسح كل صندوق مكانًا للنص الكبير. وعندما تضرب البومة تبقى الكاميرا ثابتة.",
      6,
    ),
    ...play(
      tap("Title/Settings", 0.6),
      ["game", "slide", "Screen/Middle/Pages/Settings/Size/Slider", 0.96],
      wait(1),
      tap("Settings/Calm", 0.8),
      tap("Settings/Back", 1),
      tap("Title/Play", 4),
    ),
  ]),
};
