// The videos of the course Endless Runner in Godot, by lesson and task.
import * as c from "../../../learning-content/roofs.mjs";
import { course } from "../course.mjs";

const tools = course(c, "Evening");
const { say, wait, leave, set, is, play, attach } = tools;
const { lesson, change, part, fresh } = tools;
/** Runs over the roofs for so many seconds. "lazy" does not see chimneys. */
const run = (...how) => ["game", "cat", ...how];
const key = (name, seconds = 0.1) => ["game", "hold", [name], seconds];
const order = (line) => ["game", "do", line];
const cat = fresh("1-s1", "cat.gd", "func _physics");
const world = fresh("2-s1", "world.gd", "func _process", "func add_roof");
const sky = fresh("4-s1", "sky.gd", "func _ready");
const main = fresh("4-s2", "main.gd", "func _process");

export default {
  "1-s1": lesson("1-s1", [
    say(
      "A cat on a roof at sunset. In an endless runner, it runs by itself, and the player has only one key. Select Cat, and attach a script.",
      "قطة على سطح عند الغروب. في لعبة الجري اللانهائي تجري وحدها وللاعب مفتاح واحد فقط. حدد Cat وأرفق سكربتًا.",
      1,
    ),
    ["click", { item: "Cat" }],
    wait(0.5),
    ...attach(),
    ...cat[0],
    say(
      "The speed is always the same. The two pictures change with the way, and not with the time. So the legs fit to every speed.",
      "السرعة ثابتة دائمًا. تتبدل الصورتان مع المسافة لا مع الوقت. فتناسب الأرجل كل سرعة.",
      2,
    ),
    ...cat[1],
    ...part("1-s1", "cat.gd", "$Camera", "$Camera", "The camera looks ahead"),
    say(
      "The camera looks ahead. What comes is more important than what has been.",
      "تنظر الكاميرا إلى الأمام. ما يأتي أهم مما مضى.",
      3,
    ),
    ...leave,
    say("Run the game.", "شغّل اللعبة.", 4),
    ...play(wait(3.5), is("$Cat.position.x > 900")),
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "Now there are gaps. Gravity pulls the cat down, and Space pushes it up, but only when it stands on something.",
      "الآن توجد فجوات. تسحب الجاذبية القطة إلى الأسفل ويدفعها Space إلى الأعلى ولكن فقط عندما تقف على شيء.",
      1,
    ),
    ...change("1-s2", "cat.gd"),
    ...part(
      "1-s2",
      "cat.gd",
      "const GRAVITY",
      "const JUMP",
      "Two numbers for the jump",
    ),
    say(
      "Two numbers make the whole jump. And who falls begins again at once.",
      "رقمان يصنعان القفزة كلها. ومن يسقط يبدأ من جديد فورًا.",
      2,
    ),
    ...leave,
    say(
      "Run the game, and jump over two gaps.",
      "شغّل اللعبة واقفز فوق فجوتين.",
      3,
    ),
    ...play(run(8.2), is("$Cat.position.x > 2500")),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "Nobody can build an endless town by hand. World builds it while the cat runs. Attach a script.",
      "لا أحد يستطيع بناء مدينة لا نهائية بيده. يبنيها World بينما تجري القطة. أرفق سكربتًا.",
      1,
    ),
    ["click", { item: "World" }],
    wait(0.4),
    ...attach(),
    ...world[0],
    say(
      "next is the end of the last roof. As long as it is less than 1,400 pixels away, another roof is added.",
      "next هي نهاية آخر سطح. ما دامت أقرب من 1400 بكسل يُضاف سطح آخر.",
      2,
    ),
    ...world[1],
    ...world[2],
    ...leave,
    say(
      "Run the game. The town never ends, but some gaps are too wide. The next task takes care of this.",
      "شغّل اللعبة. لا تنتهي المدينة لكن بعض الفجوات واسعة جدًا. تهتم المهمة التالية بذلك.",
      3,
    ),
    ...play(
      wait(2),
      is("$World.get_child_count() >= 2", "$World.next.x > 1800"),
    ),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "Chance must never be unfair. The cat is 0.8 seconds in the air. So we measure gaps in seconds, and not in pixels: at most half a second.",
      "لا يجوز أن تكون الصدفة ظالمة. تبقى القطة 0.8 ثانية في الهواء. لذلك نقيس الفجوات بالثواني لا بالبكسل: نصف ثانية على الأكثر.",
      1,
    ),
    ...change("2-s2", "world.gd"),
    ...part("2-s2", "world.gd", "var gap", "roof.width", "Fair gaps"),
    say(
      "And roofs behind the cat are removed. Otherwise, the computer would carry the whole town.",
      "وتُزال الأسطح خلف القطة. وإلا حمل الحاسوب المدينة كلها.",
      2,
    ),
    ...part(
      "2-s2",
      "world.gd",
      "for thing in get_children",
      "queue_free",
      "Clean up",
    ),
    ...leave,
    say(
      "Run the game. A fair town, different each time.",
      "شغّل اللعبة. مدينة عادلة ومختلفة كل مرة.",
      3,
    ),
    ...play(
      run(12),
      is("$Cat.position.x > 3600", "$World.get_child_count() < 9"),
    ),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "One key can do more than one thing. Who lets go early jumps lower.",
      "يستطيع مفتاح واحد فعل أكثر من شيء. من يتركه مبكرًا يقفز أقل.",
      1,
    ),
    ...change("3-s1", "cat.gd"),
    ...part("3-s1", "cat.gd", "is_action_released", "SHORT", "Let go"),
    say(
      "At this moment, the way up is cut off, down to a small rest. So the jump still ends softly.",
      "في هذه اللحظة يُقطع الصعود إلى بقية صغيرة. فتنتهي القفزة بنعومة.",
      2,
    ),
    ...leave,
    say(
      "Run the game. First a short press, and then a long one.",
      "شغّل اللعبة. ضغطة قصيرة أولًا ثم طويلة.",
      3,
    ),
    ...play(
      wait(0.3),
      key("Space", 0.06),
      wait(0.7),
      key("Space", 0.4),
      wait(0.5),
      run(4),
      is("$Cat.position.x > 1800"),
    ),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "“But I did press!” Often, this is true: a tenth of a second too late after the edge, or too early before landing. The game can forgive both.",
      "«لكنني ضغطت!» كثيرًا ما يكون هذا صحيحًا: متأخر بعُشر ثانية بعد الحافة أو مبكر قبل الهبوط. تستطيع اللعبة مسامحة الاثنين.",
      1,
    ),
    ...change("3-s2", "cat.gd"),
    say(
      "ground remembers that the cat stood a moment ago, and wish remembers that somebody has pressed. When both are there, it jumps.",
      "تتذكر ground أن القطة كانت واقفة قبل لحظة وتتذكر wish أن أحدًا ضغط. عندما يوجد الاثنان تقفز.",
      2,
    ),
    ...part(
      "3-s2",
      "cat.gd",
      "ground = COYOTE",
      "ground = 0.0",
      "Two short memories",
    ),
    ...leave,
    say(
      "Run the game. Nobody sees the difference, but everybody feels it.",
      "شغّل اللعبة. لا أحد يرى الفرق لكن الجميع يشعر به.",
      3,
    ),
    ...play(run(8), is("$Cat.position.x > 2400")),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "Look out of a train: near trees fly past, and far mountains hardly move. Three layers do the same. Attach a script to Sky.",
      "انظر من قطار: الأشجار القريبة تمر بسرعة والجبال البعيدة بالكاد تتحرك. ثلاث طبقات تفعل الشيء نفسه. أرفق سكربتًا بـ Sky.",
      1,
    ),
    ["click", { item: "Sky" }],
    wait(0.4),
    ...attach(),
    ...sky[0],
    say(
      "0 stands still, and 1 would move like the roofs. repeat_size puts the same picture there again and again.",
      "يعني 0 ثابتًا و1 يتحرك مثل الأسطح. وتضع repeat_size الصورة نفسها مرارًا.",
      2,
    ),
    ...sky[1],
    ...leave,
    say(
      "Run the game. Suddenly, the town is large.",
      "شغّل اللعبة. فجأة تصبح المدينة كبيرة.",
      3,
    ),
    ...play(
      run(8),
      is("$Cat.position.x > 2400", "$Sky/Near.scroll_scale.x > 0.3"),
    ),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "Main counts the meters. Attach a script.",
      "يعد Main الأمتار. أرفق سكربتًا.",
      1,
    ),
    ["click", { item: "Main" }],
    ...attach(),
    ...main[0],
    ...main[1],
    ...leave,
    say(
      "The further the cat is, the faster it gets, up to an end. speed_at answers for every place, so the town can be built for the right speed.",
      "كلما ابتعدت القطة زادت سرعتها حتى حد. تجيب speed_at عن كل مكان فتُبنى المدينة للسرعة الصحيحة.",
      2,
    ),
    ...change("4-s2", "world.gd"),
    ...leave,
    ...change("4-s2", "cat.gd"),
    ...leave,
    say(
      "Run the game. Here, we begin at 600 meters.",
      "شغّل اللعبة. هنا نبدأ عند 600 متر.",
      3,
    ),
    ...play(
      run(3),
      order("$World.set('next', Vector2(30900, 400))"),
      order("$World/Start.set('position', Vector2(29700, 400))"),
      order("$Cat.set('position', Vector2(30000, 370))"),
      run(6),
      is("$Cat.velocity.x > 460", "$Cat.position.x > 32000"),
    ),
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "Roofs have chimneys. add_thing makes an area with a picture, and tells when the cat touches it.",
      "للأسطح مداخن. تصنع add_thing منطقة بصورة وتخبر عندما تلمسها القطة.",
      1,
    ),
    ...change("5-s1", "world.gd"),
    ...part(
      "5-s1",
      "world.gd",
      "func add_thing",
      "add_child(thing)",
      "A thing to touch",
    ),
    ...leave,
    say(
      "Cats have more than one life, and ours has three. After a bump, it blinks, and nothing can happen for a moment.",
      "للقطط أكثر من حياة ولقطتنا ثلاث. بعد الاصطدام ترمش ولا يصيبها شيء للحظة.",
      2,
    ),
    ...change("5-s1", "main.gd"),
    ...leave,
    ...change("5-s1", "cat.gd"),
    ...leave,
    say(
      "Run the game. We put a chimney in the way here, and do not jump.",
      "شغّل اللعبة. نضع هنا مدخنة في الطريق ولا نقفز.",
      3,
    ),
    ...play(
      order("$World.add_thing('chimney', Vector2(650, 370))"),
      wait(2),
      is("lives == 2"),
      run(6),
    ),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "Fish hang over each gap. They lie exactly on the curve of a good jump. So they show how to do it, without one word.",
      "تتدلى أسماك فوق كل فجوة. تقع تمامًا على منحنى القفزة الجيدة. فتُظهر الطريقة بلا كلمة.",
      1,
    ),
    ...change("5-s2", "world.gd"),
    ...part(
      "5-s2",
      "world.gd",
      "# Fish show",
      '"fish"',
      "The curve of the jump",
    ),
    ...leave,
    say(
      "They have a larger shape than they look. Taking should be easy, and bumping hard.",
      "شكلها أكبر مما تبدو. ينبغي أن يكون الأخذ سهلًا والاصطدام صعبًا.",
      2,
    ),
    ...change("5-s2", "main.gd"),
    ...leave,
    say("Run the game.", "شغّل اللعبة.", 3),
    ...play(run(9), is("fish >= 8")),
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "A fall costs a life, too, and then the cat is put onto the next roof. So a mistake is not the end.",
      "السقوط يكلف حياة أيضًا ثم توضع القطة على السطح التالي. فالخطأ ليس النهاية.",
      1,
    ),
    ...change("6-s1", "main.gd"),
    ...part("6-s1", "main.gd", "func fall", "return", "Back onto a roof"),
    ...leave,
    ...change("6-s1", "cat.gd"),
    ...leave,
    say(
      "After the third one, everything stands still. The label End waits for Enter. Its script is ready.",
      "بعد الثالثة يتوقف كل شيء. ينتظر النص End مفتاح Enter وسكربته جاهز.",
      2,
    ),
    say("Run the game. We do not jump at all.", "شغّل اللعبة. لا نقفز أبدًا.", 3),
    ...play(
      wait(9.5),
      is("lives == 0", "$Screen/End.visible"),
      key("Enter"),
      wait(1),
      is("lives == 3"),
    ),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "The same game can feel dry or alive. Three small things: dust when landing, a cat that gets flat for a moment, and a camera that shakes when it hurts.",
      "يمكن أن تبدو اللعبة نفسها جافة أو حية. ثلاثة أشياء صغيرة: غبار عند الهبوط وقطة تنضغط لحظة وكاميرا تهتز عند الألم.",
      1,
    ),
    ...change("6-s2", "cat.gd"),
    ...part("6-s2", "cat.gd", "func land", "create_tween", "Landing"),
    say(
      "was_in_air remembers the picture before. So land comes only once.",
      "تتذكر was_in_air الصورة السابقة. فتأتي land مرة واحدة فقط.",
      2,
    ),
    ...leave,
    ...change("6-s2", "main.gd"),
    ...leave,
    say(
      "Run the game. A chimney is put in the way again.",
      "شغّل اللعبة. نضع مدخنة في الطريق مرة أخرى.",
      3,
    ),
    ...play(
      order("$World.add_thing('chimney', Vector2(600, 370))"),
      run(8, "lazy"),
      is("lives < 3", "fish > 3"),
    ),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "A kite is a rare gift. For six seconds, the cat falls slowly as long as Space is held.",
      "الطائرة الورقية هدية نادرة. لست ثوانٍ تسقط القطة ببطء ما دام Space مضغوطًا.",
      1,
    ),
    ...change("7-s1", "cat.gd"),
    ...part("7-s1", "cat.gd", "if kite > 0.0 and", "Glide", "Gliding"),
    ...leave,
    ...change("7-s1", "world.gd"),
    ...leave,
    say(
      "World puts some onto roofs, and Main gives it to the cat.",
      "يضع World بعضها على الأسطح ويعطيها Main للقطة.",
      2,
    ),
    ...change("7-s1", "main.gd"),
    ...leave,
    say(
      "Run the game. We put a kite at the beginning, and fly over the first gap.",
      "شغّل اللعبة. نضع طائرة في البداية ونطير فوق الفجوة الأولى.",
      3,
    ),
    ...play(
      order("$World.add_thing('kite', Vector2(520, 360))"),
      wait(1.9),
      is("$Cat.kite > 0.0"),
      key("Space", 1.7),
      run(4),
      is("$Cat.position.x > 2300"),
    ),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Pure chance has no rhythm. Good runners are made of small pieces that somebody has thought up. One letter is a third of a second.",
      "الصدفة وحدها بلا إيقاع. ألعاب الجري الجيدة مصنوعة من قطع صغيرة فكّر بها أحد. الحرف الواحد ثلث ثانية.",
      1,
    ),
    ...change("7-s2", "world.gd"),
    ...part("7-s2", "world.gd", "const PATTERNS", "]", "Small pieces"),
    say(
      "from says after how many meters a piece may come. So the beginning is easy, and there is always something new.",
      "تقول from بعد كم متر يمكن أن تأتي القطعة. فالبداية سهلة وهناك دائمًا جديد.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Here, we begin at 400 meters, where all pieces may come.",
      "شغّل اللعبة. هنا نبدأ عند 400 متر حيث يمكن أن تأتي كل القطع.",
      3,
    ),
    ...play(
      order("$World.set('next', Vector2(20900, 400))"),
      order("$World/Start.set('position', Vector2(19700, 400))"),
      order("$Cat.set('position', Vector2(20000, 370))"),
      run(12),
      is("$Cat.position.x > 24500", "not $Screen/End.visible"),
    ),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "The dice of a computer begin with a number, the seed. The same seed gives the same town.",
      "يبدأ نرد الحاسوب برقم هو البذرة. البذرة نفسها تعطي المدينة نفسها.",
      1,
    ),
    ...change("8-s1", "world.gd"),
    ...part("8-s1", "world.gd", "dice.seed", "dice.seed", "Today's town"),
    say(
      "If the seed is the date, all players in the world run over the same roofs today. Tomorrow, there is a new town.",
      "إذا كانت البذرة هي التاريخ يجري كل اللاعبين في العالم اليوم على الأسطح نفسها. وغدًا مدينة جديدة.",
      2,
    ),
    ...leave,
    say(
      "Run the game two times, and compare the first roofs.",
      "شغّل اللعبة مرتين وقارن الأسطح الأولى.",
      3,
    ),
    ...play(run(5), is("$World.dice.seed != 0")),
    ...play(run(5), is("$Cat.position.x > 1500")),
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "The best run is kept in a file. And World puts a flag onto the roof where it ended.",
      "يُحفظ أفضل جري في ملف. ويضع World علمًا على السطح حيث انتهى.",
      1,
    ),
    ...change("8-s2", "main.gd"),
    ...leave,
    ...change("8-s2", "world.gd"),
    ...part("8-s2", "world.gd", "if best > 0", "add_child(flag)", "The flag"),
    say(
      "A number on the screen is soon forgotten. A flag that comes nearer makes your heart beat.",
      "رقم على الشاشة يُنسى سريعًا. علم يقترب يجعل القلب يخفق.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Here, the record is 40 meters. We pass the flag, and then stop jumping.",
      "شغّل اللعبة. هنا الرقم القياسي 40 مترًا. نتجاوز العلم ثم نتوقف عن القفز.",
      3,
    ),
    ...play(
      order("$World.set('best', 40)"),
      set("best = 40"),
      run(7.5),
      wait(8),
      is("$Screen/End.visible", "$Screen/End.text.begins_with('New')"),
    ),
  ]),
};
