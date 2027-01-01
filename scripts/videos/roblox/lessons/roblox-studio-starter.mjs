// The videos of the course Roblox Studio Starter, by lesson and task.
import * as c from "../../../learning-content/roblox-starter.mjs";

const say = (en, ar, step) => ["say", en, ar, ...(step ? [step] : [])];
const wait = (seconds) => ["wait", seconds];
/** Where the camera stands, and what it looks at */
const view = (from, to, seconds = 1.2) => ["view", ...from, ...to, seconds];
const overview = view([26, 20, 16], [0, 3, -24], 0.1);
/** Shows a row of Properties, and then gives it a new value. */
const set = (path, name, value, label = name) => [
  ["item", label],
  ["props", path, [[name, value]], 0.9],
];
/** A row of Explorer while everything in it is closed */
const row = (number, label) => [
  "mark",
  [1262, 225 + number * 25, 330, 24],
  label,
];
const button = (x, label) => ["click", [x - 26, 88, 52, 66], label];
const PART = button(606, "Part");
const SCRIPT = button(868, "Script");
const ANCHOR = button(1274, "Anchor");
/** Starts the game. `acts` begin some seconds after the click. */
const play = (acts = [], seconds = 3.5) => ["play", seconds, acts, "Play"];
const until = (seconds) => ["until", seconds];
const stop = ["stop"];
const follow = ["look", 26, 22, 14, 0, 4, -26];
const walk = (x, z) => ["walk", x, z];
const hop = (x, z) => ["hop", x, z];
const climb = [walk(0, -9.5), hop(0, -18), hop(0, -30), hop(0, -42)];
/** A new script inside of something, with its code */
const inside = (path, name, code) => [
  ["select", path],
  wait(0.5),
  SCRIPT,
  wait(0.8),
  ...(name === "Script" ? [] : [["name", path + "/Script", name]]),
  ["edit", `${path}/${name}`],
  ["empty"],
  ["code", code],
];
const world = { output: false, properties: "only", before: [overview] };
const scripts = { output: false, before: [overview] };

/** Marks the lines from one text to the next place with another one. */
const line = (code, a, b, label) => {
  const rows = code.split("\n");
  const from = rows.findIndex((row) => row.includes(a));
  const to = rows.findIndex((row, n) => n >= from && row.includes(b));
  if (from < 0 || to < 0) throw Error(`Not in the code: ${a} … ${b}`);
  return ["line", from + 1, to + 1, label];
};

const gold = c.coins(false, false);
const counted = c.coins(true, false);
const shiny = c.coins(true, true);

export default {
  "1-s1": {
    ...world,
    steps: [
      say(
        "This is Roblox Studio with the template Baseplate: a large floor, and a pad on which players appear.",
        "هذا Roblox Studio مع القالب Baseplate: أرضية كبيرة ومنصة يظهر عليها اللاعبون.",
        1,
      ),
      view([40, 26, 40], [0, 0, 0], 3),
      say(
        "Look around. Hold the right mouse button to turn, and use W, A, S and D to fly.",
        "انظر حولك. اضغط زر الفأرة الأيمن مطولًا للدوران واستعمل W وA وS وD للطيران.",
        2,
      ),
      view([-30, 12, 30], [0, 2, 0], 3),
      view([26, 20, 16], [0, 3, -24], 2),
      say(
        "Select the floor. Properties shows all its settings. Give it a green color.",
        "حدد الأرضية. تعرض Properties كل إعداداتها. أعطها لونًا أخضر.",
        3,
      ),
      ["select", "Workspace/Baseplate"],
      wait(0.8),
      ...set("Workspace/Baseplate", "Color", c.colors.grass),
      say(
        "Press Play. Walk with W, A, S and D, and jump with Space.",
        "اضغط Play. امشِ بالمفاتيح W وA وS وD واقفز بمفتاح Space.",
        4,
      ),
      play([walk(8, -12), ["jump", 3], walk(-8, -12), walk(0, 0)], 2.5),
      until(11),
      stop,
      say(
        "Stop ends the test. What you change while the game runs is gone afterwards, so always stop first.",
        "يُنهي Stop الاختبار. ما تغيّره أثناء التشغيل يختفي بعده، لذلك أوقف أولًا دائمًا.",
        5,
      ),
      wait(1),
    ],
  },
  "1-s2": {
    ...world,
    steps: [
      say(
        "Everything in Roblox is built from parts. Press Part, and a block appears.",
        "كل شيء في Roblox يُبنى من أجزاء. اضغط Part فتظهر كتلة.",
        1,
      ),
      PART,
      ["name", "Workspace/Part", "Part"],
      ["select", "Workspace/Part"],
      say(
        "Give it the name Platform1. Scripts will look for exactly this name.",
        "أعطها الاسم Platform1. ستبحث السكربتات عن هذا الاسم بالضبط.",
        2,
      ),
      ...set("Workspace/Part", "Name", "Platform1"),
      say(
        "Roblox measures in studs. Make it 8 wide, 1 high and 8 deep, and put it in front of the pad.",
        "يقيس Roblox بوحدة stud. اجعل العرض 8 والارتفاع 1 والعمق 8 وضعها أمام المنصة.",
        3,
      ),
      ...set("Workspace/Platform1", "Size", [8, 1, 8]),
      ...set("Workspace/Platform1", "Position", c.spots.Platform1),
      say(
        "Press Anchor. Without it, the block falls down as soon as the game starts.",
        "اضغط Anchor. من دونه تسقط الكتلة بمجرد بدء اللعبة.",
        4,
      ),
      ANCHOR,
      ["props", "Workspace/Platform1", [["Anchored", true]], 0.3],
      ...set("Workspace/Platform1", "Color", c.colors.step),
      say("Press Play, and jump onto it.", "اضغط Play واقفز عليها.", 5),
      play([walk(0, -9.5), hop(0, -18), ["wait", 1]]),
      until(9),
      stop,
    ],
  },
  "2-s1": {
    ...world,
    steps: [
      say(
        "One platform is not a way yet. Select it, and press Ctrl D for a copy.",
        "منصة واحدة ليست طريقًا بعد. حددها واضغط Ctrl D لنسخها.",
        1,
      ),
      ["select", "Workspace/Platform1"],
      wait(0.6),
      ["copy", "Workspace/Platform1", "Platform1"],
      ["props", "Workspace/Platform1", [], 0],
      ["name", "Workspace/Platform1", "Platform2"],
      say(
        "Call it Platform2. It stands 3 studs higher and 12 further away.",
        "سمّها Platform2. تقع أعلى بثلاث وحدات وأبعد باثنتي عشرة.",
        2,
      ),
      ["select", "Workspace/Platform2"],
      ["item", "Name"],
      ...set("Workspace/Platform2", "Position", c.spots.Platform2),
      say(
        "The same once more: Platform3, again 3 higher and 12 further.",
        "مرة أخرى: Platform3 أعلى بثلاث وأبعد باثنتي عشرة أيضًا.",
        3,
      ),
      ["copy", "Workspace/Platform2", "Platform3"],
      ["item", "Name"],
      ...set("Workspace/Platform3", "Position", c.spots.Platform3),
      wait(1.6),
      ["select", ""],
      view([30, 16, -20], [0, 5, -30], 2),
      say(
        "Press Play, and climb. A character jumps a little more than 7 studs high, so 3 are easy.",
        "اضغط Play واصعد. تقفز الشخصية أعلى من 7 وحدات بقليل، لذلك 3 سهلة.",
        4,
      ),
      play([follow, ...climb, ["wait", 1]]),
      until(13),
      stop,
    ],
  },
  "2-s2": {
    ...world,
    steps: [
      say(
        "The same way can look like a garden or like a factory. The material decides.",
        "يمكن للطريق نفسه أن يبدو حديقة أو مصنعًا. المادة هي التي تقرر.",
        1,
      ),
      ["select", "Workspace/Platform1"],
      wait(0.6),
      ["item", "Material"],
      ["props", "Workspace/Platform1", [["Material", "Ice"]], 1.2],
      ["props", "Workspace/Platform1", [["Material", "Grass"]], 1.2],
      say(
        "Wood planks look like something you can stand on. Give them to all three platforms.",
        "تبدو ألواح الخشب WoodPlanks شيئًا يمكن الوقوف عليه. أعطها للمنصات الثلاث.",
        2,
      ),
      ["props", "Workspace/Platform1", [["Material", "WoodPlanks"]], 0.6],
      ["select", "Workspace/Platform2"],
      ["props", "Workspace/Platform2", [["Material", "WoodPlanks"]], 0.6],
      ["select", "Workspace/Platform3"],
      ["props", "Workspace/Platform3", [["Material", "WoodPlanks"]], 0.6],
      view([12, 9, -10], [0, 5, -32], 1.6),
      say(
        "Now the light. Select Lighting. ClockTime is the hour of the day.",
        "الآن الضوء. حدد Lighting. يمثل ClockTime ساعة اليوم.",
        3,
      ),
      ["select", "Lighting"],
      ["wheel", "propertiesWidgetPanel", 4],
      ["props", "Lighting", [["ClockTime", 6.4]], 1.4],
      ["props", "Lighting", [["ClockTime", 0]], 1.4],
      say(
        "16.5 is half past four: softer light and longer shadows.",
        "16.5 تعني الرابعة والنصف: ضوء أنعم وظلال أطول.",
        4,
      ),
      ["props", "Lighting", [["ClockTime", 16.5]], 1],
      say(
        "Press Play, and look at your sky steps in the evening sun.",
        "اضغط Play وانظر إلى خطواتك في ضوء المساء.",
        5,
      ),
      play([follow, ...climb, ["wait", 1]]),
      until(13),
      stop,
    ],
  },
  "3-s1": {
    makes: { "ServerScriptService/Blink": c.blink },
    prints: ["Hello from my first script"],
    before: [overview],
    steps: [
      say(
        "Scripts bring your world to life. Select ServerScriptService, and press Script.",
        "السكربتات تحيي عالمك. حدد ServerScriptService واضغط Script.",
        1,
      ),
      ["select", "ServerScriptService"],
      row(6, "ServerScriptService"),
      SCRIPT,
      wait(0.8),
      say(
        "Call it Blink, delete the example line, and write this. The first lines find the platform, and print a message.",
        "سمّه Blink واحذف سطر المثال واكتب هذا. السطور الأولى تجد المنصة وتطبع رسالة.",
        2,
      ),
      ["name", "ServerScriptService/Script", "Blink"],
      ["edit", "ServerScriptService/Blink"],
      ["empty"],
      ["code", c.blink.split("\n").slice(0, 3).join("\n") + "\n"],
      say(
        "while true repeats forever. task.wait gives the game a pause. Without it, Studio would freeze.",
        "تتكرر while true إلى الأبد. وتمنح task.wait اللعبة وقفة. من دونها يتجمد Studio.",
        3,
      ),
      ["code", "\n" + c.blink.split("\n").slice(4).join("\n")],
      line(c.blink, "while true", "end", "An endless loop"),
      say(
        "Press Play, and look at the first platform.",
        "اضغط Play وانظر إلى المنصة الأولى.",
        4,
      ),
      play([["look", 14, 10, -4, 0, 2, -18]], 3),
      until(7),
      say(
        "Your message is in Output. This is the quickest way to find out whether a script runs at all.",
        "رسالتك في Output. هذه أسرع طريقة لتعرف هل يعمل السكربت أصلًا.",
        5,
      ),
      ["mark", [5, 660, 640, 28], "Output"],
      wait(2),
      stop,
    ],
  },
  "3-s2": {
    ...scripts,
    makes: { "Workspace/Mover/Script": c.mover },
    steps: [
      say(
        "Behind the third platform, two new parts are waiting: the blue Mover and an island that is too far away.",
        "خلف المنصة الثالثة ينتظر جزآن جديدان: Mover الأزرق وجزيرة بعيدة جدًا.",
        1,
      ),
      view([30, 22, -36], [0, 7, -58], 2),
      wait(0.6),
      say(
        "This script belongs into the part itself. Select Mover, and press Script.",
        "هذا السكربت مكانه داخل الجزء نفسه. حدد Mover واضغط Script.",
        2,
      ),
      ["spot", "Workspace/Mover", "Mover"],
      SCRIPT,
      wait(0.8),
      say(
        "TweenService moves things softly. script.Parent is the part that the script lies in.",
        "تحرك TweenService الأشياء بنعومة. وscript.Parent هو الجزء الذي يوجد فيه السكربت.",
        3,
      ),
      ["edit", "Workspace/Mover/Script"],
      ["empty"],
      ["code", c.mover.split("\n").slice(0, 2).join("\n") + "\n"],
      say(
        "3 seconds for each way, minus 1 for again and again, and true for back.",
        "3 ثوانٍ لكل اتجاه، وناقص 1 للتكرار الدائم، وtrue للعودة.",
        4,
      ),
      ["code", "\n" + c.mover.split("\n").slice(3).join("\n")],
      line(c.mover, "local info", "local goal", "Time and goal"),
      say(
        "Press Play. It does not carry you, so walk along with it, and jump at the right moment.",
        "اضغط Play. إنها لا تحملك، لذلك امشِ معها واقفز في اللحظة المناسبة.",
        5,
      ),
      play([["look", 30, 22, -36, 0, 7, -58]], 3),
      until(11),
      stop,
    ],
  },
  "4-s1": {
    output: false,
    properties: "only",
    before: [view([12, 9, 4], [0, 2, -12], 0.1)],
    makes: { "Workspace/Coin/Script": c.coin },
    prints: ["Coin collected"],
    steps: [
      say(
        "Open the small arrow beside Part, and choose Sphere. Call it Coin.",
        "افتح السهم الصغير بجانب Part واختر Sphere. سمّها Coin.",
        1,
      ),
      button(612, "Part"),
      ["name", "Workspace/Part", "Coin"],
      ["select", "Workspace/Coin"],
      [
        "props",
        "Workspace/Coin",
        [
          ["Shape", "Ball"],
          ["Position", [0, 3, -9]],
          ["Anchored", true],
        ],
        0.1,
      ],
      ["item", "Name"],
      say("It is 2 studs large, and golden.", "حجمها وحدتان ولونها ذهبي.", 2),
      ...set("Workspace/Coin", "Size", [2, 2, 2]),
      ...set("Workspace/Coin", "Color", c.colors.coin),
      say(
        "Anchor holds it in the air. Switch CanCollide off, so that players walk through it.",
        "يثبتها Anchor في الهواء. أوقف CanCollide كي يمر اللاعبون عبرها.",
        3,
      ),
      ANCHOR,
      [
        "props",
        "Workspace/Coin",
        [
          ["Anchored", true],
          ["CanCollide", false],
        ],
        0.5,
      ],
      ["wheel", "propertiesWidgetPanel", 12],
      ["item", "CanCollide"],
      say(
        "With Coin selected, press Script. Touched tells us that something has touched the coin.",
        "اضغط Script وCoin محددة. يخبرنا Touched أن شيئًا لمس العملة.",
        4,
      ),
      ...inside("Workspace/Coin", "Script", c.coin),
      say(
        "It could be a falling block. So ask whether it belongs to a player, and only then remove the coin.",
        "قد تكون كتلة ساقطة. لذلك اسأل هل يخص لاعبًا، وعندها فقط أزل العملة.",
        5,
      ),
      line(c.coin, "local player", "coin:Destroy", "Is it a player?"),
      wait(1),
      say("Press Play, and take it.", "اضغط Play وخذها.", 6),
      play([["look", 12, 9, 4, 0, 2, -12], walk(0, -9), ["wait", 1]], 3.5),
      until(8),
      stop,
    ],
  },
  "4-s2": {
    ...scripts,
    makes: { "ServerScriptService/Coins": gold },
    steps: [
      say(
        "The folder Coins holds five coins without scripts. Delete the old one. We do not want five copies of a script.",
        "يضم المجلد Coins خمس عملات دون سكربتات. احذف القديمة. لا نريد خمس نسخ من سكربت.",
        1,
      ),
      ["select", "Workspace/Coin"],
      wait(0.8),
      ["remove", "Workspace", "Script"],
      ["props", "Workspace/Coin", [["Parent", false]], 0.1],
      wait(0.4),
      say(
        "Make a script with the name Coins in ServerScriptService. It finds the folder first.",
        "أنشئ سكربتًا باسم Coins في ServerScriptService. يجد المجلد أولًا.",
        2,
      ),
      ["select", "ServerScriptService"],
      SCRIPT,
      wait(0.8),
      ["name", "ServerScriptService/Script", "Coins"],
      ["edit", "ServerScriptService/Coins"],
      ["empty"],
      ["code", gold.split("\n").slice(0, 2).join("\n") + "\n"],
      say(
        "The function prepare does for any coin what the old script did for one.",
        "تفعل الدالة prepare لأي عملة ما فعله السكربت القديم لواحدة.",
        3,
      ),
      ["code", "\n" + gold.split("\n").slice(3, 11).join("\n") + "\n"],
      say(
        "And this loop calls it once for each coin in the folder.",
        "وهذه الحلقة تستدعيها مرة لكل عملة في المجلد.",
        4,
      ),
      ["code", "\n" + gold.split("\n").slice(12).join("\n")],
      line(gold, "for _, coin", "prepare(coin)", "For each coin"),
      wait(0.6),
      say(
        "Press Play, and collect on your way up. More coins need no more code.",
        "اضغط Play واجمع في طريقك إلى الأعلى. المزيد من العملات لا يحتاج إلى كود جديد.",
        5,
      ),
      play([follow, ...climb, ["wait", 0.8]]),
      until(13),
      stop,
    ],
  },
  "5-s1": {
    ...scripts,
    makes: { "ServerScriptService/Leaderboard": c.board(false) },
    steps: [
      say(
        "Roblox draws a leaderboard for you, when it finds a folder with the name leaderstats in a player.",
        "يرسم Roblox لوحة النقاط لك عندما يجد مجلدًا باسم leaderstats داخل اللاعب.",
        1,
      ),
      ["select", "ServerScriptService"],
      SCRIPT,
      wait(0.8),
      ["name", "ServerScriptService/Script", "Leaderboard"],
      ["edit", "ServerScriptService/Leaderboard"],
      ["empty"],
      say(
        "PlayerAdded happens for each new player. Make the folder, with small letters only.",
        "يحدث PlayerAdded لكل لاعب جديد. أنشئ المجلد بأحرف صغيرة فقط.",
        2,
      ),
      ["code", c.board(false).split("\n").slice(0, 6).join("\n") + "\n"],
      say(
        "An IntValue holds a whole number. Its name is the title of the column.",
        "يحمل IntValue عددًا صحيحًا. واسمه هو عنوان العمود.",
        3,
      ),
      ["code", "\n" + c.board(false).split("\n").slice(7).join("\n")],
      line(c.board(false), "local coins", "coins.Parent", "The column Coins"),
      wait(0.6),
      say(
        "Press Play. Your name stands at the top right, with 0 coins. Tab shows and hides the list.",
        "اضغط Play. يظهر اسمك أعلى اليمين مع 0 عملة. يُظهر Tab القائمة ويخفيها.",
        4,
      ),
      play([
        ["tab"],
        ["is", "me/leaderstats/Coins", "Value", "0"],
        ["wait", 1],
      ]),
      until(8),
      ["mark", [1000, 200, 246, 90], "Leaderboard"],
      wait(1),
      stop,
    ],
  },
  "5-s2": {
    ...scripts,
    before: [overview, ["open", "ServerScriptService/Coins"]],
    makes: { "ServerScriptService/Coins": counted },
    steps: [
      say(
        "Now each coin has to count. Open the script Coins with a double click.",
        "الآن يجب أن تُحسب كل عملة. افتح السكربت Coins بنقرة مزدوجة.",
        1,
      ),
      ["edit", "ServerScriptService/Coins"],
      wait(0.6),
      say(
        "Add 1 to Coins of the player who touched it.",
        "أضف 1 إلى Coins للاعب الذي لمسها.",
        2,
      ),
      [
        "swap",
        "if player then\n",
        "if player and coin.Parent then\n			player.leaderstats.Coins.Value += 1\n",
      ],
      line(counted, "Value += 1", "Value += 1", "One more"),
      say(
        "Both feet can touch a coin in the same moment. coin.Parent is empty after Destroy, so each coin counts only once.",
        "قد تلمس القدمان العملة في اللحظة نفسها. يصبح coin.Parent فارغًا بعد Destroy فتُحسب كل عملة مرة واحدة.",
        3,
      ),
      line(counted, "coin.Parent then", "coin.Parent then", "Only once"),
      wait(1.4),
      say(
        "Press Play. Four coins on the way, and the list shows 4.",
        "اضغط Play. أربع عملات في الطريق والقائمة تعرض 4.",
        4,
      ),
      play([
        follow,
        ["tab"],
        walk(0, -9),
        ["wait", 0.2],
        ...climb,
        ["wait", 0.4],
        ["is", "me/leaderstats/Coins", "Value", "4"],
        ["wait", 1],
      ]),
      until(15),
      stop,
    ],
  },
  "6-s1": {
    ...world,
    makes: { "Workspace/Lava/Script": c.lava },
    before: [view([44, 30, 10], [0, 2, -44], 0.1)],
    steps: [
      say(
        "Until now, a fall costs nothing. Add a part with the name Lava.",
        "حتى الآن لا يكلف السقوط شيئًا. أضف جزءًا باسم Lava.",
        1,
      ),
      PART,
      ["name", "Workspace/Part", "Lava"],
      ["select", "Workspace/Lava"],
      ["props", "Workspace/Lava", [["Anchored", true]], 0.1],
      ["item", "Name"],
      say(
        "Make it 60 wide and 84 long, but only half a stud high, and put it under your way.",
        "اجعل عرضها 60 وطولها 84 وارتفاعها نصف وحدة فقط وضعها تحت طريقك.",
        2,
      ),
      ...set("Workspace/Lava", "Size", [60, 0.5, 84]),
      ...set("Workspace/Lava", "Position", [0, 0.25, -54]),
      say(
        "A red color, and the material Neon, which glows.",
        "لون أحمر والمادة Neon المتوهجة.",
        3,
      ),
      ...set("Workspace/Lava", "Color", c.colors.lava),
      ...set("Workspace/Lava", "Material", "Neon"),
      say(
        "Its script looks for a Humanoid. This is the part of a character that has health. 0 means: once more, please.",
        "يبحث سكربتها عن Humanoid. إنه الجزء الذي يحمل صحة الشخصية. 0 تعني: مرة أخرى من فضلك.",
        4,
      ),
      ...inside("Workspace/Lava", "Script", c.lava),
      line(c.lava, "local humanoid", "Health = 0", "Health"),
      wait(0.8),
      say(
        "Press Play, and step on it once. Now each jump matters.",
        "اضغط Play وامشِ عليها مرة. الآن لكل قفزة أهمية.",
        5,
      ),
      play(
        [["dies"], ["look", 20, 14, 4, 0, 2, -14], walk(7, -18), ["wait", 5]],
        3,
      ),
      until(12),
      stop,
    ],
  },
  "6-s2": {
    ...scripts,
    makes: { "Workspace/Checkpoint/Script": c.checkpoint },
    steps: [
      say(
        "Who falls at the end does not want to begin from the start. The white pad on Platform3 will be a checkpoint.",
        "من يسقط في النهاية لا يريد البدء من جديد. ستكون المنصة البيضاء على Platform3 نقطة حفظ.",
        1,
      ),
      view([16, 16, -30], [0, 8, -42], 1.6),
      ["spot", "Workspace/Checkpoint", "Checkpoint"],
      say(
        "reached is a list of players who were here. The pad turns blue, so that everybody can see that it works.",
        "reached قائمة باللاعبين الذين وصلوا إلى هنا. وتصبح المنصة زرقاء ليرى الجميع أنها تعمل.",
        2,
      ),
      SCRIPT,
      wait(0.8),
      ["edit", "Workspace/Checkpoint/Script"],
      ["empty"],
      ["code", c.checkpoint.split("\n").slice(0, 11).join("\n") + "\n"],
      say(
        "CharacterAdded happens after each new start. Whoever is in the list gets a place above the checkpoint.",
        "يحدث CharacterAdded بعد كل بداية جديدة. من في القائمة يحصل على مكان فوق نقطة الحفظ.",
        3,
      ),
      ["code", "\n" + c.checkpoint.split("\n").slice(12).join("\n")],
      line(
        c.checkpoint,
        "if reached",
        "character:PivotTo",
        "Back to the checkpoint",
      ),
      wait(0.6),
      say(
        "Press Play. Touch the pad, jump into the lava, and look where you wake up.",
        "اضغط Play. المس المنصة واقفز في الحمم وانظر أين تستيقظ.",
        4,
      ),
      play([
        ["dies"],
        ["look", 30, 24, -10, 0, 5, -36],
        ...climb,
        ["wait", 0.5],
        ["hop", 9, -42],
        ["wait", 6],
      ]),
      until(22),
      stop,
    ],
  },
  "7-s1": {
    ...scripts,
    before: [overview, ["open", "ServerScriptService/Coins"]],
    makes: { "ServerScriptService/Coins": shiny },
    steps: [
      say(
        "A coin that only disappears is sad. Let it answer with stars and a sound. Debris will tidy up.",
        "عملة تختفي فقط أمر محزن. اجعلها تجيب بنجوم وصوت. وسيتولى Debris التنظيف.",
        1,
      ),
      ["edit", "ServerScriptService/Coins"],
      ["caret", 1, -1],
      ["code", '\nlocal Debris = game:GetService("Debris")'],
      say(
        "An Attachment is a place without a body. A ParticleEmitter on it throws golden stars in all directions.",
        "الـ Attachment مكان بلا جسم. وعليه ParticleEmitter يرمي نجومًا ذهبية في كل الاتجاهات.",
        2,
      ),
      ["caret", 3, -1],
      ["code", "\n" + shiny.split("\n").slice(3, 17).join("\n") + "\n"],
      say(
        "A Sound at the same place plays a short tone that every Studio has. After two seconds, all of it is removed.",
        "ويشغّل Sound في المكان نفسه نغمة قصيرة موجودة في كل Studio. وبعد ثانيتين يُزال كل شيء.",
        3,
      ),
      ["code", "\n" + shiny.split("\n").slice(18, 28).join("\n")],
      say(
        "Call sparkle before the coin goes away, because it still knows its place.",
        "استدعِ sparkle قبل أن تختفي العملة لأنها ما زالت تعرف مكانها.",
        4,
      ),
      ["swap", "Value += 1\n", "Value += 1\n			sparkle(coin.Position)\n"],
      wait(0.6),
      say("Press Play, and collect.", "اضغط Play واجمع.", 5),
      play([
        ["look", 14, 11, -6, 0, 4, -20],
        walk(0, -9.5),
        hop(0, -18),
        hop(0, -30),
        ["wait", 1],
      ]),
      until(11),
      stop,
    ],
  },
  "7-s2": {
    ...scripts,
    before: [view([10, 14, 20], [-10, 0, -4], 0.1)],
    makes: { "Workspace/SpeedPad/Script": c.boost },
    steps: [
      say(
        "The violet pad beside the start will make players fast. Select SpeedPad, and press Script.",
        "ستجعل المنصة البنفسجية بجانب البداية اللاعبين سريعين. حدد SpeedPad واضغط Script.",
        1,
      ),
      ["spot", "Workspace/SpeedPad", "SpeedPad"],
      SCRIPT,
      wait(0.8),
      say(
        "WalkSpeed is 16 for everybody at the start. Only whoever is not fast yet gets 40.",
        "يكون WalkSpeed عند الجميع 16 في البداية. ومن ليس سريعًا بعد فقط يحصل على 40.",
        2,
      ),
      ["edit", "Workspace/SpeedPad/Script"],
      ["empty"],
      ["code", c.boost.split("\n").slice(0, 6).join("\n") + "\n"],
      say(
        "After three seconds, the speed goes back. A gift with an end stays exciting.",
        "بعد ثلاث ثوانٍ تعود السرعة. الهدية التي لها نهاية تبقى مثيرة.",
        3,
      ),
      ["code", c.boost.split("\n").slice(6).join("\n")],
      line(c.boost, "task.wait(3)", "WalkSpeed = 16", "Three seconds"),
      say(
        "Press Play, and run over the pad.",
        "اضغط Play واركض فوق المنصة.",
        4,
      ),
      play(
        [
          ["look", 20, 24, 34, -6, 0, 0],
          walk(-12, 0),
          walk(-12, 40),
          walk(20, 20),
          walk(0, 10),
        ],
        3,
      ),
      until(13),
      stop,
    ],
  },
  "8-s1": {
    ...scripts,
    makes: {
      "Workspace/Gate/Script": c.gate,
      "StarterGui/Finish/Words/LocalScript": c.message,
    },
    steps: [
      say(
        "A game needs a goal. The golden gate on the island opens only for players with five coins.",
        "تحتاج اللعبة إلى هدف. البوابة الذهبية على الجزيرة للاعبين الذين معهم خمس عملات فقط.",
        1,
      ),
      view([20, 18, -52], [0, 11, -78], 2),
      ["spot", "Workspace/Gate", "Gate"],
      SCRIPT,
      wait(0.8),
      say(
        "If there are at least five, the player gets an attribute: Won.",
        "إذا كانت خمسًا على الأقل يحصل اللاعب على سمة: Won.",
        2,
      ),
      ["edit", "Workspace/Gate/Script"],
      ["empty"],
      ["code", c.gate],
      line(c.gate, ">= 5", "SetAttribute", "Five coins"),
      wait(0.6),
      say(
        "The screen belongs to each player alone. So the label Words in StarterGui gets a LocalScript.",
        "الشاشة تخص كل لاعب وحده. لذلك يحصل العنصر Words في StarterGui على LocalScript.",
        3,
      ),
      ["select", "StarterGui/Finish/Words"],
      row(8, "StarterGui"),
      ["make", "LocalScript", "LocalScript", "StarterGui/Finish/Words"],
      ["edit", "StarterGui/Finish/Words/LocalScript"],
      ["empty"],
      ["code", c.message],
      say(
        "It waits until Won changes, and then shows the words.",
        "ينتظر حتى تتغير Won ثم يعرض الكلمات.",
        4,
      ),
      line(c.message, "player:Get", "label.Visible", "Show the words"),
      wait(1),
      say(
        "Press Play, and take the whole way with all five coins.",
        "اضغط Play واقطع الطريق كله مع العملات الخمس.",
        5,
      ),
      play([
        follow,
        ...climb,
        ["ride"],
        ["look", 22, 20, -50, 0, 10, -76],
        walk(6, -72),
        walk(0, -78),
        ["is", "me/PlayerGui/Finish/Words", "Visible", "true"],
        ["wait", 2],
      ]),
      until(34),
      stop,
    ],
  },
  "8-s2": {
    ...scripts,
    before: [overview, ["open", "ServerScriptService/Leaderboard"]],
    makes: { "ServerScriptService/Leaderboard": c.board(true) },
    steps: [
      say(
        "One number makes people try again: the time. Open the script Leaderboard.",
        "رقم واحد يجعل الناس يحاولون من جديد: الوقت. افتح السكربت Leaderboard.",
        1,
      ),
      ["edit", "ServerScriptService/Leaderboard"],
      wait(0.5),
      say(
        "Add a second column with the name Time.",
        "أضف عمودًا ثانيًا باسم Time.",
        2,
      ),
      ["caret", 10, -1],
      ["code", "\n" + c.board(true).split("\n").slice(10, 14).join("\n")],
      say(
        "Count the seconds until the player has won, or has left the game.",
        "عُدّ الثواني حتى يفوز اللاعب أو يغادر اللعبة.",
        3,
      ),
      ["code", "\n" + c.board(true).split("\n").slice(14, 19).join("\n")],
      line(
        c.board(true),
        "while player.Parent",
        "seconds.Value",
        "Until the player wins",
      ),
      wait(0.6),
      say(
        "This is your whole game. Play it from the start to the gate, and note your time.",
        "هذه لعبتك كاملة. العبها من البداية إلى البوابة وسجّل وقتك.",
        4,
      ),
      play([
        follow,
        ["tab"],
        ...climb,
        ["ride"],
        ["look", 22, 20, -50, 0, 10, -76],
        walk(6, -72),
        walk(0, -78),
        ["is", "me/PlayerGui/Finish/Words", "Visible", "true"],
        ["wait", 2],
      ]),
      until(36),
      stop,
      say(
        "Save it with File, Save to File. Publishing is a step of its own, for when you want to show it to others.",
        "احفظها من File ثم Save to File. والنشر خطوة مستقلة عندما تريد عرضها على الآخرين.",
        5,
      ),
      wait(1),
    ],
  },
};
