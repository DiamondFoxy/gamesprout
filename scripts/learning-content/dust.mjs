// The projects of the course Survivor Game in Godot: Mia, a mouse, cleans an old attic. Hundreds of
// dust bunnies come from all sides, and her soap bubbles fly by themselves. Each task adds one part.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#2b2433" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
let seed = 12;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const fluff = (size, color, more = "") => {
  const m = size / 2;
  return svg(
    size,
    size,
    `<path d="M${Array.from({ length: 16 }, (_, n) => {
      const a = (n * Math.PI) / 8;
      const r = m * (n % 2 ? 0.72 : 0.94);
      return `${(m + Math.cos(a) * r).toFixed(1)} ${(m + Math.sin(a) * r).toFixed(1)}`;
    }).join(
      "L",
    )}z" fill="${color}" ${dark}/><circle cx="${m * 0.78}" cy="${m * 0.92}" r="${m * 0.13}" fill="#2b2433"/><circle cx="${m * 1.26}" cy="${m * 0.92}" r="${m * 0.13}" fill="#2b2433"/>${more}`,
  );
};
export const pictures = {
  "floor.svg": svg(
    480,
    480,
    `<rect width="480" height="480" fill="#9a7352"/>` +
      Array.from(
        { length: 8 },
        (_, n) =>
          `<path d="M0 ${n * 60}h480" stroke="#7f5c40" stroke-width="4"/><path d="M${((n * 170) % 480) + 20} ${n * 60}v60" stroke="#7f5c40" stroke-width="4"/>`,
      ).join("") +
      Array.from(
        { length: 24 },
        () =>
          `<circle cx="${(20 + chance() * 440) | 0}" cy="${(20 + chance() * 440) | 0}" r="${(2 + chance() * 3) | 0}" fill="#8a6547"/>`,
      ).join(""),
  ),
  "mia.svg": svg(
    54,
    60,
    `<circle cx="14" cy="14" r="11" fill="#d8ccd6" ${dark}/><circle cx="40" cy="14" r="11" fill="#d8ccd6" ${dark}/><circle cx="14" cy="14" r="5" fill="#f2b8c2"/><circle cx="40" cy="14" r="5" fill="#f2b8c2"/><path d="M12 56V40q15-10 30 0v16z" fill="#d6506a" ${dark}/><path d="M18 44h18v12H18z" fill="#fff" ${dark}/><ellipse cx="27" cy="28" rx="17" ry="15" fill="#d8ccd6" ${dark}/><circle cx="21" cy="26" r="2.6" fill="#2b2433"/><circle cx="33" cy="26" r="2.6" fill="#2b2433"/><path d="M25 33h4l-2 3z" fill="#d6506a" ${dark}/>`,
  ),
  "bunny.svg": fluff(40, "#b9b3c4"),
  "quick.svg": fluff(30, "#e0b46a"),
  "fat.svg": fluff(64, "#8fa3b8"),
  "king.svg": fluff(
    130,
    "#7d6a94",
    `<path d="M40 28l8-22 17 14 17-14 8 22z" fill="#f0c65a" ${dark}/>`,
  ),
  "bubble.svg": svg(
    24,
    24,
    `<circle cx="12" cy="12" r="10" fill="#bfe8f7" fill-opacity=".85" stroke="#fff" stroke-width="2"/><circle cx="8" cy="8" r="2.6" fill="#fff"/>`,
  ),
  "crumb.svg": svg(
    14,
    14,
    `<path d="M7 1l6 6-6 6-6-6z" fill="#7fe0a0" ${dark} stroke-width="2"/>`,
  ),
  "broom.svg": svg(
    30,
    64,
    `<path d="M15 4v34" stroke="#a8743f" stroke-width="6" stroke-linecap="round"/><path d="M6 38h18l4 22H2z" fill="#f0c65a" ${dark}/>`,
  ),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.17, 0.14, 0.2, 1)",
  "theme_override_constants/outline_size = 8",
];
const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
const round = (id, color, r = 8) =>
  `[sub_resource type="StyleBoxFlat" id="${id}"]\nbg_color = ${color}\n` +
  ["top_left", "top_right", "bottom_right", "bottom_left"]
    .map((corner) => `corner_radius_${corner} = ${r}`)
    .join("\n");
const own = {
  cloth: round("cloth", "Color(0.17, 0.14, 0.2, 0.93)", 16),
  empty: round("empty", "Color(0.17, 0.14, 0.2, 0.85)"),
  red: round("red", "Color(0.88, 0.32, 0.36, 1)"),
  green: round("green", "Color(0.5, 0.88, 0.63, 1)"),
};

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const swarm = from("1-s2");
  const bubbles = from("2-s1");
  const hits = from("2-s2");
  const hurt = from("3-s1");
  const crumbs = from("3-s2");
  const level = from("4-s1");
  const gifts = from("4-s2");
  const broom = from("5-s1");
  const ring = from("5-s2");
  const kinds = from("6-s1");
  const cells = from("6-s2");
  const king = from("7-s1");
  const feel = from("7-s2");
  const end = from("8-s1");
  const shop = from("8-s2");

  const mia = text(
    "extends Sprite2D",
    "# Mia walks. Everything else happens by itself.",
    "",
    "var speed := 190.0",
    hurt && ["var full := 100.0", "var health := 100.0"],
    "",
    "func _process(delta):",
    '	var way := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")',
    "	position += way * speed * delta",
    "	if way.x:",
    "		flip_h = way.x < 0",
    "	rotation = sin(Time.get_ticks_msec() / 70.0) * 0.08 if way else 0.0",
  );
  const dustKinds = text(
    "class_name Dust",
    "# The kinds of dust, and the minute from which on each of them comes.",
    "",
    "const KINDS := {",
    '	"bunny": {"from": 0.0, "health": 3.0, "speed": 62.0, "size": 20.0, "hurts": 8.0, "often": 6},',
    '	"quick": {"from": 0.5, "health": 2.0, "speed": 120.0, "size": 15.0, "hurts": 5.0, "often": 3},',
    '	"fat": {"from": 1.0, "health": 14.0, "speed": 40.0, "size": 32.0, "hurts": 16.0, "often": 2},',
    "}",
  );
  const swarmScript = text(
    "extends Node2D",
    "# All dust bunnies in one list. They need no physics, only distances.",
    "",
    crumbs && ["signal swept(place)", ""],
    "var all := [] # Each one is a dictionary",
    cells && "var cells := {} # Who is in which part of the attic",
    "",
    kinds
      ? "func add(kind: String, place: Vector2):"
      : "func add(place: Vector2):",
    "	var picture := Sprite2D.new()",
    kinds
      ? '	picture.texture = load("res://%s.svg" % kind)'
      : '	picture.texture = preload("res://bunny.svg")',
    "	picture.position = place",
    "	add_child(picture)",
    kinds
      ? [
          king
            ? '	var data: Dictionary = {"health": 260.0, "speed": 48.0, "size": 62.0, "hurts": 30.0} if kind == "king" else Dust.KINDS[kind]'
            : "	var data: Dictionary = Dust.KINDS[kind]",
          '	all.append({"place": place, "picture": picture, "health": data.health, "speed": data.speed, "size": data.size, "hurts": data.hurts' +
            (king ? ', "kind": kind' : "") +
            "})",
        ]
      : [
          '	all.append({"place": place, "picture": picture, "health": 3.0, "speed": 62.0, "size": 20.0' +
            (hurt ? ', "hurts": 8.0' : "") +
            "})",
        ],
    "",
    "func _process(delta):",
    '	var mia: Vector2 = $"../Mia".position',
    cells && "	sort_into_cells()",
    "	for one in all:",
    "		var way: Vector2 = one.place.direction_to(mia)",
    "		# Keep away from the neighbors, or they all become one.",
    cells ? "		for other in near(one.place):" : "		for other in all:",
    "			var gap: Vector2 = one.place - other.place",
    "			if other != one and gap.length_squared() < one.size * one.size:",
    "				way += gap.normalized() * 0.9",
    "		one.place += way.limit_length(1.0) * one.speed * delta",
    "		one.picture.position = one.place",
    "		one.picture.flip_h = way.x < 0",
    hits && [
      "",
      "func sweep(place: Vector2, radius: float, strength: float) -> int:",
      "	# Hits everybody in a circle, and tells how many there were.",
      "	var count := 0",
      cells
        ? "	for one in near(place, radius + 40.0):"
        : "	for one in all.duplicate():",
      "		if one.health > 0.0 and one.place.distance_to(place) < radius + one.size:",
      "			count += 1",
      "			one.health -= strength",
      feel && "			flash(one)",
      "			if one.health <= 0.0:",
      "				all.erase(one)",
      "				one.picture.queue_free()",
      crumbs && "				swept.emit(one.place)",
      king && ['				if one.kind == "king":', "					owner.king_is_gone()"],
      "	return count",
    ],
    bubbles && [
      "",
      "func nearest(place: Vector2):",
      "	var best = null",
      "	for one in all:",
      "		if best == null or one.place.distance_squared_to(place) < best.place.distance_squared_to(place):",
      "			best = one",
      "	return best",
    ],
    cells && [
      "",
      "func sort_into_cells():",
      "	cells.clear()",
      "	for one in all:",
      "		var cell := Vector2i((one.place / 80.0).floor())",
      "		if not cells.has(cell):",
      "			cells[cell] = []",
      "		cells[cell].append(one)",
      "",
      "func near(place: Vector2, radius := 40.0) -> Array:",
      "	# Only the cells around this place",
      "	var found := []",
      "	var first := Vector2i(((place - Vector2(radius, radius)) / 80.0).floor())",
      "	var last := Vector2i(((place + Vector2(radius, radius)) / 80.0).floor())",
      "	for y in range(first.y, last.y + 1):",
      "		for x in range(first.x, last.x + 1):",
      "			found.append_array(cells.get(Vector2i(x, y), []))",
      "	return found",
    ],
    feel && [
      "",
      "func flash(one: Dictionary):",
      "	one.picture.modulate = Color(2.5, 2.5, 2.5)",
      "	one.picture.scale = Vector2(1.2, 0.8)",
      "	var back: Tween = one.picture.create_tween().set_parallel()",
      '	back.tween_property(one.picture, "modulate", Color.WHITE, 0.15)',
      '	back.tween_property(one.picture, "scale", Vector2.ONE, 0.15)',
    ],
  );
  const weapons = text(
    "extends Node2D",
    "# What Mia throws" +
      (broom ? " and swings" : "") +
      ". It works by itself.",
    "",
    gifts
      ? ['var bubble := {"wait": 0.8, "strength": 2.0, "count": 1}']
      : ['var bubble := {"wait": 0.8, "strength": 2.0}'],
    broom && 'var broom := {"count": 0, "strength": 1.5, "far": 90.0}',
    ring && 'var splash := {"far": 0.0, "strength": 2.0, "wait": 2.5}',
    "",
    "var flying := []",
    "var timer := 0.0",
    broom && "var angle := 0.0",
    ring && "var splash_timer := 0.0",
    "",
    "func _process(delta):",
    "	timer -= delta",
    "	if timer <= 0.0:",
    "		timer = bubble.wait",
    "		throw()",
    "	for one in flying.duplicate():",
    "		one.picture.position += one.way * 420.0 * delta",
    "		one.time -= delta",
    hits
      ? '		if one.time < 0.0 or $"../Swarm".sweep(one.picture.position, 10.0, bubble.strength) > 0:'
      : "		if one.time < 0.0:",
    "			one.picture.queue_free()",
    "			flying.erase(one)",
    broom && "	swing(delta)",
    ring && [
      "	splash_timer -= delta",
      "	if splash.far > 0.0 and splash_timer <= 0.0:",
      "		splash_timer = splash.wait",
      "		make_splash()",
    ],
    "",
    "func throw():",
    '	var mia: Vector2 = $"../Mia".position',
    '	var target = $"../Swarm".nearest(mia)',
    "	if target == null or target.place.distance_to(mia) > 420.0:",
    "		return",
    gifts && [
      "	for i in bubble.count:",
      "		var turn: float = (i - (bubble.count - 1) / 2.0) * 0.22",
    ],
    ...(gifts
      ? [
          "		var picture := Sprite2D.new()",
          '		picture.texture = preload("res://bubble.svg")',
          "		picture.position = mia",
          "		add_child(picture)",
          '		flying.append({"picture": picture, "way": mia.direction_to(target.place).rotated(turn), "time": 1.2})',
        ]
      : [
          "	var picture := Sprite2D.new()",
          '	picture.texture = preload("res://bubble.svg")',
          "	picture.position = mia",
          "	add_child(picture)",
          '	flying.append({"picture": picture, "way": mia.direction_to(target.place), "time": 1.2})',
        ]),
    broom && [
      "",
      "func swing(delta):",
      "	angle += 3.0 * delta",
      "	while $Brooms.get_child_count() < broom.count:",
      "		var picture := Sprite2D.new()",
      '		picture.texture = preload("res://broom.svg")',
      "		$Brooms.add_child(picture)",
      "	for i in $Brooms.get_child_count():",
      "		var way := Vector2.from_angle(angle + TAU * i / broom.count)",
      "		var picture: Sprite2D = $Brooms.get_child(i)",
      '		picture.position = $"../Mia".position + way * broom.far',
      "		picture.rotation = way.angle() + PI",
      "		# Strength for each second, and not for each picture",
      '		$"../Swarm".sweep(picture.position, 22.0, broom.strength * 6.0 * delta)',
    ],
    ring && [
      "",
      "func make_splash():",
      '	var mia: Vector2 = $"../Mia".position',
      '	$"../Swarm".sweep(mia, splash.far, splash.strength)',
      "	var circle := Line2D.new()",
      "	circle.width = 6.0",
      "	circle.closed = true",
      "	circle.default_color = Color(0.75, 0.92, 1, 0.9)",
      "	for i in 40:",
      "		circle.add_point(Vector2.from_angle(TAU * i / 40) * splash.far)",
      "	circle.position = mia",
      "	circle.scale = Vector2(0.1, 0.1)",
      "	add_child(circle)",
      "	var grow := create_tween().set_parallel()",
      '	grow.tween_property(circle, "scale", Vector2.ONE, 0.3)',
      '	grow.tween_property(circle, "modulate:a", 0.0, 0.4)',
      "	grow.chain().tween_callback(circle.queue_free)",
    ],
  );
  const giftScript = text(
    "class_name Gifts",
    "# What Mia can choose. Each gift changes one number: who has it, its name, and what is added.",
    "",
    "const ALL := [",
    '	{"text": "More bubbles", "of": "bubble", "value": "count", "add": 1},',
    '	{"text": "Stronger soap", "of": "bubble", "value": "strength", "add": 1.0},',
    '	{"text": "Faster hands", "of": "bubble", "value": "wait", "times": 0.8},',
    '	{"text": "Quick feet", "of": "mia", "value": "speed", "add": 20.0},',
    '	{"text": "A piece of cheese", "of": "mia", "value": "health", "add": 40.0},',
    given("5-s1") &&
      '	{"text": "A flying broom", "of": "broom", "value": "count", "add": 1},',
    given("5-s2") &&
      '	{"text": "Soapy splash", "of": "splash", "value": "far", "add": 60.0},',
    "]",
  );
  const main = text(
    "extends Node2D",
    "# The attic: who comes" + (level ? ", and what Mia gets." : "."),
    "",
    shop && ['const FILE := "user://attic.json"', ""],
    swarm && "var time := 0.0",
    swarm && "var next := 0.0 # Seconds until somebody comes",
    crumbs && "var crumbs := []",
    (level || crumbs) && [
      "var points := 0",
      level && "var needed := 5",
      level && "var level := 1",
    ],
    hits && "var swept := 0",
    king && "var king_came := false",
    feel && "var shake := 0.0",
    shop && 'var saved := {"coins": 0, "health": 0, "soap": 0}',
    "",
    "func _ready():",
    !swarm && !crumbs && "	pass",
    crumbs ? "	$Swarm.swept.connect(drop_crumb)" : swarm && "	randomize()",
    end && "	$Screen/End/Again.pressed.connect(again)",
    shop && [
      '	$Screen/End/Health.pressed.connect(buy.bind("health"))',
      '	$Screen/End/Soap.pressed.connect(buy.bind("soap"))',
    ],
    shop && [
      "	if FileAccess.file_exists(FILE):",
      "		saved = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
      "	$Mia.full += saved.health * 20.0",
      "	$Mia.health = $Mia.full",
      "	$Weapons.bubble.strength += saved.soap * 0.5",
    ],
    "",
    "func _process(" + (swarm ? "delta" : "_delta") + "):",
    "	$Camera.position = $Mia.position",
    "	# The floor always lies below Mia, in steps of its own size.",
    "	$Floor.position = ($Mia.position / 480.0).floor() * 480.0 - Vector2(960, 960)",
    swarm && ["	time += delta", "	next -= delta", "	if next <= 0.0:", "		come()"],
    hurt && "	touch(delta)",
    crumbs && "	gather(delta)",
    feel && [
      "	shake = move_toward(shake, 0.0, 30.0 * delta)",
      "	$Camera.offset = Vector2(randf_range(-1, 1), randf_range(-1, 1)) * shake",
    ],
    hits && '	$Screen/Count.text = "Swept: %d" % swept',
    end && '	$Screen/Time.text = "%d:%02d" % [int(time / 60.0), int(time) % 60]',
    hurt && "	$Screen/Health.value = $Mia.health / $Mia.full",
    swarm && [
      "",
      "func come():",
      kinds
        ? "	# More and more: every second at first, and ten times a second after three minutes"
        : "	# More and more, the longer it lasts",
      kinds
        ? "	next = 1.0 / (1.5 + time / 20.0)"
        : "	next = 1.0 / (1.0 + time / 30.0)",
      "	# Just outside of the picture, on a circle around Mia",
      "	var place: Vector2 = $Mia.position + Vector2.from_angle(randf() * TAU) * 620.0",
      cells && ["	if $Swarm.all.size() >= 350:", "		return # Enough is enough."],
      kinds ? "	$Swarm.add(choose_kind(), place)" : "	$Swarm.add(place)",
      king && [
        "	if time > 150.0 and not king_came:",
        "		king_came = true",
        '		$Swarm.add("king", place)',
        '		say("The king of dust!")',
      ],
    ],
    kinds && [
      "",
      "func choose_kind() -> String:",
      "	var bag := []",
      "	for kind in Dust.KINDS:",
      "		if time / 60.0 >= Dust.KINDS[kind].from:",
      "			for i in Dust.KINDS[kind].often:",
      "				bag.append(kind)",
      "	return bag.pick_random()",
    ],
    hurt && [
      "",
      "func touch(delta):",
      "	# Everybody who touches Mia hurts for each second.",
      cells
        ? "	for one in $Swarm.near($Mia.position, 90.0):"
        : "	for one in $Swarm.all:",
      "		if one.place.distance_to($Mia.position) < one.size + 14.0:",
      "			$Mia.health -= one.hurts * delta",
      "			$Mia.modulate = Color(1, 0.5, 0.5)",
      feel && "			shake = 4.0",
      "	$Mia.modulate = $Mia.modulate.lerp(Color.WHITE, 6.0 * delta)",
      "	if $Mia.health <= 0.0:",
      end ? '		finish("The dust has won.")' : "		get_tree().reload_current_scene()",
    ],
    crumbs && [
      "",
      "func drop_crumb(place: Vector2):",
      "	swept += 1",
      "	var picture := Sprite2D.new()",
      '	picture.texture = preload("res://crumb.svg")',
      "	picture.position = place",
      "	$Crumbs.add_child(picture)",
      "	crumbs.append(picture)",
      "",
      "func gather(delta):",
      "	for crumb in crumbs.duplicate():",
      "		var far: float = crumb.position.distance_to($Mia.position)",
      "		if far < 90.0: # Near ones fly to Mia by themselves.",
      "			crumb.position = crumb.position.move_toward($Mia.position, 360.0 * delta)",
      "		if far < 16.0:",
      "			crumbs.erase(crumb)",
      "			crumb.queue_free()",
      "			points += 1",
      level
        ? [
            "	if points >= needed:",
            "		level_up()",
            "	$Screen/Points.value = float(points) / needed",
          ]
        : "	$Screen/Points.value = points / 20.0",
    ],
    hits && !crumbs && false,
    level && [
      "",
      "func level_up():",
      "	points -= needed",
      "	level += 1",
      "	needed = 5 + level * 4",
      "	get_tree().paused = true",
      "	$Screen/Choice.show()",
      gifts
        ? [
            "	var bag := Gifts.ALL.duplicate()",
            "	bag.shuffle()",
            "	for i in 3:",
            "		var button: Button = $Screen/Choice.get_child(i)",
            "		button.text = bag[i].text",
            '		for old in button.get_signal_connection_list("pressed"):',
            "			button.pressed.disconnect(old.callable)",
            "		button.pressed.connect(take.bind(bag[i]))",
          ]
        : [
            "	for button in $Screen/Choice.get_children():",
            "		if not button.pressed.is_connected(go_on):",
            "			button.pressed.connect(go_on)",
          ],
      "	$Screen/Choice.get_child(0).grab_focus()",
      "",
      "func go_on():",
      "	$Screen/Choice.hide()",
      "	get_tree().paused = false",
    ],
    gifts && [
      "",
      "func take(gift: Dictionary):",
      '	var who = $Mia if gift.of == "mia" else $Weapons.get(gift.of)',
      '	if gift.has("add"):',
      "		who[gift.value] += gift.add",
      "	else:",
      "		who[gift.value] *= gift.times",
      "	$Mia.health = minf($Mia.health, $Mia.full)",
      "	go_on()",
    ],
    king && [
      "",
      "func king_is_gone():",
      end
        ? '	finish.call_deferred("The attic is clean!")'
        : '	say("The attic is clean!")',
      "",
      "func say(words: String):",
      "	$Screen/Say.text = words",
      "	$Screen/Say.modulate.a = 1.0",
      '	create_tween().tween_property($Screen/Say, "modulate:a", 0.0, 1.0).set_delay(1.5)',
    ],
    end && [
      "",
      "func finish(words: String):",
      shop && [
        "	var coins := int(swept / 10.0)",
        "	saved.coins += coins",
        "	save()",
        "	show_shop()",
      ],
      "	get_tree().paused = true",
      shop
        ? '	$Screen/End/Words.text = "%s\\n%s, %d swept, +%d coins" % [words, $Screen/Time.text, swept, coins]'
        : '	$Screen/End/Words.text = "%s\\n%s, %d swept" % [words, $Screen/Time.text, swept]',
      "	$Screen/End.show()",
      "",
      "func again():",
      "	get_tree().paused = false",
      "	get_tree().reload_current_scene()",
    ],
    shop && [
      "",
      "func save():",
      "	FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify(saved))",
      "",
      "func price(what: String) -> int:",
      "	return 10 + int(saved[what]) * 10",
      "",
      "func buy(what: String):",
      "	if saved.coins >= price(what):",
      "		saved.coins -= price(what)",
      "		saved[what] += 1",
      "		save()",
      "		show_shop()",
      "",
      "func show_shop():",
      '	$Screen/End/Health.text = "More health: %d" % price("health")',
      '	$Screen/End/Soap.text = "Better soap: %d" % price("soap")',
      '	$Screen/End/Coins.text = "%d coins" % saved.coins',
      '	$Screen/End/Health.disabled = saved.coins < price("health")',
      '	$Screen/End/Soap.disabled = saved.coins < price("soap")',
    ],
  );
  // Before there are crumbs, somebody has to count who was swept.
  const mainDone =
    hits && !crumbs
      ? main
          .replace(
            '	$Screen/Count.text = "Swept: %d" % swept',
            '	$Screen/Count.text = "Dust: %d" % $Swarm.all.size()',
          )
          .replace("var swept := 0\n", "")
      : main;
  const bar = (name, [x, y, w, h], fill, value) =>
    node(name, "ProgressBar", [
      box(x, y, w, h),
      "max_value = 1.0",
      "step = 0.001",
      `value = ${value}`,
      "show_percentage = false",
      'theme_override_styles/background = SubResource("empty")',
      `theme_override_styles/fill = SubResource("${fill}")`,
    ]);
  const button = (name, [x, y, w, h], words, ...more) =>
    node(name, "Button", [
      box(x, y, w, h),
      "theme_override_font_sizes/font_size = 22",
      `text = "${words}"`,
      ...more,
    ]);
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      from("1-s1") && script("main.gd"),
      node("Floor", "TextureRect", [
        "offset_left = -480.0\noffset_top = -480.0\noffset_right = 1920.0\noffset_bottom = 1920.0",
        "stretch_mode = 1",
        "mouse_filter = 2",
        "z_index = -5",
        `texture = ${ref("floor.svg")}`,
      ]),
      given("3-s2") && node("Crumbs", "Node2D"),
      given("1-s2") && node("Swarm", "Node2D", swarm && script("swarm.gd")),
      node("Mia", "Sprite2D", [
        from("1-s1") && script("mia.gd"),
        "position = Vector2(480, 270)",
        `texture = ${ref("mia.svg")}`,
      ]),
      given("2-s1") &&
        node(
          "Weapons",
          "Node2D",
          bubbles && script("weapons.gd"),
          given("5-s1") && node("Brooms", "Node2D"),
        ),
      node("Camera", "Camera2D", "position = Vector2(480, 270)"),
      given("2-s2") &&
        node(
          "Screen",
          "CanvasLayer",
          given("4-s1") && "process_mode = 3",
          label("Count", [20, 500, 300, 34], 22, "Dust: 0", outline),
          given("3-s1") && bar("Health", [20, 20, 260, 24], "red", "1.0"),
          given("3-s2") && bar("Points", [20, 52, 260, 14], "green", "0.0"),
          given("8-s1") &&
            label(
              "Time",
              [400, 12, 160, 44],
              30,
              "0:00",
              "horizontal_alignment = 1",
              outline,
            ),
          given("7-s1") &&
            label("Say", [180, 90, 600, 60], 40, "", middle, outline),
          given("4-s1") &&
            node(
              "Choice",
              "VBoxContainer",
              [
                box(310, 150, 340, 220),
                "visible = false",
                "theme_override_constants/separation = 14",
              ],
              [1, 2, 3].map((n) =>
                node("Gift" + n, "Button", [
                  "custom_minimum_size = Vector2(340, 62)",
                  "theme_override_font_sizes/font_size = 24",
                  `text = "Gift ${n}"`,
                ]),
              ),
            ),
          given("8-s1") &&
            node(
              "End",
              "Panel",
              [
                box(230, 110, 500, 300),
                "visible = false",
                'theme_override_styles/panel = SubResource("cloth")',
              ],
              label("Words", [20, 16, 460, 90], 28, "", middle),
              given("8-s2") &&
                label(
                  "Coins",
                  [20, 104, 460, 34],
                  22,
                  "",
                  middle,
                  "theme_override_colors/font_color = Color(1, 0.85, 0.45, 1)",
                ),
              given("8-s2") &&
                button("Health", [40, 146, 200, 54], "More health"),
              given("8-s2") &&
                button("Soap", [260, 146, 200, 54], "Better soap"),
              button("Again", [140, 222, 220, 56], "Once more"),
            ),
        ),
    ),
    own,
  );
  const all = {
    "main.tscn": mainScene,
    "main.gd": from("1-s1") && mainDone,
    "mia.gd": from("1-s1") && mia,
    "swarm.gd": swarm && swarmScript,
    "weapons.gd": bubbles && weapons,
    "gifts.gd": given("4-s2") && giftScript,
    "dust.gd": given("6-s1") && dustKinds,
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
  "bunny.svg": 1,
  "bubble.svg": 2,
  "crumb.svg": 5,
  "broom.svg": 8,
  "quick.svg": 10,
  "fat.svg": 10,
  "king.svg": 12,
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
  '\n[application]\n\nconfig/name="Mia and the Dust"\nrun/main_scene="res://main.tscn"\n';
