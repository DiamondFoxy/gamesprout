// A tiny game with your pictures. What is not painted yet is a gray box.
const [WIDE, HIGH] = [208, 112];
const field = document.querySelector("canvas");
const sizes =
  typeof view === "undefined" ? { zoom: 4, smooth: false, whole: true } : view;
field.width = WIDE;
field.height = HIGH;
field.style.width = WIDE * sizes.zoom + "px";
field.style.imageRendering = sizes.smooth ? "auto" : "pixelated";
const ink = field.getContext("2d");
const plan = typeof moves === "undefined" ? {} : moves;
const keys = new Set();
const ground = HIGH - 32;
const hero = { x: 40, side: 1, move: "idle", since: 0, box: 16 };
const enemy = { x: 176, side: -1, away: 0 };
const nuts = [16, 88, 120, 152];
let points = 0;
let time = 0;
addEventListener("keydown", (event) => {
  if (event.key.startsWith("Arrow") || event.key === " ")
    event.preventDefault();
  keys.add(event.key);
  if (event.key === " " && plan.strike && hero.move !== "strike")
    begin("strike");
});
addEventListener("keyup", (event) => keys.delete(event.key));
addEventListener("blur", () => keys.clear());
const begin = (move) => {
  hero.move = move;
  hero.since = time;
};
/** Which frame belongs to this moment? Each step is [frame, milliseconds]. */
function frameAt(steps, since, once) {
  const whole = steps.reduce((sum, [, long]) => sum + long, 0);
  if (once && since >= whole) return undefined;
  let left = since % whole;
  for (const [number, long] of steps) if ((left -= long) < 0) return number;
}
function put(name, number, x, y, side = 1, box = 16) {
  if (sizes.whole) [x, y] = [Math.round(x), Math.round(y)];
  const rows = frameOf(name, number);
  ink.save();
  ink.translate(x + (side < 0 ? box : 0), y);
  ink.scale(side, 1);
  if (Object.keys(count(rows)).length) drawFrame(ink, rows);
  else {
    ink.fillStyle = "#8b8794";
    ink.fillRect(2, 2, box - 4, box - 2);
  }
  ink.restore();
}
function update(step) {
  const way = keys.has("ArrowRight") - keys.has("ArrowLeft");
  if (hero.move !== "strike") {
    if (way) hero.side = way;
    hero.x = Math.min(WIDE - 16, Math.max(0, hero.x + way * 52 * step));
    const next = way && plan.walk ? "walk" : "idle";
    if (next !== hero.move) begin(next);
  } else if (
    Math.abs(hero.x + hero.side * 10 - enemy.x) < 14 &&
    time - hero.since > 160 &&
    !enemy.away
  ) {
    enemy.away = 2.5;
    points += 5;
  }
  for (const [index, x] of nuts.entries())
    if (Math.abs(hero.x + 4 - x) < 9) {
      nuts[index] = (x + 97) % (WIDE - 12);
      points += 1;
    }
  if (enemy.away) enemy.away = Math.max(0, enemy.away - step);
  else {
    enemy.x += enemy.side * 14 * step;
    if (enemy.x < 130 || enemy.x > WIDE - 16) enemy.side *= -1;
  }
}
function paint() {
  ink.fillStyle = "#a8d8f0";
  ink.fillRect(0, 0, WIDE, HIGH);
  ink.fillStyle = "#c3e5f4";
  for (const [x, y, w] of [
    [20, 18, 40],
    [120, 30, 54],
    [70, 46, 30],
  ])
    ink.fillRect(x, y, w, 6);
  for (let x = 0; x < WIDE; x += 16) {
    put(pictures.edge ? "edge" : "ground", 0, x, ground);
    put("ground", (x / 16) % (pictures.ground?.length || 1), x, ground + 16);
  }
  for (const x of nuts) put("acorn", 0, x, ground - 8, 1, 8);
  if (pictures.beetle && !enemy.away)
    put(
      "beetle",
      Math.floor(time / 180) % pictures.beetle.length,
      enemy.x,
      ground - 16,
      -enemy.side,
    );
  let number = 0;
  if (plan[hero.move]) {
    number = frameAt(
      plan[hero.move],
      time - hero.since,
      hero.move === "strike",
    );
    if (number === undefined) {
      begin("idle");
      number = plan.idle?.[0][0] ?? 0;
    }
  }
  put("knight", number, hero.x, ground - 16, hero.side);
  document.querySelector("#points").textContent = "Acorns: " + points;
}
let before = performance.now();
function loop(moment) {
  const step = Math.min(0.05, (moment - before) / 1000);
  before = moment;
  time += step * 1000;
  update(step);
  paint();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
