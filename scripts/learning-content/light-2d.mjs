// The projects of the course 2D Lighting in Godot: pictures, scenes and scripts as
// text. The lessons, the videos and the downloads all use them.

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>\n`;
const rect = (x, y, w, h, fill, more = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${more}/>`;
const shape = (points, fill) => `<polygon points="${points}" fill="${fill}"/>`;

// A normal map stores directions as colors. Red is right, green is up, blue is
// towards the player.
const flat = "#8080ff";
const side = {
  left: "#2a80d5",
  right: "#d580d5",
  top: "#80d5d5",
  low: "#802ad5",
};
/** A block with slanted edges, for a normal map. */
const block = (x, y, w, h, e) =>
  rect(x, y, w, h, flat) +
  shape(
    `${x},${y} ${x + w},${y} ${x + w - e},${y + e} ${x + e},${y + e}`,
    side.top,
  ) +
  shape(
    `${x},${y + h} ${x + w},${y + h} ${x + w - e},${y + h - e} ${x + e},${y + h - e}`,
    side.low,
  ) +
  shape(
    `${x},${y} ${x + e},${y + e} ${x + e},${y + h - e} ${x},${y + h}`,
    side.left,
  ) +
  shape(
    `${x + w},${y} ${x + w - e},${y + e} ${x + w - e},${y + h - e} ${x + w},${y + h}`,
    side.right,
  );

const bricks = (draw) => {
  let out = "";
  for (let row = 0; row < 4; row++)
    for (let i = -1; i < 2; i++) {
      const x = i * 128 + (row % 2 ? 64 : 0);
      out += draw(x + 3, row * 64 + 3, 122, 58, row * 3 + ((i + 2) % 2));
    }
  return out;
};
const stones = ["#8b8794", "#7d7a88", "#928d98", "#85808f", "#797583"];
const planks = (draw) =>
  [0, 1, 2].map((i) => draw(12, 12 + i * 25, 72, 22)).join("");

export const pictures = {
  "wall.svg": svg(
    256,
    256,
    rect(0, 0, 256, 256, "#4b4855") +
      bricks((x, y, w, h, n) => rect(x, y, w, h, stones[n % 5], ' rx="5"')),
  ),
  "wall_normal.svg": svg(
    256,
    256,
    rect(0, 0, 256, 256, flat) + bricks((x, y, w, h) => block(x, y, w, h, 9)),
  ),
  "floor.svg": svg(
    128,
    96,
    rect(0, 0, 128, 96, "#5b4636") +
      rect(0, 0, 128, 10, "#7a6048") +
      rect(2, 12, 60, 38, "#6a5240") +
      rect(66, 12, 60, 38, "#644d3c") +
      rect(-30, 54, 60, 40, "#644d3c") +
      rect(34, 54, 60, 40, "#6a5240") +
      rect(98, 54, 60, 40, "#644d3c"),
  ),
  "crate.svg": svg(
    96,
    96,
    rect(0, 0, 96, 96, "#8a5a2b", ' rx="4"') +
      planks((x, y, w, h) => rect(x, y, w, h, "#b27a40")) +
      `<path d="M16 80 80 16" stroke="#8a5a2b" stroke-width="11"/>` +
      [6, 90]
        .map((x) =>
          [6, 90]
            .map((y) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#4d3116"/>`)
            .join(""),
        )
        .join(""),
  ),
  "crate_normal.svg": svg(
    96,
    96,
    block(0, 0, 96, 96, 8) + planks((x, y, w, h) => block(x, y, w, h, 5)),
  ),
  "hero.svg": svg(
    64,
    96,
    `<path d="M14 92V52q0-14 18-14t18 14v40H36V74h-8v18z" fill="#3f7fbf"/><path d="M12 54q20-14 40 0l-2 10q-18-10-36 0z" fill="#d9534f"/><circle cx="32" cy="24" r="18" fill="#f2c9a1"/><path d="M13 22q1-19 19-19t19 19q-19-9-38 0z" fill="#6b3f20"/><circle cx="28" cy="26" r="2.6" fill="#222"/><circle cx="41" cy="26" r="2.6" fill="#222"/>`,
  ),
  "lamp.svg": svg(
    48,
    80,
    `<path d="M24 0v18" stroke="#2b2b33" stroke-width="4"/><path d="M8 26 24 14 40 26z" fill="#3a3a45"/><path d="M12 28h24l-3 34H15z" fill="#ffd98a"/><path d="M12 28h24l-3 34H15zM24 28v34" fill="none" stroke="#3a3a45" stroke-width="4"/><path d="M11 62h26v7H11z" fill="#3a3a45"/>`,
  ),
  "crystal.svg": svg(
    72,
    96,
    `<path d="M36 2 56 34 46 94H26L16 34z" fill="#3fd6c8"/><path d="M36 2 36 94H26L16 34z" fill="#7df0e4"/><path d="M58 40 70 58 62 94H50z" fill="#2fb3a8"/><path d="M14 46 3 62l7 32h12z" fill="#53ddd0"/>`,
  ),
  "hills.svg": svg(
    960,
    320,
    `<path d="M0 180 150 60l110 90L420 30l170 150 130-90 240 130v100H0z" fill="#5d6f9b"/><path d="M0 250 200 150l180 90 200-110 180 110 200-70v150H0z" fill="#455781"/>`,
  ),
  "light.svg": svg(
    512,
    512,
    `<defs><radialGradient id="g"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#fff" stop-opacity=".62"/><stop offset=".5" stop-color="#fff" stop-opacity=".28"/><stop offset=".75" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="256" cy="256" r="256" fill="url(#g)"/>`,
  ),
  "beam.svg": svg(
    256,
    512,
    `<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>` +
      [0, 7, 14, 21, 28, 35, 42]
        .map(
          (i) =>
            `<path d="M${88 + i * 0.7} 0H${168 - i * 0.7}L${256 - i * 2.4} 512H${i * 2.4}z" fill="url(#b)"/>`,
        )
        .join(""),
  ),
};

// The camp is seen from above.
Object.assign(pictures, {
  "grass.svg": svg(
    128,
    128,
    rect(0, 0, 128, 128, "#6f9a4e") +
      [
        [14, 20],
        [70, 12],
        [104, 58],
        [40, 70],
        [86, 100],
        [18, 112],
      ]
        .map(
          ([x, y]) =>
            `<path d="M${x} ${y}l4-10 3 10 5-8 1 8z" fill="#5d8640"/>`,
        )
        .join(""),
  ),
  "tree.svg": svg(
    128,
    128,
    `<circle cx="64" cy="64" r="58" fill="#3f6b35"/><circle cx="56" cy="56" r="42" fill="#4f8142"/><circle cx="50" cy="48" r="22" fill="#639a52"/>`,
  ),
  "tent.svg": svg(
    160,
    128,
    `<path d="M8 8h144v112H8z" fill="#c8743c"/><path d="M8 58h144v12H8z" fill="#8f4d24"/><path d="M8 8h144v50H8z" fill="#dd8c50"/>`,
  ),
  "post.svg": svg(
    40,
    40,
    `<circle cx="20" cy="20" r="17" fill="#3a3a45"/><circle cx="20" cy="20" r="11" fill="#ffe2a0"/>`,
  ),
});

const text = (id) =>
  `[ext_resource type="Texture2D" path="res://${id}.svg" id="${id}"]`;
const code = (id) =>
  `[ext_resource type="Script" path="res://${id}.gd" id="${id}_script"]`;
/** A scene from its files, its own resources and its nodes. */
const scene = (textures, nodes, { scripts = [], own = [], root = "" } = {}) =>
  [
    "[gd_scene format=3]",
    [...textures.map(text), ...scripts.map(code)].join("\n"),
    ...own,
    `[node name="Main" type="Node2D"]${root && "\n" + root}`,
    ...nodes,
  ].join("\n\n") + "\n";
const node = (name, type, props = "", parent = ".") =>
  `[node name="${name}" type="${type}" parent="${parent}"]${props && "\n" + props}`;
const sprite = (name, file, x, y, more = "", parent) =>
  node(
    name,
    "Sprite2D",
    `position = Vector2(${x}, ${y})\ntexture = ExtResource("${file}")${more && "\n" + more}`,
    parent,
  );
const wide = (w, h) =>
  `texture_repeat = 2\nregion_enabled = true\nregion_rect = Rect2(0, 0, ${w}, ${h})`;

const cellarFiles = ["wall", "floor", "crate", "hero", "lamp"];
const cellarParts = {
  wall: sprite("Wall", "wall", 480, 224, wide(960, 448)),
  floor: sprite("Floor", "floor", 480, 492, wide(960, 96)),
  crate1: sprite("Crate", "crate", 250, 397),
  crate2: sprite("Crate2", "crate", 700, 397),
  crate3: sprite("Crate3", "crate", 676, 301),
  lamp: sprite("Lamp", "lamp", 480, 60),
  hero: sprite("Hero", "hero", 420, 398),
};
const cellar = (changes = {}) => Object.values({ ...cellarParts, ...changes });
const dark = node(
  "Darkness",
  "CanvasModulate",
  "color = Color(0.23, 0.25, 0.4, 1)",
);
const lampLight = (more = "") =>
  node(
    "LampLight",
    "PointLight2D",
    `position = Vector2(480, 86)\ncolor = Color(1, 0.77, 0.42, 1)\nenergy = 1.5${more && "\n" + more}\ntexture = ExtResource("light")\ntexture_scale = 2.0`,
  );

export const heroScript = `extends Sprite2D

const SPEED := 220.0

func _process(delta):
	position.x += Input.get_axis("ui_left", "ui_right") * SPEED * delta
	position.x = clampf(position.x, 40, 920)
`;
export const flicker = `extends PointLight2D

func _process(delta):
	energy = lerpf(energy, randf_range(0.7, 1.7), 8 * delta)
`;
const walker = sprite(
  "Hero",
  "hero",
  420,
  398,
  'script = ExtResource("hero_script")',
);
const torch = (more = "") =>
  node(
    "Torch",
    "PointLight2D",
    `position = Vector2(26, 0)\ncolor = Color(1, 0.62, 0.3, 1)\nenergy = 1.2${more && "\n" + more}\ntexture = ExtResource("light")\ntexture_scale = 1.3`,
    "Hero",
  );

/** What stops light: a square a little smaller than a crate. */
const boxShape = `[sub_resource type="OccluderPolygon2D" id="box"]
cull_mode = 2
polygon = PackedVector2Array(-46, -46, 46, -46, 46, 46, -46, 46)`;
const blocks = (names) =>
  names.map((name) =>
    node("Shadow", "LightOccluder2D", 'occluder = SubResource("box")', name),
  );

const campFiles = ["grass", "tree", "tent", "crate", "post"];
const campNodes = [
  sprite("Grass", "grass", 480, 270, wide(960, 540)),
  sprite("Tent", "tent", 300, 190),
  sprite("Tree", "tree", 640, 150),
  sprite("Tree2", "tree", 770, 390),
  sprite("Crate", "crate", 480, 350, "scale = Vector2(0.6, 0.6)"),
  sprite("Post", "post", 200, 390),
];
const ring = (r) =>
  Array.from({ length: 12 }, (_, i) =>
    [Math.cos((i * Math.PI) / 6) * r, Math.sin((i * Math.PI) / 6) * r]
      .map((v) => Math.round(v))
      .join(", "),
  ).join(", ");
const campShapes = [
  boxShape,
  `[sub_resource type="OccluderPolygon2D" id="round"]\ncull_mode = 2\npolygon = PackedVector2Array(${ring(52)})`,
  `[sub_resource type="OccluderPolygon2D" id="tent"]\ncull_mode = 2\npolygon = PackedVector2Array(-72, -56, 72, -56, 72, 56, -72, 56)`,
];
const campBlocks = [
  ["Tent", "tent"],
  ["Tree", "round"],
  ["Tree2", "round"],
  ["Crate", "box"],
].map(([name, id]) =>
  node("Shadow", "LightOccluder2D", `occluder = SubResource("${id}")`, name),
);
const moon = (more = "") =>
  node(
    "Moon",
    "DirectionalLight2D",
    `rotation = 0.8726646\ncolor = Color(0.62, 0.74, 1, 1)\nenergy = 0.5${more && "\n" + more}`,
  );
const campDark = node(
  "Darkness",
  "CanvasModulate",
  "color = Color(0.2, 0.23, 0.42, 1)",
);
/** The moon and the lamp need different sides of a shape to throw the shadow. */
const camp = (nodes, { cull = 2, ...more } = {}) =>
  scene([...campFiles, "light"], [...campNodes, ...campBlocks, ...nodes], {
    own: campShapes.map((own) =>
      own.replace("cull_mode = 2", `cull_mode = ${cull}`),
    ),
    ...more,
  });

const shadows = [...cellar(), ...blocks(["Crate", "Crate2", "Crate3"]), dark];
const shadowScene = (more) =>
  scene([...cellarFiles, "light"], [...shadows, lampLight(more)], {
    own: [boxShape],
  });

const heroLight = node(
  "HeroLight",
  "PointLight2D",
  'energy = 0.8\nrange_item_cull_mask = 2\ntexture = ExtResource("light")\ntexture_scale = 0.6',
  "Hero",
);
const normal = (id) =>
  `[sub_resource type="CanvasTexture" id="${id}_deep"]\ndiffuse_texture = ExtResource("${id}")\nnormal_texture = ExtResource("${id}_normal")`;
const halfShadow = scene(
  [...cellarFiles, "light"],
  [...cellar(), ...blocks(["Crate", "Crate2"]), dark, lampLight()],
  { own: [boxShape] },
);
const deepWall = cellarParts.wall.replace(
  'ExtResource("wall")',
  'SubResource("wall_deep")',
);
const low = lampLight("height = 40.0");

const hill = (more = "") =>
  [
    node("Background", "CanvasLayer", "layer = -1"),
    node(
      "Sky",
      "ColorRect",
      "offset_right = 960.0\noffset_bottom = 540.0\ncolor = Color(0.55, 0.68, 0.9, 1)",
      "Background",
    ),
    sprite("Hills", "hills", 480, 330, "", "Background"),
    more,
    sprite("Floor", "floor", 480, 492, wide(960, 96)),
    sprite("Crate", "crate", 700, 397),
    sprite("Hero", "hero", 300, 398),
    torch(),
    dark,
  ].filter(Boolean);
const hillFiles = ["hills", "floor", "crate", "hero", "light"];

const glowOwn = `[sub_resource type="Environment" id="glow"]\nbackground_mode = 3\nglow_enabled = true\nglow_intensity = 1.0`;
const world = node(
  "WorldEnvironment",
  "WorldEnvironment",
  'environment = SubResource("glow")',
);
const brightLamp = sprite(
  "Lamp",
  "lamp",
  480,
  60,
  "self_modulate = Color(2.45, 2.45, 2.45, 1)",
);

const shine = `[sub_resource type="CanvasItemMaterial" id="shine"]\nlight_mode = 1`;
const crystalLight = (name) =>
  node(
    "Light",
    "PointLight2D",
    'color = Color(0.3, 1, 0.92, 1)\nenergy = 1.1\ntexture = ExtResource("light")\ntexture_scale = 0.9',
    name,
  );

const glowing =
  'material = SubResource("shine")\nself_modulate = Color(1.57, 1.57, 1.57, 1)';
const crystalScene = (both) =>
  cellarScene(
    [
      ...cellar(),
      sprite("Crystal", "crystal", 140, 398, both ? glowing : ""),
      ...(both ? [crystalLight("Crystal")] : []),
      sprite("Crystal2", "crystal", 830, 398, glowing),
      crystalLight("Crystal2"),
      dark,
      world,
    ],
    { files: ["light", "crystal"], own: [glowOwn, shine] },
  );

export const daytime = `extends CanvasModulate

const NIGHT := Color("2b3266")
const DAY := Color("fff4e0")
const DAY_LENGTH := 10.0

var time := 0.0

func _process(delta):
	time = fmod(time + delta / DAY_LENGTH, 1.0)
	var sun := (1.0 - cos(time * TAU)) / 2.0
	color = NIGHT.lerp(DAY, sun)
	$"../PostLight".energy = 1.4 * clampf(1.0 - sun * 2.5, 0.0, 1.0)
`;
const postLight = node(
  "PostLight",
  "PointLight2D",
  'position = Vector2(200, 390)\ncolor = Color(1, 0.77, 0.42, 1)\nenergy = 1.4\nshadow_enabled = true\ntexture = ExtResource("light")\ntexture_scale = 1.6',
);

const beamOwn = `[sub_resource type="CanvasItemMaterial" id="add"]\nblend_mode = 1\nlight_mode = 1`;
const beam = sprite(
  "Beam",
  "beam",
  560,
  220,
  'modulate = Color(0.75, 0.85, 1, 0.6)\nmaterial = SubResource("add")\nrotation = 0.35\nscale = Vector2(1.3, 1.1)',
);
const dust = node(
  "Dust",
  "CPUParticles2D",
  "position = Vector2(480, 270)\namount = 60\nlifetime = 8.0\npreprocess = 8.0\nemission_shape = 3\nemission_rect_extents = Vector2(480, 220)\ngravity = Vector2(0, 3)\ninitial_velocity_min = 2.0\ninitial_velocity_max = 8.0\nscale_amount_min = 2.0\nscale_amount_max = 4.0\ncolor = Color(1, 0.95, 0.8, 0.7)",
);

/** Dust is a small scene of its own, ready to be used. */
const dustScene = `[gd_scene format=3]

${dust.replace(' parent="."', "").replace("position = Vector2(480, 270)\n", "")}
`;
const manyScript = (body) => `extends Node2D

var lights: Array[Node] = []

func _ready():
	var screen := get_viewport().get_viewport_rid()
	RenderingServer.viewport_set_measure_render_time(screen, true)
	for i in 24:
		var light := $LampLight.duplicate()
		light.position = Vector2(60 + (i % 8) * 120, 70 + floori(i / 8.0) * 130)
		add_child(light)
		lights.append(light)
	$LampLight.hide()

func _process(_delta):
${body}	var screen := get_viewport().get_viewport_rid()
	var time := RenderingServer.viewport_get_measured_render_time_gpu(screen)
	$Screen/Time.text = "Drawing time: %.2f ms" % time
`;
export const many = manyScript("");
export const near = manyScript(`	for light in lights:
		light.enabled = light.position.distance_to($Hero.position) < 300
`);
const tiles = [
  node("WallTiles", "Node2D", "visible = false"),
  ...Array.from({ length: 8 }, (_, i) =>
    sprite(
      "Tile" + (i + 1),
      "wall",
      128 + (i % 4) * 256,
      96 + Math.floor(i / 4) * 256,
      "",
      "WallTiles",
    ),
  ),
];
const manyScene = (one) => {
  const [wall, ...rest] = shadows;
  const [group, ...parts] = tiles;
  return scene(
    [...cellarFiles, "light"],
    [
      wall + (one ? "" : "\nvisible = false"),
      one ? group : group.replace("\nvisible = false", ""),
      ...parts,
      ...rest,
      lampLight(one ? "shadow_enabled = true\nshadow_filter = 2" : "").replace(
        "texture_scale = 2.0",
        "texture_scale = 0.5",
      ),
      node("Screen", "CanvasLayer"),
      node(
        "Time",
        "Label",
        'offset_left = 20.0\noffset_top = 490.0\ntext = "..."\ntheme_override_font_sizes/font_size = 28',
        "Screen",
      ),
    ],
    {
      own: [boxShape],
      scripts: ["main"],
      root: 'script = ExtResource("main_script")',
    },
  );
};
function cellarScene(nodes, more = {}) {
  return scene([...cellarFiles, ...(more.files ?? [])], nodes, more);
}
const day = cellarScene(cellar());
const night = cellarScene([...cellar(), dark], { files: ["light"] });
const lit = cellarScene([...cellar(), dark, lampLight()], { files: ["light"] });
const scripts = { scripts: ["hero"] };
export const projects = {
  "1-s1": { start: { "main.tscn": day }, end: { "main.tscn": night } },
  "1-s2": { start: { "main.tscn": night }, end: { "main.tscn": lit } },
  "2-s1": {
    start: {
      "main.tscn": cellarScene([...cellar({ hero: walker }), dark], {
        files: ["light"],
        ...scripts,
      }),
      "hero.gd": heroScript,
    },
    end: {
      "main.tscn": cellarScene(
        [
          ...cellar({ hero: walker }),
          torch('script = ExtResource("torch_script")'),
          dark,
        ],
        { files: ["light"], scripts: ["hero", "torch"] },
      ),
      "hero.gd": heroScript,
      "torch.gd": flicker,
    },
  },
  "2-s2": {
    start: { "main.tscn": halfShadow },
    end: { "main.tscn": shadowScene("shadow_enabled = true") },
  },
  "3-s1": {
    start: { "main.tscn": camp([campDark], { cull: 1 }) },
    end: {
      "main.tscn": camp([campDark, moon("shadow_enabled = true")], { cull: 1 }),
    },
  },
  "3-s2": {
    start: { "main.tscn": shadowScene("shadow_enabled = true") },
    end: {
      "main.tscn": shadowScene(
        "shadow_enabled = true\nshadow_color = Color(0.05, 0.05, 0.2, 0.75)\nshadow_filter = 2\nshadow_filter_smooth = 4.0",
      ),
    },
  },
  "4-s1": {
    start: { "main.tscn": lit },
    end: {
      "main.tscn": cellarScene([...cellar({ wall: deepWall }), dark, low], {
        files: ["light", "wall_normal"],
        own: [normal("wall")],
      }),
    },
  },
  "4-s2": {
    start: { "main.tscn": lit },
    end: {
      "main.tscn": cellarScene(
        [
          ...cellar({
            hero: sprite("Hero", "hero", 420, 398, "light_mask = 3"),
          }),
          dark,
          lampLight(),
          heroLight,
        ],
        { files: ["light"] },
      ),
    },
  },
  "5-s1": {
    start: { "main.tscn": scene(hillFiles, hill()) },
    end: {
      "main.tscn": scene(
        hillFiles,
        hill(
          node(
            "Night",
            "CanvasModulate",
            "color = Color(0.3, 0.34, 0.6, 1)",
            "Background",
          ) +
            "\n\n" +
            node(
              "MoonLight",
              "PointLight2D",
              'position = Vector2(660, 150)\ncolor = Color(0.75, 0.85, 1, 1)\nenergy = 1.3\nrange_layer_min = -1\nrange_layer_max = -1\ntexture = ExtResource("light")\ntexture_scale = 1.6',
              "Background",
            ),
        ),
      ),
    },
  },
  "5-s2": {
    start: { "main.tscn": lit },
    end: {
      "main.tscn": cellarScene(
        [...cellar({ lamp: brightLamp }), dark, lampLight(), world],
        { files: ["light"], own: [glowOwn] },
      ),
    },
  },
  "6-s1": {
    start: { "main.tscn": crystalScene(false) },
    end: { "main.tscn": crystalScene(true) },
  },
  "6-s2": {
    start: { "main.tscn": camp([campDark, postLight]) },
    end: {
      "main.tscn": camp(
        [
          campDark.replace(
            "color =",
            'script = ExtResource("darkness_script")\ncolor =',
          ),
          postLight,
        ],
        { scripts: ["darkness"] },
      ),
      "darkness.gd": daytime,
    },
  },
  "7-s1": {
    start: { "main.tscn": lit, "dust.tscn": dustScene },
    end: {
      "main.tscn": cellarScene([...cellar(), dark, lampLight(), beam, dust], {
        files: ["light", "beam"],
        own: [beamOwn],
      }),
      "dust.tscn": dustScene,
    },
  },
  "7-s2": {
    start: { "main.tscn": manyScene(true), "main.gd": many },
    end: { "main.tscn": manyScene(false), "main.gd": near },
  },
};
/** Colors brighter than white need this setting of the project. */
export const hdr = ["5-s2", "6-s1"];
/** All files of a task, with the pictures that it needs from start to end. */
export function filesOf(task, when = "start") {
  const { start, end } = projects[task];
  const all = start["main.tscn"] + end["main.tscn"];
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(([name]) =>
        all.includes("res://" + name),
      ),
    ),
    ...{ start, end }[when],
  };
}
