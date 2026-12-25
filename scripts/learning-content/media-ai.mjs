// Pictures for the second half of Enemy AI & Behavior Trees. Unity 6.3 and
// Godot 4.8, taken in GameSprout's own test scenes. Boxes are in pixels of
// each picture and are stored as percentages.
const sizes = { unity: [2045, 897], godot: [1440, 760] };
const shot =
  (engine) =>
  (name, ...boxes) => ({
    image: `/learning/photo/${engine}/${name}.jpg`,
    highlight: boxes.map(([label, box]) => ({
      label,
      box: box.map(
        (value, side) =>
          Math.round((value / sizes[engine][side % 2]) * 10000) / 100,
      ),
    })),
  });
const u = shot("unity");
const g = shot("godot");
const result = (name, caption) => ({
  image: `/learning/photo/godot/${name}.jpg`,
  caption: [caption],
});

const bake = u(
  "navmesh-surface",
  ["Walkable area", [684, 180, 584, 348]],
  ["NavMesh Surface and Bake", [1568, 254, 474, 280]],
);
const agent = u("navmesh-patrol", ["Nav Mesh Agent", [1568, 244, 474, 392]]);
const scene = ["Scene view", [388, 50, 1175, 535]];

const bakeGodot = g(
  "bake",
  ["NavigationRegion3D", [15, 103, 165, 17]],
  ["Bake NavigationMesh", [764, 57, 122, 21]],
);
const code = (name) => g(name, ["Script editor", [348, 80, 888, 622]]);

export default {
  "enemy-ai-behavior-trees-5-s1": {
    what: "/learning/photo/godot/patrol-play.jpg",
    where: { unity: agent, godot: g("timer", ["Enemy", [15, 317, 182, 74]]) },
    how: {
      unity: {
        steps: [
          bake,
          agent,
          u("navmesh-patrol", ["Four points", [56, 122, 160, 66]]),
          null,
          u("navmesh-patrol", ["Patrol", [1568, 643, 474, 92]]),
          null,
        ],
      },
      godot: {
        steps: [
          bakeGodot,
          g("timer", ["Enemy", [15, 317, 182, 74]]),
          g("timer", ["One Shot", [1245, 175, 188, 18]]),
          g("timer", ["Four markers", [15, 182, 182, 135]]),
          code("patrol-script"),
          g("patrol", ["Points", [1245, 131, 182, 18]]),
          result("patrol-play", "The enemy walks to the first yellow point."),
        ],
      },
    },
  },
  "enemy-ai-behavior-trees-6-s1": {
    what: "/learning/photo/godot/path-play.jpg",
    where: { unity: bake, godot: bakeGodot },
    how: {
      unity: {
        steps: [
          u("navmesh-surface", ["Floor and Wall", [56, 90, 160, 33]], scene),
          bake,
          agent,
          null,
          null,
          bake,
        ],
      },
      godot: {
        steps: [
          g("bake", ["Floor and wall in the region", [15, 103, 182, 118]]),
          bakeGodot,
          g("bake", ["Goal and Enemy", [15, 255, 182, 118]]),
          code("goal-script"),
          result("path-play", "The enemy goes around the end of the wall."),
          bakeGodot,
        ],
      },
    },
  },
  "enemy-ai-behavior-trees-7-s1": {
    what: "/learning/photo/godot/chase-play.jpg",
    where: { godot: code("chase-script") },
    how: {
      unity: {
        steps: [
          bake,
          u("navmesh-chase", ["Layer", [1826, 54, 216, 21]]),
          null,
          u("navmesh-chase", ["Player and Walls", [1568, 736, 474, 125]]),
          u("navmesh-chase", scene),
        ],
      },
      godot: {
        steps: [
          bakeGodot,
          code("chase-script"),
          g("chase", ["Points and Player", [1245, 131, 182, 40]]),
          result(
            "chase-play",
            "The enemy sees the player and leaves its route.",
          ),
        ],
      },
    },
  },
  "enemy-ai-behavior-trees-8-s1": {
    what: "/learning/photo/godot/squad-play.jpg",
    where: {
      unity: u("navmesh-avoid", ["Obstacle Avoidance", [1568, 444, 474, 103]]),
      godot: g("avoid", ["Avoidance", [1245, 147, 188, 362]]),
    },
    how: {
      unity: {
        steps: [
          bake,
          u("navmesh-avoid", ["Obstacle Avoidance", [1568, 444, 474, 103]]),
          u("navmesh-avoid", ["Four enemies", [56, 234, 160, 66]]),
          null,
          u("navmesh-squad", ["Squad", [1568, 177, 474, 108]]),
          u("navmesh-squad", scene),
        ],
      },
      godot: {
        steps: [
          bakeGodot,
          g("avoid", ["Avoidance", [1245, 147, 188, 362]]),
          code("member-script"),
          g("squad", ["Squad and its enemies", [15, 237, 182, 154]]),
          code("squad-script"),
          result(
            "squad-play",
            "Each enemy has its own place around the target.",
          ),
        ],
      },
    },
  },
};
