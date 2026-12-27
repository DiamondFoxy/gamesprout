// The sounds of the course Sound Effects in Audacity. What a task begins with is made
// here from numbers. What it ends with was made in Audacity by the recorder.
import { readFileSync } from "node:fs";
import { wav } from "./sounds.mjs";

const RATE = 44100;
const TAU = Math.PI * 2;
const noiseOf = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed / 2147483647) * 2 - 1;
};
const make = (seconds, sound) =>
  Float32Array.from({ length: Math.round(seconds * RATE) }, (_, i) =>
    sound(i / RATE, i),
  );
/** Puts sounds on top of each other: [sound, when, how loud]. */
const mix = (seconds, ...parts) => {
  const all = new Float32Array(Math.round(seconds * RATE));
  for (const [part, at = 0, level = 1] of parts)
    part.forEach((value, i) => {
      const n = Math.round(at * RATE) + i;
      if (n < all.length) all[n] += value * level;
    });
  return all;
};
const low = (part, cut) => {
  const much = 1 - Math.exp((-TAU * cut) / RATE);
  let kept = 0;
  return part.map((value) => (kept += (value - kept) * much));
};
const high = (part, cut) => {
  const deep = low(part, cut);
  return part.map((value, i) => value - deep[i]);
};
const hiss = (seconds, seed) => make(seconds, noiseOf(seed));
const fall = (t, attack, decay) =>
  Math.min(1, t / attack) * Math.exp(-t / decay);

/** A shoe on gravel: the heel, and then the small stones. */
const step = (seed) => {
  const heel = make(0.12, (t) => Math.sin(TAU * 95 * t) * fall(t, 0.003, 0.03));
  const grit = noiseOf(seed + 5);
  const stones = high(
    make(0.2, (t) => grit() * fall(t, 0.01, 0.05) * (grit() > 0.2 ? 1 : 0.2)),
    900,
  );
  return mix(0.25, [heel, 0, 0.7], [stones, 0.03, 0.55]);
};
/** Syllables of a language that does not exist: [when, how long, how loud]. */
const speech = (seconds, pitch, syllables) =>
  mix(
    seconds,
    ...syllables.map(([at, long, level = 1], n) => {
      let turn = 0;
      const buzz = make(long, (t) => {
        turn += (pitch * (1 + 0.12 * Math.sin(n * 2.3)) - 30 * t) / RATE;
        return ((turn % 1) * 2 - 1) * Math.sin((Math.PI * t) / long) ** 0.6;
      });
      const open = 500 + 330 * Math.sin(n * 1.7);
      const vowel = low(low(buzz, open * 2), open * 2.6);
      const hiss = high(
        make(0.05, noiseOf(n + 3)).map((v, i) => v * (1 - i / 2205)),
        3000,
      );
      return [
        mix(long, [vowel, 0, 2.2], [hiss, 0, n % 3 ? 0 : 0.25]),
        at,
        level,
      ];
    }),
  );
const words = (from, count, level) =>
  Array.from({ length: count }, (_, i) => [
    from + i * 0.21 + (i > 3 ? 0.12 : 0),
    0.18,
    level,
  ]);

const made = {
  // Three steps, with the silence of a room between them.
  "steps-recording.wav": () =>
    mix(
      6,
      [low(hiss(6, 9), 3000), 0, 0.012],
      [step(1), 1.2],
      [step(2), 2.6, 0.9],
      [step(3), 4.2, 1.05],
    ),
  // It begins and ends in the middle of a wave, so it clicks.
  "engine.wav": () => {
    const rough = noiseOf(4);
    return low(
      make(
        2,
        (t) =>
          (((t * 72 + 0.3) % 1) * 1.2 - 0.6) *
            (0.8 + 0.2 * Math.sin(TAU * 9 * t)) +
          rough() * 0.12,
      ),
      1800,
    );
  },
  "voice-noisy.wav": () =>
    mix(
      5,
      [hiss(5, 21), 0, 0.045],
      [make(5, (t) => Math.sin(TAU * 50 * t)), 0, 0.05],
      [speech(5, 130, [...words(1.4, 7), ...words(3.3, 5)]), 0, 0.38],
    ),
  // A whisper, and then a shout.
  "voice-uneven.wav": () =>
    mix(5, [
      speech(5, 140, [...words(0.3, 7, 0.16), ...words(2.6, 7, 1)]),
      0,
      0.5,
    ]),
  "click.wav": () =>
    make(0.35, (t) => Math.sin(TAU * 1500 * t) * fall(t, 0.002, 0.03) * 0.9),
  "open.wav": () =>
    make(
      0.5,
      (t) =>
        Math.sin(TAU * (400 * t + 500 * t * t)) * fall(t, 0.01, 0.16) * 0.22,
    ),
  "error.wav": () =>
    make(
      0.5,
      (t) => (((t * 160) % 1) * 2 - 1) * (t % 0.25 < 0.17 ? 1 : 0) * 0.55,
    ),
  "thud.wav": () =>
    make(0.4, (t) => {
      const drop = 60 * t + 5 * (1 - Math.exp(-t * 30));
      return Math.sin(TAU * drop) * fall(t, 0.002, 0.09) * 0.8;
    }),
  "crack.wav": () => {
    const sharp = noiseOf(31);
    return high(
      make(0.25, (t) => sharp() * fall(t, 0.001, 0.025) * 0.9),
      1500,
    );
  },
};
export const soundOf = (name) =>
  made[name]
    ? wav([made[name]().map((v) => Math.min(0.99, Math.max(-0.99, v)))], RATE)
    : readFileSync(new URL("./audacity/" + name, import.meta.url));

/** The sounds of a task before and after. A task without a sound begins with nothing. */
const files = {
  "1-s1": [[], ["coin.wav"]],
  "1-s2": [[], ["jump.wav"]],
  "2-s1": [["steps-recording.wav"], ["step.wav"]],
  "2-s2": [["engine.wav"], ["engine-soft.wav"]],
  "3-s1": [[], ["footstep.wav"]],
  "3-s2": [["footstep.wav"], ["footsteps-row.wav"]],
  "4-s1": [[], ["explosion.wav"]],
  "4-s2": [["thud.wav", "crack.wav"], ["hit.wav"]],
  "5-s1": [[], ["wind.wav"]],
  "5-s2": [["wind.wav"], ["wind-loop.wav"]],
  "6-s1": [["voice-noisy.wav"], ["voice-clean.wav"]],
  "6-s2": [["voice-clean.wav"], ["voice-clear.wav"]],
  "7-s1": [["voice-uneven.wav"], ["voice-even.wav"]],
  "7-s2": [["click.wav", "open.wav", "error.wav"], ["ui-row.wav"]],
  "8-s1": [["wind-loop.wav"], ["wind.ogg"]],
  "8-s2": [
    ["click.wav", "open.wav", "error.wav"],
    ["click.ogg", "open.ogg", "error.ogg"],
  ],
};
export const tasks = Object.keys(files);
export function filesFor(task) {
  const [start, finished] = files[task].map((names) =>
    Object.fromEntries(names.map((name) => [name, soundOf(name)])),
  );
  return {
    start: Object.keys(start).length
      ? start
      : {
          "read-me.txt":
            "This task begins with an empty project. Open Audacity, and choose\nTracks > Add New > Mono Track.\n",
        },
    finished,
  };
}
