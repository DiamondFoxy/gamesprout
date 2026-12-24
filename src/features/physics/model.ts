/**
 * A crate that is thrown once in a closed room. The same values always give
 * the same result, so the whole throw is worked out before it is shown.
 * Units are metres, kilograms and seconds.
 */
export type Values = {
  gravity: number;
  mass: number;
  bounce: number;
  friction: number;
};
export type Frame = { x: number; y: number };
export type Throw = {
  /** One position for every 1/60 second. */
  frames: Frame[];
  /** Seconds until the crate stops, or null when it is still moving. */
  stopped: number | null;
  /** Highest point after the first landing, or null when it never lands. */
  highest: number | null;
  distance: number;
  /** It touched the wall on the far side. */
  wall: boolean;
};

export const start: Values = {
  gravity: 9.81,
  mass: 1,
  bounce: 0.5,
  friction: 0.2,
};
export const room = { width: 12, crate: 1, left: 1.5, height: 3 };
export const seconds = 10;
export const frameRate = 60;
/** Every crate gets the same push, so a heavy crate starts more slowly. */
export const push = 5;

const steps = 4;
const step = 1 / (frameRate * steps);

export function throwCrate(values: Values): Throw {
  const { gravity, mass, bounce, friction } = values;
  const near = room.crate / 2;
  const far = room.width - room.crate / 2;
  let x = room.left;
  let y = room.height;
  let vx = push / mass;
  let vy = 0;
  let highest: number | null = null;
  let distance = 0;
  let wall = false;
  let stopped: number | null = null;
  const frames: Frame[] = [{ x, y }];
  /** Friction can stop the crate but never push it back. */
  const slow = (amount: number) => {
    vx = Math.sign(vx) * Math.max(0, Math.abs(vx) - amount);
  };
  for (let tick = 1; tick <= seconds * frameRate * steps; tick++) {
    const resting = y === 0 && vy === 0;
    if (resting) slow(friction * gravity * step);
    else {
      const next = y + vy * step - (gravity * step * step) / 2;
      if (next > 0) {
        y = next;
        vy -= gravity * step;
      } else {
        // The speed at the floor comes from the height, so a full bounce
        // returns to the same height every time.
        const impact = Math.sqrt(vy * vy + 2 * gravity * y);
        const up = bounce * impact;
        y = 0;
        vy = up < 2 * gravity * step ? 0 : up;
        slow(friction * (impact + vy));
        highest ??= 0;
      }
    }
    const before = x;
    x += vx * step;
    if (x >= far || x <= near) {
      if (x >= far) wall = true;
      x = Math.min(far, Math.max(near, x));
      vx = -vx * bounce;
    }
    distance += Math.abs(x - before);
    if (highest !== null) highest = Math.max(highest, y);
    if (stopped === null && vx === 0 && vy === 0 && (y === 0 || !gravity))
      stopped = tick * step;
    if (tick % steps === 0) frames.push({ x, y });
  }
  return { frames, stopped, highest, distance, wall };
}
