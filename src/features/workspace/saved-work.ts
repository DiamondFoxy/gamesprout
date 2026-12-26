import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { msg } from "../../i18n";
import { deviceStorage, registerProfileStore } from "../../lib/device-storage";

export const labs = [
  "physics",
  "joints",
  "hits",
  "animation",
  "sprites",
  "bones",
  "3d",
  "cinematics",
  "planner",
  "ideas",
] as const;
export type Lab = (typeof labs)[number];
/** `data` is checked by the lab when it is opened. */
export type Work = { id: string; name: string; at: number; data: unknown };
type Works = Record<Lab, Work[]>;
/** Work that was not saved when the lab was closed. `from` was open then. */
export type Draft = { id: string; at: number; data: unknown; from?: string };
type Drafts = Record<Lab, Draft[]>;

export const mostWork = 20;
export const mostDrafts = 3;
export const longestName = 60;
const each = <T>(value: (lab: Lab) => T) =>
  Object.fromEntries(labs.map((lab) => [lab, value(lab)])) as Record<Lab, T>;

/** Stored for one account, or for the guest, and part of its backup. */
export const useSavedWork = create<
  Works & {
    drafts: Drafts;
    ready: boolean;
    /** `visit` names unsaved work that is part of the list now. */
    put: (lab: Lab, list: Work[], visit?: string) => void;
    /** Keeps the newest state of one visit, or forgets it. */
    keep: (lab: Lab, id: string, draft?: Omit<Draft, "id" | "at">) => void;
  }
>()(
  persist(
    (set, get) => ({
      ...each((): Work[] => []),
      drafts: each((): Draft[] => []),
      ready: false,
      keep: (lab, id, draft) => {
        const { drafts } = get();
        const others = drafts[lab].filter((item) => item.id !== id);
        // Without a change there is no write. A late one could bring the data
        // of a guest back after it moved to an account.
        if (!draft && others.length === drafts[lab].length) return;
        const next = draft
          ? [{ ...draft, id, at: Date.now() }, ...others]
          : others;
        set({ drafts: { ...drafts, [lab]: next.slice(0, mostDrafts) } });
      },
      put: (lab, list, visit) =>
        set(({ drafts }) => ({
          [lab]: list,
          drafts: {
            ...drafts,
            [lab]: drafts[lab].filter((draft) => draft.id !== visit),
          },
        })),
    }),
    {
      name: "lab-work",
      storage: createJSONStorage(() => deviceStorage),
      skipHydration: true,
      partialize: (state) => ({
        ...each((lab) => state[lab]),
        drafts: state.drafts,
      }),
      merge: (saved, state) => ({
        ...state,
        ...readWorks(saved),
        drafts: readDrafts(saved),
      }),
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
  return each((lab) => read(lists[lab]));
}

function readDrafts(saved: unknown): Drafts {
  const lists = (saved as { drafts?: Partial<Record<Lab, unknown>> } | null)
    ?.drafts;
  return each((lab) => {
    const list = lists?.[lab];
    return (Array.isArray(list) ? (list as Partial<Draft>[]) : [])
      .filter(
        (draft): draft is Draft =>
          typeof draft?.id === "string" &&
          Number.isFinite(draft.at) &&
          "data" in draft,
      )
      .slice(0, mostDrafts);
  });
}

/** One saved work as a file, so it can move to another device or account. */
export const workFile = (lab: Lab, { name, at, data }: Work) =>
  JSON.stringify({ kind: "lab-work", version: 1, lab, name, at, data });
export function readWorkFile(
  text: string,
  lab: Lab,
): { name: string; data: unknown; problem?: undefined } | { problem: string } {
  let file: { kind?: unknown; lab?: unknown; name?: unknown; data?: unknown };
  try {
    file = JSON.parse(text) as typeof file;
  } catch {
    file = {};
  }
  if (file?.kind !== "lab-work" || typeof file.name !== "string")
    return { problem: msg("This file does not hold saved lab work.") };
  if (file.lab !== lab)
    return {
      problem: msg("This work belongs to another lab. Open that lab first."),
    };
  return { name: file.name, data: file.data };
}
/** Adds a number when the name is taken. */
export function freeName(list: readonly Work[], text: string) {
  const name = text.trim().slice(0, longestName - 5) || "1";
  for (let n = 1; ; n++) {
    const next = n === 1 ? name : `${name} (${n})`;
    if (checkName(list, next).problem === undefined) return next;
  }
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
