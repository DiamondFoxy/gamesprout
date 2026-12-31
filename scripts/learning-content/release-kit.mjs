// The files of the course Publishing & Monetization, at every stage. It is the release kit
// of Lantern Moth, the small made-up game of Nila Reed (portfolio-site.mjs). Learners write
// the lists and texts, and the pages of the kit show them and say what is wrong. All pages
// open from the folder. The people, the numbers and the prices are made up.
import { mothGame, moths } from "./portfolio-site.mjs";

export const course = "publishing-monetization";

// ---------- What all pages of the kit share ----------
const kitCss = `:root {
    --paper: #fbf7f0;
    --ink: #2b2540;
    --soft: #6a6380;
    --accent: #8a3b12;
    --card: #ffffff;
}

body {
    margin: 0 auto;
    max-width: 960px;
    padding: 24px;
    background: var(--paper);
    color: var(--ink);
    font: 18px/1.5 system-ui, sans-serif;
}

h1 {
    margin: 0 0 8px;
    line-height: 1.2;
}

table {
    width: 100%;
    border-collapse: collapse;
    background: var(--card);
}

th,
td {
    padding: 8px 12px;
    border-bottom: 1px solid #ddd5ea;
    text-align: left;
}

.notes {
    margin: 16px 0;
    padding: 12px 16px 12px 40px;
    border: 3px solid var(--accent);
    border-radius: 12px;
}

.notes.good {
    border-color: #2f7a5c;
}

.row {
    display: flex;
    flex-wrap: wrap;
    align-items: start;
    gap: 16px;
}

.tag {
    display: inline-block;
    margin: 4px 4px 0 0;
    padding: 2px 12px;
    border-radius: 999px;
    background: #e9e1f5;
}

.soft {
    color: var(--soft);
}

img {
    display: block;
    max-width: 100%;
    border-radius: 8px;
}

.bar {
    height: 20px;
    border-radius: 6px;
    background: var(--accent);
}
`;
const kitJs = `// Small helpers for all pages of the kit.
const main = document.querySelector("main");

function add(tag, text = "", inside = main) {
    const item = document.createElement(tag);
    item.textContent = text;
    inside.append(item);
    return item;
}

function table(head, rows) {
    const all = add("table");
    const first = add("tr", "", all);
    for (const text of head) add("th", text, first);
    for (const row of rows) {
        const line = add("tr", "", all);
        for (const text of row) add("td", text, line);
    }
    return all;
}

// Lists what is wrong, or says that nothing is.
function notes(wrong, good) {
    const list = add("ul");
    list.className = wrong.length ? "notes" : "notes good";
    for (const text of wrong.length ? wrong : [good]) add("li", text, list);
}
`;
const page = (title, data, script) => `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
    <link rel="stylesheet" href="kit/kit.css">
</head>
<body>
    <main></main>
    <script src="${data}"></script>
    <script src="kit/kit.js"></script>
    <script>
${script.trim().replace(/^(?=.)/gm, "        ")}
    </script>
</body>
</html>
`;

// ---------- The pages ----------
const storePage = page(
  "Store page",
  "store.js",
  `
const wrong = [];
add("h1", store.name);
const row = add("div");
row.className = "row";
if (store.pictures?.length) {
    const image = add("img", "", row);
    image.src = store.pictures[0].file;
    image.width = 480;
    image.alt = store.pictures[0].shows;
}
const words = add("div", "", row);
words.style.flex = "1 1 260px";
add("p", store.short, words);
add("p", store.short.length + " letters", words).className = "soft";
for (const tag of store.tags ?? []) add("span", tag, words).className = "tag";
if (store.pictures) {
    const strip = add("div");
    strip.className = "row";
    strip.style.marginTop = "16px";
    for (const { file, shows } of store.pictures.slice(1)) {
        const box = add("div", "", strip);
        box.style.width = "170px";
        const image = add("img", "", box);
        image.src = file;
        image.alt = shows;
        add("p", shows, box).className = "soft";
    }
}
for (const text of store.about ?? []) add("p", text);

if (store.short.length > 200) wrong.push("The short text is too long. Most people read only its start.");
for (const word of ["best", "amazing", "epic", "unique", "ultimate"])
    if (new RegExp("\\\\b" + word + "\\\\b", "i").test(store.short)) wrong.push("“" + word + "” says nothing about your game.");
if (!/\\byou\\b|^(fly|run|build|find|grow|catch)/i.test(store.short)) wrong.push("What does the player do? Begin with it.");
if (store.tags && (store.tags.length < 4 || store.tags.length > 8)) wrong.push("Take four to eight tags.");
for (const tag of store.tags ?? []) if (/^(game|fun|good|indie)$/i.test(tag)) wrong.push("The tag “" + tag + "” fits every game.");
if (store.pictures) {
    if (store.pictures.length < 5) wrong.push("Show at least five pictures.");
    if (/menu|title/i.test(store.pictures[0].shows)) wrong.push("The first picture shows no playing.");
    if (new Set(store.pictures.map((one) => one.shows)).size < store.pictures.length) wrong.push("Two pictures show the same thing.");
}
notes(wrong, "Nothing found. Now read it to somebody.");
`,
);
const sizesPage = page(
  "The small picture",
  "store.js",
  `
add("h1", "One picture, four sizes");
add("p", "Can you read the name in the last one?");
for (const width of [460, 231, 160, 100]) {
    const image = add("img");
    image.src = "pictures/cover.svg";
    image.alt = store.name;
    image.width = width;
    add("p", width + " wide").className = "soft";
}
`,
);
const payPage = page(
  "Ways to pay",
  "pay.js",
  `
add("h1", "Which way to pay fits this game?");
const names = Object.keys(ways);
const sum = (name) => questions.reduce((all, { weight }, i) => all + weight * ways[name][i], 0);
table(["", ...names], [
    ...questions.map(({ text, weight }, i) => [text + " (×" + weight + ")", ...names.map((name) => ways[name][i])]),
    ["Together", ...names.map(sum)],
]);
const order = names.toSorted((a, b) => sum(b) - sum(a));
const wrong = [];
if (questions.some(({ weight }) => !weight)) wrong.push("Some questions have no weight yet. How important are they to you?");
if (sum(order[0]) - sum(order[1]) < 3) wrong.push(order[0] + " and " + order[1] + " are close. Look at the most important question again.");
notes(wrong, order[0] + " fits best. Write down why, in one sentence.");
`,
);
const pricePage = page(
  "What is left of the price",
  "price.js",
  `
add("h1", "What is left of " + game.price.toFixed(2) + "?");
let rest = game.price;
const rows = [["Price", "", rest.toFixed(2)]];
for (const [name, next] of steps(game)) {
    rows.push([name, (next - rest).toFixed(2), next.toFixed(2)]);
    rest = next;
}
table(["Step", "Change", "Left"], rows);
const copies = Math.ceil(game.costs / rest);
add("p", "To pay costs of " + game.costs + ", you need to sell " + copies + " copies.");
for (const off of [0, 0.2, 0.5]) {
    const sale = steps({ ...game, price: game.price * (1 - off) }).at(-1)[1];
    const line = add("div", Math.round(off * 100) + "% off: " + sale.toFixed(2) + " left, " + Math.ceil(game.costs / sale) + " copies");
    const bar = add("div");
    bar.className = "bar";
    bar.style.width = (sale / game.price) * 100 + "%";
}
const wrong = [];
if (rest >= game.price) wrong.push("Nobody gets the whole price. What does the store keep?");
if (rest < 0) wrong.push("Less than nothing is left. Look at the signs.");
notes(wrong, "These are examples. Your store and your country have their own numbers.");
`,
);
const shopPage = page(
  "The shop in the game",
  "shop.js",
  `
add("h1", "Is this shop fair?");
table(["Thing", "Price", "What you get"], shop.map(({ name, price, gives }) => [name, price, gives]));
const wrong = [];
for (const { name, price, gives, random, chance, hours, wins } of shop) {
    if (!/^\\d+\\.\\d\\d$/.test(price)) wrong.push(name + ": say the price in money.");
    if (random && !chance) wrong.push(name + ": nobody knows what is inside, or how likely it is.");
    if (hours) wrong.push(name + ": a clock pushes people to pay without thinking.");
    if (wins) wrong.push(name + ": who pays wins. The others will leave.");
}
notes(wrong, "Nothing found. Would you show this shop to a child, and to its parents?");
`,
);
const tellPage = page(
  "What players must know",
  "tell.js",
  `
const wrong = [];
add("h1", "What is in the game?");
table(["Question", "Answer"], Object.entries(content));
add("h1", "Where does it come from?");
table(["Part", "Who made it", "Allowed by"], parts.map(({ name, by, licence }) => [name, by, licence]));
for (const [question, answer] of Object.entries(content)) if (!answer) wrong.push(question + " is not answered.");
for (const { name, by, licence } of parts) {
    if (!by) wrong.push(name + ": who made it?");
    if (!licence) wrong.push(name + ": may you use it?");
    else if (/non-?commercial|\\bNC\\b/i.test(licence)) wrong.push(name + ": this licence does not allow selling it.");
}
notes(wrong, "Nothing found. Keep this list for the questions of the store.");
`,
);
const bugsPage = page(
  "What to repair first",
  "bugs.js",
  `
add("h1", "What to repair first");
const sorted = bugs.map((bug) => ({ ...bug, score: score(bug) })).toSorted((a, b) => b.score - a.score);
table(["Score", "What happens", "Harm", "Seen by", "Before the release?"],
    sorted.map(({ score, text, harm, seen }) => [score, text, harm, seen + " of " + testers, mustRepair({ harm, seen, score }) ? "yes" : "later"]));
const must = sorted.filter(mustRepair);
const wrong = [];
if (new Set(sorted.map(({ score }) => score)).size === 1) wrong.push("All have the same score. Write the rule in score.");
if (bugs.some((bug) => bug.harm === 3 && !mustRepair({ ...bug, score: score(bug) }))) wrong.push("Something that stops the game is not repaired before the release.");
if (must.length === bugs.length) wrong.push("Everything is urgent. Then nothing is.");
notes(wrong, must.length + " of " + bugs.length + " before the release. The others wait for the next version.");
`,
);
const planPage = page(
  "The way to the release",
  "plan.js",
  `
const day = 24 * 60 * 60 * 1000;
const end = new Date(release + "T12:00:00Z");
const text = (date) => date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
add("h1", "Release on " + text(end));
const rows = tasks.toSorted((a, b) => b.before - a.before).map((task) => ({ ...task, from: new Date(end - task.before * day), to: new Date(end - (task.before - task.days) * day) }));
table(["Begin", "Ready", "What"], rows.map(({ from, to, what }) => [text(from), text(to), what]));
const wrong = [];
if ([0, 5, 6].includes(end.getUTCDay())) wrong.push("Released before or on a weekend. Who repairs it then?");
const find = (word) => tasks.find(({ what }) => what.toLowerCase().includes(word));
if (!find("store page") || find("store page").before < 14) wrong.push("The store page should be up for weeks, and some stores ask for it.");
if (!find("review")) wrong.push("The store looks at your page and your game first. Plan days for it.");
if (!find("free days")) wrong.push("There is no room for a surprise. Plan some free days.");
const after = tasks.filter(({ before }) => before <= 0);
if (!after.length) wrong.push("Nothing is planned for the days after the release.");
notes(wrong, "The plan has room. Now look only at the next task.");
`,
);
const numbersPage = page(
  "The first two weeks",
  "numbers.js",
  `
add("h1", "The first two weeks");
const all = (name) => days.reduce((sum, day) => sum + day[name], 0);
table(["", "Together"], [
    ["Saw the page", all("visits")],
    ["Bought the game", all("sold")],
    ["Gave it back", all("returned")],
    ["Buyers among visitors", percent(all("sold"), all("visits"))],
    ["Gave it back among buyers", percent(all("returned"), all("sold"))],
]);
const most = Math.max(...days.map((day) => day.sold));
const chart = add("div");
chart.style.cssText = "display:flex;align-items:end;gap:6px;height:190px;margin:16px 0";
days.forEach(({ sold, note }, i) => {
    const box = add("div", sold, chart);
    box.style.cssText = "flex:1;text-align:center;font-size:15px";
    const bar = add("div", "", box);
    bar.className = "bar";
    bar.style.height = (sold / most) * 130 + "px";
    if (note) bar.style.background = "#2f7a5c";
    add("div", i + 1, box);
});
days.forEach(({ note }, i) => note && add("div", "Day " + (i + 1) + ": " + note));
const wrong = [];
if (!/%$/.test(percent(1, 4))) wrong.push("percent should give a text such as 25%.");
notes(wrong, "What would you try next? Change one thing, and compare two weeks.");
`,
);

// ---------- What the learners write ----------
const js = (note, text) => `// ${note}\n${text.trim()}\n`;
const quoted = (list, by = 8) =>
  list.map((text) => " ".repeat(by) + JSON.stringify(text) + ",").join("\n");
const short0 =
  "The best and most amazing indie game about a moth. With epic graphics and a unique adventure!";
const short1 =
  "Fly from lantern to lantern before the sun comes up. One rule, thirty seconds, and always one more try.";
const about = [
  "You are a moth, and the night is short. Each lantern gives you light, and the next one is always on the other side.",
  "There are no enemies and no levels to learn. The clock is enough.",
  "Play with the arrow keys, the mouse or one finger.",
];
const tags = ["Arcade", "Casual", "Short", "Relaxing", "2D", "Score Attack"];
const shots = [
  ["pictures/play.svg", "The moth reaches a lantern"],
  ["pictures/far.svg", "The next light is far away"],
  ["pictures/late.svg", "Two seconds are left"],
  ["pictures/dawn.svg", "The sun comes up"],
  ["pictures/colors.svg", "The night in other colors"],
];
const store = ({ short = short1, long, tagged, pictures: list }) =>
  js(
    "What people read and see in the store.",
    `const store = {
    name: "Lantern Moth",
    short: ${JSON.stringify(short)},
${long ? `    about: [\n${quoted(about)}\n    ],\n` : ""}${tagged ? `    tags: [${tagged.map((tag) => JSON.stringify(tag)).join(", ")}],\n` : ""}${
      list
        ? `    pictures: [\n${list.map(([file, shows]) => `        { file: ${JSON.stringify(file)}, shows: ${JSON.stringify(shows)} },`).join("\n")}\n    ],\n`
        : ""
    }};`,
  );

const svg = (content, width = 640, height = 360) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${content}\n</svg>\n`;
const wings = (x, y, size, turn = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})"><g fill="#f3e9ff"><ellipse cx="-25" cy="-6" rx="34" ry="22" transform="rotate(-28 -25 -6)"/><ellipse cx="25" cy="-6" rx="34" ry="22" transform="rotate(28 25 -6)"/></g><ellipse rx="8" ry="22" fill="#8d79b8"/></g>`;
const lamp = (x, y, size = 1) =>
  `<g transform="translate(${x} ${y}) scale(${size})" fill="#ffd27a"><circle r="60" fill-opacity=".18"/><circle r="34" fill-opacity=".35"/><rect x="-14" y="-20" width="28" height="40" rx="8"/></g>`;
const night = (sky = "#1d2145", star = "#cfd5ff") =>
  `<rect width="640" height="360" fill="${sky}"/><g fill="${star}">${Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 173) % 640}" cy="${(i * 97) % 300}" r="${1 + (i % 3) / 2}"/>`).join("")}</g>`;
const words = (lights, left) =>
  `<g fill="#fff" font-family="sans-serif" font-size="22"><text x="16" y="32">Lights: ${lights}</text><text x="530" y="32">Night: ${left}</text></g>`;
const scenes = {
  "pictures/menu.svg": svg(
    `${night()}<g fill="#fff" font-family="sans-serif" text-anchor="middle"><text x="320" y="130" font-size="44">Lantern Moth</text><text x="320" y="200" font-size="24">Play</text><text x="320" y="240" font-size="24">Settings</text><text x="320" y="280" font-size="24">Quit</text></g>`,
  ),
  "pictures/play.svg": svg(
    `${night()}${lamp(410, 170, 1.4)}${wings(330, 190, 1.1, 60)}${words(7, 18)}`,
  ),
  "pictures/far.svg": svg(
    `${night()}${lamp(560, 90)}${wings(90, 280, 0.9, 55)}${words(12, 11)}`,
  ),
  "pictures/late.svg": svg(
    `${night("#3a2b55")}${lamp(300, 120)}${wings(230, 200, 1, 35)}${words(21, 2)}`,
  ),
  "pictures/dawn.svg": svg(
    `<rect width="640" height="360" fill="#f2a56b"/><circle cx="320" cy="330" r="130" fill="#ffe1a1"/>${wings(320, 150, 1.2)}<text x="320" y="60" fill="#3a2b55" text-anchor="middle" font-family="sans-serif" font-size="26">23 lights. One more try?</text>`,
  ),
  "pictures/colors.svg": svg(
    `${night("#123a3a", "#c9f2e2")}${lamp(180, 220, 1.2)}${wings(300, 130, 1, -70)}${words(4, 24)}`,
  ),
};
const cover0 = svg(
  `<rect width="460" height="215" fill="#1d2145"/>
${lamp(380, 60, 0.4)}
${wings(330, 90, 0.35)}
<text x="24" y="190" fill="#4a5190" font-family="serif" font-size="22">Lantern Moth</text>`,
  460,
  215,
);
const cover1 = svg(
  `<rect width="460" height="215" fill="#1d2145"/>
${lamp(390, 100, 1.4)}
${wings(338, 140, 1.2, 40)}
<g fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="64">
    <text x="24" y="94">Lantern</text>
    <text x="24" y="164">Moth</text>
</g>`,
  460,
  215,
);

const pay = (weights) =>
  js(
    "0: does not fit, 1: a little, 2: well, 3: very well",
    `const ways = {
    "Pay once": [3, 3, 2, 1, 2],
    "Free with ads": [1, 0, 1, 3, 1],
    "Free with a shop": [0, 1, 0, 3, 2],
    "Pay what you want": [3, 3, 3, 2, 0],
};
const questions = [
${[
  "Fits a game of thirty seconds",
  "Does not disturb the playing",
  "One person can take care of it",
  "Many people can try it",
  "Helps to pay for the next game",
]
  .map((text, i) => `    { text: "${text}", weight: ${weights[i]} },`)
  .join("\n")}
];`,
  );
const price = (steps) =>
  js(
    "Example numbers. Look up those of your store and your country.",
    `const game = {
    price: 4.99,
    tax: 0.2, // 20 percent, already in the price
    returned: 0.08, // Players who get their money back
    store: 0.3, // What the store keeps
    costs: 600,
};

function steps({ price, tax, returned, store }) {
${steps}
}`,
  );
const priceSteps = `    const withoutTax = price / (1 + tax);
    const kept = withoutTax * (1 - returned);
    const mine = kept * (1 - store);
    return [
        ["Tax", withoutTax],
        ["Players who give it back", kept],
        ["The store", mine],
    ];`;
const shop0 = js(
  "What players can buy in the game.",
  `const shop = [
    { name: "Mystery box", price: "80 gems", gives: "Something nice", random: true },
    { name: "Golden wings", price: "1.99", gives: "Fly twice as fast", wins: true },
    { name: "Night of colors", price: "0.99", gives: "Three new skies", hours: 2 },
    { name: "Thank you", price: "2.99", gives: "Your name in the credits" },
];`,
);
const shop1 = js(
  "What players can buy in the game.",
  `const shop = [
    { name: "Box of wings", price: "0.99", gives: "Leaf, moon and glass wings" },
    { name: "Golden wings", price: "1.99", gives: "A golden look, and the same speed" },
    { name: "Night of colors", price: "0.99", gives: "Three new skies" },
    { name: "Thank you", price: "2.99", gives: "Your name in the credits" },
];`,
);
const tell = (fixed) =>
  js(
    "What is in the game, and where it comes from.",
    `const content = {
    "Violence": "None",
    "Scary moments": ${fixed ? '"None. The night is friendly"' : '""'},
    "Buying things in the game": "Yes, looks only",
    "Talking to strangers": "Not possible",
    "Data that leaves the computer": ${fixed ? '"None. The best result stays on it"' : '""'},
};
const parts = [
    { name: "Code and pictures", by: "Nila Reed", licence: "My own" },
    { name: "Sound of wings", by: "Nila Reed, with a sheet of paper", licence: "My own" },
${
  fixed
    ? '    { name: "Music", by: "Nila Reed, four notes on a toy piano", licence: "My own" },\n    { name: "Letters", by: "The font of the system", licence: "Nothing is included" },'
    : '    { name: "Music", by: "Somebody on the internet", licence: "CC BY-NC 4.0" },\n    { name: "Letters", by: "", licence: "" },'
}
];`,
  );

// The version before the test has two mistakes, which testers find. Version 1.0.0 shows its
// number, so that a report can name it, and 1.0.1 repairs what the first players found.
const change = (text, from, to) => {
  if (!text.includes(from)) throw Error("Not in the game: " + from);
  return text.replace(from, to);
};
const onBlur = `addEventListener("blur", () => keys.clear());\n`;
const onEnter = `    if (left <= 0 && event.key === "Enter") again();\n`;
const early = change(change(mothGame, onBlur, ""), onEnter, "");
const first = change(
  change(
    mothGame,
    `const field = document.querySelector("canvas");`,
    `const version = "1.0.0";\nconst field = document.querySelector("canvas");`,
  ),
  `    if (left <= 0) pen.fillText(`,
  `    pen.font = "13px sans-serif";
    pen.fillText("Version " + version, 16, 350);
    pen.font = "20px sans-serif";
    if (left <= 0) pen.fillText(`,
);
const repaired = change(
  change(
    change(first, `"1.0.0"`, `"1.0.1"`),
    onBlur,
    `${onBlur}field.addEventListener("pointerleave", () => (goal = undefined));\n`,
  ),
  `    pen.font = "20px sans-serif";
    if (left <= 0) pen.fillText("The sun is up. Press Enter or tap to fly again.", 105, 180);`,
  `    pen.font = "26px sans-serif";
    if (left <= 0) pen.fillText("The sun is up. Press Enter or tap to fly again.", 40, 180);`,
);
const log1 = `# What is new

## 1.0.0

- The first version for everybody.
- Repaired: Enter begins a new night.
- Repaired: the moth stops when you go to another window.

## 0.9.0

- The sun comes up at the end of the night.
- The next lantern is always on the other side.
- Repaired: the moth no longer flies out of the picture.
`;
const log2 = log1.replace(
  "## 1.0.0",
  `## 1.0.1

- Repaired: the moth no longer flies to the edge when the mouse leaves the game. Thank you, Ravi!
- The letters at the end of the night are larger.

## 1.0.0`,
);
const readMe = `# Lantern Moth 1.0.0

Open index.html in a browser. Fly with the arrow keys, the mouse or a finger.

- Something is wrong? Write to help@example.com, and name the version. It is at the
  bottom left of the game.
- The game sends nothing, and saves nothing outside of your computer.
- Made by Nila Reed. What is new stands in CHANGELOG.md.
`;
const test = (filled) => `# Test on Saturday

**Question:** Do players understand the rule without help?

**Who:** Five people who have never seen the game. They play alone, and I say nothing.

## While they play

- I write down what they do, not what I think about it.
- I stop the time until the first lantern.
- I do not help, also when it hurts.

## Afterwards

1. What did you have to do?
2. When was it boring, and when was it exciting?
3. Would you play it again? Why?
${
  filled
    ? `
## Results

| Who | First lantern | Understood | Again? | What happened |
| --- | --- | --- | --- | --- |
| A | 3 s | yes | yes | Went to another window, and the moth flew on alone |
| B | 4 s | yes | yes | Could not read the text at the end |
| C | 21 s | no | no | Looked for the mouse button |
| D | 2 s | yes | yes | Wanted a sound at the lantern |
| E | 5 s | yes | no | Enter did nothing at the end. Went to another window, too |

**Answer:** Four of five understood it. C needs a hint with the arrow keys.
`
    : ""
}`;
const bugs = (rules) =>
  js(
    "Harm: 1 looks wrong, 2 disturbs, 3 stops the game or loses something",
    `const testers = 5;
const bugs = [
    { text: "The text at the end is small", harm: 1, seen: 1 },
    { text: "The moth flies on when the window changes", harm: 2, seen: 2 },
    { text: "The lantern makes no sound", harm: 1, seen: 1 },
    { text: "Enter does not begin a new night", harm: 3, seen: 1 },
    { text: "Nobody explains the arrow keys", harm: 2, seen: 1 },
];

${rules}`,
  );
const rules0 = `function score(bug) {
    return 1;
}

function mustRepair(bug) {
    return true;
}`;
const rules1 = `function score(bug) {
    return bug.harm * bug.harm * bug.seen;
}

function mustRepair(bug) {
    return bug.harm === 3 || bug.score >= 8;
}`;
const plan0 = js(
  "before: days before the release. days: how long it takes.",
  `const release = "2027-04-17";
const tasks = [
    { before: 10, days: 3, what: "Make the store page" },
    { before: 5, days: 4, what: "Test with five people" },
    { before: 1, days: 1, what: "Make the version for everybody" },
];`,
);
const plan1 = js(
  "before: days before the release. days: how long it takes.",
  `const release = "2027-04-20";
const tasks = [
    { before: 56, days: 5, what: "Make the store page, and show it" },
    { before: 42, days: 4, what: "Test with five people" },
    { before: 35, days: 10, what: "Repair what must be repaired" },
    { before: 21, days: 7, what: "Review by the store" },
    { before: 14, days: 5, what: "Free days for a surprise" },
    { before: 7, days: 1, what: "Write to people who like small games" },
    { before: 1, days: 1, what: "Look at everything once more" },
    { before: 0, days: 7, what: "Answer players, and repair" },
];`,
);
const press = `# Lantern Moth

**Fly from lantern to lantern before the sun comes up.** One rule, thirty seconds, and
always one more try.

![The moth reaches a lantern](pictures/play.svg)

| | |
| --- | --- |
| Made by | Nila Reed, alone |
| Date | 20 April 2027 |
| Runs on | Every computer and phone with a browser |
| Price | 4.99 |
| Languages | English |
| Contact | press@example.com |

## Three things to tell

- The first version had five enemies. When they were gone, the game got better.
- All sounds were made with a sheet of paper and a toy piano.
- The whole game is smaller than one photo.

## Pictures

All pictures in the folder pictures may be used in articles and videos about the game.
`;
const letter = `# A letter to somebody who shows small games

Subject: A game of thirty seconds, for your series about short games

Hello Sam,

last week you showed three games that fit into a coffee break. Mine fits into the time
until the coffee is ready: in Lantern Moth, you fly from light to light before the sun
comes up.

Here is a picture, and the file with all facts is attached. If you would like to try it,
I will send you a free copy. No answer is fine, too.

Nila Reed
`;
const replies = `# Answers to players

**Ravi:** When I look at my messages, the moth flies into the corner!!

> Thank you, Ravi. I could see it here, too: it happens when the
> mouse leaves the game. Version 1.0.1 repairs it.

**Mina:** Boring. Always the same.

> Thank you for trying it, Mina. It is a very small game, and that is not for everybody.

**Tom:** It does not work.

> Sorry about that, Tom. Which version do you have? It is at the bottom left. And what do
> you see when you open it?
`;
const numbers = (percent) =>
  js(
    "Made-up numbers of the first two weeks.",
    `const days = [
    { visits: 900, sold: 38, returned: 2, note: "Release" },
    { visits: 640, sold: 24, returned: 2 },
    { visits: 420, sold: 15, returned: 1 },
    { visits: 300, sold: 9, returned: 1 },
    { visits: 260, sold: 8, returned: 0 },
    { visits: 240, sold: 6, returned: 1 },
    { visits: 220, sold: 7, returned: 0 },
    { visits: 210, sold: 5, returned: 0 },
    { visits: 1500, sold: 31, returned: 5, note: "A video shows the game" },
    { visits: 800, sold: 17, returned: 2 },
    { visits: 380, sold: 10, returned: 1 },
    { visits: 250, sold: 12, returned: 0, note: "New first picture" },
    { visits: 240, sold: 11, returned: 0 },
    { visits: 230, sold: 11, returned: 0 },
];

function percent(part, whole) {
${percent}
}`,
  );

// ---------- The stages ----------
const all = (more) => ({ long: true, tagged: tags, ...more });
const good = shots;
const wild = [["pictures/menu.svg", "The menu"], shots[0], shots[0]];
/** Each task: what is there at its start, and what the learner changes. */
const stages = [
  [
    "1-s1",
    {
      "store.html": storePage,
      "kit/kit.css": kitCss,
      "kit/kit.js": kitJs,
      "store.js": store({ short: short0 }),
    },
    { "store.js": store({ long: true }) },
  ],
  [
    "1-s2",
    { "store.js": store({ long: true, tagged: ["Game", "Fun", "2D"] }) },
    { "store.js": store(all()) },
  ],
  [
    "2-s1",
    { "sizes.html": sizesPage, "pictures/cover.svg": cover0 },
    { "pictures/cover.svg": cover1 },
  ],
  [
    "2-s2",
    { ...scenes, "store.js": store(all({ pictures: wild })) },
    { "store.js": store(all({ pictures: good })) },
  ],
  [
    "3-s1",
    { "pay.html": payPage, "pay.js": pay([0, 0, 0, 0, 0]) },
    { "pay.js": pay([3, 3, 2, 1, 3]) },
  ],
  [
    "3-s2",
    {
      "price.html": pricePage,
      "price.js": price('    return [["Nothing yet", price]];'),
    },
    { "price.js": price(priceSteps) },
  ],
  ["4-s1", { "shop.html": shopPage, "shop.js": shop0 }, { "shop.js": shop1 }],
  [
    "4-s2",
    { "tell.html": tellPage, "tell.js": tell(false) },
    { "tell.js": tell(true) },
  ],
  [
    "5-s1",
    { "game/index.html": moths, "game/game.js": early },
    { "test.md": test(true) },
  ],
  [
    "5-s2",
    { "bugs.html": bugsPage, "bugs.js": bugs(rules0) },
    { "bugs.js": bugs(rules1) },
  ],
  ["6-s1", {}, { "game/game.js": first, "game/CHANGELOG.md": log1 }],
  ["6-s2", {}, { "game/README.md": readMe }],
  ["7-s1", { "plan.html": planPage, "plan.js": plan0 }, { "plan.js": plan1 }],
  ["7-s2", {}, { "press.md": press, "letter.md": letter }],
  [
    "8-s1",
    {},
    {
      "answers.md": replies,
      "game/game.js": repaired,
      "game/CHANGELOG.md": log2,
    },
  ],
  [
    "8-s2",
    {
      "numbers.html": numbersPage,
      "numbers.js": numbers("    return part;"),
    },
    {
      "numbers.js": numbers(
        '    return Math.round((part / whole) * 1000) / 10 + "%";',
      ),
    },
  ],
];
/** The kit of each task, at its start and at its end. */
export const projects = {};
let now = {};
for (const [task, given, made] of stages) {
  const start = { ...now, ...given };
  now = { ...start, ...made };
  projects[task] = { start, end: now };
}
