// All sounds of the course Sound in Godot, made here from sines and noise. So
// they are our own, and everybody may use them.
//
//   node scripts/learning-content/sounds.mjs   writes the music as OGG again
//                                              (needs ffmpeg)
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const TAU = Math.PI * 2;
export const RATE = 22050;
/** The same noise in every run. */
const noiseOf = (seed) => () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return (seed / 1073741824 - 1) * 0.999;
};
/** `sound(t)` for each moment, from -1 to 1. */
const make = (seconds, sound, rate = RATE) =>
  Float64Array.from({ length: Math.round(seconds * rate) }, (_, i) =>
    sound(i / rate, i),
  );
const sum = (...parts) => {
  const all = new Float64Array(Math.max(...parts.map(({ length }) => length)));
  for (const part of parts) part.forEach((value, i) => (all[i] += value));
  return all;
};
/** Puts a sound later. With `around`, its end comes back at the beginning. */
const later = (part, seconds, around, rate = RATE) => {
  const from = Math.round(seconds * rate);
  const all = new Float64Array(
    around ? Math.round(around * rate) : from + part.length,
  );
  part.forEach((value, i) => (all[(from + i) % all.length] += value));
  return all;
};
const loud = (part, level) => {
  const top = part.reduce((most, value) => Math.max(most, Math.abs(value)), 0);
  return part.map((value) => (value / top) * level);
};
/** Lets low sounds through. `cut` is in hertz, a number or a function. */
const low = (part, cut, rate = RATE) => {
  let held = 0;
  return part.map((value, i) => {
    const hertz = typeof cut === "function" ? cut(i / rate) : cut;
    held += (1 - Math.exp((-TAU * hertz) / rate)) * (value - held);
    return held;
  });
};
const high = (part, cut) => {
  const deep = low(part, cut);
  return part.map((value, i) => value - deep[i]);
};
const fade = (t, attack, decay) =>
  Math.min(1, t / attack) * Math.exp(-t / decay);
const hiss = (seconds, seed) => make(seconds, noiseOf(seed));
/** Joins the end to the beginning, so that a loop has no seam. */
const loop = (part, seconds) => {
  const over = Math.round(seconds * RATE);
  const length = part.length - over;
  return part.slice(0, length).map((value, i) => {
    if (i >= over) return value;
    const share = i / over;
    return value * Math.sqrt(share) + part[length + i] * Math.sqrt(1 - share);
  });
};

const step = (seed, cut) =>
  loud(
    sum(
      low(hiss(0.16, seed), cut).map((v, i) => v * fade(i / RATE, 0.003, 0.03)),
      make(0.16, (t) => 0.12 * Math.sin(TAU * 85 * t) * fade(t, 0.003, 0.035)),
    ),
    0.6,
  );
const bird = (notes) =>
  sum(
    ...notes.map(([at, from, to]) => {
      let turn = 0;
      return later(
        make(0.11, (t) => {
          turn += (from + ((to - from) * t) / 0.11) / RATE;
          return Math.sin(TAU * turn) * Math.sin((Math.PI * t) / 0.11);
        }),
        at,
      );
    }),
  );
/**
 * A made-up language: a buzz that is shaped by a moving mouth. `words` are the
 * times of the syllables, and `voice` is the pitch in hertz.
 */
const speech = (words, voice, length = 0.17) =>
  sum(
    ...words.map((at, n) => {
      let turn = 0;
      const pitch = voice + (voice / 120) * 25 * Math.sin(n * 2.3);
      const buzz = make(length, (t) => {
        turn += (pitch - voice * 0.5 * t) / RATE;
        return ((turn % 1) * 2 - 1) * Math.sin((Math.PI * t) / length);
      });
      const open = 500 + 350 * Math.sin(n * 1.7);
      return later(high(low(low(buzz, open * 2), open * 2.4), 180), at);
    }),
  );
const talk = () =>
  speech([0, 0.2, 0.36, 0.62, 0.8, 0.98, 1.3, 1.46, 1.7, 1.88], 120);
/** One sentence with so many syllables. A comma makes a short pause. */
const sentence = (counts, voice) => {
  let at = 0;
  return speech(
    counts.flatMap((count) => {
      const times = Array.from({ length: count }, (_, i) => at + i * 0.17);
      at += count * 0.17 + 0.25;
      return times;
    }),
    voice,
  );
};
const MIRA = 215;
const BLOB = 105;

const wave = {
  coin: () =>
    sum(
      make(0.07, (t) => Math.sin(TAU * 988 * t) * Math.min(1, t / 0.002)),
      later(
        make(0.42, (t) => {
          const tone = Math.sin(TAU * 1319 * t);
          return (tone + 0.3 * Math.sin(TAU * 2638 * t)) * fade(t, 0.002, 0.1);
        }),
        0.07,
      ),
    ),
  step1: () => step(11, 900),
  step2: () => step(77, 1200),
  step3: () => step(205, 700),
  hover: () =>
    make(0.05, (t) => Math.sin(TAU * 1500 * t) * fade(t, 0.002, 0.018)),
  press: () =>
    sum(
      make(0.06, (t) => Math.sin(TAU * 520 * t) * fade(t, 0.002, 0.03)),
      later(
        make(0.14, (t) => Math.sin(TAU * 780 * t) * fade(t, 0.002, 0.04)),
        0.05,
      ),
    ),
  open: () => {
    // A creak: many small knocks that come faster and slower.
    const knock = low(hiss(0.012, 5), 1800);
    const knocks = [];
    for (
      let at = 0;
      at < 0.75;
      at += 0.014 + 0.016 * Math.abs(Math.cos(at * 5))
    )
      knocks.push(later(knock, at));
    return sum(
      ...knocks,
      later(
        low(hiss(0.3, 9), 350).map(
          (v, i) => 5 * v * fade(i / RATE, 0.004, 0.06),
        ),
        0.8,
      ),
    );
  },
  locked: () => {
    const knock = make(0.12, (t) => {
      const metal = [410, 1130, 1870, 2630].map((f) => Math.sin(TAU * f * t));
      return metal.reduce((a, b) => a + b) * fade(t, 0.001, 0.025);
    });
    return sum(knock, later(knock, 0.13), later(knock, 0.22));
  },
  swing: () => {
    const cut = (t) => 500 + 3500 * Math.sin((Math.PI * t) / 0.26) ** 2;
    return high(low(low(hiss(0.26, 31), cut), cut), 400).map(
      (v, i) => v * Math.sin((Math.PI * i) / RATE / 0.26) ** 2,
    );
  },
  hit: () => {
    let turn = 0;
    return sum(
      make(0.25, (t) => {
        turn += (60 + 140 * Math.exp(-t / 0.03)) / RATE;
        return Math.sin(TAU * turn) * fade(t, 0.001, 0.07);
      }),
      low(hiss(0.25, 63), 2600).map((v, i) => v * fade(i / RATE, 0.001, 0.02)),
    );
  },
  // A falling star: a whistle that gets lower and louder for exactly 1.6 seconds.
  fall: () => {
    let turn = 0;
    return make(1.6, (t) => {
      turn += (1900 - 1250 * (t / 1.6) ** 2) / RATE;
      return Math.sin(TAU * turn) * (0.15 + 0.85 * (t / 1.6) ** 2);
    }).map((v, i, all) => v * Math.min(1, (all.length - i) / 200));
  },
  boom: () => {
    let turn = 0;
    return sum(
      make(1.6, (t) => {
        turn += (38 + 90 * Math.exp(-t / 0.05)) / RATE;
        return 1.6 * Math.sin(TAU * turn) * fade(t, 0.001, 0.4);
      }),
      low(hiss(1.6, 87), (t) => 300 + 2600 * Math.exp(-t / 0.12)).map(
        (v, i) => v * 2 * fade(i / RATE, 0.001, 0.35),
      ),
    );
  },
  bell: () =>
    make(2.6, (t) =>
      [
        [220, 1, 1],
        [441, 0.6, 0.7],
        [527, 0.5, 0.5],
        [662, 0.35, 0.4],
        [883, 0.25, 0.3],
        [1190, 0.2, 0.15],
      ].reduce((all, [f, level, decay]) => {
        return (
          all + level * Math.sin(TAU * f * t) * fade(t, 0.002, decay * 0.8)
        );
      }, 0),
    ),
  wind: () => {
    const cut = (t) => 320 + 180 * Math.sin((TAU * t) / 6) ** 2;
    const air = low(low(hiss(7, 101), cut), cut);
    return loop(
      air.map((v, i) => v * (0.7 + 0.3 * Math.sin((TAU * i) / RATE / 6))),
      1,
    );
  },
  bird1: () =>
    bird([
      [0, 2600, 3400],
      [0.15, 2700, 3500],
      [0.3, 3400, 2500],
    ]),
  bird2: () =>
    bird([
      [0, 3900, 3200],
      [0.13, 3900, 3200],
      [0.26, 3900, 3200],
      [0.39, 3900, 3000],
    ]),
  fire: () => {
    const random = noiseOf(7);
    const deep = low(hiss(4.5, 13), 260).map((v) => v * 1.4);
    const snaps = Array.from({ length: 60 }, (_, i) =>
      later(
        high(hiss(0.02, 300 + i), 900).map(
          (v, n) =>
            v *
            (0.3 + 0.7 * Math.abs(random())) *
            fade(n / RATE, 0.0005, 0.003),
        ),
        2.2 + 2.2 * random(),
      ),
    );
    return loop(sum(deep, ...snaps).slice(0, Math.round(4.5 * RATE)), 0.5);
  },
  drip: () => {
    let turn = 0;
    return make(0.12, (t) => {
      turn += (700 + 9000 * t) / RATE;
      return Math.sin(TAU * turn) * fade(t, 0.002, 0.025);
    });
  },
  talk,
  // The sentences of the subtitle course. Mira has a high voice, and Blob a low one.
  line1: () => sentence([5], MIRA),
  line2: () => sentence([6], BLOB),
  line3: () => sentence([8], MIRA),
  line4: () => sentence([5, 8], BLOB),
  shout: () => sentence([2], MIRA),
  // A message on the radio: four sentences with pauses.
  radio: () =>
    [
      [0.5, [4, 7]],
      [4, [9]],
      [7, [6, 6]],
      [10.5, [8]],
    ]
      .map(([at, counts]) => later(sentence(counts, 150), at))
      .reduce((all, part) => sum(all, part)),
  // The same as it came from a bad microphone: late and quiet.
  recording: () => loud(later(talk(), 1.2), 0.06),
  // All its tones fit into one second, so it has no seam.
  motor: () =>
    make(1, (t) => {
      const tone = [90, 180, 270, 361, 540].map(
        (f, n) => Math.sin(TAU * f * t + n) / (n + 1),
      );
      return (
        tone.reduce((a, b) => a + b) * (0.8 + 0.2 * Math.sin(TAU * 12 * t))
      );
    }),
};
/** A drop of a loud sound, so that the ear is safe: nothing is above 0.8. */
const levels = {
  hover: 0.4,
  swing: 0.5,
  hit: 0.6,
  fall: 0.3,
  boom: 0.6,
  press: 0.45,
  wind: 0.35,
  bird1: 0.3,
  bird2: 0.25,
  fire: 0.95,
  motor: 0.5,
  coin: 0.5,
  bell: 0.7,
  open: 0.6,
  locked: 0.5,
  recording: 0.06,
};

// ---------- Music: 120 beats a minute, 4 bars, so 8 seconds ----------
const MUSIC = 8;
const HIGH = 44100;
const beat = 0.5;
const tone = (note) => 440 * 2 ** ((note - 69) / 12);
const chords = [
  [57, 60, 64],
  [53, 57, 60],
  [48, 52, 55],
  [55, 59, 62],
];
const track = (notes, sound) => {
  const all = new Float64Array(MUSIC * HIGH);
  for (const [at, note, length] of notes) {
    const from = Math.round(at * HIGH);
    const count = Math.round(length * HIGH);
    for (let i = 0; i < count; i++)
      all[(from + i) % all.length] += sound(i / HIGH, tone(note), length);
  }
  return all;
};
const soft = (t, f, length) =>
  (Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * 2 * f * t)) *
  Math.sin(Math.PI * Math.min(1, t / length)) *
  0.5;
const pluck = (t, f) =>
  (Math.sin(TAU * f * t) + 0.4 * Math.sin(TAU * 3 * f * t)) *
  fade(t, 0.004, 0.16);
const saw = (t, f) => (((f * t) % 1) * 2 - 1) * fade(t, 0.004, 0.14);
const music = {
  calm: () =>
    sum(
      track(
        chords.flatMap((chord, bar) => chord.map((n) => [bar * 2, n, 2.6])),
        soft,
      ),
      track(
        chords.flatMap((chord, bar) =>
          [0, 1, 2, 1].map((n, i) => [bar * 2 + i * beat, chord[n] + 12, 0.8]),
        ),
        pluck,
      ),
    ),
  drums: () => {
    const all = new Float64Array(MUSIC * HIGH);
    const random = noiseOf(3);
    const put = (at, length, sound) => {
      const from = Math.round(at * HIGH);
      for (let i = 0; i < length * HIGH; i++)
        all[(from + i) % all.length] += sound(i / HIGH);
    };
    for (let n = 0; n < 16; n++) {
      let turn = 0;
      put(n * beat, 0.25, (t) => {
        turn += (50 + 120 * Math.exp(-t / 0.025)) / HIGH;
        return Math.sin(TAU * turn) * fade(t, 0.001, 0.09);
      });
      if (n % 2)
        put(n * beat, 0.2, (t) => 0.5 * random() * fade(t, 0.001, 0.05));
      for (const half of [0, 0.25])
        put(
          n * beat + half,
          0.05,
          (t) => 0.2 * random() * fade(t, 0.001, 0.012),
        );
    }
    return all;
  },
  battle: () =>
    sum(
      music.drums(),
      track(
        chords.flatMap(([n], bar) =>
          Array.from({ length: 8 }, (_, i) => [
            bar * 2 + i * 0.25,
            n - 24 + (i % 4 === 3 ? 12 : 0),
            0.24,
          ]),
        ),
        saw,
      ).map((v) => v * 0.7),
      track(
        chords.flatMap((chord, bar) =>
          [2, 1, 2, 0, 2, 1, 0, 1].map((n, i) => [
            bar * 2 + i * 0.25,
            chord[n] + 12,
            0.24,
          ]),
        ),
        saw,
      ).map((v) => v * 0.35),
    ),
};

/** Samples as a WAV file with 16 bits. */
export function wav(channels, rate = RATE) {
  const [{ length }] = channels;
  const size = length * channels.length * 2;
  const file = Buffer.alloc(44 + size);
  file.write("RIFF", 0);
  file.writeUInt32LE(36 + size, 4);
  file.write("WAVEfmt ", 8);
  file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20);
  file.writeUInt16LE(channels.length, 22);
  file.writeUInt32LE(rate, 24);
  file.writeUInt32LE(rate * channels.length * 2, 28);
  file.writeUInt16LE(channels.length * 2, 32);
  file.writeUInt16LE(16, 34);
  file.write("data", 36);
  file.writeUInt32LE(size, 40);
  let at = 44;
  for (let i = 0; i < length; i++)
    for (const channel of channels)
      at = file.writeInt16LE(Math.round(channel[i] * 32767), at);
  return file;
}
const oggs = new URL("./sounds/", import.meta.url);
const made = {};
/** A sound file by its name, such as coin.wav or calm.ogg. */
export function soundFile(name) {
  if (made[name]) return made[name];
  const id = name.slice(0, -4);
  made[name] = name.endsWith(".ogg")
    ? readFileSync(new URL(name, oggs))
    : id === "music"
      ? // The largest form: two channels with 44,100 samples a second.
        wav(Array(2).fill(loud(music.calm(), 0.5)), HIGH)
      : wav([loud(wave[id](), levels[id] ?? 0.7)]);
  return made[name];
}
/** What the sounds of other courses are made with. */
export const tools = {
  ...{ TAU, make, sum, later, loud, low, high, fade, hiss, loop, noiseOf },
};
export const soundNames = [
  ...Object.keys(wave).map((id) => id + ".wav"),
  ...Object.keys(music).map((id) => id + ".ogg"),
  "music.wav",
];

if (process.argv[1] === fileURLToPath(import.meta.url))
  for (const [id, play] of Object.entries(music)) {
    const file = fileURLToPath(new URL(id, oggs));
    writeFileSync(
      file + ".wav",
      wav([loud(play(), id === "calm" ? 0.45 : 0.6)], HIGH),
    );
    execFileSync("ffmpeg", [
      ...[
        "-loglevel",
        "error",
        "-y",
        "-i",
        file + ".wav",
        "-map_metadata",
        "-1",
      ],
      ...["-c:a", "libvorbis", "-q:a", "3", file + ".ogg"],
    ]);
    rmSync(file + ".wav");
    console.log(id, readFileSync(file + ".ogg").length);
  }
