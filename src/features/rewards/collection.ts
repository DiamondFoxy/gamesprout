import { msg, tr } from "../../i18n";
import type { ShopItem } from "./model";

/** What a reward item can be earned by, besides buying it with gems. */
export type EarnBy = "level" | "streak" | "tasks" | "courses" | "terms";
export interface Earn {
  by: EarnBy;
  at: number;
}
export interface Stats {
  level: number;
  streak: number;
  tasks: number;
  courses: number;
  terms: number;
}
export const emptyStats: Stats = {
  level: 1,
  streak: 0,
  tasks: 0,
  courses: 0,
  terms: 0,
};

export function earnLabel(earn: Earn) {
  const n = earn.at;
  switch (earn.by) {
    case "level":
      return tr("Reach level {n}", { n });
    case "streak":
      return tr("Keep a {n}-day check-in streak", { n });
    case "tasks":
      return n === 1
        ? tr("Pass 1 tutorial task")
        : tr("Pass {n} tutorial tasks", { n });
    case "courses":
      return n === 1 ? tr("Finish a course") : tr("Finish {n} courses", { n });
    case "terms":
      return n === 1
        ? tr("Learn 1 glossary term")
        : tr("Learn {n} glossary terms", { n });
  }
}

export const isEarned = (item: ShopItem, stats: Stats) =>
  Boolean(item.earn && stats[item.earn.by] >= item.earn.at);

/** Items with no price can only be earned. */
export const isBuyable = (item: ShopItem) => item.price > 0;

export function earnProgress(item: ShopItem, stats: Stats) {
  if (!item.earn) return undefined;
  const value = Math.min(stats[item.earn.by], item.earn.at);
  return { value, target: item.earn.at, percent: (100 * value) / item.earn.at };
}

/** Items that are newly earned and not yet in the inventory. */
export function newlyEarned(
  shop: ShopItem[],
  inventory: Record<string, number>,
  stats: Stats,
) {
  return shop.filter(
    (item) => !(inventory[item.id] > 0) && isEarned(item, stats),
  );
}

/** Inventory plus everything the learner has earned. */
export function ownedItems(
  shop: ShopItem[],
  inventory: Record<string, number>,
  stats: Stats,
) {
  const owned = { ...inventory };
  for (const item of newlyEarned(shop, inventory, stats)) owned[item.id] = 1;
  return owned;
}

/** The shop item that unlocks a gem-only course. */
export const courseItemId = (path: string) => "course-" + path;
/** Gem courses stay locked on every plan until bought; admins can always open them. */
export function courseLocked(
  path: { id: string; reward?: boolean } | undefined,
  owned: Record<string, number>,
  role: string,
) {
  return Boolean(
    path?.reward && role !== "admin" && !(owned[courseItemId(path.id)] > 0),
  );
}
export type CourseBadge = {
  id: string;
  title: string;
  done: boolean;
  finished: number;
  total: number;
  color: string;
};
const badgeColors = [
  "#fdcb6e",
  "#00cec9",
  "#a29bfe",
  "#ff7675",
  "#55efc4",
  "#74b9ff",
  "#fd79a8",
  "#e17055",
];
/** One badge per course; finishing every lesson earns it. */
export function courseBadges(
  paths: { id: string; title: string; lessons: { id: string }[] }[],
  finished: (lesson: string) => boolean,
): CourseBadge[] {
  return paths.map((path, index) => {
    const count = path.lessons.filter((lesson) => finished(lesson.id)).length;
    return {
      id: path.id,
      title: path.title,
      done: path.lessons.length > 0 && count === path.lessons.length,
      finished: count,
      total: path.lessons.length,
      color: badgeColors[index % badgeColors.length],
    };
  });
}

export const kindLabels = {
  course: msg("Gem Course"),
  theme: msg("Theme"),
  icon: msg("Profile Icon"),
  frame: msg("Avatar Frame"),
  banner: msg("Profile Banner"),
  asset: msg("Studio Pack"),
  lesson: msg("Bonus Lesson"),
  badge: msg("Badge"),
  freeze: msg("Streak Freeze"),
  trial: msg("Pro Trial"),
} as const;
export const shopSections = [
  ["course", msg("Gem courses")],
  ["theme", msg("Themes")],
  ["icon", msg("Profile icons")],
  ["frame", msg("Avatar frames")],
  ["banner", msg("Profile banners")],
  ["asset", msg("Create studio packs")],
  ["lesson", msg("Bonus lessons")],
  ["badge", msg("Badges")],
  ["freeze", msg("Streak protection")],
  ["trial", msg("Trials")],
] as const;
