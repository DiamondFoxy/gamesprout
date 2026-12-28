// The projects of the course Boss Battle Design: a hero with a sword against a golem.
// fight.gd knows the rules, attacks.gd has the attacks as data, view.gd draws, main.gd listens
// to the keys, check.gd looks for unfair attacks, and bot.gd plays like a person. The
// lessons, the videos and the downloads all use these files.
import * as fight from "./hitboxes.mjs";
import * as game from "./first-game.mjs";
import * as rogue from "./roguelike.mjs";
import { soundFile } from "./sounds.mjs";

const { node, svg, uses } = fight;
const stone = 'stroke="#2c2f3d" stroke-width="5" stroke-linejoin="round"';
/** The golem, with its arms down, up or hanging, and with this color of the eyes. */
const golem = ({ arm, eye, sink = 0, crystal = "#58d5e8" }) =>
  svg(
    260,
    330,
    `<path d="M70 ${220 + sink}h50v${105 - sink}H62zM140 ${220 + sink}h50l8 ${105 - sink}h-58z" fill="#6f7689" ${stone}/>` +
      `<path d="M50 ${110 + sink}q80-40 160 0l-14 130H64z" fill="#8a92a8" ${stone}/>` +
      `<path d="M130 ${140 + sink}l26 32-26 40-26-40z" fill="${crystal}" stroke="#2c2f3d" stroke-width="4"/>` +
      `<path d="M88 ${46 + sink}l20-20h44l20 20v52l-20 18h-44l-20-18z" fill="#9aa2b8" ${stone}/>` +
      `<path d="M100 ${66 + sink}l24 8v8l-24-4zM160 ${66 + sink}l-24 8v8l24-4z" fill="${eye}"/>` +
      `<path d="M112 ${100 + sink}h36" stroke="#2c2f3d" stroke-width="5"/>` +
      arm,
  );
const limb = (path, x, y) =>
  `<path d="${path}" fill="none" stroke="#2c2f3d" stroke-width="42" stroke-linecap="round"/><path d="${path}" fill="none" stroke="#7d859b" stroke-width="32" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="27" fill="#8a92a8" ${stone}/>`;
export const pictures = {
  "hero.svg": fight.pictures["hero.svg"],
  "sword.svg": fight.pictures["sword.svg"],
  "boss.svg": golem({
    eye: "#ffb52e",
    arm: limb("M52 136L34 200", 32, 226) + limb("M208 136L226 200", 228, 226),
  }),
  "boss_up.svg": golem({
    eye: "#ff4b3a",
    arm: limb("M52 130L34 66", 32, 40) + limb("M208 130L226 66", 228, 40),
  }),
  "boss_tired.svg": golem({
    eye: "#4d5264",
    sink: 34,
    crystal: "#c8ff5a",
    arm: limb("M54 176L40 252", 38, 284) + limb("M206 176L220 252", 222, 284),
  }),
  "fist.svg": svg(
    180,
    150,
    `<path d="M26 40q0-26 28-26h76q28 0 28 26v62q0 34-34 34H60q-34 0-34-34z" fill="#8a92a8" ${stone}/><path d="M60 78v56M92 78v56M124 78v56M30 76h124" stroke="#2c2f3d" stroke-width="5"/>`,
  ),
  "spikes.svg": svg(
    96,
    48,
    `<path d="M0 48L16 6l16 42 16-46 16 46L80 6l16 42z" fill="#e8883a" stroke="#7a3312" stroke-width="3" stroke-linejoin="round"/>`,
  ),
  "rock.svg": svg(
    150,
    130,
    `<path d="M20 90L8 50l36-40 60-4 36 38-6 50-40 30-50 0z" fill="#7b6a5c" stroke="#33291f" stroke-width="5" stroke-linejoin="round"/><path d="M44 10l16 36-30 30M60 46l50 8 24 38" fill="none" stroke="#33291f" stroke-width="4"/>`,
  ),
  "spear.svg": svg(
    420,
    60,
    `<path d="M0 26h330v10H0z" fill="#8a5a2b"/><path d="M320 6l100 25-100 25 18-25z" fill="#ffd54a" stroke="#7a5a10" stroke-width="4" stroke-linejoin="round"/>`,
  ),
};
/** Sounds of the seventh lesson, which come from sounds.mjs. */
const SOUNDS = ["bell.wav", "boom.wav", "hit.wav", "fall.wav", "battle.ogg"];

const TASKS = rogue.TASKS;
/** All files of one task, at its start (`end` false) or at its end. */
function files(task, end) {
  const t = TASKS.indexOf(task);
  /** What learners write in this task, or have written before. */
  const done = (name) => {
    const n = TASKS.indexOf(name);
    return n < t || (n === t && end);
  };
  /** What a task gives, from its start on. */
  const from = (name) => TASKS.indexOf(name) <= t;
  const all = (...lines) =>
    lines
      .flat(3)
      .filter((line) => line !== false && line !== undefined)
      .join("\n") + "\n";
  const data = from("3-s1");
  const tells = (what) => from("7-s1") && `	happened.emit("${what}")`;

  // ---------- fight.gd ----------
  const rules = all(
    "class_name Fight",
    "extends RefCounted",
    "# The rules of the fight, in steps of 1/60 second. The ground is at 0, and up is negative.",
    "",
    tells("") && ["signal happened(what: String)", ""],
    "const STEP := 1.0 / 60.0",
    "const SPEED := 300.0",
    "const JUMP := 620.0",
    "const GRAVITY := 1700.0",
    "const REACH := 590.0",
    `const FULL := ${from("8-s2") ? (end ? 600 : 1000) : 200}`,
    !data && [
      "const WARN := 0.8",
      "const STRIKE := 0.25",
      `const REST := ${done("2-s2") || from("2-s2") ? 1.5 : 1.2}`,
    ],
    from("6-s1") && "const SAFE := 1.0",
    from("4-s2") && "const FAR := 420.0",
    "var x := 200.0",
    "var high := 0.0",
    "var up := 0.0",
    "var wait := 0.0",
    "var hearts := 5",
    "var health := FULL",
    'var doing := "rest"',
    "var left := 1.0",
    'var attack := ""',
    "var zones: Array[Rect2] = []",
    from("2-s2") && "var bounced := 0.0",
    from("4-s1") && "var turn := 0",
    from("4-s2") && "var away := 0.0",
    from("6-s1") && "var safe := 0.0",
    from("8-s2") && ["var seconds := 0.0", "var hurt_by := {}"],
    "",
    "func is_over() -> bool:",
    "	return hearts <= 0 or health <= 0",
    "",
    "func step(walk: float, jump: bool):",
    from("8-s2") && "	seconds += STEP",
    "	x = clampf(x + walk * SPEED * STEP, 30.0, 690.0)",
    "	if jump and high == 0.0:",
    "		up = JUMP",
    "	up -= GRAVITY * STEP",
    "	high = maxf(high + up * STEP, 0.0)",
    "	wait -= STEP",
    from("2-s2") && "	bounced -= STEP",
    done("4-s2") && "	away = away + STEP if x < FAR else 0.0",
    done("6-s1") && "	safe -= STEP",
    '	if doing == "strike":',
    "		touch()",
    "	left -= STEP",
    "	if left <= 0.0:",
    "		next()",
    "",
    "## The next part of the fight.",
    "func next():",
    "	match doing:",
    done("5-s2") ? '		"rest", "roar":' : '		"rest":',
    data ? "			begin(choose())" : '			begin("fist")',
    '		"warn":',
    "			blow()",
    '		"strike":',
    "			tire()",
    "",
    data && [
      "func choose() -> String:",
      done("4-s2") && ["	if away > 3.0:", "		away = 0.0", '		return "spear"'],
      done("4-s1")
        ? [
            done("5-s1")
              ? "	var pattern: Array = phase().pattern"
              : "	var pattern := Attacks.PATTERN",
            "	turn += 1",
            "	return pattern[(turn - 1) % pattern.size()]",
          ]
        : task === "3-s2"
          ? [
              "	# Only the new attack, for as long as you build it.",
              '	return "rain"',
            ]
          : "	return Attacks.ALL.keys().pick_random()",
      "",
    ],
    from("5-s1") && [
      "func phase() -> Dictionary:",
      done("5-s1")
        ? "	return Attacks.PHASES[1 if health <= FULL * 0.5 else 0]"
        : "	return {}",
      "",
    ],
    "func begin(name: String):",
    "	attack = name",
    done("1-s2") && "	aim()",
    done("1-s1")
      ? [
          '	doing = "warn"',
          !data
            ? "	left = WARN"
            : done("6-s2")
              ? "	left = maxf(Attacks.ALL[name].warn * phase().quick, Attacks.ALL[name].least)"
              : done("5-s1")
                ? "	left = Attacks.ALL[name].warn * phase().quick"
                : "	left = Attacks.ALL[name].warn",
          tells("warn"),
        ]
      : "	blow()",
    "",
    "func blow():",
    !done("1-s2") && "	aim()",
    '	doing = "strike"',
    data ? "	left = Attacks.ALL[attack].strike" : "	left = STRIKE",
    tells("strike"),
    "",
    "func tire():",
    '	doing = "rest"',
    data ? "	left = Attacks.ALL[attack].rest" : "	left = REST",
    "	zones.clear()",
    "",
    "## Where the attack hits: from the left, from the top, how wide and how high.",
    "func aim():",
    data
      ? [
          "	match attack:",
          '		"fist":',
          "			zones = [Rect2(x - 90, -450, 180, 450)]",
          done("3-s1") && ['		"wave":', "			zones = [Rect2(0, -45, 960, 45)]"],
          from("3-s2") && [
            '		"rain":',
            "			zones.clear()",
            done("3-s2")
              ? [
                  "			var first := randf_range(-150, 90)",
                  "			for i in 5:",
                  "				zones.append(Rect2(first + i * 240, -450, 150, 450))",
                ]
              : [
                  "			for i in 5:",
                  "				zones.append(Rect2(randf_range(0, 660), -450, 150, 450))",
                ],
          ],
          from("4-s2") && ['		"spear":', "			zones = [Rect2(0, -450, FAR, 450)]"],
        ]
      : "	zones = [Rect2(x - 90, -450, 180, 450)]",
    "",
    "## Is the hero in one of the zones?",
    "func touch():",
    done("6-s1") && ["	if safe > 0.0:", "		return"],
    "	var hero := Rect2(x - 18, -high - 90, 36, 90)",
    "	for zone in zones:",
    "		if zone.intersects(hero):",
    "			hurt()",
    "			return",
    "",
    "func hurt():",
    "	hearts -= 1",
    from("8-s2") && "	hurt_by[attack] = hurt_by.get(attack, 0) + 1",
    done("6-s1") ? "	safe = SAFE" : "	zones.clear()",
    tells("hurt"),
    "",
    from("2-s2") && [
      "## Only then, a blow of the sword counts.",
      "func is_open() -> bool:",
      done("2-s2") ? '	return doing == "rest"' : "	return true",
      "",
    ],
    "## The hero uses the sword.",
    "func strike():",
    "	if wait > 0.0:",
    "		return",
    "	wait = 0.35",
    done("2-s1") && [
      "	if x < REACH:",
      "		return",
      done("2-s2") && ["	if not is_open():", "		bounced = 0.25", "		return"],
      done("5-s2") && "	var before := phase()",
      "	health -= 10",
      tells("hit"),
      done("5-s2") && ["	if phase() != before:", "		roar()"],
    ],
    from("5-s2") && [
      "",
      "## A break between two phases.",
      "func roar():",
      done("5-s2")
        ? [
            '	doing = "roar"',
            "	left = 1.6",
            "	turn = 0",
            "	zones.clear()",
            tells("roar"),
          ]
        : "	pass",
    ],
  );

  // ---------- attacks.gd ----------
  const row = (name, warn, strike, rest, least) =>
    `	"${name}": {"warn": ${warn}, "strike": ${strike}, "rest": ${rest}${done("6-s2") ? `, "least": ${least}` : ""}},`;
  const attacks = all(
    "class_name Attacks",
    "# All attacks. The numbers are seconds.",
    "",
    "const ALL := {",
    row("fist", "0.8", "0.25", "1.5", "0.65"),
    done("3-s1") && row("wave", "0.9", "0.2", "1.5", "0.5"),
    from("3-s2") && row("rain", "1.1", "0.4", "1.7", "0.85"),
    from("4-s2") && row("spear", "1.8", "0.3", "1.0", "1.7"),
    "}",
    done("4-s1") &&
      (done("5-s1")
        ? [
            "const PHASES := [",
            '	{"pattern": ["fist", "fist", "wave", "rain"], "quick": 1.0},',
            '	{"pattern": ["wave", "fist", "rain", "wave", "fist"], "quick": 0.6},',
            "]",
          ]
        : 'const PATTERN := ["fist", "fist", "wave", "rain"]'),
  );

  // ---------- check.gd ----------
  const check = all(
    "class_name Check",
    "extends RefCounted",
    "# Looks for places from which nobody can escape.",
    "",
    "## Seconds until a person moves.",
    "const REACTION := 0.25",
    "",
    "## The hero walks to this side for some steps, or jumps. Is that enough?",
    "func works(attack: String, x: float, side: int, steps: int, jumps := false) -> bool:",
    "	var fight := Fight.new()",
    "	fight.health = roundi(Fight.FULL * 0.5)",
    "	fight.x = x",
    "	seed(int(x))",
    "	fight.begin(attack)",
    "	var time := 0",
    '	while fight.doing != "rest":',
    "		var walks := time >= REACTION * 60 and time < REACTION * 60 + steps",
    '		var jump := jumps and fight.doing == "warn" and fight.left < 0.1',
    "		fight.step(side if walks else 0, jump)",
    "		time += 1",
    "	return fight.hearts == 5",
    "",
    "func can_escape(attack: String, x: float) -> bool:",
    done("6-s2")
      ? [
          "	if works(attack, x, 0, 0) or works(attack, x, 0, 0, true):",
          "		return true",
          "	for steps in range(5, 100, 5):",
          "		if works(attack, x, -1, steps) or works(attack, x, 1, steps):",
          "			return true",
          "	return false",
        ]
      : "	return works(attack, x, 0, 0)",
    "",
    "func report():",
    "	for attack in Attacks.ALL:",
    "		var bad := 0",
    "		for x in range(30, 700, 10):",
    "			if not can_escape(attack, x):",
    "				bad += 1",
    '		print("%s: no way out from %d of 67 places" % [attack, bad])',
  );

  // ---------- bot.gd ----------
  const bot = all(
    "class_name Bot",
    "extends RefCounted",
    "# Plays like a person: it needs some time to understand a warning.",
    "",
    "var seen := 0.0",
    "var slow := 0.3",
    "",
    "func play(fight: Fight):",
    "	var goal := 660.0 if fight.is_open() else fight.x",
    "	var jump := false",
    '	if fight.doing == "warn":',
    "		if seen == 0.0:",
    "			slow = randf_range(0.2, 0.6)",
    "		seen += Fight.STEP",
    '	elif fight.doing != "strike":',
    "		seen = 0.0",
    "	if seen > slow:",
    "		goal = safe_place(fight)",
    '		jump = fight.attack == "wave" and fight.doing == "warn" and fight.left < 0.1',
    "	if fight.is_open() and fight.x >= Fight.REACH:",
    "		fight.strike()",
    "	fight.step(signf(goal - fight.x) if absf(goal - fight.x) > 5.0 else 0.0, jump)",
    "",
    "func safe_place(fight: Fight) -> float:",
    "	for far in range(0, 700, 6):",
    "		for place in [fight.x + far, fight.x - far]:",
    "			if place > 30 and place < 690 and is_free(fight, place):",
    "				return place",
    "	return fight.x",
    "",
    "func is_free(fight: Fight, place: float) -> bool:",
    "	for zone in fight.zones:",
    "		if zone.size.y > 100 and place > zone.position.x - 22 and place < zone.end.x + 22:",
    "			return false",
    "	return true",
  );

  // ---------- view.gd ----------
  const view = all(
    "extends Node2D",
    "# Draws the fight. You do not have to change this file.",
    "",
    "const GROUND := 440.0",
    "var fight: Fight",
    "var pictures := {}",
    "var side := 1.0",
    "var last := 200.0",
    !from("6-s2") && ["var seen: Array[Rect2] = []", "var fades := 0.0"],
    "",
    from("6-s2") ? "func _process(_delta):" : "func _process(delta):",
    !from("6-s2") && [
      "	# A blow that has hit is gone, but the eye needs a moment to see it.",
      "	fades -= delta",
      "	if fight.zones:",
      "		seen = fight.zones.duplicate()",
      "		fades = 0.12",
    ],
    "	if fight.x != last:",
    "		side = signf(fight.x - last)",
    "		last = fight.x",
    "	queue_redraw()",
    "",
    "func _draw():",
    "	draw_rect(Rect2(-40, -40, 1040, 480), Color(0.2, 0.21, 0.31))",
    "	for i in 6:",
    "		draw_rect(Rect2(i * 190 - 20, -40, 70, 480), Color(0.25, 0.26, 0.38))",
    "	draw_rect(Rect2(-40, GROUND, 1040, 140), Color(0.36, 0.33, 0.4))",
    "	draw_rect(Rect2(-40, GROUND, 1040, 10), Color(0.52, 0.48, 0.56))",
    "	draw_boss()",
    "	for zone in fight.zones:",
    '		if fight.doing == "warn":',
    "			var strong := 0.25 + 0.2 * absf(sin(fight.left * 14.0))",
    "			draw_rect(Rect2(zone.position + Vector2(0, GROUND), zone.size), Color(1, 0.2, 0.15, strong))",
    "		else:",
    "			draw_blow(zone)",
    !from("6-s2") && [
      '	if fight.zones.is_empty() and fight.doing == "strike" and fades > 0.0:',
      "		for zone in seen:",
      "			draw_blow(zone)",
    ],
    "	draw_hero()",
    "",
    "func draw_boss():",
    '	var look := "boss"',
    '	if fight.doing in ["warn", "strike", "roar"]:',
    '		look = "boss_up" if fight.doing != "strike" else "boss"',
    from("2-s2") && [
      '	elif fight.is_open() and fight.doing == "rest":',
      '		look = "boss_tired"',
    ],
    "	var color := Color.WHITE",
    from("5-s1") && [
      "	if fight.health <= Fight.FULL * 0.5:",
      "		color = Color(1, 0.72, 0.68)",
    ],
    "	var shake := Vector2.ZERO",
    from("5-s2") && [
      '	if fight.doing == "roar":',
      "		shake = Vector2(randf_range(-6, 6), randf_range(-3, 3))",
    ],
    "	if fight.health > 0:",
    "		draw_texture(picture(look), Vector2(690, GROUND - 326) + shake, color)",
    from("2-s2") && [
      "	if fight.bounced > 0.0:",
      "		draw_arc(Vector2(810, GROUND - 160), 170, PI * 0.6, PI * 1.4, 24, Color(0.5, 0.9, 1), 12.0)",
    ],
    "",
    "func draw_blow(zone: Rect2):",
    "	var middle := zone.get_center().x",
    "	match fight.attack:",
    '		"fist":',
    '			draw_texture(picture("fist"), Vector2(middle - 90, GROUND - 145))',
    data && [
      '		"wave":',
      "			for i in 8:",
      '				draw_texture(picture("spikes"), Vector2(i * 96 - 20, GROUND - 46))',
      '		"rain":',
      '			draw_texture(picture("rock"), Vector2(middle - 75, GROUND - 125))',
      '		"spear":',
      '			draw_texture(picture("spear"), Vector2(0, GROUND - 90))',
    ],
    "",
    "func draw_hero():",
    from("6-s1") && [
      "	if fight.safe > 0.0 and int(fight.safe * 12) % 2 == 0:",
      "		return",
    ],
    "	var turn := 0.5",
    "	if fight.wait > 0.0:",
    "		turn = 0.2 + 1.6 * sin(fight.wait / 0.35 * PI)",
    "	draw_set_transform(Vector2(fight.x, GROUND - fight.high), 0.0, Vector2(side, 1))",
    '	draw_texture(picture("hero"), Vector2(-32, -94))',
    "	draw_set_transform(Vector2(fight.x + 18 * side, GROUND - fight.high - 38), turn * side, Vector2(1.15, 1.15))",
    '	draw_texture(picture("sword"), Vector2(-10, -74))',
    "	draw_set_transform(Vector2.ZERO)",
    "",
    "func picture(file: String) -> Texture2D:",
    "	if not pictures.has(file):",
    '		pictures[file] = load("res://" + file + ".svg")',
    "	return pictures[file]",
  );

  // ---------- main.gd ----------
  const bar = from("2-s1");
  const effects = from("7-s1");
  const main = all(
    "extends Node2D",
    `# Keys: ${[
      "the arrows walk and jump",
      "Space strikes",
      "R begins again",
      from("6-s2") && "C looks for unfair attacks",
      from("8-s2") && "M measures 100 fights",
    ]
      .filter(Boolean)
      .join(", ")}.`,
    "",
    done("7-s2") && [
      "const SOUNDS := {",
      '	"warn": preload("res://bell.wav"), "strike": preload("res://boom.wav"),',
      '	"hit": preload("res://hit.wav"), "hurt": preload("res://fall.wav"),',
      "}",
    ],
    from("8-s1") && 'const FILE := "user://boss.txt"',
    "var fight: Fight",
    effects && ["var still := 0.0", "var shake := 0.0"],
    from("8-s1") && ["var best := 100", "var over := 0.0"],
    "",
    "func _ready():",
    done("8-s1") && [
      "	if FileAccess.file_exists(FILE):",
      "		best = int(FileAccess.get_file_as_string(FILE))",
    ],
    "	start()",
    "",
    "func start():",
    "	fight = Fight.new()",
    effects && "	fight.happened.connect(_on_happened)",
    "	$View.fight = fight",
    bar && [
      "	$Screen/Health.max_value = Fight.FULL",
      "	$Screen/Late.max_value = Fight.FULL",
      "	$Screen/Health.value = Fight.FULL",
      "	$Screen/Late.value = Fight.FULL",
    ],
    from("8-s1") && "	over = 0.0",
    from("7-s2") && [
      '	$Music.stream = preload("res://battle.ogg")',
      "	$Music.pitch_scale = 1.0",
      "	$Music.play()",
    ],
    "",
    "func _physics_process(delta):",
    done("7-s1") && [
      "	shake = move_toward(shake, 0.0, 40.0 * delta)",
      "	$View.position = Vector2(randf_range(-shake, shake), randf_range(-shake, shake))",
      "	if still > 0.0:",
      "		still -= delta",
      "		return",
    ],
    "	refresh(delta)",
    "	if fight.is_over():",
    from("8-s1") && ["		over += delta", "		ended()"],
    "		return",
    '	if Input.is_action_just_pressed("ui_accept"):',
    "		fight.strike()",
    '	fight.step(Input.get_axis("ui_left", "ui_right"), Input.is_action_pressed("ui_up"))',
    "",
    `func refresh(${done("2-s1") ? "" : "_"}delta):`,
    '	$Screen/Hearts.text = "Hearts %d" % fight.hearts',
    done("2-s1") && [
      "	$Screen/Health.value = fight.health",
      "	$Screen/Late.value = move_toward($Screen/Late.value, fight.health, 60.0 * delta)",
    ],
    '	$Screen/News.text = ""',
    from("5-s2") && [
      '	if fight.doing == "roar":',
      '		$Screen/News.text = "Now I am angry!"',
    ],
    "	if fight.health <= 0:",
    '		$Screen/News.text = "You won! Press R."',
    from("8-s1")
      ? false
      : ["	elif fight.hearts <= 0:", '		$Screen/News.text = "You lost. Press R."'],
    "",
    "func _unhandled_key_input(event):",
    from("8-s1") && !done("8-s1")
      ? [
          "	# You have to watch the end for six seconds.",
          "	if event.pressed and event.keycode == KEY_R and over > 6.0:",
        ]
      : "	if event.pressed and event.keycode == KEY_R:",
    "		start()",
    from("6-s2") && [
      "	if event.pressed and event.keycode == KEY_C:",
      "		Check.new().report()",
    ],
    done("8-s2") && [
      "	if event.pressed and event.keycode == KEY_M:",
      "		measure()",
    ],
    effects && [
      "",
      `func _on_happened(${done("7-s1") ? "" : "_"}what):`,
      done("7-s1")
        ? [
            '	if what == "hit":',
            "		still = 0.06",
            "		shake = 5.0",
            '	if what == "hurt":',
            "		still = 0.15",
            "		shake = 14.0",
          ]
        : "	pass",
      done("7-s2") && [
        "	if SOUNDS.has(what):",
        "		play(SOUNDS[what])",
        '	if what == "roar":',
        "		$Music.pitch_scale = 1.12",
      ],
    ],
    from("7-s2") && [
      "",
      "## Each sound has its own player, so that none of them stops another one.",
      "func play(sound: AudioStream):",
      "	var player := AudioStreamPlayer.new()",
      "	player.stream = sound",
      "	player.finished.connect(player.queue_free)",
      "	add_child(player)",
      "	player.play()",
    ],
    from("8-s1") && [
      "",
      "func ended():",
      done("8-s1")
        ? [
            "	if fight.health <= 0:",
            "		return",
            "	var rest := ceili(100.0 * fight.health / Fight.FULL)",
            "	if rest < best:",
            "		best = rest",
            "		FileAccess.open(FILE, FileAccess.WRITE).store_string(str(best))",
            '	$Screen/News.text = "%d %% were left. Best: %d %%. Press R." % [rest, best]',
          ]
        : ["	if fight.hearts <= 0:", '		$Screen/News.text = "GAME OVER"'],
    ],
    done("8-s2") && [
      "",
      "func measure():",
      "	var won := 0",
      "	var seconds := 0.0",
      "	var hurt_by := {}",
      "	for i in 100:",
      "		var one := Fight.new()",
      "		var bot := Bot.new()",
      "		while not one.is_over():",
      "			bot.play(one)",
      "		seconds += one.seconds / 100",
      "		if one.health <= 0:",
      "			won += 1",
      "		for attack in one.hurt_by:",
      "			hurt_by[attack] = hurt_by.get(attack, 0) + one.hurt_by[attack]",
      '	print("%d of 100 won, %d seconds, hurt by %s" % [won, seconds, hurt_by])',
    ],
  );

  const words = (name, x, y, wide, size, more = "") =>
    node(
      name,
      "Label",
      `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + wide}.0\noffset_bottom = ${y + 40}.0\ntheme_override_colors/font_color = Color(1, 1, 1, 1)\ntheme_override_colors/font_outline_color = Color(0.1, 0.1, 0.16, 1)\ntheme_override_constants/outline_size = 10\ntheme_override_font_sizes/font_size = ${size}${more}`,
      "Screen",
    );
  const progress = (name, back, fill) =>
    node(
      name,
      "ProgressBar",
      `offset_left = 230.0\noffset_top = 18.0\noffset_right = 730.0\noffset_bottom = 42.0\ntheme_override_styles/background = SubResource("${back}")\ntheme_override_styles/fill = SubResource("${fill}")\nmax_value = 200.0\nstep = 0.1\nvalue = 200.0\nshow_percentage = false`,
      "Screen",
    );
  const flat = (id, color) =>
    `[sub_resource type="StyleBoxFlat" id="${id}"]\nbg_color = Color(${color})`;
  return {
    "main.tscn": game.sceneWith({})(
      [
        node("View", "Node2D", uses("view")),
        ...(from("7-s2")
          ? [node("Music", "AudioStreamPlayer", "volume_db = -12.0")]
          : []),
        node("Screen", "CanvasLayer"),
        words("Hearts", 20, 8, 200, 26),
        ...(bar
          ? [
              progress("Late", "dark", "pale"),
              progress("Health", "none", "red"),
            ]
          : []),
        words("News", 20, 478, 920, 32, "\nhorizontal_alignment = 1"),
      ],
      bar
        ? [
            flat("dark", "0.08, 0.08, 0.13, 1"),
            flat("pale", "1, 0.85, 0.45, 1"),
            flat("none", "0, 0, 0, 0"),
            flat("red", "0.88, 0.22, 0.25, 1"),
          ]
        : [],
      `[node name="Main" type="Node2D"]\n${uses("main")}`,
    ),
    "main.gd": main,
    "view.gd": view,
    "fight.gd": rules,
    ...(data ? { "attacks.gd": attacks } : {}),
    ...(from("6-s2") ? { "check.gd": check } : {}),
    ...(from("8-s2") ? { "bot.gd": bot } : {}),
  };
}
export { TASKS };
export const projects = Object.fromEntries(
  TASKS.map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
/** All files of a task, with the pictures that view.gd loads by their name. */
export function filesOf(task, when = "start") {
  const t = TASKS.indexOf(task);
  const since = { boss_tired: 3, spikes: 4, rock: 5, spear: 7 };
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(
        ([file]) => (since[file.slice(0, -4)] ?? 0) <= t,
      ),
    ),
    ...(t >= TASKS.indexOf("7-s2")
      ? Object.fromEntries(SOUNDS.map((name) => [name, soundFile(name)]))
      : {}),
    ...projects[task][when],
  };
}
export const renderer = () => "gl_compatibility";
