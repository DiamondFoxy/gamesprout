/**
 * A crate that hangs from a hook. The hook is at 0, 0 and y points down.
 * The crate is one heavy point, let go without a push. Like the throw, the
 * whole movement is worked out before it is shown.
 * Units are metres, kilograms, seconds and newtons.
 */
export const kinds = ["rope", "spring", "rod"] as const;
export type Kind = (typeof kinds)[number];
export type Point = { x: number; y: number };
export type Joint = Point & {
  kind: Kind;
  length: number;
  mass: number;
  /** Only a spring uses these two. */
  stiffness: number;
  damping: number;
};
export type Swing = {
  /** One position for every 1/60 second. */
  frames: Point[];
  /** Seconds for one swing there and back, or null without a full swing. */
  swing: number | null;
  /** How often a spring pulled the crate back up. */
  bounces: number;
  /** The longest distance from the hook. */
  longest: number;
  /** Seconds until the crate hangs still, or null when it still moves. */
  still: number | null;
};

export const gravity = 9.81;
export const seconds = 10;
export const frameRate = 60;
/** The middle of the crate stays inside this space. */
export const space = { left: -5, right: 5, top: -1.5, bottom: 6 };
/** The crate hits the hook when its middle comes this close. */
const touch = 0.5;
/** Where a learner can hold the crate. It is never above the hook. */
export const reach = { x: 4, y: 5.5 };
export const limits = {
  length: { min: 1, max: 3 },
  mass: { min: 0.5, max: 3 },
  stiffness: { min: 20, max: 200 },
  damping: { min: 0, max: 10 },
} as const;
export const start: Joint = {
  kind: "rope",
  length: 2,
  mass: 1,
  stiffness: 50,
  damping: 0.2,
  x: 0.8,
  y: 1.85,
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
/** Sliders move in steps of 5 centimetres. */
const round = (value: number) => Math.round(value * 20) / 20 || 0;

/** The nearest place where the joint can hold the crate. */
export function hold({ kind, length, x, y }: Joint): Point {
  if (kind === "spring") return { x, y };
  const far = Math.hypot(x, y);
  if (far === 0) return { x: 0, y: kind === "rod" ? length : 0 };
  if (kind === "rope" && far <= length) return { x, y };
  return { x: (x / far) * length, y: (y / far) * length };
}

/** Changes a joint and moves the crate to a place that the joint allows. */
export function change(joint: Joint, values: Partial<Joint>): Joint {
  const next = { ...joint, ...values };
  // A tight rope is still tight with another length.
  if (
    next.kind === "rope" &&
    values.length !== undefined &&
    values.length > joint.length &&
    Math.hypot(joint.x, joint.y) > joint.length - 0.05
  ) {
    const by = next.length / joint.length;
    next.x *= by;
    next.y *= by;
  }
  const limit = next.kind === "spring" ? Infinity : next.length;
  next.x = clamp(next.x, -Math.min(reach.x, limit), Math.min(reach.x, limit));
  next.y = clamp(next.y, 0, Math.min(reach.y, limit));
  const other = (side: number) =>
    Math.sqrt(Math.max(0, limit ** 2 - side ** 2));
  // The slider that moved wins, and the other side follows it.
  if (next.kind !== "spring") {
    const rod = next.kind === "rod";
    if (values.x !== undefined && values.y === undefined)
      next.y = rod ? other(next.x) : Math.min(next.y, other(next.x));
    else if (values.y !== undefined && values.x === undefined) {
      const side = other(next.y);
      next.x =
        (next.x < 0 ? -1 : 1) * (rod ? side : Math.min(Math.abs(next.x), side));
    } else Object.assign(next, hold(next));
  }
  return { ...next, x: round(next.x), y: round(next.y) };
}

const steps = 8;
const step = 1 / (frameRate * steps);

/** Rope and rod: a pendulum, after a slack rope has pulled tight. */
function swing(joint: Joint): Point[] {
  const { length } = joint;
  const from = hold(joint);
  let { x, y } = from;
  let falling = joint.kind === "rope" && Math.hypot(x, y) < length - 0.03;
  let down = 0;
  let angle = Math.atan2(x, y);
  let turn = 0;
  const frames = [from];
  for (let tick = 1; tick <= seconds * frameRate * steps; tick++) {
    if (falling) {
      y += down * step + (gravity * step * step) / 2;
      down += gravity * step;
      if (Math.hypot(x, y) >= length) {
        falling = false;
        angle = Math.atan2(x, y);
        // The rope stops the crate along the rope, and the rest is a swing.
        turn = (-down * Math.sin(angle)) / length;
      }
    }
    if (!falling) {
      turn -= (gravity / length) * Math.sin(angle) * step;
      angle += turn * step;
      x = Math.sin(angle) * length;
      y = Math.cos(angle) * length;
    }
    if (tick % steps === 0) frames.push({ x, y });
  }
  return frames;
}

function spring(joint: Joint): Point[] {
  const { length, mass, stiffness, damping } = joint;
  let { x, y } = hold(joint);
  let vx = 0;
  let vy = 0;
  const frames = [{ x, y }];
  for (let tick = 1; tick <= seconds * frameRate * steps; tick++) {
    const far = Math.hypot(x, y);
    // At the hook itself the spring has no direction and pushes down.
    const dx = far > 1e-6 ? x / far : 0;
    const dy = far > 1e-6 ? y / far : 1;
    const along = vx * dx + vy * dy;
    // Without this, a strong spring pulls the crate through its own hook.
    if (far < touch && along < 0) {
      vx -= 1.3 * along * dx;
      vy -= 1.3 * along * dy;
    }
    const pull = stiffness * (far - length) + damping * (vx * dx + vy * dy);
    vx -= ((pull * dx) / mass) * step;
    vy += (gravity - (pull * dy) / mass) * step;
    x += vx * step;
    y += vy * step;
    // The walls, floor and ceiling take most of the speed.
    if (x < space.left || x > space.right) {
      x = clamp(x, space.left, space.right);
      vx *= -0.3;
    }
    if (y < space.top || y > space.bottom) {
      y = clamp(y, space.top, space.bottom);
      vy *= -0.3;
    }
    if (tick % steps === 0) frames.push({ x, y });
  }
  return frames;
}

/** The time between two crossings of the middle in the same direction. */
function swingTime(frames: Point[]) {
  let first: number | undefined;
  for (let i = 1; i < frames.length; i++) {
    const a = frames[i - 1].x;
    const b = frames[i].x;
    if (a > 0 || b <= 0) continue;
    const at = (i - 1 - a / (b - a)) / frameRate;
    if (first !== undefined) return at - first;
    first = at;
  }
  return null;
}

/** Movements under 2 centimetres are too small to see and do not count. */
function countBounces(far: number[]) {
  let count = 0;
  let low = far[0];
  let high = far[0];
  let out = false;
  for (const now of far) {
    if (out) {
      high = Math.max(high, now);
      if (now > high - 0.02) continue;
      count++;
      low = now;
    } else {
      low = Math.min(low, now);
      if (now < low + 0.02) continue;
      high = now;
    }
    out = !out;
  }
  return count;
}

export function letGo(joint: Joint): Swing {
  const frames = joint.kind === "spring" ? spring(joint) : swing(joint);
  const far = frames.map(({ x, y }) => Math.hypot(x, y));
  const end = frames[frames.length - 1];
  // Still means: within one centimetre of the last place from now on.
  let moving = frames.length - 1;
  while (
    moving >= 0 &&
    Math.hypot(frames[moving].x - end.x, frames[moving].y - end.y) < 0.01
  )
    moving--;
  return {
    frames,
    swing: joint.kind === "spring" ? null : swingTime(frames),
    bounces: joint.kind === "spring" ? countBounces(far) : 0,
    longest: Math.max(...far),
    // The last half second must be still before we say so.
    still:
      moving < (seconds - 0.5) * frameRate ? (moving + 1) / frameRate : null,
  };
}
