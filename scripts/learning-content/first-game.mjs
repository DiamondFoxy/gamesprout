// The projects of the lessons 4 to 8 of Godot 4 Fundamentals: one small game that grows
// from lesson to lesson. The lessons, the videos and the downloads all use them.
import * as fight from "./hitboxes.mjs";
import * as sound from "./sound.mjs";

const { at, box, look, node, shape, svg, uses } = fight;
/** High enough for two tiles, which are 128 pixels. */
const walk = fight.walk.replace("-560.0", "-700.0");
export const pictures = {
  "hero.svg": fight.pictures["hero.svg"],
  "ground.svg": fight.pictures["ground.svg"],
  "coin.svg": sound.pictures["coin.svg"],
  "grass.svg": svg(
    64,
    64,
    `<path d="M0 0h64v64H0z" fill="#6b5238"/><path d="M0 0h64v14l-8 8-8-8-8 8-8-8-8 8-8-8-8 8-8-8z" fill="#5fa04e"/>`,
  ),
  "earth.svg": svg(
    64,
    64,
    `<path d="M0 0h64v64H0z" fill="#6b5238"/><path d="M12 14h12v8H12zM38 34h14v8H38zM16 46h10v7H16z" fill="#5a442e"/>`,
  ),
  "stone.svg": svg(
    64,
    64,
    `<path d="M0 0h64v64H0z" fill="#8a95a3"/><path d="M0 0h64v6H0zM0 30h64v5H0zM29 6h5v24h-5zM12 35h5v29h-5zM46 35h5v29h-5z" fill="#6c7785"/>`,
  ),
};

/** Joins nodes to a scene, and finds the pictures, scripts and scenes that it needs. */
export const sceneWith =
  (pictures) =>
  (nodes, own = [], root = '[node name="Main" type="Node2D"]') => {
    const text = [...own, root, ...nodes].join("\n\n");
    const used = (end) => [
      ...new Set(
        [
          ...text.matchAll(new RegExp(`ExtResource\\("(\\w+)${end}"\\)`, "g")),
        ].map((match) => match[1]),
      ),
    ];
    const line = (type, file, id) =>
      `[ext_resource type="${type}" path="res://${file}" id="${id}"]`;
    const needs = [
      ...Object.keys(pictures)
        .map((file) => file.slice(0, -4))
        .filter((id) => text.includes(`ExtResource("${id}")`))
        .map((id) => line("Texture2D", id + ".svg", id)),
      ...used("_script").map((id) =>
        line("Script", id + ".gd", id + "_script"),
      ),
      ...used("_scene").map((id) =>
        line("PackedScene", id + ".tscn", id + "_scene"),
      ),
    ];
    return (
      ["[gd_scene format=3]", needs.join("\n"), text]
        .filter(Boolean)
        .join("\n\n") + "\n"
    );
  };
const scene = sceneWith(pictures);
export const copy = (name, id, x, y, parent = ".") =>
  `[node name="${name}" parent="${parent}" instance=ExtResource("${id}_scene")]\n${at(x, y)}`;
export const sky = (width) =>
  node(
    "Sky",
    "ColorRect",
    `offset_right = ${width}.0\noffset_bottom = 540.0\nmouse_filter = 2\ncolor = Color(0.62, 0.8, 0.93, 1)`,
  );
export const ground = (width) => [
  node("Ground", "StaticBody2D", at(width / 2, 490)),
  look(
    "ground",
    "Ground",
    `texture_repeat = 2\nregion_enabled = true\nregion_rect = Rect2(0, 0, ${width}, 100)`,
  ),
  node("Shape", "CollisionShape2D", shape("ground_box"), "Ground"),
];

// ---------- The hero and the coin ----------
const body = `[sub_resource type="CapsuleShape2D" id="body"]\nradius = 20.0\nheight = 92.0`;
export const LIMITS = { right: 2560, bottom: 540 };
const camera = node(
  "Camera",
  "Camera2D",
  `limit_left = 0\nlimit_top = 0\nlimit_right = ${LIMITS.right}\nlimit_bottom = ${LIMITS.bottom}\nposition_smoothing_enabled = true`,
);
const hero = (withCamera = false) =>
  scene(
    [
      node("Look", "Sprite2D", 'texture = ExtResource("hero")'),
      node("Body", "CollisionShape2D", shape("body")),
      ...(withCamera ? [camera] : []),
    ],
    [body],
    `[node name="Hero" type="CharacterBody2D"]\n${uses("hero")}`,
  );
export const heroOwnKeys = walk.replace('"ui_up"', '"jump"');
export const coinSimple = `extends Area2D

func _ready():
	body_entered.connect(_on_body_entered)

func _on_body_entered(_body):
	queue_free()
`;
export const coinTells = `extends Area2D

signal taken

func _ready():
	body_entered.connect(_on_body_entered)

func _on_body_entered(_body):
	taken.emit()
	queue_free()
`;
const coin = (scripted, scale = 1) =>
  scene(
    [
      node(
        "Look",
        "Sprite2D",
        `${scale === 1 ? "" : `scale = Vector2(${scale}, ${scale})\n`}texture = ExtResource("coin")`,
      ),
      node("Shape", "CollisionShape2D", shape("circle")),
    ],
    [`[sub_resource type="CircleShape2D" id="circle"]\nradius = 20.0`],
    `[node name="Coin" type="Area2D"]${scripted ? "\n" + uses("coin") : ""}`,
  );

// ---------- The first level, with a plain ground ----------
const plainOwn = (width) => [box("ground_box", width, 100)];
const field = (coins, width = 960) =>
  scene(
    [
      sky(width),
      ...ground(width),
      copy("Hero", "hero", 140, 380),
      ...coins.map(([x, y], i) =>
        copy(i ? "Coin" + (i + 1) : "Coin", "coin", x, y),
      ),
    ],
    plainOwn(width),
  );
export const places = [
  [400, 400],
  [560, 320],
  [720, 400],
];
const long = [...places, [1100, 330], [1500, 400], [1900, 320], [2300, 400]];

// ---------- The level from tiles ----------
/** Every cell as x, y and the tile: 0 grass, 1 earth, 2 stone. */
const row = (from, to, y, tile) =>
  Array.from({ length: to - from + 1 }, (_, i) => [from + i, y, tile]);
export const painted = [
  ...row(0, 14, 7, 0),
  ...row(0, 14, 8, 1),
  ...row(6, 8, 5, 2),
  ...row(10, 12, 3, 2),
];
const wideTiles = [
  ...painted,
  ...row(17, 39, 7, 0),
  ...row(17, 39, 8, 1),
  ...row(20, 22, 5, 2),
  ...row(24, 26, 3, 2),
  ...row(31, 34, 5, 2),
];
/** The cells as Godot saves them: a version, and twelve bytes for each cell. */
const bytes = (cells) =>
  [
    [0, 0],
    ...cells.map(([x, y, tile]) =>
      [x, y, tile, 0, 0, 0].flatMap((n) => [n & 255, (n >> 8) & 255]),
    ),
  ]
    .flat()
    .join(", ");
const names = ["grass", "earth", "stone"];
const tileset = (solid) => [
  ...names.map(
    (name) =>
      `[sub_resource type="TileSetAtlasSource" id="${name}_source"]\ntexture = ExtResource("${name}")\ntexture_region_size = Vector2i(64, 64)\n0:0/0 = 0${solid ? "\n0:0/0/physics_layer_0/polygon_0/points = PackedVector2Array(-32, -32, 32, -32, 32, 32, -32, 32)" : ""}`,
  ),
  `[sub_resource type="TileSet" id="tileset"]\ntile_size = Vector2i(64, 64)\n${solid ? "physics_layer_0/collision_layer = 1\n" : ""}${names.map((name, n) => `sources/${n} = SubResource("${name}_source")`).join("\n")}`,
];
const tiles = (cells) =>
  node(
    "Tiles",
    "TileMapLayer",
    `tile_map_data = PackedByteArray(${bytes(cells)})\ntile_set = SubResource("tileset")`,
  );
const tileLevel = ({ cells, solid = false }) =>
  scene(
    [
      sky(960),
      ...(cells ? [tiles(cells)] : []),
      copy("Hero", "hero", 140, 300),
    ],
    cells ? tileset(solid) : [],
  );
const treasure = [
  [330, 410],
  [448, 280],
  [704, 150],
  [1200, 410],
  [1376, 280],
  [1632, 150],
  [2080, 280],
];
const hud = [
  node("Hud", "CanvasLayer"),
  node(
    "Points",
    "Label",
    'offset_left = 24.0\noffset_top = 16.0\noffset_right = 300.0\noffset_bottom = 60.0\ntheme_override_font_sizes/font_size = 32\ntext = "Coins: 0"',
    "Hud",
  ),
];
const level = (counts) =>
  scene(
    [
      sky(LIMITS.right),
      tiles(wideTiles),
      node("Coins", "Node2D"),
      ...treasure.map(([x, y], i) =>
        copy("Coin" + (i + 1), "coin", x, y, "Coins"),
      ),
      copy("Hero", "hero", 140, 300),
      ...(counts ? hud : []),
    ],
    tileset(true),
    `[node name="Main" type="Node2D"]\n${uses("main")}`,
  );
export const mainEmpty = "extends Node2D\n";
export const mainCounts = `extends Node2D

var points := 0

func _ready():
	for coin in $Coins.get_children():
		coin.taken.connect(_on_coin_taken)

func _on_coin_taken():
	points += 1
	$Hud/Points.text = "Coins: %d" % points
`;

// ---------- The menu ----------
export const menuScript = `extends Control

func _ready():
	$Buttons/Start.pressed.connect(_on_start_pressed)
	$Buttons/Quit.pressed.connect(_on_quit_pressed)

func _on_start_pressed():
	get_tree().change_scene_to_file("res://main.tscn")

func _on_quit_pressed():
	get_tree().quit()
`;
const full =
  "layout_mode = 3\nanchors_preset = 15\nanchor_right = 1.0\nanchor_bottom = 1.0";
const button = (name) =>
  node(name, "Button", `layout_mode = 2\ntext = "${name}"`, "Buttons");
const menu = (ready) =>
  scene(
    [
      node(
        "Sky",
        "ColorRect",
        "layout_mode = 0\noffset_right = 960.0\noffset_bottom = 540.0\ncolor = Color(0.16, 0.24, 0.4, 1)",
      ),
      node(
        "Title",
        "Label",
        'layout_mode = 0\noffset_left = 230.0\noffset_top = 90.0\noffset_right = 730.0\noffset_bottom = 180.0\ntheme_override_font_sizes/font_size = 64\ntext = "Coin Run"\nhorizontal_alignment = 1',
      ),
      node(
        "Buttons",
        "VBoxContainer",
        "layout_mode = 0\noffset_left = 380.0\noffset_top = 240.0\noffset_right = 580.0\noffset_bottom = 420.0\ntheme_override_constants/separation = 16",
      ),
      ...(ready ? [button("Start"), button("Quit")] : []),
    ],
    [],
    `[node name="Menu" type="Control"]\n${full}${ready ? "\n" + uses("menu") : ""}`,
  );

// ---------- The results of the lessons 1 and 2 ----------
export const basics = {
  player: {
    "player.tscn": `[gd_scene format=3]

[ext_resource type="Texture2D" path="res://icon.svg" id="icon"]

[sub_resource type="CapsuleShape2D" id="body"]
radius = 60.0
height = 124.0

[node name="Player" type="CharacterBody2D"]

[node name="Sprite2D" type="Sprite2D" parent="."]
texture = ExtResource("icon")

[node name="CollisionShape2D" type="CollisionShape2D" parent="."]
shape = SubResource("body")
`,
  },
  control: {
    "control.tscn": `[gd_scene format=3]

[ext_resource type="Script" path="res://control.gd" id="script"]

[node name="Control" type="Control"]
layout_mode = 3
anchors_preset = 15
anchor_right = 1.0
anchor_bottom = 1.0
script = ExtResource("script")

[node name="Button" type="Button" parent="."]
layout_mode = 0
offset_right = 90.0
offset_bottom = 31.0
text = "Press me"

[node name="Label" type="Label" parent="."]
layout_mode = 0
offset_top = 60.0
offset_right = 200.0
offset_bottom = 83.0

[connection signal="pressed" from="Button" to="." method="_on_button_pressed"]
`,
  },
};

// ---------- The tasks ----------
const first = { "hero.gd": walk, "hero.tscn": hero() };
const withCoin = { ...first, "coin.tscn": coin(false) };
const collected = {
  ...first,
  "coin.gd": coinSimple,
  "coin.tscn": coin(true, 1.5),
};
const moving = { "hero.gd": heroOwnKeys, "hero.tscn": hero(true) };
const game = { ...moving, "coin.gd": coinTells, "coin.tscn": coin(true, 1.5) };
const counted = { ...game, "main.gd": mainCounts, "main.tscn": level(true) };
const playable = { ...counted, "menu.gd": menuScript, "menu.tscn": menu(true) };
export const projects = {
  "4-s1": {
    start: { ...first, "main.tscn": field([]) },
    end: { ...withCoin, "main.tscn": field(places) },
  },
  "4-s2": {
    start: { ...withCoin, "main.tscn": field(places) },
    end: { ...collected, "main.tscn": field(places) },
  },
  "5-s1": {
    start: { ...collected, "main.tscn": field(places) },
    end: { ...collected, "hero.gd": heroOwnKeys, "main.tscn": field(places) },
  },
  "5-s2": {
    start: {
      ...collected,
      "hero.gd": heroOwnKeys,
      "main.tscn": field(long, LIMITS.right),
    },
    end: {
      ...collected,
      ...moving,
      "main.tscn": field(long, LIMITS.right),
    },
  },
  "6-s1": {
    start: { ...first, "hero.gd": heroOwnKeys, "main.tscn": tileLevel({}) },
    end: {
      ...first,
      "hero.gd": heroOwnKeys,
      "main.tscn": tileLevel({ cells: painted }),
    },
  },
  "6-s2": {
    start: {
      ...first,
      "hero.gd": heroOwnKeys,
      "main.tscn": tileLevel({ cells: painted }),
    },
    end: {
      ...first,
      "hero.gd": heroOwnKeys,
      "main.tscn": tileLevel({ cells: painted, solid: true }),
    },
  },
  "7-s1": {
    start: { ...game, "main.gd": mainEmpty, "main.tscn": level(false) },
    end: counted,
  },
  "7-s2": {
    start: { ...counted, "menu.tscn": menu(false) },
    end: playable,
  },
  "8-s1": { start: playable, end: playable },
  "8-s2": { start: playable, end: playable },
};
/** All files of a task, with the pictures that it needs from start to end. */
export function filesOf(task, when = "start") {
  const { start, end } = projects[task];
  const all = Object.values({ ...start, a: JSON.stringify(end) }).join("");
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(
        ([name]) =>
          all.includes("res://" + name) ||
          (name === "coin.svg" && task === "4-s1") ||
          (["grass.svg", "earth.svg", "stone.svg"].includes(name) &&
            task === "6-s1"),
      ),
    ),
    ...{ start, end }[when],
  };
}
export const renderer = () => "gl_compatibility";

/** The own key for jumping: the space bar and W. */
const key = (code) =>
  `Object(InputEventKey,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"pressed":false,"keycode":0,"physical_keycode":${code},"key_label":0,"unicode":0,"location":0,"echo":false,"script":null)`;
const jump = `\n[input]\n\njump={\n"deadzone": 0.2,\n"events": [${key(32)}, ${key(87)}]\n}\n`;
const finished =
  '\n[application]\n\nconfig/name="Coin Run"\nrun/main_scene="res://menu.tscn"\n\n[display]\n\nwindow/stretch/mode="canvas_items"\n';
/** What a task has in its project settings, as text for project.godot. */
export function settingsOf(task, when = "start") {
  const [lesson] = task.split("-").map(Number);
  const own =
    lesson > 5 || task === "5-s2" || (task === "5-s1" && when === "end");
  const ready = task === "8-s2" || (task === "8-s1" && when === "end");
  return (own ? jump : "") + (ready ? finished : "");
}
