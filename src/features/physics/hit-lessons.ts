import { msg } from "../../i18n";
import type { Setting } from "../workspace/parts";
import { isNumber } from "../workspace/saved-work";
import {
  limits,
  strike,
  type Attack,
  type Miss,
  type Outcome,
  type Part,
  type Phase,
} from "./hit-model";

export const views = [
  ["2d", "2D"],
  ["3d", "3D"],
] as const;

export const hitControls: readonly {
  key: keyof typeof limits;
  name: string;
  unit: string;
  step: number;
  about: string;
  only?: "3d" | "jump";
}[] = [
  {
    key: "windup",
    name: msg("Wind-up"),
    unit: "s",
    step: 0.05,
    about: msg("The warning. The hitbox sleeps, and the other side can react."),
  },
  {
    key: "active",
    name: msg("Active time"),
    unit: "s",
    step: 0.05,
    about: msg("The hitbox is awake. Only now can the strike hit."),
  },
  {
    key: "recovery",
    name: msg("Recovery"),
    unit: "s",
    step: 0.05,
    about: msg("The way back. The attacker cannot defend."),
  },
  {
    key: "reach",
    name: msg("Reach"),
    unit: "m",
    step: 0.1,
    about: msg("How far the hitbox goes in front of the attacker."),
  },
  {
    key: "height",
    name: msg("Height of the strike"),
    unit: "m",
    step: 0.05,
    about: msg("The head of the target is between 1.4 and 1.8 metres."),
  },
  {
    key: "distance",
    name: msg("Distance to the target"),
    unit: "m",
    step: 0.1,
    about: msg("From the middle of one character to the middle of the other."),
  },
  {
    key: "side",
    name: msg("Target to the side"),
    unit: "m",
    step: 0.1,
    about: msg("In 3D, the target can also stand beside the strike."),
    only: "3d",
  },
  {
    key: "jumpAt",
    name: msg("Target jumps after"),
    unit: "s",
    step: 0.05,
    about: msg("A jump takes 0.8 seconds, and the hurtboxes go with it."),
    only: "jump",
  },
];

export const phaseNames: Record<Phase, string> = {
  windup: msg("Wind-up: the hitbox sleeps"),
  active: msg("Active: the hitbox can hit"),
  recovery: msg("Recovery: the hitbox sleeps again"),
  over: msg("The attack is over"),
};
export const partNames: Record<Part, string> = {
  body: msg("Hit on the body"),
  head: msg("Hit on the head"),
};
export const reasons: Record<Miss, string> = {
  short: msg("The hitbox does not reach the target."),
  beside: msg("The strike goes past the target at its side."),
  jumped: msg("The target is in the air while the hitbox is awake."),
  above: msg("The strike goes over the head of the target."),
};

export const hitWords: readonly (readonly [string, string])[] = [
  [
    msg("Hitbox"),
    msg("The area of a weapon that can hit. It is awake for a short time."),
  ],
  [
    msg("Hurtbox"),
    msg(
      "The area in which a character can be hit. There can be several, such as head and body.",
    ),
  ],
  [
    msg("Overlap"),
    msg(
      "Two boxes share some space. In 3D they have to do it in width, height and depth at once.",
    ),
  ],
];

/**
 * Setting names were checked on 26 December 2026: Unity in the 6.3 manual,
 * Unreal in Epic's 5.9 documentation, and Godot in version 4.8 itself.
 */
export const hitSettings: readonly Setting[] = [
  {
    name: msg("Hitbox and hurtbox"),
    where: {
      unity: "Box Collider 2D > Is Trigger: on",
      unreal: "Box Collision > Collision > Generate Overlap Events: on",
      godot: "Area2D or Area3D, with a CollisionShape inside",
    },
  },
  {
    name: msg("Who can hit whom"),
    where: {
      unity: "Project Settings > Physics 2D > Layer Collision Matrix",
      unreal: "Collision Presets > Object Type and Collision Responses",
      godot: "Collision > Layer and Mask",
    },
  },
  {
    name: msg("Active time in the animation"),
    where: {
      unity: "Animation window > Event",
      unreal: "Animation Sequence > Notifies > Add Notify State",
      godot: "Animation panel > key for CollisionShape > Disabled",
    },
  },
  {
    name: msg("See the boxes in the game"),
    where: {
      unity: "Project Settings > Physics 2D > Gizmos > All Colliders",
      godot: "Debug > Visible Collision Shapes",
    },
  },
];

export const hitGoals: readonly {
  name: string;
  hint: string;
  done: (attack: Attack, outcome: Outcome) => boolean;
}[] = [
  {
    name: msg("Hit the body."),
    hint: msg("The strike is too short at the moment."),
    done: (_, { hit }) => hit?.part === "body",
  },
  {
    name: msg("Hit the head for twice the damage."),
    hint: msg("Raise the height of the strike."),
    done: (_, { hit }) => hit?.part === "head",
  },
  {
    name: msg("Let the target escape with a jump at the right time."),
    hint: msg("The strike has to reach the target if it does not jump."),
    done: (_, { miss }) => miss === "jumped",
  },
  {
    name: msg("In 3D, miss with a strike that would hit in 2D."),
    hint: msg("Move the target to the side, then turn the camera."),
    done: (attack, { miss }) =>
      attack.view === "3d" &&
      miss === "beside" &&
      strike({ ...attack, view: "2d" }).hit !== null,
  },
];

export function readAttack(data: unknown): Attack | undefined {
  const saved = (data ?? {}) as Attack;
  const { view, windup, active, recovery, reach, height } = saved;
  const { distance, side, jumps, jumpAt } = saved;
  if (
    !views.some(([id]) => id === view) ||
    typeof jumps !== "boolean" ||
    !hitControls.every(({ key }) =>
      isNumber(saved[key], limits[key].min, limits[key].max),
    )
  )
    return;
  return {
    ...{ view, windup, active, recovery, reach, height },
    ...{ distance, side, jumps, jumpAt },
  };
}
