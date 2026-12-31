// The projects of the course Optimization & Performance, at every stage. A meadow with
// thousands of bees gets faster from task to task. It needs no engine, so the ways of
// thinking fit every one. All drawings are made by the code.
export const course = "optimization-performance";

/** Puts new text in the place of old text that is there exactly once. */
const swap = (text, ...changes) => {
  for (const [old, fresh] of changes) {
    if (text.split(old).length !== 2) throw Error(`Not once: ${old}`);
    text = text.replace(old, () => fresh);
  }
  return text;
};

const page = (title, body, scripts) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${title}</title>
    <link rel="stylesheet" href="page.css" />
  </head>
  <body>
${body}
${scripts.map((name) => `    <script src="${name}"></script>`).join("\n")}
  </body>
</html>
`;
const field = `    <canvas id="field" width="640" height="360"></canvas>
    <pre id="panel"></pre>`;
const css = `body {
  margin: 16px;
  background: #20301f;
  color: #f4f1de;
  font: 16px/1.5 system-ui, sans-serif;
}
canvas {
  display: block;
  border-radius: 8px;
}
pre {
  font: 18px/1.5 Consolas, monospace;
}
button {
  font: inherit;
  padding: 4px 14px;
}
.good {
  color: #9fe08a;
}
.bad {
  color: #ff9b85;
}
`;

// ---------- The bees ----------
const bees1 = `// The meadow: flowers, bees and pollen, and what they do in one step.
const WIDE = 640;
const HIGH = 360;
const ROOM = 7; // Bees keep this distance from each other.
const random = Math.random;

const flowers = [];
for (let i = 0; i < 200; i++)
  flowers.push({ x: random() * WIDE, y: random() * HIGH, pollen: 10 });
const bees = [];
for (let i = 0; i < 2000; i++)
  bees.push({
    x: random() * WIDE,
    y: random() * HIGH,
    vx: random() - 0.5,
    vy: random() - 0.5,
    goal: null,
    full: 0, // So many steps until it is hungry again
  });
let sparks = [];
let collected = 0;
let steps = 0;

// Each hungry bee looks for the nearest flower that has pollen.
function think() {
  for (const bee of bees) {
    let best = Infinity;
    for (const flower of flowers) {
      const far = Math.hypot(flower.x - bee.x, flower.y - bee.y);
      if (far < best && flower.pollen > 0 && bee.full === 0) {
        best = far;
        bee.goal = flower;
      }
    }
  }
}

// Bees that are too close push each other away.
function keepApart() {
  for (const a of bees) for (const b of bees) push(a, b);
}
function push(a, b) {
  const x = a.x - b.x;
  const y = a.y - b.y;
  const far = Math.sqrt(x * x + y * y);
  if (a === b || far >= ROOM) return;
  a.vx += x * 0.02;
  a.vy += y * 0.02;
}

function moveBees() {
  for (const bee of bees) {
    if (bee.goal?.pollen === 0) bee.goal = null; // Others were faster.
    if (bee.full > 0) bee.full -= 1;
    else if (bee.goal) {
      const x = bee.goal.x - bee.x;
      const y = bee.goal.y - bee.y;
      const far = Math.sqrt(x * x + y * y);
      if (far < 6) eat(bee);
      else {
        bee.vx += (x / far) * 0.12;
        bee.vy += (y / far) * 0.12;
      }
    }
    bee.vx *= 0.95;
    bee.vy *= 0.95;
    bee.x = Math.min(WIDE, Math.max(0, bee.x + bee.vx));
    bee.y = Math.min(HIGH, Math.max(0, bee.y + bee.vy));
  }
  // Each flower slowly gets new pollen.
  for (const flower of flowers)
    if (flower.pollen < 10 && steps % 12 === 0) flower.pollen += 1;
}
function eat(bee) {
  bee.goal.pollen -= 1;
  bee.goal = null;
  bee.full = 90;
  bee.vx = random() * 6 - 3;
  bee.vy = random() * 6 - 3;
  collected += 1;
  throwPollen(bee.x, bee.y);
}

// Yellow dust that flies up, and falls down again
function throwPollen(x, y) {
  for (let i = 0; i < 4; i++)
    sparks.push({ x, y, vx: Math.cos(i) * 1.2, vy: Math.sin(i) - 1, life: 40 });
}
function moveSparks() {
  sparks = sparks
    .map(({ x, y, vx, vy, life }) => ({
      x: x + vx,
      y: y + vy,
      vx,
      vy: vy + 0.06,
      life: life - 1,
    }))
    .filter((spark) => spark.life > 0);
}

// The ground is lighter where flowers are near.
const SQUARE = 5;
const ground = [];
function makeGround() {
  for (let y = 0; y < HIGH / SQUARE; y++) makeRow(y);
}
function makeRow(y) {
  ground[y] = [];
  for (let x = 0; x < WIDE / SQUARE; x++) {
    let best = Infinity;
    for (const flower of flowers) {
      const far = Math.hypot(flower.x - x * SQUARE, flower.y - y * SQUARE);
      if (far < best && flower.pollen > 0) best = far;
    }
    ground[y][x] = Math.min(5, Math.floor(best / 8));
  }
}
`;
const game1 = `// Each picture: one step of the meadow, and then everything is drawn.
function step() {
  if (steps % 60 === 0) makeGround();
  steps += 1;
  think();
  keepApart();
  moveBees();
  moveSparks();
}

// 60 pictures in a second, also on a faster screen
let due = 0;
function frame(time) {
  requestAnimationFrame(frame);
  if (time < due - 2) return;
  due = Math.max(due, time - 20) + 1000 / 60;
  step();
  draw();
}
requestAnimationFrame(frame);
`;
const draw1 = `// Everything that can be seen
const pen = document.getElementById("field").getContext("2d");
const GREENS = ["#8cc868", "#82bf60", "#78b559", "#6eab52", "#64a14b", "#5a9745"];

function drawGround() {
  for (let y = 0; y < HIGH / SQUARE; y++)
    for (let x = 0; x < WIDE / SQUARE; x++) {
      pen.fillStyle = GREENS[ground[y][x]];
      pen.fillRect(x * SQUARE, y * SQUARE, SQUARE, SQUARE);
    }
}

function drawFlowers() {
  for (const flower of flowers) {
    dot(flower.x, flower.y, 5, "#ffffff");
    dot(flower.x, flower.y, flower.pollen * 0.3, "#f2b632");
  }
}
function dot(x, y, size, color) {
  pen.fillStyle = color;
  pen.beginPath();
  pen.arc(x, y, size, 0, 7);
  pen.fill();
}

function drawBees() {
  for (const bee of bees) drawBee(pen, bee.x, bee.y);
}
// Two wings, a body and two stripes
function drawBee(pen, x, y) {
  pen.fillStyle = "#e4f1f7";
  pen.beginPath();
  pen.ellipse(x - 1, y - 3, 1.5, 3, -0.5, 0, 7);
  pen.ellipse(x + 2, y - 3, 1.5, 3, 0.5, 0, 7);
  pen.fill();
  pen.fillStyle = "#f7c531";
  pen.beginPath();
  pen.ellipse(x, y, 4, 2.6, 0, 0, 7);
  pen.fill();
  pen.fillStyle = "#33261d";
  pen.fillRect(x - 1.6, y - 2.4, 1.2, 4.8);
  pen.fillRect(x + 0.8, y - 2.4, 1.2, 4.8);
}

function drawSparks() {
  pen.fillStyle = "#ffe27a";
  for (const spark of sparks) pen.fillRect(spark.x, spark.y, 1.5, 1.5);
}

function draw() {
  drawGround();
  drawFlowers();
  drawBees();
  drawSparks();
}
`;

// ---------- 1: A frame has a budget ----------
const meter1 = `// How long does the meadow work for one picture?
const panel = document.getElementById("panel");
const BUDGET = 1000 / 60;
let usual = 0;

function note(ms) {
  usual += (ms - usual) * 0.05;
  const part = Math.round((usual / BUDGET) * 100);
  panel.textContent = \`Work: \${usual.toFixed(1)} ms, \${part}% of the budget\`;
}
`;
const game1b = swap(game1, [
  `  step();
  draw();
`,
  `  const began = performance.now();
  step();
  draw();
  note(performance.now() - began);
`,
]);
const meter2 = `// How long does the meadow work for one picture?
const panel = document.getElementById("panel");
const BUDGET = 1000 / 60;
const times = [];

function note(ms) {
  times.push(ms);
  if (times.length > 300) times.shift();
  if (steps % 30 === 0) report();
}

// Sorted from short to long: the middle is usual, and the end is bad.
function report() {
  const sorted = [...times].sort((a, b) => a - b);
  const at = (part) => sorted[Math.floor(sorted.length * part)].toFixed(1);
  panel.textContent = \`Usual: \${at(0.5)} ms
Worst of 100: \${at(0.99)} ms
Budget: \${BUDGET.toFixed(1)} ms\`;
}
`;

// ---------- 2: Who takes the time? ----------
const meter3 = swap(meter2, [
  `Budget: \${BUDGET.toFixed(1)} ms\`;
}
`,
  `Budget: \${BUDGET.toFixed(1)} ms

\${list()}\`;
}

// The usual time of each part
const parts = {};
function measure(job) {
  const began = performance.now();
  job();
  const ms = performance.now() - began;
  parts[job.name] = (parts[job.name] ?? ms) * 0.95 + ms * 0.05;
}
function list() {
  return Object.entries(parts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, ms]) => name.padEnd(12) + ms.toFixed(2).padStart(6))
    .join("\\n");
}
`,
]);
const game3 = swap(
  game1b,
  ["makeGround();", "measure(makeGround);"],
  ["  think();", "  measure(think);"],
  ["  keepApart();", "  measure(keepApart);"],
  ["  moveBees();", "  measure(moveBees);"],
  ["  moveSparks();", "  measure(moveSparks);"],
);
const draw3 = swap(draw1, [
  `  drawGround();
  drawFlowers();
  drawBees();
  drawSparks();`,
  `  measure(drawGround);
  measure(drawFlowers);
  measure(drawBees);
  measure(drawSparks);`,
]);
const bees4 = swap(bees1, [
  "const random = Math.random;\n",
  `
// Numbers that look like chance, and are the same each time
let seed = 7;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
`,
]);
/** The step is in its own file, so that the game and the test share it. */
const step4 = game3.slice(
  game3.indexOf("function step"),
  game3.indexOf("// 60 pictures"),
);
const stepFile = `// One step of the meadow. The game and the test use the same one.
${step4.trimEnd()}
`;
const game4 = `// Each picture: one step of the meadow, and then everything is drawn.
${game3.slice(game3.indexOf("// 60 pictures"))}`;
const test4 = `// The same 300 steps each time, without any picture
const panel = document.getElementById("panel");
const parts = {};
function measure(job) {
  const began = performance.now();
  job();
  parts[job.name] = (parts[job.name] ?? 0) + performance.now() - began;
}

for (let i = 0; i < 300; i++) step();

const lines = Object.entries(parts)
  .sort((a, b) => b[1] - a[1])
  .map(([name, ms]) => name.padEnd(12) + (ms / 300).toFixed(2).padStart(6));
const all = Object.values(parts).reduce((sum, ms) => sum + ms, 0) / 300;
panel.textContent = \`One step: \${all.toFixed(2)} ms
Collected: \${collected}

\${lines.join("\\n")}\`;
`;

// ---------- 3: Ask fewer questions ----------
const bees5 = swap(bees4, [
  `function keepApart() {
  for (const a of bees) for (const b of bees) push(a, b);
}
`,
  `const CELL = 10;
const COLUMNS = Math.ceil(WIDE / CELL) + 1;
const ROWS = Math.ceil(HIGH / CELL) + 1;
function keepApart() {
  // First, each bee goes into the list of its square.
  const squares = Array.from({ length: COLUMNS * ROWS }, () => []);
  for (const bee of bees) squares[squareOf(bee.x, bee.y)].push(bee);
  // Then it only asks its own square, and the eight around it.
  for (const a of bees)
    for (let y = -CELL; y <= CELL; y += CELL)
      for (let x = -CELL; x <= CELL; x += CELL)
        for (const b of squares[squareOf(a.x + x, a.y + y)] ?? []) push(a, b);
}
function squareOf(x, y) {
  return Math.floor(y / CELL) * COLUMNS + Math.floor(x / CELL);
}
`,
]);
const bees6 = swap(
  bees5,
  [
    `  for (const bee of bees) {
    let best = Infinity;
    for (const flower of flowers) {
      const far = Math.hypot(flower.x - bee.x, flower.y - bee.y);
      if (far < best && flower.pollen > 0 && bee.full === 0) {
        best = far;`,
    `  for (const bee of bees) {
    if (bee.full > 0) continue;
    let best = Infinity;
    for (const flower of flowers) {
      if (flower.pollen === 0) continue;
      const x = flower.x - bee.x;
      const y = flower.y - bee.y;
      const far = x * x + y * y; // The square of the distance
      if (far < best) {
        best = far;`,
  ],
  [
    `      const far = Math.hypot(flower.x - x * SQUARE, flower.y - y * SQUARE);
      if (far < best && flower.pollen > 0) best = far;
    }
    ground[y][x] = Math.min(5, Math.floor(best / 8));`,
    `      if (flower.pollen === 0) continue;
      const dx = flower.x - x * SQUARE;
      const dy = flower.y - y * SQUARE;
      best = Math.min(best, dx * dx + dy * dy);
    }
    // One root at the end is enough.
    ground[y][x] = Math.min(5, Math.floor(Math.sqrt(best) / 8));`,
  ],
);

// ---------- 4: Use things again ----------
const bees7 = swap(bees6, [
  `function keepApart() {
  // First, each bee goes into the list of its square.
  const squares = Array.from({ length: COLUMNS * ROWS }, () => []);
`,
  `const squares = Array.from({ length: COLUMNS * ROWS }, () => []);
function keepApart() {
  // First, each bee goes into the list of its square.
  for (const square of squares) square.length = 0;
`,
]);
const bees8 = swap(
  bees7,
  ["let sparks = [];\n", ""],
  [
    `function throwPollen(x, y) {
  for (let i = 0; i < 4; i++)
    sparks.push({ x, y, vx: Math.cos(i) * 1.2, vy: Math.sin(i) - 1, life: 40 });
}
function moveSparks() {
  sparks = sparks
    .map(({ x, y, vx, vy, life }) => ({
      x: x + vx,
      y: y + vy,
      vx,
      vy: vy + 0.06,
      life: life - 1,
    }))
    .filter((spark) => spark.life > 0);
}
`,
    `const sparks = Array.from({ length: 8000 }, () => ({ life: 0 }));
let next = 0;
function throwPollen(x, y) {
  for (let i = 0; i < 4; i++) {
    const spark = sparks[next];
    next = (next + 1) % sparks.length; // After the last one comes the first.
    spark.x = x;
    spark.y = y;
    spark.vx = Math.cos(i) * 1.2;
    spark.vy = Math.sin(i) - 1;
    spark.life = 40;
  }
}
function moveSparks() {
  for (const spark of sparks) {
    if (spark.life === 0) continue;
    spark.x += spark.vx;
    spark.y += spark.vy;
    spark.vy += 0.06;
    spark.life -= 1;
  }
}
`,
  ],
);
const draw8 = swap(draw3, [
  `  for (const spark of sparks) pen.fillRect(spark.x, spark.y, 1.5, 1.5);`,
  `  for (const spark of sparks)
    if (spark.life > 0) pen.fillRect(spark.x, spark.y, 1.5, 1.5);`,
]);

// ---------- 5: Not everything at once ----------
const bees9 = swap(bees8, [
  `function think() {
  for (const bee of bees) {
    if (`,
  `const GROUPS = 8;
function think() {
  // Only one of eight bees thinks in this step. The next ones follow in the next step.
  for (let i = steps % GROUPS; i < bees.length; i += GROUPS) {
    const bee = bees[i];
    if (`,
]);
const step10 = swap(
  stepFile,
  ["  if (steps % 60 === 0) measure(makeGround);\n", ""],
  ["  measure(think);", "  measure(growGround);\n  measure(think);"],
);
const bees10 = swap(bees9, [
  `function makeGround() {
  for (let y = 0; y < HIGH / SQUARE; y++) makeRow(y);
}
`,
  `for (let y = 0; y < HIGH / SQUARE; y++) makeRow(y);
let row = 0;
// One row in each step. After the last row, it begins again.
function growGround() {
  makeRow(row);
  row = (row + 1) % ground.length;
}
`,
]);

// ---------- 6: Draw once ----------
const draw11 = swap(draw8, [
  `  for (const bee of bees) drawBee(pen, bee.x, bee.y);
}
`,
  `  for (const bee of bees) pen.drawImage(stamp, bee.x - 6, bee.y - 7);
}
// One bee is drawn into a picture of its own, and then copied.
const stamp = document.createElement("canvas");
stamp.width = 12;
stamp.height = 12;
drawBee(stamp.getContext("2d"), 6, 7);

`,
]);
const draw12 = swap(draw11, [
  `function drawGround() {
  for (let y = 0; y < HIGH / SQUARE; y++)
    for (let x = 0; x < WIDE / SQUARE; x++) {
      pen.fillStyle = GREENS[ground[y][x]];
      pen.fillRect(x * SQUARE, y * SQUARE, SQUARE, SQUARE);
    }
}
`,
  `// The ground has its own picture, and only a new row is painted.
const carpet = document.createElement("canvas");
carpet.width = WIDE;
carpet.height = HIGH;
const brush = carpet.getContext("2d");
function paintRow(y) {
  for (let x = 0; x < WIDE / SQUARE; x++) {
    brush.fillStyle = GREENS[ground[y][x]];
    brush.fillRect(x * SQUARE, y * SQUARE, SQUARE, SQUARE);
  }
}
for (let y = 0; y < ground.length; y++) paintRow(y);

function drawGround() {
  paintRow(row);
  pen.drawImage(carpet, 0, 0);
}
`,
]);

// ---------- 7: A larger world ----------
const bees13 = swap(
  bees10,
  [
    "const WIDE = 640;\nconst HIGH = 360;",
    "const WIDE = 2560;\nconst HIGH = 1440;",
  ],
  ["i < 200; i++", "i < 1200; i++"],
  ["i < 2000; i++", "i < 12000; i++"],
  ["const SQUARE = 5;", "const SQUARE = 20;"],
  ["length: 8000", "length: 30000"],
);
const draw13 = swap(
  draw12,
  [
    "const GREENS",
    `const view = { x: 0, y: 0, wide: 640, high: 360 };
const GREENS`,
  ],
  [
    `function draw() {
  measure`,
    `function draw() {
  // The view slowly flies around the middle of the meadow.
  view.x = 960 + Math.cos(steps / 400) * 700;
  view.y = 540 + Math.sin(steps / 400) * 400;
  pen.setTransform(1, 0, 0, 1, -view.x, -view.y);
  measure`,
  ],
);
const draw14 = swap(
  draw13,
  [
    "function drawFlowers() {\n  for (const flower of flowers) {\n",
    `// Is it in the view, or at least 10 pixels near it?
function seen({ x, y }) {
  return (
    x > view.x - 10 &&
    x < view.x + view.wide + 10 &&
    y > view.y - 10 &&
    y < view.y + view.high + 10
  );
}

function drawFlowers() {
  for (const flower of flowers) {
    if (!seen(flower)) continue;
`,
  ],
  [
    "  for (const bee of bees) pen.drawImage(stamp, bee.x - 6, bee.y - 7);",
    `  for (const bee of bees)
    if (seen(bee)) pen.drawImage(stamp, bee.x - 6, bee.y - 7);`,
  ],
  ["if (spark.life > 0) pen", "if (spark.life > 0 && seen(spark)) pen"],
);
const view15 = `// The part of the meadow that the player sees
const view = { x: 0, y: 0, wide: 640, high: 360 };

// The view slowly flies around the middle of the meadow.
function moveView() {
  view.x = 960 + Math.cos(steps / 400) * 700;
  view.y = 540 + Math.sin(steps / 400) * 400;
}

// Is it in the view, or at least 10 pixels near it?
function seen({ x, y }) {
  return (
    x > view.x - 10 &&
    x < view.x + view.wide + 10 &&
    y > view.y - 10 &&
    y < view.y + view.high + 10
  );
}
`;
/** From here on, the step also asks what can be seen. */
const draw15 = swap(
  draw14,
  ["const view = { x: 0, y: 0, wide: 640, high: 360 };\n", ""],
  [
    draw14.slice(
      draw14.indexOf("// Is it in the view"),
      draw14.indexOf("function drawFlowers"),
    ),
    "",
  ],
  [
    draw14.slice(
      draw14.indexOf("  // The view slowly"),
      draw14.indexOf("  pen.setTransform"),
    ),
    "",
  ],
);
const step15 = swap(stepFile === step10 ? "" : step10, [
  "  steps += 1;\n",
  "  steps += 1;\n  moveView();\n",
]);
const bees16 = swap(
  bees13,
  [
    `  for (const bee of bees) squares[`,
    `  // Nobody sees whether bees outside of the view touch.
  const near = bees.filter(seen);
  for (const bee of near) squares[`,
  ],
  [
    `  for (const a of bees)
    for (let y = -CELL;`,
    `  for (const a of near)
    for (let y = -CELL;`,
  ],
);

// ---------- 8: Fast from now on ----------
const bees17 = swap(bees16, [
  `function push(a, b) {
`,
  `let asked = 0; // How often two bees were compared
function push(a, b) {
  asked += 1;
`,
]);
const test17 = swap(test4, [
  `\${lines.join("\\n")}\`;
`,
  `\${lines.join("\\n")}\`;

// The rules that must always hold
const rules = [
  ["Comparisons in one step", asked / 300, 6000],
  ["Milliseconds in one step", all, 8],
];
for (const [name, value, limit] of rules) {
  const line = document.createElement("p");
  const good = value <= limit;
  line.className = good ? "good" : "bad";
  line.textContent = \`\${good ? "✓" : "✗"} \${name}: \${value.toFixed(1)}, at most \${limit}\`;
  document.body.append(line);
}
`,
]);
/** Pretends that this computer is slower. It belongs to the project of the last task. */
const slowButton = `    <button id="slow">Slow computer: off</button>`;
const slowFile = `// Pretends that this computer is slower: each picture takes five times as long.
let slow = false;
const button = document.getElementById("slow");
button.onclick = () => {
  slow = !slow;
  button.textContent = \`Slow computer: \${slow ? "on" : "off"}\`;
};
function wasteTime(began) {
  const until = performance.now() + (performance.now() - began) * 4;
  while (slow && performance.now() < until);
}
`;
const game18 = swap(game4, ["  draw();\n", "  draw();\n  wasteTime(began);\n"]);
/** The last task begins with something beautiful that costs time. */
const shadows = swap(
  draw15,
  [
    "function drawSparks() {",
    `// Three rings make a shadow with a soft edge.
function drawShadows() {
  pen.fillStyle = "rgb(20 40 10 / 0.12)";
  for (const bee of bees)
    if (seen(bee))
      for (const size of [3, 5, 7]) {
        pen.beginPath();
        pen.ellipse(bee.x + 4, bee.y + 9, size, size / 2, 0, 0, 7);
        pen.fill();
      }
}

function drawSparks() {`,
  ],
  ["  measure(drawBees);", "  measure(drawShadows);\n  measure(drawBees);"],
);
const draw18 = swap(
  shadows,
  ["  measure(drawShadows);", "  if (quality > 1) measure(drawShadows);"],
  ["  measure(drawSparks);", "  if (quality > 2) measure(drawSparks);"],
);
const quality = `// Less beauty when the computer is too slow, and more when it has time
let quality = 3;
let calm = 0; // So many reports in a row were good.

function adapt(usual) {
  calm = usual < BUDGET * 0.4 ? calm + 1 : 0;
  if (usual > BUDGET * 0.8 && quality > 1) quality -= 1;
  if (calm > 6 && quality < 3) {
    quality += 1;
    calm = 0;
  }
}
`;
const meter18 = swap(
  meter3,
  ["  if (times.length > 300)", "  if (times.length > 60)"],
  [
    "  panel.textContent = `Usual",
    "  adapt(Number(at(0.5)));\n  panel.textContent = `Quality: \${quality} of 3\nUsual",
  ],
);

// ---------- The projects ----------
const game = ["bees.js", "draw.js", "game.js"];
const withMeter = ["bees.js", "meter.js", "draw.js", "game.js"];
const withStep = ["bees.js", "meter.js", "step.js", "draw.js", "game.js"];
const withView = ["view.js", ...withStep];
const main = (names) => page("Busy Meadow", field, names);
const tests = (names) =>
  page("Speed test", `    <pre id="panel">Working …</pre>`, names);
export const stages = [
  [
    "1-s1",
    {
      ...{ "index.html": main(game), "page.css": css },
      ...{ "bees.js": bees1, "draw.js": draw1, "game.js": game1 },
    },
    { "index.html": main(withMeter), "meter.js": meter1, "game.js": game1b },
  ],
  ["1-s2", {}, { "meter.js": meter2 }],
  ["2-s1", {}, { "meter.js": meter3, "game.js": game3, "draw.js": draw3 }],
  [
    "2-s2",
    { "index.html": main(withStep), "step.js": stepFile, "game.js": game4 },
    {
      "bees.js": bees4,
      "test.html": tests(["bees.js", "step.js", "test.js"]),
      "test.js": test4,
    },
  ],
  ["3-s1", {}, { "bees.js": bees5 }],
  ["3-s2", {}, { "bees.js": bees6 }],
  ["4-s1", {}, { "bees.js": bees7 }],
  ["4-s2", {}, { "bees.js": bees8, "draw.js": draw8 }],
  ["5-s1", {}, { "bees.js": bees9 }],
  ["5-s2", {}, { "bees.js": bees10, "step.js": step10 }],
  ["6-s1", {}, { "draw.js": draw11 }],
  ["6-s2", {}, { "draw.js": draw12 }],
  ["7-s1", { "bees.js": bees13, "draw.js": draw13 }, { "draw.js": draw14 }],
  [
    "7-s2",
    {
      "index.html": main(withView),
      "view.js": view15,
      "step.js": step15,
      "draw.js": draw15,
      "test.html": tests(["view.js", "bees.js", "step.js", "test.js"]),
    },
    { "bees.js": bees16 },
  ],
  ["8-s1", {}, { "bees.js": bees17, "test.js": test17 }],
  [
    "8-s2",
    {
      "index.html": page(
        "Busy Meadow",
        field.replace("\n", "\n" + slowButton + "\n"),
        [
          ...["view.js", "bees.js", "meter.js", "step.js", "draw.js"],
          ...["slow.js", "game.js"],
        ],
      ),
      ...{ "slow.js": slowFile, "game.js": game18, "draw.js": shadows },
    },
    {
      "index.html": page(
        "Busy Meadow",
        field.replace("\n", "\n" + slowButton + "\n"),
        [
          ...["view.js", "quality.js", "bees.js", "meter.js", "step.js"],
          ...["draw.js", "slow.js", "game.js"],
        ],
      ),
      ...{ "quality.js": quality, "meter.js": meter18, "draw.js": draw18 },
    },
  ],
];
export const projects = {};
let now = {};
for (const [task, added, made] of stages) {
  const start = { ...now, ...added };
  now = { ...start, ...made };
  projects[task] = { start, end: now };
}
