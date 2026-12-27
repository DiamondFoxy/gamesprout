// The projects of the course Sound in Godot: scenes and scripts as text. The
// sounds come from sounds.mjs. Lessons, videos and downloads all use them.
import * as fight from "./hitboxes.mjs";
import * as three from "./light-3d.mjs";
import { soundFile } from "./sounds.mjs";

const { at, box, GROUND, look, node, shape, svg, uses } = fight;
export const pictures = {
  ...fight.pictures,
  "coin.svg": svg(
    40,
    40,
    `<circle cx="20" cy="20" r="18" fill="#c98a1b"/><circle cx="20" cy="20" r="15" fill="#f7c948"/><path d="M20 10v20" stroke="#c98a1b" stroke-width="5"/>`,
  ),
  "fire.svg": svg(
    80,
    90,
    `<path d="M40 4q30 34 24 56-6 20-24 20t-24-20q-4-18 12-32 2 12 8 14 8-16 4-38z" fill="#f08a24"/><path d="M40 40q14 16 10 28-4 10-10 10t-10-10q-2-12 10-28z" fill="#ffd95a"/><path d="M8 78l64 10M72 78L8 88" stroke="#6b3f20" stroke-width="8"/>`,
  ),
  "tree.svg": svg(
    120,
    200,
    `<path d="M52 110h16v90H52z" fill="#7a5230"/><circle cx="60" cy="60" r="56" fill="#4d9150"/><circle cx="40" cy="48" r="26" fill="#63aa60"/>`,
  ),
  "cave.svg": svg(
    360,
    260,
    `<path d="M0 260Q10 20 180 6t180 254z" fill="#5b5f6b"/><path d="M40 260Q50 60 180 50t140 210z" fill="#2c2f3a"/>`,
  ),
  "door.svg": svg(
    72,
    120,
    `<path d="M0 0h72v120H0z" fill="#5a3a1e"/><path d="M6 6h60v114H6z" fill="#8a5a2b"/><path d="M26 6v114M46 6v114" stroke="#6b4420" stroke-width="3"/><circle cx="56" cy="64" r="5" fill="#f7c948"/>`,
  ),
  "key.svg": svg(
    48,
    24,
    `<circle cx="12" cy="12" r="8" fill="none" stroke="#f7c948" stroke-width="5"/><path d="M20 12h24v8M36 12v7" stroke="#f7c948" stroke-width="5" fill="none"/>`,
  ),
};

// ---------- Scenes ----------
const kinds = {
  script: ["Script", "gd"],
  scene: ["PackedScene", "tscn"],
  wav: ["AudioStreamWAV", "wav"],
  ogg: ["AudioStreamOggVorbis", "ogg"],
  ogv: ["VideoStreamTheora", "ogv"],
};
export const scene = (
  nodes,
  { own = [], root = '[node name="Main" type="Node2D"]' } = {},
) => {
  const text = [...own, root, ...nodes].join("\n\n");
  const ids = [
    ...new Set([...text.matchAll(/ExtResource\("(\w+)"\)/g)].map((m) => m[1])),
  ];
  return (
    [
      "[gd_scene format=3]",
      ...ids.map((id) => {
        const [, name, kind] =
          /^(\w+)_(script|scene|wav|ogg|ogv)$/.exec(id) ?? [];
        const [type, end] = kinds[kind] ?? ["Texture2D", "svg"];
        return `[ext_resource type="${type}" path="res://${name ?? id}.${end}" id="${id}"]`;
      }),
      text,
    ].join("\n\n") + "\n"
  );
};
export const root = (script, type = "Node2D", more = "") =>
  `[node name="Main" type="${type}"]${more && "\n" + more}\n${uses(script)}`;
/** The picture of the sound in the corner, for eyes. */
const meter = [
  node("Meter", "CanvasLayer"),
  node(
    "Bars",
    "Control",
    `offset_left = 16.0\noffset_top = 16.0\noffset_right = 336.0\noffset_bottom = 86.0\n${uses("meter")}`,
    "Meter",
  ),
];
export const words = (name, text, x, y, w, parent = ".", more = "") =>
  node(
    name,
    "Label",
    `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + w}.0\noffset_bottom = ${y + 36}.0\ntheme_override_colors/font_color = Color(0.1, 0.1, 0.15, 1)\ntheme_override_font_sizes/font_size = 24\ntext = "${text}"${more && "\n" + more}`,
    parent,
  );
export const stream = (id, more = "") =>
  `stream = ExtResource("${id}")${more && "\n" + more}`;
export const player = (name, props = "", parent = ".", kind = "") =>
  node(name, "AudioStreamPlayer" + kind, props, parent);
export const owned = (nodes) => [
  ...fight.own(nodes),
  ...[
    '[sub_resource type="CircleShape2D" id="coin_shape"]\nradius = 20.0',
    box("door_box", 160, 100),
    box("gate_box", 40, 160),
    box("cave_box", 300, 240),
  ].filter((item) =>
    nodes.join("\n").includes(`SubResource("${/id="(\w+)"/.exec(item)[1]}")`),
  ),
];
const make = (nodes, options = {}) =>
  scene([...nodes, ...meter], {
    ...options,
    own: [...owned(nodes), ...(options.own ?? [])],
  });
const coins = (places, script = "coin") => [
  node("Coins", "Node2D"),
  ...places.flatMap(([x, y], i) => [
    node(`Coin${i + 1}`, "Area2D", `${at(x, y)}\n${uses(script)}`, "Coins"),
    look("coin", `Coins/Coin${i + 1}`),
    node(
      "Shape",
      "CollisionShape2D",
      shape("coin_shape"),
      `Coins/Coin${i + 1}`,
    ),
  ]),
];

// ---------- Scripts ----------
export const meterScript = `extends Control
# Draws how loud the game is: the left ear above the line, the right one below.
var bars: Array[Vector2] = []
var ear := AudioEffectCapture.new()

func _ready():
	AudioServer.add_bus_effect(0, ear)

func _process(_delta):
	# One bar for 1000 samples, which is about 0.02 seconds.
	while ear.can_get_buffer(1000):
		var top := Vector2.ZERO
		for sample in ear.get_buffer(1000):
			top = top.max(sample.abs())
		bars.append(top.min(Vector2.ONE))
	bars = bars.slice(-160)
	queue_redraw()

func _draw():
	draw_rect(Rect2(Vector2.ZERO, size), Color(0.1, 0.1, 0.15, 0.85))
	var middle := size.y / 2
	for i in bars.size():
		var x := i * size.x / 160
		draw_rect(Rect2(x, middle - bars[i].x * middle, 2, bars[i].x * middle), Color.AQUAMARINE)
		draw_rect(Rect2(x, middle, 2, bars[i].y * middle), Color.GOLD)
`;
const kit = { "meter.gd": meterScript };
const walk = fight.walk;

export const coinSilent = `extends Area2D

func _ready():
	body_entered.connect(_on_body_entered)

func _on_body_entered(_body):
	queue_free()
`;
export const coinSound = coinSilent.replace(
  "\tqueue_free",
  '\t$"../../CoinSound".play()\n\tqueue_free',
);
export const jumpSound = `extends AudioStreamPlayer

const RATE := 22050
const LENGTH := 0.25

func _ready():
	var data := PackedByteArray()
	data.resize(int(RATE * LENGTH))
	var turn := 0.0
	for i in data.size():
		var part := float(i) / data.size()
		turn += lerpf(300.0, 900.0, part) / RATE
		data.encode_s8(i, int(sin(turn * TAU) * (1.0 - part) * 100.0))
	var sound := AudioStreamWAV.new()
	sound.mix_rate = RATE
	sound.data = data
	stream = sound
	sound.save_to_wav("res://jump.wav")
`;
export const jumper = walk.replace(
  "\t\tvelocity.y = JUMP\n",
  "\t\tvelocity.y = JUMP\n\t\t$JumpSound.play()\n",
);
export const steps = walk
  .replace("\nfunc _physics", "var walked := 0.0\n\nfunc _physics")
  .replace(
    /$/,
    `	if is_on_floor():
		walked += absf(velocity.x) * delta
	if walked > 80.0:
		walked = 0.0
		$Steps.play()
`,
  );
export const streakPlain = `extends AudioStreamPlayer

func collect():
	play()
`;
export const streak = `extends AudioStreamPlayer

const NOTES := [0, 2, 4, 5, 7, 9, 11, 12]
var count := 0
var last := -10.0

func collect():
	var now := Time.get_ticks_msec() / 1000.0
	count = mini(count + 1, 7) if now - last < 1.0 else 0
	last = now
	pitch_scale = pow(2.0, NOTES[count] / 12.0)
	play()
`;
const coinCollect = coinSound.replace(".play()", ".collect()");
export const menuSilent = `extends Control

func _ready():
	$Buttons/Start.grab_focus()
	for button in $Buttons.get_children():
		button.pressed.connect(func(): $Chosen.text = button.text)
`;
export const menuSound =
  menuSilent +
  `		button.focus_entered.connect(func(): $Hover.play())
		button.mouse_entered.connect(button.grab_focus)
		button.pressed.connect(func(): $Press.play())
`;
export const doorSilent = `extends Area2D

var has_key := false
var is_open := false

func _process(_delta):
	if has_overlapping_bodies() and Input.is_action_just_pressed("ui_accept"):
		use()

func use():
	if is_open:
		return
	if has_key:
		is_open = true
		create_tween().tween_property($Look, "scale:x", 0.2, 0.7)
	else:
		create_tween().tween_property($Look, "position:x", 0.0, 0.1).from(6.0)
`;
export const doorSound = doorSilent
  .replace(
    "extends Area2D\n",
    `extends Area2D

@export var open_sound: AudioStream
@export var locked_sound: AudioStream
`,
  )
  .replace("0.2, 0.7)\n", "0.2, 0.7)\n\t\tmake(open_sound)\n")
  .replace(
    ".from(6.0)\n",
    `.from(6.0)
		make(locked_sound)

func make(sound):
	$Sound.stream = sound
	$Sound.play()
`,
  );
const keyScript = coinSilent.replace(
  "\tqueue_free",
  '\t$"../Door".has_key = true\n\tqueue_free',
);
const fighter = fight.projects["6-s1"].end["hero.gd"];
export const swingSilent = fight.swingTimed;
export const swingSound = swingSilent.replace(
  "\tbusy = true\n",
  "\tbusy = true\n\t$Swing.play()\n",
);
export const dummySilent = fight.projects["6-s1"].end["dummy.gd"];
export const dummySound = dummySilent.replace(
  "\thealth -= damage\n",
  "\t$Hit.pitch_scale = randf_range(0.85, 1.15)\n\t$Hit.play()\n\thealth -= damage\n",
);
export const gate = `extends Area2D

func _ready():
	body_entered.connect(_on_body_entered, CONNECT_ONE_SHOT)

func _on_body_entered(_body):
	$"../Bell".play()
`;
export const birds = `extends AudioStreamPlayer

const SONGS := [preload("res://bird1.wav"), preload("res://bird2.wav")]

func _ready():
	while true:
		await get_tree().create_timer(randf_range(1.0, 3.0)).timeout
		stream = SONGS.pick_random()
		pitch_scale = randf_range(0.9, 1.1)
		play()
`;
const speaker = `extends Node2D
# Space lets the hero talk.
func _process(_delta):
	if Input.is_action_just_pressed("ui_accept"):
		$Voice.play()
	$Hero/Look.scale.y = 1.05 if $Voice.playing and fmod(Time.get_ticks_msec() / 1000.0, 0.3) < 0.15 else 1.0
`;
export const circle = `extends Node3D
# The robot walks around the camera, which stands in the middle.
var turn := 0.0

func _process(delta):
	turn += delta * 0.9
	position = Vector3(sin(turn) * 1.0, 0, -cos(turn) * 1.0) * 4.0
	rotation.y = -turn
	$"../Camera".rotation.y = 0.0
`;
export const away = `extends Node3D
# The robot walks away from the camera and comes back.
var time := 0.0

func _process(delta):
	time += delta
	position.z = -14.0 + 11.0 * cos(time * 0.9)
	$"../Screen/Far".text = "%.0f m" % absf(position.z - $"../Camera".position.z)
`;
export const layers = `extends AudioStreamPlayer

var danger := 0.0

func _ready():
	var both := AudioStreamSynchronized.new()
	both.stream_count = 2
	both.set_sync_stream(0, preload("res://calm.ogg"))
	both.set_sync_stream(1, preload("res://drums.ogg"))
	stream = both
	play()

func _process(delta):
	var way: float = $"../Slime".position.x - $"../Hero".position.x
	danger = move_toward(danger, 1.0 if absf(way) < 220.0 else 0.0, delta)
	stream.set_sync_stream_volume(1, linear_to_db(danger))
`;
export const switcher = `extends AudioStreamPlayer

const CALM := 0
const BATTLE := 1

func _ready():
	var music := AudioStreamInteractive.new()
	music.clip_count = 2
	music.set_clip_name(CALM, "calm")
	music.set_clip_stream(CALM, preload("res://calm.ogg"))
	music.set_clip_name(BATTLE, "battle")
	music.set_clip_stream(BATTLE, preload("res://battle.ogg"))
	for way in [[CALM, BATTLE], [BATTLE, CALM]]:
		music.add_transition(way[0], way[1],
			AudioStreamInteractive.TRANSITION_FROM_TIME_NEXT_BAR,
			AudioStreamInteractive.TRANSITION_TO_TIME_START,
			AudioStreamInteractive.FADE_CROSS, 1.0)
	stream = music
	play()

func change(fighting: bool):
	get_stream_playback().switch_to_clip(BATTLE if fighting else CALM)
`;
const switchMain = `extends Node2D
# Space starts and ends the fight.
var fighting := false

func _process(_delta):
	if Input.is_action_just_pressed("ui_accept"):
		fighting = not fighting
		$Screen/State.text = "Fight!" if fighting else "Calm"
		if $Music.has_method("change"):
			$Music.change(fighting)
`;
const sizeScript = `extends Label

func _ready():
	var kilobytes: float = $"../../Music".stream.data.size() / 1024.0
	text = "Music in memory: %.0f KB" % kilobytes
`;
const rain = (body) => `extends Node2D
# 60 coins fall each second, and each makes a sound.
const COIN := preload("res://coin.svg")
const SOUND := preload("res://coin.wav")
var falling: Array[Sprite2D] = []

func _physics_process(_delta):
	var coin := Sprite2D.new()
	coin.texture = COIN
	coin.position = Vector2(randf_range(160, 800), 120)
	add_child(coin)
	falling.append(coin)
	for one in falling.duplicate():
		one.position.y += 5
		if one.position.y > 420:
			falling.erase(one)
			one.queue_free()
			ring()
	var players := find_children("*", "AudioStreamPlayer", true, false).size()
	$Screen/Count.text = "Sound players: %d" % players

func ring():
${body}`;
export const rainMany = rain(`	var player := AudioStreamPlayer.new()
	player.stream = SOUND
	add_child(player)
	player.play()
	player.finished.connect(player.queue_free)
`);
export const rainOne = rain(`	$Coins.play()
`);

// ---------- Parts of scenes ----------
const { stage } = fight;
const hero = (more = {}) => fight.hero("hero", { x: 220, ...more });
const threeCoins = coins([
  [380, 400],
  [500, 400],
  [620, 400],
]);
const rowOfCoins = (script) =>
  coins(
    [330, 390, 450, 510, 570, 630, 690].map((x) => [x, 400]),
    script,
  );
export const sprite = (name, file, x, y, more = "", parent = ".") =>
  node(
    name,
    "Sprite2D",
    `${at(x, y)}\ntexture = ExtResource("${file}")${more && "\n" + more}`,
    parent,
  );
const button = (name, text) =>
  node(
    name,
    "Button",
    `layout_mode = 2\ntheme_override_font_sizes/font_size = 28\ntext = "${text}"`,
    "Buttons",
  );
const menu = (more = []) => [
  node(
    "Back",
    "ColorRect",
    "offset_right = 960.0\noffset_bottom = 540.0\ncolor = Color(0.17, 0.2, 0.32, 1)",
  ),
  node(
    "Buttons",
    "VBoxContainer",
    "offset_left = 340.0\noffset_top = 150.0\noffset_right = 620.0\noffset_bottom = 390.0\ntheme_override_constants/separation = 18",
  ),
  button("Start", "Start"),
  button("Options", "Options"),
  button("Quit", "Quit"),
  node(
    "Chosen",
    "Label",
    "offset_left = 340.0\noffset_top = 400.0\noffset_right = 620.0\noffset_bottom = 440.0\ntheme_override_font_sizes/font_size = 26\nhorizontal_alignment = 1",
  ),
  ...more,
];
const doorScene = (more = [], props = "") => [
  ...stage,
  node("Door", "Area2D", `${at(620, GROUND - 60)}\n${uses("door")}${props}`),
  look("door", "Door"),
  node("Shape", "CollisionShape2D", shape("door_box"), "Door"),
  ...more,
  node("Key", "Area2D", `${at(380, 400)}\n${uses("key")}`),
  look("key", "Key"),
  node("Shape", "CollisionShape2D", shape("coin_shape"), "Key"),
  ...hero({ x: 500 }),
];
const battleScene = (swing = [], hit = []) => [
  ...stage,
  ...fight.hero("hero", {
    x: 300,
    sword: fight.swordParts("collision_layer = 0\ncollision_mask = 4", {
      off: true,
      extra: swing,
    }),
  }),
  ...fight.dummy("dummy", {
    type: "CharacterBody2D",
    hurt: "collision_layer = 4\ncollision_mask = 0",
  }),
  ...hit,
];
const forest = (more = []) => [
  ...stage,
  sprite("Tree1", "tree", 250, 345),
  sprite("Tree2", "tree", 520, 345),
  sprite("Tree3", "tree", 740, 345),
  ...hero(),
  ...more,
];
const cave = (more) => [
  ...stage,
  sprite("Cave", "cave", 640, 316),
  ...hero(),
  ...more,
];
/** The camera goes with the hero, so the fire can be left or right of it. */
const follow = [
  node(
    "Camera",
    "Camera2D",
    "position = Vector2(0, -62)\nzoom = Vector2(1.4, 1.4)",
    "Hero",
  ),
];
const wideStage = [
  node(
    "Sky",
    "ColorRect",
    "offset_left = -1500.0\noffset_right = 2500.0\noffset_bottom = 540.0\ncolor = Color(0.62, 0.8, 0.93, 1)",
  ),
  node("Ground", "StaticBody2D", at(500, 490)),
  look(
    "ground",
    "Ground",
    "texture_repeat = 2\nregion_enabled = true\nregion_rect = Rect2(0, 0, 4000, 100)",
  ),
  node("Shape", "CollisionShape2D", shape("wide_box"), "Ground"),
];
const fireScene = (more = []) => [
  ...wideStage,
  sprite("Fire", "fire", 480, 397),
  ...more,
  ...hero({ x: 60 }),
  ...follow,
];
const wideOwn = { own: [box("wide_box", 4000, 100)] };
export const screen = (name, text, more = "") => [
  node("Screen", "CanvasLayer"),
  words(name, text, 360, 28, 560, "Screen", more),
];

// ---------- 3D ----------
const field = (file, more, view) => {
  const text = three.scene(
    [
      three.camera(...view),
      three.world,
      three.sun(),
      three.thing("Ground", "box", [60, 0.2, 60], [0, -0.1, 0], "grass"),
      ...three.robot([0, 0, -4]),
      ...more,
    ],
    { own: three.skyWorld() },
  );
  const ids = [
    ...new Set(
      [...text.matchAll(/ExtResource\("(\w+)_(script|wav)"\)/g)].map(
        (m) => m[0],
      ),
    ),
  ].map((found) => /"(\w+)_(script|wav)"/.exec(found));
  return text
    .replace(
      /(\[node name="Robot"[^\n]*\n)/,
      `$1script = ExtResource("${file}_script")\n`,
    )
    .replace(
      "[gd_scene format=3]\n",
      "[gd_scene format=3]\n\n" +
        [...ids.map(([, id, kind]) => [id, kind]), [file, "script"]]
          .map(
            ([id, kind]) =>
              `[ext_resource type="${kinds[kind][0]}" path="res://${id}.${kinds[kind][1]}" id="${id}_${kind}"]`,
          )
          .join("\n") +
        "\n",
    );
};
const motorPlayer = (more = "") =>
  player("Motor", stream("motor_wav", "autoplay = true" + more), "Robot", "3D");
const around = (more = []) =>
  field(
    "circle",
    [...more, ...meter],
    [
      [0, 1.4, 0],
      [0, 0, 0],
    ],
  );
const farAway = (more) =>
  field(
    "away",
    [motorPlayer(more), ...meter, ...screen("Far", "")],
    [
      [0, 1.4, 0],
      [-3, 0, 0],
    ],
  );

/** Import settings that a project brings along: a loop. */
const looped = (file, more = "") => ({
  [file + ".import"]: `[remap]

importer="${file.endsWith("ogg") ? "oggvorbisstr" : "wav"}"

[deps]

source_file="res://${file}"

[params]

${
  file.endsWith("ogg")
    ? `loop=true
loop_offset=0
bpm=120
beat_count=16
bar_beats=4`
    : "edit/loop_mode=2"
}
${more}`,
});
const buses = (list) =>
  `[gd_resource type="AudioBusLayout" format=3]

[resource]
${list
  .map(([name, props], i) =>
    [
      `bus/${i + 1}/name = &"${name}"`,
      `bus/${i + 1}/solo = false`,
      `bus/${i + 1}/mute = false`,
      `bus/${i + 1}/bypass_fx = false`,
      `bus/${i + 1}/volume_db = ${props?.db ?? "0.0"}`,
      `bus/${i + 1}/send = &"Master"`,
    ].join("\n"),
  )
  .join("\n")}
`;
const threeBuses = buses([["Music"], ["Effects"], ["Voice"]]);

export const both = (files, start, end) => ({
  start: { ...kit, ...files, ...start },
  end: { ...kit, ...files, ...end },
});
const coinWav = { "coin.wav": 0 };
const mixScene = (music = "", effects = "") => [
  ...stage,
  player("Music", stream("calm_ogg", "autoplay = true" + music)),
  player("CoinSound", stream("coin_wav", effects.slice(1))),
  ...threeCoins,
  ...hero(),
];

export const projects = {
  "1-s1": both(
    { "hero.gd": walk, ...coinWav },
    {
      "coin.gd": coinSilent,
      "main.tscn": make([...stage, ...threeCoins, ...hero()]),
    },
    {
      "coin.gd": coinSound,
      "main.tscn": make([
        ...stage,
        ...threeCoins,
        ...hero(),
        player("CoinSound", stream("coin_wav")),
      ]),
    },
  ),
  "1-s2": both(
    {},
    { "hero.gd": walk, "main.tscn": make([...stage, ...hero()]) },
    {
      "hero.gd": jumper,
      "jump_sound.gd": jumpSound,
      "main.tscn": make([
        ...stage,
        ...hero(),
        player("JumpSound", uses("jump_sound"), "Hero"),
      ]),
    },
  ),
  "2-s1": both(
    { "step1.wav": 0, "step2.wav": 0, "step3.wav": 0 },
    { "hero.gd": walk, "main.tscn": make([...stage, ...hero()]) },
    {
      "hero.gd": steps,
      "main.tscn": make(
        [
          ...stage,
          ...hero(),
          player("Steps", 'stream = SubResource("steps")', "Hero"),
        ],
        {
          own: [
            `[sub_resource type="AudioStreamRandomizer" id="steps"]
random_pitch = 1.0594631
streams_count = 3
stream_0/stream = ExtResource("step1_wav")
stream_1/stream = ExtResource("step2_wav")
stream_2/stream = ExtResource("step3_wav")`,
          ],
        },
      ),
    },
  ),
  "2-s2": both(
    {
      ...coinWav,
      "hero.gd": walk,
      "coin.gd": coinCollect,
      "main.tscn": make([
        ...stage,
        ...rowOfCoins("coin"),
        ...hero(),
        player("CoinSound", stream("coin_wav", uses("coin_sound"))),
      ]),
    },
    { "coin_sound.gd": streakPlain },
    { "coin_sound.gd": streak },
  ),
  "3-s1": both(
    { "hover.wav": 0, "press.wav": 0 },
    {
      "menu.gd": menuSilent,
      "main.tscn": make(menu(), { root: root("menu", "Control") }),
    },
    {
      "menu.gd": menuSound,
      "main.tscn": make(
        menu([
          player("Hover", stream("hover_wav")),
          player("Press", stream("press_wav")),
        ]),
        { root: root("menu", "Control") },
      ),
    },
  ),
  "3-s2": both(
    { "hero.gd": walk, "key.gd": keyScript, "open.wav": 0, "locked.wav": 0 },
    {
      "door.gd": doorSilent,
      "main.tscn": make(doorScene([player("Sound", "", "Door")])),
    },
    {
      "door.gd": doorSound,
      "main.tscn": make(
        doorScene(
          [player("Sound", "", "Door")],
          '\nopen_sound = ExtResource("open_wav")\nlocked_sound = ExtResource("locked_wav")',
        ),
      ),
    },
  ),
  "4-s1": both(
    {
      "hero.gd": fighter,
      "hitbox.gd": fight.hitbox,
      "hurtbox.gd": fight.hurtbox,
      "swing.wav": 0,
      "hit.wav": 0,
    },
    {
      "sword.gd": swingSilent,
      "dummy.gd": dummySilent,
      "main.tscn": make(battleScene()),
    },
    {
      "sword.gd": swingSound,
      "dummy.gd": dummySound,
      "main.tscn": make(
        battleScene(
          [player("Swing", stream("swing_wav"), "Hero/Sword")],
          [player("Hit", stream("hit_wav"), "Dummy")],
        ),
      ),
    },
  ),
  "4-s2": both(
    { "hero.gd": walk, "bell.wav": 0 },
    { "main.tscn": make(cave([player("Bell", stream("bell_wav"))])) },
    {
      "gate.gd": gate,
      "main.tscn": make(
        cave([
          player("Bell", stream("bell_wav")),
          node("Gate", "Area2D", `${at(560, 340)}\n${uses("gate")}`),
          node("Shape", "CollisionShape2D", shape("gate_box"), "Gate"),
        ]),
      ),
    },
  ),
  "5-s1": both(
    {
      "hero.gd": walk,
      "wind.wav": 0,
      "bird1.wav": 0,
      "bird2.wav": 0,
    },
    { "main.tscn": make(forest()) },
    {
      ...looped("wind.wav"),
      "birds.gd": birds,
      "main.tscn": make(
        forest([
          player("Wind", stream("wind_wav", "autoplay = true")),
          player("Birds", uses("birds")),
        ]),
      ),
    },
  ),
  "5-s2": both(
    {
      "recording.wav": 0,
      "main.gd": speaker,
      "hero.gd": walk,
      "main.tscn": make(
        [
          ...stage,
          ...hero({ x: 480 }),
          player("Voice", stream("recording_wav")),
        ],
        { root: root("main") },
      ),
    },
    {},
    {
      "recording.wav.import": `[remap]

importer="wav"

[deps]

source_file="res://recording.wav"

[params]

edit/trim=true
edit/normalize=true
`,
    },
  ),
  "6-s1": both(
    {
      ...coinWav,
      "calm.ogg": 0,
      ...looped("calm.ogg"),
      "hero.gd": walk,
      "coin.gd": coinSound,
    },
    { "main.tscn": make(mixScene()) },
    {
      "default_bus_layout.tres": buses([
        ["Music", { db: "-12.0" }],
        ["Effects"],
      ]),
      "main.tscn": make(mixScene('\nbus = &"Music"', '\nbus = &"Effects"')),
    },
  ),
  "6-s2": both(
    {
      "calm.ogg": 0,
      "talk.wav": 0,
      ...looped("calm.ogg"),
      "hero.gd": walk,
      "main.gd": speaker,
      "main.tscn": make(
        [
          ...stage,
          ...hero({ x: 480 }),
          player(
            "Music",
            stream("calm_ogg", 'autoplay = true\nbus = &"Music"'),
          ),
          player("Voice", stream("talk_wav", 'bus = &"Voice"')),
        ],
        { root: root("main") },
      ),
    },
    { "default_bus_layout.tres": threeBuses },
    {
      "default_bus_layout.tres":
        threeBuses
          .replace(
            "[resource]",
            `[sub_resource type="AudioEffectCompressor" id="duck"]
threshold = -40.0
ratio = 12.0
release_ms = 600.0
sidechain = &"Voice"

[resource]`,
          )
          .trimEnd() +
        '\nbus/1/effect/0/effect = SubResource("duck")\nbus/1/effect/0/enabled = true\n',
    },
  ),
  "7-s1": both(
    { "hero.gd": walk, "fire.wav": 0 },
    { "main.tscn": make(fireScene(), wideOwn) },
    {
      ...looped("fire.wav"),
      "main.tscn": make(
        fireScene([
          player(
            "Crackle",
            stream("fire_wav", "autoplay = true\nmax_distance = 700.0"),
            "Fire",
            "2D",
          ),
        ]),
        wideOwn,
      ),
    },
  ),
  "7-s2": both(
    {
      "hero.gd": steps,
      "step1.wav": 0,
      "step2.wav": 0,
      "step3.wav": 0,
    },
    {
      "main.tscn": make(
        cave([
          player("Steps", stream("step1_wav"), "Hero", "2D"),
          node("Inside", "Area2D", at(640, 320)),
          node("Shape", "CollisionShape2D", shape("cave_box"), "Inside"),
        ]),
      ),
    },
    {
      "default_bus_layout.tres": `[gd_resource type="AudioBusLayout" format=3]

[sub_resource type="AudioEffectReverb" id="echo"]
room_size = 0.9

${buses([["Cave"]])
  .split("\n\n")
  .slice(1)
  .join("\n\n")
  .trimEnd()}
bus/1/effect/0/effect = SubResource("echo")
bus/1/effect/0/enabled = true
`,
      "main.tscn": make(
        cave([
          player("Steps", stream("step1_wav", "area_mask = 1"), "Hero", "2D"),
          node(
            "Inside",
            "Area2D",
            `${at(640, 320)}\naudio_bus_override = true\naudio_bus_name = &"Cave"`,
          ),
          node("Shape", "CollisionShape2D", shape("cave_box"), "Inside"),
        ]),
      ),
    },
  ),
  "8-s1": both(
    { "circle.gd": circle, "motor.wav": 0, ...looped("motor.wav") },
    { "main.tscn": around() },
    { "main.tscn": around([motorPlayer()]) },
  ),
  "8-s2": both(
    { "away.gd": away, "motor.wav": 0, ...looped("motor.wav") },
    { "main.tscn": farAway("") },
    { "main.tscn": farAway("\nunit_size = 3.0\nmax_distance = 22.0") },
  ),
  "9-s1": both(
    {
      "hero.gd": walk,
      "calm.ogg": 0,
      "drums.ogg": 0,
      ...looped("calm.ogg"),
      ...looped("drums.ogg"),
    },
    {
      "main.tscn": make([
        ...stage,
        sprite("Slime", "slime", 700, 412),
        ...hero(),
        player("Music", stream("calm_ogg", "autoplay = true")),
      ]),
    },
    {
      "music.gd": layers,
      "main.tscn": make([
        ...stage,
        sprite("Slime", "slime", 700, 412),
        ...hero(),
        player("Music", uses("music")),
      ]),
    },
  ),
  "9-s2": both(
    {
      "hero.gd": walk,
      "main.gd": switchMain,
      "calm.ogg": 0,
      "battle.ogg": 0,
      ...looped("calm.ogg"),
      ...looped("battle.ogg"),
    },
    {
      "main.tscn": make(
        [
          ...stage,
          ...hero({ x: 480 }),
          ...screen("State", "Calm"),
          player("Music", stream("calm_ogg", "autoplay = true")),
        ],
        { root: root("main") },
      ),
    },
    {
      "music.gd": switcher,
      "main.tscn": make(
        [
          ...stage,
          ...hero({ x: 480 }),
          ...screen("State", "Calm"),
          player("Music", uses("music")),
        ],
        { root: root("main") },
      ),
    },
  ),
  "10-s1": both(
    {
      "music.wav": 0,
      "size.gd": sizeScript,
      "main.tscn": make([
        ...stage,
        player("Music", stream("music_wav", "autoplay = true")),
        ...screen("Size", "", uses("size")),
      ]),
    },
    looped("music.wav", "compress/mode=0\n"),
    looped("music.wav", "compress/mode=2\nforce/mono=true\n"),
  ),
  "10-s2": both(
    coinWav,
    {
      "main.gd": rainMany,
      "main.tscn": make([...stage, ...screen("Count", "")], {
        root: root("main"),
      }),
    },
    {
      "main.gd": rainOne,
      "main.tscn": make(
        [
          ...stage,
          ...screen("Count", ""),
          player(
            "Coins",
            stream("coin_wav", "volume_db = -15.0\nmax_polyphony = 6"),
          ),
        ],
        { root: root("main") },
      ),
    },
  ),
};
/** All files of a task. A sound is named with 0 and made here. */
export function filesOf(task, when = "start") {
  const { start, end } = projects[task];
  const all = Object.values({ ...start, a: JSON.stringify(end) }).join("");
  return Object.fromEntries([
    ...Object.entries(pictures).filter(([name]) =>
      all.includes("res://" + name),
    ),
    ...Object.entries({ start, end }[when]).map(([name, text]) => [
      name,
      text === 0 ? soundFile(name) : text,
    ]),
  ]);
}
/** The 3D tasks need the large renderer, the others run everywhere. */
export const renderer = (task) =>
  task.startsWith("8-") ? "forward_plus" : "gl_compatibility";
