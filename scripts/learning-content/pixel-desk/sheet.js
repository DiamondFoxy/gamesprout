// Puts all frames of a picture beside each other, as games want them.
const target = document.querySelector("canvas");
const frames = pictures[sheet.picture].map(rowsOf);
const step = sheet.size;
target.width = sheet.columns * step;
target.height = Math.ceil(frames.length / sheet.columns) * step;
const pencil = target.getContext("2d");
frames.forEach((rows, i) =>
  drawFrame(
    pencil,
    rows,
    (i % sheet.columns) * step,
    Math.floor(i / sheet.columns) * step,
  ),
);
target.style.width = target.width * 5 + "px";
make(
  "p",
  `${target.width} × ${target.height} pixels, ${frames.length} frames of ${step} × ${step}`,
  document.querySelector("main"),
);
const wrong = [];
const real = frames[0].length;
if (step !== real)
  wrong.push(
    `The frames are ${real} pixels large, not ${step}. They would be cut in the wrong places.`,
  );
const free =
  Math.ceil(frames.length / sheet.columns) * sheet.columns - frames.length;
if (free > 1)
  wrong.push(`${free} places stay empty. Try another number of columns.`);
notes(wrong, "Nothing found. Save the picture.");
document.querySelector("#save").onclick = () => {
  const link = document.createElement("a");
  link.download = `${sheet.picture}-${step}x${step}.png`;
  link.href = target.toDataURL("image/png");
  link.click();
};
