// The projects of the course Typing Game in Godot: Ulla, an owl, brings the night mail. Envelopes
// sink from the sky, and whoever types their word sends them on their way. Each task adds one part.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#2a2440" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
let seed = 29;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const envelope = (paper, flap, stamp) =>
  svg(
    150,
    70,
    `<rect x="3" y="3" width="144" height="64" rx="6" fill="${paper}" ${dark}/><path d="M5 6l70 26 70-26" fill="none" stroke="${flap}" stroke-width="3"/><rect x="126" y="44" width="14" height="16" fill="${stamp}"/>`,
  );
export const pictures = {
  "night.svg": svg(
    960,
    540,
    `<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2c5a"/><stop offset="1" stop-color="#6a5a8a"/></linearGradient></defs><rect width="960" height="540" fill="url(#n)"/><circle cx="230" cy="100" r="42" fill="#f7efc8"/><circle cx="212" cy="90" r="42" fill="#33346a"/>` +
      Array.from(
        { length: 60 },
        () =>
          `<circle cx="${(chance() * 960) | 0}" cy="${(chance() * 380) | 0}" r="${1 + ((chance() * 2) | 0)}" fill="#d8d4f0"/>`,
      ).join("") +
      `<path d="M0 540v-50h60v-30l40-30 40 30v30h90v-40h60v40h110v-50l35-26 35 26v50h120v-36h70v36h80v-50l45-34 45 34v50h130v50z" fill="#2a2440"/>` +
      [
        [78, 470],
        [112, 470],
        [246, 466],
        [425, 456],
        [448, 456],
        [612, 470],
        [755, 452],
        [792, 452],
      ]
        .map(
          ([x, y]) =>
            `<rect x="${x}" y="${y}" width="12" height="14" fill="#ffd97a"/>`,
        )
        .join(""),
  ),
  "letter.svg": envelope("#f4ecd8", "#c8b898", "#d8604f"),
  "wind.svg": envelope("#cfe8f4", "#8ab4cc", "#4a8ab0"),
  "parcel.svg": svg(
    560,
    80,
    `<rect x="3" y="3" width="554" height="74" rx="8" fill="#d8b080" ${dark}/><path d="M90 4v72M470 4v72" stroke="#b0503f" stroke-width="10"/>`,
  ),
  "owl.svg": svg(
    90,
    90,
    `<path d="M18 30Q14 12 24 8l12 10h18L66 8q10 4 6 22 10 16 4 34-8 18-31 18T14 64q-6-18 4-34z" fill="#8a6a4a" ${dark}/><path d="M30 52q15-12 30 0-2 24-15 26-13-2-15-26z" fill="#e0c8a0"/><circle cx="33" cy="36" r="11" fill="#fff" ${dark}/><circle cx="57" cy="36" r="11" fill="#fff" ${dark}/><circle cx="34" cy="37" r="4" fill="#2a2440"/><circle cx="56" cy="37" r="4" fill="#2a2440"/><path d="M41 44h8l-4 8z" fill="#f0a040" ${dark}/>`,
  ),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.16, 0.14, 0.25, 1)",
  "theme_override_constants/outline_size = 8",
];
const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
const own = {
  cloth:
    '[sub_resource type="StyleBoxFlat" id="cloth"]\nbg_color = Color(0.16, 0.14, 0.25, 0.97)\n' +
    ["top_left", "top_right", "bottom_right", "bottom_left"]
      .map((corner) => `corner_radius_${corner} = 16`)
      .join("\n"),
};
const at = (x, y) => `position = Vector2(${x}, ${y})`;

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const list = from("1-s2");
  const fall = from("2-s1");
  const pick = from("2-s2");
  const lives = from("3-s1");
  const errors = from("3-s2");
  const levels = from("4-s1");
  const points = from("4-s2");
  const drop = from("5-s1");
  const wind = from("5-s2");
  const stats = from("6-s1");
  const keysDrawn = from("6-s2");
  const train = from("7-s1");
  const ownWords = from("7-s2");
  const parcel = from("8-s1");
  const pace = from("8-s2");

  const letter = text(
    "extends Node2D",
    "class_name Letter",
    "# An envelope with a word. Each right key takes one letter of it away.",
    "",
    'var word := "owl"',
    "var typed := 0",
    fall && "var speed := 40.0",
    wind && 'var kind := ""',
    "",
    "func _ready():",
    wind && [
      '	if kind == "wind":',
      '		$Picture.texture = preload("res://wind.svg")',
    ],
    parcel && [
      '	if kind == "parcel":',
      '		$Picture.texture = preload("res://parcel.svg")',
    ],
    "	show_word()",
    fall && ["", "func _process(delta):", "	position.y += speed * delta"],
    "",
    "func next_key() -> String:",
    "	return word[typed]",
    "",
    "func type(key: String) -> bool:",
    "	if key != next_key():",
    "		return false",
    "	typed += 1",
    "	show_word()",
    "	return true",
    "",
    "func is_done() -> bool:",
    "	return typed == word.length()",
    "",
    "func show_word():",
    "	# What is typed already becomes pale.",
    '	$Word.text = "[center][color=#b8a888]%s[/color][color=#2a2440]%s[/color][/center]" % [word.left(typed), word.substr(typed)]',
    pick && [
      "",
      "func choose(value: bool):",
      "	z_index = 1 if value else 0",
      "	scale = Vector2(1.25, 1.25) if value else Vector2.ONE",
    ],
    errors && [
      "",
      "func shake():",
      "	var away := create_tween()",
      "	for side in [8, -8, 5, 0]:",
      '		away.tween_property($Picture, "position:x", side, 0.04)',
    ],
  );
  const words = text(
    "class_name Words",
    "# All words of the game. They only have small letters.",
    "",
    "const EASY := [",
    '	"owl", "moon", "star", "nest", "wing", "leaf", "tree", "roof", "door", "lamp", "bell", "fox",',
    '	"mouse", "cloud", "hat", "key", "ink", "pen", "rain", "jam", "zoo", "yarn", "quiz", "vase",',
    "]",
    levels && [
      "const MIDDLE := [",
      '	"letter", "window", "garden", "planet", "candle", "feather", "jacket", "basket", "yellow",',
      '	"kitten", "quiet", "violin", "zebra", "island", "orange", "rocket", "hammer", "uncle",',
      "]",
      "const LONG := [",
      '	"midnight", "envelope", "postcard", "birthday", "raincoat", "jellyfish", "keyboard", "voyager",',
      '	"lighthouse", "question", "umbrella", "apartment", "cinnamon", "dragonfly", "waterfall", "zeppelin",',
      "]",
    ],
    parcel && [
      "const PARCELS := [",
      '	"the owl brings the mail", "good night little town", "a long way over the roofs",',
      '	"who writes letters gets letters", "the moon reads along",',
      "]",
    ],
    levels && [
      "",
      "static func of(level: int) -> Array:",
      "	if level < 3:",
      "		return EASY",
      "	return EASY + MIDDLE if level < 5 else MIDDLE + LONG",
    ],
    ownWords && [
      "",
      "static func own() -> Array:",
      "	# One word in each line. Every language works that your keyboard can write.",
      '	const FILE := "user://words.txt"',
      "	if not FileAccess.file_exists(FILE):",
      "		return []",
      "	var found := []",
      '	for line in FileAccess.get_file_as_string(FILE).split("\\n"):',
      "		var word := line.strip_edges().to_lower()",
      "		if word.length() > 1 and not word in found:",
      "			found.append(word)",
      "	return found",
    ],
  );
  const keys = text(
    "extends Control",
    "# A keyboard that shows which keys were hard: green is good, and red needs practice.",
    "",
    'const ROWS := ["qwertyuiop", "asdfghjkl", "zxcvbnm"]',
    "",
    "var hits := {}",
    "var misses := {}",
    "",
    "func count(key: String, right: bool):",
    "	var where := hits if right else misses",
    "	where[key] = where.get(key, 0) + 1",
    "",
    "func trouble(key: String) -> float:",
    "	# 0 is never wrong, and 1 is always wrong.",
    "	var wrong: float = misses.get(key, 0)",
    "	return wrong / maxf(wrong + hits.get(key, 0), 1.0)",
    "",
    "func _draw():",
    "	for row in ROWS.size():",
    "		for i in ROWS[row].length():",
    "			var key: String = ROWS[row][i]",
    "			var place := Vector2(i * 36 + row * 14, row * 36)",
    '			var color := Color("5a5480")',
    "			if hits.has(key) or misses.has(key):",
    '				color = Color("4a9a6a").lerp(Color("e0503f"), minf(trouble(key) * 3.0, 1.0))',
    "			draw_rect(Rect2(place, Vector2(32, 32)), color)",
    "			draw_string(ThemeDB.fallback_font, place + Vector2(11, 22), key, HORIZONTAL_ALIGNMENT_LEFT, -1, 18)",
  );
  const main = text(
    "extends Node2D",
    "# The night mail: which letters come, and what is typed.",
    "",
    pace && 'const FILE := "user://mail.json"',
    'const LETTER := preload("res://letter.tscn")',
    "",
    "var target: Letter",
    list && "var delivered := 0",
    fall && "var next_letter := 0.0",
    lives && "var lives := 3",
    errors && ["var streak := 0", "var errors := 0"],
    levels && "var level := 1",
    points && "var score := 0",
    wind && "var calm := 0.0",
    stats && ["var right_keys := 0", "var time := 0.0"],
    ownWords && "var own := Words.own()",
    parcel && "var parcel_waits := false",
    pace && "var pace := 1.0",
    "",
    "func _ready():",
    !fall && "	new_letter()",
    list && "	show_all()",
    !fall && !list && "	pass",
    fall && [
      "",
      "func _process(delta):",
      lives && ["	if lives == 0:", "		return"],
      stats && [
        "	if target: # Waiting for the next letter does not count.",
        "		time += delta",
      ],
      wind && [
        "	calm -= delta",
        "	for letter in $Letters.get_children():",
        "		letter.set_process(calm <= 0.0)",
        "	if calm > 0.0:",
        "		return",
      ],
      "	next_letter -= delta",
      parcel
        ? "	if next_letter <= 0.0 and not parcel_waits:"
        : "	if next_letter <= 0.0:",
      levels
        ? `		next_letter = maxf(3.4 - level * 0.25, 1.3)${pace ? " / pace" : ""}`
        : "		next_letter = 3.0",
      "		new_letter()",
      lives && [
        "	for letter in $Letters.get_children():",
        "		if letter.position.y > 470.0:",
        "			lose(letter)",
      ],
    ],
    "",
    "func new_letter():",
    "	var letter := LETTER.instantiate()",
    list ? "	letter.word = new_word()" : false,
    fall
      ? "	letter.position = Vector2(randf_range(110, 700), -40)"
      : "	letter.position = Vector2(480, 240)",
    levels && `	letter.speed = (22.0 + level * 5.0)${pace ? " * pace" : ""}`,
    wind && ["	if randf() < 0.1:", '		letter.kind = "wind"'],
    "	$Letters.add_child(letter)",
    !pick && "	target = $Letters.get_child(0)",
    list && [
      "",
      "func new_word() -> String:",
      levels
        ? ownWords
          ? "	var words := own if own else Words.of(level)"
          : "	var words := Words.of(level)"
        : "	var words := Words.EASY",
      pick && [
        "	# Two words on the screen never begin with the same letter.",
        "	var used := $Letters.get_children().map(func(letter): return letter.word[0])",
        "	var free := words.filter(func(word): return not word[0] in used)",
        "	if free.is_empty():",
        "		free = words",
      ],
      train
        ? [
            "	# Of four words, take the one with the hardest keys.",
            "	var best: String = free.pick_random()",
            "	for i in 3:",
            "		var other: String = free.pick_random()",
            "		if trouble(other) > trouble(best):",
            "			best = other",
            "	return best",
          ]
        : pick
          ? "	return free.pick_random()"
          : "	return words.pick_random()",
    ],
    train && [
      "",
      "func trouble(word: String) -> float:",
      "	var sum := 0.0",
      "	for key in word:",
      "		sum += $End/Keys.trouble(key)",
      "	return sum / word.length()",
    ],
    "",
    "func _unhandled_key_input(event):",
    "	if not event.pressed or event.echo:",
    "		return",
    lives && [
      "	if lives == 0:",
      "		if event.keycode == KEY_ENTER:",
      "			get_tree().reload_current_scene()",
      "		return",
    ],
    drop && [
      "	if event.keycode == KEY_ESCAPE or event.keycode == KEY_BACKSPACE:",
      "		aim(null)",
      "		return",
    ],
    "	if event.unicode > 0: # Shift and the arrows do not write anything.",
    "		type(char(event.unicode).to_lower())",
    "",
    "func type(key: String):",
    pick
      ? [
          "	if target == null:",
          "		aim(find(key))",
          "	if target == null:",
          errors && "		wrong(key)",
          "		return",
        ]
      : ["	if target == null:", "		return"],
    errors
      ? [
          "	if not target.type(key):",
          "		target.shake()",
          "		wrong(key)",
          "		return",
          "	streak += 1",
          stats && "	right_keys += 1",
          keysDrawn && "	$End/Keys.count(key, true)",
          "	if target.is_done():",
          "		deliver(target)",
          "	show_all()",
        ]
      : ["	if target.type(key) and target.is_done():", "		deliver(target)"],
    pick && [
      "",
      "func find(key: String) -> Letter:",
      "	# The lowest one that goes on with this key",
      "	var best: Letter = null",
      "	for letter in $Letters.get_children():",
      "		if letter.next_key() == key and (best == null or letter.position.y > best.position.y):",
      "			best = letter",
      "	return best",
      "",
      "func aim(letter: Letter):",
      "	if target:",
      "		target.choose(false)",
      "	target = letter",
      "	if target:",
      "		target.choose(true)",
    ],
    errors && [
      "",
      "func wrong(" + (keysDrawn ? "key" : "_key") + ": String):",
      "	errors += 1",
      "	streak = 0",
      keysDrawn && [
        "	# The key that was needed is the hard one.",
        "	$End/Keys.count(target.next_key() if target else key, false)",
      ],
      "	show_all()",
    ],
    "",
    "func deliver(letter: Letter):",
    !list && [
      "	target = null",
      "	letter.queue_free()",
      '	$Say.text = "Delivered!"',
    ],
    list && [
      "	delivered += 1",
      pick ? "	aim(null)" : "	target = null",
      wind && [
        '	if letter.kind == "wind":',
        "		calm = 4.0",
        '		say("The wind holds its breath.")',
      ],
      points && "	score += letter.word.length() * 10 * times()",
      parcel && ['	if letter.kind == "parcel":', "		parcel_waits = false"],
      pace && "	pace = minf(pace * 1.02, 1.6)",
      levels && [
        "	if delivered % 8 == 0:",
        "		level += 1",
        '		say("Level %d" % level)',
        parcel && "		new_parcel()",
      ],
      "	# It leaves the others, and flies to Ulla.",
      "	letter.reparent($Away)",
      fall && "	letter.set_process(false)",
      "	var away := create_tween().set_parallel()",
      '	away.tween_property(letter, "position", $Owl.position, 0.4)',
      '	away.tween_property(letter, "scale", Vector2(0.1, 0.1), 0.4)',
      "	away.chain().tween_callback(letter.queue_free)",
      !fall && "	new_letter()",
      fall &&
        !pick && [
          "	if $Letters.get_child_count() > 0:",
          "		target = $Letters.get_child(0)",
        ],
      "	show_all()",
    ],
    parcel && [
      "",
      "func new_parcel():",
      "	# A whole sentence. Until it is delivered, no other letters come.",
      "	parcel_waits = true",
      "	var parcel := LETTER.instantiate()",
      '	parcel.kind = "parcel"',
      "	parcel.word = Words.PARCELS.pick_random()",
      "	parcel.position = Vector2(480, -50)",
      `	parcel.speed = 18.0${pace ? " * pace" : ""}`,
      "	$Letters.add_child(parcel)",
    ],
    lives && [
      "",
      "func lose(letter: Letter):",
      "	if letter == target:",
      pick ? "		aim(null)" : "		target = null",
      parcel && ['	if letter.kind == "parcel":', "		parcel_waits = false"],
      "	$Letters.remove_child(letter)",
      "	letter.queue_free()",
      "	lives -= 1",
      pace &&
        "	pace = maxf(pace * 0.88, 0.6) # It waits for those who need time.",
      errors && "	streak = 0",
      "	show_all()",
      "	if lives == 0:",
      "		end()",
      "",
      "func end():",
      "	for letter in $Letters.get_children():",
      "		letter.set_process(false)",
      '	$End/Words.text = "Morning!\\n%d letters delivered" % delivered',
      points && '	$End/Words.text += "\\n%d points" % score',
      stats &&
        '	$End/Words.text += "\\n%d words in a minute, %d%% right" % [words_per_minute(), accuracy()]',
      pace && [
        "	var best := 0.0",
        "	if FileAccess.file_exists(FILE):",
        "		best = JSON.parse_string(FileAccess.get_file_as_string(FILE)).best",
        "	best = maxf(best, words_per_minute())",
        '	FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify({"best": best}))',
        '	$End/Words.text += "\\nYour best: %d words in a minute" % best',
      ],
      '	$End/Words.text += "\\nEnter: again"',
      keysDrawn && "	$End/Keys.queue_redraw()",
      "	$End.show()",
    ],
    stats && [
      "",
      "func words_per_minute() -> float:",
      "	# All over the world, five keys count as one word.",
      "	return right_keys / 5.0 / maxf(time / 60.0, 0.1)",
      "",
      "func accuracy() -> float:",
      "	return 100.0 * right_keys / maxf(right_keys + errors, 1.0)",
    ],
    points && ["", "func times() -> int:", "	return mini(1 + streak / 20, 5)"],
    levels && [
      "",
      "func say(words: String):",
      "	$Say.text = words",
      "	await get_tree().create_timer(2.0).timeout",
      "	if $Say.text == words:",
      '		$Say.text = ""',
    ],
    list && [
      "",
      "func show_all():",
      '	$Count.text = "Letters: %d" % delivered',
      lives && '	$Lives.text = "Lives: %d" % lives',
      errors &&
        (points
          ? '	$Streak.text = "%d in a row, x%d" % [streak, times()]'
          : '	$Streak.text = "%d in a row" % streak'),
      points && '	$Score.text = "%d" % score',
    ],
  );
  const words1 = (name, where, size, content, ...rest) =>
    label(name, where, size, content, middle, outline, ...rest);
  const letterScene = scene(
    node(
      "Letter",
      "Node2D",
      script("letter.gd"),
      node("Picture", "Sprite2D", [`texture = ${ref("letter.svg")}`]),
      node("Word", "RichTextLabel", [
        box(-270, -20, 540, 40),
        "mouse_filter = 2",
        "bbcode_enabled = true",
        'text = "[center]owl[/center]"',
        "scroll_active = false",
        "theme_override_font_sizes/normal_font_size = 26",
      ]),
    ),
    own,
  );
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      from("1-s1") && script("main.gd"),
      node("Night", "Sprite2D", [
        at(480, 270),
        "z_index = -5",
        `texture = ${ref("night.svg")}`,
      ]),
      node("Owl", "Sprite2D", [at(880, 440), `texture = ${ref("owl.svg")}`]),
      node("Letters", "Node2D"),
      given("1-s2") && node("Away", "Node2D"),
      words1("Say", [330, 200, 300, 60], 30, ""),
      given("1-s2") && words1("Count", [800, 10, 150, 32], 20, "Letters: 0"),
      given("3-s1") && words1("Lives", [800, 42, 150, 32], 20, "Lives: 3"),
      given("3-s2") && words1("Streak", [350, 500, 260, 34], 20, "0 in a row"),
      given("4-s2") && words1("Score", [10, 10, 160, 50], 34, "0"),
      given("3-s1") &&
        node(
          "End",
          "Panel",
          [
            box(260, 90, 440, given("6-s2") ? 340 : 200),
            "visible = false",
            "z_index = 2",
            'theme_override_styles/panel = SubResource("cloth")',
          ],
          label(
            "Words",
            [0, 10, 440, given("6-s2") ? 190 : 180],
            21,
            "",
            middle,
          ),
          given("6-s2") &&
            node("Keys", "Control", [
              box(42, 214, 360, 110),
              script("keys.gd"),
            ]),
        ),
    ),
    own,
  );
  const stub = (whole, lines = 3) =>
    whole.split("\n").slice(0, lines).join("\n") + "\n";
  const all = {
    "main.tscn": mainScene,
    "letter.tscn": letterScene,
    "main.gd": from("1-s1") && main,
    "letter.gd": from("1-s1") ? letter : stub(letter, 4),
    "words.gd": given("1-s2") && (list ? words : stub(words)),
    "keys.gd": given("6-s2") && (keysDrawn ? keys : stub(keys)),
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export const projects = Object.fromEntries(
  TASKS.slice(0, 16).map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
const LATE = { "wind.svg": 9, "parcel.svg": 14 };
/** All files of a task, with the pictures that it uses */
export const filesOf = (task, when = "start") => ({
  ...Object.fromEntries(
    Object.entries(pictures).filter(
      ([file]) => TASKS.indexOf(task) >= (LATE[file] ?? 0),
    ),
  ),
  ...projects[task][when],
});
export const renderer = () => "gl_compatibility";
export const settingsOf = () =>
  '\n[application]\n\nconfig/name="Night Mail"\nrun/main_scene="res://main.tscn"\n';
