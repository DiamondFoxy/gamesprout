// The projects of the course Shaders & VFX: an evening at a lake, with a wizard and three
// ghosts. Each effect has its own small file: sky, grass, ghost, water and ring are shaders,
// and sparks, fire, flash and smoke are particles. main.gd listens to the keys. The lessons,
// the videos and the downloads all use these files.
import * as fight from "./hitboxes.mjs";
import * as rogue from "./roguelike.mjs";

const { svg } = fight;
const dark = 'stroke="#1b1730" stroke-width="4" stroke-linejoin="round"';
export const pictures = {
  "hills.svg": svg(
    1040,
    200,
    '<path d="M0 200V120q120-90 250-40t240-30 260 30 290-20V200z" fill="#3a2f5c"/><path d="M0 200v-50q160-60 320-14t330-6 390 6v64z" fill="#2a2347"/>',
  ),
  "wizard.svg": svg(
    150,
    180,
    `<path d="M118 34v142" stroke="#6b4527" stroke-width="8" stroke-linecap="round"/><circle cx="118" cy="26" r="13" fill="#8df0ff" ${dark}/>` +
      `<path d="M40 176l16-84h36l20 84z" fill="#5a49b8" ${dark}/><path d="M84 104l34 10" stroke="#5a49b8" stroke-width="16" stroke-linecap="round"/><circle cx="118" cy="114" r="9" fill="#ffd9b3" ${dark}/>` +
      `<circle cx="74" cy="74" r="22" fill="#ffd9b3" ${dark}/><path d="M56 80q18 44 38 0-18 12-38 0z" fill="#f4f1ff" ${dark}/>` +
      `<path d="M40 62q34-14 68 0L70 6z" fill="#4636a0" ${dark}/><circle cx="82" cy="70" r="3" fill="#1b1730"/>`,
  ),
  // The empty edge leaves room for the outline.
  "ghost.svg": svg(
    140,
    160,
    `<path d="M24 140V74q0-52 46-52t46 52v66l-15-14-16 14-15-14-15 14-16-14z" fill="#b9c6f5" ${dark}/><ellipse cx="55" cy="72" rx="8" ry="11" fill="#1b1730"/><ellipse cx="87" cy="72" rx="8" ry="11" fill="#1b1730"/><path d="M58 98q13 12 26 0" fill="none" stroke="#1b1730" stroke-width="5" stroke-linecap="round"/>`,
  ),
  "grass.svg": svg(
    90,
    90,
    '<path d="M14 90Q12 50 2 28q22 22 26 62zM34 90Q32 36 22 4q26 34 28 86zM54 90q0-46 14-74 0 40 4 74zM70 90q4-34 18-52-4 28-2 52z" fill="#4f9a68"/>',
  ),
  "glow.svg": svg(
    64,
    64,
    '<defs><radialGradient id="g"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="32" cy="32" r="32" fill="url(#g)"/>',
  ),
};

const TASKS = rogue.TASKS;
const text = (...lines) =>
  lines
    .flat(4)
    .filter((line) => line !== false && line !== undefined)
    .join("\n") + "\n";

/** A scene or a resource, with the files that it uses: name, type and path. */
function resource(head, uses, ...parts) {
  const all = parts.flat(3).filter(Boolean).join("\n\n");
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
    ...props.flat().filter(Boolean),
  ].join("\n");
const instance = (name, scene, parent, ...props) =>
  [
    `[node name="${name}" parent="${parent}" instance=ExtResource("${scene}")]`,
    ...props,
  ].join("\n");
const area = (x, y, right, bottom) =>
  `offset_left = ${x}.0\noffset_top = ${y}.0\noffset_right = ${right}.0\noffset_bottom = ${bottom}.0`;
const FILES = {
  ...Object.fromEntries(
    Object.keys(pictures).map((file) => [
      file.slice(0, -4),
      ["Texture2D", file],
    ]),
  ),
  ...Object.fromEntries(
    ["sky", "grass", "ghost", "water", "ring"].map((name) => [
      name + "_shader",
      ["Shader", name + ".gdshader"],
    ]),
  ),
  ...Object.fromEntries(
    ["main", "ghost", "ring"].map((name) => [
      name + "_script",
      ["Script", name + ".gd"],
    ]),
  ),
  ...Object.fromEntries(
    ["ghost", "fire"].map((name) => [
      name + "_scene",
      ["PackedScene", name + ".tscn"],
    ]),
  ),
  ghost_look: ["Material", "ghost_look.tres"],
  noise: ["Texture2D", "noise.tres"],
  fire_colors: ["Gradient", "fire_colors.tres"],
  fire_size: ["Curve", "fire_size.tres"],
  light: ["Material", "light.tres"],
};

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

  // ---------- Shaders ----------
  const sky = text(
    "shader_type canvas_item;",
    "// The color of the sky. fragment runs once for each pixel.",
    "",
    done("1-s2") && [
      "uniform vec4 top : source_color = vec4(0.1, 0.08, 0.25, 1.0);",
      "uniform vec4 low : source_color = vec4(0.95, 0.5, 0.42, 1.0);",
      "",
    ],
    "void fragment() {",
    done("1-s2")
      ? "	COLOR = mix(top, low, UV.y);"
      : done("1-s1")
        ? "	COLOR = vec4(UV, 0.0, 1.0);"
        : "	COLOR = vec4(0.2, 0.2, 0.3, 1.0);",
    "}",
  );
  const grass = text(
    "shader_type canvas_item;",
    "// Wind in the grass. vertex runs once for each corner of the picture.",
    "",
    "uniform float speed = 2.0;",
    "uniform float strength = 16.0;",
    "",
    "void vertex() {",
    done("2-s1") && "	float high = 1.0 - UV.y;",
    done("2-s2") && "	float place = MODEL_MATRIX[3].x;",
    done("2-s1") &&
      `	VERTEX.x += sin(TIME * speed${done("2-s2") ? " - place * 0.01" : ""}) * strength * high;`,
    "}",
  );
  const ghostShader = text(
    "shader_type canvas_item;",
    "// The look of a ghost. COLOR is the pixel of its picture.",
    "",
    done("3-s1") && "uniform float flash : hint_range(0.0, 1.0) = 0.0;",
    done("4-s1") && [
      "uniform vec4 edge : source_color = vec4(1.0, 0.85, 0.3, 1.0);",
      "uniform float wide = 0.0;",
    ],
    done("4-s2") && [
      "uniform sampler2D noise;",
      "uniform vec4 ember : source_color = vec4(1.0, 0.5, 0.1, 1.0);",
      "uniform float gone : hint_range(0.0, 1.0) = 0.0;",
    ],
    done("3-s1") && "",
    "void fragment() {",
    done("3-s1") && "	COLOR.rgb = mix(COLOR.rgb, vec3(1.0), flash);",
    done("4-s1") && [
      "	float near = 0.0;",
      "	for (int i = 0; i < 8; i++) {",
      "		float angle = float(i) * PI / 4.0;",
      "		vec2 way = vec2(cos(angle), sin(angle)) * wide;",
      "		near = max(near, texture(TEXTURE, UV + way * TEXTURE_PIXEL_SIZE).a);",
      "	}",
      "	COLOR = mix(vec4(edge.rgb, near), COLOR, COLOR.a);",
    ],
    done("4-s2") && [
      "	float grain = texture(noise, UV).r;",
      "	if (gone > 0.0 && grain < gone + 0.1) {",
      "		COLOR.rgb = ember.rgb;",
      "	}",
      "	COLOR.a *= step(gone, grain);",
    ],
    "}",
  );
  const water = text(
    "shader_type canvas_item;",
    "// A lake that mirrors everything above it.",
    "",
    done("5-s1") && [
      "uniform sampler2D screen : hint_screen_texture, filter_linear;",
      "uniform float reach = 0.9;",
    ],
    "uniform vec4 deep : source_color = vec4(0.08, 0.14, 0.32, 1.0);",
    "",
    "void fragment() {",
    done("5-s1")
      ? [
          "	vec2 spot = SCREEN_UV - vec2(0.0, UV.y * reach);",
          done("5-s2") && [
            "	float wave = sin(UV.y * 70.0 - TIME * 3.0) + sin(UV.y * 31.0 + TIME * 2.0);",
            "	spot.x += wave * 0.006 * UV.y;",
          ],
          "	COLOR = mix(texture(screen, spot), deep, 0.35);",
          done("5-s2") && [
            "	float shore = 0.03 + 0.012 * sin(UV.x * 50.0 + TIME * 1.5);",
            "	COLOR.rgb += 0.5 * smoothstep(0.02, 0.0, abs(UV.y - shore));",
          ],
        ]
      : "	COLOR = deep;",
    "}",
  );
  const ring = text(
    "shader_type canvas_item;",
    "// A shock wave. age goes from 0 to 1 while it grows, see ring.gd.",
    "",
    "uniform sampler2D screen : hint_screen_texture, filter_linear;",
    "uniform float age : hint_range(0.0, 1.0) = 0.0;",
    "",
    "void fragment() {",
    done("7-s1")
      ? [
          "	vec2 way = UV - vec2(0.5);",
          "	float far = length(way) * 2.0;",
          "	float ring = smoothstep(0.2, 0.0, abs(far - age * 0.8)) * (1.0 - age);",
          "	COLOR = texture(screen, SCREEN_UV - way * ring * 0.25);",
          "	COLOR.rgb += ring * 0.3;",
        ]
      : "	COLOR = texture(screen, SCREEN_UV);",
    "}",
  );

  // ---------- Scripts ----------
  const strong = (name, calm) => (done("8-s2") ? calm : name);
  const ghost = text(
    "class_name Ghost",
    "extends Sprite2D",
    "# One ghost. How it looks is written in ghost.gdshader.",
    "",
    "signal hurt(ghost: Ghost)",
    "signal died(ghost: Ghost)",
    "",
    "var health := 3",
    "var home := 0.0",
    "var time := 0.0",
    "",
    "func _ready():",
    "	home = position.y",
    done("3-s2") && "	material = material.duplicate()",
    "",
    "func _process(delta):",
    "	time += delta",
    "	position.y = home + 8.0 * sin(time * 2.0 + position.x)",
    "",
    `func choose(${done("4-s1") ? "" : "_"}on: bool):`,
    done("4-s1")
      ? '	material.set_shader_parameter("wide", 5.0 if on else 0.0)'
      : "	pass",
    "",
    "func hit():",
    "	health -= 1",
    "	hurt.emit(self)",
    done("3-s1") && [
      `	material.set_shader_parameter("flash", ${strong("1.0", "0.3 if Look.calm else 1.0")})`,
      '	create_tween().tween_property(material, "shader_parameter/flash", 0.0, 0.25)',
    ],
    "	if health <= 0:",
    "		vanish()",
    "",
    "func vanish():",
    "	died.emit(self)",
    done("4-s2") && [
      "	var tween := create_tween()",
      '	tween.tween_property(material, "shader_parameter/gone", 1.0, 0.8)',
      "	await tween.finished",
    ],
    "	queue_free()",
  );
  const ringScript = text(
    "extends BackBufferCopy",
    "# The parent copies the screen again, so that the wave sees everything below it.",
    "",
    "func _ready():",
    "	var look: ShaderMaterial = $Wave.material.duplicate()",
    "	$Wave.material = look",
    "	var tween := create_tween()",
    '	tween.tween_property(look, "shader_parameter/age", 1.0, 0.6)',
    "	tween.tween_callback(queue_free)",
  );
  const keys = [
    "Left and Right choose a ghost, Space casts a spell, and R starts again.",
    from("7-s1") && "S is slow motion.",
    from("8-s1") && "T shows sixty bursts at once.",
    done("8-s2") && "C is the calm look.",
  ].filter(Boolean);
  const main = text(
    "extends Node2D",
    keys.map((line) => "# " + line),
    "",
    from("6-s1") && 'const SPARKS := preload("res://sparks.tscn")',
    from("7-s1") && 'const RING := preload("res://ring.tscn")',
    from("7-s2") && [
      'const FLASH := preload("res://flash.tscn")',
      'const SMOKE := preload("res://smoke.tscn")',
    ],
    done("8-s1") && "const MOST := 20",
    "const STAFF := Vector2(223, 266)",
    "var ghosts := []",
    "var chosen := 0",
    from("7-s2") && "var shake := 0.0",
    "",
    "func _ready():",
    "	Engine.time_scale = 1.0",
    "	ghosts = $Ghosts.get_children()",
    "	for ghost: Ghost in ghosts:",
    from("6-s1") && "		ghost.hurt.connect(_on_hurt)",
    "		ghost.died.connect(_on_died)",
    "	select(0)",
    from("7-s2") && [
      "",
      "func _process(delta):",
      "	shake = move_toward(shake, 0.0, 40.0 * delta)",
      `	position = Vector2(randf_range(-1, 1), randf_range(-1, 1)) * ${done("8-s2") ? "(0.0 if Look.calm else shake)" : "shake"}`,
      from("8-s1") &&
        '	$Screen/Count.text = "%d effects, %d frames per second" % [get_tree().get_node_count_in_group("effects"), Engine.get_frames_per_second()]',
    ],
    "",
    "func _unhandled_key_input(event):",
    "	if not event.pressed or event.echo:",
    "		return",
    "	match event.keycode:",
    "		KEY_LEFT: select(-1)",
    "		KEY_RIGHT: select(1)",
    "		KEY_SPACE: cast()",
    "		KEY_R: get_tree().reload_current_scene()",
    from("7-s1") &&
      "		KEY_S: Engine.time_scale = 0.2 if Engine.time_scale == 1.0 else 1.0",
    from("8-s1") && "		KEY_T: many()",
    done("8-s2") && "		KEY_C: Look.calm = not Look.calm",
    "",
    "func select(way: int):",
    "	if ghosts.is_empty():",
    "		return",
    "	chosen = posmod(chosen + way, ghosts.size())",
    "	for i in ghosts.size():",
    "		ghosts[i].choose(i == chosen)",
    "",
    "## A light flies from the staff to the ghost.",
    "func cast():",
    "	if ghosts.is_empty():",
    "		return",
    "	var ghost: Ghost = ghosts[chosen]",
    "	var bolt := Sprite2D.new()",
    '	bolt.texture = preload("res://glow.svg")',
    "	bolt.position = STAFF",
    "	add_child(bolt)",
    "	var tween := create_tween()",
    '	tween.tween_property(bolt, "position", ghost.position, 0.25)',
    "	tween.tween_callback(bolt.queue_free)",
    "	tween.tween_callback(func(): if ghost in ghosts: ghost.hit())",
    from("6-s1") && [
      "",
      "func _on_hurt(ghost: Ghost):",
      "	burst(SPARKS, ghost.position)",
    ],
    "",
    "func _on_died(ghost: Ghost):",
    "	ghosts.erase(ghost)",
    "	select(0)",
    from("7-s2")
      ? "	boom(ghost.position)"
      : from("7-s1") && "	burst(RING, ghost.position)",
    from("7-s2") && [
      "",
      "func boom(place: Vector2):",
      done("7-s2")
        ? [
            done("8-s2")
              ? ["	if not Look.calm:", "		burst(FLASH, place)"]
              : "	burst(FLASH, place)",
            "	await get_tree().create_timer(0.08).timeout",
            "	burst(RING, place)",
            "	burst(SPARKS, place)",
            "	shake = 12.0",
            "	await get_tree().create_timer(0.2).timeout",
            "	burst(SMOKE, place)",
          ]
        : [
            "	burst(FLASH, place)",
            "	burst(RING, place)",
            "	burst(SPARKS, place)",
            "	burst(SMOKE, place)",
          ],
    ],
    from("6-s1") && [
      "",
      "## Shows an effect at this place.",
      "func burst(scene: PackedScene, place: Vector2):",
      done("8-s1") && [
        '	if get_tree().get_node_count_in_group("effects") >= MOST:',
        "		return",
      ],
      "	var effect := scene.instantiate()",
      "	effect.position = place",
      from("8-s1") && '	effect.add_to_group("effects")',
      "	add_child(effect)",
      "	if effect is CPUParticles2D:",
      "		effect.emitting = true",
      done("8-s1") && "		effect.finished.connect(effect.queue_free)",
    ],
    from("8-s1") && [
      "",
      "func many():",
      "	for i in 60:",
      "		burst(SPARKS, Vector2(randf_range(300, 900), randf_range(80, 380)))",
    ],
  );

  // ---------- Particles ----------
  const particles = (name, ...props) =>
    resource("gd_scene", FILES, [
      node(
        name,
        "CPUParticles2D",
        "",
        ...props,
        'texture = ExtResource("glow")',
      ),
    ]);
  const sparks = done("6-s1")
    ? particles(
        "Sparks",
        "emitting = false",
        "amount = 24",
        "lifetime = 0.6",
        "one_shot = true",
        "explosiveness = 1.0",
        "spread = 180.0",
        "gravity = Vector2(0, 500)",
        "initial_velocity_min = 120.0",
        "initial_velocity_max = 380.0",
        "scale_amount_min = 0.1",
        "scale_amount_max = 0.3",
        "color = Color(1, 0.88, 0.5, 1)",
      )
    : particles(
        "Sparks",
        "emitting = false",
        "gravity = Vector2(0, 500)",
        "scale_amount_min = 0.1",
        "scale_amount_max = 0.3",
        "color = Color(1, 0.88, 0.5, 1)",
      );
  const fire = particles(
    "Fire",
    done("6-s2") && 'material = ExtResource("light")',
    "amount = 22",
    `lifetime = 0.9`,
    "preprocess = 1.0",
    "emission_shape = 1",
    "emission_sphere_radius = 12.0",
    "direction = Vector2(0, -1)",
    "spread = 10.0",
    "gravity = Vector2(0, -90)",
    "initial_velocity_min = 30.0",
    "initial_velocity_max = 70.0",
    "scale_amount_min = 0.5",
    "scale_amount_max = 0.8",
    done("6-s2") && [
      'scale_amount_curve = ExtResource("fire_size")',
      'color_ramp = ExtResource("fire_colors")',
    ],
  );
  const flash = particles(
    "Flash",
    'material = ExtResource("light")',
    "emitting = false",
    "amount = 1",
    "lifetime = 0.15",
    "one_shot = true",
    "explosiveness = 1.0",
    "gravity = Vector2(0, 0)",
    "scale_amount_min = 5.0",
    "scale_amount_max = 5.0",
  );
  const smoke = resource("gd_scene", FILES, [
    '[sub_resource type="Gradient" id="fades"]\noffsets = PackedFloat32Array(0, 0.2, 1)\ncolors = PackedColorArray(0.6, 0.6, 0.75, 0, 0.7, 0.7, 0.85, 0.7, 0.4, 0.4, 0.55, 0)',
    node(
      "Smoke",
      "CPUParticles2D",
      "",
      "emitting = false",
      "amount = 20",
      "lifetime = 1.6",
      "one_shot = true",
      "explosiveness = 0.9",
      "emission_shape = 1",
      "emission_sphere_radius = 30.0",
      "direction = Vector2(0, -1)",
      "spread = 60.0",
      "gravity = Vector2(0, -40)",
      "initial_velocity_min = 10.0",
      "initial_velocity_max = 50.0",
      "scale_amount_min = 1.0",
      "scale_amount_max = 2.2",
      'color_ramp = SubResource("fades")',
      'texture = ExtResource("glow")',
    ),
  ]);

  // ---------- Scenes ----------
  const look = (id, shader) =>
    `[sub_resource type="ShaderMaterial" id="${id}"]\nshader = ExtResource("${shader}")`;
  const lake = from("5-s1");
  const tufts = [30, 130, 300, 345, 480, 545, 650, 760, 800, 930];
  const words = (name, y, line) =>
    node(
      name,
      "Label",
      "Screen",
      area(20, y, 940, y + 32),
      "theme_override_colors/font_outline_color = Color(0.1, 0.08, 0.2, 1)",
      "theme_override_constants/outline_size = 8",
      "theme_override_font_sizes/font_size = 20",
      line && `text = "${line}"`,
    );
  const scene = resource(
    "gd_scene",
    FILES,
    look("sky_look", "sky_shader"),
    from("2-s1") && look("grass_look", "grass_shader"),
    lake && look("water_look", "water_shader"),
    from("3-s1")
      ? node("Main", "Node2D", "", 'script = ExtResource("main_script")')
      : node("Main", "Node2D", ""),
    node(
      "Sky",
      "ColorRect",
      ".",
      'material = SubResource("sky_look")',
      area(-40, -40, 1000, 440),
    ),
    node(
      "Hills",
      "Sprite2D",
      ".",
      "position = Vector2(480, 330)",
      'texture = ExtResource("hills")',
    ),
    node(
      "Ground",
      "ColorRect",
      ".",
      area(-40, 412, 1000, 580),
      "color = Color(0.17, 0.27, 0.3, 1)",
    ),
    from("2-s1") && [
      node("Grass", "Node2D", "."),
      ...tufts.map((x, n) =>
        node(
          "Tuft" + (n + 1),
          "Sprite2D",
          "Grass",
          'material = SubResource("grass_look")',
          `position = Vector2(${x}, ${372 + (n % 3) * 4})`,
          'texture = ExtResource("grass")',
        ),
      ),
    ],
    node(
      "Wizard",
      "Sprite2D",
      ".",
      "position = Vector2(180, 330)",
      'texture = ExtResource("wizard")',
    ),
    from("6-s2") &&
      instance("Fire", "fire_scene", ".", "position = Vector2(70, 404)"),
    from("3-s1") && [
      node("Ghosts", "Node2D", "."),
      ...[430, 610, 790].map((x, n) =>
        instance(
          "Ghost" + (n + 1),
          "ghost_scene",
          "Ghosts",
          `position = Vector2(${x}, ${[290, 250, 290][n]})`,
        ),
      ),
    ],
    lake &&
      node(
        "Water",
        "ColorRect",
        ".",
        'material = SubResource("water_look")',
        area(-40, 432, 1000, 580),
      ),
    from("3-s1") && [
      node("Screen", "CanvasLayer", "."),
      words("Help", 12, "Left, Right: choose     Space: spell     R: again"),
      from("8-s1") && words("Count", 44),
    ],
  );
  const all = {
    "main.tscn": scene,
    "sky.gdshader": sky,
    "grass.gdshader": from("2-s1") && grass,
    "ghost.gdshader": from("3-s1") && ghostShader,
    "water.gdshader": from("5-s1") && water,
    "ring.gdshader": from("7-s1") && ring,
    "main.gd": from("3-s1") && main,
    "ghost.gd": from("3-s1") && ghost,
    "ring.gd": from("7-s1") && ringScript,
    "look.gd":
      from("8-s2") &&
      text(
        "class_name Look",
        "extends RefCounted",
        "# What the player has chosen. All scripts can read it.",
        "",
        "static var calm := false",
      ),
    "ghost.tscn":
      from("3-s1") &&
      resource("gd_scene", FILES, [
        node(
          "Ghost",
          "Sprite2D",
          "",
          'material = ExtResource("ghost_look")',
          'texture = ExtResource("ghost")',
          'script = ExtResource("ghost_script")',
        ),
      ]),
    "ghost_look.tres":
      from("3-s1") &&
      resource('gd_resource type="ShaderMaterial"', FILES, [
        [
          "[resource]",
          'shader = ExtResource("ghost_shader")',
          done("4-s2") && 'shader_parameter/noise = ExtResource("noise")',
        ]
          .filter(Boolean)
          .join("\n"),
      ]),
    "noise.tres":
      from("4-s2") &&
      resource('gd_resource type="NoiseTexture2D"', FILES, [
        '[sub_resource type="FastNoiseLite" id="grain"]\nfrequency = 0.03',
        '[resource]\nwidth = 128\nheight = 128\nseamless = true\nnoise = SubResource("grain")',
      ]),
    "sparks.tscn": from("6-s1") && sparks,
    "fire.tscn": from("6-s2") && fire,
    "fire_colors.tres":
      from("6-s2") &&
      resource('gd_resource type="Gradient"', FILES, [
        "[resource]\noffsets = PackedFloat32Array(0, 0.25, 0.6, 1)\ncolors = PackedColorArray(0.9, 0.6, 0.2, 0.7, 0.9, 0.4, 0.08, 0.6, 0.7, 0.12, 0.05, 0.4, 0.2, 0.05, 0.1, 0)",
      ]),
    "fire_size.tres":
      from("6-s2") &&
      resource('gd_resource type="Curve"', FILES, [
        "[resource]\n_data = [Vector2(0, 0.6), 0.0, 2.0, 0, 0, Vector2(0.2, 1), 0.0, 0.0, 0, 0, Vector2(1, 0.1), 0.0, 0.0, 0, 0]\npoint_count = 3",
      ]),
    "light.tres":
      from("6-s2") &&
      resource('gd_resource type="CanvasItemMaterial"', FILES, [
        "[resource]\nblend_mode = 1",
      ]),
    "ring.tscn":
      from("7-s1") &&
      resource("gd_scene", FILES, [
        look("ring_look", "ring_shader"),
        node(
          "Ring",
          "BackBufferCopy",
          "",
          "copy_mode = 2",
          'script = ExtResource("ring_script")',
        ),
        node(
          "Wave",
          "ColorRect",
          ".",
          'material = SubResource("ring_look")',
          area(-260, -260, 260, 260),
        ),
      ]),
    "flash.tscn": from("7-s2") && flash,
    "smoke.tscn": from("7-s2") && smoke,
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
/** All files of a task, with the pictures that it uses. */
export function filesOf(task, when = "start") {
  const made = projects[task][when];
  const used = Object.values(made).join("\n");
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(([file]) =>
        used.includes(`res://${file}`),
      ),
    ),
    ...made,
  };
}
export const renderer = () => "gl_compatibility";
