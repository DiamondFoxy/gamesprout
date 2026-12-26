export default {
  start: "empty",
  files: {
    "player.gd": `extends CharacterBody2D

const SPEED = 300.0

func _physics_process(delta):
	if not is_on_floor():
		velocity += get_gravity() * delta
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	move_and_slide()
`,
    "main.tscn": `[gd_scene format=3]

[ext_resource type="Script" path="res://player.gd" id="1"]
[ext_resource type="Texture2D" path="res://icon.svg" id="2"]

[sub_resource type="CapsuleShape2D" id="3"]
radius = 60.0
height = 124.0

[sub_resource type="RectangleShape2D" id="4"]
size = Vector2(960, 60)

[node name="Main" type="Node2D"]

[node name="Player" type="CharacterBody2D" parent="."]
position = Vector2(300, 300)
script = ExtResource("1")

[node name="Sprite2D" type="Sprite2D" parent="Player"]
texture = ExtResource("2")

[node name="CollisionShape2D" type="CollisionShape2D" parent="Player"]
shape = SubResource("3")

[node name="Floor" type="StaticBody2D" parent="."]
position = Vector2(480, 510)

[node name="CollisionShape2D" type="CollisionShape2D" parent="Floor"]
shape = SubResource("4")

[node name="Polygon2D" type="Polygon2D" parent="Floor"]
color = Color(0.35, 0.65, 0.45, 1)
polygon = PackedVector2Array(-480, -30, 480, -30, 480, 30, -480, 30)
`,
  },
  makes: {
    "player.gd": `extends CharacterBody2D

const SPEED = 300.0
const JUMP_VELOCITY = -400.0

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
      "In this task your player learns to jump. You need a player and a floor in one scene.",
      "في هذه المهمة يتعلم لاعبك القفز. تحتاج إلى لاعب وأرضية في مشهد واحد.",
    ],
    [
      "say",
      "This player can already fall and run. Open its script with this icon.",
      "هذا اللاعب يستطيع السقوط والجري. افتح السكربت الخاص به بهذه الأيقونة.",
      1,
    ],
    ["click", { item: "Player", button: 0 }],
    ["wait", 0.8],
    [
      "say",
      "This button hides the side panels, so you see the whole code.",
      "هذا الزر يخفي اللوحات الجانبية لترى الكود كاملًا.",
    ],
    ["click", { tip: "Toggle distraction-free mode" }],
    ["shot", "script"],
    [
      "say",
      "Gravity pulls the player down as long as it is not on the floor.",
      "تسحب الجاذبية اللاعب إلى الأسفل ما دام ليس على الأرض.",
    ],
    ["line", 6, 7],
    ["read"],
    ["say", "First add the strength of the jump.", "أضف أولًا قوة القفزة.", 2],
    ["plain"],
    ["caret", 3, -1],
    ["code", "\nconst JUMP_VELOCITY = -400.0"],
    [
      "say",
      "It is negative, because up is negative Y in Godot 2D.",
      "القيمة سالبة، لأن الاتجاه إلى الأعلى هو Y سالب في Godot 2D.",
    ],
    ["line", 4],
    ["read"],
    [
      "say",
      "Now ask two things: was Space just pressed, and is the player on the floor?",
      "اسأل الآن عن أمرين: هل ضُغطت المسافة للتو؟ وهل اللاعب على الأرض؟",
    ],
    ["plain"],
    ["caret", 8, -1],
    [
      "code",
      '\n\tif Input.is_action_just_pressed("ui_accept") and is_on_floor():',
    ],
    ["line", 9],
    ["read"],
    [
      "say",
      "Only then set the speed upwards. The name ui_accept means Space or Enter.",
      "عندها فقط اضبط السرعة إلى الأعلى. الاسم ui_accept يعني المسافة أو Enter.",
    ],
    ["plain"],
    ["code", "\n\t\tvelocity.y = JUMP_VELOCITY"],
    ["key", "Ctrl+S"],
    ["shot", "code"],
    [
      "say",
      "This line runs left and right, and the last one moves the player.",
      "هذا السطر للجري يمينًا ويسارًا، والسطر الأخير يحرّك اللاعب.",
    ],
    ["line", 11, 12],
    ["read"],
    ["plain"],
    [
      "say",
      "Run the scene with F6. Press Space and the arrow keys.",
      "شغّل المشهد بالضغط على F6. اضغط المسافة ومفاتيح الأسهم.",
      3,
    ],
    ["click", { tip: "Play the currently edited scene" }],
    ["wait", 2.5],
    ["game", "hold", ["Space"], 0.2],
    ["wait", 1.2],
    ["game", "hold", ["Right"], 0.9],
    ["game", "hold", ["Space", "Left"], 0.9],
    ["wait", 0.5],
    [
      "say",
      "Pressing Space again in the air does nothing. That is what is_on_floor is for.",
      "الضغط على المسافة مرة أخرى في الهواء لا يفعل شيئًا. هذا هو دور is_on_floor.",
    ],
    ["game", "hold", ["Space"], 0.15],
    ["wait", 0.15],
    ["game", "hold", ["Space"], 0.15],
    ["wait", 1],
    [
      "say",
      "If the player jumps down, the jump value is missing its minus sign.",
      "إذا قفز اللاعب إلى الأسفل، فإن قيمة القفزة ينقصها إشارة السالب.",
    ],
    ["game", "hold", ["Space"], 0.2],
    [
      "say",
      "To practise, make the player run faster by changing SPEED.",
      "للتدرب، اجعل اللاعب يجري أسرع بتغيير SPEED.",
    ],
    ["game", "hold", ["Space", "Right"], 0.8],
    ["game", "hold", ["Space", "Left"], 0.8],
  ],
};
