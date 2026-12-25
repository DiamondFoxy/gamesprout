import { msg } from "../../i18n";
import type { Setting } from "../workspace/parts";
import { isNumber } from "../workspace/saved-work";
import { limits, touches, type Arm, type Mode } from "./bone-model";

export const modes: readonly (readonly [Mode, string, string])[] = [
  [
    "turn",
    msg("Turn the bones"),
    msg(
      "You turn one bone after the other. This is called forward kinematics, or FK.",
    ),
  ],
  [
    "pull",
    msg("Pull the hand"),
    msg(
      "You move the hand and the bones follow. This is called inverse kinematics, or IK.",
    ),
  ],
];

export const boneControls: Record<
  Mode,
  readonly {
    key: keyof typeof limits;
    name: string;
    unit: string;
    step: number;
    about: string;
  }[]
> = {
  turn: [
    {
      key: "upper",
      name: msg("Upper arm"),
      unit: "°",
      step: 1,
      about: msg("Turns at the shoulder. The lower arm goes with it."),
    },
    {
      key: "lower",
      name: msg("Lower arm"),
      unit: "°",
      step: 1,
      about: msg("Turns at the elbow. The upper arm stays where it is."),
    },
  ],
  pull: [
    {
      key: "x",
      name: msg("Hand sideways"),
      unit: "m",
      step: 0.05,
      about: msg("Left or right of the shoulder."),
    },
    {
      key: "y",
      name: msg("Hand height"),
      unit: "m",
      step: 0.05,
      about: msg("Above or below the shoulder."),
    },
  ],
};

export const boneWords: readonly (readonly [string, string])[] = [
  [
    msg("Bone"),
    msg(
      "A hidden stick inside a character. The picture around it moves when the bone moves.",
    ),
  ],
  [
    msg("Skeleton"),
    msg("All bones of a character. Each bone hangs from the one before it."),
  ],
  [
    msg("Forward kinematics (FK)"),
    msg("You turn every bone yourself. Good for waving, throwing and dancing."),
  ],
  [
    msg("Inverse kinematics (IK)"),
    msg(
      "You choose the place, and the computer turns the bones. Good for a hand on a door or feet on stairs.",
    ),
  ],
];

/**
 * Setting names were checked on 25 December 2026: Unity in the 2D Animation
 * 13.0 manual, Unreal in Epic's 5.9 documentation, and Godot in its class
 * list. Godot marks its 2D modifications as experimental.
 */
export const boneSettings: readonly Setting[] = [
  {
    name: msg("Add bones"),
    where: {
      unity: "Sprite Editor > Skinning Editor > Create Bone",
      unreal:
        "Skeletal Mesh Editing Tools plugin > Tools Panel > Skeleton > Edit Skeleton",
      godot: "Skeleton2D with Bone2D nodes",
    },
  },
  {
    name: msg("Pull the hand"),
    where: {
      unity: "IK Manager 2D > IK Solvers > + > Limb",
      unreal: "Animation Blueprint > AnimGraph > Two Bone IK",
      godot:
        "Skeleton2D > Modification Stack > SkeletonModification2DTwoBoneIK",
    },
  },
  {
    name: msg("Place to reach"),
    where: {
      unity: "Limb solver > Effector, then Create Target",
      unreal: "Two Bone IK > Effector Location",
      godot: "SkeletonModification2DTwoBoneIK > Target Nodepath",
    },
  },
  {
    name: msg("Side of the elbow"),
    where: {
      unity: "Limb solver > Flip",
      unreal: "Two Bone IK > Joint Target Location",
      godot: "SkeletonModification2DTwoBoneIK > Flip Bend Direction",
    },
  },
];

export const boneGoals: readonly {
  name: string;
  hint: string;
  done: (arm: Arm) => boolean;
}[] = [
  {
    name: msg("Touch the ball by turning the bones."),
    hint: msg("Turn the upper arm first, then the lower arm."),
    done: (arm) => arm.mode === "turn" && touches(arm),
  },
  {
    name: msg("Touch the ball by pulling the hand."),
    hint: msg("Choose Pull the hand. Which way was faster?"),
    done: (arm) => arm.mode === "pull" && touches(arm),
  },
  {
    name: msg("Touch the ball with the elbow bent to the other side."),
    hint: msg("Two poses can reach the same place. Swap the elbow."),
    done: (arm) => arm.lower < 0 && touches(arm),
  },
];

export function readArm(data: unknown): Arm | undefined {
  const { mode, upper, lower, x, y, side } = (data ?? {}) as Arm;
  const saved = { upper, lower, x, y };
  if (
    !modes.some(([id]) => id === mode) ||
    (side !== 1 && side !== -1) ||
    !(Object.keys(limits) as (keyof typeof limits)[]).every((key) =>
      isNumber(saved[key], limits[key].min, limits[key].max),
    )
  )
    return;
  return { mode, upper, lower, x, y, side };
}
