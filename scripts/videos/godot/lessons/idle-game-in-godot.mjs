// The videos of the course Idle Game in Godot, by lesson and task.
import * as c from "../../../learning-content/glow.mjs";
import { course } from "../course.mjs";

const tools = course(c, "Cave");
const { say, wait, many, leave, set, is, play, attach } = tools;
const { change, part, fresh } = tools;
/** Each video has a save file of its own, so that none begins with the light of another. */
const lesson = (task, steps) => {
  const made = tools.lesson(task, steps);
  return {
    ...made,
    settings: made.settings.replace("Glowing Cave", "gsrec glow " + task),
  };
};
const order = (line) => ["game", "do", line];
const tap = (path, times = 1, gap = 0.12) =>
  many(Array.from({ length: times }, () => [["game", "tap", path], wait(gap)]));
const main = fresh("1-s1", "main.gd", "func _process", "func show_all");
const laid = (worm, moth = 0, mushroom = 0, crystal = 0) =>
  set(
    `count = {"worm": ${worm}, "moth": ${moth}, "mushroom": ${mushroom}, "crystal": ${crystal}}`,
  );

export default {
  "1-s1": lesson("1-s1", [
    say(
      "A cave is dark, and one lantern gives light. In an idle game, one number grows, and this is all you need to begin. Attach a script to Main.",
      "كهف مظلم وفانوس واحد يعطي الضوء. في لعبة الخمول يكبر رقم واحد وهذا كل ما تحتاجه للبدء. أرفق سكربتًا بـ Main.",
      1,
    ),
    ["click", { item: "Main" }],
    wait(0.4),
    ...attach(),
    ...main[0],
    say(
      "All light goes through one function: earn. This seems too much now, but later a lot will happen there.",
      "يمر كل الضوء عبر دالة واحدة: earn. يبدو هذا كثيرًا الآن لكن لاحقًا سيحدث هناك الكثير.",
      2,
    ),
    ...main[1],
    ...main[2],
    ...leave,
    say(
      "Run the game, and click on the lantern.",
      "شغّل اللعبة وانقر على الفانوس.",
      3,
    ),
    ...play(wait(0.4), ...tap("Lantern", 6, 0.3), is("light == 6.0")),
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "You will click this lantern hundreds of times. So it has to feel good. It becomes smaller for a moment, and jumps back.",
      "ستنقر هذا الفانوس مئات المرات. لذلك يجب أن يكون الشعور جيدًا. يصغر للحظة ثم يقفز عائدًا.",
      1,
    ),
    ...change("1-s2", "main.gd"),
    ...part(
      "1-s2",
      "main.gd",
      "$Lantern.pivot_offset",
      "float_up(",
      "Small, and back",
    ),
    say(
      "And each click lets a number fly up. When it is gone, its label removes itself.",
      "وكل نقرة تجعل رقمًا يطير إلى الأعلى. وعندما يختفي تحذف اللافتة نفسها.",
      2,
    ),
    ...leave,
    say("Run the game, and click quickly.", "شغّل اللعبة وانقر بسرعة.", 3),
    ...play(wait(0.3), ...tap("Lantern", 10, 0.15), is("light == 10.0")),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "Now somebody helps: a glowworm gives light without a click. per_second adds up what all helpers give.",
      "الآن يساعد أحدهم: دودة مضيئة تعطي الضوء دون نقر. تجمع per_second ما يعطيه كل المساعدين.",
      1,
    ),
    ...change("2-s1", "main.gd"),
    ...part(
      "2-s1",
      "main.gd",
      "func per_second",
      "return sum",
      "All helpers together",
    ),
    say(
      "delta is the time since the last picture. So the cave earns the same on a slow and on a fast computer.",
      "delta هي الزمن منذ آخر صورة. فيكسب الكهف الشيء نفسه على حاسوب بطيء أو سريع.",
      2,
    ),
    ...leave,
    say(
      "Run the game. We click ten times, and then buy a worm.",
      "شغّل اللعبة. ننقر عشر مرات ثم نشتري دودة.",
      3,
    ),
    ...play(
      ...tap("Lantern", 10),
      wait(0.3),
      ...tap("Shop/Worm"),
      wait(3),
      is("count.worm == 1", "light > 1.0", "light < 5.0"),
    ),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "If each worm costs 10, the game is over soon: you buy hundreds of them. So each one costs 15 percent more than the one before.",
      "لو كلّفت كل دودة 10 لانتهت اللعبة قريبًا: ستشتري المئات. لذلك تكلف كل واحدة أكثر من سابقتها بنسبة 15 بالمئة.",
      1,
    ),
    ...change("2-s2", "main.gd"),
    ...part(
      "2-s2",
      "main.gd",
      "func price_of",
      "pow(",
      "15 percent more, each time",
    ),
    say(
      "pow multiplies 1.15 with itself, once for each worm that you have. After 20 worms, the price is 16 times as high.",
      "تضرب pow الرقم 1.15 بنفسه مرة لكل دودة لديك. بعد 20 دودة يصبح السعر 16 ضعفًا.",
      2,
    ),
    ...leave,
    say(
      "Run the game. We lay 100 light ready, and buy.",
      "شغّل اللعبة. نجهز 100 ضوء ونشتري.",
      3,
    ),
    ...play(
      set("light = 100.0"),
      wait(0.8),
      ...tap("Shop/Worm", 5, 0.5),
      wait(0.6),
      is("count.worm == 5", "price_of('worm') > 20.0"),
    ),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "Three more helpers, and not one new function. They are only rows in a table: price, growth and light.",
      "ثلاثة مساعدين آخرين دون دالة جديدة. إنهم مجرد صفوف في جدول: السعر والنمو والضوء.",
      1,
    ),
    ...change("3-s1", "helpers.gd"),
    wait(1),
    ...leave,
    say(
      "In main.gd, count gets their names. The buttons for them are in the scene already.",
      "في main.gd تحصل count على أسمائهم. أزرارهم موجودة في المشهد بالفعل.",
      2,
    ),
    ...change("3-s1", "main.gd"),
    ...leave,
    say(
      "Run the game. We lay 30,000 light ready, and buy one of each.",
      "شغّل اللعبة. نجهز 30,000 ضوء ونشتري واحدًا من كل نوع.",
      3,
    ),
    ...play(
      set("light = 30000.0"),
      wait(0.8),
      ...tap("Shop/Crystal", 1, 0.5),
      ...tap("Shop/Mushroom", 1, 0.5),
      ...tap("Shop/Moth", 1, 0.5),
      ...tap("Shop/Worm", 1, 0.5),
      wait(1.5),
      is("count.crystal == 1", "per_second() == 470.5"),
    ),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "Who sees everything at once has nothing to look forward to. So the dear helpers stay hidden, until you have almost enough.",
      "من يرى كل شيء دفعة واحدة لا ينتظر شيئًا. لذلك يبقى المساعدون الغالون مخفيين حتى يكاد يكفي ما لديك.",
      1,
    ),
    ...change("3-s2", "main.gd"),
    ...part(
      "3-s2",
      "main.gd",
      "# Who is much too dear",
      "button.show()",
      "At 30 percent of the price",
    ),
    say(
      "They appear at 30 percent of their price. That is a small surprise, and your next goal.",
      "يظهرون عند 30 بالمئة من سعرهم. هذه مفاجأة صغيرة وهدفك التالي.",
      2,
    ),
    ...leave,
    say(
      "Run the game. We lay light ready: first 40, and then 500.",
      "شغّل اللعبة. نجهز الضوء: أولًا 40 ثم 500.",
      3,
    ),
    ...play(
      wait(1),
      is("not $Shop/Moth.visible"),
      set("light = 40.0"),
      wait(1.5),
      is("$Shop/Moth.visible", "not $Shop/Mushroom.visible"),
      set("light = 500.0"),
      wait(1.5),
      is("$Shop/Mushroom.visible"),
    ),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "How much is 48213377? Nobody can read this while it grows. 48.21M is clear at once.",
      "كم هو 48213377؟ لا يستطيع أحد قراءته وهو يكبر. أما 48.21M فواضح فورًا.",
      1,
    ),
    ...change("4-s1", "main.gd"),
    ...part(
      "4-s1",
      "main.gd",
      "func short",
      "% [number, names[step]]",
      "Divide by 1000 again and again",
    ),
    say(
      "short divides by a thousand, until the number is small, and counts how often. Then it puts the letter behind it.",
      "تقسم short على ألف حتى يصغر الرقم وتعد كم مرة. ثم تضع الحرف خلفه.",
      2,
    ),
    ...leave,
    say(
      "Run the game. We lay different numbers ready.",
      "شغّل اللعبة. نجهز أرقامًا مختلفة.",
      3,
    ),
    ...play(
      set("light = 999.0"),
      wait(1.2),
      set("light = 48213.0"),
      wait(1.2),
      is("$Light.text == '48.21K'"),
      set("light = 48213377.0"),
      wait(1.2),
      is("$Light.text == '48.21M'"),
      set("light = 2500000000000.0"),
      wait(1.2),
      is("$Light.text == '2.50T'"),
    ),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "Later, people want to buy a hundred at once. The price for all of them is a sum with a hundred parts. There is a formula for it.",
      "لاحقًا يريد الناس شراء مئة دفعة واحدة. سعرها كلها مجموع من مئة جزء. وهناك صيغة له.",
      1,
    ),
    ...change("4-s2", "main.gd"),
    ...part(
      "4-s2",
      "main.gd",
      "# The sum of a row",
      "(helper.grows - 1.0)",
      "No loop needed",
    ),
    say(
      "One button changes between 1, 10 and 100. All prices follow it, because they all ask price_of.",
      "زر واحد يتنقل بين 1 و10 و100. وتتبعه كل الأسعار لأنها كلها تسأل price_of.",
      2,
    ),
    ...leave,
    say(
      "Run the game. We lay 5,000 light ready.",
      "شغّل اللعبة. نجهز 5,000 ضوء.",
      3,
    ),
    ...play(
      set("light = 5000.0"),
      wait(0.8),
      ...tap("Shop/Worm", 1, 0.8),
      ...tap("Many", 1, 0.9),
      is("many == 10"),
      ...tap("Shop/Worm", 1, 1),
      is("count.worm == 11"),
      ...tap("Many", 1, 1),
      is("many == 100", "$Shop/Worm.disabled"),
    ),
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "An upgrade doubles one kind of helper, and can be bought once. Suddenly your old worms are worth it again.",
      "الترقية تضاعف نوعًا واحدًا من المساعدين وتُشترى مرة واحدة. وفجأة تستحق ديدانك القديمة من جديد.",
      1,
    ),
    ...change("5-s1", "upgrades.gd"),
    wait(1),
    ...leave,
    ...change("5-s1", "main.gd"),
    ...part(
      "5-s1",
      "main.gd",
      "func factor",
      "return times",
      "Times two, for each upgrade",
    ),
    say(
      "A click now also gives 5 percent of a second. Without this, clicking would be useless after two minutes.",
      "تعطي النقرة الآن أيضًا 5 بالمئة من الثانية. دون ذلك لا ينفع النقر بعد دقيقتين.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Nine worms and 250 light are laid ready.",
      "شغّل اللعبة. تسع ديدان و250 ضوءًا جاهزة.",
      3,
    ),
    ...play(
      laid(9),
      set("light = 250.0"),
      wait(1.2),
      is("per_second() == 4.5"),
      ...tap("Upgrade", 1, 1.5),
      is("per_second() == 9.0", "bought.size() == 1"),
    ),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "The tenth, the 25th, the 50th: some numbers are a small party. There, all helpers of this kind give twice as much.",
      "العاشر والخامس والعشرون والخمسون: بعض الأرقام احتفال صغير. عندها يعطي كل مساعدي هذا النوع الضعف.",
      1,
    ),
    ...change("5-s2", "main.gd"),
    ...part(
      "5-s2",
      "main.gd",
      "for step in STEPS",
      "times *= 2.0",
      "At 10, 25, 50 and 100",
    ),
    say(
      "Now you have to decide: the ninth and tenth worm, or the first moth?",
      "الآن عليك أن تقرر: الدودة التاسعة والعاشرة أم العثة الأولى؟",
      2,
    ),
    ...leave,
    say(
      "Run the game. Nine worms are laid ready, and we buy the tenth one.",
      "شغّل اللعبة. تسع ديدان جاهزة ونشتري العاشرة.",
      3,
    ),
    ...play(
      laid(9),
      set("light = 60.0"),
      wait(1.5),
      is("per_second() == 4.5"),
      ...tap("Shop/Worm", 1, 2),
      is("count.worm == 10", "per_second() == 10.0"),
    ),
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "Nobody plays this game in one evening. So the cave has to be saved after each purchase, and when the window closes.",
      "لا يلعب أحد هذه اللعبة في مساء واحد. لذلك يجب حفظ الكهف بعد كل شراء وعند إغلاق النافذة.",
      1,
    ),
    ...change("6-s1", "main.gd"),
    ...part(
      "6-s1",
      "main.gd",
      "func save_cave",
      "store_string",
      "Everything in one dictionary",
    ),
    say(
      "JSON only knows numbers with a point. So int turns 7.0 into 7 again when the cave is loaded.",
      "لا يعرف JSON إلا أرقامًا بفاصلة. لذلك تحول int الرقم 7.0 إلى 7 عند تحميل الكهف.",
      2,
    ),
    ...leave,
    say(
      "Run the game. We buy three worms, and then load the scene again.",
      "شغّل اللعبة. نشتري ثلاث ديدان ثم نحمّل المشهد من جديد.",
      3,
    ),
    ...play(
      set("light = 60.0"),
      wait(0.6),
      ...tap("Shop/Worm", 3, 0.5),
      order("get_tree().reload_current_scene()"),
      wait(1.8),
      is("count.worm == 3", "light > 20.0"),
    ),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "The worms go on while you sleep. But no program runs at night. The game only writes down the time, and counts later.",
      "تواصل الديدان العمل وأنت نائم. لكن لا برنامج يعمل ليلًا. اللعبة تكتب الوقت فقط وتحسب لاحقًا.",
      1,
    ),
    ...change("6-s2", "main.gd"),
    ...part(
      "6-s2",
      "main.gd",
      "func welcome_back",
      "* 0.5",
      "Half of it, for eight hours at most",
    ),
    say(
      "The limit is kind: nobody has to get up at night. And clampf helps when a clock was set back.",
      "الحد لطيف: لا يضطر أحد للاستيقاظ ليلًا. وتساعد clampf عندما تُرجَع الساعة إلى الوراء.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Twenty worms are laid ready, and we say that two hours are over.",
      "شغّل اللعبة. عشرون دودة جاهزة ونقول إن ساعتين قد مرتا.",
      3,
    ),
    ...play(
      laid(20),
      wait(0.8),
      order("welcome_back(7200.0)"),
      wait(2.2),
      is("$Welcome.visible", "light > 70000.0"),
      ...tap("Welcome/Good", 1, 0.8),
      is("not $Welcome.visible"),
    ),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "At some time, everything gets slow. Then you begin a new cave, and take stars with you. Each star gives 50 percent more light, for ever.",
      "في وقت ما يصبح كل شيء بطيئًا. عندها تبدأ كهفًا جديدًا وتأخذ نجومًا معك. كل نجمة تعطي 50 بالمئة ضوءًا أكثر إلى الأبد.",
      1,
    ),
    ...change("7-s1", "main.gd"),
    ...part(
      "7-s1",
      "main.gd",
      "func stars_for",
      "return int(pow(",
      "A thousand times the light, ten times the stars",
    ),
    say(
      "new_star sets everything back, but not the stars. Losing your cave has to feel like winning.",
      "تعيد new_star كل شيء إلا النجوم. يجب أن تشعر خسارة كهفك كأنها فوز.",
      2,
    ),
    ...leave,
    say(
      "Run the game. 27 million light are laid ready. This is worth three stars.",
      "شغّل اللعبة. 27 مليون ضوء جاهزة. وهذا يساوي ثلاث نجوم.",
      3,
    ),
    ...play(
      laid(30, 10),
      order("earn(27100000.0)"),
      wait(1.8),
      ...tap("Star", 1, 1.2),
      is("stars == 3", "count.worm == 0", "light == 0.0"),
      ...tap("Lantern", 4, 0.4),
      is("light == 10.0"),
    ),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Who only waits misses something: now and then, a star falls through the cave. A click on it gives a whole minute of light.",
      "من ينتظر فقط يفوته شيء: بين حين وآخر تسقط نجمة عبر الكهف. نقرة عليها تعطي دقيقة كاملة من الضوء.",
      1,
    ),
    ...change("7-s2", "main.gd"),
    ...part("7-s2", "main.gd", "func fly_wish", "delta", "Now and then"),
    say(
      "Who misses it loses nothing. It is a present, and not a duty.",
      "من تفوته لا يخسر شيئًا. إنها هدية وليست واجبًا.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Twenty worms are laid ready, and the star comes at once here.",
      "شغّل اللعبة. عشرون دودة جاهزة والنجمة تأتي فورًا هنا.",
      3,
    ),
    ...play(
      laid(20),
      set("next_wish = 0.0"),
      wait(3),
      is("light < 200.0"),
      ["game", "catch", "Wish"],
      wait(1),
      is("light > 1200.0"),
    ),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "This game runs for hours beside other work. So it should need almost no power. Most of the time, nothing changes on the screen.",
      "تعمل هذه اللعبة لساعات بجانب عمل آخر. لذلك ينبغي ألا تحتاج طاقة تقريبًا. معظم الوقت لا يتغير شيء على الشاشة.",
      1,
    ),
    ...change("8-s1", "main.gd"),
    ...part(
      "8-s1",
      "main.gd",
      "OS.low_processor_usage_mode = true",
      "sleep_usec",
      "Sleep a little",
    ),
    say(
      "The texts are written ten times in a second, and not sixty times. Nobody can see the difference.",
      "تُكتب النصوص عشر مرات في الثانية وليس ستين مرة. لا يستطيع أحد رؤية الفرق.",
      2,
    ),
    ...leave,
    say(
      "Run the game. It looks the same. The Task Manager of your computer shows the difference.",
      "شغّل اللعبة. تبدو كما هي. ويُظهر مدير المهام في حاسوبك الفرق.",
      3,
    ),
    ...play(
      laid(20, 3),
      wait(2),
      ...tap("Lantern", 4, 0.3),
      wait(0.6),
      is("light > 100.0", "$Light.text != '0'"),
    ),
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "Is your game too fast, or too slow? A line shows it. Once a second, the cave writes down how much light it makes.",
      "هل لعبتك سريعة جدًا أم بطيئة جدًا؟ خط يُظهر ذلك. مرة في الثانية يكتب الكهف كم يصنع من الضوء.",
      1,
    ),
    ...change("8-s2", "main.gd"),
    ...part(
      "8-s2",
      "main.gd",
      "func _draw",
      "draw_polyline",
      "The last minute",
    ),
    say(
      "When the line is flat for a long time, something is missing there: a helper, an upgrade, or a surprise.",
      "عندما يكون الخط مستويًا لوقت طويل فهناك شيء ناقص: مساعد أو ترقية أو مفاجأة.",
      2,
    ),
    ...leave,
    say(
      "Run the game. 3,000 light are laid ready, and we buy step by step.",
      "شغّل اللعبة. 3,000 ضوء جاهزة ونشتري خطوة بعد خطوة.",
      3,
    ),
    ...play(
      laid(1),
      set("light = 3000.0"),
      wait(2.2),
      ...tap("Shop/Worm", 4, 0.5),
      ...tap("Shop/Moth", 1, 1.2),
      ...tap("Shop/Moth", 2, 0.8),
      ...tap("Shop/Mushroom", 1, 2.4),
      is("history.size() > 5", "count.moth == 3", "count.mushroom == 1"),
    ),
  ]),
};
