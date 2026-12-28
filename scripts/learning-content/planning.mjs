// The files of the course Plan Your Game. The Game Planner itself saved them while the
// videos were recorded (scripts/videos/planner).
import { readFileSync } from "node:fs";
import lessons from "../videos/planner/lessons/plan-your-game.mjs";

const folder = new URL("plans/", import.meta.url);
const plan = (name) => ({ [name]: readFileSync(new URL(name, folder)) });
export const tasks = Object.keys(lessons);

/** The board for the paper version: six by six squares, five houses, and a corner to begin. */
function board() {
  const size = 90;
  const houses = [
    [1, 1],
    [4, 0],
    [3, 2],
    [0, 4],
    [5, 4],
  ];
  const squares = Array.from({ length: 36 }, (_, i) => {
    const [x, y] = [20 + (i % 6) * size, 20 + Math.floor(i / 6) * size];
    return `<rect x="${x}" y="${y}" width="${size}" height="${size}"/>`;
  });
  const drawn = houses.map(([x, y]) => {
    const [a, b] = [20 + x * size, 20 + y * size];
    return `<path d="M${a + 18} ${b + 42} L${a + 45} ${b + 16} L${a + 72} ${b + 42} V${b + 74} H${a + 18} Z M${a + 38} ${b + 74} V${b + 54} H${a + 52} V${b + 74}"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 640" width="174mm" height="192mm" fill="none" stroke="#1f2430" stroke-width="2">
<rect width="580" height="640" fill="#fff" stroke="none"/>
${squares.join("\n")}
${drawn.join("\n")}
<g fill="#1f2430" stroke="none" font-family="sans-serif" font-size="17">
<text x="36" y="${20 + 5.6 * size}">Start</text>
<text x="20" y="592">Move up to 3 squares. Cross out a house below your coin. Then roll a die:</text>
<text x="20" y="616">1 or 2 is wind, one square to the right. After 10 turns, the sun rises.</text>
</g>
</svg>
`;
}

const more = {
  "1-s2": () => plan("1-s2-plan.md"),
  "4-s2": () => plan("4-s2.pdf"),
  "6-s2": () => ({ ...plan("6-s2.pdf"), "board.svg": board() }),
  "8-s2": () => plan("8-s2-notes.drawio"),
};

export function filesFor(task) {
  const { start } = lessons[task];
  // The last task goes on with the milestones.
  const from = task === "8-s2" ? "7-s2" : start;
  return {
    start: from
      ? plan(from + ".drawio")
      : {
          "read-me.txt":
            "This task begins with an empty diagram. Open the Game Planner in the app,\nchoose the tab Editor, and click Empty diagram.\n",
        },
    finished: { ...plan(task + ".drawio"), ...more[task]?.() },
  };
}
