import { msg } from "../../i18n";
import type { Engine, Setting } from "../workspace/parts";
import { isNumber } from "../workspace/saved-work";
import type { Throw, Values } from "./model";

export const engines: readonly (readonly [Engine, string])[] = [
  ["unity", "Unity 6 (2D)"],
  ["unreal", "Unreal Engine 5"],
  ["godot", "Godot 4 (2D)"],
];

/**
 * Setting names were checked on 25 December 2026: Unity in the 6.3 manual,
 * Unreal in Epic's 5.9 documentation and Godot in the class list of 4.8.
 */
export const controls: readonly {
  key: keyof Values;
  name: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  about: string;
  where: Record<Engine, string>;
}[] = [
  {
    key: "gravity",
    name: msg("Gravity"),
    unit: "m/s²",
    min: 0,
    max: 25,
    step: 0.01,
    about: msg(
      "How strongly everything is pulled down. Lower values give slow, floating jumps.",
    ),
    where: {
      unity: "Edit > Project Settings > Physics 2D > Gravity > Y",
      unreal: "Project Settings > Physics > Constants > Default Gravity Z",
      godot: "Project Settings > Physics > 2D > Default Gravity",
    },
  },
  {
    key: "mass",
    name: msg("Mass"),
    unit: "kg",
    min: 0.5,
    max: 10,
    step: 0.1,
    about: msg(
      "How hard the crate is to push. Heavy and light crates fall at the same speed.",
    ),
    where: {
      unity: "Inspector > Rigidbody 2D > Mass",
      unreal: "Details panel > Physics > Mass in KG",
      godot: "Inspector > RigidBody2D > Mass",
    },
  },
  {
    key: "bounce",
    name: msg("Bounce"),
    unit: "",
    min: 0,
    max: 1,
    step: 0.05,
    about: msg(
      "How much speed is left after a hit. 0 does not bounce. 1 loses nothing.",
    ),
    where: {
      unity: "Physics Material 2D > Bounciness",
      unreal: "Physical Material > Restitution",
      godot:
        "Inspector > RigidBody2D > Physics Material Override > PhysicsMaterial > Bounce",
    },
  },
  {
    key: "friction",
    name: msg("Friction"),
    unit: "",
    min: 0,
    max: 1,
    step: 0.05,
    about: msg(
      "How much the floor slows the crate. 0 is like ice. 1 is like rubber.",
    ),
    where: {
      unity: "Physics Material 2D > Friction",
      unreal: "Physical Material > Friction",
      godot:
        "Inspector > RigidBody2D > Physics Material Override > PhysicsMaterial > Friction",
    },
  },
];

/** How to make the material that holds bounce and friction. */
export const material: Setting = {
  name: msg("New material"),
  where: {
    unity: "Assets > Create > 2D > Physics Material 2D",
    unreal: "Content Drawer > Add > Physics > Physical Material",
    godot: "Inspector > Physics Material Override > New PhysicsMaterial",
  },
};

/** The gravity on the slider in the units of each engine. */
export const engineGravity: Record<Engine, (gravity: number) => string> = {
  unity: (gravity) => String(-gravity || 0),
  unreal: (gravity) => String(-Math.round(gravity * 100) || 0),
  godot: (gravity) => String(Math.round(gravity * 100)),
};

export const places: readonly (readonly [string, number])[] = [
  [msg("Earth"), 9.81],
  [msg("Moon"), 1.62],
  [msg("Jupiter"), 24.79],
  [msg("No gravity"), 0],
];

export const goals: readonly {
  name: string;
  hint: string;
  done: (values: Values, result: Throw) => boolean;
}[] = [
  {
    name: msg("Make the crate touch the far wall."),
    hint: msg("Try less friction, or a lighter crate."),
    done: (_, result) => result.wall,
  },
  {
    name: msg("Make it bounce higher than 2 metres."),
    hint: msg("Raise Bounce."),
    done: (_, result) => (result.highest ?? 0) > 2,
  },
  {
    name: msg("With bounce at 0.5 or more, stop it in less than 2 seconds."),
    hint: msg("Raise Gravity. Everything happens faster."),
    done: (values, result) =>
      values.bounce >= 0.5 && result.stopped !== null && result.stopped < 2,
  },
];

export function readValues(data: unknown): Values | undefined {
  const saved = (data ?? {}) as Values;
  if (!controls.every(({ key, min, max }) => isNumber(saved[key], min, max)))
    return;
  const { gravity, mass, bounce, friction } = saved;
  return { gravity, mass, bounce, friction };
}
