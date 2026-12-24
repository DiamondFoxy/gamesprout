import { describe, expect, it } from "vitest";
import { canRead } from "../learning/model";
import { menuNames } from "../settings/themes";
import {
  defaultPlans,
  hasFeature,
  memberPlan,
  planName,
  planPrice,
  planSettings,
  yearlyPrice,
} from "./plans";

describe("plans", () => {
  it("gives Plus advanced paths, Code Lab and the engine plugin only", () => {
    expect(canRead("plus", true)).toBe(true);
    expect(hasFeature("plus", "advancedPaths")).toBe(true);
    expect(hasFeature("plus", "codeLab")).toBe(true);
    expect(hasFeature("plus", "enginePlugin")).toBe(true);
    expect(hasFeature("plus", "starterProjects")).toBe(false);
    expect(hasFeature("plus", "unlimitedProjects")).toBe(false);
    expect(hasFeature("plus", "appearance")).toBe(false);
    expect(hasFeature("plus", "certificates")).toBe(false);
  });
  it("keeps everything for Pro and admins and nothing for free", () => {
    for (const feature of ["starterProjects", "enginePlugin"] as const) {
      expect(hasFeature("pro", feature)).toBe(true);
      expect(hasFeature("admin", feature)).toBe(true);
      expect(hasFeature("free", feature)).toBe(false);
      expect(hasFeature("guest", feature)).toBe(false);
    }
    expect(canRead("free", true)).toBe(false);
    expect(planName("plus")).toBe("Plus");
  });
  it("shows Student only when the demo plan is what opened Plus", () => {
    expect(memberPlan("plus", "guest", "student")).toBe("student");
    expect(memberPlan("plus", "plus", "student")).toBe("plus");
    expect(memberPlan("plus", "guest", "plus")).toBe("plus");
    expect(memberPlan("admin", "admin", "student")).toBe("pro");
    expect(memberPlan("free", "free", null)).toBe("free");
  });
});

describe("prices", () => {
  it("ignores the old prices that older content still carries", () => {
    const old = { monthly: 7.5, yearly: 55.8, weekly: 1, currency: "BHD" };
    expect(planSettings(old)).toEqual(defaultPlans);
  });
  it("uses an admin's prices and replaces broken values", () => {
    const plans = planSettings({
      planCurrency: "BHD",
      proMonthly: 2.64,
      plusMonthly: -1,
      studentMonthly: "free",
      yearlyDiscount: 95,
      planPro: [],
      planFree: ["Lessons"],
    });
    expect(plans.proMonthly).toBe(2.64);
    expect(plans.plusMonthly).toBe(defaultPlans.plusMonthly);
    expect(plans.studentMonthly).toBe(defaultPlans.studentMonthly);
    expect(plans.yearlyDiscount).toBe(20);
    expect(plans.planPro).toEqual(defaultPlans.planPro);
    expect(plans.planFree).toEqual(["Lessons"]);
    expect(planPrice(plans.proMonthly, plans.planCurrency)).toBe("BHD 2.640");
  });
  it("works out yearly prices", () => {
    expect(planPrice(6.99, "USD")).toBe("$6.99");
    expect(yearlyPrice(6.99, defaultPlans)).toBe(67.1);
    expect(yearlyPrice(3.99, defaultPlans)).toBe(38.3);
    expect(yearlyPrice(1.99, defaultPlans)).toBe(19.1);
  });
});

it("keeps menu choices saved under the old name", () => {
  expect(menuNames(["Home", "Creator Tier"])).toEqual(["Home", "Plans"]);
});
