import type { Page } from "@playwright/test";

/** Starts as a learner who has unlocked this course with gems, as a guest or signed in. */
export async function ownCourse(page: Page, course: string) {
  await page.addInitScript((item) => {
    if (localStorage.getItem("test-owned")) return;
    localStorage.setItem("test-owned", item);
    const saved = JSON.stringify({
      state: {
        state: {
          xp: 0,
          gems: 0,
          streak: 0,
          last_checkin: null,
          trial_at: null,
          inventory: { [item]: 1 },
          claims: [],
        },
      },
      version: 0,
    });
    const profile = JSON.parse(localStorage.getItem("test-profile") ?? "{}");
    localStorage.setItem(
      "test-profile",
      JSON.stringify({ ...profile, "guest-rewards": saved }),
    );
    localStorage.setItem("guest-rewards", saved);
  }, "course-" + course);
}
