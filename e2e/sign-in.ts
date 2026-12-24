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
          if (action === "linkedAccounts") return { providers: [] };
          return null;
        },
      },
    });
  }, role);
}
