import { msg } from "../../i18n";
import type { Engine, Setting } from "../workspace/parts";
import { isNumber } from "../workspace/saved-work";
import {
  fits,
  isThere,
  limits,
  rules,
  type Box,
  type Camera,
  type Place,
} from "./space-model";

export type Tool = "move" | "turn" | "scale";
export const tools: readonly (readonly [Tool, string])[] = [
  ["move", msg("Move")],
  ["turn", msg("Turn")],
  ["scale", msg("Scale")],
];

export const directions: Record<Engine, string> = {
  unity: msg(
    "Y points up, X to the right and Z forward. One unit is one metre.",
  ),
  unreal: msg(
    "Z points up, X forward and Y to the right. One unit is one centimetre.",
  ),
  godot: msg(
    "Y points up and X to the right. Forward is minus Z. One unit is one metre.",
  ),
};
export const ways: Record<keyof Place, readonly [string, string]> = {
  right: [
    msg("Larger numbers go to the right."),
    msg("Larger numbers go to the left."),
  ],
  up: [msg("Larger numbers go up."), msg("Larger numbers go down.")],
  forward: [
    msg("Larger numbers go forward."),
    msg("Larger numbers go back, to you."),
  ],
};
export const stretches: Record<keyof Place, string> = {
  right: msg("Makes the box wider."),
  up: msg("Makes the box taller."),
  forward: msg("Makes the box deeper."),
};

export const views: readonly (readonly [string, Camera])[] = [
  [msg("Corner"), { around: -35, above: 25 }],
  [msg("Behind"), { around: 0, above: 0 }],
  [msg("Right side"), { around: -90, above: 0 }],
  [msg("Above"), { around: 0, above: 90 }],
];

export const spaceWords: readonly (readonly [string, string])[] = [
  [
    msg("Axis"),
    msg(
      "A direction with a name. Red is X, green is Y and blue is Z, in all three engines.",
    ),
  ],
  [msg("Transform"), msg("The position, rotation and scale of an object.")],
  [
    msg("Origin"),
    msg(
      "The place where all three positions are 0. Here it is the middle of the floor.",
    ),
  ],
  [
    msg("Left-handed and right-handed"),
    msg(
      "Two ways to order the axes. They decide which way a positive turn goes. Unity and Unreal are left-handed, Godot is right-handed.",
    ),
  ],
];

/**
 * Setting names were checked on 25 December 2026: Unity 6 manual (Transform),
 * Epic's documentation (Transforming Actors) and Godot 4 (Node3D).
 */
export const spaceSettings: readonly Setting[] = [
  {
    name: msg("Position"),
    where: {
      unity: "Inspector > Transform > Position",
      unreal: "Details > Transform > Location",
      godot: "Inspector > Node3D > Transform > Position",
    },
  },
  {
    name: msg("Rotation"),
    where: {
      unity: "Inspector > Transform > Rotation",
      unreal: "Details > Transform > Rotation",
      godot: "Inspector > Node3D > Transform > Rotation",
    },
  },
  {
    name: msg("Scale"),
    where: {
      unity: "Inspector > Transform > Scale",
      unreal: "Details > Transform > Scale",
      godot: "Inspector > Node3D > Transform > Scale",
    },
  },
];

export const spaceGoals: readonly {
  name: string;
  hint: string;
  done: (box: Box) => boolean;
}[] = [
  {
    name: msg("Move the box to the target."),
    hint: msg(
      "Look from behind, from the right and from above. One view alone can fool you.",
    ),
    done: isThere,
  },
  {
    name: msg("Make the box fit the target exactly."),
    hint: msg("The target is turned by 45 degrees and is twice as wide."),
    done: fits,
  },
  {
    name: msg("Move the box to the target with the axes of Unreal."),
    hint: msg("Choose Unreal Engine 5 and reset the box. Now Z points up."),
    done: (box) => box.engine === "unreal" && isThere(box),
  },
];

export function readBox(data: unknown): Box | undefined {
  const saved = (data ?? {}) as Box;
  const keys = Object.keys(limits) as (keyof typeof limits)[];
  if (
    typeof saved.engine !== "string" ||
    !Object.hasOwn(rules, saved.engine) ||
    !keys.every((key) => isNumber(saved[key], limits[key].min, limits[key].max))
  )
    return;
  const { engine, right, up, forward, turn, wide, tall, deep } = saved;
  return { engine, right, up, forward, turn, wide, tall, deep };
}
