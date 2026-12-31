// The projects of the course Game Audio Basics: Night Bakery, a small game to listen to. A
// mouse kneads dough, bakes bread and sells it. The game is ready, but silent. Learners give
// it everything that can be heard. The lessons, the videos and the downloads use these files.
import { bakerySound, bakerySounds, brokenSounds } from "./bakery-sounds.mjs";
import * as fight from "./hitboxes.mjs";
import { node, resource, TASKS, text } from "./mobile.mjs";
import { soundFile } from "./sounds.mjs";

const { svg } = fight;
const dark =
  'stroke="#2a1a22" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const many = (count, draw) =>
  Array.from({ length: count }, (_, n) => draw(n)).join("");
const bricks = many(9, (row) =>
  many(
    6,
    (n) =>
      `<rect x="${372 + n * 40 - (row % 2) * 20}" y="${172 + row * 30}" width="36" height="26" rx="5" fill="${["#b5654a", "#a85a43", "#c0714f"][(row * 5 + n * 3) % 3]}"/>`,
  ),
);
const room =
  `<rect width="960" height="540" fill="#5b3f52"/>` +
  many(
    16,
    (n) =>
      `<rect x="${n * 60}" width="30" height="430" fill="#63465a" fill-opacity=".7"/>`,
  ) +
  `<rect y="430" width="960" height="110" fill="#8a5a3c"/>` +
  many(
    5,
    (n) =>
      `<path d="M0 ${452 + n * 22}h960" stroke="#74492f" stroke-width="3"/>`,
  ) +
  `<rect y="422" width="960" height="12" fill="#3d2836"/>` +
  // The window with the moon.
  `<rect x="60" y="72" width="190" height="130" rx="10" fill="#1c2650" ${dark}/><circle cx="196" cy="112" r="22" fill="#fff0bd"/><circle cx="187" cy="106" r="19" fill="#1c2650"/><path d="M155 72v130M60 137h190" stroke="#8a5a3c" stroke-width="7"/><circle cx="92" cy="100" r="2.5" fill="#fff"/><circle cx="126" cy="118" r="2" fill="#fff"/><circle cx="84" cy="168" r="2" fill="#fff"/><circle cx="182" cy="172" r="2.5" fill="#fff"/><circle cx="226" cy="160" r="2" fill="#fff"/>` +
  // The table.
  `<rect x="62" y="372" width="22" height="100" fill="#8d5b38" ${dark}/><rect x="298" y="372" width="22" height="100" fill="#8d5b38" ${dark}/><rect x="44" y="346" width="294" height="30" rx="8" fill="#c88a55" ${dark}/>` +
  // The oven, with its chimney.
  `<rect x="446" y="0" width="68" height="180" fill="#8c4a3a" ${dark}/><clipPath id="o"><rect x="380" y="168" width="200" height="272" rx="26"/></clipPath><g clip-path="url(#o)"><rect x="370" y="160" width="220" height="290" fill="#7c4034"/>${bricks}</g><rect x="380" y="168" width="200" height="272" rx="26" fill="none" ${dark}/><path d="M408 366v-54q0-54 72-54t72 54v54z" fill="#2a1420" ${dark}/><rect x="396" y="364" width="168" height="16" rx="6" fill="#d9a066" ${dark}/>` +
  // The counter and the door of the shop.
  `<rect x="768" y="172" width="150" height="258" rx="8" fill="#23305c" ${dark}/><rect x="768" y="172" width="150" height="258" rx="8" fill="none" stroke="#8a5a3c" stroke-width="12"/><rect x="622" y="366" width="136" height="106" fill="#a86c43" ${dark}/><rect x="610" y="346" width="160" height="26" rx="8" fill="#d59a63" ${dark}/>`;
const loaf = (skin, light, cut) =>
  svg(
    90,
    60,
    `<path d="M8 44q-6-34 37-36 43 2 37 36-2 10-37 10T8 44z" fill="${skin}" ${dark}/><path d="M20 26q24-14 48-2" fill="none" stroke="${light}" stroke-width="6" stroke-linecap="round" stroke-opacity=".7"/><path d="M30 18l6 14M45 15l5 15M60 18l3 14" stroke="${cut}" stroke-width="4" stroke-linecap="round"/>`,
  );
export const pictures = {
  "room.svg": svg(960, 540, room),
  "mouse.svg": svg(
    130,
    170,
    `<path d="M96 140q34 4 26-30" fill="none" stroke="#c98f96" stroke-width="7" stroke-linecap="round"/><circle cx="32" cy="62" r="22" fill="#9d93a8" ${dark}/><circle cx="98" cy="62" r="22" fill="#9d93a8" ${dark}/><circle cx="32" cy="63" r="12" fill="#eab4bb"/><circle cx="98" cy="63" r="12" fill="#eab4bb"/><ellipse cx="65" cy="132" rx="35" ry="32" fill="#9d93a8" ${dark}/><path d="M42 116h46l6 44q-29 10-58 0z" fill="#fff6e6" ${dark}/><path d="M56 132h18v12H56z" fill="#e8d3ae"/><circle cx="65" cy="82" r="34" fill="#b0a6ba" ${dark}/><path d="M36 52q-14-34 14-36 8-16 30-4 24-2 16 38-30 8-60 2z" fill="#fffaf0" ${dark}/><path d="M36 50q30 10 60 0" fill="none" ${dark}/><circle cx="53" cy="80" r="4.5" fill="#2a1a22"/><circle cx="77" cy="80" r="4.5" fill="#2a1a22"/><ellipse cx="65" cy="92" rx="6" ry="4.5" fill="#e58a94" ${dark}/><path d="M57 101q8 7 16 0M40 92l-20-4M40 97l-19 4M90 92l20-4M90 97l19 4" fill="none" stroke="#2a1a22" stroke-width="3" stroke-linecap="round"/><ellipse cx="34" cy="128" rx="11" ry="9" fill="#b0a6ba" ${dark}/><ellipse cx="96" cy="128" rx="11" ry="9" fill="#b0a6ba" ${dark}/>`,
  ),
  "bear.svg": svg(
    130,
    190,
    `<circle cx="32" cy="36" r="17" fill="#7a5a48" ${dark}/><circle cx="98" cy="36" r="17" fill="#7a5a48" ${dark}/><path d="M14 188q-4-88 51-88t51 88z" fill="#3f7a78" ${dark}/><path d="M22 112q43 26 86 0l-2 20q-42 20-82 0z" fill="#e2b04a" ${dark}/><circle cx="65" cy="64" r="44" fill="#8f6b56" ${dark}/><ellipse cx="65" cy="80" rx="22" ry="17" fill="#d8b596" ${dark}/><circle cx="48" cy="56" r="5" fill="#2a1a22"/><circle cx="82" cy="56" r="5" fill="#2a1a22"/><ellipse cx="65" cy="73" rx="8" ry="6" fill="#2a1a22"/><path d="M56 86q9 7 18 0" fill="none" stroke="#2a1a22" stroke-width="3" stroke-linecap="round"/>`,
  ),
  "dough.svg": svg(
    90,
    60,
    `<path d="M8 46q-4-30 24-32 14-10 28 0 26 2 22 32-2 8-37 8T8 46z" fill="#f6e3bd" ${dark}/><path d="M24 28q10-8 20-4" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  ),
  "loaf.svg": loaf("#d18a43", "#f3c77f", "#8f5526"),
  "burnt.svg": loaf("#3a2a2c", "#6b5557", "#1d1315"),
};

const FILES = {
  mouse: ["Texture2D", "mouse.svg"],
  main_script: ["Script", "bakery.gd"],
  ...Object.fromEntries(
    ["sound", "meter", "view", "beat", "signs", "phone", "check"].map((id) => [
      id + "_script",
      ["Script", id + ".gd"],
    ]),
  ),
  hum: ["AudioStream", "hum.wav"],
  music: ["AudioStream", "calm.ogg"],
};
const box = (x, y, w, h) =>
  `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + w}.0\noffset_bottom = ${y + h}.0`;
const imported = (file, ...params) =>
  `[remap]\n\nimporter="${file.endsWith("ogg") ? "oggvorbisstr" : "wav"}"\n\n[deps]\n\nsource_file="res://${file}"\n\n[params]\n\n${params.join("\n")}\n`;

/** All files of one task, at its start (`end` false) or at its end. */
function files(task, end) {
  const t = TASKS.indexOf(task);
  /** What learners make in this task, or have made before. */
  const done = (name) => {
    const n = TASKS.indexOf(name);
    return n < t || (n === t && end);
  };
  /** What is there since the start of a task. */
  const from = (name) => t >= TASKS.indexOf(name);

  // ---------- The game, which is ready from the start ----------
  const bakery = text(
    "extends Node2D",
    "# A mouse bakes bread at night: A kneads, S uses the oven, and D sells.",
    "# happened tells everybody what happens. The bakery itself makes no sound.",
    "",
    "signal happened(event: String)",
    "",
    "const BAKED := 5.0 # Seconds until a loaf is ready",
    "const BURNT := 8.0 # and until it is too late.",
    'const ROOM := preload("res://room.svg")',
    'const DOUGH := preload("res://dough.svg")',
    'const LOAF := preload("res://loaf.svg")',
    'const COAL := preload("res://burnt.svg")',
    'const BEAR := preload("res://bear.svg")',
    from("2-s2") &&
      'const EVENTS := ["knead", "dough", "oven", "done", "burnt", "bread", "guest", "sale", "oops"]',
    "",
    "@export var bread := 0",
    "@export var sold := 0",
    "@export var dough := 0",
    "",
    "var kneads := 0",
    "var oven := -1.0 # How long the loaf has been inside. -1 is an empty oven.",
    "var guest := false",
    "var next_guest := 4.0",
    "",
    "func _process(delta):",
    "	if oven >= 0:",
    "		var before := oven",
    "		oven += delta",
    "		if before < BAKED and oven >= BAKED:",
    '			happened.emit("done")',
    "		if before < BURNT and oven >= BURNT:",
    '			happened.emit("burnt")',
    from("4-s1") && [
      "	if $Hum.playing != (oven >= 0):",
      "		$Hum.playing = oven >= 0",
    ],
    "	next_guest -= delta",
    "	if next_guest < 0 and not guest:",
    "		guest = true",
    '		happened.emit("guest")',
    "	queue_redraw()",
    "",
    "func _unhandled_key_input(event):",
    "	if not event.pressed or event.echo:",
    "		return",
    "	match event.keycode:",
    "		KEY_A: knead()",
    "		KEY_S: use_oven()",
    "		KEY_D: sell()",
    "		KEY_E: $Screen/Dark.visible = not $Screen/Dark.visible",
    from("2-s2") && "		KEY_R: rush()",
    from("7-s2") &&
      "		KEY_M: AudioServer.set_bus_mute(0, not AudioServer.is_bus_mute(0))",
    "",
    "func knead():",
    "	go_to(195)",
    "	if dough == 3:",
    '		happened.emit("oops")',
    "		return",
    "	kneads += 1",
    '	happened.emit("knead")',
    "	if kneads == 5:",
    "		kneads = 0",
    "		dough += 1",
    '		happened.emit("dough")',
    "",
    "func use_oven():",
    "	go_to(480)",
    "	if oven < 0 and dough > 0:",
    "		dough -= 1",
    "		oven = 0.0",
    '		happened.emit("oven")',
    "	elif oven >= BURNT:",
    "		oven = -1.0",
    '		happened.emit("oven")',
    "	elif oven >= BAKED:",
    "		oven = -1.0",
    "		bread += 1",
    '		happened.emit("bread")',
    "	else:",
    '		happened.emit("oops")',
    "",
    "func sell():",
    "	go_to(690)",
    "	if not guest or bread == 0:",
    '		happened.emit("oops")',
    "		return",
    "	guest = false",
    "	next_guest = 5.0",
    "	bread -= 1",
    "	sold += 1",
    '	$Screen/Sold.text = "Sold: %d" % sold',
    from("5-s2")
      ? [
          "	# Every third loaf is a feast.",
          '	happened.emit("feast" if sold % 3 == 0 else "sale")',
        ]
      : '	happened.emit("sale")',
    "",
    from("2-s2") && [
      "## A rush hour: everything happens within half a second.",
      "func rush():",
      "	for event in EVENTS:",
      "		happened.emit(event)",
      "		await get_tree().create_timer(0.05).timeout",
      "",
    ],
    "func go_to(x: float):",
    "	var way := create_tween()",
    '	way.tween_property($Mouse, "position:x", x, 0.12)',
    '	way.tween_property($Mouse, "scale", Vector2(1.1, 0.9), 0.05)',
    '	way.tween_property($Mouse, "scale", Vector2.ONE, 0.1)',
    "",
    "func _draw():",
    "	draw_texture(ROOM, Vector2.ZERO)",
    "	if guest:",
    "		draw_texture(BEAR, Vector2(778, 236))",
    "	for i in dough:",
    "		draw_texture(DOUGH, Vector2(52 + i * 62, 296))",
    "	if kneads > 0:",
    "		var big := Vector2(40 + kneads * 10, 60 - kneads * 3)",
    "		draw_texture_rect(DOUGH, Rect2(Vector2(284, 352) - big * Vector2(0.5, 1), big), false)",
    "	for i in bread:",
    "		draw_texture(LOAF, Vector2(616 + (i % 2) * 62, 296 - floorf(i / 2.0) * 34))",
    "	if oven >= 0:",
    "		draw_circle(Vector2(480, 322), 46, Color(1, 0.55, 0.15, 0.4 + 0.1 * sin(oven * 9)))",
    "		if oven < 1:",
    "			draw_texture(DOUGH, Vector2(435, 306))",
    "		elif oven < BURNT:",
    "			draw_texture(LOAF, Vector2(435, 306))",
    "		else:",
    "			draw_texture(COAL, Vector2(435, 306))",
    "			for i in 4:",
    "				var up := fmod(oven * 50 + i * 40, 160)",
    "				draw_circle(Vector2(480 + 16 * sin(up / 20 + i), 280 - up), 12 + up / 9, Color(0.2, 0.18, 0.2, 0.7 - up / 240))",
  );

  // ---------- What learners write ----------
  const hears = !done("1-s1")
    ? []
    : [
        "",
        "const LIST := {",
        '	"knead": preload("res://knead.wav"),',
        '	"oven": preload("res://door.wav"),',
        done("1-s2") && [
          !done("5-s1") && '	"bread": preload("res://crust.wav"),',
          '	"burnt": preload("res://burnt.wav"),',
          '	"guest": preload("res://bell.wav"),',
          !done("3-s1") && [
            '	"dough": preload("res://dough.wav"),',
            '	"done": preload("res://done.wav"),',
            '	"sale": preload("res://sale.wav"),',
            '	"oops": preload("res://oops.wav"),',
          ],
        ],
        "}",
        done("2-s1") && [
          "## How much quieter than the most important sounds, in decibels.",
          'const QUIETER := {"knead": 16.0, "oven": 10.0, "bread": 6.0, "dough": 10.0, "sale": 6.0}',
        ],
        done("3-s1") && [
          'const NOTE := preload("res://note.wav")',
          "## Notes, counted in half steps from C.",
          "const MELODY := {",
          '	"dough": [0, 4],',
          '	"done": [7, 12, 7, 12],',
          '	"sale": [7, 12, 16],',
          '	"oops": [-4, -5],',
          done("5-s1") && '	"bread": [12, 16, 19],',
          "}",
        ],
        done("3-s2") && [
          "## Five notes that fit together in every order.",
          "const SCALE := [0, 2, 4, 7, 9]",
        ],
        done("5-s1") && [
          "## What comes before the big moment: a sound, its decibels, and the time until the next one.",
          "const BEFORE := {",
          '	"bread": [',
          '		[preload("res://door.wav"), -12.0, 0.25],',
          '		[preload("res://steam.wav"), -8.0, 0.3],',
          '		[preload("res://crust.wav"), -2.0, 0.1],',
          "	],",
          "}",
        ],
        done("7-s1") && 'const TICK := preload("res://tick.wav")',
        done("1-s2") && [
          "",
          "var voices: AudioStreamPlaybackPolyphonic",
          done("3-s2") && "var kneads := 0",
          done("7-s1") && "var next_tick := 0.0",
        ],
        "",
        "func _ready():",
        '	$"..".happened.connect(hear)',
        done("1-s2") && [
          "	$Voice.stream = AudioStreamPolyphonic.new()",
          "	$Voice.play()",
          "	voices = $Voice.get_stream_playback()",
        ],
        "",
        "func hear(event: String):",
        done("5-s2") && ['	if event == "feast":', "		feast()", "		return"],
        done("5-s1") && [
          "	for part in BEFORE.get(event, []):",
          "		voices.play_stream(part[0], 0, part[1])",
          "		await get_tree().create_timer(part[2]).timeout",
        ],
        done("3-s2")
          ? [
              '	if event == "knead":',
              "		play_note(SCALE[kneads % SCALE.size()], -14)",
              "		kneads += 1",
            ]
          : from("3-s2") && [
              '	if event == "knead":',
              "		play_note(randi_range(0, 11), -14)",
            ],
        done("3-s1")
          ? [
              "	if event in MELODY:",
              "		sing(MELODY[event])",
              "	elif event in LIST:",
            ]
          : "	if event in LIST:",
        !done("1-s2")
          ? ["		$Voice.stream = LIST[event]", "		$Voice.play()"]
          : done("2-s1")
            ? "		voices.play_stream(LIST[event], 0, -QUIETER.get(event, 0.0))"
            : "		voices.play_stream(LIST[event])",
        "	else:",
        '		print("Silent: ", event)',
        done("3-s1") && [
          "",
          "func sing(notes: Array):",
          "	for half_steps in notes:",
          "		play_note(half_steps, -4)",
          "		await get_tree().create_timer(0.1).timeout",
          "",
          "func play_note(half_steps: int, decibels: float):",
          "	# Twelve half steps higher is twice as fast.",
          "	voices.play_stream(NOTE, 0, decibels, pow(2.0, half_steps / 12.0))",
        ],
        done("5-s2") && [
          "",
          "## Silence first. Then nobody can miss what comes.",
          "func feast():",
          '	var music := $"../Music"',
          "	var normal: float = music.volume_db",
          '	create_tween().tween_property(music, "volume_db", -60.0, 0.15)',
          "	await get_tree().create_timer(0.8).timeout",
          "	sing([0, 4, 7, 12, 16, 19, 24])",
          "	await get_tree().create_timer(1.6).timeout",
          '	create_tween().tween_property(music, "volume_db", normal, 1.0)',
        ],
        done("7-s1") && [
          "",
          "## Ticks faster and higher until the loaf is ready, and still faster until it burns.",
          "func _process(delta):",
          '	var part: float = $"..".oven / $"..".BAKED',
          "	next_tick -= delta",
          "	if part < 0 or part > 1.6 or next_tick > 0:",
          "		return",
          "	next_tick = 0.8 - 0.4 * part",
          "	voices.play_stream(TICK, 0, -10, 1.0 + part)",
        ],
      ];
  const soundScript = text(
    "extends Node",
    "# Gives the events of the bakery their sounds.",
    hears,
  );
  const meterScript = text(
    "extends Control",
    "# Shows how loud everything is together. Red is too loud.",
    done("2-s2") && [
      "",
      "var top := -60.0",
      "var worst := -60.0",
      "",
      "func _process(delta):",
      "	var now := AudioServer.get_bus_peak_volume_left_db(0, 0)",
      "	# It falls slowly, so that the eye can follow.",
      "	top = maxf(maxf(now, -60.0), top - 15 * delta)",
      "	worst = maxf(worst, top)",
      "	queue_redraw()",
      "",
      "func _draw():",
      "	var part := clampf((top + 60) / 60, 0, 1)",
      '	draw_rect(Rect2(Vector2.ZERO, size), Color("#1b1524"))',
      "	draw_rect(Rect2(0, 0, size.x * part, size.y), Color.RED if worst > 0 else Color.SPRING_GREEN)",
      '	draw_string(get_theme_default_font(), Vector2(8, 17), "%d dB" % top)',
    ],
  );
  const viewScript = text(
    "extends Control",
    "# Shows which pitches can be heard: deep ones on the left, and high ones on the right.",
    done("4-s1") && [
      "",
      "const BARS := 40",
      "const DEEP := 60.0 # Hertz",
      "const HIGH := 8000.0",
      "",
      "func _process(_delta):",
      "	queue_redraw()",
      "",
      "## Each bar is the same musical step higher than the one before.",
      "func hertz(bar: int) -> float:",
      "	return DEEP * pow(HIGH / DEEP, float(bar) / BARS)",
      "",
      "func _draw():",
      '	draw_rect(Rect2(Vector2.ZERO, size), Color("#1b1524"))',
      "	var ear := AudioServer.get_bus_effect_instance(0, 0) as AudioEffectSpectrumAnalyzerInstance",
      "	var wide := size.x / BARS",
      "	for bar in BARS:",
      "		var strength := ear.get_magnitude_for_frequency_range(hertz(bar), hertz(bar + 1)).length()",
      "		var part := clampf((linear_to_db(strength) + 75) / 60, 0, 1)",
      "		var color := Color.from_hsv(0.05 + 0.6 * bar / BARS, 0.7, 1)",
      "		draw_rect(Rect2(bar * wide, size.y * (1 - part), wide - 2, size.y * part), color)",
    ],
  );
  const beatScript = text(
    "extends AudioStreamPlayer",
    "# Plays the music of the bakery, one step after the other.",
    done("6-s1") && [
      "",
      "const DRUMS := {",
      '	"kick": preload("res://kick.wav"),',
      '	"clap": preload("res://clap.wav"),',
      '	"hat": preload("res://hat.wav"),',
      "}",
      "## A bar has 16 steps, and x is a hit.",
      "const PATTERN := {",
      '	"kick": "x.....x.x.......",',
      '	"clap": "....x.......x...",',
      '	"hat":  "x.x.x.x.x.x.x.xx",',
      "}",
      "const STEP := 60.0 / 100 / 4 # 100 beats in a minute, and 4 steps in a beat",
      done("6-s2") && [
        'const NOTE := preload("res://note.wav")',
        'const BASS := preload("res://bass.wav")',
        "## One chord for each bar: C, A minor, F and G.",
        "const CHORDS := [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]]",
      ],
      "",
      "var voices: AudioStreamPlaybackPolyphonic",
      "var time := 0.0",
      "var step := 0",
      done("6-s2") && "var bar := 0",
      "",
      "func _ready():",
      "	stream = AudioStreamPolyphonic.new()",
      "	play()",
      "	voices = get_stream_playback()",
      "",
      "func _process(delta):",
      "	time += delta",
      "	while time >= STEP:",
      "		time -= STEP",
      "		play_step()",
      "		step = (step + 1) % 16",
      done("6-s2") && ["		if step == 0:", "			bar = (bar + 1) % CHORDS.size()"],
      "",
      "func play_step():",
      "	for drum in PATTERN:",
      '		if PATTERN[drum][step] == "x":',
      "			voices.play_stream(DRUMS[drum], 0, -10)",
      done("6-s2") && [
        "	var chord: Array = CHORDS[bar]",
        "	if step in [0, 6, 8, 14]:",
        "		play_note(BASS, chord[0], -6)",
        done("8-s1") && [
          "		# The same note, two octaves higher, for speakers without a bass.",
          "		play_note(NOTE, chord[0] - 12, -14)",
        ],
        "	if step == 0:",
        "		for half_steps in chord:",
        "			play_note(NOTE, half_steps, -20)",
        "	# The melody takes any note of the chord, or rests.",
        "	if step % 2 == 0 and randf() < 0.6:",
        "		play_note(NOTE, chord.pick_random() + 12, -16)",
        "",
        "func play_note(sound: AudioStream, half_steps: int, decibels: float):",
        "	voices.play_stream(sound, 0, decibels, pow(2.0, half_steps / 12.0))",
      ],
    ],
  );
  const signsScript = text(
    "extends Control",
    "# Shows what others hear.",
    done("7-s2") && [
      "",
      "## What to read, and where it happens.",
      "const SIGNS := {",
      '	"guest": ["Ding-dong!", Vector2(790, 190)],',
      '	"done": ["Ready!", Vector2(430, 200)],',
      '	"burnt": ["Burnt!", Vector2(430, 200)],',
      '	"dough": ["Plop", Vector2(150, 250)],',
      '	"oops": ["Not now", Vector2(430, 440)],',
      "}",
      "",
      "func _ready():",
      '	$"../..".happened.connect(show_sign)',
      "",
      "func show_sign(event: String):",
      "	if event not in SIGNS:",
      "		return",
      "	var sign_label := Label.new()",
      "	sign_label.text = SIGNS[event][0]",
      "	sign_label.position = SIGNS[event][1]",
      '	sign_label.theme_type_variation = "Sign"',
      "	add_child(sign_label)",
      "	var way := sign_label.create_tween()",
      '	way.tween_property(sign_label, "position:y", sign_label.position.y - 30, 0.2)',
      "	way.tween_interval(1.2)",
      '	way.tween_property(sign_label, "modulate:a", 0.0, 0.3)',
      "	way.tween_callback(sign_label.queue_free)",
    ],
  );
  const phoneScript = text(
    "extends Node",
    "# P plays everything like the small speaker of a phone.",
    done("8-s1") && [
      "",
      "var small := false",
      "",
      "func _ready():",
      "	AudioServer.set_bus_effect_enabled(0, 1, small)",
      "",
      "func _unhandled_key_input(event):",
      "	if event.pressed and event.keycode == KEY_P:",
      "		small = not small",
      "		AudioServer.set_bus_effect_enabled(0, 1, small)",
      '		$"../Screen/Phone".visible = small',
    ],
  );
  const checkScript = text(
    "extends Node",
    "# C listens to every sound before the players do.",
    done("8-s2") && [
      "",
      "func _unhandled_key_input(event):",
      "	if event.pressed and event.keycode == KEY_C:",
      '		var list: Dictionary = $"../Sound".LIST',
      "		for name_of_event in list:",
      '			print(name_of_event, ": ", look_at(list[name_of_event]))',
      "",
      "func look_at(sound: AudioStream) -> String:",
      "	var player := sound.instantiate_playback()",
      "	player.start()",
      "	var rate := AudioServer.get_mix_rate()",
      "	var begins := -1",
      "	var top := 0.0",
      "	var samples := player.mix_audio(1.0, int(sound.get_length() * rate))",
      "	for i in samples.size():",
      "		var strength := absf(samples[i].x)",
      "		top = maxf(top, strength)",
      "		if begins < 0 and strength > 0.02:",
      "			begins = i",
      "	if begins < 0 or top < 0.2:",
      '		return "TOO QUIET, %d dB" % linear_to_db(top)',
      "	if begins / rate > 0.05:",
      '		return "TOO LATE, by %.2f seconds" % (begins / rate)',
      '	return "good"',
    ],
  );

  // ---------- The scene ----------
  const label = (name, words, x, y, w, ...more) =>
    node(
      name,
      "Label",
      "Screen",
      more,
      box(x, y, w, 34),
      'theme = ExtResource("theme")',
      `text = "${words}"`,
      "horizontal_alignment = 1",
    );
  const own = from("6-s1");
  const scene = resource(
    "gd_scene",
    { ...FILES, theme: ["Theme", "theme.tres"] },
    [
      node(
        "Main",
        "Node2D",
        "",
        'script = ExtResource("main_script")',
        ["4-s1", "4-s2", "5-s1", "7-s1"].includes(task) && "dough = 1",
        from("5-s1") && t < TASKS.indexOf("6-s1") && "bread = 1",
        task === "5-s2" && "sold = 2",
      ),
      node(
        "Mouse",
        "Sprite2D",
        ".",
        "position = Vector2(195, 525)",
        'texture = ExtResource("mouse")',
        "offset = Vector2(0, -80)",
      ),
      from("4-s1") &&
        node(
          "Hum",
          "AudioStreamPlayer",
          ".",
          'stream = ExtResource("hum")',
          "volume_db = -4.0",
          done("4-s2") && 'bus = &"Room"',
        ),
      from("3-s2") &&
        (own
          ? node(
              "Music",
              "AudioStreamPlayer",
              ".",
              "volume_db = -11.0",
              'script = ExtResource("beat_script")',
            )
          : node(
              "Music",
              "AudioStreamPlayer",
              ".",
              'stream = ExtResource("music")',
              "volume_db = -14.0",
              "autoplay = true",
            )),
      node("Sound", "Node", ".", 'script = ExtResource("sound_script")'),
      node(
        "Voice",
        "AudioStreamPlayer",
        "Sound",
        done("2-s2") && "volume_db = -8.0",
      ),
      from("8-s1") &&
        node("Phone", "Node", ".", 'script = ExtResource("phone_script")'),
      from("8-s2") &&
        node("Check", "Node", ".", 'script = ExtResource("check_script")'),
      node("Screen", "CanvasLayer", "."),
      label("Sold", "Sold: 0", 20, 14, 130),
      label("KeyA", "A  Knead", 105, 222, 180),
      label("KeyS", "S  Oven", 390, 122, 180),
      label("KeyD", "D  Sell", 600, 222, 170),
      from("2-s2") &&
        node(
          "Meter",
          "Control",
          "Screen",
          "layout_mode = 3",
          "anchors_preset = 0",
          box(620, 14, 320, 22),
          'script = ExtResource("meter_script")',
        ),
      from("4-s1") &&
        node(
          "View",
          "Control",
          "Screen",
          "layout_mode = 3",
          "anchors_preset = 0",
          box(620, 42, 320, 110),
          'script = ExtResource("view_script")',
        ),
      from("7-s2") &&
        node(
          "Signs",
          "Control",
          "Screen",
          "layout_mode = 3",
          "anchors_preset = 15",
          "anchor_right = 1.0",
          "anchor_bottom = 1.0",
          "mouse_filter = 2",
          'theme = ExtResource("theme")',
          'script = ExtResource("signs_script")',
        ),
      from("8-s1") &&
        label("Phone", "Small speaker", 170, 14, 200, "visible = false"),
      node(
        "Dark",
        "ColorRect",
        "Screen",
        "visible = false",
        "anchors_preset = 15",
        "anchor_right = 1.0",
        "anchor_bottom = 1.0",
        "color = Color(0.03, 0.02, 0.05, 1)",
      ),
      node(
        "Words",
        "Label",
        "Screen/Dark",
        "layout_mode = 0",
        box(330, 250, 300, 40),
        'theme = ExtResource("theme")',
        'text = "Eyes closed. Listen!"',
        "horizontal_alignment = 1",
      ),
    ],
  );
  const theme = resource('gd_resource type="Theme"', {}, [
    '[sub_resource type="StyleBoxFlat" id="plate"]\ncontent_margin_left = 12.0\ncontent_margin_top = 4.0\ncontent_margin_right = 12.0\ncontent_margin_bottom = 4.0\nbg_color = Color(1, 0.95, 0.82, 1)\ncorner_radius_top_left = 10\ncorner_radius_top_right = 10\ncorner_radius_bottom_right = 10\ncorner_radius_bottom_left = 10',
    '[resource]\ndefault_font_size = 22\nLabel/colors/font_color = Color(1, 0.95, 0.82, 1)\nLabel/colors/font_outline_color = Color(0.165, 0.1, 0.133, 1)\nLabel/constants/outline_size = 8\nSign/base_type = &"Label"\nSign/colors/font_color = Color(0.165, 0.1, 0.133, 1)\nSign/constants/outline_size = 0\nSign/font_sizes/font_size = 26\nSign/styles/normal = SubResource("plate")',
  ]);

  // ---------- The buses ----------
  const view = done("4-s1");
  const roomy = done("4-s2");
  const small = done("8-s1");
  const buses =
    view &&
    resource('gd_resource type="AudioBusLayout"', {}, [
      '[sub_resource type="AudioEffectSpectrumAnalyzer" id="view"]\nresource_name = "SpectrumAnalyzer"',
      small &&
        '[sub_resource type="AudioEffectHighPassFilter" id="small"]\nresource_name = "HighPassFilter"\ncutoff_hz = 500.0',
      roomy &&
        '[sub_resource type="AudioEffectLowPassFilter" id="soft"]\nresource_name = "LowPassFilter"\ncutoff_hz = 400.0',
      [
        "[resource]",
        'bus/0/effect/0/effect = SubResource("view")',
        "bus/0/effect/0/enabled = true",
        small && 'bus/0/effect/1/effect = SubResource("small")',
        small && "bus/0/effect/1/enabled = true",
        roomy &&
          'bus/1/name = &"Room"\nbus/1/solo = false\nbus/1/mute = false\nbus/1/bypass_fx = false\nbus/1/volume_db = 0.0\nbus/1/send = &"Master"\nbus/1/effect/0/effect = SubResource("soft")\nbus/1/effect/0/enabled = true',
      ]
        .filter(Boolean)
        .join("\n"),
    ]);
  const all = {
    "main.tscn": scene,
    "theme.tres": theme,
    "default_bus_layout.tres": buses,
    "bakery.gd": bakery,
    "sound.gd": soundScript,
    "meter.gd": from("2-s2") && meterScript,
    "view.gd": from("4-s1") && viewScript,
    "beat.gd": from("6-s1") && beatScript,
    "signs.gd": from("7-s2") && signsScript,
    "phone.gd": from("8-s1") && phoneScript,
    "check.gd": from("8-s2") && checkScript,
    "hum.wav.import": from("4-s1") && imported("hum.wav", "edit/loop_mode=2"),
    "calm.ogg.import":
      from("3-s2") && !own && imported("calm.ogg", "loop=true"),
    "burnt.wav.import": done("8-s2") && imported("burnt.wav", "edit/trim=true"),
    "door.wav.import":
      done("8-s2") && imported("door.wav", "edit/normalize=true"),
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export { TASKS };
export const projects = Object.fromEntries(
  TASKS.map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
/** All files of a task, with the pictures and sounds that it uses. */
export function filesOf(task, when = "start") {
  // The sounds that learners add are there from the start.
  const used = Object.values(projects[task])
    .flatMap((made) => Object.values(made))
    .join("\n");
  const sounds = Object.fromEntries([
    ...bakerySounds.map((file) => [
      file,
      bakerySound(file, task === "8-s2" && brokenSounds.includes(file)),
    ]),
    ["calm.ogg", soundFile("calm.ogg")],
  ]);
  return {
    ...Object.fromEntries(
      Object.entries({ ...pictures, ...sounds }).filter(([file]) =>
        used.includes(`res://${file}`),
      ),
    ),
    ...projects[task][when],
  };
}
export const renderer = () => "gl_compatibility";
