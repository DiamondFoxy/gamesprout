/** A sprite sheet, cut into frames by a grid that can be wrong. */
export type Size = { width: number; height: number };
/** A picture of the learner. Only its name and size are ever saved. */
export type Own = Size & { name: string };
export type Grid = {
  columns: number;
  rows: number;
  /** Empty pixels around the whole sheet, and between the cells. */
  border: number;
  gap: number;
  /** Without a picture, the grid is for the sheet that is drawn below. */
  own?: Own;
};
/** Frames are counted from 1, from left to right and then down. */
export type Clip = Grid & { first: number; last: number; rate: number };

export const sheet = {
  width: 192,
  height: 96,
  columns: 6,
  rows: 3,
  border: 0,
  gap: 0,
};
export const limitsFor = (own?: Own) => ({
  columns: { min: 1, max: own ? Math.min(32, own.width) : 8 },
  rows: { min: 1, max: own ? Math.min(32, own.height) : 4 },
  border: { min: 0, max: own ? 64 : 0 },
  gap: { min: 0, max: own ? 64 : 0 },
  rate: { min: 1, max: 24 },
});
export const walk = { first: 7, last: 12 };
/** Wrong on purpose. Finding the right grid is the first goal. */
export const start: Clip = {
  columns: 4,
  rows: 2,
  border: 0,
  gap: 0,
  first: 1,
  last: 8,
  rate: 8,
};
/** A new picture begins as one large cell. */
export const startOwn = (own: Own): Clip => ({
  ...start,
  columns: 1,
  rows: 1,
  last: 1,
  own,
});

export const total = ({ columns, rows }: Grid) => columns * rows;
export const sizeOf = ({ own }: Grid): Size => own ?? sheet;
export const rightGrid = ({ columns, rows, own }: Grid) =>
  !own && columns === sheet.columns && rows === sheet.rows;

/** Where a frame is in the sheet, in pixels. */
export function cell(grid: Grid, frame: number) {
  const { columns, rows, border, gap } = grid;
  const size = sizeOf(grid);
  const width = (size.width - 2 * border - gap * (columns - 1)) / columns;
  const height = (size.height - 2 * border - gap * (rows - 1)) / rows;
  return {
    x: border + ((frame - 1) % columns) * (width + gap),
    y: border + Math.floor((frame - 1) / columns) * (height + gap),
    width,
    height,
  };
}
/** Every cell needs at least one pixel. */
export function fits(grid: Grid) {
  const { width, height } = cell(grid, 1);
  return width >= 1 && height >= 1;
}

/** Changes a clip and keeps its frames inside the grid and in order. */
export function change(clip: Clip, values: Partial<Clip>): Clip {
  const next = { ...clip, ...values };
  while (!fits(next) && next.gap > 0) next.gap--;
  while (!fits(next) && next.border > 0) next.border--;
  const most = total(next);
  // A clip that used the whole sheet still does with another grid.
  if (clip.last === total(clip) && values.last === undefined) next.last = most;
  // The value that was moved wins, and the other one follows it.
  if (values.first !== undefined) next.last = Math.max(next.last, next.first);
  next.last = Math.min(next.last, most);
  next.first = Math.min(next.first, next.last);
  return next;
}

/** The frame that is shown at a time. The clip starts again after its end. */
export const frameAt = ({ first, last, rate }: Clip, time: number) =>
  first + (Math.floor(time * rate + 1e-6) % (last - first + 1));

type Pixels = [x: number, y: number, w: number, h: number, color: string];
const leaf = "#2fae74";
const skin = "#55dca4";
const shirt = "#6c5ce7";
const dark = "#4a3fb5";
const eye = "#181825";

type Pose = {
  /** How far the body is above the ground. */
  up?: number;
  /** Shorter legs, as in a crouch. */
  bend?: number;
  /** Feet of the near and far leg: steps from the middle, and height. */
  near?: [number, number];
  far?: [number, number];
  arm?: number;
  sway?: number;
  blink?: boolean;
};
const poses: Pose[] = [
  // Row 1: standing and breathing.
  {},
  { sway: 1 },
  { bend: 1, sway: 1 },
  { bend: 1 },
  { bend: 1, blink: true },
  { sway: -1 },
  // Row 2: walking. The second half swaps the legs.
  { near: [7, 0], far: [-7, 0], arm: -3, bend: 1 },
  { near: [4, 0], far: [-6, 2], arm: -1, sway: -1 },
  { near: [-1, 0], far: [1, 2], arm: 1, sway: -1 },
  { near: [-7, 0], far: [7, 0], arm: 3, bend: 1 },
  { near: [-6, 2], far: [4, 0], arm: 1, sway: -1 },
  { near: [1, 2], far: [-1, 0], arm: -1, sway: -1 },
  // Row 3: jumping.
  { bend: 3, arm: -2 },
  { up: 2, near: [2, 0], far: [-4, 0], arm: 2, sway: -1 },
  { up: 5, near: [5, 1], far: [-4, 1], arm: 4, sway: -1 },
  { up: 6, near: [5, 2], far: [-3, 2], arm: 4 },
  { up: 3, near: [4, 0], far: [-3, 0], arm: 3, sway: 1 },
  { bend: 3, arm: 0, sway: 1 },
];

function draw(pose: Pose, left: number, top: number): Pixels[] {
  const { up = 0, bend = 0, arm = 0, sway = 0, blink = false } = pose;
  const ground = top + 30 - up;
  const hips = ground - 5 + bend;
  const leg = ([step, lift]: [number, number], x: number, color: string) => {
    const foot = ground - lift;
    const to = left + 14 + step;
    return [
      [Math.round((x + to) / 2), hips, 3, Math.max(1, foot - 2 - hips), color],
      [to, foot - 2, 4, 2, color],
    ] as Pixels[];
  };
  const shapes: Pixels[] = [
    ...leg(pose.far ?? [-2, 0], left + 12, dark),
    ...leg(pose.near ?? [3, 0], left + 17, shirt),
    // Body and arm.
    [left + 11, hips - 7, 10, 7, shirt],
    [left + 14 + arm, hips - 5, 3, 4, dark],
    // Head, face and leaves.
    [left + 10, hips - 15, 12, 8, skin],
    [left + 9, hips - 14, 14, 6, skin],
    [left + 18, hips - (blink ? 11 : 12), 2, blink ? 1 : 3, eye],
    [left + 15, hips - 17, 2, 2, leaf],
    [left + 11 + sway, hips - 19, 4, 2, leaf],
    [left + 17 + sway, hips - 19, 4, 2, leaf],
  ];
  return shapes;
}
export const pixels: readonly Pixels[] = poses.flatMap((pose, i) => {
  const { x, y } = cell(sheet, i + 1);
  return draw(pose, x, y);
});
