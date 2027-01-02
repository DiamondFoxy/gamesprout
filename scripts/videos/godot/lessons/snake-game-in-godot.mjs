// The videos of the course Snake Game in Godot, by lesson and task.
import * as c from "../../../learning-content/rosa.mjs";
import { course } from "../course.mjs";

const tools = course(c, "Grass");
const { say, wait, leave, set, is, play, attach } = tools;
const { change, part, fresh } = tools;
/** Each video has a save file of its own. */
const lesson = (task, steps) => {
  const made = tools.lesson(task, steps);
  return {
    ...made,
    settings: made.settings.replace(
      "Rosa and the Leaves",
      "gsrec rosa " + task,
    ),
  };
};
const order = (line) => ["game", "do", line];
const key = (name) => ["game", "hold", [name], 0.08];
const nibble = (seconds) => ["game", "nibble", seconds];
/** Lays the next leaf onto a cell. The subtitle says so. */
const leaf = (x, y) => set(`leaf = Vector2i(${x}, ${y})`);
/** Goes to another garden. The subtitle says so. */
const garden = (number) => [set(`garden = ${number}`), order("begin()")];
const swipe = (x, y, to_x, to_y) => [
  "game",
  "finger",
  [
    [x, y],
    [to_x, to_y],
  ],
  0.2,
];
const main = fresh("1-s1", "main.gd", "func _process", "func _draw");

export default {
  "1-s1": lesson("1-s1", [
    say(
      "Rosa is a caterpillar. She consists of cells in a list, and the first one is her head. A new head in front, and the last cell away: this looks as if all of her moved.",
      "Rosa يرقة. تتكون من خلايا في قائمة وأولها رأسها. رأس جديد في الأمام وتُحذف الخلية الأخيرة: يبدو كأنها تحركت كلها.",
      1,
    ),
    ...change("1-s1", "worm.gd"),
    ...part(
      "1-s1",
      "worm.gd",
      "func step",
      "body.pop_back()",
      "In front, and behind",
    ),
    ...leave,
    say(
      "Main makes a step several times in a second. For now, she comes back at the other side when she leaves the garden.",
      "يقوم Main بخطوة عدة مرات في الثانية. حاليًا تعود من الجهة الأخرى عندما تغادر الحديقة.",
      2,
    ),
    ["click", { item: "Main" }],
    wait(0.4),
    ...attach(),
    ...main[0],
    ...main[1],
    ...main[2],
    ...leave,
    say("Run the game. Rosa goes for a walk.", "شغّل اللعبة. Rosa تتنزه.", 3),
    ...play(wait(5), is("rosa.body.size() == 4")),
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "Now she listens to the arrow keys. But she cannot turn around on the spot, because her own body is there.",
      "الآن تنصت لمفاتيح الأسهم. لكنها لا تستطيع الاستدارة في مكانها لأن جسمها هناك.",
      1,
    ),
    ...change("1-s2", "worm.gd"),
    ...part(
      "1-s2",
      "worm.gd",
      "func turn",
      "wishes.append(wish)",
      "Up to two wishes",
    ),
    ...leave,
    say(
      "Who presses up and left very quickly means both. So two keys may wait, and none gets lost.",
      "من يضغط أعلى ثم يسار بسرعة يقصد الاثنين. لذلك ينتظر مفتاحان ولا يضيع أي منهما.",
      2,
    ),
    ...change("1-s2", "main.gd"),
    ...leave,
    say(
      "Run the game. Up, left, and then a quick turn.",
      "شغّل اللعبة. أعلى ثم يسار ثم انعطاف سريع.",
      3,
    ),
    ...play(
      wait(0.8),
      key("Up"),
      wait(0.8),
      key("Left"),
      wait(0.8),
      is("rosa.way == Vector2i(-1, 0)"),
      key("Right"),
      wait(0.5),
      is("rosa.way == Vector2i(-1, 0)"),
      key("Down"),
      key("Right"),
      wait(0.9),
      is("rosa.way == Vector2i(1, 0)"),
      wait(0.6),
    ),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "She is hungry! For each leaf, one cell is added at the end. Growing is only this: the last cell may stay once.",
      "إنها جائعة! مع كل ورقة تُضاف خلية في النهاية. النمو هو هذا فقط: تبقى الخلية الأخيرة مرة واحدة.",
      1,
    ),
    ...change("2-s1", "worm.gd"),
    ...leave,
    ...change("2-s1", "main.gd"),
    ...part(
      "2-s1",
      "main.gd",
      "func free_cell",
      "return cell",
      "Try until it fits",
    ),
    say(
      "The next leaf comes at a random place, but never below Rosa.",
      "تأتي الورقة التالية في مكان عشوائي لكن ليس تحت Rosa أبدًا.",
      2,
    ),
    ...leave,
    say("Run the game, and watch her end.", "شغّل اللعبة وراقب نهايتها.", 3),
    ...play(nibble(10), is("rosa.body.size() >= 6")),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "Without danger, it is only a walk. From now on, the edge of the garden is the end, and so is her own tail.",
      "دون خطر هي مجرد نزهة. من الآن حافة الحديقة هي النهاية وكذلك ذيلها.",
      1,
    ),
    ...change("2-s2", "main.gd"),
    ...part(
      "2-s2",
      "main.gd",
      "func is_free",
      "return not cell in rosa.body",
      "Inside, and not in herself",
    ),
    say(
      "is_free answers two questions: may she go there, and may a leaf lie there? One function, two uses.",
      "تجيب is_free عن سؤالين: هل يمكنها الذهاب هناك وهل يمكن أن توضع ورقة هناك؟ دالة واحدة واستعمالان.",
      2,
    ),
    ...leave,
    say(
      "Run the game. She goes straight on to the edge, and then Enter begins again.",
      "شغّل اللعبة. تذهب مستقيمة إلى الحافة ثم يبدأ Enter من جديد.",
      3,
    ),
    ...play(
      wait(3.8),
      is("over", "$End.visible"),
      key("Enter"),
      wait(0.8),
      is("not over"),
      nibble(3),
    ),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "She jumps from cell to cell, and this hurts the eyes. The rules stay the same. Only the picture is between the old cell and the new one.",
      "تقفز من خلية إلى خلية وهذا يزعج العين. القواعد تبقى كما هي. فقط الصورة بين الخلية القديمة والجديدة.",
      1,
    ),
    ...change("3-s1", "worm.gd"),
    ...leave,
    ...change("3-s1", "main.gd"),
    ...part(
      "3-s1",
      "main.gd",
      "# Between two steps",
      "1.0)",
      "How much of the step is over?",
    ),
    say(
      "part goes from 0 to 1 in each step, and lerp finds the place in between.",
      "تنتقل part من 0 إلى 1 في كل خطوة وتجد lerp المكان بينهما.",
      2,
    ),
    ...leave,
    say(
      "Run the game. The same Rosa, but now she glides.",
      "شغّل اللعبة. Rosa نفسها لكنها الآن تنساب.",
      3,
    ),
    ...play(nibble(6), is("rosa.old.size() > 0", "not over")),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "Each leaf gives a point, and makes her two percent faster. Nobody notices it, until it is too fast.",
      "كل ورقة تعطي نقطة وتجعلها أسرع بنسبة اثنين بالمئة. لا يلاحظ أحد ذلك حتى يصبح سريعًا جدًا.",
      1,
    ),
    ...change("3-s2", "main.gd"),
    ...part(
      "3-s2",
      "main.gd",
      "pause = maxf",
      "pause = maxf",
      "But never below 0.08",
    ),
    say(
      "With maxf, there is a limit. A game should be hard, and not impossible.",
      "مع maxf هناك حد. ينبغي أن تكون اللعبة صعبة وليست مستحيلة.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Here, we begin with a short pause already.",
      "شغّل اللعبة. نبدأ هنا بتوقف قصير بالفعل.",
      3,
    ),
    ...play(
      nibble(3),
      set("pause = 0.1"),
      nibble(5),
      is("points >= 2", "pause < 0.1"),
    ),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "Hedges make a new game out of the same rules. A garden is a plan out of letters: a dot is grass, and # is a hedge.",
      "السياجات تصنع لعبة جديدة من القواعد نفسها. الحديقة مخطط من حروف: النقطة عشب و# سياج.",
      1,
    ),
    ...change("4-s1", "gardens.gd"),
    ...leave,
    say(
      "Only is_free has to know them. Then neither Rosa nor a leaf can be in a hedge.",
      "فقط is_free تحتاج إلى معرفتها. عندها لا يمكن أن تكون Rosa ولا ورقة داخل سياج.",
      2,
    ),
    ...change("4-s1", "main.gd"),
    ...part(
      "4-s1",
      "main.gd",
      "if Gardens.ALL",
      "return false",
      "Not into the hedge",
    ),
    ...leave,
    say(
      "Run the game. We go to the second garden.",
      "شغّل اللعبة. ننتقل إلى الحديقة الثانية.",
      3,
    ),
    ...play(...garden(1), nibble(7), is("garden == 1", "points >= 1")),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "Sometimes, a strawberry appears. It gives five points, but also three cells, and after 40 steps it is gone.",
      "أحيانًا تظهر فراولة. تعطي خمس نقاط لكن أيضًا ثلاث خلايا وبعد 40 خطوة تختفي.",
      1,
    ),
    ...change("4-s2", "main.gd"),
    ...part("4-s2", "main.gd", "if to == berry", "show_all()", "Good, and bad"),
    say(
      "Should you take it? A good present makes people think for a moment.",
      "هل تأخذها؟ الهدية الجيدة تجعل الناس يفكرون لحظة.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Here, we lay a strawberry ourselves.",
      "شغّل اللعبة. نضع هنا فراولة بأنفسنا.",
      3,
    ),
    ...play(
      wait(0.4),
      set("berry = Vector2i(15, 3)"),
      set("berry_left = 40"),
      nibble(4.5),
      is("points >= 5", "rosa.body.size() >= 7"),
    ),
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "Why does she eat so much? Because she wants to fly! After eight leaves, a flower opens, and there she becomes a butterfly.",
      "لماذا تأكل كثيرًا؟ لأنها تريد أن تطير! بعد ثماني أوراق تتفتح زهرة وهناك تصبح فراشة.",
      1,
    ),
    ...change("5-s1", "main.gd"),
    ...part(
      "5-s1",
      "main.gd",
      "if to == flower",
      "$Butterfly.show()",
      "The next garden",
    ),
    say(
      "Now there is a goal. Before, each game only ended with a mistake.",
      "الآن هناك هدف. من قبل كانت كل لعبة تنتهي بخطأ فقط.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Seven leaves are laid ready.",
      "شغّل اللعبة. سبع أوراق جاهزة.",
      3,
    ),
    ...play(
      set("eaten = 7"),
      leaf(12, 6),
      nibble(9),
      is("won", "$Butterfly.visible"),
      wait(1),
      key("Enter"),
      wait(1),
      is("garden == 1"),
    ),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "In the third garden, there are two holes. Who creeps into one comes out of the other one.",
      "في الحديقة الثالثة ثقبان. من يزحف في أحدهما يخرج من الآخر.",
      1,
    ),
    ...change("5-s2", "gardens.gd"),
    ...leave,
    ...change("5-s2", "main.gd"),
    ...part(
      "5-s2",
      "main.gd",
      "if to in all",
      "worm.way",
      "The other one, and one step further",
    ),
    say(
      "Her body follows by itself, because it only consists of cells that were the head once.",
      "يتبعها جسمها وحده لأنه يتكون فقط من خلايا كانت رأسًا ذات مرة.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Here, she looks to the left already, and creeps in.",
      "شغّل اللعبة. هنا تنظر إلى اليسار بالفعل وتزحف إلى الداخل.",
      3,
    ),
    ...play(
      ...garden(2),
      set("pause = 0.3"),
      leaf(18, 8),
      order("rosa.body.reverse()"),
      order("rosa.set('way', Vector2i(-1, 0))"),
      wait(1.6),
      is("rosa.body[0].x > 12", "not over"),
      wait(1.2),
    ),
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "In the second garden, somebody else is hungry. The violet caterpillar finds the shortest way to the leaf.",
      "في الحديقة الثانية شخص آخر جائع. اليرقة البنفسجية تجد أقصر طريق إلى الورقة.",
      1,
    ),
    ...change("6-s1", "brain.gd"),
    ...part(
      "6-s1",
      "brain.gd",
      "while not open.is_empty()",
      "return cell - from",
      "Spread, and go back",
    ),
    ...leave,
    say(
      "The search spreads like water. When it reaches the leaf, it goes back to the first step.",
      "ينتشر البحث كالماء. عندما يصل إلى الورقة يعود إلى الخطوة الأولى.",
      2,
    ),
    ...change("6-s1", "main.gd"),
    ...leave,
    say("Run the game. Who is quicker?", "شغّل اللعبة. من الأسرع؟", 3),
    ...play(
      ...garden(1),
      leaf(19, 1),
      wait(1.5),
      is("rival != null"),
      nibble(6),
      is("rival.body.size() > 4 or points > 0"),
    ),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "The rival gets longer and longer, and is in the way. So Rosa may bite off its end, and gets a point for each cell.",
      "يطول المنافس أكثر فأكثر ويعيق الطريق. لذلك يمكن لـ Rosa أن تقضم نهايته وتحصل على نقطة لكل خلية.",
      1,
    ),
    ...change("6-s2", "main.gd"),
    ...part(
      "6-s2",
      "main.gd",
      "if worm == rosa and rival",
      "resize(i)",
      "From here to the end",
    ),
    say(
      "Only the head is hard. So a dangerous moment becomes a chance.",
      "الرأس فقط صلب. فتصبح اللحظة الخطرة فرصة.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Here, we lay the violet one across her way, and it cannot get away.",
      "شغّل اللعبة. نضع هنا البنفسجية في طريقها ولا تستطيع الابتعاد.",
      3,
    ),
    ...play(
      ...garden(1),
      leaf(12, 8),
      order("rival.set('way', Vector2i(0, 1))"),
      order("rival.body.clear()"),
      order(
        "rival.body.append_array([Vector2i(12, 4), Vector2i(12, 5), Vector2i(12, 6), Vector2i(12, 7), Vector2i(12, 8)])",
      ),
      wait(2.5),
      is("points >= 1", "not over"),
    ),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "A phone has no arrow keys. There, you swipe: the longer side of your movement decides.",
      "الهاتف ليس فيه أسهم. هناك تمرر إصبعك: الجانب الأطول من حركتك يقرر.",
      1,
    ),
    ...change("7-s1", "main.gd"),
    ...part(
      "7-s1",
      "main.gd",
      "elif event is InputEventScreenDrag",
      "signf(far.y)))",
      "Sideways, or up and down?",
    ),
    say(
      "After each turn, the finger begins anew. So you never have to lift it.",
      "بعد كل انعطاف يبدأ الإصبع من جديد. فلا تحتاج إلى رفعه أبدًا.",
      2,
    ),
    ...leave,
    say(
      "Run the game. The white dot is a finger, and she is slower here.",
      "شغّل اللعبة. النقطة البيضاء إصبع وهي أبطأ هنا.",
      3,
    ),
    ...play(
      set("pause = 0.35"),
      wait(0.4),
      swipe(500, 400, 500, 300),
      wait(0.6),
      is("rosa.way == Vector2i(0, -1)"),
      swipe(500, 300, 620, 310),
      wait(0.9),
      is("rosa.way == Vector2i(1, 0)"),
      swipe(620, 300, 615, 420),
      wait(0.9),
      is("rosa.way == Vector2i(0, 1)"),
    ),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Two people, one keyboard: with the key 2, a blue friend comes, and is steered with W, A, S and D.",
      "شخصان ولوحة مفاتيح واحدة: مع المفتاح 2 يأتي صديق أزرق يُقاد بـ W وA وS وD.",
      1,
    ),
    ...change("7-s2", "main.gd"),
    ...part("7-s2", "main.gd", "const FRIEND", "begin()", "Come in!"),
    say(
      "Both of them use the same class. So nothing in worm.gd has to change.",
      "كلاهما يستعمل الصنف نفسه. فلا شيء في worm.gd يحتاج إلى تغيير.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Yellow eats, and blue goes a round.",
      "شغّل اللعبة. الصفراء تأكل والزرقاء تدور دورة.",
      3,
    ),
    ...play(
      wait(0.5),
      key("2"),
      wait(0.5),
      is("friend != null"),
      key("W"),
      wait(0.3),
      key("D"),
      nibble(2),
      key("S"),
      wait(0.3),
      key("D"),
      wait(1),
      is("friend.body[0].x > 8"),
    ),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "Can a computer play, too? It knows the way to the leaf already. But a short way can be a trap.",
      "هل يستطيع الحاسوب اللعب أيضًا؟ يعرف الطريق إلى الورقة بالفعل. لكن الطريق القصير قد يكون فخًا.",
      1,
    ),
    ...change("8-s1", "brain.gd"),
    ...leave,
    ...change("8-s1", "main.gd"),
    ...part(
      "8-s1",
      "main.gd",
      "func think",
      "rosa.way = best_way",
      "Is there room afterwards?",
    ),
    say(
      "So it counts how much room is left after each step. It only takes the short way when it fits into it.",
      "لذلك يعد المساحة المتبقية بعد كل خطوة. ولا يأخذ الطريق القصير إلا إذا كان يتسع له.",
      2,
    ),
    ...leave,
    say(
      "Run the game, and press C. It plays four times as fast as we do.",
      "شغّل اللعبة واضغط C. يلعب أسرع منا بأربع مرات.",
      3,
    ),
    ...play(
      wait(0.6),
      key("C"),
      wait(6),
      is("computer", "points >= 3 or over"),
    ),
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "Your best game, once more, step by step! We do not save a film. We save one letter for each step, and the number with which chance has begun.",
      "أفضل لعبة لك من جديد خطوة بخطوة! لا نحفظ فيلمًا. نحفظ حرفًا لكل خطوة والرقم الذي بدأت به العشوائية.",
      1,
    ),
    ...change("8-s2", "main.gd"),
    ...part(
      "8-s2",
      "main.gd",
      "if playing != ",
      "moves += LETTERS",
      "Out of the list, or from the keys",
    ),
    say(
      "With the same seed, the same leaves come. So a whole game fits into a few hundred letters.",
      "مع البذرة نفسها تأتي الأوراق نفسها. فتتسع لعبة كاملة في بضع مئات من الحروف.",
      2,
    ),
    ...leave,
    say(
      "Run the game. First we play until the end, and then B shows all of it again.",
      "شغّل اللعبة. أولًا نلعب حتى النهاية ثم يعرض B كل شيء من جديد.",
      3,
    ),
    ...play(
      nibble(5),
      key("Up"),
      wait(2.8),
      is("over", "best.points >= 1"),
      wait(0.6),
      key("B"),
      wait(3),
      is("not over", "playing != '' or moves != ''"),
      wait(1.5),
    ),
  ]),
};
