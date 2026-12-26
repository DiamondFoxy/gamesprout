/**
 * One attack against one target, in metres and seconds. The hero stands at 0
 * and strikes to the right. The target stands `distance` away, and in 3D also
 * `side` metres closer to the viewer.
 */
export type Attack = {
  view: "2d" | "3d";
  windup: number;
  active: number;
  recovery: number;
  reach: number;
  height: number;
  distance: number;
  side: number;
  jumps: boolean;
  jumpAt: number;
};
export const start: Attack = {
  view: "2d",
  windup: 0.3,
  active: 0.15,
  recovery: 0.4,
  reach: 0.8,
  height: 1,
  distance: 1.8,
  side: 0,
  jumps: false,
  jumpAt: 0.2,
};
export const limits = {
  windup: { min: 0.05, max: 1 },
  active: { min: 0.05, max: 0.6 },
  recovery: { min: 0, max: 1 },
  reach: { min: 0.3, max: 2 },
  height: { min: 0.2, max: 2.2 },
  distance: { min: 0.8, max: 3 },
  side: { min: -1.2, max: 1.2 },
  jumpAt: { min: 0, max: 1.5 },
} as const;
export const frameRate = 60;
export const damage = { body: 10, head: 20 } as const;

/** From the smallest to the largest corner. Z points to the viewer. */
export type Box = { from: Point; to: Point };
export type Point = readonly [x: number, y: number, z: number];
const box = (
  x: number,
  low: number,
  high: number,
  z: number,
  half: number,
): Box => ({
  from: [x - half, low, z - half],
  to: [x + half, high, z + half],
});
/** Things that only touch do not hit. */
export const overlap = (a: Box, b: Box) =>
  [0, 1, 2].every((i) => a.from[i] < b.to[i] && b.from[i] < a.to[i]);

const jump = { height: 1.2, seconds: 0.8 };
export const lift = ({ jumps, jumpAt }: Attack, time: number) => {
  const part = (time - jumpAt) / jump.seconds;
  return jumps && part > 0 && part < 1
    ? 4 * jump.height * part * (1 - part)
    : 0;
};

export const hero = box(0, 0, 1.8, 0, 0.25);
export const hitbox = ({ reach, height }: Attack): Box => ({
  from: [0.25, height - 0.12, -0.12],
  to: [0.25 + reach, height + 0.12, 0.12],
});
/** In 2D, nobody can stand beside the way of the strike. */
export function hurtboxes(attack: Attack, time: number) {
  const up = lift(attack, time);
  const z = attack.view === "3d" ? attack.side : 0;
  return {
    head: box(attack.distance, up + 1.4, up + 1.8, z, 0.2),
    body: box(attack.distance, up, up + 1.35, z, 0.25),
  };
}

export type Phase = "windup" | "active" | "recovery" | "over";
export function phase({ windup, active, recovery }: Attack, time: number) {
  // A tiny part more, because 0.1 + 0.2 is not exactly 0.3.
  const now = time + 1e-9;
  const found: Phase =
    now < windup
      ? "windup"
      : now < windup + active
        ? "active"
        : now < windup + active + recovery
          ? "recovery"
          : "over";
  return found;
}

export type Part = keyof typeof damage;
export type Miss = "short" | "beside" | "jumped" | "above";
export type Outcome = {
  /** How long there is something to see. */
  length: number;
  hit: { part: Part; at: number } | null;
  miss: Miss | null;
};
/** Looks at every step of the physics, as a game does. A strike hits once. */
export function strike(attack: Attack): Outcome {
  const end = attack.windup + attack.active + attack.recovery;
  const length = Math.max(
    end,
    attack.jumps ? attack.jumpAt + jump.seconds : 0,
    0.5,
  );
  const weapon = hitbox(attack);
  for (let step = 0; step / frameRate <= end; step++) {
    const at = step / frameRate;
    if (phase(attack, at) !== "active") continue;
    const target = hurtboxes(attack, at);
    for (const part of ["head", "body"] as const)
      if (overlap(weapon, target[part]))
        return { length, hit: { part, at }, miss: null };
  }
  const still = hurtboxes({ ...attack, jumps: false }, 0);
  const meets = (i: number) =>
    Object.values(still).some(
      ({ from, to }) => weapon.from[i] < to[i] && from[i] < weapon.to[i],
    );
  return {
    length,
    hit: null,
    miss: !meets(0)
      ? "short"
      : !meets(2)
        ? "beside"
        : meets(1)
          ? "jumped"
          : "above",
  };
}

const rad = (degrees: number) => (degrees * Math.PI) / 180;
/** A camera without perspective. It turns around the middle of the fight. */
export type Camera = { around: number; down: number };
export const middle = 1.4;
export function project([x, y, z]: Point, { around, down }: Camera) {
  const a = rad(around);
  const near = -(x - middle) * Math.sin(a) + z * Math.cos(a);
  return {
    x: (x - middle) * Math.cos(a) + z * Math.sin(a),
    y: -y * Math.cos(rad(down)) + near * Math.sin(rad(down)),
    /** Larger is closer to the viewer. */
    near: near * Math.cos(rad(down)) + y * Math.sin(rad(down)),
  };
}
/** The sides of a box that the camera sees, as lists of corners. */
export function faces({ from, to }: Box, camera: Camera) {
  const origin = project([0, 0, 0], camera).near;
  const sides: { normal: Point; corners: Point[] }[] = [];
  for (const axis of [0, 1, 2])
    for (const far of [false, true]) {
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
      const corners = [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ].map(([i, j]) => {
        const point = [0, 0, 0];
        point[axis] = (far ? to : from)[axis];
        point[u] = (i ? to : from)[u];
        point[v] = (j ? to : from)[v];
        return point as unknown as Point;
      });
      const normal = [0, 0, 0];
      normal[axis] = far ? 1 : -1;
      sides.push({ normal: normal as unknown as Point, corners });
    }
  return sides
    .filter(({ normal }) => project(normal, camera).near - origin > 1e-6)
    .map(({ corners }) => corners.map((corner) => project(corner, camera)));
}
