import { curves } from "../animation/model";

/** A cutscene made of camera shots, played one after the other. */
export type Subject = "hero" | "monster" | "tower";
export type Size = "wide" | "medium" | "close";
export type Move = "still" | "pan" | "dolly" | "zoom";
export type Join = "cut" | "fade" | "blend";
/** How the speed of a blend changes. */
export type Pace = "linear" | "both";
export type Shot = {
  id: number;
  subject: Subject;
  size: Size;
  move: Move;
  /** Seconds. */
  length: number;
  /** How this shot changes to the next one. */
  join: Join;
  /** Seconds of a blend. It uses the end of this shot. */
  blend: number;
  pace: Pace;
  /** Who speaks in this shot, and the words. */
  who: string;
  say: string;
  /** Seconds from the start of the shot to the words. */
  wait: number;
};

export const maxShots = 6;
export const lengths = { min: 1, max: 6, step: 0.5 };
export const blends = { min: 0.5, max: 3, step: 0.5 };
export const blendStart = { blend: 1, pace: "both" } as const;
export const lineStart = { who: "", say: "", wait: 0 } as const;
/** The most letters. 84 are two lines. */
export const letters = { who: 20, say: 84 };
export const start: readonly Shot[] = [
  {
    id: 1,
    subject: "hero",
    size: "wide",
    move: "still",
    length: 3,
    join: "cut",
    ...blendStart,
    ...lineStart,
  },
  {
    id: 2,
    subject: "monster",
    size: "medium",
    move: "pan",
    length: 2,
    join: "fade",
    ...blendStart,
    ...lineStart,
  },
  {
    id: 3,
    subject: "hero",
    size: "medium",
    move: "dolly",
    length: 3,
    join: "cut",
    ...blendStart,
    ...lineStart,
  },
];

/** Things in the scene. `z` is how far they are from the start line. */
export const things = {
  mountains: { x: 30, z: 320, height: 60 },
  tower: { x: 7, z: 34, height: 14 },
  monster: { x: 3, z: 13, height: 3 },
  hero: { x: 0, z: 10, height: 2 },
  tree: { x: -3.2, z: 8, height: 5 },
} as const;
export type Thing = keyof typeof things;

/** The part of the picture height that the subject fills. */
const fill: Record<Size, number> = { wide: 0.25, medium: 0.7, close: 1.8 };
const lens = 1.7;
const travel = 1.5;

export type Camera = {
  x: number;
  y: number;
  z: number;
  /** A longer lens makes everything larger by the same amount. */
  lens: number;
  /** How far the view is turned to the left of the subject. */
  turn: number;
};

/** The camera after a part (0 to 1) of the shot. Moves end on the subject. */
export function cameraAt(shot: Shot, part: number): Camera {
  const { x, z, height } = things[shot.subject];
  const distance = (lens * height) / (2 * fill[shot.size]);
  const far = travel + (1 - travel) * part;
  return {
    x,
    y: height * (shot.size === "close" ? 0.8 : 0.5),
    z: z - distance * (shot.move === "dolly" ? far : 1),
    lens: shot.move === "zoom" ? lens / far : lens,
    turn: shot.move === "pan" ? 1 - part : 0,
  };
}

export type Placed = { thing: Thing; x: number; y: number; scale: number };
/** Where each thing is in the picture. The picture is 2 high, 0 in the middle. */
export function picture(camera: Camera): Placed[] {
  return (Object.keys(things) as Thing[]).flatMap((thing) => {
    const { x, z } = things[thing];
    const depth = z - camera.z;
    if (depth < 0.8) return [];
    const scale = camera.lens / depth;
    return [
      {
        thing,
        x: (x - camera.x) * scale + camera.turn,
        y: camera.y * scale,
        scale,
      },
    ];
  });
}

export const total = (shots: readonly Shot[]) =>
  shots.reduce((sum, shot) => sum + shot.length, 0);
export const startOf = (shots: readonly Shot[], index: number) =>
  total(shots.slice(0, index));

/** The shot at a time, how far it is, and how dark the picture is. */
export function at(shots: readonly Shot[], time: number) {
  let index = 0;
  let from = 0;
  while (
    index < shots.length - 1 &&
    time >= from + shots[index].length - 1e-6
  ) {
    from += shots[index].length;
    index++;
  }
  const { length, join } = shots[index];
  const inside = Math.min(length, Math.max(0, time - from));
  const dark = Math.min(0.5, length / 3);
  const out =
    join === "fade" && index < shots.length - 1
      ? 1 - (length - inside) / dark
      : 0;
  const back =
    index > 0 && shots[index - 1].join === "fade" ? 1 - inside / dark : 0;
  return {
    index,
    part: inside / length,
    black: Math.max(0, out, back),
  };
}

/** The seconds that a shot really blends. It cannot blend longer than it is. */
export const blendOf = (shots: readonly Shot[], index: number) =>
  shots[index].join === "blend" && index < shots.length - 1
    ? Math.min(shots[index].blend, shots[index].length)
    : 0;

/**
 * The camera at a time. While two shots blend, the camera moves from the first
 * one, which goes on moving, to the place where the next one starts.
 */
export function cameraNow(shots: readonly Shot[], time: number): Camera {
  const { index, part } = at(shots, time);
  const from = cameraAt(shots[index], part);
  const blend = blendOf(shots, index);
  const left = shots[index].length * (1 - part);
  if (!blend || left >= blend) return from;
  const to = cameraAt(shots[index + 1], 0);
  const much = curves[shots[index].pace](1 - left / blend);
  const mix = (key: keyof Camera) => from[key] + (to[key] - from[key]) * much;
  return {
    x: mix("x"),
    y: mix("y"),
    z: mix("z"),
    lens: mix("lens"),
    turn: mix("turn"),
  };
}

/** Adds a copy after a shot, ready to be changed. */
export function addShot(shots: readonly Shot[], id: number): Shot[] {
  if (shots.length >= maxShots) return [...shots];
  const index = shots.findIndex((shot) => shot.id === id);
  const copy = {
    ...shots[index],
    ...lineStart,
    id: Math.max(...shots.map((shot) => shot.id)) + 1,
  };
  return [...shots.slice(0, index + 1), copy, ...shots.slice(index + 1)];
}
export const removeShot = (shots: readonly Shot[], id: number) =>
  shots.length > 1 ? shots.filter((shot) => shot.id !== id) : [...shots];
export function moveShot(shots: readonly Shot[], id: number, by: 1 | -1) {
  const index = shots.findIndex((shot) => shot.id === id);
  const next = index + by;
  if (next < 0 || next >= shots.length) return [...shots];
  const moved = shots.filter((shot) => shot.id !== id);
  moved.splice(next, 0, shots[index]);
  return moved;
}
