// The projects of the course Multiplayer in Godot: beetles in a garden that collect
// stars, in two windows. The lessons, the videos and the downloads all use them.
// The server only listens on 127.0.0.1, so nothing can reach it from another computer.
import * as fight from "./hitboxes.mjs";
import * as game from "./first-game.mjs";

const { at, node, shape, svg, uses } = fight;
const spot = (x, y, r, color) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const flower = (x, y, color) =>
  [0, 72, 144, 216, 288]
    .map((turn) => {
      const a = (turn * Math.PI) / 180;
      return spot(
        +(x + 7 * Math.cos(a)).toFixed(1),
        +(y + 7 * Math.sin(a)).toFixed(1),
        5,
        color,
      );
    })
    .join("") + spot(x, y, 5, "#ffe27a");
export const pictures = {
  "garden.svg": svg(
    960,
    540,
    `<path d="M0 0h960v540H0z" fill="#4f8a43"/><path d="M24 24h912v492H24z" fill="#6cab58"/><path d="M120 24h96v492h-96zM312 24h96v492h-96zM504 24h96v492h-96zM696 24h96v492h-96z" fill="#74b45f"/>${flower(86, 452, "#f3f3f3")}${flower(270, 96, "#f0a19e")}${flower(462, 470, "#f0a19e")}${flower(868, 118, "#f3f3f3")}${flower(652, 74, "#d6c4f0")}${flower(890, 420, "#d6c4f0")}`,
  ),
  // White, so that each player can get a color of their own.
  "beetle.svg": svg(
    72,
    72,
    `<path d="M22 14L12 4M50 14L60 4" stroke="#333" stroke-width="4" stroke-linecap="round"/><path d="M10 26L2 20M8 40H0M12 54l-8 6M62 26l8-6M64 40h8M60 54l8 6" stroke="#333" stroke-width="5" stroke-linecap="round"/><ellipse cx="36" cy="40" rx="28" ry="30" fill="#fff" stroke="#333" stroke-width="3"/><path d="M36 26v44" stroke="#333" stroke-width="3"/><circle cx="22" cy="44" r="6" fill="#333"/><circle cx="50" cy="44" r="6" fill="#333"/><path d="M13 26a28 22 0 0 1 46 0z" fill="#333"/><circle cx="26" cy="18" r="6" fill="#fff"/><circle cx="46" cy="18" r="6" fill="#fff"/><circle cx="27" cy="17" r="3" fill="#111"/><circle cx="45" cy="17" r="3" fill="#111"/>`,
  ),
  "star.svg": svg(
    48,
    48,
    `<path d="M24 2l7 14 15 2-11 11 3 15-14-7-14 7 3-15L2 18l15-2z" fill="#ffd54a" stroke="#b8860b" stroke-width="2.5" stroke-linejoin="round"/>`,
  ),
};
const scene = game.sceneWith(pictures);

// ---------- Parts of the scenes ----------
const size = (x, y, w, h) =>
  `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + w}.0\noffset_bottom = ${y + h}.0`;
const label = (name, x, y, w, h, text = "", more = "", parent = ".") =>
  node(
    name,
    "Label",
    [
      size(x, y, w, h),
      "theme_override_colors/font_color = Color(1, 1, 1, 1)",
      "theme_override_colors/font_outline_color = Color(0.1, 0.15, 0.1, 1)",
      "theme_override_constants/outline_size = 8",
      `theme_override_font_sizes/font_size = ${parent === "." ? 28 : 22}`,
      ...(text ? [`text = "${text}"`] : []),
      ...(more ? [more] : []),
    ].join("\n"),
    parent,
  );
const middle = "horizontal_alignment = 1";
const button = (name, x, y, w, text, parent = ".", more = "") =>
  node(
    name,
    "Button",
    [
      size(x, y, w, 60),
      "focus_mode = 0",
      "theme_override_font_sizes/font_size = 28",
      `text = "${text}"`,
      ...(more ? [more] : []),
    ].join("\n"),
    parent,
  );
const garden = node(
  "Garden",
  "Sprite2D",
  'texture = ExtResource("garden")\ncentered = false',
);
const wall = (name, angle, x, y) =>
  node(
    name,
    "CollisionShape2D",
    `${at(x, y)}\nrotation = ${((angle * Math.PI) / 180).toFixed(6)}\nshape = SubResource("edge")`,
    "Fence",
  );
/** Nobody can walk out of the garden. */
const fence = [
  node("Fence", "StaticBody2D"),
  wall("Bottom", 0, 480, 516),
  wall("Left", 90, 24, 270),
  wall("Top", 180, 480, 24),
  wall("Right", 270, 936, 270),
];
const edge = '[sub_resource type="WorldBoundaryShape2D" id="edge"]';
const menu = [
  node("Menu", "Control", size(330, 200, 300, 140)),
  button("Host", 0, 0, 300, "Host", "Menu"),
  button("Join", 0, 76, 300, "Join", "Menu"),
];
const players = node("Players", "Node2D");
const text = label("Text", 40, 32, 700, 80);
const spawner = (name, path) =>
  node(name, "MultiplayerSpawner", `spawn_path = NodePath("../${path}")`);
const body = '[sub_resource type="CircleShape2D" id="body"]\nradius = 30.0';
const touch = '[sub_resource type="CircleShape2D" id="touch"]\nradius = 22.0';
const mainWith = `[node name="Main" type="Node2D"]\n${uses("main")}`;
const main = (nodes) =>
  scene([garden, ...fence, ...nodes, text], [edge], mainWith);

/** What a synchronizer shares. A new player gets it at once, and then again and again. */
const shares = (what, slow) => ({
  own: [
    `[sub_resource type="SceneReplicationConfig" id="shares"]\nproperties/0/path = NodePath(".:${what}")\nproperties/0/spawn = true\nproperties/0/replication_mode = 1`,
  ],
  nodes: [
    node(
      "Synchronizer",
      "MultiplayerSynchronizer",
      `${slow ? "replication_interval = 0.1\n" : ""}replication_config = SubResource("shares")`,
    ),
  ],
});
const player = ({ script = true, share, waves = false } = {}) =>
  scene(
    [
      node("Look", "Sprite2D", 'texture = ExtResource("beetle")'),
      node("Shape", "CollisionShape2D", shape("body")),
      ...(script ? [label("You", -60, 36, 120, 34, "you", middle, "")] : []),
      ...(waves
        ? [
            label(
              "Wave",
              -80,
              -84,
              160,
              36,
              "Hello!",
              middle + "\nvisible = false",
              "",
            ),
          ]
        : []),
      ...(share?.nodes ?? []),
    ].map((one) => one.replace('parent=""', 'parent="."')),
    [body, ...(share?.own ?? [])],
    // Beetles are in layer 2 and only look at the fence, so they never block each other.
    `[node name="Player" type="CharacterBody2D"]\ncollision_layer = 2${script ? "\n" + uses("player") : ""}`,
  );
const star = scene(
  [
    node("Look", "Sprite2D", 'texture = ExtResource("star")'),
    node("Shape", "CollisionShape2D", shape("touch")),
  ],
  [touch],
  `[node name="Star" type="Area2D"]\ncollision_mask = 2\n${uses("star")}`,
);

// ---------- 1 Two windows ----------
export const alone = `extends CharacterBody2D

const SPEED := 260.0

func _physics_process(_delta):
	velocity = Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * SPEED
	move_and_slide()
`;
export const mainEmpty = "extends Node2D\n";
export const which = `extends Node2D

func _ready():
	$Text.text = "Program %d" % OS.get_process_id()
`;
const connects = `extends Node2D

const PORT := 7000

func _ready():
	$Menu/Host.pressed.connect(host)
	$Menu/Join.pressed.connect(join)
	multiplayer.peer_connected.connect(_on_peer_connected)

func host():
	var peer := ENetMultiplayerPeer.new()
	peer.set_bind_ip("127.0.0.1")
	peer.create_server(PORT)
	start(peer)

func join():
	var peer := ENetMultiplayerPeer.new()
	peer.create_client("127.0.0.1", PORT)
	start(peer)

func start(peer: ENetMultiplayerPeer):
	multiplayer.multiplayer_peer = peer
	$Menu.hide()
	$Text.text = "I am %d" % multiplayer.get_unique_id()
`;
export const connected = `${connects}
func _on_peer_connected(id: int):
	$Text.text += "\\nConnected to %d" % id
`;

// ---------- 2 A player for everybody ----------
const COLORS =
  "const COLORS := [Color.GOLD, Color.SKY_BLUE, Color.SALMON, Color.PLUM]\n";
/** Changes a script, and complains when a place is not there exactly once. */
const change = (script, ...pairs) =>
  pairs.reduce((now, [from, to]) => {
    if (now.split(from).length !== 2) throw Error("Not once: " + from);
    return now.replace(from, () => to);
  }, script);
export const spawns = change(
  connected,
  [
    "const PORT := 7000\n",
    `const PORT := 7000\nconst PLAYER := preload("res://player.tscn")\n${COLORS}`,
  ],
  [
    "func _ready():\n",
    "func _ready():\n\t$Spawner.spawn_function = make_player\n",
  ],
  ["(PORT)\n\tstart(peer)\n", "(PORT)\n\tstart(peer)\n\tadd_player(1)\n"],
  [
    '	$Text.text += "\\nConnected to %d" % id\n',
    `	if multiplayer.is_server():
		add_player(id)

func add_player(id: int):
	$Spawner.spawn({"id": id, "number": $Players.get_child_count()})

func make_player(data: Dictionary) -> Node:
	var player := PLAYER.instantiate()
	player.name = str(data.id)
	player.position = Vector2(240 + 160 * data.number, 300)
	player.modulate = COLORS[data.number % COLORS.size()]
	return player
`,
  ],
);
export const owned = change(spawns, [
  "	return player\n",
  "	player.set_multiplayer_authority(data.id)\n	return player\n",
]);
const you = `
func _ready():
	$You.visible = is_multiplayer_authority()
`;
export const ownPlayer = change(
  alone,
  ["SPEED := 260.0\n", "SPEED := 260.0\n" + you],
  ["(_delta):\n", "(_delta):\n	if not is_multiplayer_authority():\n		return\n"],
);

// ---------- 3 See each other ----------
export const smooth = `extends CharacterBody2D

const SPEED := 260.0
var goal := Vector2.ZERO

func _ready():
	$You.visible = is_multiplayer_authority()
	goal = position

func _physics_process(delta):
	if not is_multiplayer_authority():
		position = position.lerp(goal, 1.0 - exp(-12.0 * delta))
		return
	velocity = Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * SPEED
	move_and_slide()
	goal = position
`;
const byPosition = shares("position");
const byGoal = shares("goal", true);

// ---------- 4 Calls ----------
export const waves = `${smooth}
func _unhandled_key_input(event):
	if is_multiplayer_authority() and event.is_action_pressed("ui_accept"):
		wave.rpc()

@rpc("call_local")
func wave():
	$Wave.show()
	await get_tree().create_timer(1.0).timeout
	$Wave.hide()
`;
export const chats = `${change(owned, [
  "	multiplayer.peer_connected",
  "	$Chat.text_submitted.connect(send)\n	multiplayer.peer_connected",
])}
func send(text: String):
	$Chat.clear()
	say.rpc_id(1, text)

@rpc("any_peer", "call_local", "reliable")
func say(text: String):
	var id := multiplayer.get_remote_sender_id()
	if multiplayer.is_server() and text != "":
		show_line.rpc("%d: %s" % [id, text.left(30)])

@rpc("call_local", "reliable")
func show_line(line: String):
	$Lines.text += line + "\\n"
`;

// ---------- 5 The server decides ----------
export const starOpen = "extends Area2D\n";
export const starTells = `extends Area2D

signal taken(id: int)

func _ready():
	if multiplayer.is_server():
		body_entered.connect(_on_body_entered)

func _on_body_entered(body: Node2D):
	if not is_queued_for_deletion():
		queue_free()
		taken.emit(body.name.to_int())
`;
const withStars = change(
  owned,
  [
    COLORS,
    `const STAR := preload("res://star.tscn")\n${COLORS}var points := {}\n`,
  ],
  [
    "	$Spawner.spawn_function = make_player\n",
    "	$Spawner.spawn_function = make_player\n	$StarSpawner.spawn_function = make_star\n",
  ],
  ["	add_player(1)\n", "	add_player(1)\n	add_star()\n"],
);
export const collects = `${withStars}
func add_star():
	$StarSpawner.spawn(Vector2(randf_range(80, 880), randf_range(120, 460)))

func make_star(place: Vector2) -> Node:
	var star := STAR.instantiate()
	star.position = place
	star.taken.connect(_on_star_taken)
	return star

func _on_star_taken(id: int):
	points[id] = points.get(id, 0) + 1
	show_points.rpc(points)
	add_star.call_deferred()

@rpc("call_local", "reliable")
func show_points(all: Dictionary):
	points = all
	$Points.text = ""
	for player in $Players.get_children():
		$Points.text += "%s: %d\\n" % [player.name, points.get(player.name.to_int(), 0)]
`;
/** The buyer decides alone, so a cheater can take everything. */
export const buysOpen = `${change(collects, [
  "	multiplayer.peer_connected",
  "	$Buy.pressed.connect(buy)\n	multiplayer.peer_connected",
])}
func buy():
	make_fast.rpc(multiplayer.get_unique_id())

@rpc("any_peer", "call_local", "reliable")
func make_fast(id: int):
	$Players.get_node(str(id)).speed = 480.0
`;
export const buysChecked = change(
  buysOpen,
  [
    "	make_fast.rpc(multiplayer.get_unique_id())\n",
    `	ask_for_speed.rpc_id(1)

@rpc("any_peer", "call_local", "reliable")
func ask_for_speed():
	var id := multiplayer.get_remote_sender_id()
	if not multiplayer.is_server() or points.get(id, 0) < 3:
		return
	points[id] -= 3
	show_points.rpc(points)
	make_fast.rpc(id)
`,
  ],
  [
    '@rpc("any_peer", "call_local", "reliable")\nfunc make_fast',
    '@rpc("call_local", "reliable")\nfunc make_fast',
  ],
);
export const fast = change(
  smooth,
  ["const SPEED := 260.0\n", "var speed := 260.0\n"],
  ["* SPEED", "* speed"],
);

// ---------- 6 A slow network ----------
export const pings = `${change(owned, [
  "	multiplayer.peer_connected",
  "	$Clock.timeout.connect(_on_clock_timeout)\n	multiplayer.peer_connected",
])}
func _on_clock_timeout():
	if $Players.get_child_count() > 0 and not multiplayer.is_server():
		ping.rpc_id(1, Time.get_ticks_msec())

@rpc("any_peer", "unreliable")
func ping(sent: int):
	pong.rpc_id(multiplayer.get_remote_sender_id(), sent)

@rpc("unreliable")
func pong(sent: int):
	$Ping.text = "Ping: %d ms" % (Time.get_ticks_msec() - sent)
`;
export const pingsSlowly = change(
  pings,
  ["const PORT := 7000\n", "const PORT := 7000\nconst DELAY := 0.15\n"],
  [
    "func ping(sent: int):\n",
    "func ping(sent: int):\n	await get_tree().create_timer(DELAY).timeout\n",
  ],
  [
    "func pong(sent: int):\n",
    "func pong(sent: int):\n	await get_tree().create_timer(DELAY).timeout\n",
  ],
);
export const mainAsks = change(owned, [
  "player.set_multiplayer_authority(data.id)",
  "player.id = data.id",
]);
/** The server moves everybody, and each way takes 0.15 seconds. */
export const waits = `extends CharacterBody2D

const STEP := 260.0 / 60.0
const DELAY := 0.15
var id := 1

func _ready():
	$You.visible = id == multiplayer.get_unique_id()

func _physics_process(_delta):
	if id != multiplayer.get_unique_id():
		return
	var way := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	send(way)

func send(way: Vector2):
	await get_tree().create_timer(DELAY).timeout
	move.rpc_id(1, way)

func step(way: Vector2):
	way = way.limit_length() * STEP
	move_and_collide(Vector2(way.x, 0))
	move_and_collide(Vector2(0, way.y))

@rpc("any_peer", "call_local", "unreliable_ordered")
func move(way: Vector2):
	if multiplayer.get_remote_sender_id() != id:
		return
	step(way)
	answer.rpc(position)

@rpc("unreliable_ordered")
func answer(place: Vector2):
	await get_tree().create_timer(DELAY).timeout
	position = place
`;
export const predicts = `extends CharacterBody2D

const STEP := 260.0 / 60.0
const DELAY := 0.15
var id := 1
var number := 0
var open := []

func _ready():
	$You.visible = id == multiplayer.get_unique_id()

func _physics_process(_delta):
	if id != multiplayer.get_unique_id():
		return
	var way := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	number += 1
	if not multiplayer.is_server():
		open.append({"number": number, "way": way})
		step(way)
	send(number, way)

func send(count: int, way: Vector2):
	await get_tree().create_timer(DELAY).timeout
	move.rpc_id(1, count, way)

func step(way: Vector2):
	way = way.limit_length() * STEP
	move_and_collide(Vector2(way.x, 0))
	move_and_collide(Vector2(0, way.y))

@rpc("any_peer", "call_local", "unreliable_ordered")
func move(count: int, way: Vector2):
	if multiplayer.get_remote_sender_id() != id:
		return
	step(way)
	answer.rpc(count, position)

@rpc("unreliable_ordered")
func answer(count: int, place: Vector2):
	await get_tree().create_timer(DELAY).timeout
	position = place
	open = open.filter(func(wish): return wish.number > count)
	for wish in open:
		step(wish.way)
`;

// ---------- 7 Coming and going ----------
export const leaves = `${change(
  collects,
  [
    "	multiplayer.peer_connected.connect(_on_peer_connected)\n",
    `	$Leave.pressed.connect(leave.bind("You left the game"))
	multiplayer.peer_connected.connect(_on_peer_connected)
	multiplayer.peer_disconnected.connect(_on_peer_disconnected)
	multiplayer.server_disconnected.connect(leave.bind("The host is gone"))
	multiplayer.connection_failed.connect(leave.bind("Nobody answered"))
`,
  ],
  ["	$Menu.hide()\n", "	$Menu.hide()\n	$Leave.show()\n"],
  [
    "	peer.create_server(PORT)\n",
    `	if peer.create_server(PORT) != OK:
		$Text.text = "There is a host already"
		return
`,
  ],
)}
func _on_peer_disconnected(id: int):
	if multiplayer.is_server():
		$Players.get_node(str(id)).queue_free()

func leave(why: String):
	multiplayer.multiplayer_peer.close()
	multiplayer.multiplayer_peer = OfflineMultiplayerPeer.new()
	for thing in $Players.get_children() + $Stars.get_children():
		thing.queue_free()
	points.clear()
	$Points.text = ""
	$Text.text = why
	$Leave.hide()
	$Menu.show()
`;
export const leavesOpen = change(leaves, [
  leaves.slice(leaves.indexOf("\nfunc _on_peer_disconnected")),
  `
func _on_peer_disconnected(_id: int):
	pass

func leave(_why: String):
	pass
`,
]);
export const joinsLate = change(
  leaves,
  ["		add_player(id)\n", "		add_player(id)\n		show_points.rpc_id(id, points)\n"],
  [
    "		$Players.get_node(str(id)).queue_free()\n",
    "		$Players.get_node(str(id)).free()\n		points.erase(id)\n		show_points.rpc(points)\n",
  ],
);

// ---------- 8 The star game ----------
const lobbyBase = change(
  joinsLate,
  ["	$Leave.pressed", "	$Ready.pressed.connect(tell_ready)\n	$Leave.pressed"],
  ["	add_player(1)\n	add_star()\n", "	add_player(1)\n"],
  ["var points := {}\n", "var points := {}\nvar is_ready := {}\n"],
  ["	$Leave.show()\n", "	$Leave.show()\n	$Ready.show()\n"],
  ["	$Leave.hide()\n", "	$Leave.hide()\n	$Ready.hide()\n"],
  ["	points.clear()\n", "	points.clear()\n	is_ready.clear()\n"],
  ["		points.erase(id)\n", "		points.erase(id)\n		is_ready.erase(id)\n"],
);
export const lobbyOpen = `${lobbyBase}
func tell_ready():
	pass
`;
const lobbyPart = `
func tell_ready():
	$Ready.hide()
	be_ready.rpc_id(1)

@rpc("any_peer", "call_local", "reliable")
func be_ready():
	if not multiplayer.is_server():
		return
	is_ready[multiplayer.get_remote_sender_id()] = true
	var count := $Players.get_child_count()
	show_text.rpc("Ready: %d of %d" % [is_ready.size(), count])
	if count > 1 and is_ready.size() == count:
		begin()

func begin():
	is_ready.clear()
	points.clear()
	show_points.rpc(points)
	show_text.rpc("Go!")
	for i in 3:
		add_star()

@rpc("call_local", "reliable")
func show_text(line: String):
	$Text.text = line
`;
export const lobby = lobbyBase + lobbyPart;
export const rounds = `${change(
  lobby,
  [
    "	$Ready.pressed",
    "	$Clock.timeout.connect(_on_clock_timeout)\n	$Ready.pressed",
  ],
  ["var is_ready := {}\n", "var is_ready := {}\nvar left := 0\n"],
  ["	add_star.call_deferred()\n", "	if left > 0:\n		add_star.call_deferred()\n"],
  ['	show_text.rpc("Go!")\n', "	left = 15\n	$Clock.start()\n"],
  [
    "	is_ready.clear()\n	$Points",
    "	is_ready.clear()\n	left = 0\n	$Clock.stop()\n	$Points",
  ],
  [
    "func be_ready():\n	if not multiplayer.is_server():\n",
    "func be_ready():\n	if not multiplayer.is_server() or left > 0:\n",
  ],
)}
func _on_clock_timeout():
	left -= 1
	show_text.rpc("Time: %d" % left)
	if left == 0:
		finish()

func finish():
	$Clock.stop()
	for star in $Stars.get_children():
		star.queue_free()
	var best := 0
	var winner := "Nobody"
	for id in points:
		if points[id] == best and best > 0:
			winner += " and %d" % id
		elif points[id] > best:
			best = points[id]
			winner = str(id)
	show_text.rpc("Winner: " + winner)
	ask_again.rpc()

@rpc("call_local", "reliable")
func ask_again():
	$Ready.show()
`;

// ---------- The files of each task ----------
const list = [players, spawner("Spawner", "Players"), ...menu];
const score = label(
  "Points",
  700,
  32,
  220,
  160,
  "",
  "horizontal_alignment = 2",
);
const stars = [node("Stars", "Node2D"), spawner("StarSpawner", "Stars")];
const chat = [
  label("Lines", 40, 330, 600, 130, "", "vertical_alignment = 2"),
  node(
    "Chat",
    "LineEdit",
    `${size(40, 468, 420, 44)}\ntheme_override_font_sizes/font_size = 24\nplaceholder_text = "Write something, and press Enter"`,
  ),
];
const buy = button("Buy", 40, 460, 340, "Speed for 3 stars");
const clock = (more) => node("Clock", "Timer", more);
const hidden = "visible = false";
const leave = button("Leave", 760, 460, 160, "Leave", ".", hidden);
const ready = button("Ready", 380, 440, 200, "Ready", ".", hidden);
const starFiles = { "star.tscn": star, "star.gd": starTells };
const all = [...list, ...stars, score];
const same = (files, start, end) => ({
  start: { ...files, ...start },
  end: { ...files, ...end },
});
const moving = {
  "player.tscn": player({ share: byGoal }),
  "player.gd": smooth,
};
const lonely = scene(
  [
    garden,
    ...fence,
    `[node name="Player" parent="." instance=ExtResource("player_scene")]\n${at(480, 290)}`,
    text,
  ],
  [edge],
  mainWith,
);

export const projects = {
  "1-s1": same(
    {
      "main.tscn": lonely,
      "player.tscn": player({ script: true }).replace(
        /\n\[node name="You"[\s\S]*?\n(?=\n|$)/,
        "",
      ),
      "player.gd": alone,
    },
    { "main.gd": mainEmpty },
    { "main.gd": which },
  ),
  "1-s2": same(
    { "main.tscn": main(menu) },
    { "main.gd": mainEmpty },
    { "main.gd": connected },
  ),
  "2-s1": same(
    { "player.tscn": player({ script: false }) },
    { "main.tscn": main([players, ...menu]), "main.gd": connected },
    { "main.tscn": main(list), "main.gd": spawns },
  ),
  "2-s2": same(
    { "main.tscn": main(list), "player.tscn": player() },
    { "main.gd": spawns, "player.gd": alone },
    { "main.gd": owned, "player.gd": ownPlayer },
  ),
  "3-s1": same(
    { "main.tscn": main(list), "main.gd": owned, "player.gd": ownPlayer },
    { "player.tscn": player() },
    { "player.tscn": player({ share: byPosition }) },
  ),
  "3-s2": same(
    { "main.tscn": main(list), "main.gd": owned },
    { "player.tscn": player({ share: byPosition }), "player.gd": ownPlayer },
    { "player.tscn": player({ share: byGoal }), "player.gd": smooth },
  ),
  "4-s1": same(
    {
      "main.tscn": main(list),
      "main.gd": owned,
      "player.tscn": player({ share: byGoal, waves: true }),
    },
    { "player.gd": smooth },
    { "player.gd": waves },
  ),
  "4-s2": same(
    { "main.tscn": main([...list, ...chat]), ...moving },
    { "main.gd": owned },
    { "main.gd": chats },
  ),
  "5-s1": same(
    { "main.tscn": main(all), "star.tscn": star, ...moving },
    { "main.gd": owned, "star.gd": starOpen },
    { "main.gd": collects, "star.gd": starTells },
  ),
  "5-s2": same(
    {
      "main.tscn": main([...all, buy]),
      ...starFiles,
      ...moving,
      "player.gd": fast,
    },
    { "main.gd": buysOpen },
    { "main.gd": buysChecked },
  ),
  "6-s1": same(
    {
      "main.tscn": main([
        ...list,
        clock("wait_time = 0.5\nautostart = true"),
        label("Ping", 700, 32, 220, 40, "", "horizontal_alignment = 2"),
      ]),
      ...moving,
    },
    { "main.gd": owned },
    { "main.gd": pingsSlowly },
  ),
  "6-s2": same(
    {
      "main.tscn": main(list),
      "main.gd": mainAsks,
      "player.tscn": player(),
    },
    { "player.gd": waits },
    { "player.gd": predicts },
  ),
  "7-s1": same(
    { "main.tscn": main([...all, leave]), ...starFiles, ...moving },
    { "main.gd": leavesOpen },
    { "main.gd": leaves },
  ),
  "7-s2": same(
    { "main.tscn": main([...all, leave]), ...starFiles, ...moving },
    { "main.gd": leaves },
    { "main.gd": joinsLate },
  ),
  "8-s1": same(
    { "main.tscn": main([...all, leave, ready]), ...starFiles, ...moving },
    { "main.gd": lobbyOpen },
    { "main.gd": lobby },
  ),
  "8-s2": same(
    {
      "main.tscn": main([...all, leave, ready, clock("")]),
      ...starFiles,
      ...moving,
    },
    { "main.gd": lobby },
    { "main.gd": rounds },
  ),
};
/** All files of a task, with the pictures that it needs from start to end. */
export function filesOf(task, when = "start") {
  const { start, end } = projects[task];
  const all = Object.values(start).concat(Object.values(end)).join("");
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(([name]) =>
        all.includes("res://" + name),
      ),
    ),
    ...{ start, end }[when],
  };
}
export const renderer = () => "gl_compatibility";
