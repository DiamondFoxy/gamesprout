// The scripts and scenes of the course GDScript for Beginners. The lessons and
// the videos both use them, so the code in the course is the code that ran.

/** A scene with one Node2D named Main, its script and other nodes. */
export const mainScene = ({ resources = "", nodes = "", script = true } = {}) =>
  `[gd_scene format=3]

${script ? '[ext_resource type="Script" path="res://main.gd" id="main"]\n' : ""}${resources}
[node name="Main" type="Node2D"]
${script ? 'script = ExtResource("main")\n' : ""}${nodes}`;
const icon =
  '[ext_resource type="Texture2D" path="res://icon.svg" id="icon"]\n';
const node = "extends Node2D\n";
export const empty = node;

// Lesson 1
export const hello = `${node}
func _ready():
	print("Hello, game!")
	print("My name is ", name)
`;
export const rules = `${node}
# This runs once, when the scene is ready.
func _ready():
	print("Hello, game!")
	print("This line belongs to _ready too.")
`;
// Lesson 2
export const score = `${node}
var player_name = "Mia"
var score = 0

func _ready():
	score += 10
	score += 5
	print(player_name, " has ", score, " points")
`;
export const types = `${node}
const MAX_HEALTH := 100
var health: int = 80
var speed: float = 2.5
var title: String = "Level 1"
var is_alive: bool = true

func _ready():
	health += 50
	health = mini(health, MAX_HEALTH)
	print(title, ": ", health, " health, speed ", speed)
	print("Alive: ", is_alive)
`;
// Lesson 3
export const health = `${node}
var health := 30

func _ready():
	if health <= 0:
		print("Game over")
	elif health < 50:
		print("Careful!")
	else:
		print("All is well")
`;
export const door = `${node}
var has_key := true
var coins := 3
var weapon := "bow"

func _ready():
	if has_key and coins >= 5:
		print("The door opens")
	else:
		print("The door stays closed")

	match weapon:
		"sword":
			print("Attack from near")
		"bow", "gun":
			print("Attack from far")
		_:
			print("No weapon")
`;
// Lesson 4
export const row = `${node}
const PICTURE := preload("res://icon.svg")

func _ready():
	for i in range(8):
		var star := Sprite2D.new()
		star.texture = PICTURE
		star.scale = Vector2(0.6, 0.6)
		star.position = Vector2(100 + i * 108, 270)
		add_child(star)
`;
export const energy = `${node}
var energy := 100

func _ready():
	var jumps := 0
	while energy >= 30:
		energy -= 30
		jumps += 1
	print("Jumps: ", jumps, ", energy left: ", energy)

	for number in range(1, 11):
		if number % 2 == 0:
			continue
		if number > 7:
			break
		print(number)
`;
// Lesson 5
export const damage = `${node}
var health := 100

func _ready():
	take_damage(30)
	take_damage(50)

func take_damage(amount):
	health -= amount
	print("Ouch! Health: ", health)
`;
export const armor = `${node}
func _ready():
	print("Hit: ", damage_after_armor(50, 20))
	print("Hit: ", damage_after_armor(10, 20))

func damage_after_armor(damage: int, armor: int) -> int:
	return maxi(damage - armor, 1)
`;
// Lesson 6
export const items = `${node}
var items := ["Sword", "Apple"]

func _ready():
	items.append("Key")
	print("First: ", items[0], ", count: ", items.size())
	items.erase("Apple")
	for item in items:
		print("- ", item)
	if "Key" in items:
		print("The door opens")
`;
export const prices = `${node}
var prices := {"Sword": 50, "Apple": 5}

func _ready():
	prices["Key"] = 20
	prices["Apple"] += 1
	for item in prices:
		print(item, " costs ", prices[item])
	print("Dragon: ", prices.get("Dragon", 0))
`;
// Lesson 7
export const heroScene = mainScene({
  resources: icon,
  nodes: `
[node name="Hero" type="Sprite2D" parent="."]
position = Vector2(150, 150)
texture = ExtResource("icon")

[node name="Title" type="Label" parent="."]
offset_left = 40.0
offset_top = 30.0
offset_right = 440.0
offset_bottom = 90.0
theme_override_font_sizes/font_size = 40
text = "Title"
`,
});
export const hero = `${node}
@onready var hero: Sprite2D = $Hero
@onready var title: Label = $Title

func _ready():
	title.text = "Level 1"
	hero.position = Vector2(480, 300)
	hero.modulate = Color.GOLD

func _process(delta):
	hero.rotation += 2.0 * delta
`;
export const coinPicture = `[node name="Picture" type="Polygon2D" parent="."]
color = Color(1, 0.82, 0.25, 1)
polygon = PackedVector2Array(20, 0, 14, 14, 0, 20, -14, 14, -20, 0, -14, -14, 0, -20, 14, -14)
`;
export const plainCoin = `[gd_scene format=3]

[node name="Coin" type="Node2D"]

${coinPicture}`;
export const spawn = `${node}
const COIN := preload("res://coin.tscn")

func _ready():
	for i in 10:
		var coin := COIN.instantiate()
		coin.position = Vector2(randf_range(60, 900), randf_range(60, 480))
		add_child(coin)
`;
// Lesson 8
export const moverScene = mainScene({
  script: false,
  resources:
    icon + '[ext_resource type="Script" path="res://player.gd" id="player"]\n',
  nodes: `
[node name="Player" type="Sprite2D" parent="."]
position = Vector2(480, 270)
texture = ExtResource("icon")
script = ExtResource("player")
`,
});
export const mover = `extends Sprite2D

const SPEED := 300.0

func _process(delta):
	var direction := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	position += direction * SPEED * delta
`;
const body = `
[node name="Player" type="CharacterBody2D" parent="."]
position = Vector2(480, 270)
script = ExtResource("player")

[node name="Picture" type="Sprite2D" parent="Player"]
scale = Vector2(0.5, 0.5)
texture = ExtResource("icon")

[node name="Shape" type="CollisionShape2D" parent="Player"]
shape = SubResource("body")
`;
const playerShape =
  '[ext_resource type="Script" path="res://player.gd" id="player"]\n';
export const wallScene = mainScene({
  script: false,
  resources: `${icon}${playerShape}
[sub_resource type="RectangleShape2D" id="body"]
size = Vector2(64, 64)

[sub_resource type="RectangleShape2D" id="wall"]
size = Vector2(60, 320)
`,
  nodes: `${body}
[node name="Wall" type="StaticBody2D" parent="."]
position = Vector2(760, 270)

[node name="Shape" type="CollisionShape2D" parent="Wall"]
shape = SubResource("wall")

[node name="Picture" type="Polygon2D" parent="Wall"]
color = Color(0.36, 0.7, 0.45, 1)
polygon = PackedVector2Array(-30, -160, 30, -160, 30, 160, -30, 160)
`,
});
export const walker = `extends CharacterBody2D

const SPEED := 300.0

func _physics_process(_delta):
	velocity = Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * SPEED
	move_and_slide()
	if get_slide_collision_count() > 0:
		print("Hit: ", get_slide_collision(0).get_collider().name)
`;
export const quietWalker = `extends CharacterBody2D

const SPEED := 300.0

func _physics_process(_delta):
	velocity = Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * SPEED
	move_and_slide()
`;
// Lesson 9
export const coinScene = `[gd_scene format=3]

[ext_resource type="Script" path="res://coin.gd" id="coin"]

[sub_resource type="CircleShape2D" id="round"]
radius = 20.0

[node name="Coin" type="Area2D"]
script = ExtResource("coin")

[node name="Shape" type="CollisionShape2D" parent="."]
shape = SubResource("round")

${coinPicture}`;
const places = [
  [200, 120],
  [340, 420],
  [620, 110],
  [760, 270],
  [660, 430],
];
export const coinsScene = mainScene({
  resources: `${icon}${playerShape}[ext_resource type="PackedScene" path="res://coin.tscn" id="coin"]

[sub_resource type="RectangleShape2D" id="body"]
size = Vector2(64, 64)
`,
  nodes: `${body}
[node name="Coins" type="Node2D" parent="."]
${places
  .map(
    ([x, y], i) => `
[node name="Coin${i || ""}" parent="Coins" instance=ExtResource("coin")]
position = Vector2(${x}, ${y})
`,
  )
  .join("")}
[node name="Score" type="Label" parent="."]
offset_left = 30.0
offset_top = 20.0
offset_right = 430.0
offset_bottom = 70.0
theme_override_font_sizes/font_size = 36
text = "Coins: 0"
`,
});
export const coin = `extends Area2D

func _ready():
	body_entered.connect(_on_body_entered)

func _on_body_entered(_body):
	queue_free()
`;
export const coinSignal = `extends Area2D

signal collected

func _ready():
	body_entered.connect(_on_body_entered)

func _on_body_entered(_body):
	collected.emit()
	queue_free()
`;
export const counter = `${node}
var score := 0

func _ready():
	for coin in $Coins.get_children():
		coin.collected.connect(_on_coin_collected)

func _on_coin_collected():
	score += 1
	$Score.text = "Coins: " + str(score)
`;
// Lesson 10
export const enemy = `class_name Enemy

var title: String
var health: int

func _init(new_title: String, new_health: int):
	title = new_title
	health = new_health

func hurt(amount: int):
	health -= amount
	print(title, ": ", health, " health")
`;
export const boss = `class_name Boss
extends Enemy

func hurt(amount: int):
	print("The armor helps!")
	super(amount - 10)
`;
export const fight = `${node}
func _ready():
	var slime := Enemy.new("Slime", 30)
	var dragon := Boss.new("Dragon", 200)
	slime.hurt(20)
	dragon.hurt(20)
`;
export const item = `class_name Item
extends Resource

@export var title := "Item"
@export var price := 10
`;
export const shop = `${node}
@export var item: Item

func _ready():
	print(item.title, " costs ", item.price)
`;
// Lesson 11
export const buggy = `${node}
var lives := 3

func _ready():
	lose_life()
	lose_life()
	print("Lives left: ", lives)

func lose_life():
	lives =- 1
`;
export const fixed = buggy.replace("=- 1", "-= 1");
export const crash = hero.replace("$Title", "$Titel");
// Lesson 12
export const timerScene = coinsScene.replace(
  '[node name="Score"',
  `[node name="Time" type="Label" parent="."]
offset_left = 640.0
offset_top = 20.0
offset_right = 930.0
offset_bottom = 70.0
theme_override_font_sizes/font_size = 36
text = "Time: 10"
horizontal_alignment = 2

[node name="Score"`,
);
export const game = `${node}
var score := 0
var time_left := 10.0
var playing := true

func _ready():
	for coin in $Coins.get_children():
		coin.collected.connect(_on_coin_collected)

func _process(delta):
	if not playing:
		return
	time_left -= delta
	$Time.text = "Time: %d" % ceili(time_left)
	if time_left <= 0:
		finish("Too slow!")

func _on_coin_collected():
	score += 1
	$Score.text = "Coins: " + str(score)
	if score == 5:
		finish("You win!")

func finish(message: String):
	playing = false
	$Time.text = message
	$Player.set_physics_process(false)
`;
export const saved = game
  .replace(
    "\nvar score := 0\n",
    '\nconst FILE := "user://best.txt"\n\nvar best := 0.0\nvar score := 0\n',
  )
  .replace("func _ready():\n", "func _ready():\n\tload_best()\n")
  .replace(
    '		finish("You win!")\n',
    '		finish("You win!")\n		if time_left > best:\n			save_best()\n',
  )
  .concat(
    `
func save_best():
	best = time_left
	var file := FileAccess.open(FILE, FileAccess.WRITE)
	file.store_string(str(best))

func load_best():
	if FileAccess.file_exists(FILE):
		best = float(FileAccess.get_file_as_string(FILE))
	$Score.text = "Best: %.1f seconds left" % best
`,
  );
/** The scene after an item was made in the Inspector. */
export const shopScene = mainScene({
  resources: `[ext_resource type="Script" path="res://item.gd" id="item"]

[sub_resource type="Resource" id="sword"]
script = ExtResource("item")
title = "Sword"
price = 50
`,
}).replace(
  'script = ExtResource("main")\n',
  'script = ExtResource("main")\nitem = SubResource("sword")\n',
);
