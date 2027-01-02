// The projects of the course Pinball in Godot: Kuno, a hedgehog, rolls up into a ball, and bounces
// through a garden at night. Each task adds one part of the table.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#1d1b3a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
let seed = 17;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const around = (n, r, x, y) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const far = i % 2 ? r * 0.72 : r;
    return `${(x + Math.cos(a) * far).toFixed(1)} ${(y + Math.sin(a) * far).toFixed(1)}`;
  }).join("L");
export const pictures = {
  "garden.svg": svg(
    960,
    540,
    `<rect width="960" height="540" fill="#1d1b3a"/><rect x="280" width="400" height="540" fill="#2c4a4a"/>` +
      Array.from({ length: 60 }, () => {
        const [x, y] = [(290 + chance() * 380) | 0, (20 + chance() * 510) | 0];
        return `<path d="M${x} ${y}l3-9 3 9 4-7-1 9z" fill="#3a6058"/>`;
      }).join("") +
      Array.from({ length: 50 }, () => {
        const x = chance() * 540;
        return `<circle cx="${(x < 270 ? x : x + 420) | 0}" cy="${(chance() * 540) | 0}" r="${1 + ((chance() * 2) | 0)}" fill="#4a4680"/>`;
      }).join(""),
  ),
  "hedgehog.svg": svg(
    26,
    26,
    `<path d="M${around(20, 12, 13, 13)}Z" fill="#8a5a3c" stroke="#1d1b3a" stroke-width="1.5"/><circle cx="14" cy="14" r="6" fill="#f0cfa0"/><circle cx="12" cy="13" r="1.2" fill="#1d1b3a"/><circle cx="17" cy="13" r="1.2" fill="#1d1b3a"/><circle cx="14.5" cy="16.5" r="1.6" fill="#1d1b3a"/>`,
  ),
  "mushroom.svg": svg(
    56,
    56,
    `<circle cx="28" cy="28" r="25" fill="#e0584f" ${dark}/><circle cx="28" cy="28" r="9" fill="#f7efe0"/><circle cx="14" cy="18" r="4" fill="#f7efe0"/><circle cx="41" cy="17" r="4.5" fill="#f7efe0"/><circle cx="15" cy="39" r="4" fill="#f7efe0"/><circle cx="40" cy="41" r="4" fill="#f7efe0"/>`,
  ),
  "leaf.svg": svg(
    20,
    32,
    `<path d="M4 2q16 12 4 28Q-2 16 4 2z" fill="#f0a040" ${dark}/><path d="M6 8q5 9 2 18" fill="none" ${dark} stroke-width="1.5"/>`,
  ),
  "burrow.svg": svg(
    48,
    48,
    `<circle cx="24" cy="24" r="21" fill="#6a4a3a" ${dark}/><circle cx="24" cy="24" r="14" fill="#120f26"/>`,
  ),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.11, 0.1, 0.22, 1)",
  "theme_override_constants/outline_size = 6",
];
const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
const circle = (id, r) =>
  `[sub_resource type="CircleShape2D" id="${id}"]\nradius = ${r}.0`;
const own = {
  ball: circle("ball", 9),
  round: circle("round", 24),
  hole: circle("hole", 12),
  leaf: '[sub_resource type="RectangleShape2D" id="leaf"]\nsize = Vector2(12, 30)',
  lane: '[sub_resource type="RectangleShape2D" id="lane"]\nsize = Vector2(24, 8)',
  wheel:
    '[sub_resource type="RectangleShape2D" id="wheel"]\nsize = Vector2(60, 6)',
  gate: '[sub_resource type="RectangleShape2D" id="gate"]\nsize = Vector2(50, 6)',
  soft: '[sub_resource type="PhysicsMaterial" id="soft"]\nfriction = 0.1\nbounce = 0.35',
  cloth:
    '[sub_resource type="StyleBoxFlat" id="cloth"]\nbg_color = Color(0.11, 0.1, 0.22, 0.95)\n' +
    ["top_left", "top_right", "bottom_right", "bottom_left"]
      .map((corner) => `corner_radius_${corner} = 14`)
      .join("\n"),
};
const at = (x, y) => `position = Vector2(${x}, ${y})`;
const shape = (id, ...more) =>
  node("Shape", "CollisionShape2D", [`shape = SubResource("${id}")`, ...more]);

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const launch = from("1-s2");
  const flip = from("2-s1");
  const lives = from("2-s2");
  const bump = from("3-s1");
  const points = from("3-s2");
  const leaves = from("4-s1");
  const lanes = from("4-s2");
  const spins = from("5-s1");
  const hole = from("5-s2");
  const nudge = from("6-s1");
  const saver = from("6-s2");
  const goals = from("7-s1");
  const more = from("7-s2");
  const over = from("8-s1");
  const fair = from("8-s2");

  const table = text(
    "extends StaticBody2D",
    "# The garden: every wall is a line of points.",
    "",
    "const WALLS := [",
    "	[Vector2(285, 560), Vector2(285, 100), Vector2(300, 60), Vector2(330, 30), Vector2(380, 12),",
    "		Vector2(580, 12), Vector2(630, 25), Vector2(662, 55), Vector2(675, 100), Vector2(675, 560)],",
    "	[Vector2(645, 560), Vector2(645, 130)], # The lane for the start",
    "	[Vector2(645, 522), Vector2(675, 522)],",
    "	[Vector2(285, 408), Vector2(380, 462)], # To the flippers",
    "	[Vector2(645, 408), Vector2(550, 462)],",
    lanes &&
      "	[Vector2(405, 66), Vector2(405, 100)], [Vector2(445, 66), Vector2(445, 100)], # Three ways at the top",
    lanes &&
      "	[Vector2(485, 66), Vector2(485, 100)], [Vector2(525, 66), Vector2(525, 100)],",
    spins && "	[Vector2(578, 190), Vector2(578, 225)], # Beside the wheel",
    "]",
    "",
    "func _ready():",
    "	for line in WALLS:",
    "		for i in line.size() - 1:",
    "			add_wall(line[i], line[i + 1])",
    "",
    "func add_wall(from: Vector2, to: Vector2):",
    "	# A capsule is round at both ends, so the ball never gets caught at a corner.",
    "	var wall := CollisionShape2D.new()",
    "	wall.shape = CapsuleShape2D.new()",
    "	wall.shape.radius = 5.0",
    "	wall.shape.height = from.distance_to(to) + 10.0",
    "	wall.position = (from + to) / 2.0",
    "	wall.rotation = from.angle_to_point(to) + PI / 2.0",
    "	add_child(wall)",
    "",
    "func _draw():",
    "	for line in WALLS:",
    '		draw_polyline(PackedVector2Array(line), Color("9ac0a0"), 10.0)',
    "		for point in line:",
    '			draw_circle(point, 5.0, Color("9ac0a0"))',
  );
  const ball = text(
    "extends RigidBody2D",
    "class_name Ball",
    "# Kuno, rolled up. Who is hit decides what happens.",
    "",
    "const FASTEST := 1300.0",
    "",
    fair && ["var still := 0.0 # Seconds without moving", "var age := 0.0", ""],
    "func _ready():",
    "	body_entered.connect(touch)",
    "",
    "func touch(body):",
    '	if body.has_method("hit"):',
    "		body.hit(self)",
    "",
    "func _integrate_forces(state):",
    "	state.linear_velocity = state.linear_velocity.limit_length(FASTEST)",
    fair && [
      "",
      "func _physics_process(delta):",
      "	# Somewhere between two things, a ball can come to rest for ever.",
      "	age += delta",
      "	var waits_for_start := position.x > 645.0",
      "	still = 0.0 if freeze or waits_for_start or linear_velocity.length() > 12.0 else still + delta",
      "	if still > 2.0:",
      "		still = 0.0",
      "		apply_central_impulse(Vector2(randf_range(-150, 150), -300))",
    ],
  );
  const flipper = text(
    "extends AnimatableBody2D",
    "# Turns up while its key is held.",
    "",
    "@export var key := KEY_LEFT",
    "@export var side := 1 # 1 is the left one, and -1 is the right one.",
    "",
    "const REST := 0.45",
    "const UP := -0.5",
    "const SPEED := 20.0",
    nudge && ["", "var off := false"],
    "",
    "func _physics_process(delta):",
    nudge
      ? "	var goal := UP if Input.is_key_pressed(key) and not off else REST"
      : "	var goal := UP if Input.is_key_pressed(key) else REST",
    "	rotation = move_toward(rotation, goal * side, SPEED * delta)",
    "",
    "func _draw():",
    '	draw_colored_polygon($Shape.polygon, Color("f0cfa0"))',
  );
  const bumper = text(
    "extends StaticBody2D",
    "# A mushroom that throws the ball away.",
    "",
    points && ["signal touched", ""],
    "func hit(ball: Ball):",
    "	ball.apply_central_impulse(global_position.direction_to(ball.global_position) * 260.0)",
    "	$Picture.scale = Vector2(1.25, 1.25)",
    '	create_tween().tween_property($Picture, "scale", Vector2.ONE, 0.18)',
    points && "	touched.emit()",
  );
  const leaf = text(
    "extends StaticBody2D",
    "# A leaf that falls when it is hit.",
    "",
    "signal touched",
    "",
    "var down := false",
    "",
    "func hit(_ball):",
    "	if not down:",
    "		set_down(true)",
    "		touched.emit()",
    "",
    "func set_down(value: bool):",
    "	down = value",
    "	visible = not down",
    "	# In the middle of a collision, shapes cannot be changed. So do it a moment later.",
    '	$Shape.set_deferred("disabled", down)',
  );
  const lane = text(
    "extends Area2D",
    "# A way at the top. It lights up when the ball rolls through.",
    "",
    "signal touched",
    "",
    "var lit := false",
    "",
    "func _ready():",
    "	body_entered.connect(func(_ball):",
    "		set_lit(true)",
    "		touched.emit())",
    "",
    "func set_lit(value: bool):",
    "	lit = value",
    "	queue_redraw()",
    "",
    "func _draw():",
    '	draw_circle(Vector2.ZERO, 8.0, Color("ffe27a") if lit else Color("1d3434"))',
  );
  const wheel = text(
    "extends Area2D",
    "# A little wheel. A fast ball turns it for a long time.",
    "",
    "signal touched",
    "",
    "var speed := 0.0",
    "var turn := 0.0",
    "",
    "func _ready():",
    "	body_entered.connect(func(ball): speed = ball.linear_velocity.length() / 12.0)",
    "",
    "func _process(delta):",
    "	var before := int(turn / PI)",
    "	turn += speed * delta",
    "	speed = move_toward(speed, 0.0, 18.0 * delta)",
    "	if int(turn / PI) > before: # Half a turn",
    "		touched.emit()",
    "	queue_redraw()",
    "",
    "func _draw():",
    "	# From the side, a turning board becomes thinner and thicker.",
    "	var high := 3.0 + 14.0 * absf(sin(turn))",
    '	draw_rect(Rect2(-28, -high / 2.0, 56, high), Color("7ad0e0"))',
  );
  const burrow = text(
    "extends Area2D",
    "# A hole that keeps the ball for a moment, and throws it out again.",
    "",
    "signal touched",
    "",
    "func _ready():",
    "	body_entered.connect(catch)",
    "",
    "func catch(ball: Ball):",
    "	if ball.freeze:",
    "		return",
    '	ball.set_deferred("freeze", true)',
    "	touched.emit()",
    '	create_tween().tween_property(ball, "global_position", global_position, 0.1)',
    "	await get_tree().create_timer(1.0).timeout",
    "	ball.freeze = false",
    "	ball.linear_velocity = Vector2(randf_range(80, 200), 320)",
  );
  const missions = text(
    "class_name Missions",
    "# What Kuno has to do, one after the other. kind is the name of an event in main.gd.",
    "",
    "const ALL := [",
    '	{"text": "Wake up 8 mushrooms", "kind": "mushroom", "number": 8, "points": 1000},',
    '	{"text": "Knock down 3 leaves", "kind": "leaf", "number": 3, "points": 2000},',
    '	{"text": "Turn the wheel 15 times", "kind": "wheel", "number": 15, "points": 3000},',
    '	{"text": "Visit the burrow", "kind": "burrow", "number": 1, "points": 5000},',
    "]",
  );
  const add = (kind, sum) =>
    goals ? `event.bind("${kind}", ${sum})` : `add.bind(${sum})`;
  const main = text(
    "extends Node2D",
    "# The game: balls, points and goals.",
    "",
    over && ['const FILE := "user://garden.json"'],
    'const BALL := preload("res://ball.tscn")',
    launch && "const START := Vector2(660, 505)",
    "",
    launch && "var power := 0.0",
    lives && "var balls := 3",
    points && "var score := 0",
    lanes && "var times := 1",
    nudge && "var nudges := 0.0",
    saver && "var save_time := 0.0",
    goals && ["var mission := 0", "var done := 0"],
    fair && "var ages := [] # How long each ball was in the game",
    "",
    "func _ready():",
    points && "	for bumper in $Bumpers.get_children():",
    points && `		bumper.touched.connect(${add("mushroom", 10)})`,
    leaves && [
      "	for leaf in $Leaves.get_children():",
      goals ? '		leaf.touched.connect(event.bind("leaf", 50))' : false,
      "		leaf.touched.connect(check_leaves)",
    ],
    lanes && [
      "	for lane in $Lanes.get_children():",
      "		lane.touched.connect(check_lanes)",
    ],
    spins && `	$Wheel.touched.connect(${add("wheel", 20)})`,
    hole && `	$Burrow.touched.connect(${add("burrow", 500)})`,
    launch ? "	new_ball(START)" : "	new_ball(Vector2(400, 120))",
    points && "	show_all()",
    "",
    "func new_ball(place: Vector2)" + (more ? " -> Ball:" : ":"),
    "	var ball := BALL.instantiate()",
    "	ball.position = place",
    "	$Balls.add_child(ball)",
    more && "	return ball",
    launch && [
      "",
      "func _physics_process(delta):",
      "	# Hold Space to press the spring, and let it go.",
      "	if Input.is_key_pressed(KEY_SPACE):",
      "		power = minf(power + delta, 1.0)",
      "	elif power > 0.0:",
      "		shoot()",
      "	$Spring.position.y = 516.0 + power * 16.0",
      nudge && "	nudges = maxf(nudges - delta * 0.4, 0.0)",
      saver && "	save_time -= delta",
      saver && "	$Saver.visible = save_time > 0.0",
      lives && [
        "	for ball in $Balls.get_children():",
        "		if ball.position.y > 575.0:",
        "			lose(ball)",
      ],
      "",
      "func shoot():",
      "	for ball in $Balls.get_children():",
      "		if ball.position.x > 645.0 and ball.position.y > 450.0:",
      "			ball.apply_central_impulse(Vector2.UP * (350.0 + 650.0 * power))",
      saver && "			save_time = 9.0",
      "	power = 0.0",
    ],
    lives && [
      "",
      "func lose(ball: Ball):",
      fair && "	ages.append(ball.age)",
      "	$Balls.remove_child(ball)",
      "	ball.queue_free()",
      more && [
        "	if $Balls.get_child_count() > 0: # Another one is still rolling.",
        "		return",
      ],
      nudge && "	set_tilt(false)",
      saver && [
        "	if save_time > 0.0:",
        '		say("Once more, for free!")',
        "		new_ball(START)",
        "		return",
      ],
      "	balls -= 1",
      lanes && "	times = 1",
      "	if balls > 0:",
      "		new_ball(START)",
      "	else:",
      over ? "		game_over()" : '		say("The night is over. Enter: again")',
      points ? "	show_all()" : '	$Count.text = "Balls: %d" % balls',
      "",
      "func say(words: String):",
      "	$Say.text = words",
      "",
      "func _unhandled_key_input(key):",
      "	if key.pressed and key.keycode == KEY_ENTER and balls == 0:",
      "		get_tree().reload_current_scene()",
      nudge && [
        "	if key.pressed and not key.echo and key.keycode == KEY_UP:",
        "		push_table()",
      ],
    ],
    points && [
      "",
      "func add(sum: int):",
      lanes ? "	score += sum * times" : "	score += sum",
      "	show_all()",
    ],
    leaves && [
      "",
      "func check_leaves():",
      goals ? false : "	add(50)",
      "	if $Leaves.get_children().all(func(leaf): return leaf.down):",
      '		say("All leaves!")',
      "		add(500)",
      "		await get_tree().create_timer(0.8).timeout",
      "		for leaf in $Leaves.get_children():",
      "			leaf.set_down(false)",
    ],
    lanes && [
      "",
      "func check_lanes():",
      "	add(25)",
      "	if $Lanes.get_children().all(func(lane): return lane.lit):",
      "		times = mini(times + 1, 5)",
      '		say("All points x%d" % times)',
      "		for lane in $Lanes.get_children():",
      "			lane.set_lit(false)",
      "	show_all()",
    ],
    goals && [
      "",
      "func event(kind: String, sum: int):",
      "	add(sum)",
      "	var now: Dictionary = Missions.ALL[mission]",
      "	if kind != now.kind:",
      "		return",
      "	done += 1",
      "	if done == now.number:",
      "		done = 0",
      "		mission = (mission + 1) % Missions.ALL.size()",
      '		say("Well done! +%d" % (now.points * times))',
      "		add(now.points)",
      more && "		if mission == 0: # All of them",
      more && "			friends()",
      "	show_all()",
    ],
    more && [
      "",
      "func friends():",
      "	# Two more hedgehogs come out of the burrow.",
      '	say("The whole family is here!")',
      "	for i in 2:",
      "		await get_tree().create_timer(1.3).timeout",
      "		var ball := new_ball($Burrow.position + Vector2(0, 30))",
      "		ball.linear_velocity = Vector2(randf_range(50, 250), 200)",
      "	save_time = 9.0",
    ],
    nudge && [
      "",
      "func push_table():",
      "	nudges += 1.0",
      "	for ball in $Balls.get_children():",
      "		ball.apply_central_impulse(Vector2(randf_range(-90, 90), -130))",
      "	position = Vector2(0, -7)",
      '	create_tween().tween_property(self, "position", Vector2.ZERO, 0.2)',
      "	if nudges > 3.0:",
      "		set_tilt(true)",
      "",
      "func set_tilt(value: bool):",
      "	$Left.off = value",
      "	$Right.off = value",
      "	if value:",
      '		say("Too wild! The flippers are asleep.")',
    ],
    over && [
      "",
      "func game_over():",
      "	var best := []",
      "	if FileAccess.file_exists(FILE):",
      "		best = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
      "	best.append(score)",
      "	best.sort()",
      "	best.reverse()",
      "	best = best.slice(0, 5)",
      "	FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify(best))",
      '	$End/Words.text = "The night is over\\n\\n"',
      "	for i in best.size():",
      '		$End/Words.text += "%d.  %d\\n" % [i + 1, best[i]]',
      fair && "	var sum: float = ages.reduce(func(a, b): return a + b, 0.0)",
      fair &&
        '	$End/Words.text += "\\nA ball: %d seconds" % (sum / ages.size())',
      '	$End/Words.text += "\\nEnter: again"',
      "	$End.show()",
    ],
    points && [
      "",
      "func show_all():",
      '	$Score.text = "%d" % score',
      '	$Count.text = "Balls: %d" % balls',
      lanes && '	$Times.text = "Points x%d" % times',
      goals && [
        "	var now: Dictionary = Missions.ALL[mission]",
        '	$Mission.text = "%s\\n%d of %d" % [now.text, done, now.number]',
      ],
    ],
  );
  const ballScene = scene(
    node(
      "Ball",
      "RigidBody2D",
      [
        given("1-s1") && script("ball.gd"),
        'physics_material_override = SubResource("soft")',
        "gravity_scale = 0.6",
        "continuous_cd = 2",
        "contact_monitor = true",
        "max_contacts_reported = 4",
        "can_sleep = false",
        // Balls are on layer 2, so that areas notice them, and not the walls.
        "collision_layer = 2",
        "collision_mask = 3",
      ],
      shape("ball"),
      node("Picture", "Sprite2D", [`texture = ${ref("hedgehog.svg")}`]),
    ),
    own,
  );
  const wing = (name, x, side, key) =>
    node(
      name,
      "AnimatableBody2D",
      [
        at(x, 466),
        `rotation = ${0.45 * side}`,
        script("flipper.gd"),
        side < 0 && `key = ${key}`,
        side < 0 && "side = -1",
      ],
      node("Shape", "CollisionPolygon2D", [
        `polygon = PackedVector2Array(${[-7, -6, 0, -9, 58, -5, 62, 0, 58, 5, 0, 9, -7, 6].map((v, i) => (i % 2 ? v : v * side)).join(", ")})`,
      ]),
    );
  const words = (name, where, size, content, ...rest) =>
    label(name, where, size, content, middle, outline, ...rest);
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      from("1-s1") && script("main.gd"),
      node("Garden", "Sprite2D", [
        at(480, 270),
        "z_index = -5",
        `texture = ${ref("garden.svg")}`,
      ]),
      node("Table", "StaticBody2D", [from("1-s1") && script("table.gd")]),
      given("5-s2") &&
        node(
          "Burrow",
          "Area2D",
          [at(330, 150), script("burrow.gd"), "collision_mask = 2"],
          shape("hole"),
          node("Picture", "Sprite2D", [`texture = ${ref("burrow.svg")}`]),
        ),
      given("4-s2") &&
        node(
          "Lanes",
          "Node2D",
          [],
          [425, 465, 505].map((x, n) =>
            node(
              "Lane" + (n + 1),
              "Area2D",
              [at(x, 84), script("lane.gd"), "collision_mask = 2"],
              shape("lane"),
            ),
          ),
        ),
      given("3-s1") &&
        node(
          "Bumpers",
          "Node2D",
          [],
          [
            [405, 190],
            [515, 180],
            [465, 265],
          ].map(([x, y], n) =>
            node(
              "Mushroom" + (n + 1),
              "StaticBody2D",
              [at(x, y), script("bumper.gd")],
              shape("round"),
              node("Picture", "Sprite2D", [`texture = ${ref("mushroom.svg")}`]),
            ),
          ),
        ),
      given("4-s1") &&
        node(
          "Leaves",
          "Node2D",
          [],
          [255, 292, 329].map((y, n) =>
            node(
              "Leaf" + (n + 1),
              "StaticBody2D",
              [at(298, y), script("leaf.gd")],
              shape("leaf"),
              node("Picture", "Sprite2D", [`texture = ${ref("leaf.svg")}`]),
            ),
          ),
        ),
      given("5-s1") &&
        node(
          "Wheel",
          "Area2D",
          [at(612, 208), script("wheel.gd"), "collision_mask = 2"],
          shape("wheel"),
        ),
      given("1-s2") &&
        node(
          "Gate",
          "StaticBody2D",
          [at(660, 112), "rotation = -0.7"],
          shape("gate", "one_way_collision = true"),
        ),
      given("1-s2") &&
        node("Spring", "ColorRect", [
          box(651, 516, 18, 24),
          "color = Color(0.94, 0.63, 0.25, 1)",
        ]),
      given("2-s1") && wing("Left", 385, 1),
      given("2-s1") && wing("Right", 545, -1, 4194321),
      node("Balls", "Node2D"),
      given("3-s2") && words("Score", [10, 30, 260, 60], 44, "0"),
      given("2-s2") && words("Count", [690, 30, 260, 40], 26, "Balls: 3"),
      given("4-s2") && words("Times", [10, 96, 260, 36], 24, "Points x1"),
      given("7-s1") &&
        words("Mission", [10, 200, 260, 90], 22, "", "autowrap_mode = 3"),
      given("6-s2") &&
        words("Saver", [365, 495, 200, 30], 18, "Safe!", "visible = false"),
      given("2-s2") &&
        words("Say", [690, 200, 260, 120], 22, "", "autowrap_mode = 3"),
      given("8-s1") &&
        node(
          "End",
          "Panel",
          [
            box(330, 110, 300, 320),
            "visible = false",
            'theme_override_styles/panel = SubResource("cloth")',
          ],
          label("Words", [0, 0, 300, 320], 20, "", middle),
        ),
    ),
    own,
  );
  /** Files that a lesson fills in begin with their first lines. */
  const stub = (whole, lines = 3) =>
    whole.split("\n").slice(0, lines).join("\n") + "\n";
  const part = (task, done, whole) =>
    given(task) && (done ? whole : stub(whole));
  const all = {
    "main.tscn": mainScene,
    "ball.tscn": ballScene,
    "main.gd": from("1-s1") && main,
    "table.gd": from("1-s1") && table,
    "ball.gd": ball,
    "flipper.gd": given("2-s1") && (flip ? flipper : stub(flipper, 6)),
    "bumper.gd": part("3-s1", bump, bumper),
    "leaf.gd": part("4-s1", leaves, leaf),
    "lane.gd": part("4-s2", lanes, lane),
    "wheel.gd": part("5-s1", spins, wheel),
    "burrow.gd": part("5-s2", hole, burrow),
    "missions.gd": part("7-s1", goals, missions),
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export const projects = Object.fromEntries(
  TASKS.slice(0, 16).map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
const LATE = { "mushroom.svg": 4, "leaf.svg": 6, "burrow.svg": 9 };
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
/** With 240 steps in a second, a fast ball never jumps over a flipper. */
export const settingsOf = () =>
  '\n[application]\n\nconfig/name="Kuno in the Garden"\nrun/main_scene="res://main.tscn"\n\n[physics]\n\ncommon/physics_ticks_per_second=240\n';
