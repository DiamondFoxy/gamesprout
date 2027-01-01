// The videos of the course Card Game in Godot, by lesson and task.
import * as c from "../../../learning-content/owl-cards.mjs";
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
/** Pulls a card of the hand up, counted from 0. */
const drag = (n) => [["game", "carry", "Hand:" + n, [480, 190]], wait(0.5)];
const tap = (name) => [["game", "tap", name], wait(0.6)];
const point = (target) => ["game", "point", target];
/** What must be true in the running game */
const is = (...claims) => claims.map((claim) => ["game", "is", claim]);
/** Something that only the recorder does, to get to the end of a fight sooner. The subtitle says so. */
const set = (line) => ["game", "set", line];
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
  ["click", { item: "Night" }],
  ["click", { text: "View" }],
  ["menu", "Frame Selection"],
  wait(0.4),
];
const attach = [
  ["click", { tip: "Attach a new or existing script" }, "Attach Script"],
  wait(0.8),
  // Without a template
  ["click", { at: [804, 401] }],
  ["click", { text: "Create", cls: "Button" }],
  wait(1),
  ...toggle,
];
const start = (task, name) => c.projects[task].start[name];
const end = (task, name) => c.projects[task].end[name];
const keep = (task, name) => pieces(start(task, name), end(task, name));
/** The second time in a video, the dialog still knows that no template is wanted. */
const attachAgain = attach.filter(([, target]) => !target?.at);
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
/** Changes a script in one go. */
const change = (task, name) => [...script(name), ...many(keep(task, name))];

const face = fresh("1-s1", "card.gd", "func show_card");
const first = fresh("1-s1", "main.gd");
const rules = keep("2-s1", "fight.gd");

export default {
  "1-s1": lesson("1-s1", [
    say(
      "Every card game begins with one card. card.tscn is an empty one: a picture, a title, a price and a text. Look into cards.gd first.",
      "كل لعبة بطاقات تبدأ ببطاقة واحدة. المشهد card.tscn بطاقة فارغة: صورة وعنوان وسعر ونص. انظر أولًا في cards.gd.",
      1,
    ),
    ["double", { item: "card.tscn" }],
    wait(1.5),
    ...script("cards.gd"),
    ...part("1-s1", "cards.gd", "const ALL", "}", "All cards, as data"),
    ...leave,
    say(
      "All cards stand there as data, each with a short name. So a new card will be one new line.",
      "كل البطاقات هناك كبيانات ولكل منها اسم قصير. هكذا تكون البطاقة الجديدة سطرًا جديدًا واحدًا.",
      2,
    ),
    say(
      "Attach a script to Card. show_card gets a name, looks it up, and fills the card with it.",
      "أرفق سكربتًا بـ Card. تأخذ show_card اسمًا وتبحث عنه وتملأ البطاقة به.",
      3,
    ),
    ["scene", "card.tscn"],
    wait(0.6),
    ["click", { item: "Card" }],
    ...attach,
    ...many(face),
    ...leave,
    say(
      "In main.tscn lies one card already. Main tells it to be a storm.",
      "في main.tscn توجد بطاقة واحدة. يطلب Main منها أن تصبح عاصفة.",
      4,
    ),
    ["scene", "main.tscn"],
    wait(0.6),
    ["click", { item: "Main" }],
    ...attachAgain,
    ...many(first),
    ...leave,
    say("Run the game.", "شغّل اللعبة.", 5),
    ...play(wait(2), is("$Hand/Card/Title.text == 'Storm'")),
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "Five cards side by side look like a table. Held in a hand, they make a fan. Delete the single card.",
      "خمس بطاقات متجاورة تشبه جدولًا. أما في اليد فتشكل مروحة. احذف البطاقة المفردة.",
      1,
    ),
    ["click", { item: "Card" }],
    ["key", "Delete"],
    wait(0.6),
    ["key", "Enter"],
    wait(0.4),
    say(
      "Each card gets a home, a place in the hand, and a tilt. go_home lets it slide there.",
      "تحصل كل بطاقة على home أي مكانها في اليد وعلى ميل tilt. وتجعلها go_home تنزلق إليه.",
      2,
    ),
    ...change("1-s2", "card.gd"),
    ...leave,
    say(
      "side counts from the middle: minus 2, minus 1, 0, 1, 2. It moves the card to the side, and the square of it moves it down. This makes the fan.",
      "تعد side من الوسط: ناقص 2 وناقص 1 و0 و1 و2. تحرك البطاقة جانبًا ومربعها يحركها إلى الأسفل. هكذا تتكون المروحة.",
      3,
    ),
    ...change("1-s2", "main.gd"),
    ...part("1-s2", "main.gd", "var side", "tilt", "The fan"),
    ...leave,
    say(
      "Run the game. The cards come together.",
      "شغّل اللعبة. تجتمع البطاقات.",
      4,
    ),
    ...play(
      wait(2.5),
      is("$Hand.get_child_count() == 5", "$Hand.get_child(0).tilt < 0.0"),
    ),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "The rules get a file of their own. fight.gd is a RefCounted, so it has no place in the scene, and knows nothing about pictures.",
      "تحصل القواعد على ملف خاص. fight.gd من نوع RefCounted فلا مكان له في المشهد ولا يعرف شيئًا عن الصور.",
      1,
    ),
    ...script("fight.gd"),
    say(
      "There are three piles: to draw, in the hand, and discarded. A shuffled copy of the deck is the first one.",
      "هناك ثلاث أكوام: للسحب وفي اليد والمرمية. الأولى نسخة مخلوطة من المجموعة.",
      2,
    ),
    ...many(rules),
    ...part("2-s1", "fight.gd", "func draw", "pop_back", "Draw"),
    say(
      "When nothing is left to draw, the discarded cards are shuffled, and begin anew. So every card comes back.",
      "عندما لا يبقى ما يُسحب تُخلط البطاقات المرمية وتبدأ من جديد. هكذا تعود كل بطاقة.",
      3,
    ),
    ...part(
      "2-s1",
      "fight.gd",
      "if draw_pile.is_empty",
      "draw_pile.shuffle",
      "Shuffle again",
    ),
    ...leave,
    say(
      "main.gd has the deck, makes a fight, and shows its hand.",
      "يملك main.gd المجموعة وينشئ قتالًا ويعرض يده.",
      4,
    ),
    ...change("2-s1", "main.gd"),
    ...leave,
    say(
      "Run the game. Five cards are drawn, and four are left.",
      "شغّل اللعبة. تُسحب خمس بطاقات وتبقى أربع.",
      5,
    ),
    ...play(
      wait(2.5),
      is("fight.hand.size() == 5", "fight.draw_pile.size() == 4"),
    ),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "Nobody can read a card that is half covered. When the mouse comes, it should rise, and get larger.",
      "لا أحد يقرأ بطاقة نصف مغطاة. عندما تأتي الفأرة يجب أن ترتفع وتكبر.",
      1,
    ),
    ...script("card.gd"),
    ...many(keep("2-s2", "card.gd")),
    say(
      "rise puts the card in front of the others with z_index, straightens it, and brings it up. go_home does the opposite.",
      "تضع rise البطاقة أمام غيرها بـ z_index وتقوّمها وترفعها. وتفعل go_home العكس.",
      2,
    ),
    ...part("2-s2", "card.gd", "func rise", "1.15", "Rise"),
    ...leave,
    say(
      "Run the game, and go over the cards.",
      "شغّل اللعبة ومرّ فوق البطاقات.",
      3,
    ),
    ...play(
      wait(0.8),
      point("Hand:0"),
      wait(0.5),
      point("Hand:2"),
      wait(0.5),
      point("Hand:4"),
      wait(0.6),
      is("$Hand.get_child(4).scale.x > 1.05"),
      point([480, 120]),
      wait(0.6),
    ),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "A card is played when it is pulled up, and let go. _gui_input tells a control what the mouse does on it.",
      "تُلعب البطاقة عندما تُسحب إلى الأعلى وتُترك. تخبر _gui_input العنصر بما تفعله الفأرة عليه.",
      1,
    ),
    ...script("card.gd"),
    ...many(keep("3-s1", "card.gd")),
    ...part(
      "3-s1",
      "card.gd",
      "func _gui_input",
      "event.relative",
      "Pull, and let go",
    ),
    say(
      "Let go below the line, and it slides back into the hand. So nobody plays a card by mistake.",
      "إن تُركت تحت الخط تعود إلى اليد. هكذا لا يلعب أحد بطاقة بالخطأ.",
      2,
    ),
    ...leave,
    say(
      "In fight.gd, play moves the card from the hand to the discarded ones.",
      "في fight.gd تنقل play البطاقة من اليد إلى المرمية.",
      3,
    ),
    ...change("3-s1", "fight.gd"),
    ...leave,
    say("And main.gd listens to each card.", "ويستمع main.gd إلى كل بطاقة.", 4),
    ...change("3-s1", "main.gd"),
    ...leave,
    say("Run the game, and play two cards.", "شغّل اللعبة والعب بطاقتين.", 5),
    ...play(
      wait(0.6),
      drag(2),
      drag(0),
      is("fight.hand.size() == 3", "fight.discard_pile.size() == 2"),
    ),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "If everything can be played, nobody has to choose. The owl gets three acorns for each turn.",
      "إن أمكن لعب كل شيء فلا حاجة إلى الاختيار. تحصل البومة على ثلاث بلوطات لكل دور.",
      1,
    ),
    ...script("fight.gd"),
    ...many(keep("3-s2", "fight.gd")),
    say(
      "play says now whether it worked. Too expensive: false, and nothing has changed.",
      "تخبر play الآن هل نجح الأمر. غالية جدًا: false ولم يتغير شيء.",
      2,
    ),
    ...part(
      "3-s2",
      "fight.gd",
      "func play",
      "return true",
      "Can I pay for it?",
    ),
    ...leave,
    say(
      "In main.gd, a card that cannot be paid goes home.",
      "في main.gd تعود البطاقة التي لا يمكن دفع ثمنها.",
      3,
    ),
    ...change("3-s2", "main.gd"),
    ...leave,
    say(
      "Run the game. After three acorns, nothing works any more.",
      "شغّل اللعبة. بعد ثلاث بلوطات لا يعمل شيء.",
      4,
    ),
    ...play(
      wait(0.6),
      drag(0),
      drag(0),
      drag(0),
      drag(0),
      is("fight.energy <= 1", "fight.hand.size() >= 2"),
    ),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "Now the cards get an effect. In cards.gd, each one says what it does, with a word and a number.",
      "الآن تحصل البطاقات على تأثير. في cards.gd تخبر كل واحدة بما تفعله بكلمة ورقم.",
      1,
    ),
    ...change("4-s1", "cards.gd"),
    ...leave,
    say(
      "fight.gd gets the health of both, and the block. data.get gives 0 when a card does not have this word.",
      "يحصل fight.gd على صحة الاثنين والدرع block. تعطي data.get صفرًا عندما لا توجد الكلمة في البطاقة.",
      2,
    ),
    ...change("4-s1", "fight.gd"),
    ...part("4-s1", "fight.gd", "foe_health -=", "block +=", "Effects"),
    ...leave,
    say(
      "main.gd shows the bars, and looks whether somebody has won.",
      "يعرض main.gd الأشرطة وينظر هل فاز أحد.",
      3,
    ),
    ...change("4-s1", "main.gd"),
    ...leave,
    say(
      "Run the game, and play three cards.",
      "شغّل اللعبة والعب ثلاث بطاقات.",
      4,
    ),
    ...play(
      wait(0.6),
      drag(0),
      drag(0),
      drag(0),
      wait(0.6),
      is("fight.foe_health < 45 or fight.block > 0"),
    ),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "The thief strikes back. At the end of a turn, all cards go away, the fox acts, and five new cards come.",
      "اللص يرد الضربة. في نهاية الدور تذهب كل البطاقات ويتحرك الثعلب وتأتي خمس جديدة.",
      1,
    ),
    ...script("fight.gd"),
    ...many(keep("4-s2", "fight.gd")),
    say(
      "Block takes the damage first. And it is gone after the turn, so it has to be made anew each time.",
      "يتلقى الدرع الضرر أولًا. ويختفي بعد الدور فيجب صنعه من جديد كل مرة.",
      2,
    ),
    ...part(
      "4-s2",
      "fight.gd",
      "func foe_acts",
      "health -=",
      "Block comes first",
    ),
    ...leave,
    say(
      "The button End turn is ready in the scene. main.gd connects it.",
      "الزر End turn جاهز في المشهد. يربطه main.gd.",
      3,
    ),
    ...change("4-s2", "main.gd"),
    ...leave,
    say("Run the game, and play two turns.", "شغّل اللعبة والعب دورين.", 4),
    ...play(
      wait(0.6),
      drag(0),
      drag(0),
      tap("EndTurn"),
      wait(0.8),
      drag(1),
      drag(1),
      tap("EndTurn"),
      wait(0.8),
      is("fight.health < 40", "fight.hand.size() == 5"),
    ),
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "Shall I block, or attack? Nobody can know this without knowing what the fox will do. So show it.",
      "هل أدافع أم أهاجم؟ لا أحد يعرف ذلك دون معرفة ما سيفعله الثعلب. لذلك اعرضه.",
      1,
    ),
    ...change("5-s1", "main.gd"),
    ...leave,
    say(
      "The fox may block soon, too. hit_foe takes the block first, and only the rest hurts.",
      "قد يدافع الثعلب أيضًا قريبًا. تأخذ hit_foe الدرع أولًا والباقي فقط يؤذي.",
      2,
    ),
    ...change("5-s1", "fight.gd"),
    ...part(
      "5-s1",
      "fight.gd",
      "func hit_foe",
      "foe_health -=",
      "Only the rest hurts",
    ),
    ...leave,
    say(
      "Run the game. Above the fox stands what will come.",
      "شغّل اللعبة. فوق الثعلب يظهر ما سيحدث.",
      3,
    ),
    ...play(
      wait(1),
      drag(0),
      drag(0),
      tap("EndTurn"),
      wait(1),
      is("$Intent.text.begins_with('Attacks')"),
    ),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "Always 8 is boring. Write the moves of the fox down as a list. It goes through them, again and again.",
      "دائمًا 8 أمر ممل. اكتب حركات الثعلب كقائمة. يمر بها مرة بعد مرة.",
      1,
    ),
    ...script("fight.gd"),
    ...many(keep("5-s2", "fight.gd")),
    say(
      "The remainder after the division brings it back to the first move. And next_move is asked by the rules, and by the picture.",
      "يعيده باقي القسمة إلى الحركة الأولى. وتسأل القواعد والصورة next_move نفسها.",
      2,
    ),
    ...part(
      "5-s2",
      "fight.gd",
      "func next_move",
      "return",
      "One place for both",
    ),
    ...leave,
    say("tell makes a sentence out of a move.", "تصنع tell جملة من الحركة.", 3),
    ...change("5-s2", "main.gd"),
    ...leave,
    say(
      "Run the game, and look at three turns.",
      "شغّل اللعبة وانظر إلى ثلاثة أدوار.",
      4,
    ),
    ...play(
      wait(1.2),
      tap("EndTurn"),
      wait(1.2),
      tap("EndTurn"),
      wait(1.2),
      is("$Intent.text == 'Blocks 8'"),
      tap("EndTurn"),
      wait(1),
    ),
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "New cards, with two effects each: Hoot hurts and draws, Nest protects and draws, and Dive hurts both.",
      "بطاقات جديدة لكل منها تأثيران: Hoot تؤذي وتسحب، وNest تحمي وتسحب، وDive تؤذي الاثنين.",
      1,
    ),
    ...change("6-s1", "cards.gd"),
    ...leave,
    say(
      "For each new word, play needs one line. Drawing comes last, when the card has left the hand.",
      "لكل كلمة جديدة تحتاج play إلى سطر واحد. ويأتي السحب أخيرًا بعد أن تغادر البطاقة اليد.",
      2,
    ),
    ...change("6-s1", "fight.gd"),
    ...leave,
    say(
      "Put the new cards into the deck, only for this test.",
      "ضع البطاقات الجديدة في المجموعة لهذا الاختبار.",
      3,
    ),
    ...change("6-s1", "main.gd"),
    ...leave,
    say("Run the game, and play them.", "شغّل اللعبة والعبها.", 4),
    ...play(
      wait(0.6),
      drag(0),
      drag(0),
      drag(0),
      tap("EndTurn"),
      wait(0.6),
      drag(0),
      drag(0),
      is("fight.health < 40"),
    ),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "Lullaby does not hurt. It makes the thief sleepy: as long as it lasts, all attacks are weaker.",
      "لا تؤذي Lullaby. بل تجعل اللص نعسانًا: ما دام ذلك مستمرًا تكون كل الهجمات أضعف.",
      1,
    ),
    ...change("6-s2", "cards.gd"),
    ...leave,
    say(
      "sleep is a number that stays, and gets smaller by 1 after each turn. next_move takes it off, so the picture is right at once.",
      "sleep رقم يبقى وينقص 1 بعد كل دور. تطرحه next_move فتكون الصورة صحيحة فورًا.",
      2,
    ),
    ...change("6-s2", "fight.gd"),
    ...part(
      "6-s2",
      "fight.gd",
      "func next_move",
      "return move",
      "Weaker attacks",
    ),
    ...leave,
    say(
      "Show it, and put a lullaby into the deck.",
      "اعرضه وضع lullaby في المجموعة.",
      3,
    ),
    ...change("6-s2", "main.gd"),
    ...leave,
    say(
      "Run the game, and look at the number above the fox.",
      "شغّل اللعبة وانظر إلى الرقم فوق الثعلب.",
      4,
    ),
    ...play(
      wait(0.8),
      ["game", "card", "lullaby"],
      wait(1.2),
      is("fight.sleep >= 3", "$Intent.text == 'Attacks for 4'"),
      tap("EndTurn"),
      wait(1),
    ),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "After a victory, the player chooses one of three cards. This is the heart of such a game: the deck becomes your own.",
      "بعد الفوز يختار اللاعب واحدة من ثلاث بطاقات. هذا قلب هذه الألعاب: تصبح المجموعة مجموعتك.",
      1,
    ),
    ...change("7-s1", "fight.gd"),
    ...leave,
    say(
      "offer shuffles the names of all cards, and puts three of them onto the buttons. take adds one, and begins the next fight.",
      "تخلط offer أسماء كل البطاقات وتضع ثلاثة منها على الأزرار. وتضيف take واحدة وتبدأ القتال التالي.",
      2,
    ),
    ...change("7-s1", "main.gd"),
    ...part("7-s1", "main.gd", "func offer", "begin()", "Choose one"),
    ...leave,
    say(
      "Run the game. Here, the fox begins with 6 health, so that the fight is short.",
      "شغّل اللعبة. هنا يبدأ الثعلب بصحة 6 ليكون القتال قصيرًا.",
      3,
    ),
    ...play(
      wait(0.6),
      set("fight.foe_health = 6"),
      ["game", "card", "peck"],
      wait(1.4),
      is("$Choice.visible"),
      tap("Choice/Card2"),
      wait(1),
      is("deck.size() == 10"),
    ),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Three nights, three thieves: a marten, a fox and a badger. Each one is a name, a health and a list of moves.",
      "ثلاث ليالٍ وثلاثة لصوص: سمور وثعلب وغرير. كل منهم اسم وصحة وقائمة حركات.",
      1,
    ),
    ...change("7-s2", "fight.gd"),
    ...leave,
    say(
      "The health of the owl goes on from night to night. So a fight that was won badly still hurts later.",
      "تستمر صحة البومة من ليلة إلى ليلة. فالفوز السيئ يؤلم لاحقًا أيضًا.",
      2,
    ),
    ...change("7-s2", "main.gd"),
    ...part("7-s2", "main.gd", "const FOES", "]\n".trim(), "Three thieves"),
    ...leave,
    say(
      "Run the game. Here again, the first two thieves are weak, so that you can see all three.",
      "شغّل اللعبة. هنا أيضًا أول لصين ضعيفان لترى الثلاثة.",
      3,
    ),
    ...play(
      wait(0.8),
      set("fight.foe_health = 6"),
      ["game", "card", "peck"],
      wait(1),
      tap("Choice/Card1"),
      wait(1),
      set("fight.foe_health = 6"),
      ["game", "card", "peck"],
      wait(1),
      tap("Choice/Card3"),
      wait(1.4),
      is("night == 2", "deck.size() == 11"),
    ),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "The numbers are right, and it still feels like a table. Each hit needs an answer: a number that flies away, a shake, and a red moment.",
      "الأرقام صحيحة ومع ذلك تبدو كجدول. تحتاج كل ضربة إلى جواب: رقم يطير واهتزاز ولحظة حمراء.",
      1,
    ),
    ...script("main.gd"),
    ...many(keep("8-s1", "main.gd")),
    say(
      "play compares the health before and after. So only real damage is shown, and nothing when the block was strong enough.",
      "تقارن play الصحة قبل وبعد. فلا يظهر إلا الضرر الحقيقي ولا شيء إن كان الدرع كافيًا.",
      2,
    ),
    ...part(
      "8-s1",
      "main.gd",
      "var before := fight.foe_health",
      "before - fight.foe_health",
      "What has changed?",
    ),
    ...leave,
    say("Run the game.", "شغّل اللعبة.", 3),
    ...play(
      wait(0.6),
      ["game", "card", "peck"],
      wait(1),
      ["game", "card", "storm"],
      wait(1),
      tap("EndTurn"),
      wait(1.2),
      ["game", "card", "peck"],
      wait(1),
      is("fight.foe_health < 30"),
    ),
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "Are your cards good? tester.gd plays 500 whole nights for each reward, without a picture. This works because the rules know nothing about pictures.",
      "هل بطاقاتك جيدة؟ يلعب tester.gd خمسمئة ليلة كاملة لكل مكافأة دون صور. هذا ممكن لأن القواعد لا تعرف شيئًا عن الصور.",
      1,
    ),
    ["scene", "tester.tscn"],
    wait(0.8),
    ["click", { item: "Tester" }],
    ...attach,
    ...many(
      fresh("8-s2", "tester.gd", "func play_night", "func play_turn").slice(
        0,
        1,
      ),
    ),
    say(
      "play_night goes through all three thieves, and always takes the same reward.",
      "تمر play_night باللصوص الثلاثة وتأخذ دائمًا المكافأة نفسها.",
      2,
    ),
    ...many(
      fresh("8-s2", "tester.gd", "func play_night", "func play_turn").slice(
        1,
        2,
      ),
    ),
    say(
      "play_turn is a simple player: first the block that is needed, and then the best card that can be paid.",
      "play_turn لاعب بسيط: أولًا الدرع اللازم ثم أفضل بطاقة يمكن دفعها.",
      3,
    ),
    ...many(
      fresh("8-s2", "tester.gd", "func play_night", "func play_turn").slice(2),
    ),
    ["key", "Ctrl+S"],
    wait(0.5),
    say(
      "Run this scene. Without a reward, about 66 of 100 nights are won, and with the best card 86. So every reward helps, and none is a must.",
      "شغّل هذا المشهد. من دون مكافأة يُربح نحو 66 من 100 ليلة ومع أفضل بطاقة 86. إذن كل مكافأة تفيد ولا واحدة ضرورية.",
      4,
    ),
    ...toggle,
    ["output", "Results"],
    ["click", { tip: "Play the currently edited scene" }, "Run Current Scene"],
    wait(7),
    ["stopped"],
    wait(4),
  ]),
};
