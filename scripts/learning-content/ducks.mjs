// The projects of the course Multiplayer Basics, at every stage. Two ducks swim on one
// pond, but in three programs: one for each player, and a server. All three run in one
// page and share nothing except messages, which travel through a pretended network that
// can be slow and lose things. So the ideas can be seen, and fit every engine.
export const course = "multiplayer-basics";

/** Puts new text in the place of old text that is there exactly once. */
const swap = (text, ...changes) => {
  for (const [old, fresh] of changes) {
    if (text.split(old).length !== 2) throw Error(`Not once: ${old}`);
    text = text.replace(old, () => fresh);
  }
  return text;
};

const html = (scripts, more = "") => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Two Ducks</title>
    <link rel="stylesheet" href="page.css" />
  </head>
  <body>
    <canvas id="screen" width="860" height="330"></canvas>
    <p>
      <button id="delay">Delay: 0 ms</button>
      <button id="loss">Lost: 0%</button>
      <button id="cheat">Player B cheats</button>${more}
    </p>
    <pre id="panel"></pre>
${scripts.map((name) => `    <script src="${name}"></script>`).join("\n")}
  </body>
</html>
`;
const css = `body {
  margin: 14px;
  background: #16303b;
  color: #eef6f5;
  font:
    16px/1.5 system-ui,
    sans-serif;
}
canvas {
  display: block;
  border-radius: 8px;
}
button {
  font: inherit;
  padding: 4px 12px;
  margin-right: 6px;
}
pre {
  font:
    17px/1.5 Consolas,
    monospace;
}
`;

// ---------- The network: it belongs to every project ----------
const net = `// A pretended network. A message is a text that needs some time, and may get lost.
const net = { delay: 0, loss: 0, cut: false, sent: 0, letters: 0 };
const onTheWay = [];
const listeners = {};
let now = 0; // Milliseconds since the start

function listen(name, job) {
  listeners[name] = job;
}

function send(from, to, message) {
  const text = JSON.stringify(message);
  net.sent += 1;
  net.letters += text.length;
  const lost = chance() < net.loss || (net.cut && (from === "B" || to === "B"));
  // Not every message is equally fast.
  const time = net.delay * (0.8 + chance() * 0.4);
  onTheWay.push({ from, to, text, lost, start: now, end: now + time });
}

function deliver() {
  for (const letter of onTheWay.filter(({ end }) => end <= now)) {
    onTheWay.splice(onTheWay.indexOf(letter), 1);
    if (!letter.lost)
      listeners[letter.to]?.(JSON.parse(letter.text), letter.from);
  }
}

// Numbers that look like chance, and are the same in each run
let seed = 11;
function chance() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
`;

// ---------- The page: three views, the messages and the buttons ----------
const page = `// Shows what each program knows, and the messages between them.
const pen = document.getElementById("screen").getContext("2d");
const panel = document.getElementById("panel");
const PLACES = { A: 0, server: 290, B: 580 };

function drawPond(name, { ducks, crumbs = [], text = "" }) {
  pen.save();
  pen.translate(PLACES[name], 60);
  pen.beginPath();
  pen.roundRect(0, 0, 280, 240, 10);
  pen.clip();
  pen.fillStyle = name === "server" ? "#4b6b78" : "#4a9db0";
  pen.fillRect(0, 0, 280, 240);
  for (const crumb of crumbs) {
    pen.fillStyle = "#f3d9a4";
    pen.fillRect(crumb.x - 3, crumb.y - 3, 6, 6);
  }
  for (const [who, duck] of Object.entries(ducks)) drawDuck(who, duck);
  pen.restore();
  pen.fillStyle = "#eef6f5";
  pen.font = "bold 16px system-ui";
  pen.clearRect(PLACES[name], 302, 280, 28);
  const title = name === "server" ? "Server" : \`Player \${name}\`;
  pen.fillText(\`\${title} \${text}\`, PLACES[name] + 4, 320);
}

function drawDuck(who, { x, y, look = 1, away = false, note = "" }) {
  pen.globalAlpha = away ? 0.35 : 1;
  pen.fillStyle = who === "A" ? "#ffd34d" : "#ffffff";
  oval(x, y, 14, 9);
  oval(x + 10 * look, y - 10, 7, 7);
  pen.fillStyle = "#e8792b";
  oval(x + 18 * look, y - 9, 5, 2.5);
  pen.fillStyle = "#22313a";
  oval(x + 12 * look, y - 12, 1.6, 1.6);
  pen.font = "bold 12px system-ui";
  pen.fillText(who, x - 4, y + 5);
  pen.fillStyle = "#ffffff";
  pen.fillText(note, x - 20, y - 24);
  // The water of a splash flies this far.
  if (note.endsWith("!")) {
    pen.strokeStyle = "#ffffff";
    pen.beginPath();
    pen.arc(x, y, 45, 0, 7);
    pen.stroke();
  }
  pen.globalAlpha = 1;
}
function oval(x, y, wide, high) {
  pen.beginPath();
  pen.ellipse(x, y, wide, high, 0, 0, 7);
  pen.fill();
}

// Each dot is one message. A red one gets lost.
function drawMessages() {
  pen.fillStyle = "#0f232c";
  pen.fillRect(0, 0, 860, 52);
  for (const { from, to, lost, start, end } of onTheWay) {
    const part = end > start ? (now - start) / (end - start) : 1;
    if (lost && part > 0.6) continue;
    const [a, b] = [PLACES[from] + 140, PLACES[to] + 140];
    pen.fillStyle = lost ? "#ff6b57" : to === "server" ? "#ffd34d" : "#8fe3c0";
    oval(a + (b - a) * part, to === "server" ? 16 : 36, 4, 4);
  }
}

const held = new Set();
let presses = 0; // Presses of Space that nobody has used yet
onkeydown = (event) => {
  if (/Arrow|Space/.test(event.code)) event.preventDefault();
  if (event.code === "Space" && !event.repeat) presses += 1;
  held.add(event.code);
};
onkeyup = (event) => held.delete(event.code);
// Player B uses the arrow keys. Player A is a robot that swims in a square.
function keysOf(name) {
  if (name === "B")
    return {
      x: held.has("ArrowRight") - held.has("ArrowLeft"),
      y: held.has("ArrowDown") - held.has("ArrowUp"),
    };
  const side = Math.floor(now / 1200) % 4;
  return [
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: -1, y: 0 },
    { x: 0, y: -1 },
  ][side];
}

// Has the player pressed Space? The robot does it every four seconds.
function pressed(name) {
  if (name === "A") return Math.round(now / STEP) % 240 === 150;
  if (presses === 0) return false;
  presses -= 1;
  return true;
}

function chooser(id, name, choices, write) {
  const button = document.getElementById(id);
  let place = 0;
  button.onclick = () => {
    place = (place + 1) % choices.length;
    net[id] = choices[place];
    button.textContent = \`\${name}: \${write(choices[place])}\`;
  };
}
chooser("delay", "Delay", [0, 100, 250], (ms) => \`\${ms} ms\`);
chooser("loss", "Lost", [0, 0.2], (part) => \`\${part * 100}%\`);
document.getElementById("cheat").onclick = () => cheat();
const cable = document.getElementById("cable");
if (cable)
  cable.onclick = () => {
    net.cut = !net.cut;
    cable.textContent = \`Cable of player B: \${net.cut ? "out" : "in"}\`;
  };
`;

// ---------- 1: Three programs ----------
const main1 = `// Everything runs in equal steps of 1/60 second.
const STEP = 1000 / 60;
const players = [makeClient("A"), makeClient("B")];

function step() {
  now += STEP;
  deliver();
  for (const player of players) player.step();
  serverStep();
}

// On a fast screen, some pictures have no step. On a slow one, some have two.
let shown = performance.now();
function frame() {
  const time = performance.now();
  if (time - shown > 200) shown = time - 200; // After a pause
  for (; shown + STEP <= time; shown += STEP) step();
  drawMessages();
  for (const player of players) drawPond(player.name, player);
  drawPond("server", server);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
`;
const client0 = `// The program of one player. Both players have the same one, and share nothing.
const SPEED = 1.5;
function makeClient(name) {
  const me = { name, ducks: {} };
  me.ducks[name] = { x: 60, y: 60, look: 1 };

  me.step = () => {
    const duck = me.ducks[name];
    const keys = keysOf(name);
    duck.x += keys.x * SPEED;
    duck.y += keys.y * SPEED;
    if (keys.x) duck.look = keys.x;
  };

  listen(name, (message) => {});
  return me;
}
`;
const server0 = `// The program that belongs to no player
const server = { ducks: {} };

listen("server", (message, from) => {});

function serverStep() {}
`;
const cheat1 = `// What a player can do who changes the own program
function cheat() {
  players[1].ducks.B.x = 240;
}
`;
const client1 = swap(
  client0,
  [
    `  const me = { name, ducks: {} };
  me.ducks[name] = { x: 60, y: 60, look: 1 };
`,
    `  const me = { name, ducks: {} };
  send(name, "server", { type: "hello" });
`,
  ],
  [
    `    const duck = me.ducks[name];
`,
    `    const duck = me.ducks[name];
    if (!duck) return; // The server has not answered yet.
`,
  ],
  [
    `  listen(name, (message) => {});`,
    `  listen(name, (message) => {
    if (message.type === "welcome") me.ducks[name] = message.duck;
  });`,
  ],
);
const server1 = swap(server0, [
  `listen("server", (message, from) => {});`,
  `listen("server", (message, from) => {
  if (message.type === "hello") {
    const place = Object.keys(server.ducks).length;
    server.ducks[from] = { x: 60 + place * 120, y: 70, look: 1 };
    send("server", from, { type: "welcome", duck: server.ducks[from] });
  }
});`,
]);
const client2 = swap(
  client1,
  [
    `    if (keys.x) duck.look = keys.x;
`,
    `    if (keys.x) duck.look = keys.x;
    send(name, "server", { type: "place", duck });
`,
  ],
  [
    `me.ducks[name] = message.duck;
`,
    `me.ducks[name] = message.duck;
    if (message.type === "world")
      for (const [who, duck] of Object.entries(message.ducks))
        if (who !== name) me.ducks[who] = duck;
`,
  ],
);
const server2 = swap(
  server1,
  [
    `duck: server.ducks[from] });
  }
`,
    `duck: server.ducks[from] });
  }
  if (message.type === "place") server.ducks[from] = message.duck;
`,
  ],
  [
    `function serverStep() {}`,
    `// Everybody gets the news.
function serverStep() {
  for (const who of Object.keys(server.ducks))
    send("server", who, { type: "world", ducks: server.ducks });
}`,
  ],
);

// ---------- 2: Who decides? ----------
const client3 = swap(
  client2,
  [
    `    const duck = me.ducks[name];
    if (!duck) return; // The server has not answered yet.
    const keys = keysOf(name);
    duck.x += keys.x * SPEED;
    duck.y += keys.y * SPEED;
    if (keys.x) duck.look = keys.x;
    send(name, "server", { type: "place", duck });
`,
    `    send(name, "server", { type: "keys", keys: keysOf(name) });
`,
  ],
  [
    `    if (message.type === "welcome") me.ducks[name] = message.duck;
    if (message.type === "world")
      for (const [who, duck] of Object.entries(message.ducks))
        if (who !== name) me.ducks[who] = duck;
`,
    `    if (message.type === "world") me.ducks = message.ducks;
`,
  ],
  ["const SPEED = 1.5;\n", ""],
);
const server3 = swap(
  server2,
  [
    `const server = { ducks: {} };
`,
    `const server = { ducks: {}, keys: {} };
const SPEED = 1.5;
`,
  ],
  [
    `    send("server", from, { type: "welcome", duck: server.ducks[from] });
`,
    "",
  ],
  [
    `  if (message.type === "place") server.ducks[from] = message.duck;`,
    `  if (message.type === "keys") server.keys[from] = message.keys;`,
  ],
  [
    `function serverStep() {
`,
    `function serverStep() {
  for (const [who, keys] of Object.entries(server.keys))
    move(server.ducks[who], keys);
`,
  ],
  [
    `// Everybody gets the news.`,
    `function move(duck, keys) {
  duck.x = Math.min(262, Math.max(18, duck.x + keys.x * SPEED));
  duck.y = Math.min(226, Math.max(24, duck.y + keys.y * SPEED));
  if (keys.x) duck.look = keys.x;
}

// Everybody gets the news.`,
  ],
);
/** The next task begins with crumbs, and with a server that believes everything. */
const client4 = swap(
  client3,
  ["{ name, ducks: {} }", '{ name, ducks: {}, crumbs: [], text: "" }'],
  [
    `keys: keysOf(name) });
`,
    `keys: keysOf(name) });
    // Is there a crumb under the duck? Then it says so.
    const duck = me.ducks[name];
    const crumb = me.crumbs.findIndex(
      ({ x, y }) => Math.hypot(x - duck.x, y - duck.y) < 14,
    );
    if (crumb >= 0) send(name, "server", { type: "ate", crumb });
`,
  ],
  [
    `me.ducks = message.ducks;
`,
    `Object.assign(me, message.news);
`,
  ],
);
const server4 = swap(
  server3,
  [
    `const server = { ducks: {}, keys: {} };
`,
    `const server = {
  ducks: {},
  keys: {},
  crumbs: [],
  points: {},
  text: "",
};
for (let i = 0; i < 6; i++) server.crumbs.push(newCrumb());
function newCrumb() {
  return { x: 20 + chance() * 240, y: 30 + chance() * 190 };
}
`,
  ],
  [
    `look: 1 };
`,
    `look: 1 };
    server.points[from] = 0;
`,
  ],
  [
    `server.keys[from] = message.keys;
`,
    `server.keys[from] = message.keys;
  if (message.type === "ate") eat(from, message.crumb);
`,
  ],
  [
    `// Everybody gets the news.
`,
    `function eat(who, crumb) {
  server.crumbs[crumb] = newCrumb();
  server.points[who] += 1;
}

// Everybody gets the news.
`,
  ],
  [
    `  for (const who of Object.keys(server.ducks))
    send("server", who, { type: "world", ducks: server.ducks });
`,
    `  const { ducks, crumbs, points } = server;
  server.text = \`A \${points.A}, B \${points.B}\`;
  const news = { ducks, crumbs, text: server.text };
  for (const who of Object.keys(ducks))
    send("server", who, { type: "world", news });
`,
  ],
);
const cheat4 = `// What a player can do who changes the own program
function cheat() {
  for (let crumb = 0; crumb < 6; crumb++)
    send("B", "server", { type: "ate", crumb });
  send("B", "server", { type: "keys", keys: { x: 60, y: 0 } });
}
`;
const client5 = swap(client4, [
  client4.slice(
    client4.indexOf("    // Is there a crumb"),
    client4.indexOf("  };\n\n  listen"),
  ),
  "",
]);
const server5 = swap(
  server4,
  [
    `  if (message.type === "ate") eat(from, message.crumb);
`,
    "",
  ],
  [
    `server.keys[from] = message.keys;`,
    `server.keys[from] = allowed(message.keys);`,
  ],
  [
    `function move(duck, keys) {`,
    `// A key can only be -1, 0 or 1. Everything else is a mistake or a trick.
function allowed({ x, y }) {
  return { x: Math.sign(x) || 0, y: Math.sign(y) || 0 };
}

function move(duck, keys) {`,
  ],
  [
    `    move(server.ducks[who], keys);
`,
    `    move(server.ducks[who], keys);
  // The server looks for itself who is at a crumb.
  for (const [who, duck] of Object.entries(server.ducks)) {
    const crumb = server.crumbs.findIndex(
      ({ x, y }) => Math.hypot(x - duck.x, y - duck.y) < 14,
    );
    if (crumb >= 0) eat(who, crumb);
  }
`,
  ],
);

// ---------- 3: The way takes time ----------
const meter = `// Counts the messages of the last second.
let sentBefore = 0;
let lettersBefore = 0;
let second = 0;
function showMeter() {
  if (now < (second + 1) * 1000) return;
  second += 1;
  panel.textContent = \`Messages in a second: \${net.sent - sentBefore}
Letters in a second:  \${net.letters - lettersBefore}\`;
  [sentBefore, lettersBefore] = [net.sent, net.letters];
}
`;
const main5 = swap(main1, [
  `  drawPond("server", server);
`,
  `  drawPond("server", server);
  showMeter();
`,
]);
/** The points stand below the server, so there is room for the ping. */
const news5 = swap(server5, [
  "const news = { ducks, crumbs, text: server.text };",
  "const news = { ducks, crumbs };",
]);
const client6 = swap(
  client5,
  [
    `  send(name, "server", { type: "hello" });
`,
    `  send(name, "server", { type: "hello" });
  let asked = 0; // When it last asked for the time of the way
`,
  ],
  [
    `keys: keysOf(name) });
`,
    `keys: keysOf(name) });
    if (now - asked >= 500) {
      asked = now;
      send(name, "server", { type: "ping", time: now });
    }
`,
  ],
  [
    `    if (message.type === "world") Object.assign(me, message.news);
`,
    `    if (message.type === "world") Object.assign(me, message.news);
    if (message.type === "pong")
      me.text = \`ping \${Math.round(now - message.time)} ms\`;
`,
  ],
);
const server6 = swap(news5, [
  `server.keys[from] = allowed(message.keys);
`,
  `server.keys[from] = allowed(message.keys);
  if (message.type === "ping")
    send("server", from, { type: "pong", time: message.time });
`,
]);
const client7 = swap(
  client6,
  [
    `    if (message.type === "world") Object.assign(me, message.news);
`,
    `    if (message.type === "world" && message.number > newest) {
      newest = message.number;
      Object.assign(me, message.news);
    }
`,
  ],
  [
    `of the way
`,
    `of the way
  let newest = 0; // The number of the last news
`,
  ],
);
const server7 = swap(
  server6,
  [
    `{ type: "world", news });`,
    `{ type: "world", number: server.number, news });`,
  ],
  [
    `function serverStep() {
`,
    `function serverStep() {
  server.number += 1;
`,
  ],
  [
    `  text: "",
`,
    `  text: "",
  number: 0,
`,
  ],
);

// ---------- 4: Say less, but surely ----------
const server8 = swap(
  server7,
  [
    `  const news = { ducks, crumbs };
`,
    `  // Ten times in a second is enough.
  if (server.number % 6 > 0) return;
  const news = rounded({ ducks, crumbs });
`,
  ],
  [
    `function eat(who, crumb) {`,
    `// Nobody sees a tenth of a pixel, but each digit has to travel.
function rounded(news) {
  const text = JSON.stringify(news, (name, value) =>
    typeof value === "number" ? Math.round(value) : value,
  );
  return JSON.parse(text);
}

function eat(who, crumb) {`,
  ],
);
/** The next task begins with ducks that can quack. */
const client9 = swap(client7, [
  `    if (now - asked >= 500) {`,
  `    if (pressed(name)) send(name, "server", { type: "quack" });
    if (now - asked >= 500) {`,
]);
const server9 = swap(
  server8,
  [
    `  if (message.type === "ping")`,
    `  if (message.type === "quack") quack(from);
  if (message.type === "ping")`,
  ],
  [
    `// Nobody sees a tenth`,
    `function quack(who) {
  const duck = server.ducks[who];
  duck.quacks = (duck.quacks ?? 0) + 1;
  duck.note = \`Quack \${duck.quacks}\`;
}

// Nobody sees a tenth`,
  ],
);
const client10 = swap(
  client9,
  [
    `    if (pressed(name)) send(name, "server", { type: "quack" });
`,
    `    if (pressed(name)) open.push({ type: "quack", id: ++last });
    // What has no answer yet is sent again, five times in a second.
    if (Math.round(now / STEP) % 12 === 0)
      for (const message of open) send(name, "server", message);
`,
  ],
  [
    `of the way
`,
    `of the way
  let open = []; // Sent, but without an answer
  let last = 0;
`,
  ],
  [
    `    if (message.type === "pong")`,
    `    if (message.type === "got")
      open = open.filter(({ id }) => id !== message.id);
    if (message.type === "pong")`,
  ],
);
const server10 = swap(
  server9,
  [
    `  if (message.type === "quack") quack(from);
`,
    `  if (message.type === "quack" && isNew(from, message.id)) quack(from);
`,
  ],
  [
    `function quack(who) {`,
    `// Every important message gets an answer. When the answer is lost, the message
// comes a second time, but it must only count once.
function isNew(from, id) {
  send("server", from, { type: "got", id });
  const known = (server.known[from] ??= new Set());
  if (known.has(id)) return false;
  known.add(id);
  return true;
}

function quack(who) {`,
  ],
  [
    `  number: 0,
`,
    `  number: 0,
  known: {},
`,
  ],
);

// ---------- 5: Smooth, and at once ----------
const client11 = swap(
  client10,
  [
    `      Object.assign(me, message.news);
`,
    `      me.crumbs = message.news.crumbs;
      past.push({ time: message.number * STEP, ducks: message.news.ducks });
      if (past.length > 20) past.shift();
      // The picture is always a little late.
      time ??= message.number * STEP - LATE;
`,
  ],
  [
    `of the way
`,
    `of the way
  const past = []; // The last places from the server
  let time; // The moment that this player sees
`,
  ],
  [
    `  me.step = () => {
`,
    `  me.step = () => {
    if (time !== undefined) {
      time += STEP;
      me.ducks = between(past, time);
    }
`,
  ],
  [
    `function makeClient(name) {`,
    `const LATE = 250;

// Where was everybody at this time? Between two messages, the ducks glide.
function between(past, time) {
  const next = past.findIndex((news) => news.time > time);
  if (next < 1) return structuredClone(past.at(next).ducks);
  const [a, b] = [past[next - 1], past[next]];
  const part = (time - a.time) / (b.time - a.time);
  const ducks = structuredClone(b.ducks);
  for (const [who, duck] of Object.entries(ducks)) {
    const old = a.ducks[who] ?? duck;
    duck.x = old.x + (duck.x - old.x) * part;
    duck.y = old.y + (duck.y - old.y) * part;
  }
  return ducks;
}

function makeClient(name) {`,
  ],
);
/** The rules of swimming get their own file, because both sides need them. */
const moveCode = server10.slice(
  server10.indexOf("function move("),
  server10.indexOf("// Every important"),
);
const rules12 = `// The rules that both sides know: the players and the server
const SPEED = 1.5;
${moveCode.trimEnd()}
`;
const server12 = swap(server10, [moveCode, ""], ["const SPEED = 1.5;\n", ""]);
const client12 = swap(client11, [
  `      me.ducks = between(past, time);
    }
`,
  `      me.ducks = between(past, time);
      // The own duck does not wait for the server.
      const { x, y, look } = me.ducks[name];
      me.own ??= { x, y, look };
      move(me.own, keysOf(name));
      Object.assign(me.ducks[name], me.own);
    }
`,
]);

// ---------- 6: Two truths ----------
const cheat13 = `// A trick, or only a mistake: the own duck is suddenly somewhere else.
function cheat() {
  const { own } = players[1];
  if (!own) return;
  own.x = own.x > 140 ? 30 : 250;
}
`;
const client13 = swap(
  client12,
  [
    `      move(me.own, keysOf(name));
      Object.assign`,
    `      const order = { type: "keys", number: ++orders, keys: keysOf(name) };
      send(name, "server", order);
      waiting.push(order);
      move(me.own, order.keys);
      Object.assign`,
  ],
  [
    `    send(name, "server", { type: "keys", keys: keysOf(name) });
`,
    "",
  ],
  [
    `      me.crumbs = message.news.crumbs;
`,
    `      me.crumbs = message.news.crumbs;
      if (me.own) correct(message);
`,
  ],
  [
    `  listen(name, (message) => {`,
    `  // The server is right. What it does not know yet is added again.
  function correct({ place, done }) {
    me.own = place;
    waiting = waiting.filter((order) => order.number > done);
    for (const order of waiting) move(me.own, order.keys);
  }

  listen(name, (message) => {`,
  ],
  [
    `of the way
`,
    `of the way
  let orders = 0;
  let waiting = []; // Orders that the server has not carried out yet
`,
  ],
);
const server13 = swap(
  server12,
  [`server.keys[from] = allowed(message.keys);`, `obey(from, message);`],
  [
    `  keys: {},
`,
    `  done: {},
`,
  ],
  [
    `  for (const [who, keys] of Object.entries(server.keys))
    move(server.ducks[who], keys);
`,
    "",
  ],
  [
    `function eat(who, crumb) {`,
    `// One order is one step. When some are lost, the next one is used for them, too.
function obey(who, { number, keys }) {
  const done = server.done[who] ?? number - 1;
  // Old news, or more steps than time has passed? Nobody is that fast.
  if (number <= done || number > server.number) return;
  for (let i = done; i < number; i++) move(server.ducks[who], allowed(keys));
  server.done[who] = number;
}

function eat(who, crumb) {`,
  ],
  [
    `  for (const who of Object.keys(ducks))
    send("server", who, { type: "world", number: server.number, news });
`,
    `  for (const [who, { x, y, look }] of Object.entries(ducks))
    send("server", who, {
      ...{ type: "world", number: server.number, news },
      // Only for this player: the exact place, and the last order in it
      ...{ place: { x, y, look }, done: server.done[who] ?? 0 },
    });
`,
  ],
);
/** The last task of this lesson begins with water to splash. */
const rules14 =
  rules12 +
  `
// The water of a splash flies 45 pixels.
function near(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y) < 45;
}
`;
const client14 = swap(client13, [
  `open.push({ type: "quack", id: ++last });`,
  `open.push({ type: "splash", id: ++last, time });`,
]);
const server14 = swap(
  server13,
  [
    `  if (message.type === "quack" && isNew(from, message.id)) quack(from);
`,
    `  if (message.type === "splash" && isNew(from, message.id))
    splash(from, message.time);
`,
  ],
  [
    server13.slice(
      server13.indexOf("function quack("),
      server13.indexOf("// Nobody sees a tenth"),
    ),
    `// Who is wet? Each hit brings three points.
function splash(who, time) {
  const { ducks } = server;
  const other = who === "A" ? "B" : "A";
  if (!ducks[other]) return;
  const hit = near(ducks[who], ducks[other]);
  if (hit) server.points[who] += 3;
  ducks[who].note = hit ? "Hit!" : "Missed!";
  ducks[who].noteEnd = server.number + 60;
}

`,
  ],
  [
    `  server.number += 1;
`,
    `  server.number += 1;
  for (const duck of Object.values(server.ducks))
    if (duck.noteEnd < server.number) duck.note = "";
`,
  ],
);
const server15 = swap(
  server14,
  [
    `  const hit = near(ducks[who], ducks[other]);
`,
    `  // Where was the other duck in the picture of this player?
  const moment = server.past.find((old) => old.time >= time);
  const hit = near(ducks[who], (moment?.ducks ?? ducks)[other] ?? ducks[other]);
`,
  ],
  [
    `  known: {},
`,
    `  known: {},
  past: [],
`,
  ],
  [
    `  const { ducks, crumbs, points } = server;
  server.text`,
    `  const { ducks, crumbs, points } = server;
  // The last second is remembered.
  server.past.push({
    time: server.number * STEP,
    ducks: structuredClone(ducks),
  });
  if (server.past.length > 60) server.past.shift();
  server.text`,
  ],
);

// ---------- 7: Coming and going ----------
const server16 = swap(
  server15,
  [
    `listen("server", (message, from) => {
`,
    `listen("server", (message, from) => {
  // Who was sent away cannot give orders any more.
  if (!server.ducks[from] && message.type !== "hello") {
    send("server", from, { type: "out" });
    return;
  }
  server.heard[from] = now;
`,
  ],
  [
    `  past: [],
`,
    `  past: [],
  heard: {},
`,
  ],
  [
    `  // The server looks for itself`,
    `  for (const [who, time] of Object.entries(server.heard)) {
    server.ducks[who].away = now - time > 1000;
    if (now - time > 6000) leave(who);
  }
  // The server looks for itself`,
  ],
  [
    `// Who is wet?`,
    `// Nothing of this player may stay behind.
function leave(who) {
  for (const list of ["ducks", "points", "done", "known", "heard"])
    delete server[list][who];
}

// Who is wet?`,
  ],
  [
    `  server.text = \`A \${points.A}, B \${points.B}\`;`,
    `  server.text = Object.entries(points)
    .map(([who, count]) => \`\${who} \${count}\`)
    .join(", ");`,
  ],
);
const client16 = swap(client14, [
  `    if (message.type === "got")`,
  `    if (message.type === "out") me.text = "You are out";
    if (message.type === "got")`,
]);
const client18 = swap(
  client16,
  [
    `  send(name, "server", { type: "hello" });
`,
    `  let key; // Proves who this player is
  let heard = -1000; // When the last news came
`,
  ],
  [
    `  me.step = () => {
`,
    `  me.step = () => {
    // Nothing heard for a second? Then it says hello again, twice in a second.
    if (now - heard > 1000) {
      me.text = "No connection";
      time = undefined;
      me.own = undefined;
      if (Math.round(now / STEP) % 30 === 1)
        send(name, "server", { type: "hello", key });
      return;
    }
`,
  ],
  [
    `      newest = message.number;
`,
    `      newest = message.number;
      heard = now;
`,
  ],
  [
    `    if (message.type === "got")`,
    `    if (message.type === "welcome") key = message.key;
    if (message.type === "got")`,
  ],
);
const server18 = swap(
  server16,
  [
    `  if (message.type === "hello") {
    const place = Object.keys(server.ducks).length;
    server.ducks[from] = { x: 60 + place * 120, y: 70, look: 1 };
    server.points[from] = 0;
  }
`,
    `  if (message.type === "hello") welcome(from, message.key);
`,
  ],
  [
    `// Nothing of this player may stay behind.
function leave(who) {
`,
    `// Who knows the key of a player gets this duck and its points back.
function welcome(who, key) {
  if (!server.ducks[who]) {
    const old = server.gone[key];
    const place = who === "A" ? 60 : 180;
    server.ducks[who] = old?.duck ?? { x: place, y: 70, look: 1 };
    server.points[who] = old?.points ?? 0;
    server.keys[who] = old ? key : \`key\${Math.round(chance() * 1e9)}\`;
  }
  send("server", who, { type: "welcome", key: server.keys[who] });
}

// Only the list of those who are gone still knows this player.
function leave(who) {
  const [duck, points] = [server.ducks[who], server.points[who]];
  server.gone[server.keys[who]] = { duck, points };
`,
  ],
  [
    `  heard: {},
`,
    `  heard: {},
  keys: {},
  gone: {},
`,
  ],
);

// ---------- 8: A whole round ----------
const client19 = swap(
  client18,
  [
    `      const order = { type: "keys", number: ++orders, keys: keysOf(name) };`,
    `      const keys = me.phase === "play" ? keysOf(name) : { x: 0, y: 0 };
      const order = { type: "keys", number: ++orders, keys };`,
  ],
  [
    `open.push({ type: "splash", id: ++last, time });`,
    `{
      const type = me.phase === "play" ? "splash" : "ready";
      open.push({ type, id: ++last, time });
    }`,
  ],
  [
    `      me.crumbs = message.news.crumbs;
`,
    `      me.crumbs = message.news.crumbs;
      me.phase = message.news.phase;
      me.text = message.news.sign;
`,
  ],
  [
    `    if (message.type === "pong")
      me.text = \`ping \${Math.round(now - message.time)} ms\`;
`,
    "",
  ],
  [
    `    if (now - asked >= 500) {
      asked = now;
      send(name, "server", { type: "ping", time: now });
    }
`,
    "",
  ],
  [
    `  let asked = 0; // When it last asked for the time of the way
`,
    "",
  ],
);
const round = `// A round: everybody is ready, three seconds to breathe, twenty seconds to play.
const round = { phase: "lobby", ready: new Set(), end: 0 };

function ready(who) {
  if (round.phase === "end") enter("lobby");
  if (round.phase !== "lobby") return;
  round.ready.add(who);
  const all = Object.keys(server.ducks);
  if (all.length > 1 && all.every((one) => round.ready.has(one)))
    enter("count", 3);
}

function enter(phase, seconds = 0) {
  round.phase = phase;
  round.end = now + seconds * 1000;
  if (phase === "lobby") round.ready.clear();
  if (phase === "count")
    for (const who of Object.keys(server.points)) server.points[who] = 0;
}

// Only the server has a clock for the round.
function roundStep() {
  if (round.phase === "count" && now >= round.end) enter("play", 20);
  if (round.phase === "play" && now >= round.end) enter("end");
}

// What stands below the pond of every player
function sign() {
  const left = Math.ceil((round.end - now) / 1000);
  if (round.phase === "count") return \`starts in \${left}\`;
  if (round.phase === "play") return \`\${server.text}, \${left} s\`;
  if (round.phase === "lobby") return \`Space: ready (\${round.ready.size})\`;
  const [first, second] = Object.entries(server.points).sort(
    (a, b) => b[1] - a[1],
  );
  if (first[1] === second?.[1]) return "Nobody wins";
  return \`\${first[0]} wins, \${server.text}\`;
}
`;
const server19 = swap(
  server18,
  [
    `  if (message.type === "ping")
    send("server", from, { type: "pong", time: message.time });
`,
    `  if (message.type === "ready" && isNew(from, message.id)) ready(from);
`,
  ],
  [
    `  server.number += 1;
`,
    `  server.number += 1;
  roundStep();
`,
  ],
  [
    `    if (crumb >= 0) eat`,
    `    if (crumb >= 0 && round.phase === "play") eat`,
  ],
  [
    `  const news = rounded({ ducks, crumbs });`,
    `  const news = rounded({ ducks, crumbs, phase: round.phase, sign: sign() });`,
  ],
);
const steps20 =
  main5.slice(0, main5.indexOf("// On a fast screen")).trimEnd() + "\n";
const main20 = `// Draws the pictures, and lets the steps follow the clock.
${main5.slice(main5.indexOf("// On a fast screen"))}`;
const test20 = `// Two robots play a whole round in a bad network, without any picture.
net.delay = 250;
net.loss = 0.2;
const TURNS = [
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 0, y: -1 },
  { x: 0, y: 0 },
];
function keysOf(name) {
  const slow = name === "A" ? 700 : 900;
  return TURNS[Math.floor(now / slow) % TURNS.length];
}
function pressed(name) {
  if (round.phase === "end") return false;
  return Math.round(now / STEP) % 200 === (name === "A" ? 50 : 120);
}

// How often does a duck jump more than 6 pixels in the picture of player B?
const jumps = { A: 0, B: 0 };
let before = {};
for (let i = 0; i < 60 * 40; i++) {
  step();
  const { ducks } = players[1];
  for (const who of ["A", "B"])
    if (ducks[who] && before[who] && way(ducks[who], before[who]) > 6)
      jumps[who] += 1;
  before = structuredClone(ducks);
}
function way(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

const rules = [
  ["The round is over", round.phase === "end"],
  ["Both read the same result", players[0].text === players[1].text],
  [\`The other duck seldom jumps (\${jumps.A} of 8)\`, jumps.A <= 8],
  [\`The own duck seldom jumps (\${jumps.B} of 8)\`, jumps.B <= 8],
  [
    \`Letters in a second: \${Math.round(net.letters / 40)} of 16000\`,
    net.letters / 40 <= 16000,
  ],
];
document.getElementById("panel").textContent = [
  players[0].text,
  "",
  ...rules.map(([name, good]) => \`\${good ? "✓" : "✗"} \${name}\`),
].join("\\n");
`;
const testPage = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Network test</title>
    <link rel="stylesheet" href="page.css" />
  </head>
  <body>
    <pre id="panel">Working …</pre>
SCRIPTS
  </body>
</html>
`;

// ---------- The projects ----------
const base = { "net.js": net, "page.js": page, "page.css": css };
const names = (before, after) => [
  "net.js",
  "page.js",
  ...before,
  "server.js",
  "client.js",
  ...after,
];
const first = names([], ["cheat.js", "main.js"]);
const second = names([], ["cheat.js", "meter.js", "main.js"]);
const third = names(["rules.js"], ["cheat.js", "meter.js", "main.js"]);
const last = names(
  ["rules.js", "round.js"],
  ["cheat.js", "meter.js", "steps.js", "main.js"],
);
const cable = `
      <button id="cable">Cable of player B: in</button>`;
export const stages = [
  [
    "1-s1",
    {
      ...{ ...base, "index.html": html(first), "server.js": server0 },
      ...{ "client.js": client0, "cheat.js": cheat1, "main.js": main1 },
    },
    { "client.js": client1, "server.js": server1 },
  ],
  ["1-s2", {}, { "client.js": client2, "server.js": server2 }],
  ["2-s1", {}, { "client.js": client3, "server.js": server3 }],
  [
    "2-s2",
    { "client.js": client4, "server.js": server4, "cheat.js": cheat4 },
    { "client.js": client5, "server.js": server5 },
  ],
  [
    "3-s1",
    {
      ...{ "index.html": html(second), "main.js": main5, "meter.js": meter },
      "server.js": news5,
    },
    { "client.js": client6, "server.js": server6 },
  ],
  ["3-s2", {}, { "client.js": client7, "server.js": server7 }],
  ["4-s1", {}, { "server.js": server8 }],
  [
    "4-s2",
    { "client.js": client9, "server.js": server9 },
    { "client.js": client10, "server.js": server10 },
  ],
  ["5-s1", {}, { "client.js": client11 }],
  [
    "5-s2",
    {
      ...{ "index.html": html(third), "rules.js": rules12 },
      "server.js": server12,
    },
    { "client.js": client12 },
  ],
  [
    "6-s1",
    { "cheat.js": cheat13 },
    { "client.js": client13, "server.js": server13 },
  ],
  [
    "6-s2",
    { "client.js": client14, "server.js": server14, "rules.js": rules14 },
    { "server.js": server15 },
  ],
  [
    "7-s1",
    { "index.html": html(third, cable) },
    { "client.js": client16, "server.js": server16 },
  ],
  ["7-s2", {}, { "client.js": client18, "server.js": server18 }],
  [
    "8-s1",
    {
      "steps.js": steps20,
      "main.js": main20,
      "index.html": html(
        last.filter((name) => name !== "round.js"),
        cable,
      ),
    },
    {
      ...{ "index.html": html(last, cable), "round.js": round },
      ...{ "client.js": client19, "server.js": server19 },
    },
  ],
  [
    "8-s2",
    {},
    {
      "test.html": testPage.replace(
        "SCRIPTS",
        [
          "net.js",
          "rules.js",
          "round.js",
          "server.js",
          "client.js",
          "steps.js",
          "test.js",
        ]
          .map((name) => `    <script src="${name}"></script>`)
          .join("\n"),
      ),
      "test.js": test20,
    },
  ],
];
export const projects = {};
let files = {};
for (const [task, added, made] of stages) {
  const start = { ...files, ...added };
  files = { ...start, ...made };
  projects[task] = { start, end: files };
}
