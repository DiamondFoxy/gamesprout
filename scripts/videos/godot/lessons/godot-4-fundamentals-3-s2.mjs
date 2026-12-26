export default {
  start: "godot-4-fundamentals-3-s1",
  makes: {
    "player.gd": `extends CharacterBody2D

const SPEED = 300.0
const JUMP_VELOCITY = -600.0

func _physics_process(delta):
	if not is_on_floor():
		velocity += get_gravity() * delta
	if Input.is_action_just_pressed("ui_accept") and is_on_floor():
		velocity.y = JUMP_VELOCITY
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	move_and_slide()
`,
  },
  before: [
    ["double", { item: "main.tscn" }],
    ["wait", 1],
    ["click", { item: "Player" }],
  ],
  steps: [
    [
      "say",
      "In this task you test the jump and improve one thing.",
      "في هذه المهمة تختبر القفزة وتحسّن شيئًا واحدًا.",
    ],
    [
      "say",
      "First write down what you expect: Space jumps only when the player is on the floor.",
      "اكتب أولًا ما تتوقعه: المسافة تجعل اللاعب يقفز فقط عندما يكون على الأرض.",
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
      "Jump, and press Space again in the air.",
      "اقفز، ثم اضغط المسافة مرة أخرى في الهواء.",
      3,
    ],
    ["game", "hold", ["Space"], 0.15],
    ["wait", 0.15],
    ["game", "hold", ["Space"], 0.15],
    ["wait", 0.8],
    [
      "say",
      "The second press does nothing, as expected. But the jump is quite low.",
      "الضغطة الثانية لا تفعل شيئًا كما هو متوقع. لكن القفزة منخفضة.",
    ],
    ["game", "hold", ["Space"], 0.15],
    ["read"],
    [
      "say",
      "Stop the game. Then open the script with this icon.",
      "أوقف اللعبة، ثم افتح السكربت بهذه الأيقونة.",
      4,
    ],
    ["click", { tip: "Stop the currently running project" }],
    ["stopped"],
    ["click", { item: "Player", button: 0 }],
    ["wait", 0.6],
    ["click", { tip: "Toggle distraction-free mode" }],
    [
      "say",
      "Change one value only. Set JUMP_VELOCITY to minus 600.",
      "غيّر قيمة واحدة فقط. اضبط JUMP_VELOCITY على سالب 600.",
    ],
    ["mark", "-400.0"],
    ["code", "-600.0"],
    ["line", 4],
    ["read"],
    ["plain"],
    ["key", "Ctrl+S"],
    ["shot", "code"],
    ["say", "Run it again and jump.", "شغّلها مرة أخرى واقفز.", 5],
    ["click", { tip: "Play the currently edited scene" }],
    ["wait", 2.5],
    ["game", "hold", ["Space"], 0.2],
    ["wait", 1.3],
    ["game", "hold", ["Space", "Right"], 1.0],
    [
      "say",
      "Now the jump is higher. Write down what changed, and keep the version that plays better.",
      "القفزة الآن أعلى. اكتب ما الذي تغيّر واحتفظ بالنسخة الأفضل في اللعب.",
    ],
    ["game", "hold", ["Space", "Left"], 1.0],
    [
      "say",
      "If the player does not jump at all, check that it touches the floor when the game starts.",
      "إذا لم يقفز اللاعب أبدًا، فتأكد من أنه يلامس الأرض عند بدء اللعبة.",
    ],
    [
      "say",
      "To practise, try different values for SPEED in the same way.",
      "للتدرب، جرّب قيمًا مختلفة لـ SPEED بالطريقة نفسها.",
    ],
    ["game", "hold", ["Space", "Right"], 0.8],
  ],
};
