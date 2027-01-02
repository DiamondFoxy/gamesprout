// The projects of the course Snake Game in Godot: Rosa, a caterpillar, eats leaves, gets longer, and
// wants to become a butterfly. Each task adds one rule.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#2c3a24" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const small = (inner) => svg(36, 36, inner);
export const pictures = {
  "garden.svg": svg(
    960,
    540,
    '<rect width="960" height="540" fill="#3f6b3a"/><rect x="42" y="54" width="876" height="480" rx="10" fill="#2f5230"/>',
  ),
  "leaf.svg": small(
    `<path d="M5 31Q3 8 31 5q0 26-22 24z" fill="#8fd05a" ${dark}/><path d="M6 30L24 12" fill="none" ${dark}/>`,
  ),
  "berry.svg": small(
    `<path d="M18 9q14-2 12 9-3 12-12 15Q9 30 6 18 4 7 18 9z" fill="#e8506a" ${dark}/><path d="M10 8l8 3 8-3-8-5z" fill="#6ab04a" ${dark}/><circle cx="13" cy="17" r="1.5" fill="#ffe0a0"/><circle cx="21" cy="16" r="1.5" fill="#ffe0a0"/><circle cx="18" cy="24" r="1.5" fill="#ffe0a0"/>`,
  ),
  "hedge.svg": small(
    `<rect x="1" y="1" width="34" height="34" rx="8" fill="#1f3a22" ${dark}/><circle cx="11" cy="12" r="6" fill="#2f5a32"/><circle cx="24" cy="14" r="7" fill="#2f5a32"/><circle cx="16" cy="25" r="7" fill="#2f5a32"/>`,
  ),
  "hole.svg": small(
    `<ellipse cx="18" cy="19" rx="15" ry="13" fill="#8a6a44" ${dark}/><ellipse cx="18" cy="20" rx="10" ry="8" fill="#1c1410"/>`,
  ),
  "flower.svg": small(
    [0, 72, 144, 216, 288]
      .map(
        (a) =>
          `<circle cx="18" cy="8" r="7" fill="#f0a0d0" ${dark} transform="rotate(${a} 18 18)"/>`,
      )
      .join("") + `<circle cx="18" cy="18" r="6" fill="#ffd95a" ${dark}/>`,
  ),
  "butterfly.svg": svg(
    120,
    100,
    `<path d="M60 50Q40 0 14 12-4 34 24 50-2 66 20 88q26 8 40-38z" fill="#f09040" stroke="#2c3a24" stroke-width="4"/><path d="M60 50q20-50 46-38 18 22-10 38 26 16 4 38-26 8-40-38z" fill="#f09040" stroke="#2c3a24" stroke-width="4"/><circle cx="28" cy="30" r="8" fill="#ffe08a"/><circle cx="92" cy="30" r="8" fill="#ffe08a"/><rect x="56" y="24" width="8" height="52" rx="4" fill="#2c3a24"/><path d="M58 26L48 10M62 26l10-16" stroke="#2c3a24" stroke-width="3" stroke-linecap="round"/>`,
  ),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.13, 0.2, 0.12, 1)",
  "theme_override_constants/outline_size = 6",
];
const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
const own = {
  cloth:
    '[sub_resource type="StyleBoxFlat" id="cloth"]\nbg_color = Color(0.13, 0.2, 0.12, 0.95)\n' +
    ["top_left", "top_right", "bottom_right", "bottom_left"]
      .map((corner) => `corner_radius_${corner} = 14`)
      .join("\n"),
};
const empty = ".".repeat(24);
const GARDENS = [
  Array.from({ length: 13 }, () => empty),
  Array.from({ length: 13 }, (_, y) =>
    y === 3 || y === 9 ? "......############......" : empty,
  ),
  Array.from({ length: 13 }, (_, y) =>
    y === 6
      ? "..o...................o."
      : y % 4 === 1
        ? "....####........####...."
        : y === 3 || y === 9
          ? "...........##..........."
          : empty,
  ),
];

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const steer = from("1-s2");
  const eat = from("2-s1");
  const die = from("2-s2");
  const smooth = from("3-s1");
  const score = from("3-s2");
  const hedges = from("4-s1");
  const berry = from("4-s2");
  const flower = from("5-s1");
  const holes = from("5-s2");
  const rival = from("6-s1");
  const cut = from("6-s2");
  const touch = from("7-s1");
  const two = from("7-s2");
  const auto = from("8-s1");
  const replay = from("8-s2");

  const gardens = text(
    "class_name Gardens",
    "# The gardens: . is grass, # is a hedge" +
      (holes ? ", and o is a hole that leads to the other one." : "."),
    "",
    "const ALL := [",
    GARDENS.slice(0, holes ? 3 : 2).map((rows) => [
      "	[",
      rows.map((row) => `		"${row}",`),
      "	],",
    ]),
    "]",
  );
  const worm = text(
    "extends RefCounted",
    "class_name Worm",
    "# A caterpillar: a list of cells. The head is the first one.",
    "",
    "var body: Array[Vector2i] = []",
    "var way := Vector2i.RIGHT",
    steer &&
      "var wishes: Array[Vector2i] = [] # Keys that were pressed, but not used yet",
    eat && "var hungry := 0 # So many cells will still be added.",
    smooth && "var old: Array[Vector2i] = [] # Where it was before this step",
    "var color: Color",
    "",
    "func _init(head: Vector2i, new_color: Color, length := 4):",
    "	color = new_color",
    "	for i in length:",
    "		body.append(head - Vector2i(i, 0))",
    steer && [
      "",
      "func turn(wish: Vector2i):",
      "	# Nobody can turn around on the spot. Two keys may wait, so quick players lose none.",
      "	var last := way if wishes.is_empty() else wishes[-1]",
      "	if wishes.size() < 2 and wish != last and wish != -last:",
      "		wishes.append(wish)",
    ],
    "",
    "func next() -> Vector2i:",
    "	return body[0] + way",
    "",
    "func step(to: Vector2i):",
    "	# A new head, and the last cell goes. So it looks as if all of them moved.",
    smooth && "	old = body.duplicate()",
    "	body.push_front(to)",
    eat
      ? ["	if hungry > 0:", "		hungry -= 1", "	else:", "		body.pop_back()"]
      : "	body.pop_back()",
  );
  const brain = text(
    "class_name Brain",
    "# Finds the way to a goal, for the rival" +
      (auto ? " and for the computer as a player." : "."),
    "",
    "static func way_to(from: Vector2i, goal: Vector2i, is_free: Callable) -> Vector2i:",
    "	# Spreads like water, until it reaches the goal. Then it goes back to the first step.",
    "	var came := {from: from}",
    "	var open := [from]",
    "	while not open.is_empty():",
    "		var cell: Vector2i = open.pop_front()",
    "		if cell == goal:",
    "			while came[cell] != from:",
    "				cell = came[cell]",
    "			return cell - from",
    "		for way in [Vector2i.RIGHT, Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP]:",
    "			var to: Vector2i = cell + way",
    "			if not came.has(to) and is_free.call(to):",
    "				came[to] = cell",
    "				open.append(to)",
    "	return Vector2i.ZERO",
    auto && [
      "",
      "static func room(from: Vector2i, is_free: Callable) -> int:",
      "	# How many cells can be reached from here?",
      "	var seen := {from: true}",
      "	var open := [from]",
      "	while not open.is_empty():",
      "		var cell: Vector2i = open.pop_back()",
      "		for way in [Vector2i.RIGHT, Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP]:",
      "			if not seen.has(cell + way) and is_free.call(cell + way):",
      "				seen[cell + way] = true",
      "				open.append(cell + way)",
      "	return seen.size()",
    ],
  );
  const main = text(
    "extends Node2D",
    "# The garden: a step several times in a second, and what happens in it.",
    "",
    replay && 'const FILE := "user://rosa.json"',
    "const SIZE := 36",
    "const WIDE := 24",
    "const HIGH := 13",
    "const CORNER := Vector2(48, 60)",
    replay &&
      'const LETTERS := {Vector2i.RIGHT: "r", Vector2i.LEFT: "l", Vector2i.UP: "u", Vector2i.DOWN: "d"}',
    "",
    "var rosa: Worm",
    eat && "var leaf := Vector2i(-1, -1)",
    "var pause := 0.18 # Seconds between two steps",
    "var time := 0.0",
    die && "var over := false",
    score && "var points := 0",
    hedges && "var garden := 0",
    berry && [
      "var berry := Vector2i(-1, -1)",
      "var berry_left := 0 # Steps until it is gone",
    ],
    flower && [
      "var eaten := 0",
      "var flower := Vector2i(-1, -1)",
      "var won := false",
    ],
    rival && "var rival: Worm",
    touch && "var finger := Vector2.ZERO",
    two && "var friend: Worm",
    auto && "var computer := false",
    replay && [
      'var moves := "" # One letter for each step',
      "var start_seed := 0",
      'var best := {"points": 0}',
      'var playing := ""',
      "var chance := RandomNumberGenerator.new()",
    ],
    "",
    "func _ready():",
    replay && [
      "	if FileAccess.file_exists(FILE):",
      "		best = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
    ],
    "	begin()",
    "",
    "func begin(" + (replay ? "new_seed := randi()" : "") + "):",
    replay && ["	start_seed = new_seed", "	chance.seed = new_seed", '	moves = ""'],
    '	rosa = Worm.new(Vector2i(6, 6), Color("f0c040"))',
    die && ["	over = false", "	$End.hide()"],
    score && ["	points = 0", "	pause = 0.18"],
    flower && [
      "	if won: # A new garden for the butterfly",
      "		garden = (garden + 1) % Gardens.ALL.size()",
      "		won = false",
      "	eaten = 0",
      "	flower = Vector2i(-1, -1)",
    ],
    berry && "	berry = Vector2i(-1, -1)",
    rival && [
      "	# In the second garden, somebody else is hungry, too.",
      '	rival = Worm.new(Vector2i(18, 11), Color("8a70d0")) if garden == 1 else null',
    ],
    two &&
      '	friend = Worm.new(Vector2i(6, 11), Color("60b8e0")) if friend else null',
    eat && "	leaf = free_cell()",
    score && "	show_all()",
    "",
    "func _process(delta):",
    die && ["	if over:", "		return"],
    "	time += delta",
    auto
      ? "	while time >= (0.04 if computer else pause):"
      : "	while time >= pause:",
    auto ? "		time -= 0.04 if computer else pause" : "		time -= pause",
    "		step()",
    die && ["		if over:", "			break"],
    "	queue_redraw()",
    "",
    "func step():",
    berry && [
      "	berry_left -= 1",
      "	if berry_left <= 0:",
      "		berry = Vector2i(-1, -1)",
    ],
    auto && ["	if computer:", "		think()"],
    replay && [
      '	if playing != "":',
      "		rosa.way = LETTERS.find_key(playing[0])",
      "		playing = playing.substr(1)",
      "	else:",
      "		steer(rosa)",
      "	moves += LETTERS[rosa.way]",
    ],
    steer && !replay && "	steer(rosa)",
    two && ["	if friend:", "		steer(friend)", "		go(friend)"],
    rival && [
      "	if rival:",
      "		var way := Brain.way_to(rival.body[0], leaf, is_safe)",
      "		if way != Vector2i.ZERO:",
      "			rival.way = way",
      "		if is_free(rival.next()):",
      "			go(rival)",
    ],
    rival || two ? ["	if not over:", "		go(rosa)"] : "	go(rosa)",
    steer && [
      "",
      "func steer(worm: Worm):",
      "	if not worm.wishes.is_empty():",
      "		worm.way = worm.wishes.pop_front()",
    ],
    "",
    "func go(worm: Worm):",
    "	var to := worm.next()",
    !die && [
      "	# The garden has no end: who leaves it comes back at the other side.",
      "	to = Vector2i(posmod(to.x, WIDE), posmod(to.y, HIGH))",
    ],
    holes && [
      "	var all := holes()",
      "	if to in all: # In here, and out at the other one",
      "		to = all[1 - all.find(to)] + worm.way",
    ],
    cut && [
      "	if worm == rosa and rival and to in rival.body: # Rosa bites off the end.",
      "		var i := rival.body.find(to)",
      "		if i > 0:",
      "			points += rival.body.size() - i",
      "			rival.body.resize(i)",
    ],
    die && [
      "	if not is_free(to):",
      two
        ? '		end("Ouch!" if friend == null else "The blue one wins!" if worm == rosa else "The yellow one wins!")'
        : '		end("Ouch!")',
      "		return",
    ],
    "	worm.step(to)",
    eat && [
      "	if to == leaf:",
      "		worm.hungry += 1",
      rival && "		if worm != rival:",
      score &&
        [
          "points += 1",
          "pause = maxf(pause * 0.98, 0.08) # A little faster each time",
          flower && "eaten += 1",
          flower && "if eaten == 8: # The way out",
          flower && "	flower = free_cell()",
        ]
          .filter(Boolean)
          .map((line) => (rival ? "			" : "		") + line),
      "		leaf = free_cell()",
      berry && [
        "		if " + (replay ? "chance.randf()" : "randf()") + " < 0.2:",
        "			berry = free_cell()",
        "			berry_left = 40",
      ],
      score && "		show_all()",
    ],
    berry && [
      "	if to == berry:",
      "		worm.hungry += 3",
      "		points += 5",
      "		berry = Vector2i(-1, -1)",
      "		show_all()",
    ],
    flower && [
      `	if to == flower${rival ? " and worm != rival" : ""}:`,
      "		points += 20",
      "		won = true",
      '		end("A butterfly!")',
      "		$Butterfly.show()",
    ],
    eat && [
      "",
      "func free_cell() -> Vector2i:",
      "	# Somewhere where nothing is",
      "	while true:",
      "		var cell := Vector2i(" +
        (replay
          ? "chance.randi_range(0, WIDE - 1), chance.randi_range(0, HIGH - 1)"
          : "randi_range(0, WIDE - 1), randi_range(0, HIGH - 1)") +
        ")",
      (die
        ? "		if is_free(cell)" +
          (hedges ? (holes ? " and not cell in holes()" : "") : "")
        : "		if not cell in rosa.body") +
        (berry ? " and cell != leaf" : "") +
        ":",
      "			return cell",
      "	return Vector2i.ZERO",
    ],
    die && [
      "",
      "func is_free(cell: Vector2i) -> bool:",
      "	if not Rect2i(0, 0, WIDE, HIGH).has_point(cell):",
      "		return false",
      hedges && [
        '	if Gardens.ALL[garden][cell.y][cell.x] == "#":',
        "		return false",
      ],
      rival
        ? [
            "	for worm in " +
              (two ? "[rosa, friend, rival]" : "[rosa, rival]") +
              ":",
            "		if worm and cell in worm.body:",
            "			return false",
            "	return true",
          ]
        : "	return not cell in rosa.body",
      "",
      "func end(words: String):",
      "	over = true",
      replay && [
        '	if points > best.points and not computer and friend == null and playing == "":',
        '		best = {"points": points, "moves": moves, "seed": start_seed, "garden": garden}',
        "		FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify(best))",
      ],
      score
        ? '	$End/Words.text = "%s\\n%d points\\n\\nEnter: again" % [words, points]'
        : '	$End/Words.text = words + "\\n\\nEnter: again"',
      "	$End.show()",
    ],
    holes && [
      "",
      "func holes() -> Array:",
      "	var found := []",
      "	for y in HIGH:",
      '		var x: int = Gardens.ALL[garden][y].find("o")',
      "		while x >= 0:",
      "			found.append(Vector2i(x, y))",
      '			x = Gardens.ALL[garden][y].find("o", x + 1)',
      "	return found",
    ],
    rival && [
      "",
      "func is_safe(cell: Vector2i) -> bool:",
      "	# For those who cannot think through a hole",
      "	return is_free(cell) and not cell in holes()",
    ],
    auto && [
      "",
      "func think():",
      "	# To the leaf, but only if there is enough room afterwards",
      "	var best_way := rosa.way",
      "	var most := -1",
      "	var wish := Brain.way_to(rosa.body[0], leaf, is_safe)",
      "	for way in [Vector2i.RIGHT, Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP]:",
      "		var to: Vector2i = rosa.body[0] + way",
      "		if not is_safe(to):",
      "			continue",
      "		var space := Brain.room(to, is_safe)",
      "		if way == wish and space > rosa.body.size():",
      "			space = 1000",
      "		if space > most:",
      "			most = space",
      "			best_way = way",
      "	rosa.wishes.clear()",
      "	rosa.way = best_way",
    ],
    steer && [
      "",
      "func _unhandled_key_input(event):",
      "	if not event.pressed or event.echo:",
      "		return",
      die && [
        "	if over and event.keycode == KEY_ENTER:",
        flower && "		$Butterfly.hide()",
        "		begin()",
      ],
      "	const KEYS := {KEY_RIGHT: Vector2i.RIGHT, KEY_LEFT: Vector2i.LEFT, KEY_UP: Vector2i.UP, KEY_DOWN: Vector2i.DOWN}",
      "	if KEYS.has(event.keycode):",
      "		rosa.turn(KEYS[event.keycode])",
      two && [
        "	const FRIEND := {KEY_D: Vector2i.RIGHT, KEY_A: Vector2i.LEFT, KEY_W: Vector2i.UP, KEY_S: Vector2i.DOWN}",
        "	if friend and FRIEND.has(event.keycode):",
        "		friend.turn(FRIEND[event.keycode])",
        "	if event.keycode == KEY_2: # Two players, and one again",
        '		friend = null if friend else Worm.new(Vector2i(6, 11), Color("60b8e0"))',
        "		begin()",
      ],
      auto && [
        "	if event.keycode == KEY_C:",
        "		computer = not computer",
        "		begin()",
      ],
      replay && [
        "	if event.keycode == KEY_B and best.points > 0: # The best game once more",
        "		garden = int(best.garden)",
        "		won = false",
        "		computer = false",
        "		friend = null",
        "		begin(int(best.seed))",
        "		playing = best.moves",
      ],
    ],
    touch && [
      "",
      "func _unhandled_input(event):",
      "	# On a phone: the longer side of a swipe decides.",
      "	if event is InputEventScreenTouch and event.pressed:",
      "		finger = event.position",
      "		if over:",
      "			$Butterfly.hide()",
      "			begin()",
      "	elif event is InputEventScreenDrag and finger.distance_to(event.position) > 30.0:",
      "		var far: Vector2 = event.position - finger",
      "		finger = event.position",
      "		rosa.turn(Vector2i(signf(far.x), 0) if absf(far.x) > absf(far.y) else Vector2i(0, signf(far.y)))",
    ],
    score && [
      "",
      "func show_all():",
      '	$Points.text = "%d points" % points',
      hedges && '	$Garden.text = "Garden %d" % (garden + 1)',
      flower &&
        '	$Leaves.text = "To the flower!" if eaten >= 8 else "%d of 8 leaves" % eaten',
    ],
    "",
    "func _draw():",
    "	for y in HIGH:",
    "		for x in WIDE:",
    "			var place := CORNER + Vector2(x, y) * SIZE",
    '			draw_rect(Rect2(place, Vector2.ONE * SIZE), Color("6fa858") if (x + y) % 2 else Color("68a052"))',
    hedges && [
      '			if Gardens.ALL[garden][y][x] == "#":',
      "				draw_texture(HEDGE, place)",
    ],
    holes && [
      '			elif Gardens.ALL[garden][y][x] == "o":',
      "				draw_texture(HOLE, place)",
    ],
    eat && "	draw_texture(LEAF, CORNER + Vector2(leaf) * SIZE)",
    berry && [
      "	if berry.x >= 0:",
      "		draw_texture(BERRY, CORNER + Vector2(berry) * SIZE)",
    ],
    flower && [
      "	if flower.x >= 0:",
      "		draw_texture(FLOWER, CORNER + Vector2(flower) * SIZE)",
    ],
    two
      ? ["	for worm in [rival, friend, rosa]:", "		if worm:", "			draw_worm(worm)"]
      : rival
        ? ["	if rival:", "		draw_worm(rival)", "	draw_worm(rosa)"]
        : "	draw_worm(rosa)",
    "",
    "func draw_worm(worm: Worm):",
    smooth && [
      "	# Between two steps, each part is between its old cell and its new one.",
      "	var part := clampf(time / " +
        (auto ? "(0.04 if computer else pause)" : "pause") +
        ", 0.0, 1.0)",
      die && "	if over:",
      die && "		part = 1.0",
    ],
    "	for i in range(worm.body.size() - 1, -1, -1):",
    "		var place := Vector2(worm.body[i])",
    smooth && [
      "		if i < worm.old.size() and Vector2(worm.old[i]).distance_to(place) < 2.0: # Not across the whole garden",
      "			place = Vector2(worm.old[i]).lerp(place, part)",
    ],
    "		var middle := CORNER + (place + Vector2(0.5, 0.5)) * SIZE",
    "		draw_circle(middle, 17.0 if i == 0 else 14.0, worm.color.darkened(0.15 * (i % 2)))",
    "		if i == 0: # Two eyes that look ahead",
    "			for side in [-1, 1]:",
    "				var eye: Vector2 = middle + Vector2(worm.way) * 6.0 + Vector2(worm.way).orthogonal() * 6.0 * side",
    "				draw_circle(eye, 4.5, Color.WHITE)",
    "				draw_circle(eye + Vector2(worm.way) * 1.5, 2.2, Color.BLACK)",
    eat && [
      "",
      'const LEAF := preload("res://leaf.svg")',
      hedges && 'const HEDGE := preload("res://hedge.svg")',
      berry && 'const BERRY := preload("res://berry.svg")',
      flower && 'const FLOWER := preload("res://flower.svg")',
      holes && 'const HOLE := preload("res://hole.svg")',
    ],
  );
  const words = (name, where, size, content, ...rest) =>
    label(name, where, size, content, middle, outline, ...rest);
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      from("1-s1") && script("main.gd"),
      node("Grass", "Sprite2D", [
        "position = Vector2(480, 270)",
        "z_index = -5",
        `texture = ${ref("garden.svg")}`,
      ]),
      given("3-s2") && words("Points", [40, 8, 200, 40], 26, "0 points"),
      given("4-s1") && words("Garden", [380, 8, 200, 40], 24, "Garden 1"),
      given("5-s1") && words("Leaves", [690, 8, 230, 40], 24, "0 of 8 leaves"),
      given("2-s2") &&
        node(
          "End",
          "Panel",
          [
            box(330, 180, 300, 200),
            "visible = false",
            "z_index = 2",
            'theme_override_styles/panel = SubResource("cloth")',
          ],
          label("Words", [0, 0, 300, 200], 24, "", middle),
        ),
      given("5-s1") &&
        node("Butterfly", "Sprite2D", [
          "position = Vector2(480, 130)",
          "z_index = 3",
          "visible = false",
          `texture = ${ref("butterfly.svg")}`,
        ]),
    ),
    own,
  );
  const stub = (whole, lines = 3) =>
    whole.split("\n").slice(0, lines).join("\n") + "\n";
  const all = {
    "main.tscn": mainScene,
    "worm.gd": from("1-s1") ? worm : stub(worm),
    "main.gd": from("1-s1") && main,
    "gardens.gd": given("4-s1") && (hedges ? gardens : stub(gardens)),
    "brain.gd": given("6-s1") && (rival ? brain : stub(brain)),
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export const projects = Object.fromEntries(
  TASKS.slice(0, 16).map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
const LATE = {
  "leaf.svg": 2,
  "hedge.svg": 6,
  "berry.svg": 7,
  "flower.svg": 8,
  "butterfly.svg": 8,
  "hole.svg": 9,
};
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
  '\n[application]\n\nconfig/name="Rosa and the Leaves"\nrun/main_scene="res://main.tscn"\n';
