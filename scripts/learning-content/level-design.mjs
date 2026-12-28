// The projects of the course Level Design 101: one jump-and-run level that is drawn with
// letters in a script. builder.gd turns the letters into blocks, and learners only change
// level.gd. The lessons, the videos and the downloads all use these files.
import * as fight from "./hitboxes.mjs";
import * as game from "./first-game.mjs";
import * as sound from "./sound.mjs";

const { at, node, shape, svg, uses } = fight;
export const pictures = {
  "hero.svg": fight.pictures["hero.svg"],
  "coin.svg": sound.pictures["coin.svg"],
  "slime.svg": fight.pictures["slime.svg"],
  "spikes.svg": svg(
    48,
    48,
    `<path d="M0 48L8 14l8 34L24 14l8 34 8-34 8 34z" fill="#d9534f" stroke="#7c2320" stroke-width="2.5" stroke-linejoin="round"/>`,
  ),
  "goal.svg": svg(
    72,
    144,
    `<path d="M10 4h7v140h-7z" fill="#6b5238"/><path d="M17 10l48 20-48 20z" fill="#3fa65a" stroke="#1f5c30" stroke-width="3" stroke-linejoin="round"/><circle cx="13.5" cy="6" r="6" fill="#ffd54a"/>`,
  ),
  "flag.svg": svg(
    48,
    96,
    `<path d="M8 4h5v92H8z" fill="#6b5238"/><path d="M13 8h28v24H13z" fill="#fff" stroke="#333" stroke-width="2.5"/>`,
  ),
  "tower.svg": svg(
    240,
    430,
    `<path d="M50 120h140v310H50z" fill="#b9a27e" stroke="#6b5238" stroke-width="5"/><path d="M34 80h172v44H34z" fill="#c8b48f" stroke="#6b5238" stroke-width="5"/><path d="M34 80V56h28v24M92 80V56h28v24M150 80V56h28v24" fill="#c8b48f" stroke="#6b5238" stroke-width="5"/><path d="M120 56V6" stroke="#6b5238" stroke-width="6"/><path d="M123 6l50 16-50 16z" fill="#d9534f"/><path d="M100 180h40v60h-40z" fill="#ffd98a" stroke="#6b5238" stroke-width="5"/><path d="M50 280h30v24H50zM150 330h40v24h-40zM60 380h40v24H60z" fill="#a58e6a"/>`,
  ),
  "switch.svg": svg(
    48,
    48,
    `<path d="M6 34h36v14H6z" fill="#555e6b"/><path d="M24 36L36 12" stroke="#333" stroke-width="6" stroke-linecap="round"/><circle cx="37" cy="10" r="7" fill="#ffd54a" stroke="#333" stroke-width="2.5"/>`,
  ),
  "grass.svg": game.pictures["grass.svg"],
  "earth.svg": game.pictures["earth.svg"],
  "hills.svg": svg(
    960,
    300,
    `<path d="M0 300V170q120-120 240-40t240-10 240 10 240-40v210z" fill="#a9cfa0"/><path d="M0 300V230q160-70 320-10t320-20 320 10v90z" fill="#8fc088"/>`,
  ),
};
const scene = game.sceneWith(pictures);

// ---------- Given: the hero and the builder ----------
export const hero = `extends CharacterBody2D

const SPEED := 240.0
const JUMP := -600.0
const GRAVITY := 1500.0

func _physics_process(delta):
	velocity.y += GRAVITY * delta
	if is_on_floor() and Input.is_action_just_pressed("ui_up"):
		velocity.y = JUMP
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	move_and_slide()
	if velocity.x:
		$Look.flip_h = velocity.x < 0
`;
export const builder = `extends Node2D
# Builds a level from letters. You do not have to change this file.
#   . air       # ground    - thin platform   S start   G goal
#   ^ spikes    o coin      M moving platform C checkpoint
#   E enemy     T tower     ? secret wall     K switch   D door
# Keys: M shows the whole level, and R begins again.

signal fell(place: Vector2)

const TILE := 48
var grid: PackedStringArray
var start := Vector2.ZERO
var stood := Vector2.ZERO
var coins := 0
var coins_in_level := 0
var falls := 0
var seconds := 0.0
var done := false
var dressed := false
var movers := []
var enemies := []
@onready var hero: CharacterBody2D = $Hero

func build(map: String):
	grid = map.strip_edges().split("\\n")
	for y in grid.size():
		var x := 0
		while x < grid[y].length():
			var letter := grid[y][x]
			var long := 1
			while letter in "#-?" and x + long < grid[y].length() and grid[y][x + long] == letter:
				long += 1
			if letter != ".":
				add_letter(letter, x, y, long)
			x += long
	var wide := 0
	for row in grid:
		wide = maxi(wide, row.length())
	hero.position = start
	hero.get_node("Camera").limit_right = wide * TILE
	$Map.position = Vector2(wide, grid.size()) * TILE / 2.0
	$Map.zoom = Vector2.ONE * 960.0 / (wide * TILE)
	show_text()

func letter_at(x: int, y: int) -> String:
	if y < 0 or y >= grid.size() or x < 0 or x >= grid[y].length():
		return "."
	return grid[y][x]

func add_letter(letter: String, x: int, y: int, long: int):
	var middle := Vector2(x + 0.5, y + 0.5) * TILE
	var foot := Vector2(middle.x, (y + 1) * TILE)
	match letter:
		"S":
			start = foot - Vector2(0, 36)
		"#":
			solid(x, y, long, TILE, Color("8d95a1"))
		"-":
			solid(x, y, long, 14, Color("6f7885"))
		"?":
			cover(x, y, long)
		"o":
			coins_in_level += 1
			area("coin", middle, 22, _on_coin)
		"^":
			area("spikes", middle + Vector2(0, 12), 14, func(_a): die())
		"G":
			area("goal", foot - Vector2(0, 72), 40, func(_a): win())
		"C":
			area("flag", foot - Vector2(0, 48), 40, _on_flag)
		"T":
			var tower := picture("tower", foot - Vector2(0, 110))
			tower.scale = Vector2.ONE * 0.51
			tower.z_index = -2
		"K":
			area("switch", foot - Vector2(0, 24), 24, _on_switch)
		"D":
			solid(x, y, 1, TILE, Color("b57f45")).add_to_group("doors")
		"M":
			var mover := solid(x, y, 2, 20, Color("c98a3a"), AnimatableBody2D.new())
			movers.append({"node": mover, "from": mover.position})
		"E":
			var enemy := area("slime", foot - Vector2(0, 24), 24, func(_a): pass)
			enemies.append({"node": enemy, "side": -1.0})

func picture(file: String, place: Vector2) -> Sprite2D:
	var sprite := Sprite2D.new()
	sprite.texture = load("res://" + file + ".svg")
	sprite.position = place
	add_child(sprite)
	move_child(sprite, 0)
	return sprite

func area(file: String, place: Vector2, radius: float, touched: Callable) -> Area2D:
	var thing := Area2D.new()
	var shape := CollisionShape2D.new()
	shape.shape = CircleShape2D.new()
	shape.shape.radius = radius
	var sprite := Sprite2D.new()
	sprite.texture = load("res://" + file + ".svg")
	thing.add_child(sprite)
	thing.add_child(shape)
	thing.position = place
	thing.body_entered.connect(func(body): if body == hero: touched.call(thing))
	add_child(thing)
	return thing

func solid(x: int, y: int, long: int, high: float, color: Color, body: Node2D = StaticBody2D.new()) -> Node2D:
	var size := Vector2(long * TILE, high)
	var shape := CollisionShape2D.new()
	shape.shape = RectangleShape2D.new()
	shape.shape.size = size
	body.position = Vector2(x * TILE, y * TILE) + size / 2.0
	body.add_child(shape)
	if dressed and high == TILE and color == Color("8d95a1"):
		for i in long:
			var tile := Sprite2D.new()
			tile.texture = load("res://earth.svg" if letter_at(x + i, y - 1) in "#?" else "res://grass.svg")
			tile.scale = Vector2.ONE * 0.76
			tile.position = Vector2((i - long / 2.0 + 0.5) * TILE, 0)
			body.add_child(tile)
	else:
		var block := ColorRect.new()
		block.color = color if not dressed else color.lerp(Color("7a4e24"), 0.6)
		block.size = size
		block.position = -size / 2.0
		body.add_child(block)
	add_child(body)
	move_child(body, 0)
	return body

## A wall that you can walk through. It disappears when the hero is inside.
func cover(x: int, y: int, long: int):
	var block := solid(x, y, long, TILE, Color("8d95a1"))
	block.get_child(0).queue_free()
	block.z_index = 2
	var zone := Area2D.new()
	var shape := CollisionShape2D.new()
	shape.shape = RectangleShape2D.new()
	shape.shape.size = Vector2(long * TILE - 8, TILE)
	zone.add_child(shape)
	block.add_child(zone)
	block.add_to_group("secret")
	zone.body_entered.connect(func(body): if body == hero: get_tree().call_group("secret", "set_modulate", Color(1, 1, 1, 0.25)))

func _physics_process(delta):
	if not done:
		seconds += delta
	for one in movers:
		var way := sin(seconds * 1.6) * 2.0 * TILE
		one.node.position.x = one.from.x + way
	for one in enemies:
		walk(one, delta)
	if hero.is_on_floor():
		stood = hero.position
	if hero.position.y > grid.size() * TILE + 100:
		die()

func walk(enemy: Dictionary, delta: float):
	var node: Area2D = enemy.node
	node.position.x += enemy.side * 70.0 * delta
	var x := int((node.position.x + enemy.side * 24.0) / TILE)
	var y := int(node.position.y / TILE)
	if letter_at(x, y) in "#D" or not letter_at(x, y + 1) in "#-?":
		enemy.side = -enemy.side
	node.get_child(0).flip_h = enemy.side > 0.0
	if absf(hero.position.x - node.position.x) > 38 or absf(hero.position.y - node.position.y) > 56:
		return
	if hero.velocity.y > 0.0 and hero.position.y < node.position.y - 26:
		hero.velocity.y = -380.0
		enemies.erase(enemy)
		node.queue_free()
	else:
		die()

func die():
	if done:
		return
	falls += 1
	fell.emit(stood)
	hero.set_deferred("position", start)
	hero.velocity = Vector2.ZERO
	show_text()

func win():
	done = true
	hero.set_physics_process(false)
	print("%d seconds, %d falls, %d of %d coins" % [seconds, falls, coins, coins_in_level])
	show_text()

func _on_coin(coin: Area2D):
	coins += 1
	coin.queue_free()
	show_text()

func _on_flag(flag: Area2D):
	start = flag.position + Vector2(0, 12)
	flag.get_child(0).modulate = Color(0.4, 1, 0.5)

func _on_switch(lever: Area2D):
	lever.get_child(0).flip_h = true
	for door in get_tree().get_nodes_in_group("doors"):
		door.queue_free()

func show_text():
	$Screen/Text.text = "Coins: %d of %d   Falls: %d" % [coins, coins_in_level, falls]
	if done:
		$Screen/Text.text = "Done! %d seconds, %d falls, %d of %d coins. Press R" % [seconds, falls, coins, coins_in_level]

func _unhandled_key_input(event):
	if not event.pressed or event.echo:
		return
	if event.keycode == KEY_R:
		get_tree().reload_current_scene()
	if event.keycode == KEY_M:
		if $Map.is_current():
			hero.get_node("Camera").make_current()
		else:
			$Map.make_current()
`;
const heroScene = scene(
  [
    node(
      "Look",
      "Sprite2D",
      'texture = ExtResource("hero")\nscale = Vector2(0.75, 0.75)',
    ),
    node("Shape", "CollisionShape2D", shape("body")),
    node(
      "Camera",
      "Camera2D",
      "limit_left = 0\nlimit_top = 0\nlimit_bottom = 540\nposition_smoothing_enabled = true",
    ),
  ],
  [
    '[sub_resource type="CapsuleShape2D" id="body"]\nradius = 15.0\nheight = 69.0',
  ],
  `[node name="Hero" type="CharacterBody2D"]\n${uses("hero")}`,
);
const mainScene = ({ hills = false, sky = "Color(0.8, 0.87, 0.93, 1)" } = {}) =>
  scene(
    [
      node("Back", "CanvasLayer", "layer = -10"),
      node(
        "Sky",
        "ColorRect",
        `offset_right = 960.0\noffset_bottom = 540.0\nmouse_filter = 2\ncolor = ${sky}`,
        "Back",
      ),
      ...(hills
        ? [
            node(
              "Hills",
              "Sprite2D",
              'texture = ExtResource("hills")\nposition = Vector2(480, 390)',
              "Back",
            ),
          ]
        : []),
      `[node name="Hero" parent="." instance=ExtResource("hero_scene")]\n${at(120, 300)}`,
      node("Map", "Camera2D", at(480, 270)),
      node("Screen", "CanvasLayer"),
      node(
        "Text",
        "Label",
        `offset_left = 24.0\noffset_top = 14.0\noffset_right = 940.0\noffset_bottom = 54.0\ntheme_override_colors/font_color = Color(1, 1, 1, 1)\ntheme_override_colors/font_outline_color = Color(0.15, 0.2, 0.3, 1)\ntheme_override_constants/outline_size = 9\ntheme_override_font_sizes/font_size = 26`,
        "Screen",
      ),
    ],
    [],
    `[node name="Main" type="Node2D"]\n${uses("level")}`,
  );

// ---------- Maps ----------
const ROWS = 11;
/**
 * Draws a map from left to right. Each piece is [how many columns, height of the ground,
 * things]. Things are written as "o3+4": the letter, the column of the piece, and how high.
 */
function draw(...pieces) {
  const rows = Array.from({ length: ROWS }, () => "");
  for (const [wide, high, things = ""] of pieces) {
    const cells = Array.from({ length: ROWS }, (_, y) =>
      Array(wide).fill(ROWS - y <= high ? "#" : "."),
    );
    for (const thing of things.split(" ").filter(Boolean)) {
      // "-2+4x3" is three platforms beside each other, and "#0+3^2" two blocks upwards.
      const [, letter, x, up, right = 1, tall = 1] =
        /^(.)(\d+)\+(\d+)(?:x(\d+))?(?:\^(\d+))?$/.exec(thing) ?? [];
      if (!letter) throw Error("What is " + thing);
      for (let i = 0; i < right; i++)
        for (let j = 0; j < tall; j++) {
          const row = ROWS - 1 - Number(up) - j;
          if (Number(x) + i >= wide) throw Error(thing + " is outside");
          cells[row][Number(x) + i] = letter;
        }
    }
    cells.forEach((row, y) => (rows[y] += row.join("")));
  }
  // Air at the end of a line is not needed.
  return rows.map((row) => row.replace(/\.+$/, "") || ".");
}
const level = (
  rows,
  { head = "", ready = "", more = "", dressed = false } = {},
) =>
  `extends "res://builder.gd"
# S start  G goal  # ground  - platform  . air  o coin  ^ spikes  C checkpoint
# T tower  M moving platform  E enemy  ? secret wall  K switch  D door

const MAP := """
${rows.join("\n")}
"""
${head}
func _ready():
${dressed ? "	dressed = true\n" : ""}	build(MAP)
${ready}${more && "\n" + more}`;

const gapsAndSteps = [
  [3, 0],
  [3, 2],
  [3, 0],
  [7, 3, "^3+3"],
  [3, 0],
  [3, 2],
  [3, 0],
];
const maps = {
  // 1 A gray level
  flat: draw([30, 2, "S2+2 G27+2"]),
  first: draw(
    [9, 2, "S2+2"],
    [2, 0],
    [6, 2, "o1+3 o2+3"],
    [5, 3, "o2+5"],
    [8, 4, "G5+4"],
  ),
  hard: draw([9, 2, "S2+2"], [5, 0], [9, 2], [7, 5], [6, 2, "G3+2"]),
  fits: draw([9, 2, "S2+2"], [3, 0], [11, 2], [7, 4], [6, 2, "G3+2"]),
  // 2 Finding the way
  lost: draw(
    [10, 4, "S2+4"],
    [4, 2, "-1+5x3"],
    [12, 2, "#0+6x12 #11+2^4"],
    [9, 7, "G5+7"],
  ),
  found: draw(
    [10, 4, "S2+4 o9+6"],
    [4, 2, "-1+5x3 o1+7 o3+7"],
    [12, 2, "#0+6x12 #11+2^4 o1+8 o9+8 T5+7"],
    [9, 7, "G5+7"],
  ),
  edge: draw(
    [10, 6, "S2+6"],
    [4, 2, "^0+2x4"],
    [6, 2],
    [3, 2, "^0+2x3"],
    [9, 2, "G5+2"],
  ),
  arcs: draw(
    [10, 6, "S2+6 o9+8"],
    [4, 2, "^0+2x4 o1+8 o3+6"],
    [6, 2, "o0+3 o5+4"],
    [3, 2, "^0+2x3 o1+4"],
    [9, 2, "o0+3 G5+2"],
  ),
  // 3 One idea
  mess: draw(
    [6, 2, "S2+2"],
    [2, 0],
    [8, 2, "^1+2 ^4+2x3 -3+4x2 ^3+5"],
    [3, 0],
    [4, 3, "^3+3"],
    [2, 0],
    [9, 2, "^2+2x2 G7+2"],
  ),
  idea: draw(
    [12, 2, "S2+2 ^8+2"],
    [11, 2, "^2+2x2 ^8+2x2"],
    [10, 2, "^2+2x6 -4+3x2"],
    [6, 2, "o2+3 o3+3"],
    [15, 2, "^1+2x2 ^7+2x6 -9+3x2"],
    [7, 2, "G4+2"],
  ),
  static: draw(
    [8, 2, "S2+2"],
    [13, 2],
    [8, 0, "-3+1x2"],
    [6, 2, "o2+3 o3+3"],
    [8, 1, "^0+1x8 -3+2x2"],
    [9, 2, "G5+2"],
  ),
  second: draw(
    [8, 2, "S2+2"],
    [13, 2, "M4+3 o4+5 o5+5"],
    [8, 0, "M3+1"],
    [6, 2, "o2+3 o3+3"],
    [8, 1, "^0+1x8 M3+2"],
    [9, 2, "G5+2"],
  ),
  // 4 Rhythm
  breathless: draw([6, 2, "S2+2"], ...gapsAndSteps, [3, 3], ...gapsAndSteps, [
    8,
    2,
    "G4+2",
  ]),
  rhythm: draw(
    [6, 2, "S2+2"],
    ...gapsAndSteps,
    [9, 3, "o3+4 o4+4 o5+4"],
    ...gapsAndSteps,
    [8, 2, "G4+2"],
  ),
  flags: draw(
    [6, 2, "S2+2"],
    ...gapsAndSteps,
    [9, 3, "o3+4 o4+4 o5+4 C1+3"],
    ...gapsAndSteps,
    [8, 2, "C1+2 G4+2"],
  ),
  // 5 Secrets and shortcuts
  closed: draw(
    [11, 2, "S2+2"],
    [12, 2, "#0+4x12^3"],
    [4, 2],
    [3, 0],
    [10, 2, "G6+2"],
  ),
  hidden: draw(
    [11, 2, "S2+2 -7+3x2 o9+5"],
    [12, 2, "#0+4x12^3 ?0+5x2^2 .2+5x7^2 o3+5 o4+5 o5+5 o6+5 o7+5"],
    [4, 2],
    [3, 0],
    [10, 2, "G6+2"],
  ),
  detour: draw(
    [12, 2, "S2+2 -5+3x2 -8+5x2"],
    [12, 2, "#0+4x12^2 #0+2^2 ^3+6 ^8+6x2"],
    [6, 2],
    [3, 0],
    [7, 2, "^3+2"],
    [3, 0],
    [8, 2, "G4+2"],
  ),
  shortcut: draw(
    [12, 2, "S2+2 -5+3x2 -8+5x2"],
    [12, 2, "#0+4x12^2 D0+2^2 ^3+6 ^8+6x2"],
    [6, 2, "K3+2"],
    [3, 0],
    [7, 2, "^3+2"],
    [3, 0],
    [8, 2, "G4+2"],
  ),
  // 6 Enemies
  crowd: draw(
    [8, 2, "S2+2"],
    [24, 2, "E6+2 E8+2 E10+2 E12+2 E14+2"],
    [6, 2, "G3+2"],
  ),
  purpose: draw(
    [8, 2, "S2+2"],
    [8, 2, "E4+2"],
    [3, 0],
    [8, 2, "-2+4x4 E4+5 o3+5 o4+5 o5+5"],
    [3, 0],
    [8, 2, "E3+2 E6+2"],
    [6, 2, "G3+2"],
  ),
  same: draw(
    [8, 2, "S2+2"],
    [9, 2, "E5+2"],
    [9, 2, "E5+2"],
    [9, 2, "E5+2"],
    [6, 2, "G3+2"],
  ),
  grounds: draw(
    [8, 2, "S2+2"],
    [9, 2, "E5+2"],
    [3, 0],
    [6, 3, "E4+3"],
    [3, 0],
    [12, 2, "E5+2 E8+2"],
    [8, 2, "G5+2"],
  ),
  // 7 Testing
  test: draw(
    [8, 2, "S2+2 ^4+2"],
    [3, 0],
    [8, 2, "E5+2"],
    [4, 0],
    [4, 2],
    [4, 0],
    [8, 2, "^4+2x2"],
    [3, 0],
    [8, 2, "G4+2"],
  ),
  repaired: draw(
    [8, 2, "S2+2 ^4+2"],
    [3, 0],
    [8, 2, "E5+2"],
    [3, 0],
    [6, 2],
    [3, 0],
    [8, 2, "^4+2x2"],
    [3, 0],
    [8, 2, "G4+2"],
  ),
  // 8 The whole level
  end: draw(
    [10, 2, "S2+2 ^5+2"],
    [3, 0],
    [10, 2, "E5+2"],
    [8, 2, "C1+2 o3+3 o4+3"],
    [8, 0, "M3+1"],
    [9, 3, "C2+3 o4+4 o5+4"],
    [10, 2, "^2+2x6 -4+3x2"],
    [12, 2, "G5+2"],
  ),
  finale: draw(
    [10, 2, "S2+2 ^5+2"],
    [3, 0],
    [10, 2, "E5+2"],
    [8, 2, "C1+2 o3+3 o4+3"],
    [8, 0, "M3+1"],
    [9, 3, "C2+3 o4+4 o5+4"],
    [10, 2, "^2+2x6 -4+3x2"],
    [8, 2, "C2+2 o4+3 o5+3"],
    [8, 1, "^0+1x8 M3+2"],
    [7, 3, "E4+3"],
    [3, 0],
    [12, 4, "T6+4 G9+4"],
  ),
};
export { maps };

// ---------- Scripts of the lessons ----------
export const numbers = `	var time: float = 2.0 * -hero.JUMP / hero.GRAVITY
	var high: float = hero.JUMP * hero.JUMP / (2.0 * hero.GRAVITY)
	print("Up: %.1f blocks" % (high / TILE))
	print("Far: %.1f blocks" % (time * hero.SPEED / TILE))
`;
const heat = {
  head: "static var places := []\n",
  ready: "	fell.connect(_on_fell)\n",
  more: `func _on_fell(place: Vector2):
	places.append(place)
	queue_redraw()

func _draw():
	for place in places:
		draw_circle(place, 26, Color(1, 0, 0, 0.35))
`,
};
const same = (files, start, end) => ({
  start: { ...files, ...start },
  end: { ...files, ...end },
});
const base = {
  "main.tscn": mainScene(),
  "hero.tscn": heroScene,
  "hero.gd": hero,
  "builder.gd": builder,
};
const change = (from, to, before = {}, after = before) =>
  same(
    base,
    { "level.gd": level(maps[from], before) },
    { "level.gd": level(maps[to], after) },
  );
const pretty = {
  "main.tscn": mainScene({ hills: true, sky: "Color(0.66, 0.85, 0.97, 1)" }),
};
export const projects = {
  "1-s1": change("flat", "first"),
  "1-s2": change("hard", "fits", {}, { ready: numbers }),
  "2-s1": change("lost", "found"),
  "2-s2": change("edge", "arcs"),
  "3-s1": change("mess", "idea"),
  "3-s2": change("static", "second"),
  "4-s1": change("breathless", "rhythm"),
  "4-s2": change("rhythm", "flags"),
  "5-s1": change("closed", "hidden"),
  "5-s2": change("detour", "shortcut"),
  "6-s1": change("crowd", "purpose"),
  "6-s2": change("same", "grounds"),
  "7-s1": change("test", "test", {}, heat),
  "7-s2": change("test", "repaired", heat),
  "8-s1": same(
    base,
    { "level.gd": level(maps.end) },
    { ...pretty, "level.gd": level(maps.end, { dressed: true }) },
  ),
  "8-s2": same(
    { ...base, ...pretty },
    { "level.gd": level(maps.end, { dressed: true }) },
    { "level.gd": level(maps.finale, { dressed: true }) },
  ),
};
/** All files of a task, with the pictures that builder.gd loads by their name. */
export function filesOf(task, when = "start") {
  return { ...pictures, ...projects[task][when] };
}
export const renderer = () => "gl_compatibility";
