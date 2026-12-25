import { msg } from "../../i18n";
import type { Engine, Setting } from "../workspace/parts";
import { isNumber } from "../workspace/saved-work";
import {
  duration,
  gap,
  maxKeys,
  type Ease,
  type Key,
  type Pose,
} from "./model";

export const engines: readonly (readonly [Engine, string])[] = [
  ["unity", "Unity 6"],
  ["unreal", "Unreal Engine 5"],
  ["godot", "Godot 4"],
];

export const controls: readonly {
  key: keyof Pose;
  name: string;
  unit: string;
  min: number;
  max: number;
  step: number;
}[] = [
  {
    key: "x",
    name: msg("Left and right"),
    unit: "",
    min: 0.5,
    max: 11.5,
    step: 0.1,
  },
  { key: "y", name: msg("Height"), unit: "", min: 0, max: 5, step: 0.1 },
  {
    key: "turn",
    name: msg("Rotation"),
    unit: "°",
    min: -360,
    max: 360,
    step: 5,
  },
  { key: "size", name: msg("Size"), unit: "×", min: 0.3, max: 2, step: 0.1 },
];

export const easings: readonly (readonly [Ease, string, string])[] = [
  [
    "linear",
    msg("Linear"),
    msg("The same speed all the way. Good for machines."),
  ],
  [
    "in",
    msg("Ease in"),
    msg("Starts slowly, then speeds up, like something falling."),
  ],
  [
    "out",
    msg("Ease out"),
    msg("Starts fast, then slows down, like a ball thrown up."),
  ],
  [
    "both",
    msg("Ease in and out"),
    msg("Slow at both ends. Good for people and cameras."),
  ],
  ["hold", msg("Hold"), msg("Stays still, then jumps to the next keyframe.")],
];

export const rates = [6, 12, 24, 60] as const;

export const words: readonly (readonly [string, string])[] = [
  [
    msg("Keyframe"),
    msg(
      "A pose at a chosen time. The app fills in the poses between keyframes.",
    ),
  ],
  [
    msg("Easing"),
    msg(
      "How the speed changes between two keyframes. Dots that are close together mean slow movement.",
    ),
  ],
  [
    msg("Frame rate"),
    msg("How many pictures are shown each second. A low number looks choppy."),
  ],
  [
    msg("Onion skin"),
    msg("Faded copies of the poses before and after, so you can compare them."),
  ],
];

/**
 * Setting names were checked on 25 December 2026: Unity in the 6.3 manual and
 * editor, Unreal in Epic's 5.9 documentation, and Godot in its guide and the
 * 4.8 editor.
 */
export const settings: readonly Setting[] = [
  {
    name: msg("Keyframe"),
    where: {
      unity: "Animation window > right-click the Keyframe Line > Add Keyframe",
      unreal: "Sequencer > select a track > Add Key, or press Enter",
      godot:
        "Inspector > key button next to a property (with the Animation panel open)",
    },
  },
  {
    name: msg("Easing"),
    where: {
      unity: "Animation window > Curves > right-click a key > Both Tangents",
      unreal:
        "Sequencer > key interpolation > Cubic (Auto), Linear or Constant",
      godot: "Animation panel > select a key > Inspector > Easing",
    },
  },
  {
    name: msg("Frame rate"),
    where: {
      unity: "Animation window > options menu > Set Sample Rate",
      unreal: "Sequencer toolbar > Frames Per Second",
      godot: "Animation panel > step value (Seconds or FPS)",
    },
  },
  {
    name: msg("Loop"),
    where: {
      unity: "Animation Clip > Inspector > Loop Time",
      unreal: "Sequencer playback controls > loop button",
      godot: "Animation panel > Animation Looping",
    },
  },
  {
    name: msg("Onion skin"),
    where: { godot: "Animation panel > Enable Onion Skinning" },
  },
];

export const goals: readonly {
  name: string;
  hint: string;
  done: (keys: readonly Key[], loop: boolean) => boolean;
}[] = [
  {
    name: msg("Make the box turn a full circle."),
    hint: msg("Rotation must change by 360° in total."),
    done: (keys) => {
      const turns = keys.map((key) => key.turn);
      return Math.max(...turns) - Math.min(...turns) >= 360;
    },
  },
  {
    name: msg("Use four keyframes."),
    hint: msg("Move the time to an empty place, then select Add keyframe."),
    done: (keys) => keys.length >= 4,
  },
  {
    name: msg("Make a loop with no jump."),
    hint: msg(
      "Give the first and last keyframes the same values, at the start and the end.",
    ),
    done: (keys, loop) => {
      const first = keys[0];
      const last = keys[keys.length - 1];
      return (
        loop &&
        first.time === 0 &&
        last.time === 2 &&
        controls.every(({ key }) => first[key] === last[key]) &&
        keys.some((item) =>
          controls.some(({ key }) => item[key] !== first[key]),
        )
      );
    },
  },
];

export type Saved = {
  keys: readonly Key[];
  loop: boolean;
  onion: boolean;
  rate: number;
};
export function readAnimation(data: unknown): Saved | undefined {
  const { keys, loop, onion, rate } = (data ?? {}) as Partial<Saved>;
  if (
    !Array.isArray(keys) ||
    keys.length < 2 ||
    keys.length > maxKeys ||
    typeof loop !== "boolean" ||
    typeof onion !== "boolean" ||
    !rates.some((item) => item === rate)
  )
    return;
  const good = (keys as (Key | null)[]).every(
    (key, i) =>
      key &&
      isNumber(key.time, i ? keys[i - 1].time + gap : 0, duration) &&
      controls.every((pose) => isNumber(key[pose.key], pose.min, pose.max)) &&
      easings.some(([ease]) => ease === key.ease),
  );
  if (!good) return;
  return {
    keys: (keys as Key[]).map(({ time, x, y, turn, size, ease }, i) => ({
      id: i + 1,
      time,
      x,
      y,
      turn,
      size,
      ease,
    })),
    loop,
    onion,
    rate: rate!,
  };
}
