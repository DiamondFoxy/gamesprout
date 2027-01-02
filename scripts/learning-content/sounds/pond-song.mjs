// Writes the song of the course Rhythm Game in Godot. It is made only of numbers, and belongs to
// this project: 120 beats in a minute, 48 beats, and a soft end.
// node scripts/learning-content/sounds/pond-song.mjs song.wav
// ffmpeg -i song.wav -c:a libvorbis -q:a 3 scripts/learning-content/sounds/pond.ogg
import { writeFileSync } from "node:fs";

const RATE = 32000;
const BEAT = 0.5;
const sound = new Float32Array(Math.round(RATE * 27));
const tone = (note) => 440 * 2 ** ((note - 69) / 12);
let seed = 7;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
/** Adds a sound at a beat. shape(time, phase) gives the wave. */
function add(beat, seconds, loud, shape) {
  const from = Math.round(beat * BEAT * RATE);
  for (let i = 0; i < seconds * RATE && from + i < sound.length; i++) {
    const t = i / RATE;
    const soft = Math.min(1, t / 0.004, (seconds - t) / 0.02);
    sound[from + i] += shape(t) * loud * soft;
  }
}
const wave = (t, f) => Math.sin(2 * Math.PI * f * t);
const kick = (b) =>
  add(
    b,
    0.16,
    0.55,
    (t) => wave(t, 50 + 40 * Math.exp(-t * 30)) * Math.exp(-t * 18),
  );
const hat = (b) => add(b, 0.05, 0.09, (t) => noise() * Math.exp(-t * 80));
const clap = (b) => add(b, 0.12, 0.2, (t) => noise() * Math.exp(-t * 35));
const bass = (b, n) =>
  add(
    b,
    0.42,
    0.24,
    (t) => (wave(t, tone(n)) + 0.3 * wave(t, 2 * tone(n))) * Math.exp(-t * 4),
  );
const bell = (b, n, long = 0.45) =>
  add(
    b,
    long,
    0.2,
    (t) =>
      (wave(t, tone(n)) + 0.4 * wave(t, 3 * tone(n)) * Math.exp(-t * 14)) *
      Math.exp(-t * (1.6 / long)),
  );

const roots = [45, 41, 48, 43]; // A, F, C and G, four beats each
const melody = [
  [0, 69],
  [1, 72],
  [2, 76],
  [3, 72],
  [4, 69],
  [5, 72],
  [6, 77],
  [7, 76],
  [8, 72],
  [9, 76],
  [10, 79],
  [11, 76],
  [12, 74],
  [13, 71],
  [14, 74],
  [14.5, 76],
  [15, 74],
];
for (let b = 0; b < 48; b++) {
  const root = roots[(b >> 2) % 4];
  kick(b);
  hat(b + 0.5);
  if (b >= 8 && b % 2 === 1) clap(b);
  bass(b, root);
  if (b >= 16) bass(b + 0.5, root + 12);
}
// The melody comes three times. The last time, it is an octave of bells higher at the end.
for (const round of [0, 1, 2])
  for (const [b, n] of melody)
    bell(round * 16 + b, n + (round === 2 && b >= 12 ? 12 : 0));
bell(48, 69, 2.2);
bell(48, 76, 2.2);
bass(48, 45);

const file = Buffer.alloc(44 + sound.length * 2);
file.write("RIFF", 0);
file.writeUInt32LE(36 + sound.length * 2, 4);
file.write("WAVEfmt ", 8);
file.writeUInt32LE(16, 16);
file.writeUInt16LE(1, 20);
file.writeUInt16LE(1, 22);
file.writeUInt32LE(RATE, 24);
file.writeUInt32LE(RATE * 2, 28);
file.writeUInt16LE(2, 32);
file.writeUInt16LE(16, 34);
file.write("data", 36);
file.writeUInt32LE(sound.length * 2, 40);
sound.forEach((v, i) =>
  file.writeInt16LE(Math.round(Math.tanh(v) * 30000), 44 + i * 2),
);
writeFileSync(process.argv[2], file);
