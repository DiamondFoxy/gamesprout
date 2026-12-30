// The projects of the course UI/UX for Games: the screens of a small game, Berry Night, in which
// a hedgehog collects berries and an owl hunts it. The garden is ready. Learners make the title,
// the pages, the display, the pause, the settings and everything that helps people to use them.
// The lessons, the videos and the downloads all use these files.
import * as fight from "./hitboxes.mjs";
import * as rogue from "./roguelike.mjs";
import { soundFile } from "./sounds.mjs";

const { svg } = fight;
const dark =
  'stroke="#1d1836" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
/** The same garden each time, from numbers that only look like chance. */
let seed = 11;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const many = (count, make) => Array.from({ length: count }, make).join("");
const tuft = (x, y) =>
  `<path d="M${x} ${y}l-6-15M${x + 6} ${y}v-19M${x + 12} ${y}l6-15" stroke="#5aa585" stroke-width="4" stroke-linecap="round"/>`;
const flower = (x, y, color) =>
  `<circle cx="${x}" cy="${y}" r="9" fill="${color}"/><circle cx="${x}" cy="${y}" r="4" fill="#fff3c4"/>`;
const bush = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="34" rx="62" ry="14" fill="#000" fill-opacity=".2"/><path d="M-60 30q-14-34 18-42 6-32 42-26 34-10 42 22 34 8 18 46z" fill="#2f8060" ${dark}/><path d="M-34-2q8-18 26-16M12-14q16-4 24 10" fill="none" stroke="#58ad7f" stroke-width="5" stroke-linecap="round"/></g>`;
const garden = () => {
  const edge = [];
  for (let x = 40; x < 1920; x += 105)
    edge.push([x, 352 - chance() * 60], [x + 30, 905 + chance() * 50]);
  for (let y = 420; y < 900; y += 90)
    edge.push([420 - chance() * 60, y], [1500 + chance() * 60, y + 20]);
  return (
    '<rect width="1920" height="1200" fill="#34705f"/>' +
    many(
      26,
      () =>
        `<ellipse cx="${(chance() * 1920) | 0}" cy="${(chance() * 1200) | 0}" rx="${(80 + chance() * 120) | 0}" ry="${(30 + chance() * 40) | 0}" fill="#3c7c68"/>`,
    ) +
    many(130, () => tuft((chance() * 1920) | 0, (chance() * 1200) | 0)) +
    many(46, () =>
      flower(
        (chance() * 1920) | 0,
        (chance() * 1200) | 0,
        ["#c9b6ff", "#ffd1e3", "#a8e4ff"][(chance() * 3) | 0],
      ),
    ) +
    edge
      .sort((a, b) => a[1] - b[1])
      .map(([x, y]) => bush(x | 0, y | 0, (0.9 + chance() * 0.4).toFixed(2)))
      .join("") +
    '<rect width="1920" height="1200" fill="#1a1546" fill-opacity=".22"/>'
  );
};
const berry = (color, light, more = "") =>
  svg(
    48,
    48,
    `<path d="M24 16q0-10 10-12" fill="none" stroke="#6fbf7a" stroke-width="4" stroke-linecap="round"/><circle cx="16" cy="24" r="10" fill="${color}" ${dark}/><circle cx="32" cy="24" r="10" fill="${color}" ${dark}/><circle cx="24" cy="35" r="10" fill="${color}" ${dark}/><circle cx="13" cy="21" r="3" fill="${light}"/><circle cx="29" cy="21" r="3" fill="${light}"/>${more}`,
  );
const heart = (color, light) =>
  svg(
    48,
    48,
    `<path d="M24 42Q4 28 6 16 9 5 18 7q5 1 6 7 1-6 6-7 9-2 12 9 2 12-18 26z" fill="${color}" ${dark}/>${light ? `<path d="M13 18q1-5 6-5" fill="none" stroke="${light}" stroke-width="4" stroke-linecap="round"/>` : ""}`,
  );
export const pictures = {
  "garden.svg": svg(1920, 1200, garden()),
  "hog.svg": svg(
    96,
    72,
    `<ellipse cx="46" cy="64" rx="36" ry="7" fill="#000" fill-opacity=".25"/><path d="M8 56l-4-12 8-2-4-12 10 0 0-12 11 4 5-10 9 8 9-8 5 11 11-2 0 12 9 4-7 8 3 19z" fill="#8a6248" ${dark}/><path d="M50 58q0-26 20-26 10 0 13 12l9 6q-2 9-12 10z" fill="#f3d3ae" ${dark}/><circle cx="91" cy="49" r="4" fill="#1d1836"/><circle cx="74" cy="44" r="3.2" fill="#1d1836"/><path d="M26 60v6M46 60v6M68 60v6" ${dark}/>`,
  ),
  "berry.svg": berry("#5b8cf0", "#cfe0ff"),
  // As light as the good one, so only the color is different.
  "rotten.svg": berry("#c9703f", "#f4cdb2"),
  "rotten_marked.svg": berry(
    "#c9703f",
    "#f4cdb2",
    `<path d="M10 40L38 12M10 12l28 28" stroke="#1d1836" stroke-width="9" stroke-linecap="round"/><path d="M10 40L38 12M10 12l28 28" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  ),
  "owl.svg": svg(
    160,
    120,
    `<path d="M80 40Q40 2 4 26q14 6 12 18 12 0 14 12 14-2 18 10zM80 40q40-38 76-14-14 6-12 18-12 0-14 12-14-2-18 10z" fill="#7b6a92" ${dark}/><path d="M50 60q0-36 30-36t30 36-30 52q-30-16-30-52z" fill="#9c8ab5" ${dark}/><path d="M56 30l8-12 10 8zM104 30l-8-12-10 8z" fill="#7b6a92" ${dark}/><circle cx="68" cy="46" r="11" fill="#ffe07a" ${dark}/><circle cx="92" cy="46" r="11" fill="#ffe07a" ${dark}/><circle cx="69" cy="47" r="4.5" fill="#1d1836"/><circle cx="91" cy="47" r="4.5" fill="#1d1836"/><path d="M75 58h10l-5 9z" fill="#f29b4b" ${dark}/>`,
  ),
  "shadow.svg": svg(
    160,
    80,
    '<ellipse cx="80" cy="40" rx="76" ry="36" fill="#0c0824" fill-opacity=".55"/><ellipse cx="80" cy="40" rx="76" ry="36" fill="none" stroke="#ff9a8a" stroke-width="4" stroke-dasharray="14 9"/>',
  ),
  "heart.svg": heart("#f0566e", "#ffc2cb"),
  "heart_empty.svg": heart("#3a3357"),
};
const sounds = { "tick.wav": soundFile("coin.wav") };

const TASKS = rogue.TASKS;
const text = (...lines) =>
  lines
    .flat(Infinity)
    .filter((line) => line !== false && line !== undefined)
    .join("\n") + "\n";
/** A scene or a resource, with the files that it uses: name, type and path. */
function resource(head, uses, ...parts) {
  const all = parts.flat(Infinity).filter(Boolean).join("\n\n");
  const lines = Object.entries(uses)
    .filter(([id]) => all.includes(`ExtResource("${id}")`))
    .map(
      ([id, [type, path]]) =>
        `[ext_resource type="${type}" path="res://${path}" id="${id}"]`,
    );
  return [`[${head} format=3]`, lines.join("\n"), all]
    .filter(Boolean)
    .join("\n\n")
    .concat("\n");
}
const node = (name, type, parent, ...props) =>
  [
    `[node name="${name}" type="${type}"${parent ? ` parent="${parent}"` : ""}]`,
    ...props.flat(Infinity).filter(Boolean),
  ].join("\n");
const FILES = {
  ...Object.fromEntries(
    Object.keys(pictures).map((file) => [
      file.slice(0, -4),
      ["Texture2D", file],
    ]),
  ),
  ...Object.fromEntries(
    ["main", "world", "hud", "settings", "stick", "check", "words"].map(
      (name) => [name + "_script", ["Script", name + ".gd"]],
    ),
  ),
  ...Object.fromEntries(
    ["button", "hover", "chosen", "main_button", "main_hover", "panel"].map(
      (name) => [name + "_box", ["StyleBox", name + ".tres"]],
    ),
  ),
  theme: ["Theme", "theme.tres"],
  gray_shader: ["Shader", "gray.gdshader"],
  tick: ["AudioStream", "tick.wav"],
};

// ---------- How controls lie on the screen ----------
/** The numbers that Godot writes for a preset. The second one is for a parent without a size. */
const everywhere = (mode = 1) =>
  `layout_mode = ${mode}\nanchors_preset = 15\nanchor_right = 1.0\nanchor_bottom = 1.0\ngrow_horizontal = 2\ngrow_vertical = 2`;
const IN = "layout_mode = 2"; // Its container decides.
const at = (x, y, w, h) =>
  `layout_mode = 0\noffset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${x + w}.0\noffset_bottom = ${y + h}.0`;
const corner = {
  topRight: (w, h) =>
    `layout_mode = 1\nanchors_preset = 1\nanchor_left = 1.0\nanchor_right = 1.0\noffset_left = -${w}.0\noffset_bottom = ${h}.0\ngrow_horizontal = 0`,
  bottomRight: (w, h) =>
    `layout_mode = 1\nanchors_preset = 3\nanchor_left = 1.0\nanchor_top = 1.0\nanchor_right = 1.0\nanchor_bottom = 1.0\noffset_left = -${w}.0\noffset_top = -${h}.0\ngrow_horizontal = 0\ngrow_vertical = 0`,
  center: (w, h) =>
    `layout_mode = 1\nanchors_preset = 8\nanchor_left = 0.5\nanchor_top = 0.5\nanchor_right = 0.5\nanchor_bottom = 0.5\noffset_left = -${w / 2}.0\noffset_top = -${h / 2}.0\noffset_right = ${w / 2}.0\noffset_bottom = ${h / 2}.0\ngrow_horizontal = 2\ngrow_vertical = 2`,
  centerBottom: (w, h, mode = 1) =>
    `layout_mode = ${mode}\nanchors_preset = 7\nanchor_left = 0.5\nanchor_top = 1.0\nanchor_right = 0.5\nanchor_bottom = 1.0\noffset_left = -${w / 2}.0\noffset_top = -${h}.0\noffset_right = ${w / 2}.0\ngrow_horizontal = 2\ngrow_vertical = 0`,
};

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
  const lesson = Number(task[0]);
  const themed = lesson > 3 || done("3-s1");
  const kind = (name) => done("3-s2") && `theme_type_variation = &"${name}"`;

  // ---------- Parts that several scenes have ----------
  const label = (name, parent, words, ...more) =>
    node(name, "Label", parent, more, `text = "${words}"`);
  const button = (name, parent, words, ...more) =>
    node(name, "Button", parent, IN, more, `text = "${words}"`);
  const night = node(
    "Garden",
    "TextureRect",
    ".",
    everywhere(),
    'texture = ExtResource("garden")',
    "expand_mode = 1",
    "stretch_mode = 6",
  );
  const heading = (parent, words) =>
    label(
      "Heading",
      parent,
      words,
      IN,
      kind("BigTitle"),
      "horizontal_alignment = 1",
    );
  const pagesAt = lesson < 4 ? "Middle/Pages" : "Screen/Middle/Pages";
  // Later, only the title is open in the editor, so that it can be seen.
  const hidden = lesson > 2 && "visible = false";
  const page = (name, ...parts) => [
    node(name, "VBoxContainer", pagesAt, name !== "Title" && hidden, IN),
    parts,
  ];
  const inside = (name) => `${pagesAt}/${name}`;
  const row = (name, words, slider, value) => [
    node(name, "HBoxContainer", inside("Settings"), IN),
    label(
      "Name",
      inside("Settings/" + name),
      words,
      IN,
      "size_flags_horizontal = 3",
    ),
    node(
      "Slider",
      "HSlider",
      inside("Settings/" + name),
      "custom_minimum_size = Vector2(260, 0)",
      IN,
      "size_flags_vertical = 4",
      slider,
    ),
    from("7-s1") &&
      label(
        "Value",
        inside("Settings/" + name),
        value,
        "custom_minimum_size = Vector2(90, 0)",
        IN,
        "horizontal_alignment = 2",
      ),
  ];
  const settingsPage = [
    node(
      "Settings",
      "VBoxContainer",
      pagesAt,
      hidden,
      IN,
      from("7-s1") && 'script = ExtResource("settings_script")',
    ),
    heading(inside("Settings"), "Settings"),
    row("Sound", "Volume", ["value = 80.0"], "80 %"),
    from("8-s2") &&
      row(
        "Size",
        "Text size",
        [
          "min_value = 100.0",
          "max_value = 130.0",
          "step = 10.0",
          "value = 100.0",
        ],
        "100 %",
      ),
    from("8-s2") &&
      node(
        "Calm",
        "CheckButton",
        inside("Settings"),
        IN,
        'text = "Less movement"',
      ),
    from("7-s2") && [
      label("Hint", inside("Settings"), "Your keys", IN, kind("SmallText")),
      node("Keys", "HBoxContainer", inside("Settings"), IN, "alignment = 1"),
      ...["left", "right", "up", "down"].map((name) =>
        button(
          name,
          inside("Settings/Keys"),
          name[0].toUpperCase() + name.slice(1),
          "size_flags_horizontal = 3",
        ),
      ),
    ],
    button("Back", inside("Settings"), "Back", kind("QuietButton")),
  ];
  const titlePage = page(
    "Title",
    heading(inside("Title"), "Berry Night"),
    button("Play", inside("Title"), "Play", kind("MainButton")),
    button("Settings", inside("Title"), "Settings"),
    lesson < 4 && button("Credits", inside("Title"), "Credits"),
    button("Quit", inside("Title"), "Quit", kind("QuietButton")),
  );
  const pages = (parent, mode) => [
    node("Middle", "CenterContainer", parent, everywhere(mode)),
    node(
      "Pages",
      "PanelContainer",
      parent === "." ? "Middle" : parent + "/Middle",
      IN,
    ),
  ];
  const displayRow = (parent) => [
    node("Row", "HBoxContainer", parent, IN, "size_flags_vertical = 0"),
    node("Hearts", "HBoxContainer", parent + "/Row", IN),
    ...[1, 2, 3].map((n) =>
      node(
        "Heart" + n,
        "TextureRect",
        parent + "/Row/Hearts",
        IN,
        'texture = ExtResource("heart")',
        "stretch_mode = 5",
      ),
    ),
    node(
      "Space",
      "Control",
      parent + "/Row",
      IN,
      "size_flags_horizontal = 3",
      "mouse_filter = 2",
    ),
    node(
      "Picture",
      "TextureRect",
      parent + "/Row",
      IN,
      'texture = ExtResource("berry")',
      "stretch_mode = 5",
    ),
    label(
      "Count",
      parent + "/Row",
      "0",
      "custom_minimum_size = Vector2(48, 0)",
      IN,
      "theme_override_font_sizes/font_size = 36",
    ),
  ];

  // ---------- Scenes ----------
  const script = 'script = ExtResource("main_script")';
  const root = (...more) => node("Main", "Control", "", everywhere(3), more);
  const boxes = () =>
    resource("gd_scene", FILES, [
      root(),
      night,
      ...(end
        ? [
            node("Title", "VBoxContainer", ".", corner.center(96, 128)),
            label("Name", "Title", "Berry Night", IN),
            button("Play", "Title", "Play"),
            button("Settings", "Title", "Settings"),
            button("Quit", "Title", "Quit"),
          ]
        : []),
    ]);
  const menu = () =>
    resource("gd_scene", FILES, [
      root(themed && 'theme = ExtResource("theme")', script),
      night,
      pages("."),
      titlePage,
      settingsPage,
      page(
        "Credits",
        heading(inside("Credits"), "Credits"),
        label("Names", inside("Credits"), "A game by you, made in Godot.", IN),
        button("Back", inside("Credits"), "Back", kind("QuietButton")),
      ),
    ]);
  const corners = () =>
    resource("gd_scene", FILES, [
      root(),
      night,
      node("Hearts", "HBoxContainer", ".", at(20, 20, 152, 48)),
      ...[1, 2, 3].map((n) =>
        node(
          "Heart" + n,
          "TextureRect",
          "Hearts",
          IN,
          'texture = ExtResource("heart")',
          "stretch_mode = 5",
        ),
      ),
      node(
        "Berries",
        "HBoxContainer",
        ".",
        end ? corner.topRight(93, 50) : at(847, 20, 93, 50),
      ),
      node(
        "Picture",
        "TextureRect",
        "Berries",
        IN,
        'texture = ExtResource("berry")',
        "stretch_mode = 5",
      ),
      label(
        "Count",
        "Berries",
        "12",
        IN,
        "theme_override_font_sizes/font_size = 36",
      ),
      node(
        "Pause",
        "Button",
        ".",
        end ? corner.bottomRight(84, 40) : at(856, 480, 84, 40),
        "theme_override_font_sizes/font_size = 22",
        'text = "Pause"',
      ),
    ]);
  const room = () =>
    resource("gd_scene", FILES, [
      root('script = ExtResource("words_script")'),
      night,
      node(
        "Edge",
        "MarginContainer",
        ".",
        everywhere(),
        end &&
          ["left", "top", "right", "bottom"].map(
            (side) => `theme_override_constants/margin_${side} = 24`,
          ),
      ),
      displayRow("Edge"),
      node(
        "Sign",
        "PanelContainer",
        ".",
        end ? corner.centerBottom(480, 40) : at(240, 440, 260, 40),
      ),
      label(
        "Words",
        "Sign",
        "Watch out, the owl is coming!",
        end && "custom_minimum_size = Vector2(480, 0)",
        IN,
        "theme_override_font_sizes/font_size = 24",
        "horizontal_alignment = 1",
        end && "autowrap_mode = 3",
      ),
    ]);
  const always = done("5-s1");
  const game = () =>
    resource("gd_scene", FILES, [
      from("8-s1") &&
        '[sub_resource type="ShaderMaterial" id="gray"]\nshader = ExtResource("gray_shader")',
      node("Main", "Node2D", "", always && "process_mode = 3", script),
      node(
        "Garden",
        "Sprite2D",
        ".",
        "position = Vector2(480, 270)",
        'texture = ExtResource("garden")',
      ),
      node("Camera", "Camera2D", ".", "position = Vector2(480, 270)"),
      node(
        "World",
        "Node2D",
        ".",
        always && "process_mode = 1",
        'script = ExtResource("world_script")',
        from("8-s1") &&
          `rotten = ExtResource("${done("8-s1") ? "rotten_marked" : "rotten"}")`,
      ).replace("]", from("8-s2") ? ' groups=["moves"]]' : "]"),
      node("Berries", "Node2D", "World"),
      node(
        "Shadow",
        "Sprite2D",
        "World",
        "visible = false",
        'texture = ExtResource("shadow")',
      ),
      node(
        "Hog",
        "Sprite2D",
        "World",
        "position = Vector2(480, 300)",
        'texture = ExtResource("hog")',
      ),
      node(
        "Owl",
        "Sprite2D",
        "World",
        "visible = false",
        'texture = ExtResource("owl")',
      ),
      from("8-s1") &&
        node("Check", "Node", ".", 'script = ExtResource("check_script")'),
      node("Screen", "CanvasLayer", "."),
      from("4-s2") &&
        node(
          "Flash",
          "ColorRect",
          "Screen",
          "modulate = Color(1, 1, 1, 0)",
          everywhere(3),
          "mouse_filter = 2",
          "color = Color(0.9, 0.2, 0.3, 1)",
        ),
      node(
        "Hud",
        "MarginContainer",
        "Screen",
        everywhere(3),
        "mouse_filter = 2",
        'theme = ExtResource("theme")',
        ["left", "top", "right", "bottom"].map(
          (side) => `theme_override_constants/margin_${side} = 24`,
        ),
        'script = ExtResource("hud_script")',
      ).replace("]", from("8-s2") ? ' groups=["moves"]]' : "]"),
      displayRow("Screen/Hud"),
      from("5-s1") &&
        node(
          "Pause",
          "Button",
          "Screen/Hud/Row",
          IN,
          "focus_mode = 0",
          'text = "Pause"',
        ),
      from("6-s2") && [
        node(
          "Hint",
          "Label",
          "Screen",
          corner.centerBottom(480, 60, 3),
          'theme = ExtResource("theme")',
          'text = "Arrow keys: walk     Esc: pause"',
          "horizontal_alignment = 1",
        ),
        node(
          "Stick",
          "Control",
          "Screen",
          "visible = false",
          everywhere(3),
          "mouse_filter = 2",
          'script = ExtResource("stick_script")',
        ),
      ],
      from("5-s1") && [
        node(
          "Dim",
          "ColorRect",
          "Screen",
          everywhere(3),
          "color = Color(0.05, 0.04, 0.14, 0.6)",
        ),
        pages("Screen", 3).map((part, n) =>
          n ? part : part + '\ntheme = ExtResource("theme")',
        ),
        titlePage,
        settingsPage,
        page(
          "Pause",
          heading(inside("Pause"), "Pause"),
          button("Back", inside("Pause"), "Go on", kind("MainButton")),
          button("Settings", inside("Pause"), "Settings"),
          button("Home", inside("Pause"), "Main menu", kind("QuietButton")),
        ),
        from("5-s2") && [
          page(
            "Question",
            heading(inside("Question"), "Stop this night?"),
            label(
              "Words",
              inside("Question"),
              "The berries that you have found are lost.",
              IN,
              "horizontal_alignment = 1",
            ),
            button(
              "Back",
              inside("Question"),
              "Keep playing",
              kind("MainButton"),
            ),
            button("Leave", inside("Question"), "Stop", kind("QuietButton")),
          ),
          page(
            "End",
            heading(inside("End"), "Good night!"),
            label(
              "Words",
              inside("End"),
              "You found 0 berries",
              IN,
              "horizontal_alignment = 1",
            ),
            button("Again", inside("End"), "Play again", kind("MainButton")),
            button("Leave", inside("End"), "Main menu", kind("QuietButton")),
          ),
        ],
      ],
      from("7-s1") &&
        node("Tick", "AudioStreamPlayer", ".", 'stream = ExtResource("tick")'),
      from("8-s1") &&
        node(
          "Gray",
          "ColorRect",
          "Screen",
          "visible = false",
          'material = SubResource("gray")',
          everywhere(3),
          "mouse_filter = 2",
        ),
    ]);

  // ---------- Scripts ----------
  const menuScript = text(
    "extends Control",
    "# Shows one page at a time.",
    done("1-s2") && [
      "",
      "var way: Array[String] = []",
      "",
      "func _ready():",
      '	for button in find_children("*", "Button"):',
      "		button.pressed.connect(press.bind(button.name))",
      '	open("Title")',
      "",
      "func press(button: String):",
      "	match button:",
      '		"Settings", "Credits": open(button)',
      '		"Back": back()',
      '		"Quit": get_tree().quit()',
      "",
      "func open(page: String):",
      "	way.append(page)",
      "	show_page()",
      "",
      "func back():",
      "	way.pop_back()",
      "	show_page()",
      "",
      "func show_page():",
      "	for page in $Middle/Pages.get_children():",
      "		page.visible = page.name == way[-1]",
    ],
  );
  const wordsScript = text(
    "extends Control",
    "# Changes the words every two seconds, to see whether the boxes make room.",
    "",
    "const WORDS := [",
    '	"Watch out, the owl is coming!",',
    '	"Run!",',
    '	"Achtung, die Eule kommt! Lauf schnell zum nächsten Busch und versteck dich.",',
    "]",
    "",
    "func _ready():",
    "	for i in 1000:",
    "		$Sign/Words.text = WORDS[i % WORDS.size()]",
    "		await get_tree().create_timer(2.0).timeout",
  );
  const wires = done("4-s1") && [
    "	$World.health_changed.connect($Screen/Hud.show_health)",
    "	$World.berries_changed.connect($Screen/Hud.show_berries)",
  ];
  const firstScript = text(
    "extends Node2D",
    "# Tells the parts of the game what happens.",
    "",
    "func _ready():",
    wires,
    "	$World.ended.connect(func(_berries): $World.start())",
    "	$World.start()",
  );
  const mainScript = text(
    "extends Node2D",
    "# Opens and closes the pages, and tells the parts of the game what happens.",
    done("6-s2") && [
      "",
      "const HINTS := {",
      '	"keys": "Arrow keys: walk     Esc: pause",',
      '	"pad": "Left stick: walk     B: pause",',
      '	"touch": "Drag your thumb on the left: walk",',
      "}",
    ],
    "",
    "var way: Array[String] = []",
    done("6-s1") && "var used := {}",
    done("6-s2") && 'var device := "keys"',
    "",
    "func _ready():",
    wires,
    done("5-s2") && "	$World.ended.connect(finish)",
    '	for button in $Screen.find_children("*", "Button"):',
    "		button.pressed.connect(press.bind(button.name))",
    done("6-s1") && [
      '	add_button("ui_accept", JOY_BUTTON_A)',
      '	add_button("ui_cancel", JOY_BUTTON_B)',
    ],
    '	open("Title")',
    done("6-s1") && [
      "",
      "## The actions for menus know the arrows of a controller, but not its buttons.",
      "func add_button(action: String, button: JoyButton):",
      "	var event := InputEventJoypadButton.new()",
      "	event.device = -1",
      "	event.button_index = button",
      "	InputMap.action_add_event(action, event)",
    ],
    "",
    "func press(button: String):",
    "	match button:",
    `		"Play"${done("5-s2") ? ', "Again"' : ""}: play()`,
    `		"Settings"${done("5-s1") ? ', "Pause"' : ""}: open(button)`,
    '		"Back": back()',
    done("5-s2")
      ? ['		"Home": open("Question")', '		"Leave": home()']
      : '		"Home": home()',
    '		"Quit": get_tree().quit()',
    "",
    "func play():",
    "	way.clear()",
    "	show_page()",
    "	$World.start()",
    "",
    "func home():",
    "	way.clear()",
    '	open("Title")',
    done("5-s2") && [
      "",
      "func finish(berries: int):",
      '	open("End")',
      "	var words := $Screen/Middle/Pages/End/Words",
      '	var count := func(n: int): words.text = "You found %d berries" % n',
      "	create_tween().tween_method(count, 0, berries, 0.8)",
    ],
    "",
    "func open(page: String):",
    done("6-s1") && [
      "	if way:",
      "		used[way[-1]] = get_viewport().gui_get_focus_owner()",
    ],
    "	way.append(page)",
    "	show_page()",
    "",
    "func back():",
    "	way.pop_back()",
    "	show_page()",
    "",
    "func show_page():",
    '	var now := way[-1] if way else ""',
    "	for page in $Screen/Middle/Pages.get_children():",
    "		page.visible = page.name == now",
    '	$Screen/Middle.visible = now != ""',
    '	$Screen/Dim.visible = now != ""',
    done("5-s1") && '	get_tree().paused = now != ""',
    done("6-s1") && [
      "	if now:",
      "		choose_first(now)",
      "",
      "## Without a chosen button, a controller has nothing to press.",
      "func choose_first(page: String):",
      '	var parts := $Screen/Middle/Pages.get_node(page).find_children("*", "Control")',
      "	var choices := parts.filter(func(part): return part.focus_mode == Control.FOCUS_ALL)",
      "	used.get(page, choices[0]).grab_focus()",
    ],
    done("5-s1") && [
      "",
      "func _unhandled_input(event):",
      '	if event.is_action_pressed("ui_cancel"):',
      "		if way.is_empty():",
      '			open("Pause")',
      done("5-s2")
        ? '		elif way[-1] not in ["Title", "End"]:'
        : '		elif way[-1] != "Title":',
      "			back()",
    ],
    done("6-s2") && [
      "",
      "func _input(event):",
      "	if event is InputEventKey:",
      '		use("keys")',
      "	elif event is InputEventJoypadButton:",
      '		use("pad")',
      "	elif event is InputEventScreenTouch:",
      '		use("touch")',
      "",
      "func use(now: String):",
      "	if now == device:",
      "		return",
      "	device = now",
      "	$Screen/Hint.text = HINTS[device]",
      '	$Screen/Stick.visible = device == "touch"',
      '	for button in $Screen.find_children("*", "Button"):',
      '		button.custom_minimum_size.y = 72 if device == "touch" else 0',
    ],
  );
  const rots = from("8-s1");
  const calm = from("8-s2");
  const worldScript = text(
    "extends Node2D",
    "# The garden: a hedgehog collects berries, and an owl tries to catch it.",
    "# It only says what happens. Others decide how to show that.",
    "",
    "signal health_changed(health: int)",
    "signal berries_changed(berries: int)",
    "signal ended(berries: int)",
    "",
    "const SPEED := 260.0",
    "const GARDEN := Rect2(70, 110, 820, 360)",
    "const WARNING := 1.0",
    'const BERRY := preload("res://berry.svg")',
    rots && ["", "@export var rotten: Texture2D"],
    "",
    "var health := 3",
    "var berries := 0",
    "var playing := false",
    "var next_owl := 3.0",
    calm && "var calm := false",
    "var dice := RandomNumberGenerator.new()",
    "",
    "func _ready():",
    `	for i in ${rots ? 9 : 6}:`,
    "		var berry := Sprite2D.new()",
    rots
      ? "		berry.texture = rotten if i % 3 == 2 else BERRY"
      : "		berry.texture = BERRY",
    "		$Berries.add_child(berry)",
    "	scatter()",
    "",
    "func start():",
    "	health = 3",
    "	berries = 0",
    "	next_owl = 3.0",
    "	playing = true",
    "	$Hog.position = Vector2(480, 300)",
    "	$Shadow.visible = false",
    "	$Owl.visible = false",
    "	scatter()",
    "	health_changed.emit(health)",
    "	berries_changed.emit(berries)",
    "",
    "func scatter():",
    "	dice.seed = 4",
    "	for berry in $Berries.get_children():",
    "		put(berry)",
    "",
    "## A new place, but not beside the hedgehog and not on another berry.",
    "func put(berry: Sprite2D):",
    "	for i in 50:",
    "		berry.position = GARDEN.position + GARDEN.size * Vector2(dice.randf(), dice.randf())",
    "		var others := $Berries.get_children().filter(func(one): return one != berry)",
    "		var near := others.any(func(one): return one.position.distance_to(berry.position) < 90)",
    "		if not near and berry.position.distance_to($Hog.position) > 130:",
    "			return",
    "",
    "func _process(delta):",
    "	if not playing:",
    "		return",
    '	var way := Input.get_vector("left", "right", "up", "down")',
    "	$Hog.position = ($Hog.position + way * SPEED * delta).clamp(GARDEN.position, GARDEN.end)",
    "	if way.x:",
    "		$Hog.flip_h = way.x < 0",
    "	for berry in $Berries.get_children():",
    "		if berry.position.distance_to($Hog.position) < 46:",
    "			eat(berry)",
    "	watch_owl(delta)",
    "",
    "func eat(berry: Sprite2D):",
    "	put(berry)",
    rots && ["	if berry.texture == rotten:", "		hurt()", "		return"],
    "	berries += 1",
    "	berries_changed.emit(berries)",
    "",
    "## First a shadow shows the place on the ground. The owl comes one second later.",
    "func watch_owl(delta: float):",
    "	next_owl -= delta",
    "	if next_owl < WARNING and not $Shadow.visible:",
    "		$Shadow.visible = true",
    "		$Shadow.position = $Hog.position + Vector2(0, 24)",
    "		$Owl.visible = true",
    "		$Owl.position = $Shadow.position + Vector2(-520, -480)",
    "		var flight := create_tween()",
    '		flight.tween_property($Owl, "position", $Shadow.position + Vector2(0, -40), WARNING)',
    '		flight.tween_property($Owl, "position", $Shadow.position + Vector2(620, -520), 0.9)',
    "	if next_owl < 0.0:",
    "		next_owl = dice.randf_range(3.0, 4.5)",
    "		$Shadow.visible = false",
    "		if $Hog.position.distance_to($Shadow.position) < 80:",
    "			hurt()",
    "",
    "func hurt():",
    "	health -= 1",
    "	health_changed.emit(health)",
    calm ? "	if not calm:" : false,
    `${calm ? "	" : ""}	var shake := create_tween()`,
    `${calm ? "	" : ""}	for i in 4:`,
    `${calm ? "	" : ""}		shake.tween_property($"../Camera", "offset", Vector2(9 if i % 2 else -9, 0), 0.04)`,
    `${calm ? "	" : ""}	shake.tween_property($"../Camera", "offset", Vector2.ZERO, 0.04)`,
    "	if health == 0:",
    "		playing = false",
    "		ended.emit(berries)",
  );
  const juicy = done("4-s2");
  const settled = done("8-s2");
  const hudScript = text(
    "extends MarginContainer",
    "# Shows what the garden says. It never looks for anything itself.",
    done("4-s1") && [
      "",
      'const FULL := preload("res://heart.svg")',
      'const EMPTY := preload("res://heart_empty.svg")',
      juicy && ["", "var last := 3"],
      settled && "var calm := false",
      "",
      "func show_health(health: int):",
      "	var hearts := $Row/Hearts.get_children()",
      "	for i in hearts.size():",
      "		hearts[i].texture = FULL if i < health else EMPTY",
      juicy && [
        "	if health < last:",
        "		hop(hearts[health])",
        '		create_tween().tween_property($"../Flash", "modulate:a", 0.0, 0.5).from(0.45)',
        "	last = health",
      ],
      "",
      "func show_berries(berries: int):",
      "	$Row/Count.text = str(berries)",
      juicy && [
        "	if berries > 0:",
        "		hop($Row/Picture)",
        "",
        "## Grows for a moment, so that the eye finds what has changed.",
        "func hop(part: Control):",
        settled && ["	if calm:", "		return"],
        "	part.pivot_offset = part.size / 2",
        '	var grow := create_tween().tween_property(part, "scale", Vector2.ONE, 0.4)',
        "	grow.from(Vector2(1.8, 1.8)).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)",
      ],
    ],
  );
  const own = done("7-s2");
  const settingsScript = text(
    "extends VBoxContainer",
    "# Every choice works at once, and is still there tomorrow.",
    own && [
      "",
      'const KEYS := {"left": KEY_LEFT, "right": KEY_RIGHT, "up": KEY_UP, "down": KEY_DOWN}',
    ],
    settled && [
      'const THEME := preload("res://theme.tres")',
      'const SIZES := {"Label": 24, "Button": 24, "CheckButton": 24, "MainButton": 30, "BigTitle": 48}',
    ],
    done("7-s1") && [
      "",
      "var file := ConfigFile.new()",
      own && 'var waiting := ""',
      "",
      "func _ready():",
      '	file.load("user://settings.cfg")',
      '	$Sound/Slider.value = file.get_value("sound", "volume", 80)',
      "	$Sound/Slider.value_changed.connect(set_volume)",
      "	set_volume($Sound/Slider.value)",
      own && [
        "	for button in $Keys.get_children():",
        "		button.pressed.connect(wait_for.bind(button.name))",
        '		set_key(button.name, file.get_value("keys", button.name, KEYS[button.name]))',
      ],
      settled && [
        '	$Size/Slider.value = file.get_value("text", "size", 100)',
        "	$Size/Slider.value_changed.connect(set_text_size)",
        "	set_text_size($Size/Slider.value)",
        '	$Calm.button_pressed = file.get_value("screen", "calm", false)',
        "	$Calm.toggled.connect(set_calm)",
        "	set_calm($Calm.button_pressed)",
      ],
      "",
      "func set_volume(percent: float):",
      '	$Sound/Value.text = "%d %%" % percent',
      "	AudioServer.set_bus_volume_db(0, linear_to_db(percent / 100))",
      "	if is_visible_in_tree():",
      "		$/root/Main/Tick.play()",
      '	keep("sound", "volume", percent)',
      "",
      "func keep(section: String, choice: String, value):",
      "	file.set_value(section, choice, value)",
      '	file.save("user://settings.cfg")',
      own && [
        "",
        "func wait_for(action: String):",
        "	waiting = action",
        '	$Keys.get_node(action).text = "Press a key"',
        "",
        "func _input(event):",
        "	if waiting and event is InputEventKey and event.pressed:",
        "		set_key(waiting, event.physical_keycode)",
        '		keep("keys", waiting, event.physical_keycode)',
        '		waiting = ""',
        "		get_viewport().set_input_as_handled()",
        "",
        "func set_key(action: String, code: Key):",
        "	for old in InputMap.action_get_events(action):",
        "		if old is InputEventKey:",
        "			InputMap.action_erase_event(action, old)",
        "	var event := InputEventKey.new()",
        "	event.physical_keycode = code",
        "	InputMap.action_add_event(action, event)",
        '	$Keys.get_node(action).text = "%s: %s" % [action.capitalize(), OS.get_keycode_string(code)]',
      ],
      settled && [
        "",
        "func set_text_size(percent: float):",
        '	$Size/Value.text = "%d %%" % percent',
        "	for type in SIZES:",
        '		THEME.set_font_size("font_size", type, roundi(SIZES[type] * percent / 100))',
        '	keep("text", "size", percent)',
        "",
        "func set_calm(on: bool):",
        '	get_tree().set_group("moves", "calm", on)',
        '	keep("screen", "calm", on)',
      ],
    ],
  );
  const stickScript = text(
    "extends Control",
    "# A stick for the thumb. It pushes the same actions as the keys, but softly, too.",
    "",
    "const FAR := 70.0",
    "",
    "var finger := -1",
    "var start := Vector2.ZERO",
    "var push := Vector2.ZERO",
    "",
    "func _input(event):",
    "	if event is InputEventScreenTouch:",
    "		if event.pressed and event.position.x < size.x / 2 and not get_tree().paused:",
    "			finger = event.index",
    "			start = event.position",
    "		elif event.index == finger:",
    "			finger = -1",
    "			steer(Vector2.ZERO)",
    "	elif event is InputEventScreenDrag and event.index == finger:",
    "		steer(((event.position - start) / FAR).limit_length())",
    "",
    "func steer(to: Vector2):",
    "	push = to",
    '	for one in [["left", -to.x], ["right", to.x], ["up", -to.y], ["down", to.y]]:',
    "		if one[1] > 0.1:",
    "			Input.action_press(one[0], one[1])",
    "		else:",
    "			Input.action_release(one[0])",
    "	queue_redraw()",
    "",
    "func _draw():",
    "	var middle := start if finger >= 0 else Vector2(140, size.y - 130)",
    "	draw_circle(middle, FAR, Color(1, 1, 1, 0.2))",
    "	draw_circle(middle + push * FAR, 32, Color(1, 1, 1, 0.7))",
  );
  const measured = done("8-s1");
  const checkScript = text(
    "extends Node",
    "# Tests for the screens. C measures the open page, and G takes all colors away.",
    "",
    'const PANEL := preload("res://panel.tres")',
    "",
    "func _unhandled_key_input(event):",
    "	if event.pressed and event.keycode == KEY_G:",
    '		$"../Screen/Gray".visible = not $"../Screen/Gray".visible',
    "	if event.pressed and event.keycode == KEY_C:",
    '		for label in $"../Screen/Middle".find_children("*", "Label"):',
    "			if label.is_visible_in_tree():",
    "				report(label)",
    "",
    "func report(label: Label):",
    measured
      ? [
          '	var ratio := contrast(label.get_theme_color("font_color"), PANEL.bg_color)',
          '	print("%s: %.1f %s" % [label.text, ratio, "good" if ratio >= 4.5 else "TOO WEAK"])',
          "",
          "## From 1 for equal colors to 21 for black on white.",
          "func contrast(a: Color, b: Color) -> float:",
          "	var light := a.srgb_to_linear().get_luminance() + 0.05",
          "	var other := b.srgb_to_linear().get_luminance() + 0.05",
          "	return maxf(light, other) / minf(light, other)",
        ]
      : "	print(label.text)",
  );

  // ---------- The look ----------
  const rgb = (hex, alpha = 1) =>
    `Color(${[1, 3, 5].map((n) => +(parseInt(hex.slice(n, n + 2), 16) / 255).toFixed(4)).join(", ")}, ${alpha})`;
  const box = (
    color,
    { round = 14, border, wide = 4, side = 26, top = 9 } = {},
  ) =>
    resource('gd_resource type="StyleBoxFlat"', {}, [
      [
        "[resource]",
        `content_margin_left = ${side}.0`,
        `content_margin_top = ${top}.0`,
        `content_margin_right = ${side}.0`,
        `content_margin_bottom = ${top}.0`,
        `bg_color = ${color}`,
        border && [
          ...["left", "top", "right", "bottom"].map(
            (name) => `border_width_${name} = ${wide}`,
          ),
          `border_color = ${border}`,
          ...["left", "top", "right", "bottom"].map(
            (name) => `expand_margin_${name} = 6.0`,
          ),
        ],
        round &&
          ["top_left", "top_right", "bottom_right", "bottom_left"].map(
            (name) => `corner_radius_${name} = ${round}`,
          ),
      ]
        .flat()
        .filter(Boolean)
        .join("\n"),
    ]);
  const seen = done("6-s1");
  const look = resource('gd_resource type="Theme"', FILES, [
    [
      "[resource]",
      "default_font_size = 24",
      ...["BigTitle", "SmallText"].map(
        (name) => `${name}/base_type = &"Label"`,
      ),
      `BigTitle/colors/font_color = ${rgb("#ffe08a")}`,
      "BigTitle/font_sizes/font_size = 48",
      `Button/colors/font_color = ${rgb("#ffffff")}`,
      `Button/colors/font_focus_color = ${rgb("#ffffff")}`,
      `Button/colors/font_hover_color = ${rgb("#ffffff")}`,
      `Button/colors/font_pressed_color = ${rgb("#ffffff")}`,
      'Button/styles/focus = ExtResource("chosen_box")',
      'Button/styles/hover = ExtResource("hover_box")',
      'Button/styles/normal = ExtResource("button_box")',
      'Button/styles/pressed = ExtResource("hover_box")',
      'CheckButton/styles/focus = ExtResource("chosen_box")',
      'CheckButton/styles/hover_pressed = ExtResource("hover_box")',
      'CheckButton/styles/pressed = ExtResource("button_box")',
      "HBoxContainer/constants/separation = 14",
      'HSlider/styles/grabber_area_highlight = SubResource("filled")',
      'MainButton/base_type = &"Button"',
      `MainButton/colors/font_color = ${rgb("#1d1836")}`,
      `MainButton/colors/font_focus_color = ${rgb("#1d1836")}`,
      `MainButton/colors/font_hover_color = ${rgb("#1d1836")}`,
      `MainButton/colors/font_pressed_color = ${rgb("#1d1836")}`,
      "MainButton/font_sizes/font_size = 30",
      'MainButton/styles/hover = ExtResource("main_hover_box")',
      'MainButton/styles/normal = ExtResource("main_button_box")',
      'MainButton/styles/pressed = ExtResource("main_hover_box")',
      'PanelContainer/styles/panel = ExtResource("panel_box")',
      'QuietButton/base_type = &"Button"',
      `QuietButton/colors/font_color = ${rgb("#cfc8f0")}`,
      'QuietButton/styles/normal = SubResource("nothing")',
      `SmallText/colors/font_color = ${rgb("#cfc8f0")}`,
      "VBoxContainer/constants/separation = 12",
    ].join("\n"),
  ]).replace(
    "[resource]",
    '[sub_resource type="StyleBoxEmpty" id="nothing"]\ncontent_margin_left = 26.0\ncontent_margin_top = 9.0\ncontent_margin_right = 26.0\ncontent_margin_bottom = 9.0\n\n[sub_resource type="StyleBoxFlat" id="filled"]\ncontent_margin_top = 8.0\ncontent_margin_bottom = 8.0\nbg_color = Color(1, 0.8314, 0.3686, 1)\ncorner_radius_top_left = 4\ncorner_radius_top_right = 4\ncorner_radius_bottom_right = 4\ncorner_radius_bottom_left = 4\n\n[resource]',
  );
  const styled = lesson > 2 && {
    "theme.tres": look,
    "button.tres": done("3-s1")
      ? box(rgb("#4a3f8f"), { round: 14 })
      : box(rgb("#6b6b6b"), { round: 0 }),
    "hover.tres": box(rgb("#6a5cc0")),
    "main_button.tres": box(rgb("#ffd45e"), { side: 34, top: 12 }),
    "main_hover.tres": box(rgb("#ffe493"), { side: 34, top: 12 }),
    "chosen.tres": box(rgb("#000000", 0), {
      border: seen ? rgb("#ffffff") : rgb("#4a3f8f", 0.4),
    }),
    "panel.tres": box(done("8-s1") ? rgb("#2a2350") : rgb("#6f68a0"), {
      round: 24,
      side: 40,
      top: 16,
    }),
  };
  const all = {
    "main.tscn":
      task === "1-s1"
        ? boxes()
        : task === "2-s1"
          ? corners()
          : task === "2-s2"
            ? room()
            : lesson < 4
              ? menu()
              : game(),
    "main.gd":
      lesson > 4
        ? mainScript
        : lesson === 4
          ? firstScript
          : (task === "1-s2" || lesson === 3) && menuScript,
    "words.gd": task === "2-s2" && wordsScript,
    ...styled,
    ...(lesson > 3 && { "world.gd": worldScript, "hud.gd": hudScript }),
    "stick.gd": from("6-s2") && stickScript,
    "settings.gd": from("7-s1") && settingsScript,
    "check.gd": from("8-s1") && checkScript,
    "gray.gdshader":
      from("8-s1") &&
      text(
        "shader_type canvas_item;",
        "// Takes all colors away, like an old film.",
        "uniform sampler2D screen : hint_screen_texture;",
        "",
        "void fragment() {",
        "	vec3 seen = texture(screen, SCREEN_UV).rgb;",
        "	COLOR = vec4(vec3(dot(seen, vec3(0.299, 0.587, 0.114))), 1.0);",
        "}",
      ),
  };
  return Object.fromEntries(Object.entries(all).filter(([, made]) => made));
}
export { TASKS };
export const projects = Object.fromEntries(
  TASKS.map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
/** Pictures that learners put into the project themselves. */
const GIVES = {
  "4-s1": ["heart_empty.svg"],
  "8-s1": ["rotten_marked.svg"],
};
/** All files of a task, with the pictures and sounds that it uses. */
export function filesOf(task, when = "start") {
  const made = projects[task][when];
  const used = Object.values(made).join("\n");
  return {
    ...Object.fromEntries(
      Object.entries({ ...pictures, ...sounds }).filter(
        ([file]) =>
          used.includes(`res://${file}`) || GIVES[task]?.includes(file),
      ),
    ),
    ...made,
  };
}
export const renderer = () => "gl_compatibility";

// ---------- Project settings ----------
const event = (type, more) =>
  `Object(${type},"resource_local_to_scene":false,"resource_name":"","device":-1,${more},"script":null)`;
const key = (code) =>
  event(
    "InputEventKey",
    `"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"pressed":false,"keycode":0,"physical_keycode":${code},"key_label":0,"unicode":0,"location":0,"echo":false`,
  );
const cross = (number) =>
  event(
    "InputEventJoypadButton",
    `"button_index":${number},"pressure":0.0,"pressed":false`,
  );
const axis = (number, value) =>
  event("InputEventJoypadMotion", `"axis":${number},"axis_value":${value}.0`);
const actions = Object.entries({
  left: [key(4194319), cross(13), axis(0, -1)],
  right: [key(4194321), cross(14), axis(0, 1)],
  up: [key(4194320), cross(11), axis(1, -1)],
  down: [key(4194322), cross(12), axis(1, 1)],
})
  .map(
    ([name, list]) =>
      `${name}={\n"deadzone": 0.2,\n"events": [${list.join(", ")}]\n}`,
  )
  .join("\n");
/** What a task has in its project settings, as text for project.godot. */
export function settingsOf(task) {
  return (
    '\n[display]\n\nwindow/stretch/mode="canvas_items"\nwindow/stretch/aspect="expand"\n' +
    (Number(task[0]) > 3 ? `\n[input]\n\n${actions}\n` : "")
  );
}
