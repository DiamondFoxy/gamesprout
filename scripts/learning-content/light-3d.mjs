// The projects of the course 3D Lighting in Godot: scenes and scripts as text. All
// things are built from simple shapes, so no model has to be downloaded. The
// lessons, the videos and the downloads all use them.

/** Materials: color, roughness, metallic, and the strength of an own light. */
const materials = {
  floor: ["0.42, 0.33, 0.26", 0.7],
  wall: ["0.78, 0.74, 0.68", 0.9],
  red: ["0.75, 0.16, 0.12", 0.9],
  green: ["0.2, 0.5, 0.2", 0.9],
  wood: ["0.6, 0.38, 0.18", 0.8],
  dark: ["0.12, 0.12, 0.15", 0.6],
  robot: ["0.25, 0.5, 0.75", 0.45],
  rust: ["0.8, 0.42, 0.18", 0.55],
  joint: ["0.85, 0.85, 0.88", 0.4],
  eye: ["0.1, 0.1, 0.1", 0.5, 0, "0.4, 1, 0.9", 2],
  grass: ["0.36, 0.52, 0.24", 1],
  leaf: ["0.2, 0.42, 0.18", 1],
  roof: ["0.5, 0.2, 0.15", 0.9],
  chrome: ["0.95, 0.95, 0.95", 0.05, 1],
  plain: ["0.8, 0.8, 0.8", 1],
  bulb: ["1, 0.85, 0.6", 0.5, 0, "1, 0.77, 0.42", 3],
  screen: ["0.1, 0.1, 0.1", 0.5, 0, "0.55, 0.75, 1", 2],
};
const material = (id) => {
  const [color, rough, metal, glow, power] = materials[id];
  return (
    `[sub_resource type="StandardMaterial3D" id="${id}"]\nalbedo_color = Color(${color}, 1)\nroughness = ${rough}` +
    (metal ? `\nmetallic = ${metal}` : "") +
    (glow
      ? `\nemission_enabled = true\nemission = Color(${glow}, 1)\nemission_energy_multiplier = ${power}`
      : "")
  );
};
export const v = (list) => `Vector3(${list.join(", ")})`;
export const turn = (list) =>
  v(list.map((degrees) => +((degrees * Math.PI) / 180).toFixed(5)));
export const node = (name, type, props = [], parent = ".") =>
  [`[node name="${name}" type="${type}" parent="${parent}"]`, ...props].join(
    "\n",
  );
/** A thing made of one shape. `kind` is box, ball, tube or cone. */
export const thing = (
  name,
  kind,
  size,
  at,
  look,
  { rot, parent, more = [] } = {},
) => ({
  name,
  kind,
  size,
  look,
  text: (mesh) =>
    node(
      name,
      "MeshInstance3D",
      [
        `position = ${v(at)}`,
        ...(rot ? [`rotation = ${turn(rot)}`] : []),
        `mesh = SubResource("${mesh}")`,
        ...more,
      ],
      parent,
    ),
});
const shapes = {
  box: (s) => ["BoxMesh", `size = ${v(s)}`],
  ball: ([d]) => ["SphereMesh", `radius = ${d / 2}\nheight = ${d}`],
  tube: ([d, h]) => [
    "CylinderMesh",
    `top_radius = ${d / 2}\nbottom_radius = ${d / 2}\nheight = ${h}`,
  ],
  cone: ([d, h]) => [
    "CylinderMesh",
    `top_radius = 0.0\nbottom_radius = ${d / 2}\nheight = ${h}`,
  ],
};
const group = (name, at, rot) =>
  node(name, "Node3D", [
    `position = ${v(at)}`,
    ...(rot ? [`rotation = ${turn(rot)}`] : []),
  ]);
/** Builds the file: every shape and material is written once. */
export function scene(items, { own = [], scripts = [], root } = {}) {
  const looks = new Set();
  const meshes = new Map();
  const nodes = items.map((item) => {
    if (typeof item === "string") return item;
    looks.add(item.look);
    const key = [item.kind, ...item.size, item.look]
      .join("_")
      .replace(/\./g, "p");
    if (!meshes.has(key)) {
      const [type, props] = shapes[item.kind](item.size);
      meshes.set(
        key,
        `[sub_resource type="${type}" id="${key}"]\nmaterial = SubResource("${item.look}")\nadd_uv2 = true\n${props}`,
      );
    }
    return item.text(key);
  });
  return (
    [
      "[gd_scene format=3]",
      ...scripts.map(
        (id) => `[ext_resource type="Script" path="res://${id}.gd" id="${id}"]`,
      ),
      ...[...looks].map(material),
      ...meshes.values(),
      ...own,
      `[node name="Main" type="Node3D"]${root ? `\nscript = ExtResource("${root}")` : ""}`,
      ...nodes,
    ].join("\n\n") + "\n"
  );
}

export const camera = (at, rot, more = []) =>
  node("Camera", "Camera3D", [
    `position = ${v(at)}`,
    `rotation = ${turn(rot)}`,
    "current = true",
    ...more,
  ]);
const environment = (props) =>
  `[sub_resource type="Environment" id="world"]\n${props.join("\n")}`;
export const world = node("World", "WorldEnvironment", [
  'environment = SubResource("world")',
]);
const skyOwn = [
  '[sub_resource type="ProceduralSkyMaterial" id="sky_look"]',
  '[sub_resource type="Sky" id="sky"]\nsky_material = SubResource("sky_look")',
];
export const skyWorld = (props = []) => [
  ...skyOwn,
  environment(["background_mode = 2", 'sky = SubResource("sky")', ...props]),
];
/** Nearly no light: the lamps do the work. */
const dim = (energy = 0.25, more = [], color = "0.45, 0.5, 0.8") =>
  environment([
    "background_mode = 1",
    "background_color = Color(0.02, 0.025, 0.05, 1)",
    "ambient_light_source = 2",
    `ambient_light_color = Color(${color}, 1)`,
    `ambient_light_energy = ${energy}`,
    ...more,
  ]);

export const robot = (at, rot) => [
  group("Robot", at, rot),
  thing("Body", "box", [0.7, 0.8, 0.45], [0, 0.95, 0], "robot", {
    parent: "Robot",
  }),
  thing("Head", "box", [0.55, 0.42, 0.45], [0, 1.62, 0], "joint", {
    parent: "Robot",
  }),
  thing("EyeLeft", "ball", [0.11], [-0.13, 1.65, 0.23], "eye", {
    parent: "Robot",
  }),
  thing("EyeRight", "ball", [0.11], [0.13, 1.65, 0.23], "eye", {
    parent: "Robot",
  }),
  thing("ArmLeft", "tube", [0.16, 0.75], [-0.47, 0.95, 0], "joint", {
    parent: "Robot",
  }),
  thing("ArmRight", "tube", [0.16, 0.75], [0.47, 0.95, 0], "joint", {
    parent: "Robot",
  }),
  thing("LegLeft", "tube", [0.2, 0.55], [-0.2, 0.28, 0], "dark", {
    parent: "Robot",
  }),
  thing("LegRight", "tube", [0.2, 0.55], [0.2, 0.28, 0], "dark", {
    parent: "Robot",
  }),
];
/** A room that is open to the camera, with a red and a green wall. */
const walls = [
  thing("Floor", "box", [8, 0.2, 7], [0, -0.1, 0], "floor"),
  thing("Back", "box", [8, 4, 0.2], [0, 2, -3.5], "wall"),
  thing("Left", "box", [0.2, 4, 7], [-4, 2, 0], "red"),
  thing("Right", "box", [0.2, 4, 7], [4, 2, 0], "green"),
];
const ceiling = thing("Ceiling", "box", [8, 0.2, 7], [0, 4.1, 0], "wall");
const crates = [
  thing("Crate", "box", [1.1, 1.1, 1.1], [2.3, 0.55, -1.7], "wood", {
    rot: [0, 20, 0],
  }),
  thing("Crate2", "box", [0.8, 0.8, 0.8], [2.2, 1.5, -1.8], "wood", {
    rot: [0, -15, 0],
  }),
  thing("Crate3", "box", [0.9, 0.9, 0.9], [-2.6, 0.45, -1.9], "wood", {
    rot: [0, 35, 0],
  }),
];
const lampThing = [
  thing("Cable", "tube", [0.04, 0.9], [0, 3.55, -0.6], "dark"),
  thing("Bulb", "ball", [0.3], [0, 3, -0.6], "bulb", {
    more: ["cast_shadow = 0"],
  }),
];
const roomCamera = camera([0, 2.1, 7.2], [-5, 0, 0], ["fov = 50.0"]);
const room = [
  roomCamera,
  ...walls,
  ceiling,
  ...crates,
  ...lampThing,
  ...robot([-0.6, 0, -1.4], [0, 15, 0]),
];
const lamp = (energy = 3, more = []) =>
  node("Lamp", "OmniLight3D", [
    "position = Vector3(0, 2.9, -0.6)",
    "light_color = Color(1, 0.77, 0.42, 1)",
    `light_energy = ${energy}`,
    "omni_range = 8.0",
    "shadow_enabled = true",
    ...more,
  ]);

export const tree = (n, x, z) => [
  thing("Trunk" + n, "tube", [0.35, 1.4], [x, 0.7, z], "wood"),
  thing("Leaves" + n, "cone", [2, 2.6], [x, 2.5, z], "leaf"),
];
const yard = [
  camera([0, 3.4, 10.5], [-11, 0, 0], ["fov = 50.0"]),
  thing("Ground", "box", [40, 0.2, 40], [0, -0.1, 0], "grass"),
  thing("House", "box", [3.4, 2.4, 3], [-2.8, 1.2, -1.5], "wall"),
  thing("Roof", "box", [3.8, 0.3, 3.4], [-2.8, 2.55, -1.5], "roof"),
  thing("Door", "box", [0.8, 1.6, 0.1], [-2.8, 0.8, 0.02], "wood"),
  ...tree(1, 1.6, -2.2),
  ...tree(2, 4.2, 0.4),
  ...tree(3, 5.6, -4.5),
  thing("Fence", "box", [4, 0.12, 0.08], [2.6, 0.8, 2.4], "wood"),
  ...[0.8, 1.7, 2.6, 3.5, 4.4].map((x, i) =>
    thing("Post" + (i + 1), "box", [0.12, 1.1, 0.12], [x, 0.55, 2.4], "wood"),
  ),
  ...robot([-0.2, 0, 1.6], [0, 25, 0]),
];
export const sun = (more = []) =>
  node("Sun", "DirectionalLight3D", [
    `rotation = ${turn([-40, 50, 0])}`,
    "light_color = Color(1, 0.94, 0.85, 1)",
    "light_energy = 1.2",
    "shadow_enabled = true",
    ...more,
  ]);

const black = environment([
  "background_mode = 1",
  "background_color = Color(0.02, 0.025, 0.05, 1)",
  "ambient_light_source = 2",
  "ambient_light_color = Color(0, 0, 0, 1)",
]);

const ballMaterial = (id, props) =>
  `[sub_resource type="StandardMaterial3D" id="${id}"]\n${props.join("\n")}`;
const ball = (n, id) =>
  node("Ball" + n, "MeshInstance3D", [
    `position = Vector3(${(n - 2) * 1.7}, 0.75, 0)`,
    'mesh = SubResource("ball")',
    `surface_material_override/0 = SubResource("${id}")`,
  ]);
const ballMesh =
  '[sub_resource type="SphereMesh" id="ball"]\nradius = 0.75\nheight = 1.5';
const table = [
  camera([0, 1.7, 5.6], [-10, 0, 0], ["fov = 45.0"]),
  thing("Ground", "box", [30, 0.2, 30], [0, -0.1, 0], "floor"),
  thing("Block", "box", [1, 2.4, 1], [-3.6, 1.2, -2.5], "red"),
  thing("Block2", "box", [1.4, 1.4, 1.4], [3.4, 0.7, -2.6], "green", {
    rot: [0, 30, 0],
  }),
];
const pbr = (one, two, three) =>
  scene(
    [...table, sun(), world, ball(1, "one"), ball(2, "two"), ball(3, "three")],
    {
      own: [
        ballMesh,
        ballMaterial("one", one),
        ballMaterial("two", two),
        ballMaterial("three", three),
        ...skyWorld(),
      ],
    },
  );
const grey = ["albedo_color = Color(0.8, 0.8, 0.8, 1)"];

const screenThing = thing(
  "Screen",
  "box",
  [2.4, 1.4, 0.1],
  [-2.4, 2.1, -3.3],
  "screen",
);
const areaRoom = [
  roomCamera,
  ...walls,
  ceiling,
  ...crates,
  screenThing,
  ...robot([0.5, 0, -1.2], [0, -25, 0]),
];
const area = node("ScreenLight", "AreaLight3D", [
  "position = Vector3(-2.4, 2.1, -3.2)",
  `rotation = ${turn([0, 180, 0])}`,
  "light_color = Color(0.55, 0.75, 1, 1)",
  "light_energy = 4.0",
  "shadow_enabled = true",
  "area_range = 9.0",
  "area_size = Vector2(2.4, 1.4)",
]);

const sunRoom = [
  roomCamera,
  ...walls,
  ...crates,
  ...robot([-0.6, 0, -1.4], [0, 15, 0]),
];
const roomSun = (more = []) =>
  node("Sun", "DirectionalLight3D", [
    `rotation = ${turn([-52, 48, 0])}`,
    "light_color = Color(1, 0.94, 0.85, 1)",
    "light_energy = 2.5",
    "shadow_enabled = true",
    ...more,
  ]);

export const measure = `extends Label

var usual := 0.0

func _ready():
	# Without a limit the graphics card works at full speed, so times can be compared.
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	RenderingServer.viewport_set_measure_render_time(get_viewport().get_viewport_rid(), true)

func _process(_delta):
	var time := RenderingServer.viewport_get_measured_render_time_gpu(get_viewport().get_viewport_rid())
	usual = lerpf(usual, time, 0.02)
	text = "Drawing time: %.2f ms" % usual
`;
const timeLabel = [
  node("Hud", "CanvasLayer"),
  node(
    "Time",
    "Label",
    [
      "offset_left = 20.0",
      "offset_top = 12.0",
      "theme_override_font_sizes/font_size = 26",
      'text = "..."',
      'script = ExtResource("time")',
    ],
    "Hud",
  ),
];
export const swing = `extends OmniLight3D

var time := 0.0

func _process(delta):
	time += delta
	position.x = sin(time * 1.5) * 2.5
`;

export const daynight = `extends DirectionalLight3D

const DAY_LENGTH := 12.0

var time := 0.05

func _process(delta):
	time = fmod(time + delta / DAY_LENGTH, 1.0)
	rotation.x = -time * TAU
	var height := sin(time * TAU)
	light_energy = clampf(height * 4.0, 0.0, 1.2)
	light_color = Color("ff9a5c").lerp(Color("fff4e0"), clampf(height * 2.0, 0.0, 1.0))
	var day := clampf(height * 2.0 + 0.2, 0.04, 1.0)
	$"../World".environment.background_energy_multiplier = day
	$"../DoorLight".light_energy = clampf(1.0 - height * 5.0, 0.0, 1.0) * 3.0
`;
const doorLight = node("DoorLight", "OmniLight3D", [
  "position = Vector3(-2.8, 1.9, 0.6)",
  "light_color = Color(1, 0.77, 0.42, 1)",
  "light_energy = 3.0",
  "omni_range = 6.0",
  "shadow_enabled = true",
]);

const stageCamera = camera([0, 1.5, 4.9], [-3, 0, 0], ["fov = 38.0"]);
const stage = [
  stageCamera,
  thing("Floor", "box", [12, 0.2, 12], [0, -0.1, 0], "dark"),
  thing("Back", "box", [12, 6, 0.2], [0, 3, -4], "wall"),
  ...robot([0, 0, 0], [0, 25, 0]),
];
const spot = (name, at, rot, color, energy, more = []) =>
  node(name, "SpotLight3D", [
    `position = ${v(at)}`,
    `rotation = ${turn(rot)}`,
    `light_color = Color(${color}, 1)`,
    `light_energy = ${energy}`,
    "shadow_enabled = true",
    "spot_range = 12.0",
    "spot_angle = 30.0",
    ...more,
  ]);
const key = spot("Key", [2.6, 3, 2.8], [-24, 43, 0], "1, 0.9, 0.75", 4);
const fill = spot("Fill", [-3, 1.8, 2.6], [-6, -49, 0], "0.6, 0.75, 1", 1.5);
const rim = spot("Rim", [-2.6, 2.6, -1.4], [-24, -118, 0], "0.6, 0.8, 1", 12);

/** The bulb belongs to the lamp here, so both move. */
const movingRoom = (moves) =>
  scene(
    [
      ...room.filter(({ name }) => name !== "Cable" && name !== "Bulb"),
      lamp(3, moves ? ['script = ExtResource("lamp")'] : []),
      thing("Bulb", "ball", [0.3], [0, 0, 0], "bulb", {
        parent: "Lamp",
        more: ["cast_shadow = 0"],
      }),
      world,
      ...timeLabel,
    ],
    {
      own: [dim(0.1, ["sdfgi_enabled = true"])],
      scripts: ["time", ...(moves ? ["lamp"] : [])],
    },
  );
const roomScene = (more, own = [dim()], options = {}) =>
  scene([...room, world, ...more], { own, ...options });

/** Things that move are not painted. They get their light from probes. */
const bakeRoom = sunRoom.map((item) =>
  item.look && /"Robot"/.test(item.text(""))
    ? {
        ...item,
        text: (mesh) =>
          item.text(mesh).replace("\nmesh =", "\ngi_mode = 2\nmesh ="),
      }
    : item,
);
const bakedRoom = (more) =>
  scene(
    [
      ...bakeRoom,
      roomSun(["light_bake_mode = 1"]),
      world,
      ...timeLabel,
      node("Lightmap", "LightmapGI", more),
    ],
    { own: [dim(0.1)], scripts: ["time"] },
  );

export const projects = {
  "1-s1": {
    start: { "main.tscn": roomScene([]) },
    end: { "main.tscn": roomScene([lamp()]) },
  },
  "1-s2": {
    start: { "main.tscn": scene([...stage, world], { own: [dim(0.3)] }) },
    end: {
      "main.tscn": scene(
        [
          ...stage,
          world,
          spot(
            "Spot",
            [0, 4.5, 2.5],
            [-54, 0, 0],
            "1, 0.95, 0.85",
            10,
            [],
          ).replace("spot_angle = 30.0", "spot_angle = 20.0"),
        ],
        { own: [dim(0.3)] },
      ),
    },
  },
  "2-s1": {
    start: { "main.tscn": scene([...yard, world], { own: [dim(0.6)] }) },
    end: { "main.tscn": scene([...yard, world, sun()], { own: [dim(0.6)] }) },
  },
  "2-s2": {
    start: { "main.tscn": scene([...yard, sun(), world], { own: [black] }) },
    end: { "main.tscn": scene([...yard, sun(), world], { own: skyWorld() }) },
  },
  "3-s1": {
    start: { "main.tscn": pbr(grey, grey, grey) },
    end: {
      "main.tscn": pbr(
        [
          "albedo_color = Color(1, 0.78, 0.34, 1)",
          "metallic = 1.0",
          "roughness = 0.2",
        ],
        ["albedo_color = Color(0.8, 0.12, 0.1, 1)", "roughness = 0.25"],
        ["albedo_color = Color(0.4, 0.3, 0.22, 1)", "roughness = 1.0"],
      ),
    },
  },
  "3-s2": {
    start: { "main.tscn": scene([...areaRoom, world], { own: [dim(0.12)] }) },
    end: {
      "main.tscn": scene([...areaRoom, world, area], { own: [dim(0.12)] }),
    },
  },
  "4-s1": {
    start: {
      "main.tscn": scene(
        [
          ...yard,
          sun([
            "directional_shadow_mode = 0",
            "directional_shadow_max_distance = 600.0",
          ]),
          world,
        ],
        { own: skyWorld() },
      ),
    },
    end: {
      "main.tscn": scene(
        [
          ...yard,
          sun([
            "directional_shadow_max_distance = 30.0",
            "light_angular_distance = 1.0",
          ]),
          world,
        ],
        { own: skyWorld() },
      ),
    },
  },
  "4-s2": {
    start: {
      "main.tscn": roomScene([lamp(1.2)], [dim(0.8, [], "1, 0.97, 0.92")]),
    },
    end: {
      "main.tscn": roomScene(
        [lamp(1.2)],
        [
          dim(
            0.8,
            ["ssao_enabled = true", "ssao_intensity = 4.0"],
            "1, 0.97, 0.92",
          ),
        ],
      ),
    },
  },
  "5-s1": {
    start: {
      "main.tscn": scene([...sunRoom, roomSun(), world], { own: [dim(0.1)] }),
    },
    end: {
      "main.tscn": scene([...sunRoom, roomSun(), world], {
        own: [dim(0.1, ["sdfgi_enabled = true", "sdfgi_energy = 1.5"])],
      }),
    },
  },
  "5-s2": {
    start: { "main.tscn": movingRoom(false), "time.gd": measure },
    end: {
      "main.tscn": movingRoom(true),
      "time.gd": measure,
      "lamp.gd": swing,
    },
  },
  "6-s1": {
    start: {
      "main.tscn": scene([...bakeRoom, roomSun(), world, ...timeLabel], {
        own: [dim(0.1)],
        scripts: ["time"],
      }),
      "time.gd": measure,
    },
    end: { "main.tscn": bakedRoom([]), "time.gd": measure },
  },
  "6-s2": {
    start: {
      "main.tscn": bakedRoom(["texel_scale = 0.5", "quality = 0"]),
      "time.gd": measure,
    },
    end: {
      "main.tscn": bakedRoom(["texel_scale = 4.0", "quality = 2"]),
      "time.gd": measure,
    },
  },
  "7-s1": {
    start: {
      "main.tscn": roomScene([
        lamp(),
        thing("Mirror", "ball", [1.5], [0.9, 0.75, -0.2], "chrome"),
      ]),
    },
    end: {
      "main.tscn": roomScene([
        lamp(),
        thing("Mirror", "ball", [1.5], [0.9, 0.75, -0.2], "chrome"),
        node("Probe", "ReflectionProbe", [
          "position = Vector3(0, 2, 0)",
          "size = Vector3(7.8, 4, 7)",
          "box_projection = true",
          "interior = true",
        ]),
      ]),
    },
  },
  "7-s2": {
    start: {
      "main.tscn": scene(
        [
          ...stage,
          world,
          spot("Spot", [-2.4, 4.2, 0.4], [-52, -80, 0], "1, 0.95, 0.85", 14),
        ],
        { own: [dim(0.2)] },
      ),
    },
    end: {
      "main.tscn": scene(
        [
          ...stage,
          world,
          spot("Spot", [-2.4, 4.2, 0.4], [-52, -80, 0], "1, 0.95, 0.85", 14, [
            "light_volumetric_fog_energy = 4.0",
          ]),
        ],
        {
          own: [
            dim(0.2, [
              "volumetric_fog_enabled = true",
              "volumetric_fog_density = 0.03",
            ]),
          ],
        },
      ),
    },
  },
  "8-s1": {
    start: { "main.tscn": roomScene([lamp(16)]) },
    end: {
      "main.tscn": roomScene(
        [lamp(16)],
        [dim(0.25, ["tonemap_mode = 4", "tonemap_exposure = 0.9"])],
      ),
    },
  },
  "8-s2": {
    start: {
      "main.tscn": roomScene([lamp()], [dim(0.25, ["tonemap_mode = 4"])]),
    },
    end: {
      "main.tscn": roomScene(
        [lamp()],
        [
          dim(0.25, [
            "tonemap_mode = 4",
            "glow_enabled = true",
            "glow_intensity = 1.0",
            "adjustment_enabled = true",
            "adjustment_contrast = 1.1",
            "adjustment_saturation = 1.15",
          ]),
        ],
      ),
    },
  },
  "9-s1": {
    start: { "main.tscn": scene([...stage, world], { own: [dim(0.08)] }) },
    end: {
      "main.tscn": scene([...stage, world, key, fill, rim], {
        own: [dim(0.08)],
      }),
    },
  },
  "9-s2": {
    start: {
      "main.tscn": scene([...yard, sun(), doorLight, world], {
        own: skyWorld(),
      }),
    },
    end: {
      "main.tscn": scene(
        [...yard, sun(['script = ExtResource("sun")']), doorLight, world],
        { own: skyWorld(), scripts: ["sun"] },
      ),
      "sun.gd": daynight,
    },
  },
};

/** All files of a task at its start or its end. */
export const filesOf = (task, when = "start") => projects[task][when];
