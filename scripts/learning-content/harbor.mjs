// The projects of the course Dialogue and Quests in Godot: a fox in a small harbor. It talks,
// chooses answers, and looks for what others have lost. Each task adds one part.
// The lessons, the videos and the downloads all use these files.
import { svg } from "./hitboxes.mjs";
import { text, TASKS } from "./mobile.mjs";

export { TASKS };
const dark =
  'stroke="#22303a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const eyes = (x, y, gap) =>
  `<circle cx="${x}" cy="${y}" r="3" fill="#22303a"/><circle cx="${x + gap}" cy="${y}" r="3" fill="#22303a"/>`;
/** The heads are used two times: on the figure, and large in the box */
const heads = {
  fox: `<path d="M12 8l12 14h20L56 8l2 28-24 22L10 36z" fill="#e5813a" ${dark}/><path d="M12 36l22 22 22-22-14 4-8 10-8-10z" fill="#fff3e2" ${dark}/>${eyes(25, 33, 18)}<circle cx="34" cy="55" r="4" fill="#22303a"/>`,
  mole: `<ellipse cx="34" cy="34" rx="25" ry="23" fill="#6b5a68" ${dark}/><ellipse cx="34" cy="45" rx="13" ry="9" fill="#e9a5a0" ${dark}/><circle cx="23" cy="29" r="8" fill="#dff1f5" ${dark}/><circle cx="45" cy="29" r="8" fill="#dff1f5" ${dark}/><path d="M31 29h6" ${dark}/>${eyes(23, 29, 22)}`,
  owl: `<path d="M12 10l10 8h24l10-8v28q0 20-22 20T12 38z" fill="#8f6f4e" ${dark}/><circle cx="24" cy="32" r="10" fill="#fff3d6" ${dark}/><circle cx="44" cy="32" r="10" fill="#fff3d6" ${dark}/><path d="M30 40h8l-4 8z" fill="#f0a63a" ${dark}/>${eyes(24, 32, 20)}`,
  gull: `<circle cx="34" cy="32" r="23" fill="#fdfdfd" ${dark}/><path d="M28 36h28l-8 9H30z" fill="#f0a63a" ${dark}/><path d="M14 18q20-16 40 0z" fill="#35658c" ${dark}/>${eyes(26, 29, 16)}`,
};
const figure = (head, coat) =>
  svg(
    68,
    96,
    `<path d="M16 92V66q18-14 36 0v26z" fill="${coat}" ${dark}/><path d="M34 62v28" ${dark}/>${head}`,
  );
const face = (head) =>
  svg(
    136,
    136,
    `<rect width="136" height="136" rx="16" fill="#bfe0e6"/><g transform="translate(0 4) scale(2)">${head}</g>`,
  );
export const pictures = {
  "harbor.svg": svg(
    960,
    540,
    `<rect width="960" height="540" fill="#e3cf9f"/><path d="M0 0v96q120 22 240 0t240 0 240 0 240 0V0z" fill="#6fb7c9"/><path d="M0 96q120 22 240 0t240 0 240 0 240 0" fill="none" stroke="#fff" stroke-width="6"/>` +
      `<path d="M430 20h100v190H430z" fill="#a8743f" ${dark}/><path d="M430 58h100M430 96h100M430 134h100M430 172h100" ${dark}/>` +
      `<path d="M60 150h170v110H60z" fill="#d9705c" ${dark}/><path d="M44 152l101-62 101 62z" fill="#41576b" ${dark}/><path d="M122 200h46v60h-46z" fill="#6b4a2f" ${dark}/>` +
      `<path d="M740 150h170v110H740z" fill="#f2e3b8" ${dark}/><path d="M724 152l101-62 101 62z" fill="#3f7f6d" ${dark}/><path d="M802 200h46v60h-46z" fill="#6b4a2f" ${dark}/>` +
      [300, 360, 600, 660]
        .map(
          (x) =>
            `<path d="M${x} 470q8-22 16 0M${x + 14} 478q8-22 16 0" stroke="#8ba35b" stroke-width="5" fill="none" stroke-linecap="round"/>`,
        )
        .join(""),
  ),
  "fox.svg": figure(heads.fox, "#35658c"),
  "mole.svg": figure(heads.mole, "#d8a13c"),
  "owl.svg": figure(heads.owl, "#7d4a78"),
  "gull.svg": figure(heads.gull, "#d6453d"),
  "fox-face.svg": face(heads.fox),
  "mole-face.svg": face(heads.mole),
  "owl-face.svg": face(heads.owl),
  "gull-face.svg": face(heads.gull),
  "glasses.svg": svg(
    44,
    24,
    `<circle cx="11" cy="12" r="8" fill="#dff1f5" ${dark}/><circle cx="33" cy="12" r="8" fill="#dff1f5" ${dark}/><path d="M19 12h6" ${dark}/>`,
  ),
  "shell.svg": svg(
    32,
    30,
    `<path d="M16 27L3 14Q6 3 16 3t13 11z" fill="#f4b6b0" ${dark}/><path d="M16 26V5M16 26L8 7M16 26l8-19" ${dark}/>`,
  ),
};
/** Any node. Its children follow as further arguments. */
const node = (name, type, props = [], ...kids) => ({
  ...{ name, type, props: [props].flat(Infinity).filter(Boolean) },
  kids: kids.flat(Infinity).filter(Boolean),
});
const ref = (file) => `ExtResource("${file}")`;
const script = (file) => `script = ${ref(file)}`;
const TYPES = { gd: "Script", svg: "Texture2D", wav: "AudioStream" };
/** A resource inside of the scene: a rectangle with its size as the name, or the paper of the box */
const inner = (id) =>
  id === "paper"
    ? '[sub_resource type="StyleBoxFlat" id="paper"]\nbg_color = Color(0.13, 0.19, 0.23, 0.95)\nborder_color = Color(0.95, 0.72, 0.35, 1)\nset_border_width_all(3)'.replace(
        "set_border_width_all(3)",
        ["left", "top", "right", "bottom"]
          .map((side) => `border_width_${side} = 3`)
          .join("\n"),
      ) +
      ["top_left", "top_right", "bottom_right", "bottom_left"]
        .map((corner) => `\ncorner_radius_${corner} = 14`)
        .join("")
    : `[sub_resource type="RectangleShape2D" id="${id}"]\nsize = Vector2(${id.replace("x", ", ")})`;
/** Writes a scene. The files that it uses are found by themselves. */
function scene(root) {
  const files = new Set();
  const own = new Set();
  const lines = [];
  const walk = (one, parent) => {
    const body = one.props.join("\n");
    for (const found of body.matchAll(/ExtResource\("(.+?)"\)/g))
      files.add(found[1]);
    for (const found of body.matchAll(/SubResource\("(.+?)"\)/g))
      own.add(found[1]);
    lines.push(
      `[node name="${one.name}" type="${one.type}"${parent === null ? "" : ` parent="${parent}"`}]` +
        (body ? "\n" + body : ""),
    );
    const here =
      parent === null
        ? "."
        : parent === "."
          ? one.name
          : `${parent}/${one.name}`;
    for (const kid of one.kids) walk(kid, here);
  };
  walk(root, null);
  return (
    [
      "[gd_scene format=3]",
      ...[...files].map(
        (file) =>
          `[ext_resource type="${TYPES[file.split(".").at(-1)]}" path="res://${file}" id="${file}"]`,
      ),
      ...[...own].map(inner),
      ...lines,
    ].join("\n\n") + "\n"
  );
}
const box = (x, y, w, h) =>
  `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + w}.0\noffset_bottom = ${y + h}.0`;
const label = (name, [x, y, w, h], size, content, ...more) =>
  node(name, "Label", [
    box(x, y, w, h),
    `theme_override_font_sizes/font_size = ${size}`,
    `text = "${content}"`,
    ...more,
  ]);
const outline = [
  "theme_override_colors/font_outline_color = Color(0.13, 0.19, 0.23, 1)",
  "theme_override_constants/outline_size = 8",
];

/** All conversations. Each one is a dictionary of lines with a name. */
function talks({ faces, choices, memory, quest, things, mood, end }) {
  const line = (who, words, ...more) =>
    `{"who": "${who}", "text": "${words}"${more
      .filter(Boolean)
      .map((m) => ", " + m)
      .join("")}}`;
  const go = (name) => `"next": "${name}"`;
  const gives = (flag) => memory && `"set": "${flag}"`;
  const choice = (...list) =>
    `"choices": [${list.map(([words, next, flag]) => `{"text": "${words}", "next": "${next}"${flag ? `, "if": "${flag}"` : ""}}`).join(", ")}]`;
  const mole = choices
    ? [
        [
          "start",
          line(
            "Mole",
            "Hello? Who is there? I lost my glasses.",
            choice(
              ["I will look for them.", "help"],
              ["Sorry, I have no time.", "no"],
            ),
          ),
        ],
        [
          "help",
          line(
            "Mole",
            "How kind! I was on the pier this morning.",
            quest && '"quest": "glasses"',
            gives("looking"),
          ),
        ],
        ["no", line("Mole", "Oh. Then I will wait here.")],
        memory && ["wait", line("Mole", "Did you look on the pier?")],
        things && [
          "found",
          line(
            "Mole",
            "My glasses! Now I see: you are a fox!",
            '"take": "glasses"',
            '"done": "glasses"',
            gives("friend"),
          ),
        ],
        things && [
          "after",
          line("Mole", "What a beautiful day. I can see it!"),
        ],
      ].filter(Boolean)
    : [
        ["start", line("Mole", "Hello? Who is there?", go("lost"))],
        [
          "lost",
          line("Mole", "I lost my glasses. Everything is so soft.", go("fox")),
        ],
        [
          "fox",
          line("Fox", "I am a fox. Where did you see them last?", go("pier")),
        ],
        ["pier", line("Mole", "I did not see them. That is the problem.")],
      ];
  const owl = [
    [
      "start",
      line(
        "Owl",
        "Every harbor has a story. What is yours?",
        choices
          ? choice(
              ["I am new here.", "new"],
              ["I help the mole.", "mole", ...(memory ? ["looking"] : [])],
            )
          : go("new"),
      ),
    ],
    ["new", line("Owl", "Then listen to the others first.")],
    choices && [
      "mole",
      line("Owl", "Good. Glasses like the sun. Look where it is bright."),
    ],
  ].filter(Boolean);
  const gull = [
    [
      "start",
      line(
        "Gull",
        "Halt! Nobody goes onto my pier.",
        mood
          ? choice(["Please, captain!", "please"], ["Move, bird!", "rude"])
          : choices
            ? choice(["Why not?", "why"], ["All right.", "bye"])
            : go("why"),
      ),
    ],
    !mood && ["why", line("Gull", "Because I am the captain. I think.")],
    choices && !mood && ["bye", line("Gull", "Good fox.")],
    mood && [
      "please",
      line(
        "Gull",
        "Captain! You said captain! Please, go on.",
        '"like": 1',
        gives("pier"),
      ),
    ],
    mood && [
      "rude",
      line(
        "Gull",
        "BIRD? Bring me a shell, or go home.",
        '"like": -1',
        '"quest": "shell"',
      ),
    ],
    mood && [
      "shell",
      line(
        "Gull",
        "What a shell! You may pass.",
        '"take": "shell"',
        '"done": "shell"',
        '"like": 1',
        gives("pier"),
      ),
    ],
    mood && ["after", line("Gull", "The pier is open for my friends.")],
  ].filter(Boolean);
  const write = (name, lines) => [
    `	"${name}": {`,
    ...lines.map(([id, body]) => `		"${id}": ${body},`),
    "	},",
  ];
  return text(
    "class_name Talks",
    "# Everything that is said in the harbor. Each line has a name, so that others can lead to it.",
    "",
    faces && [
      "const FACES := {",
      ...["Fox", "Mole", "Owl", "Gull"].map(
        (who) => `	"${who}": preload("res://${who.toLowerCase()}-face.svg"),`,
      ),
      "}",
      "",
    ],
    "const ALL := {",
    write("mole", mole),
    write("owl", owl),
    write("gull", gull),
    "}",
    quest && [
      "",
      "const QUESTS := {",
      '	"glasses": "Find the glasses of the mole",',
      mood && '	"shell": "Bring a shell to the gull",',
      "}",
    ],
    end && [
      "",
      "const ENDS := {",
      '	"all": "The mole sees again, and the captain salutes you.",',
      '	"some": "The mole sees again. But the gull still talks about that bird thing.",',
      "}",
    ],
  );
}

function files(task, finished) {
  const t = TASKS.indexOf(task);
  const from = (other) => {
    const n = TASKS.indexOf(other);
    return t > n || (t === n && finished);
  };
  const given = (other) => t >= TASKS.indexOf(other);

  const near = from("1-s2");
  const say = from("2-s1");
  const type = from("2-s2");
  const faces = from("3-s1");
  const voice = from("3-s2");
  const choices = from("4-s1");
  const keys = from("4-s2");
  const memory = from("5-s1");
  const starts = from("5-s2");
  const quest = from("6-s1");
  const things = from("6-s2");
  const mood = from("7-s1");
  const signs = from("7-s2");
  const saves = from("8-s1");
  const end = from("8-s2");

  const fox = text(
    "extends CharacterBody2D",
    "# The fox walks with the arrow keys" +
      (near ? ", and talks with Space." : "."),
    "",
    near && ["signal talk(person)", ""],
    "const SPEED := 220.0",
    "",
    near && ["var person: Area2D # Who stands beside the fox", ""],
    say && ["var busy := false # Nobody walks while talking", ""],
    "func _physics_process(_delta):",
    say && ["	if busy:", "		return"],
    '	velocity = Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * SPEED',
    "	move_and_slide()",
    "	position = position.clamp(Vector2(40, 60), Vector2(920, 490))",
    near && [
      "",
      "func _unhandled_input(event):",
      `	if event.is_action_pressed("ui_accept") and person${say ? " and not busy" : ""}:`,
      "		get_viewport().set_input_as_handled()",
      "		talk.emit(person)",
    ],
  );
  const person = text(
    "extends Area2D",
    "# Somebody to talk to. The node has the name of the talk in Talks.ALL.",
    near && [
      "",
      "func _ready():",
      "	body_entered.connect(func(fox):",
      "		fox.person = self",
      "		$Hint.show())",
      "	body_exited.connect(func(fox):",
      "		if fox.person == self:",
      "			fox.person = null",
      "		$Hint.hide())",
    ],
  );
  const dialog = text(
    "extends Panel",
    "# Shows one line after the other.",
    "",
    "signal closed",
    (memory || quest) && "signal said(line)",
    "",
    type && "const LETTERS := 40.0 # In one second",
    voice &&
      'const PITCH := {"Fox": 1.2, "Mole": 0.7, "Owl": 0.9, "Gull": 1.6}',
    "",
    "var talk := {}",
    "var line := {}",
    type && "var shown := 0.0",
    "",
    "func open(name: String" + (starts ? ', start := "start"' : "") + "):",
    "	talk = Talks.ALL[name]",
    "	show()",
    starts ? "	say(start)" : '	say("start")',
    "",
    "func say(id: String):",
    "	line = talk[id]",
    "	$Name.text = line.who",
    "	$Text.text = line.text",
    faces && "	$Face.texture = Talks.FACES[line.who]",
    type && ["	shown = 0.0", "	$Text.visible_characters = 0"],
    choices && "	show_choices()",
    (memory || quest) && "	said.emit(line)",
    type && [
      "",
      "func _process(delta):",
      "	if not visible or is_complete():",
      "		return",
      voice && "	var before := int(shown / 3)",
      "	shown += delta * LETTERS",
      "	$Text.visible_characters = int(shown)",
      voice && [
        "	if int(shown / 3) > before: # After each third letter",
        "		$Voice.pitch_scale = PITCH[line.who] * randf_range(0.95, 1.05)",
        "		$Voice.play()",
      ],
      choices && ["	if is_complete():", "		show_choices()"],
      "",
      "func is_complete() -> bool:",
      "	return shown >= line.text.length()",
    ],
    "",
    "func _input(event):",
    '	if not visible or not event.is_action_pressed("ui_accept"):',
    "		return",
    choices && [
      '	if is_complete() and line.has("choices"):',
      "		return # The buttons take the key",
    ],
    "	get_viewport().set_input_as_handled()",
    type && [
      "	if not is_complete():",
      "		shown = line.text.length()",
      "		$Text.visible_characters = -1",
      choices && "		show_choices()",
      "		return",
    ],
    '	if line.has("next"):',
    "		say(line.next)",
    "	else:",
    "		hide()",
    "		closed.emit()",
    choices && [
      "",
      "func show_choices():",
      "	for button in $Choices.get_children():",
      "		$Choices.remove_child(button)",
      "		button.queue_free()",
      '	if not is_complete() or not line.has("choices"):',
      "		return",
      "	for choice in line.choices:",
      memory && [
        '		if choice.has("if") and not owner.flags.has(choice["if"]):',
        "			continue",
      ],
      "		var button := Button.new()",
      "		button.text = choice.text",
      "		button.pressed.connect(say.bind(choice.next))",
      "		$Choices.add_child(button)",
      keys && ["		if $Choices.get_child_count() == 1:", "			button.grab_focus()"],
    ],
  );
  const main = text(
    "extends Node2D",
    "# The harbor: who talks" + (memory ? ", and what the fox has done." : "."),
    "",
    saves && ['const FILE := "user://harbor.json"', ""],
    memory && "var flags := {}",
    quest && 'var quests := {} # "open" or "done"',
    things && "var bag := []",
    mood && "var liking := 0",
    "",
    "func _ready():",
    "	$Fox.talk.connect(talk_to)",
    say && "	$Screen/Dialog.closed.connect(func(): $Fox.busy = false)",
    memory && "	$Screen/Dialog.said.connect(happen)",
    things && [
      "	for thing in $Things.get_children():",
      "		thing.body_entered.connect(func(_fox): pick_up(thing))",
    ],
    saves && "	load_game()",
    (quest || signs) && "	show_all()",
    "",
    "func talk_to(person):",
    say
      ? [
          "	$Fox.busy = true",
          starts
            ? "	$Screen/Dialog.open(person.name.to_lower(), start_of(person.name))"
            : "	$Screen/Dialog.open(person.name.to_lower())",
        ]
      : '	print("The fox talks to ", person.name)',
    starts && [
      "",
      "func start_of(who: String) -> String:",
      "	# The first line that fits to what has happened",
      '	if who == "Mole":',
      things && [
        '		if "glasses" in bag:',
        '			return "found"',
        '		if flags.has("friend"):',
        '			return "after"',
      ],
      '		if flags.has("looking"):',
      '			return "wait"',
      mood && [
        '	if who == "Gull":',
        '		if flags.has("pier"):',
        '			return "after"',
        '		if "shell" in bag and quests.has("shell"):',
        '			return "shell"',
      ],
      '	return "start"',
    ],
    memory && [
      "",
      "func happen(line: Dictionary):",
      "	# A line can change something in the harbor.",
      '	if line.has("set"):',
      "		flags[line.set] = true",
      quest && ['	if line.has("quest"):', '		quests[line.quest] = "open"'],
      things && [
        '	if line.has("take"):',
        "		bag.erase(line.take)",
        '	if line.has("done"):',
        '		quests[line.done] = "done"',
      ],
      mood && ['	if line.has("like"):', "		liking += line.like"],
      (quest || signs) && "	show_all()",
      saves && "	save_game()",
      end && [
        '	if flags.has("friend") and not $Screen/End.visible:',
        "		finish()",
      ],
    ],
    things && [
      "",
      "func pick_up(thing: Node2D):",
      "	bag.append(thing.name.to_lower())",
      "	thing.queue_free()",
      "	show_all()",
      saves && "	save_game()",
    ],
    quest && [
      "",
      "func show_all():",
      '	$Screen/Quests.text = ""',
      "	for quest in quests:",
      '		var mark: String = "[x]" if quests[quest] == "done" else "[  ]"',
      '		$Screen/Quests.text += "%s %s\\n" % [mark, Talks.QUESTS[quest]]',
      things && '	$Screen/Bag.text = "Bag: " + ", ".join(bag) if bag else ""',
      mood && '	$Gate/Shape.set_deferred("disabled", flags.has("pier"))',
      mood && '	$Gate.visible = not flags.has("pier")',
      signs && [
        "	for person in $People.get_children():",
        '		person.get_node("Sign").text = sign_of(person.name)',
      ],
    ],
    signs && [
      "",
      "func sign_of(who: String) -> String:",
      '	# "!" is something new, and "?" is somebody who waits for a thing.',
      "	match start_of(who):",
      '		"found", "shell":',
      '			return "?"',
      '		"start":',
      '			return "!" if who != "Owl" else ""',
      '	return ""',
    ],
    saves && [
      "",
      "func save_game():",
      '	var data := {"flags": flags, "quests": quests, "bag": bag, "liking": liking}',
      "	FileAccess.open(FILE, FileAccess.WRITE).store_string(JSON.stringify(data))",
      "",
      "func load_game():",
      "	if not FileAccess.file_exists(FILE):",
      "		return",
      "	var data = JSON.parse_string(FileAccess.get_file_as_string(FILE))",
      '	if not data is Dictionary or not data.has("flags"):',
      "		return",
      "	flags = data.flags",
      "	quests = data.quests",
      "	bag = data.bag",
      "	liking = int(data.liking)",
      "	for thing in $Things.get_children():",
      "		var id: String = thing.name.to_lower()",
      '		if id in bag or quests.get(id) == "done":',
      "			thing.queue_free()",
    ],
    end && [
      "",
      "func finish():",
      '	$Screen/End.text = Talks.ENDS["all" if liking > 0 else "some"] + "\\nEnter: once more"',
      "	await $Screen/Dialog.closed",
      "	$Fox.busy = true",
      "	$Screen/End.show()",
      "",
      "func _unhandled_input(event):",
      '	if $Screen/End.visible and event.is_action_pressed("ui_accept"):',
      "		DirAccess.remove_absolute(FILE)",
      "		get_tree().reload_current_scene()",
    ],
  );
  const talked = talks({ faces, choices, memory, quest, things, mood, end });
  const body = (w, h, y) =>
    node("Shape", "CollisionShape2D", [
      `position = Vector2(0, ${y})`,
      `shape = SubResource("${w}x${h}")`,
    ]);
  const someone = (name, x, y) =>
    node(
      name,
      "Area2D",
      [
        given("1-s2") && script("person.gd"),
        `position = Vector2(${x}, ${y})`,
        "collision_layer = 0\ncollision_mask = 2",
      ],
      node(
        "Picture",
        "Sprite2D",
        `texture = ${ref(name.toLowerCase() + ".svg")}`,
      ),
      body(140, 180, 30),
      node("Body", "StaticBody2D", [], body(44, 30, 32)),
      given("1-s2") &&
        label(
          "Hint",
          [-60, 50, 120, 28],
          18,
          "Space",
          "horizontal_alignment = 1",
          outline,
          "visible = false",
        ),
      given("7-s2") &&
        label(
          "Sign",
          [-30, -98, 60, 48],
          38,
          "",
          "horizontal_alignment = 1",
          outline,
          "theme_override_colors/font_color = Color(1, 0.85, 0.3, 1)",
        ),
    );
  const thing = (name, x, y) =>
    node(
      name,
      "Area2D",
      [
        `position = Vector2(${x}, ${y})`,
        "collision_layer = 0\ncollision_mask = 2",
      ],
      node(
        "Picture",
        "Sprite2D",
        `texture = ${ref(name.toLowerCase() + ".svg")}`,
      ),
      body(44, 30, 0),
    );
  const wall = (name, x, y, size) =>
    node(
      name,
      "StaticBody2D",
      `position = Vector2(${x}, ${y})`,
      node("Shape", "CollisionShape2D", `shape = SubResource("${size}")`),
    );
  const mainScene = scene(
    node(
      "Main",
      "Node2D",
      near && script("main.gd"),
      node("Harbor", "TextureRect", [
        box(0, 0, 960, 540),
        "mouse_filter = 2",
        "z_index = -3",
        `texture = ${ref("harbor.svg")}`,
      ]),
      node(
        "Walls",
        "Node2D",
        [],
        wall("House1", 145, 200, "180x110"),
        wall("House2", 825, 200, "180x110"),
        wall("Water1", 210, 50, "440x110"),
        wall("Water2", 750, 50, "440x110"),
      ),
      given("6-s2") &&
        node(
          "Things",
          "Node2D",
          [],
          thing("Glasses", 480, 84),
          given("7-s1") && thing("Shell", 900, 470),
        ),
      node(
        "People",
        "Node2D",
        [],
        someone("Mole", 300, 300),
        someone("Owl", 700, 300),
        someone("Gull", 590, 190),
      ),
      given("7-s1") &&
        node(
          "Gate",
          "StaticBody2D",
          "position = Vector2(480, 112)",
          body(100, 16, 0),
          node("Bar", "ColorRect", [
            box(-50, -6, 100, 12),
            "color = Color(0.84, 0.27, 0.24, 1)",
          ]),
        ),
      node(
        "Fox",
        "CharacterBody2D",
        [
          from("1-s1") && script("fox.gd"),
          "position = Vector2(400, 440)",
          "motion_mode = 1",
          "collision_layer = 2",
        ],
        node("Picture", "Sprite2D", `texture = ${ref("fox.svg")}`),
        body(40, 28, 32),
      ),
      given("2-s1") &&
        node(
          "Screen",
          "CanvasLayer",
          [],
          given("6-s1") && label("Quests", [16, 12, 420, 90], 20, "", outline),
          given("6-s2") &&
            label(
              "Bag",
              [640, 12, 304, 34],
              20,
              "",
              "horizontal_alignment = 2",
              outline,
            ),
          node(
            "Dialog",
            "Panel",
            [
              say && script("dialog.gd"),
              box(90, 350, 780, 176),
              "visible = false",
              'theme_override_styles/panel = SubResource("paper")',
            ],
            label(
              "Name",
              [given("3-s1") ? 176 : 24, 14, 300, 32],
              22,
              "Name",
              "theme_override_colors/font_color = Color(0.95, 0.72, 0.35, 1)",
            ),
            label(
              "Text",
              [given("3-s1") ? 176 : 24, 48, given("3-s1") ? 584 : 732, 62],
              22,
              "Text",
              "autowrap_mode = 3",
            ),
            given("3-s1") &&
              node("Face", "TextureRect", [
                box(20, 20, 136, 136),
                `texture = ${ref("fox-face.svg")}`,
              ]),
            given("3-s2") &&
              node("Voice", "AudioStreamPlayer", [
                `stream = ${ref("blip.wav")}`,
                "volume_db = -8.0",
              ]),
            given("4-s1") &&
              node("Choices", "HBoxContainer", [
                box(176, 118, 584, 44),
                "theme_override_constants/separation = 12",
              ]),
          ),
          given("8-s2") &&
            label(
              "End",
              [130, 370, 700, 150],
              30,
              "",
              "horizontal_alignment = 1\nvertical_alignment = 1\nautowrap_mode = 3",
              outline,
              "visible = false",
            ),
        ),
    ),
  );
  const all = {
    "main.tscn": mainScene,
    "fox.gd": from("1-s1") && fox,
    "person.gd": given("1-s2") && person,
    "main.gd": near && main,
    "talks.gd": given("2-s1") && talked,
    "dialog.gd": say && dialog,
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export const projects = Object.fromEntries(
  TASKS.slice(0, 16).map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
/** A short, soft tone for the voices: 60 milliseconds, 16 bits */
function blip() {
  const rate = 22050;
  const count = Math.round(rate * 0.06);
  const file = Buffer.alloc(44 + count * 2);
  file.write("RIFF", 0);
  file.writeUInt32LE(36 + count * 2, 4);
  file.write("WAVEfmt ", 8);
  file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20);
  file.writeUInt16LE(1, 22);
  file.writeUInt32LE(rate, 24);
  file.writeUInt32LE(rate * 2, 28);
  file.writeUInt16LE(2, 32);
  file.writeUInt16LE(16, 34);
  file.write("data", 36);
  file.writeUInt32LE(count * 2, 40);
  for (let i = 0; i < count; i++) {
    const wave = Math.sin((i / rate) * 440 * 2 * Math.PI);
    file.writeInt16LE(
      Math.round(wave * Math.sin((i / count) * Math.PI) * 14000),
      44 + i * 2,
    );
  }
  return file;
}
/** All files of a task, with the pictures that it uses */
export function filesOf(task, when = "start") {
  const t = TASKS.indexOf(task);
  const late = (file) =>
    file.includes("-face")
      ? 4
      : file.startsWith("glasses")
        ? 11
        : file.startsWith("shell")
          ? 12
          : 0;
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(([file]) => t >= late(file)),
    ),
    ...(t >= TASKS.indexOf("3-s2") ? { "blip.wav": blip() } : {}),
    ...projects[task][when],
  };
}
export const renderer = () => "gl_compatibility";
export const settingsOf = () =>
  '\n[application]\n\nconfig/name="Fox Harbor"\nrun/main_scene="res://main.tscn"\n';
