import { msg } from "../../i18n";
import type { Setting } from "../workspace/parts";
import { isNumber } from "../workspace/saved-work";
import {
  change,
  kinds,
  limits,
  reach,
  type Joint,
  type Kind,
  type Swing,
} from "./joint-model";

export const kindNames: Record<Kind, string> = {
  rope: msg("Rope"),
  spring: msg("Spring"),
  rod: msg("Rod"),
};
export const kindAbout: Record<Kind, string> = {
  rope: msg("Holds the crate back, but never pushes it. It can hang loose."),
  spring: msg("Pulls when it is long and pushes when it is short."),
  rod: msg("Always keeps the same distance. It cannot bend."),
};

export const jointControls: readonly {
  key: keyof typeof limits;
  name: string;
  unit: string;
  step: number;
  about: string;
  spring?: true;
}[] = [
  {
    key: "length",
    name: msg("Length"),
    unit: "m",
    step: 0.1,
    about: msg("A longer rope or rod swings more slowly."),
  },
  {
    key: "mass",
    name: msg("Mass"),
    unit: "kg",
    step: 0.1,
    about: msg(
      "A heavy crate stretches a spring more. On a rope or rod it changes nothing.",
    ),
  },
  {
    key: "stiffness",
    name: msg("Stiffness"),
    unit: "N/m",
    step: 5,
    about: msg("How hard the spring pulls back. Stiff springs bounce faster."),
    spring: true,
  },
  {
    key: "damping",
    name: msg("Damping"),
    unit: "N·s/m",
    step: 0.1,
    about: msg("How fast the bouncing dies out. At 0 it goes on."),
    spring: true,
  },
];

export const jointWords: readonly (readonly [string, string])[] = [
  [
    msg("Joint"),
    msg(
      "A rule that connects two things in the physics of a game, such as a door and its frame.",
    ),
  ],
  [
    msg("Pendulum"),
    msg(
      "A weight that swings from a point. Its length sets the time of a swing, not its mass.",
    ),
  ],
  [
    msg("Rest length"),
    msg("The length of a spring that neither pulls nor pushes."),
  ],
];

/**
 * Unity's 2D spring asks for bounces a second and a damping ratio instead of
 * stiffness and damping. These are the same spring.
 */
export const unitySpring = ({ mass, stiffness, damping }: Joint) => ({
  frequency: Math.sqrt(stiffness / mass) / (2 * Math.PI),
  ratio: damping / (2 * Math.sqrt(stiffness * mass)),
});

/**
 * Setting names were checked on 25 December 2026: Unity in the 6.3 manual,
 * Unreal in Epic's 5.9 documentation, and Godot in its class list.
 */
export const jointSettings: readonly (Setting & {
  unity?: (joint: Joint) => number;
})[] = [
  {
    name: msg("Rope"),
    where: {
      unity: "Distance Joint 2D > Max Distance Only: on",
      unreal:
        "Physics Constraint > Linear Limits > XMotion, YMotion, ZMotion > Limited",
    },
  },
  {
    name: msg("Rod"),
    where: {
      unity: "Distance Joint 2D > Max Distance Only: off",
      unreal:
        "Physics Constraint > Linear Limits > XMotion, YMotion, ZMotion > Locked",
      godot: "PinJoint2D",
    },
  },
  {
    name: msg("Spring"),
    where: {
      unity: "Spring Joint 2D",
      unreal: "Physics Constraint > Linear Limits > Advanced > Soft Constraint",
      godot: "DampedSpringJoint2D",
    },
  },
  {
    name: msg("Length"),
    where: {
      unity: "Distance",
      unreal: "Linear Limits > Limit",
      godot: "DampedSpringJoint2D > Rest Length",
    },
  },
  {
    name: msg("Stiffness"),
    where: {
      unity: "Spring Joint 2D > Frequency",
      unreal: "Linear Limits > Advanced > Stiffness",
      godot: "DampedSpringJoint2D > Stiffness",
    },
    unity: (joint) => unitySpring(joint).frequency,
  },
  {
    name: msg("Damping"),
    where: {
      unity: "Spring Joint 2D > Damping Ratio",
      unreal: "Linear Limits > Advanced > Damping",
      godot: "DampedSpringJoint2D > Damping",
    },
    unity: (joint) => unitySpring(joint).ratio,
  },
];

export const jointGoals: readonly {
  name: string;
  hint: string;
  done: (joint: Joint, result: Swing) => boolean;
}[] = [
  {
    name: msg("Make a rope or rod swing at least 1 metre to both sides."),
    hint: msg("Pull the crate further to the side."),
    done: ({ kind }, { frames }) =>
      kind !== "spring" &&
      frames.some(({ x }) => x >= 1) &&
      frames.some(({ x }) => x <= -1),
  },
  {
    name: msg("Make one swing take more than 3 seconds."),
    hint: msg("Try another length. The mass does not help."),
    done: (_, { swing }) => (swing ?? 0) > 3,
  },
  {
    name: msg(
      "Make a spring bounce 3 times or more and hang still within 5 seconds.",
    ),
    hint: msg("Pull the crate straight down, then raise Damping."),
    done: (_, { bounces, still }) =>
      bounces >= 3 && still !== null && still <= 5,
  },
];

export function readJoint(data: unknown): Joint | undefined {
  const saved = (data ?? {}) as Joint;
  const { kind, length, mass, stiffness, damping, x, y } = saved;
  if (
    !kinds.includes(kind) ||
    !jointControls.every(({ key }) =>
      isNumber(saved[key], limits[key].min, limits[key].max),
    ) ||
    !isNumber(x, -reach.x, reach.x) ||
    !isNumber(y, 0, reach.y)
  )
    return;
  return change({ kind, length, mass, stiffness, damping, x, y }, {});
}
