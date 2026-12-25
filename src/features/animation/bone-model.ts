/**
 * An arm of two bones. The shoulder is at 0, 0 and y points up.
 * Angles are in degrees and grow against the clock. The angle of the lower
 * bone counts from the upper one, so 0 is a straight arm.
 */
export type Point = { x: number; y: number };
/** Turn each bone, or pull the hand and let the bones follow. */
export type Mode = "turn" | "pull";
export type Arm = Point & {
  mode: Mode;
  upper: number;
  lower: number;
  /** x and y are the place to reach. This is the side the elbow bends to. */
  side: 1 | -1;
};

export const bones = { upper: 2, lower: 1.7 };
export const limits = {
  upper: { min: -180, max: 180 },
  /** Like a real elbow, it cannot fold up completely. */
  lower: { min: -150, max: 150 },
  x: { min: -4, max: 4 },
  y: { min: -4, max: 4 },
} as const;
export const longest = bones.upper + bones.lower;
export const ball = { x: 2.2, y: 1.6, size: 0.35 };

const rad = Math.PI / 180;
const clamp = (value: number, { min, max }: { min: number; max: number }) =>
  Math.min(max, Math.max(min, value));
/** The same direction as an angle from -180 to 180. */
export const wrap = (angle: number) => {
  const turned = ((((angle + 180) % 360) + 360) % 360) - 180;
  return turned === -180 && angle > 0 ? 180 : turned;
};

/** Forward: from the angles of the bones to the elbow and the hand. */
export function forward({ upper, lower }: Pick<Arm, "upper" | "lower">) {
  const elbow = {
    x: bones.upper * Math.cos(upper * rad),
    y: bones.upper * Math.sin(upper * rad),
  };
  const both = (upper + lower) * rad;
  return {
    elbow,
    hand: {
      x: elbow.x + bones.lower * Math.cos(both),
      y: elbow.y + bones.lower * Math.sin(both),
    },
  };
}
const shortest = Math.hypot(
  bones.upper + bones.lower * Math.cos(limits.lower.max * rad),
  bones.lower * Math.sin(limits.lower.max * rad),
);

/** Inverse: from the place of the hand to the angles of the bones. */
export function inverse({ x, y, side }: Pick<Arm, "x" | "y" | "side">) {
  const far = clamp(Math.hypot(x, y), { min: shortest, max: longest });
  // The three sides of the triangle are known, so its angles are too.
  const bend = Math.acos(
    clamp(
      (far ** 2 - bones.upper ** 2 - bones.lower ** 2) /
        (2 * bones.upper * bones.lower),
      { min: -1, max: 1 },
    ),
  );
  const lower = side * bend;
  const upper =
    Math.atan2(y, x) -
    Math.atan2(
      bones.lower * Math.sin(lower),
      bones.upper + bones.lower * Math.cos(lower),
    );
  return {
    upper: wrap(upper / rad),
    lower: clamp(lower / rad, limits.lower),
  };
}

/**
 * Changes an arm. The angles and the place of the hand always belong together,
 * so changing the mode does not move the arm.
 */
export function change(arm: Arm, values: Partial<Arm>): Arm {
  const next = { ...arm, ...values };
  if (next.mode === "pull" && arm.mode === "pull") {
    next.x = clamp(next.x, limits.x);
    next.y = clamp(next.y, limits.y);
    return { ...next, ...inverse(next) };
  }
  next.upper = clamp(next.upper, limits.upper);
  next.lower = clamp(next.lower, limits.lower);
  if (next.lower) next.side = next.lower < 0 ? -1 : 1;
  return { ...next, ...forward(next).hand };
}

/** Turns one bone toward an angle, the short way round. */
export function turnTo(arm: Arm, bone: "upper" | "lower", angle: number) {
  const to = wrap(angle);
  // Past its limit the elbow stays on the side where it is.
  const lower =
    Math.abs(to) > limits.lower.max ? arm.side * limits.lower.max : to;
  return change(arm, bone === "upper" ? { upper: to } : { lower });
}

export const start = change(
  { mode: "turn", upper: -75, lower: 40, side: 1, x: 0, y: 0 },
  {},
);

/** From the hand to the middle of the ball. */
export function distance(arm: Arm) {
  const { hand } = forward(arm);
  return Math.hypot(hand.x - ball.x, hand.y - ball.y);
}
export const touches = (arm: Arm) => distance(arm) <= ball.size;
export const tooFar = ({ mode, x, y }: Arm) =>
  mode === "pull" && Math.hypot(x, y) > longest + 0.01;
