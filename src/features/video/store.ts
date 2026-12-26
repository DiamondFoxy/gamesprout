import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { isLanguage, type Language } from "../../i18n";
import {
  deviceStorage,
  profileLoading,
  registerProfileStore,
} from "../../lib/device-storage";

export type Mark = { id: string; time: number; note: string };
/** What one learner did with one video. */
export type Watched = {
  time: number;
  done: boolean;
  at: number;
  marks: Mark[];
};
export const speeds = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const;
export const mostMarks = 50;
export const longestNote = 500;
const nothing: Watched = { time: 0, done: false, at: 0, marks: [] };

type Saved = {
  items: Record<string, Watched>;
  speed: number;
  /** Nothing chosen yet means the language of the app. */
  subtitles?: Language | "off";
};
type Store = Saved & {
  change: (id: string, next: Partial<Watched>) => void;
  choose: (next: Partial<Pick<Saved, "speed" | "subtitles">>) => void;
};
const amount = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : 0;

/** A restored backup can hold anything, so wrong parts are left out. */
export function readVideos(value: unknown): Saved {
  const saved = (value ?? {}) as Partial<Record<keyof Saved, unknown>>;
  const items: Saved["items"] = {};
  const all = saved.items;
  if (all && typeof all === "object" && !Array.isArray(all))
    for (const [id, entry] of Object.entries(all)) {
      const item = (entry ?? {}) as Partial<Record<keyof Watched, unknown>>;
      const marks = Array.isArray(item.marks)
        ? (item.marks as (Partial<Mark> | null)[])
        : [];
      items[id] = {
        time: amount(item.time),
        done: item.done === true,
        at: amount(item.at),
        marks: marks
          .filter(
            (mark): mark is Mark =>
              typeof mark?.id === "string" && Number.isFinite(mark.time),
          )
          .slice(0, mostMarks)
          .map(({ id, time, note }) => ({
            id,
            time: amount(time),
            note: typeof note === "string" ? note.slice(0, longestNote) : "",
          })),
      };
    }
  const subtitles = saved.subtitles;
  return {
    items,
    speed: speeds.find((speed) => speed === saved.speed) ?? 1,
    subtitles:
      typeof subtitles === "string" &&
      (subtitles === "off" || isLanguage(subtitles))
        ? subtitles
        : undefined,
  };
}

export const useVideos = create<Store>()(
  persist(
    (set) => ({
      items: {},
      speed: 1,
      subtitles: undefined,
      change: (id, next) => {
        if (profileLoading()) return;
        set(({ items }) => ({
          items: {
            ...items,
            [id]: { ...nothing, ...items[id], ...next, at: Date.now() },
          },
        }));
      },
      choose: (next) => set(next),
    }),
    {
      name: "video-progress",
      storage: createJSONStorage(() => deviceStorage),
      skipHydration: true,
      partialize: ({ items, speed, subtitles }) => ({
        items,
        speed,
        subtitles,
      }),
      merge: (saved, state) => ({ ...state, ...readVideos(saved) }),
    },
  ),
);
registerProfileStore(
  () => useVideos.setState(useVideos.getInitialState(), true),
  () => useVideos.persist.rehydrate(),
);
export const useWatched = (id: string) =>
  useVideos((state) => state.items[id]) ?? nothing;

/** Where to continue. The first and last moments start from the beginning. */
export const resumeAt = ({ time, done }: Watched, length: number) =>
  done || time < 2 || (length > 0 && time > length - 1.5) ? 0 : time;

/** The last entry that has started. Gives -1 before the first one. */
export const currentIndex = (list: readonly { from: number }[], time: number) =>
  list.filter(({ from }) => from <= time + 0.05).length - 1;

/** 75 becomes 1:15, and 3675 becomes 1:01:15. */
export function clock(seconds: number) {
  const all = Math.max(0, Math.floor(seconds + 1e-6));
  const two = (value: number) => String(value).padStart(2, "0");
  const hours = Math.floor(all / 3600);
  const minutes = Math.floor(all / 60) % 60;
  return hours
    ? `${hours}:${two(minutes)}:${two(all % 60)}`
    : `${minutes}:${two(all % 60)}`;
}
