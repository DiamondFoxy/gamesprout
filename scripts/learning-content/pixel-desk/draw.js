// The page for painting.
const paper = document.querySelector("#paper");
const pen = paper.getContext("2d");
const all = Object.keys(pictures);
let name = all[0];
let frame = 0;
let color = Object.keys(colors)[0];
let tool = "Pencil";
let mirror = false;
let work = {}; // The rows of all frames, as lists of letters
let past = [];
let last; // The pixel before, while the mouse moves

for (const key of all)
  work[key] = pictures[key].map((text) => rowsOf(text).map((row) => [...row]));
const now = () => work[name][frame];
const wide = () => now()[0].length;
const size = () => paper.width / wide();
const keep = () => {
  past.push(JSON.stringify([name, frame, work]));
  if (past.length > 100) past.shift();
};

function choice(place, list, isOn, choose) {
  const row = document.querySelector(place);
  row.replaceChildren();
  for (const item of list) {
    const button = make("button", item.text ?? "", row);
    if (item.color) {
      button.className = "color";
      button.title = button.ariaLabel = item.color[0] + ": " + item.color[1];
      make("span", "", button).style.background = item.color[1];
    }
    button.ariaPressed = isOn(item);
    button.onclick = () => {
      choose(item);
      draw();
    };
  }
}
function draw() {
  const rows = now().map((row) => row.join(""));
  const s = size();
  pen.fillStyle = "#ffffff";
  pen.fillRect(0, 0, paper.width, paper.height);
  // The frame before shines through, so you see what moves.
  if (frame && document.querySelector("#ghost").checked) {
    pen.globalAlpha = 0.25;
    drawFrame(
      pen,
      work[name][frame - 1].map((row) => row.join("")),
      0,
      0,
      s,
    );
    pen.globalAlpha = 1;
  }
  drawFrame(pen, rows, 0, 0, s);
  pen.fillStyle = "#2b214022";
  for (let i = 1; i < wide(); i++) {
    const thick = i === wide() / 2 ? 3 : 1;
    pen.fillRect(i * s - thick / 2, 0, thick, paper.height);
    pen.fillRect(0, i * s - thick / 2, paper.width, thick);
  }
  choice(
    "#names",
    all.map((key) => ({ key, text: names[key] })),
    ({ key }) => key === name,
    ({ key }) => {
      name = key;
      frame = 0;
    },
  );
  choice(
    "#frames",
    work[name].map((_, index) => ({ index, text: String(index) })),
    ({ index }) => index === frame,
    ({ index }) => (frame = index),
  );
  choice(
    "#colors",
    Object.entries(colors).map((color) => ({ color })),
    (item) => item.color[0] === color,
    (item) => {
      color = item.color[0];
      if (tool === "Eraser") tool = "Pencil";
    },
  );
  choice(
    "#tools",
    ["Pencil", "Eraser", "Fill"].map((text) => ({ text })),
    ({ text }) => text === tool,
    ({ text }) => (tool = text),
  );
  document.querySelector("#mirror").ariaPressed = mirror;
  const small = document.querySelector("#small");
  small.replaceChildren();
  for (const times of [1, 2, 4]) show(rows, times, small);
}
function put(x, y) {
  const letter = tool === "Eraser" ? "." : color;
  for (const at of mirror ? [x, wide() - 1 - x] : [x])
    if (now()[y]?.[at] !== undefined) now()[y][at] = letter;
}
/** Paints all pixels between two places. */
function line([x0, y0], [x1, y1]) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++)
    put(
      Math.round(x0 + ((x1 - x0) * i) / steps),
      Math.round(y0 + ((y1 - y0) * i) / steps),
    );
}
function fill(x, y) {
  const old = now()[y][x];
  if (old === color) return;
  const next = [[x, y]];
  while (next.length) {
    const [i, j] = next.pop();
    if (now()[j]?.[i] !== old) continue;
    now()[j][i] = color;
    next.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
  }
}
const spot = (event) => {
  const box = paper.getBoundingClientRect();
  return [event.clientX - box.left - 2, event.clientY - box.top - 2].map(
    (part) => Math.min(wide() - 1, Math.max(0, Math.floor(part / size()))),
  );
};
paper.onpointerdown = (event) => {
  paper.setPointerCapture(event.pointerId);
  keep();
  last = spot(event);
  if (tool === "Fill") {
    fill(...last);
    last = undefined;
  } else line(last, last);
  draw();
};
paper.onpointermove = (event) => {
  if (!last) return;
  const here = spot(event);
  line(last, here);
  last = here;
  draw();
};
paper.onpointerup = paper.onpointercancel = () => (last = undefined);

const on = (id, action) =>
  (document.querySelector(id).onclick = () => {
    action();
    draw();
  });
const change = (rows) => {
  keep();
  work[name][frame] = rows;
};
const empty = () => Array(wide()).fill(".");
on("#mirror", () => (mirror = !mirror));
on("#undo", () => {
  if (past.length) [name, frame, work] = JSON.parse(past.pop());
});
on("#left", () => change(now().map((row) => [...row.slice(1), "."])));
on("#right", () => change(now().map((row) => [".", ...row.slice(0, -1)])));
on("#up", () => change([...now().slice(1), empty()]));
on("#down", () => change([empty(), ...now().slice(0, -1)]));
// Moves everything by a half. What leaves on one side comes back on the other.
on("#half", () => {
  const half = wide() / 2;
  const turn = (list) => [...list.slice(half), ...list.slice(0, half)];
  change(turn(now().map(turn)));
});
// A copy goes to the end, so the other frames keep their numbers.
on("#more", () => {
  keep();
  work[name].push(now().map((row) => [...row]));
  frame = work[name].length - 1;
});
on("#less", () => {
  if (work[name].length < 2) return;
  keep();
  work[name].splice(frame, 1);
  frame = Math.max(0, frame - 1);
});
/** The whole text of the file, with all frames of this picture. */
const fileText = () =>
  `pictures.${name} = [\n` +
  work[name]
    .map(
      (rows, i) =>
        `// ${i}\n\`\n${rows.map((row) => row.join("")).join("\n")}\n\`,\n`,
    )
    .join("") +
  "];\n";
document.querySelector("#copy").onclick = async () => {
  const box = document.querySelector("#text");
  try {
    await navigator.clipboard.writeText(fileText());
    box.hidden = true;
    document.querySelector("#said").textContent =
      `Copied. Now paste it into ${name}.js.`;
  } catch {
    // Some browsers do not allow it. Then the text can be copied by hand.
    box.hidden = false;
    box.value = fileText();
    box.select();
    document.querySelector("#said").textContent =
      `Press Ctrl and C, and paste it into ${name}.js.`;
  }
};
document.querySelector("#ghost").onchange = draw;
draw();
