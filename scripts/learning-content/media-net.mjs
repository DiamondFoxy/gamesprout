// Pictures for the second half of Multiplayer Basics. Unity 6.3 and Godot 4.8,
// taken in GameSprout's own test projects. The play pictures show two copies of
// the same game next to each other.
import { result, shots } from "./shots.mjs";

const u = shots("unity", [2045, 897]);
const g = shots("godot", [1440, 760]);
const code = (name) => g(name, ["Script editor", [560, 131, 556, 528]]);
const tree = ["Scene dock", [8, 138, 304, 262]];
const spawner = g("net-spawner", ["MultiplayerSpawner", [1128, 207, 300, 98]]);
const sync = g("net-sync", ["Replication Interval", [1128, 242, 300, 30]]);

export default {
  "multiplayer-basics-5-s1": {
    what: "/learning/photo/godot/network-play.jpg",
    where: {
      unity: u("netcode-manager", ["Network Manager", [1568, 108, 474, 588]]),
      godot: spawner,
    },
    how: {
      unity: {
        steps: [
          null,
          u("netcode-manager", ["Network Manager", [1568, 108, 474, 588]]),
          u("netcode-player", ["Network Object", [1568, 227, 474, 243]]),
          u("netcode-manager", ["Default Player Prefab", [1568, 526, 474, 22]]),
          u("netcode-manager", ["Connect Menu", [1568, 729, 474, 44]]),
          result(
            "unity",
            "network-play",
            "Left: the host. Right: the player who joined. They stand apart after the next lesson.",
          ),
        ],
      },
      godot: {
        steps: [
          null,
          g("net-spawner", ["The nodes of Main", [8, 138, 304, 186]]),
          spawner,
          code("net-script"),
          result(
            "godot",
            "network-play",
            "Left: the host. Right: the player who joined.",
          ),
        ],
      },
    },
  },
  "multiplayer-basics-6-s1": {
    what: "/learning/photo/godot/network-play.jpg",
    where: {
      unity: u("netcode-transform", [
        "Network Transform",
        [1568, 250, 474, 640],
      ]),
      godot: sync,
    },
    how: {
      unity: {
        steps: [
          u("netcode-transform", ["Network Transform", [1568, 250, 474, 640]]),
          u("netcode-transform", ["Authority Mode", [1568, 380, 474, 24]]),
          null,
          null,
          u("netcode-transform", ["Interpolate", [1568, 633, 474, 22]]),
        ],
      },
      godot: {
        steps: [
          code("net-player-script"),
          sync,
          g("net-sync", ["Replication panel", [326, 479, 792, 119]]),
          result(
            "godot",
            "network-play",
            "The right player moved in its own window. The left window shows it too.",
          ),
          code("net-player-script"),
        ],
      },
    },
  },
  "multiplayer-basics-7-s1": {
    what: "/learning/photo/godot/lobby-play.jpg",
    where: { godot: code("net-lobby-script") },
    how: {
      unity: {
        steps: [
          null,
          null,
          u("netcode-lobby", ["Network Object", [1568, 179, 474, 246]]),
          null,
          null,
          result("unity", "lobby-play", "One of two players is ready."),
        ],
      },
      godot: {
        steps: [
          g("net-lobby", tree),
          code("net-lobby-script"),
          null,
          result(
            "godot",
            "lobby-play",
            "The host is ready. The other player is still waiting.",
          ),
        ],
      },
    },
  },
  "multiplayer-basics-8-s1": {
    what: "/learning/photo/godot/lost-play.jpg",
    where: {
      unity: u("netcode-manager", ["Lost Connection", [1568, 781, 474, 22]]),
      godot: code("net-connection-script"),
    },
    how: {
      unity: {
        steps: [
          u("netcode-manager", ["Lost Connection", [1568, 781, 474, 22]]),
          u("netcode-transport", [
            "Max Connect Attempts",
            [1568, 279, 474, 22],
          ]),
          null,
          result(
            "unity",
            "lost-play",
            "Both games are back in the first scene.",
          ),
          null,
        ],
      },
      godot: {
        steps: [
          g("net-connection", ["Leave and Connection", [8, 324, 304, 56]]),
          code("net-connection-script"),
          result(
            "godot",
            "lost-play",
            "The host pressed Leave. Both windows are back at the menu.",
          ),
          null,
          null,
        ],
      },
    },
  },
};
