// Draws the diagrams of the glossary, for ideas that no screenshot can show.
// Run: node scripts/art/make-terms.mjs  (writes public/learning/terms/*.svg)
import { mkdirSync, rmSync, writeFileSync } from "node:fs";

const G = "#B8F15A"; // what the term means
const B = "#6FB7FF";
const O = "#FFB454";
const T = "#F3F6F8";
const D = "#8A98A6";
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const r = (n) => Math.round(n * 10) / 10;
const line = (x, y, u, v, c = D, w = 3, dash = "") =>
  `<line x1="${r(x)}" y1="${r(y)}" x2="${r(u)}" y2="${r(v)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash && ` stroke-dasharray="${dash}"`}/>`;
const arrow = (x, y, u, v, c = G, w = 4, dash = "") => {
  const a = Math.atan2(v - y, u - x);
  const p = (d, s) =>
    `${r(u - d * Math.cos(a + s))},${r(v - d * Math.sin(a + s))}`;
  return (
    line(x, y, u - 10 * Math.cos(a), v - 10 * Math.sin(a), c, w, dash) +
    `<polygon points="${r(u)},${r(v)} ${p(18, 0.42)} ${p(18, -0.42)}" fill="${c}"/>`
  );
};
const text = (x, y, s, c = T, size = 20, at = "middle") =>
  `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="600" text-anchor="${at}">${esc(s)}</text>`;
const box = (x, y, w, h, s = "", c = B, fill = 0.14) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c}" fill-opacity="${fill}" stroke="${c}" stroke-width="3"/>` +
  (s === "" ? "" : text(x + w / 2, y + h / 2 + 7, s));
const dot = (x, y, c = G, n = 8) =>
  `<circle cx="${r(x)}" cy="${r(y)}" r="${n}" fill="${c}"/>`;
const ring = (x, y, n, c = D, w = 3, dash = "") =>
  `<circle cx="${x}" cy="${y}" r="${n}" fill="none" stroke="${c}" stroke-width="${w}"${dash && ` stroke-dasharray="${dash}"`}/>`;
const path = (d, c = G, w = 4, fill = "none", o = 1) =>
  `<path d="${d}" fill="${fill}" fill-opacity="${o}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const plot = (x, y, w, h, f, c = G, n = 120, width = 4) =>
  path(
    Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      return `${i ? "L" : "M"}${r(x + t * w)} ${r(y - f(t) * h)}`;
    }).join(""),
    c,
    width,
  );
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const grid = (x, y, nx, ny, s, c = "#26313C") =>
  range(nx + 1, (i) => line(x + i * s, y, x + i * s, y + ny * s, c, 1.5)) +
  range(ny + 1, (i) => line(x, y + i * s, x + nx * s, y + i * s, c, 1.5));
const axes = (x, y, w, h, a = "", b = "") =>
  arrow(x, y, x + w, y, D, 3) +
  arrow(x, y, x, y - h, D, 3) +
  text(x + w, y + 26, a, D, 16, "end") +
  text(x + 12, y - h + 8, b, D, 16, "start");
// The same "random" numbers in every run.
const chance = (i) => {
  const s = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
const face = (x, y, c = B, s = 1) =>
  dot(x, y - 26 * s, c, 13 * s) +
  `<rect x="${x - 14 * s}" y="${y - 10 * s}" width="${28 * s}" height="${36 * s}" rx="${8 * s}" fill="${c}"/>`;

export const diagrams = {
  // Programming
  variable:
    [
      ["name", '"Pip"', "string"],
      ["energy", "15", "int"],
      ["awake", "true", "bool"],
    ]
      .map(
        ([name, value, type], i) =>
          text(135 + i * 185, 98, name, G) +
          box(60 + i * 185, 116, 150, 84, value, B) +
          text(135 + i * 185, 230, type, D),
      )
      .join("") +
    text(320, 50, "a name, and a place for one value") +
    arrow(320, 306, 320, 246, O) +
    text(320, 334, "energy = 14", O),
  "unit-test":
    box(50, 60, 170, 64, 'Walk("l")', B) +
    arrow(228, 92, 268, 92) +
    box(276, 60, 130, 64, "X is 0", B) +
    text(460, 100, "=") +
    box(500, 60, 90, 64, "0", G) +
    text(545, 154, "expected", D, 18) +
    text(341, 154, "result", D, 18) +
    text(135, 154, "the rule", D, 18) +
    ["ok", "ok", "wrong", "ok"]
      .map((word, i) =>
        box(92 + i * 118, 210, 102, 56, word, word === "ok" ? G : O),
      )
      .join("") +
    text(320, 316, "many small questions, asked again after each change"),
  array:
    range(
      5,
      (i) =>
        box(
          110 + i * 86,
          130,
          78,
          78,
          ["7", "2", "9", "4", "1"][i],
          i === 2 ? G : B,
        ) + text(149 + i * 86, 244, i, i === 2 ? G : D),
    ) +
    text(320, 88, "waves[2] is 9") +
    text(320, 290, "index", D),
  dictionary:
    [
      ["sword", "120"],
      ["potion", "25"],
      ["map", "8"],
    ]
      .map(
        ([k, v], i) =>
          box(120, 70 + i * 80, 160, 56, k, B) +
          arrow(292, 98 + i * 80, 368, 98 + i * 80) +
          box(380, 70 + i * 80, 120, 56, v, G),
      )
      .join("") +
    text(200, 48, "key", D) +
    text(440, 48, "value", D),
  "for-loop":
    range(4, (i) => box(90 + i * 120, 70, 96, 64, "item " + i, B)) +
    range(3, (i) => arrow(188 + i * 120, 102, 208 + i * 120, 102, D, 3)) +
    path("M498 150 C498 290 138 290 138 160", G) +
    arrow(138, 172, 138, 146) +
    text(320, 208, "do the same with each item"),
  inheritance:
    box(240, 40, 160, 64, "Enemy", G) +
    ["Goblin", "Archer", "Boss"]
      .map(
        (n, i) =>
          box(80 + i * 170, 220, 140, 64, n, B) +
          arrow(150 + i * 170, 216, 290 + i * 30, 110, D, 3),
      )
      .join("") +
    text(320, 330, "each one can do all that Enemy can", D, 18),
  class:
    box(60, 90, 190, 190, "", G) +
    text(155, 126, "Enemy", G) +
    text(155, 170, "health") +
    text(155, 204, "speed") +
    text(155, 244, "attack()") +
    [
      ["100", "3"],
      ["40", "6"],
      ["900", "1"],
    ]
      .map(
        ([h, s], i) =>
          box(
            400,
            52 + i * 92,
            180,
            72,
            `health ${h}, speed ${s}`.length > 40 ? "" : "",
            B,
          ) +
          text(490, 82 + i * 92, "health " + h, T, 18) +
          text(490, 108 + i * 92, "speed " + s, T, 18) +
          arrow(262, 185, 390, 88 + i * 92, D, 3),
      )
      .join("") +
    text(155, 312, "plan", D) +
    text(490, 342, "objects", D),
  "state-machine":
    box(60, 150, 130, 64, "idle", B) +
    box(255, 50, 130, 64, "run", B) +
    box(450, 150, 130, 64, "jump", G) +
    arrow(150, 146, 252, 92) +
    arrow(388, 92, 490, 146) +
    arrow(446, 196, 196, 196) +
    text(168, 104, "move", D, 17) +
    text(478, 104, "press jump", D, 17) +
    text(320, 226, "land", D, 17),
  "observer-pattern":
    box(240, 40, 160, 64, "player hurt", G) +
    ["health bar", "sound", "camera"]
      .map(
        (n, i) =>
          box(60 + i * 190, 230, 140, 60, n, B) +
          arrow(320, 108, 130 + i * 190, 222, D, 3),
      )
      .join(""),
  recursion:
    range(5, (i) =>
      box(
        120 + i * 38,
        40 + i * 27,
        400 - i * 76,
        270 - i * 54,
        "",
        i === 4 ? G : B,
        0.08,
      ),
    ) + text(320, 183, "end", G, 18),
  flowchart:
    box(40, 140, 130, 64, "start", B) +
    arrow(174, 172, 226, 172, D, 3) +
    path("M320 100 L410 172 L320 244 L230 172 Z", G, 3) +
    text(320, 179, "key?", T) +
    arrow(414, 172, 476, 172, D, 3) +
    box(484, 140, 126, 64, "open", B) +
    text(440, 158, "yes", D, 16) +
    arrow(320, 248, 320, 284, D, 3) +
    box(240, 290, 160, 52, "message", O) +
    text(346, 272, "no", D, 16),
  branch:
    line(60, 230, 580, 230, B, 5) +
    path(
      "M180 230 C230 230 220 120 280 120 L400 120 C460 120 450 230 500 230",
      G,
      5,
    ) +
    [80, 180, 300, 420, 500, 570].map((x) => dot(x, 230, B, 11)).join("") +
    dot(290, 120) +
    dot(390, 120) +
    text(90, 272, "main", B) +
    text(340, 92, "new weapon", G),
  thread:
    text(100, 118, "main", T) +
    text(100, 238, "loading", T) +
    range(7, (i) => box(170 + i * 58, 86, 50, 48, "", B, 0.4)) +
    box(170, 206, 360, 48, "next level", G) +
    arrow(170, 300, 590, 300, D, 3) +
    text(580, 330, "time", D, 16),
  // Engines
  "parent-and-child":
    box(210, 40, 200, 58, "player", G) +
    box(110, 170, 180, 58, "hand", B) +
    box(350, 170, 180, 58, "hat", B) +
    box(110, 280, 180, 54, "sword", O) +
    line(310, 98, 200, 170) +
    line(310, 98, 440, 170) +
    line(200, 228, 200, 280),
  tilemap: range(60, (i) => {
    const x = i % 10,
      y = Math.floor(i / 10);
    const land = y > 3 || (y === 3 && x > 5) || (y === 1 && x > 1 && x < 5);
    return `<rect x="${121 + x * 40}" y="${61 + y * 40}" width="38" height="38" rx="3" fill="${land ? (y > 4 ? O : G) : "#18212A"}" fill-opacity="${land ? 0.75 : 1}"/>`;
  }),
  anchor:
    [
      [60, 100, 230, 150],
      [400, 60, 110, 230],
    ]
      .map(
        ([x, y, w, h]) =>
          box(x, y, w, h, "", D) +
          box(x + w - 58, y + 10, 48, 32, "map", G) +
          line(x + w - 10, y + 10, x + w, y, G),
      )
      .join("") +
    text(320, 334, "it stays in its corner on every screen", D, 18),
  "sorting-layer": [
    ["0  sky", D],
    ["1  houses", B],
    ["2  player", G],
  ]
    .map(
      ([n, c], i) =>
        path(
          `M${120 + i * 90} ${80 + i * 50} h230 l-50 110 h-230 Z`,
          c,
          3,
          c,
          0.25,
        ) + text(262 + i * 90 + (i - 1) * 34, 106 + i * 50, n, T, 18),
    )
    .join(""),
  // Mathematics
  vector:
    grid(140, 60, 9, 6, 40) +
    arrow(180, 260, 300, 100, G, 6) +
    line(180, 260, 300, 260, B, 4, "8 8") +
    line(300, 260, 300, 100, B, 4, "8 8") +
    text(240, 288, "3", B) +
    text(320, 188, "4", B) +
    text(220, 168, "5", G) +
    text(430, 170, "(3, 4)", G, 28),
  "normalized-vector":
    ring(230, 190, 90, D, 2, "6 8") +
    arrow(230, 190, 400, 70, B, 4) +
    arrow(230, 190, 303.5, 138, G, 7) +
    text(424, 66, "velocity", B, 20, "start") +
    text(230, 312, "same direction, length 1", G),
  "dot-product": [
    ["1", 1, 0],
    ["0", 0, 1],
    ["-1", -1, 0],
  ]
    .map(
      ([n, x], i) =>
        arrow(
          130 + i * 190 - (x < 0 ? 0 : 20),
          180,
          210 + i * 190 - 20,
          180,
          B,
          5,
        ) +
        (x > 0
          ? arrow(110, 160, 190, 160, G, 5)
          : x < 0
            ? arrow(510, 180, 430, 180, G, 5)
            : arrow(300, 180, 300, 100, G, 5)) +
        text(i === 2 ? 510 : 150 + i * 190 - (i ? 10 : 0), 260, n, T, 34),
    )
    .join(""),
  "cross-product":
    arrow(300, 240, 480, 270, B, 5) +
    arrow(300, 240, 160, 290, O, 5) +
    arrow(300, 240, 300, 70, G, 6) +
    path("M330 245 L302 254 L272 250", D, 2) +
    text(496, 280, "a", B, 24, "start") +
    text(140, 300, "b", O, 24) +
    text(330, 90, "a × b", G, 24, "start"),
  "coordinate-system":
    arrow(130, 210, 130, 70, G, 5) +
    arrow(130, 210, 270, 210, B, 5) +
    text(130, 54, "y") +
    text(290, 217, "x") +
    arrow(400, 110, 540, 110, B, 5) +
    arrow(400, 110, 400, 250, G, 5) +
    text(560, 117, "x") +
    text(400, 278, "y") +
    text(200, 316, "Unity", D) +
    text(470, 316, "Godot 2D", D),
  "local-space":
    grid(100, 50, 11, 6, 40) +
    dot(100, 290, D) +
    text(92, 324, "world", D, 18, "start") +
    `<g transform="rotate(-25 340 200)">` +
    box(300, 160, 80, 80, "", B) +
    arrow(340, 200, 440, 200, G, 5) +
    arrow(340, 200, 340, 100, O, 5) +
    "</g>" +
    text(470, 136, "forward turns with it", T, 18),
  angle:
    line(200, 260, 460, 260, B, 5) +
    line(200, 260, 400, 80, B, 5) +
    path("M300 260 A100 100 0 0 0 274 193", G, 6) +
    text(330, 220, "42°", G, 28),
  radian:
    ring(320, 190, 120) +
    line(320, 190, 440, 190, B, 5) +
    line(320, 190, 320 + 120 * Math.cos(1), 190 - 120 * Math.sin(1), B, 5) +
    path(
      `M440 190 A120 120 0 0 0 ${r(320 + 120 * Math.cos(1))} ${r(190 - 120 * Math.sin(1))}`,
      G,
      8,
    ) +
    text(378, 216, "r", B) +
    text(452, 120, "r", G, 24, "start") +
    text(320, 340, "1 radian: the arc is as long as the radius", D, 18),
  "sine-and-cosine":
    axes(80, 190, 510, 130) +
    line(80, 190, 80, 310) +
    plot(80, 190, 480, 100, (t) => Math.sin(t * 4 * Math.PI), G) +
    plot(80, 190, 480, 100, (t) => Math.cos(t * 4 * Math.PI), B) +
    text(200, 330, "sine", G) +
    text(320, 330, "cosine", B),
  lerp:
    line(100, 190, 540, 190, D, 6) +
    dot(100, 190, B, 14) +
    dot(540, 190, B, 14) +
    dot(210, 190, G, 14) +
    text(100, 236, "0", B) +
    text(540, 236, "100", B) +
    text(210, 150, "t = 0.25", G) +
    text(210, 236, "25", G),
  easing:
    axes(120, 290, 420, 240, "time", "way") +
    plot(120, 290, 360, 210, (t) => t, D) +
    plot(120, 290, 360, 210, (t) => 1 - (1 - t) ** 3, G) +
    plot(120, 290, 360, 210, (t) => t ** 3, B) +
    text(214, 98, "ease out", G, 18) +
    text(420, 256, "ease in", B, 18),
  clamp:
    axes(100, 290, 450, 240, "in", "out") +
    plot(
      100,
      250,
      420,
      150,
      (t) => Math.min(1, Math.max(0, (t - 0.25) * 2)),
      G,
      120,
      6,
    ) +
    line(100, 100, 540, 100, D, 2, "6 8") +
    line(100, 250, 540, 250, D, 2, "6 8") +
    text(82, 107, "100", D, 16, "end") +
    text(82, 257, "0", D, 16, "end"),
  remap:
    line(100, 110, 540, 110, B, 6) +
    line(200, 260, 440, 260, G, 6) +
    [0, 0.5, 1]
      .map(
        (t) =>
          dot(100 + 440 * t, 110, B) +
          dot(200 + 240 * t, 260) +
          arrow(100 + 440 * t, 126, 200 + 240 * t, 244, D, 2) +
          text(100 + 440 * t, 84, t * 50, B) +
          text(200 + 240 * t, 298, 1 - t, G),
      )
      .join(""),
  modulo:
    ring(320, 185, 110) +
    range(
      4,
      (i) =>
        dot(
          320 + 110 * Math.sin((i * Math.PI) / 2),
          185 - 110 * Math.cos((i * Math.PI) / 2),
          i ? B : G,
          24,
        ) +
        text(
          320 + 110 * Math.sin((i * Math.PI) / 2),
          192 - 110 * Math.cos((i * Math.PI) / 2),
          i,
          "#0E1A24",
        ),
    ) +
    text(320, 192, "% 4") +
    path("M250 95 A120 120 0 0 1 286 74", G, 4) +
    text(200, 80, "3 → 0", G),
  "noise-function":
    text(320, 52, "random", D) +
    plot(80, 140, 480, 60, (t) => chance(Math.floor(t * 60)) - 0.2, B, 60, 3) +
    text(320, 206, "noise", G) +
    plot(
      80,
      300,
      480,
      70,
      (t) =>
        0.5 +
        0.3 * Math.sin(t * 9) +
        0.18 * Math.sin(t * 23 + 1) +
        0.07 * Math.sin(t * 51),
      G,
    ),
  "pythagorean-theorem":
    path("M200 270 L440 270 L440 90 Z", B, 5, B, 0.12) +
    path("M414 270 v-26 h26", D, 3) +
    line(200, 270, 440, 90, G, 7) +
    text(320, 304, "4", B, 26) +
    text(462, 188, "3", B, 26) +
    text(300, 164, "5", G, 30),
  "bezier-curve":
    line(100, 270, 220, 70, D, 2, "6 8") +
    line(220, 70, 440, 70, D, 2, "6 8") +
    line(440, 70, 540, 270, D, 2, "6 8") +
    path("M100 270 C220 70 440 70 540 270", G, 6) +
    [
      [100, 270],
      [540, 270],
    ]
      .map(([x, y]) => dot(x, y, G, 11))
      .join("") +
    dot(220, 70, O, 9) +
    dot(440, 70, O, 9),
  spline:
    path(
      "M60 250 C110 90 190 90 230 180 S330 320 400 210 S510 60 580 130",
      G,
      6,
    ) +
    [
      [60, 250],
      [230, 180],
      [400, 210],
      [580, 130],
    ]
      .map(([x, y]) => dot(x, y, B, 10))
      .join("") +
    box(292, 236, 40, 24, "", O, 0.8),
  grid:
    grid(160, 60, 8, 6, 40, D) +
    box(280, 140, 40, 40, "", G, 0.5) +
    text(520, 166, "(3, 2)", G, 24, "start") +
    text(180, 48, "0", D, 16) +
    text(300, 48, "3", G, 16) +
    text(146, 166, "2", G, 16),
  // Physics
  tunneling:
    `<rect x="320" y="60" width="14" height="230" fill="${B}"/>` +
    dot(200, 170, O, 13) +
    dot(460, 170, O, 13) +
    line(216, 170, 440, 170, D, 3, "8 10") +
    text(200, 214, "step 1", D) +
    text(460, 214, "step 2", D) +
    text(327, 326, "the wall is never touched", T, 18),
  "bounding-box":
    path(
      "M230 250 L270 130 L330 170 L400 90 L430 230 L340 270 Z",
      B,
      4,
      B,
      0.25,
    ) +
    `<rect x="230" y="90" width="200" height="180" fill="none" stroke="${G}" stroke-width="4" stroke-dasharray="10 8"/>`,
  bounciness:
    line(90, 290, 550, 290, D, 5) +
    range(4, (i) => {
      const [x, wide] = [
        [150, 0],
        [150, 150],
        [300, 110],
        [410, 80],
      ][i];
      const high = 210 * 0.6 ** i;
      return i
        ? plot(x, 290, wide, high, (t) => 4 * t * (1 - t), B) +
            text(
              x + wide / 2,
              278 - high,
              Math.round(100 * 0.6 ** i) + "%",
              T,
              18,
            )
        : line(x, 80, x, 280, G, 4, "8 10") + dot(x, 72, G, 13);
    }) +
    text(320, 330, "each jump is lower than the one before", D, 18),
  impulse:
    text(180, 60, "impulse", G) +
    text(460, 60, "force", O) +
    line(70, 270, 290, 270) +
    line(350, 270, 570, 270) +
    `<rect x="110" y="100" width="12" height="170" fill="${G}"/>` +
    range(
      12,
      (i) =>
        `<rect x="${362 + i * 17}" y="230" width="9" height="40" fill="${O}"/>`,
    ) +
    text(180, 304, "one kick", D, 18) +
    text(460, 304, "a little in every tick", D, 18),
  joint:
    line(200, 60, 440, 60, D, 6) +
    line(320, 60, 440, 230, B, 6) +
    line(320, 60, 200, 230, D, 3, "8 10") +
    dot(320, 60, G, 12) +
    dot(440, 236, O, 26) +
    `<circle cx="200" cy="236" r="26" fill="none" stroke="${D}" stroke-width="3" stroke-dasharray="8 8"/>` +
    text(320, 38, "pin", G) +
    text(320, 326, "the distance stays the same", D, 18),
  torque:
    dot(180, 180, D, 12) +
    line(180, 180, 480, 180, B, 14) +
    arrow(470, 90, 470, 166, G, 6) +
    arrow(230, 130, 230, 168, O, 4) +
    text(470, 70, "turns easily", G) +
    text(250, 112, "hardly turns", O, 18) +
    text(180, 226, "axis", D),
  "fixed-timestep":
    text(66, 118, "frames", T, 18) +
    [130, 170, 230, 260, 370, 430, 520, 560]
      .map((x) => line(x, 92, x, 132, B, 6))
      .join("") +
    text(66, 228, "physics", T, 18) +
    range(12, (i) => line(130 + i * 39, 202, 130 + i * 39, 242, G, 6)) +
    arrow(120, 290, 590, 290, D, 3) +
    text(580, 320, "time", D, 16),
  "delta-time":
    [
      [90, 6, B],
      [220, 3, O],
    ]
      .map(
        ([y, n, c]) =>
          range(n + 1, (i) => dot(120 + (i * 400) / n, y, c, 12)) +
          line(120, y, 520, y, c, 2) +
          text(
            320,
            y + 46,
            n === 6
              ? "60 frames per second: small steps"
              : "30 frames per second: double steps",
            D,
            18,
          ),
      )
      .join("") +
    text(320, 326, "after one second, both are at the same place", G, 18),
  "center-of-mass":
    path("M170 250 L230 120 L410 120 L470 250 Z", B, 4, B, 0.15) +
    dot(320, 206, G, 13) +
    arrow(320, 222, 320, 306, O, 5) +
    line(130, 254, 510, 254) +
    text(320, 96, "balanced here", G, 18),
  // Animation
  "in-between":
    [0, 1, 2, 3, 4]
      .map((i) => {
        const a = (-70 + i * 35) * (Math.PI / 180);
        const x = 100 + i * 110;
        const c = i % 4 ? D : G;
        return (
          dot(x, 190, c, 9) +
          line(x, 190, x + 60 * Math.cos(a), 190 + 60 * Math.sin(a), c, 8)
        );
      })
      .join("") +
    text(110, 300, "key", G) +
    text(545, 300, "key", G) +
    text(325, 300, "in-betweens", D),
  "squash-and-stretch":
    path("M120 90 V270 M320 60 V270 M520 90 V270", "#26313C", 2) +
    `<ellipse cx="130" cy="130" rx="34" ry="54" fill="${B}"/><ellipse cx="320" cy="252" rx="66" ry="28" fill="${G}"/><circle cx="510" cy="130" r="43" fill="${B}"/>` +
    line(60, 284, 580, 284) +
    text(130, 330, "falls", D) +
    text(320, 330, "lands", G) +
    text(510, 330, "rests in the air", D),
  "sprite-sheet":
    range(
      6,
      (i) =>
        box(50 + i * 92, 120, 84, 100, "", i === 2 ? G : D, 0.1) +
        dot(
          92 + i * 92,
          180 - 34 * Math.sin((i / 5) * Math.PI),
          i === 2 ? G : B,
          17,
        ),
    ) + text(320, 276, "one picture, six frames", D),
  "inverse-kinematics":
    dot(180, 90, B, 12) +
    line(180, 90, 330, 130, B, 10) +
    dot(330, 130, B, 11) +
    line(330, 130, 430, 240, B, 10) +
    dot(430, 240, G, 16) +
    ring(430, 240, 30, G, 3, "6 6") +
    text(150, 70, "shoulder", D, 18) +
    text(352, 112, "found by itself", T, 18, "start") +
    text(480, 247, "target", G, 20, "start"),
  // Modeling
  vertex:
    path("M180 250 L320 80 L470 230 Z", B, 5, B, 0.12) +
    dot(180, 250, G, 13) +
    dot(320, 80, G, 13) +
    dot(470, 230, G, 13) +
    text(320, 50, "vertex", G) +
    text(212, 156, "edge", B) +
    text(324, 204, "face", T),
  quad:
    path("M100 110 h150 v150 h-150 Z", G, 5, G, 0.12) +
    arrow(290, 185, 350, 185, D, 3) +
    path("M390 110 h150 v150 h-150 Z M390 260 L540 110", B, 5, B, 0.12) +
    text(175, 306, "one quad", G) +
    text(465, 306, "two triangles", B),
  normal:
    path("M120 230 L320 280 L520 230 L320 180 Z", B, 4, B, 0.18) +
    arrow(320, 230, 320, 80, G, 6) +
    text(344, 96, "normal", G, 22, "start"),
  bevel:
    path("M100 260 V110 H250", B, 7) +
    path("M390 260 V150 L430 110 H540", B, 7) +
    line(390, 150, 430, 110, G, 9) +
    text(175, 316, "sharp", D) +
    text(465, 316, "bevel", G),
  // Textures
  tiling: range(12, (i) => {
    const x = 160 + (i % 4) * 80,
      y = 60 + Math.floor(i / 4) * 80;
    return (
      path(`M${x} ${y + 40} q20 -36 40 0 t40 0`, i ? B : G, 5) +
      `<rect x="${x}" y="${y}" width="80" height="80" fill="none" stroke="${i ? "#26313C" : G}" stroke-width="${i ? 1.5 : 4}"/>`
    );
  }),
  "pixel-art": [
    "..XXXX..",
    ".XXXXXX.",
    "XXOXXOXX",
    "XXXXXXXX",
    "XOXXXXOX",
    "XXOOOOXX",
    ".XXXXXX.",
    "..XXXX..",
  ]
    .flatMap((row, y) =>
      [...row].map((c, x) =>
        c === "."
          ? ""
          : `<rect x="${200 + x * 30}" y="${60 + y * 30}" width="29" height="29" fill="${c === "X" ? G : "#0E1A24"}"/>`,
      ),
    )
    .join(""),
  dithering:
    range(24 * 8, (i) => {
      const x = i % 24,
        y = Math.floor(i / 24);
      const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][
        (y % 4) * 4 + (x % 4)
      ];
      return `<rect x="${80 + x * 20}" y="${100 + y * 20}" width="20" height="20" fill="${m / 16 < x / 23 ? O : "#7A2E3A"}"/>`;
    }) + text(320, 72, "only two colors", T),
  aliasing:
    range(
      10,
      (i) =>
        `<rect x="${90 + i * 20}" y="${270 - i * 20}" width="20" height="20" fill="${O}"/>`,
    ) +
    range(
      10,
      (i) =>
        `<rect x="${350 + i * 20}" y="${270 - i * 20}" width="20" height="20" fill="${G}"/>` +
        (i < 9
          ? `<rect x="${370 + i * 20}" y="${270 - i * 20}" width="20" height="20" fill="${G}" fill-opacity=".4"/><rect x="${350 + i * 20}" y="${250 - i * 20}" width="20" height="20" fill="${G}" fill-opacity=".4"/>`
          : ""),
    ) +
    text(190, 326, "aliasing", O) +
    text(450, 326, "smoothed", G),
  // Mechanics
  parallax:
    path(
      "M60 200 L170 90 L260 180 L360 70 L470 190 L580 110 V290 H60 Z",
      D,
      2,
      D,
      0.35,
    ) +
    path(
      "M60 250 Q150 190 260 240 T460 230 T580 240 V290 H60 Z",
      B,
      2,
      B,
      0.4,
    ) +
    `<rect x="60" y="270" width="520" height="30" fill="${G}" fill-opacity=".7"/>` +
    arrow(500, 60, 470, 60, D, 4) +
    arrow(520, 210, 450, 210, B, 4) +
    arrow(560, 330, 400, 330, G, 5),
  "skill-tree":
    [
      [320, 60],
      [200, 160],
      [440, 160],
      [140, 270],
      [260, 270],
      [440, 270],
    ]
      .map(([x, y], i, all) =>
        i
          ? line(
              ...all[[0, 0, 0, 1, 1, 2][i]],
              x,
              y,
              i < 3 && i !== 2 ? G : D,
              4,
            )
          : "",
      )
      .join("") +
    [
      [320, 60],
      [200, 160],
      [440, 160],
      [140, 270],
      [260, 270],
      [440, 270],
    ]
      .map(
        ([x, y], i) =>
          `<circle cx="${x}" cy="${y}" r="26" fill="${i < 2 ? G : "#18212A"}" stroke="${i < 2 ? G : D}" stroke-width="4"/>`,
      )
      .join("") +
    text(540, 66, "learned", G, 18),
  "loot-table": [
    ["gold", 70, B],
    ["potion", 25, O],
    ["sword", 5, G],
  ].reduce(
    ([s, x], [n, w, c]) => [
      s +
        `<rect x="${x}" y="130" width="${w * 5 - 4}" height="70" rx="6" fill="${c}"/>` +
        text(x + w * 2.5, n === "sword" ? 240 : 236, n, c, 18) +
        text(x + w * 2.5, 112, w, T, 18),
      x + w * 5,
    ],
    ["", 70],
  )[0],
  "active-frames":
    range(
      20,
      (i) =>
        `<rect x="${60 + i * 26}" y="140" width="23" height="60" rx="4" fill="${i < 5 ? B : i < 8 ? G : D}"/>`,
    ) +
    text(124, 240, "startup", B, 18) +
    text(228, 116, "active", G, 18) +
    text(424, 240, "recovery", D, 18),
  "coyote-time":
    path("M60 240 H300 V320", B, 6) +
    face(200, 210, D) +
    face(340, 210, G) +
    path("M352 160 C400 60 470 60 520 130", G, 4) +
    line(300, 240, 380, 240, G, 4, "6 8") +
    text(400, 276, "still allowed", G, 18),
  "dead-zone":
    ring(320, 180, 120, B, 4) +
    `<circle cx="320" cy="180" r="36" fill="${O}" fill-opacity=".25" stroke="${O}" stroke-width="3"/>` +
    dot(334, 190, O) +
    dot(398, 116, G, 11) +
    text(320, 246, "ignored", O, 18) +
    text(424, 106, "counts", G, 18, "start"),
  "visual-hierarchy":
    `<rect x="170" y="50" width="300" height="64" rx="8" fill="${G}"/><rect x="170" y="140" width="220" height="34" rx="6" fill="${B}"/>` +
    range(
      4,
      (i) =>
        `<rect x="170" y="${204 + i * 30}" width="${300 - i * 34}" height="12" rx="6" fill="${D}"/>`,
    ) +
    text(140, 92, "1", G, 26) +
    text(140, 166, "2", B, 22) +
    text(140, 256, "3", D, 18),
  balancing:
    path("M320 300 L290 340 H350 Z", D, 4) +
    line(120, 262, 520, 262, T, 8) +
    line(320, 262, 320, 300, D, 6) +
    box(130, 176, 130, 80, "risk", "#FF6B6B") +
    box(380, 176, 130, 80, "reward", G) +
    text(320, 110, "both are worth it", T, 22) +
    arrow(195, 130, 195, 168, D, 3) +
    arrow(445, 130, 445, 168, D, 3),
  telegraph:
    arrow(60, 250, 590, 250, D, 3) +
    text(586, 278, "time", D, 16, "end") +
    box(90, 150, 90, 70, "sees", B) +
    box(200, 150, 190, 70, "! sign", O) +
    box(410, 150, 110, 70, "jumps", "#FF6B6B") +
    line(200, 236, 390, 236, O, 6) +
    text(295, 282, "0.5 s to get away", O, 20) +
    text(320, 104, "first tell it, then do it", T, 22),
  pacing:
    axes(80, 300, 490, 240, "time", "tension") +
    path(
      "M80 270 C120 270 130 190 165 190 C200 190 200 262 235 262 C275 262 285 150 325 150 C365 150 365 250 400 250 C445 250 455 90 500 90 C530 90 535 180 560 200",
      O,
      6,
    ) +
    dot(235, 262, B) +
    dot(400, 250, B) +
    text(238, 288, "breathe", B, 18) +
    text(404, 278, "breathe", B, 18) +
    text(500, 72, "finale", O, 18),
  "level-design":
    line(40, 280, 190, 280, T, 6) +
    line(230, 280, 330, 280, T, 6) +
    line(370, 250, 460, 250, T, 6) +
    line(500, 210, 600, 210, T, 6) +
    path("M100 272 Q210 150 270 272", D, 3) +
    path("M300 272 Q360 170 410 242", D, 3) +
    path("M440 242 Q490 130 545 202", D, 3) +
    text(100, 316, "show", B) +
    text(280, 316, "repeat", B) +
    text(415, 316, "change", O) +
    text(550, 316, "finish", G) +
    path("M560 210 V130 L590 142 L560 154", G, 4) +
    dot(100, 262, G, 10),
  "vertex-shader":
    text(170, 60, "4 corners", D) +
    path("M90 100H250V270H90z", B, 4) +
    [
      [90, 100],
      [250, 100],
      [90, 270],
      [250, 270],
    ]
      .map(([x, y]) => dot(x, y, B, 9))
      .join("") +
    arrow(290, 185, 350, 185, D) +
    text(480, 60, "moved", G) +
    path("M450 100H610L550 270H390z", G, 4) +
    [
      [450, 100],
      [610, 100],
      [390, 270],
      [550, 270],
    ]
      .map(([x, y]) => dot(x, y, G, 9))
      .join("") +
    text(480, 320, "the picture follows", D),
  "visual-effect":
    text(320, 56, "one hit", D) +
    box(60, 90, 90, 50, "flash", O) +
    box(150, 150, 170, 50, "wave, sparks", G) +
    box(320, 210, 250, 50, "smoke", B) +
    arrow(60, 296, 580, 296, D, 3) +
    text(566, 330, "time", D),
  "boss-fight":
    text(170, 74, "phase 1", D) +
    text(450, 74, "phase 2", D) +
    [
      [60, 70, 60, "warn", O],
      [130, 30, 60, "", D],
      [160, 100, 60, "strike!", G],
      [330, 50, 60, "", O],
      [380, 30, 60, "", D],
      [410, 50, 60, "", G],
      [460, 40, 60, "", O],
      [500, 30, 60, "", D],
      [530, 50, 60, "", G],
    ]
      .map(([x, w, h, word, color]) => box(x, 120, w, h, word, color))
      .join("") +
    line(300, 60, 300, 210, D, 3) +
    box(60, 240, 520, 34, "health", B),
  "user-experience":
    line(60, 230, 580, 230, D, 3) +
    [
      [110, "try", B],
      [250, "think", B],
      [390, "help?", O],
      [530, "aha!", G],
    ]
      .map(
        ([x, word, color], i) =>
          dot(x, 230, color, 12) +
          text(x, 272, word, color) +
          (i < 3 ? arrow(x + 24, 230, x + 116, 230, D, 3) : ""),
      )
      .join("") +
    box(318, 96, 144, 62, "small hint", O) +
    arrow(390, 162, 390, 208, O, 3),
  seed:
    box(40, 140, 100, 70, "7", G) +
    arrow(148, 175, 206, 175) +
    ["5", "2", "6", "1", "3"]
      .map((number, i) => box(214 + i * 76, 145, 64, 60, number, B))
      .join("") +
    text(90, 118, "seed", G) +
    text(398, 118, "always the same numbers", B) +
    text(398, 250, "size, place, loot, monsters", D, 18),
  inventory:
    [
      ["wood", "10", G],
      ["wood", "3", G],
      ["apple", "3", O],
      ["", "", D],
      ["", "", D],
      ["", "", D],
    ]
      .map(([name, count, color], i) => {
        const [x, y] = [150 + (i % 3) * 116, 84 + Math.floor(i / 3) * 116];
        return (
          box(x, y, 104, 104, "", color, count ? 0.14 : 0.04) +
          text(x + 52, y + 48, name, color) +
          text(x + 92, y + 92, count, T, 22, "end")
        );
      })
      .join("") +
    text(320, 52, "one stack holds 10", B) +
    text(320, 344, "empty slots", D, 18),
  crafting:
    box(50, 70, 150, 64, "2 wood", B) +
    box(50, 220, 150, 64, "1 stone", B) +
    arrow(208, 102, 286, 158, D) +
    arrow(208, 252, 286, 196, D) +
    box(292, 142, 120, 70, "recipe", O) +
    arrow(420, 177, 484, 177) +
    box(492, 145, 100, 64, "axe", G) +
    text(352, 252, "enough?", O, 18),
  "save-system":
    box(40, 60, 150, 60, "bag", B) +
    box(40, 150, 150, 60, "chest", B) +
    box(40, 240, 150, 60, "world", B) +
    arrow(200, 90, 268, 160, D) +
    arrow(200, 180, 268, 180, D) +
    arrow(200, 270, 268, 200, D) +
    box(276, 130, 124, 100, "file", G) +
    arrow(408, 180, 476, 180) +
    box(484, 140, 126, 80, "next start", O) +
    text(234, 60, "save", D, 18) +
    text(442, 158, "read", D, 18),
  "core-loop":
    [
      ["act", 320, 62, G],
      ["result", 500, 180, B],
      ["reward", 320, 298, O],
      ["choice", 140, 180, B],
    ]
      .map(([n, x, y, c]) => box(x - 65, y - 30, 130, 60, n, c))
      .join("") +
    path("M390 62 Q494 68 498 134", D, 4) +
    arrow(498, 130, 499, 146, D, 4) +
    path("M498 214 Q492 292 404 298", D, 4) +
    arrow(406, 298, 390, 298, D, 4) +
    path("M250 298 Q146 292 142 226", D, 4) +
    arrow(142, 230, 141, 214, D, 4) +
    path("M142 146 Q148 68 236 62", D, 4) +
    arrow(234, 62, 250, 62, D, 4) +
    text(320, 186, "again", T, 24),
  "difficulty-curve":
    axes(80, 300, 490, 240, "time", "difficulty") +
    path(
      "M80 280 C130 280 140 230 180 230 C200 230 205 255 230 255 C290 250 290 170 335 170 C360 170 365 205 390 205 C450 200 460 95 540 92",
      G,
      6,
    ) +
    dot(230, 255, B) +
    dot(390, 205, B) +
    text(236, 284, "rest", B, 18) +
    text(396, 236, "rest", B, 18) +
    text(306, 148, "test", O, 18) +
    text(500, 76, "finale", O, 18) +
    text(124, 226, "teach", T, 18),
  // Artificial intelligence
  pathfinding:
    grid(120, 40, 10, 7, 40) +
    [
      [4, 1],
      [4, 2],
      [4, 3],
      [4, 4],
      [5, 4],
      [6, 4],
    ]
      .map(([x, y]) => box(122 + x * 40, 42 + y * 40, 36, 36, "", D, 0.8))
      .join("") +
    path("M180 180 V260 H420 V180", G, 6) +
    dot(180, 180, B, 13) +
    dot(420, 180, O, 13),
  "decision-tree":
    box(230, 36, 180, 56, "health low?", G) +
    box(80, 150, 190, 56, "potion there?", G) +
    box(400, 150, 160, 56, "attack", B) +
    box(50, 270, 120, 54, "drink", B) +
    box(200, 270, 120, 54, "run", B) +
    [
      [290, 92, 180, 148, "yes"],
      [350, 92, 480, 148, "no"],
      [150, 206, 110, 268, "yes"],
      [200, 206, 258, 268, "no"],
    ]
      .map(
        ([x, y, u, v, n]) =>
          arrow(x, y, u, v, D, 3) +
          text(
            (x + u) / 2 + (n === "yes" ? -28 : 28),
            (y + v) / 2 + 4,
            n,
            D,
            16,
          ),
      )
      .join(""),
  patrol:
    [
      [150, 90],
      [480, 90],
      [480, 270],
      [150, 270],
    ]
      .map(([x, y], i, a) => arrow(...[x, y], ...a[(i + 1) % 4], D, 3, "8 8"))
      .join("") +
    [
      [150, 90],
      [480, 90],
      [480, 270],
      [150, 270],
    ]
      .map(([x, y]) => dot(x, y, G, 14))
      .join("") +
    face(310, 96, B),
  flocking: range(16, (i) => {
    const x = 170 + (i % 4) * 82 + chance(i) * 40,
      y = 70 + Math.floor(i / 4) * 62 + chance(i + 40) * 26;
    return arrow(x, y, x + 36, y - 12 + chance(i + 9) * 8, i % 5 ? B : G, 4);
  }),
  "line-of-sight":
    face(120, 210, B) +
    face(520, 120, G) +
    face(520, 280, O) +
    `<rect x="330" y="216" width="30" height="110" fill="${D}"/>` +
    arrow(142, 180, 494, 104, G, 4) +
    line(142, 188, 330, 232, O, 4, "8 8") +
    text(400, 90, "seen", G, 18) +
    text(430, 322, "hidden", O, 18),
  "steering-behavior":
    dot(140, 250, B, 14) +
    arrow(140, 250, 260, 190, D, 4) +
    arrow(140, 250, 180, 130, O, 4) +
    arrow(140, 250, 300, 80, G, 6) +
    dot(470, 90, G, 12) +
    ring(330, 230, 44, O, 4) +
    text(500, 97, "goal", G, 20, "start") +
    text(330, 306, "rock", O),
  "fog-of-war":
    grid(120, 40, 10, 7, 40) +
    range(70, (i) => {
      const x = i % 10,
        y = Math.floor(i / 10),
        d = Math.hypot(x - 3, y - 3);
      return `<rect x="${121 + x * 40}" y="${41 + y * 40}" width="38" height="38" fill="${d < 2.3 ? G : d < 4.2 ? D : "#05090D"}" fill-opacity="${d < 2.3 ? 0.35 : d < 4.2 ? 0.5 : 1}"/>`;
    }) +
    dot(260, 180, G, 12),
  // Multiplayer
  lobby:
    box(40, 60, 250, 240, "", B) +
    text(165, 96, "lobby", B) +
    [
      ["Ana", 140, true],
      ["Omar", 190, true],
      ["Lin", 240, false],
    ]
      .map(
        ([name, y, done]) =>
          dot(76, y - 6, done ? G : D, 11) +
          text(104, y, name, T, 20, "start") +
          text(262, y, done ? "ready" : "waits", done ? G : D, 16, "end"),
      )
      .join("") +
    arrow(300, 180, 392, 180, D, 4) +
    text(346, 160, "all ready", O, 16) +
    box(400, 120, 200, 120, "game", G),
  "client-server-model":
    box(250, 40, 140, 70, "server", G) +
    ["player 1", "player 2", "player 3"]
      .map(
        (n, i) =>
          box(60 + i * 195, 230, 130, 60, n, B) +
          arrow(125 + i * 195, 226, 290 + i * 30, 116, D, 3),
      )
      .join(""),
  "peer-to-peer":
    [
      [320, 60],
      [140, 270],
      [500, 270],
    ]
      .map(([x, y], i, a) => line(x, y, ...a[(i + 1) % 3], G, 4))
      .join("") +
    [
      [320, 60],
      [140, 270],
      [500, 270],
    ]
      .map(
        ([x, y], i) =>
          `<rect x="${x - 65}" y="${y - 28}" width="130" height="56" rx="8" fill="#18212A" stroke="${B}" stroke-width="3"/>` +
          text(x, y + 7, "player " + (i + 1)),
      )
      .join(""),
  ping:
    text(110, 90, "you", B) +
    text(530, 90, "server", G) +
    line(110, 110, 110, 320) +
    line(530, 110, 530, 320) +
    arrow(116, 130, 524, 200, B) +
    arrow(524, 210, 116, 290, G) +
    text(320, 134, "16 ms", D) +
    text(320, 298, "16 ms", D) +
    text(320, 336, "ping: 32 ms", T),
  "packet-loss":
    text(110, 90, "you", B) +
    text(530, 90, "server", G) +
    line(110, 110, 110, 320) +
    line(530, 110, 530, 320) +
    arrow(116, 140, 524, 140, B) +
    line(116, 200, 300, 200, O, 4) +
    path("M290 186 l28 28 m0 -28 l-28 28", O, 5) +
    arrow(116, 260, 524, 260, B),
  "client-side-prediction":
    text(110, 60, "you", B) +
    text(530, 60, "server", G) +
    line(110, 80, 110, 320) +
    line(530, 80, 530, 320) +
    dot(110, 110, G, 12) +
    text(134, 106, "press and move at once", G, 18, "start") +
    arrow(116, 124, 524, 190, D, 3) +
    arrow(524, 210, 116, 280, D, 3) +
    text(134, 310, "the answer only corrects you", T, 18, "start"),
  // Optimization
  "frustum-culling":
    path("M120 180 L560 40 V320 Z", G, 3, G, 0.12) +
    dot(120, 180, T, 12) +
    [
      [330, 180],
      [440, 120],
      [470, 240],
    ]
      .map(([x, y]) => box(x - 22, y - 22, 44, 44, "", G, 0.6))
      .join("") +
    [
      [190, 70],
      [230, 310],
      [330, 50],
      [400, 330],
    ]
      .map(([x, y]) => box(x - 20, y - 20, 40, 40, "", D))
      .join(""),
  overdraw:
    range(
      4,
      (i) =>
        `<circle cx="${230 + i * 60}" cy="180" r="90" fill="${O}" fill-opacity=".3"/>`,
    ) +
    ["1", "2", "3", "2", "1"]
      .map((n, i) =>
        text([170, 215, 320, 425, 470][i], 187, n === "3" ? "3" : n),
      )
      .join(""),
  "spatial-partitioning":
    path(
      "M160 40 H480 V320 H160 Z M320 40 V320 M160 180 H480 M400 40 V180 M320 110 H480 M360 40 V110 M320 75 H400",
      D,
      3,
    ) +
    [
      [338, 58],
      [380, 60],
      [345, 92],
      [388, 98],
      [440, 70],
      [430, 150],
      [220, 100],
      [250, 260],
      [420, 250],
    ]
      .map(([x, y], i) => dot(x, y, i < 4 ? G : B, 7))
      .join(""),
  bottleneck:
    path(
      "M80 80 H270 L310 150 H330 L370 80 H560 M80 290 H270 L310 210 H330 L370 290 H560",
      B,
      6,
    ) +
    range(14, (i) =>
      dot(110 + (i % 5) * 34, 120 + Math.floor(i / 5) * 60, G, 9),
    ) +
    dot(320, 180, G, 9) +
    dot(430, 180, G, 9) +
    dot(520, 180, G, 9),
  "backface-culling":
    path("M320 70 L440 130 V250 L320 310 L200 250 V130 Z", D, 3, D, 0.15) +
    path("M200 130 L320 190 L440 130 M320 190 V310", G, 5) +
    path("M200 250 L320 190 L440 250", D, 2) +
    text(520, 200, "front", G) +
    text(110, 90, "back: not drawn", D, 17),
  // Audio
  envelope:
    axes(90, 290, 500, 240, "time", "loudness") +
    path("M90 290 L170 90 L250 160 L420 160 L540 290", G, 6) +
    ["attack", "decay", "sustain", "release"]
      .map((n, i) =>
        text(
          [124, 236, 335, 512][i],
          [336, 336, 140, 336][i] === 336 ? 336 : 140,
          n,
          i ? T : G,
          17,
        ),
      )
      .join(""),
  clipping:
    line(60, 100, 580, 100, O, 2, "6 8") +
    line(60, 260, 580, 260, O, 2, "6 8") +
    plot(60, 180, 520, 130, (t) => Math.sin(t * 6 * Math.PI), D, 160, 2) +
    plot(
      60,
      180,
      520,
      80,
      (t) => Math.max(-1, Math.min(1, 1.62 * Math.sin(t * 6 * Math.PI))),
      G,
      200,
    ) +
    text(580, 90, "maximum", O, 16, "end"),
  "low-pass-filter":
    axes(90, 280, 500, 230, "frequency", "level") +
    plot(90, 280, 460, 160, (t) => 1 / (1 + (t / 0.45) ** 8), G, 120, 6) +
    text(190, 210, "low: kept", G, 18) +
    text(480, 210, "high: gone", D, 18),
  "high-pass-filter":
    axes(90, 280, 500, 230, "frequency", "level") +
    plot(90, 280, 460, 160, (t) => 1 - 1 / (1 + (t / 0.3) ** 8), G, 120, 6) +
    text(150, 90, "low: gone", D, 18) +
    text(430, 210, "high: kept", G, 18),
  crossfade:
    axes(90, 280, 500, 220, "time", "volume") +
    path("M90 100 H250 L420 280", B, 6) +
    path("M250 280 L420 100 H550", G, 6) +
    text(210, 84, "forest", B) +
    text(500, 84, "cave", G),
  "audio-attenuation":
    ring(320, 180, 50, G, 5) +
    ring(320, 180, 95, G, 3) +
    ring(320, 180, 145, D, 2) +
    dot(320, 180, O, 14) +
    face(388, 200, B, 0.8) +
    face(520, 200, D, 0.8) +
    text(520, 260, "quiet", D, 18) +
    text(402, 252, "loud", G, 18),
  panning:
    face(320, 180, B, 1.3) +
    arrow(180, 150, 260, 150, D, 3) +
    arrow(460, 150, 380, 150, G, 7) +
    text(130, 158, "20 %", D, 22) +
    text(520, 158, "80 %", G, 26) +
    text(320, 290, "the bird is on the right"),
  "sample-rate":
    axes(70, 180, 530, 120) +
    plot(70, 180, 500, 90, (t) => Math.sin(t * 3 * Math.PI), D, 120, 3) +
    range(21, (i) => {
      const y = 180 - 90 * Math.sin((i / 20) * 3 * Math.PI);
      return (
        line(70 + i * 25, 180, 70 + i * 25, y, G, 2) + dot(70 + i * 25, y, G, 6)
      );
    }),
  // Cinematics
  "rule-of-thirds":
    box(110, 45, 420, 270, "", D, 0.05) +
    line(250, 45, 250, 315, T, 1.5) +
    line(390, 45, 390, 315, T, 1.5) +
    line(110, 135, 530, 135, T, 1.5) +
    line(110, 225, 530, 225, T, 1.5) +
    path("M112 235 Q300 205 528 235 V312 H112 Z", G, 0, G, 0.3) +
    line(390, 225, 390, 160, O, 10) +
    dot(390, 140, G, 38) +
    dot(250, 90, O, 16),
  "180-degree-rule":
    face(240, 130, B) +
    face(400, 130, O) +
    line(90, 130, 212, 130, D, 3, "8 8") +
    line(428, 130, 550, 130, D, 3, "8 8") +
    path("M170 190 A150 130 0 0 0 470 190", G, 4) +
    [
      [180, 230],
      [320, 316],
      [460, 230],
    ]
      .map(([x, y]) => box(x - 24, y - 16, 48, 32, "", G, 0.7))
      .join("") +
    box(296, 24, 48, 32, "", D) +
    text(410, 48, "not from here", D, 17, "start"),
  "aspect-ratio":
    box(80, 150, 200, 150, "4:3", D) +
    box(320, 60, 256, 144, "16:9", G) +
    box(320, 232, 280, 70, "21:9 … 4:1", B),
  "depth-of-field":
    [
      [150, 0.25],
      [320, 1],
      [490, 0.25],
    ]
      .map(([x, o]) =>
        o === 1
          ? face(x, 190, G, 1.6)
          : `<g opacity="${o}">` +
            range(5, (i) => face(x - 12 + i * 6, 190, B, 1.2)) +
            "</g>",
      )
      .join("") +
    text(320, 300, "sharp", G) +
    text(150, 300, "soft", D) +
    text(490, 300, "soft", D),
  "field-of-view": [
    [120, 24, D, "35°"],
    [400, 48, G, "85°"],
  ]
    .map(([x, a, c, n]) => {
      const k = (a * Math.PI) / 180;
      const h = 190;
      return (
        path(
          `M${x} 300 L${r(x - h * Math.sin(k))} ${r(300 - h * Math.cos(k))} H${r(x + h * Math.sin(k))} Z`,
          c,
          4,
          c,
          0.15,
        ) +
        dot(x, 300, T, 9) +
        text(x, 90, n, c, 26)
      );
    })
    .join(""),
  projection:
    text(170, 50, "perspective", G) +
    text(470, 50, "orthographic", B) +
    path("M90 290 L150 110 H190 L250 290", G, 4) +
    range(4, (i) =>
      line(90 + i * 20, 290 - i * 60, 250 - i * 20, 290 - i * 60, G, 3),
    ) +
    path("M400 290 V110 H540 V290", B, 4) +
    range(4, (i) => line(400, 290 - i * 60, 540, 290 - i * 60, B, 3)),
  "isometric-view": range(16, (i) => {
    const x = i % 4,
      y = Math.floor(i / 4);
    const u = 320 + (x - y) * 60,
      v = 90 + (x + y) * 30;
    return path(
      `M${u} ${v} l60 30 l-60 30 l-60 -30 Z`,
      i === 5 ? G : D,
      3,
      i === 5 ? G : B,
      i === 5 ? 0.6 : 0.12,
    );
  }),
  storyboard: range(
    6,
    (i) =>
      box(
        60 + (i % 3) * 180,
        40 + Math.floor(i / 3) * 145,
        160,
        100,
        "",
        D,
        0.1,
      ) +
      (i === 0
        ? path("M70 130 L130 70 L170 120 L200 90 L212 130", B, 3)
        : i === 1
          ? face(320, 110, G)
          : i === 2
            ? face(470, 110, G) + face(530, 110, O)
            : i === 3
              ? dot(140, 236, O, 34)
              : i === 4
                ? arrow(270, 236, 370, 236)
                : face(480, 250, G, 1.6)),
  ),
  "particle-lifetime":
    path("M90 300 h60", D, 8) +
    range(9, (i) =>
      dot(130 + i * 50, 290 - i * 26, i < 4 ? O : G, 20 - i * 1.6).replace(
        "/>",
        ` fill-opacity="${r(1 - i * 0.1)}"/>`,
      ),
    ) +
    text(180, 332, "born", O, 18) +
    text(560, 120, "gone", D, 18),
  // Diagrams for the chapters of the courses
  "export-template":
    box(40, 60, 170, 90, "your game", G) +
    text(125, 190, "scenes, scripts, pictures", D, 15) +
    ["Windows", "Linux", "Android"]
      .map(
        (n, i) =>
          box(290, 40 + i * 100, 130, 64, n, B) +
          arrow(216, 105, 282, 72 + i * 100, D, 3) +
          arrow(426, 72 + i * 100, 486, 72 + i * 100, G, 3) +
          box(
            494,
            46 + i * 100,
            110,
            52,
            ["game.exe", "game", "game.apk"][i],
            O,
          ),
      )
      .join("") +
    text(355, 26, "templates", B, 16) +
    text(549, 26, "for players", O, 16),
  script:
    box(60, 130, 150, 90, "index.html", G) +
    ["player.js", "star.js", "game.js"]
      .map(
        (n, i) =>
          box(400, 40 + i * 100, 160, 64, n, B) +
          arrow(216, 175, 392, 72 + i * 100, D, 3) +
          text(300, 86 + i * 78, i + 1, G, 18),
      )
      .join(""),
  breakpoint:
    range(
      5,
      (i) =>
        `<rect x="150" y="${70 + i * 48}" width="${[260, 330, 300, 220, 280][i]}" height="22" rx="6" fill="${i === 2 ? G : D}" fill-opacity="${i > 2 ? 0.35 : 1}"/>` +
        text(112, 88 + i * 48, i + 1, D, 18),
    ) +
    dot(76, 177, "#FF6B6B", 12) +
    text(500, 184, "stops here", G, 18) +
    text(320, 332, "before this line runs", T, 18),
  "light-attenuation":
    range(
      5,
      (i) =>
        `<circle cx="150" cy="180" r="${130 - i * 26}" fill="${O}" fill-opacity="${r(0.08 + i * 0.05)}"/>`,
    ) +
    dot(150, 180, T, 9) +
    axes(330, 280, 270, 210, "distance", "light") +
    path("M330 90 C350 220 420 265 540 278", G, 6) +
    line(540, 100, 540, 280, D, 2, "6 8") +
    text(540, 90, "range", D, 16),
  blending: [
    ["Mix", "#A9782F", 170],
    ["Add", "#FFF0C2", 470],
  ]
    .map(
      ([n, c, x]) =>
        `<circle cx="${x - 36}" cy="170" r="72" fill="${n === "Add" ? "#C98A2B" : O}"/><circle cx="${x + 36}" cy="170" r="72" fill="${n === "Add" ? "#3F78B5" : B}"/>` +
        path(
          `M${x} 107.6 A72 72 0 0 1 ${x} 232.4 A72 72 0 0 1 ${x} 107.6 Z`,
          c,
          0,
          n === "Add" ? c : "#B5B4A9",
          1,
        ) +
        text(x, 300, n, n === "Add" ? G : D),
    )
    .join(""),
  "shadow-cascade":
    dot(70, 180, T, 9) +
    [
      [160, G, "sharp"],
      [310, B, ""],
      [570, D, "rough"],
    ]
      .map(([x, c, n], i) => {
        const p = [70, 160, 310][i];
        const h = (v) => (v - 70) * 0.27;
        return (
          path(
            `M${p} ${180 - h(p)} L${x} ${r(180 - h(x))} V${r(180 + h(x))} L${p} ${180 + h(p)} Z`,
            c,
            3,
            c,
            0.2,
          ) + text((p + x) / 2 + (i ? 0 : 6), 344, n, c, 18)
        );
      })
      .join("") +
    text(70, 220, "camera", D, 16),
  timeline:
    line(80, 280, 580, 280, D, 3) +
    [
      ["voice", 90, 210, B, 60],
      ["text", 90, 228, G, 120],
      ["voice", 330, 180, B, 60],
      ["text", 330, 200, G, 120],
    ]
      .map(([n, x, w, c, y]) => box(x, y, w, 44, n, c))
      .join("") +
    arrow(260, 200, 260, 276, O, 3) +
    text(260, 316, "now", O, 18) +
    text(580, 310, "time", D, 16),
  seam:
    [
      [1, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [3, 1],
      [1, 2],
    ]
      .map(([x, y]) =>
        box(330 + x * 66, 70 + y * 66, 66, 66, "", y === 1 && x === 1 ? G : B),
      )
      .join("") +
    path(
      "M80 150 L160 110 L240 150 V240 L160 280 L80 240 Z M80 150 L160 190 L240 150 M160 190 V280",
      B,
      4,
      B,
      0.15,
    ) +
    path("M160 190 L240 150 V240", G, 6) +
    arrow(262, 196, 316, 196, D, 3),
  "draw-call": [
    ["6 materials", 6, 80],
    ["1 material", 1, 370],
  ]
    .map(
      ([n, c, x]) =>
        range(
          6,
          (i) =>
            `<rect x="${x + (i % 3) * 64}" y="${70 + Math.floor(i / 3) * 64}" width="54" height="54" rx="6" fill="${c === 1 ? G : [G, B, O, D, T, "#FF6B6B"][i]}"/>`,
        ) +
        text(x + 92, 236, n) +
        text(
          x + 92,
          280,
          c + (c > 1 ? " orders" : " order"),
          c > 1 ? O : G,
          24,
        ),
    )
    .join(""),
  "global-illumination":
    line(90, 70, 90, 300, "#FF6B6B", 12) +
    line(90, 300, 560, 300, T, 8) +
    dot(330, 60, O, 18) +
    arrow(316, 78, 104, 190, O, 4) +
    arrow(104, 196, 330, 292, "#FF6B6B", 4, "10 8") +
    box(330, 230, 80, 66, "", "#FF6B6B", 0.35) +
    text(470, 190, "red light", "#FF6B6B", 18) +
    text(470, 214, "from the wall", "#FF6B6B", 18),
  "level-streaming":
    ring(260, 180, 90, G, 4) +
    ring(260, 180, 145, O, 4, "10 8") +
    dot(260, 180, T, 10) +
    text(440, 150, "load: 20 m", G, 20, "start") +
    text(440, 220, "remove: 30 m", O, 20, "start") +
    arrow(300, 206, 400, 250, D, 3) +
    arrow(400, 262, 300, 218, D, 3),
  "tone-mapping":
    axes(110, 290, 460, 240, "light in the scene", "screen") +
    line(110, 110, 560, 110, D, 2, "6 8") +
    text(560, 98, "white", D, 16, "end") +
    path("M110 290 L200 110 H540", O, 4) +
    path("M110 290 C190 150 300 122 540 114", G, 6) +
    text(250, 86, "cut off", O, 18) +
    text(400, 168, "keeps details", G, 18),
  // Publishing
  roadmap:
    line(80, 180, 560, 180, D, 5) +
    [
      ["prototype", 100],
      ["alpha", 240],
      ["beta", 380],
      ["release", 530],
    ]
      .map(
        ([n, x], i) =>
          dot(x, 180, i < 1 ? G : B, 14) +
          text(x, i % 2 ? 236 : 140, n, i < 1 ? G : T, 18),
      )
      .join(""),
  "version-number":
    text(320, 180, "1.4.2", T, 92) +
    text(200, 256, "large", G, 18) +
    text(200, 280, "change", G, 18) +
    text(322, 256, "new", B, 18) +
    text(322, 280, "things", B, 18) +
    text(442, 256, "repair", O, 18),
};

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}`) {
  const out = "public/learning/terms";
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const [id, art] of Object.entries(diagrams))
    writeFileSync(
      `${out}/${id}.svg`,
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="1280" height="720" font-family="Inter, Segoe UI, sans-serif"><rect width="640" height="360" fill="#0E1A24"/>${art}</svg>\n`,
    );
  console.log(`Drew ${Object.keys(diagrams).length} diagrams for the glossary`);
}
