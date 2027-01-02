// The projects of the course Rhythm Game in Godot: four frogs sing at night. Fireflies come down
// with the song, and each one wants its key in the right moment. Each task adds one part.
// The lessons, the videos and the downloads all use these files.
import { readFileSync } from "node:fs";
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#16283a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const LANES = [330, 430, 530, 630];
const COLORS = [
  "Color(0.55, 0.85, 0.5, 1)",
  "Color(0.95, 0.8, 0.4, 1)",
  "Color(0.5, 0.8, 0.95, 1)",
  "Color(0.95, 0.6, 0.65, 1)",
];
const frog = (mouth) =>
  svg(
    88,
    76,
    `<ellipse cx="44" cy="52" rx="36" ry="21" fill="#fff" ${dark}/><circle cx="24" cy="24" r="14" fill="#fff" ${dark}/><circle cx="64" cy="24" r="14" fill="#fff" ${dark}/><circle cx="24" cy="24" r="6" fill="#16283a"/><circle cx="64" cy="24" r="6" fill="#16283a"/>${mouth}`,
  );
let seed = 91;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const pictures = {
  "pond.svg": svg(
    960,
    540,
    `<rect width="960" height="540" fill="#1d3a5c"/><circle cx="820" cy="90" r="46" fill="#f4eecb"/><path d="M0 400h960v140H0z" fill="#23567a"/>` +
      Array.from(
        { length: 40 },
        () =>
          `<circle cx="${(chance() * 950) | 0}" cy="${(chance() * 330) | 0}" r="${1 + ((chance() * 3) | 0)}" fill="#cfe0f2"/>`,
      ).join("") +
      LANES.map(
        (x) =>
          `<rect x="${x - 44}" y="0" width="88" height="430" fill="#2b4f76"/><path d="M${x - 44} 0v430M${x + 44} 0v430" stroke="#1d3a5c" stroke-width="3"/><ellipse cx="${x}" cy="506" rx="46" ry="16" fill="#3f8f5a" ${dark}/>`,
      ).join("") +
      `<path d="M286 430h388" stroke="#f4eecb" stroke-width="5"/>` +
      LANES.map(
        (x) =>
          `<circle cx="${x}" cy="430" r="30" fill="#1d3a5c" stroke="#f4eecb" stroke-width="5"/>`,
      ).join("") +
      [60, 120, 190, 760, 850, 920]
        .map(
          (x) =>
            `<path d="M${x} 420V${300 + (x % 50)}" stroke="#3f6f4a" stroke-width="7" stroke-linecap="round"/><path d="M${x} ${330 + (x % 50)}v-34" stroke="#8a5a3a" stroke-width="14" stroke-linecap="round"/>`,
        )
        .join(""),
  ),
  "frog.svg": frog(`<path d="M24 54q20 10 40 0" fill="none" ${dark}/>`),
  "frog-sing.svg": frog(
    `<ellipse cx="44" cy="54" rx="13" ry="11" fill="#7a2f45" ${dark}/>`,
  ),
  "spark.svg": svg(16, 16, '<circle cx="8" cy="8" r="7" fill="#fff"/>'),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.09, 0.16, 0.23, 1)",
  "theme_override_constants/outline_size = 8",
];
const ROWS = [
  "........",
  "D...F...",
  "J...K...",
  "D...F...",
  "D.F.J.K.",
  "K.J.F.D.",
  "D==.J==.",
  "F==.K==.",
  "D.F.J.K.",
  "D.FFJ.KK",
  "K.J.FFD.",
  "DDFFJJK.",
];

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const dance = from("1-s2");
  const notes = from("2-s1");
  const fall = from("2-s2");
  const keys = from("3-s1");
  const hits = from("3-s2");
  const judge = from("4-s1");
  const misses = from("4-s2");
  const combo = from("5-s1");
  const sparks = from("5-s2");
  const mood = from("6-s1");
  const holds = from("6-s2");
  const count = from("7-s1");
  const late = from("7-s2");
  const record = from("8-s1");
  const ends = from("8-s2");

  const song = text(
    "extends AudioStreamPlayer",
    "# The clock of the game. Everything asks the song for the time.",
    "",
    dance && ["signal beat(number)", ""],
    "const BEAT := 0.5 # Seconds. 120 beats in a minute",
    "",
    "var now := 0.0",
    late && "var offset := 0.0 # Below 0 for a player who presses late",
    "var last_beat := -1",
    count && "var paused := false",
    "",
    count
      ? [
          "func start():",
          "	stop()",
          "	now = -2.0",
          "	last_beat = -5",
          "",
          "func pause(on: bool):",
          "	paused = on",
          "	stream_paused = on",
        ]
      : ["func _ready():", "	play()"],
    "",
    count ? "func _process(delta):" : "func _process(_delta):",
    count && [
      "	if paused:",
      "		return",
      "	if not playing and now < 0.0:",
      "		now += delta",
      "		if now >= 0.0:",
      "			play()",
    ],
    count ? "	elif playing:" : "	if playing:",
    "		var heard := get_playback_position() + AudioServer.get_time_since_last_mix()",
    `		heard -= AudioServer.get_output_latency()${late ? " + offset" : ""}`,
    "		now = maxf(now, heard) # The time never goes back",
    "	var number := floori(now / BEAT)",
    "	if number > last_beat:",
    "		last_beat = number",
    dance ? "		beat.emit(number)" : '		print("Beat ", number)',
  );
  const chart = text(
    "class_name Chart",
    "# Which key comes when. Each row is four beats, and each letter half a beat.",
    "",
    'const KEYS := "DFJK"',
    "const HALF := 0.25 # Seconds",
    "const EASY := [",
    ...ROWS.map((row) => `	"${holds ? row : row.replaceAll("=", ".")}",`),
    "]",
    "",
    notes && [
      "static func read(rows: Array) -> Array:",
      "	var notes := []",
      '	var all := "".join(rows)',
      "	for i in all.length():",
      "		var lane := KEYS.find(all[i])",
      "		if lane >= 0:",
      `			notes.append({"time": i * HALF, "lane": lane, "state": "coming"${holds ? ', "length": 0.0' : ""}})`,
      holds && ['		elif all[i] == "=":', "			notes[-1].length += HALF"],
      "	return notes",
    ],
    record && [
      "",
      "static func write(notes: Array) -> Array:",
      "	# The other way round: from notes to rows",
      '	var all := ".".repeat(96)',
      "	for note in notes:",
      "		var i := roundi(note.time / HALF)",
      "		if i >= 0 and i < 96:",
      "			all[i] = KEYS[note.lane]",
      "	var rows := []",
      "	for i in range(0, 96, 8):",
      "		rows.append(all.substr(i, 8))",
      "	return rows",
    ],
  );
  const field = text(
    "extends Node2D",
    "# Draws the fireflies. Their place comes from the time, and from nothing else.",
    "",
    `const LANES := [${LANES.join(", ")}]`,
    'const COLORS := [Color("8cd980"), Color("f2cc66"), Color("80ccf2"), Color("f299a6")]',
    "const LINE := 430.0",
    "const SPEED := 260.0 # Pixels in a second",
    "",
    "var list := []",
    "var now := 0.0",
    "",
    "func _process(_delta):",
    "	queue_redraw()",
    "",
    "func _draw():",
    "	for note in list:",
    '		if note.state == "done":',
    "			continue",
    "		var place := Vector2(LANES[note.lane], LINE - (note.time - now) * SPEED)",
    holds && ['		if note.state == "held":', "			place.y = LINE"],
    "		if place.y < -40 or place.y > 580:",
    "			continue",
    misses
      ? '		var color: Color = Color("5d6b7a") if note.state == "missed" else COLORS[note.lane]'
      : "		var color: Color = COLORS[note.lane]",
    holds && [
      "		if note.length > 0.0:",
      "			var top: float = LINE - (note.time + note.length - now) * SPEED",
      "			draw_line(place, Vector2(place.x, minf(top, place.y)), color.darkened(0.2), 20.0)",
    ],
    "		draw_circle(place, 24, color)",
    '		draw_circle(place, 13, Color("fffbe0"))',
  );
  const main = text(
    "extends Node2D",
    "# The choir: keys" +
      (hits ? ", hits" : "") +
      (combo ? ", points" : "") +
      " and frogs.",
    "",
    keys && "const KEYS := [KEY_D, KEY_F, KEY_J, KEY_K]",
    judge && "const PERFECT := 0.05 # Seconds before or after",
    hits && "const GOOD := 0.13",
    ends && 'const FILE := "user://pond.json"',
    "",
    combo && ["var score := 0", "var combo := 0"],
    mood && "var mood := 1.0",
    late && "var errors := []",
    record && "var recording := false",
    ends && "var points := 0.0 # 1 for perfect, and 0.5 for good",
    "",
    "func _ready():",
    dance && "	$Song.beat.connect(dance)",
    fall
      ? "	$Notes.list = Chart.read(Chart.EASY)"
      : notes && '	print(Chart.read(Chart.EASY).size(), " notes")',
    (record || ends) && "	$Song.finished.connect(finish)",
    count && "	$Song.start()",
    fall && ["", "func _process(_delta):", "	$Notes.now = $Song.now"],
    misses && [
      "	for note in $Notes.list:",
      '		if note.state == "coming" and $Song.now > note.time + GOOD:',
      '			note.state = "missed"',
      "			miss()",
    ],
    holds && [
      '		elif note.state == "held" and $Song.now >= note.time + note.length:',
      "			end_hold(note)",
    ],
    "",
    "func dance(number):",
    "	for frog in $Frogs.get_children():",
    "		frog.scale = Vector2(1.12, 0.88) if number % 4 == 0 else Vector2(1.06, 0.94)",
    '		create_tween().tween_property(frog, "scale", Vector2.ONE, 0.3)',
    count && '	$Screen/Count.text = str(-number) if number < 0 else ""',
    keys && [
      "",
      "func _unhandled_key_input(event):",
      "	if event.echo:",
      "		return",
      (count || late || record || ends) && "	if event.pressed:",
      (count || late || record || ends) && "		command(event.keycode)",
      "	var lane := KEYS.find(event.keycode)",
      "	if lane < 0:",
      "		return",
      "	var frog: Sprite2D = $Frogs.get_child(lane)",
      '	frog.texture = preload("res://frog-sing.svg") if event.pressed else preload("res://frog.svg")',
      hits && "	if event.pressed:",
      record
        ? [
            "		if recording:",
            '			$Notes.list.append({"time": $Song.now, "lane": lane, "state": "done", "length": 0.0})',
            "		else:",
            "			hit(lane)",
          ]
        : hits && "		hit(lane)",
      holds && ["	else:", "		let_go(lane)"],
    ],
    count && [
      "",
      "func command(key):",
      ends && [
        "	if $Screen/End.visible:",
        "		if key == KEY_ENTER:",
        "			get_tree().reload_current_scene()",
        "		return",
      ],
      "	if key == KEY_P:",
      "		$Song.pause(not $Song.paused)",
      '		$Screen/Count.text = "Pause" if $Song.paused else ""',
      late && [
        "	if key == KEY_C and errors:",
        "		$Song.offset -= average()",
        "		errors.clear()",
        '		$Screen/Late.text = "Set to %d ms" % roundi($Song.offset * 1000)',
      ],
      record && [
        "	if key == KEY_R and not recording:",
        "		recording = true",
        "		$Notes.list = []",
        '		say("Recording!")',
        "		$Song.start()",
      ],
    ],
    hits && [
      "",
      "func hit(lane: int):",
      "	# The next firefly of this lane, if it is near enough",
      "	for note in $Notes.list:",
      '		if note.lane != lane or note.state != "coming":',
      "			continue",
      "		var error: float = $Song.now - note.time",
      "		if absf(error) <= GOOD:",
      holds
        ? '			note.state = "held" if note.length > 0.0 else "done"'
        : '			note.state = "done"',
      judge ? "			praise(lane, error)" : false,
      "		return",
    ],
    judge && [
      "",
      "func praise(lane: int, error: float):",
      "	var perfect := absf(error) <= PERFECT",
      '	say("Perfect!" if perfect else "Early" if error < 0 else "Late")',
      combo && [
        "	combo += 1",
        "	score += (100 if perfect else 50) * mini(1 + combo / 10, 4)",
        "	show_score()",
      ],
      sparks && [
        "	var frog: Sprite2D = $Frogs.get_child(lane)",
        '	frog.get_node("Spark").restart()',
        "	var jump := create_tween()",
        '	jump.tween_property(frog, "position:y", 450.0 if perfect else 462.0, 0.08)',
        '	jump.tween_property(frog, "position:y", 474.0, 0.12)',
      ],
      mood && "	change_mood(0.04)",
      ends && "	points += 1.0 if perfect else 0.5",
      late && [
        "	errors.append(error)",
        '	$Screen/Late.text = "%+d ms. C: take it over" % roundi(average() * 1000)',
      ],
      "",
      "func say(words: String):",
      "	$Screen/Judge.text = words",
      "	$Screen/Judge.modulate.a = 1.0",
      '	create_tween().tween_property($Screen/Judge, "modulate:a", 0.0, 0.4)',
    ],
    late && [
      "",
      "func average() -> float:",
      "	return errors.reduce(func(sum, one): return sum + one, 0.0) / errors.size()",
    ],
    misses && [
      "",
      "func miss():",
      '	say("Miss")',
      combo && ["	combo = 0", "	show_score()"],
      mood && "	change_mood(-0.1)",
    ],
    combo && [
      "",
      "func show_score():",
      "	$Screen/Score.text = str(score)",
      '	$Screen/Combo.text = "%d in a row" % combo if combo > 2 else ""',
    ],
    mood && [
      "",
      "func change_mood(by: float):",
      "	mood = clampf(mood + by, 0.0, 1.0)",
      '	$Light.color = Color("4a5578").lerp(Color.WHITE, mood)',
      "	if mood == 0.0 and is_processing():",
      '		say("The pond falls asleep")',
      "		$Song.stop()",
      "		set_process(false)",
      ends && "		finish()",
    ],
    holds && [
      "",
      "func let_go(lane: int):",
      "	for note in $Notes.list:",
      '		if note.lane == lane and note.state == "held":',
      "			if $Song.now < note.time + note.length - GOOD:",
      '				note.state = "missed"',
      "				miss()",
      "			else:",
      "				end_hold(note)",
      "",
      "func end_hold(note: Dictionary):",
      '	note.state = "done"',
      "	score += 50",
      "	show_score()",
    ],
    (record || ends) && [
      "",
      "func finish():",
      record && [
        "	if recording:",
        "		recording = false",
        "		var rows := Chart.write($Notes.list)",
        '		print("\\n".join(rows))',
        "		$Notes.list = Chart.read(rows)",
        '		say("Now sing it!")',
        "		$Song.start()",
        ends && "		return",
      ],
      ends && [
        "	var part: float = points / maxi($Notes.list.size(), 1)",
        '	var grade := "S" if part > 0.95 else "A" if part > 0.8 else "B" if part > 0.6 else "C"',
        "	var best := 0",
        "	if FileAccess.file_exists(FILE):",
        "		best = int(JSON.parse_string(FileAccess.get_file_as_string(FILE)).best)",
        "	if score > best:",
        '		FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify({"best": score}))',
        '	$Screen/End.text = "%s\\n%d points, best %d\\nEnter: once more" % [grade, score, maxi(score, best)]',
        "	$Screen/End.show()",
      ],
    ],
  );
  const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      dance && script("main.gd"),
      node("Pond", "TextureRect", [
        box(0, 0, 960, 540),
        "mouse_filter = 2",
        "z_index = -3",
        `texture = ${ref("pond.svg")}`,
      ]),
      given("6-s1") && node("Light", "CanvasModulate"),
      node(
        "Frogs",
        "Node2D",
        [],
        LANES.map((x, n) =>
          node(
            "DFJK"[n],
            "Sprite2D",
            [
              `position = Vector2(${x}, 474)`,
              `self_modulate = ${COLORS[n]}`,
              `texture = ${ref("frog.svg")}`,
            ],
            given("5-s2") &&
              node("Spark", "CPUParticles2D", [
                "position = Vector2(0, -44)",
                "emitting = false",
                "amount = 14",
                "lifetime = 0.5",
                "one_shot = true",
                "explosiveness = 1.0",
                `texture = ${ref("spark.svg")}`,
                "direction = Vector2(0, -1)",
                "spread = 70.0",
                "gravity = Vector2(0, 500)",
                "initial_velocity_min = 120.0",
                "initial_velocity_max = 260.0",
                "scale_amount_min = 0.4",
                "color = Color(1, 0.95, 0.6, 1)",
              ]),
          ),
        ),
      ),
      given("2-s2") && node("Notes", "Node2D", fall && script("notes.gd")),
      node("Song", "AudioStreamPlayer", [
        from("1-s1") && script("song.gd"),
        `stream = ${ref("pond.ogg")}`,
        "volume_db = -6.0",
      ]),
      node(
        "Screen",
        "CanvasLayer",
        [],
        ["D", "F", "J", "K"].map((key, n) =>
          label(
            "Key" + key,
            [LANES[n] - 20, 510, 40, 28],
            20,
            key,
            middle,
            outline,
          ),
        ),
        given("4-s1") &&
          label(
            "Judge",
            [20, 180, 250, 110],
            36,
            "",
            middle,
            outline,
            "autowrap_mode = 3",
          ),
        given("5-s1") && label("Score", [24, 16, 240, 50], 38, "0", outline),
        given("5-s1") && label("Combo", [24, 66, 240, 34], 24, "", outline),
        given("7-s1") &&
          label("Count", [330, 250, 300, 110], 80, "", middle, outline),
        given("7-s2") &&
          label(
            "Late",
            [690, 480, 260, 30],
            18,
            "",
            "horizontal_alignment = 2",
            outline,
          ),
        given("8-s2") &&
          label(
            "End",
            [180, 120, 600, 260],
            52,
            "",
            middle,
            outline,
            "visible = false",
          ),
      ),
    ),
  );
  const all = {
    "main.tscn": mainScene,
    "song.gd": from("1-s1") && song,
    "main.gd": dance && main,
    "chart.gd": given("2-s1") && chart,
    "notes.gd": fall && field,
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export const projects = Object.fromEntries(
  TASKS.slice(0, 16).map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
const music = readFileSync(new URL("./sounds/pond.ogg", import.meta.url));
/** All files of a task, with the pictures and the song that it uses */
export function filesOf(task, when = "start") {
  const t = TASKS.indexOf(task);
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(
        ([file]) =>
          t >= { "frog-sing.svg": 4, "spark.svg": 9 }[file] ||
          !["frog-sing.svg", "spark.svg"].includes(file),
      ),
    ),
    "pond.ogg": music,
    ...projects[task][when],
  };
}
export const renderer = () => "gl_compatibility";
export const settingsOf = () =>
  '\n[application]\n\nconfig/name="Frog Choir"\nrun/main_scene="res://main.tscn"\n';
