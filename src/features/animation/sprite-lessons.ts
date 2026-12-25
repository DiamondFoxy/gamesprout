import { msg } from "../../i18n";
import type { Setting } from "../workspace/parts";
import { isNumber } from "../workspace/saved-work";
import { limits, rightGrid, total, walk, type Clip } from "./sprite-model";

export const words: readonly (readonly [string, string])[] = [
  [
    msg("Sprite sheet"),
    msg(
      "One picture that holds many frames. A game loads one file instead of many.",
    ),
  ],
  [
    msg("Cell"),
    msg(
      "One box of the grid. All cells have the same size, so the pictures must be spaced evenly.",
    ),
  ],
  [
    msg("Animation clip"),
    msg(
      "The frames that belong to one movement, such as walking. One sheet often holds several.",
    ),
  ],
];

/**
 * Setting names were checked on 25 December 2026: Unity in the 6.3 manual,
 * Unreal in Epic's 5.9 documentation, and Godot in its guide.
 */
export const settings: readonly Setting[] = [
  {
    name: msg("Grid"),
    where: {
      unity:
        "Inspector > Sprite Mode > Multiple, then Sprite Editor > Slice > Grid By Cell Count",
      unreal:
        "Right-click the texture > Sprite Actions > Extract Sprites > Sprite Extract Mode > Grid > Cell Width",
      godot: "SpriteFrames panel > Add frames from a Sprite Sheet",
    },
  },
  {
    name: msg("First and last frame"),
    where: {
      unreal: "Select the sprites > right-click > Create Flipbook",
      godot: "Add frames from a Sprite Sheet > select the frames",
    },
  },
  {
    name: msg("Frame rate"),
    where: {
      unity: "Animation window > options menu > Set Sample Rate",
      unreal: "Flipbook Editor > Details > Frames Per Second",
      godot: "SpriteFrames panel > Speed (FPS)",
    },
  },
];

const walks = (clip: Clip) =>
  rightGrid(clip) && clip.first === walk.first && clip.last === walk.last;
export const goals: readonly {
  name: string;
  hint: string;
  done: (clip: Clip) => boolean;
}[] = [
  {
    name: msg("Find the right grid."),
    hint: msg("Count the characters across, then down."),
    done: rightGrid,
  },
  {
    name: msg("Play only the walk."),
    hint: msg("The walk is the second row. Set the first and last frame."),
    done: walks,
  },
  {
    name: msg("Turn the walk into a run."),
    hint: msg("Show at least 12 frames a second."),
    done: (clip) => walks(clip) && clip.rate >= 12,
  },
];

export function readClip(data: unknown): Clip | undefined {
  const saved = (data ?? {}) as Clip;
  const whole = (value: unknown, min: number, max: number) =>
    Number.isInteger(value) && isNumber(value, min, max);
  const { columns, rows, first, last, rate } = saved;
  if (
    !whole(columns, limits.columns.min, limits.columns.max) ||
    !whole(rows, limits.rows.min, limits.rows.max) ||
    !whole(rate, limits.rate.min, limits.rate.max) ||
    !whole(last, 1, total(saved)) ||
    !whole(first, 1, last)
  )
    return;
  return { columns, rows, first, last, rate };
}
