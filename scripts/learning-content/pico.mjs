// The projects of the course Gravity Game in Godot: Pico, a little rocket, swings around planets to
// bring seeds to a green world. Each task adds one part of the game.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#15162e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
let seed = 53;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const planet = (color, light, more) =>
  svg(
    100,
    100,
    `<circle cx="50" cy="50" r="48" fill="${color}"/>${more}<path d="M14 24a46 46 0 0 1 50-20" fill="none" stroke="${light}" stroke-width="6" stroke-linecap="round"/>`,
  );
export const pictures = {
  "space.svg": svg(
    1600,
    900,
    `<rect width="1600" height="900" fill="#15162e"/><circle cx="500" cy="300" r="260" fill="#1c1d3e"/><circle cx="1150" cy="620" r="300" fill="#1a1c3a"/>` +
      Array.from(
        { length: 220 },
        () =>
          `<circle cx="${(chance() * 1600) | 0}" cy="${(chance() * 900) | 0}" r="${(0.6 + chance() * 1.6).toFixed(1)}" fill="#c8ccf0"/>`,
      ).join(""),
  ),
  "rocket.svg": svg(
    44,
    28,
    `<path d="M6 6L0 0h12M6 22l-6 6h12" fill="#e0604f" ${dark}/><path d="M6 5h18q14 2 18 9-4 7-18 9H6q-4-9 0-18z" fill="#f4f0e4" ${dark}/><circle cx="25" cy="14" r="5" fill="#6ac0e8" ${dark}/>`,
  ),
  "planet.svg": planet(
    "#c87a4a",
    "#eeb48a",
    '<path d="M4 40q46 14 92-4v14q-46 18-92 2zM12 72q38 10 76-2l-8 12q-30 8-60 2z" fill="#a85f38"/>',
  ),
  "moon.svg": planet(
    "#9a9cb4",
    "#d4d6e6",
    '<circle cx="34" cy="56" r="11" fill="#7d7f98"/><circle cx="64" cy="36" r="8" fill="#7d7f98"/><circle cx="66" cy="70" r="6" fill="#7d7f98"/>',
  ),
  "goal.svg": planet(
    "#4aa86a",
    "#a0e0b0",
    '<path d="M20 34q20-20 34-4t26 8q-4 22-26 14T20 34zM34 74q16-12 30 0-10 16-30 0z" fill="#347a8a"/>',
  ),
  "push.svg": planet(
    "#8a4ac0",
    "#d0a0f0",
    '<path d="M50 20v60M20 50h60M28 28l44 44M72 28L28 72" stroke="#b47ae0" stroke-width="5" stroke-linecap="round"/>',
  ),
  "star.svg": svg(
    30,
    30,
    `<path d="M15 2l4 9 9 1-7 6 2 10-8-5-8 5 2-10-7-6 9-1z" fill="#ffd95a" ${dark} stroke-width="2"/>`,
  ),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.08, 0.09, 0.18, 1)",
  "theme_override_constants/outline_size = 6",
];
const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
const V = (x, y) => `Vector2(${x}, ${y})`;
/** The levels. What a task does not know yet is left out. */
const LEVELS = [
  {
    start: [120, 270],
    goal: [820, 270],
    planets: [[480, 190, 46, 2.6]],
    stars: [
      [289, 306],
      [467, 331],
      [647, 326],
    ],
  },
  {
    start: [120, 440],
    goal: [820, 110],
    planets: [[440, 300, 60, 4]],
    stars: [
      [255, 309],
      [433, 195],
      [630, 160],
    ],
  },
  {
    start: [110, 110],
    goal: [840, 420],
    planets: [
      [360, 330, 46, 3],
      [640, 180, 46, 3],
    ],
    stars: [
      [274, 155],
      [457, 237],
      [638, 342],
    ],
  },
  {
    start: [110, 270],
    goal: [840, 270],
    planets: [[480, 270, 54, 3.4]],
    moons: [[480, 270, 140, 1.1, 20, 1.2]],
    stars: [
      [262, 173],
      [466, 112],
      [671, 152],
    ],
  },
  {
    start: [110, 430],
    goal: [840, 110],
    planets: [
      [360, 200, 44, 2.4],
      [620, 400, 46, -2.6],
    ],
    stars: [
      [227, 261],
      [430, 126],
      [630, 112],
    ],
  },
  {
    start: [110, 130],
    goal: [830, 430],
    planets: [[470, 210, 50, 3.4]],
    clouds: [[620, 360, 90]],
    stars: [
      [291, 269],
      [513, 380],
      [683, 426],
    ],
  },
  {
    start: [110, 420],
    goal: [840, 200],
    planets: [
      [480, 100, 46, -3.4],
      [480, 270, 46, -3.4],
      [480, 440, 46, -3.4],
    ],
    holes: [
      [330, 400],
      [640, 220],
    ],
    stars: [
      [180, 408],
      [270, 394],
      [727, 209],
    ],
  },
  {
    start: [150, 620],
    goal: [1440, 190],
    big: true,
    planets: [
      [460, 420, 64, 5],
      [880, 620, 60, 4.4],
      [1130, 260, 64, 5],
    ],
    moons: [[880, 620, 170, -0.9, 24, 1.6]],
    stars: [
      [466, 590],
      [795, 508],
      [1140, 392],
    ],
  },
];

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const pull = from("1-s2");
  const dots = from("2-s1");
  const ends = from("2-s2");
  const levels = from("3-s1");
  const stars = from("3-s2");
  const moons = from("4-s1");
  const trail = from("4-s2");
  const push = from("5-s1");
  const clouds = from("5-s2");
  const holes = from("6-s1");
  const boost = from("6-s2");
  const big = from("7-s1");
  const solver = from("7-s2");
  const save = from("8-s1");
  const random = from("8-s2");

  const row = (one) =>
    "	{" +
    [
      `"start": ${V(...one.start)}, "goal": ${V(...one.goal)}`,
      `"planets": [${one.planets.map(([x, y, size, force]) => `{"at": ${V(x, y)}, "size": ${size}, "pull": ${force}}`).join(", ")}${moons && one.moons ? ", " + one.moons.map(([x, y, far, speed, size, force]) => `{"at": ${V(x, y)}, "far": ${far}, "speed": ${speed}, "size": ${size}, "pull": ${force}}`).join(", ") : ""}]`,
      stars && `"stars": [${one.stars.map((at) => V(...at)).join(", ")}]`,
      clouds &&
        one.clouds &&
        `"clouds": [{"at": ${V(one.clouds[0][0], one.clouds[0][1])}, "size": ${one.clouds[0][2]}}]`,
      holes &&
        one.holes &&
        `"holes": [${one.holes.map((at) => V(...at)).join(", ")}]`,
      big && one.big && '"big": true',
    ]
      .filter(Boolean)
      .join(",\n		") +
    "},";
  const known = LEVELS.filter(
    (one) =>
      (!one.moons || moons) &&
      !(one.big && !big) &&
      (!one.planets.some((p) => p[3] < 0) || push) &&
      (!one.clouds || clouds) &&
      (!one.holes || holes),
  );
  const levelsFile = text(
    "class_name Levels",
    "# Where everything is. pull says how strong a planet is" +
      (push ? ", and less than 0 pushes away." : "."),
    "",
    "const ALL := [",
    known.map(row),
    "]",
  );
  const flight = text(
    "extends RefCounted",
    "class_name Flight",
    "# One flight, step by step. Whoever wants to know its way uses this.",
    "",
    "const STEP := 1.0 / 60.0",
    "",
    "var level: Dictionary",
    "var place: Vector2",
    "var speed: Vector2",
    "var time := 0.0",
    stars && "var found := [] # Numbers of stars",
    holes && "var through := false",
    random && "var first_push: Vector2",
    "",
    "func _init(new_level: Dictionary, push: Vector2" +
      (moons ? ", start_time := 0.0" : "") +
      "):",
    "	level = new_level",
    "	place = level.start",
    "	speed = push",
    random && "	first_push = push",
    moons && "	time = start_time",
    "",
    "func step()" + (ends ? " -> String:" : ":"),
    "	time += STEP",
    pull && "	speed += pull() * STEP",
    clouds && [
      '	for cloud in level.get("clouds", []): # Thick fog brakes.',
      "		if place.distance_to(cloud.at) < cloud.size:",
      "			speed *= 0.985",
    ],
    "	place += speed * STEP",
    holes && [
      '	if level.has("holes") and not through and place.distance_to(level.holes[0]) < 20.0:',
      "		place = level.holes[1] # The speed stays the same.",
      "		through = true",
    ],
    stars && [
      "	for i in level.stars.size():",
      "		if not i in found and place.distance_to(level.stars[i]) < 24.0:",
      "			found.append(i)",
    ],
    ends && "	return where()",
    pull && [
      "",
      "func pull() -> Vector2:",
      "	# Twice as far away is four times as weak.",
      "	var sum := Vector2.ZERO",
      "	for planet in level.planets:",
      moons
        ? "		var way := at(planet, time) - place"
        : "		var way: Vector2 = planet.at - place",
      "		sum += way.normalized() * planet.pull * 1000000.0 / maxf(way.length_squared(), 400.0)",
      "	return sum",
    ],
    moons && [
      "",
      "static func at(planet: Dictionary, when: float) -> Vector2:",
      '	if planet.has("far"): # A moon turns around this place.',
      "		return planet.at + Vector2.from_angle(when * planet.speed) * planet.far",
      "	return planet.at",
    ],
    ends && [
      "",
      "func where() -> String:",
      "	if place.distance_to(level.goal) < 40.0:",
      '		return "goal"',
      "	for planet in level.planets:",
      `		if place.distance_to(${moons ? "at(planet, time)" : "planet.at"}) < planet.size:`,
      '			return "crash"',
      big
        ? '	var space := Rect2(0, 0, 1600, 900) if level.has("big") else Rect2(0, 0, 960, 540)'
        : "	var space := Rect2(0, 0, 960, 540)",
      "	# A rocket may leave the picture for a moment, and come back.",
      "	if not space.grow(250.0).has_point(place):",
      '		return "lost"',
      '	return ""',
    ],
  );
  const main = text(
    "extends Node2D",
    "# Aim with the mouse, let go, and look what gravity does.",
    "",
    save && 'const FILE := "user://space.json"',
    "const STRONGEST := 420.0",
    'const PLANET := preload("res://planet.svg")',
    'const GOAL := preload("res://goal.svg")',
    stars && 'const STAR := preload("res://star.svg")',
    moons && 'const MOON := preload("res://moon.svg")',
    push && 'const PUSH := preload("res://push.svg")',
    !levels &&
      `const LEVEL := {"start": ${V(...LEVELS[0].start)}, "goal": ${V(...LEVELS[0].goal)}, "planets": [{"at": ${V(480, 190)}, "size": 46, "pull": 2.6}]}`,
    "",
    levels ? "var number := 0" : false,
    levels ? "var level: Dictionary = Levels.ALL[0]" : "var level := LEVEL",
    "var flight: Flight",
    "var aiming := false",
    "var mouse := Vector2.ZERO",
    ends && ["var tries := 0", "var waiting := false"],
    moons && "var time := 0.0",
    trail && [
      "var trail := PackedVector2Array()",
      "var old_trail := PackedVector2Array()",
    ],
    boost && "var boosts := 1",
    save && "var best := {}",
    "",
    "func _ready():",
    save && [
      "	if FileAccess.file_exists(FILE):",
      "		best = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
    ],
    levels ? "	begin(0)" : "	$Rocket.position = level.start",
    levels && [
      "",
      "func begin(new_number: int):",
      random
        ? [
            "	number = new_number",
            "	level = Levels.ALL[number] if number < Levels.ALL.size() else await random_level()",
          ]
        : [
            "	number = new_number % Levels.ALL.size()",
            "	level = Levels.ALL[number]",
          ],
      ends && "	tries = 0",
      trail && ["	trail.clear()", "	old_trail.clear()"],
      big && [
        '	var is_big := level.has("big")',
        "	$Camera.position = Vector2(800, 450) if is_big else Vector2(480, 270)",
        "	$Camera.zoom = Vector2.ONE * (0.6 if is_big else 1.0)",
      ],
      "	reset()",
      save
        ? '	say("Level %d%s" % [number + 1, "" if not best.has(str(number)) else ", best: %d stars" % best[str(number)]])'
        : '	say("Level %d" % (number + 1))',
    ],
    ends && [
      "",
      "func reset():",
      "	flight = null",
      "	waiting = false",
      boost && "	boosts = 1",
      trail && [
        "	if trail.size() > 1:",
        "		old_trail = trail.duplicate()",
        "	trail.clear()",
      ],
      "	$Rocket.position = level.start",
      "	$Rocket.rotation = 0.0",
      "	queue_redraw()",
    ],
    "",
    "func _physics_process(" + (moons ? "delta" : "_delta") + "):",
    moons && [
      "	if flight == null and not aiming: # Aiming stops the time.",
      "		time += delta",
    ],
    "	if flight:",
    ends ? ["		var result := flight.step()"] : "		flight.step()",
    "		$Rocket.position = flight.place",
    "		$Rocket.rotation = flight.speed.angle()",
    moons && "		time = flight.time",
    trail && "		trail.append(flight.place)",
    ends && ['		if result != "":', "			finish(result)"],
    "	queue_redraw()",
    "",
    "func push() -> Vector2:",
    "	# Like a slingshot: pull back, and it flies to the other side.",
    "	return ((level.start - mouse) * 3.0).limit_length(STRONGEST)",
    "",
    "func _unhandled_input(event):",
    "	if event is InputEventMouse:",
    "		mouse = make_input_local(event).position",
    "	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:",
    ends
      ? "		if event.pressed and flight == null and not waiting:"
      : "		if event.pressed and flight == null:",
    "			aiming = true",
    "		elif not event.pressed and aiming:",
    "			aiming = false",
    ends && "			tries += 1",
    `			flight = Flight.new(level, push()${moons ? ", time" : ""})`,
    ends && [
      "	if event is InputEventKey and event.pressed and not event.echo:",
      "		match event.keycode:",
      "			KEY_R:",
      "				reset()",
      levels && ["			KEY_N:", "				begin(number + 1)"],
      boost && [
        "			KEY_SPACE:",
        "				if flight and boosts > 0: # A short push forward",
        "					boosts -= 1",
        "					flight.speed += flight.speed.normalized() * 120.0",
      ],
      solver && [
        "			KEY_H:",
        "				var all := await shots(level)",
        '				say("%d of 216 shots land" % all.size())',
      ],
    ],
    ends && [
      "",
      "func finish(result: String):",
      stars && "	var stars := flight.found.size()",
      "	flight = null",
      "	waiting = true",
      '	if result == "goal":',
      stars
        ? '		say("Landed! Stars: %d, tries: %d" % [stars, tries])'
        : '		say("Landed! Tries: %d" % tries)',
      save && [
        "		if stars > best.get(str(number), -1):",
        "			best[str(number)] = stars",
        "			FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify(best))",
      ],
      "		await get_tree().create_timer(1.5).timeout",
      levels ? "		begin(number + 1)" : "		reset()",
      "	else:",
      '		say("Ouch!" if result == "crash" else "Lost in space")',
      "		await get_tree().create_timer(0.7).timeout",
      "		reset()",
      "",
      "func say(words: String):",
      "	$Screen/Say.text = words",
    ],
    solver && [
      "",
      "func shots(what: Dictionary) -> Array:",
      "	# Tries 72 directions with three strengths each, and keeps those that land.",
      "	var good := []",
      "	for turn in 72:",
      "		for strength in [200.0, 300.0, STRONGEST]:",
      "			var test := Flight.new(what, Vector2.from_angle(turn * TAU / 72.0) * strength, time)",
      '			var result := ""',
      "			var steps := 0",
      '			while result == "" and steps < 600: # Ten seconds',
      "				result = test.step()",
      "				steps += 1",
      '			if result == "goal":',
      "				good.append(test)",
      "		if turn % 24 == 0:",
      "			await get_tree().process_frame # So that the picture does not freeze",
      "	return good",
    ],
    random && [
      "",
      "func random_level() -> Dictionary:",
      '	say("Looking for a good level …")',
      "	while true:",
      '		var new := {"start": Vector2(110, randf_range(80, 460)), "goal": Vector2(850, randf_range(80, 460)), "planets": [], "stars": []}',
      "		for i in 3:",
      "			var size := randf_range(36.0, 56.0)",
      '			new.planets.append({"at": Vector2(260 + i * 200, randf_range(60, 480)), "size": size, "pull": size / 16.0 * (-1.0 if randf() < 0.25 else 1.0)})',
      "		var good := await shots(new)",
      "		if good.size() < 3 or good.size() > 30: # Impossible, or too easy",
      "			continue",
      "		# The stars lie on a way that really lands.",
      "		var path := Flight.new(new, good.pick_random().first_push, time)",
      "		var places := [path.place]",
      '		while path.step() == "":',
      "			places.append(path.place)",
      "		if not places.all(Rect2(20, 20, 920, 460).has_point):",
      "			continue # Each star has to be in the picture.",
      "		for part in [0.3, 0.55, 0.8]:",
      "			new.stars.append(places[int(places.size() * part)])",
      "		return new",
      "	return {}",
    ],
    "",
    "func _draw():",
    [
      "	for planet in level.planets:",
      `		var picture: Texture2D = ${push ? (moons ? 'MOON if planet.has("far") else PUSH if planet.pull < 0.0 else PLANET' : "PUSH if planet.pull < 0.0 else PLANET") : moons ? 'MOON if planet.has("far") else PLANET' : "PLANET"}`,
      `		show_picture(picture, ${moons ? "Flight.at(planet, time)" : "planet.at"}, planet.size)`,
    ],
    "	show_picture(GOAL, level.goal, 40.0)",
    clouds && [
      '	for cloud in level.get("clouds", []):',
      "		draw_circle(cloud.at, cloud.size, Color(0.7, 0.8, 0.9, 0.18))",
    ],
    holes && [
      '	for hole in level.get("holes", []):',
      '		draw_circle(hole, 20.0, Color("0a0a18"))',
      '		draw_arc(hole, 20.0, 0.0, TAU, 32, Color("6ae0e0"), 4.0)',
    ],
    stars && [
      "	for i in level.stars.size():",
      "		if flight == null or not i in flight.found:",
      "			show_picture(STAR, level.stars[i], 15.0)",
    ],
    trail && [
      "	if old_trail.size() > 1: # Your last try",
      "		draw_polyline(old_trail, Color(1, 1, 1, 0.15), 2.0)",
      "	if trail.size() > 1:",
      "		draw_polyline(trail, Color(1, 0.85, 0.35, 0.6), 3.0)",
    ],
    "	if aiming:",
    '		draw_line(level.start, level.start + push() * 0.25, Color("ffd95a"), 4.0)',
    dots && [
      "		# The same flight as the real one, only without a rocket",
      `		var test := Flight.new(level, push()${moons ? ", time" : ""})`,
      "		for i in 90:",
      ends ? '			if test.step() != "":' : "			test.step()",
      ends && "				break",
      "			if i % 6 == 5:",
      "				draw_circle(test.place, 3.0, Color(1, 1, 1, 1.0 - i / 100.0))",
    ],
    "",
    "func show_picture(picture: Texture2D, place: Vector2, size: float):",
    "	draw_texture_rect(picture, Rect2(place - Vector2.ONE * size, Vector2.ONE * size * 2.0), false)",
  );
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      from("1-s1") && script("main.gd"),
      node("Space", "Sprite2D", [
        "position = Vector2(800, 450)",
        "z_index = -5",
        `texture = ${ref("space.svg")}`,
      ]),
      node("Rocket", "Sprite2D", [
        "position = Vector2(120, 270)",
        "z_index = 1",
        `texture = ${ref("rocket.svg")}`,
      ]),
      given("7-s1") &&
        node("Camera", "Camera2D", ["position = Vector2(480, 270)"]),
      given("2-s2") &&
        node(
          "Screen",
          "CanvasLayer",
          [],
          label("Say", [200, 490, 560, 40], 22, "", middle, outline),
        ),
    ),
  );
  const stub = (whole, lines = 3) =>
    whole.split("\n").slice(0, lines).join("\n") + "\n";
  const all = {
    "main.tscn": mainScene,
    "main.gd": from("1-s1") && main,
    "flight.gd": from("1-s1") ? flight : stub(flight),
    "levels.gd": given("3-s1") && (levels ? levelsFile : stub(levelsFile)),
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export const projects = Object.fromEntries(
  TASKS.slice(0, 16).map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
const LATE = { "star.svg": 5, "moon.svg": 6, "push.svg": 8 };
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
  '\n[application]\n\nconfig/name="Pico in Space"\nrun/main_scene="res://main.tscn"\n';
