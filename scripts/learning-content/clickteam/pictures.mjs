// Draws the pictures and makes the sounds of the course Clickteam Fusion Starter.
// node scripts/learning-content/clickteam/pictures.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const out = import.meta.dirname + "/clickteam-fusion-starter/pictures";
const eye = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * 0.3}" cy="${y}" r="${r * 0.55}" fill="#17324d"/>`;
/** The fish looks to the right. `tail` is how far its tail swings. */
const fish = (tail) =>
  `<path d="M18 ${24 + tail} L3 ${10 + tail} Q9 ${24 + tail} 3 ${38 + tail} Z" fill="#e8590c"/>
  <path d="M28 12 Q36 1 46 11 Z" fill="#e8590c"/>
  <ellipse cx="38" cy="25" rx="24" ry="16" fill="#ff922b"/>
  <path d="M30 10 Q25 25 30 40 L36 41 Q31 25 36 9 Z" fill="#fff4e6"/>
  <path d="M46 10 Q42 25 46 40 L50 38 Q46 25 50 12 Z" fill="#fff4e6"/>
  <path d="M34 28 Q38 ${38 - tail} 44 30 Z" fill="#e8590c"/>
  ${eye(53, 21, 5)}<path d="M55 32 Q59 31 61 28" stroke="#8a3208" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const jelly = (sway) =>
  `${[16, 25, 34, 43].map((x, i) => `<path d="M${x} 30 q${i % 2 ? sway : -sway} 9 0 17 t0 14" stroke="#da77f2" stroke-width="3.5" fill="none" stroke-linecap="round"/>`).join("")}
  <path d="M6 32 Q6 4 30 4 Q54 4 54 32 Q48 38 42 32 Q36 38 30 32 Q24 38 18 32 Q12 38 6 32 Z" fill="#9c36b5"/>
  <path d="M14 20 Q18 9 28 9" stroke="#eebefa" stroke-width="3" fill="none" stroke-linecap="round"/>${eye(23, 23, 4)}${eye(37, 23, 4)}`;
const weed = (x, h, color) =>
  `<path d="M${x} 480 q-14 -${h / 4} 0 -${h / 2} t0 -${h / 2} q10 ${h / 4} 6 ${h / 2} t4 ${h / 2} Z" fill="${color}"/>`;
const pictures = {
  ocean: [
    640,
    480,
    `<defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4dabf7"/><stop offset="1" stop-color="#1864ab"/></linearGradient></defs>
    <rect width="640" height="480" fill="url(#w)"/>
    ${[60, 210, 380, 520].map((x) => `<path d="M${x} 0 L${x + 50} 0 L${x - 40} 480 L${x - 150} 480 Z" fill="#fff" opacity=".06"/>`).join("")}
    ${weed(40, 110, "#2b8a3e")}${weed(62, 70, "#37b24d")}${weed(590, 130, "#2b8a3e")}${weed(566, 80, "#37b24d")}${weed(330, 60, "#2f9e44")}
    <path d="M0 448 Q90 430 190 446 T400 444 T640 440 L640 480 L0 480 Z" fill="#ffe8a8"/>
    <path d="M0 464 Q120 452 260 464 T640 458 L640 480 L0 480 Z" fill="#f5d67b"/>`,
  ],
  finn: [64, 48, fish(0)],
  swim01: [64, 48, fish(0)],
  swim02: [64, 48, fish(5)],
  swim03: [64, 48, fish(0)],
  swim04: [64, 48, fish(-5)],
  ...Object.fromEntries(
    [0, 5, 0, -5].map((tail, i) => [
      `left0${i + 1}`,
      [64, 48, `<g transform="matrix(-1 0 0 1 64 0)">${fish(tail)}</g>`],
    ]),
  ),
  pearl: [
    28,
    28,
    `<circle cx="14" cy="14" r="12.5" fill="#f3d9fa"/><circle cx="14" cy="14" r="12.5" fill="none" stroke="#b197fc" stroke-width="2"/><circle cx="10" cy="9.5" r="4" fill="#fff"/>`,
  ],
  jelly: [60, 64, jelly(5)],
  rock: [
    96,
    72,
    `<path d="M4 70 Q0 40 20 30 Q28 6 52 8 Q78 8 82 34 Q98 46 92 70 Z" fill="#5c6b7a"/><path d="M14 66 Q12 44 28 36 Q36 16 54 16" stroke="#8d9bab" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="64" cy="44" r="5" fill="#465463"/><circle cx="48" cy="56" r="4" fill="#465463"/>`,
  ],
  chest: [
    72,
    60,
    `<path d="M6 28 Q6 6 36 6 Q66 6 66 28 Z" fill="#a0560f"/><rect x="6" y="28" width="60" height="28" rx="3" fill="#8a4508"/><rect x="6" y="25" width="60" height="6" fill="#ffd43b"/><rect x="14" y="8" width="6" height="48" fill="#ffd43b"/><rect x="52" y="8" width="6" height="48" fill="#ffd43b"/><rect x="30" y="24" width="12" height="14" rx="2" fill="#fab005"/><circle cx="36" cy="31" r="2.5" fill="#5f3b00"/>`,
  ],
};
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, [w, h, svg]] of Object.entries(pictures)) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(
    `<style>body{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${svg}</svg>`,
  );
  await page.screenshot({ path: `${out}/${name}.png`, omitBackground: true });
}
await browser.close();

/** A sound: for each moment its height in hertz and how loud it is */
function sound(name, seconds, tone) {
  const rate = 22050;
  const count = Math.round(seconds * rate);
  const data = Buffer.alloc(44 + count * 2);
  data.write("RIFF", 0);
  data.writeUInt32LE(36 + count * 2, 4);
  data.write("WAVEfmt ", 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(rate, 24);
  data.writeUInt32LE(rate * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36);
  data.writeUInt32LE(count * 2, 40);
  let phase = 0;
  for (let i = 0; i < count; i++) {
    const [hertz, loud] = tone(i / count);
    phase += (hertz * 2 * Math.PI) / rate;
    data.writeInt16LE(Math.round(Math.sin(phase) * loud * 20000), 44 + i * 2);
  }
  writeFileSync(`${out}/${name}.wav`, data);
}
sound("pling", 0.28, (t) => [t < 0.35 ? 880 : 1320, (1 - t) ** 1.5]);
sound("ouch", 0.35, (t) => [420 - 260 * t, (1 - t) ** 1.2]);
