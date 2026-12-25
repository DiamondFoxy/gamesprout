import type { Engine } from "../workspace/parts";

/**
 * A box in 3D. Places are in metres and count from the middle of the floor:
 * to the right, up and forward. `turn` is in degrees and goes with the clock
 * when it is seen from above. An engine only changes the names and the signs.
 */
export type Place = { right: number; up: number; forward: number };
/** wide, tall and deep are the size along right, up and forward. */
export type Size = { wide: number; tall: number; deep: number };
export type Shape = Place & Size & { turn: number };
export type Box = Shape & { engine: Engine };
export type Camera = { around: number; above: number };
export type Axis = "x" | "y" | "z";
export const axisNames: readonly Axis[] = ["x", "y", "z"];

const flat = { min: -3, max: 3 };
const size = { min: 0.5, max: 3 };
export const limits = {
  right: flat,
  /** The place is the middle of the bottom, so the box never sinks. */
  up: { min: 0, max: 3 },
  forward: flat,
  wide: size,
  tall: size,
  deep: size,
  turn: { min: -180, max: 180 },
} as const;

export const start: Box = {
  engine: "unity",
  right: 0,
  up: 0,
  forward: 0,
  turn: 0,
  wide: 1,
  tall: 1,
  deep: 1,
};
export const target: Shape = {
  right: 2,
  up: 1,
  forward: 1,
  turn: 45,
  wide: 2,
  tall: 1,
  deep: 1,
};

type Way = { place: keyof Place; sign: 1 | -1 };
export type Rules = {
  axes: Record<Axis, Way>;
  /** The axis that points up. The box turns around it. */
  up: Axis;
  /** Unity and Unreal are left-handed: a positive turn goes with the clock. */
  spin: 1 | -1;
  /** How many units one metre is. */
  metre: number;
  unit: "m" | "cm";
};
export const rules: Record<Engine, Rules> = {
  unity: {
    axes: {
      x: { place: "right", sign: 1 },
      y: { place: "up", sign: 1 },
      z: { place: "forward", sign: 1 },
    },
    up: "y",
    spin: 1,
    metre: 1,
    unit: "m",
  },
  unreal: {
    axes: {
      x: { place: "forward", sign: 1 },
      y: { place: "right", sign: 1 },
      z: { place: "up", sign: 1 },
    },
    up: "z",
    spin: 1,
    metre: 100,
    unit: "cm",
  },
  godot: {
    axes: {
      x: { place: "right", sign: 1 },
      y: { place: "up", sign: 1 },
      z: { place: "forward", sign: -1 },
    },
    up: "y",
    spin: -1,
    metre: 1,
    unit: "m",
  },
};
export const sizeAlong: Record<keyof Place, keyof Size> = {
  right: "wide",
  up: "tall",
  forward: "deep",
};

/** Rounds away what computers add, such as 0.30000000000000004 and -0. */
const clean = (value: number) => Math.round(value * 1000) / 1000 || 0;

/** The number that the engine shows for a place, and its range. */
export function shown(engine: Engine, axis: Axis, box: Place) {
  const { axes, metre } = rules[engine];
  const { place, sign } = axes[axis];
  const { min, max } = limits[place];
  const ends = [min * sign * metre, max * sign * metre];
  return {
    place,
    value: clean(box[place] * sign * metre),
    min: clean(Math.min(...ends)),
    max: clean(Math.max(...ends)),
    step: 0.1 * metre,
  };
}
/** The other way: from the number of the engine to the place. */
export const placeOf = (engine: Engine, axis: Axis, value: number) => {
  const { axes, metre } = rules[engine];
  const { place, sign } = axes[axis];
  return { [place]: clean((value * sign) / metre) } as Partial<Place>;
};
export const turnShown = (engine: Engine, turn: number) =>
  clean(turn * rules[engine].spin);

export const distance = (a: Place, b: Place) =>
  Math.hypot(a.right - b.right, a.up - b.up, a.forward - b.forward);
/** Close enough: one step of a slider beside it still counts. */
export const isThere = (box: Place) =>
  (["right", "up", "forward"] as const).every(
    (key) => Math.abs(box[key] - target[key]) < 0.11,
  );
export function fits(box: Shape) {
  // A box looks the same after half a turn, and after a quarter of a turn
  // when its width and depth are swapped.
  const like = (wide: number, deep: number, turn: number) => {
    const off = Math.abs((((turn - target.turn) % 180) + 180) % 180);
    return (
      Math.min(off, 180 - off) < 5.1 &&
      Math.abs(wide - target.wide) < 0.11 &&
      Math.abs(deep - target.deep) < 0.11
    );
  };
  return (
    isThere(box) &&
    Math.abs(box.tall - target.tall) < 0.11 &&
    (like(box.wide, box.deep, box.turn) ||
      like(box.deep, box.wide, box.turn + 90))
  );
}

const rad = Math.PI / 180;
/** A point of the box, given as parts of its size from the middle of the bottom. */
export function pointOf(
  box: Shape,
  right: number,
  up: number,
  forward: number,
): Place {
  const r = right * box.wide;
  const f = forward * box.deep;
  const sin = Math.sin(box.turn * rad);
  const cos = Math.cos(box.turn * rad);
  return {
    right: box.right + r * cos + f * sin,
    up: box.up + up * box.tall,
    forward: box.forward - r * sin + f * cos,
  };
}
/** The six sides. The corners go around, so a side can be drawn in one line. */
export const sides = {
  top: [
    [-0.5, 1, -0.5],
    [0.5, 1, -0.5],
    [0.5, 1, 0.5],
    [-0.5, 1, 0.5],
  ],
  bottom: [
    [-0.5, 0, 0.5],
    [0.5, 0, 0.5],
    [0.5, 0, -0.5],
    [-0.5, 0, -0.5],
  ],
  back: [
    [-0.5, 0, -0.5],
    [0.5, 0, -0.5],
    [0.5, 1, -0.5],
    [-0.5, 1, -0.5],
  ],
  front: [
    [0.5, 0, 0.5],
    [-0.5, 0, 0.5],
    [-0.5, 1, 0.5],
    [0.5, 1, 0.5],
  ],
  right: [
    [0.5, 0, -0.5],
    [0.5, 0, 0.5],
    [0.5, 1, 0.5],
    [0.5, 1, -0.5],
  ],
  left: [
    [-0.5, 0, 0.5],
    [-0.5, 0, -0.5],
    [-0.5, 1, -0.5],
    [-0.5, 1, 0.5],
  ],
} as const;
export type Side = keyof typeof sides;

const far = 14;
const middle = 1.3;
/** Where a place is on the picture. x goes right and y goes down, as in SVG. */
export function project(place: Place, { around, above }: Camera) {
  const a = around * rad;
  const b = above * rad;
  const up = place.up - middle;
  const x = place.right * Math.cos(a) - place.forward * Math.sin(a);
  const away = place.right * Math.sin(a) + place.forward * Math.cos(a);
  const y = up * Math.cos(b) + away * Math.sin(b);
  const depth = away * Math.cos(b) - up * Math.sin(b);
  const scale = far / (far + depth);
  return { x: x * scale, y: -y * scale };
}
/** The sides that look to the camera. A box never hides one of these. */
export const visibleSides = (box: Shape, camera: Camera) =>
  (Object.keys(sides) as Side[]).flatMap((side) => {
    const corners = sides[side].map(([r, u, f]) =>
      project(pointOf(box, r, u, f), camera),
    );
    const area = corners.reduce((sum, { x, y }, i) => {
      const next = corners[(i + 1) % 4];
      return sum + x * next.y - next.x * y;
    }, 0);
    // Against the clock on the picture, where y goes down.
    return area < -1e-6 ? [{ side, corners }] : [];
  });
