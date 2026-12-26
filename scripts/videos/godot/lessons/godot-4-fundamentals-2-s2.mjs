export default {
  start: "godot-4-fundamentals-2-s1",
  before: [
    ["double", { item: "control.tscn" }],
    ["wait", 1],
    ["click", { item: "Control" }],
  ],
  makes: {
    "control.gd": `extends Control

var count := 0


func _on_button_pressed() -> void:
	count += 10
	$Label.text = "Pressed %d" % count
`,
  },
  steps: [
    [
      "say",
      "In this task you test the button and improve one thing.",
      "في هذه المهمة تختبر الزر وتحسّن شيئًا واحدًا.",
    ],
    [
      "say",
      "First write down what you expect: each press adds one to the number.",
      "اكتب أولًا ما تتوقعه: كل ضغطة تضيف واحدًا إلى الرقم.",
      1,
    ],
    [
      "say",
      "Run the scene with F6, or with this button.",
      "شغّل المشهد بالضغط على F6 أو بهذا الزر.",
      2,
    ],
    ["click", { tip: "Play the currently edited scene" }],
    ["wait", 2.5],
    [
      "say",
      "Press the button three times and watch the text.",
      "اضغط الزر ثلاث مرات وراقب النص.",
      3,
    ],
    ["game", "tap", "Button"],
    ["wait", 0.7],
    ["game", "tap", "Button"],
    ["wait", 0.7],
    ["game", "tap", "Button"],
    ["wait", 0.7],
    ["say", "It says Pressed 3, as expected.", "يظهر Pressed 3 كما هو متوقع."],
    ["read"],
    [
      "say",
      "Stop the game. Then open the script with this icon.",
      "أوقف اللعبة، ثم افتح السكربت بهذه الأيقونة.",
      4,
    ],
    ["click", { tip: "Stop the currently running project" }],
    ["stopped"],
    ["click", { item: "Control", button: 0 }],
    ["wait", 0.6],
    ["click", { tip: "Toggle distraction-free mode" }],
    [
      "say",
      "Change one value only. Let each press add 10 instead of 1.",
      "غيّر قيمة واحدة فقط. اجعل كل ضغطة تضيف 10 بدلًا من 1.",
    ],
    ["mark", "count += 1"],
    ["code", "count += 10"],
    ["line", 7],
    ["read"],
    ["plain"],
    ["key", "Ctrl+S"],
    ["shot", "code"],
    [
      "say",
      "Run it again and press the button.",
      "شغّلها مرة أخرى واضغط الزر.",
      5,
    ],
    ["click", { tip: "Play the currently edited scene" }],
    ["wait", 2.5],
    ["game", "tap", "Button"],
    ["wait", 0.7],
    ["game", "tap", "Button"],
    [
      "say",
      "Now it counts in tens. Write down what changed, and keep the version you like better.",
      "يعدّ الآن بالعشرات. اكتب ما الذي تغيّر واحتفظ بالنسخة التي تفضّلها.",
    ],
    [
      "say",
      "If the number stays the same, you may have run the old version. Stop the game and run it again.",
      "إذا لم يتغير الرقم، فربما شغّلت النسخة القديمة. أوقف اللعبة وشغّلها من جديد.",
    ],
    [
      "say",
      "To practise, change the word Pressed to Points.",
      "للتدرب، غيّر كلمة Pressed إلى Points.",
    ],
  ],
};
