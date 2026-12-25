/** A two-second animation made of keyframes, like an animation clip. */
export type Pose = { x: number; y: number; turn: number; size: number };
export type Ease = "linear" | "in" | "out" | "both" | "hold";
/** `ease` is used from this keyframe to the next one. */
export type Key = Pose & { id: number; time: number; ease: Ease };

export const duration = 2;
export const gap = 0.05;
export const maxKeys = 8;
export const stage = { width: 12, height: 6 };
export const start: readonly Key[] = [
  { id: 1, time: 0, x: 1.5, y: 0, turn: 0, size: 1, ease: "out" },
  { id: 2, time: 1, x: 6, y: 3, turn: 90, size: 1, ease: "in" },
  { id: 3, time: 2, x: 10.5, y: 0, turn: 180, size: 1, ease: "linear" },
];

export const curves: Record<Ease, (part: number) => number> = {
  linear: (t) => t,
  in: (t) => t * t,
  out: (t) => 1 - (1 - t) * (1 - t),
  both: (t) => t * t * (3 - 2 * t),
  hold: () => 0,
};

/** The pose at a time. `keys` are in order of time. */
export function poseAt(keys: readonly Key[], time: number): Pose {
  const next = keys.findIndex((key) => key.time > time);
  const from = keys[next < 0 ? keys.length - 1 : Math.max(0, next - 1)];
  const to = keys[next < 0 ? keys.length - 1 : next];
  const part =
    to === from || to.time <= from.time || time <= from.time
      ? 0
      : curves[from.ease]((time - from.time) / (to.time - from.time));
  const mix = (name: keyof Pose) => from[name] + (to[name] - from[name]) * part;
  return { x: mix("x"), y: mix("y"), turn: mix("turn"), size: mix("size") };
}

/** A low frame rate shows the same picture until the next frame is due. */
export const frameTime = (time: number, rate: number) =>
  Math.floor(time * rate + 1e-6) / rate;

export const framePoses = (keys: readonly Key[], rate: number) =>
  Array.from({ length: duration * rate + 1 }, (_, i) => poseAt(keys, i / rate));

export const canAdd = (keys: readonly Key[], time: number) =>
  keys.length < maxKeys &&
  keys.every((key) => Math.abs(key.time - time) >= gap - 1e-6);

/** Adds a keyframe with the pose that is shown, so nothing jumps. */
export function addKey(keys: readonly Key[], time: number): Key[] {
  if (!canAdd(keys, time)) return [...keys];
  const before = keys.filter((key) => key.time < time).at(-1);
  const key: Key = {
    ...poseAt(keys, time),
    time,
    ease: before?.ease ?? "linear",
    id: Math.max(...keys.map((item) => item.id)) + 1,
  };
  return [...keys, key].sort((a, b) => a.time - b.time);
}

/** Moves a keyframe in time. It cannot pass the keyframes beside it. */
export function moveKey(keys: readonly Key[], id: number, time: number) {
  const i = keys.findIndex((key) => key.id === id);
  const least = i > 0 ? keys[i - 1].time + gap : 0;
  const most = i < keys.length - 1 ? keys[i + 1].time - gap : duration;
  const moved = Math.round(Math.min(most, Math.max(least, time)) * 100) / 100;
  return keys.map((key) => (key.id === id ? { ...key, time: moved } : key));
}

export const removeKey = (keys: readonly Key[], id: number) =>
  keys.length > 2 ? keys.filter((key) => key.id !== id) : [...keys];
