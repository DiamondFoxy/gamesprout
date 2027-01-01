// The videos of the course Farming Game in Godot, by lesson and task.
import * as c from "../../../learning-content/farm.mjs";
import { lineWith, pieces, run, say, stop } from "../moves.mjs";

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
const farm = (words) => ["game", "farm", words];
const set = (line) => ["game", "set", line];
const fast = (times) => ["game", "fast", times];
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
  ["click", { tab: "2D" }],
  wait(0.6),
  ["click", { item: "Meadow" }],
  ["click", { text: "View" }],
  ["menu", "Frame Selection"],
  wait(0.4),
];
const attach = (again) => [
  ["click", { tip: "Attach a new or existing script" }, "Attach Script"],
  wait(0.8),
  // Without a template. The second time, the dialog still knows this.
  ...(again ? [] : [["click", { at: [804, 401] }]]),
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
const lesson = (task, steps) => ({
  renderer: c.renderer(),
  place: [480, 300, 960, 540],
  files: c.filesOf(task),
  settings: c.settingsOf(task),
  before: open,
  steps,
  makes: Object.fromEntries(
    Object.entries(c.projects[task].end).filter(
      ([name, text]) =>
        name.endsWith(".gd") && text !== c.projects[task].start[name],
    ),
  ),
});
const many = (list) => list.flat();
const part = (task, name, first, last, label) => [
  lineWith(end(task, name), first, last, label),
  wait(0.9),
];
const change = (task, name) => [...script(name), ...many(keep(task, name))];

const rabbit = fresh(
  "1-s1",
  "rabbit.gd",
  "func _process",
  "# The stronger",
  "func cell_ahead",
);
const soil = fresh("1-s2", "field.gd", "func _draw");
const tools = fresh("1-s2", "main.gd", "func _unhandled");
const hen = fresh("6-s2", "hen.gd", "func lay");

export default {
  "1-s1": lesson("1-s1", [
    say(
      "A house, a field and a rabbit. The white frame in front of it will show which place it is going to work on. Select Rabbit, and attach a script.",
      "بيت وحقل وأرنب. يُظهر الإطار الأبيض أمامه المكان الذي سيعمل عليه. حدد Rabbit وأرفق سكربتًا.",
      1,
    ),
    ["click", { item: "Rabbit" }],
    wait(0.5),
    ...attach(),
    ...rabbit[0],
    say(
      "It walks with the arrow keys, and stays on the farm.",
      "يمشي بمفاتيح الأسهم ويبقى في المزرعة.",
      2,
    ),
    ...rabbit[1],
    say(
      "facing is the direction of the last step: one cell to the side, up or down. cell_ahead is the cell in front of it.",
      "facing هو اتجاه آخر خطوة: خلية جانبًا أو أعلى أو أسفل. وcell_ahead هي الخلية أمامه.",
      3,
    ),
    ...rabbit[2],
    ...rabbit[3],
    ...part(
      "1-s1",
      "rabbit.gd",
      "if absf(way.x)",
      "signf(way.y)",
      "Where does it look?",
    ),
    ...leave,
    say(
      "Run the game. The frame jumps from cell to cell.",
      "شغّل اللعبة. يقفز الإطار من خلية إلى أخرى.",
      4,
    ),
    ...play(
      farm("@6,4 @9,4 @9,6 @5,6"),
      wait(0.5),
      is(
        "$Rabbit.facing.x == -1",
        "$Rabbit/Mark.global_position.x == $Rabbit.cell_ahead().x * 60 + 2",
        "$Rabbit.position.x < 420",
      ),
    ),
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "The field has to remember what happens on each cell. A dictionary is made for this: the cell is the key.",
      "يجب أن يتذكر الحقل ما يحدث في كل خلية. الـ Dictionary مناسب لذلك: الخلية هي المفتاح.",
      1,
    ),
    ["click", { item: "Field" }],
    wait(0.4),
    ...attach(),
    ...soil[0],
    say(
      "It draws itself: a brown square with three furrows for each tilled cell.",
      "يرسم نفسه: مربع بني بثلاثة أثلام لكل خلية محروثة.",
      2,
    ),
    ...soil[1],
    ...leave,
    say(
      "Main gets the tools. For now, there is only a hoe.",
      "يحصل Main على الأدوات. الآن هناك معول فقط.",
      3,
    ),
    ["click", { item: "Main" }],
    ...attach(true),
    ...tools[0],
    say(
      "The number keys choose a tool, and Space uses it on the cell in front of the rabbit.",
      "تختار مفاتيح الأرقام أداة ويستعملها Space على الخلية أمام الأرنب.",
      4,
    ),
    ...tools[1],
    ...leave,
    say(
      "Run the game, and till four cells.",
      "شغّل اللعبة واحرث أربع خلايا.",
      5,
    ),
    ...play(farm("6,3 7,3 8,3 8,4"), wait(0.5), is("$Field.soil.size() == 4")),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "crops.gd knows all plants: how many days they need, what the seed costs, and what they bring.",
      "يعرف crops.gd كل النباتات: كم يومًا تحتاج وكم يكلف بذرها وكم تجلب.",
      1,
    ),
    ...script("crops.gd"),
    ...part("2-s1", "crops.gd", "const ALL", "}", "All plants"),
    wait(0.8),
    ...leave,
    say(
      "In field.gd, each cell gets a crop and an age. sow works only on tilled soil that is still empty.",
      "في field.gd تحصل كل خلية على نبات وعمر. لا تعمل sow إلا على أرض محروثة وفارغة.",
      2,
    ),
    ...change("2-s1", "field.gd"),
    say(
      "Keep the pictures in a constant. A picture that is loaded only for drawing is thrown away at once, and you see a white square.",
      "احتفظ بالصور في ثابت. الصورة التي تُحمّل للرسم فقط تُرمى فورًا فترى مربعًا أبيض.",
      3,
    ),
    ...part("2-s1", "field.gd", "const PICTURES", "}", "Keep the pictures"),
    ...leave,
    say(
      "The seeds are a second tool in main.gd. Run the game, and sow.",
      "البذور أداة ثانية في main.gd. شغّل اللعبة وازرع.",
      4,
    ),
    ...change("2-s1", "main.gd"),
    ...leave,
    ...play(
      farm("6,3 7,3 8,3 2 8,3 7,3"),
      wait(0.8),
      is("$Field.soil[Vector2i(7, 3)].crop == 'turnip'"),
    ),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "Plants need water. In field.gd, a cell can be wet, and then it is darker.",
      "تحتاج النباتات إلى ماء. في field.gd يمكن أن تكون الخلية رطبة فتصبح أغمق.",
      1,
    ),
    ...change("2-s2", "field.gd"),
    ...part("2-s2", "field.gd", "func pour", "return true", "Water"),
    ...leave,
    say(
      "In main.gd, the can is the third tool. match chooses what to do, by the name of the tool.",
      "في main.gd الإبريق هو الأداة الثالثة. تختار match ما يجب فعله حسب اسم الأداة.",
      2,
    ),
    ...change("2-s2", "main.gd"),
    ...part(
      "2-s2",
      "main.gd",
      "match what",
      "sow(cell, what)",
      "One tool, one action",
    ),
    ...leave,
    say(
      "Run the game: till, sow and water.",
      "شغّل اللعبة: احرث وازرع واسقِ.",
      3,
    ),
    ...play(
      farm("6,3 7,3 2 7,3 6,3 3 6,3 7,3"),
      wait(0.8),
      is("$Field.soil[Vector2i(7, 3)].wet"),
    ),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "A day lasts from 6 in the morning until 10 in the evening. An hour needs four seconds.",
      "يستمر اليوم من السادسة صباحًا حتى العاشرة مساءً. وتحتاج الساعة إلى أربع ثوانٍ.",
      1,
    ),
    ...script("main.gd"),
    ...many(keep("3-s1", "main.gd")),
    say(
      "hour is a number with a fraction. 9.5 is half past nine. The text shows the whole part, and the rest in steps of ten minutes.",
      "hour عدد كسري. 9.5 تعني التاسعة والنصف. يعرض النص الجزء الصحيح والباقي بخطوات من عشر دقائق.",
      2,
    ),
    ...part("3-s1", "main.gd", "hour += delta", "Clock.text", "The clock"),
    ...leave,
    say(
      "Run the game, here ten times as fast.",
      "شغّل اللعبة، هنا أسرع عشر مرات.",
      3,
    ),
    ...play(fast(10), wait(7), is("day == 2")),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "Nothing grows while you watch. It grows over night, and only where it was wet.",
      "لا شيء ينمو وأنت تنظر. ينمو في الليل وفقط حيث كانت الأرض رطبة.",
      1,
    ),
    ...change("3-s2", "field.gd"),
    ...part("3-s2", "field.gd", "func grow", "wet = false", "Over night"),
    ...leave,
    say(
      "sleep begins a new day. It happens at 10 in the evening, or when the rabbit goes to its door.",
      "تبدأ sleep يومًا جديدًا. يحدث ذلك في العاشرة مساءً أو عندما يذهب الأرنب إلى بابه.",
      2,
    ),
    ...change("3-s2", "main.gd"),
    ...part("3-s2", "main.gd", "func sleep", "show_all", "A new day"),
    ...leave,
    say(
      "Run the game: sow, water and sleep. The dry cell stays as it was.",
      "شغّل اللعبة: ازرع واسقِ ونم. تبقى الخلية الجافة كما كانت.",
      3,
    ),
    ...play(
      farm("5,3 6,3 2 6,3 5,3 3 5,3 2,2"),
      wait(1.2),
      is(
        "day == 2",
        "$Field.soil[Vector2i(5, 3)].age == 1",
        "$Field.soil[Vector2i(6, 3)].age == 0",
      ),
    ),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "After two wet days, a turnip is ripe. harvest takes it, and the soil stays tilled.",
      "بعد يومين رطبين تنضج اللفتة. تأخذها harvest وتبقى الأرض محروثة.",
      1,
    ),
    ...change("4-s1", "field.gd"),
    ...leave,
    say(
      "In main.gd, a ripe plant comes first, whatever tool is chosen. Nobody wants to dig up a turnip.",
      "في main.gd النبات الناضج أولًا مهما كانت الأداة. لا أحد يريد حرث لفتة.",
      2,
    ),
    ...change("4-s1", "main.gd"),
    ...part(
      "4-s1",
      "main.gd",
      "if $Field.is_ripe",
      "		return",
      "Ripe plants first",
    ),
    say(
      "take puts it into the bag, and say shows a short message that fades away.",
      "تضعها take في الحقيبة وتعرض say رسالة قصيرة تتلاشى.",
      3,
    ),
    ...part("4-s1", "main.gd", "func take", "show_all", "Into the bag"),
    ...leave,
    say(
      "Run the game, and grow your first turnip.",
      "شغّل اللعبة وازرع أول لفتة.",
      4,
    ),
    ...play(
      farm("5,3 2 5,3 3 5,3 2,2 0.6s 5,3 2,2 0.6s 5,3"),
      wait(1),
      is("bag.turnip == 1"),
    ),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "The clock says it, but nobody feels it: evening. Light is a CanvasModulate. Its color lies over the whole picture.",
      "الساعة تقول ذلك لكن لا أحد يشعر به: المساء. Light عقدة CanvasModulate لونها يغطي الصورة كلها.",
      1,
    ),
    ["click", { item: "Light" }],
    wait(0.8),
    ...script("main.gd"),
    ...many(keep("4-s2", "main.gd")),
    say(
      "light_at goes softly from one color to the next. The screen with the numbers is a layer of its own, and stays bright.",
      "تنتقل light_at بنعومة من لون إلى آخر. والشاشة بالأرقام طبقة مستقلة تبقى ساطعة.",
      2,
    ),
    ...part(
      "4-s2",
      "main.gd",
      "func light_at",
      "(now - 19.5)",
      "From blue to orange",
    ),
    ...leave,
    say(
      "Run the game, here ten times as fast.",
      "شغّل اللعبة، هنا أسرع عشر مرات.",
      3,
    ),
    ...play(fast(10), wait(6), is("$Light.color.b < 0.97")),
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "The wooden box beside the house takes everything. What lies in the bag becomes coins.",
      "الصندوق الخشبي بجانب البيت يأخذ كل شيء. ما في الحقيبة يصبح نقودًا.",
      1,
    ),
    ["click", { item: "Box" }],
    wait(0.5),
    ...change("5-s1", "main.gd"),
    say(
      "sell looks up the price of each thing, and empties the bag.",
      "تبحث sell عن سعر كل شيء وتفرغ الحقيبة.",
      2,
    ),
    ...part("5-s1", "main.gd", "func sell", "show_all", "Sell everything"),
    ...leave,
    say(
      "Run the game. Here, three turnips and a pumpkin are in the bag already.",
      "شغّل اللعبة. هنا في الحقيبة ثلاث لفتات ويقطينة.",
      3,
    ),
    ...play(
      set('bag = {"turnip": 3, "pumpkin": 1}'),
      ["game", "call", "show_all"],
      wait(1),
      farm("2,5"),
      wait(1.2),
      is("coins == 208", "bag.is_empty()"),
    ),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "With coins, you can buy seeds. A dictionary counts them, and each buy takes the price.",
      "بالنقود تشتري البذور. يعدها Dictionary وكل شراء يأخذ السعر.",
      1,
    ),
    ...script("main.gd"),
    ...many(keep("5-s2", "main.gd")),
    ...part("5-s2", "main.gd", "func buy", "show_all", "Buy a seed"),
    say(
      "The three buttons lie in Shop. In _ready, each one is connected with its own name.",
      "الأزرار الثلاثة في Shop. في _ready يُربط كل منها باسمه.",
      2,
    ),
    ...part(
      "5-s2",
      "main.gd",
      "for button in $Screen/Shop",
      "buy.bind",
      "Three buttons",
    ),
    say(
      "A button that is too expensive is locked. So nobody has to try.",
      "الزر الغالي يُقفل. هكذا لا يحتاج أحد إلى التجربة.",
      3,
    ),
    ...part(
      "5-s2",
      "main.gd",
      "button.disabled",
      "button.disabled",
      "Too expensive",
    ),
    ...leave,
    say(
      "Run the game, and buy a sunflower.",
      "شغّل اللعبة واشترِ زهرة دوار الشمس.",
      4,
    ),
    ...play(
      ["game", "tap", "Screen/Shop/Sunflower"],
      wait(0.6),
      farm("7,3 3 7,3"),
      wait(0.8),
      is("coins == 10", "$Field.soil[Vector2i(7, 3)].crop == 'sunflower'"),
    ),
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "Three of ten mornings are rainy. Then all tilled cells are wet, and you have time for something else.",
      "ثلاثة من كل عشرة أصباح ممطرة. عندها تكون كل الخلايا المحروثة رطبة ولديك وقت لشيء آخر.",
      1,
    ),
    ...script("main.gd"),
    ...many(keep("6-s1", "main.gd")),
    say(
      "randf gives a number between 0 and 1. Smaller than 0.3 means rain. Rain is a particle system that is ready.",
      "تعطي randf رقمًا بين 0 و1. أصغر من 0.3 يعني المطر. وRain نظام جسيمات جاهز.",
      2,
    ),
    ...part("6-s1", "main.gd", "raining = randf", "pour(cell)", "Weather"),
    ...leave,
    say(
      "Run the game. We sleep here until it rains.",
      "شغّل اللعبة. ننام هنا حتى تمطر.",
      3,
    ),
    ...play(
      farm("5,3 6,3 7,3"),
      ["game", "rainy"],
      wait(2.5),
      is("raining", "$Field.soil[Vector2i(5, 3)].wet"),
    ),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "A farm needs somebody who lives there. Attach a script to Hen. It walks to a place, and then chooses another one.",
      "تحتاج المزرعة إلى من يعيش فيها. أرفق سكربتًا بـ Hen. تمشي إلى مكان ثم تختار آخر.",
      1,
    ),
    ["click", { item: "Hen" }],
    wait(0.5),
    ...attach(),
    ...hen[0],
    say(
      "lay only tells where. Who puts an egg there is none of its business.",
      "تخبر lay بالمكان فقط. ومن يضع البيضة هناك ليس شأنها.",
      2,
    ),
    ...hen[1],
    ...leave,
    say(
      "main.gd listens, puts an egg there each morning, and lets the rabbit take it with Space.",
      "يستمع main.gd ويضع بيضة كل صباح ويسمح للأرنب بأخذها بـ Space.",
      3,
    ),
    ...change("6-s2", "main.gd"),
    ...leave,
    say(
      "Run the game, sleep, and look for the egg.",
      "شغّل اللعبة ونم وابحث عن البيضة.",
      4,
    ),
    ...play(farm("2,2"), wait(1), ["game", "egg"], wait(1), is("bag.egg == 1")),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "If everything can be done each day, nobody has to plan. The rabbit has energy for 20 actions.",
      "إن أمكن فعل كل شيء كل يوم فلا حاجة إلى التخطيط. لدى الأرنب طاقة لعشرين عملًا.",
      1,
    ),
    ...script("main.gd"),
    ...many(keep("7-s1", "main.gd")),
    say(
      "Only what really worked costs energy. This is why till, sow and pour give back true or false.",
      "لا يكلف طاقة إلا ما نجح فعلًا. لذلك تعيد till وsow وpour إما true أو false.",
      2,
    ),
    ...part("7-s1", "main.gd", "if done", "energy -= 1", "Only what worked"),
    ...leave,
    say(
      "Run the game. Here, the day begins with 3, so that you can see the end of it.",
      "شغّل اللعبة. هنا يبدأ اليوم بثلاث لترى النهاية.",
      3,
    ),
    ...play(
      set("energy = 3"),
      ["game", "call", "show_all"],
      farm("5,3 6,3 7,3 8,3"),
      wait(1),
      is("energy == 0", "$Field.soil.size() == 3"),
      farm("2,2"),
      wait(0.8),
      is("energy == 20"),
    ),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Somebody in the village wants three turnips until day 5, and pays well. Such an order gives a reason for each morning.",
      "يريد أحد سكان القرية ثلاث لفتات حتى اليوم الخامس ويدفع جيدًا. يعطي هذا الطلب سببًا لكل صباح.",
      1,
    ),
    ...script("main.gd"),
    ...many(keep("7-s2", "main.gd")),
    say(
      "sell looks at the order first. If there is enough, it is paid better, and the rest stays in the bag.",
      "تنظر sell إلى الطلب أولًا. إن كان هناك ما يكفي يُدفع أكثر ويبقى الباقي في الحقيبة.",
      2,
    ),
    ...part(
      "7-s2",
      "main.gd",
      "if order and bag.get",
      "		return",
      "The order first",
    ),
    ...leave,
    say(
      "Run the game. Four turnips are in the bag here.",
      "شغّل اللعبة. هنا في الحقيبة أربع لفتات.",
      3,
    ),
    ...play(
      set('bag = {"turnip": 4}'),
      ["game", "call", "show_all"],
      wait(1),
      farm("2,5"),
      wait(1.5),
      is("coins == 70", "order.is_empty()", "bag.turnip == 1"),
    ),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "A farm grows for weeks. Each night, save_farm writes down the day, the coins, the bag, and every cell of the field.",
      "تنمو المزرعة أسابيع. كل ليلة تكتب save_farm اليوم والنقود والحقيبة وكل خلية.",
      1,
    ),
    ...script("main.gd"),
    ...many(keep("8-s1", "main.gd")),
    say(
      "JSON does not know cells as keys. So each one becomes a small list: x, y, plant, age, wet.",
      "لا تعرف JSON الخلايا كمفاتيح. لذلك تصبح كل خلية قائمة صغيرة: x وy والنبات والعمر والرطوبة.",
      2,
    ),
    ...part(
      "8-s1",
      "main.gd",
      "for cell in $Field.soil:\n".trim(),
      "cells.append",
      "A list for each cell",
    ),
    say(
      "load_farm turns these lists into cells again.",
      "تحول load_farm هذه القوائم إلى خلايا من جديد.",
      3,
    ),
    ...part(
      "8-s1",
      "main.gd",
      "for spot in data.cells",
      "queue_redraw",
      "And back again",
    ),
    ...leave,
    say(
      "Run the game, sow and sleep. Close it, and run it again.",
      "شغّل اللعبة وازرع ونم. أغلقها وشغّلها من جديد.",
      4,
    ),
    ...play(farm("5,3 6,3 2 6,3 5,3 2,2"), wait(1)),
    ...play(wait(2), is("day == 2", "$Field.soil.size() == 2")),
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "Without an end, a farm becomes work. After twelve days, finish counts the coins, and finds fitting words.",
      "من دون نهاية تصبح المزرعة عملًا. بعد اثني عشر يومًا تعد finish النقود وتجد كلمات مناسبة.",
      1,
    ),
    ...script("main.gd"),
    ...many(keep("8-s2", "main.gd")),
    say(
      "A new farm begins with a new file. So the old one has to go first.",
      "تبدأ المزرعة الجديدة بملف جديد. لذلك يجب أن يذهب القديم أولًا.",
      2,
    ),
    ...part(
      "8-s2",
      "main.gd",
      "func begin_again",
      "reload_current",
      "Begin anew",
    ),
    ...leave,
    say(
      "Run the game. Here it is day 12 already, with 520 coins. Sleep once more.",
      "شغّل اللعبة. هنا اليوم الثاني عشر بالفعل مع 520 قطعة. نم مرة أخرى.",
      3,
    ),
    ...play(
      set("day = 12"),
      set("coins = 520"),
      ["game", "call", "show_all"],
      wait(0.6),
      farm("2,2"),
      wait(2),
      is("$Screen/End.visible"),
      ["game", "hold", ["Enter"], 0.05],
      wait(1),
      is("day == 1", "coins == 30"),
    ),
  ]),
};
