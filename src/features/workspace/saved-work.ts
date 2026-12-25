import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { msg } from "../../i18n";
import { deviceStorage, registerProfileStore } from "../../lib/device-storage";

export const labs = ["physics", "animation", "cinematics"] as const;
export type Lab = (typeof labs)[number];
/** `data` is checked by the lab when it is opened. */
export type Work = { id: string; name: string; at: number; data: unknown };
type Works = Record<Lab, Work[]>;

export const mostWork = 20;
export const longestName = 60;
const empty: Works = { physics: [], animation: [], cinematics: [] };

/** Stored for one account, or for the guest, and part of its backup. */
export const useSavedWork = create<
  Works & { ready: boolean; put: (lab: Lab, list: Work[]) => void }
>()(
  persist(
    (set) => ({
      ...empty,
      ready: false,
      put: (lab, list) => set({ [lab]: list }),
    }),
    {
      name: "lab-work",
      storage: createJSONStorage(() => deviceStorage),
      skipHydration: true,
      partialize: ({ physics, animation, cinematics }) => ({
        physics,
        animation,
        cinematics,
      }),
      merge: (saved, state) => ({ ...state, ...readWorks(saved) }),
    },
  ),
);
void useSavedWork.persist.onFinishHydration(() =>
  useSavedWork.setState({ ready: true }),
);
registerProfileStore(
  () => useSavedWork.setState(useSavedWork.getInitialState(), true),
  () => useSavedWork.persist.rehydrate(),
);

/** A restored backup can hold anything, so broken entries are left out. */
export function readWorks(saved: unknown): Works {
  const lists = (saved ?? {}) as Partial<Record<Lab, unknown>>;
  const read = (list: unknown) =>
    (Array.isArray(list) ? (list as Partial<Work>[]) : []).filter(
      (work): work is Work =>
        typeof work?.id === "string" &&
        typeof work.name === "string" &&
        Number.isFinite(work.at) &&
        "data" in work,
    );
  return {
    physics: read(lists.physics),
    animation: read(lists.animation),
    cinematics: read(lists.cinematics),
  };
}

/** The name to use, or the reason why it cannot be used. */
export function checkName(
  list: readonly Work[],
  text: string,
  id?: string,
): { name: string; problem?: undefined } | { problem: string } {
  const name = text.trim().slice(0, longestName);
  if (!name) return { problem: msg("Give your work a name.") };
  const same = (other: string) =>
    other.toLocaleLowerCase() === name.toLocaleLowerCase();
  if (list.some((work) => work.id !== id && same(work.name)))
    return { problem: msg("You already have work with this name.") };
  return { name };
}

export const isNumber = (value: unknown, min: number, max: number) =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= min - 1e-6 &&
  value <= max + 1e-6;
