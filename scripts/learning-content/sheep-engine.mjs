// The code of the course Build Your Own Engine: a small 2D engine in JavaScript, and
// the game Dot's Meadow, in which a sheep collects clover. Both grow from task to task.
// The lessons, the projects to download and the videos all use it.

/** The page: a field to draw on, and the scripts in the order in which they load. */
export const page = (engine, game = ["game"], title = "Dot's Meadow") =>
  [
    ...["<!DOCTYPE html>", '<html lang="en">', "<head>"],
    '    <meta charset="UTF-8">',
    `    <title>${title}</title>`,
    "    <style>",
    "        body { margin: 0; background: #17313a; }",
    "        canvas { display: block; margin: 20px auto; }",
    "    </style>",
    ...["</head>", "<body>"],
    '    <canvas width="640" height="360"></canvas>',
    ...engine.map((name) => `    <script src="engine/${name}.js"></script>`),
    ...game.map((name) => `    <script src="game/${name}.js"></script>`),
    ...["</body>", "</html>", ""],
  ].join("\n");

// ---------- Pictures ----------
const svg = (width, height, content) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${content}\n</svg>\n`;
/** A sheep that looks to the right. Its legs are at two places, and it can bob. */
const sheep = (a, b, up = 0) =>
  `<g fill="#3a3340"><rect x="${13 + a}" y="29" width="5" height="11" rx="2"/><rect x="${27 + b}" y="29" width="5" height="11" rx="2"/></g>
<g transform="translate(0 ${-up})"><g fill="#fffaf0" stroke="#d8cdbb" stroke-width="1"><circle cx="12" cy="20" r="9"/><circle cx="21" cy="14" r="10"/><circle cx="31" cy="17" r="9"/><circle cx="22" cy="25" r="10"/></g><ellipse cx="38" cy="16" rx="8" ry="7" fill="#3a3340"/><ellipse cx="32" cy="11" rx="4" ry="2.4" fill="#3a3340"/><circle cx="41" cy="14" r="1.8" fill="#fff"/><circle cx="16" cy="19" r="3" fill="#e08a4f"/></g>`;
export const pictures = {
  "pictures/sheep.svg": svg(48, 40, sheep(0, 0)),
  "pictures/clover.svg": svg(
    ...[24, 24],
    '<path d="M12 13q3 5 1 10" fill="none" stroke="#2f7d3b" stroke-width="2"/>\n<g fill="#3fae4e" stroke="#2f7d3b"><circle cx="7" cy="12" r="5"/><circle cx="17" cy="12" r="5"/><circle cx="12" cy="6" r="5"/></g>\n<circle cx="12" cy="10" r="2" fill="#d8f5b0"/>',
  ),
  "pictures/gate.svg": svg(
    ...[40, 80],
    '<g fill="#a8693c" stroke="#6b3f22" stroke-width="2"><rect x="3" y="8" width="7" height="72" rx="2"/><rect x="30" y="8" width="7" height="72" rx="2"/><rect x="3" y="30" width="34" height="7"/><rect x="3" y="54" width="34" height="7"/></g>\n<path d="M4 12Q20 -6 36 12" fill="none" stroke="#e8c04a" stroke-width="4"/>',
  ),
  "pictures/cloud.svg": svg(
    ...[120, 50],
    '<g fill="#ffffff" fill-opacity="0.85"><circle cx="30" cy="32" r="18"/><circle cx="55" cy="22" r="21"/><circle cx="84" cy="30" r="19"/><rect x="28" y="32" width="60" height="18" rx="9"/></g>',
  ),
};
/** Four pictures beside each other. */
const walk = svg(
  ...[192, 40],
  [
    [0, 0, 0],
    [5, -4, 1],
    [0, 0, 0],
    [-4, 5, 1],
  ]
    .map(
      (legs, i) =>
        `<g transform="translate(${i * 48} 0)">${sheep(...legs)}</g>`,
    )
    .join("\n"),
);

// ---------- The engine ----------
const draw1 = `// The engine draws. A game only says what and where.
const canvas = document.querySelector("canvas");
const pen = canvas.getContext("2d");

function clear(color) {
  box(0, 0, canvas.width, canvas.height, color);
}

function box(x, y, width, height, color) {
  pen.fillStyle = color;
  pen.fillRect(x, y, width, height);
}
`;
const circle = `
function circle(x, y, radius, color) {
  pen.fillStyle = color;
  pen.beginPath();
  pen.arc(x, y, radius, 0, Math.PI * 2);
  pen.fill();
}

function write(text, x, y, size = 20, color = "#17313a") {
  pen.fillStyle = color;
  pen.font = \`bold \${size}px sans-serif\`;
  pen.fillText(text, x, y);
}
`;
const loop1 = `// The heart: the game takes a step, and then it is drawn. Again and again.
let before = performance.now();

function nextPicture(now) {
  requestAnimationFrame(nextPicture);
  const seconds = (now - before) / 1000;
  before = now;
  update(seconds);
  draw();
}

function startLoop() {
  before = performance.now();
  requestAnimationFrame(nextPicture);
}
`;
const slowTop = `// The heart: the game takes a step, and then it is drawn. Again and again.
let before = performance.now();

// Only for tests: L makes this computer slow, with 10 pictures a second.
let slow = false;
addEventListener("keydown", (event) => {
  if (event.code === "KeyL") slow = !slow;
});
`;
const loopSlow = loop1
  .replace(loop1.slice(0, loop1.indexOf("\nfunction next")), slowTop)
  .replace(
    "(nextPicture);\n  const",
    "(nextPicture);\n  if (slow && now - before < 100) return;\n  const",
  );
const loop2 = loopSlow
  .replace(
    "let before",
    "const STEP = 1 / 60; // Every step has the same length.\nlet waiting = 0; // The time for which no step was taken yet\nlet before",
  )
  .replace(
    `  const seconds = (now - before) / 1000;
  before = now;
  update(seconds);
`,
    `  waiting += Math.min((now - before) / 1000, 0.25);
  before = now;
  while (waiting >= STEP) {
    update(STEP);
    waiting -= STEP;
  }
`,
  );
const loop3 = loop2.replace(
  "    update(STEP);\n",
  "    update(STEP);\n    forgetPresses();\n",
);
const loop4 = loop3
  .replace("    update(STEP);", "    scene.update(STEP);")
  .replace("  draw();", "  scene.draw();");
const keys1 = `// The engine remembers which keys are down.
const held = new Set();

addEventListener("keydown", (event) => held.add(event.code));
addEventListener("keyup", (event) => held.delete(event.code));
// Another window is in front now, and this one does not hear the keyup.
addEventListener("blur", () => held.clear());
`;
const keys2 = `// The engine remembers which keys are down, and which were pressed just now.
const held = new Set();
const pressed = new Set();
const actions = {
  left: ["ArrowLeft", "KeyA"],
  right: ["ArrowRight", "KeyD"],
  jump: ["Space", "ArrowUp", "KeyW"],
};

addEventListener("keydown", (event) => {
  held.add(event.code);
  if (!event.repeat) pressed.add(event.code);
});
addEventListener("keyup", (event) => held.delete(event.code));
// Another window is in front now, and this one does not hear the keyup.
addEventListener("blur", () => held.clear());

function isHeld(action) {
  return actions[action].some((key) => held.has(key));
}

function wasPressed(action) {
  return actions[action].some((key) => pressed.has(key));
}

// The loop calls this after each step, so a press counts once.
function forgetPresses() {
  pressed.clear();
}
`;
const pictures1 = `// The engine loads all pictures before the game begins.
const pictures = {};

function loadPictures(names) {
  return Promise.all(names.map(loadPicture));
}

function loadPicture(name) {
  return new Promise((done, failed) => {
    const picture = new Image();
    picture.onload = done;
    picture.onerror = () => failed("There is no picture " + name);
    picture.src = "pictures/" + name + ".svg";
    pictures[name] = picture;
  });
}

function drawPicture(name, x, y) {
  pen.drawImage(pictures[name], x, y);
}
`;
const frame = `
// Draws one part of a strip. All parts are beside each other and equally wide.
function drawFrame(name, number, width, x, y, toTheLeft = false) {
  const { height } = pictures[name];
  pen.save();
  pen.translate(x, y);
  if (toTheLeft) {
    pen.translate(width, 0);
    pen.scale(-1, 1);
  }
  pen.drawImage(
    pictures[name],
    ...[number * width, 0, width, height], // This part of the strip …
    ...[0, 0, width, height], // … goes to this place.
  );
  pen.restore();
}
`;
const touch1 = `// The engine knows what touches what. Everything is a box here.
let showBoxes = false;
addEventListener("keydown", (event) => {
  if (event.code === "KeyB") showBoxes = !showBoxes;
});

function touches(a, b) {
  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}

function drawBoxes(things) {
  if (!showBoxes) return;
  pen.strokeStyle = "#e0245e";
  pen.lineWidth = 2;
  for (const { x, y, width, height } of things)
    pen.strokeRect(x, y, width, height);
}
`;
const moving = `
// Moves a thing, and stops it at the blocks: first to the side, then up or down.
function move(thing, right, down, blocks) {
  thing.x += right;
  for (const block of blocks)
    if (touches(thing, block))
      thing.x = right > 0 ? block.x - thing.width : block.x + block.width;

  thing.y += down;
  thing.onGround = false;
  for (const block of blocks)
    if (touches(thing, block)) {
      thing.onGround = down > 0;
      thing.y = down > 0 ? block.y - thing.height : block.y + block.height;
      thing.fall = 0;
    }
}
`;
const level1 = `// The engine reads a level from letters. Every letter is a square of 40 pixels.
const TILE = 40;

function readLevel(text) {
  const rows = text.trim().split("\\n");
  const level = {
    width: rows[0].length * TILE,
    blocks: [],
    clovers: [],
    start: { x: 0, y: 0 },
    gate: undefined,
  };
  rows.forEach((row, down) => {
    [...row].forEach((letter, right) => {
      const x = right * TILE;
      const y = down * TILE;
      if (letter === "#")
        level.blocks.push({ x, y, width: TILE, height: TILE });
      if (letter === "*")
        level.clovers.push({ x: x + 8, y: y + 8, width: 24, height: 24 });
      if (letter === "S") level.start = { x, y };
      if (letter === "G")
        level.gate = { x, y: y - TILE, width: TILE, height: TILE * 2 };
    });
  });
  return level;
}
`;
const camera = `// The engine looks at a part of the level.
const camera = { x: 0 };

// Follows a thing softly, and stops at both ends of the level.
function follow(thing, levelWidth) {
  const goal = thing.x + thing.width / 2 - canvas.width / 2;
  camera.x += (goal - camera.x) * 0.1;
  camera.x = Math.max(0, Math.min(levelWidth - canvas.width, camera.x));
}

// Everything that is drawn in here moves with the level.
function throughCamera(drawAll) {
  pen.save();
  pen.translate(-Math.round(camera.x), 0);
  drawAll();
  pen.restore();
}
`;
const scenes = `// The engine shows one scene at a time: a title, a level, an end.
let scene;

function show(next) {
  scene = next;
  scene.start?.();
}
`;
const sounds1 = `// The engine makes its own sounds, without any file.
let audio;
let mute = false;
const caption = { text: "", until: 0 };

// A browser allows sounds only after the player has pressed something.
addEventListener("keydown", (event) => {
  audio ??= new AudioContext();
  if (event.code === "KeyM") mute = !mute;
});

// A tone that slides from one pitch to another one.
function play(name, from, to, seconds) {
  caption.text = "♪ " + name;
  caption.until = performance.now() + 700;
  if (!audio || mute) return;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  const now = audio.currentTime;
  tone.type = "triangle";
  tone.frequency.setValueAtTime(from, now);
  tone.frequency.exponentialRampToValueAtTime(to, now + seconds);
  volume.gain.setValueAtTime(0.2, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  tone.connect(volume).connect(audio.destination);
  tone.start(now);
  tone.stop(now + seconds);
}

// Shows what can be heard, for everyone who plays without sound.
function drawCaption() {
  if (performance.now() < caption.until) write(caption.text, 16, 346, 16);
}
`;
const editor1 = `// A level editor. It is only one more scene.
const mouse = { x: 0, y: 0, down: false };
canvas.addEventListener("pointermove", (event) => {
  mouse.x = event.offsetX;
  mouse.y = event.offsetY;
});
canvas.addEventListener("pointerdown", () => (mouse.down = true));
addEventListener("pointerup", () => (mouse.down = false));

const letters = { Digit1: "#", Digit2: "*", Digit3: "." };

const editor = {
  letter: "#",
  text: "", // The level that is changed
  drawLevel: undefined, // How the game draws a level

  update(seconds) {
    if (isHeld("left")) camera.x -= 400 * seconds;
    if (isHeld("right")) camera.x += 400 * seconds;
    const width = readLevel(editor.text).width;
    camera.x = Math.max(0, Math.min(width - canvas.width, camera.x));
    for (const key in letters)
      if (pressed.has(key)) editor.letter = letters[key];
    if (mouse.down) editor.paint();
  },

  // Puts the letter into the square below the mouse.
  paint() {
    const rows = editor.text.trim().split("\\n");
    const right = Math.floor((mouse.x + camera.x) / TILE);
    const down = Math.floor(mouse.y / TILE);
    const row = [...rows[down]];
    if ("SG".includes(row[right])) return; // Start and gate stay.
    row[right] = editor.letter;
    rows[down] = row.join("");
    editor.text = rows.join("\\n");
  },

  draw() {
    editor.drawLevel(readLevel(editor.text));
    const x = Math.floor((mouse.x + camera.x) / TILE) * TILE - camera.x;
    pen.strokeStyle = "#ffffff";
    pen.lineWidth = 2;
    pen.strokeRect(x, Math.floor(mouse.y / TILE) * TILE, TILE, TILE);
    write("1 earth   2 clover   3 nothing   E play", 16, 26, 16);
  },
};
`;

// ---------- The game ----------
const field = `  clear("#9fd8f0");
  box(0, 300, 640, 60, "#5fae57");
`;
const game1 = `// The first picture: a meadow with a barn.
clear("#9fd8f0");
box(0, 300, 640, 60, "#5fae57");
box(430, 190, 120, 110, "#b5543c");
box(470, 240, 40, 60, "#5b2c20");
`;
const sheepShapes = `function drawSheep(x, y) {
  box(x + 13, y + 28, 5, 12, "#3a3340");
  box(x + 27, y + 28, 5, 12, "#3a3340");
  circle(x + 12, y + 20, 9, "white");
  circle(x + 21, y + 14, 10, "white");
  circle(x + 31, y + 17, 9, "white");
  circle(x + 22, y + 25, 10, "white");
  circle(x + 38, y + 16, 7, "#3a3340");
}
`;
const game2 = `${game1}circle(560, 60, 30, "#ffd84a");

// A sheep. Its place is the top left corner, and it is 48 wide and 40 high.
${sheepShapes}
drawSheep(100, 260);
drawSheep(190, 260);
drawSheep(330, 260);
write("Dot's Meadow", 20, 40, 28);
`;
const game3 = `// One sheep walks over the meadow.
const sheep = { x: 100, y: 260 };

function update(seconds) {
  sheep.x += 120 * seconds; // 120 pixels in each second
  if (sheep.x > 640) sheep.x = -48;
}

function draw() {
${field}  drawSheep(sheep.x, sheep.y);
}

${sheepShapes}
startLoop();
`;
const gameHop = `// A test: how high does the sheep hop?
const sheep = { x: 296, y: 260, fall: -480 };
let top = 260;
let lastHop = 0;

function update(seconds) {
  sheep.fall += 1200 * seconds;
  sheep.y += sheep.fall * seconds;
  highest = Math.min(highest, sheep.y);
  if (sheep.y >= 260) {
    lastHop = Math.round(260 - highest);
    highest = 260;
    sheep.y = 260;
    sheep.fall = -480;
  }
}

function draw() {
${field}  drawSheep(sheep.x, sheep.y);
  write("Height: " + lastHop, 20, 40, 28);
  if (slow) write("Slow computer", 20, 72, 20, "#b5543c");
}

${sheepShapes}
startLoop();
`.replace("let top", "let highest");
const game4 = `// Dot, the sheep, listens to the arrow keys.
const sheep = { x: 100, y: 260, width: 48, height: 40 };
const speed = 200; // Pixels in each second

function update(seconds) {
  if (held.has("ArrowLeft")) sheep.x -= speed * seconds;
  if (held.has("ArrowRight")) sheep.x += speed * seconds;
  sheep.x = Math.max(0, Math.min(canvas.width - sheep.width, sheep.x));
}

function draw() {
${field}  drawSheep(sheep.x, sheep.y);
}

${sheepShapes}
startLoop();
`;
const walking = `  if (isHeld("left")) sheep.x -= speed * seconds;
  if (isHeld("right")) sheep.x += speed * seconds;
  sheep.x = Math.max(0, Math.min(canvas.width - sheep.width, sheep.x));
`;
const falling = `
  if (JUMP("jump") && sheep.onGround) sheep.fall = -560;
  sheep.fall += 1400 * seconds;
  sheep.y += sheep.fall * seconds;
  sheep.onGround = sheep.y >= 260;
  if (sheep.onGround) {
    sheep.y = 260;
    sheep.fall = 0;
  }
`;
const game5 = (jump) =>
  game4
    .replace("arrow keys.", "keys, and jumps.")
    .replace("height: 40 }", "height: 40, fall: 0 }")
    .replace(
      / {2}if \(held[\s\S]*?sheep\.x\)\);\n/,
      walking + falling.replace("JUMP", jump),
    );
const game6 = game5("wasPressed")
  .replace(
    "  drawSheep(sheep.x, sheep.y);",
    `  drawPicture("cloud", 90, 40);
  drawPicture("cloud", 420, 80);
  drawPicture("sheep", sheep.x, sheep.y);`,
  )
  .replace(
    `${sheepShapes}
startLoop();`,
    `loadPictures(["sheep", "cloud"]).then(startLoop).catch((problem) => {
  clear("#17313a");
  write(problem, 20, 40, 20, "white");
});`,
  );
const step = `
  const steps = isHeld("right") - isHeld("left"); // 1, 0 or -1
  if (steps) sheep.toTheLeft = steps < 0;
  sheep.walked = steps ? sheep.walked + seconds : 0;
`;
const paint = `  const number = Math.floor(sheep.walked * 10) % 4;
  drawFrame("walk", number, 48, sheep.x, sheep.y, sheep.toTheLeft);`;
const game7 = game6
  .replace(
    "const sheep = { x: 100, y: 260, width: 48, height: 40, fall: 0 };",
    `const sheep = {
  ...{ x: 100, y: 260, width: 48, height: 40, fall: 0 },
  walked: 0, // Seconds since the first step
  toTheLeft: false,
};`,
  )
  .replace("canvas.width - sheep.width, sheep.x));\n", (all) => all + step)
  .replace('  drawPicture("sheep", sheep.x, sheep.y);', paint)
  .replace('["sheep", "cloud"]', '["walk", "cloud"]');
const loading = (
  list,
) => `loadPictures(${list}).then(startLoop).catch((problem) => {
  clear("#17313a");
  write(problem, 20, 40, 20, "white");
});
`;
const game8 = game7
  .replace(
    "const speed = 200; // Pixels in each second\n",
    `const speed = 200; // Pixels in each second
let clovers = [
  { x: 260, y: 276, width: 24, height: 24 },
  { x: 380, y: 200, width: 24, height: 24 },
  { x: 540, y: 276, width: 24, height: 24 },
];
let eaten = 0;
`,
  )
  .replace(
    "    sheep.fall = 0;\n  }\n",
    `    sheep.fall = 0;
  }

  const left = clovers.filter((clover) => !touches(sheep, clover));
  eaten += clovers.length - left.length;
  clovers = left;
`,
  )
  .replace(
    paint,
    `  for (const { x, y } of clovers) drawPicture("clover", x, y);
${paint}
  drawBoxes([sheep, ...clovers]);
  write("Clover: " + eaten, 16, 30);`,
  )
  .replace('["walk", "cloud"]', '["walk", "cloud", "clover"]');
const game9 = game8
  .replace(
    "let clovers = [",
    `const blocks = [
  { x: 0, y: 300, width: 640, height: 60 },
  { x: 180, y: 220, width: 120, height: 20 },
  { x: 340, y: 150, width: 100, height: 20 },
  { x: 540, y: 240, width: 30, height: 60 },
];
let clovers = [`,
  )
  .replace("{ x: 260, y: 276", "{ x: 240, y: 190")
  .replace("{ x: 380, y: 200", "{ x: 380, y: 120")
  .replace("{ x: 540, y: 276", "{ x: 608, y: 276")
  .replace(
    / {2}if \(isHeld\("left"\)\)[\s\S]*?\n\n {2}const steps/,
    "  const steps",
  )
  .replace(
    / {2}sheep\.fall \+= 1400[\s\S]*?fall = 0;\n {2}\}\n/,
    `  sheep.fall += 1400 * seconds;
  move(sheep, steps * speed * seconds, sheep.fall * seconds, blocks);
  sheep.x = Math.max(0, Math.min(canvas.width - sheep.width, sheep.x));
`,
  )
  .replace('  box(0, 300, 640, 60, "#5fae57");\n', "")
  .replace(
    "  for (const { x, y } of clovers)",
    `  for (const { x, y, width, height } of blocks)
    box(x, y, width, height, "#5fae57");
  for (const { x, y } of clovers)`,
  )
  .replace("[sheep, ...clovers]", "[sheep, ...clovers, ...blocks]");
const small = `................
................
................
........*.......
.......###......
...*........*...
..###......###..
.S....*........G
################
`;
const wide = `................................
................................
................................
...............*............*...
..............###..........##...
...*....................*.......
..###......##..........###......
.S....*..........*............G.
################################
`;
// The same with two gaps, for when a fall begins the level again.
export const meadow = wide.replace(
  /#+\n$/,
  "########..#########..###########\n",
);
const levelsOf = (
  text,
) => `// Each letter is a square: # earth, * clover, S start, G gate.
const meadow = \`
${text}\`;
`;
const game10 = `// Dot, the sheep, in a level made from letters.
const level = readLevel(meadow);
const sheep = {
  ...level.start,
  ...{ width: 48, height: 40, fall: 0 },
  walked: 0, // Seconds since the first step
  toTheLeft: false,
};
const speed = 200; // Pixels in each second
let eaten = 0;

function update(seconds) {
  const steps = isHeld("right") - isHeld("left"); // 1, 0 or -1
  if (steps) sheep.toTheLeft = steps < 0;
  sheep.walked = steps ? sheep.walked + seconds : 0;

  if (wasPressed("jump") && sheep.onGround) sheep.fall = -560;
  sheep.fall += 1400 * seconds;
  move(sheep, steps * speed * seconds, sheep.fall * seconds, level.blocks);
  sheep.x = Math.max(0, Math.min(level.width - sheep.width, sheep.x));

  const left = level.clovers.filter((clover) => !touches(sheep, clover));
  eaten += level.clovers.length - left.length;
  level.clovers = left;
}

function drawLevel(level) {
  for (const { x, y } of level.blocks) {
    box(x, y, TILE, TILE, "#8a5a3a");
    box(x, y, TILE, 10, "#5fae57");
  }
  for (const { x, y } of level.clovers) drawPicture("clover", x, y);
  if (level.gate) drawPicture("gate", level.gate.x, level.gate.y);
}

function draw() {
  clear("#9fd8f0");
  drawPicture("cloud", 90, 40);
  drawPicture("cloud", 420, 80);
  drawLevel(level);
${paint}
  drawBoxes([sheep, ...level.clovers, ...level.blocks]);
  write("Clover: " + eaten, 16, 30);
}

${loading('["walk", "cloud", "clover", "gate"]')}`;
const game11 = game10
  .replace(
    "  level.clovers = left;\n",
    "  level.clovers = left;\n  follow(sheep, level.width);\n",
  )
  .replace(
    / {2}drawLevel\(level\);\n[\s\S]*?blocks\]\);\n/,
    `  throughCamera(() => {
    drawLevel(level);
    const number = Math.floor(sheep.walked * 10) % 4;
    drawFrame("walk", number, 48, sheep.x, sheep.y, sheep.toTheLeft);
    drawBoxes([sheep, ...level.clovers, ...level.blocks]);
  });
`,
  );
const sky = `function drawSky() {
  clear("#9fd8f0");
  drawPicture("cloud", 90, 40);
  drawPicture("cloud", 420, 80);
}
`;
const drawLevelText = game10.slice(
  game10.indexOf("function drawLevel"),
  game10.indexOf("function draw()"),
);
const game12 = `// Dot's Meadow: a title, a level and an end.
const speed = 200; // Pixels in each second
let level;
let sheep;
let eaten;

const title = {
  update() {
    if (wasPressed("jump")) show(walk);
  },
  draw() {
    drawSky();
    write("Dot's Meadow", 190, 170, 40);
    write("Press Space", 260, 215, 20);
  },
};

const walk = {
  start() {
    level = readLevel(meadow);
    eaten = 0;
    camera.x = 0;
    sheep = {
      ...level.start,
      ...{ width: 48, height: 40, fall: 0 },
      walked: 0, // Seconds since the first step
      toTheLeft: false,
    };
  },

  update(seconds) {
    const steps = isHeld("right") - isHeld("left"); // 1, 0 or -1
    if (steps) sheep.toTheLeft = steps < 0;
    sheep.walked = steps ? sheep.walked + seconds : 0;

    if (wasPressed("jump") && sheep.onGround) sheep.fall = -560;
    sheep.fall += 1400 * seconds;
    move(sheep, steps * speed * seconds, sheep.fall * seconds, level.blocks);
    sheep.x = Math.max(0, Math.min(level.width - sheep.width, sheep.x));

    const left = level.clovers.filter((clover) => !touches(sheep, clover));
    eaten += level.clovers.length - left.length;
    level.clovers = left;
    follow(sheep, level.width);

    if (sheep.y > canvas.height) show(walk); // Fell into a gap
    if (touches(sheep, level.gate)) show(end);
  },

  draw() {
    drawSky();
    throughCamera(() => {
      drawLevel(level);
      const number = Math.floor(sheep.walked * 10) % 4;
      drawFrame("walk", number, 48, sheep.x, sheep.y, sheep.toTheLeft);
      drawBoxes([sheep, ...level.clovers, ...level.blocks]);
    });
    write("Clover: " + eaten, 16, 30);
  },
};

const end = {
  update() {
    if (wasPressed("jump")) show(title);
  },
  draw() {
    drawSky();
    write("Home again!", 200, 170, 40);
    write("Dot found " + eaten + " clovers", 230, 215, 20);
  },
};

${sky}
${drawLevelText}loadPictures(["walk", "cloud", "clover", "gate"])
  .then(() => {
    show(title);
    startLoop();
  })
  .catch((problem) => {
    clear("#17313a");
    write(problem, 20, 40, 20, "white");
  });
`;
const game13 = game12
  .replace(
    `    if (wasPressed("jump") && sheep.onGround) sheep.fall = -560;
`,
    `    if (wasPressed("jump") && sheep.onGround) {
      sheep.fall = -560;
      play("hop", 260, 520, 0.15);
    }
`,
  )
  .replace(
    "    eaten += level.clovers.length - left.length;\n",
    `    if (left.length < level.clovers.length) play("clover", 660, 990, 0.2);
    eaten += level.clovers.length - left.length;
`,
  )
  .replace(
    `    if (sheep.y > canvas.height) show(walk); // Fell into a gap
    if (touches(sheep, level.gate)) show(end);
`,
    `    if (sheep.y > canvas.height) {
      play("fell", 300, 80, 0.5);
      show(walk);
    }
    if (touches(sheep, level.gate)) {
      play("home", 440, 1320, 0.6);
      show(end);
    }
`,
  )
  .replace(
    '    write("Clover: " + eaten, 16, 30);\n',
    '    write("Clover: " + eaten, 16, 30);\n    drawCaption();\n',
  );
const game14 = game13
  .replace(
    "let eaten;\n",
    `let eaten;

editor.text = localStorage.getItem("meadow") ?? meadow;
editor.drawLevel = (level) => {
  drawSky();
  throughCamera(() => drawLevel(level));
};
addEventListener("keydown", (event) => {
  if (event.code !== "KeyE") return;
  localStorage.setItem("meadow", editor.text);
  show(scene === editor ? walk : editor);
});
`,
  )
  .replace("readLevel(meadow)", "readLevel(editor.text)");
const catching = `// A second game with the same engine: catch the clover before it touches the grass.
const basket = { x: 280, y: 290, width: 80, height: 16 };
let clover;
let points;

const start = {
  update() {
    if (wasPressed("jump")) show(round);
  },
  draw() {
    clear("#2b2350");
    write("Clover Rain", 205, 170, 40, "white");
    write("Press Space", 260, 215, 20, "white");
  },
};

const round = {
  start() {
    points = 0;
    newClover();
  },

  update(seconds) {
    const steps = isHeld("right") - isHeld("left");
    basket.x += steps * 380 * seconds;
    basket.x = Math.max(0, Math.min(canvas.width - basket.width, basket.x));

    clover.y += (120 + points * 15) * seconds; // Faster with every point
    if (touches(basket, clover)) {
      points += 1;
      play("caught", 520, 780, 0.15);
      newClover();
    }
    if (clover.y > 320) {
      play("lost", 300, 90, 0.5);
      show(start);
    }
  },

  draw() {
    clear("#2b2350");
    box(0, 320, 640, 40, "#3d7a4a");
    box(basket.x, basket.y, basket.width, basket.height, "#e8c04a");
    drawPicture("clover", clover.x, clover.y);
    drawBoxes([basket, clover]);
    write("Points: " + points, 16, 30, 20, "white");
  },
};

function newClover() {
  const x = 20 + Math.random() * (canvas.width - 64);
  clover = { x, y: -24, width: 24, height: 24 };
}

loadPictures(["clover"]).then(() => {
  show(start);
  startLoop();
});
`;

// ---------- The project before and after each task ----------
const E = (names) =>
  Object.fromEntries(
    Object.entries(names).map(([name, text]) => [`engine/${name}.js`, text]),
  );
const G = (text) => ({ "game/game.js": text });
const add = (engine, game, more = {}) => ({
  ...E(engine),
  ...G(game),
  ...more,
});
const steps = [
  ["1-s1", add({ draw: draw1 }, game1)],
  ["1-s2", add({ draw: draw1 + circle }, game2)],
  ["2-s1", add({ loop: loop1 }, game3)],
  ["2-s2", add({ loop: loop2 }, gameHop)],
  ["3-s1", add({ keys: keys1 }, game4)],
  ["3-s2", add({ keys: keys2, loop: loop3 }, game5("wasPressed"))],
  ["4-s1", add({ pictures: pictures1 }, game6)],
  ["4-s2", add({ pictures: pictures1 + frame }, game7)],
  ["5-s1", add({ touch: touch1 }, game8)],
  ["5-s2", add({ touch: touch1 + moving }, game9)],
  [
    "6-s1",
    add({ level: level1 }, game10, { "game/levels.js": levelsOf(small) }),
  ],
  ["6-s2", add({ camera }, game11, { "game/levels.js": levelsOf(wide) })],
  [
    "7-s1",
    add({ scenes, loop: loop4 }, game12, {
      "game/levels.js": levelsOf(meadow),
    }),
  ],
  ["7-s2", add({ sounds: sounds1 }, game13)],
  ["8-s1", add({ editor: editor1 }, game14)],
  ["8-s2", { "game/rain.js": catching }],
];
const order =
  "draw keys pictures touch level camera scenes sounds editor loop".split(" ");
/** Pictures that a task needs are in its project already. */
const given = {
  "4-s1": pictures,
  "4-s2": { "pictures/walk.svg": walk },
};
export const projects = {};
let now = {};
for (const [task, files] of steps) {
  const start = { ...now, ...given[task] };
  const end = { ...start, ...files };
  if (task === "8-s2")
    end["rain.html"] = page(
      ["draw", "keys", "pictures", "touch", "scenes", "sounds", "loop"],
      ["rain"],
      "Clover Rain",
    );
  else
    end["index.html"] = page(
      order.filter((name) => end[`engine/${name}.js`]),
      end["game/levels.js"] ? ["levels", "game"] : ["game"],
    );
  projects[task] = { start, end };
  now = end;
}
export { game5, loopSlow };
export const course = "build-your-own-engine";
