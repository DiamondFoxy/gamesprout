// Pictures for the second half of Game Audio Basics. Unity 6.3 and Godot 4.8,
// taken in GameSprout's own test projects with sounds made for this course.
import { result, shots } from "./shots.mjs";

const u = shots("unity", [1440, 632]);
const g = shots("godot", [1440, 760]);
const code = (name) => g(name, ["Script editor", [560, 131, 556, 528]]);
const bus = g("sound-buses", ["Bus", [1128, 528, 300, 30]]);
const buses = g("sound-buses", ["Audio panel", [328, 254, 784, 446]]);
const field = (name, label, top, height = 14) =>
  u(name, [label, [1110, top, 328, height]]);

export default {
  "game-audio-basics-4-s1": {
    what: "/learning/photo/unity/campfire-play.jpg",
    where: {
      unity: field("sound-source", "Spatial Blend", 341, 24),
      godot: g("sound-player3d", ["AudioStreamPlayer3D", [8, 273, 304, 26]]),
    },
    how: {
      unity: {
        steps: [
          u("sound-source", ["Audio Source", [1104, 122, 334, 272]]),
          u(
            "sound-source",
            ["Your sound", [1110, 146, 328, 14]],
            ["Loop", [1110, 245, 328, 14]],
          ),
          field("sound-source", "Spatial Blend", 341, 24),
          field("sound-source", "3D Sound Settings", 381),
          null,
          result(
            "unity",
            "campfire-play",
            "The camera walked to the right, so the campfire is heard on the left.",
          ),
        ],
      },
      godot: {
        steps: [
          null,
          g(
            "sound-player3d",
            ["AudioStreamPlayer3D", [8, 273, 304, 26]],
            ["Stream", [1128, 210, 292, 68]],
            ["Autoplay", [1128, 494, 292, 28]],
          ),
          g(
            "sound-player3d",
            ["Unit Size", [1128, 353, 292, 30]],
            ["Max Distance", [1128, 564, 292, 30]],
          ),
          code("sound-walk-script"),
          result(
            "godot",
            "campfire-play",
            "The camera walked to the right, so the campfire is heard on the left.",
          ),
        ],
      },
    },
  },
  "game-audio-basics-5-s1": {
    what: "/learning/photo/godot/sound-tracks.jpg",
    where: {
      unity: u("sound-track", ["Audio Source", [1104, 74, 334, 272]]),
      godot: g("sound-tracks", ["Volume dB", [1128, 283, 292, 30]]),
    },
    how: {
      unity: {
        steps: [
          u("sound-track", ["Calm and Battle", [30, 66, 240, 40]]),
          u("sound-track", ["Audio Source", [1104, 74, 334, 272]]),
          u("sound-fade", ["Music Fade", [1104, 74, 334, 74]]),
          field("sound-fade", "Calm and Battle", 106, 30),
          null,
        ],
      },
      godot: {
        steps: [
          null,
          g("sound-tracks", ["The nodes", [8, 138, 304, 82]]),
          g(
            "sound-tracks",
            ["Stream", [1128, 210, 292, 68]],
            ["Autoplay", [1128, 389, 292, 28]],
          ),
          code("sound-music-script"),
          null,
        ],
      },
    },
  },
  "game-audio-basics-6-s1": {
    what: "/learning/photo/godot/sound-pause.jpg",
    where: {
      unity: u("sound-pause", ["Pause Sound", [1104, 74, 334, 50]]),
      godot: g("sound-pause", ["Process Mode", [1128, 667, 292, 30]]),
    },
    how: {
      unity: {
        steps: [
          u("sound-pause", ["Music and Engine", [30, 74, 240, 26]]),
          u("sound-pause", ["Pause Sound", [1104, 74, 334, 50]]),
          field("sound-pause", "Music", 106),
          null,
        ],
      },
      godot: {
        steps: [
          g("sound-pause", ["Music and Engine", [8, 165, 304, 54]]),
          g("sound-pause", ["Process Mode", [1128, 667, 292, 30]]),
          code("sound-pause-script"),
          null,
        ],
      },
    },
  },
  "game-audio-basics-7-s1": {
    what: "/learning/photo/godot/volume-play.jpg",
    where: {
      unity: u("sound-slider", ["Volume Setting", [1104, 464, 334, 60]]),
      godot: code("sound-volume-script"),
    },
    how: {
      unity: {
        steps: [
          null,
          null,
          null,
          u("sound-slider", ["The two sliders", [30, 98, 240, 24]]),
          u("sound-slider", ["Volume Setting", [1104, 464, 334, 60]]),
          field("sound-slider", "Mixer and Parameter", 495, 30),
          result(
            "unity",
            "volume-play",
            "Music at half, effects at the start value of 0.8.",
          ),
        ],
      },
      godot: {
        steps: [
          buses,
          bus,
          g("sound-slider", ["Labels and sliders", [8, 192, 304, 136]]),
          code("sound-volume-script"),
          g("sound-slider", ["Bus", [1128, 210, 292, 30]]),
          result(
            "godot",
            "volume-play",
            "Music at half, effects at the start value of 0.8.",
          ),
        ],
      },
    },
  },
};
