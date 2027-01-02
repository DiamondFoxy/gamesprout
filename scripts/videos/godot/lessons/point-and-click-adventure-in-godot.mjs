// The videos of the course Point-and-Click Adventure in Godot, by lesson and task.
import * as c from "../../../learning-content/clocks.mjs";
import { course } from "../course.mjs";

const tools = course(c, "Wall");
const { say, wait, script, leave, set, call, is, play, attach } = tools;
const { lesson, change, part, fresh } = tools;
/** Where things are in the rooms */
const PLACES = {
  ...{
    floor: [300, 420],
    right: [760, 420],
    clock: [420, 230],
    pot: [250, 355],
  },
  ...{
    drawer: [650, 300],
    gear: [700, 212],
    cuckoo: [110, 130],
    door: [880, 280],
  },
  ...{ painting: [700, 160], pendulum: [460, 245], back: [70, 280] },
};
/** Clicks things, one after the other, and waits for so many seconds after each one. */
const click = (...list) =>
  list.flatMap(([name, seconds]) => [
    ["game", "tap", { world: PLACES[name] }],
    wait(seconds),
  ]);
const point = (name) => ["game", "point", { world: PLACES[name] }];
/** Clicks a thing in the bag, counted from 0. */
const bag = (n) => [["game", "tap", `Screen/Bag:${n}`], wait(0.5)];
const key = (name, seconds = 0.1) => ["game", "hold", [name], seconds];
const pip = fresh("1-s1", "pip.gd", "func go");
const main = fresh("1-s1", "main.gd");

export default {
  "1-s1": lesson("1-s1", [
    say(
      "An old shop full of clocks, and a mouse called Pip. In this kind of game, you click, and Pip goes there. Select Pip, and attach a script.",
      "متجر قديم مليء بالساعات وفأر اسمه Pip. في هذا النوع من الألعاب تنقر فيذهب Pip إلى هناك. حدد Pip وأرفق سكربتًا.",
      1,
    ),
    ["click", { item: "Pip" }],
    wait(0.5),
    ...attach(),
    ...pip[0],
    say(
      "Pip walks to its goal. go keeps the feet on the floor, wherever you click.",
      "يمشي Pip إلى هدفه. وتبقي go القدمين على الأرض أينما نقرت.",
      2,
    ),
    ...pip[1],
    ...leave,
    say(
      "Main hears the click, and sends Pip there.",
      "يسمع Main النقرة ويرسل Pip إلى هناك.",
      3,
    ),
    ["click", { item: "Main" }],
    ...attach(true),
    ...main[0],
    ...leave,
    say("Run the game, and click around.", "شغّل اللعبة وانقر هنا وهناك.", 4),
    ...play(
      ...click(["floor", 1.4], ["right", 2.2]),
      is("$Pip.position.x > 700"),
    ),
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "Five things in the shop have a script called Spot. It holds a name, and knows whether a point lies on its picture.",
      "خمسة أشياء في المتجر لها سكربت اسمه Spot. يحمل اسمًا ويعرف هل تقع نقطة على صورته.",
      1,
    ),
    ...script("spot.gd"),
    ...part(
      "1-s2",
      "spot.gd",
      "func is_at",
      "has_point",
      "Is the point on me?",
    ),
    wait(0.6),
    ...leave,
    say(
      "When the mouse moves, Main asks all visible spots, and shows the name beside the pointer.",
      "عندما تتحرك الفأرة يسأل Main كل الأشياء المرئية ويعرض الاسم بجانب المؤشر.",
      2,
    ),
    ...change("1-s2", "main.gd"),
    ...part("1-s2", "main.gd", "func spot_at", "return null", "Who is there?"),
    ...leave,
    say(
      "Run the game. Names say what can be used.",
      "شغّل اللعبة. تقول الأسماء ما يمكن استعماله.",
      3,
    ),
    ...play(
      point("clock"),
      wait(1),
      is("$Screen/Name.text == 'Big clock'"),
      point("drawer"),
      wait(1),
      is("$Screen/Name.text == 'Drawer'"),
      point("floor"),
      wait(0.5),
      is("$Screen/Name.text == ''"),
    ),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "A click on a thing makes Pip say something about it. These words are the voice of your game.",
      "النقر على شيء يجعل Pip يقول شيئًا عنه. هذه الكلمات هي صوت لعبتك.",
      1,
    ),
    ...change("2-s1", "main.gd"),
    ...part(
      "2-s1",
      "main.gd",
      "func say",
      "Say.hide",
      "Long words stay longer",
    ),
    say(
      "The time depends on the length of the text. So nobody has to read faster than they can.",
      "يعتمد الوقت على طول النص. فلا يضطر أحد إلى القراءة أسرع مما يستطيع.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Something is still odd: Pip talks before it has arrived.",
      "شغّل اللعبة. ما زال هناك شيء غريب: يتكلم Pip قبل أن يصل.",
      3,
    ),
    ...play(
      ...click(["clock", 0.6]),
      is("$Screen/Say.visible", "$Screen/Say.text.begins_with('It stopped')"),
      wait(3.5),
      is("not $Screen/Say.visible"),
    ),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "First walk, and then act. Pip sends a signal when it has arrived.",
      "أولًا امشِ ثم تصرف. يرسل Pip إشارة عندما يصل.",
      1,
    ),
    ...change("2-s2", "pip.gd"),
    ...leave,
    say(
      "await waits for this signal. If the player has clicked somewhere else meanwhile, nothing happens.",
      "تنتظر await هذه الإشارة. وإذا نقر اللاعب في مكان آخر أثناء ذلك لا يحدث شيء.",
      2,
    ),
    ...change("2-s2", "main.gd"),
    ...part(
      "2-s2",
      "main.gd",
      "await $Pip.arrived",
      "return",
      "First walk, then act",
    ),
    ...leave,
    say(
      "Run the game. Now Pip talks beside the clock.",
      "شغّل اللعبة. الآن يتكلم Pip بجانب الساعة.",
      3,
    ),
    ...play(
      ...click(["cuckoo", 0.4]),
      is("not $Screen/Say.visible"),
      wait(2.2),
      is("$Screen/Say.visible"),
      ...click(["clock", 2]),
      is("$Screen/Say.text.begins_with('It stopped')"),
    ),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "Some spots give something: a key in the flower pot, and a rusty gear. touch puts it into the bag.",
      "بعض الأشياء تعطي شيئًا: مفتاح في أصيص الزهور وترس صدئ. تضعه touch في الحقيبة.",
      1,
    ),
    ...change("3-s1", "main.gd"),
    ...part("3-s1", "main.gd", "func touch", "vanishes", "Take it"),
    say(
      "A flag remembers that it was taken. So nobody gets two keys out of one pot.",
      "يتذكر علَم أنه أُخذ. فلا يحصل أحد على مفتاحين من أصيص واحد.",
      2,
    ),
    ...leave,
    say(
      "Run the game. The gear vanishes, and the pot stays.",
      "شغّل اللعبة. يختفي الترس ويبقى الأصيص.",
      3,
    ),
    ...play(
      ...click(["gear", 1.6], ["pot", 2.6]),
      is(
        "bag == ['gear-rusty', 'key']",
        "not $Rooms/Shop/Gear.visible",
        "$Rooms/Shop/Pot.visible",
      ),
    ),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "What is in the bag should be seen. For each thing, a button with its picture comes into the row below.",
      "ينبغي رؤية ما في الحقيبة. لكل شيء يأتي زر بصورته إلى الصف في الأسفل.",
      1,
    ),
    ...change("3-s2", "main.gd"),
    ...part(
      "3-s2",
      "main.gd",
      "func show_bag",
      "add_child(button)",
      "A button for each thing",
    ),
    say(
      "The picture is found by the name of the thing. So a new thing needs only one file.",
      "تُوجد الصورة باسم الشيء. فلا يحتاج شيء جديد إلا ملفًا واحدًا.",
      2,
    ),
    ...leave,
    say("Run the game.", "شغّل اللعبة.", 3),
    ...play(
      ...click(["gear", 1.6], ["pot", 2.6]),
      is("$Screen/Bag.get_child_count() == 2"),
      ...bag(0),
      wait(0.8),
      is("$Screen/Say.text.begins_with('This is')"),
    ),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "rules.gd holds what fits together. find sorts both names, so that the key with the drawer is the same as the drawer with the key.",
      "يحوي rules.gd ما يتناسب معًا. ترتب find الاسمين فيكون المفتاح مع الدرج مثل الدرج مع المفتاح.",
      1,
    ),
    ...script("rules.gd"),
    ...part(
      "4-s1",
      "rules.gd",
      "static func find",
      "return USES",
      "In any order",
    ),
    wait(0.6),
    ...leave,
    say(
      "A click in the bag chooses a thing, and the next click uses it.",
      "نقرة في الحقيبة تختار شيئًا والنقرة التالية تستعمله.",
      2,
    ),
    ...change("4-s1", "main.gd"),
    ...part("4-s1", "main.gd", "func use", "return", "Is there a rule?"),
    ...leave,
    say(
      "Run the game. Take the key, choose it, and open the drawer.",
      "شغّل اللعبة. خذ المفتاح واختره وافتح الدرج.",
      3,
    ),
    ...play(
      ...click(["pot", 2.4]),
      ...bag(0),
      is("chosen == 'key'"),
      ...click(["drawer", 2.6]),
      is("bag == ['oil']", "$Screen/Say.text.begins_with('It opens')"),
    ),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "Things in the bag can fit together, too. Oil makes the rusty gear shine. These are only new lines in rules.gd.",
      "يمكن أن تتناسب الأشياء في الحقيبة معًا أيضًا. يجعل الزيت الترس الصدئ يلمع. هذه مجرد أسطر جديدة في rules.gd.",
      1,
    ),
    ...change("4-s2", "rules.gd"),
    ...leave,
    say(
      "If something is chosen already, a click on a second thing uses both.",
      "إذا كان شيء مختارًا فالنقر على شيء ثانٍ يستعمل الاثنين.",
      2,
    ),
    ...change("4-s2", "main.gd"),
    ...part("4-s2", "main.gd", "if chosen and thing", "return", "Two things"),
    ...leave,
    say(
      "Run the game. Here, oil and gear are in the bag already. And the clock gets its gear.",
      "شغّل اللعبة. هنا الزيت والترس في الحقيبة بالفعل. وتحصل الساعة على ترسها.",
      3,
    ),
    ...play(
      set('bag = ["oil", "gear-rusty"]'),
      call("show_bag"),
      wait(0.8),
      ...bag(0),
      ...bag(1),
      wait(1),
      is("bag == ['gear']"),
      ...bag(0),
      ...click(["clock", 2]),
      is("flags.has('gear')", "bag.is_empty()"),
    ),
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "A door leads to another room. Both rooms lie in the same scene, and only one of them is visible.",
      "يقود باب إلى غرفة أخرى. الغرفتان في المشهد نفسه وواحدة فقط مرئية.",
      1,
    ),
    ...change("5-s1", "main.gd"),
    ...part(
      "5-s1",
      "main.gd",
      "func change_room",
      "0.0, 0.25",
      "Dark, change, light",
    ),
    say(
      "The picture gets dark for a moment. Meanwhile, the rooms are changed, and nobody sees a jump.",
      "تظلم الصورة لحظة. في هذه الأثناء تتبدل الغرفتان ولا يرى أحد قفزة.",
      2,
    ),
    ...leave,
    say("Run the game, and visit the workshop.", "شغّل اللعبة وزر الورشة.", 3),
    ...play(
      ...click(["door", 2.4]),
      is("room == 'Workshop'", "not $Rooms/Shop.visible"),
      ...click(["pendulum", 2], ["back", 2.6]),
      is("room == 'Shop'", "'pendulum' in bag"),
    ),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "How does a room look? This must not depend on what has just happened, but only on the flags. Then it is always right, also after loading.",
      "كيف تبدو الغرفة؟ لا يجوز أن يعتمد ذلك على ما حدث للتو بل على الأعلام فقط. عندها تكون صحيحة دائمًا حتى بعد التحميل.",
      1,
    ),
    ...change("5-s2", "main.gd"),
    ...part(
      "5-s2",
      "main.gd",
      'for spot in $Rooms.find_children("*", "Spot"):',
      'flags["picture " + spot.name])',
      "The flags decide",
    ),
    say(
      "show_room hides what was taken, and opens the drawer that was opened.",
      "تخفي show_room ما أُخذ وتفتح الدرج الذي فُتح.",
      2,
    ),
    ...leave,
    say(
      "Run the game. We set two flags by hand here, and the room obeys.",
      "شغّل اللعبة. نضع هنا علَمين باليد فتطيع الغرفة.",
      3,
    ),
    ...play(
      wait(1),
      set('flags = {"gear-rusty": true, "picture Drawer": "drawer-open"}'),
      call("show_room"),
      wait(1.2),
      is(
        "not $Rooms/Shop/Gear.visible",
        "$Rooms/Shop/Drawer.texture.resource_path.contains('open')",
      ),
    ),
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "The clock has all its parts, but it does not know the time. Now each click moves its hand by one hour.",
      "للساعة كل أجزائها لكنها لا تعرف الوقت. الآن تحرك كل نقرة عقربها ساعة.",
      1,
    ),
    ...change("6-s1", "main.gd"),
    ...part("6-s1", "main.gd", "func turn_hands", "say(", "One hour further"),
    say(
      "Which time is right? The painting next door shows it. A puzzle is fair when the answer is somewhere in the game.",
      "ما الوقت الصحيح؟ تُظهره اللوحة في الغرفة المجاورة. اللغز عادل عندما يكون الجواب في مكان ما من اللعبة.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Here, the clock has its parts already.",
      "شغّل اللعبة. هنا للساعة أجزاؤها بالفعل.",
      3,
    ),
    ...play(
      set('flags = {"gear": true, "pendulum": true}'),
      ...click(["clock", 1.6], ["clock", 0.9], ["clock", 0.9], ["clock", 1.5]),
      is("hour == 4", "$Screen/Say.text.begins_with('Ding')"),
    ),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "Everybody gets stuck one day. The cuckoo helps, but only with the next step. HINTS has them in their order.",
      "الجميع يعلق يومًا ما. يساعد الوقواق ولكن بالخطوة التالية فقط. تحويها HINTS بالترتيب.",
      1,
    ),
    ...change("6-s2", "main.gd"),
    ...part(
      "6-s2",
      "main.gd",
      "func hint",
      'return "Cuckoo!"',
      "The first open step",
    ),
    say(
      "hint takes the first thing that is not done yet. It gives a push, and not the answer.",
      "تأخذ hint أول شيء لم يُنجز بعد. تعطي دفعة لا الجواب.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Ask, take the key, and ask again.",
      "شغّل اللعبة. اسأل وخذ المفتاح واسأل من جديد.",
      3,
    ),
    ...play(
      ...click(["cuckoo", 3]),
      is("$Screen/Say.text.contains('flower')"),
      ...click(["pot", 1.6], ["cuckoo", 2]),
      is("$Screen/Say.text.contains('drawers')"),
    ),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "Looking for a tiny thing with the mouse is not a puzzle. As long as Space is held, everything that can be clicked shines.",
      "البحث عن شيء صغير بالفأرة ليس لغزًا. ما دام Space مضغوطًا يلمع كل ما يمكن نقره.",
      1,
    ),
    ...change("7-s1", "main.gd"),
    ...part(
      "7-s1",
      "main.gd",
      "KEY_SPACE",
      "Color.WHITE",
      "Show what can be used",
    ),
    say(
      "This also helps people who do not see well, or who play on a small screen.",
      "وهذا يساعد أيضًا من لا يرى جيدًا أو يلعب على شاشة صغيرة.",
      2,
    ),
    ...leave,
    say("Run the game, and hold Space.", "شغّل اللعبة واضغط Space.", 3),
    ...play(
      wait(0.6),
      key("Space", 1.6),
      wait(0.4),
      key("Space", 1.2),
      is("$Rooms/Shop/Clock.modulate == $Rooms/Shop/Pot.modulate"),
    ),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Walking is nice the first time, and slow the tenth time. Two fast clicks let Pip run.",
      "المشي لطيف في المرة الأولى وبطيء في العاشرة. نقرتان سريعتان تجعلان Pip يجري.",
      1,
    ),
    ...change("7-s2", "pip.gd"),
    ...leave,
    say(
      "Godot tells with double_click whether a click was the second one.",
      "يخبر Godot عبر double_click هل كانت النقرة هي الثانية.",
      2,
    ),
    ...change("7-s2", "main.gd"),
    ...leave,
    say(
      "Run the game. First we walk, and then we run.",
      "شغّل اللعبة. أولًا نمشي ثم نجري.",
      3,
    ),
    ...play(
      ...click(["floor", 1.5]),
      ["game", "double", { world: PLACES.right }],
      wait(0.35),
      is("$Pip.speed > 800.0"),
      wait(0.8),
      is("$Pip.position.x > 700"),
    ),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "The bag, the flags and the room are the whole story. They are saved after each step.",
      "الحقيبة والأعلام والغرفة هي القصة كلها. تُحفظ بعد كل خطوة.",
      1,
    ),
    ...change("8-s1", "main.gd"),
    ...part("8-s1", "main.gd", "func save_game", "data.room", "Three values"),
    say(
      "After loading, show_room builds the picture from the flags. This is why we did it so in lesson 5.",
      "بعد التحميل تبني show_room الصورة من الأعلام. لهذا فعلنا ذلك في الدرس الخامس.",
      2,
    ),
    ...leave,
    say(
      "Run the game, and take two things. Close it, and run it again.",
      "شغّل اللعبة وخذ شيئين. أغلقها وشغّلها من جديد.",
      3,
    ),
    ...play(...click(["gear", 1.6], ["pot", 2.6]), is("bag.size() == 2")),
    ...play(
      wait(1.5),
      is("bag == ['gear-rusty', 'key']", "not $Rooms/Shop/Gear.visible"),
    ),
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "At four, the pendulum begins to swing, and the light gets warm. For a moment, nobody can click anything.",
      "عند الرابعة يبدأ البندول بالتأرجح ويصبح الضوء دافئًا. للحظة لا يستطيع أحد نقر شيء.",
      1,
    ),
    ...change("8-s2", "main.gd"),
    ...part("8-s2", "main.gd", "func finish", "End.show", "The clock runs"),
    say(
      "set_loops lets the tween swing for ever. And Enter begins the story anew.",
      "تجعل set_loops التأرجح يستمر إلى الأبد. ويبدأ Enter القصة من جديد.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Here, only the time is missing.",
      "شغّل اللعبة. هنا ينقص الوقت فقط.",
      3,
    ),
    ...play(
      set(
        'flags = {"gear": true, "pendulum": true, "gear-rusty": true, "picture Drawer": "drawer-open"}',
      ),
      call("show_room"),
      ...click(["clock", 1.6], ["clock", 0.7], ["clock", 0.7], ["clock", 4.5]),
      is("$Screen/End.visible", "$Rooms/Shop/Clock/Swing.visible"),
      key("Enter"),
      wait(1),
      is("hour == 0", "flags.is_empty()"),
    ),
  ]),
};
