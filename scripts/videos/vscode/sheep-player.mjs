// Test players for the two games of the course Build Your Own Engine. They run in the page
// and press the same keys as a person.
const key =
  "const key = (type, code) => dispatchEvent(new KeyboardEvent(type, { code }));";

/** Walks to the right, and jumps onto platforms, over gaps and over walls. */
export const walkPlayer = (seconds, until = "false") => `(async () => {
  ${key}
  const end = performance.now() + ${seconds} * 1000;
  key("keydown", "ArrowRight");
  while (performance.now() < end && !(${until})) {
    await new Promise(requestAnimationFrame);
    if (typeof scene !== "undefined" && scene !== walk) break;
    const all = typeof level === "undefined" ? blocks : level.blocks;
    const right = sheep.x + sheep.width;
    const hits = (x, y, width, height) =>
      all.some((block) => touches({ x, y, width, height }, block));
    const free = !hits(sheep.x, sheep.y - 70, 48, 68);
    const gap = !hits(right + 4, sheep.y + 45, 8, 300);
    const wall = hits(right, sheep.y, 12, 30);
    const step = hits(right + 44, sheep.y - 60, 10, 90);
    if (sheep.onGround && free && (gap || wall || step)) {
      key("keyup", "Space");
      key("keydown", "Space");
    }
  }
  key("keyup", "ArrowRight");
  key("keyup", "Space");
})()`;

/** Brings the basket below the clover, until there are enough points. */
export const rainPlayer = (enough, seconds) => `(async () => {
  ${key}
  const end = performance.now() + ${seconds} * 1000;
  while (performance.now() < end && scene === round && points < ${enough}) {
    await new Promise(requestAnimationFrame);
    const far = clover.x + 12 - basket.x - 40;
    key(far > 8 ? "keydown" : "keyup", "ArrowRight");
    key(far < -8 ? "keydown" : "keyup", "ArrowLeft");
  }
  key("keyup", "ArrowRight");
  key("keyup", "ArrowLeft");
  return points;
})()`;
