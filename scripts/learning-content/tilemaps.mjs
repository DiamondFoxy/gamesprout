// The projects of the course Tilemaps & World Building: a small island that is painted first,
// and built by a program later. All pictures of tiles are drawn here from numbers, also the
// 47 pieces of the coast. The lessons, the videos and the downloads all use these files.
import * as fight from "./hitboxes.mjs";
import * as rogue from "./roguelike.mjs";

const { svg } = fight;
const T = 64;
const dark =
  'stroke="#2b2440" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const move = (x, y, inside) =>
  `<g transform="translate(${x * T} ${y * T})">${inside}</g>`;
const box = (color, x = 0, y = 0, w = T, h = T) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
const dots = (color, r, ...at) =>
  at
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`)
    .join("");
const blades = (color, ...at) =>
  at
    .map(
      ([x, y]) =>
        `<path d="M${x} ${y}l-3-7M${x + 3} ${y}v-9M${x + 6} ${y}l3-7" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`,
    )
    .join("");

// ---------- Pieces of a coast or a path ----------
const SIDES = { right: 1, bottom: 2, left: 4, top: 8 };
const CORNERS = {
  bottom_right: [16, "right", "bottom"],
  bottom_left: [32, "left", "bottom"],
  top_left: [64, "left", "top"],
  top_right: [128, "right", "top"],
};
/** All neighbors that count: a corner only does if both of its sides are there. */
const clean = (mask) =>
  Object.values(CORNERS).reduce(
    (now, [bit, a, b]) =>
      now & bit && !(now & SIDES[a] && now & SIDES[b]) ? now - bit : now,
    mask,
  );
export const COAST = [...Array(256).keys()].filter((m) => clean(m) === m);
const WIDE = 12;
/** One color of a piece. It ends `gap` pixels before each side without a neighbor. */
function piece(mask, color, gap) {
  const h = T / 2;
  const r = Math.min(h - gap, 18);
  const quarter = (sx, sy, side, updown, corner) => {
    const at = (x, y) => `${h + sx * x} ${h + sy * y}`;
    const e = h - gap;
    // Turned around, a curve bends to the other side.
    const turn = sx * sy > 0 ? 1 : 0;
    const back = 1 - turn;
    let d;
    if (side && updown && corner)
      d = `M${at(-1, -1)}L${at(h, -1)}L${at(h, h)}L${at(-1, h)}z`;
    else if (side && updown)
      d = `M${at(-1, -1)}L${at(h, -1)}L${at(h, e)}A${gap} ${gap} 0 0 ${back} ${at(e, h)}L${at(-1, h)}z`;
    else if (side) d = `M${at(-1, -1)}L${at(h, -1)}L${at(h, e)}L${at(-1, e)}z`;
    else if (updown)
      d = `M${at(-1, -1)}L${at(e, -1)}L${at(e, h)}L${at(-1, h)}z`;
    else
      d = `M${at(-1, -1)}L${at(e, -1)}L${at(e, e - r)}A${r} ${r} 0 0 ${turn} ${at(e - r, e)}L${at(-1, e)}z`;
    return d;
  };
  const has = (bit) => (mask & bit) > 0;
  const { right, bottom, left, top } = SIDES;
  // One path for each quarter: in a single path, mirrored ones cancel each other out.
  const all = [
    quarter(1, 1, has(right), has(bottom), has(16)),
    quarter(-1, 1, has(left), has(bottom), has(32)),
    quarter(-1, -1, has(left), has(top), has(64)),
    quarter(1, -1, has(right), has(top), has(128)),
  ];
  return `<g fill="${color}">${all.map((d) => `<path d="${d}"/>`).join("")}</g>`;
}
const GRASS = "#6fb35a";
const coast = COAST.map((mask, n) =>
  move(
    n % WIDE,
    Math.floor(n / WIDE),
    piece(mask, "#bfeaf0", 1) +
      piece(mask, "#ecd49a", 5) +
      piece(mask, "#5a9a4c", 15) +
      piece(mask, GRASS, 18) +
      (n % 3 ? "" : blades("#5a9a4c", [27, 38])),
  ),
).join("");
/**
 * The way has 16 pieces, because only the four sides count. They lie so that their picture
 * is one net of ways: who draws along it with the brush marks exactly the right sides.
 */
const ACROSS = [0, 1, 5, 4]; // nothing, right, both, left
const DOWN = [0, 2, 10, 8]; // nothing, bottom, both, top
const NET = Array.from(
  { length: 16 },
  (_, n) => ACROSS[n % 4] + DOWN[Math.floor(n / 4)],
);
const way = NET.map((mask, n) =>
  move(
    n % 4,
    Math.floor(n / 4),
    piece(mask, "#a77c4d", 14) +
      piece(mask, "#cda06a", 17) +
      dots("#b98a55", 2.5, [26, 28], [38, 36]),
  ),
).join("");
/** A curved stripe of light on the water, a little further in each picture. */
const sea = (n) =>
  box("#3f8fc4") +
  [
    [6, 14, 20],
    [36, 34, 18],
    [10, 52, 16],
  ]
    .map(([x, y, w], i) => {
      const s = [0, 3, 6, 3][(n + i) % 4];
      return `<path d="M${x + s} ${y}q${w / 4}-5 ${w / 2} 0t${w / 2} 0" fill="none" stroke="#7fc0e2" stroke-width="3" stroke-linecap="round"/>`;
    })
    .join("");

// ---------- Things that stand on the ground ----------
const shade = (y, w = 18) =>
  `<ellipse cx="32" cy="${y}" rx="${w}" ry="6" fill="#000" fill-opacity=".18"/>`;
const tree =
  shade(118, 20) +
  `<path d="M27 118V84h10v34z" fill="#8a5a35" ${dark}/><circle cx="32" cy="48" r="27" fill="#3f8a4d" ${dark}/><circle cx="24" cy="40" r="9" fill="#58a862"/>`;
const pine =
  shade(118, 18) +
  `<path d="M28 118v-20h8v20z" fill="#7a4e30" ${dark}/><path d="M32 14L8 72h12L6 102h52L44 72h12z" fill="#2f7350" ${dark}/><path d="M30 30l-10 30" stroke="#4a9470" stroke-width="4" stroke-linecap="round"/>`;
const palm =
  shade(118, 16) +
  `<path d="M28 118q8-36-1-66h9q8 32 1 66z" fill="#b98550" ${dark}/><path d="M32 52Q10 30 4 56q14-8 28-4Q28 22 48 24q-12 8-14 28 18-10 26 8-12-6-28-8-16 6-16 24-10-18 16-24z" fill="#4fa35a" ${dark}/>`;
const things = [
  [0, 0, tree],
  [1, 0, pine],
  [2, 0, palm],
  [
    3,
    0,
    shade(52, 20) +
      `<path d="M10 50q-4-16 10-20 4-14 18-10 16 0 16 14 6 10-2 16z" fill="#4c9a55" ${dark}/>` +
      dots("#e05a6d", 4, [24, 36], [38, 30], [42, 44]),
  ],
  [
    4,
    0,
    shade(52, 22) +
      `<path d="M8 50l6-20 16-14 18 8 8 18-4 10z" fill="#9aa0ad" ${dark}/><path d="M18 32l12-10 8 4" fill="none" stroke="#c6cad3" stroke-width="4" stroke-linecap="round"/>`,
  ],
  [
    5,
    0,
    blades("#4c8a45", [14, 26], [38, 48]) +
      dots("#f7e06a", 5, [18, 16], [44, 36]) +
      dots("#fff", 4, [44, 18], [22, 46]),
  ],
  [
    6,
    0,
    blades("#4c8a45", [16, 46], [40, 24]) +
      dots("#c98be8", 5, [20, 34], [44, 12]) +
      dots("#fff", 4, [40, 46], [14, 14]),
  ],
  [
    7,
    0,
    shade(48, 14) +
      `<path d="M26 48V30h12v18z" fill="#f6ead6" ${dark}/><path d="M12 32q4-22 20-22t20 22z" fill="#d9524e" ${dark}/>` +
      dots("#fff", 3.5, [24, 22], [36, 18], [42, 27]),
  ],
  [
    3,
    1,
    shade(50, 18) +
      `<path d="M18 48V34h28v14z" fill="#8a5a35" ${dark}/><ellipse cx="32" cy="33" rx="14" ry="7" fill="#e0b884" ${dark}/><ellipse cx="32" cy="33" rx="6" ry="3" fill="none" stroke="#b98550" stroke-width="2"/>`,
  ],
  [
    4,
    1,
    box("#8a5a35", 0, 4, 64, 56) +
      [0, 16, 32, 48].map((x) => box("#c08d58", x + 1, 6, 14, 52)).join("") +
      dots("#6b4527", 2, [8, 12], [24, 12], [40, 12], [56, 12]) +
      dots("#6b4527", 2, [8, 52], [24, 52], [40, 52], [56, 52]),
  ],
];
const mark = (color, inside) =>
  `<rect x="6" y="6" width="52" height="52" rx="10" fill="${color}" fill-opacity=".85" ${dark}/>${inside}`;
const gem = `<path d="M20 16h24l10 12-22 24L10 28z" fill="#5ce0d2" ${dark}/><path d="M10 28h44M20 16l12 36 12-36" fill="none" ${dark}/>`;
const slime = `<path d="M8 50Q6 18 32 16t24 34q-24 8-48 0z" fill="#b06fd8" ${dark}/><circle cx="24" cy="36" r="5" fill="#fff"/><circle cx="40" cy="36" r="5" fill="#fff"/><circle cx="25" cy="37" r="2.5" fill="#2b2440"/><circle cx="39" cy="37" r="2.5" fill="#2b2440"/>`;
export const pictures = {
  // Simple squares for the first lesson.
  "tiles.svg": svg(
    4 * T,
    2 * T,
    [
      box(GRASS) + blades("#5a9a4c", [14, 24], [40, 48]),
      box(GRASS) +
        blades("#5a9a4c", [40, 24]) +
        dots("#fff", 4, [18, 18], [46, 44]) +
        dots("#f7e06a", 4, [22, 46]),
      box("#ecd49a") + dots("#d9bd7c", 2.5, [14, 16], [44, 24], [26, 48]),
      box("#ecd49a") +
        `<path d="M22 40q10-24 20 0z" fill="#f3a6a0" ${dark}/>` +
        dots("#d9bd7c", 2.5, [12, 14], [50, 18]),
      sea(0),
      box("#2f74a8") +
        '<path d="M14 24q8-6 16 0t16 0M20 46q6-5 12 0t12 0" fill="none" stroke="#5a9fd0" stroke-width="3" stroke-linecap="round"/>',
      box("#8d95a1") +
        '<path d="M0 32h64M20 0v32M44 32v32" stroke="#6d7480" stroke-width="3"/>',
      box("#b57f45") +
        '<path d="M0 16h64M0 32h64M0 48h64" stroke="#8a5a35" stroke-width="3"/>',
    ]
      .map((inside, n) => move(n % 4, Math.floor(n / 4), inside))
      .join(""),
  ),
  "coast.svg": svg(WIDE * T, 4 * T, coast),
  "way.svg": svg(4 * T, 4 * T, way),
  "sea.svg": svg(
    4 * T,
    T,
    [0, 1, 2, 3].map((n) => move(n, 0, sea(n))).join(""),
  ),
  "things.svg": svg(
    8 * T,
    2 * T,
    things.map(([x, y, inside]) => move(x, y, inside)).join(""),
  ),
  "marks.svg": svg(
    2 * T,
    T,
    move(
      0,
      0,
      mark("#2a7f8a", `<g transform="translate(13 13) scale(.6)">${gem}</g>`),
    ) +
      move(
        1,
        0,
        mark(
          "#5e3a78",
          `<g transform="translate(13 13) scale(.6)">${slime}</g>`,
        ),
      ),
  ),
  "hero.svg": svg(
    64,
    80,
    shade(74, 18) +
      `<path d="M22 56h8v18h-9zM34 56h8l1 18h-9z" fill="#3a4a7a" ${dark}/><path d="M18 58l4-24h20l4 24z" fill="#e0694a" ${dark}/><circle cx="32" cy="24" r="14" fill="#ffd9b3" ${dark}/><path d="M12 18q20-8 40 0L44 6H22z" fill="#c9a25c" ${dark}/><circle cx="37" cy="25" r="2.5" fill="#2b2440"/><path d="M42 38l8 10" stroke="#ffd9b3" stroke-width="6" stroke-linecap="round"/>`,
  ),
  "coin.svg": svg(
    40,
    40,
    `<circle cx="20" cy="20" r="15" fill="#ffd24a" ${dark}/><circle cx="20" cy="20" r="8" fill="none" stroke="#c98f1e" stroke-width="3"/>`,
  ),
  "gem.svg": svg(64, 64, gem),
  "slime.svg": svg(64, 64, shade(54, 22) + slime),
  "clouds.svg": svg(
    1200,
    800,
    [
      [220, 180, 1.2],
      [820, 330, 1.6],
      [420, 620, 1],
    ]
      .map(
        ([x, y, s]) =>
          `<g transform="translate(${x} ${y}) scale(${s})" fill="#16304a" fill-opacity=".9"><ellipse rx="120" ry="46"/><ellipse cx="-50" cy="-26" rx="54" ry="40"/><ellipse cx="34" cy="-34" rx="66" ry="48"/></g>`,
      )
      .join(""),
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
const FILES = {
  ...Object.fromEntries(
    Object.keys(pictures).map((file) => [
      file.slice(0, -4),
      ["Texture2D", file],
    ]),
  ),
  ...Object.fromEntries(
    ["main", "hero", "coin", "slime"].map((name) => [
      name + "_script",
      ["Script", name + ".gd"],
    ]),
  ),
  ...Object.fromEntries(
    ["hero", "coin", "gem", "slime"].map((name) => [
      name + "_scene",
      ["PackedScene", name + ".tscn"],
    ]),
  ),
  world: ["TileSet", "world.tres"],
};

// ---------- Maps ----------
/** Numbers of the pictures in the set. */
export const SOURCES = {
  sea: 0,
  coast: 1,
  way: 2,
  things: 3,
  marks: 4,
  coins: 5,
};
const LAND = [
  "......................",
  "....######............",
  "..##########...####...",
  ".#############.#####..",
  ".###################..",
  ".####################.",
  "..###################.",
  "..###...#############.",
  "..##.....###########..",
  ".####...############..",
  ".####################.",
  "..########..########..",
  "....####......####....",
  "......................",
].map((row) => [...row]);
const WAY = [
  "",
  "",
  "......+",
  "......+",
  "...++++++++++",
  "...+........+",
  "...+........+++++",
  "...+............+",
  "................+",
  "................+",
  "..........+++++++",
  "",
  "",
];
// T tree, P pine, A palm, B bush, R rock, f and v flowers, M mushroom
const THINGS = [
  "",
  "......f",
  "...PP...B.......A",
  "..T..B....T......A",
  ".P...........T..R",
  "..B..T.M...T....v..A",
  "......v..T........T",
  "..T........P...T..B",
  "..........B..R",
  "..R.......T......v.A",
  "..A..M..f........T",
  "...f....T.....A",
  ".....A..........B",
];
const THING = {
  ...{ T: [0, 0], P: [1, 0], A: [2, 0], B: [3, 0], R: [4, 0] },
  ...{ f: [5, 0], v: [6, 0], M: [7, 0] },
};
/** Where coins and marks are painted. */
const COINS = [
  [7, 2],
  [9, 4],
  [14, 6],
  [16, 8],
  [12, 10],
];
const MARKS = [
  [4, 10, 0],
  [18, 3, 0],
  [18, 10, 0],
  [8, 4, 1],
  [13, 9, 1],
];
const isLand = (x, y) => LAND[y]?.[x] === "#";
const isWay = (x, y) => WAY[y]?.[x] === "+";
const maskOf = (x, y, is) => {
  const n = (dx, dy, bit) => (is(x + dx, y + dy) ? bit : 0);
  return clean(
    n(1, 0, 1) +
      n(0, 1, 2) +
      n(-1, 0, 4) +
      n(0, -1, 8) +
      n(1, 1, 16) +
      n(-1, 1, 32) +
      n(-1, -1, 64) +
      n(1, -1, 128),
  );
};
/** The cells of a layer, as Godot writes them into a scene. */
function cells(list) {
  const data = Buffer.alloc(2 + 12 * list.length);
  list.forEach(([x, y, source, ax, ay, other = 0], n) => {
    const at = 2 + 12 * n;
    data.writeInt16LE(x, at);
    data.writeInt16LE(y, at + 2);
    [source, ax, ay, other].forEach((value, i) =>
      data.writeUInt16LE(value, at + 4 + 2 * i),
    );
  });
  return `tile_map_data = PackedByteArray("${data.toString("base64")}")`;
}
const fill = (x0, y0, x1, y1, tile) => {
  const list = [];
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) list.push([x, y, ...tile]);
  return list;
};
const everywhere = (rows, make) =>
  rows.flatMap((row, y) =>
    [...row].map((letter, x) => make(x, y, letter)).filter(Boolean),
  );
const coastCells = everywhere(LAND, (x, y, letter) => {
  if (letter !== "#") return;
  const n = COAST.indexOf(maskOf(x, y, isLand));
  return [x, y, SOURCES.coast, n % WIDE, Math.floor(n / WIDE)];
});
const wayCells = everywhere(WAY, (x, y, letter) => {
  if (letter !== "+") return;
  const n = NET.indexOf(maskOf(x, y, isWay) & 15);
  return [x, y, SOURCES.way, n % 4, Math.floor(n / 4)];
});
const thingCells = everywhere(THINGS, (x, y, letter) => {
  const tile = THING[letter];
  return tile && [x, y, SOURCES.things, ...tile];
});
for (const [x, y] of thingCells)
  if (!isLand(x, y) || isWay(x, y)) throw Error(`A thing at ${x}, ${y}`);

/** All files of one task, at its start (`end` false) or at its end. */
function files(task, end) {
  const t = TASKS.indexOf(task);
  /** What learners make in this task, or have made before. */
  const done = (name) => {
    const n = TASKS.indexOf(name);
    return n < t || (n === t && end);
  };
  /** What a task gives, from its start on. */
  const from = (name) => TASKS.indexOf(name) <= t;
  const only = (...names) => names.includes(task);
  const built = from("7-s1");

  // ---------- The set of tiles ----------
  const atlas = (id, picture, ...lines) =>
    [
      `[sub_resource type="TileSetAtlasSource" id="${id}"]`,
      `resource_name = "${id[0].toUpperCase() + id.slice(1)}"`,
      `texture = ExtResource("${picture}")`,
      `texture_region_size = Vector2i(${T}, ${T})`,
      ...lines.flat(3).filter(Boolean),
    ].join("\n");
  const coastTiles = COAST.map((mask, n) => {
    const at = `${n % WIDE}:${Math.floor(n / WIDE)}/0`;
    const bits = [
      ...Object.entries(SIDES).filter(([, bit]) => mask & bit),
      ...Object.entries(CORNERS).filter(([, [bit]]) => mask & bit),
    ].map(
      ([name]) =>
        `${at}/terrains_peering_bit/${name}_${name.includes("_") ? "corner" : "side"} = 0`,
    );
    return [`${at} = 0`, `${at}/terrain_set = 0`, `${at}/terrain = 0`, ...bits];
  });
  const wayTiles = NET.map((mask, n) => {
    const at = `${n % 4}:${Math.floor(n / 4)}/0`;
    return [
      `${at} = 0`,
      done("2-s2") && [
        `${at}/terrain_set = 1`,
        `${at}/terrain = 0`,
        ...Object.entries(SIDES)
          .filter(([, bit]) => mask & bit)
          .map(([name]) => `${at}/terrains_peering_bit/${name}_side = 0`),
      ],
      done("4-s2") && `${at}/custom_data_0 = 1.6`,
    ];
  });
  const shape = (...points) =>
    `physics_layer_0/polygon_0/points = PackedVector2Array(${points.join(", ")})`;
  const thingTiles = [
    ...[0, 1, 2].map((x) => [
      `${x}:0/size_in_atlas = Vector2i(1, 2)`,
      `${x}:0/0 = 0`,
      `${x}:0/0/texture_origin = Vector2i(0, 32)`,
      `${x}:0/0/y_sort_origin = 20`,
      done("4-s1") && `${x}:0/0/${shape(-12, 8, 12, 8, 12, 26, -12, 26)}`,
    ]),
    ...[3, 4, 5, 6, 7].map((x) => [
      `${x}:0/0 = 0`,
      x < 5 || x === 7 ? `${x}:0/0/y_sort_origin = 16` : "",
      x === 4 &&
        done("4-s1") &&
        `4:0/0/${shape(-32, -32, 32, -32, 32, 32, -32, 32)}`,
      // Flowers lie on the ground, so everybody walks in front of them.
      x === 5 || x === 6 ? `${x}:0/0/y_sort_origin = -32` : "",
    ]),
    "3:1/0 = 0",
    "3:1/0/y_sort_origin = -32",
    "4:1/0 = 0",
    done("4-s2") && "4:1/0/custom_data_0 = 1.0",
  ];
  const seaTiles = [
    done("6-s1") && [
      "0:0/animation_mode = 1",
      "0:0/animation_speed = 3.0",
      "0:0/animation_frame_0/duration = 1.0",
      "0:0/animation_frame_1/duration = 1.0",
      "0:0/animation_frame_2/duration = 1.0",
      "0:0/animation_frame_3/duration = 1.0",
    ],
    "0:0/0 = 0",
  ];
  const world = resource('gd_resource type="TileSet"', FILES, [
    atlas("sea", "sea", seaTiles),
    atlas("coast", "coast", coastTiles),
    from("2-s2") && atlas("way", "way", wayTiles),
    from("3-s1") && atlas("things", "things", thingTiles),
    from("5-s2") &&
      atlas(
        "marks",
        "marks",
        ["gem", "slime"].map((kind, x) => [
          `${x}:0/0 = 0`,
          `${x}:0/0/custom_data_1 = "${kind}"`,
        ]),
      ),
    done("5-s1") &&
      '[sub_resource type="TileSetScenesCollectionSource" id="coins"]\nresource_name = "Coins"\nscenes/1/scene = ExtResource("coin_scene")',
    [
      "[resource]",
      `tile_size = Vector2i(${T}, ${T})`,
      done("4-s1") && "physics_layer_0/collision_layer = 1",
      "terrain_set_0/mode = 0",
      'terrain_set_0/terrain_0/name = "Island"',
      "terrain_set_0/terrain_0/color = Color(0.4, 0.75, 0.35, 1)",
      done("2-s2") && [
        "terrain_set_1/mode = 2",
        'terrain_set_1/terrain_0/name = "Way"',
        "terrain_set_1/terrain_0/color = Color(0.9, 0.5, 0.2, 1)",
      ],
      done("4-s2") && [
        'custom_data_layer_0/name = "speed"',
        "custom_data_layer_0/type = 3",
      ],
      from("5-s2") && [
        'custom_data_layer_1/name = "kind"',
        "custom_data_layer_1/type = 4",
      ],
      'sources/0 = SubResource("sea")',
      'sources/1 = SubResource("coast")',
      from("2-s2") && 'sources/2 = SubResource("way")',
      from("3-s1") && 'sources/3 = SubResource("things")',
      from("5-s2") && 'sources/4 = SubResource("marks")',
      done("5-s1") && 'sources/5 = SubResource("coins")',
    ]
      .flat(3)
      .filter(Boolean)
      .join("\n"),
  ]);

  // ---------- Scripts ----------
  const hero = text(
    "extends CharacterBody2D",
    "# The explorer. The arrow keys move, and the water stops.",
    "",
    "const SPEED := 200.0",
    "",
    "func _physics_process(_delta):",
    '	var way := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")',
    `	velocity = way * SPEED${done("4-s2") ? " * get_parent().speed_at(position)" : ""}`,
    "	for axis in 2:",
    "		var next := position",
    "		next[axis] += signf(velocity[axis]) * 18.0",
    "		if not get_parent().is_land(next):",
    "			velocity[axis] = 0.0",
    "	if way.x != 0.0:",
    "		$Picture.flip_h = way.x < 0.0",
    "	move_and_slide()",
  );
  const coin = text(
    "extends Area2D",
    "# Something to collect. The main scene counts.",
    "",
    '@export var kind := "coin"',
    "",
    "func _ready():",
    "	body_entered.connect(_on_body_entered)",
    "",
    "func _on_body_entered(_body):",
    "	get_tree().current_scene.collect(kind)",
    "	queue_free()",
  );
  const slimeScript = text(
    "extends Sprite2D",
    "# It hops from side to side.",
    "",
    "var home := Vector2.ZERO",
    "var time := randf() * 6.0",
    "",
    "func _ready():",
    "	home = position",
    "",
    "func _process(delta):",
    "	time += delta",
    "	position = home + Vector2(40.0 * sin(time), -absf(14.0 * sin(time * 5.0)))",
  );
  const help = [
    built ? "Arrows: walk" : "Arrow keys: walk",
    from("7-s2") && "N: new world",
    from("8-s1") && "Click a tree: wood     Click water: bridge",
  ]
    .filter(Boolean)
    .join("     ");
  const isLandCode = [
    "",
    "## Is there ground at this place?",
    "func is_land(place: Vector2) -> bool:",
    "	var cell: Vector2i = $Ground.local_to_map(place)",
    from("8-s1") && ["	if $Paths.get_cell_source_id(cell) >= 0:", "		return true"],
    "	return $Ground.get_cell_source_id(cell) >= 0",
  ];
  const speedCode = done("4-s2") && [
    "",
    "## The way makes the hero faster. Its tiles know how much.",
    "func speed_at(place: Vector2) -> float:",
    "	var cell: Vector2i = $Paths.local_to_map(place)",
    "	var data: TileData = $Paths.get_cell_tile_data(cell)",
    '	return data.get_custom_data("speed") if data else 1.0',
  ];
  const collectCode = from("5-s1") && [
    "",
    "func collect(kind: String):",
    "	found[kind] = found.get(kind, 0) + 1",
    "	show_count()",
    "",
    "func show_count():",
    !built &&
      `	$Screen/Count.text = "Coins: %d${from("5-s2") ? "     Gems: %d" : ""}" % ${from("5-s2") ? '[found.get("coin", 0), found.get("gem", 0)]' : 'found.get("coin", 0)'}`,
    built &&
      `	$Screen/Count.text = "World %d     Coins: %d${from("8-s1") ? "     Wood: %d" : ""}" % [number, found.get("coin", 0)${from("8-s1") ? ", wood" : ""}]`,
  ];
  const painted = text(
    "extends Node2D",
    "# The island. It answers questions about its tiles.",
    from("5-s2") && [
      "",
      "const THINGS := {",
      '	"gem": preload("res://gem.tscn"),',
      '	"slime": preload("res://slime.tscn"),',
      "}",
    ],
    from("5-s1") && [from("5-s2") ? false : "", "var found := {}"],
    done("5-s2") && [
      "",
      "func _ready():",
      "	$Marks.hide()",
      "	for cell in $Marks.get_used_cells():",
      '		var kind: String = $Marks.get_cell_tile_data(cell).get_custom_data("kind")',
      "		var thing: Node2D = THINGS[kind].instantiate()",
      "		thing.position = $Marks.map_to_local(cell)",
      "		add_child(thing)",
    ],
    isLandCode,
    speedCode,
    collectCode,
  );
  const saves = done("8-s2");
  const made = text(
    "extends Node2D",
    "# A world from one number. The same number always builds the same island.",
    "",
    "const SIZE := Vector2i(44, 28)",
    "const ISLAND := 0",
    done("7-s2") && [
      "const THINGS := 3",
      "const COINS := 5",
      "const INLAND := Vector2i(10, 3)",
      "const TREES := [Vector2i(0, 0), Vector2i(1, 0)]",
      "const FLOWERS := [Vector2i(5, 0), Vector2i(6, 0)]",
    ],
    from("8-s1") && [
      "const STUMP := Vector2i(3, 1)",
      "const BRIDGE := Vector2i(4, 1)",
    ],
    from("8-s2") && 'const FILE := "user://island.save"',
    "",
    "var number := 1",
    "var found := {}",
    from("8-s1") && "var wood := 0",
    saves && "var changes := {}",
    "",
    "func _ready():",
    saves
      ? ["	if FileAccess.file_exists(FILE):", "		read()", "	else:", "		build()"]
      : "	build()",
    "",
    "func build():",
    done("7-s1")
      ? [
          "	var noise := FastNoiseLite.new()",
          "	noise.seed = number",
          "	noise.frequency = 0.09",
          "	var land: Array[Vector2i] = []",
          "	for x in SIZE.x:",
          "		for y in SIZE.y:",
          "			var far := (Vector2(x, y) / Vector2(SIZE) - Vector2(0.5, 0.5)).length() * 2.0",
          "			if noise.get_noise_2d(x, y) + 0.7 > far:",
          "				land.append(Vector2i(x, y))",
          "	$Ground.clear()",
          "	$Ground.set_cells_terrain_connect(land, ISLAND, 0)",
          "	$Hero.position = $Ground.map_to_local(middle(land))",
          done("7-s2") && "	plant(land)",
        ]
      : "	pass",
    "	show_count()",
    done("7-s2") && [
      "",
      "## Woods grow where a second noise is high. Chance does the rest.",
      "func plant(land: Array[Vector2i]):",
      "	var woods := FastNoiseLite.new()",
      "	woods.seed = number + 1000",
      "	woods.frequency = 0.12",
      "	var dice := RandomNumberGenerator.new()",
      "	dice.seed = number",
      "	$Things.clear()",
      "	for cell in land:",
      "		var near: bool = $Hero.position.distance_to($Ground.map_to_local(cell)) < 100.0",
      "		if near or $Ground.get_cell_atlas_coords(cell) != INLAND:",
      "			continue",
      "		var luck := dice.randf()",
      "		if woods.get_noise_2dv(cell) > 0.1 and luck < 0.6:",
      "			$Things.set_cell(cell, THINGS, TREES[dice.randi() % 2])",
      "		elif luck < 0.12:",
      "			$Things.set_cell(cell, THINGS, FLOWERS[dice.randi() % 2])",
      "		elif luck > 0.97:",
      "			$Things.set_cell(cell, COINS, Vector2i.ZERO, 1)",
    ],
    "",
    "## The land that is closest to the middle of the map.",
    "func middle(land: Array[Vector2i]) -> Vector2i:",
    "	var center := Vector2(SIZE) / 2.0",
    "	var best := land[0]",
    "	for cell in land:",
    "		if center.distance_to(cell) < center.distance_to(best):",
    "			best = cell",
    "	return best",
    from("7-s2") && [
      "",
      "func _unhandled_key_input(event):",
      "	if event.pressed and not event.echo and event.keycode == KEY_N:",
      "		number += 1",
      from("8-s1") && ["		wood = 0", "		$Paths.clear()"],
      saves && ["		changes = {}", "		DirAccess.remove_absolute(FILE)"],
      "		build()",
    ],
    from("8-s1") && [
      "",
      "func is_near(cell: Vector2i) -> bool:",
      "	return $Hero.position.distance_to($Ground.map_to_local(cell)) < 170.0",
    ],
    done("8-s1") && [
      "",
      "func _unhandled_input(event):",
      "	if event is InputEventMouse:",
      "		var cell: Vector2i = $Ground.local_to_map($Ground.make_input_local(event).position)",
      "		$Frame.position = $Ground.map_to_local(cell) - $Frame.size / 2.0",
      "		$Frame.visible = is_near(cell)",
      "		if event is InputEventMouseButton and event.pressed and is_near(cell):",
      "			use(cell)",
      "",
      "func use(cell: Vector2i):",
      "	if $Things.get_cell_atlas_coords(cell) in TREES:",
      saves ? '		change(cell, "stump")' : "		$Things.set_cell(cell, THINGS, STUMP)",
      "		wood += 1",
      "	elif wood > 0 and not is_land($Ground.map_to_local(cell)):",
      saves
        ? '		change(cell, "bridge")'
        : "		$Paths.set_cell(cell, THINGS, BRIDGE)",
      "		wood -= 1",
      "	show_count()",
      saves && "	write()",
    ],
    saves && [
      "",
      "func change(cell: Vector2i, what: String):",
      "	changes[cell] = what",
      '	if what == "stump":',
      "		$Things.set_cell(cell, THINGS, STUMP)",
      "	else:",
      "		$Paths.set_cell(cell, THINGS, BRIDGE)",
      "",
      "## The number builds the island. Only what is different has to be kept.",
      "func write():",
      "	var file := FileAccess.open(FILE, FileAccess.WRITE)",
      '	file.store_var({"number": number, "wood": wood, "changes": changes, "place": $Hero.position})',
      "",
      "func read():",
      "	var old: Dictionary = FileAccess.open(FILE, FileAccess.READ).get_var()",
      "	number = old.number",
      "	wood = old.wood",
      "	build()",
      "	for cell in old.changes:",
      "		change(cell, old.changes[cell])",
      "	$Hero.position = old.place",
    ],
    isLandCode,
    speedCode,
    collectCode,
  );

  // ---------- Scenes ----------
  const layer = (name, list, ...props) =>
    node(
      name,
      "TileMapLayer",
      ".",
      ...props,
      list?.length ? cells(list) : "",
      'tile_set = ExtResource("world")',
    );
  const words = (name, y, line) =>
    node(
      name,
      "Label",
      "Screen",
      `offset_left = 20.0\noffset_top = ${y}.0\noffset_right = 940.0\noffset_bottom = ${y + 32}.0`,
      "theme_override_colors/font_outline_color = Color(0.1, 0.1, 0.2, 1)",
      "theme_override_constants/outline_size = 8",
      "theme_override_font_sizes/font_size = 20",
      line && `text = "${line}"`,
    );
  const walks = from("3-s2");
  const scene = only("1-s1", "1-s2")
    ? resource(
        "gd_scene",
        FILES,
        done("1-s1") && [
          atlas(
            "tiles",
            "tiles",
            fill(0, 0, 4, 2, []).map(([x, y]) => `${x}:${y}/0 = 0`),
          ),
          `[sub_resource type="TileSet" id="set"]\ntile_size = Vector2i(${T}, ${T})\nsources/0 = SubResource("tiles")`,
        ],
        node("Main", "Node2D", ""),
        done("1-s1")
          ? node(
              "Ground",
              "TileMapLayer",
              ".",
              cells(
                done("1-s2")
                  ? [
                      ...fill(0, 0, 15, 9, [0, 0, 1]).filter(
                        ([x, y]) => x < 2 || x > 12 || y < 1 || y > 7,
                      ),
                      ...fill(2, 1, 13, 8, [0, 2, 0]).filter(
                        ([x, y]) => x < 3 || x > 11 || y < 2 || y > 6,
                      ),
                      ...fill(3, 2, 12, 7, [0, 0, 0]).filter(
                        ([x, y]) => y !== 4 || x < 3,
                      ),
                      ...fill(3, 4, 12, 5, [0, 2, 1]),
                    ]
                  : [
                      [3, 3, 0, 0, 0],
                      [4, 3, 0, 1, 0],
                      [5, 3, 0, 2, 0],
                    ],
              ),
              'tile_set = SubResource("set")',
            )
          : "",
      )
    : resource(
        "gd_scene",
        FILES,
        walks
          ? node(
              "Main",
              "Node2D",
              "",
              done("3-s2") && "y_sort_enabled = true",
              'script = ExtResource("main_script")',
            )
          : node("Main", "Node2D", ""),
        layer(
          "Water",
          fill(-9, -6, built ? 54 : 32, built ? 35 : 21, [0, 0, 0]),
        ),
        layer("Ground", built || (only("2-s1") && !end) ? [] : coastCells),
        from("2-s2") && layer("Paths", built || !done("2-s2") ? [] : wayCells),
        done("3-s1") &&
          layer(
            "Things",
            built
              ? []
              : [
                  ...thingCells,
                  ...(done("5-s1")
                    ? COINS.map(([x, y]) => [x, y, SOURCES.coins, 0, 0, 1])
                    : []),
                ],
            done("3-s2") && "y_sort_enabled = true",
          ),
        walks &&
          `[node name="Hero" parent="." instance=ExtResource("hero_scene")]\nposition = Vector2(${built ? "1408, 896" : "432, 352"})`,
        from("5-s2") &&
          !built &&
          layer(
            "Marks",
            MARKS.map(([x, y, n]) => [x, y, SOURCES.marks, n, 0]),
          ),
        from("8-s1") &&
          node(
            "Frame",
            "ReferenceRect",
            ".",
            "visible = false",
            "z_index = 5",
            "border_color = Color(1, 1, 1, 0.9)",
            "border_width = 3.0",
            "editor_only = false",
          ).concat(
            "\nmouse_filter = 2\noffset_left = -32.0\noffset_top = -32.0\noffset_right = 32.0\noffset_bottom = 32.0",
          ),
        done("6-s2") && [
          node(
            "Clouds",
            "Parallax2D",
            ".",
            "modulate = Color(1, 1, 1, 0.25)",
            "z_index = 3",
            "scroll_scale = Vector2(1.3, 1.3)",
            "repeat_size = Vector2(1200, 800)",
            "autoscroll = Vector2(30, 10)",
            "repeat_times = 3",
          ),
          node(
            "Shadow",
            "Sprite2D",
            "Clouds",
            'texture = ExtResource("clouds")',
            "centered = false",
          ),
        ],
        walks && [
          node("Screen", "CanvasLayer", "."),
          words("Help", 12, help),
          from("5-s1") && words("Count", 44),
        ],
      );
  const pickup = (name, kind) =>
    resource("gd_scene", FILES, [
      '[sub_resource type="CircleShape2D" id="round"]\nradius = 20.0',
      node(
        name,
        "Area2D",
        "",
        'script = ExtResource("coin_script")',
        kind && `kind = "${kind}"`,
      ),
      node(
        "Picture",
        "Sprite2D",
        ".",
        `texture = ExtResource("${name.toLowerCase()}")`,
        kind && "scale = Vector2(0.7, 0.7)",
      ),
      node("Shape", "CollisionShape2D", ".", 'shape = SubResource("round")'),
    ]);
  const all = {
    "main.tscn": scene,
    "world.tres": from("2-s1") && world,
    "main.gd": walks && (built ? made : painted),
    "hero.gd": walks && hero,
    "coin.gd": from("5-s1") && coin,
    "slime.gd": from("5-s2") && !built && slimeScript,
    "hero.tscn":
      walks &&
      resource("gd_scene", FILES, [
        '[sub_resource type="CircleShape2D" id="feet"]\nradius = 12.0',
        node(
          "Hero",
          "CharacterBody2D",
          "",
          "motion_mode = 1",
          'script = ExtResource("hero_script")',
        ),
        node(
          "Picture",
          "Sprite2D",
          ".",
          "position = Vector2(0, -32)",
          'texture = ExtResource("hero")',
        ),
        node(
          "Shape",
          "CollisionShape2D",
          ".",
          "position = Vector2(0, -4)",
          'shape = SubResource("feet")',
        ),
        node(
          "Camera",
          "Camera2D",
          ".",
          "limit_left = -64",
          "limit_top = -64",
          `limit_right = ${built ? 2880 : 1472}`,
          `limit_bottom = ${built ? 1856 : 960}`,
          "position_smoothing_enabled = true",
        ),
      ]),
    "coin.tscn": from("5-s1") && pickup("Coin"),
    "gem.tscn": from("5-s2") && !built && pickup("Gem", "gem"),
    "slime.tscn":
      from("5-s2") &&
      !built &&
      resource("gd_scene", FILES, [
        node(
          "Slime",
          "Sprite2D",
          "",
          'texture = ExtResource("slime")',
          "scale = Vector2(0.8, 0.8)",
          'script = ExtResource("slime_script")',
        ),
      ]),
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
  "1-s1": ["tiles.svg"],
  "2-s2": ["way.svg"],
  "6-s2": ["clouds.svg"],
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
