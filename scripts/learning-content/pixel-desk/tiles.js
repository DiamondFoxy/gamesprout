// The page that lays the ground side by side.
const seen = [];
const [columns, lines, zoom] = [7, 4, 5];
const floor = make("canvas");
floor.width = columns * 16 * zoom;
floor.height = lines * 16 * zoom;
const brush = floor.getContext("2d");
brush.fillStyle = "#a8d8f0";
brush.fillRect(0, 0, floor.width, floor.height);
const base = frameOf("ground");
const top1 = pictures.edge?.length ? frameOf("edge") : undefined;
for (let y = 1; y < lines; y++)
  for (let x = 0; x < columns; x++)
    drawFrame(
      brush,
      y === 1 && top1
        ? top1
        : frameOf("ground", (x * 5 + y * 3) % pictures.ground.length),
      x * 16 * zoom,
      y * 16 * zoom,
      zoom,
    );
if (painted("knight")) drawFrame(brush, frameOf("knight"), 48 * zoom, 0, zoom);
function painted(name) {
  return Object.keys(count(frameOf(name))).length > 0;
}
// A seam is a line of the same color along a whole side, that the middle does not have.
const column = (x) => base.map((row) => row[x]).join("");
const same = (text) => /^(.)\1*$/.test(text) && text[0];
const most = Object.entries(count(base)).sort((a, b) => b[1] - a[1])[0]?.[0];
for (const [side, text] of [
  ["top", base[0]],
  ["bottom", base[15]],
  ["left", column(0)],
  ["right", column(15)],
])
  if (same(text) && same(text) !== most)
    seen.push(`A line at the ${side} makes a grid on the whole ground.`);
const values = Object.keys(count(base)).map((key) => colors[key]);
const loud = Math.max(
  ...values.flatMap((one) => values.map((two) => contrast(one, two))),
);
if (loud > 1.6)
  seen.push(
    `The ground is loud. The contrast in it is ${loud.toFixed(1)}, and the knight has to win.`,
  );
if (pictures.edge && !painted("edge")) seen.push("The edge is still empty.");
notes(seen, "Nothing found. Do you still see single tiles?");
