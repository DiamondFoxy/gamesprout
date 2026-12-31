// Draws the pictures of the course Unity 2D Starter Path: Bolt, a small robot in a scrap
// yard at night. All of them are our own.   node scripts/learning-content/unity/bolt-art.mjs
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const to =
  "scripts/learning-content/unity/unity-2d-starter-path/Assets/Sprites";
const line =
  'stroke="#1a1f33" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';

/** Bolt in a field of 128 x 128. The feet stand on the line y = 124. */
function bolt({
  up = 0,
  tilt = 0,
  legs = [0, 0],
  arm = 0,
  eye = 1,
  lift = [0, 0],
}) {
  const leg = (x, swing, high) =>
    `<g transform="rotate(${swing} ${x} 92)"><path d="M${x} 90V${112 - high}" ${line} stroke-width="11"/><path d="M${x} 90V${112 - high}" stroke="#8fa3c7" stroke-width="5" stroke-linecap="round"/><rect x="${x - 9}" y="${110 - high}" width="22" height="13" rx="5" fill="#ff9f43" ${line}/></g>`;
  return `${leg(50, legs[0], lift[0])}${leg(76, legs[1], lift[1])}
  <g transform="translate(0 ${-up}) rotate(${tilt} 64 90)">
    <path d="M64 24V17" ${line}/><circle cx="64" cy="15" r="6" fill="#ffd54a" ${line}/>
    <rect x="26" y="24" width="76" height="70" rx="20" fill="#5fd3e6" ${line}/>
    <path d="M34 80q30 12 60 0v-4H34z" fill="#3aa9c4"/>
    <rect x="40" y="38" width="56" height="30" rx="13" fill="#16203a" ${line}/>
    <ellipse cx="62" cy="53" rx="6" ry="${7 * eye}" fill="#ffd54a"/><ellipse cx="82" cy="53" rx="6" ry="${7 * eye}" fill="#ffd54a"/>
    <g transform="rotate(${arm} 36 70)"><path d="M36 70L30 88" ${line} stroke-width="12"/><path d="M36 70L30 88" stroke="#8fa3c7" stroke-width="6" stroke-linecap="round"/></g>
  </g>`;
}
const idle = [0, 1, 2, 3].map((i) =>
  bolt({ up: [0, 2, 3, 1][i], arm: [0, 4, 6, 3][i], eye: i === 3 ? 0.15 : 1 }),
);
const run = [0, 1, 2, 3, 4, 5].map((i) => {
  const turn = Math.sin((i / 6) * Math.PI * 2);
  const high = Math.cos((i / 6) * Math.PI * 2);
  return bolt({
    ...{ up: Math.abs(high) * 5 + 2, tilt: 7, arm: turn * 38 },
    legs: [turn * 34, -turn * 34],
    lift: [Math.max(0, high) * 9, Math.max(0, -high) * 9],
  });
});
const jump = [
  bolt({ up: 8, tilt: 5, legs: [26, -20], lift: [6, 10], arm: 70 }),
  bolt({ up: 4, tilt: -4, legs: [-14, 18], lift: [4, 4], arm: -60 }),
];
const frames = [...idle, ...run, ...jump];

// Always the same "chance"
let seed = 7;
const some = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const range = (a, b) => a + some() * (b - a);
const night = `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#0d1230"/><stop offset=".65" stop-color="#2a2f63"/><stop offset="1" stop-color="#5b4a86"/></linearGradient></defs>
<rect width="2560" height="1080" fill="url(#s)"/><circle cx="1800" cy="230" r="86" fill="#fff3c9"/><circle cx="1768" cy="206" r="16" fill="#efdca0"/><circle cx="1828" cy="262" r="24" fill="#efdca0"/>
${Array.from({ length: 120 }, () => `<circle cx="${range(0, 2560)}" cy="${range(0, 620)}" r="${range(1, 3)}" fill="#fff" opacity="${range(0.3, 0.9)}"/>`).join("")}
${Array.from({ length: 21 }, (_, i) => {
  const x = i * 124 + range(-20, 20),
    h = range(180, 430),
    w = range(90, 150);
  return `<rect x="${x}" y="${1080 - h}" width="${w}" height="${h}" fill="#1c2148"/>${Array.from({ length: Math.floor(h / 46) }, (_, k) => [0, 1, 2].map((c) => (some() > 0.55 ? `<rect x="${x + 14 + c * 30}" y="${1080 - h + 18 + k * 42}" width="14" height="20" fill="#ffcf6b" opacity=".75"/>` : "")).join("")).join("")}`;
}).join("")}`;
const metal = (
  w,
  h,
  top,
) => `<rect width="${w}" height="${h}" fill="#3a4161"/><rect width="${w}" height="${top}" fill="#6f7ca8"/><rect y="${top}" width="${w}" height="6" fill="#262c47"/>
${Array.from({ length: Math.floor(w / 100) }, (_, i) => `<path d="M${i * 100} ${top + 6}V${h}" stroke="#2c3252" stroke-width="5"/><circle cx="${i * 100 + 16}" cy="${top + 24}" r="5" fill="#8b97bf"/><circle cx="${i * 100 + 84}" cy="${top + 24}" r="5" fill="#8b97bf"/>`).join("")}`;
const pictures = {
  Bolt: [128, 128, idle[0]],
  BoltSheet: [
    128 * frames.length,
    128,
    frames
      .map(
        (frame, i) =>
          `<svg x="${i * 128}" width="128" height="128" viewBox="0 0 128 128">${frame}</svg>`,
      )
      .join(""),
  ],
  Night: [2560, 1080, night],
  Ground: [2000, 200, metal(2000, 200, 26)],
  Platform: [
    300,
    60,
    `<rect x="3" y="3" width="294" height="54" rx="12" fill="#4a5380" ${line}/><rect x="6" y="6" width="288" height="16" rx="8" fill="#8f9cca"/>${[40, 110, 190, 260].map((x) => `<circle cx="${x}" cy="40" r="6" fill="#262c47"/>`).join("")}`,
  ],
  Battery: [
    64,
    80,
    `<rect x="22" y="4" width="20" height="12" rx="3" fill="#c9d3ee" ${line}/><rect x="8" y="14" width="48" height="60" rx="10" fill="#7be07b" ${line}/><path d="M36 22L20 48h12l-4 20 18-28H34z" fill="#fff8d6" ${line} stroke-width="3"/>`,
  ],
  Roller: [
    120,
    120,
    `<g ${line}>${Array.from({ length: 8 }, (_, i) => `<path d="M50 14L60 0L70 14z" fill="#d8deef" transform="rotate(${i * 45} 60 60)"/>`).join("")}<circle cx="60" cy="60" r="46" fill="#e4575f"/></g><circle cx="60" cy="60" r="32" fill="#a8323f"/><path d="M38 50l16 7M82 50l-16 7" ${line}/><circle cx="48" cy="64" r="6" fill="#fff"/><circle cx="72" cy="64" r="6" fill="#fff"/>`,
  ],
  Door: [
    140,
    200,
    `<path d="M10 196V60q0-52 60-52t60 52v136z" fill="#56608f" ${line}/><path d="M28 196V66q0-40 42-40t42 40v130z" fill="#1d2444" ${line}/><circle cx="70" cy="60" r="12" fill="#ffd54a" ${line}/><path d="M70 90v106" stroke="#56608f" stroke-width="5"/>`,
  ],
  Spark: [
    32,
    32,
    '<path d="M16 1l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#fff"/>',
  ],
};
mkdirSync(to, { recursive: true });
const browser = await chromium.launch();
for (const [name, [w, h, inner]] of Object.entries(pictures)) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.setContent(
    `<style>body{margin:0;background:transparent}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${inner}</svg>`,
  );
  await page.screenshot({ path: `${to}/${name}.png`, omitBackground: true });
  await page.close();
}
await browser.close();
