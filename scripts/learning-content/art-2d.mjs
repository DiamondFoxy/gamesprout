// The projects of the course 2D Game Art & Animation: a fox with a lantern, made of parts
// that turn, in a world of layers. All pictures are drawn here from numbers. The layers of
// the world are white, and get their colors in Godot. The lessons, the videos and the
// downloads all use these files.
import { svg } from "./hitboxes.mjs";
import * as rogue from "./roguelike.mjs";

const LINE =
  'stroke="#33263f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const path = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const ball = (x, y, r, fill, more = "") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const FUR = "#e8743b";
const SHADE = "#c4552c";
const CREAM = "#ffe9cf";
const DARK = "#33263f";
const SCARF = "#2f8f9d";
const n1 = (value) => Math.round(value * 10) / 10;

// ---------- The tail: a line with a width, for the picture and for the bones ----------
/** x, y and half the width along the tail, from the body to the tip. */
const SPINE = [
  [172, 150, 9],
  [132, 166, 22],
  [84, 158, 33],
  [46, 118, 35],
  [36, 70, 26],
  [52, 26, 4],
];
/** A smooth curve through the points of the tail. */
function along(t) {
  const i = Math.min(Math.floor(t), SPINE.length - 2);
  const f = t - i;
  const p = (k) => SPINE[Math.max(0, Math.min(SPINE.length - 1, k))];
  return [0, 1, 2].map((a) => {
    const [p0, p1, p2, p3] = [p(i - 1)[a], p(i)[a], p(i + 1)[a], p(i + 2)[a]];
    return (
      0.5 *
      (2 * p1 +
        (p2 - p0) * f +
        (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f +
        (3 * p1 - p0 - 3 * p2 + p3) * f * f * f)
    );
  });
}
/** The left and the right side of the tail at one place. */
function sides(t, grow = 0) {
  const [x, y, w] = along(t);
  const [ax, ay] = along(Math.max(0, t - 0.05));
  const [bx, by] = along(Math.min(SPINE.length - 1.001, t + 0.05));
  const far = Math.hypot(bx - ax, by - ay);
  const [nx, ny] = [-(by - ay) / far, (bx - ax) / far];
  const wide = Math.max(w, 2) + grow;
  return [
    [x + nx * wide, y + ny * wide],
    [x - nx * wide, y - ny * wide],
  ];
}
const TS = Array.from({ length: 26 }, (_, i) => (i / 25) * 4.99);
const outline = (list) =>
  "M" +
  [
    ...list.map((t) => sides(t)[0]),
    ...[...list].reverse().map((t) => sides(t)[1]),
  ]
    .map(([x, y]) => `${n1(x)} ${n1(y)}`)
    .join("L") +
  "Z";
const tail =
  path(outline(TS), FUR, LINE) +
  path(outline(TS.filter((t) => t > 3.5)), CREAM) +
  path(outline(TS), "none", LINE);

// ---------- Layers of the world, which repeat after 960 pixels ----------
const W = 960;
const wave = (x, ...parts) =>
  parts.reduce(
    (sum, [times, high, late = 0]) =>
      sum + high * Math.sin((x / W) * Math.PI * 2 * times + late),
    0,
  );
const land = (h, base, fill, ...parts) =>
  path(
    `M0 ${h}` +
      Array.from({ length: 97 }, (_, i) => i * 10)
        .map((x) => `L${x} ${n1(base - wave(x, ...parts))}`)
        .join("") +
      `L${W} ${h}Z`,
    fill,
  );
/** Things that reach over an edge are drawn on the other side, too. */
const around = (list, draw) =>
  list
    .flatMap(([x, ...rest]) => [-W, 0, W].map((d) => draw(x + d, ...rest)))
    .join("");
const mountain = (x, h, w) =>
  path(`M${x - w} 260L${x} ${260 - h}L${x + w} 260Z`, "#e9e9e9") +
  path(
    `M${x} ${260 - h}L${x + w} 260L${x + w * 0.2} 260L${x + w * 0.1} ${260 - h * 0.45}Z`,
    "#cfcfcf",
  ) +
  path(
    `M${x - w * 0.28} ${260 - h * 0.72}L${x} ${260 - h}L${x + w * 0.28} ${260 - h * 0.72}L${x + w * 0.1} ${260 - h * 0.66}L${x} ${260 - h * 0.76}L${x - w * 0.12} ${260 - h * 0.64}Z`,
    "#ffffff",
  );
const tree = (x, s) => {
  const y = 300;
  const crown = (dx, dy, r, fill) => ball(x + dx * s, y + dy * s, r * s, fill);
  return (
    path(
      `M${x - 9 * s} ${y}L${x - 5 * s} ${y - 90 * s}H${x + 5 * s}L${x + 9 * s} ${y}Z`,
      "#8f8f8f",
    ) +
    crown(-28, -108, 32, "#c9c9c9") +
    crown(28, -106, 34, "#bdbdbd") +
    crown(0, -140, 42, "#e4e4e4") +
    crown(-14, -152, 22, "#ffffff")
  );
};
const pine = (x, s) =>
  path(`M${x - 6 * s} 300V${300 - 40 * s}H${x + 6 * s}V300Z`, "#8f8f8f") +
  [0, 1, 2]
    .map((n) =>
      path(
        `M${x - (46 - n * 11) * s} ${300 - (26 + n * 44) * s}L${x} ${300 - (100 + n * 44) * s}L${x + (46 - n * 11) * s} ${300 - (26 + n * 44) * s}Z`,
        ["#bdbdbd", "#d2d2d2", "#ececec"][n],
      ),
    )
    .join("");
const blade = (x, h, lean, fill) =>
  path(
    `M${x - 9} 200Q${x - 4 + lean * 0.3} ${200 - h * 0.6} ${x + lean} ${200 - h}Q${x + 10 + lean * 0.3} ${200 - h * 0.5} ${x + 11} 200Z`,
    fill,
  );
const fern = (x, h, lean) =>
  [-2, -1, 0, 1, 2]
    .map((n) =>
      blade(
        x + n * 9,
        h * (1 - Math.abs(n) * 0.17),
        lean + n * 34,
        n % 2 ? "#e2e2e2" : "#ffffff",
      ),
    )
    .join("");

// ---------- Strangers: the same eyes, and three kinds of shapes ----------
const eyes = (y, fill = "#ffffff") =>
  ball(82, y, 13, fill) +
  ball(118, y, 13, fill) +
  ball(79, y + 2, 6, DARK) +
  ball(115, y + 2, 6, DARK);

export const pictures = {
  "body.svg": svg(
    150,
    170,
    path(
      "M46 16Q75 4 104 16Q136 78 132 128Q126 164 75 164Q24 164 18 128Q14 78 46 16Z",
      FUR,
      LINE,
    ) +
      path("M78 40Q118 56 117 118Q112 152 80 154Q62 100 78 40Z", CREAM) +
      path(
        "M34 20Q75 42 116 18Q124 34 112 44Q76 62 38 44Q26 34 34 20Z",
        SCARF,
        LINE,
      ) +
      path("M42 40L20 78L44 84L60 50Z", SCARF, LINE),
  ),
  "head.svg": svg(
    230,
    190,
    path("M44 76L34 8L98 44Z", FUR, LINE) +
      path("M52 58L47 28L78 45Z", DARK) +
      path("M112 40L158 6L164 72Z", FUR, LINE) +
      path("M126 42L150 24L152 58Z", DARK) +
      path(
        "M30 110Q28 44 102 40Q158 40 174 88Q214 98 216 118Q206 142 160 146Q136 172 92 172Q32 168 30 110Z",
        FUR,
        LINE,
      ) +
      path(
        "M112 124Q160 104 213 114Q212 136 160 143Q138 168 98 169Q92 142 112 124Z",
        CREAM,
      ) +
      ball(212, 112, 10, DARK) +
      path("M150 142Q168 144 180 134", "none", LINE) +
      path(
        "M30 110Q28 44 102 40Q158 40 174 88Q214 98 216 118Q206 142 160 146Q136 172 92 172Q32 168 30 110Z",
        "none",
        LINE,
      ),
  ),
  "eye.svg": svg(
    34,
    40,
    `<ellipse cx="17" cy="20" rx="13" ry="17" fill="${DARK}"/>` +
      ball(21, 13, 5, "#ffffff"),
  ),
  "arm.svg": svg(
    50,
    116,
    path(
      "M10 24Q12 6 25 6Q38 6 40 24L38 88Q36 108 25 108Q13 108 12 88Z",
      FUR,
      LINE,
    ) + path("M14 78H36L36 90Q34 106 25 106Q15 106 14 90Z", DARK),
  ),
  "leg.svg": svg(
    80,
    112,
    path(
      "M14 22Q16 6 34 6Q52 6 54 24L50 74Q74 78 74 102Q74 106 68 106H22Q14 106 16 94Z",
      SHADE,
      LINE,
    ) + path("M19 72L49 72Q72 78 72 103H20Z", DARK),
  ),
  "tail.svg": svg(190, 200, tail),
  "lantern.svg": svg(
    64,
    96,
    path("M32 4V18M16 34Q16 16 32 16Q48 16 48 34", "none", LINE) +
      path("M12 34H52L48 82H16Z", "#5a6b8a", LINE) +
      path("M20 41H44L41 75H23Z", "#2e3a52"),
  ),
  "glow.svg": svg(
    420,
    420,
    `<defs><radialGradient id="g"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".95"/><stop offset=".12" stop-color="#ffd36a" stop-opacity=".7"/><stop offset=".45" stop-color="#ffb347" stop-opacity=".22"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient></defs>` +
      ball(210, 210, 210, "url(#g)"),
  ),
  "firefly.svg": svg(
    80,
    80,
    `<defs><radialGradient id="g"><stop offset="0" stop-color="#fffbd0"/><stop offset=".2" stop-color="#ffe66d"/><stop offset=".4" stop-color="#ffd54a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd54a" stop-opacity="0"/></radialGradient></defs>` +
      ball(40, 40, 40, "url(#g)"),
  ),
  "puff.svg": svg(
    64,
    64,
    ball(24, 36, 18, "#e6dcc6") +
      ball(42, 38, 15, "#e6dcc6") +
      ball(32, 24, 16, "#f6efdf") +
      ball(26, 32, 10, "#f6efdf"),
  ),
  // Six drawings of one flash, side by side.
  "burst.svg": svg(
    960,
    160,
    [
      [14, 5, 0],
      [44, 14, 0],
      [66, 26, 12],
      [74, 38, 40],
      [76, 0, 64],
      [0, 0, 0],
    ]
      .map(([out, inside, hole], n) => {
        const [cx, cy] = [80 + n * 160, 80];
        const rays = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
        const at = (a, r) =>
          `${n1(cx + Math.cos(a) * r)} ${n1(cy + Math.sin(a) * r)}`;
        if (!out) return "";
        if (hole)
          // The star falls apart into drops.
          return rays
            .map((a, i) => {
              const thin = [0, 0, 10, 7, 4][n];
              const from = hole + (i % 2 ? 0 : 5);
              return path(
                `M${at(a, from)}L${at(a + thin / 60, (from + out) / 2)}L${at(a, out)}L${at(a - thin / 60, (from + out) / 2)}Z`,
                i % 2 ? "#ffd54a" : "#ff8a3c",
              );
            })
            .join("");
        const star = (big, small) =>
          "M" +
          rays
            .flatMap((a, i) => [
              at(a, i % 2 ? big * 0.72 : big),
              at(a + Math.PI / 8, small),
            ])
            .join("L") +
          "Z";
        return (
          path(star(out, inside * 1.6), "#ff8a3c") +
          path(star(out * 0.72, inside * 1.1), "#fff3b0")
        );
      })
      .join(""),
  ),
  "seed.svg": svg(
    64,
    64,
    path(
      "M32 58V40",
      "none",
      'stroke="#3d6b4f" stroke-width="5" stroke-linecap="round"',
    ) +
      [0, 1, 2, 3, 4]
        .map((n) => {
          const a = (n * Math.PI * 2) / 5 - Math.PI / 2;
          return ball(
            n1(32 + Math.cos(a) * 12),
            n1(26 + Math.sin(a) * 12),
            9,
            "#f7b8d3",
          );
        })
        .join("") +
      ball(32, 26, 8, "#ffd54a"),
  ),
  "round.svg": svg(
    200,
    200,
    ball(100, 110, 78, "#7cc6a4", LINE) +
      ball(50, 180, 14, "#7cc6a4", LINE) +
      ball(150, 180, 14, "#7cc6a4", LINE) +
      ball(100, 24, 11, "#ffd54a", LINE) +
      eyes(96) +
      path("M82 128Q100 146 118 128", "none", LINE),
  ),
  "square.svg": svg(
    200,
    200,
    path("M22 34Q22 22 34 22H166Q178 22 178 34V180H22Z", "#8d99ae", LINE) +
      path("M22 60H178M56 180V150M144 180V150", "none", LINE) +
      eyes(96) +
      path("M80 132H120", "none", LINE),
  ),
  "pointed.svg": svg(
    200,
    200,
    path(
      "M100 6L122 52L160 24L156 74L196 78L164 112L190 150L146 146L142 186L100 162L58 186L54 146L10 150L36 112L4 78L44 74L40 24L78 52Z",
      "#b5476b",
      LINE,
    ) +
      eyes(96) +
      path("M60 78L94 90M140 78L106 90", "none", LINE) +
      path(
        "M74 128L84 138L92 128L100 138L108 128L116 138L126 128",
        "none",
        LINE,
      ),
  ),
  // ---------- The world ----------
  "sky.svg": svg(
    W,
    540,
    `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9c9c9"/><stop offset=".85" stop-color="#ffffff"/></linearGradient></defs><rect width="${W}" height="540" fill="url(#s)"/>`,
  ),
  "far.svg": svg(
    W,
    260,
    around(
      [
        [90, 170, 150],
        [300, 230, 190],
        [520, 180, 150],
        [700, 250, 200],
        [880, 160, 130],
      ],
      mountain,
    ),
  ),
  "hills.svg": svg(
    W,
    240,
    land(240, 70, "#ffffff", [1, 26], [2, 18, 1], [3, 7, 2]) +
      land(240, 130, "#dedede", [1, 16, 2.4], [2, 20, 3], [3, 6]),
  ),
  "trees.svg": svg(
    W,
    300,
    around(
      [
        [70, 1.1],
        [420, 1.35],
        [790, 1.15],
      ],
      tree,
    ) +
      around(
        [
          [180, 1.25],
          [262, 0.9],
          [560, 1.05],
          [640, 1.4],
          [900, 0.95],
        ],
        pine,
      ),
  ),
  "ground.svg": svg(
    W,
    140,
    `<rect y="12" width="${W}" height="128" fill="#cfcfcf"/>` +
      land(34, 12, "#ffffff", [4, 2], [9, 2, 1]) +
      Array.from({ length: 24 }, (_, i) =>
        path(`M${i * 40 + 8} 34q10 ${10 + ((i * 7) % 12)} 20 0Z`, "#ffffff"),
      ).join("") +
      around(
        [
          [70, 82, 9],
          [230, 108, 6],
          [390, 76, 7],
          [560, 112, 10],
          [720, 84, 6],
          [880, 104, 8],
        ],
        (x, y, r) => ball(x, y, r, "#b3b3b3"),
      ),
  ),
  "leaves.svg": svg(
    W,
    200,
    around(
      [
        [60, 150, -20],
        [150, 90, 30],
        [430, 120, 10],
        [700, 170, 24],
        [790, 100, -30],
      ],
      fern,
    ),
  ),
};

export const TASKS = rogue.TASKS;
const text = (...lines) =>
  lines
    .flat(4)
    .filter((line) => line !== false && line !== undefined)
    .join("\n") + "\n";
const FILES = {
  ...Object.fromEntries(
    Object.keys(pictures).map((file) => [
      file.slice(0, -4),
      ["Texture2D", file],
    ]),
  ),
  ...Object.fromEntries(
    ["main", "hero", "view", "bones", "head", "firefly", "seed"].map((name) => [
      name + "_script",
      ["Script", name + ".gd"],
    ]),
  ),
  fox_scene: ["PackedScene", "fox.tscn"],
  world_scene: ["PackedScene", "world.tscn"],
  seed_scene: ["PackedScene", "seed.tscn"],
  grey: ["Shader", "grey.gdshader"],
  fade: ["Gradient", "fade.tres"],
};
/** A scene with the files that it uses: name, type and path. */
function scene(...parts) {
  const all = parts.flat(4).filter(Boolean).join("\n\n");
  const lines = Object.entries(FILES)
    .filter(([id]) => all.includes(`ExtResource("${id}")`))
    .map(
      ([id, [type, file]]) =>
        `[ext_resource type="${type}" path="res://${file}" id="${id}"]`,
    );
  return ["[gd_scene format=3]", lines.join("\n"), all]
    .filter(Boolean)
    .join("\n\n")
    .concat("\n");
}
const node = (name, type, parent, ...props) =>
  [
    `[node name="${name}" type="${type}"${parent ? ` parent="${parent}"` : ""}]`,
    ...props.flat().filter(Boolean),
  ].join("\n");
const put = (name, file, parent, ...props) =>
  `[node name="${name}"${parent ? ` parent="${parent}"` : ""} instance=ExtResource("${file}_scene")]\n` +
  props.flat().filter(Boolean).join("\n");
const at = (x, y, name = "position") => `${name} = Vector2(${x}, ${y})`;
const look = (file) => `texture = ExtResource("${file}")`;
const uses = (name) => `script = ExtResource("${name}_script")`;
const behind = "show_behind_parent = true";
const rgb = (hex) =>
  [0, 2, 4]
    .map((i) => +(parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4))
    .join(", ");
const tint = (hex) => `modulate = Color(${rgb(hex)}, 1)`;

// ---------- The fox ----------
/** Where each part is fixed to its parent, and where its picture lies around this point. */
export const PARTS = {
  Body: ["body", "", [0, -146], [0, 0]],
  Tail: ["tail", "Body", [-44, 44], [-77, -50]],
  ArmBack: ["arm", "Body", [32, -30], [0, 38]],
  LegBack: ["leg", "Body", [-26, 58], [6, 36]],
  LegFront: ["leg", "Body", [28, 58], [6, 36]],
  Head: ["head", "Body", [8, -62], [2, -72]],
  ArmFront: ["arm", "Body", [-20, -30], [0, 38]],
};
/** Bones of the tail, as places in its picture. */
const BONES = [0, 1, 2, 3, 4].map((t) => along(t).slice(0, 2).map(n1));
const BONE_NAMES = ["One", "Two", "Three", "Four", "Five"];
/** The tail as a skin on five bones. */
function boneTail(parent, script) {
  const [ox, oy] = BONES[0];
  const steps = Array.from({ length: 13 }, (_, i) => (i / 12) * 4.99);
  const corners = steps.flatMap((t) => sides(t, 6));
  const list = (points) => points.flat().map(n1).join(", ");
  const weight = (t, n) =>
    n === 4 && t > 4 ? 1 : +Math.max(0, 1 - Math.abs(t - n - 0.35)).toFixed(3);
  const sum = (t) => BONE_NAMES.reduce((all, _, n) => all + weight(t, n), 0);
  const pathOf = (n) => BONE_NAMES.slice(0, n + 1).join("/");
  return [
    node("Tail", "Node2D", parent, behind, at(...PARTS.Tail[2])),
    node("Bones", "Skeleton2D", parent + "/Tail", script && uses("bones")),
    BONES.map(([x, y], n) => {
      const [bx, by] = n ? BONES[n - 1] : [ox, oy];
      const place = [n1(x - bx), n1(y - by)];
      const [ex, ey] = BONES[n + 1] ?? SPINE[5];
      return node(
        BONE_NAMES[n],
        "Bone2D",
        `${parent}/Tail/Bones${n ? "/" + pathOf(n - 1) : ""}`,
        at(...place),
        `rest = Transform2D(1, 0, 0, 1, ${place.join(", ")})`,
        "auto_calculate_length_and_angle = false",
        `length = ${n1(Math.hypot(ex - x, ey - y))}`,
        `bone_angle = ${n1((Math.atan2(ey - y, ex - x) * 180) / Math.PI)}`,
      );
    }),
    node(
      "Skin",
      "Polygon2D",
      parent + "/Tail",
      look("tail"),
      'skeleton = NodePath("../Bones")',
      `polygon = PackedVector2Array(${list(corners.map(([x, y]) => [x - ox, y - oy]))})`,
      `uv = PackedVector2Array(${list(corners)})`,
      `polygons = [${steps
        .slice(1)
        .map(
          (_, i) =>
            `PackedInt32Array(${[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2].join(", ")})`,
        )
        .join(", ")}]`,
      `bones = [${BONE_NAMES.map(
        (_, n) =>
          `"${pathOf(n)}", PackedFloat32Array(${steps
            .flatMap((t) => Array(2).fill(+(weight(t, n) / sum(t)).toFixed(3)))
            .join(", ")})`,
      ).join(", ")}]`,
    ),
  ];
}
/**
 * All parts of the fox. `inside` is the path to the fox, such as "Fox" or ".".
 * `without` leaves parts out, and those in `loose` turn around their middle.
 */
function fox(
  inside,
  { without = [], loose = [], bones, wags, looks, glow } = {},
) {
  const root = inside === "." ? "" : inside + "/";
  return Object.entries(PARTS)
    .filter(([name]) => !without.includes(name))
    .flatMap(([name, [file, parent, place, offset]]) => {
      const up = parent ? root + parent : inside;
      if (name === "Tail" && bones) return boneTail(up, wags);
      const middle = loose.includes(name);
      return [
        node(
          name,
          "Sprite2D",
          up,
          ["Tail", "ArmBack", "LegBack", "LegFront"].includes(name) && behind,
          at(
            place[0] + (middle ? offset[0] : 0),
            place[1] + (middle ? offset[1] : 0),
          ),
          look(file),
          (offset[0] || offset[1]) && !middle && at(...offset, "offset"),
          name === "Head" && looks && uses("head"),
        ),
        name === "Head" &&
          node(
            "Eye",
            "Sprite2D",
            up + "/Head",
            middle ? at(42, -8) : at(44, -80),
            look("eye"),
          ),
        name === "ArmFront" && [
          node(
            "Lantern",
            "Sprite2D",
            up + "/ArmFront",
            behind,
            at(0, middle ? 44 : 82),
            look("lantern"),
            at(0, 40, "offset"),
          ),
          glow &&
            node(
              "Glow",
              "Sprite2D",
              up + "/ArmFront/Lantern",
              "visible = false",
              at(0, 52),
              look("glow"),
            ),
        ],
      ];
    });
}

// ---------- Animations ----------
const track = (n, target, times, values, { jump } = {}) =>
  [
    `tracks/${n}/type = "value"`,
    `tracks/${n}/imported = false`,
    `tracks/${n}/enabled = true`,
    `tracks/${n}/path = NodePath("${target}")`,
    `tracks/${n}/interp = ${jump ? 1 : 2}`,
    `tracks/${n}/loop_wrap = true`,
    `tracks/${n}/keys = {\n"times": PackedFloat32Array(${times.join(", ")}),\n"transitions": PackedFloat32Array(${times.map(() => 1).join(", ")}),\n"update": ${jump ? 1 : 0},\n"values": [${values.join(", ")}]\n}`,
  ].join("\n");
const vectors = (x, ...ys) => ys.map((y) => `Vector2(${x}, ${y})`);
const [BX, BY] = PARTS.Body[2];
const [HX, HY] = PARTS.Head[2];
/** The body is lower when the legs are apart, because slanted legs are shorter. */
export const LOW = BY + 10;
const LIST = {
  idle: (own) => [
    2,
    true,
    own && ["Body/Head:position", [0, 1, 2], vectors(HX, HY, HY + 6, HY)],
    ["Body/ArmFront:rotation", [0, 1, 2], [0, 0.06, 0]],
    ["Body/ArmBack:rotation", [0, 1, 2], [0, -0.06, 0]],
  ],
  walk: (own) => [
    0.8,
    true,
    ["Body/LegFront:rotation", [0, 0.4, 0.8], [-0.6, 0.6, -0.6]],
    ["Body/LegBack:rotation", [0, 0.4, 0.8], [0.6, -0.6, 0.6]],
    ["Body/ArmFront:rotation", [0, 0.4, 0.8], [0.35, -0.35, 0.35]],
    ["Body/ArmBack:rotation", [0, 0.4, 0.8], [-0.4, 0.4, -0.4]],
    ["Body/ArmFront/Lantern:rotation", [0, 0.4, 0.8], [-0.2, 0.2, -0.2]],
    own && [
      "Body:position",
      [0, 0.2, 0.4, 0.6, 0.8],
      vectors(BX, LOW, BY, LOW, BY, LOW),
    ],
  ],
  jump: () => [
    0.2,
    false,
    ["Body/LegFront:rotation", [0], [-0.7]],
    ["Body/LegBack:rotation", [0], [0.8]],
    ["Body/ArmFront:rotation", [0], [-0.9]],
    ["Body/ArmBack:rotation", [0], [-1.6]],
  ],
  light: (own) => [
    1.6,
    false,
    [
      "Body/ArmFront:rotation",
      own ? [0, 0.35, 0.6, 1.6] : [0, 0.6, 1.6],
      own ? [0, 0.6109, -2.1, -2] : [0, -2.1, -2],
    ],
    [
      "Body/ArmFront/Lantern:rotation",
      [0, 0.35, 0.6, 0.9, 1.6],
      [0, -0.4, 2.3, 1.9, 2],
    ],
    ["Body/Head:rotation", [0, 0.35, 0.6, 1.6], [0, 0.12, -0.2, -0.16]],
    own && [
      "Body/ArmFront/Lantern/Glow:visible",
      [0, 0.6],
      ["false", "true"],
      { jump: true },
    ],
  ],
};
/** An AnimationPlayer named Moves. `own` lists what learners finished before. */
function moves(parent, names, { own = names, start } = {}) {
  const made = names.map((name) => {
    const [length, loop, ...tracks] = LIST[name](own.includes(name));
    // The first animation is made by the learners, from nothing.
    const list =
      name === "idle" && !own.includes("idle") ? [] : tracks.filter(Boolean);
    return [
      `[sub_resource type="Animation" id="${name}"]`,
      `resource_name = "${name}"`,
      length !== 1 && `length = ${length}`,
      loop && (name !== "idle" || own.includes("idle")) && "loop_mode = 1",
      ...list.map((one, n) => track(n, ...one)),
    ]
      .filter(Boolean)
      .join("\n");
  });
  return [
    made,
    `[sub_resource type="AnimationLibrary" id="moves"]\n_data = {\n${names.map((name) => `&"${name}": SubResource("${name}")`).join(",\n")}\n}`,
    // A node has to come after its parent, so it is added by the scene.
    node(
      "Moves",
      "AnimationPlayer",
      parent,
      'libraries = {\n&"": SubResource("moves")\n}',
      start && `autoplay = "${start}"`,
    ),
  ];
}

// ---------- The world ----------
export const DAY = {
  Sky: "a9dcf5",
  Far: "b4cfe6",
  Hills: "9ccbb0",
  Trees: "5c9b78",
  Ground: "6fb04f",
};
const LAYERS = {
  Far: ["far", 130, 0.2],
  Hills: ["hills", 250, 0.45],
  Trees: ["trees", 146, 0.75],
};
const SKY = (colors = DAY) =>
  node(
    "Sky",
    "Sprite2D",
    "Behind",
    tint(colors.Sky),
    look("sky"),
    "centered = false",
  );
const behindAll = node("Behind", "CanvasLayer", ".", "layer = -10");
/** A layer that repeats, with its own part of the speed of the camera. */
const layer = (name, colors, { still, once } = {}) => {
  const [file, y, speed] = LAYERS[name] ?? ["ground", 428, 1];
  return [
    node(
      name,
      "Parallax2D",
      ".",
      tint(colors[name]),
      speed !== 1 && !still && at(speed, speed, "scroll_scale"),
      !once && at(W, 0, "repeat_size"),
      speed === 1 && "repeat_times = 5",
    ),
    node("Picture", "Sprite2D", name, at(0, y), look(file), "centered = false"),
  ];
};
const front = [
  node(
    "Front",
    "Parallax2D",
    ".",
    "modulate = Color(0.1529, 0.2588, 0.2471, 1)",
    at(1.5, 1.5, "scroll_scale"),
    at(W, 0, "repeat_size"),
  ),
  node(
    "Picture",
    "Sprite2D",
    "Front",
    at(0, 350),
    look("leaves"),
    "centered = false",
  ),
];
const words = (line) => [
  node("Screen", "CanvasLayer", "."),
  node(
    "Help",
    "Label",
    "Screen",
    "offset_left = 20.0\noffset_top = 14.0\noffset_right = 940.0\noffset_bottom = 46.0",
    "theme_override_colors/font_outline_color = Color(0.1, 0.1, 0.2, 1)",
    "theme_override_constants/outline_size = 8",
    "theme_override_font_sizes/font_size = 20",
    `text = "${line}"`,
  ),
];

// ---------- Scripts ----------
const view = text(
  "extends Camera2D",
  "# Shows the world from left to right and back.",
  "",
  "var time := 0.0",
  "",
  "func _process(delta):",
  "	time += delta",
  "	position.x = 1080.0 - 600.0 * cos(time * 0.9)",
);
const grey = `shader_type canvas_item;
// Shows only how light or dark each point is.
uniform sampler2D screen : hint_screen_texture;

void fragment() {
	vec3 now = texture(screen, SCREEN_UV).rgb;
	COLOR = vec4(vec3(dot(now, vec3(0.299, 0.587, 0.114))), 1.0);
}
`;
export const bonesScript = text(
  "extends Skeleton2D",
  "# Each bone does the same as the one before it, a little later.",
  "",
  "const SWING := 0.2",
  "const LATE := 0.7",
  "",
  "var time := 0.0",
  "",
  "func _process(delta):",
  "	time += delta",
  "	for n in get_bone_count():",
  "		get_bone(n).rotation = SWING * sin(time * 3.0 - n * LATE)",
);
export const headScript = text(
  "extends Sprite2D",
  "# The head turns to the firefly, and the eye is faster.",
  "",
  '@onready var target: Node2D = get_tree().current_scene.get_node("Firefly")',
  "@onready var eye: Vector2 = $Eye.position",
  "",
  "func _process(delta):",
  "	var way := target.global_position - global_position",
  "	var angle := clampf(atan2(way.y, absf(way.x)), -0.5, 0.35)",
  "	rotation = lerp_angle(rotation, angle, 1.0 - exp(-5.0 * delta))",
  "	$Eye.position = eye + way.normalized() * 7.0",
);
const firefly = text(
  "extends Sprite2D",
  "# Flies around the fox.",
  "",
  "var time := 0.0",
  "",
  "func _process(delta):",
  "	time += delta",
  "	position = Vector2(640, 220) + Vector2(230.0 * cos(time * 0.9), 150.0 * sin(time * 1.7))",
);
const seed = text(
  "extends Area2D",
  "# A flower. The main scene shows the flash.",
  "",
  "func _ready():",
  "	body_entered.connect(_on_body_entered)",
  "",
  "func _on_body_entered(_body):",
  "	get_tree().current_scene.flash(position)",
  "	queue_free()",
);
function heroScript(done, from) {
  return text(
    "extends CharacterBody2D",
    "# The fox. Arrow keys walk, and Space jumps.",
    "",
    "const SPEED := 230.0",
    "const JUMP := 620.0",
    "const GRAVITY := 1500.0",
    done("5-s1") && "const STEP := 130.0",
    from("5-s2") && ["", "var in_air := false"],
    "",
    "func _physics_process(delta):",
    '	var way := Input.get_axis("ui_left", "ui_right")',
    "	velocity.x = move_toward(velocity.x, way * SPEED, 1400.0 * delta)",
    "	velocity.y += GRAVITY * delta",
    '	if Input.is_action_just_pressed("ui_accept") and is_on_floor():',
    "		velocity.y = -JUMP",
    done("5-s2") && "		stretch(0.75, 1.3)",
    "	move_and_slide()",
    "	if way != 0.0:",
    "		$Look/Fox.scale.x = 0.5 * signf(way)",
    from("5-s2") && [
      "	if in_air and is_on_floor():",
      done("5-s2") && "		stretch(1.35, 0.7)",
      done("7-s1") && "		$Dust.restart()",
      !done("5-s2") && "		pass # The fox has just landed.",
      "	in_air = not is_on_floor()",
    ],
    done("5-s1") && [
      "	animate()",
      "",
      "func animate():",
      "	var moves: AnimationPlayer = $Look/Fox/Moves",
      "	if not is_on_floor():",
      '		moves.play("jump", 0.1)',
      "	elif absf(velocity.x) > 10.0:",
      '		moves.play("walk", 0.15, absf(velocity.x) / STEP)',
      "	else:",
      '		moves.play("idle", 0.2)',
    ],
    done("5-s2") && [
      "",
      "func stretch(wide: float, high: float):",
      "	$Look.scale = Vector2(wide, high)",
      "	var tween := create_tween()",
      "	tween.set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)",
      '	tween.tween_property($Look, "scale", Vector2.ONE, 0.35)',
    ],
  );
}
export const EVENING = {
  "Behind/Sky": "ff9e6d",
  Far: "b06a8f",
  Hills: "7d4a7c",
  Trees: "4a315f",
  Ground: "5b3a5e",
};
const moodScript = (done) =>
  text(
    "extends Node2D",
    "# The world. The flowers call flash.",
    done("8-s1") && [
      "",
      "const EVENING := {",
      ...Object.entries(EVENING).map(
        ([name, hex]) => `	"${name}": Color("${hex}"),`,
      ),
      "}",
    ],
    "",
    "func flash(place: Vector2):",
    done("7-s2")
      ? ["	$Burst.position = place", '	$Burst.play("default")']
      : "	pass",
    done("8-s1") && [
      "",
      "func _unhandled_key_input(event):",
      "	if event.pressed and not event.echo and event.keycode == KEY_E:",
      "		change(EVENING)",
      "",
      "func change(mood: Dictionary):",
      "	var tween := create_tween().set_parallel()",
      "	for layer in mood:",
      '		tween.tween_property($World.get_node(layer), "modulate", mood[layer], 2.5)',
      "	$Hero/Fireflies.emitting = true",
    ],
  );
const NIGHT = {
  Sky: "2c3566",
  Far: "2b3563",
  Hills: "232c54",
  Trees: "1b2244",
  Ground: "20284c",
};
const nightScript = text(
  "extends Node2D",
  "# L lights the lantern. The world gets warmer when the light is on.",
  "",
  "const WARM := {",
  '	"World/Behind/Sky": Color("6a5a8c"),',
  '	"World/Hills": Color("4d4676"),',
  '	"World/Trees": Color("6b4a5e"),',
  '	"World/Ground": Color("a8744e"),',
  '	"Fox": Color("ffffff"),',
  "}",
  "",
  "@onready var glow: Sprite2D = $Fox/Body/ArmFront/Lantern/Glow",
  "",
  "func _ready():",
  "	glow.visibility_changed.connect(warm_up)",
  "",
  "func _unhandled_key_input(event):",
  "	if event.pressed and not event.echo and event.keycode == KEY_L:",
  '		$Fox/Moves.play("light", 0.1)',
  "",
  "func warm_up():",
  "	if glow.visible:",
  "		var tween := create_tween().set_parallel()",
  "		for layer in WARM:",
  '			tween.tween_property(get_node(layer), "modulate", WARM[layer], 0.5)',
);

/** All files of one task, at its start (`end` false) or at its end. */
function files(task, end) {
  const t = TASKS.indexOf(task);
  const done = (name) => {
    const n = TASKS.indexOf(name);
    return n < t || (n === t && end);
  };
  const from = (name) => TASKS.indexOf(name) <= t;
  const lesson = Number(task[0]);
  const main = (script) => node("Main", "Node2D", "", script && uses("main"));
  const whole = scene(
    lesson >= 5 &&
      moves(".", ["idle", "jump", "walk"], { start: "idle" }).slice(0, 2),
    node("Fox", "Node2D", ""),
    fox(".", { bones: from("7-s1"), wags: true }),
    lesson >= 5 &&
      moves(".", ["idle", "jump", "walk"], { start: "idle" }).slice(2),
  );
  if (lesson <= 2) {
    const colors =
      lesson === 1
        ? {
            ...DAY,
            Hills: task === "1-s2" && end ? "cfe8d2" : "62ab70",
            Trees: "3f7d5a",
          }
        : done("2-s2")
          ? DAY
          : { ...DAY, Far: "5c9b78", Hills: "5c9b78" };
    const stranger = task === "1-s1";
    return {
      "main.tscn": scene(
        task === "1-s2" &&
          '[sub_resource type="ShaderMaterial" id="grey"]\nshader = ExtResource("grey")',
        main(),
        behindAll,
        SKY(colors),
        stranger
          ? [layer("Hills", { Hills: "b9dcc0" })]
          : lesson === 1
            ? [layer("Hills", colors)]
            : ["Far", "Hills", "Trees"].map((name) =>
                layer(name, colors, {
                  still: !done("2-s1"),
                  once: !done("2-s1"),
                }),
              ),
        layer("Ground", colors),
        put(
          "Fox",
          "fox",
          ".",
          at(stranger ? 300 : lesson === 1 ? 480 : 1080, 440),
          "scale = Vector2(0.5, 0.5)",
        ),
        stranger &&
          node(
            "Stranger",
            "Sprite2D",
            ".",
            at(660, 345),
            end && look("pointed"),
          ),
        task === "2-s2" && end && front,
        lesson === 2 &&
          node("View", "Camera2D", ".", at(480, 270), uses("view")),
        task === "1-s2" && [
          node("Grey", "CanvasLayer", ".", "layer = 10", "visible = false"),
          node(
            "Filter",
            "ColorRect",
            "Grey",
            'material = SubResource("grey")',
            "offset_right = 960.0\noffset_bottom = 540.0",
          ),
        ],
      ),
      "fox.tscn": whole,
      ...(lesson === 2 ? { "view.gd": view } : {}),
      ...(task === "1-s2" ? { "grey.gdshader": grey } : {}),
    };
  }
  if ([3, 4, 6].includes(lesson) || task === "8-s2") {
    const night = lesson === 8;
    const colors = night ? NIGHT : { ...DAY, Hills: "bfe0c8" };
    const player =
      lesson === 4
        ? moves("Fox", task === "4-s1" ? ["idle"] : ["idle", "walk"], {
            own: ["idle", "walk"].filter((_, n) => done(["4-s1", "4-s2"][n])),
            start: task === "4-s2" ? "walk" : end && "idle",
          })
        : lesson === 6
          ? moves("Fox", ["idle"], { start: "idle" })
          : night
            ? moves("Fox", ["idle", "light"], {
                own: end ? ["idle", "light"] : ["idle"],
                start: "idle",
              })
            : [];
    return {
      "main.tscn": scene(
        player.slice(0, 2),
        main(night),
        put("World", "world", "."),
        node("Fox", "Node2D", ".", at(480, 440), night && tint("7a83b8")),
        // First, so that it is easy to find in the list.
        player.slice(2),
        fox("Fox", {
          without: task === "3-s1" && !end ? ["Head", "Tail"] : [],
          loose:
            task === "3-s1"
              ? ["Head", "Tail"]
              : task === "3-s2" && !end
                ? ["ArmFront"]
                : [],
          bones: from("6-s1"),
          wags: done("6-s1"),
          looks: task === "6-s2" && end,
          glow: night,
        }),
        task === "6-s2" &&
          node(
            "Firefly",
            "Sprite2D",
            ".",
            at(760, 200),
            look("firefly"),
            uses("firefly"),
          ),
        night && words("L: light the lantern"),
      ),
      "world.tscn": scene(
        node("World", "Node2D", ""),
        behindAll,
        SKY(colors),
        layer("Hills", colors),
        night && layer("Trees", colors),
        // The fox walks on the spot, and the ground moves instead.
        layer("Ground", colors).map((one, n) =>
          n || task !== "4-s2" ? one : one + "\nautoscroll = Vector2(-248, 0)",
        ),
      ),
      ...(done("6-s1") ? { "bones.gd": bonesScript } : {}),
      ...(task === "6-s2" ? { "firefly.gd": firefly } : {}),
      ...(task === "6-s2" && end ? { "head.gd": headScript } : {}),
      ...(night ? { "main.gd": nightScript } : {}),
    };
  }
  // ---------- The game: lessons 5 and 7, and the evening ----------
  const seeds = from("7-s2");
  return {
    "main.tscn": scene(
      '[sub_resource type="RectangleShape2D" id="feet"]\nsize = Vector2(50, 120)',
      done("7-s2") && [
        [0, 1, 2, 3, 4, 5].map(
          (n) =>
            `[sub_resource type="AtlasTexture" id="b${n}"]\natlas = ExtResource("burst")\nregion = Rect2(${n * 160}, 0, 160, 160)`,
        ),
        `[sub_resource type="SpriteFrames" id="burst"]\nanimations = [{\n"frames": [${[0, 1, 2, 3, 4, 5].map((n) => `{\n"duration": 1.0,\n"texture": SubResource("b${n}")\n}`).join(", ")}],\n"loop": false,\n"name": &"default",\n"speed": 16.0\n}]`,
      ],
      main(seeds),
      put("World", "world", "."),
      node("Hero", "CharacterBody2D", ".", at(480, 440), uses("hero")),
      node("Look", "Node2D", "Hero"),
      put("Fox", "fox", "Hero/Look", "scale = Vector2(0.5, 0.5)"),
      node(
        "Shape",
        "CollisionShape2D",
        "Hero",
        at(0, -60),
        'shape = SubResource("feet")',
      ),
      node(
        "Camera",
        "Camera2D",
        "Hero",
        at(0, -170),
        "limit_top = 0",
        "limit_bottom = 540",
        "position_smoothing_enabled = true",
      ),
      done("7-s1") &&
        node(
          "Dust",
          "CPUParticles2D",
          "Hero",
          "emitting = false",
          "amount = 14",
          look("puff"),
          "lifetime = 0.5",
          "one_shot = true",
          "explosiveness = 1.0",
          "direction = Vector2(0, -1)",
          "spread = 85.0",
          "gravity = Vector2(0, 0)",
          "initial_velocity_min = 60.0",
          "initial_velocity_max = 150.0",
          "scale_amount_min = 0.3",
          "scale_amount_max = 0.7",
          'color_ramp = ExtResource("fade")',
        ),
      seeds &&
        [
          [760, 420],
          [1000, 330],
          [1240, 420],
          [1480, 330],
        ].map(([x, y], n) => put("Flower" + (n + 1), "seed", ".", at(x, y))),
      done("7-s2") &&
        node(
          "Burst",
          "AnimatedSprite2D",
          ".",
          'sprite_frames = SubResource("burst")',
          "frame = 5",
        ),
      task === "8-s1" &&
        node(
          "Fireflies",
          "CPUParticles2D",
          "Hero",
          at(0, -170),
          "z_index = 4",
          "emitting = false",
          "amount = 26",
          look("firefly"),
          "lifetime = 4.0",
          "emission_shape = 3",
          "emission_rect_extents = Vector2(520, 170)",
          "spread = 180.0",
          "gravity = Vector2(0, -6)",
          "initial_velocity_max = 26.0",
          "scale_amount_min = 0.15",
          "scale_amount_max = 0.4",
          'color_ramp = ExtResource("fade")',
        ),
      words(
        `Arrow keys: walk     Space: jump${done("8-s1") ? "     E: evening" : ""}`,
      ),
    ),
    "world.tscn": scene(
      '[sub_resource type="WorldBoundaryShape2D" id="floor"]',
      node("World", "Node2D", ""),
      behindAll,
      SKY(),
      ["Far", "Hills", "Trees", "Ground"].map((name) => layer(name, DAY)),
      node("Floor", "StaticBody2D", ".", at(0, 440)),
      node(
        "Shape",
        "CollisionShape2D",
        "Floor",
        'shape = SubResource("floor")',
      ),
    ),
    "fox.tscn": whole,
    "hero.gd": heroScript(done, from),
    ...(from("7-s1")
      ? {
          "bones.gd": bonesScript,
          "fade.tres": `[gd_resource type="Gradient" format=3]\n\n[resource]\noffsets = PackedFloat32Array(0, 0.2, 0.6, 1)\ncolors = PackedColorArray(1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0.8, 1, 1, 1, 0)\n`,
        }
      : {}),
    ...(seeds
      ? {
          "main.gd": moodScript(done),
          "seed.gd": seed,
          "seed.tscn": scene(
            '[sub_resource type="CircleShape2D" id="round"]\nradius = 26.0',
            node("Flower", "Area2D", "", uses("seed")),
            node("Picture", "Sprite2D", ".", look("seed")),
            node(
              "Shape",
              "CollisionShape2D",
              ".",
              'shape = SubResource("round")',
            ),
          ),
        }
      : {}),
  };
}
export const projects = Object.fromEntries(
  TASKS.map((task) => [
    task,
    { start: files(task, false), end: files(task, true) },
  ]),
);
/** Pictures that learners put into the project themselves. */
const GIVES = {
  "1-s1": ["round.svg", "square.svg", "pointed.svg"],
  "2-s2": ["leaves.svg"],
  "3-s1": ["head.svg", "eye.svg", "tail.svg"],
  "7-s1": ["puff.svg"],
  "7-s2": ["burst.svg"],
};
/** All files of a task, with the pictures that it uses. */
export function filesOf(task, when = "start") {
  const made = projects[task][when];
  const used = Object.values(made).join("\n");
  return {
    ...Object.fromEntries(
      Object.entries(pictures).filter(
        ([file]) =>
          used.includes(`res://${file}`) || GIVES[task]?.includes(file),
      ),
    ),
    ...made,
  };
}
export const renderer = () => "gl_compatibility";
