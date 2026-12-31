// The sounds of Night Bakery, for the course Game Audio Basics. They are made here from
// sines and noise, so they are our own, and everybody may use them.
import { RATE, tools, wav } from "./sounds.mjs";

const { TAU, make, sum, later, loud, low, high, fade, hiss, loop, noiseOf } =
  tools;
const shape = (part, form) => part.map((v, i) => v * form(i / RATE));
/** A tone that slides from one pitch to another one, in hertz. */
const slide = (seconds, from, to, form) => {
  let turn = 0;
  return make(seconds, (t) => {
    turn += (from + (to - from) * (t / seconds)) / RATE;
    return Math.sin(TAU * turn) * form(t);
  });
};
const C5 = 523.25;
/** A wooden bar that is hit: its second tone is two octaves above the first one. */
const wood = (pitch, length) =>
  make(
    length,
    (t) =>
      Math.sin(TAU * pitch * t) * fade(t, 0.002, length / 5) +
      0.35 * Math.sin(TAU * pitch * 4 * t) * fade(t, 0.001, length / 22) +
      0.12 * Math.sin(TAU * pitch * 9.2 * t) * fade(t, 0.001, 0.012),
  );

const wave = {
  // Dough on a wooden table.
  knead: () =>
    sum(
      slide(0.2, 150, 70, (t) => fade(t, 0.004, 0.05)),
      shape(low(hiss(0.2, 41), 700), (t) => 2.4 * fade(t, 0.006, 0.035)),
    ),
  dough: () => slide(0.16, 300, 760, (t) => fade(t, 0.004, 0.05)),
  // The oven door: a scrape, and iron on iron.
  door: () =>
    sum(
      shape(
        high(low(hiss(0.22, 17), 2400), 500),
        (t) => 0.7 * Math.sin((Math.PI * t) / 0.22) ** 2,
      ),
      later(
        make(
          0.45,
          (t) =>
            [212, 487, 790, 1325].reduce(
              (all, f, n) => all + Math.sin(TAU * f * t) / (n + 1),
              0,
            ) * fade(t, 0.001, 0.07),
        ),
        0.2,
      ),
    ),
  done: () =>
    make(
      1.1,
      (t) =>
        (Math.sin(TAU * 1568 * t) + 0.4 * Math.sin(TAU * 4300 * t)) *
        fade(t, 0.001, 0.25),
    ),
  burnt: () =>
    shape(
      high(hiss(1, 71), 1500),
      (t) => Math.min(1, t / 0.05) * Math.exp(-t / 0.3),
    ),
  // A crust that crackles.
  crust: () => {
    const chance = noiseOf(19);
    return sum(
      ...Array.from({ length: 26 }, (_, n) =>
        later(
          shape(
            high(hiss(0.012, 500 + n), 1200),
            (t) => (0.4 + 0.6 * Math.abs(chance())) * fade(t, 0.0005, 0.002),
          ),
          0.35 + 0.35 * chance(),
        ),
      ),
    );
  },
  steam: () =>
    shape(high(low(hiss(0.7, 23), 5200), 1400), (t) =>
      t < 0.12 ? (t / 0.12) ** 2 : Math.exp(-(t - 0.12) / 0.18),
    ),
  // The little bell above the door of the shop.
  bell: () => {
    const ring = make(0.9, (t) =>
      [
        [1180, 1, 0.3],
        [1310, 0.7, 0.25],
        [2350, 0.4, 0.12],
      ].reduce(
        (all, [f, level, decay]) =>
          all + level * Math.sin(TAU * f * t) * fade(t, 0.001, decay),
        0,
      ),
    );
    return sum(ring, later(ring, 0.16));
  },
  sale: () => {
    const coin = (f) =>
      make(
        0.3,
        (t) =>
          (Math.sin(TAU * f * t) + 0.6 * Math.sin(TAU * f * 1.51 * t)) *
          fade(t, 0.001, 0.05),
      );
    return sum(coin(2100), later(coin(2500), 0.07), later(coin(1900), 0.13));
  },
  oops: () => slide(0.3, 260, 150, (t) => fade(t, 0.004, 0.12)),
  // The fan of the oven. It whistles at the same pitches as the bell, and covers it.
  hum: () => {
    const air = low(low(hiss(5, 131), 900), 900);
    const whistle = make(5, (t) =>
      [
        [1172, 1],
        [1189, 1],
        [1302, 0.8],
        [1318, 0.8],
        [2345, 0.4],
        [2362, 0.4],
      ].reduce(
        (all, [f, level], n) => all + level * Math.sin(TAU * f * t + n * 1.7),
        0.7 * Math.sin(TAU * 98 * t),
      ),
    );
    return loop(
      sum(
        shape(air, () => 1.6),
        shape(whistle, () => 0.22),
      ),
      1,
    );
  },
  note: () => wood(C5, 0.9),
  bass: () =>
    make(0.9, (t) => Math.sin((TAU * C5 * t) / 8) * fade(t, 0.006, 0.28)),
  kick: () => {
    let turn = 0;
    return make(0.25, (t) => {
      turn += (48 + 130 * Math.exp(-t / 0.022)) / RATE;
      return Math.sin(TAU * turn) * fade(t, 0.001, 0.08);
    });
  },
  clap: () =>
    shape(high(low(hiss(0.18, 59), 4200), 900), (t) => fade(t, 0.001, 0.035)),
  hat: () => shape(high(hiss(0.06, 83), 5000), (t) => fade(t, 0.0005, 0.012)),
  tick: () =>
    make(0.06, (t) => Math.sin(TAU * 1046.5 * t) * fade(t, 0.001, 0.012)),
};
/** The loudest place of each sound. All others reach 0.7. */
const levels = { hum: 0.7, crust: 0.6, steam: 0.55, burnt: 0.6, hat: 0.5 };
/** For the last lesson: one sound begins too late, and one is far too quiet. */
const broken = {
  burnt: (part) => later(part, 0.3),
  door: (part) => part.map((value) => value * 0.12),
};
const made = {};
export function bakerySound(name, bad = false) {
  const id = name.slice(0, -4);
  return (made[name + bad] ??= (() => {
    let part = loud(wave[id](), levels[id] ?? 0.7);
    // The last moment goes down to zero, so that nothing clicks.
    if (id !== "hum")
      part = part.map((v, i) => v * Math.min(1, (part.length - i) / 100));
    return wav([bad && broken[id] ? broken[id](part) : part]);
  })());
}
export const bakerySounds = Object.keys(wave).map((id) => id + ".wav");
export const brokenSounds = Object.keys(broken).map((id) => id + ".wav");
