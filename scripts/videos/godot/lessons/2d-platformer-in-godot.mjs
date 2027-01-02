// The videos of the course 2D Platformer in Godot, by lesson and task.
import * as c from "../../../learning-content/squirrel.mjs";
import { course } from "../course.mjs";

const tools = course(c, "Nix");
const { say, wait, leave, set, is, play, attach } = tools;
const { lesson, change, part, fresh } = tools;
const order = (line) => ["game", "do", line];
/** Runs to a column of the level, for so many seconds at most. */
const run = (column, seconds = 8) => ["game", "squirrel", seconds, column];
/** Puts Nix onto a cell, so that the video can begin there. The subtitle says so. */
const put = (x, y) =>
  order(`$Nix.set('position', Vector2(${(x + 0.5) * 54}, ${(y + 0.5) * 54}))`);
const hold = (keys, seconds) => ["game", "hold", keys, seconds];
const main = fresh("1-s1", "main.gd");
const level = fresh("1-s1", "level.gd", "func at", "func _draw");
const nix = fresh(
  "1-s2",
  "nix.gd",
  "func show_picture",
  "func _unhandled_input",
);

export default {
  "1-s1": lesson("1-s1", [
    say(
      "The levels of this game are texts. Each letter is a cell, and # is ground. Select Level, and attach a script that builds it.",
      "مراحل هذه اللعبة نصوص. كل حرف خلية و# أرض. حدد Level وأرفق سكربتًا يبنيها.",
      1,
    ),
    ["click", { item: "Level" }],
    wait(0.4),
    ...attach(),
    ...level[0],
    say(
      "A whole row of ground becomes one body. With single boxes, a figure can get stuck between two of them.",
      "يصبح صف الأرض كله جسمًا واحدًا. مع صناديق منفردة قد تعلق الشخصية بين اثنين منها.",
      2,
    ),
    ...level[1],
    ...level[2],
    ...leave,
    say(
      "Main builds the first level, and tells the camera where the forest ends.",
      "يبني Main المرحلة الأولى ويخبر الكاميرا أين تنتهي الغابة.",
      3,
    ),
    ["click", { item: "Main" }],
    ...attach(true),
    ...main[0],
    ...leave,
    say(
      "Run the game. For now, the arrow keys only push the squirrel.",
      "شغّل اللعبة. الآن تدفع مفاتيح الأسهم السنجاب فقط.",
      4,
    ),
    ...play(
      wait(0.6),
      hold(["Right"], 2.5),
      wait(0.8),
      is("$Nix.position.x > 700", "$Nix/Camera.limit_right == 3456"),
    ),
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "Running begins and ends softly. move_toward brings the speed nearer to what you want, a little in each step.",
      "يبدأ الجري وينتهي بنعومة. تقرّب move_toward السرعة مما تريد قليلًا في كل خطوة.",
      1,
    ),
    ["click", { item: "Nix" }],
    wait(0.4),
    ...attach(),
    ...nix[0],
    say(
      "Who lets go of Space early jumps lower. So one key makes small and large jumps.",
      "من يترك Space مبكرًا يقفز أقل. فيصنع مفتاح واحد قفزات صغيرة وكبيرة.",
      2,
    ),
    ...nix[1],
    ...nix[2],
    ...leave,
    say(
      "Who falls out of the level begins again.",
      "من يسقط خارج المرحلة يبدأ من جديد.",
      3,
    ),
    ...change("1-s2", "main.gd"),
    ...leave,
    say("Run the game.", "شغّل اللعبة.", 4),
    ...play(
      wait(0.8),
      run(13.5, 5),
      wait(0.4),
      is("$Nix.position.x > 700", "$Nix.is_on_floor()"),
    ),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "A branch is thin. You jump through it from below, and land on it from above. This is called one-way collision.",
      "الغصن رفيع. تقفز عبره من الأسفل وتهبط عليه من الأعلى. يسمى هذا تصادمًا باتجاه واحد.",
      1,
    ),
    ...change("2-s1", "level.gd"),
    ...part(
      "2-s1",
      "level.gd",
      "shape.one_way_collision",
      "collision_layer = 2",
      "Only from above",
    ),
    ...leave,
    say(
      "Branches lie on layer 2. With the arrow down, Nix forgets this layer for a moment, and falls through.",
      "تقع الأغصان على الطبقة 2. بالسهم إلى الأسفل ينسى Nix هذه الطبقة لحظة ويسقط عبرها.",
      2,
    ),
    ...change("2-s1", "nix.gd"),
    ...leave,
    say(
      "Run the game. Up, and down again.",
      "شغّل اللعبة. إلى الأعلى ثم إلى الأسفل.",
      3,
    ),
    ...play(
      put(10, 7),
      wait(0.8),
      hold(["Space"], 0.45),
      wait(0.9),
      is("$Nix.is_on_floor()", "$Nix.position.y < 330"),
      hold(["Down"], 0.1),
      wait(1),
      is("$Nix.position.y > 390"),
    ),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "Over the wide gap, a raft goes to and fro. AnimatableBody2D is made for this: it is moved by us, and carries everybody who stands on it.",
      "فوق الفجوة الواسعة تتحرك طوافة ذهابًا وإيابًا. صُنعت AnimatableBody2D لذلك: نحركها نحن وتحمل كل من يقف عليها.",
      1,
    ),
    ...change("2-s2", "level.gd"),
    ...part(
      "2-s2",
      "level.gd",
      "var ride",
      "set_trans(Tween.TRANS_SINE)",
      "To and fro",
    ),
    say(
      "The tween runs with the physics, and for ever. It finds its gap by itself: where the lowest row has no ground.",
      "يعمل الـ tween مع الفيزياء وإلى الأبد. ويجد فجوته بنفسه: حيث لا أرض في أدنى صف.",
      2,
    ),
    ...leave,
    say(
      "Run the game. We put Nix onto the raft here.",
      "شغّل اللعبة. نضع Nix على الطوافة هنا.",
      3,
    ),
    ...play(
      wait(0.5),
      put(14, 7),
      wait(0.8),
      order(
        "$Nix.set('position', get_tree().get_first_node_in_group('raft').position + Vector2(0, -34))",
      ),
      wait(3.4),
      is(
        "$Nix.is_on_floor()",
        "$Nix.position.x > 850",
        "$Nix.position.x < 1090",
      ),
    ),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "Nuts show the way, and make you look into corners. add_area makes an area with a shape and a picture, for everything that Nix can touch.",
      "يدل الجوز على الطريق ويجعلك تنظر في الزوايا. تصنع add_area منطقة بشكل وصورة لكل ما يستطيع Nix لمسه.",
      1,
    ),
    ...change("3-s1", "level.gd"),
    ...part(
      "3-s1",
      "level.gd",
      "func add_area",
      "return thing",
      "Something to touch",
    ),
    ...leave,
    say(
      "The level only tells what was touched. Main decides what it means.",
      "تخبر المرحلة فقط بما لُمس. ويقرر Main معناه.",
      2,
    ),
    ...change("3-s1", "main.gd"),
    ...leave,
    say("Run the game.", "شغّل اللعبة.", 3),
    ...play(
      wait(0.6),
      run(8, 4),
      put(5, 4),
      wait(0.8),
      put(10, 7),
      wait(0.3),
      hold(["Space"], 0.45),
      wait(0.8),
      is("nuts >= 2", "all_nuts == 11"),
    ),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "A spring throws Nix high up. It only sets the speed, and gravity does the rest.",
      "يقذف النابض Nix عاليًا. يحدد السرعة فقط وتقوم الجاذبية بالباقي.",
      1,
    ),
    ...change("3-s2", "nix.gd"),
    ...leave,
    ...change("3-s2", "level.gd"),
    ...leave,
    say(
      "And it is pressed flat for a moment, so that you see why.",
      "وينضغط لحظة حتى ترى السبب.",
      2,
    ),
    ...change("3-s2", "main.gd"),
    ...part("3-s2", "main.gd", '"spring":', "0.3)", "Up!"),
    ...leave,
    say(
      "Run the game. We begin beside the spring here.",
      "شغّل اللعبة. نبدأ هنا بجانب النابض.",
      3,
    ),
    ...play(
      put(21, 7),
      wait(0.8),
      run(26.5, 4),
      wait(0.6),
      is("$Nix.position.y < 216", "$Nix.is_on_floor()"),
    ),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "On a vine, gravity does not count. Up and down climb, and Space jumps off. vine counts how many pieces Nix touches.",
      "على الكرمة لا تُحسب الجاذبية. الأعلى والأسفل للتسلق وSpace للقفز. تعد vine كم قطعة يلمسها Nix.",
      1,
    ),
    ...change("4-s1", "nix.gd"),
    ...part("4-s1", "nix.gd", "var climb", "return", "Climb"),
    ...leave,
    ...change("4-s1", "level.gd"),
    ...leave,
    say(
      "Why count? While climbing, Nix leaves one piece and touches the next one. With yes and no, it would fall in between.",
      "لماذا نعد؟ أثناء التسلق يترك Nix قطعة ويلمس التالية. مع نعم ولا سيسقط بينهما.",
      2,
    ),
    ...change("4-s1", "main.gd"),
    ...part("4-s1", "main.gd", "func enter", "vine -= 1", "One more, one less"),
    ...leave,
    say(
      "Run the game. Up the vine, and onto the rock.",
      "شغّل اللعبة. إلى أعلى الكرمة ثم على الصخرة.",
      3,
    ),
    ...play(
      put(29, 7),
      wait(0.8),
      run(33, 7),
      wait(0.5),
      is("$Nix.position.x > 1750", "$Nix.position.y < 165"),
    ),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "Water holds you. Nix sinks slowly, and each press on Space is a stroke upwards.",
      "الماء يحملك. يغوص Nix ببطء وكل ضغطة على Space ضربة إلى الأعلى.",
      1,
    ),
    ...change("4-s2", "nix.gd"),
    ...part(
      "4-s2",
      "nix.gd",
      "if wet > 0:",
      "GRAVITY * delta",
      "Slow in water",
    ),
    ...leave,
    ...change("4-s2", "level.gd"),
    ...leave,
    say("Main counts it like the vines.", "يعدها Main مثل الكرمات.", 2),
    ...change("4-s2", "main.gd"),
    ...leave,
    say(
      "Run the game, and swim through the pond.",
      "شغّل اللعبة واسبح عبر البركة.",
      3,
    ),
    ...play(
      put(36, 7),
      wait(0.8),
      run(38.2, 2),
      wait(1.4),
      is("$Nix.wet > 0"),
      run(43, 6),
      wait(0.4),
      is("$Nix.position.x > 2310", "$Nix.is_on_floor()"),
    ),
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "A beetle walks to and fro. At each step, it looks ahead: is there a wall, or does the ground end? Then it turns.",
      "تمشي خنفساء ذهابًا وإيابًا. في كل خطوة تنظر أمامها: هل هناك جدار أو هل تنتهي الأرض؟ عندها تستدير.",
      1,
    ),
    ...change("5-s1", "beetle.gd"),
    ...part(
      "5-s1",
      "beetle.gd",
      "var x := int",
      "speed = -speed",
      "Look ahead",
    ),
    ...leave,
    say(
      "The level puts it there, and gives it the map.",
      "تضعها المرحلة هناك وتعطيها الخريطة.",
      2,
    ),
    ...change("5-s1", "level.gd"),
    ...leave,
    say("Run the game, and watch it.", "شغّل اللعبة وراقبها.", 3),
    ...play(
      put(44, 7),
      wait(4.5),
      is("get_tree().get_nodes_in_group('beetle').size() == 1"),
    ),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "From above, or from the side? Who falls onto the beetle wins, and everybody else is sent back.",
      "من الأعلى أم من الجانب؟ من يسقط على الخنفساء يفوز وغيره يُعاد.",
      1,
    ),
    ...change("5-s2", "main.gd"),
    ...part("5-s2", "main.gd", '"beetle":', "$Level.start", "Above, or beside"),
    say(
      "Two questions: does Nix fall, and is it higher than the beetle? Afterwards, it bounces up a little.",
      "سؤالان: هل يسقط Nix وهل هو أعلى من الخنفساء؟ بعدها يرتد قليلًا.",
      2,
    ),
    ...leave,
    say(
      "Run the game. First from the side, and then from above.",
      "شغّل اللعبة. أولًا من الجانب ثم من الأعلى.",
      3,
    ),
    ...play(
      order(
        "$Nix.set('position', get_tree().get_first_node_in_group('beetle').position + Vector2(-50, -12))",
      ),
      hold(["Right"], 0.6),
      wait(0.9),
      is("$Nix.position.x < 300"),
      order(
        "$Nix.set('position', get_tree().get_first_node_in_group('beetle').position + Vector2(0, -150))",
      ),
      wait(1.3),
      is(
        "get_tree().get_nodes_in_group('beetle').is_empty()",
        "$Nix.position.x > 2000",
      ),
    ),
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "Three hearts forgive two mistakes. After a hit, Nix is thrown back, and blinks for a moment, in which nothing can happen.",
      "ثلاثة قلوب تغفر خطأين. بعد الإصابة يُقذف Nix إلى الخلف ويرمش لحظة لا يمكن أن يحدث فيها شيء.",
      1,
    ),
    ...change("6-s1", "nix.gd"),
    ...part("6-s1", "nix.gd", "func hurt", "-320.0)", "Away from it"),
    ...leave,
    say(
      "Main counts the hearts. Falling costs one, too.",
      "يعد Main القلوب. والسقوط يكلف واحدًا أيضًا.",
      2,
    ),
    ...change("6-s1", "main.gd"),
    ...leave,
    say(
      "Run the game, and walk into the beetle.",
      "شغّل اللعبة وامشِ نحو الخنفساء.",
      3,
    ),
    ...play(
      order(
        "$Nix.set('position', get_tree().get_first_node_in_group('beetle').position + Vector2(-70, -12))",
      ),
      hold(["Right"], 0.7),
      wait(0.7),
      is("hearts == 2", "$Nix.position.x > 2000"),
      wait(1),
    ),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "Signs along the way remember how far you have come. Who falls comes back there, and not at the beginning.",
      "تتذكر اللافتات على الطريق إلى أين وصلت. من يسقط يعود إلى هناك لا إلى البداية.",
      1,
    ),
    ...change("6-s2", "level.gd"),
    ...leave,
    say(
      "home is a place, and nothing more. Each sign writes itself into it, and shines.",
      "home مكان لا أكثر. تكتب كل لافتة نفسها فيه وتلمع.",
      2,
    ),
    ...change("6-s2", "main.gd"),
    ...part("6-s2", "main.gd", '"sign":', "modulate", "Here I am at home"),
    ...leave,
    say(
      "Run the game. We pass the sign, and then fall into the gap.",
      "شغّل اللعبة. نمر باللافتة ثم نسقط في الفجوة.",
      3,
    ),
    ...play(
      put(20, 7),
      wait(0.5),
      run(22.4, 2),
      wait(0.4),
      is("home.x > 1100"),
      put(17, 5),
      wait(2),
      is("$Nix.position.x > 1100", "hearts == 2"),
    ),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "This wall is too high. On a wall, Nix slides slowly, and Space pushes it away and up. Then steer back to the wall, and push again.",
      "هذا الجدار عالٍ جدًا. على الجدار ينزلق Nix ببطء ويدفعه Space بعيدًا وإلى الأعلى. ثم عد إلى الجدار وادفع من جديد.",
      1,
    ),
    ...change("7-s1", "nix.gd"),
    ...part(
      "7-s1",
      "nix.gd",
      "elif is_on_wall_only",
      "velocity = Vector2",
      "Away from the wall",
    ),
    say(
      "get_wall_normal points away from the wall. So it works on the left and on the right.",
      "تشير get_wall_normal بعيدًا عن الجدار. فتعمل يسارًا ويمينًا.",
      2,
    ),
    ...leave,
    say("Run the game, and climb the wall.", "شغّل اللعبة وتسلق الجدار.", 3),
    ...play(
      put(49, 7),
      wait(0.7),
      run(51.6, 8),
      wait(0.5),
      is("$Nix.position.y < 165", "$Nix.is_on_floor()"),
    ),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Nix is a flying squirrel. Who holds Space while falling spreads its arms. The fall gets slow, and the way gets long.",
      "Nix سنجاب طائر. من يضغط Space أثناء السقوط يفتح ذراعيه. يبطؤ السقوط ويطول الطريق.",
      1,
    ),
    ...change("7-s2", "nix.gd"),
    ...part("7-s2", "nix.gd", "if velocity.y > 110.0", "glides", "Glide"),
    say(
      "The same key jumps and glides. It costs four lines, and everybody will talk about it.",
      "المفتاح نفسه يقفز ويحلق. يكلف أربعة أسطر وسيتحدث عنه الجميع.",
      2,
    ),
    ...leave,
    say(
      "Run the game. We start on top of the wall here.",
      "شغّل اللعبة. نبدأ هنا فوق الجدار.",
      3,
    ),
    ...play(
      put(52, 2),
      wait(0.8),
      hold(["Right", "Space"], 1.9),
      wait(0.6),
      is("$Nix.position.x > 3080"),
    ),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "The old oak is the goal. Three levels lie in levels.gd, and after the last one, the first one comes again.",
      "البلوطة القديمة هي الهدف. في levels.gd ثلاث مراحل وبعد الأخيرة تأتي الأولى من جديد.",
      1,
    ),
    ...change("8-s1", "level.gd"),
    ...leave,
    say(
      "begin sets everything back, and builds the level with this number.",
      "تعيد begin كل شيء وتبني المرحلة بهذا الرقم.",
      2,
    ),
    ...change("8-s1", "main.gd"),
    ...part("8-s1", "main.gd", "func begin", "set_edges", "A new level"),
    ...leave,
    say(
      "Run the game. We begin near the oak here.",
      "شغّل اللعبة. نبدأ هنا قرب البلوطة.",
      3,
    ),
    ...play(
      put(56, 7),
      wait(0.7),
      run(61, 3),
      wait(1.3),
      is("$Screen/End.visible"),
      hold(["Enter"], 0.1),
      wait(1.6),
      is("number == 1", "not $Screen/End.visible"),
    ),
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "One star for the oak, one for all nuts, and one for less than 30 seconds. So everybody can finish, and who wants more finds more.",
      "نجمة للبلوطة ونجمة لكل الجوز ونجمة لأقل من 30 ثانية. فيستطيع الجميع الإنهاء ومن يريد المزيد يجده.",
      1,
    ),
    ...change("8-s2", "main.gd"),
    ...part("8-s2", "main.gd", "var stars", "var stars", "Up to three stars"),
    say(
      "The best time of each level is kept in a file.",
      "يُحفظ أفضل وقت لكل مرحلة في ملف.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Here, all nuts but one are in the bag already.",
      "شغّل اللعبة. هنا كل الجوز إلا واحدة في الحقيبة بالفعل.",
      3,
    ),
    ...play(
      set("nuts = 10"),
      put(56, 2),
      wait(0.6),
      is("nuts == 11"),
      run(61, 4),
      wait(1.8),
      is("$Screen/End.text.begins_with('★★★')", "records.size() == 1"),
    ),
  ]),
};
