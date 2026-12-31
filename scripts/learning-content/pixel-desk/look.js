// The page that looks at your pictures, and says what it finds.
const found = [];
const places = [
  ["Meadow", "#79b857"],
  ["Night", "#26304f"],
  ["Stone", "#a9a4a0"],
];
const painted = (name) => Object.keys(count(frameOf(name))).length > 0;
if (!painted("knight")) found.push("Nothing is painted yet.");
else {
  const rows = frameOf("knight");
  make("h2", "One color, four sizes");
  const black = make("div");
  black.className = "row";
  for (const size of [1, 2, 4, 8]) show(rows, size, black, "#2b2140");
  if (rows.every((row) => row === [...row].reverse().join("")))
    found.push("Both sides are the same. Which way does the knight look?");
}
const used = {};
for (const name of Object.keys(pictures).filter(painted))
  for (const text of pictures[name])
    for (const key of Object.keys(count(rowsOf(text)))) used[key] = true;
if (painted("knight") && Object.keys(colors).length > 1) {
  const row = make("div");
  row.className = "row";
  // The outline does not count, because it is around everything.
  const inside = Object.entries(count(frameOf("knight"))).filter(
    ([key]) => key !== "o",
  );
  const whole = inside.reduce((sum, [, number]) => sum + number, 0);
  for (const [title, color] of places) {
    const box = make("div", "", row);
    box.className = "place";
    box.style.background = color;
    show(frameOf("knight"), 6, box);
    const lost = inside.reduce(
      (sum, [key, number]) =>
        sum + (contrast(colors[key], color) < 1.4 ? number : 0),
      0,
    );
    const part = Math.round((lost / whole) * 100);
    make("div", whole ? `${title}: ${part}% lost` : title, box).style.color =
      light(color) > 0.3 ? "#2b2140" : "#fff";
    if (part >= 50)
      found.push(
        `${title}: ${part}% of the knight disappears there. Change the brightness of a color.`,
      );
  }
  const list = make("div");
  list.className = "row";
  for (const [key, color] of Object.entries(colors)) {
    const box = make("div", key, list);
    box.className = "place";
    box.style.background = color;
    box.style.color = light(color) > 0.3 ? "#2b2140" : "#fff";
    if (!used[key]) found.push(`No picture uses the color ${key} yet.`);
  }
}
const known = Object.keys(pictures).filter(painted);
if (known.some((name) => pictures[name].length > 1) || known.length > 1) {
  make("h2", "All frames");
  for (const name of known) {
    const row = make("div", "", document.body);
    row.className = "row";
    for (const text of pictures[name]) show(rowsOf(text), 4, row);
  }
}
// A few single pixels are eyes or a spark of light. More of them look like dirt.
if (Object.keys(colors).length > 6)
  for (const name of known.filter((name) => name !== "ground")) {
    const dots = alone(frameOf(name));
    if (dots.length > 3)
      found.push(
        `${names[name]}: ${dots.length} single pixels, at ${dots.map(([x, y]) => `${x},${y}`).join(" · ")}. Are all of them needed?`,
      );
  }
const mainOf = (name) =>
  Object.entries(count(frameOf(name)))
    .filter(([key]) => key !== "o")
    .sort((a, b) => b[1] - a[1])[0]?.[0];
if (known.includes("beetle") && count(frameOf("knight"))[mainOf("beetle")])
  found.push("The beetle has a color of the knight. Who is the enemy?");
notes(found, "Nothing found. Now ask somebody what they see.");
