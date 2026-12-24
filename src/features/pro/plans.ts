import { msg } from "../../i18n";
import type { Role } from "../learning/model";

/**
 * What each paid plan unlocks. Student is Plus at a lower price. Pro adds
 * the rest.
 */
export type PlanFeature =
  | "advancedPaths"
  | "codeLab"
  | "enginePlugin"
  | "starterProjects"
  | "unlimitedProjects"
  | "appearance"
  | "certificates";

const plus: readonly PlanFeature[] = [
  "advancedPaths",
  "codeLab",
  "enginePlugin",
];

export function hasFeature(role: Role, feature: PlanFeature) {
  if (role === "pro" || role === "admin") return true;
  return role === "plus" && plus.includes(feature);
}

export function planName(role: Role) {
  return role === "admin"
    ? "Admin"
    : role === "pro"
      ? "Pro"
      : role === "plus"
        ? "Plus"
        : role === "guest"
          ? "Guest"
          : "Free";
}

/** The plans page. Admins edit these in Admin → Plans & Pricing. The names are
 * new on purpose: older content still carries `monthly` and `yearly` in BHD. */
export type PlanSettings = {
  planCurrency: string;
  studentMonthly: number;
  plusMonthly: number;
  proMonthly: number;
  /** Percent taken off twelve monthly payments. */
  yearlyDiscount: number;
  planFree: string[];
  planStudent: string[];
  planPlus: string[];
  planPro: string[];
};
export const defaultPlans: PlanSettings = {
  planCurrency: "USD",
  studentMonthly: 1.99,
  plusMonthly: 3.99,
  proMonthly: 6.99,
  yearlyDiscount: 20,
  planFree: [
    msg("Beginner lessons, chapters and the glossary"),
    msg("AI Assistant. The desktop app can run it on your computer"),
    msg("Visual game editor with two projects and Web export"),
    msg("Free Resources and Engine Connect"),
    msg("Progress, quests and gem rewards"),
  ],
  planStudent: [
    msg("Everything in Plus, at a student price"),
    msg("For school, college and university students"),
  ],
  planPlus: [
    msg("Everything in Free"),
    msg("Advanced paths, such as Unreal Engine 5 and Publishing"),
    msg("Advanced Code Lab exercises"),
    msg("Unity and Unreal plugin with your steps inside the editor"),
  ],
  planPro: [
    msg("Everything in Plus"),
    msg("Unlimited game projects"),
    msg("Starter projects to download"),
    msg("Certificates and the gold Pro badge"),
    msg("Custom themes and more appearance settings"),
  ],
};

/** Replaces missing or broken values, so a bad edit cannot break the page. */
export function planSettings(saved: Record<string, unknown> = {}) {
  const amount = (key: keyof PlanSettings, most = 100_000) => {
    const value = saved[key];
    return typeof value === "number" && value >= 0 && value <= most
      ? value
      : (defaultPlans[key] as number);
  };
  const list = (key: keyof PlanSettings) => {
    const value = saved[key];
    return Array.isArray(value) &&
      value.length > 0 &&
      value.every((item) => typeof item === "string")
      ? (value as string[])
      : (defaultPlans[key] as string[]);
  };
  const currency = saved.planCurrency;
  return {
    planCurrency:
      typeof currency === "string" && /^[A-Z]{3}$/.test(currency)
        ? currency
        : defaultPlans.planCurrency,
    studentMonthly: amount("studentMonthly"),
    plusMonthly: amount("plusMonthly"),
    proMonthly: amount("proMonthly"),
    yearlyDiscount: amount("yearlyDiscount", 90),
    planFree: list("planFree"),
    planStudent: list("planStudent"),
    planPlus: list("planPlus"),
    planPro: list("planPro"),
  } satisfies PlanSettings;
}

const currencyFormat = (currency: string) =>
  new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
  });
/** "$6.99", or "BHD 2.640" where the currency has no short symbol. */
export const planPrice = (value: number, currency: string) =>
  currencyFormat(currency).format(value).replace(/\s/g, " ");

export function yearlyPrice(monthly: number, plans: PlanSettings) {
  const digits =
    currencyFormat(plans.planCurrency).resolvedOptions()
      .maximumFractionDigits ?? 2;
  const unit = 10 ** digits;
  return (
    Math.round(monthly * 12 * (1 - plans.yearlyDiscount / 100) * unit) / unit
  );
}

export type Plan = "free" | "student" | "plus" | "pro";
/** Student is a price, not a role, so accounts and databases do not change. */
export function memberPlan(
  role: Role,
  accountRole: Role,
  demo: string | null,
): Plan {
  if (role === "pro" || role === "admin") return "pro";
  if (role !== "plus") return "free";
  return demo === "student" && accountRole !== "plus" ? "student" : "plus";
}

/** Rows of the comparison. A row without a feature is in every plan. */
export const comparison: readonly (readonly [string, PlanFeature?])[] = [
  [msg("Beginner lessons, chapters and the glossary")],
  [msg("AI Assistant and Free Resources")],
  [msg("Advanced paths"), "advancedPaths"],
  [msg("Advanced Code Lab exercises"), "codeLab"],
  [msg("Unity and Unreal plugin"), "enginePlugin"],
  [msg("Starter projects to download"), "starterProjects"],
  [msg("Unlimited game projects"), "unlimitedProjects"],
  [msg("Custom themes"), "appearance"],
  [msg("Certificates"), "certificates"],
];
