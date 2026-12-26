// The code of the course Visual Studio Code for Games: one small web game that
// grows from lesson to lesson. The lessons and the videos both use it.
export const page = (...lines) => `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Star game</title>
</head>
<body>
${lines.map((line) => "    " + line).join("\n")}
</body>
</html>`;
const canvas =
  '<canvas width="640" height="360" style="background: #1f1f3d"></canvas>';
export const canvasLine = canvas;
export const page1 = page("<h1>My star game</h1>");
export const page2 = page(canvas, '<script src="game.js"></script>');
export const page3 = page(
  canvas,
  '<script src="scripts/player.js"></script>',
  '<script src="scripts/star.js"></script>',
  '<script src="scripts/game.js"></script>',
);
export const game1 = `const canvas = document.querySelector("canvas");
const pen = canvas.getContext("2d");
const player = { x: 290, y: 320, width: 60, height: 16 };

pen.fillStyle = "#7c6cf2";
pen.fillRect(player.x, player.y, player.width, player.height);
`;
export const player = `const player = { x: 290, y: 320, width: 60, height: 16 };
const speed = 320; // pixels each second
const keys = new Set();

addEventListener("keydown", (event) => keys.add(event.key));
addEventListener("keyup", (event) => keys.delete(event.key));

function movePlayer(seconds) {
  if (keys.has("ArrowLeft")) player.x -= speed * seconds;
  if (keys.has("ArrowRight")) player.x += speed * seconds;
  player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
}
`;
export const star = `const star = { x: 320, y: 0, size: 14, fall: 140 };

function newStar() {
  star.x = 20 + Math.random() * (canvas.width - 40);
  star.y = 0;
}

function moveStar(seconds) {
  star.y += star.fall * seconds;
}

function starIsCaught() {
  return (
    star.y + star.size > player.y &&
    star.x > player.x &&
    star.x < player.x + player.width
  );
}
`;
const top = `const canvas = document.querySelector("canvas");
const pen = canvas.getContext("2d");
let score = 0;
let last = performance.now();
`;
const rest = `function draw() {
  pen.clearRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = "#7c6cf2";
  pen.fillRect(player.x, player.y, player.width, player.height);
  pen.fillStyle = "#ffd85e";
  pen.fillRect(star.x - star.size / 2, star.y, star.size, star.size);
  pen.fillStyle = "white";
  pen.font = "20px sans-serif";
  pen.fillText("Stars: " + score, 16, 30);
}

function frame(now) {
  const seconds = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(seconds);
  draw();
  requestAnimationFrame(frame);
}

newStar();
requestAnimationFrame(frame);
`;
export const game3 = `${top}
function update(seconds) {
  movePlayer(seconds);
  moveStar(seconds);
  if (starIsCaught()) {
    score += 1;
    newStar();
  } else if (star.y > canvas.height) {
    score = 0;
    newStar();
  }
}

${rest}`;
export const jsconfig = `{
  "compilerOptions": { "checkJs": true, "strict": false },
  "include": ["scripts"]
}
`;
export const stars = `// Prints places for stars. Run it with: node tools/stars.js 5
const count = Number(process.argv[2] ?? 3);

for (let i = 1; i <= count; i++) {
  const x = Math.round(20 + Math.random() * 600);
  console.log(\`Star \${i}: x = \${x}\`);
}
`;
export const launch = `{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Play",
      "type": "editor-browser",
      "request": "launch",
      "url": "file:///\${workspaceFolder}/index.html",
      "webRoot": "\${workspaceFolder}",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
`;
/** After Rename Symbol in lesson 3. */
export const star4 = star.replaceAll(/\bfall\b/g, "fallSpeed");
export const messy = `const list = ["#ffd85e",  "#ff8fa3","#7ee8c7"];
function randomColour( ){
const n=Math.floor(Math.random()*list.length);
      return   list[ n ]
}
`;
/** What VS Code makes of it. */
export const tidyFixed = `const list = ["#ffd85e", "#ff8fa3", "#7ee8c7"];
function randomColour() {
    const n = Math.floor(Math.random() * list.length);
    return list[n]
}
`;
export const colours = tidyFixed.replaceAll("list", "colours");
export const page8 = page(
  canvas,
  '<script src="scripts/player.js"></script>',
  '<script src="scripts/star.js"></script>',
  '<script src="scripts/colours.js"></script>',
  '<script src="scripts/game.js"></script>',
);
export const star8 = star4
  .replace("size: 14,", 'size: 14, colour: "",')
  .replace(
    "  star.y = 0;\n",
    "  star.colour = randomColour();\n  star.y = 0;\n",
  );
export const game8 = game3.replace(
  '  pen.fillStyle = "#ffd85e";\n',
  '  // pen.fillStyle = "#ffd85e";\n  pen.fillStyle = star.colour;\n',
);
/** The new version from "somewhere else": each catch makes the stars faster. */
export const game10 = game8
  .replace("    score += 1;\n", "    score += 1;\n    star.fallSpeed += 15;\n")
  .replace("    score = 0;\n", "    score = 0;\n    star.fallSpeed = 140;\n");
export const readme = `# Star game

Catch the falling stars.

- Move with the left and right arrow keys.
- To play, open index.html in a browser.
`;
export const danger = `const danger = { x: 100, y: -200, size: 22, fallSpeed: 190 };

function moveDanger(seconds) {
  danger.y += danger.fallSpeed * seconds;
  if (danger.y > canvas.height) {
    danger.x = 20 + Math.random() * (canvas.width - 40);
    danger.y = -200;
  }
}

function dangerHits() {
  return (
    danger.y + danger.size > player.y &&
    danger.x > player.x &&
    danger.x < player.x + player.width
  );
}

function drawDanger() {
  pen.fillStyle = "#ff4d5e";
  pen.fillRect(danger.x - danger.size / 2, danger.y, danger.size, danger.size);
}
`;
export const page12 = page8.replace(
  '    <script src="scripts/colours.js">',
  '    <script src="scripts/danger.js"></script>\n    <script src="scripts/colours.js">',
);
export const game12 = game10
  .replace(
    "  moveStar(seconds);\n",
    "  moveStar(seconds);\n  moveDanger(seconds);\n  if (dangerHits()) score = 0;\n",
  )
  .replace(
    '  pen.fillStyle = "white";',
    '  drawDanger();\n  pen.fillStyle = "white";',
  );

/** The project after each lesson. A video starts with one of these. */
const second = { "index.html": page2, "game.js": game1 };
const third = {
  "index.html": page3,
  "scripts/game.js": game3,
  "scripts/player.js": player,
  "scripts/star.js": star,
};
export const checked = "// The player moves left and right.\n" + player;
const fourth = {
  ...third,
  "jsconfig.json": jsconfig,
  "scripts/star.js": star4,
  "scripts/player.js": checked,
};
const fifth = { ...fourth, "tools/stars.js": stars };
const sixth = { ...fifth, ".vscode/launch.json": launch };
const eighth = {
  ...sixth,
  "index.html": page8,
  "scripts/colours.js": colours,
  "scripts/star.js": star8,
  "scripts/game.js": game8,
};
const tenth = {
  ...eighth,
  "scripts/game.js": game10,
  "README.md": readme,
  ".gitignore": "*.zip\n",
};
const last = {
  ...tenth,
  "index.html": page12,
  "scripts/danger.js": danger,
  "scripts/game.js": game12,
};
export const after = {
  1: { "index.html": page1 },
  2: second,
  3: third,
  4: fourth,
  5: fifth,
  6: sixth,
  8: eighth,
  10: tenth,
  12: last,
};
export const readme12 = readme.replace(
  "arrow keys.\n",
  "arrow keys.\n- Stay away from the red box.\n",
);
/** Makes the first commit, for the videos that start with one. */
export function saved({ git }) {
  git("init", "-q");
  git("add", ".");
  git("commit", "-q", "-m", "First playable version");
}
