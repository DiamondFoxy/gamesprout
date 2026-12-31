// The website of the course Building a Game Dev Portfolio, at every stage. It belongs to
// Nila Reed, a made-up person with three made-up games. Everything opens from a folder,
// without a server. All pictures are drawn here, and the video was filmed from the game
// Lantern Moth, which is in the site, too (scripts/art/make-portfolio.mjs).
import { readFileSync } from "node:fs";

// ---------- Pictures of the three games ----------
const svg = (content, width = 640, height = 360) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${content}\n</svg>\n`;
const stars = (count, seed) =>
  Array.from({ length: count }, (_, i) => {
    const x = (i * 173 + seed * 61) % 640;
    const y = (i * 97 + seed * 37) % 200;
    return `<circle cx="${x}" cy="${y}" r="${1 + (i % 3) * 0.5}"/>`;
  }).join("");
const moth = svg(
  `<rect width="640" height="360" fill="#1d2145"/><g fill="#cfd5ff">${stars(40, 3)}</g>
<path d="M0 300q160-60 320-20t320-10v90H0z" fill="#12152e"/>
<g fill="#ffd27a"><circle cx="455" cy="150" r="60" fill-opacity=".18"/><circle cx="455" cy="150" r="34" fill-opacity=".35"/><rect x="441" y="130" width="28" height="40" rx="8"/></g>
<path d="M455 60v66M439 128h32M439 172h32" stroke="#6b5230" stroke-width="6"/>
<g fill="#f3e9ff"><ellipse cx="222" cy="188" rx="34" ry="22" transform="rotate(-28 222 188)"/><ellipse cx="272" cy="188" rx="34" ry="22" transform="rotate(28 272 188)"/></g><ellipse cx="247" cy="194" rx="8" ry="22" fill="#8d79b8"/>`,
);
const tea = svg(
  `<rect width="640" height="360" fill="#f3d9b8"/><path d="M0 270h640v90H0z" fill="#8a5a3c"/>
<g fill="#fff8ec"><path d="M90 60h130v110H90z"/></g><path d="M155 60v110M90 115h130" stroke="#c99f73" stroke-width="6"/>
<g fill="#3f8f86"><path d="M270 180h120v70q0 24-24 24h-72q-24 0-24-24z"/><path d="M262 168h136v14H262z"/><circle cx="330" cy="160" r="9"/></g>
<path d="M390 196q46-6 44-44" fill="none" stroke="#3f8f86" stroke-width="16"/>
<g fill="none" stroke="#fff8ec" stroke-width="7" stroke-linecap="round"><path d="M448 128q-14-18 0-34t0-34"/><path d="M476 134q-14-18 0-34t0-34"/></g>
<g fill="#d9705a"><path d="M480 236h70v24q0 14-14 14h-42q-14 0-14-14z"/></g>`,
);
const rails = svg(
  `<rect width="640" height="360" fill="#a9d8c6"/><path d="M0 210q150-90 320-30t320-40v220H0z" fill="#5fa777"/>
<path d="M0 292h640" stroke="#5a4636" stroke-width="8"/><g fill="#5a4636">${Array.from({ length: 16 }, (_, i) => `<rect x="${i * 42 + 4}" y="296" width="12" height="16"/>`).join("")}</g>
<g><rect x="180" y="200" width="150" height="70" rx="10" fill="#d9584a"/><rect x="340" y="216" width="120" height="54" rx="8" fill="#f0b649"/><rect x="196" y="214" width="36" height="28" rx="4" fill="#fff4dc"/><rect x="246" y="214" width="36" height="28" rx="4" fill="#fff4dc"/></g>
<g fill="#33303c"><circle cx="212" cy="276" r="15"/><circle cx="298" cy="276" r="15"/><circle cx="370" cy="276" r="13"/><circle cx="432" cy="276" r="13"/></g>`,
);
const sketch = svg(
  `<rect width="640" height="360" fill="#1d2145"/><g fill="#cfd5ff">${stars(40, 3)}</g>
<g fill="#ffd27a">${[90, 170, 250, 330, 410, 490, 570].map((x, i) => `<rect x="${x}" y="${80 + ((i * 67) % 170)}" width="20" height="28" rx="6"/>`).join("")}</g>
<g fill="#ff7d7d">${[60, 200, 300, 460, 540].map((x, i) => `<circle cx="${x}" cy="${120 + ((i * 83) % 150)}" r="16"/>`).join("")}</g>
<g fill="#f3e9ff"><ellipse cx="312" cy="198" rx="14" ry="9" transform="rotate(-28 312 198)"/><ellipse cx="332" cy="198" rx="14" ry="9" transform="rotate(28 332 198)"/></g>`,
);
const pictures = {
  "pictures/lantern-moth.svg": moth,
  "pictures/tea-for-ghosts.svg": tea,
  "pictures/tiny-rails.svg": rails,
};

// ---------- The game that visitors can play ----------
const moths = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Lantern Moth</title>
    <style>
        body { margin: 0; background: #1d2145; }
        canvas { display: block; width: 100%; height: 100vh; object-fit: contain; }
    </style>
</head>
<body>
    <canvas width="640" height="360" tabindex="0" aria-label="Lantern Moth, a game for the arrow keys, the mouse or a finger"></canvas>
    <script src="game.js"></script>
</body>
</html>
`;
const mothGame = `// Lantern Moth: fly to the lanterns before the night is over.
const field = document.querySelector("canvas");
const pen = field.getContext("2d");
const keys = new Set();
const moth = { x: 320, y: 180 };
let lantern = { x: 480, y: 120 };
let lights = 0;
let left = 30; // Seconds of the night
let goal; // Where the mouse or the finger is
let before = performance.now();

addEventListener("keydown", (event) => {
    if (event.key.startsWith("Arrow")) event.preventDefault();
    keys.add(event.key);
    goal = undefined;
    if (left <= 0 && event.key === "Enter") again();
});
addEventListener("keyup", (event) => keys.delete(event.key));
addEventListener("blur", () => keys.clear());
field.addEventListener("pointermove", point);
field.addEventListener("pointerdown", (event) => (left <= 0 ? again() : point(event)));

function point(event) {
    const box = field.getBoundingClientRect();
    const size = Math.min(box.width / 640, box.height / 360);
    goal = {
        x: (event.clientX - box.left - box.width / 2) / size + 320,
        y: (event.clientY - box.top - box.height / 2) / size + 180,
    };
}

function again() {
    lights = 0;
    left = 30;
}

function update(time) {
    if (left <= 0) return;
    left -= time;
    let right = keys.has("ArrowRight") - keys.has("ArrowLeft");
    let down = keys.has("ArrowDown") - keys.has("ArrowUp");
    if (goal) [right, down] = [goal.x - moth.x, goal.y - moth.y];
    const far = Math.hypot(right, down);
    if (far > (goal ? 4 : 0)) {
        moth.x = Math.min(620, Math.max(20, moth.x + (right / far) * 230 * time));
        moth.y = Math.min(340, Math.max(20, moth.y + (down / far) * 230 * time));
    }
    if (Math.hypot(moth.x - lantern.x, moth.y - lantern.y) < 34) {
        lights += 1;
        // The next one is always on the other side
        lantern = { x: (lantern.x + 320 + ((lights * 71) % 90)) % 560 + 40, y: 60 + ((lights * 97) % 240) };
    }
}

function draw(now) {
    pen.fillStyle = "#1d2145";
    pen.fillRect(0, 0, 640, 360);
    pen.fillStyle = "#cfd5ff";
    for (let i = 0; i < 40; i++) pen.fillRect((i * 173) % 640, (i * 97) % 300, 2, 2);
    const glow = pen.createRadialGradient(lantern.x, lantern.y, 4, lantern.x, lantern.y, 60);
    glow.addColorStop(0, "#ffd27a");
    glow.addColorStop(1, "#ffd27a00");
    pen.fillStyle = glow;
    pen.fillRect(lantern.x - 60, lantern.y - 60, 120, 120);
    pen.fillStyle = "#ffd27a";
    pen.fillRect(lantern.x - 9, lantern.y - 13, 18, 26);
    const wing = 0.5 + 0.4 * Math.sin(now / 45);
    pen.fillStyle = "#f3e9ff";
    for (const side of [-1, 1]) {
        pen.beginPath();
        pen.ellipse(moth.x + side * 12, moth.y - 3, 14, 9, side * wing, 0, 7);
        pen.fill();
    }
    pen.fillStyle = "#8d79b8";
    pen.fillRect(moth.x - 3, moth.y - 9, 6, 20);
    pen.fillStyle = "#ffffff";
    pen.font = "20px sans-serif";
    pen.fillText("Lights: " + lights, 16, 30);
    pen.fillText("Night: " + Math.max(0, Math.ceil(left)), 540, 30);
    if (left <= 0) pen.fillText("The sun is up. Press Enter or tap to fly again.", 105, 180);
}

function frame(now) {
    update(Math.min(0.05, (now - before) / 1000));
    before = now;
    draw(now);
    requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
`;
const playable = { "play/index.html": moths, "play/game.js": mothGame };
const video = () =>
  new Uint8Array(
    readFileSync(new URL("./portfolio/lantern-moth.mp4", import.meta.url)),
  );

// ---------- The pages ----------
/** Puts the lines of a block deeper. */
const deep = (text, by) => text.replace(/^(?=.)/gm, " ".repeat(by));
const page = ({
  title,
  about,
  top,
  main,
  end,
  viewport,
  style,
  scripts,
  skip,
}) =>
  `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
${viewport ? '    <meta name="viewport" content="width=device-width, initial-scale=1">\n' : ""}    <title>${title}</title>
${about ? `    <meta name="description" content="${about}">\n` : ""}${style ? '    <link rel="stylesheet" href="style.css">\n' : ""}</head>
<body>
${skip ? '    <a class="skip" href="#main">Skip to the games</a>\n' : ""}    <header>
${deep(top, 8)}
    </header>
    <main${skip ? ' id="main"' : ""}>
${deep(main, 8)}
    </main>
${end ? `    <footer>\n${deep(end, 8)}\n    </footer>\n` : ""}${(scripts ?? []).map((name) => `    <script src="${name}"></script>\n`).join("")}</body>
</html>
`;
const hello = `<h1>Nila Reed</h1>
<p>I make small, quiet games in Godot. I like the moment when a rule becomes a feeling.</p>`;
const games = [
  {
    id: "lantern-moth",
    title: "Lantern Moth",
    text: "Fly from light to light before the sun comes up. One rule, thirty seconds.",
    facts: "Solo, 3 weeks, JavaScript",
    alt: "A white moth flies towards a glowing lantern at night.",
  },
  {
    id: "tea-for-ghosts",
    title: "Tea for Ghosts",
    text: "Brew the tea that each ghost remembers. A puzzle about listening.",
    facts: "Team of 3, 2 months, Godot",
    alt: "A green teapot steams on a wooden table beside a red cup.",
  },
  {
    id: "tiny-rails",
    title: "Tiny Rails",
    text: "Lay the track while the train is already on its way.",
    facts: "Game jam, 48 hours, Godot",
    alt: "A small red train with a yellow wagon drives through green hills.",
  },
];
const cards = ({ picture, alt, lazy, link, video: moving } = {}) =>
  `<h2>Three games</h2>
<div class="games">
${games
  .map(({ id, title, text, facts, alt: words }, i) => {
    const heading = link && !i ? `<a href="${id}.html">${title}</a>` : title;
    const shown =
      moving && !i
        ? `    <video src="video/${id}.mp4" poster="pictures/${id}.svg" width="640" height="360" muted loop playsinline controls aria-label="${words}"></video>\n`
        : picture
          ? `    <img src="pictures/${id}.svg" alt="${alt ? words : ""}"${lazy ? ` width="640" height="360"${i ? ' loading="lazy"' : ""}` : ""}>\n`
          : "";
    return `    <article>\n${deep(shown ? shown.replace(/^ {4}/, "") : "", 8)}        <h3>${heading}</h3>\n        <p>${text}</p>\n        <p class="facts">${facts}</p>\n    </article>`;
  })
  .join("\n")}
</div>`;

// ---------- The look ----------
const colors = `:root {
    --paper: #fbf7f0;
    --ink: #2b2540;
    --soft: #655d7a;
    --accent: #8a3b12;
    --card: #ffffff;
}
`;
const base = `
body {
    margin: 0 auto;
    max-width: 1000px;
    padding: 24px;
    background: var(--paper);
    color: var(--ink);
    font: 18px/1.6 system-ui, sans-serif;
}

h1 {
    margin: 32px 0 0;
    font-size: 48px;
    line-height: 1.1;
}

a {
    color: var(--accent);
}

.facts {
    color: var(--soft);
    font-size: 15px;
}
`;
const cardLook = (columns) => `
.games {
    display: grid;
    grid-template-columns: ${columns};
    gap: 24px;
}

article {
    overflow: hidden;
    border-radius: 16px;
    background: var(--card);
    box-shadow: 0 4px 16px #2b254022;
}

article > h3,
article > p {
    margin: 12px 20px;
}
`;
const three = cardLook("1fr 1fr 1fr");
const fluid = cardLook("repeat(auto-fit, minmax(260px, 1fr))");
const media = `
img,
video {
    display: block;
    width: 100%;
    height: auto;
}
`;
const wide = `
h1 {
    font-size: clamp(32px, 8vw, 48px);
}
`;
const playLook = `
.play {
    position: relative;
    aspect-ratio: 16 / 9;
    background: #1d2145 url("pictures/lantern-moth.svg") center / cover;
}

.play iframe {
    width: 100%;
    height: 100%;
    border: 0;
}

.play button {
    position: absolute;
    inset: auto 0 24px;
    margin: auto;
    width: fit-content;
}

button,
.button {
    padding: 12px 24px;
    border: 0;
    border-radius: 999px;
    background: var(--accent);
    color: var(--paper);
    font: inherit;
    cursor: pointer;
}
`;
const compareLook = `
.compare {
    position: relative;
}

.compare img:last-of-type {
    position: absolute;
    inset: 0;
    clip-path: inset(0 0 0 var(--cut, 50%));
}

.compare + label input {
    width: 100%;
}
`;
const focusLook = `
:focus-visible {
    outline: 3px solid var(--accent);
    outline-offset: 3px;
}

.skip {
    position: absolute;
    left: -999px;
}

.skip:focus {
    left: 24px;
}
`;
const nightLook = `
@media (prefers-color-scheme: dark) {
    :root {
        --paper: #1c1830;
        --ink: #f4efff;
        --soft: #b9b0d0;
        --accent: #ffc48a;
        --card: #2a2445;
    }
}

@media (prefers-reduced-motion: no-preference) {
    article {
        transition: transform 0.2s;
    }

    article:hover {
        transform: translateY(-4px);
    }
}
`;
const printLook = `
@media print {
    nav,
    .play,
    .button {
        display: none;
    }

    body {
        font-size: 12pt;
    }
}
`;

// ---------- Scripts ----------
const playScript = `// The game loads only when somebody wants to play it.
const place = document.querySelector(".play");
place.querySelector("button").addEventListener("click", () => {
    const frame = document.createElement("iframe");
    frame.src = "play/index.html";
    frame.title = "Lantern Moth";
    frame.addEventListener("load", () => frame.focus());
    place.replaceChildren(frame);
});
`;
const compareScript = `
// The slider decides how much of the second picture can be seen.
const compare = document.querySelector(".compare");
document.querySelector("#cut").addEventListener("input", (event) => {
    compare.style.setProperty("--cut", event.target.value + "%");
});
`;
const check = `// Add ?check to the address of a page, and it is checked for common mistakes.
if (location.search === "?check") addEventListener("load", checkPage);

async function checkPage() {
    const wrong = [];
    const all = (what) => [...document.querySelectorAll(what)];

    if (!document.querySelector("meta[name=viewport]")) wrong.push("The page does not fit on a phone: no viewport");
    if (!document.querySelector("meta[name=description]")) wrong.push("No description for search engines");
    if (all("h1").length !== 1) wrong.push("There should be exactly one h1");
    for (const image of all("img")) {
        if (!image.alt) wrong.push("No words for the picture " + image.getAttribute("src"));
        if (image.loading !== "lazy" && !image.naturalWidth) wrong.push("Missing picture: " + image.getAttribute("src"));
    }
    for (const link of all("a")) {
        const goal = link.getAttribute("href");
        if (!goal || goal === "#") wrong.push("This link goes nowhere: " + link.textContent);
        if (/^(here|click here|link)$/i.test(link.textContent.trim())) wrong.push("A link needs better words than: " + link.textContent);
        if (goal?.endsWith(".html") && !(await opens(goal))) wrong.push("This page is missing: " + goal);
    }

    const list = document.createElement("ol");
    list.className = "check";
    for (const text of wrong.length ? wrong : ["Nothing found. Now ask a person."]) {
        const item = document.createElement("li");
        item.textContent = text;
        list.append(item);
    }
    document.body.prepend(list);
}

// Opens a page in a hidden frame. That also works without a server.
function opens(goal) {
    return new Promise((answer) => {
        const frame = document.createElement("iframe");
        frame.hidden = true;
        frame.src = goal + "?here";
        addEventListener("message", (event) => event.source === frame.contentWindow && answer(true));
        setTimeout(() => answer(false), 1500);
        document.body.append(frame);
    });
}
if (location.search === "?here") parent.postMessage("here", "*");
`;
const checkLook = `
.check {
    padding: 16px 40px;
    border: 3px solid var(--accent);
    border-radius: 16px;
}
`;

// ---------- The page of one game ----------
const back = `<nav><a href="index.html">All games</a></nav>`;
const story = ({ play, compare, credits }) => `<h1>Lantern Moth</h1>
<p class="facts">Solo, 3 weeks, JavaScript, March 2026</p>
${
  play
    ? `<div class="play">
    <button>Play for 30 seconds</button>
</div>
<p>Arrow keys, mouse or finger.</p>
`
    : `<img src="pictures/lantern-moth.svg" width="640" height="360" alt="${games[0].alt}">
`
}<h2>The question</h2>
<p>Can a game with one rule still make you nervous? I wanted a game that is understood in three seconds, without a word.</p>
<h2>What I did</h2>
<ul>
    <li>Movement that feels light: the moth is fast, but the lanterns are far apart.</li>
    <li>One lantern at a time, always on the other side of the night.</li>
    <li>Everything drawn by code, so the whole game is smaller than one photo.</li>
</ul>
${
  compare
    ? `<h2>The decision</h2>
<p>The first version had seven lanterns and five enemies. Four of six testers looked at the wrong thing. I took out all enemies, and the clock became the danger.</p>
<div class="compare">
    <img src="pictures/lantern-moth.svg" width="640" height="360" alt="After: one lantern and one moth.">
    <img src="pictures/first-version.svg" width="640" height="360" alt="Before: seven lanterns, five red enemies and a tiny moth.">
</div>
<label>Before and after <input id="cut" type="range" min="0" max="100" value="50"></label>
`
    : ""
}<h2>What came of it</h2>
<p>All six testers understood the second version without help. Next time, I will test on the third day, and not in the third week.</p>${
  credits
    ? `
<h2>Who did what</h2>
<ul>
    <li>Idea, code and pictures: Nila Reed</li>
    <li>Tests: six people from my course</li>
    <li>No music, and no material from others</li>
</ul>`
    : ""
}`;
const contact = `<h2>Say hello</h2>
<p>I am looking for a first job or an internship in game programming.</p>
<p><a class="button" href="mailto:nila@example.com">Write to nila@example.com</a></p>
<p><a href="about.html">About me, on one page</a></p>`;
const aboutMe = `<h1>Nila Reed</h1>
<p>Game programmer for small teams. <a href="mailto:nila@example.com">nila@example.com</a></p>
<h2>What I can do</h2>
<ul>
    <li>Godot and GDScript: two finished games</li>
    <li>JavaScript: one finished game, and this website</li>
    <li>Testing with players, and changing my mind afterwards</li>
</ul>
<h2>What I have done</h2>
<ul>
    <li>2026: Lantern Moth, solo</li>
    <li>2025: Tea for Ghosts, all code in a team of three</li>
    <li>2025: Tiny Rails, a game jam in 48 hours</li>
</ul>`;

/** The page before the check: a picture without words, and a link with a mistake. */
const careless = (home) =>
  home
    .replace(`alt="${games[2].alt}"`, 'alt=""')
    .replace('href="about.html"', 'href="abuot.html"');

// ---------- From task to task ----------
const text =
  "Nila Reed makes small, quiet games. Play one of them in 30 seconds.";
const home = (more) =>
  page({
    title: "Nila Reed, game developer",
    about: text,
    top: hello,
    ...more,
  });
const moth1 = (more, parts = {}) =>
  page({
    title: "Lantern Moth, a game by Nila Reed",
    about: "How a game with one rule got better when its enemies were gone.",
    ...{ top: back, main: story(parts), viewport: true, style: true, ...more },
  });
const full = { picture: true, alt: true, lazy: true };
const shown = { viewport: true, style: true };
const look3 = colors + base + fluid + media + wide;
const stages = [
  [
    "1-s1",
    { "index.html": home({ main: "<p>My games will be here soon.</p>" }) },
  ],
  ["1-s2", { "index.html": home({ main: cards() }) }],
  [
    "2-s1",
    {
      "index.html": home({ main: cards(), style: true }),
      "style.css": colors + base,
    },
  ],
  [
    "2-s2",
    {
      "index.html": home({ main: cards({ picture: true }), style: true }),
      "style.css": colors + base + three + media,
    },
  ],
  [
    "3-s1",
    {
      "index.html": home({ main: cards({ picture: true }), ...shown }),
      "style.css": look3,
    },
  ],
  ["3-s2", { "index.html": home({ main: cards(full), ...shown }) }],
  [
    "4-s1",
    { "index.html": home({ main: cards({ ...full, video: true }), ...shown }) },
  ],
  [
    "4-s2",
    {
      "index.html": home({
        main: cards({ ...full, video: true, link: true }),
        ...shown,
      }),
      "lantern-moth.html": moth1({
        main: `<h1>Lantern Moth</h1>
<div class="play">
    <button>Play for 30 seconds</button>
</div>
<p>Arrow keys, mouse or finger.</p>`,
        scripts: ["page.js"],
      }),
      "style.css": look3 + playLook,
      "page.js": playScript,
    },
  ],
  [
    "5-s1",
    { "lantern-moth.html": moth1({ scripts: ["page.js"] }, { play: true }) },
  ],
  [
    "5-s2",
    {
      "lantern-moth.html": moth1(
        { scripts: ["page.js"] },
        { play: true, compare: true },
      ),
      "style.css": look3 + playLook + compareLook,
      "page.js": playScript + compareScript,
    },
  ],
  [
    "6-s1",
    {
      "lantern-moth.html": moth1(
        { scripts: ["page.js"] },
        { play: true, compare: true, credits: true },
      ),
    },
  ],
  [
    "6-s2",
    {
      "index.html": home({
        main: cards({ ...full, video: true, link: true }),
        end: contact,
        ...shown,
      }),
      "about.html": page({
        title: "About Nila Reed",
        about: "What Nila Reed can do, on one page.",
        top: back,
        main: aboutMe,
        ...shown,
      }),
      "style.css": look3 + playLook + compareLook + printLook,
    },
  ],
  [
    "7-s1",
    {
      "index.html": home({
        main: cards({ ...full, video: true, link: true }),
        end: contact,
        skip: true,
        ...shown,
      }),
      "style.css": look3 + playLook + compareLook + printLook + focusLook,
    },
  ],
  [
    "7-s2",
    {
      "style.css":
        look3 + playLook + compareLook + printLook + focusLook + nightLook,
    },
  ],
  [
    "8-s1",
    {
      "index.html": home({
        main: cards({ ...full, video: true, link: true }),
        end: contact,
        skip: true,
        scripts: ["check.js"],
        ...shown,
      }),
      "lantern-moth.html": moth1(
        { scripts: ["page.js", "check.js"] },
        { play: true, compare: true, credits: true },
      ),
      "about.html": page({
        title: "About Nila Reed",
        about: "What Nila Reed can do, on one page.",
        top: back,
        main: aboutMe,
        scripts: ["check.js"],
        ...shown,
      }),
      "check.js": check,
      "style.css":
        look3 +
        playLook +
        compareLook +
        printLook +
        focusLook +
        nightLook +
        checkLook,
    },
  ],
  [
    "8-s2",
    {
      "index.html": home({
        main: cards({ ...full, video: true, link: true }),
        end: contact,
        skip: true,
        scripts: ["check.js"],
        ...shown,
        top: `${hello}
<p><a class="button" href="lantern-moth.html">Play a game now</a></p>`,
      }),
    },
  ],
];
export { games, mothGame, moths, pictures };
export const course = "building-a-game-dev-portfolio";
/** The website of each task, at its start and at its end. */
export function projectsOf(film = video()) {
  const given = {
    "2-s2": pictures,
    "4-s1": { "video/lantern-moth.mp4": film },
    "4-s2": playable,
    "5-s2": { "pictures/first-version.svg": sketch },
  };
  const projects = {};
  let now = {};
  for (const [task, files] of stages) {
    const start = { ...now, ...given[task] };
    if (task === "8-s1") start["index.html"] = careless(start["index.html"]);
    now = { ...start, ...files };
    projects[task] = { start, end: now };
  }
  return projects;
}
