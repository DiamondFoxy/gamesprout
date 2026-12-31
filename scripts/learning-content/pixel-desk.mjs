// The projects of the course Intro to Pixel Art, at every stage. Pixel Desk is a small
// page for painting that belongs to each project, so learners need no other program.
// The knight, the acorn, the beetle and the ground were drawn for this course.
import { readFileSync } from "node:fs";

export const course = "intro-to-pixel-art";
const given = (file) =>
  readFileSync(new URL("pixel-desk/" + file, import.meta.url), "utf8").replace(
    /\r\n/g,
    "\n",
  );
const rows = (text) => text.trim().split(/\s+/);
/** The text of a file, exactly as the page copies it. */
export const fileOf = (name, frames) =>
  `pictures.${name} = [\n${frames
    .map((frame, i) => `// ${i}\n\`\n${frame.join("\n")}\n\`,\n`)
    .join("")}];\n`;
const blank = (size) => Array(size).fill(".".repeat(size));
/** Puts other rows in the place of some. */
const patch = (frame, changes) =>
  frame.map((row, y) => {
    const now = changes[y] ?? row;
    if (now.length !== row.length) throw Error(`Row ${y} is wrong: ${now}`);
    return now;
  });
const down = (frame) => [".".repeat(frame.length), ...frame.slice(0, -1)];
const up = (frame) => [...frame.slice(1), ".".repeat(frame.length)];
const left = (frame, by = 1) =>
  frame.map((row) => row.slice(by) + ".".repeat(by));
const right = (frame) => frame.map((row) => "." + row.slice(0, -1));
const half = (frame) => {
  const turn = (list) => [...list.slice(8), ...list.slice(0, 8)];
  return turn(frame.map((row) => turn([...row]).join("")));
};

// ---------- The knight ----------
const flat = rows(`
................
.....oooooo.....
...oorrrrrroo...
..orrwwrrrrrro..
..orrwwrrrwwro..
..orrrrrrrwwro.w
..oooooooooooo.w
...osssssssso..w
...osssososso..w
...osssssssso..w
...oaaaaaaaao..w
..osaaaaaaaasooo
..osaaaaaaaaso.y
...oaaaaaaaao...
...ooo....ooo...
...ooo....ooo...`);
const shape = flat.map((row) => row.replace(/[a-z]/g, "o"));
const body = shape.map((row) => row.slice(0, 14) + "..");
// With light from the left, and five pixels that nobody needs
const dotted = patch(flat, {
  2: "...ooppprrroo...",
  3: "..opwwrrrrrRRo..".replace("opwwrr", "opwwrr"),
  4: "..opwwrrrwwRRo..".slice(0, 16),
  5: "..orrrrrrwwRRo.w",
  6: "..oooooooooooo.w",
  7: "...oSSSSSSSSo..w",
  8: "...osssososSo..w",
  9: "...osRsssssSo..w",
  10: "...owaaaaaAAo..w",
  11: "..osaaaaraAASooo",
  12: "..osapaaaaAASo.y",
  13: "...oaAAAAAAAo...",
});
const clean = patch(dotted, {
  9: "...ossssssSSo..w",
  8: "...osssosoSSo..w",
  10: "...oaaaaaaAAo..w",
  11: "..osaaaaaaAASooo",
  12: "..osaaaaaaAASo.y",
});
const breathe = down(clean);
const blink = patch(breathe, { 9: "...osssSsSSSo..w" });
const lifted = up(clean);
const stepA = patch(lifted, { 15: "...ooo.........." });
const stepB = patch(lifted, { 15: "..........ooo..." });
const bare = clean.map((row) => row.slice(0, 14) + "..");
const ready = right(bare).map((row, y) =>
  y > 3 && y < 11
    ? row[0] + "w" + row.slice(2)
    : y === 11
      ? "ooo" + row.slice(3)
      : y === 12
        ? row[0] + "y" + row.slice(2)
        : row,
);
const hit = left(bare, 2).map(
  (row, y) =>
    row.slice(0, 12) +
    ({ 9: "o...", 10: "owww", 11: "owww", 12: "o..." }[y] ?? "...."),
);
const strike = patch(hit, { 11: "osaaaaaaAASoowww".slice(0, 12) + "owww" });

// ---------- Things, an enemy and the ground ----------
const acorn = rows(`
....o...
..oooo..
.oeeeeo.
oeeeeeeo
oyyyyyyo
.oywyyo.
..oyyo..
...oo...`);
const beetle = rows(`
................
................
................
................
................
................
................
......oooooo....
....oorrrrrroo..
...orwrrorrrrro.
..oorrrrorrrrro.
.owoorrrorrrrro.
.oooorrrorrrroo.
...oooooooooo...
....o...o...o...
...oo..oo..oo...`);
const blue = beetle.map((row) => row.replace(/r/g, "b"));
const shell = patch(blue, {
  11: ".owoobbbobbbBBo.",
  12: ".oooobbboBBBBoo.",
});
const crawl = patch(shell, {
  14: "...o...o...o....",
  15: "...oo..oo..oo...",
});
const rough = rows(`
EEEEEEEEEEEEEEEE
Eeeeeeeeeeeeeeee
Eeeeeeeeeeeeeeee
EeeEEeeeeeeeeeee
Eeeeeeeeeeeeeeee
Eeeeeeeeeeeeeeee
Eeeeeeeeeeeeeeee
Eeeeeeeeeeeeeeee
Eeeeeeeeeeeeeeee
Eeeeeeeeeeeeeeee
Eeeeeeeeeeeeeeee
Eeeeeeeeeeeeeeee
Eeeeeeeeeeeeeeee
Eeeeeeeeeeeeeeee
Eeeeeeeeeeeeeeee
Eeeeeeeeeeeeeeee`);
const turned = half(rough);
const soil = patch(
  turned.map((row, y) => (y === 8 ? "e".repeat(16) : row.replace("E", "e"))),
  {
    2: "eeeEEeeeeeeeeeee",
    6: "eeeeeeeeeEEEeeee",
    9: "eEEeeeeeeeeeeeee",
    11: "eeeeeeeeeeeEEeee",
    14: "eeeeeEEEeeeeeeee",
  },
);
const pebble = patch(soil, {
  7: "eeeeeooeeeeeeeee",
  6: "eeeeeEEeeEEEeeee",
});
const edge = rows(`
gggggggggggggggg
gggggggggggggggg
gGgggggGgggggGgg
GGgggGGGggGgGGGg
eGGgGGeGGGGGGeGG
eeGGGeeeGeeGeeeG
eeeGeeeeeeeeeeee
eeeeeeeeeeeeeeee
eeeeeeeeeEEEeeee
eEEeeeeeeeeeeeee
eeeeeeeeeeeeeeee
eeeeeeeeeeeEEeee
eeeeeeeeeeeeeeee
eeeeeeeeeeeeeeee
eeeeeEEEeeeeeeee
eeeeeeeeeeeeeeee`);

// ---------- Colors and numbers ----------
const text = {
  o: "outline",
  r: "cap",
  w: "spots and blade",
  s: "skin",
  a: "armor",
  y: "gold",
  p: "cap in the light",
  R: "cap in the shadow",
  S: "skin in the shadow",
  A: "armor in the shadow",
  e: "earth",
  b: "shell",
  B: "shell in the shadow",
  E: "dark earth",
  g: "grass",
  G: "grass in the shadow",
};
const palette = (values) =>
  `// A letter for each color. Your pictures use the letters.\nconst colors = {\n${Object.entries(
    values,
  )
    .map(([key, color]) => `    ${key}: "${color}", // ${text[key]}\n`)
    .join("")}};\n`;
const one = { o: "#2b2140" };
const six = {
  ...one,
  r: "#8fae55",
  w: "#fff2d8",
  s: "#f2c08d",
  a: "#8fa3b8",
  y: "#f2b33d",
};
const red = { ...six, r: "#d13f34" };
const ten = {
  ...red,
  p: "#f0775a",
  R: "#96294a",
  S: "#c98a76",
  A: "#5f6a96",
};
const nut = { ...ten, e: "#96694c" };
const sea = { ...nut, b: "#3c8f9e", B: "#2b6282" };
const mud = { ...sea, E: "#4d2f33" };
const lawn = { ...mud, g: "#6fae5a", G: "#478650" };
const calm = { ...lawn, E: "#825843" };
const moves = (entries) =>
  `// Each step is [frame, milliseconds].\nconst moves = {\n${Object.entries(
    entries,
  )
    .map(
      ([key, steps]) =>
        `    ${key}: [${steps.map((step) => `[${step.join(", ")}]`).join(", ")}],\n`,
    )
    .join("")}};\n`;
const still = { idle: [[0, 1000]] };
const idle = {
  idle: [
    [0, 500],
    [1, 400],
    [0, 500],
    [2, 120],
    [1, 280],
  ],
};
const walk = {
  ...idle,
  walk: [
    [3, 110],
    [0, 110],
    [4, 110],
    [0, 110],
  ],
};
const attack = {
  ...walk,
  strike: [
    [5, 180],
    [6, 220],
  ],
};
const view = (zoom, smooth, whole) => `// How large the game is shown.
const view = {
    zoom: ${zoom}, // Screen pixels for one pixel of the picture
    smooth: ${smooth}, // Mix neighbors, as for photos
    whole: ${whole}, // Only stand on whole pixels
};
`;
const sheet = (size, columns) => `// How the frames are put into one picture.
const sheet = {
    picture: "knight",
    size: ${size}, // Of one frame
    columns: ${columns},
};
`;

// ---------- The projects ----------
const scripts = [
  "colors.js",
  "knight.js",
  "acorn.js",
  "beetle.js",
  "ground.js",
  "edge.js",
  "moves.js",
  "view.js",
  "sheet.js",
];
/** Each page loads the files that exist in this task. */
const page = (name, files) =>
  given(name).replace(
    "SCRIPTS",
    scripts
      .filter((file) => file in files)
      .map((file) => `    <script src="${file}"></script>`)
      .join("\n"),
  );
const knight = (...frames) => ({ "knight.js": fileOf("knight", frames) });
const frames5 = [clean, breathe, blink, stepA, stepB];
const stages = [
  ["1-s1", { "colors.js": palette(one), ...knight(blank(16)) }, knight(body)],
  ["1-s2", {}, knight(shape)],
  ["2-s1", {}, { "colors.js": palette(six), ...knight(flat) }],
  ["2-s2", {}, { "colors.js": palette(red) }],
  ["3-s1", {}, { "colors.js": palette(ten), ...knight(dotted) }],
  ["3-s2", {}, knight(clean)],
  ["4-s1", {}, knight(clean, breathe)],
  [
    "4-s2",
    { "moves.js": moves(still) },
    { ...knight(clean, breathe, blink), "moves.js": moves(idle) },
  ],
  ["5-s1", {}, { ...knight(...frames5), "moves.js": moves(walk) }],
  [
    "5-s2",
    {},
    { ...knight(...frames5, ready, strike), "moves.js": moves(attack) },
  ],
  [
    "6-s1",
    { "colors.js": palette(nut), "acorn.js": fileOf("acorn", [blank(8)]) },
    { "acorn.js": fileOf("acorn", [acorn]) },
  ],
  [
    "6-s2",
    { "colors.js": palette(sea), "beetle.js": fileOf("beetle", [beetle]) },
    { "beetle.js": fileOf("beetle", [shell, crawl]) },
  ],
  [
    "7-s1",
    { "colors.js": palette(mud), "ground.js": fileOf("ground", [rough]) },
    { "ground.js": fileOf("ground", [soil]) },
  ],
  [
    "7-s2",
    { "colors.js": palette(lawn), "edge.js": fileOf("edge", [blank(16)]) },
    { "colors.js": palette(calm), "edge.js": fileOf("edge", [edge]) },
  ],
  [
    "8-s1",
    { "view.js": view(3.5, true, false) },
    { "view.js": view(4, false, true) },
  ],
  ["8-s2", { "sheet.js": sheet(15, 5) }, { "sheet.js": sheet(16, 7) }],
];
export const pictures = { pebble };
/** The files of each task, at its start and at its end. */
export const projects = {};
let now = {};
for (const [task, added, made] of stages) {
  const start = { ...now, ...added };
  for (const [name, file] of [
    ["draw.html"],
    ["look.html"],
    ["play.html"],
    ["tiles.html", "ground.js"],
    ["sheet.html", "sheet.js"],
  ])
    if (!file || file in start) {
      start[name] = page(name, start);
      start["desk/" + name.replace(".html", ".js")] = given(
        name.replace(".html", ".js"),
      );
    }
  start["desk/desk.js"] = given("desk.js");
  start["desk/desk.css"] = given("desk.css");
  now = { ...start, ...made };
  projects[task] = { start, end: now };
}
