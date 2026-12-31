// Helpers for all pages. Your pictures and colors are in the files beside this folder.
const pictures = {};
const names = {
  knight: "Knight",
  acorn: "Acorn",
  beetle: "Beetle",
  ground: "Ground",
  edge: "Edge",
};
const make = (tag, text = "", parent = document.body) => {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
};
/** The rows of a frame. A point is an empty pixel. */
const rowsOf = (text) => text.trim().split(/\s+/);
const frameOf = (name, number = 0) => rowsOf(pictures[name]?.[number] ?? "");

/** Draws a frame. `ink` paints all pixels in one color. */
function drawFrame(pen, rows, x = 0, y = 0, size = 1, ink) {
  rows.forEach((row, j) =>
    [...row].forEach((letter, i) => {
      if (letter === ".") return;
      pen.fillStyle = ink ?? colors[letter] ?? "#ff00ff";
      pen.fillRect(x + i * size, y + j * size, size, size);
    }),
  );
}
function show(rows, size, parent, ink) {
  const canvas = make("canvas", "", parent);
  canvas.width = (rows[0]?.length ?? 16) * size;
  canvas.height = rows.length * size;
  drawFrame(canvas.getContext("2d"), rows, 0, 0, size, ink);
  return canvas;
}

/** How bright a color is, from 0 to 1. */
function light(color) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const part = parseInt(color.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** 1 means the same brightness, and 21 is black on white. */
function contrast(one, two) {
  const [low, high] = [light(one), light(two)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
}
const count = (rows) => {
  const all = {};
  for (const letter of rows.join(""))
    if (letter !== ".") all[letter] = (all[letter] ?? 0) + 1;
  return all;
};
/** Pixels without a neighbor of the same color. */
function alone(rows) {
  const found = [];
  rows.forEach((row, y) =>
    [...row].forEach((letter, x) => {
      if (letter === ".") return;
      for (let j = -1; j < 2; j++)
        for (let i = -1; i < 2; i++)
          if ((i || j) && rows[y + j]?.[x + i] === letter) return;
      found.push([x, y]);
    }),
  );
  return found;
}
function notes(list, good) {
  const box = make("ul");
  box.className = list.length ? "notes" : "notes good";
  for (const text of list.length ? list : [good]) make("li", text, box);
}
