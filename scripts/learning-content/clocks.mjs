// The projects of the course Point-and-Click Adventure in Godot: Pip, a mouse, wants to repair the
// big clock of an old shop before the morning. Each task adds one part of the game.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";
import { box, label, node, ref, scene, script } from "./scenes.mjs";

export { TASKS };
const dark =
  'stroke="#2c1f2b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const clockFace = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fbf1d6" ${dark}/>` +
  Array.from({ length: 12 }, (_, n) => {
    const a = (n * Math.PI) / 6;
    return `<path d="M${(x + Math.sin(a) * r * 0.8).toFixed(1)} ${(y - Math.cos(a) * r * 0.8).toFixed(1)}L${(x + Math.sin(a) * r * 0.92).toFixed(1)} ${(y - Math.cos(a) * r * 0.92).toFixed(1)}" stroke="#2c1f2b" stroke-width="${n % 3 ? 2 : 4}"/>`;
  }).join("");
const room = (wall, paper, floor, more) =>
  svg(
    960,
    540,
    `<rect width="960" height="540" fill="${wall}"/>` +
      Array.from(
        { length: 16 },
        (_, n) =>
          `<path d="M${n * 64 + 32} 0v380" stroke="${paper}" stroke-width="14"/>`,
      ).join("") +
      `<rect y="380" width="960" height="160" fill="${floor}"/><path d="M0 380h960" ${dark}/>` +
      [420, 470]
        .map(
          (y) =>
            `<path d="M0 ${y}h960" stroke="#2c1f2b" stroke-opacity=".25" stroke-width="3"/>`,
        )
        .join("") +
      more,
  );
const gear = (color, more = "") =>
  svg(
    56,
    56,
    Array.from(
      { length: 8 },
      (_, n) =>
        `<rect x="22" y="2" width="12" height="14" fill="${color}" ${dark} transform="rotate(${n * 45} 28 28)"/>`,
    ).join("") +
      `<circle cx="28" cy="28" r="18" fill="${color}" ${dark}/><circle cx="28" cy="28" r="6" fill="#2c1f2b"/>${more}`,
  );
export const pictures = {
  "shop.svg": room(
    "#5b4560",
    "#664e6b",
    "#7c573f",
    `<path d="M560 250h180v130H560z" fill="#8a5f3f" ${dark}/><path d="M540 236h220v18H540z" fill="#a8743f" ${dark}/>`,
  ),
  "workshop.svg": room(
    "#3f5560",
    "#48606c",
    "#6b5142",
    `<path d="M330 270h260v20H330zM350 290v90M570 290v90" fill="#a8743f" ${dark}/><path d="M120 70h150v130H120z" fill="#1c2b4a" ${dark}/><circle cx="220" cy="110" r="16" fill="#f4eecb"/><path d="M195 70v130M120 135h150" ${dark}/>`,
  ),
  "pip.svg": svg(
    76,
    100,
    `<path d="M14 88Q-4 92 6 70" fill="none" stroke="#c9a0a6" stroke-width="6" stroke-linecap="round"/><path d="M18 94V62q20-14 40 0v32z" fill="#3f7f8a" ${dark}/><circle cx="18" cy="20" r="15" fill="#b9aeb5" ${dark}/><circle cx="58" cy="20" r="15" fill="#b9aeb5" ${dark}/><circle cx="18" cy="20" r="7" fill="#e6bfc4"/><circle cx="58" cy="20" r="7" fill="#e6bfc4"/><ellipse cx="38" cy="42" rx="24" ry="21" fill="#b9aeb5" ${dark}/><circle cx="42" cy="38" r="3.4" fill="#2c1f2b"/><circle cx="56" cy="38" r="3.4" fill="#2c1f2b"/><circle cx="62" cy="48" r="5" fill="#2c1f2b"/>`,
  ),
  "clock.svg": svg(
    150,
    320,
    `<path d="M14 316V70q61-90 122 0v246z" fill="#8a5a33" ${dark}/>${clockFace(75, 92, 46)}<rect x="40" y="160" width="70" height="130" rx="8" fill="#3a2a28" ${dark}/>`,
  ),
  "pot.svg": svg(
    70,
    92,
    `<path d="M35 52Q10 40 12 12q20 6 23 34 2-32 24-38 2 30-24 44z" fill="#5f9a58" ${dark}/><path d="M10 52h50l-8 36H18z" fill="#c76a4a" ${dark}/>`,
  ),
  "drawer.svg": svg(
    130,
    50,
    `<rect x="3" y="3" width="124" height="44" rx="4" fill="#a8743f" ${dark}/><circle cx="65" cy="22" r="6" fill="#f0c65a" ${dark}/><path d="M65 26v10" ${dark}/>`,
  ),
  "drawer-open.svg": svg(
    130,
    50,
    `<rect x="3" y="3" width="124" height="44" rx="4" fill="#2c1f2b" ${dark}/><path d="M3 24h124v23H3z" fill="#a8743f" ${dark}/>`,
  ),
  "cuckoo.svg": svg(
    96,
    96,
    `<path d="M8 44L48 8l40 36v46H8z" fill="#a8743f" ${dark}/><circle cx="48" cy="52" r="20" fill="#2c1f2b" ${dark}/><circle cx="48" cy="54" r="12" fill="#7fb4d8" ${dark}/><path d="M56 54l14 4-14 5z" fill="#f0a63a" ${dark}/><circle cx="50" cy="50" r="2.4" fill="#2c1f2b"/>`,
  ),
  "door.svg": svg(
    110,
    200,
    `<rect x="4" y="4" width="102" height="194" fill="#6b4433" ${dark}/><rect x="18" y="20" width="74" height="70" fill="#7d5340" ${dark}/><rect x="18" y="106" width="74" height="74" fill="#7d5340" ${dark}/><circle cx="92" cy="102" r="6" fill="#f0c65a" ${dark}/>`,
  ),
  "painting.svg": svg(
    140,
    110,
    `<rect x="4" y="4" width="132" height="102" fill="#d8a13c" ${dark}/><rect x="16" y="16" width="108" height="78" fill="#f3d9b0" ${dark}/>${clockFace(50, 50, 24)}<path d="M50 50V34M50 50l11 7" ${dark}/><path d="M84 74h30q0 16-15 16T84 74zM92 66q-4-8 2-12M104 66q-4-8 2-12" fill="#fff" ${dark}/>`,
  ),
  "key.svg": svg(
    56,
    30,
    `<circle cx="14" cy="15" r="10" fill="#f0c65a" ${dark}/><circle cx="14" cy="15" r="3" fill="#2c1f2b"/><path d="M24 15h26v9M42 15v7" fill="none" stroke="#2c1f2b" stroke-width="9" stroke-linecap="round"/><path d="M24 15h26v9M42 15v7" fill="none" stroke="#f0c65a" stroke-width="4" stroke-linecap="round"/>`,
  ),
  "gear-rusty.svg": gear(
    "#a8653f",
    '<path d="M16 20l8 6M34 38l8-4M20 38l5-3" stroke="#7a4327" stroke-width="4"/>',
  ),
  "gear.svg": gear("#f0c65a"),
  "oil.svg": svg(
    50,
    56,
    `<path d="M10 24h26v28H10z" fill="#4f8fb0" ${dark}/><path d="M16 24l6-12h4l4 12M26 14L46 6" fill="#9fc4d6" ${dark}/>`,
  ),
  "pendulum.svg": svg(
    44,
    86,
    `<path d="M22 4v56" stroke="#2c1f2b" stroke-width="7" stroke-linecap="round"/><circle cx="22" cy="66" r="16" fill="#f0c65a" ${dark}/>`,
  ),
};
const outline = [
  "theme_override_colors/font_outline_color = Color(0.17, 0.12, 0.17, 1)",
  "theme_override_constants/outline_size = 8",
];
const own = {
  bag:
    '[sub_resource type="StyleBoxFlat" id="bag"]\nbg_color = Color(0.17, 0.12, 0.17, 0.9)\nborder_color = Color(0.94, 0.78, 0.35, 1)\n' +
    ["left", "top", "right", "bottom"]
      .map((side) => `border_width_${side} = 3`)
      .join("\n") +
    "\n" +
    ["top_left", "top_right", "bottom_right", "bottom_left"]
      .map((corner) => `corner_radius_${corner} = 10`)
      .join("\n"),
};

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const spots = from("1-s2");
  const look = from("2-s1");
  const arrive = from("2-s2");
  const take = from("3-s1");
  const bag = from("3-s2");
  const usable = from("4-s1");
  const combine = from("4-s2");
  const doors = from("5-s1");
  const memory = from("5-s2");
  const hands = from("6-s1");
  const hints = from("6-s2");
  const show = from("7-s1");
  const quick = from("7-s2");
  const saves = from("8-s1");
  const ends = from("8-s2");

  const pip = text(
    "extends Sprite2D",
    "# Pip walks to where you have clicked.",
    "",
    arrive && ["signal arrived", ""],
    quick ? "var speed := 260.0" : "const SPEED := 260.0",
    "",
    "var goal := position",
    arrive && "var walking := false",
    "",
    "func _process(delta):",
    arrive && ["	if not walking:", "		return"],
    `	position = position.move_toward(goal, ${quick ? "speed" : "SPEED"} * delta)`,
    "	if position != goal:",
    "		flip_h = goal.x < position.x",
    "		rotation = sin(Time.get_ticks_msec() / 60.0) * 0.06 # Small steps",
    arrive
      ? ["	else:", "		rotation = 0.0", "		walking = false", "		arrived.emit()"]
      : ["	else:", "		rotation = 0.0"],
    "",
    "func go(place: Vector2):",
    "	# The feet stay on the floor.",
    "	goal = Vector2(clampf(place.x, 60, 900), clampf(place.y, 345, 400))",
    arrive && "	walking = true",
  );
  const spot = text(
    "extends Sprite2D",
    "class_name Spot",
    "# Something in a room that has a name.",
    "",
    '@export var title := ""',
    '@export_multiline var words := "" # What Pip says about it',
    given("3-s1") && '@export var gives := "" # A thing for the bag',
    given("3-s1") && "@export var vanishes := false # Is it gone after taking?",
    given("5-s1") && '@export var leads_to := "" # Another room',
    "",
    "func is_at(point: Vector2) -> bool:",
    "	return is_visible_in_tree() and get_rect().has_point(to_local(point))",
  );
  const rules = text(
    "class_name Rules",
    "# What happens when a thing is used with something else. The names stand in any order.",
    "",
    "const USES := {",
    '	"drawer + key": {"gives": "oil", "picture": "drawer-open", "say": "It opens! A little can of oil."},',
    combine &&
      '	"gear-rusty + oil": {"gives": "gear", "say": "The gear shines like new."},',
    combine &&
      '	"clock + gear": {"flag": "gear", "say": "The gear fits. Now it needs a pendulum."},',
    combine &&
      '	"clock + pendulum": {"flag": "pendulum", "say": "Tick? No tock. It does not know the time yet."},',
    "}",
    "",
    "static func find(a: String, b: String) -> Dictionary:",
    "	var names := [a, b]",
    "	names.sort()",
    '	return USES.get(" + ".join(names), {})',
  );
  const main = text(
    "extends Node2D",
    "# The shop: what the mouse points at, and what happens with a click.",
    "",
    saves && ['const FILE := "user://clock.json"', ""],
    hints && [
      "const HINTS := [",
      '	["key", "Somebody has watered the flower with a key."],',
      '	["oil", "Keys like drawers. Cuckoo!"],',
      '	["gear", "Oil and rust are old friends."],',
      '	["pendulum", "What swings below a clock? Look next door."],',
      '	["time", "Tea time! The painting knows when."],',
      "]",
      "",
    ],
    take && "var bag := [] # Names of things",
    usable && 'var chosen := ""',
    (take || combine) && "var flags := {}",
    doors && 'var room := "Shop"',
    hands && "var hour := 0",
    "",
    (bag || saves || doors) && [
      "func _ready():",
      saves && "	load_game()",
      doors && "	show_room()",
      bag && "	show_bag()",
      "",
    ],
    "func _unhandled_input(event):",
    ends && [
      "	if $Screen/End.visible:",
      "		if event is InputEventKey and event.pressed and event.keycode == KEY_ENTER:",
      "			DirAccess.remove_absolute(FILE)",
      "			get_tree().reload_current_scene()",
      "		return",
    ],
    spots && [
      "	if event is InputEventMouseMotion:",
      "		var spot := spot_at(event.position)",
      '		$Screen/Name.text = spot.title if spot else ""',
      "		$Screen/Name.position = Vector2(minf(event.position.x + 18, 780), event.position.y - 34)",
    ],
    show && [
      "	if event is InputEventKey and event.keycode == KEY_SPACE and not event.echo:",
      "		for spot in all_spots():",
      "			spot.modulate = Color(1.5, 1.4, 1.0) if event.pressed else Color.WHITE",
    ],
    quick && [
      "	if event is InputEventMouseButton and event.double_click:",
      "		$Pip.speed = 900.0",
    ],
    "	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:",
    look ? ["		click(event.position)"] : ["		$Pip.go(event.position)"],
    quick && [
      "	if event is InputEventMouseButton and event.pressed and not event.double_click:",
      "		$Pip.speed = 260.0",
    ],
    spots && [
      "",
      "func all_spots() -> Array:",
      '	return $Rooms.find_children("*", "Spot").filter(func(spot): return spot.is_visible_in_tree())',
      "",
      "func spot_at(point: Vector2) -> Spot:",
      "	for spot in all_spots():",
      "		if spot.is_at(point):",
      "			return spot",
      "	return null",
    ],
    look && [
      "",
      "func click(point: Vector2):",
      "	var spot := spot_at(point)",
      "	if not spot:",
      usable && ['		choose("")'],
      "		$Pip.go(point)",
      "		return",
      "	$Pip.go(spot.position + Vector2(-70, 200))",
      arrive && [
        "	await $Pip.arrived",
        "	if $Pip.goal.distance_to($Pip.position) > 1.0 or not spot.is_visible_in_tree():",
        "		return # Somebody has clicked elsewhere meanwhile",
      ],
      usable
        ? [
            "	if chosen:",
            "		use(chosen, spot.name.to_lower(), spot)",
            "	else:",
            "		touch(spot)",
          ]
        : take
          ? "	touch(spot)"
          : "	say(spot.words)",
    ],
    take && [
      "",
      "func touch(spot: Spot):",
      doors && ["	if spot.leads_to:", "		change_room(spot.leads_to)", "		return"],
      hints && ['	if spot.name == "Cuckoo":', "		say(hint())", "		return"],
      hands && [
        '	if spot.name == "Clock" and flags.has("gear") and flags.has("pendulum"):',
        "		turn_hands()",
        "		return",
      ],
      "	say(spot.words)",
      "	if spot.gives and not flags.has(spot.gives):",
      "		flags[spot.gives] = true",
      "		bag.append(spot.gives)",
      "		spot.visible = not spot.vanishes",
      bag && "		show_bag()",
      saves && "		save_game()",
    ],
    look && [
      "",
      "func say(words: String):",
      "	$Screen/Say.text = words",
      "	$Screen/Say.show()",
      "	$Timer.start(1.5 + words.length() * 0.04)",
      "	await $Timer.timeout",
      "	$Screen/Say.hide()",
    ],
    bag && [
      "",
      "func show_bag():",
      "	for old in $Screen/Bag.get_children():",
      "		$Screen/Bag.remove_child(old)",
      "		old.queue_free()",
      "	for thing in bag:",
      "		var button := Button.new()",
      '		button.icon = load("res://%s.svg" % thing)',
      "		button.custom_minimum_size = Vector2(76, 70)",
      "		button.expand_icon = true",
      "		button.focus_mode = Control.FOCUS_NONE",
      usable &&
        "		button.modulate = Color(1.4, 1.3, 0.8) if thing == chosen else Color.WHITE",
      usable
        ? "		button.pressed.connect(choose.bind(thing))"
        : '		button.pressed.connect(say.bind("This is useful, for sure."))',
      "		$Screen/Bag.add_child(button)",
    ],
    usable && [
      "",
      "func choose(thing: String):",
      combine && [
        "	if chosen and thing and thing != chosen:",
        "		use(chosen, thing, null)",
        "		return",
      ],
      '	chosen = "" if thing == chosen else thing',
      "	show_bag()",
      "",
      "func use(thing: String, other: String, spot: Spot):",
      "	var rule := Rules.find(thing, other)",
      '	chosen = ""',
      "	if rule.is_empty():",
      '		say("That does not fit.")',
      "		show_bag()",
      "		return",
      "	bag.erase(thing)",
      "	bag.erase(other)",
      '	if rule.has("gives"):',
      "		bag.append(rule.gives)",
      combine && ['	if rule.has("flag"):', "		flags[rule.flag] = true"],
      '	if rule.has("picture"):',
      '		spot.texture = load("res://%s.svg" % rule.picture)',
      memory && '		flags["picture " + spot.name] = rule.picture',
      "	say(rule.say)",
      "	show_bag()",
      saves && "	save_game()",
    ],
    doors && [
      "",
      "func change_room(next: String):",
      "	var fade := create_tween()",
      '	fade.tween_property($Screen/Dark, "color:a", 1.0, 0.25)',
      "	await fade.finished",
      "	room = next",
      '	$Screen/Name.text = ""',
      "	show_room()",
      '	$Pip.position.x = 180.0 if next == "Workshop" else 780.0',
      "	$Pip.goal = $Pip.position",
      saves && "	save_game()",
      '	create_tween().tween_property($Screen/Dark, "color:a", 0.0, 0.25)',
      "",
      "func show_room():",
      "	for one in $Rooms.get_children():",
      "		one.visible = one.name == room",
      memory && [
        '	for spot in $Rooms.find_children("*", "Spot"):',
        "		if spot.vanishes and flags.has(spot.gives):",
        "			spot.hide()",
        '		if flags.has("picture " + spot.name):',
        '			spot.texture = load("res://%s.svg" % flags["picture " + spot.name])',
      ],
    ],
    hands && [
      "",
      "func turn_hands():",
      "	hour = (hour + 1) % 12",
      "	$Rooms/Shop/Clock/Hand.rotation = hour * TAU / 12",
      ends
        ? ["	if hour == 4:", "		finish()"]
        : [
            '	say("It is %d o\'clock." % hour if hour != 4 else "Ding dong! It runs!")',
          ],
    ],
    hints && [
      "",
      "func hint() -> String:",
      "	for one in HINTS:",
      "		if not flags.has(one[0]) and not one[0] in bag:",
      '			if one[0] == "oil" and flags.has("picture Drawer"):',
      "				continue",
      "			return one[1]",
      '	return "Cuckoo!"',
    ],
    saves && [
      "",
      "func save_game():",
      '	FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify({"bag": bag, "flags": flags, "room": room}))',
      "",
      "func load_game():",
      "	if FileAccess.file_exists(FILE):",
      "		var data = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
      "		bag = data.bag",
      "		flags = data.flags",
      "		room = data.room",
    ],
    ends && [
      "",
      "func finish():",
      '	$Screen/Name.text = ""',
      "	var swing := create_tween().set_loops()",
      '	swing.tween_property($Rooms/Shop/Clock/Swing, "rotation", 0.25, 0.5).set_trans(Tween.TRANS_SINE)',
      '	swing.tween_property($Rooms/Shop/Clock/Swing, "rotation", -0.25, 0.5).set_trans(Tween.TRANS_SINE)',
      "	$Rooms/Shop/Clock/Swing.show()",
      '	create_tween().tween_property($Light, "color", Color(1.0, 0.95, 0.85), 3.0)',
      "	await get_tree().create_timer(2.0).timeout",
      '	$Screen/End.text = "Ding, dong. Four o\'clock, and all is well.\\nEnter: once more"',
      "	$Screen/End.show()",
    ],
  );
  const quote = (words) => `"${words}"`;
  const thing = (name, file, [x, y], title, words, more = [], ...kids) =>
    node(
      name,
      "Sprite2D",
      [
        script("spot.gd"),
        `position = Vector2(${x}, ${y})`,
        `texture = ${ref(file + ".svg")}`,
        `title = ${quote(title)}`,
        `words = ${quote(words)}`,
        more,
      ],
      ...kids,
    );
  const gives = (item, vanishes) =>
    given("3-s1") && [`gives = "${item}"`, vanishes && "vanishes = true"];
  const middle = "horizontal_alignment = 1\nvertical_alignment = 1";
  const withSpots = given("1-s2");
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      from("1-s1") && script("main.gd"),
      node("Light", "CanvasModulate", "color = Color(0.86, 0.84, 1, 1)"),
      node(
        "Rooms",
        "Node2D",
        [],
        node(
          "Shop",
          "Node2D",
          [],
          node("Wall", "TextureRect", [
            box(0, 0, 960, 540),
            "mouse_filter = 2",
            `texture = ${ref("shop.svg")}`,
          ]),
          withSpots && [
            thing(
              "Clock",
              "clock",
              [420, 230],
              "Big clock",
              "It stopped many years ago. A gear is missing.",
              [],
              given("6-s1") &&
                node("Hand", "Line2D", [
                  "position = Vector2(0, -68)",
                  "points = PackedVector2Array(0, 4, 0, -32)",
                  "width = 6.0",
                  "default_color = Color(0.17, 0.12, 0.17, 1)",
                ]),
              given("8-s2") &&
                node("Swing", "Sprite2D", [
                  "position = Vector2(0, 10)",
                  "visible = false",
                  "centered = false",
                  "offset = Vector2(-22, 0)",
                  `texture = ${ref("pendulum.svg")}`,
                ]),
            ),
            thing(
              "Pot",
              "pot",
              [250, 340],
              "Flower pot",
              "Something lies in the earth.",
              gives("key"),
            ),
            thing("Drawer", "drawer", [650, 300], "Drawer", "It is locked."),
            thing(
              "Gear",
              "gear-rusty",
              [700, 212],
              "Old gear",
              "It is full of rust.",
              gives("gear-rusty", true),
            ),
            thing("Cuckoo", "cuckoo", [110, 130], "Cuckoo", "Cuckoo!"),
            given("5-s1") &&
              thing(
                "Door",
                "door",
                [880, 280],
                "To the workshop",
                "",
                'leads_to = "Workshop"',
              ),
          ],
        ),
        given("5-s1") &&
          node(
            "Workshop",
            "Node2D",
            "visible = false",
            node("Wall", "TextureRect", [
              box(0, 0, 960, 540),
              "mouse_filter = 2",
              `texture = ${ref("workshop.svg")}`,
            ]),
            thing(
              "Painting",
              "painting",
              [700, 160],
              "Painting",
              "Tea time, always at the same hour.",
            ),
            thing(
              "Pendulum",
              "pendulum",
              [460, 228],
              "Pendulum",
              "It is heavy, and it shines.",
              gives("pendulum", true),
            ),
            thing(
              "Back",
              "door",
              [70, 280],
              "To the shop",
              "",
              'leads_to = "Shop"',
            ),
          ),
      ),
      node("Pip", "Sprite2D", [
        from("1-s1") && script("pip.gd"),
        "position = Vector2(560, 395)",
        `texture = ${ref("pip.svg")}`,
      ]),
      given("2-s1") && node("Timer", "Timer", "one_shot = true"),
      given("1-s2") &&
        node(
          "Screen",
          "CanvasLayer",
          [],
          given("3-s2") &&
            node("BagBack", "Panel", [
              box(10, 456, 420, 80),
              "mouse_filter = 2",
              'theme_override_styles/panel = SubResource("bag")',
            ]),
          given("3-s2") &&
            node("Bag", "HBoxContainer", [
              box(18, 461, 404, 70),
              "theme_override_constants/separation = 8",
            ]),
          given("2-s1") &&
            label(
              "Say",
              [180, 20, 600, 70],
              26,
              "",
              middle,
              outline,
              "autowrap_mode = 3",
              "visible = false",
            ),
          label("Name", [0, 0, 220, 30], 20, "", outline),
          given("5-s1") &&
            node("Dark", "ColorRect", [
              box(0, 0, 960, 540),
              "mouse_filter = 2",
              "color = Color(0, 0, 0, 0)",
            ]),
          given("8-s2") &&
            label(
              "End",
              [130, 10, 700, 110],
              34,
              "",
              middle,
              outline,
              "visible = false",
            ),
        ),
    ),
    own,
  );
  const all = {
    "main.tscn": mainScene,
    "main.gd": from("1-s1") && main,
    "pip.gd": from("1-s1") && pip,
    "spot.gd": given("1-s2") && spot,
    "rules.gd": given("4-s1") && rules,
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
  "clock.svg": 1,
  "pot.svg": 1,
  "drawer.svg": 1,
  "gear-rusty.svg": 1,
  "cuckoo.svg": 1,
  "key.svg": 4,
  "drawer-open.svg": 6,
  "oil.svg": 6,
  "gear.svg": 7,
  "door.svg": 8,
  "workshop.svg": 8,
  "painting.svg": 8,
  "pendulum.svg": 8,
};
/** All files of a task, with the pictures that it uses */
export function filesOf(task, when = "start") {
  const t = TASKS.indexOf(task);
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(([file]) => t >= (LATE[file] ?? 0)),
    ),
    ...projects[task][when],
  };
}
export const renderer = () => "gl_compatibility";
export const settingsOf = () =>
  '\n[application]\n\nconfig/name="The Old Clock"\nrun/main_scene="res://main.tscn"\n';
