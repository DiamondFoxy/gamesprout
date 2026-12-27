// The projects of the course Subtitles in Godot: scenes, scripts and subtitle files
// as text. The voices come from sounds.mjs, in a language that does not exist.
import { readFileSync } from "node:fs";
import * as fight from "./hitboxes.mjs";
import {
  both as withMeter,
  owned,
  pictures,
  player,
  root,
  scene,
  sprite,
  stream,
} from "./sound.mjs";
import { soundFile } from "./sounds.mjs";

const { node, uses } = fight;
/** With Arabic, Godot mirrors all controls. The sky has to stay where it is. */
const stage = fight.stage.map((item) =>
  item.startsWith('[node name="Sky"') ? item + "\nlayout_direction = 2" : item,
);
const both = (files, start, end) => {
  const made = withMeter(files, start, end);
  for (const all of [made.start, made.end]) delete all["meter.gd"];
  return made;
};
const make = (nodes, script, own = [], options = {}) =>
  scene(nodes, {
    own: [...owned(nodes), ...own],
    ...(script ? { root: root(script) } : {}),
    ...options,
  });

// ---------- Parts of scenes ----------
const flat = `[sub_resource type="StyleBoxFlat" id="dark"]
content_margin_left = 18.0
content_margin_top = 10.0
content_margin_right = 18.0
content_margin_bottom = 10.0
bg_color = Color(0, 0, 0, 0.75)
corner_radius_top_left = 8
corner_radius_top_right = 8
corner_radius_bottom_right = 8
corner_radius_bottom_left = 8`;
const square = flat.split("\n").slice(0, 6).join("\n");
// Its own look, so that a setting of the subtitles does not change the menu.
const menuLook = flat.replace('id="dark"', 'id="menu"');
const empty = '[sub_resource type="StyleBoxEmpty" id="nothing"]';
/** The box with the text at the lower edge of the window. */
const box = ({
  style = "dark",
  size = 28,
  text = "",
  shown = true,
  more = [],
  label = [],
} = {}) => [
  node("Subtitles", "CanvasLayer"),
  node(
    "Box",
    "PanelContainer",
    [
      ...(shown ? [] : ["visible = false"]),
      "anchor_left = 0.5",
      "anchor_top = 1.0",
      "anchor_right = 0.5",
      "anchor_bottom = 1.0",
      "offset_left = -380.0",
      "offset_top = -70.0",
      "offset_right = 380.0",
      "offset_bottom = -30.0",
      "grow_horizontal = 2",
      "grow_vertical = 0",
      `theme_override_styles/panel = SubResource("${style}")`,
      ...more,
    ].join("\n"),
    "Subtitles",
  ),
  node(
    "Text",
    "Label",
    [
      "custom_minimum_size = Vector2(700, 0)",
      "layout_mode = 2",
      ...(size ? [`theme_override_font_sizes/font_size = ${size}`] : []),
      `text = "${text}"`,
      "horizontal_alignment = 1",
      "autowrap_mode = 3",
      ...label,
    ].join("\n"),
    "Subtitles/Box",
  ),
];
const people = [
  ...stage,
  sprite("Mira", "hero", 380, 392),
  sprite("Blob", "slime", 560, 412),
];
const voice = player("Voice");
const talking = (options) => [
  ...people,
  voice,
  ...box({ shown: false, ...options }),
];
const label = (name, text, x, y, w, parent = "Screen", size = 22) =>
  node(
    name,
    "Label",
    `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + w}.0\noffset_bottom = ${y + 34}.0\ntheme_override_colors/font_outline_color = Color(0, 0, 0, 1)\ntheme_override_constants/outline_size = 8\ntheme_override_font_sizes/font_size = ${size}\ntext = "${text}"`,
    parent,
  );
const screen = (...labels) => [node("Screen", "CanvasLayer"), ...labels];
/** A small window for settings, in the upper right corner. */
const settingsBox = (rows, script = "settings") => [
  node("Menu", "CanvasLayer"),
  node(
    "Settings",
    "PanelContainer",
    `offset_left = 640.0\noffset_top = 24.0\noffset_right = 936.0\noffset_bottom = 90.0\ntheme_override_styles/panel = SubResource("menu")${script ? "\n" + uses(script) : ""}`,
    "Menu",
  ),
  node(
    "List",
    "VBoxContainer",
    "layout_mode = 2\ntheme_override_constants/separation = 10",
    "Menu/Settings",
  ),
  ...rows,
];
const row = (name, type, props) =>
  node(name, type, "layout_mode = 2\n" + props, "Menu/Settings/List");
const title = (name, text) =>
  row(
    name,
    "Label",
    `theme_override_font_sizes/font_size = 20\ntext = "${text}"`,
  );
const slider = (name, min, max, step, value) =>
  row(
    name,
    "HSlider",
    `custom_minimum_size = Vector2(0, 24)\nmin_value = ${min}\nmax_value = ${max}\nstep = ${step}\nvalue = ${value}`,
  );

// ---------- Dialogues ----------
const LINES = [
  ["Mira", "Did you hear that?", "line1"],
  ["Blob", "That was only the wind.", "line2"],
  ["Mira", "The wind does not open doors.", "line3"],
  ["Blob", "Then we should run, before it finds us!", "line4"],
];
const linesOf = (rows) =>
  `const LINES := [\n${rows
    .map(
      ([who, text, sound]) =>
        `	{"who": "${who}", "text": "${text}", "voice": ${sound ? `preload("res://${sound}.wav")` : "null"}},`,
    )
    .join("\n")}\n]\n`;
const talk = (lines, say, before = "") => `extends Node2D
# Mira and Blob talk to each other.
${lines}
func _ready():
${before}	await get_tree().create_timer(1.0).timeout
	for line in LINES:
		await say(line)

func say(line: Dictionary):
${say}`;
const play = `	$Voice.stream = line.voice
	$Voice.play()
	await $Voice.finished
`;
const show = `	$Subtitles/Box/Text.text = line.text
	$Subtitles/Box.visible = true
`;
const hide = `	$Subtitles/Box.visible = false
	await get_tree().create_timer(0.3).timeout
`;
export const silentTalk = talk(
  linesOf(LINES),
  play + "\tawait get_tree().create_timer(0.3).timeout\n",
);
export const shownTalk = talk(linesOf(LINES), show + play + hide);
export const namedTalk = shownTalk
  .replace(
    "\nfunc _ready",
    'const COLORS := {"Mira": Color("ffd95a"), "Blob": Color("8fdc9c")}\n\nfunc _ready',
  )
  .replace(
    "\t$Subtitles/Box/Text.text = line.text\n",
    '\t$Subtitles/Box/Text.text = "%s: %s" % [line.who, line.text]\n\t$Subtitles/Box/Text.add_theme_color_override("font_color", COLORS[line.who])\n',
  );
const SHORT = [
  ["Mira", "Run!", "shout"],
  [
    "Blob",
    "The old bridge is broken, and the path through the forest takes twice as long.",
  ],
  ["Mira", "The wind does not open doors.", "line3"],
];
export const hastyTalk = talk(
  linesOf(SHORT),
  `${show}	if line.voice:
		$Voice.stream = line.voice
		$Voice.play()
		await $Voice.finished
${hide}`,
);
export const calmTalk = talk(
  linesOf(SHORT),
  `${show}	var time: float = 1.0 + line.text.length() / 15.0
	if line.voice:
		$Voice.stream = line.voice
		$Voice.play()
		time = maxf(time, line.voice.get_length())
	await get_tree().create_timer(time).timeout
${hide}`,
);
const json =
  JSON.stringify(
    LINES.map(([who, text, sound]) => ({ who, text, voice: sound })),
    null,
    2,
  ) + "\n";
const wide =
  '	$Subtitles/Box/Text.text = "%s: %s" % [line.who, line.text]\n	$Subtitles/Box.visible = true\n';
export const codeTalk = talk(linesOf(LINES), wide + play + hide);
export const fileTalk = `extends Node2D
# Mira and Blob talk to each other.
var lines: Array = preload("res://dialogue.json").data

func _ready():
	await get_tree().create_timer(1.0).timeout
	for line in lines:
		await say(line)

func say(line: Dictionary):
${wide}	$Voice.stream = load("res://%s.wav" % line.voice)
	$Voice.play()
	await $Voice.finished
${hide}`;

// ---------- Subtitle files ----------
const RADIO = [
  [0.5, 3.2, "This is the valley radio.\nIt is six o'clock."],
  [4, 6.2, "The old tower is shining again."],
  [7, 9.9, "Nobody has lived there\nfor a hundred years."],
  [10.5, 12.3, "Please stay in your houses."],
];
const stamp = (seconds, dot) =>
  new Date(seconds * 1000).toISOString().slice(11, 23).replace(".", dot);
export const srt = RADIO.map(
  ([from, to, text], i) =>
    `${i + 1}\n${stamp(from, ",")} --> ${stamp(to, ",")}\n${text}\n`,
).join("\n");
export const vtt =
  "WEBVTT\n\nNOTE The voice is made by a script.\n\n" +
  RADIO.map(
    ([from, to, text]) =>
      `${stamp(from, ".").slice(3)} --> ${stamp(to, ".").slice(3)}\n<v Radio>${text}\n`,
  ).join("\n");
const reader = (
  now,
  file,
  read,
  seconds,
  vars = "",
  more = "",
) => `extends Node2D
# Shows the subtitle that belongs to the present moment.
var cues := []
${vars}
func _ready():
	cues = read_file(FileAccess.get_file_as_string("res://${file}"))

func _process(_delta):
${now}	var text := ""
	for cue in cues:
		if now >= cue.from and now < cue.to:
			text = cue.text
	$Subtitles/Box/Text.text = text
	$Subtitles/Box.visible = text != ""
${more}
${read}
${seconds}`;
const radioNow = "\tvar now: float = $Radio.get_playback_position()\n";
const readSrt = `func read_file(file: String) -> Array:
	var found := []
	for block in file.replace("\\r", "").split("\\n\\n", false):
		var lines := block.strip_edges().split("\\n")
		var times := lines[1].split(" --> ")
		found.append({
			"from": seconds(times[0]),
			"to": seconds(times[1]),
			"text": "\\n".join(lines.slice(2)),
		})
	return found
`;
const secondsSrt = `func seconds(stamp: String) -> float:
	var parts := stamp.replace(",", ".").split(":")
	return float(parts[0]) * 3600.0 + float(parts[1]) * 60.0 + float(parts[2])
`;
export const srtEmpty =
  reader(
    radioNow,
    "radio.srt",
    "func read_file(_file: String) -> Array:\n\treturn []\n",
    "",
  ).trimEnd() + "\n";
export const srtReads = reader(radioNow, "radio.srt", readSrt, secondsSrt);
const readBoth = `func read_file(file: String) -> Array:
	var found := []
	for block in file.replace("\\r", "").split("\\n\\n", false):
		var lines := block.strip_edges().split("\\n")
		while lines and not " --> " in lines[0]:
			lines.remove_at(0)
		if lines.is_empty():
			continue
		var times := lines[0].split(" --> ")
		var text := "\\n".join(lines.slice(1))
		if text.begins_with("<v "):
			text = text.trim_prefix("<v ").replace(">", ": ")
		found.append({"from": seconds(times[0]), "to": seconds(times[1]), "text": text})
	return found
`;
const secondsBoth = `func seconds(stamp: String) -> float:
	var total := 0.0
	for part in stamp.replace(",", ".").split(":"):
		total = total * 60.0 + float(part)
	return total
`;
export const vttReads = reader(radioNow, "radio.vtt", readBoth, secondsBoth);
const pausing = `	if Input.is_action_just_pressed("ui_accept"):
		$Radio.stream_paused = not $Radio.stream_paused
	$Screen/Times.text = "Voice: %.1f s   Subtitles: %.1f s" % [$Radio.get_playback_position(), now]
`;
const synced = (now, vars) =>
  reader(now, "radio.srt", readSrt, secondsSrt, vars, pausing);
export const drifting = synced(
  "\ttime += delta\n\tvar now := time\n",
  "var time := 0.0\n",
).replace("_process(_delta)", "_process(delta)");
export const inStep = synced(radioNow, "");
export const filmWaits = reader(
  "\tvar now := 0.0\n",
  "film.srt",
  readSrt,
  secondsSrt,
);
export const filmReads = reader(
  "\tvar now: float = $Film.stream_position\n",
  "film.srt",
  readSrt,
  secondsSrt,
);

// ---------- Looks and languages ----------
const menuScript = (body) => `extends PanelContainer
${body}`;
export const sizeSetting = menuScript(`
func _ready():
	$List/Size.value_changed.connect(change_size)

func change_size(value: float):
	$"../../Subtitles/Box/Text".add_theme_font_size_override("font_size", int(value))
`);
export const darkSetting = menuScript(`
func _ready():
	$List/Dark.value_changed.connect(change_dark)

func change_dark(value: float):
	var look: StyleBoxFlat = $"../../Subtitles/Box".get_theme_stylebox("panel")
	look.bg_color.a = value
`);
const TEXTS = [
  ["HEAR", "Did you hear that?", "هل سمعت ذلك؟", "¿Has oído eso?"],
  ["WIND", "That was only the wind.", "كانت الريح فقط.", "Solo era el viento."],
  [
    "DOORS",
    "The wind does not open doors.",
    "الريح لا تفتح الأبواب.",
    "El viento no abre puertas.",
  ],
  [
    "RUN",
    "Then we should run!",
    "إذن يجب أن نهرب!",
    "¡Entonces hay que correr!",
  ],
];
const csv =
  [
    "keys,en,ar,es",
    ...TEXTS.map((row) => row.map((v, i) => (i ? `"${v}"` : v)).join(",")),
  ].join("\n") + "\n";
const keyed = (text) =>
  `const LINES := [\n${LINES.map(
    ([who, , sound], i) =>
      `	{"who": "${who}", "text": "${text ? TEXTS[i][1] : TEXTS[i][0]}", "voice": preload("res://${sound}.wav")},`,
  ).join("\n")}\n]\n`;
export const englishTalk = talk(
  keyed(true),
  show + play + "\tawait get_tree().create_timer(0.8).timeout\n",
);
export const keyTalk = talk(
  keyed(false),
  show + play + "\tawait get_tree().create_timer(0.8).timeout\n",
);
const roundTalk = `extends Node2D
# Mira and Blob repeat their dialogue.
${keyed(false)}
func _ready():
	$Subtitles/Box.visible = true
	while true:
		for line in LINES:
			$Subtitles/Box/Text.text = line.text
			$Voice.stream = line.voice
			$Voice.play()
			await get_tree().create_timer(2.5).timeout
`;
export const languages = `extends HBoxContainer

func _ready():
	for button in get_children():
		button.pressed.connect(TranslationServer.set_locale.bind(button.name))
`;
const languageRow = (script) => [
  node("Menu", "CanvasLayer"),
  node(
    "Languages",
    "HBoxContainer",
    `offset_left = 24.0\noffset_top = 24.0\noffset_right = 480.0\noffset_bottom = 70.0\ntheme_override_constants/separation = 12${script ? "\n" + uses(script) : ""}`,
    "Menu",
  ),
  ...[
    ["en", "English"],
    ["ar", "العربية"],
    ["es", "Español"],
  ].map(([id, text]) =>
    node(
      id,
      "Button",
      `auto_translate_mode = 2\nlayout_mode = 2\ntheme_override_font_sizes/font_size = 24\ntext = "${text}"`,
      "Menu/Languages",
    ),
  ),
];
const arabicTalk = `extends Node2D
# The same dialogue in Arabic, with the name beside the text.
const LINES := [
	["ميرا", "هل سمعت ذلك؟"],
	["بلوب", "كانت الريح فقط."],
	["ميرا", "وجدت 3 مفاتيح في Tower 7!"],
]

func _ready():
	while true:
		for line in LINES:
			$Subtitles/Box/Row/Name.text = line[0]
			$Subtitles/Box/Row/Text.text = line[1]
			await get_tree().create_timer(2.5).timeout
`;
const arabicBox = (fixed) => {
  const [layer, panel] = box({
    more: fixed ? ["layout_direction = 1"] : ["layout_direction = 2"],
  });
  return [
    layer,
    panel,
    node(
      "Row",
      "HBoxContainer",
      "layout_mode = 2\ntheme_override_constants/separation = 18",
      "Subtitles/Box",
    ),
    node(
      "Name",
      "Label",
      'layout_mode = 2\ntheme_override_colors/font_color = Color(1, 0.85, 0.35, 1)\ntheme_override_font_sizes/font_size = 30\ntext = "ميرا"',
      "Subtitles/Box/Row",
    ),
    node(
      "Text",
      "Label",
      `layout_mode = 2\nsize_flags_horizontal = 3\ntheme_override_font_sizes/font_size = 30\ntext = "هل سمعت ذلك؟"${fixed ? "" : "\ntext_direction = 1"}`,
      "Subtitles/Box/Row",
    ),
  ];
};
const LONG =
  "I walked through the forest for three days, and I ate only berries. Then I saw the light of the old tower, which nobody had lit before. Nobody in the valley believed me, so I went back there alone at night.";
const longTalk = (say, more = "") => `extends Node2D
# One very long sentence.
const TEXT := "${LONG}"

func _ready():
	await get_tree().create_timer(0.5).timeout
	$Subtitles/Box.visible = true
${say}	$Subtitles/Box.visible = false
${more}`;
export const longAtOnce = longTalk(`	$Subtitles/Box/Text.text = TEXT
	await get_tree().create_timer(1.0 + TEXT.length() / 15.0).timeout
`);
export const longInParts = longTalk(
  `	for part in parts_of(TEXT):
		$Subtitles/Box/Text.text = part
		await get_tree().create_timer(1.0 + part.length() / 15.0).timeout
`,
  `
func parts_of(text: String) -> Array[String]:
	var parts: Array[String] = []
	var part := ""
	for word in text.split(" "):
		if (part + " " + word).length() > 70:
			parts.append(part)
			part = word
		else:
			part = (part + " " + word).strip_edges()
	parts.append(part)
	return parts
`,
);
const noises = (calls, more = "") => `extends Node2D
# A door on the left and a bell on the right take turns.
func _ready():
	while true:
		await get_tree().create_timer(1.0).timeout
		$Door.play()
${calls[0]}		await get_tree().create_timer(2.5).timeout
		$Bell.play()
${calls[1]}		await get_tree().create_timer(2.5).timeout
${more}`;
export const noisesOnly = noises(["", ""]);
export const noisesShown = noises(
  ['		caption("A door creaks", $Door)\n', '		caption("A bell rings", $Bell)\n'],
  `
func caption(text: String, from: Node2D):
	var left: bool = from.position.x < $Mira.position.x
	$Subtitles/Box/Text.text = "◀ [%s]" % text if left else "[%s] ▶" % text
	$Subtitles/Box.visible = true
	await get_tree().create_timer(2.0).timeout
	$Subtitles/Box.visible = false
`,
);
const applying = `	$"../../Subtitles/Box".visible = $List/Show.button_pressed
	$"../../Subtitles/Box/Text".add_theme_font_size_override("font_size", int($List/Size.value))
`;
export const forgetsSettings = menuScript(`
func _ready():
	$List/Show.toggled.connect(func(_on): apply())
	$List/Size.value_changed.connect(func(_value): apply())
	apply()

func apply():
${applying}`);
export const keepsSettings = menuScript(`
const FILE := "user://settings.cfg"

var file := ConfigFile.new()

func _ready():
	file.load(FILE)
	$List/Show.button_pressed = file.get_value("subtitles", "show", true)
	$List/Size.value = file.get_value("subtitles", "size", 28)
	$List/Show.toggled.connect(func(_on): apply())
	$List/Size.value_changed.connect(func(_value): apply())
	apply()

func apply():
${applying}	file.set_value("subtitles", "show", $List/Show.button_pressed)
	file.set_value("subtitles", "size", $List/Size.value)
	file.save(FILE)
`);

// ---------- The cutscene ----------
const place = (x, y) => `Vector2(${x}, ${y})`;
const cutscene = (texts) => `[sub_resource type="Animation" id="scene"]
resource_name = "scene"
length = 7.0
tracks/0/type = "value"
tracks/0/imported = false
tracks/0/enabled = true
tracks/0/path = NodePath("Mira:position")
tracks/0/interp = 1
tracks/0/loop_wrap = true
tracks/0/keys = {
"times": PackedFloat32Array(0, 2, 5, 7),
"transitions": PackedFloat32Array(1, 1, 1, 1),
"update": 0,
"values": [${place(220, 392)}, ${place(400, 392)}, ${place(400, 392)}, ${place(220, 392)}]
}
tracks/1/type = "value"
tracks/1/imported = false
tracks/1/enabled = true
tracks/1/path = NodePath("Blob:position")
tracks/1/interp = 1
tracks/1/loop_wrap = true
tracks/1/keys = {
"times": PackedFloat32Array(0, 3, 4, 7),
"transitions": PackedFloat32Array(1, 1, 1, 1),
"update": 0,
"values": [${place(760, 412)}, ${place(760, 412)}, ${place(560, 412)}, ${place(380, 412)}]
}${
  texts
    ? `
tracks/2/type = "value"
tracks/2/imported = false
tracks/2/enabled = true
tracks/2/path = NodePath("Subtitles/Box/Text:text")
tracks/2/interp = 1
tracks/2/loop_wrap = true
tracks/2/keys = {
"times": PackedFloat32Array(0, 2, 4.5),
"transitions": PackedFloat32Array(1, 1, 1),
"update": 1,
"values": ["It is quiet here.", "Did you hear that?", "Run!"]
}`
    : ""
}

[sub_resource type="AnimationLibrary" id="moves"]
_data = {
"scene": SubResource("scene")
}`;
const cutsceneScene = (texts) =>
  make(
    [
      ...stage,
      sprite("Mira", "hero", 220, 392),
      sprite("Blob", "slime", 760, 412),
      node(
        "Moves",
        "AnimationPlayer",
        'libraries = {\n"": SubResource("moves")\n}\nautoplay = "scene"',
      ),
      ...box({ text: "" }),
    ],
    undefined,
    [flat, cutscene(texts)],
  );

// ---------- Tasks ----------
const voices = {
  "line1.wav": 0,
  "line2.wav": 0,
  "line3.wav": 0,
  "line4.wav": 0,
};
const talkScene = make(talking(), "main", [flat]);
const radioScene = (more = []) =>
  make(
    [
      ...stage,
      sprite("Mira", "hero", 480, 392),
      player("Radio", stream("radio_wav", "autoplay = true")),
      ...box({ shown: false }),
      ...more,
    ],
    "main",
    [flat],
  );
const sample = (menu) =>
  make(
    [...people, ...box({ text: "The wind does not open doors." }), ...menu],
    undefined,
    [flat, menuLook],
  );
const film = (more = []) => [
  node(
    "Back",
    "ColorRect",
    "offset_right = 960.0\noffset_bottom = 540.0\ncolor = Color(0, 0, 0, 1)",
  ),
  ...more,
  ...box({ shown: false }),
];
const translated =
  'locale/translations=PackedStringArray("res://texts.en.translation", "res://texts.ar.translation", "res://texts.es.translation")';

export const projects = {
  "1-s1": both(
    {},
    {
      "main.tscn": make(
        [
          ...people,
          ...box({
            style: "nothing",
            size: 0,
            text: "The wind does not open doors.",
          }),
        ],
        undefined,
        [empty],
      ),
    },
    {
      "main.tscn": make(
        [...people, ...box({ text: "The wind does not open doors." })],
        undefined,
        [square],
      ),
    },
  ),
  "1-s2": both(
    { ...voices, "main.tscn": talkScene },
    { "main.gd": silentTalk },
    { "main.gd": shownTalk },
  ),
  "2-s1": both(
    { ...voices, "main.tscn": talkScene },
    { "main.gd": shownTalk },
    { "main.gd": namedTalk },
  ),
  "2-s2": both(
    { "shout.wav": 0, "line3.wav": 0, "main.tscn": talkScene },
    { "main.gd": hastyTalk },
    { "main.gd": calmTalk },
  ),
  "3-s1": both(
    { ...voices, "dialogue.json": json, "main.tscn": talkScene },
    { "main.gd": codeTalk },
    { "main.gd": fileTalk },
  ),
  "3-s2": both(
    { "radio.wav": 0, "radio.srt": srt, "main.tscn": radioScene() },
    { "main.gd": srtEmpty },
    { "main.gd": srtReads },
  ),
  "4-s1": both(
    {
      "radio.wav": 0,
      "radio.srt": srt,
      "radio.vtt": vtt,
      "main.tscn": radioScene(),
    },
    { "main.gd": srtReads },
    { "main.gd": vttReads },
  ),
  "4-s2": both(
    {
      "radio.wav": 0,
      "radio.srt": srt,
      "main.tscn": radioScene(screen(label("Times", "", 24, 20, 700))),
    },
    { "main.gd": drifting },
    { "main.gd": inStep },
  ),
  "5-s1": both(
    { "film.ogv": 0, "film.srt": srt },
    { "main.gd": filmWaits, "main.tscn": make(film(), "main", [flat]) },
    {
      "main.gd": filmReads,
      "main.tscn": make(
        film([
          node(
            "Film",
            "VideoStreamPlayer",
            'offset_right = 960.0\noffset_bottom = 540.0\nstream = ExtResource("film_ogv")\nautoplay = true\nexpand = true',
          ),
        ]),
        "main",
        [flat],
      ),
    },
  ),
  "5-s2": both(
    {},
    { "main.tscn": cutsceneScene(false) },
    { "main.tscn": cutsceneScene(true) },
  ),
  "6-s1": both(
    {},
    {
      "main.tscn": sample(
        settingsBox(
          [title("Title", "Text size"), slider("Size", 18, 48, 2, 28)],
          "",
        ),
      ),
    },
    {
      "settings.gd": sizeSetting,
      "main.tscn": sample(
        settingsBox([
          title("Title", "Text size"),
          slider("Size", 18, 48, 2, 28),
        ]),
      ),
    },
  ),
  "6-s2": both(
    {},
    {
      "main.tscn": sample(
        settingsBox(
          [title("Title", "Dark background"), slider("Dark", 0, 1, 0.1, 0.8)],
          "",
        ),
      ),
    },
    {
      "settings.gd": darkSetting,
      "main.tscn": sample(
        settingsBox([
          title("Title", "Dark background"),
          slider("Dark", 0, 1, 0.1, 0.8),
        ]),
      ),
    },
  ),
  "7-s1": both(
    { ...voices, "texts.csv": csv, "main.tscn": talkScene },
    { "main.gd": englishTalk },
    { "main.gd": keyTalk },
  ),
  "7-s2": both(
    { ...voices, "texts.csv": csv, "main.gd": roundTalk },
    {
      "main.tscn": make([...talking(), ...languageRow("")], "main", [flat]),
    },
    {
      "languages.gd": languages,
      "main.tscn": make([...talking(), ...languageRow("languages")], "main", [
        flat,
      ]),
    },
  ),
  "8-s1": both(
    { "main.gd": arabicTalk },
    { "main.tscn": make([...people, ...arabicBox(false)], "main", [flat]) },
    { "main.tscn": make([...people, ...arabicBox(true)], "main", [flat]) },
  ),
  "8-s2": both(
    { "main.tscn": talkScene },
    { "main.gd": longAtOnce },
    { "main.gd": longInParts },
  ),
  "9-s1": both(
    {
      "open.wav": 0,
      "bell.wav": 0,
      "main.tscn": make(
        [
          ...stage,
          sprite("Mira", "hero", 480, 392),
          player(
            "Door",
            "position = Vector2(160, 380)\n" + stream("open_wav"),
            ".",
            "2D",
          ),
          player(
            "Bell",
            "position = Vector2(800, 380)\n" + stream("bell_wav"),
            ".",
            "2D",
          ),
          ...box({ shown: false }),
        ],
        "main",
        [flat],
      ),
    },
    { "main.gd": noisesOnly },
    { "main.gd": noisesShown },
  ),
  "9-s2": both(
    {
      "main.tscn": sample(
        settingsBox([
          row(
            "Show",
            "CheckBox",
            'theme_override_font_sizes/font_size = 20\nbutton_pressed = true\ntext = "Subtitles"',
          ),
          title("Title", "Text size"),
          slider("Size", 18, 48, 2, 28),
        ]),
      ),
    },
    { "settings.gd": forgetsSettings },
    { "settings.gd": keepsSettings },
  ),
};
const film12 = () => readFileSync(new URL("./films/film.ogv", import.meta.url));
/** All files of a task. A sound and the film are named with 0. */
export function filesOf(task, when = "start") {
  const { start, end } = projects[task];
  const all = Object.values({ ...start, a: JSON.stringify(end) }).join("");
  return Object.fromEntries([
    ...Object.entries(pictures).filter(([name]) =>
      all.includes("res://" + name),
    ),
    ...Object.entries({ start, end }[when]).map(([name, text]) => [
      name,
      text === 0 ? (name.endsWith(".ogv") ? film12() : soundFile(name)) : text,
    ]),
  ]);
}
/** Lines for project.godot about languages. */
export const settingsOf = (task, when) => {
  const lines = [
    ...(task === "7-s2" || (task === "7-s1" && when === "end")
      ? [translated]
      : []),
    ...(task === "7-s1" && when === "end" ? ['locale/test="es"'] : []),
    ...(task === "8-s1" ? ['locale/test="ar"'] : []),
  ];
  return lines.length
    ? `\n[internationalization]\n\n${lines.join("\n")}\n`
    : "";
};
export const renderer = () => "gl_compatibility";
