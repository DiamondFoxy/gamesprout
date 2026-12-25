// Pictures for Build Your Own Engine: Visual Studio Community 2026 with fresh
// settings, and the real game windows. Every picture is from GameSprout's own project.
import { result, shots } from "./shots.mjs";

const v = shots("custom", [1426, 850]);
const d = shots("custom", [886, 572]);
const a = shots("custom", [886, 360]);
const tree = (name, y) => [name, [1060, y, 110, 26]];
const header = tree("engine.h", 340);
const source = tree("main.cpp", 430);
const grown = (n, height = 332, y = 450) =>
  v("e" + n, ["New code", [95, y, 850, height]], header);
const game = (n) => v("m" + n, ["The game", [95, 142, 850, 640]], source);
const played = (n, text) => result("custom", "w" + n, text);
const w = shots("custom", [800, 481]);
const only = (id, where, steps) => ({
  ["build-your-own-engine-" + id + "-s1"]: {
    what: "/learning/photo/custom/w" + id + ".jpg",
    where: { custom: where },
    how: { custom: { steps } },
  },
});
const room = "The green player, the walls and a yellow coin.";

export default {
  ...only(1, d("template", ["Empty Project", [393, 115, 460, 82]]), [
    d(
      "template",
      ["Empty Project", [393, 115, 460, 82]],
      ["Next", [751, 533, 121, 25]],
    ),
    d(
      "config",
      ["Project name", [15, 140, 553, 26]],
      ["Create", [751, 533, 121, 25]],
    ),
    a(
      "add",
      ["Add New Item", [44, 199, 280, 27]],
      ["Name", [431, 228, 428, 31]],
      ["Add", [538, 299, 150, 31]],
    ),
    v("e1", ["New code", [95, 142, 850, 256]], header),
    v("e1", ["New code", [95, 418, 850, 364]], header),
    game(1),
    played(1, "Your own window."),
  ]),
  ...only(2, v("e2", header), [
    grown(2),
    game(2),
    played(2, "The title counts the seconds."),
    w("w2", ["Hold here", [0, 0, 800, 31]]),
  ]),
  ...only(3, v("m3", source), [
    grown(3),
    v("e3", header),
    game(3),
    played(3, "The box on its way to the right."),
  ]),
  ...only(4, v("m4", ["Build", [284, 6, 40, 26]]), [
    grown(4, 112, 342),
    game(4),
    v("m4", ["Build", [284, 6, 40, 26]]),
    played(4, "The box after holding the right arrow key."),
    w("w4", ["Your player", [340, 231, 40, 40]]),
  ]),
  ...only(5, v("m5", ["View", [130, 6, 38, 26]]), [
    grown(5),
    game(5),
    played(5, "The box stops exactly at the wall."),
    w("w5", ["Your player", [260, 231, 40, 40]]),
  ]),
  ...only(6, v("m6", ["Debug or Release", [391, 42, 105, 30]]), [
    grown(6),
    game(6),
    played("6a", room),
    played(6, "Two coins collected."),
    v(
      "m6",
      ["Debug or Release", [391, 42, 105, 30]],
      ["Start", [838, 44, 26, 26]],
    ),
  ]),
};
