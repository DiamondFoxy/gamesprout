// The projects of the course Roguelike Dungeons: a small game on a grid. dungeon.gd builds
// a level from a number, run.gd knows the rules and whose turn it is, map.gd draws, and
// main.gd listens to the keys. The lessons, the videos and the downloads all use these files.
import * as fight from "./hitboxes.mjs";
import * as game from "./first-game.mjs";

const { at, node, svg, uses } = fight;
const edge =
  'stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const pic = (body) => svg(48, 48, body);
export const pictures = {
  "floor.svg": pic(
    `<path d="M0 0h48v48H0z" fill="#4a4660"/><path d="M1 1h46v46H1z" fill="#57526f"/><path d="M8 34h9v5H8zM30 10h10v5H30z" fill="#4d4864"/>`,
  ),
  "wall.svg": pic(
    `<path d="M0 0h48v48H0z" fill="#23202f"/><path d="M2 3h20v11H2zM26 3h20v11H26zM2 33h20v11H2zM26 33h20v11H26zM2 18h8v11H2zM14 18h20v11H14zM38 18h8v11H38z" fill="#363147"/>`,
  ),
  "hero.svg": pic(
    `<path d="M8 46c0-14 8-20 16-20s16 6 16 20z" fill="#3f7fd6" stroke="#1d3f70" ${edge}/><circle cx="24" cy="18" r="13" fill="#f3c9a0" stroke="#7a4a26" ${edge}/><path d="M11 17C10 6 18 3 24 3s14 3 13 14c-6-6-18-7-26 0z" fill="#7a4a26"/><circle cx="19" cy="20" r="2.2" fill="#222"/><circle cx="29" cy="20" r="2.2" fill="#222"/>`,
  ),
  "stairs.svg": pic(
    `<path d="M4 6h40v38H4z" fill="#15131d"/><path d="M4 6h40v9H4zM10 15h34v9H10zM18 24h26v9H18zM27 33h17v9H27z" fill="#c9b98f" stroke="#5e5238" stroke-width="2"/>`,
  ),
  "coin.svg": pic(
    `<circle cx="24" cy="24" r="14" fill="#ffd54a" stroke="#9a7410" stroke-width="3"/><path d="M24 16v16" stroke="#9a7410" stroke-width="4" stroke-linecap="round"/>`,
  ),
  "potion.svg": pic(
    `<path d="M19 6h10v11c8 3 11 9 11 14 0 8-6 13-16 13S8 39 8 31c0-5 3-11 11-14z" fill="#e8eef5" stroke="#5b6675" ${edge}/><path d="M11 29h26c1 8-4 12-13 12s-14-4-13-12z" fill="#e2483d"/><path d="M17 4h14v5H17z" fill="#8a5a30"/>`,
  ),
  "sword.svg": pic(
    `<path d="M40 5l3 9-22 22-7-7z" fill="#cfd9e4" stroke="#4d5663" ${edge}/><path d="M10 25l13 13" stroke="#8a5a30" stroke-width="6" stroke-linecap="round"/><path d="M15 33l-9 9" stroke="#5a3718" stroke-width="7" stroke-linecap="round"/>`,
  ),
  "rat.svg": pic(
    `<path d="M40 34c6 2 6 8 0 8" fill="none" stroke="#d99aa5" stroke-width="3.5" stroke-linecap="round"/><path d="M4 34c2-12 12-18 22-16 10 1 16 8 16 18H10c-3 0-5-1-6-2z" fill="#a39a94" stroke="#4d4642" ${edge}/><circle cx="17" cy="17" r="6" fill="#d99aa5" stroke="#4d4642" ${edge}/><circle cx="12" cy="28" r="2.4" fill="#222"/>`,
  ),
  "bat.svg": pic(
    `<path d="M24 20c-4-8-12-10-21-8 5 4 5 9 4 14 5-2 8 0 10 5l7 7 7-7c2-5 5-7 10-5-1-5-1-10 4-14-9-2-17 0-21 8z" fill="#8a5bc4" stroke="#3f2466" ${edge}/><circle cx="20" cy="24" r="2.6" fill="#ffe27a"/><circle cx="28" cy="24" r="2.6" fill="#ffe27a"/>`,
  ),
  "ogre.svg": pic(
    `<path d="M4 46c0-16 8-22 20-22s20 6 20 22z" fill="#4e8a3f" stroke="#22421a" ${edge}/><circle cx="24" cy="18" r="15" fill="#6db257" stroke="#22421a" ${edge}/><path d="M13 11l8 4M35 11l-8 4" stroke="#22421a" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="18" r="2.5" fill="#222"/><circle cx="30" cy="18" r="2.5" fill="#222"/><path d="M16 26h16l-2-5h-3l-1 5-4 0-1-5h-3z" fill="#fff" stroke="#22421a" stroke-width="1.5"/>`,
  ),
  "crown.svg": pic(
    `<path d="M6 38L4 14l11 9 9-15 9 15 11-9-2 24z" fill="#ffd54a" stroke="#9a7410" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="30" r="3.5" fill="#e2483d"/>`,
  ),
};

/** The names of the tasks in order. A task is done when it lies before this one. */
const TASKS = Array.from(
  { length: 16 },
  (_, i) => `${(i >> 1) + 1}-s${(i % 2) + 1}`,
);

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
      .flat()
      .filter((line) => line !== false && line !== undefined)
      .join("\n") + "\n";
  const dice = done("1-s1") ? "dice." : "";

  // ---------- dungeon.gd ----------
  const dungeon = all(
    "class_name Dungeon",
    "extends RefCounted",
    "# Builds one level. ground has every cell on which somebody can stand.",
    "",
    "const SIZE := Vector2i(30, 16)",
    "const ROOMS := 6",
    from("3-s1") &&
      "const SIDES: Array[Vector2i] = [Vector2i.RIGHT, Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP]",
    from("4-s1") && 'const LOOT := {"coin": 6, "potion": 2, "sword": 1}',
    from("6-s1") && 'const COSTS := {"rat": 1, "bat": 2, "ogre": 4}',
    done("1-s1") && "var dice := RandomNumberGenerator.new()",
    "var rooms: Array[Rect2i] = []",
    "var ground := {}",
    from("2-s2") && "var start := Vector2i.ZERO",
    from("3-s2") && "var stairs := Vector2i.ZERO",
    from("4-s1") && "var things := {}",
    from("5-s1") && "var monsters: Array[Dictionary] = []",
    "",
    from("6-s1")
      ? done("6-s1")
        ? "func build(number: int, depth := 1):"
        : "func build(number: int, _depth := 1):"
      : done("1-s1")
        ? "func build(number: int):"
        : "func build(_number: int):",
    done("1-s1") && "	dice.seed = number",
    "	place_rooms()",
    done("2-s1") && "	dig_corridors()",
    from("2-s2") && "	start = rooms[0].get_center()",
    from("3-s2") && "	find_stairs()",
    from("4-s1") && "	add_loot()",
    done("4-s2") && "	add_help()",
    from("5-s1") && (done("6-s1") ? "	add_monsters(depth)" : "	add_monsters()"),
    "",
    "func place_rooms():",
    done("1-s2")
      ? [
          "	for i in 200:",
          "		var room := any_room()",
          "		if rooms.size() < ROOMS and not touches(room):",
          "			add_room(room)",
          "",
          "func touches(room: Rect2i) -> bool:",
          "	for other in rooms:",
          "		if room.grow(1).intersects(other):",
          "			return true",
          "	return false",
        ]
      : ["	for i in ROOMS:", "		add_room(any_room())"],
    "",
    "func any_room() -> Rect2i:",
    `	var size := Vector2i(${dice}randi_range(4, 7), ${dice}randi_range(3, 5))`,
    `	var x := ${dice}randi_range(1, SIZE.x - size.x - 1)`,
    `	var y := ${dice}randi_range(1, SIZE.y - size.y - 1)`,
    "	return Rect2i(Vector2i(x, y), size)",
    "",
    "func add_room(room: Rect2i):",
    "	rooms.append(room)",
    "	for x in range(room.position.x, room.end.x):",
    "		for y in range(room.position.y, room.end.y):",
    "			ground[Vector2i(x, y)] = true",
    done("2-s1") && [
      "",
      "func dig_corridors():",
      "	rooms.sort_custom(func(a, b): return a.position.x < b.position.x)",
      // The mistake that learners find with the wave.
      task === "3-s1" && !end
        ? "	for i in range(1, rooms.size() - 1):"
        : "	for i in range(1, rooms.size()):",
      "		var a := rooms[i - 1].get_center()",
      "		var b := rooms[i].get_center()",
      "		for x in range(a.x, b.x + 1):",
      "			ground[Vector2i(x, a.y)] = true",
      "		for y in range(mini(a.y, b.y), maxi(a.y, b.y) + 1):",
      "			ground[Vector2i(b.x, y)] = true",
    ],
    from("3-s1") && [
      "",
      "## Tells for each cell how many steps it is away.",
      ...(done("3-s1")
        ? [
            "func distances(from: Vector2i) -> Dictionary:",
            "	var far := {from: 0}",
            "	var queue := [from]",
            "	while queue:",
            "		var cell: Vector2i = queue.pop_front()",
            "		for side in SIDES:",
            "			var next := cell + side",
            "			if ground.has(next) and not far.has(next):",
            "				far[next] = far[cell] + 1",
            "				queue.append(next)",
            "	return far",
          ]
        : [
            "func distances(from: Vector2i) -> Dictionary:",
            "	var far := {from: 0}",
            "	return far",
          ]),
    ],
    from("3-s2") && [
      "",
      "func find_stairs():",
      ...(done("3-s2")
        ? [
            "	var far := distances(start)",
            "	stairs = start",
            "	for cell in far:",
            "		if far[cell] > far[stairs]:",
            "			stairs = cell",
          ]
        : ["	stairs = any_cell(rooms[dice.randi() % ROOMS])"]),
      "",
      "func any_cell(room: Rect2i) -> Vector2i:",
      "	return room.position + Vector2i(dice.randi() % room.size.x, dice.randi() % room.size.y)",
    ],
    from("4-s1") && [
      "",
      "func add_loot():",
      "	for room in rooms.slice(1):",
      "		for i in 2:",
      "			things[any_cell(room)] = pick(LOOT)",
      "	things.erase(stairs)",
      "",
      "func pick(chances: Dictionary) -> String:",
      ...(done("4-s1")
        ? [
            "	var sum := 0",
            "	for thing in chances:",
            "		sum += chances[thing]",
            "	var number := dice.randi_range(1, sum)",
            "	for thing in chances:",
            "		number -= chances[thing]",
            "		if number <= 0:",
            "			return thing",
            '	return ""',
          ]
        : ["	return chances.keys()[dice.randi() % chances.size()]"]),
    ],
    done("4-s2") && [
      "",
      "## Without a potion, one is put halfway to the stairs.",
      "func add_help():",
      '	if "potion" in things.values():',
      "		return",
      "	var far := distances(start)",
      "	for cell in far:",
      "		if far[cell] * 2 >= far[stairs] and not things.has(cell):",
      '			things[cell] = "potion"',
      "			return",
    ],
    from("5-s1") && [
      "",
      ...(done("6-s1")
        ? [
            "func add_monsters(depth: int):",
            done("8-s2")
              ? "	var points := 1 + depth * depth"
              : "	var points := 2 + depth * 2",
            "	while points > 0:",
            "		var kind: String = COSTS.keys()[dice.randi() % COSTS.size()]",
            "		if COSTS[kind] <= points:",
            "			points -= COSTS[kind]",
            "			add_monster(kind, rooms[dice.randi_range(1, rooms.size() - 1)])",
          ]
        : [
            "func add_monsters():",
            "	for room in rooms.slice(1):",
            '		add_monster("rat", room)',
          ]),
      "",
      "func add_monster(kind: String, room: Rect2i):",
      "	var cell := any_cell(room)",
      "	for other in monsters:",
      "		if other.cell == cell:",
      "			return",
      '	monsters.append({"kind": kind, "cell": cell, "health": Run.KINDS[kind].health})',
    ],
  );

  // ---------- run.gd ----------
  const gift = from("6-s2");
  const last = from("8-s2");
  const run = all(
    "class_name Run",
    "extends RefCounted",
    "# The rules of the game. It can be played without a picture, too.",
    "",
    from("5-s1") && "const KINDS := {",
    from("5-s1") && '	"rat": {"health": 2, "hit": 1},',
    from("6-s1") && '	"bat": {"health": 3, "hit": 2},',
    from("6-s1") && '	"ogre": {"health": 7, "hit": 3},',
    from("5-s1") && "}",
    gift &&
      'const GIFTS := ["3 more hearts", "All hearts full", "A sharper sword"]',
    from("4-s1") && "const POTION := 4",
    from("7-s1") && "const LIGHT := 5",
    last && "const LAST := 4",
    "var dungeon: Dungeon",
    from("3-s2") && "var number := 0",
    "var cell := Vector2i.ZERO",
    from("3-s2") && "var depth := 1",
    from("4-s1") && "var coins := 0",
    from("4-s1") && "var most := 10",
    from("4-s1") && "var health := 10",
    from("4-s1") && "var strength := 1",
    from("5-s1") && "var over := false",
    last && "var won := false",
    gift && "var gifts := []",
    from("7-s1") && "var lit := {}",
    done("7-s2") && "var known := {}",
    from("4-s1") && 'var news := ""',
    "",
    ...(from("3-s2")
      ? [
          "func begin(new_number: int):",
          "	number = new_number",
          "	enter()",
          "",
          "func enter():",
          "	dungeon = Dungeon.new()",
          from("6-s1")
            ? "	dungeon.build(number * 100 + depth, depth)"
            : "	dungeon.build(number * 100 + depth)",
          "	cell = dungeon.start",
          done("7-s2") && "	known.clear()",
          from("7-s1") && "	look()",
        ]
      : [
          "func begin(number: int):",
          "	dungeon = Dungeon.new()",
          "	dungeon.build(number)",
          "	cell = dungeon.start",
        ]),
    "",
    done("2-s2") ? "func step(side: Vector2i):" : "func step(_side: Vector2i):",
    ...(done("2-s2")
      ? [
          from("5-s1") && (gift ? "	if over or gifts:" : "	if over:"),
          from("5-s1") && "		return",
          "	var next := cell + side",
          "	if not dungeon.ground.has(next):",
          "		return",
          ...(done("5-s1")
            ? [
                "	var monster = monster_at(next)",
                "	if monster:",
                "		attack(monster)",
                "	else:",
                "		cell = next",
                "		pick_up()",
              ]
            : ["	cell = next", from("4-s1") && "	pick_up()"]),
          from("3-s2") && "	if cell == dungeon.stairs:",
          ...(done("8-s2")
            ? ["		if depth == LAST:", "			won = true", "			over = true", "			return"]
            : []),
          ...(done("6-s2")
            ? ["		offer()"]
            : from("3-s2")
              ? ["		depth += 1", "		enter()"]
              : []),
          from("3-s2") && from("5-s1") && "		return",
          done("5-s1") && "	monsters_turn()",
          from("7-s1") && "	look()",
        ]
      : ["	pass"]),
    from("4-s1") && [
      "",
      "func pick_up():",
      '	news = ""',
      "	if not dungeon.things.has(cell):",
      "		return",
      "	match dungeon.things[cell]:",
      '		"coin":',
      "			coins += 1",
      '		"potion":',
      "			health = mini(health + POTION, most)",
      '		"sword":',
      "			strength += 1",
      '	news = "A " + dungeon.things[cell] + "!"',
      "	dungeon.things.erase(cell)",
    ],
    done("5-s1") && [
      "",
      "func monster_at(place: Vector2i):",
      "	for monster in dungeon.monsters:",
      "		if monster.cell == place:",
      "			return monster",
      "	return null",
      "",
      "func attack(monster: Dictionary):",
      "	monster.health -= strength",
      '	news = "You hit the %s." % monster.kind',
      "	if monster.health <= 0:",
      "		dungeon.monsters.erase(monster)",
      "",
      "func monsters_turn():",
      ...(done("5-s2")
        ? [
            "	var far := dungeon.distances(cell)",
            "	for monster in dungeon.monsters:",
            "		if far[monster.cell] == 1:",
            "			hurt(monster)",
            "		elif far[monster.cell] <= 6:",
            "			walk(monster, far)",
          ]
        : [
            "	for monster in dungeon.monsters:",
            "		if (monster.cell - cell).length() == 1:",
            "			hurt(monster)",
          ]),
      "",
      "func hurt(monster: Dictionary):",
      "	health = maxi(0, health - KINDS[monster.kind].hit)",
      '	news += " The %s hits you." % monster.kind',
      "	if health == 0:",
      "		over = true",
    ],
    done("5-s2") && [
      "",
      "func walk(monster: Dictionary, far: Dictionary):",
      "	for side in Dungeon.SIDES:",
      "		var next: Vector2i = monster.cell + side",
      "		if far.get(next, 99) < far[monster.cell] and monster_at(next) == null:",
      "			monster.cell = next",
      "			return",
    ],
    done("6-s2") && [
      "",
      "func offer():",
      "	gifts = GIFTS.duplicate()",
      "	gifts.remove_at(dungeon.dice.randi() % gifts.size())",
      "",
      "func take(gift: String):",
      "	match gift:",
      "		GIFTS[0]:",
      "			most += 3",
      "			health += 3",
      "		GIFTS[1]:",
      "			health = most",
      "		GIFTS[2]:",
      "			strength += 1",
      "	gifts = []",
      "	depth += 1",
      "	enter()",
    ],
    from("6-s2") && !done("6-s2") && ["", "func take(_gift: String):", "	pass"],
    from("7-s1") && [
      "",
      "func look():",
      "	lit.clear()",
      "	for place in dungeon.ground:",
      ...(done("7-s1")
        ? [
            "		if (place - cell).length() <= LIGHT and sees(place):",
            "			lit[place] = true",
          ]
        : ["		lit[place] = true"]),
      done("7-s2") && "	known.merge(lit)",
    ],
    done("7-s1") && [
      "",
      "## Goes from here to there, and stops at the first wall.",
      "func sees(place: Vector2i) -> bool:",
      "	var way: Vector2i = place - cell",
      "	var steps := maxi(absi(way.x), absi(way.y))",
      "	for i in range(1, steps):",
      "		var between := Vector2(cell) + Vector2(way) * i / steps",
      "		if not dungeon.ground.has(Vector2i(between.round())):",
      "			return false",
      "	return true",
    ],
  );

  // ---------- map.gd ----------
  const d = from("2-s2") ? "run.dungeon" : "dungeon";
  const fog = from("7-s1");
  const map = all(
    "extends Node2D",
    from("7-s2")
      ? "# Draws the dungeon. shade tells how bright a cell is."
      : "# Draws the dungeon. You do not have to change this file.",
    "",
    "const CELL := 32",
    "var pictures := {}",
    from("2-s2") ? "var run: Run" : "var dungeon: Dungeon",
    from("3-s1") && "var wave := {}",
    "",
    "func _draw():",
    `	for cell in ${d}.ground:`,
    fog && "		if shade(cell) == Color.BLACK:",
    fog && "			continue",
    "		for x in range(-1, 2):",
    "			for y in range(-1, 2):",
    `				if not ${d}.ground.has(cell + Vector2i(x, y)):`,
    `					tile("wall", cell + Vector2i(x, y)${fog ? ", shade(cell)" : ""})`,
    `	for cell in ${d}.ground:`,
    `		tile("floor", cell${fog ? ", shade(cell)" : ""})`,
    from("3-s1") && [
      "	for cell in wave:",
      "		var color := Color.from_hsv(wave[cell] / 60.0, 0.8, 0.9, 0.75)",
      "		draw_rect(Rect2(cell * CELL, Vector2.ONE * CELL), color)",
      "		draw_string(ThemeDB.fallback_font, cell * CELL + Vector2i(4, 22), str(wave[cell]), HORIZONTAL_ALIGNMENT_LEFT, -1, 15)",
    ],
    from("3-s2") &&
      (last
        ? `	tile("crown" if run.depth == run.LAST else "stairs", run.dungeon.stairs, shade(run.dungeon.stairs))`
        : `	tile("stairs", run.dungeon.stairs${fog ? ", shade(run.dungeon.stairs)" : ""})`),
    from("4-s1") && [
      "	for cell in run.dungeon.things:",
      `		tile(run.dungeon.things[cell], cell${fog ? ", shade(cell)" : ""})`,
    ],
    from("5-s1") && [
      "	for monster in run.dungeon.monsters:",
      ...(fog
        ? [
            "		if run.lit.has(monster.cell):",
            "			tile(monster.kind, monster.cell)",
            "			bar(monster)",
          ]
        : ["		tile(monster.kind, monster.cell)", "		bar(monster)"]),
    ],
    from("2-s2") && '	tile("hero", run.cell)',
    "",
    "func tile(picture: String, cell: Vector2i, color := Color.WHITE):",
    fog && "	if color == Color.BLACK:",
    fog && "		return",
    "	if not pictures.has(picture):",
    '		pictures[picture] = load("res://" + picture + ".svg")',
    "	draw_texture_rect(pictures[picture], Rect2(cell * CELL, Vector2.ONE * CELL), false, color)",
    from("5-s1") && [
      "",
      "func bar(monster: Dictionary):",
      "	var part: float = float(monster.health) / Run.KINDS[monster.kind].health",
      "	draw_rect(Rect2(monster.cell * CELL + Vector2i(3, 0), Vector2(26 * part, 4)), Color.RED)",
    ],
    fog && [
      "",
      "func shade(cell: Vector2i) -> Color:",
      "	if run.lit.has(cell):",
      "		return Color.WHITE",
      ...(done("7-s2")
        ? ["	if run.known.has(cell):", "		return Color(0.4, 0.4, 0.6)"]
        : []),
      "	return Color.BLACK",
    ],
  );

  // ---------- main.gd ----------
  const daily = from("8-s1");
  const text = from("4-s1")
    ? from("8-s1")
      ? '	$Screen/Text.text = "Dungeon %d   Depth %d   Hearts %d/%d   Sword %d   Coins %d   " % [number, run.depth, run.health, run.most, run.strength, run.coins]'
      : '	$Screen/Text.text = "Dungeon %d   Depth %d   Hearts %d/%d   Sword %d   Coins %d   " % [number, run.depth, run.health, run.most, run.strength, run.coins]'
    : from("3-s2")
      ? '	$Screen/Text.text = "Dungeon %d   Depth %d" % [number, run.depth]'
      : from("3-s1")
        ? '	$Screen/Text.text = "Dungeon %d   Reached %d of %d cells" % [number, $Map.wave.size(), run.dungeon.ground.size()]'
        : `	$Screen/Text.text = "Dungeon %d   Rooms %d" % [number, ${from("2-s2") ? "run." : ""}dungeon.rooms.size()]`;
  const main = all(
    "extends Node2D",
    `# Keys: ${[
      from("2-s2") && "the arrows walk",
      "R builds the same number again",
      "N takes the next number",
      from("3-s1") && "W shows the wave",
      (task === "4-s1" || task === "4-s2") && "T tests 1000 dungeons",
      daily && "D takes the dungeon of this day",
      last && "B lets a program play 100 runs",
    ]
      .filter(Boolean)
      .join(", ")}.`,
    "",
    daily && 'const FILE := "user://best.json"',
    from("2-s2") ? "var run: Run" : "var dungeon: Dungeon",
    "var number := 7",
    "",
    "func _ready():",
    gift && "	for button in $Screen/Choice.get_children():",
    gift && "		button.pressed.connect(func(): choose(button.text))",
    "	start()",
    "",
    "func start():",
    ...(from("2-s2")
      ? [
          "	run = Run.new()",
          "	run.begin(number)",
          "	$Map.run = run",
          from("3-s1") && "	$Map.wave = {}",
        ]
      : [
          "	dungeon = Dungeon.new()",
          "	dungeon.build(number)",
          "	$Map.dungeon = dungeon",
        ]),
    "	refresh()",
    "",
    "func refresh():",
    text,
    from("4-s1") && "	$Screen/Text.text += run.news",
    from("5-s1") && "	if run.over:",
    from("5-s1") &&
      (last
        ? '		$Screen/End.text = "You found the crown!" if run.won else "You died on depth %d. Press R." % run.depth'
        : '		$Screen/End.text = "You died on depth %d. Press R." % run.depth'),
    from("5-s1") && "	$Screen/End.visible = run.over",
    done("8-s1") && "	if run.over:",
    done("8-s1") && "		save_best()",
    gift && "	$Screen/Choice.visible = not run.gifts.is_empty()",
    gift && "	for i in run.gifts.size():",
    gift && "		$Screen/Choice.get_child(i).text = run.gifts[i]",
    "	$Map.queue_redraw()",
    gift && ["", "func choose(gift: String):", "	run.take(gift)", "	refresh()"],
    "",
    "func _unhandled_key_input(event):",
    "	if not event.pressed:",
    "		return",
    "	match event.keycode:",
    from("2-s2") && [
      "		KEY_RIGHT:",
      "			run.step(Vector2i.RIGHT)",
      "		KEY_LEFT:",
      "			run.step(Vector2i.LEFT)",
      "		KEY_DOWN:",
      "			run.step(Vector2i.DOWN)",
      "		KEY_UP:",
      "			run.step(Vector2i.UP)",
    ],
    from("3-s1") && [
      "		KEY_W:",
      "			$Map.wave = {} if $Map.wave else run.dungeon.distances(run.cell)",
    ],
    "		KEY_R:",
    "			start()",
    "		KEY_N:",
    "			number += 1",
    "			start()",
    done("8-s1") && [
      "		KEY_D:",
      "			number = Time.get_date_string_from_system().hash() % 10000",
      "			start()",
    ],
    (task === "4-s1" || task === "4-s2") && [
      "		KEY_T:",
      task === "4-s1" ? "			count_loot()" : "			count_help()",
    ],
    last && ["		KEY_B:", "			Bot.new().play(100)"],
    "	refresh()",
    task === "4-s1" && [
      "",
      "## Counts what lies in 1000 dungeons.",
      "func count_loot():",
      "	var sums := {}",
      "	for i in 1000:",
      "		var one := Dungeon.new()",
      "		one.build(i)",
      "		for thing in one.things.values():",
      "			sums[thing] = sums.get(thing, 0) + 1",
      "	print(sums)",
    ],
    task === "4-s2" && [
      "",
      "## Counts the dungeons that have no potion.",
      "func count_help():",
      "	var without := 0",
      "	for i in 1000:",
      "		var one := Dungeon.new()",
      "		one.build(i)",
      '		if not "potion" in one.things.values():',
      "			without += 1",
      '	print("Without a potion: %d of 1000" % without)',
    ],
    done("8-s1") && [
      "",
      "func save_best():",
      "	var best := {}",
      "	if FileAccess.file_exists(FILE):",
      "		best = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
      "	var before := int(best.get(str(number), 0))",
      "	best[str(number)] = maxi(before, run.depth)",
      "	FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify(best))",
      '	$Screen/End.text += "\\nBest of dungeon %d: depth %d" % [number, best[str(number)]]',
    ],
  );

  // ---------- The scene ----------
  const words = (name, x, y, w, h, size, extra = "") =>
    node(
      name,
      "Label",
      `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + w}.0\noffset_bottom = ${y + h}.0\ntheme_override_colors/font_color = Color(1, 1, 1, 1)\ntheme_override_colors/font_outline_color = Color(0.1, 0.1, 0.16, 1)\ntheme_override_constants/outline_size = 10\ntheme_override_font_sizes/font_size = ${size}${extra}`,
      "Screen",
    );
  const button = (n) =>
    node(
      "Gift" + n,
      "Button",
      `custom_minimum_size = Vector2(300, 60)\nfocus_mode = 0\ntheme_override_styles/normal = SubResource("plate")\ntheme_override_styles/hover = SubResource("bright")\ntheme_override_styles/pressed = SubResource("bright")\ntheme_override_font_sizes/font_size = 26\ntext = "Gift"`,
      "Screen/Choice",
    );
  const scene = game.sceneWith({})(
    [
      node("Back", "CanvasLayer", "layer = -10"),
      node(
        "Black",
        "ColorRect",
        "offset_right = 960.0\noffset_bottom = 540.0\nmouse_filter = 2\ncolor = Color(0.05, 0.04, 0.08, 1)",
        "Back",
      ),
      node("Map", "Node2D", `${at(0, 28)}\n${uses("map")}`),
      node("Screen", "CanvasLayer"),
      words("Text", 12, 0, 940, 28, 19),
      ...(from("5-s1")
        ? [
            words(
              "End",
              130,
              200,
              700,
              120,
              38,
              "\nvisible = false\nhorizontal_alignment = 1",
            ),
          ]
        : []),
      ...(gift
        ? [
            node(
              "Choice",
              "HBoxContainer",
              "visible = false\noffset_left = 170.0\noffset_top = 230.0\noffset_right = 790.0\noffset_bottom = 290.0\ntheme_override_constants/separation = 20",
              "Screen",
            ),
            button(1),
            button(2),
          ]
        : []),
    ],
    gift
      ? [
          '[sub_resource type="StyleBoxFlat" id="plate"]\nbg_color = Color(0.2, 0.3, 0.5, 1)\nborder_width_left = 3\nborder_width_top = 3\nborder_width_right = 3\nborder_width_bottom = 3\nborder_color = Color(0.65, 0.75, 0.95, 1)\ncorner_radius_top_left = 8\ncorner_radius_top_right = 8\ncorner_radius_bottom_right = 8\ncorner_radius_bottom_left = 8',
          '[sub_resource type="StyleBoxFlat" id="bright"]\nbg_color = Color(0.3, 0.45, 0.72, 1)\nborder_width_left = 3\nborder_width_top = 3\nborder_width_right = 3\nborder_width_bottom = 3\nborder_color = Color(0.65, 0.75, 0.95, 1)\ncorner_radius_top_left = 8\ncorner_radius_top_right = 8\ncorner_radius_bottom_right = 8\ncorner_radius_bottom_left = 8',
        ]
      : [],
    `[node name="Main" type="Node2D"]\n${uses("main")}`,
  );
  return {
    "main.tscn": scene,
    "main.gd": main,
    "map.gd": map,
    "dungeon.gd": dungeon,
    ...(from("2-s2") ? { "run.gd": run } : {}),
    ...(last ? { "bot.gd": bot } : {}),
  };
}
/** Plays without a picture: hits what is near, drinks when it is hurt, and then goes down. */
const bot = `class_name Bot
extends RefCounted
# Plays many runs in a few seconds, and tells how many it won.

var goal := Vector2i.ZERO
var way := {}

func play(runs: int):
	var won := 0
	var ends := {}
	for i in runs:
		var run := Run.new()
		run.begin(1000 + i)
		way = {}
		for turn in 2000:
			if run.over:
				break
			if run.gifts:
				run.take(run.gifts[0])
				way = {}
			else:
				run.step(best_step(run))
		if run.won:
			won += 1
		else:
			ends[run.depth] = ends.get(run.depth, 0) + 1
	print("Won %d of %d. Died on depth: %s" % [won, runs, ends])

func best_step(run: Run) -> Vector2i:
	for monster in run.dungeon.monsters:
		if (monster.cell - run.cell).length_squared() == 1:
			return monster.cell - run.cell
	if way.is_empty() or run.cell == goal:
		find_goal(run)
	for side in Dungeon.SIDES:
		if way.get(run.cell + side, 999) < way[run.cell]:
			return side
	return Vector2i.ZERO

## The nearest thing, and when nothing is left, the stairs.
func find_goal(run: Run):
	goal = run.dungeon.stairs
	var far := run.dungeon.distances(run.cell)
	var best := 99
	for cell in run.dungeon.things:
		var use: bool = run.dungeon.things[cell] != "potion" or run.health < run.most - 2
		if use and far[cell] < best:
			best = far[cell]
			goal = cell
	way = run.dungeon.distances(goal)
`;
export { TASKS };
export const projects = Object.fromEntries(
  TASKS.map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
/** All files of a task, with the pictures that map.gd loads by their name. */
export function filesOf(task, when = "start") {
  const t = TASKS.indexOf(task);
  const since = { hero: 3, stairs: 5, coin: 6, potion: 6, sword: 6, rat: 8 };
  Object.assign(since, { bat: 10, ogre: 10, crown: 15, floor: 0, wall: 0 });
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(
        ([file]) => since[file.slice(0, -4)] <= t,
      ),
    ),
    ...projects[task][when],
  };
}
export const renderer = () => "gl_compatibility";
