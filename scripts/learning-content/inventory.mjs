// The projects of the course Inventory & Crafting: a small camp at a river. Learners make
// items, a bag with stacks, a window with slots, a belt, recipes, a chest and a save file,
// and cross the river on a raft at the end. The lessons, the videos and the downloads all
// use these files.
import * as fight from "./hitboxes.mjs";
import * as game from "./first-game.mjs";

const { at, node, shape, svg, uses } = fight;
const edge = 'stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
export const pictures = {
  "hero.svg": fight.pictures["hero.svg"],
  "ground.svg": fight.pictures["ground.svg"],
  "apple.svg": svg(
    64,
    64,
    `<path d="M32 20c-8-8-24-4-24 13 0 14 10 25 17 25 3 0 5-2 7-2s4 2 7 2c7 0 17-11 17-25 0-17-16-21-24-13z" fill="#e2483d" stroke="#8c231c" ${edge}/><path d="M32 20c0-6 2-10 6-14" fill="none" stroke="#6b4a2b" ${edge}/><path d="M38 14c6-6 12-5 15-3-3 5-9 7-15 3z" fill="#5fa04e" stroke="#2f6326" stroke-width="2"/>`,
  ),
  "wood.svg": svg(
    64,
    64,
    `<path d="M10 38h38v14H10z" fill="#a06a3a" stroke="#5a3718" ${edge}/><path d="M16 18h38v14H16z" fill="#b57a45" stroke="#5a3718" ${edge}/><ellipse cx="48" cy="45" rx="6" ry="7" fill="#e3bd8b" stroke="#5a3718" ${edge}/><ellipse cx="54" cy="25" rx="6" ry="7" fill="#e3bd8b" stroke="#5a3718" ${edge}/><path d="M18 43h16M24 24h16" stroke="#7d4e27" stroke-width="2"/>`,
  ),
  "stone.svg": svg(
    64,
    64,
    `<path d="M8 44l8-22 18-10 18 10 6 20-12 12H18z" fill="#97a1ae" stroke="#4d5663" ${edge}/><path d="M16 22l14 8 22-8M30 30l-6 24" fill="none" stroke="#6b7582" stroke-width="2.5"/>`,
  ),
  "rope.svg": svg(
    64,
    64,
    `<ellipse cx="32" cy="32" rx="22" ry="17" fill="none" stroke="#7a5a26" stroke-width="15"/><ellipse cx="32" cy="32" rx="22" ry="17" fill="none" stroke="#dcb566" stroke-width="10"/><path d="M50 42l8 14" stroke="#7a5a26" stroke-width="11" stroke-linecap="round"/><path d="M50 42l8 14" stroke="#dcb566" stroke-width="6" stroke-linecap="round"/>`,
  ),
  "axe.svg": svg(
    64,
    64,
    `<path d="M16 58L42 12" stroke="#5a3718" stroke-width="10" stroke-linecap="round"/><path d="M16 58L42 12" stroke="#b57a45" stroke-width="5" stroke-linecap="round"/><path d="M32 8c10-6 22 0 26 14-8 2-14 6-18 12L28 26z" fill="#b8c2cf" stroke="#4d5663" ${edge}/>`,
  ),
  "torch.svg": svg(
    64,
    64,
    `<path d="M32 60V30" stroke="#5a3718" stroke-width="12" stroke-linecap="round"/><path d="M32 60V30" stroke="#b57a45" stroke-width="6" stroke-linecap="round"/><path d="M32 4c4 10 14 12 12 22-1 7-7 10-12 10s-11-3-12-10c-1-8 8-10 12-22z" fill="#ff9d2e" stroke="#b5521b" ${edge}/><path d="M32 18c2 5 6 6 5 11-1 3-3 4-5 4s-4-1-5-4c-1-5 3-6 5-11z" fill="#ffe27a"/>`,
  ),
  "raft.svg": svg(
    64,
    64,
    `<path d="M4 34h56v8H4zM4 43h56v8H4z" fill="#b57a45" stroke="#5a3718" ${edge}/><path d="M16 32v21M46 32v21" stroke="#dcb566" stroke-width="5"/><path d="M31 32V6" stroke="#5a3718" stroke-width="4"/><path d="M34 8c12 4 18 10 18 20H34z" fill="#fff" stroke="#4d5663" ${edge}/>`,
  ),
  "chest.svg": svg(
    110,
    84,
    `<path d="M6 34C6 14 18 6 32 6h46c14 0 26 8 26 28z" fill="#b57a45" stroke="#5a3718" stroke-width="4"/><path d="M6 34h98v44H6z" fill="#a06a3a" stroke="#5a3718" stroke-width="4"/><path d="M24 8v70M86 8v70" stroke="#6c7785" stroke-width="7"/><path d="M46 28h18v20H46z" fill="#ffd54a" stroke="#8a6d10" stroke-width="3"/><circle cx="55" cy="38" r="3.5" fill="#5a3718"/>`,
  ),
  "tree.svg": svg(
    150,
    260,
    `<path d="M62 130h26l8 128H54z" fill="#7d5531" stroke="#4d3218" stroke-width="4"/><circle cx="75" cy="78" r="58" fill="#4f9a45"/><circle cx="38" cy="106" r="34" fill="#458a3c"/><circle cx="112" cy="106" r="34" fill="#458a3c"/><circle cx="58" cy="58" r="22" fill="#66b35a"/>`,
  ),
  "flag.svg": svg(
    72,
    144,
    `<path d="M10 4h7v140h-7z" fill="#6b5238"/><path d="M17 10l48 20-48 20z" fill="#3fa65a" stroke="#1f5c30" stroke-width="3" stroke-linejoin="round"/><circle cx="13.5" cy="6" r="6" fill="#ffd54a"/>`,
  ),
};

// ---------- Items and recipes, as Godot writes them ----------
const ITEMS = {
  apple: ["Apple", 3, "Red and sweet."],
  wood: ["Wood", 10, "Burns well, and floats."],
  stone: ["Stone", 10, "Heavy, and good for tools."],
  rope: ["Rope", 5, "Holds things together."],
  axe: ["Axe", 1, "Hold it beside a tree."],
  torch: ["Torch", 5, "Light for the night."],
  raft: ["Raft", 1, "Use it at the river."],
};
const resource = (kind, file, needs, values) =>
  [
    `[gd_resource type="Resource" script_class="${kind}" load_steps=${needs.length + 2} format=3]`,
    [
      `[ext_resource type="Script" path="res://${file}.gd" id="${file}_script"]`,
      ...needs,
    ].join("\n"),
    `[resource]\n${[uses(file), ...values].join("\n")}`,
  ].join("\n\n") + "\n";
const item = (id, script = "item", more = []) => {
  const [title, most, text] = ITEMS[id];
  return resource(
    script[0].toUpperCase() + script.slice(1),
    script,
    [`[ext_resource type="Texture2D" path="res://${id}.svg" id="${id}"]`],
    [
      ...more,
      `title = "${title}"`,
      `icon = ExtResource("${id}")`,
      `most = ${most}`,
      `text = "${text}"`,
    ],
  );
};
/** The line in a scene or resource that finds an item. */
const itemLine = (id) =>
  `[ext_resource type="Resource" path="res://${id}.tres" id="${id}_item"]`;
const recipe = (makes, needs) =>
  resource(
    "Recipe",
    "recipe",
    [
      ...(needs.length
        ? [
            '[ext_resource type="Script" path="res://item.gd" id="item_script"]',
            ...[...new Set(needs)].map(itemLine),
          ]
        : []),
      itemLine(makes),
    ],
    [
      ...(needs.length
        ? [
            `needs = Array[ExtResource("item_script")]([${needs.map((id) => `ExtResource("${id}_item")`).join(", ")}])`,
          ]
        : []),
      `makes = ExtResource("${makes}_item")`,
    ],
  );
const items = (ids, special = {}) =>
  Object.fromEntries(ids.map((id) => [`${id}.tres`, special[id] ?? item(id)]));

// ---------- Scripts ----------
export const itemEmpty = "extends Resource\n";
export const itemScript = `class_name Item
extends Resource

@export var title := "Thing"
@export var icon: Texture2D
@export var most := 10
@export_multiline var text := ""
`;
export const itemUse = `${itemScript}
## Returns true when one of them is used up.
func use(_hero) -> bool:
	return false
`;
const card = `extends Node2D

@export var item: Resource

func _ready():
	if item == null:
		$Card/Title.text = "Nothing here yet"
		return
	$Card/Icon.texture = item.icon
	$Card/Title.text = item.title
	$Card/Text.text = "%s\\nIn one stack: %d" % [item.text, item.most]
`;
const hero = `extends CharacterBody2D

const SPEED := 260.0

func _physics_process(_delta):
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	move_and_slide()
	position.x = clampf(position.x, 30, 930)
	if velocity.x:
		$Look.flip_h = velocity.x < 0
`;
const heroHealth = `extends CharacterBody2D

const SPEED := 260.0
var health := 40:
	set(value):
		health = clampi(value, 0, 100)
		$"../Screen/Health".value = health

func _physics_process(_delta):
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	move_and_slide()
	position.x = clampf(position.x, 30, 930)
	if velocity.x:
		$Look.flip_h = velocity.x < 0
`;
const heroRiver = `extends CharacterBody2D

const SPEED := 260.0
const RIVER := 700.0
var seconds := 0.0
var health := 40:
	set(value):
		health = clampi(value, 0, 100)
		$"../Screen/Health".value = health

func _physics_process(delta):
	seconds += delta
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	move_and_slide()
	position.x = clampf(position.x, 30, RIVER)
	if velocity.x:
		$Look.flip_h = velocity.x < 0

func sail():
	set_physics_process(false)
	$Raft.show()
	var tween := create_tween()
	tween.tween_property(self, "position:x", 890.0, 2.5)
	tween.tween_callback($Raft.hide)
	await tween.finished
	$"../Screen/Won".text = "You crossed the river in %d seconds!" % seconds
`;
export const pickupEmpty = "extends Area2D\n";
export const pickupPrint = `extends Area2D

@export var item: Item

func _ready():
	$Look.texture = item.icon
	body_entered.connect(_on_body_entered)

func _on_body_entered(_body):
	print("Found: " + item.title)
	queue_free()
`;
const pickupBag = `extends Area2D

@export var item: Item

func _ready():
	$Look.texture = item.icon
	body_entered.connect(_on_body_entered)

func _on_body_entered(body):
	body.get_node("Bag").add(item)
	queue_free()
`;
const pickupLoses = `extends Area2D

@export var item: Item
@export var count := 1

func _ready():
	$Look.texture = item.icon
	$Count.text = str(count) if count > 1 else ""
	body_entered.connect(_on_body_entered)

func _on_body_entered(body):
	body.get_node("Bag").add(item, count)
	queue_free()
`;
export const pickup = pickupLoses.replace(
  `	body.get_node("Bag").add(item, count)
	queue_free()
`,
  `	count = body.get_node("Bag").add(item, count)
	$Count.text = str(count)
	if count == 0:
		queue_free()
	else:
		print("The bag is full.")
`,
);
const bagHead = `class_name Bag
extends Node

signal changed

@export var size := 8
var slots := []

func _ready():
	slots.resize(size)
`;
export const bagSingle = `${bagHead}
## Puts things into the bag, and returns how many did not fit.
func add(item: Item, count := 1) -> int:
	for i in size:
		if count > 0 and slots[i] == null:
			slots[i] = {"item": item, "count": 1}
			count -= 1
	changed.emit()
	return count
`;
export const bagStacks = `${bagHead}
## Puts things into the bag, and returns how many did not fit.
func add(item: Item, count := 1) -> int:
	for slot in slots:
		if slot and slot.item == item:
			var fits := mini(count, item.most - slot.count)
			slot.count += fits
			count -= fits
	for i in size:
		if count > 0 and slots[i] == null:
			var fits := mini(count, item.most)
			slots[i] = {"item": item, "count": fits}
			count -= fits
	changed.emit()
	return count
`;
/** From lesson 4 on, a bag can have something in it at the start. */
const bagGift = bagStacks
  .replace(
    "@export var size := 8\n",
    "@export var size := 8\n@export var things: Array[Item]\n",
  )
  .replace(
    "	slots.resize(size)\n",
    "	slots.resize(size)\n	for item in things:\n		add(item)\n",
  );
const splitting = `
## Puts half of a stack into the first empty slot.
func split(number: int):
	var slot = slots[number]
	var empty := slots.find(null)
	if slot == null or slot.count < 2 or empty < 0:
		return
	var half := int(slot.count / 2.0)
	slot.count -= half
	slots[empty] = {"item": slot.item, "count": half}
	changed.emit()
`;
const losing = `
## Takes one thing out of a slot.
func lose(number: int):
	slots[number].count -= 1
	if slots[number].count == 0:
		slots[number] = null
	changed.emit()
`;
const counting = `
func how_many(item: Item) -> int:
	var sum := 0
	for slot in slots:
		if slot and slot.item == item:
			sum += slot.count
	return sum

func take(item: Item):
	for i in size:
		if slots[i] and slots[i].item == item:
			lose(i)
			return
`;
const listing = `
func to_list() -> Array:
	var list := []
	for slot in slots:
		list.append([slot.item.resource_path, slot.count] if slot else [])
	return list

func from_list(list: Array):
	for i in size:
		slots[i] = null
		if list[i]:
			slots[i] = {"item": load(list[i][0]), "count": int(list[i][1])}
	changed.emit()
`;
export const bagSplit = bagGift + splitting;
export const bagUse = bagSplit + losing;
export const bagCraft = bagUse + counting;
export const bagSave = bagCraft + listing;
const list = `extends Label
# Writes what is in the bag. In lesson 3, a window with pictures takes its place.

@export var bag: Bag

func _ready():
	bag.changed.connect(refresh)
	refresh()

func refresh():
	text = ""
	for slot in bag.slots:
		text += "%d %s\\n" % [slot.count, slot.item.title] if slot else "-\\n"
`;
export const slotEmpty = `extends Panel

var bag: Bag
var number := 0

func refresh():
	pass
`;
export const slotShow = `extends Panel

var bag: Bag
var number := 0

func refresh():
	var slot = bag.slots[number]
	$Icon.texture = slot.item.icon if slot else null
	$Count.text = str(slot.count) if slot and slot.count > 1 else ""
`;
export const slotTip = `${slotShow}	tooltip_text = slot.item.title + "\\n" + slot.item.text if slot else ""
`;
const slotNamed = `class_name Slot
${slotTip}`;
export const slotSwap = `${slotNamed}
func _get_drag_data(_at):
	if bag.slots[number] == null:
		return null
	var picture := TextureRect.new()
	picture.texture = $Icon.texture
	set_drag_preview(picture)
	return self

func _can_drop_data(_at, from):
	return from is Slot

func _drop_data(_at, from):
	var mine = bag.slots[number]
	bag.slots[number] = from.bag.slots[from.number]
	from.bag.slots[from.number] = mine
	bag.changed.emit()
	from.bag.changed.emit()
`;
export const slot = `${slotSwap.slice(0, slotSwap.indexOf("func _drop_data"))}func _drop_data(_at, from):
	var mine = bag.slots[number]
	var other = from.bag.slots[from.number]
	if from != self and mine and mine.item == other.item:
		var fits := mini(other.count, mine.item.most - mine.count)
		mine.count += fits
		other.count -= fits
		if other.count == 0:
			from.bag.slots[from.number] = null
	else:
		bag.slots[number] = other
		from.bag.slots[from.number] = mine
	bag.changed.emit()
	from.bag.changed.emit()

func _gui_input(event):
	if event is InputEventMouseButton and event.pressed:
		if event.button_index == MOUSE_BUTTON_RIGHT:
			bag.split(number)
`;
export const viewEmpty = `extends GridContainer

const SLOT := preload("res://slot.tscn")
@export var bag: Bag
`;
export const view = `${viewEmpty}
func _ready():
	for i in bag.size:
		var slot := SLOT.instantiate()
		slot.bag = bag
		slot.number = i
		add_child(slot)
	bag.changed.connect(refresh)
	refresh()

func refresh():
	for slot in get_children():
		slot.refresh()
`;
export const windowEmpty = "extends Panel\n";
export const window = `extends Panel

func _unhandled_key_input(event):
	if event.keycode == KEY_I and event.pressed:
		switch()

func switch():
	visible = not visible
	get_tree().paused = visible
`;
export const beltEmpty = `extends "res://view.gd"
`;
export const beltChoose = `extends "res://view.gd"

var chosen := 0
@onready var hero := bag.get_parent()

func _unhandled_key_input(event):
	if not event.pressed:
		return
	if event.keycode >= KEY_1 and event.keycode <= KEY_4:
		chosen = event.keycode - KEY_1
		refresh()

func refresh():
	super()
	for i in bag.size:
		get_child(i).modulate.a = 1.0 if i == chosen else 0.5
	var slot = bag.slots[chosen]
	hero.get_node("Hand").texture = slot.item.icon if slot else null
`;
export const belt = beltChoose.replace(
  "		refresh()\n\nfunc refresh",
  `		refresh()
	if event.keycode == KEY_SPACE:
		var slot = bag.slots[chosen]
		if slot and slot.item.use(hero):
			bag.lose(chosen)

func refresh`,
);
export const foodEmpty = `class_name Food
extends Item

@export var health := 20
`;
export const food = `${foodEmpty}
func use(hero) -> bool:
	if hero.health == 100:
		return false
	hero.health += health
	return true
`;
export const recipeEmpty = `class_name Recipe
extends Resource

@export var needs: Array[Item]
@export var makes: Item
`;
export const recipeMake = `${recipeEmpty}
func can_make(bag: Bag) -> bool:
	for item in needs:
		if bag.how_many(item) < needs.count(item):
			return false
	return true

func make(bag: Bag):
	if not can_make(bag):
		return
	for item in needs:
		bag.take(item)
	if bag.add(makes) > 0:
		# There is no place for it, so everything goes back.
		for item in needs:
			bag.add(item)
`;
export const recipeScript = `${recipeMake}
## For example "Axe: 2 Wood, 1 Stone".
func words() -> String:
	var parts := PackedStringArray()
	for item in needs:
		var part := "%d %s" % [needs.count(item), item.title]
		if not part in parts:
			parts.append(part)
	return makes.title + ": " + ", ".join(parts)
`;
const craftKey = `extends Node

@export var bag: Bag
@export var recipe: Recipe

func _unhandled_key_input(event):
	if event.keycode == KEY_C and event.pressed:
		recipe.make(bag)
`;
export const craftEmpty = `extends VBoxContainer

@export var bag: Bag
@export var recipes: Array[Recipe]
`;
export const craft = `${craftEmpty}
func _ready():
	for recipe in recipes:
		var button := Button.new()
		button.text = recipe.words()
		button.icon = recipe.makes.icon
		button.focus_mode = FOCUS_NONE
		button.pressed.connect(recipe.make.bind(bag))
		add_child(button)
	bag.changed.connect(refresh)
	refresh()

func refresh():
	for i in recipes.size():
		get_child(i).disabled = not recipes[i].can_make(bag)
`;
export const chestEmpty = `extends Area2D

@export var window: Panel
`;
export const chest = `${chestEmpty}var near := false

func _ready():
	body_entered.connect(func(_body): near = true)
	body_exited.connect(func(_body): near = false)
	window.visibility_changed.connect(func(): if not window.visible: $Screen.hide())

func _unhandled_key_input(event):
	if near and event.keycode == KEY_E and event.pressed:
		window.switch()
		$Screen.visible = window.visible
`;
export const outsideEmpty = `extends Control

const PICKUP := preload("res://pickup.tscn")
@export var hero: Node2D
`;
export const outside = `${outsideEmpty}
func _can_drop_data(_at, from):
	return from is Slot

func _drop_data(_at, from):
	var slot = from.bag.slots[from.number]
	var thing := PICKUP.instantiate()
	thing.item = slot.item
	thing.count = slot.count
	thing.position = hero.position + Vector2(100, 10)
	hero.get_node("../Things").add_child(thing)
	from.bag.slots[from.number] = null
	from.bag.changed.emit()
`;
export const campEmpty = `extends Node2D

const FILE := "user://camp.json"
const PICKUP := preload("res://pickup.tscn")
@onready var bags := [$Hero/Bag, $Hero/Belt, $Chest/Bag]
`;
export const camp = `${campEmpty}
func _ready():
	if FileAccess.file_exists(FILE):
		read()
	for bag in bags:
		bag.changed.connect(save, CONNECT_DEFERRED)

func save():
	var data := {"bags": [], "things": []}
	for bag in bags:
		data.bags.append(bag.to_list())
	for thing in $Things.get_children():
		if thing.count > 0:
			data.things.append([thing.item.resource_path, thing.count, thing.position.x, thing.position.y])
	FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify(data))

func read():
	var data = JSON.parse_string(FileAccess.get_file_as_string(FILE))
	for i in bags.size():
		bags[i].from_list(data.bags[i])
	for thing in $Things.get_children():
		thing.free()
	for one in data.things:
		var thing := PICKUP.instantiate()
		thing.item = load(one[0])
		thing.count = one[1]
		thing.position = Vector2(one[2], one[3])
		$Things.add_child(thing)
`;
const tree = `extends Node2D

const PICKUP := preload("res://pickup.tscn")
var strikes := 3

func chop():
	strikes -= 1
	var tween := create_tween()
	tween.tween_property(self, "rotation", 0.06, 0.06)
	tween.tween_property(self, "rotation", 0.0, 0.15)
	if strikes > 0:
		return
	var thing := PICKUP.instantiate()
	thing.item = load("res://wood.tres")
	thing.count = 3
	thing.position = position - Vector2(0, 36)
	$"../../Things".add_child(thing)
	queue_free()
`;
export const axeEmpty = `class_name Axe
extends Item
`;
export const axe = `${axeEmpty}
func use(hero) -> bool:
	for tree in hero.get_tree().get_nodes_in_group("trees"):
		if absf(tree.position.x - hero.position.x) < 90:
			tree.chop()
	return false
`;
const raft = `class_name Raft
extends Item

func use(hero) -> bool:
	if hero.position.x < hero.RIVER - 60:
		return false
	hero.sail()
	return true
`;

// ---------- Scenes ----------
const withItems = game.sceneWith(pictures);
/** Finds the items and recipes, too, and tells Godot which values are nodes. */
const scene = (...parts) => {
  const text = withItems(...parts).replace(
    /^(\[node [^\]]*)\]((?:\n(?!\[).*)*)/gm,
    (all, head, body) => {
      const paths = [...body.matchAll(/^(\w+) = NodePath\(/gm)].map(
        (match) => `"${match[1]}"`,
      );
      return paths.length
        ? `${head} node_paths=PackedStringArray(${paths.join(", ")})]${body}`
        : all;
    },
  );
  const lines = [
    ...new Set(
      [...text.matchAll(/ExtResource\("(\w+?)_(item|recipe)"\)/g)].map(
        ([, id, kind]) =>
          `[ext_resource type="Resource" path="res://${id}${kind === "recipe" ? "_recipe" : ""}.tres" id="${id}_${kind}"]`,
      ),
    ),
  ];
  if (!lines.length) return text;
  return text.replace(
    "[gd_scene format=3]\n\n",
    `[gd_scene format=3]\n\n${lines.join("\n")}\n`,
  );
};
const label = (name, x, y, w, h, size, parent, text = "", more = "") =>
  node(
    name,
    "Label",
    `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + w}.0\noffset_bottom = ${y + h}.0\ntheme_override_colors/font_color = Color(1, 1, 1, 1)\ntheme_override_colors/font_outline_color = Color(0.15, 0.2, 0.3, 1)\ntheme_override_constants/outline_size = 9\ntheme_override_font_sizes/font_size = ${size}${text && `\ntext = "${text}"`}${more && "\n" + more}`,
    parent,
  );
const flat = (id, color, border) =>
  `[sub_resource type="StyleBoxFlat" id="${id}"]\nbg_color = ${color}\nborder_width_left = 3\nborder_width_top = 3\nborder_width_right = 3\nborder_width_bottom = 3\nborder_color = ${border}\ncorner_radius_top_left = 8\ncorner_radius_top_right = 8\ncorner_radius_bottom_right = 8\ncorner_radius_bottom_left = 8`;
const slotScene = scene(
  [
    node(
      "Icon",
      "TextureRect",
      "offset_left = 10.0\noffset_top = 10.0\noffset_right = 74.0\noffset_bottom = 74.0\nmouse_filter = 2",
    ),
    label(
      "Count",
      34,
      46,
      44,
      36,
      26,
      ".",
      "",
      "horizontal_alignment = 2\nmouse_filter = 2",
    ),
  ],
  [flat("back", "Color(0.24, 0.27, 0.34, 1)", "Color(0.5, 0.55, 0.65, 1)")],
  `[node name="Slot" type="Panel"]\ncustom_minimum_size = Vector2(84, 84)\ntheme_override_styles/panel = SubResource("back")\n${uses("slot")}`,
);
const pickupScene = (count) =>
  scene(
    [
      node("Look", "Sprite2D"),
      node("Shape", "CollisionShape2D", shape("round")),
      ...(count
        ? [
            label(
              "Count",
              4,
              4,
              44,
              36,
              26,
              ".",
              "",
              "horizontal_alignment = 2",
            ),
          ]
        : []),
    ],
    ['[sub_resource type="CircleShape2D" id="round"]\nradius = 26.0'],
    `[node name="Pickup" type="Area2D"]\n${uses("pickup")}`,
  );
const heroScene = ({ bag, belt: holds, raft: sails, gift = [], size = 8 }) =>
  scene(
    [
      node("Look", "Sprite2D", 'texture = ExtResource("hero")'),
      node("Shape", "CollisionShape2D", shape("body")),
      ...(bag
        ? [
            node(
              "Bag",
              "Node",
              [
                uses("bag"),
                ...(size !== 8 ? [`size = ${size}`] : []),
                ...(gift.length ? [filled(gift)] : []),
              ].join("\n"),
            ),
          ]
        : []),
      ...(holds
        ? [
            node("Belt", "Node", `${uses("bag")}\nsize = 4`),
            node(
              "Hand",
              "Sprite2D",
              `${at(34, 12)}\nscale = Vector2(0.8, 0.8)`,
            ),
          ]
        : []),
      ...(sails
        ? [
            node(
              "Raft",
              "Sprite2D",
              `visible = false\n${at(0, 36)}\nscale = Vector2(2, 2)\ntexture = ExtResource("raft")`,
            ),
          ]
        : []),
    ],
    [
      '[sub_resource type="CapsuleShape2D" id="body"]\nradius = 20.0\nheight = 92.0',
    ],
    `[node name="Hero" type="CharacterBody2D"]\n${uses("hero")}`,
  );
const filled = (ids, name = "things", type = "item") =>
  `${name} = Array[ExtResource("${type}_script")]([${ids.map((id) => `ExtResource("${id}_${type}")`).join(", ")}])`;
const panel = (name, x, parent, title, tall = 252, more = "", top = 24) => [
  node(
    name,
    "Panel",
    `${more}offset_left = ${x}.0\noffset_top = ${top}.0\noffset_right = ${x + 388}.0\noffset_bottom = ${top + tall}.0\ntheme = SubResource("big")\ntheme_override_styles/panel = SubResource("window")`,
    parent,
  ),
  label(
    "Title",
    20,
    8,
    300,
    40,
    26,
    `${parent}/${name}`.replace("./", ""),
    title,
  ),
];
const big = '[sub_resource type="Theme" id="big"]\ndefault_font_size = 20';
const red =
  '[sub_resource type="StyleBoxFlat" id="red"]\nbg_color = Color(0.85, 0.28, 0.24, 1)';
const windowBox = flat(
  "window",
  "Color(0.14, 0.16, 0.22, 0.96)",
  "Color(0.36, 0.42, 0.54, 1)",
);
const grid = (name, parent, bag, columns, more) =>
  node(
    name,
    "GridContainer",
    `${more}\ntheme_override_constants/h_separation = 4\ntheme_override_constants/v_separation = 4\n${columns > 1 ? `columns = ${columns}\n` : ""}${uses(name === "BeltView" ? "belt" : "view")}\nbag = NodePath("${bag}")`,
    parent,
  );
const inWindow =
  "offset_left = 20.0\noffset_top = 54.0\noffset_right = 368.0\noffset_bottom = 226.0";
const chestScene = (gift) =>
  scene(
    [
      node("Look", "Sprite2D", 'texture = ExtResource("chest")'),
      node("Shape", "CollisionShape2D", shape("box")),
      node("Bag", "Node", `${uses("bag")}\n${filled(gift)}`),
      node("Screen", "CanvasLayer", "layer = 2\nvisible = false"),
      ...panel("Window", 60, "Screen", "Chest", 252, "", 74),
      grid("View", "Screen/Window", "../../../Bag", 4, inWindow),
    ],
    [fight.box("box", 120, 100), windowBox, big],
    `[node name="Chest" type="Area2D"]\nprocess_mode = 3\n${uses("chest")}`,
  );
const stage = (river) => [
  node(
    "Sky",
    "ColorRect",
    "offset_right = 960.0\noffset_bottom = 540.0\nmouse_filter = 2\ncolor = Color(0.62, 0.8, 0.93, 1)",
  ),
  node(
    "Ground",
    "Sprite2D",
    `${at(480, 490)}\ntexture = ExtResource("ground")\ntexture_repeat = 2\nregion_enabled = true\nregion_rect = Rect2(0, 0, 960, 100)`,
  ),
  ...(river
    ? [
        node(
          "River",
          "ColorRect",
          "offset_left = 740.0\noffset_top = 452.0\noffset_right = 850.0\noffset_bottom = 540.0\nmouse_filter = 2\ncolor = Color(0.25, 0.55, 0.85, 1)",
        ),
        node(
          "Flag",
          "Sprite2D",
          `${at(930, 368)}\ntexture = ExtResource("flag")`,
        ),
      ]
    : []),
];
const things = (list) => [
  node("Things", "Node2D"),
  ...list.map(
    ([id, x, count = 1], n) =>
      `[node name="Thing${n + 1}" parent="Things" instance=ExtResource("pickup_scene")]\n${at(x, 404)}${id ? `\nitem = ExtResource("${id}_item")` : ""}${count > 1 ? `\ncount = ${count}` : ""}`,
  ),
];
const heroAt = (x) =>
  `[node name="Hero" parent="." instance=ExtResource("hero_scene")]\n${at(x, 394)}`;
/** The camp, with the parts that a lesson has already. */
const main = ({
  hero: x = 480,
  lies = [],
  words = false,
  open = undefined,
  tall = 252,
  columns = 4,
  always = true,
  belt: holds = false,
  health = false,
  key = "",
  recipes = undefined,
  chest: stands = false,
  outside: drops = false,
  camp: saves = false,
  river = false,
}) =>
  scene(
    [
      ...stage(river),
      ...(river
        ? [
            node("Trees", "Node2D"),
            ...[250, 400].map((left, n) =>
              node(
                "Tree" + (n + 1),
                "Node2D",
                `${at(left, 440)}\n${uses("tree")}`,
                "Trees",
              ).replace("]", ' groups=["trees"]]'),
            ),
            ...[1, 2].map((n) =>
              node(
                "Look",
                "Sprite2D",
                `${at(0, -126)}\ntexture = ExtResource("tree")`,
                "Trees/Tree" + n,
              ),
            ),
          ]
        : []),
      ...(stands
        ? [
            `[node name="Chest" parent="." instance=ExtResource("chest_scene")]\n${at(110, 400)}\nwindow = NodePath("../Screen/Window")`,
          ]
        : []),
      ...things(lies),
      heroAt(x),
      ...(key
        ? [
            node(
              "Craft",
              "Node",
              `${uses("craft")}\nbag = NodePath("../Hero/Bag")\nrecipe = ExtResource("${key}_recipe")`,
            ),
          ]
        : []),
      ...(words || open !== undefined || holds
        ? [node("Screen", "CanvasLayer", always ? "process_mode = 3" : "")]
        : []),
      ...(words
        ? [
            label("Title", 24, 12, 300, 40, 26, "Screen", "In the bag:"),
            label(
              "List",
              24,
              48,
              300,
              260,
              24,
              "Screen",
              "",
              `${uses("list")}\nbag = NodePath("../../Hero/Bag")`,
            ),
          ]
        : []),
      ...(health
        ? [
            node(
              "Health",
              "ProgressBar",
              'offset_left = 24.0\noffset_top = 20.0\noffset_right = 324.0\noffset_bottom = 52.0\ntheme_override_font_sizes/font_size = 20\ntheme_override_styles/fill = SubResource("red")\nvalue = 40.0',
              "Screen",
            ),
          ]
        : []),
      ...(river
        ? [
            label(
              "Won",
              130,
              120,
              700,
              60,
              36,
              "Screen",
              "",
              "horizontal_alignment = 1",
            ),
          ]
        : []),
      ...(drops
        ? [
            node(
              "Outside",
              "Control",
              `offset_right = 960.0\noffset_bottom = 540.0\n${uses("outside")}\nhero = NodePath("../../Hero")`,
              "Screen",
            ),
          ]
        : []),
      ...(holds
        ? [
            grid(
              "BeltView",
              "Screen",
              "../../Hero/Belt",
              4,
              "offset_left = 306.0\noffset_top = 450.0\noffset_right = 654.0\noffset_bottom = 534.0",
            ),
          ]
        : []),
      ...(open !== undefined
        ? [
            ...panel(
              "Window",
              512,
              "Screen",
              "Bag",
              tall,
              open === true ? "" : open === false ? "visible = false\n" : "",
            ).map((text, n) =>
              n || open === "bare" ? text : text + "\n" + uses("window"),
            ),
            grid(
              "View",
              "Screen/Window",
              "../../../Hero/Bag",
              columns,
              inWindow,
            ),
            ...(recipes
              ? [
                  node(
                    "Craft",
                    "VBoxContainer",
                    `offset_left = 20.0\noffset_top = 242.0\noffset_right = 368.0\noffset_bottom = 402.0\n${uses("craft")}\nbag = NodePath("../../../Hero/Bag")\n${filled(recipes, "recipes", "recipe")}`,
                    "Screen/Window",
                  ),
                ]
              : []),
          ]
        : []),
    ].filter(Boolean),
    [...(open !== undefined ? [windowBox, big] : []), ...(health ? [red] : [])],
    `[node name="Main" type="Node2D"]${saves ? "\n" + uses("camp") : ""}`,
  );
const cardScene = (full) =>
  scene(
    [
      ...stage(false),
      node(
        "Card",
        "Panel",
        'offset_left = 280.0\noffset_top = 90.0\noffset_right = 680.0\noffset_bottom = 390.0\ntheme_override_styles/panel = SubResource("window")',
      ),
      node(
        "Icon",
        "TextureRect",
        "offset_left = 136.0\noffset_top = 24.0\noffset_right = 264.0\noffset_bottom = 152.0\nexpand_mode = 1",
        "Card",
      ),
      label(
        "Title",
        20,
        160,
        360,
        50,
        34,
        "Card",
        "",
        "horizontal_alignment = 1",
      ),
      label(
        "Text",
        20,
        212,
        360,
        70,
        24,
        "Card",
        "",
        "horizontal_alignment = 1",
      ),
    ],
    [windowBox],
    `[node name="Main" type="Node2D"]\n${uses("card")}${full ? '\nitem = ExtResource("apple_item")' : ""}`,
  );

// ---------- The tasks ----------
const same = (files, start, end) => ({
  start: { ...files, ...start },
  end: { ...files, ...end },
});
const three = ["apple", "wood", "stone"];
/** 1 to 3: a hero, things on the ground, and a bag. */
const early = (options, more, bagOptions = {}) => ({
  "main.tscn": main(options),
  "hero.tscn": heroScene({ bag: true, ...bagOptions }),
  "hero.gd": hero,
  "item.gd": itemScript,
  "pickup.tscn": pickupScene(true),
  "pickup.gd": pickup,
  "bag.gd": bagStacks,
  ...items(three),
  ...more,
});
const row = [
  ...["wood", "apple", "wood", "stone", "apple", "wood"],
  ...["apple", "stone", "wood", "apple", "stone", "wood"],
].map((id, n) => [id, 190 + n * 62]);
const piles = [
  ["wood", 260, 8],
  ["apple", 420, 2],
  ["wood", 580, 8],
];
const shown = { "slot.tscn": slotScene, "slot.gd": slotTip, "view.gd": view };
const some = [
  ["apple", 300],
  ["wood", 420, 4],
  ["stone", 560, 2],
  ["wood", 700, 7],
];
const windowed = { ...shown, "window.gd": window };
/** 4 and later: the bag is full of things at the start. */
const later = (options, more, bagOptions = {}) => ({
  ...early(options, {}, bagOptions),
  ...windowed,
  "bag.gd": bagCraft,
  "slot.gd": slot,
  ...more,
});
const many = (id, count) => Array(count).fill(id);
const mixed = [...many("wood", 6), ...many("apple", 5), ...many("stone", 3)];
const parted = [...many("wood", 13), ...many("apple", 5)];
const withBelt = {
  belt: true,
  gift: ["apple", "apple", "wood", "stone", "apple"],
};
const useful = {
  "hero.gd": heroHealth,
  "item.gd": itemUse,
  "belt.gd": belt,
  "food.gd": food,
  ...items(three, { apple: item("apple", "food") }),
};
const crafting = {
  ...useful,
  ...items(["axe", "torch", "rope"]),
  "recipe.gd": recipeScript,
  "axe_recipe.tres": recipe("axe", ["wood", "wood", "stone"]),
  "torch_recipe.tres": recipe("torch", ["wood", "rope"]),
  "craft.gd": craft,
};
const world = {
  open: false,
  tall: 414,
  belt: true,
  health: true,
  recipes: ["axe", "torch"],
  chest: true,
};
const chestFiles = {
  ...crafting,
  "chest.tscn": chestScene(["rope", "rope", "apple", "apple"]),
  "chest.gd": chest,
};
const lying = [
  ["wood", 420, 4],
  ["stone", 560, 2],
];
export const projects = {
  "1-s1": {
    start: {
      "main.tscn": cardScene(false),
      "card.gd": card,
      "item.gd": itemEmpty,
    },
    end: {
      "main.tscn": cardScene(true),
      "card.gd": card,
      "item.gd": itemScript,
      ...items(["apple"]),
    },
  },
  "1-s2": same(
    {
      "hero.tscn": heroScene({}),
      "hero.gd": hero,
      "item.gd": itemScript,
      "pickup.tscn": pickupScene(false),
      ...items(three),
    },
    {
      "pickup.gd": pickupEmpty,
      "main.tscn": main({
        hero: 120,
        lies: [
          ["", 340],
          ["", 520],
          ["", 700],
        ],
      }),
    },
    {
      "pickup.gd": pickupPrint,
      "main.tscn": main({
        hero: 120,
        lies: [
          ["apple", 340],
          ["wood", 520],
          ["stone", 700],
        ],
      }),
    },
  ),
  "2-s1": same(
    early(
      { hero: 80, lies: row, words: true },
      { "list.gd": list, "pickup.gd": pickupBag },
    ),
    { "bag.gd": bagSingle },
    { "bag.gd": bagStacks },
  ),
  "2-s2": same(
    early(
      { hero: 80, lies: piles, words: true },
      { "list.gd": list },
      { size: 2 },
    ),
    { "pickup.gd": pickupLoses },
    { "pickup.gd": pickup },
  ),
  "3-s1": same(
    early({}, { "slot.tscn": slotScene }),
    {
      "main.tscn": main({ hero: 80, lies: some, open: "bare", columns: 1 }),
      "slot.gd": slotEmpty,
      "view.gd": viewEmpty,
    },
    {
      "main.tscn": main({ hero: 80, lies: some, open: "bare" }),
      "slot.gd": slotShow,
      "view.gd": view,
    },
  ),
  "3-s2": same(
    early({}, shown),
    {
      "main.tscn": main({ hero: 80, lies: some, open: true, always: false }),
      "slot.gd": slotShow,
      "window.gd": windowEmpty,
    },
    {
      "main.tscn": main({ hero: 80, lies: some, open: false }),
      "slot.gd": slotTip,
      "window.gd": window,
    },
  ),
  "4-s1": same(
    later({ hero: 200, open: true }, { "bag.gd": bagGift }, { gift: mixed }),
    { "slot.gd": slotNamed },
    { "slot.gd": slotSwap },
  ),
  "4-s2": same(
    later({ hero: 200, open: true }, {}, { gift: parted }),
    { "slot.gd": slotSwap, "bag.gd": bagGift },
    { "slot.gd": slot, "bag.gd": bagSplit },
  ),
  "5-s1": same(
    later(
      { hero: 200, open: true, belt: true },
      { "bag.gd": bagSplit },
      withBelt,
    ),
    { "belt.gd": beltEmpty },
    { "belt.gd": beltChoose },
  ),
  "5-s2": same(
    later(
      { hero: 200, open: true, belt: true, health: true },
      useful,
      withBelt,
    ),
    { "food.gd": foodEmpty, "belt.gd": beltChoose, "bag.gd": bagUse },
    { "food.gd": food, "belt.gd": belt, "bag.gd": bagUse },
  ),
  "6-s1": same(
    later(
      { hero: 200, open: true, belt: true, health: true, key: "axe" },
      { ...useful, ...items(["axe"]), "craft.gd": craftKey },
      { belt: true, gift: [...many("wood", 5), ...many("stone", 2)] },
    ),
    { "recipe.gd": recipeEmpty, "axe_recipe.tres": recipe("axe", []) },
    {
      "recipe.gd": recipeMake,
      "axe_recipe.tres": recipe("axe", ["wood", "wood", "stone"]),
    },
  ),
  "6-s2": same(
    later({}, crafting, {
      belt: true,
      gift: [...many("wood", 5), ...many("stone", 2), "rope"],
    }),
    {
      "craft.gd": craftEmpty,
      "main.tscn": main({
        ...world,
        ...{ hero: 200, open: true, chest: false, recipes: ["axe"] },
      }),
    },
    {
      "craft.gd": craft,
      "main.tscn": main({ ...world, hero: 200, open: true, chest: false }),
    },
  ),
  "7-s1": same(
    later({ ...world, hero: 330, lies: lying }, chestFiles, { belt: true }),
    { "chest.gd": chestEmpty },
    { "chest.gd": chest },
  ),
  "7-s2": same(
    later({ ...world, hero: 330, lies: lying, outside: true }, chestFiles, {
      belt: true,
    }),
    { "outside.gd": outsideEmpty },
    { "outside.gd": outside },
  ),
  "8-s1": same(
    later(
      { ...world, hero: 330, lies: lying, outside: true, camp: true },
      { ...chestFiles, "outside.gd": outside },
      { belt: true },
    ),
    { "camp.gd": campEmpty, "bag.gd": bagCraft },
    { "camp.gd": camp, "bag.gd": bagSave },
  ),
  "8-s2": same(
    later(
      {
        ...world,
        ...{ hero: 560, outside: true, river: true, recipes: ["axe", "raft"] },
        lies: [
          ["wood", 480, 2],
          ["stone", 640],
        ],
      },
      {
        ...chestFiles,
        ...items(["raft", "axe", "rope"], {
          raft: item("raft", "raft"),
          axe: item("axe", "axe"),
        }),
        "torch.tres": undefined,
        "torch_recipe.tres": undefined,
        "outside.gd": outside,
        "tree.gd": tree,
        "raft.gd": raft,
        "hero.gd": heroRiver,
        "chest.tscn": chestScene(["rope", "apple", "apple"]),
      },
      { belt: true, raft: true },
    ),
    { "axe.gd": axeEmpty, "raft_recipe.tres": recipe("raft", []) },
    {
      "axe.gd": axe,
      "raft_recipe.tres": recipe("raft", [...many("wood", 4), "rope"]),
    },
  ),
};
/** All files of a task, with the pictures that it needs. */
export function filesOf(task, when = "start") {
  const files = Object.fromEntries(
    Object.entries(projects[task][when]).filter(([, text]) => text),
  );
  const text = Object.values(files).join("\n");
  const used = Object.entries(pictures).filter(
    ([file]) =>
      text.includes(`res://${file}`) ||
      (file === "apple.svg" && task === "1-s1"),
  );
  return { ...Object.fromEntries(used), ...files };
}
export const renderer = () => "gl_compatibility";
