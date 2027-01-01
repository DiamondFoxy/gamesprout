// The projects of the course Racing Game in Godot: a small car race around a lake. The cars are
// bodies with real wheels and springs, and the road grows along a curve. Everything is built from
// simple shapes, so no model has to be downloaded. Each task adds one part of the game.
// The lessons, the videos and the downloads all use these files.
import { build3d } from "./forest.mjs";
import { text, TASKS } from "./mobile.mjs";

export { TASKS };
const { at, copy, look, looks, node, scene, script, solid } = build3d;
Object.assign(looks, {
  meadow: ["0.36, 0.6, 0.3"],
  road: ["0.25, 0.26, 0.3"],
  water: ["0.25, 0.55, 0.78"],
  tire: ["0.1, 0.1, 0.12"],
  glass: ["0.6, 0.82, 0.95"],
  white: ["0.95, 0.95, 0.95"],
  red: ["0.85, 0.2, 0.18"],
  blue: ["0.2, 0.42, 0.82"],
  yellow: ["0.95, 0.75, 0.15"],
  turbo: ["0.3, 0.9, 1", 1.5],
});
/** The middle of the road: points, and how the curve leaves them */
const ROAD = [
  [0, 30, 14, 0],
  [34, 22, 9, -9],
  [40, -4, 0, -12],
  [18, -16, -10, -2],
  [2, -28, -9, -6],
  [-22, -30, -12, 2],
  [-38, -12, -1, 12],
  [-30, 10, 6, 10],
  [0, 30, 14, 0],
];
const curve = (() => {
  const points = ROAD.flatMap(([x, z, dx, dz]) => [
    ...[-dx, 0, -dz],
    ...[dx, 0, dz],
    ...[x, 0, z],
  ]);
  return `[sub_resource type="Curve3D" id="way"]\n_data = {\n"points": PackedVector3Array(${points.join(", ")}),\n"tilts": PackedFloat32Array(${ROAD.map(() => 0).join(", ")})\n}\npoint_count = ${ROAD.length}`;
})();
const WORLD = [
  '[sub_resource type="ProceduralSkyMaterial" id="sky_look"]\nsky_top_color = Color(0.28, 0.52, 0.85, 1)\nsky_horizon_color = Color(0.82, 0.87, 0.9, 1)\nground_horizon_color = Color(0.6, 0.72, 0.55, 1)',
  '[sub_resource type="Sky" id="sky"]\nsky_material = SubResource("sky_look")',
  '[sub_resource type="Environment" id="world"]\nbackground_mode = 2\nsky = SubResource("sky")\nambient_light_source = 2\nambient_light_color = Color(0.75, 0.82, 0.9, 1)\nambient_light_energy = 0.7\ntonemap_mode = 2',
];
/** Trees on the meadow, away from the road, always at the same places */
const trees = () =>
  [
    ...[
      [14, 8],
      [-14, 16],
      [-16, -2],
      [12, -40],
      [52, 12],
      [50, -16],
      [24, 40],
      [-8, 44],
    ],
    ...[
      [-34, 30],
      [-52, 4],
      [-50, -22],
      [-36, -42],
      [-6, -44],
      [34, -32],
      [46, 34],
      [-24, 40],
    ],
  ].map(([x, z], n) =>
    node(
      "Tree" + (n + 1),
      "StaticBody3D",
      at([x, 0, z]),
      look("Trunk", "tube", [0.7, 2], [0, 1, 0], "trunk"),
      look("Low", "tube", [4, 3, 0.4], [0, 3, 0], n % 2 ? "leaf" : "leaf2"),
      look(
        "High",
        "tube",
        [2.9, 2.8, 0],
        [0, 4.9, 0],
        n % 2 ? "leaf" : "leaf2",
      ),
      solid("tube", [0.9, 4], [0, 2, 0]),
    ),
  );
const label = (name, [x, y, w, h], size, words, more = []) =>
  node(name, "Label", [
    `offset_left = ${x}.0`,
    `offset_top = ${y}.0`,
    `offset_right = ${x + w}.0`,
    `offset_bottom = ${y + h}.0`,
    "theme_override_colors/font_outline_color = Color(0.1, 0.12, 0.18, 1)",
    "theme_override_constants/outline_size = 8",
    `theme_override_font_sizes/font_size = ${size}`,
    `text = "${words}"`,
    ...more,
  ]);
const middle = ["horizontal_alignment = 1", "vertical_alignment = 1"];

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const grip = from("2-s2");
  const laps = from("3-s1");
  const times = from("3-s2");
  const count = from("4-s1");
  const rescue = from("4-s2");
  const robots = from("5-s1");
  const moods = from("5-s2");
  const places = from("6-s1");
  const drift = from("7-s1");
  const turbo = from("7-s2");
  const spirit = from("8-s1");
  const over = from("8-s2");

  const car = text(
    "extends VehicleBody3D",
    "# A car with four wheels and springs." +
      (robots ? " A player or the computer drives it." : ""),
    "",
    "const POWER := 1400.0",
    "const TOP := 22.0 # Meters in a second",
    "const TURN := 0.55",
    "",
    robots && "@export var human := true",
    robots && "@export var paint := Color.CRIMSON",
    moods && "@export var skill := 1.0 # 1 drives as fast as the player can.",
    moods && "@export var lane := 0.0 # Meters beside the middle of the road",
    robots && "",
    grip && '@onready var road: Path3D = $"../../Road"',
    grip && "",
    count && "var ready_to_go := false",
    laps && "var lap := 0",
    laps && "var gate := 0 # The next gate that counts",
    rescue && "var stuck := 0.0 # Seconds without moving",
    turbo && "var boost := 0.0 # Seconds of turbo that are left",
    (count || laps || rescue || turbo) && "",
    robots && [
      "func _ready():",
      "	var look := StandardMaterial3D.new()",
      "	look.albedo_color = paint",
      "	$Body.material_override = look",
      "",
    ],
    "func _physics_process(delta):",
    count && ["	if not ready_to_go:", "		brake = 30.0", "		return"],
    robots
      ? [
          "	var wish := ask_player() if human else ask_computer()",
          "	drive(wish.x, wish.y, delta)",
        ]
      : [
          '	var turn := Input.get_axis("ui_right", "ui_left")',
          '	var gas := Input.get_axis("ui_down", "ui_up")',
          "	drive(turn, gas, delta)",
        ],
    rescue && "	look_for_trouble(delta)",
    drift && '	slide(human and Input.is_action_pressed("ui_accept"))',
    robots && [
      "",
      "func ask_player() -> Vector2:",
      '	return Vector2(Input.get_axis("ui_right", "ui_left"), Input.get_axis("ui_down", "ui_up"))',
      "",
      "func ask_computer() -> Vector2:",
      "	# Look at a point of the road that lies ahead, and steer towards it.",
      "	var ahead: float = road.curve.get_closest_offset(global_position) + 6.0 + linear_velocity.length() * 0.45",
      "	var goal: Vector3 = road.curve.sample_baked(fmod(ahead, road.curve.get_baked_length()))",
      moods && "	goal += linear_velocity.normalized().cross(Vector3.UP) * lane",
      "	var side := to_local(goal).normalized().x",
      "	if to_local(goal).z < 0.0: # It looks the wrong way.",
      "		side = signf(side)",
      "	var gas := 1.0 - minf(absf(side) * 1.2, 0.7)",
      moods
        ? "	return Vector2(side * 2.5, gas * skill)"
        : "	return Vector2(side * 2.5, gas)",
    ],
    "",
    "func drive(turn: float, gas: float, delta: float):",
    "	var speed := linear_velocity.length()",
    "	steering = move_toward(steering, clampf(turn, -1, 1) * TURN * (1.0 - speed / 45.0), 2.5 * delta)",
    "	var top := TOP",
    grip && ["	if off_road():", "		top = TOP * 0.45"],
    turbo && [
      "	boost -= delta",
      "	if boost > 0.0:",
      "		top = TOP * 1.5",
      "		gas = 2.0",
    ],
    "	engine_force = gas * POWER if speed < top else 0.0",
    "	brake = 12.0 if speed > top or gas == 0.0 else 0.0",
    grip && [
      "",
      "func off_road() -> bool:",
      "	var nearest := road.curve.get_closest_point(global_position)",
      "	return Vector2(nearest.x, nearest.z).distance_to(Vector2(global_position.x, global_position.z)) > 4.0",
    ],
    rescue && [
      "",
      "func look_for_trouble(delta):",
      "	var flipped := global_basis.y.y < 0.3",
      "	if linear_velocity.length() > 1.0 and not flipped:",
      "		stuck = 0.0",
      "		return",
      "	stuck += delta",
      "	if stuck > 2.5 or (flipped and stuck > 1.0):",
      "		stuck = 0.0",
      "		back_to_road()",
      "",
      "func back_to_road():",
      "	var way: float = road.curve.get_closest_offset(global_position)",
      "	var place: Vector3 = road.curve.sample_baked(way)",
      "	var next: Vector3 = road.curve.sample_baked(fmod(way + 2.0, road.curve.get_baked_length()))",
      "	linear_velocity = Vector3.ZERO",
      "	angular_velocity = Vector3.ZERO",
      "	global_position = place + Vector3.UP",
      "	look_at(next + Vector3.UP, Vector3.UP, true)",
      "",
      "func _unhandled_input(event):",
      robots
        ? "	if human and event is InputEventKey and event.pressed and event.keycode == KEY_R:"
        : "	if event is InputEventKey and event.pressed and event.keycode == KEY_R:",
      "		back_to_road()",
    ],
    drift && [
      "",
      "func slide(on: bool):",
      "	for wheel in [$BackLeft, $BackRight]:",
      "		wheel.wheel_friction_slip = 1.7 if on else 3.0",
      "	$Smoke.emitting = on and linear_velocity.length() > 6.0",
    ],
  );
  const main = text(
    "extends Node3D",
    "# The race: laps" +
      (times ? ", times" : "") +
      (places ? " and places." : "."),
    "",
    (laps || over) && "const LAPS := 3",
    "const GATES := 6 # The road is cut into so many parts.",
    times && 'const FILE := "user://best.txt"',
    "",
    times && "var time := 0.0 # Of this lap",
    times && "var best := 0.0",
    count && "var running := false",
    spirit &&
      "var trail: Array[Transform3D] = [] # Where the player was in this lap",
    spirit && "var best_trail: Array[Transform3D] = []",
    (times || count) && "",
    "@onready var road: Curve3D = $Road.curve",
    robots
      ? "@onready var cars := $Cars.get_children()"
      : "@onready var cars := [$Cars/Car]",
    "@onready var player: VehicleBody3D = $Cars/Car",
    (times || count) && "",
    (times || count) && "func _ready():",
    times && [
      "	if FileAccess.file_exists(FILE):",
      "		best = float(FileAccess.get_file_as_string(FILE))",
      '		$Screen/Best.text = "Best: %.2f" % best',
    ],
    count && "	count_down()",
    "",
    "func _physics_process(delta):",
    count && ["	if not running:", "		return"],
    "	for car in cars:",
    "		look_for_gate(car)",
    times && ["	time += delta", '	$Screen/Time.text = "%.2f" % time'],
    '	$Screen/Lap.text = "Lap %d of %d" % [mini(player.lap + 1, LAPS), LAPS]',
    '	$Screen/Speed.text = "%d km/h" % (player.linear_velocity.length() * 3.6)',
    places && '	$Screen/Place.text = "Place %d" % place_of(player)',
    spirit && "	follow_trail()",
    "",
    "func look_for_gate(car):",
    "	var way: float = road.get_closest_offset(car.global_position) / road.get_baked_length()",
    "	# The gates count only in the right order, so nobody can cut the lake.",
    "	if int(way * GATES) != (car.gate + 1) % GATES:",
    "		return",
    "	car.gate += 1",
    "	if car.gate == GATES:",
    "		car.gate = 0",
    "		car.lap += 1",
    times && ["		if car == player:", "			finish_lap()"],
    over && ["		if car == player and car.lap == LAPS:", "			finish_race()"],
    times && [
      "",
      "func finish_lap():",
      "	if best == 0.0 or time < best:",
      "		best = time",
      spirit && "		best_trail = trail.duplicate()",
      "		FileAccess.open(FILE, FileAccess.WRITE).store_string(str(best))",
      '		$Screen/Best.text = "Best: %.2f" % best',
      "	time = 0.0",
      spirit && "	trail.clear()",
    ],
    count && [
      "",
      "func count_down():",
      '	for words in ["3", "2", "1", "Go!"]:',
      "		$Screen/Count.text = words",
      '		if words == "Go!":',
      "			running = true",
      "			for car in cars:",
      "				car.ready_to_go = true",
      "		await get_tree().create_timer(1.0).timeout",
      '	$Screen/Count.text = ""',
    ],
    places && [
      "",
      "func way_of(car) -> float:",
      "	var length := road.get_baked_length()",
      "	var way := road.get_closest_offset(car.global_position)",
      "	# Just before the line, the last gate has counted already.",
      "	if car.gate == 0 and way > length / 2:",
      "		way -= length",
      "	return car.lap * length + way",
      "",
      "func place_of(car) -> int:",
      "	return 1 + cars.filter(func(other): return way_of(other) > way_of(car)).size()",
    ],
    spirit && [
      "",
      "func follow_trail():",
      "	trail.append(player.global_transform)",
      "	$Ghost.visible = trail.size() < best_trail.size()",
      "	if $Ghost.visible:",
      "		$Ghost.global_transform = best_trail[trail.size()]",
    ],
    over && [
      "",
      "func finish_race():",
      "	running = false",
      "	player.human = false # The computer drives on.",
      '	$Screen/Count.text = "Place %d\\nEnter: once more" % place_of(player)',
      "",
      "func _unhandled_input(event):",
      "	if player.lap >= LAPS and event is InputEventKey and event.pressed and event.keycode == KEY_ENTER:",
      "		get_tree().reload_current_scene()",
    ],
  );
  const cameraScript = text(
    "extends Camera3D",
    "# Follows the car from behind, a little late.",
    "",
    '@onready var car: VehicleBody3D = $"../Cars/Car"',
    "",
    "func _physics_process(delta):",
    "	var place := car.global_position - car.global_basis.z * 7.0 + Vector3.UP * 3.2",
    "	global_position = global_position.lerp(place, 1.0 - exp(-5.0 * delta))",
    "	look_at(car.global_position + Vector3.UP)",
    "	fov = 65.0 + car.linear_velocity.length() * 0.9",
  );
  const map = text(
    "extends Control",
    "# A small map: the road, and a dot for each car.",
    "",
    "const SIZE := 1.6 # Pixels for a meter",
    "",
    '@onready var road: Curve3D = $"../../Road".curve',
    '@onready var cars := $"../../Cars".get_children()',
    "",
    "func _process(_delta):",
    "	queue_redraw()",
    "",
    "func on_map(place: Vector3) -> Vector2:",
    "	return size / 2 + Vector2(place.x, place.z) * SIZE",
    "",
    "func _draw():",
    "	var line := PackedVector2Array()",
    "	for place in road.get_baked_points():",
    "		line.append(on_map(place))",
    "	draw_polyline(line, Color(1, 1, 1, 0.8), 6.0)",
    "	for car in cars:",
    "		draw_circle(on_map(car.global_position), 5.0, car.paint)",
  );
  const pad = text(
    "extends Area3D",
    "",
    "func _ready():",
    "	body_entered.connect(_on_body_entered)",
    "",
    "func _on_body_entered(body):",
    "	if body is VehicleBody3D:",
    "		body.boost = 1.2",
  );
  const wheel = (name, x, z) => {
    const front = z > 0;
    return node(
      name,
      "VehicleWheel3D",
      [
        ...at([x, 0.35, z]),
        from("1-s1") &&
          (front ? "use_as_steering = true" : "use_as_traction = true"),
        "wheel_radius = 0.35",
        "wheel_rest_length = 0.15",
        "wheel_friction_slip = 3.0",
        "wheel_roll_influence = 0.05",
        "suspension_stiffness = 60.0",
        "damping_compression = 2.0",
        "damping_relaxation = 2.4",
      ],
      look("Look", "tube", [0.7, 0.3], [0, 0, 0], "tire", [0, 0, 90]),
    );
  };
  const shell = (body = "red") => [
    look("Body", "box", [1.5, 0.5, 3], [0, 0.65, 0], body),
    look("Cabin", "box", [1.1, 0.45, 1.3], [0, 1.1, -0.2], "glass"),
    look("LightLeft", "ball", [0.28], [0.5, 0.7, 1.45], "white"),
    look("LightRight", "ball", [0.28], [-0.5, 0.7, 1.45], "white"),
  ];
  const carScene = scene(
    node(
      "Car",
      "VehicleBody3D",
      [
        from("1-s1") && script("car.gd"),
        "mass = 400.0",
        "center_of_mass_mode = 1",
        "center_of_mass = Vector3(0, -0.1, 0)",
      ],
      solid("box", [1.5, 0.6, 3], [0, 0.65, 0]),
      ...shell(),
      wheel("FrontLeft", 0.75, 1),
      wheel("FrontRight", -0.75, 1),
      wheel("BackLeft", 0.75, -1),
      wheel("BackRight", -0.75, -1),
      given("7-s1") &&
        node("Smoke", "CPUParticles3D", [
          "position = Vector3(0, 0.2, -1.3)",
          "emitting = false",
          "amount = 40",
          "lifetime = 0.7",
          "local_coords = false",
          'mesh = SubResource("puff")',
          "direction = Vector3(0, 1, -1)",
          "spread = 40.0",
          "gravity = Vector3(0, 1, 0)",
          "initial_velocity_min = 1.0",
          "initial_velocity_max = 2.0",
          "scale_amount_min = 0.5",
          "scale_amount_max = 1.4",
        ]),
    ),
    given("7-s1")
      ? [
          '[sub_resource type="StandardMaterial3D" id="puff_look"]\ntransparency = 1\nalbedo_color = Color(0.9, 0.9, 0.92, 0.45)\n\n[sub_resource type="SphereMesh" id="puff"]\nmaterial = SubResource("puff_look")\nradius = 0.25\nheight = 0.5',
        ]
      : [],
  );
  const padScene = scene(
    node(
      "Pad",
      "Area3D",
      from("7-s2") && script("pad.gd"),
      look("Look", "box", [3, 0.06, 3], [0, 0.06, 0], "turbo"),
      solid("box", [3, 2, 3], [0, 1, 0]),
    ),
  );
  const START = [0, 0.1, 31.8];
  const turn = [0, 90, 0];
  const mainScene = scene(
    node(
      "Main",
      "Node3D",
      from("3-s1") && script("race.gd"),
      node("World", "WorldEnvironment", 'environment = SubResource("world")'),
      node("Sun", "DirectionalLight3D", [
        "rotation = Vector3(-0.85, 0.6, 0)",
        "light_color = Color(1, 0.95, 0.85, 1)",
        "light_energy = 1.1",
        "shadow_enabled = true",
        "directional_shadow_max_distance = 90.0",
      ]),
      node(
        "Meadow",
        "StaticBody3D",
        [],
        look("Look", "box", [400, 1, 400], [0, -0.5, 0], "meadow"),
        solid("box", [400, 1, 400], [0, -0.5, 0]),
        look("Lake", "tube", [26, 0.04], [-4, 0.01, -4], "water"),
      ),
      ...trees(),
      given("2-s1") &&
        node(
          "Road",
          "Path3D",
          'curve = SubResource("way")',
          node("Shape", "CSGPolygon3D", [
            "polygon = PackedVector2Array(-4, 0, -4, 0.04, 4, 0.04, 4, 0)",
            ...(from("2-s1")
              ? [
                  "mode = 2",
                  'path_node = NodePath("..")',
                  "path_interval = 1.0",
                  "path_rotation = 2",
                  "path_joined = true",
                ]
              : []),
            'material = SubResource("road_look")',
          ]),
          look("Line", "box", [0.8, 0.02, 8], [2.5, 0.05, 30], "white"),
        ),
      node(
        "Cars",
        "Node3D",
        [],
        copy("Car", "car.tscn", at(START, turn)),
        robots &&
          copy("Blue", "car.tscn", [
            ...at([-4, 0.1, 28.2], turn),
            "human = false",
            "paint = Color(0.2, 0.42, 0.82, 1)",
            moods && "skill = 0.9",
            moods && "lane = -1.8",
          ]),
        robots &&
          copy("Yellow", "car.tscn", [
            ...at([-8, 0.1, 31.8], turn),
            "human = false",
            "paint = Color(0.95, 0.75, 0.15, 1)",
            moods && "skill = 0.8",
            moods && "lane = 1.8",
          ]),
      ),
      given("7-s2") &&
        node(
          "Pads",
          "Node3D",
          [],
          copy("Pad1", "pad.tscn", at([41, 0, 2])),
          copy("Pad2", "pad.tscn", at([-37, 0, -8], [0, 10, 0])),
        ),
      given("8-s1") &&
        node(
          "Ghost",
          "Node3D",
          "visible = false",
          ...shell("blue").map((one) => ({
            ...one,
            props: [...one.props, "transparency = 0.65"],
          })),
        ),
      node("Camera", "Camera3D", [
        from("1-s2") && script("camera.gd"),
        ...at([-9, 5, 42], [-20, -30, 0]),
        "fov = 65.0",
      ]),
      given("3-s1") &&
        node(
          "Screen",
          "CanvasLayer",
          [],
          label("Lap", [20, 12, 220, 36], 26, "Lap 1 of 3"),
          label("Speed", [20, 490, 220, 36], 26, "0 km/h"),
          given("3-s2") &&
            label("Time", [400, 12, 160, 44], 32, "0.00", middle),
          given("3-s2") &&
            label("Best", [20, 46, 220, 32], 22, "No best lap yet"),
          given("4-s1") && label("Count", [180, 180, 600, 160], 72, "", middle),
          given("6-s1") &&
            label("Place", [770, 490, 170, 36], 26, "Place 1", [
              "horizontal_alignment = 2",
            ]),
          given("6-s2") &&
            node("Map", "Control", [
              from("6-s2") && script("map.gd"),
              "offset_left = 780.0",
              "offset_top = 10.0",
              "offset_right = 940.0",
              "offset_bottom = 150.0",
            ]),
        ),
    ),
    [
      ...WORLD,
      ...(given("2-s1")
        ? [
            curve,
            '[sub_resource type="StandardMaterial3D" id="road_look"]\nalbedo_color = Color(0.25, 0.26, 0.3, 1)\nroughness = 0.95',
          ]
        : []),
    ],
  );
  const all = {
    "main.tscn": mainScene,
    "car.tscn": carScene,
    "car.gd": from("1-s1") && car,
    "camera.gd": from("1-s2") && cameraScript,
    "race.gd": from("3-s1") && main,
    "map.gd": from("6-s2") && map,
    "pad.tscn": given("7-s2") && padScene,
    "pad.gd": from("7-s2") && pad,
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export const projects = Object.fromEntries(
  TASKS.slice(0, 16).map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
export const filesOf = (task, when = "start") => projects[task][when];
export const renderer = () => "forward_plus";
export const settingsOf = () =>
  '\n[application]\n\nconfig/name="Around the Lake"\nrun/main_scene="res://main.tscn"\n\n[physics]\n\n3d/physics_engine="Jolt Physics"\n';
