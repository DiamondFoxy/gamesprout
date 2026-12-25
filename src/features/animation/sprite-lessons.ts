import { msg } from "../../i18n";
import type { Setting } from "../workspace/parts";
import { isNumber } from "../workspace/saved-work";
import {
  fits,
  limitsFor,
  rightGrid,
  total,
  walk,
  type Clip,
} from "./sprite-model";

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
    name: msg("Border and gap"),
    where: {
      unity: "Sprite Editor > Slice > Offset and Padding",
      unreal:
        "Extract Sprites > Grid > Margin X, Margin Y, Spacing X, Spacing Y",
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

/** The largest picture that every device can show without trouble. */
export const largest = 4096;
export function readClip(data: unknown): Clip | undefined {
  // The first saved sheets had no border and gap.
  const {
    columns,
    rows,
    border = 0,
    gap = 0,
    first,
    last,
    rate,
    own,
  } = (data ?? {}) as Clip;
  const whole = (value: unknown, min: number, max: number) =>
    Number.isInteger(value) && isNumber(value, min, max);
  if (
    own !== undefined &&
    (typeof own?.name !== "string" ||
      own.name.length > 255 ||
      !whole(own.width, 1, largest) ||
      !whole(own.height, 1, largest))
  )
    return;
  const limits = limitsFor(own);
  const clip: Clip = { columns, rows, border, gap, first, last, rate };
  if (own) clip.own = { name: own.name, width: own.width, height: own.height };
  for (const key of ["columns", "rows", "border", "gap", "rate"] as const)
    if (!whole(clip[key], limits[key].min, limits[key].max)) return;
  if (!fits(clip) || !whole(last, 1, total(clip)) || !whole(first, 1, last))
    return;
  return clip;
}
