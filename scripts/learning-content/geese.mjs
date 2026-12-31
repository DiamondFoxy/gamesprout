// The projects of the course Enemy AI & Behavior Trees: Midnight Pears, a small stealth game.
// A raccoon takes pears from a garden, and geese guard it. The garden is ready, and learners
// make the geese think. The lessons, the videos and the downloads all use these files.
import * as fight from "./hitboxes.mjs";
import { node, resource, TASKS, text } from "./mobile.mjs";

const { svg } = fight;
const dark =
  'stroke="#14202e" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
/** The same garden each time, from numbers that only look like chance. */
let seed = 11;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const many = (count, draw) =>
  Array.from({ length: count }, (_, n) => draw(n)).join("");

/** Hedges as x, y, width and height. They stop feet and eyes. */
const HEDGES = [
  [200, 90, 44, 230],
  [200, 90, 214, 44],
  [340, 330, 230, 44],
  [640, 16, 44, 274],
  [640, 246, 194, 44],
];
const MUD = [650, 350, 150, 120];
const HOME = [64, 476];
const PEARS = [
  [320, 210],
  [745, 140],
  [880, 440],
];
const bush = ([x, y, w, h]) =>
  `<rect x="${x + 5}" y="${y + 9}" width="${w}" height="${h}" rx="16" fill="#0b1a22" fill-opacity=".45"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#24573f" ${dark}/>` +
  many(Math.round((w * h) / 260), () => {
    const px = x + 12 + chance() * (w - 24);
    const py = y + 12 + chance() * (h - 24);
    return `<circle cx="${px | 0}" cy="${py | 0}" r="${(6 + chance() * 6) | 0}" fill="${["#2f6d4c", "#3a7d57", "#2a6346"][(chance() * 3) | 0]}"/>`;
  });
const garden =
  `<rect width="960" height="540" fill="#31566a"/>` +
  many(90, () => {
    const [x, y] = [(chance() * 960) | 0, (chance() * 540) | 0];
    return `<path d="M${x} ${y}l-4-10M${x + 5} ${y}v-13M${x + 10} ${y}l4-10" stroke="#3f6b7c" stroke-width="3" stroke-linecap="round"/>`;
  }) +
  many(22, () => {
    const [x, y] = [(30 + chance() * 900) | 0, (30 + chance() * 480) | 0];
    return `<circle cx="${x}" cy="${y}" r="5" fill="${["#c7b6e8", "#e9e3b4", "#a9cbe8"][(chance() * 3) | 0]}"/><circle cx="${x}" cy="${y}" r="2" fill="#31566a"/>`;
  }) +
  `<ellipse cx="${MUD[0] + MUD[2] / 2}" cy="${MUD[1] + MUD[3] / 2}" rx="${MUD[2] / 2 + 6}" ry="${MUD[3] / 2 + 4}" fill="#4a3b3a"/><rect x="${MUD[0]}" y="${MUD[1]}" width="${MUD[2]}" height="${MUD[3]}" rx="34" fill="#5a4541"/><path d="M680 385q20-9 40 0t40 0M672 420q24-10 46 0t50 0M694 448q18-8 34 0t34 0" fill="none" stroke="#7a5f56" stroke-width="5" stroke-linecap="round"/>` +
  // The hole of the raccoon.
  `<ellipse cx="${HOME[0]}" cy="${HOME[1]}" rx="42" ry="32" fill="#6b5344" ${dark}/><ellipse cx="${HOME[0]}" cy="${HOME[1] + 3}" rx="28" ry="20" fill="#17131c"/>` +
  HEDGES.map(bush).join("") +
  // The fence around everything.
  `<rect x="6" y="6" width="948" height="528" rx="8" fill="none" stroke="#14202e" stroke-width="16"/><rect x="6" y="6" width="948" height="528" rx="8" fill="none" stroke="#8a6a50" stroke-width="9"/>`;
export const pictures = {
  "garden.svg": svg(960, 540, garden),
  // Both animals are seen from above, and look to the right.
  "goose.svg": svg(
    96,
    64,
    `<path d="M20 14q-16 4-16 18t16 18q26 10 40-6 6-12 0-24Q46 4 20 14z" fill="#eef1ee" ${dark}/><path d="M14 20q22-8 34 2M14 44q22 8 34-2" fill="none" stroke="#b9c4c4" stroke-width="5" stroke-linecap="round"/><path d="M52 24h20v16H52z" fill="#eef1ee"/><path d="M54 24h18M54 40h18" fill="none" ${dark}/><circle cx="74" cy="32" r="11" fill="#fff" ${dark}/><path d="M82 25l12 7-12 7z" fill="#f09a3e" ${dark}/><circle cx="76" cy="26" r="2.5" fill="#14202e"/><circle cx="76" cy="38" r="2.5" fill="#14202e"/>`,
  ),
  "raccoon.svg": svg(
    96,
    64,
    `<path d="M30 32Q12 14 4 30t26 8z" fill="#8b8f9c" ${dark}/><path d="M12 22l4 16M21 23l3 14" stroke="#3a3d4a" stroke-width="5" stroke-linecap="round"/><ellipse cx="46" cy="32" rx="23" ry="19" fill="#9a9eab" ${dark}/><path d="M58 12l-2 12 12-4zM58 52l-2-12 12 4z" fill="#6d7180" ${dark}/><circle cx="70" cy="32" r="16" fill="#b9bcc7" ${dark}/><path d="M68 18q12 4 12 14T68 46q-6-14 0-28z" fill="#3a3d4a"/><circle cx="75" cy="25" r="3" fill="#fff"/><circle cx="75" cy="39" r="3" fill="#fff"/><circle cx="86" cy="32" r="4" fill="#14202e"/>`,
  ),
  "pear.svg": svg(
    40,
    48,
    `<path d="M20 12q-8 0-9 10-9 6-7 14 3 9 16 9t16-9q2-8-7-14-1-10-9-10z" fill="#d6d94f" ${dark}/><path d="M20 12q0-6 5-9" fill="none" ${dark}/><path d="M12 32q1 6 6 7" fill="none" stroke="#f4f5b0" stroke-width="4" stroke-linecap="round"/>`,
  ),
  "bread.svg": svg(
    40,
    32,
    `<path d="M6 14Q4 4 20 4t14 10v12H6z" fill="#e0a860" ${dark}/><path d="M13 12v8M20 11v9M27 12v8" stroke="#a8713a" stroke-width="3" stroke-linecap="round"/>`,
  ),
};

const FILES = {
  garden: ["Texture2D", "garden.svg"],
  goose: ["Texture2D", "goose.svg"],
  raccoon: ["Texture2D", "raccoon.svg"],
  pear: ["Texture2D", "pear.svg"],
  theme: ["Theme", "theme.tres"],
  garden_script: ["Script", "garden.gd"],
  ...Object.fromEntries(
    ["goose", "raccoon", "sign", "flock", "bot", "fair"].map((id) => [
      id + "_script",
      ["Script", id + ".gd"],
    ]),
  ),
};
const at = ([x, y]) => `position = Vector2(${x}, ${y})`;
/** The first goose walks around the hedge in the middle. */
const ROUTES = [
  [
    [290, 430],
    [290, 240],
    [600, 200],
    [600, 430],
  ],
  [
    [890, 60],
    [890, 320],
    [610, 320],
    [880, 500],
  ],
  [
    [110, 60],
    [560, 50],
    [480, 230],
    [130, 340],
  ],
];
const POINT_4 = [440, 430];
/** Only for the task about the mud: a way that leads through it. */
const MUDDY = [
  [600, 410],
  [860, 410],
  [860, 330],
  [600, 200],
];
/** Only for the task about places: a second goose that is near enough to help. */
const NEAR = [
  [480, 490],
  [820, 310],
  [610, 320],
  [880, 500],
];
const STARTS = [
  [470, 430],
  [890, 200],
  [300, 50],
];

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
  const tree = done("6-s1");
  const guided = done("5-s1");

  // ---------- The goose ----------
  const states = done("3-s1") &&
    !tree && [
      "	match state:",
      "		State.PATROL:",
      "			patrol(delta)",
      done("4-s2")
        ? ["			if alarm >= 1:", "				state = State.CHASE"]
        : ["			if seen:", "				state = State.CHASE"],
      done("4-s1") && ["			elif hears():", "				search_at(hero.position)"],
      "		State.CHASE:",
      done("3-s2")
        ? [
            "			if seen:",
            "				clue = hero.position",
            "				walk_to(clue, run, delta)",
            "			else:",
            "				search_at(clue)",
          ]
        : [
            "			walk_to(hero.position, run, delta)",
            "			if not seen:",
            "				state = State.PATROL",
          ],
      done("3-s2") && [
        "		State.SEARCH:",
        "			if position.distance_to(clue) > 20:",
        "				walk_to(clue, run, delta)",
        "			else:",
        "				look_around(delta)",
        "			hope -= delta",
        done("4-s2") ? "			if alarm >= 1:" : "			if seen:",
        "				state = State.CHASE",
        done("4-s1") && ["			elif hears():", "				search_at(hero.position)"],
        "			elif hope < 0:",
        "				state = State.PATROL",
      ],
    ];
  const goose = text(
    "extends CharacterBody2D",
    "# A goose that guards the pears.",
    done("6-s1") && ["", 'const Branch := preload("res://branch.gd")'],
    done("3-s1") &&
      !tree && [
        "",
        done("3-s2")
          ? "enum State { PATROL, CHASE, SEARCH }"
          : "enum State { PATROL, CHASE }",
      ],
    "",
    '@export var route: NodePath = ^"../Route"',
    done("1-s1") && "@export var walk := 90.0 # Pixels in a second",
    done("1-s2") && "@export var rest := 2.0 # Seconds at each point",
    done("2-s1") && [
      "@export var far := 220.0 # How far it can see,",
      "@export var wide := 35.0 # and how many degrees to each side.",
    ],
    done("3-s1") && "@export var run := 140.0",
    done("3-s2") && "@export var patience := 4.0 # Seconds of searching",
    done("4-s2") && "@export var reaction := 0.5 # How slowly it understands",
    done("1-s1") && ["", "var next := 0"],
    done("1-s2") && ["var pause := 0.0", "var clock := 0.0"],
    done("2-s1") && "var seen := false",
    done("3-s1") && !tree && "var state := State.PATROL",
    done("3-s2") && ["var clue := Vector2.ZERO", "var hope := 0.0"],
    done("4-s2") && "var alarm := 0.0 # 0 is calm, and 1 is sure.",
    from("6-s1") && 'var doing := ""',
    done("6-s2") && "var bread := Vector2.ZERO",
    done("8-s1") && "var honk := 0.0",
    done("6-s1") && [
      "",
      "## The first branch that says yes decides.",
      "var tree := Branch.first([",
      done("6-s2") && "	Branch.every([smells_bread, eat]),",
      "	Branch.every([is_sure, chase]),",
      done("7-s1") && "	Branch.every([has_news, help]),",
      "	Branch.every([has_clue, search]),",
      "	patrol,",
      "])",
    ],
    done("1-s1") && [
      "",
      "@onready var points := get_node(route).get_children()",
    ],
    done("2-s1") && '@onready var hero: Node2D = $"../Raccoon"',
    guided && "@onready var guide: NavigationAgent2D = $Guide",
    from("5-s2") && '@onready var garden: Node2D = $".."',
    done("7-s1") && '@onready var flock: Node = $"../Flock"',
    done("1-s1") && [
      "",
      "func _physics_process(delta):",
      done("2-s1") && "	seen = sees()",
      done("4-s2") && "	notice(delta)",
      done("6-s1") ? "	tree.call(delta)" : states || "	patrol(delta)",
      "	move_and_slide()",
      done("2-s1") && "	queue_redraw()",
      "",
      done("6-s1") ? "func patrol(delta) -> bool:" : "func patrol(delta):",
      done("6-s1") && '	doing = "PATROL"',
      done("1-s2") && [
        "	if pause > 0:",
        "		pause -= delta",
        "		look_around(delta)",
        done("6-s1") ? "		return true" : "		return",
      ],
      "	var goal: Vector2 = points[next].position",
      "	walk_to(goal, walk, delta)",
      `	if position.distance_to(goal) < ${guided ? 20 : 10}:`,
      "		next = (next + 1) % points.size()",
      done("1-s2") && "		pause = rest",
      done("6-s1") && "	return true",
    ],
    from("6-s1") && [
      "",
      "# The parts of the tree. Each one answers yes or no.",
      "func is_sure(_delta) -> bool:",
      "	return seen and alarm >= 1",
      "",
      "func chase(delta) -> bool:",
      done("8-s1") && [
        "	# First a loud honk. That is fair.",
        '	if doing != "CHASE":',
        "		honk = 0.5",
      ],
      '	doing = "CHASE"',
      done("7-s1") && "	flock.tell(clue)",
      done("8-s1")
        ? ["	honk -= delta", "	walk_to(clue, 0.0 if honk > 0 else run, delta)"]
        : "	walk_to(clue, run, delta)",
      "	return true",
      "",
      "func has_clue(_delta) -> bool:",
      "	return hope > 0",
      "",
      "func search(delta) -> bool:",
      '	doing = "SEARCH"',
      "	if position.distance_to(clue) > 20:",
      "		walk_to(clue, run, delta)",
      "	else:",
      "		look_around(delta)",
      "	return true",
    ],
    done("6-s2") && [
      "",
      "func smells_bread(_delta) -> bool:",
      "	for place in garden.breads:",
      "		if position.distance_to(place) < 170:",
      "			bread = place",
      "			return true",
      "	return false",
      "",
      "func eat(delta) -> bool:",
      '	doing = "EAT"',
      "	if position.distance_to(bread) > 25:",
      "		walk_to(bread, run, delta)",
      "	else:",
      "		velocity = Vector2.ZERO",
      "		garden.nibble(bread, delta)",
      "	return true",
    ],
    done("7-s1") && [
      "",
      "func has_news(_delta) -> bool:",
      "	return flock.fresh > 0 and position.distance_to(flock.place) < 450",
      "",
      "func help(delta) -> bool:",
      '	doing = "HELP"',
      done("7-s2")
        ? "	var goal: Vector2 = flock.place_for(self)"
        : "	var goal: Vector2 = flock.place",
      "	if position.distance_to(goal) > 20:",
      "		walk_to(goal, run, delta)",
      "	else:",
      "		look_around(delta)",
      "	return true",
    ],
    done("3-s2") &&
      !tree && [
        "",
        "func search_at(place: Vector2):",
        "	clue = place",
        "	hope = patience",
        "	state = State.SEARCH",
      ],
    done("4-s2") && [
      "",
      "## Being close makes it sure sooner.",
      "func notice(delta):",
      "	if seen:",
      "		var part := position.distance_to(hero.position) / far",
      "		alarm += delta / (reaction * (0.4 + 2 * part))",
      "	else:",
      "		alarm -= delta * 0.5",
      "	alarm = clampf(alarm, 0, 1)",
      done("6-s1") && [
        "	if hears() or (seen and alarm >= 1):",
        "		clue = hero.position",
        "		hope = patience",
        "	else:",
        "		hope -= delta",
      ],
    ],
    done("2-s1") && [
      "",
      "func sees() -> bool:",
      "	var way := hero.position - position",
      "	if way.length() > far:",
      "		return false",
      done("2-s2")
        ? [
            "	if absf(angle_difference(rotation, way.angle())) > deg_to_rad(wide):",
            "		return false",
            "	return look_along(way).is_equal_approx(hero.position)",
            "",
            "## How far one can look in this direction, until a hedge is in the way.",
            "func look_along(way: Vector2) -> Vector2:",
            "	var line := PhysicsRayQueryParameters2D.create(position, position + way, 1)",
            "	var hit := get_world_2d().direct_space_state.intersect_ray(line)",
            "	return hit.position if hit else position + way",
          ]
        : "	return absf(angle_difference(rotation, way.angle())) < deg_to_rad(wide)",
    ],
    done("4-s1") && [
      "",
      "func hears() -> bool:",
      "	return position.distance_to(hero.position) < hero.noise",
    ],
    done("1-s2") && [
      "",
      "func look_around(delta):",
      "	velocity = Vector2.ZERO",
      "	clock += delta",
      "	rotation += 2.5 * cos(clock * 3) * delta",
    ],
    done("1-s1") && [
      "",
      "func walk_to(place: Vector2, speed: float, delta: float):",
      guided
        ? [
            "	guide.target_position = place",
            "	if guide.is_navigation_finished():",
            "		# It cannot get any closer.",
            "		look_around(delta)",
            "		return",
            "	var way := position.direction_to(guide.get_next_path_position())",
          ]
        : "	var way := position.direction_to(place)",
      done("7-s2") && "	way = (way + flock.keep_apart(self)).limit_length()",
      from("5-s2")
        ? "	velocity = way * speed * garden.grip(position)"
        : "	velocity = way * speed",
      "	rotation = rotate_toward(rotation, way.angle(), 6 * delta)",
    ],
    done("2-s1") && [
      "",
      "func _draw():",
      done("8-s1") && ["	if not garden.shows_thoughts:", "		return"],
      done("4-s2")
        ? "	var color := Color(1, 0.9 - 0.7 * alarm, 0.4, 0.25 + 0.2 * alarm)"
        : "	var color := Color(1, 0.2, 0.2, 0.45) if seen else Color(1, 0.9, 0.4, 0.25)",
      "	for i in 12:",
      "		draw_primitive([Vector2.ZERO, edge(i), edge(i + 1)], [color, color, color], [])",
      done("5-s2") && [
        "	# The way that it wants to go.",
        "	var way := guide.get_current_navigation_path()",
        "	for i in range(maxi(guide.get_current_navigation_path_index(), 1), way.size()):",
        "		draw_line(to_local(way[i - 1]), to_local(way[i]), Color.SKY_BLUE, 3)",
      ],
      "",
      "## The end of the sight, from the left edge (0) to the right one (12).",
      "func edge(i: int) -> Vector2:",
      "	var angle := deg_to_rad(lerpf(-wide, wide, i / 12.0))",
      done("2-s2")
        ? "	return to_local(look_along(Vector2.from_angle(rotation + angle) * far))"
        : "	return Vector2.from_angle(angle) * far",
    ],
  );
  const branch = text(
    "extends RefCounted",
    "# The two knots of every behavior tree. A part is a function that answers yes or no.",
    done("6-s1") && [
      "",
      "## Asks one part after the other, until one says yes. Also called selector.",
      "static func first(parts: Array) -> Callable:",
      "	return func(delta) -> bool:",
      "		for part in parts:",
      "			if part.call(delta):",
      "				return true",
      "		return false",
      "",
      "## All parts have to say yes, or it stops at once. Also called sequence.",
      "static func every(parts: Array) -> Callable:",
      "	return func(delta) -> bool:",
      "		for part in parts:",
      "			if not part.call(delta):",
      "				return false",
      "		return true",
    ],
  );
  const flock = text(
    "extends Node",
    "# What all geese know together. Also called blackboard.",
    done("7-s1") && [
      "",
      "var place := Vector2.ZERO",
      "var fresh := 0.0 # For how many seconds the news is worth something",
      "",
      "func tell(where: Vector2):",
      "	place = where",
      "	fresh = 3.0",
      "",
      "func _physics_process(delta):",
      "	fresh -= delta",
    ],
    done("7-s2") && [
      "",
      "## Everybody gets an own place in a circle around the raccoon.",
      "func place_for(goose: Node2D) -> Vector2:",
      '	var geese := get_tree().get_nodes_in_group("geese")',
      "	var near := func(a, b): return a.position.distance_to(place) < b.position.distance_to(place)",
      "	geese.sort_custom(near)",
      "	var first: float = place.direction_to(geese[0].position).angle()",
      "	var part := TAU * geese.find(goose) / geese.size()",
      "	return place + Vector2.from_angle(first + part) * 80",
      "",
      "## Away from every goose that is too close.",
      "func keep_apart(goose: Node2D) -> Vector2:",
      "	var push := Vector2.ZERO",
      '	for other in get_tree().get_nodes_in_group("geese"):',
      "		var gap: Vector2 = goose.position - other.position",
      "		if other != goose and gap.length() < 60:",
      "			push += gap.normalized() * (1 - gap.length() / 60)",
      "	return push",
    ],
  );

  // ---------- The garden, which is ready from the start ----------
  const garden = text(
    "extends Node2D",
    "# Bring three pears home. The arrow keys run, and Shift sneaks.",
    from("6-s2") && "# B drops a piece of bread.",
    "",
    `const HOME := Vector2(${HOME.join(", ")})`,
    `const MUD := Rect2(${MUD.join(", ")})`,
    from("6-s2") && 'const BREAD := preload("res://bread.svg")',
    "",
    from("8-s1") && "var shows_thoughts := true",
    from("6-s2") &&
      "var breads := {} # The place of each piece, and how much is left",
    "var caught := 0",
    "var nights := 0",
    "",
    "@onready var hero: Node2D = $Raccoon",
    "",
    "func _physics_process(_delta):",
    "	var left := 0",
    "	for pear in $Pears.get_children():",
    "		if pear.visible and pear.position.distance_to(hero.position) < 30:",
    "			pear.hide()",
    "		left += int(pear.visible)",
    "	if left == 0 and hero.position.distance_to(HOME) < 30:",
    "		nights += 1",
    "		new_night()",
    '	for goose in get_tree().get_nodes_in_group("geese"):',
    "		if goose.position.distance_to(hero.position) < 32:",
    "			caught += 1",
    "			new_night()",
    '	$Screen/Words.text = "Pears: %d of 3     Caught: %d     Nights: %d" % [3 - left, caught, nights]',
    "",
    "func new_night():",
    "	hero.position = HOME",
    "	for pear in $Pears.get_children():",
    "		pear.show()",
    "",
    "## Mud makes everybody slow.",
    "func grip(place: Vector2) -> float:",
    "	return 0.35 if MUD.has_point(place) else 1.0",
    from("6-s2") && [
      "",
      "func _unhandled_key_input(event):",
      "	if event.pressed and not event.echo and event.keycode == KEY_B and breads.size() < 3:",
      "		breads[hero.position] = 1.0",
      "		queue_redraw()",
      from("8-s1") && [
        "	if event.pressed and event.keycode == KEY_F1:",
        "		shows_thoughts = not shows_thoughts",
      ],
      "",
      "## A piece lasts for three seconds.",
      "func nibble(place: Vector2, delta: float):",
      "	breads[place] -= delta / 3",
      "	if breads[place] <= 0:",
      "		breads.erase(place)",
      "	queue_redraw()",
    ],
    from("6-s2") && [
      "",
      "func _draw():",
      "	for place in breads:",
      "		draw_set_transform(place, 0, Vector2.ONE * (0.5 + 0.5 * breads[place]))",
      "		draw_texture(BREAD, Vector2(-20, -16))",
    ],
  );
  const raccoon = text(
    "extends CharacterBody2D",
    "# The arrow keys run, and Shift sneaks.",
    "",
    from("4-s1") && "var noise := 0.0 # How far away the steps can be heard",
    from("8-s2") && "var bot := Vector2.ZERO # Where a test player wants to go",
    "",
    "func _physics_process(delta):",
    '	var way := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")',
    from("8-s2") && ["	if bot:", "		way = bot"],
    "	var sneaks := Input.is_key_pressed(KEY_SHIFT)",
    from("8-s2") && "	sneaks = sneaks or (bot and bot.length() < 0.9)",
    "	velocity = way.normalized() * (65.0 if sneaks else 150.0) * get_parent().grip(position)",
    "	move_and_slide()",
    "	if way:",
    "		rotation = rotate_toward(rotation, way.angle(), 12 * delta)",
    from("4-s1") && [
      "	noise = 0.0 if way == Vector2.ZERO else 25.0 if sneaks else 130.0",
      "	queue_redraw()",
      "",
      "func _draw():",
      from("8-s1")
        ? "	if noise > 0 and get_parent().shows_thoughts:"
        : "	if noise > 0:",
      "		draw_arc(Vector2.ZERO, noise, 0, TAU, 40, Color(0.7, 0.9, 1, 0.35), 2)",
    ],
  );
  const sign = text(
    "extends Label",
    done("8-s1")
      ? "# F1 changes between signs for players and the thoughts of the goose."
      : "# Shows above the goose what it is doing.",
    done("8-s1") && [
      "",
      'const SIGNS := {"CHASE": "!", "SEARCH": "?", "HELP": "?!", "EAT": "♥"}',
    ],
    "",
    "func _process(_delta):",
    "	var goose := get_parent()",
    "	# It stays above the goose, and does not turn with it.",
    "	position = goose.position + Vector2(-60, -64)",
    done("8-s1")
      ? [
          "	if goose.garden.shows_thoughts:",
          "		text = goose.doing",
          "	else:",
          '		text = SIGNS.get(goose.doing, "")',
        ]
      : [
          '	if "state" in goose:',
          "		text = goose.State.keys()[goose.state]",
          '	elif "doing" in goose:',
          "		text = goose.doing",
        ],
  );
  const bot = text(
    "extends Node",
    "# A test player. It takes the shortest way to the next pear, keeps away from geese,",
    "# and runs home when one chases it. It is no master, but it never gets tired.",
    "",
    "var active := false",
    "",
    '@onready var garden: Node2D = $".."',
    '@onready var hero: Node2D = $"../Raccoon"',
    "",
    "func _physics_process(_delta):",
    "	hero.bot = Vector2.ZERO",
    "	if not active:",
    "		return",
    "	var away := Vector2.ZERO",
    "	var speed := 1.0",
    "	var goal: Vector2 = garden.HOME",
    '	var geese := get_tree().get_nodes_in_group("geese")',
    '	var chased := geese.any(func(goose): return goose.doing in ["CHASE", "HELP"])',
    "	for goose in geese:",
    "		var gap := near(goose.position)",
    "		if gap < 190:",
    "			away += goose.position.direction_to(hero.position) * (190 - gap) / 80",
    "		if gap < 150 and not chased:",
    "			speed = 0.5",
    "	if not chased:",
    '		for pear in $"../Pears".get_children():',
    "			if pear.visible and (goal == garden.HOME or near(pear.position) < near(goal)):",
    "				goal = pear.position",
    "	var next := goal",
    "	var map: RID = garden.get_world_2d().navigation_map",
    "	for place in NavigationServer2D.map_get_path(map, hero.position, goal, true):",
    "		if near(place) > 8 and near(goal) > 70:",
    "			next = place",
    "			break",
    "	if near(next) > 3:",
    "		hero.bot = (hero.position.direction_to(next) + away).normalized() * speed",
    "",
    "func near(place: Vector2) -> float:",
    "	return hero.position.distance_to(place)",
  );
  const fair = text(
    "extends Node",
    "# T lets the test player play many nights, and counts how often it is caught.",
    done("8-s2") && [
      "",
      "const NIGHTS := 10",
      "const LEVELS := {",
      '	"easy": {"far": 170.0, "run": 115.0, "reaction": 0.9},',
      '	"normal": {"far": 220.0, "run": 140.0, "reaction": 0.5},',
      '	"hard": {"far": 280.0, "run": 160.0, "reaction": 0.25},',
      "}",
      "",
      '@onready var garden: Node2D = $".."',
      '@onready var bot: Node = $"../Bot"',
      "",
      "func _unhandled_key_input(event):",
      "	if event.pressed and event.keycode == KEY_T:",
      "		test()",
      "",
      "func test():",
      "	# Twenty times as fast, with the same small steps as always.",
      "	Engine.time_scale = 20",
      "	Engine.physics_ticks_per_second = 1200",
      "	Engine.max_physics_steps_per_frame = 100",
      "	bot.active = true",
      "	for level in LEVELS:",
      "		var caught := 0",
      "		for night in NIGHTS:",
      "			caught += int(await is_caught(LEVELS[level]))",
      '		print("%s: caught in %d of %d nights" % [level, caught, NIGHTS])',
      "	bot.active = false",
      "	Engine.time_scale = 1",
      "	Engine.physics_ticks_per_second = 60",
      "	Engine.max_physics_steps_per_frame = 8",
      "",
      "## Plays one night, until it ends or the sun comes up.",
      "func is_caught(level: Dictionary) -> bool:",
      "	garden.new_night()",
      '	for goose in get_tree().get_nodes_in_group("geese"):',
      "		for setting in level:",
      "			goose.set(setting, level[setting])",
      "		goose.position = goose.points.pick_random().position",
      "		goose.alarm = 0",
      "		goose.hope = 0",
      "	var before: int = garden.caught",
      "	var won: int = garden.nights",
      "	var seconds := 90.0",
      "	while garden.caught == before and garden.nights == won and seconds > 0:",
      "		await get_tree().physics_frame",
      "		seconds -= get_physics_process_delta_time()",
      "	return garden.caught > before",
    ],
  );

  // ---------- The scene ----------
  const flocked = from("7-s1");
  const box = (name, [x, y, w, h], parent) =>
    node(
      name,
      "CollisionShape2D",
      parent,
      `position = Vector2(${x + w / 2}, ${y + h / 2})`,
      `shape = SubResource("${name}")`,
    );
  const walls = [
    [0, 0, 960, 12],
    [0, 528, 960, 12],
    [0, 0, 12, 540],
    [948, 0, 12, 540],
  ];
  const size = (name, [, , w, h]) =>
    `[sub_resource type="RectangleShape2D" id="${name}"]\nsize = Vector2(${w}, ${h})`;
  const [mx, my, mw, mh] = MUD;
  const corners = [
    [mx, my],
    [mx + mw, my],
    [mx + mw, my + mh],
    [mx, my + mh],
  ]
    .flat()
    .join(", ");
  const bird = (n) => {
    const name = "Goose" + (n ? n + 1 : "");
    return [
      node(
        name,
        "CharacterBody2D",
        ".",
        at(task === "7-s2" && n === 1 ? [600, 400] : STARTS[n]),
        "collision_layer = 2",
        "motion_mode = 1",
        'script = ExtResource("goose_script")',
        n > 0 && `route = NodePath("../Route${n + 1}")`,
      ).replace(' parent="."]', ' parent="." groups=["geese"]]'),
      node(
        "Look",
        "Sprite2D",
        name,
        "scale = Vector2(0.8, 0.8)",
        'texture = ExtResource("goose")',
      ),
      node("Shape", "CollisionShape2D", name, 'shape = SubResource("round")'),
      from("5-s1") &&
        node(
          "Guide",
          "NavigationAgent2D",
          name,
          "path_desired_distance = 8.0",
          "target_desired_distance = 8.0",
        ),
      from("3-s1") &&
        node(
          "Sign",
          "Label",
          name,
          "top_level = true",
          "offset_right = 120.0",
          "offset_bottom = 30.0",
          'theme = ExtResource("theme")',
          "horizontal_alignment = 1",
          'script = ExtResource("sign_script")',
        ),
    ];
  };
  const routes = (n) => {
    const name = "Route" + (n ? n + 1 : "");
    return [
      node(name, "Node2D", "."),
      (task === "5-s2"
        ? MUDDY
        : task === "7-s2" && n === 1
          ? NEAR
          : ROUTES[n]
      ).map((place, i) =>
        node(
          "Point" + (i + 1),
          "Marker2D",
          name,
          at(n === 0 && i === 3 && !done("1-s1") ? POINT_4 : place),
          "gizmo_extents = 24.0",
        ),
      ),
    ];
  };
  const birds = flocked ? [0, 1, 2] : [0];
  const scene = resource(
    "gd_scene",
    FILES,
    HEDGES.map((one, n) => size("Hedge" + (n + 1), one)),
    walls.map((one, n) => size("Fence" + (n + 1), one)),
    '[sub_resource type="CircleShape2D" id="round"]\nradius = 14.0',
    '[sub_resource type="CircleShape2D" id="hole"]\nradius = 34.0',
    from("5-s1") &&
      [
        '[sub_resource type="NavigationPolygon" id="ground"]',
        ...(guided ? BAKED : []),
        "outlines = Array[PackedVector2Array]([PackedVector2Array(12, 12, 948, 12, 948, 528, 12, 528)])",
        "parsed_geometry_type = 1",
        "source_geometry_mode = 1",
        "agent_radius = 20.0",
      ].join("\n"),
    from("5-s1") &&
      `[sub_resource type="NavigationPolygon" id="mud"]\nvertices = PackedVector2Array(${corners})\npolygons = Array[PackedInt32Array]([PackedInt32Array(0, 1, 2, 3)])`,
    [
      node("Garden", "Node2D", "", 'script = ExtResource("garden_script")'),
      node(
        "Lawn",
        "Sprite2D",
        ".",
        "show_behind_parent = true",
        "centered = false",
        'texture = ExtResource("garden")',
      ),
      node("Hedges", "StaticBody2D", ".", "collision_layer = 5").replace(
        "]",
        from("5-s1")
          ? ' groups=["navigation_polygon_source_geometry_group"]]'
          : "]",
      ),
      HEDGES.map((one, n) => box("Hedge" + (n + 1), one, "Hedges")),
      // Only the raccoon fits into its hole, and nobody can look inside.
      node("Hole", "StaticBody2D", ".", at(HOME)).replace(
        "]",
        from("5-s1")
          ? ' groups=["navigation_polygon_source_geometry_group"]]'
          : "]",
      ),
      node("Shape", "CollisionShape2D", "Hole", 'shape = SubResource("hole")'),
      node("Fence", "StaticBody2D", ".", "collision_layer = 5"),
      walls.map((one, n) => box("Fence" + (n + 1), one, "Fence")),
      from("5-s1") && [
        node(
          "Ground",
          "NavigationRegion2D",
          ".",
          'navigation_polygon = SubResource("ground")',
        ),
        node(
          "Mud",
          "NavigationRegion2D",
          ".",
          'navigation_polygon = SubResource("mud")',
          done("5-s2") && "travel_cost = 4.0",
        ),
        node(
          "Edge",
          "NavigationObstacle2D",
          "Mud",
          `vertices = PackedVector2Array(${corners})`,
          "affect_navigation_mesh = true",
          "carve_navigation_mesh = true",
          "avoidance_enabled = false",
        ).replace("]", ' groups=["navigation_polygon_source_geometry_group"]]'),
      ],
      node("Pears", "Node2D", "."),
      PEARS.map((place, n) =>
        node(
          "Pear" + (n + 1),
          "Sprite2D",
          "Pears",
          at(place),
          'texture = ExtResource("pear")',
        ),
      ),
      birds.map(routes),
      flocked &&
        node("Flock", "Node", ".", 'script = ExtResource("flock_script")'),
      birds.map(bird),
      node(
        "Raccoon",
        "CharacterBody2D",
        ".",
        at(HOME),
        "collision_layer = 2",
        "collision_mask = 4",
        "motion_mode = 1",
        'script = ExtResource("raccoon_script")',
      ),
      node(
        "Look",
        "Sprite2D",
        "Raccoon",
        "scale = Vector2(0.7, 0.7)",
        'texture = ExtResource("raccoon")',
      ),
      node(
        "Shape",
        "CollisionShape2D",
        "Raccoon",
        'shape = SubResource("round")',
      ),
      from("8-s2") && [
        node("Bot", "Node", ".", 'script = ExtResource("bot_script")'),
        node("Fair", "Node", ".", 'script = ExtResource("fair_script")'),
      ],
      node("Screen", "CanvasLayer", "."),
      node(
        "Words",
        "Label",
        "Screen",
        "offset_left = 150.0\noffset_top = 492.0\noffset_right = 700.0\noffset_bottom = 522.0",
        'theme = ExtResource("theme")',
        'text = "Pears: 0 of 3"',
      ),
    ],
  );
  const theme = resource('gd_resource type="Theme"', {}, [
    "[resource]\ndefault_font_size = 20\nLabel/colors/font_color = Color(1, 0.96, 0.85, 1)\nLabel/colors/font_outline_color = Color(0.08, 0.125, 0.18, 1)\nLabel/constants/outline_size = 8",
  ]);
  const all = {
    "main.tscn": scene,
    "theme.tres": theme,
    "garden.gd": garden,
    "raccoon.gd": raccoon,
    "goose.gd": goose,
    "sign.gd": from("3-s1") && sign,
    "branch.gd": from("6-s1") && branch,
    "flock.gd": flocked && flock,
    "bot.gd": from("8-s2") && bot,
    "fair.gd": from("8-s2") && fair,
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
/** What the button Bake of the editor makes from the hedges (Godot 4.8). */
const BAKED = [
  "vertices = PackedVector2Array(650, 470, 800, 470, 928, 508, 106.72656, 508, 111.38281, 503.35156, 36.648438, 428.6172, 32, 433.27344, 32, 32, 180, 70, 650, 350, 590, 394, 590, 310, 620, 310, 320, 394, 118.703125, 476, 434, 154, 434, 70, 620, 32, 180, 340, 64, 421.29688, 91.35156, 428.6172, 111.38281, 448.64844, 264, 340, 320, 310, 264, 154, 854, 310, 800, 350, 854, 226, 704, 226, 704, 32, 928, 32)",
  "polygons = Array[PackedInt32Array]([PackedInt32Array(0, 1, 2, 3, 4), PackedInt32Array(5, 6, 7, 8), PackedInt32Array(9, 0, 10, 11, 12), PackedInt32Array(13, 10, 0, 4, 14), PackedInt32Array(15, 16, 17, 12, 11), PackedInt32Array(7, 17, 16, 8), PackedInt32Array(5, 8, 18, 19), PackedInt32Array(20, 19, 18), PackedInt32Array(13, 14, 21, 18, 22), PackedInt32Array(21, 20, 18), PackedInt32Array(23, 13, 22, 24), PackedInt32Array(23, 24, 15, 11), PackedInt32Array(9, 12, 25, 26), PackedInt32Array(27, 28, 29, 30), PackedInt32Array(27, 30, 2, 25), PackedInt32Array(25, 2, 1, 26)])",
];
export { TASKS };
export const projects = Object.fromEntries(
  TASKS.map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
/** All files of a task, with the pictures that it uses. */
export function filesOf(task, when = "start") {
  const used = Object.values(projects[task][when]).join("\n");
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(([file]) =>
        used.includes(`res://${file}`),
      ),
    ),
    ...projects[task][when],
  };
}
export const renderer = () => "gl_compatibility";
