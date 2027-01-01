// Draws the pictures of the course GameMaker Starter: Pip, a hedgehog that collects apples in
// a garden. All of them are our own.   node scripts/learning-content/gamemaker/pip-art.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const to = "scripts/learning-content/gamemaker/pictures";
const line =
  'stroke="#2b1d1a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
/** Pip looks to the right, in a field of 80 x 64. */
const pip = (step) => {
  const a = Math.sin((step / 4) * Math.PI * 2) * 5;
  const up = Math.abs(Math.cos((step / 4) * Math.PI * 2)) * 2;
  const foot = (x) =>
    `<ellipse cx="${x}" cy="57" rx="7" ry="4" fill="#8a5a44" ${line}/>`;
  const spikes = Array.from({ length: 9 }, (_, i) => {
    const turn = Math.PI * (0.98 - i * 0.085) + 0.1;
    const [c, s] = [Math.cos(turn + 0.5), Math.sin(turn + 0.5)];
    return `<path d="M${36 + 20 * c - 7 * s} ${38 - 18 * s - 7 * c}L${36 + 36 * c} ${38 - 31 * s}L${36 + 20 * c + 7 * s} ${38 - 18 * s + 7 * c}z" fill="#5b3f36" ${line}/>`;
  }).join("");
  return `${foot(26 + a)}${foot(52 - a)}<g transform="translate(0 ${-up})">${spikes}
  <ellipse cx="36" cy="40" rx="27" ry="17" fill="#6e4c40" ${line}/><path d="M44 27q22 0 31 17q-4 12-26 12q-10-14-5-29z" fill="#f0c9a0" ${line}/>
  <circle cx="75" cy="44" r="4.5" fill="#2b1d1a"/><circle cx="59" cy="39" r="3.6" fill="#2b1d1a"/><circle cx="60.3" cy="37.8" r="1.2" fill="#fff"/><circle cx="52" cy="47" r="4" fill="#f09a8a" opacity=".7"/><circle cx="45" cy="29" r="5.5" fill="#f0c9a0" ${line}/></g>`;
};
let seed = 11;
const some = (a, b) =>
  a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a);
const leaves = (w, h, n, color) =>
  Array.from(
    { length: n },
    () =>
      `<circle cx="${some(12, w - 12)}" cy="${some(12, h - 12)}" r="${some(5, 9)}" fill="${color}"/>`,
  ).join("");
const pictures = {
  spr_pip: [80, 64, [0, 1, 2, 3].map(pip)],
  spr_apple: [
    40,
    44,
    [
      `<path d="M20 12q2-8 8-10" fill="none" ${line}/><path d="M20 12q-16-6-17 10t13 19q4-2 8 0q12-3 13-19T20 12z" fill="#e5484d" ${line}/><path d="M26 7q8-6 11 1q-7 4-11-1z" fill="#6fbf5a" ${line} stroke-width="3"/><ellipse cx="11" cy="21" rx="3" ry="5" fill="#fff" opacity=".6"/>`,
    ],
  ],
  spr_hedge: [
    64,
    192,
    [
      `<rect x="3" y="3" width="58" height="186" rx="20" fill="#2f7d4f" ${line}/>${leaves(64, 192, 26, "#3f9c62")}${leaves(64, 192, 10, "#59b878")}`,
    ],
  ],
  spr_mower: [
    96,
    72,
    [
      `<rect x="6" y="14" width="84" height="46" rx="18" fill="#f2b134" ${line}/><rect x="20" y="6" width="42" height="26" rx="10" fill="#414a66" ${line}/><circle cx="78" cy="32" r="6" fill="#ff5d5d" ${line}/><circle cx="24" cy="60" r="10" fill="#2f3550" ${line}/><circle cx="72" cy="60" r="10" fill="#2f3550" ${line}/>`,
    ],
  ],
  spr_tree: [
    160,
    208,
    [
      `<path d="M68 200q6-40 0-70h24q-6 30 0 70q-12 6-24 0z" fill="#8a5a3c" ${line}/><ellipse cx="80" cy="78" rx="72" ry="70" fill="#3c8f55" ${line}/>${Array.from({ length: 16 }, () => `<circle cx="${some(30, 130)}" cy="${some(28, 125)}" r="${some(7, 13)}" fill="#52aa6b"/>`).join("")}`,
    ],
  ],
  spr_home: [
    144,
    128,
    [
      `<path d="M8 122V70q0-62 64-62t64 62v52z" fill="#a8744f" ${line}/><path d="M36 122V82q0-38 36-38t36 38v40z" fill="#3a2620" ${line}/><path d="M8 70Q20 6 72 8t64 62q-20-18-64-18T8 70z" fill="#c94f4f" ${line}/><circle cx="40" cy="36" r="7" fill="#fff"/><circle cx="76" cy="26" r="8" fill="#fff"/><circle cx="110" cy="42" r="6" fill="#fff"/>`,
    ],
  ],
  spr_light: [
    480,
    480,
    [
      '<defs><radialGradient id="g"><stop stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="240" cy="240" r="240" fill="url(#g)"/>',
    ],
  ],
  spr_grass: [
    128,
    128,
    [
      `<rect width="128" height="128" fill="#8ccf74"/><rect width="64" height="64" fill="#84c76d"/><rect x="64" y="64" width="64" height="64" fill="#84c76d"/>${Array.from(
        { length: 9 },
        () => {
          const x = some(8, 116),
            y = some(14, 120);
          return `<path d="M${x} ${y}l3-8 3 8" fill="none" stroke="#6fb45b" stroke-width="2.5" stroke-linecap="round"/>`;
        },
      ).join("")}`,
    ],
  ],
};
mkdirSync(to, { recursive: true });
const browser = await chromium.launch();
for (const [name, [w, h, frames]] of Object.entries(pictures))
  for (const [i, inner] of frames.entries()) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.setContent(
      `<style>body{margin:0;background:transparent}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${inner}</svg>`,
    );
    await page.screenshot({
      path: `${to}/${name}-${i}.png`,
      omitBackground: true,
    });
    await page.close();
  }
await browser.close();

// A bite into an apple: three short bursts of noise that get quieter
const rate = 22050;
const sound = Buffer.alloc(44 + rate * 0.28 * 2);
sound.write("RIFF");
sound.writeUInt32LE(sound.length - 8, 4);
sound.write("WAVEfmt ", 8);
sound.writeUInt32LE(16, 16);
sound.writeUInt16LE(1, 20);
sound.writeUInt16LE(1, 22);
sound.writeUInt32LE(rate, 24);
sound.writeUInt32LE(rate * 2, 28);
sound.writeUInt16LE(2, 32);
sound.writeUInt16LE(16, 34);
sound.write("data", 36);
sound.writeUInt32LE(sound.length - 44, 40);
let soft = 0;
for (let i = 0; i < (sound.length - 44) / 2; i++) {
  const t = i / rate;
  const loud = [0, 0.07, 0.15].reduce(
    (sum, at, n) => sum + (t >= at ? Math.exp(-(t - at) * 55) / (n + 1) : 0),
    0,
  );
  soft = soft * 0.45 + some(-1, 1) * 0.55;
  sound.writeInt16LE(
    Math.round(Math.max(-1, Math.min(1, soft * loud)) * 22000),
    44 + i * 2,
  );
}
writeFileSync(to + "/snd_crunch.wav", sound);
