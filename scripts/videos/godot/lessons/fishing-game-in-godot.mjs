// The videos of the course Fishing Game in Godot, by lesson and task.
import * as c from "../../../learning-content/lake.mjs";
import { course } from "../course.mjs";

const tools = course(c, "Lake");
const { say, wait, script, leave, set, is, play, attach } = tools;
const { lesson, change, part, fresh } = tools;
const angle = (words) => ["game", "angler", words];
const order = (line) => ["game", "do", line];
const main = fresh(
  "1-s1",
  "main.gd",
  "func _process",
  "func _unhandled_input",
  "func cast",
);

export default {
  "1-s1": lesson("1-s1", [
    say(
      "A bear on a pier, and a quiet lake. The whole game is always in one state: ready, charging or flying. An enum gives them names. Select Main, and attach a script.",
      "دب على رصيف وبحيرة هادئة. اللعبة دائمًا في حالة واحدة: جاهز أو شحن أو طيران. يعطيها enum أسماء. حدد Main وأرفق سكربتًا.",
      1,
    ),
    ["click", { item: "Main" }],
    wait(0.5),
    ...attach(),
    ...main[0],
    say(
      "While Space is held, the power goes up and down. match does only what belongs to the state.",
      "ما دام Space مضغوطًا ترتفع القوة وتنخفض. تفعل match ما يخص الحالة فقط.",
      2,
    ),
    ...main[1],
    say(
      "Pressing begins to charge, and letting go throws. So one key has two jobs.",
      "الضغط يبدأ الشحن والترك يرمي. فللمفتاح الواحد وظيفتان.",
      3,
    ),
    ...main[2],
    ...main[3],
    ...leave,
    say("Run the game, and throw two times.", "شغّل اللعبة وارمِ مرتين.", 4),
    ...play(angle("cast:0.3 2s cast:0.9"), is("velocity.x > 500")),
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "The bobber should land on the water, and stay there. This is a new state: waiting.",
      "ينبغي أن تهبط العوامة على الماء وتبقى هناك. هذه حالة جديدة: الانتظار.",
      1,
    ),
    ...change("1-s2", "main.gd"),
    ...part(
      "1-s2",
      "main.gd",
      "State.WAITING:",
      "sin(time",
      "Up and down with the waves",
    ),
    say(
      "The line is a curve through three points. The middle one hangs 40 pixels deeper.",
      "الخيط منحنى عبر ثلاث نقاط. الوسطى أخفض بأربعين بكسلًا.",
      2,
    ),
    ...part("1-s2", "main.gd", "var middle", "draw_polyline", "The line"),
    ...leave,
    say(
      "Run the game. Space brings the bobber back.",
      "شغّل اللعبة. يعيد Space العوامة.",
      3,
    ),
    ...play(
      angle("cast:0.6 2s"),
      is("state == 3"),
      angle("Space 0.4s"),
      is("state == 0"),
    ),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "Four fish wait in the lake, but they do not move yet. All of them share one script, fish.gd. Each one gets its own speed and direction.",
      "أربع سمكات في البحيرة لكنها لا تتحرك بعد. تتشارك كلها سكربتًا واحدًا هو fish.gd. ولكل واحدة سرعتها واتجاهها.",
      1,
    ),
    ["click", { item: "Anna" }],
    wait(0.5),
    ...change("2-s1", "fish.gd"),
    say(
      "At the edge of the lake, they turn around, and flip_h turns the picture.",
      "عند حافة البحيرة تستدير وتقلب flip_h الصورة.",
      2,
    ),
    ...part("2-s1", "fish.gd", "if position.x < 300", "flip_h", "Turn around"),
    ...leave,
    say(
      "Run the game. Now somebody lives there.",
      "شغّل اللعبة. الآن يعيش أحد هناك.",
      3,
    ),
    ...play(
      wait(4),
      is("$Fishes/Anna.speed != 0.0", "$Fishes/Dora.position.x != 840.0"),
    ),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "Fish are curious. Who has a goal leaves everything, and swims there. shy counts the seconds in which nothing is interesting.",
      "الأسماك فضولية. من لها هدف تترك كل شيء وتسبح إليه. تعد shy الثواني التي لا يثيرها فيها شيء.",
      1,
    ),
    ...change("2-s2", "fish.gd"),
    ...leave,
    say(
      "While we wait, Main looks for the first fish that is near enough. It becomes the guest.",
      "أثناء الانتظار يبحث Main عن أول سمكة قريبة كفاية. تصبح الضيفة.",
      2,
    ),
    ...change("2-s2", "main.gd"),
    ...part(
      "2-s2",
      "main.gd",
      "func attract",
      "+ Vector2(0, 30)",
      "Who is near?",
    ),
    ...leave,
    say(
      "Run the game. We put a fish near the bobber here, so that we do not have to wait.",
      "شغّل اللعبة. نضع هنا سمكة قرب العوامة حتى لا ننتظر.",
      3,
    ),
    ...play(
      angle("cast:0.5 0.3s lure 3s"),
      is("guest != null", "guest.position.distance_to(guest.goal) < 3.0"),
      angle("Space 1s"),
      is("guest == null"),
    ),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "A bite is a short moment: the bobber goes under, and you have 0.7 seconds.",
      "العضة لحظة قصيرة: تغوص العوامة ولديك 0.7 ثانية.",
      1,
    ),
    ...change("3-s1", "main.gd"),
    ...part("3-s1", "main.gd", "State.BITE:", "back()", "Only a moment"),
    say(
      "The same key does something else now, because the state is another one. This is why states are so useful.",
      "يفعل المفتاح نفسه شيئًا آخر الآن لأن الحالة مختلفة. لهذا الحالات مفيدة جدًا.",
      2,
    ),
    ...part("3-s1", "main.gd", "func strike", 'say("!")', "It bites"),
    ...leave,
    say(
      "Run the game. First we are too slow, and then we get it.",
      "شغّل اللعبة. أولًا نحن بطيئون ثم ننجح.",
      3,
    ),
    ...play(
      angle("cast:0.5 0.3s lure late 0.6s"),
      is("state == 0"),
      angle("cast:0.5 0.3s lure hook 0.3s"),
      is("$Screen/Say.text == 'Hooked!'"),
    ),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "If each movement is a bite, nobody has to look. Real fish nibble first. Up to three times, the bobber only trembles.",
      "إن كانت كل حركة عضة فلا حاجة إلى النظر. الأسماك الحقيقية تقضم أولًا. حتى ثلاث مرات ترتجف العوامة فقط.",
      1,
    ),
    ...change("3-s2", "main.gd"),
    ...part(
      "3-s2",
      "main.gd",
      "func nibble_or_bite",
      "+= 7.0",
      "Nibble or bite?",
    ),
    say(
      "Nobody knows how often. This is the whole tension of fishing in one line with randi_range.",
      "لا أحد يعرف كم مرة. هذا كل توتر الصيد في سطر واحد مع randi_range.",
      2,
    ),
    ...leave,
    say(
      "Run the game, and wait for the real bite.",
      "شغّل اللعبة وانتظر العضة الحقيقية.",
      3,
    ),
    ...play(
      angle("cast:0.5 0.3s lure hook 0.3s"),
      is("$Screen/Say.text == 'Hooked!'"),
    ),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "Now pull. Holding Space brings the fish nearer, but the line gets tight. Letting go gives it rest.",
      "اسحب الآن. الضغط على Space يقرّب السمكة لكن الخيط يشتد. والترك يريحه.",
      1,
    ),
    ...change("4-s1", "main.gd"),
    ...part("4-s1", "main.gd", "func pull", "way -=", "Two numbers"),
    say(
      "way goes from 1 to 0, and tension must stay below 1. Two numbers that fight each other are a game.",
      "تنتقل way من 1 إلى 0 ويجب أن تبقى tension أقل من 1. رقمان يتصارعان هما لعبة.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Pull, rest, and pull.",
      "شغّل اللعبة. اسحب واسترح واسحب.",
      3,
    ),
    ...play(
      angle("cast:0.5 0.3s lure hook reel 0.2s"),
      is("$Screen/Say.text == 'Caught!'"),
    ),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "No fish wants to come out. It fights, and rests, and fights again. A sine gives the rhythm.",
      "لا تريد سمكة الخروج. تقاوم وتستريح وتقاوم من جديد. يعطي الجيب الإيقاع.",
      1,
    ),
    ...change("4-s2", "main.gd"),
    ...part("4-s2", "main.gd", "# It fights", "way += 0.06", "Fight and rest"),
    say(
      "The bobber trembles while it fights. So the player can see when to let go.",
      "ترتجف العوامة أثناء المقاومة. فيرى اللاعب متى يترك.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Who only pulls breaks the line. Who watches gets the fish.",
      "شغّل اللعبة. من يسحب فقط يقطع الخيط. ومن يراقب يحصل على السمكة.",
      3,
    ),
    ...play(
      angle("cast:0.5 0.3s lure hook greedy 0.3s"),
      is("$Screen/Say.text == 'The line broke!'"),
      angle("0.6s cast:0.4 0.3s lure hook reel 0.2s"),
      is("$Screen/Say.text == 'Caught!'"),
    ),
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "Each kind of fish gets a file of its own. fish_kind.gd says what such a file holds: a resource with a title, a picture and a strength.",
      "يحصل كل نوع من السمك على ملف خاص. يقول fish_kind.gd ماذا يحوي هذا الملف: مورد فيه اسم وصورة وقوة.",
      1,
    ),
    ...script("fish_kind.gd"),
    ...part(
      "5-s1",
      "fish_kind.gd",
      "@export var title",
      "@export var strength",
      "What a kind has",
    ),
    ...leave,
    ["click", { item: "pike.tres" }],
    wait(0.3),
    ["double", { item: "pike.tres" }],
    wait(1.6),
    say(
      "In the inspector, you can change a pike without any code. Now Fish takes its picture from its kind.",
      "في المفتش يمكنك تغيير الكراكي بلا أي كود. الآن تأخذ Fish صورتها من نوعها.",
      2,
    ),
    ...change("5-s1", "fish.gd"),
    ...leave,
    say(
      "Main loads all kinds, and puts five fish into the lake.",
      "يحمّل Main كل الأنواع ويضع خمس سمكات في البحيرة.",
      3,
    ),
    ...change("5-s1", "main.gd"),
    ...leave,
    say(
      "Run the game. Under water, you see only shadows.",
      "شغّل اللعبة. تحت الماء ترى ظلالًا فقط.",
      4,
    ),
    ...play(
      wait(0.8),
      is("$Fishes.get_child_count() == 5"),
      angle("cast:0.5 0.3s lure hook reel 0.3s"),
      is("$Screen/Say.text.length() > 3"),
    ),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "A pike should be rare. Imagine a long strip of paper: a minnow gets 10 parts of it, and a pike only 2. Then point at it with closed eyes.",
      "ينبغي أن يكون الكراكي نادرًا. تخيل شريطًا ورقيًا طويلًا: يأخذ المنوة 10 أجزاء والكراكي 2 فقط. ثم أشر إليه مغمض العينين.",
      1,
    ),
    ...change("5-s2", "main.gd"),
    ...part(
      "5-s2",
      "main.gd",
      "func choose_kind",
      "return here[0]",
      "The strip of paper",
    ),
    ...leave,
    say(
      "And no two fish are the same. Each has its own length, and a larger shadow.",
      "ولا توجد سمكتان متشابهتان. لكل واحدة طولها وظل أكبر.",
      2,
    ),
    ...change("5-s2", "fish.gd"),
    ...leave,
    say("Run the game, and catch one.", "شغّل اللعبة واصطد واحدة.", 3),
    ...play(
      angle("cast:0.5 0.3s lure hook reel 0.4s"),
      is(
        "$Screen/Say.text.ends_with('cm!')",
        "$Fishes.get_child(0).length > 5.0",
      ),
    ),
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "This moment deserves a stage. A card shows the fish, its length, and whether it is new.",
      "هذه اللحظة تستحق مسرحًا. تعرض بطاقة السمكة وطولها وهل هي جديدة.",
      1,
    ),
    ...change("6-s1", "main.gd"),
    ...part("6-s1", "main.gd", "func show_card", "Card.show", "The card"),
    say(
      "caught keeps the longest one of each kind. get answers with 0 when there is none yet.",
      "تحتفظ caught بأطول واحدة من كل نوع. تجيب get بصفر إن لم توجد بعد.",
      2,
    ),
    ...leave,
    say("Run the game.", "شغّل اللعبة.", 3),
    ...play(
      angle("cast:0.5 0.3s lure hook reel 1.5s"),
      is(
        "$Screen/Card.visible",
        "caught.size() == 1",
        "$Screen/Card/News.text == 'New!'",
      ),
      angle("Space 0.5s"),
      is("not $Screen/Card.visible", "state == 0"),
    ),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "B opens the book of the lake. Each kind gets a page in a grid. What you have not caught yet is only a dark shape with a question mark.",
      "يفتح B كتاب البحيرة. لكل نوع صفحة في شبكة. وما لم تصطده بعد مجرد شكل داكن مع علامة استفهام.",
      1,
    ),
    ...change("6-s2", "main.gd"),
    ...part(
      "6-s2",
      "main.gd",
      "var known",
      "icon_normal_color",
      "Known or not?",
    ),
    say(
      "A dark shape says: there is more. This is stronger than an empty place.",
      "يقول الشكل الداكن: هناك المزيد. وهذا أقوى من مكان فارغ.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Here, two kinds are in the book already.",
      "شغّل اللعبة. هنا في الكتاب نوعان بالفعل.",
      3,
    ),
    ...play(
      set('caught = {"Minnow": 9.0, "Carp": 58.0}'),
      wait(0.4),
      angle("B 2.5s"),
      is("$Screen/Book.visible", "$Screen/Book/Grid.get_child_count() == 5"),
      angle("B 0.4s"),
      is("not $Screen/Book.visible"),
    ),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "An hour is four seconds long. In the evening it gets dark, and each hour, one fish goes and another one comes.",
      "الساعة أربع ثوانٍ. في المساء يحل الظلام وكل ساعة تذهب سمكة وتأتي أخرى.",
      1,
    ),
    ...change("7-s1", "main.gd"),
    ...part("7-s1", "main.gd", "func pass_time", "add_fish()", "Time passes"),
    say(
      "filter keeps only the kinds that are awake now. Eels come at night, and perches by day.",
      "تُبقي filter الأنواع المستيقظة الآن فقط. يأتي الأنقليس ليلًا والفرخ نهارًا.",
      2,
    ),
    ...part("7-s1", "main.gd", "var here", "var here", "Who is awake?"),
    ...leave,
    say(
      "Run the game. Here, it is late in the afternoon, and time runs six times as fast.",
      "شغّل اللعبة. هنا الوقت متأخر بعد الظهر والزمن أسرع ست مرات.",
      3,
    ),
    ...play(
      set("hour = 17.5"),
      ["game", "fast", 6],
      wait(4.5),
      is("hour > 21.0 or hour < 5.0", "$Light.color.r < 0.9"),
    ),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Three baits, and each kind has a favorite. Who likes it comes from far away, and others must be very near.",
      "ثلاثة طعوم ولكل نوع مفضله. من يحبه يأتي من بعيد والآخرون يجب أن يكونوا قريبين جدًا.",
      1,
    ),
    ...change("7-s2", "main.gd"),
    ...part("7-s2", "main.gd", "var reach", "var reach", "Near or far"),
    say(
      "Now there is something to find out: where, when, and with what? Players will write it down.",
      "الآن هناك ما يُكتشف: أين ومتى وبماذا؟ سيدوّنه اللاعبون.",
      2,
    ),
    ...leave,
    say(
      "Run the game. We change the bait to a worm, and then to a light.",
      "شغّل اللعبة. نغير الطعم إلى دودة ثم إلى ضوء.",
      3,
    ),
    ...play(
      angle("0.5s 2 1s"),
      is("bait == 1", "$Screen/Bait.text.contains('worm')"),
      angle("3 1s"),
      is("bait == 2"),
      angle("cast:0.5 1.5s"),
    ),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "The book is the whole progress. It is a dictionary of names and lengths, so one line writes it into a file.",
      "الكتاب هو كل التقدم. إنه Dictionary من أسماء وأطوال فيكتبه سطر واحد في ملف.",
      1,
    ),
    ...change("8-s1", "main.gd"),
    ...part(
      "8-s1",
      "main.gd",
      "caught = JSON",
      "caught = JSON",
      "Read it again",
    ),
    say(
      "It is saved with each catch. So nothing can be forgotten.",
      "يُحفظ مع كل صيد. فلا يمكن نسيان شيء.",
      2,
    ),
    ...leave,
    say(
      "Run the game and catch a fish. Close it, and look into the book the next time.",
      "شغّل اللعبة واصطد سمكة. أغلقها وانظر إلى الكتاب في المرة القادمة.",
      3,
    ),
    ...play(angle("cast:0.5 0.3s lure hook reel 1s"), is("caught.size() == 1")),
    ...play(
      angle("0.6s B 2s"),
      is("caught.size() == 1", "$Screen/Book.visible"),
    ),
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "Who has filled the book gets one more secret. Only then, the moonfish comes, and the book shows a sixth page.",
      "من ملأ الكتاب يحصل على سر آخر. عندها فقط تأتي سمكة القمر ويُظهر الكتاب صفحة سادسة.",
      1,
    ),
    ...change("8-s2", "main.gd"),
    ...part(
      "8-s2",
      "main.gd",
      "if caught.size() == KINDS.size()",
      "return LEGEND",
      "Only when the book is full",
    ),
    say(
      "Its often is 0, so it never comes by pure chance.",
      "قيمة often لها 0 فلا تأتي بمحض الصدفة أبدًا.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Here, the book is full, and the moonfish is near. It loves the light. We leave out half of the fight.",
      "شغّل اللعبة. هنا الكتاب ممتلئ وسمكة القمر قريبة. إنها تحب الضوء. ونترك نصف المعركة.",
      3,
    ),
    ...play(
      set(
        'caught = {"Minnow": 9.0, "Carp": 58.0, "Perch": 30.0, "Pike": 88.0, "Eel": 71.0}',
      ),
      order("$Fishes.get_child(0).set('kind', LEGEND)"),
      order("$Fishes.get_child(0).set('texture', LEGEND.picture)"),
      order("$Fishes.get_child(0).set('length', 121.0)"),
      set("hour = 7.0"),
      angle("3 0.4s cast:0.35 0.3s lure hook"),
      set("way = 0.5"),
      angle("reel 2s"),
      is(
        "caught.has('Moonfish')",
        "$Screen/Card/News.text.contains('secrets')",
      ),
      angle("Space 0.5s B 2s"),
    ),
  ]),
};
