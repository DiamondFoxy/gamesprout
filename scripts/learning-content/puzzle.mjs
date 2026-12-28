// The projects of the course Puzzle Game Design: boxes, plates with doors, and ice on a grid.
// rules.gd knows the rules, levels.gd has the levels as letters, solver.gd finds the shortest
// way, map.gd draws, and main.gd listens to the keys. The lessons, the videos and the
// downloads all use these files.
import * as fight from "./hitboxes.mjs";
import * as game from "./first-game.mjs";
import * as rogue from "./roguelike.mjs";

const { at, node, svg, uses } = fight;
const edge =
  'stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const pic = (body) => svg(64, 64, body);
export const pictures = {
  "floor.svg": pic(
    `<path d="M0 0h64v64H0z" fill="#dfe5ec"/><path d="M1 1h62v62H1z" fill="#eef2f6"/>`,
  ),
  "wall.svg": pic(
    `<path d="M0 0h64v64H0z" fill="#44506a"/><path d="M3 3h27v17H3zM34 3h27v17H34zM3 45h27v16H3zM34 45h27v16H34zM3 24h11v17H3zM18 24h28v17H18zM50 24h11v17H50z" fill="#5b6987"/>`,
  ),
  "hero.svg": rogue.pictures["hero.svg"],
  "box.svg": pic(
    `<path d="M5 5h54v54H5z" fill="#c98a4a" stroke="#6b421a" stroke-width="4" stroke-linejoin="round"/><path d="M14 14h36v36H14z" fill="#dba463" stroke="#6b421a" ${edge}/><path d="M14 14l36 36M50 14L14 50" stroke="#6b421a" stroke-width="4"/>`,
  ),
  "goal.svg": pic(
    `<circle cx="32" cy="32" r="19" fill="none" stroke="#3fa65a" stroke-width="7"/><circle cx="32" cy="32" r="6" fill="#3fa65a"/>`,
  ),
  "plate.svg": pic(
    `<path d="M10 10h44v44H10z" fill="#ffd54a" stroke="#9a7410" stroke-width="4" stroke-linejoin="round"/><path d="M20 20h24v24H20z" fill="#e8b923"/>`,
  ),
  "door.svg": pic(
    `<path d="M4 4h56v56H4z" fill="#a4552f" stroke="#5a2a12" stroke-width="4"/><path d="M22 6v52M42 6v52" stroke="#5a2a12" stroke-width="3"/><circle cx="50" cy="33" r="4" fill="#ffd54a"/>`,
  ),
  "open.svg": pic(
    `<path d="M2 2h8v60H2zM54 2h8v60h-8z" fill="#a4552f" stroke="#5a2a12" stroke-width="3"/>`,
  ),
  "ice.svg": pic(
    `<path d="M0 0h64v64H0z" fill="#a9ddf5"/><path d="M10 26L28 8M20 40L50 10M36 56l20-20" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  ),
};

// ---------- Levels ----------
const map = (...rows) => rows.join("\n");
export const LEVELS = {
  one: map("########", "#H.B..o#", "########"),
  around: map(
    ...["#######", "#..o..#", "#.....#", "#..B..#", "#.....#", "#H....#"],
    "#######",
  ),
  corner: map(
    ...["########", "#o.....#", "#.##...#", "#....B.#", "#H.....#"],
    "########",
  ),
  two: map(
    "########",
    "#..o...#",
    "#.B.#..#",
    "#...#B.#",
    "#H..o..#",
    "########",
  ),
  door: map(
    ...["##########", "#....#...#", "#HB.P#...#", "#....D.B.#"],
    ...["#....#..o#", "##########"],
  ),
  loan: map(
    ...["##########", "#...#....#", "#.B.D..o.#", "#..P#.B..#"],
    ...["#H..#....#", "##########"],
  ),
  slide: map("##########", "#H.B~~~o.#", "##########"),
  gate: map(
    ...["#########", "###.H..##", "#.#.....#", "#oD..#B.#", "#.#.B.P.#"],
    "#########",
  ),
  // Ice makes this one longer: without it, 13 steps are enough.
  ice: map(
    ...["#########", "#...#o.##", "#....~#~#", "##.B.~~~#"],
    ...["#..#.~~~#", "#...#H..#", "#########"],
  ),
  both: map(
    ...["########", "##.....#", "#...#.o#", "#.#B...#", "#H...Bo#"],
    ...["##...#.#", "########"],
  ),
};
/** Levels that learners change in their tasks. */
const first = {
  // A room that says nothing about its rule.
  mess: map(
    ...["##########", "#........#", "#.B..#.B.#", "#....H...#"],
    ...["#.o..#.o.#", "#..B...o.#", "##########"],
  ),
  // The door is needed at once, together with two boxes.
  hasty: LEVELS.gate,
  // One wall is missing, and there is a short way that nobody planned.
  hole: LEVELS.gate.replace("#oD..#B.#", "#oD...B.#"),
};
const BAD = "one both slide gate around ice door corner two loan".split(" ");
const GOOD = "one around corner two door loan slide ice gate both".split(" ");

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
  const doors = from("3-s2");
  const ice = from("4-s2");
  const solver = from("5-s1");

  // ---------- rules.gd ----------
  const rules = all(
    "class_name Rules",
    "extends RefCounted",
    `# H hero  B box  o goal  # wall  . floor${doors ? "  P plate  D door" : ""}${ice ? "  ~ ice" : ""}`,
    "",
    "var walls := {}",
    "var goals := {}",
    doors && "var plates := {}",
    doors && "var doors := {}",
    ice && "var ice := {}",
    "var hero := Vector2i.ZERO",
    "var boxes: Array[Vector2i] = []",
    "var steps := 0",
    done("2-s1") && "var past := []",
    "",
    "func read(level: String):",
    '	var rows := level.strip_edges().split("\\n")',
    "	for y in rows.size():",
    "		for x in rows[y].length():",
    "			put(rows[y][x], Vector2i(x, y))",
    "",
    "func put(letter: String, cell: Vector2i):",
    "	match letter:",
    '		"#":',
    "			walls[cell] = true",
    '		"o":',
    "			goals[cell] = true",
    '		"B":',
    "			boxes.append(cell)",
    '		"H":',
    "			hero = cell",
    doors && ['		"P":', "			plates[cell] = true"],
    doors && ['		"D":', "			doors[cell] = true"],
    ice && ['		"~":', "			ice[cell] = true"],
    "",
    "## One move of the player.",
    "func move(side: Vector2i):",
    ...(done("2-s1")
      ? [
          "	var before := [hero, boxes.duplicate()]",
          "	if step(side):",
          "		past.append(before)",
          "		steps += 1",
          "",
          "func undo():",
          "	if past.is_empty():",
          "		return",
          "	var before = past.pop_back()",
          "	hero = before[0]",
          "	boxes = before[1]",
          "	steps -= 1",
        ]
      : ["	if step(side):", "		steps += 1"]),
    "",
    "## Goes there if it is possible, and tells whether it was.",
    "func step(side: Vector2i) -> bool:",
    "	var next := hero + side",
    "	if is_closed(next):",
    "		return false",
    done("1-s1")
      ? ["	if next in boxes and not push(next, side):", "		return false"]
      : ["	if next in boxes:", "		return false"],
    "	hero = next",
    "	return true",
    "",
    done("1-s1") && [
      "func push(box: Vector2i, side: Vector2i) -> bool:",
      "	var target := box + side",
      "	if is_closed(target) or target in boxes:",
      "		return false",
      done("4-s2") && [
        "	while ice.has(target) and not is_closed(target + side) and not target + side in boxes:",
        "		target += side",
      ],
      "	boxes[boxes.find(box)] = target",
      "	return true",
      "",
    ],
    "func is_closed(cell: Vector2i) -> bool:",
    done("3-s2")
      ? [
          "	if doors.has(cell) and not is_open():",
          "		return true",
          "	return walls.has(cell)",
          "",
          "## The doors are open while something lies on every plate.",
          "func is_open() -> bool:",
          "	for plate in plates:",
          "		if plate != hero and not plate in boxes:",
          "			return false",
          "	return true",
        ]
      : [
          "	return walls.has(cell)",
          doors && ["", "func is_open() -> bool:", "	return true"],
        ],
    "",
    "func is_solved() -> bool:",
    done("1-s2")
      ? [
          "	for goal in goals:",
          "		if not goal in boxes:",
          "			return false",
          "	return true",
        ]
      : ["	return false"],
    from("2-s2") && [
      "",
      "## A box in a corner can never be moved again.",
      `func is_stuck(${done("2-s2") ? "" : "_"}box: Vector2i) -> bool:`,
      done("2-s2")
        ? [
            "	if goals.has(box):",
            "		return false",
            "	var side := walls.has(box + Vector2i.LEFT) or walls.has(box + Vector2i.RIGHT)",
            "	var above := walls.has(box + Vector2i.UP) or walls.has(box + Vector2i.DOWN)",
            "	return side and above",
          ]
        : ["	return false"],
    ],
    solver && [
      "",
      "## Everything that can change. Boxes are sorted, because it does not matter which is which.",
      "func state() -> Array:",
      "	var sorted := boxes.duplicate()",
      "	sorted.sort()",
      "	return [hero, sorted]",
      "",
      "func load_state(saved: Array):",
      "	hero = saved[0]",
      "	boxes = saved[1].duplicate()",
    ],
  );

  // ---------- levels.gd ----------
  const text = (level) => ['"""', ...level.split("\n"), '"""'];
  const named = (name, level) => {
    const [a, ...rest] = text(level);
    return [`	"${name}": ${a}`, ...rest.slice(0, -1), rest.at(-1) + ","];
  };
  const chosen = {
    "1-s1": { around: LEVELS.around, two: LEVELS.two },
    "1-s2": { one: LEVELS.one, around: LEVELS.around, two: LEVELS.two },
    "2-s1": { corner: LEVELS.corner, two: LEVELS.two },
    "2-s2": { corner: LEVELS.corner, two: LEVELS.two },
    "3-s1": end
      ? { one: LEVELS.one, around: LEVELS.around, corner: LEVELS.corner }
      : { mess: first.mess },
    "3-s2": { door: LEVELS.door },
    "4-s1": end
      ? { door: LEVELS.door, loan: LEVELS.loan, gate: LEVELS.gate }
      : { gate: first.hasty },
    "4-s2": { slide: LEVELS.slide, ice: LEVELS.ice },
    "5-s1": { corner: LEVELS.corner, two: LEVELS.two, ice: LEVELS.ice },
    "5-s2": { gate: end ? LEVELS.gate : first.hole },
  }[task];
  const order = done("6-s2") ? GOOD : BAD;
  const levels = all(
    "class_name Levels",
    chosen ? "# The levels, in the order in which they are played." : "",
    ...(chosen
      ? [
          "",
          "const ORDER := [" +
            Object.keys(chosen)
              .map((name) => `"${name}"`)
              .join(", ") +
            "]",
          "const ALL := {",
          Object.entries(chosen).map(([name, level]) => named(name, level)),
          "}",
        ]
      : [
          "const ORDER := [",
          `	${order
            .slice(0, 5)
            .map((name) => `"${name}", `)
            .join("")
            .trim()}`,
          `	${order
            .slice(5)
            .map((name) => `"${name}", `)
            .join("")
            .trim()}`,
          "]",
          "const ALL := {",
          Object.entries(LEVELS).map(([name, level]) => named(name, level)),
          "}",
        ]),
  );

  // ---------- solver.gd ----------
  const solving = all(
    "class_name Solver",
    "extends RefCounted",
    "# Tries every way at the same time, and finds the shortest one.",
    "",
    "const SIDES: Array[Vector2i] = [Vector2i.RIGHT, Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP]",
    "var looked := 0",
    "",
    "## Gives the steps to the end, or an empty list when there is no way.",
    done("5-s1")
      ? [
          "func solve(rules: Rules) -> Array:",
          "	var here := rules.state()",
          "	var came := {here: null}",
          "	var queue := [here]",
          "	var found := []",
          "	looked = 0",
          "	while looked < queue.size() and found.is_empty():",
          "		var now: Array = queue[looked]",
          "		looked += 1",
          "		for side in SIDES:",
          "			rules.load_state(now)",
          "			var next := rules.state()",
          "			if rules.step(side):",
          "				next = rules.state()",
          "			if came.has(next):",
          "				continue",
          "			came[next] = [now, side]",
          "			queue.append(next)",
          "			if rules.is_solved():",
          "				found = way_to(next, came)",
          "				break",
          "	rules.load_state(here)",
          "	return found",
        ]
      : ["func solve(_rules: Rules) -> Array:", "	return []"],
    "",
    "## Goes back from the end to the start, and collects the steps.",
    "func way_to(state: Array, came: Dictionary) -> Array:",
    "	var way := []",
    "	while came[state]:",
    "		way.push_front(came[state][1])",
    "		state = came[state][0]",
    "	return way",
  );

  // ---------- maker.gd ----------
  const maker = all(
    "class_name Maker",
    "extends RefCounted",
    "# Draws rooms by chance, and keeps the one with the longest solution.",
    "",
    "const WIDE := 8",
    "const HIGH := 7",
    "var steps := 0",
    "",
    "func best_of(tries: int) -> String:",
    done("8-s2")
      ? [
          '	var best := ""',
          "	steps = 0",
          "	for i in tries:",
          "		var level := any_room()",
          "		var rules := Rules.new()",
          "		rules.read(level)",
          "		var way := Solver.new().solve(rules)",
          "		if way.size() > steps:",
          "			steps = way.size()",
          "			best = level",
          "	return best",
        ]
      : ['	return any_room() if tries else ""'],
    "",
    "## Walls around, five walls inside, one hero, two boxes and two goals.",
    "func any_room() -> String:",
    "	var cells := []",
    "	for y in range(1, HIGH - 1):",
    "		for x in range(1, WIDE - 1):",
    "			cells.append(Vector2i(x, y))",
    "	cells.shuffle()",
    "	var things := {}",
    '	for letter in "#####HBBoo":',
    "		things[cells.pop_back()] = letter",
    '	var level := ""',
    "	for y in HIGH:",
    "		for x in WIDE:",
    "			var edge := x == 0 or y == 0 or x == WIDE - 1 or y == HIGH - 1",
    '			level += "#" if edge else things.get(Vector2i(x, y), ".")',
    '		level += "\\n"',
    "	return level",
  );

  // ---------- map.gd ----------
  const hint = from("7-s1");
  const drawing = all(
    "extends Node2D",
    "# Draws the level. You do not have to change this file.",
    "",
    "var rules: Rules",
    "var pictures := {}",
    "var cell_size := 64.0",
    hint && "var marked: Variant = null",
    hint && "var arrow := Vector2i.ZERO",
    "",
    "func _draw():",
    "	var size := Vector2i.ZERO",
    "	for wall in rules.walls:",
    "		size = size.max(wall + Vector2i.ONE)",
    "	cell_size = minf(72.0, minf(920.0 / size.x, 470.0 / size.y))",
    "	position = Vector2(480, 290) - Vector2(size) * cell_size / 2.0",
    "	for x in size.x:",
    "		for y in size.y:",
    "			var cell := Vector2i(x, y)",
    '			tile("wall" if rules.walls.has(cell) else "floor", cell)',
    ice && ["	for cell in rules.ice:", '		tile("ice", cell)'],
    doors && ["	for cell in rules.plates:", '		tile("plate", cell)'],
    doors && [
      "	for cell in rules.doors:",
      '		tile("open" if rules.is_open() else "door", cell)',
    ],
    "	for cell in rules.goals:",
    '		tile("goal", cell)',
    "	for box in rules.boxes:",
    from("2-s2")
      ? [
          "		var color := Color(0.6, 1, 0.6) if rules.goals.has(box) else Color.WHITE",
          "		if rules.is_stuck(box):",
          "			color = Color(1, 0.35, 0.35)",
          '		tile("box", box, color)',
        ]
      : [
          '		tile("box", box, Color(0.6, 1, 0.6) if rules.goals.has(box) else Color.WHITE)',
        ],
    '	tile("hero", rules.hero)',
    hint && [
      "	if marked != null:",
      "		draw_rect(Rect2(Vector2(marked) * cell_size, Vector2.ONE * cell_size), Color.ORANGE_RED, false, 7.0)",
      "	if arrow != Vector2i.ZERO:",
      "		var from := (Vector2(marked) + Vector2(0.5, 0.5)) * cell_size",
      "		var to := from + Vector2(arrow) * cell_size * 1.1",
      "		draw_line(from, to, Color.ORANGE_RED, 12.0)",
      "		var wing := Vector2(arrow) * 26.0",
      "		draw_colored_polygon([to + wing, to + wing.orthogonal(), to - wing.orthogonal()], Color.ORANGE_RED)",
    ],
    "",
    "func tile(picture: String, cell: Vector2i, color := Color.WHITE):",
    "	if not pictures.has(picture):",
    '		pictures[picture] = load("res://" + picture + ".svg")',
    "	draw_texture_rect(pictures[picture], Rect2(cell * cell_size, Vector2.ONE * cell_size), false, color)",
  );

  // ---------- main.gd ----------
  const table = from("6-s1");
  const stars = from("8-s1");
  const main = all(
    "extends Node2D",
    `# Keys: ${[
      "the arrows walk",
      "R begins again",
      "N is the next level",
      from("2-s1") && "Z takes a step back",
      solver && "S shows the shortest way",
      table && "T measures all levels",
      hint && "H gives a hint",
      from("8-s2") && "M makes a new level",
    ]
      .filter(Boolean)
      .join(", ")}.`,
    "",
    hint && "const WAIT := 10.0",
    stars && 'const FILE := "user://stars.json"',
    "var rules: Rules",
    "var number := 0",
    hint && "var seconds := 0.0",
    hint && "var hints := 0",
    stars && "var least := 0",
    from("8-s2") && 'var made := ""',
    "",
    "func _ready():",
    "	start()",
    "",
    "func start():",
    "	rules = Rules.new()",
    from("8-s2")
      ? "	rules.read(made if made else Levels.ALL[Levels.ORDER[number]])"
      : "	rules.read(Levels.ALL[Levels.ORDER[number]])",
    "	$Map.rules = rules",
    hint && "	forget_hint()",
    stars && "	least = Solver.new().solve(rules).size()",
    "	refresh()",
    "",
    "func refresh():",
    '	$Screen/Text.text = "Level %d of %d   Steps %d" % [number + 1, Levels.ORDER.size(), rules.steps]',
    hint && '	$Screen/Text.text += "   Hints %d" % hints',
    from("8-s2") && "	if made:",
    from("8-s2") &&
      '		$Screen/Text.text = "Made by the program   Steps %d of %d" % [rules.steps, least]',
    '	$Screen/News.text = "Solved in %d steps! Press N." % rules.steps if rules.is_solved() else ""',
    done("8-s1") && [
      "	if rules.is_solved():",
      '		$Screen/News.text += "  %d of 3 stars" % save_stars()',
    ],
    "	$Map.queue_redraw()",
    "",
    "func _unhandled_key_input(event):",
    "	if not event.pressed:",
    "		return",
    "	match event.keycode:",
    "		KEY_RIGHT:",
    "			walk(Vector2i.RIGHT)",
    "		KEY_LEFT:",
    "			walk(Vector2i.LEFT)",
    "		KEY_DOWN:",
    "			walk(Vector2i.DOWN)",
    "		KEY_UP:",
    "			walk(Vector2i.UP)",
    "		KEY_R:",
    "			start()",
    "		KEY_N:",
    from("8-s2") && '			made = ""',
    "			number = (number + 1) % Levels.ORDER.size()",
    hint && "			hints = 0",
    "			start()",
    done("2-s1") && [
      "		KEY_Z:",
      "			rules.undo()",
      hint && "			forget_hint()",
      "			refresh()",
    ],
    solver && ["		KEY_S:", "			show_way()"],
    done("6-s1") && ["		KEY_T:", "			measure()"],
    hint && ["		KEY_H:", "			hint()"],
    from("8-s2") && ["		KEY_M:", "			made = Maker.new().best_of(200)", "			start()"],
    "",
    "func walk(side: Vector2i):",
    "	if rules.is_solved():",
    "		return",
    "	rules.move(side)",
    hint && "	forget_hint()",
    "	refresh()",
    solver && [
      "",
      "## Lets the program play the rest of the level.",
      "func show_way():",
      "	var solver := Solver.new()",
      "	var way := solver.solve(rules)",
      '	print("%d steps, %d places looked at" % [way.size(), solver.looked])',
      "	for side in way:",
      "		await get_tree().create_timer(0.12).timeout",
      "		walk(side)",
    ],
    done("6-s1") && [
      "",
      "func measure():",
      "	for level in Levels.ORDER:",
      "		var one := Rules.new()",
      "		one.read(Levels.ALL[level])",
      "		var solver := Solver.new()",
      "		var way := solver.solve(one)",
      '		print("%s: %d steps, %d places" % [level, way.size(), solver.looked])',
    ],
    hint && [
      "",
      "func forget_hint():",
      "	seconds = 0.0",
      "	$Map.marked = null",
      "	$Map.arrow = Vector2i.ZERO",
      "",
      done("7-s1")
        ? [
            "func _process(delta):",
            "	seconds += delta",
            "	if seconds > WAIT and rules.steps > 0 and not rules.is_solved():",
            '		$Screen/News.text = "Press H for a hint."',
            "",
          ]
        : [],
      done("7-s1")
        ? [
            "func hint():",
            "	var way := Solver.new().solve(rules)",
            "	if way.is_empty():",
            '		$Screen/News.text = "There is no way any more. Press Z."',
            "		return",
            "	hints += 1",
            done("7-s2") && "	var second: bool = $Map.marked != null",
            "	var here := rules.state()",
            "	for side in way:",
            "		var before := rules.boxes.duplicate()",
            "		rules.step(side)",
            "		if rules.boxes != before:",
            "			# The hero stands now where the box was.",
            "			$Map.marked = rules.hero",
            done("7-s2") && "			if second:",
            done("7-s2") && "				$Map.arrow = side",
            "			break",
            "	rules.load_state(here)",
            "	refresh()",
          ]
        : ["func hint():", "	pass"],
    ],
    done("8-s1") && [
      "",
      "func save_stars() -> int:",
      "	var stars := 1",
      "	if rules.steps <= least:",
      "		stars = 3",
      "	elif rules.steps <= least * 1.5:",
      "		stars = 2",
      "	var all := {}",
      "	if FileAccess.file_exists(FILE):",
      "		all = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
      "	var level: String = Levels.ORDER[number]",
      "	all[level] = maxi(stars, int(all.get(level, 0)))",
      "	FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify(all))",
      "	return stars",
    ],
  );

  const words = (name, y, size, more = "") =>
    node(
      name,
      "Label",
      `offset_left = 20.0\noffset_top = ${y}.0\noffset_right = 940.0\noffset_bottom = ${y + 40}.0\ntheme_override_colors/font_color = Color(0.13, 0.17, 0.25, 1)\ntheme_override_colors/font_outline_color = Color(1, 1, 1, 1)\ntheme_override_constants/outline_size = 10\ntheme_override_font_sizes/font_size = ${size}${more}`,
      "Screen",
    );
  return {
    "main.tscn": game.sceneWith({})(
      [
        node("Back", "CanvasLayer", "layer = -10"),
        node(
          "Color",
          "ColorRect",
          "offset_right = 960.0\noffset_bottom = 540.0\nmouse_filter = 2\ncolor = Color(0.78, 0.84, 0.9, 1)",
          "Back",
        ),
        node("Map", "Node2D", `${at(0, 40)}\n${uses("map")}`),
        node("Screen", "CanvasLayer"),
        words("Text", 6, 24),
        words("News", 484, 34, "\nhorizontal_alignment = 1"),
      ],
      [],
      `[node name="Main" type="Node2D"]\n${uses("main")}`,
    ),
    "main.gd": main,
    "map.gd": drawing,
    "rules.gd": rules,
    "levels.gd": levels,
    ...(solver ? { "solver.gd": solving } : {}),
    ...(from("8-s2") ? { "maker.gd": maker } : {}),
  };
}
export { TASKS, GOOD, BAD };
export const projects = Object.fromEntries(
  TASKS.map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
/** All files of a task, with the pictures that map.gd loads by their name. */
export function filesOf(task, when = "start") {
  const t = TASKS.indexOf(task);
  const since = { plate: 5, door: 5, open: 5, ice: 7 };
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(
        ([file]) => (since[file.slice(0, -4)] ?? 0) <= t,
      ),
    ),
    ...projects[task][when],
  };
}
export const renderer = () => "gl_compatibility";
