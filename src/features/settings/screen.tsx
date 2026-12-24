import { isLanguage, languages, msg, tr } from "../../i18n";
import { Diagnostics, HelpLink } from "../help/screen";
import { hasFeature } from "../pro/plans";
import { replayGuide } from "../help/first-guide";
import { AppearanceControls } from "./appearance";
import { useAppSettings, localSettings } from "../account/settings-data";
import { auth, localAvailable } from "../account/provider";
import { ProgressFile } from "../account/progress-file";
import { PasswordForm, Profile } from "../account/profile";
import { ConnectionStatus } from "../account/connection";
import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import { Button, Card, Heading, Status } from "../../components/ui";
import { usePreferences } from "../../lib/preferences";
import { appConfig } from "../../app.config";
import { signInPath, useSession } from "../account/session";
import type { Role } from "../learning/model";
import { openExternal, platform } from "../pro/platform";
import { applyWindow, currentSize, desktop, type Mode } from "./window";
import { SignInDiagnostics } from "./sign-in-diagnostics";
import { NotificationSettings } from "../rewards/notifications";
const githubReleases =
  "https://github.com/DiamondFoxy/gamesprout-releases/releases/latest";
const tabs = [
  msg("Display"),
  msg("Appearance"),
  msg("General"),
  msg("Account"),
  msg("Notifications"),
  msg("About"),
] as const;
export function SettingsScreen({ role }: { role: Role }) {
  const [params, setParams] = useSearchParams();
  const tab = tabs.find((t) => t === params.get("tab")) ?? "Display";
  return (
    <>
      <Heading
        title={tr("Settings")}
        subtitle={tr(
          "Customize your display, appearance, general preferences, and account.",
        )}
      />
      <nav className="bar settings-tabs" aria-label={tr("Settings tabs")}>
        {tabs.map((t) => (
          <Button
            className="chip"
            key={t}
            aria-pressed={tab === t}
            onClick={() => setParams({ tab: t })}
          >
            {tr(t)}
          </Button>
        ))}
      </nav>
      <div className="settings-panel">
        {tab === "Display" ? (
          <Display />
        ) : tab === "Appearance" ? (
          <Appearance role={role} />
        ) : tab === "General" ? (
          <General />
        ) : tab === "Account" ? (
          <Account />
        ) : tab === "Notifications" ? (
          <NotificationSettings />
        ) : (
          <>
            <About />
            <HelpLink article="appearance" />
            <Diagnostics />
            <ConnectionStatus />
          </>
        )}
      </div>
    </>
  );
}
function Display() {
  const { preferences, set } = usePreferences();
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  const [initial, setInitial] = useState(size);
  const [mode, setMode] = useState<Mode>("Windowed");
  const [scale, setScale] = useState(preferences.scale);
  const [status, setStatus] = useState("");
  const [error, setError] = useState(false);
  useEffect(() => {
    void currentSize().then(
      (current) => {
        setSize(current);
        setInitial(current);
      },
      () => undefined,
    );
  }, []);
  const sizes = [
    initial.width + "×" + initial.height,
    "1280×720",
    "1600×900",
    "1920×1080",
    "2560×1440",
  ];
  const [preset, setPreset] = useState("fit");
  async function apply(nextMode = mode, nextSize = size, nextScale = scale) {
    setError(false);
    setStatus("");
    try {
      await applyWindow(nextMode, nextSize.width, nextSize.height);
      set({ scale: nextScale });
      setStatus(tr("Display settings applied."));
    } catch (error) {
      setError(true);
      setStatus(error instanceof Error ? error.message : String(error));
    }
  }
  return (
    <Card className="stack">
      <h2>{tr("Display & Window Mode")}</h2>
      {
        <>
          <label className="field">
            {tr("Resolution Preset")}
            <select
              value={preset}
              onChange={(e) => {
                setPreset(e.target.value);
                if (e.target.value === "fit") {
                  setSize(initial);
                  return;
                }
                if (e.target.value === "custom") return;
                const [width, height] = e.target.value.split("×").map(Number);
                setSize({ width, height });
              }}
            >
              <option value="fit">{tr("Fit to window")}</option>
              {[...new Set(sizes.slice(1))].map((value) => (
                <option key={value} value={value}>
                  {value}
                  {value === sizes[0] ? " " + tr("· Current window") : ""}
                </option>
              ))}
              <option value="custom">{tr("Custom size")}</option>
            </select>
          </label>
          <div className="split">
            <label className="field small">
              {tr("Custom width (px)")}
              <input
                type="number"
                min={420}
                value={size.width || ""}
                onChange={(e) => {
                  setPreset("custom");
                  setSize({ ...size, width: Number(e.target.value) });
                }}
              />
            </label>
            <label className="field small">
              {tr("Custom height (px)")}
              <input
                type="number"
                min={420}
                value={size.height || ""}
                onChange={(e) => {
                  setPreset("custom");
                  setSize({ ...size, height: Number(e.target.value) });
                }}
              />
            </label>
          </div>
          <label className="field">
            {tr("Window Mode")}
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as Mode)}
            >
              <option value="Windowed">{tr("Windowed")}</option>
              <option value="Fullscreen">{tr("Fullscreen")}</option>
              <option value="Borderless">{tr("Borderless")}</option>
            </select>
          </label>
        </>
      }
      <label className="field">
        <span className="display-scale-label">
          <strong>{tr("UI Scale: {scale}%", { scale })}</strong>{" "}
          <small className="muted">80% – 150%</small>
        </span>
        <input
          type="range"
          min={80}
          max={150}
          value={scale}
          onChange={(e) => setScale(Number(e.target.value))}
        />
      </label>
      <div className="actions">
        <Button variant="primary" onClick={() => void apply()}>
          {tr("Apply Changes")}
        </Button>
        <Button
          onClick={() => {
            setMode("Windowed");
            setPreset("fit");
            setSize(initial);
            setScale(100);
            void apply("Windowed", initial, 100);
          }}
        >
          {tr("Revert to Defaults")}
        </Button>
      </div>
      {status && <Status error={error}>{status}</Status>}
    </Card>
  );
}
function Appearance({ role }: { role: Role }) {
  const theme =
    useAppSettings().data.app.defaultTheme ?? localSettings.app.defaultTheme;
  return (
    <AppearanceControls
      pro={hasFeature(role, "appearance")}
      admin={role === "admin"}
      defaultTheme={theme}
    />
  );
}
function General() {
  const { preferences, set } = usePreferences();
  const [status, setStatus] = useState("");
  const [error, setError] = useState(false);
  const [startup, setStartup] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (desktop)
      void import("@tauri-apps/plugin-autostart")
        .then((plugin) => plugin.isEnabled())
        .then(setStartup, () => undefined);
  }, []);
  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError(false);
    try {
      await task();
    } catch (error) {
      setError(true);
      setStatus(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card className="stack">
      <h2>{tr("General")}</h2>
      <Button onClick={replayGuide}>{tr("Replay the guide")}</Button>
      <label className="field">
        {tr("Language")}
        <select
          value={preferences.language}
          onChange={(e) => set({ language: e.target.value })}
        >
          {Object.entries(languages).map(([code, { name }]) => (
            <option key={code} value={code} lang={code}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {isLanguage(preferences.language) &&
        !languages[preferences.language].reviewed && (
          <p className="small">
            {tr(
              "Arabic is new. A fluent speaker has not checked it yet, and lessons are still in English.",
            )}
          </p>
        )}
      {desktop && (
        <>
          <label className="bar">
            <input
              type="checkbox"
              disabled={busy}
              checked={startup}
              onChange={(e) => {
                const enabled = e.target.checked;
                void run(async () => {
                  const plugin = await import("@tauri-apps/plugin-autostart");
                  await (enabled ? plugin.enable() : plugin.disable());
                  setStartup(enabled);
                  setStatus(tr("Startup preference saved."));
                });
              }}
            />{" "}
            {tr("Launch on startup")}
          </label>
          <Button
            disabled={busy}
            onClick={() =>
              void run(async () => {
                if (!(await invoke<boolean>("updater_configured"))) {
                  setStatus(
                    tr(
                      "This build needs a one-time reinstall from GitHub Releases to enable automatic updates.",
                    ),
                  );
                  return;
                }
                const { check } = await import("@tauri-apps/plugin-updater");
                const update = await check({ timeout: 15000 });
                if (!update) {
                  setStatus(tr("You have the latest version."));
                  return;
                }
                try {
                  if (
                    window.confirm(
                      tr("Install update {version}?", {
                        version: update.version,
                      }),
                    )
                  ) {
                    let received = 0;
                    let total: number | undefined;
                    setStatus(tr("Downloading the signed update…"));
                    await update.downloadAndInstall((event) => {
                      if (event.event === "Started")
                        total = event.data.contentLength;
                      if (event.event === "Progress") {
                        received += event.data.chunkLength;
                        if (total)
                          setStatus(
                            tr("Downloading update: {percent}%", {
                              percent: Math.min(
                                100,
                                Math.floor((received / total) * 100),
                              ),
                            }),
                          );
                      }
                      if (event.event === "Finished")
                        setStatus(tr("Verifying and installing the update…"));
                    });
                    setStatus(
                      tr("Update installed. Restart the app to apply it."),
                    );
                  }
                } finally {
                  await update.close().catch(() => undefined);
                }
              })
            }
          >
            {tr("Check for updates")}
          </Button>
          <Button onClick={() => void run(() => openExternal(githubReleases))}>
            {tr("Open GitHub Releases")}
          </Button>
        </>
      )}
      {status && <Status error={error}>{status}</Status>}
    </Card>
  );
}
const linkable = [
  ["google", "Google"],
  ["github", "GitHub"],
] as const;
function LinkedAccounts({ email }: { email: string }) {
  const [providers, setProviders] = useState<string[]>();
  const [status, setStatus] = useState("");
  useEffect(() => {
    let active = true;
    void auth
      .linkedAccounts()
      .then((list) => active && setProviders(list))
      .catch(() => active && setProviders([]));
    return () => {
      active = false;
    };
  }, []);
  return (
    <Card className="stack">
      <h2>{tr("Linked accounts")}</h2>
      <ul className="linked-accounts">
        {linkable.map(([id, label]) => {
          const linked = providers?.includes(id);
          return (
            <li key={id}>
              <span>
                <strong>{label}</strong>{" "}
                <span className="muted small">
                  {providers === undefined
                    ? tr("Checking…")
                    : linked
                      ? tr("Linked")
                      : tr("Not linked")}
                </span>
              </span>
              {!linked && (
                <Button
                  disabled={!localAvailable || providers === undefined}
                  onClick={() =>
                    void import("../account/social-flow")
                      .then(({ startSocial }) =>
                        startSocial(id, {
                          remember: true,
                          admin: false,
                          link: true,
                          destination: "/settings?tab=Account",
                        }),
                      )
                      .catch((error) => setStatus(error.message))
                  }
                >
                  {tr("Link {label}", { label })}
                </Button>
              )}
            </li>
          );
        })}
        <li>
          <span>
            <strong>{tr("Email")}</strong>{" "}
            <span className="muted small">
              {tr("{email} · Linked", { email })}
            </span>
          </span>
        </li>
      </ul>
      {!localAvailable && (
        <p className="muted small">
          {tr("Link Google or GitHub from the installed app.")}
        </p>
      )}
      {status && <Status error>{status}</Status>}
    </Card>
  );
}
function Account() {
  const navigate = useNavigate();
  const page = useLocation();
  const route = page.pathname + page.search + page.hash;
  const user = useSession((state) => state.user);
  const [status, setStatus] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [current, setCurrent] = useState("");
  const [confirm, setConfirm] = useState("");
  if (!user)
    return (
      <Card className="stack">
        <h2>{tr("Account")}</h2>
        <p>
          {tr(
            "Use a local account to keep your progress separate on this device.",
          )}
        </p>
        <Link className="button primary" to={signInPath(route)}>
          {tr("Sign in")}
        </Link>
      </Card>
    );
  return (
    <div className="stack account-settings">
      <Profile embedded />
      <LinkedAccounts email={user.email} />
      <PasswordForm />
      <Card className="stack danger-zone">
        <h2>{tr("Sign out and delete")}</h2>
        <div className="actions">
          <Button
            onClick={() =>
              void auth.signOut().catch((error) => setStatus(error.message))
            }
          >
            {tr("Sign out")}
          </Button>
          <Button
            onClick={() =>
              void auth.signOutAll().catch((error) => setStatus(error.message))
            }
          >
            {tr("Sign out of all devices")}
          </Button>
          <Button onClick={() => navigate(signInPath(route, true))}>
            {tr("Switch account")}
          </Button>
          <Button
            variant="quiet"
            aria-expanded={deleting}
            onClick={() => setDeleting((open) => !open)}
          >
            {tr("Delete account")}
          </Button>
        </div>
        {deleting && (
          <form
            className="stack"
            onSubmit={(event) => {
              event.preventDefault();
              void auth
                .deleteAccount(current, confirm)
                .then(() => navigate("/"))
                .catch((error) => setStatus(error.message));
            }}
          >
            <p>
              {tr(
                "This permanently removes {email} and its progress from this device. It cannot be undone.",
                { email: user.email },
              )}
            </p>
            <label className="field">
              {tr("Current password")}
              <input
                type="password"
                autoComplete="current-password"
                value={current}
                onChange={(event) => setCurrent(event.target.value)}
              />
            </label>
            <label className="field">
              {tr("Type your email to confirm")}
              <input
                required
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
              />
            </label>
            <Button
              variant="primary"
              disabled={confirm !== user.email}
              className="danger"
            >
              {tr("Delete my account")}
            </Button>
          </form>
        )}
        {status && <Status error>{status}</Status>}
      </Card>
      <Card className="stack">
        <ProgressFile owner={user.id} />
      </Card>
    </div>
  );
}
function About() {
  return (
    <div className="stack">
      <Card>
        <h2>{tr("About")}</h2>
        <p>
          {tr("Version {version} · {platform}", {
            version: appConfig.version,
            platform,
          })}
        </p>
        <p>
          {tr(
            "Designed for Windows 10 and 11, Linux, Android, iOS, and modern web browsers.",
          )}
        </p>
      </Card>
      <SignInDiagnostics />
    </div>
  );
}
