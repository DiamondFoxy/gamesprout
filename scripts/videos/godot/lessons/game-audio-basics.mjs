// The videos of the course Game Audio Basics, by lesson and task. They have the real
// sound of the game. Words in [ ] tell what can be heard.
import * as c from "../../../learning-content/bakery.mjs";
import {
  lineWith,
  number,
  pick,
  pieces,
  run,
  say,
  stop,
  write,
} from "../moves.mjs";

const wait = (seconds) => ["wait", seconds];
const toggle = [["click", { tip: "Toggle distraction-free mode" }], wait(0.5)];
/** Opens a script in the whole window. */
const script = (name) => [["double", { item: name }], wait(0.9), ...toggle];
/** Goes back to the scene. */
const leave = [["key", "Ctrl+S"], ...toggle];
const select = (item) => [["click", { item }], wait(0.4)];
/** Runs the bakery. Words are keys, ready, burnt, guest, or seconds to wait. */
const play = (words) => [...run, ["game", "bake", words], ["read"], ...stop];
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
const audio = [["click", { tab: "Audio" }, "Audio"], wait(0.8)];
/** The code needs the place of the panel. */
const audioOff = [["click", { tab: "Audio" }], wait(0.5)];
/** Gives a bus an effect, by the place of its button. */
const effect = (x, name, y = 842) => [
  ["click", { at: [x, y] }],
  wait(0.5),
  ["menu", name],
  wait(0.8),
];
const importOf = (file) => [
  ["click", { item: file }],
  wait(0.3),
  ["click", { tab: "Import" }, "Import"],
  wait(0.5),
];
const check = (prop, label) => [
  ["click", { prop, child: "CheckBox" }, label],
  wait(0.3),
];
const reimport = [
  ["click", { text: "Reimport (*)", cls: "Button" }, "Reimport"],
  wait(1.5),
  ["click", { tab: "Scene" }],
  wait(0.4),
];
const open = [
  ["scene", "main.tscn"],
  wait(1),
  ["click", { tab: "2D" }],
  wait(0.5),
  ["click", { text: "View" }],
  ["menu", "Frame Selection"],
  ["click", { item: "Main" }],
];
/** The finished scripts have to be as planned. */
const lesson = (task, steps, more = {}) => ({
  renderer: c.renderer(),
  place: [480, 300, 960, 540],
  files: c.filesOf(task),
  before: open,
  sound: true,
  steps,
  makes: Object.fromEntries(
    Object.entries(c.projects[task].end).filter(
      ([name, text]) =>
        /\.gd$/.test(name) && text !== c.projects[task].start[name],
    ),
  ),
  ...more,
});

const LOAF = "AAAAA 0.4 S 1 ready 1.2 S 1.2 guest 0.6 D 1.6";
const first = split(keep("1-s1", "sound.gd")[0], "func _ready");
const many = keep("1-s2", "sound.gd");
const levels = keep("2-s1", "sound.gd");
const meter = split(keep("2-s2", "meter.gd")[0], "func _draw");
const notes = keep("3-s1", "sound.gd");
const scale = keep("3-s2", "sound.gd");
const view = split(keep("4-s1", "view.gd")[0], "func _draw");
const moment = keep("5-s1", "sound.gd");
const feast = keep("5-s2", "sound.gd");
const quiet = split(feast[1], "create_timer(0.8)");
const beat = split(
  keep("6-s1", "beat.gd")[0],
  "var voices",
  "func _process",
  "func play_step",
);
const song = keep("6-s2", "beat.gd");
const parts = split(song[3], "# The melody");
const tick = keep("7-s1", "sound.gd");
const ticks = split(tick[2], "next_tick = 0.8");
const signs = split(keep("7-s2", "signs.gd")[0], "func _ready", "	var way");
const looks = split(
  keep("8-s2", "check.gd")[0],
  "func look_at",
  "	if begins < 0 or top",
);

export default {
  "1-s1": lesson("1-s1", [
    say(
      "Night in the bakery. The mouse kneads, bakes and sells, and you hear nothing at all. [Silence]",
      "ليل في المخبز. يعجن الفأر ويخبز ويبيع، ولا تسمع شيئًا على الإطلاق. [صمت]",
      1,
    ),
    ...play(LOAF),
    say(
      "The bakery tells everybody what happens. It sends the signal happened with a name, such as knead.",
      "يخبر المخبز الجميع بما يحدث. فهو يرسل الإشارة happened مع اسم مثل knead.",
      2,
    ),
    ...script("bakery.gd"),
    lineWith(
      c.projects["1-s1"].end["bakery.gd"],
      "	kneads += 1",
      'emit("knead")',
      "What happens",
    ),
    ["read"],
    ...toggle,
    say(
      "So make a list: the name of a moment on the left, and its sound on the right.",
      "لذلك اكتب قائمة: اسم اللحظة على اليسار وصوتها على اليمين.",
      3,
    ),
    ...script("sound.gd"),
    ...first[0],
    say(
      "Listen to the signal. What is in the list gets played, and everything else gets printed.",
      "استمع إلى الإشارة. ما هو في القائمة يُعزف، وكل ما عداه يُطبع.",
      4,
    ),
    ...first[1],
    ["read"],
    ...leave,
    say(
      "Now the dough thuds and the oven door clangs. [Five knocks, a scrape, and iron on iron]",
      "الآن يُسمع وقع العجين وباب الفرن. [خمس دقات ثم احتكاك وحديد على حديد]",
      5,
    ),
    ...play(LOAF),
    say(
      "And the game tells you what is missing: dough, guest, done, bread, sale.",
      "وتخبرك اللعبة بما ينقص: dough و guest و done و bread و sale.",
    ),
    ["output", "Still silent"],
    ["read"],
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "One player holds one sound. When the oven opens, the kneading is cut off. [Knocks, cut off by a clang]",
      "يحمل المشغّل الواحد صوتًا واحدًا. وعندما يُفتح الفرن ينقطع صوت العجن. [دقات يقطعها صوت حديد]",
      1,
    ),
    ...play("AAAAAS 1.5"),
    say(
      "First, fill the list. Every moment of the bakery gets its sound.",
      "أولًا املأ القائمة. كل لحظة في المخبز تأخذ صوتها.",
      2,
    ),
    ...script("sound.gd"),
    ...many[0],
    say(
      "Then give the player a polyphonic stream. That is a table with room for 32 sounds.",
      "ثم أعطِ المشغّل بثًا متعدد الأصوات. إنه كطاولة تتسع لـ 32 صوتًا.",
      3,
    ),
    ...many[1],
    ...many[2],
    say(
      "Now each sound is put onto this table, and the others go on.",
      "الآن يوضع كل صوت على هذه الطاولة، وتستمر الأصوات الأخرى.",
      4,
    ),
    ...many[3],
    ["read"],
    ...leave,
    say(
      "Knead, bake, sell. Nothing gets lost, and nothing is silent. [Knocks, plop, door, bell, ping, crackling, coins]",
      "اعجن واخبز وبع. لا يضيع شيء ولا يبقى شيء صامتًا. [دقات ثم فرقعة وباب وجرس ورنين وقرمشة ونقود]",
      5,
    ),
    ...play(LOAF),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "Did you hear the bell? The kneading is just as loud. [Many knocks, and a bell between them]",
      "هل سمعت الجرس؟ صوت العجن بالقوة نفسها. [دقات كثيرة وبينها جرس]",
      1,
    ),
    ...play("AAAAAAAAAAAAAA 0.8"),
    say(
      "Think in three groups: signals that call you, answers to what you do, and what you hear all the time.",
      "فكّر في ثلاث مجموعات: إشارات تناديك، وردود على ما تفعله، وما تسمعه طوال الوقت.",
      2,
    ),
    ...script("sound.gd"),
    lineWith(
      c.projects["2-s1"].start["sound.gd"],
      "const LIST",
      '"oops"',
      "Which is which?",
    ),
    ["read"],
    say(
      "Signals keep their strength. Answers get 6 or 10 decibels less, and kneading gets 16 less.",
      "تبقى الإشارات بقوتها. وتنقص الردود 6 أو 10 ديسيبل، وينقص العجن 16.",
      3,
    ),
    ...levels[0],
    say(
      "Take this number away while playing. What is not in the list gets 0, so it stays as it is.",
      "اطرح هذا العدد أثناء العزف. وما ليس في القائمة يأخذ 0 فيبقى كما هو.",
      4,
    ),
    ...levels[1],
    ["read"],
    ...leave,
    say(
      "The same work, and now the bell calls you. [Soft knocks, and a clear bell above them]",
      "العمل نفسه، والآن يناديك الجرس. [دقات خافتة وفوقها جرس واضح]",
      5,
    ),
    ...play("AAAAAAAAAAAAAA 0.8"),
  ]),
  "2-s2": lesson(
    "2-s2",
    [
      say(
        "R is the rush hour. Nine sounds come within half a second. [A loud, rough noise]",
        "المفتاح R هو ساعة الزحام. تأتي تسعة أصوات في نصف ثانية. [ضجيج عالٍ وخشن]",
        1,
      ),
      ...play("R 1.8 R 1.8"),
      say(
        "Is it too loud? Do not guess, measure. Ask the bus Master for its peak.",
        "هل هو أعلى مما يجب؟ لا تخمّن بل قِس. اسأل القناة Master عن ذروتها.",
        2,
      ),
      ...script("meter.gd"),
      ...meter[0],
      say(
        "Draw a bar up to 0 decibels. Above 0, the peaks are cut off. Once is enough, and it stays red.",
        "ارسم شريطًا حتى 0 ديسيبل. فوق الصفر تُقطع القمم. تكفي مرة واحدة ليبقى أحمر.",
        3,
      ),
      ...meter[1],
      ["read"],
      ...leave,
      say(
        "There it is. Together, they are above 0. [The rough noise again]",
        "ها هو. معًا تتجاوز الأصوات الصفر. [الضجيج الخشن من جديد]",
        4,
      ),
      ...play("1 R 2.5 R 2.5"),
      say(
        "Select Voice, and set its volume to minus 8. All sounds sink, and their order stays the same.",
        "اختر Voice واجعل مستوى صوته ناقص 8. تنخفض كل الأصوات ويبقى ترتيبها كما هو.",
        5,
      ),
      ...select("Voice"),
      ...number("volume_db", -8, 0, "Volume dB"),
      say(
        "Now the worst moment stays green. This free room is called headroom. [The same sounds, clean and softer]",
        "الآن تبقى أسوأ لحظة خضراء. تُسمى هذه المساحة الحرة headroom. [الأصوات نفسها أنقى وأهدأ]",
        6,
      ),
      ...play("1 R 2.5 R 2.5"),
    ],
    { has: { "main.tscn": ["volume_db = -8.0"] } },
  ),
  "3-s1": lesson("3-s1", [
    say(
      "A ping, some coins, a buzz. Which one was good news? You have to learn it. [Ping, coins, a low tone]",
      "رنين ونقود وطنين. أيها كان خبرًا سارًا؟ عليك أن تحفظ ذلك. [رنين ثم نقود ثم نغمة منخفضة]",
      1,
    ),
    ...play(LOAF + " D 1"),
    say(
      "Notes need no learning. Take these four noises out of the list.",
      "أما النغمات فلا تحتاج إلى حفظ. احذف هذه الأصوات الأربعة من القائمة.",
      2,
    ),
    ...script("sound.gd"),
    ...notes[0],
    say(
      "Write a small melody for each. Count half steps, like piano keys: 0 is C, 7 is G, 12 is the next C.",
      "اكتب لحنًا صغيرًا لكل منها. عُدّ أنصاف النغمات كمفاتيح البيانو: 0 هو C و 7 هو G و 12 هو C التالي.",
      3,
    ),
    ...notes[1],
    say(
      "A moment with a melody sings. All others still use the list.",
      "اللحظة التي لها لحن تغنّي. وكل ما عداها يستخدم القائمة كما كان.",
      4,
    ),
    ...notes[2],
    say(
      "One wooden sound is enough for all notes. Twelve half steps higher means twice as fast.",
      "يكفي صوت خشبي واحد لكل النغمات. اثنا عشر نصف نغمة أعلى يعني ضعف السرعة.",
      5,
    ),
    ...notes[3],
    ["read"],
    ...leave,
    say(
      "Up is good, and down is no. Everybody understands that, in every language. [Rising notes, then two falling ones]",
      "الصعود جيد والنزول يعني لا. يفهم الجميع ذلك بكل اللغات. [نغمات صاعدة ثم نغمتان نازلتان]",
      6,
    ),
    ...play(LOAF + " D 1"),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "Now there is music, and each knead plays any of twelve notes. Many of them hurt. [Calm music, and wrong notes above it]",
      "الآن توجد موسيقى، وكل عجنة تعزف أيًا من اثنتي عشرة نغمة. كثير منها يؤذي الأذن. [موسيقى هادئة وفوقها نغمات خاطئة]",
      1,
    ),
    ...play("AAAA 0.5 AAAAAA 1"),
    say(
      "The music is in C. Five notes always fit: C, D, E, G and A. This is the pentatonic scale.",
      "الموسيقى في مقام C. خمس نغمات تناسبها دائمًا: C و D و E و G و A. هذا هو السلم الخماسي.",
      2,
    ),
    ...script("sound.gd"),
    ...scale[0],
    say("Count how often the mouse has kneaded.", "عُدّ كم مرة عجن الفأر.", 3),
    ...scale[1],
    say(
      "And take the next note each time. After the last one, it begins again.",
      "وخذ النغمة التالية في كل مرة. وبعد الأخيرة يبدأ من جديد.",
      4,
    ),
    ...scale[2],
    ["read"],
    ...leave,
    say(
      "Work becomes a song. And at the fifth note, you know that the dough is ready. [Five rising notes, again and again]",
      "يصبح العمل أغنية. وعند النغمة الخامسة تعرف أن العجين جاهز. [خمس نغمات صاعدة مرة بعد مرة]",
      5,
    ),
    ...play("AAAA 0.5 AAAAAA 1"),
  ]),
  "4-s1": lesson(
    "4-s1",
    [
      say(
        "In a quiet room, the bell is clear. [Calm music, and a bell]",
        "في غرفة هادئة يكون الجرس واضحًا. [موسيقى هادئة وجرس]",
        1,
      ),
      ...play("guest 1.5"),
      say(
        "While the oven runs, it nearly disappears. [A humming, whistling oven, and a bell inside it]",
        "وعندما يعمل الفرن يكاد يختفي. [فرن يطن ويصفر وجرس داخل صوته]",
      ),
      ...play("S guest 1.5"),
      say(
        "Let us see why. Open Audio, and give Master the effect SpectrumAnalyzer. It only measures.",
        "لنرَ السبب. افتح Audio وأعطِ Master التأثير SpectrumAnalyzer. إنه يقيس فقط.",
        2,
      ),
      ...audio,
      ...effect(600, "SpectrumAnalyzer"),
      ...audioOff,
      say(
        "Divide all pitches into 40 bars, from 60 to 8000 hertz. Each one is the same musical step higher.",
        "قسّم كل الطبقات إلى 40 شريطًا من 60 إلى 8000 هرتز. كل واحد أعلى بالخطوة الموسيقية نفسها.",
        3,
      ),
      ...script("view.gd"),
      ...view[0],
      say(
        "Ask the analyzer how strong each part is, and draw it. Deep is on the left, and high on the right.",
        "اسأل المحلل عن قوة كل جزء وارسمه. المنخفض على اليسار والعالي على اليمين.",
        4,
      ),
      ...view[1],
      ["read"],
      ...leave,
      say(
        "Look at the bell alone: a few turquoise bars. [A bell]",
        "انظر إلى الجرس وحده: بضعة أشرطة فيروزية. [جرس]",
        5,
      ),
      ...play("guest 1.5"),
      say(
        "And now the oven. It whistles exactly there, so it covers the bell. This is called masking. [The oven, and a hidden bell]",
        "والآن الفرن. إنه يصفر هناك تمامًا فيغطي الجرس. يُسمى هذا الحجب. [الفرن وجرس مختبئ]",
      ),
      ...play("S guest 1.8"),
    ],
    {
      has: { "default_bus_layout.tres": ["AudioEffectSpectrumAnalyzer"] },
    },
  ),
  "4-s2": lesson(
    "4-s2",
    [
      say(
        "The oven sits on the bell. Louder does not help, because both need the same place. [Oven, and a hidden bell]",
        "الفرن يجلس فوق الجرس. ورفع الصوت لا ينفع، لأن كليهما يحتاج إلى المكان نفسه. [فرن وجرس مختبئ]",
        1,
      ),
      ...play("S guest 1.5"),
      say(
        "Open Audio, add a bus, and name it Room. It is for everything that only fills the room.",
        "افتح Audio وأضف قناة وسمّها Room. إنها لكل ما يملأ الغرفة فقط.",
        2,
      ),
      ...audio,
      ["click", { text: "Add Bus", cls: "Button" }, "Add Bus"],
      wait(0.6),
      ["double", { cls: "LineEdit", text: "New Bus" }, "Room"],
      ...write("Room"),
      say(
        "Give Room the effect LowPassFilter. Deep pitches pass, and high ones are held back.",
        "أعطِ Room التأثير LowPassFilter. تمر الطبقات المنخفضة وتُحجز العالية.",
        3,
      ),
      ...effect(766, "LowPassFilter"),
      say(
        "Click it, and set Cutoff to 400 hertz. The bell only begins at about 1200.",
        "انقر عليه واجعل Cutoff يساوي 400 هرتز. لا يبدأ الجرس إلا عند 1200 تقريبًا.",
        4,
      ),
      ["click", { item: "LowPassFilter" }],
      wait(0.6),
      ...number("cutoff_hz", 400, 0, "Cutoff"),
      say(
        "Select Hum, the sound of the oven, and send it through Room.",
        "اختر Hum، وهو صوت الفرن، وأرسله عبر Room.",
        5,
      ),
      ...select("Hum"),
      ...pick("bus", "Room", "Bus"),
      say(
        "The oven is still warm and deep. But the place of the bell is free. [A soft hum, and a clear bell]",
        "ما زال الفرن دافئًا وعميقًا. لكن مكان الجرس صار حرًا. [طنين ناعم وجرس واضح]",
        6,
      ),
      ...play("S guest 2"),
    ],
    {
      has: {
        "main.tscn": ['bus = &"Room"'],
        "default_bus_layout.tres": [
          'bus/1/name = &"Room"',
          "AudioEffectLowPassFilter",
          "cutoff_hz = 400.0",
        ],
      },
    },
  ),
  "5-s1": lesson("5-s1", [
    say(
      "The loaf comes out of the oven. That is the best moment, and it is over at once. [A short crackling]",
      "يخرج الرغيف من الفرن. إنها أجمل لحظة، وتنتهي فورًا. [قرمشة قصيرة]",
      1,
    ),
    ...play("S ready 1.2 S 1.5"),
    say(
      "Begin with the end, the reward. Bread leaves the list, and gets three high notes.",
      "ابدأ بالنهاية، أي المكافأة. يخرج bread من القائمة ويأخذ ثلاث نغمات عالية.",
      2,
    ),
    ...script("sound.gd"),
    ...moment[0],
    ...moment[1],
    say(
      "Then write what comes before: the door, the steam, the crust. Each with its decibels and a time.",
      "ثم اكتب ما يأتي قبلها: الباب والبخار والقشرة. لكل منها ديسيبل ووقت.",
      3,
    ),
    ...moment[2],
    say(
      "In hear, play these parts first, one after the other.",
      "في hear اعزف هذه الأجزاء أولًا، واحدًا بعد الآخر.",
      4,
    ),
    ...moment[3],
    ["read"],
    ...leave,
    say(
      "Before, now, after. Half a second of waiting makes the bread smell better. [Door, steam, crackling, three high notes]",
      "قبل والآن وبعد. نصف ثانية من الانتظار تجعل رائحة الخبز أطيب. [باب ثم بخار ثم قرمشة ثم ثلاث نغمات عالية]",
      5,
    ),
    ...play("S ready 1.2 S 2.5"),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "Two loaves are sold. The third one is a feast, but it is still silent. [Calm music, nothing more]",
      "بيع رغيفان. والثالث وليمة، لكنها ما زالت صامتة. [موسيقى هادئة ولا شيء غيرها]",
      1,
    ),
    ...play("guest 0.8 D 2"),
    say(
      "A feast gets a function of its own.",
      "تأخذ الوليمة دالة خاصة بها.",
      2,
    ),
    ...script("sound.gd"),
    ...feast[0],
    say(
      "You cannot always get louder. So get quieter first: the music sinks within 0.15 seconds.",
      "لا يمكنك رفع الصوت دائمًا. لذلك اخفضه أولًا: تهبط الموسيقى خلال 0.15 ثانية.",
      3,
    ),
    ...quiet[0],
    say(
      "Then nothing, for almost a second. After that, seven notes climb up, and the music returns slowly.",
      "ثم لا شيء لثانية تقريبًا. بعد ذلك تصعد سبع نغمات وتعود الموسيقى ببطء.",
      4,
    ),
    ...quiet[1],
    ["read"],
    ...leave,
    say(
      "Listen to the silence. It makes a small melody large. [The music stops. Seven rising notes. The music comes back]",
      "استمع إلى الصمت. إنه يجعل اللحن الصغير كبيرًا. [تتوقف الموسيقى. سبع نغمات صاعدة. تعود الموسيقى]",
      5,
    ),
    ...play("guest 0.8 D 4.5"),
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "The bakery needs its own music. You can write a beat, even if you play no instrument. [Silence, a few notes]",
      "يحتاج المخبز إلى موسيقاه الخاصة. يمكنك كتابة إيقاع حتى إن لم تعزف على آلة. [صمت وبضع نغمات]",
      1,
    ),
    ...play("AAA 1"),
    say(
      "A bar has 16 steps. Each x is a hit, and each point is a rest: kick, clap and hat.",
      "في المازورة 16 خطوة. كل x ضربة وكل نقطة سكوت: طبل وتصفيق وصنج.",
      2,
    ),
    ...script("beat.gd"),
    ...beat[0],
    say(
      "This player gets a table for many sounds, too.",
      "يأخذ هذا المشغّل أيضًا طاولة تتسع لأصوات كثيرة.",
      3,
    ),
    ...beat[1],
    say(
      "Count the time. Whenever a step is over, play the next one, and after 16 begin again.",
      "عُدّ الوقت. كلما انتهت خطوة اعزف التالية، وبعد 16 ابدأ من جديد.",
      4,
    ),
    ...beat[2],
    say(
      "And play every drum that has an x at this step.",
      "واعزف كل طبلة لها x عند هذه الخطوة.",
      5,
    ),
    ...beat[3],
    ["read"],
    ...leave,
    say(
      "Three lines of text, and the bakery has a rhythm. [A calm beat with kick, clap and hat]",
      "ثلاثة أسطر من النص فصار للمخبز إيقاع. [إيقاع هادئ من طبل وتصفيق وصنج]",
      6,
    ),
    ...play("5"),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "A beat alone is only half of a song. [The beat]",
      "الإيقاع وحده نصف أغنية فقط. [الإيقاع]",
      1,
    ),
    ...play("2.5"),
    say(
      "Four chords, one for each bar: C, A minor, F and G. Thousands of songs use them.",
      "أربعة تآلفات، واحد لكل مازورة: C ثم A minor ثم F ثم G. تستخدمها آلاف الأغاني.",
      2,
    ),
    ...script("beat.gd"),
    ...song[0],
    say(
      "Count the bars. After every 16 steps, the next chord comes.",
      "عُدّ المازورات. بعد كل 16 خطوة يأتي التآلف التالي.",
      3,
    ),
    ...song[1],
    ...song[2],
    say(
      "The bass plays the first note of the chord. On step one, all three notes sound softly.",
      "يعزف الباص النغمة الأولى من التآلف. وعند الخطوة الأولى تُسمع النغمات الثلاث بهدوء.",
      4,
    ),
    ...parts[0],
    say(
      "The melody is chance with a rule: any note of the chord, and sometimes a rest.",
      "أما اللحن فصدفة لها قاعدة: أي نغمة من التآلف، وأحيانًا سكوت.",
      5,
    ),
    ...parts[1],
    ["read"],
    ...leave,
    say(
      "It never repeats exactly, and it always fits. Even your kneading fits. [Beat, bass, chords and a wooden melody]",
      "لا يتكرر اللحن تمامًا أبدًا، ويناسب دائمًا. حتى عجنك يناسبه. [إيقاع وباص وتآلفات ولحن خشبي]",
      6,
    ),
    ...play("9 AAAAA 2"),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "Put a loaf in, and close your eyes with E. When is it ready? Nobody knows. [Music, and a deep hum]",
      "أدخل رغيفًا وأغمض عينيك بالمفتاح E. متى يجهز؟ لا أحد يعرف. [موسيقى وطنين عميق]",
      1,
    ),
    ...play("S 0.8 E 3 E 0.6"),
    say(
      "Let the oven tick. We need the sound, and the time until the next tick.",
      "لنجعل الفرن يدق. نحتاج إلى الصوت وإلى الوقت حتى الدقة التالية.",
      2,
    ),
    ...script("sound.gd"),
    ...tick[0],
    ...tick[1],
    say(
      "How far is the loaf? 0 is raw, 1 is ready, and at 1.6 it burns.",
      "إلى أين وصل الرغيف؟ 0 نيء و 1 جاهز وعند 1.6 يحترق.",
      3,
    ),
    ...ticks[0],
    say(
      "The further it is, the shorter the pause, and the higher the tick.",
      "وكلما تقدّم قصرت الوقفة وارتفعت الدقة.",
      4,
    ),
    ...ticks[1],
    ["read"],
    ...leave,
    say(
      "Eyes closed. The ticks get faster and higher, then four notes: take it out! [Faster ticks, four notes, door, steam]",
      "العينان مغمضتان. تتسارع الدقات وترتفع ثم أربع نغمات: أخرجه! [دقات أسرع ثم أربع نغمات ثم باب وبخار]",
      5,
    ),
    ...play("S 0.5 E ready 0.9 S 1.6 E 1.2"),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "M switches the sound off. This is how many people play. The bell has rung. Did you notice? [Silence]",
      "المفتاح M يطفئ الصوت. هكذا يلعب كثير من الناس. لقد رنّ الجرس. هل لاحظت؟ [صمت]",
      1,
    ),
    ...play("M AAAAA 0.3 S ready 1.5"),
    say(
      "Write down what to read, and where. Only take sounds that tell something new.",
      "اكتب ما يُقرأ وأين. خذ فقط الأصوات التي تقول شيئًا جديدًا.",
      2,
    ),
    ...script("signs.gd"),
    ...signs[0],
    say(
      "The signs listen to the same signal as the sounds. Each moment gets a label at its place.",
      "تستمع اللافتات إلى الإشارة نفسها التي تستمع إليها الأصوات. وكل لحظة تأخذ نصًا في مكانها.",
      3,
    ),
    ...signs[1],
    say(
      "It rises, because movement catches the eye. Then it waits, and fades away.",
      "ترتفع اللافتة لأن الحركة تجذب العين. ثم تنتظر وتتلاشى.",
      4,
    ),
    ...signs[2],
    ["read"],
    ...leave,
    say(
      "Without any sound: plop, ding-dong, ready. Now everybody can play. [Silence]",
      "دون أي صوت: Plop ثم Ding-dong ثم Ready. الآن يستطيع الجميع اللعب. [صمت]",
      5,
    ),
    ...play("M " + LOAF),
  ]),
  "8-s1": lesson(
    "8-s1",
    [
      say(
        "Many people play with a speaker as small as a coin. A high-pass filter on Master sounds like it: set Cutoff to 500.",
        "يلعب كثيرون بسماعة بحجم قطعة نقود. مرشح HighPassFilter على Master يشبهها: اجعل Cutoff يساوي 500.",
        1,
      ),
      ...audio,
      ...effect(600, "HighPassFilter", 878),
      ["click", { item: "HighPassFilter" }],
      wait(0.6),
      ...number("cutoff_hz", 500, 0, "Cutoff"),
      ...audioOff,
      say(
        "The filter is off at first. P switches it on and off.",
        "يكون المرشح مطفأ في البداية. ويشغّله المفتاح P ويطفئه.",
        2,
      ),
      ...script("phone.gd"),
      ...keep("8-s1", "phone.gd")[0],
      ["read"],
      ...leave,
      say(
        "First the good speakers, then the small one. The bass is gone. [Full music, then thin music without a bass]",
        "أولًا السماعات الجيدة ثم الصغيرة. لقد اختفى الباص. [موسيقى كاملة ثم موسيقى رقيقة بلا باص]",
        3,
      ),
      ...play("3 P 5"),
      say(
        "Play each bass note once more, softly and two octaves higher. The ear hears both as one.",
        "اعزف كل نغمة باص مرة أخرى بهدوء وأعلى بأوكتافين. تسمعهما الأذن نغمة واحدة.",
        4,
      ),
      ...script("beat.gd"),
      ...keep("8-s1", "beat.gd")[0],
      ["read"],
      ...leave,
      say(
        "Now the small speaker tells you the bass, too. [Full music, then thin music with a bass you can follow]",
        "الآن تُسمعك السماعة الصغيرة الباص أيضًا. [موسيقى كاملة ثم موسيقى رقيقة بباص يمكنك متابعته]",
        5,
      ),
      ...play("3 P 5"),
    ],
    {
      has: {
        "default_bus_layout.tres": [
          "AudioEffectHighPassFilter",
          "cutoff_hz = 500.0",
        ],
      },
    },
  ),
  "8-s2": lesson(
    "8-s2",
    [
      say(
        "Something is wrong with two sounds. The oven door can hardly be heard. And what else? [Music, and a very faint door]",
        "هناك خطأ في صوتين. باب الفرن لا يكاد يُسمع. وماذا أيضًا؟ [موسيقى وباب خافت جدًا]",
        1,
      ),
      ...play("AAAAA 0.3 S 1.5"),
      say(
        "Do not search by ear. With C, a program goes through the whole list.",
        "لا تبحث بأذنك. بالمفتاح C يمر برنامج على القائمة كلها.",
        2,
      ),
      ...script("check.gd"),
      ...looks[0],
      say(
        "It plays a sound into a list of numbers. It looks for the loudest one, and for the beginning.",
        "إنه يعزف الصوت في قائمة أعداد. ويبحث عن أعلاها وعن موضع البداية.",
        3,
      ),
      ...looks[1],
      say(
        "Below 0.2 is too quiet. After 0.05 seconds is too late.",
        "ما دون 0.2 خافت أكثر مما يجب. وما بعد 0.05 ثانية متأخر.",
        4,
      ),
      ...looks[2],
      ["read"],
      ...leave,
      say(
        "Run the game, press C, and read: the oven is too quiet, and burnt begins 0.3 seconds too late.",
        "شغّل اللعبة واضغط C واقرأ: صوت oven خافت، و burnt يبدأ متأخرًا 0.3 ثانية.",
        5,
      ),
      ...play("1 C 1"),
      ["output", "Two problems"],
      ["read"],
      say(
        "The import repairs both. Normalize makes the door strong, and Trim cuts off the silence.",
        "يصلح الاستيراد كليهما. يقوّي Normalize صوت الباب، ويقص Trim الصمت.",
        6,
      ),
      ...importOf("door.wav"),
      ...check("edit/normalize", "Normalize"),
      ...reimport,
      ...importOf("burnt.wav"),
      ...check("edit/trim", "Trim"),
      ...reimport,
      say(
        "Check again, and then enjoy the finished bakery. [Music, kneading, door, ticks, bell, and a sale]",
        "افحص مرة أخرى ثم استمتع بالمخبز المكتمل. [موسيقى وعجن وباب ودقات وجرس وبيع]",
        7,
      ),
      ...play("C 0.5 " + LOAF),
      ["output", "Four times good"],
      ["read"],
    ],
    {
      has: {
        "door.wav.import": ["edit/normalize=true"],
        "burnt.wav.import": ["edit/trim=true"],
      },
    },
  ),
};
