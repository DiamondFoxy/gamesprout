// Pictures for Visual Studio Code for Games. They come from the task videos:
// scripts/videos/vscode/record.mjs keeps each marked moment in pictures.json.
import { readFileSync } from "node:fs";

const taken = JSON.parse(
  readFileSync(
    new URL("../videos/vscode/pictures.json", import.meta.url),
    "utf8",
  ),
);
/** The best picture of a place that has no button of its own. */
const shows = {
  "Go to Definition": "starIsCaught",
  "Start Debugging": "Paused here",
  "Edit Breakpoint": "Edit Breakpoint...",
  Problems: "Message, line and column",
  "Format Document": "Tidy",
  "Copy Line Down": "Copied line",
};
const percent = ([x, y, w, h]) =>
  [
    [Math.max(0, x), 1280],
    [Math.max(0, y), 720],
    [w, 1280],
    [h, 720],
  ].map(([value, whole]) => Math.round((value / whole) * 10000) / 100);
const marked = ({ name, label, box, caption }) => ({
  image: `/learning/photo/vscode/${name}.jpg`,
  ...(box
    ? { highlight: [{ label, box: percent(box) }] }
    : { caption: [caption] }),
});

export default function mediaVsCode(tutorials) {
  return Object.fromEntries(
    Object.entries(taken).map(([id, pictures]) => {
      const lesson = tutorials[id.slice(0, -3)];
      const { steps, name } = (id.endsWith("-s2") ? lesson.second : lesson)
        .vscode;
      const boxed = pictures.filter(({ box }) => box);
      // The picture that shows the named button, when there is one.
      const place =
        boxed.find(({ label }) => label === (shows[name] ?? name)) ??
        boxed.find(({ label }) => label.endsWith(name)) ??
        boxed.find(({ label }) => name.includes(label)) ??
        boxed[0];
      return [
        id,
        {
          what: `/learning/tasks/${id}.jpg`,
          where: { vscode: marked(place) },
          how: {
            vscode: {
              steps: steps.map((_, index) => {
                const [main, ...more] = pictures.filter(
                  ({ step }) => step === index + 1,
                );
                return {
                  ...marked(main),
                  more: more.slice(0, 2).map(({ name, label }) => ({
                    image: `/learning/photo/vscode/${name}.jpg`,
                    caption: [label],
                  })),
                };
              }),
            },
          },
        },
      ];
    }),
  );
}
