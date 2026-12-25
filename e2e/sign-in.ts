import type { Page } from "@playwright/test";

export type Role = "guest" | "free" | "pro" | "admin";

/**
 * Signs in through a stand-in for the desktop account service. A guest sees the
 * forms of the installed app: every password is wrong, and new accounts work.
 */
export async function signInAs(page: Page, role: Role) {
  await page.addInitScript((role) => {
    const user = {
      id: "22222222-2222-4222-8222-222222222222",
      name: "Picture Tester",
      email: "picture-tester",
      role,
      avatar: "",
      username: "picture_tester",
      must_change: false,
      admin_mode: role === "admin",
    };
    const callbacks = new Map<number, (value: unknown) => void>();
    let next = 1;
    Object.assign(window, {
      isTauri: true,
      __TAURI_INTERNALS__: {
        metadata: {
          currentWindow: { label: "main" },
          currentWebview: { windowLabel: "main", label: "main" },
        },
        transformCallback(callback: (value: unknown) => void) {
          const id = next++;
          callbacks.set(id, callback);
          return id;
        },
        unregisterCallback(id: number) {
          callbacks.delete(id);
        },
        convertFileSrc: (path: string) => path,
        async invoke(command: string, args: Record<string, unknown> = {}) {
          // Saved progress survives a reload, as it does in the desktop app.
          const saved = JSON.parse(
            localStorage.getItem("test-profile") ?? "{}",
          ) as Record<string, string | null>;
          if (command === "local_profile_snapshot") return saved;
          if (command === "local_state_batch") {
            Object.assign(saved, args.values);
            localStorage.setItem("test-profile", JSON.stringify(saved));
            return null;
          }
          if (command === "local_content" && args.action === "editor")
            return { content: {}, draft: false, revision: 1, history: [] };
          if (command === "local_support" && args.action === "all")
            return [
              {
                id: "GDQ-TEST",
                at: 1766600000,
                status: "Saved locally",
                payload: {
                  name: "Sample Learner",
                  email: "learner@example.com",
                  topic: "Saving progress",
                  message: "My lesson was not saved.",
                  diagnostics: "App version: 0.9.12",
                },
                answer: "",
              },
            ];
          if (command === "local_support") return null;
          if (command !== "local_account") return null;
          const action = String(args.action);
          if (role === "guest") {
            if (action === "signin") throw "Wrong username or credentials.";
            if (action === "signup")
              return { user, recoveryCode: "TEST-CODE-1234" };
            if (action === "bootstrap")
              return { user: null, needsAdmin: false };
            if (action === "accounts") return [];
            if (action === "adminEnrollmentStatus") return { enabled: true };
          }
          if (action === "bootstrap") return { user, needsAdmin: false };
          if (action === "session") return user;
          if (action === "accounts") return [user];
          if (role === "admin") {
            const people = [
              { ...user, progress: 3, last_login: 1766600000, locked: false },
              {
                ...user,
                id: "second",
                name: "Sample Learner",
                email: "learner@example.com",
                role: "free",
                progress: 12,
                last_login: 0,
                locked: true,
              },
            ];
            if (action === "adminUsers") return people;
            if (action === "adminRole")
              throw "Another admin must change your role.";
            if (action === "adminEnrollmentStatus") return { enabled: false };
            if (action === "adminAudit")
              return [
                ["Created user", "learner@example.com"],
                ["Reset password", "learner@example.com"],
                ["publish", "Content workspace"],
              ].map(([what, subject], id) => ({
                id,
                actor: user.email,
                action: what,
                subject,
                at: 1766600000,
              }));
            if (action === "adminReset")
              return { temporary: "TEMP-1234", recoveryCode: "TEST-CODE-1234" };
            if (action === "adminStats")
              return {
                users: 2,
                pro: 1,
                today: 4,
                gems: 1250,
                days: { "2026-12-24": 3, "2026-12-25": 4 },
                lessons: { "unity-2d-starter-path-1": 5 },
              };
          }
          if (action === "linkedAccounts") return { providers: [] };
          return null;
        },
      },
    });
  }, role);
}
