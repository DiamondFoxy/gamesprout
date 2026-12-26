import { locale, tr } from "../../i18n";
import { invoke } from "@tauri-apps/api/core";
import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useLocation } from "react-router-dom";
import {
  applyPublicContent,
  checkPublicContent,
  usePublicContent,
} from "./public-content";
import type { Update } from "@tauri-apps/plugin-updater";
import { Button, Status } from "../../components/ui";
import { appConfig } from "../../app.config";
import { openExternal, platform } from "../pro/platform";
import { desktop } from "./window";
import { useUpdateNotice } from "../rewards/notifications";
import { updateHandleSlot } from "./update-handle";
import {
  androidRelease,
  androidReleaseApi,
  releaseMetadata,
  stableRelease,
  type ReleaseKind,
} from "./android-release";

export function isNewer(candidate?: string) {
  if (!candidate || !/^\d+\.\d+\.\d+$/.test(candidate)) return false;
  const expected = candidate.split(".").map(Number);
  const actual = appConfig.version.split(".").map(Number);
  const index = expected.findIndex(
    (value, position) => value !== actual[position],
  );
  return index >= 0 && expected[index] > actual[index];
}
export function UpdateBanner({
  minimum,
  android,
  compact = false,
}: {
  minimum?: string;
  android?: { version: string; url: string };
  compact?: boolean;
}) {
  const [update, setUpdate] = useState<Update | null>(null);
  const handles = useRef<ReturnType<typeof updateHandleSlot<Update>>>();
  handles.current ??= updateHandleSlot<Update>(setUpdate);
  const [message, setMessage] = useState("");
  const [installing, setInstalling] = useState(false);
  const [progress, setProgress] = useState<number>();
  const [installed, setInstalled] = useState(false);
  const [installFailed, setInstallFailed] = useState(false);
  const [content, setContent] = useState<number>();
  const [checkedAt, setCheckedAt] = useState<Date>();
  const [checkError, setCheckError] = useState(false);
  const [open, setOpen] = useState(false);
  const [checkCycle, setCheckCycle] = useState(0);
  const { search } = useLocation();
  const currentContent = usePublicContent((state) => state.version);
  const refresh = () => {
    setCheckedAt(undefined);
    setCheckError(false);
    void checkPublicContent()
      .then(setContent, () => setCheckError(true))
      .finally(() => setCheckedAt(new Date()));
  };
  useEffect(() => {
    if (!compact) return;
    refresh();
    const timer = window.setInterval(
      () => setCheckCycle((cycle) => cycle + 1),
      6 * 60 * 60 * 1000,
    );
    return () => window.clearInterval(timer);
  }, [compact, checkCycle]);
  useEffect(() => {
    if (compact && new URLSearchParams(search).get("updates") === "1") {
      setOpen(true);
      refresh();
    }
  }, [compact, search]);
  const [publishedAndroid, setPublishedAndroid] =
    useState<ReturnType<typeof androidRelease>>();
  const [verifiedDownload, setVerifiedDownload] = useState<{
    kind: ReleaseKind;
    version: string;
    notes?: string;
  }>();
  useEffect(() => {
    if (platform === "web" || platform === "ios") return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    void invoke<ReleaseKind | null>("release_download_kind")
      .then(async (kind) => {
        if (!kind || controller.signal.aborted) return;
        const metadata = await invoke("fetch_release_metadata")
          .then((value) => releaseMetadata(value, kind))
          .catch(() => undefined);
        if (controller.signal.aborted) return;
        if (metadata) {
          setVerifiedDownload(
            isNewer(metadata.version) ? { kind, ...metadata } : undefined,
          );
          return;
        }
        // Not every release has an RPM, so only the checked list counts.
        if (kind === "rpm") return;
        const response = await fetch(androidReleaseApi, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data: unknown = await response.json();
        const androidAsset = kind === "apk" ? androidRelease(data) : undefined;
        const version =
          kind === "apk" ? androidAsset?.version : stableRelease(data)?.version;
        if (controller.signal.aborted) return;
        setPublishedAndroid(androidAsset);
        if (version && isNewer(version)) setVerifiedDownload({ kind, version });
      })
      .catch(() => undefined)
      .finally(() => window.clearTimeout(timeout));
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [checkCycle]);
  useEffect(() => {
    if (!desktop) return;
    let disposed = false;
    void (async () => {
      if (!(await invoke<boolean>("updater_configured"))) return;
      const { check } = await import("@tauri-apps/plugin-updater");
      const available = await check({ timeout: 10000 });
      if (disposed) await available?.close();
      else handles.current?.offer(available);
    })().catch(() => undefined);
    return () => {
      disposed = true;
    };
  }, [checkCycle]);
  useEffect(() => () => handles.current?.dispose(), []);
  const required = isNewer(minimum);
  const androidUpdate =
    platform === "android"
      ? [publishedAndroid, android].find(
          (candidate) =>
            candidate &&
            isNewer(candidate.version) &&
            candidate.url.startsWith("https:"),
        )
      : undefined;
  const available =
    update?.version ??
    verifiedDownload?.version ??
    androidUpdate?.version ??
    (required ? minimum : undefined);
  useEffect(() => {
    if (available && isNewer(available))
      useUpdateNotice.setState({ version: available });
  }, [available]);
  const controls = available ? (
    <Status>
      {required ? tr("Update required") : tr("Update available")} ·{" "}
      {update?.version ??
        verifiedDownload?.version ??
        androidUpdate?.version ??
        minimum}{" "}
      {update && (
        <Button
          disabled={installing}
          onClick={() => {
            setInstalling(true);
            setInstallFailed(false);
            setProgress(undefined);
            handles.current?.lock();
            let total = 0;
            let received = 0;
            void update
              .downloadAndInstall((event) => {
                if (event.event === "Started")
                  total = event.data.contentLength ?? 0;
                if (event.event === "Progress")
                  received += event.data.chunkLength;
                if (total)
                  setProgress(
                    Math.min(100, Math.floor((received * 100) / total)),
                  );
              })
              .then(
                () => {
                  setInstalled(true);
                  setMessage(tr("Update installed. Restart the app."));
                  void invoke("restart_after_update").catch(() => undefined);
                },
                (error) => {
                  handles.current?.unlock();
                  setMessage(String(error));
                  setInstallFailed(true);
                  setInstalling(false);
                },
              );
          }}
        >
          {compact && installFailed ? tr("Retry") : tr("Install")}
        </Button>
      )}
      {verifiedDownload && (
        <Button
          disabled={installing}
          onClick={() => {
            setInstalling(true);
            setMessage(tr("Downloading and verifying the checksum…"));
            void invoke<string>("download_verified_release", {
              version: verifiedDownload.version,
            })
              .then((path) =>
                setMessage(tr("Verified installer saved at {path}", { path })),
              )
              .catch((error: unknown) => setMessage(String(error)))
              .finally(() => setInstalling(false));
          }}
        >
          {verifiedDownload.kind === "apk"
            ? tr("Download verified APK")
            : verifiedDownload.kind === "rpm"
              ? tr("Download verified RPM package")
              : tr("Download verified Debian package")}
        </Button>
      )}
      {androidUpdate && !verifiedDownload && (
        <Button
          onClick={() =>
            void openExternal(androidUpdate.url).catch((error) =>
              setMessage(error.message),
            )
          }
        >
          {tr("Download APK")}
        </Button>
      )}
      {message && <span>{message}</span>}
    </Status>
  ) : null;
  if (!compact) return controls;
  const label = installed
    ? tr("Restart to update")
    : installFailed
      ? tr("Update failed — Retry")
      : installing
        ? tr("Downloading") + (progress === undefined ? "…" : ` ${progress}%`)
        : available
          ? tr("Update available: v{version}", { version: available })
          : content && content > currentContent
            ? tr("Content update available: {content}", { content })
            : checkedAt && !checkError
              ? tr("Up to date · v{version}", { version: appConfig.version })
              : tr("Update");
  return (
    <div className="update-control">
      <Button
        variant="quiet"
        aria-label={tr("Update")}
        title={label}
        aria-expanded={open}
        onClick={() => {
          if (!open && !installing) setCheckCycle((cycle) => cycle + 1);
          setOpen(!open);
        }}
      >
        {installing && progress !== undefined && !installed ? (
          <span
            className="update-progress"
            style={{
              background: `conic-gradient(var(--primary, #6c5ce7) ${progress}%, #33334a 0)`,
            }}
          >
            {progress}%
          </span>
        ) : (
          <RefreshCw size={16} />
        )}
        {(available || (content && content > currentContent)) && (
          <span className="update-dot" aria-hidden />
        )}
      </Button>
      {open && (
        <section className="card stack update-panel" aria-label={tr("Updates")}>
          <strong>{tr("Updates")}</strong>
          <p>
            {tr("Current version v{version} · Latest version v{latest}", {
              version: appConfig.version,
              latest: available ?? appConfig.version,
            })}
          </p>
          <Button
            disabled={installing}
            onClick={() => setCheckCycle((cycle) => cycle + 1)}
          >
            {tr("Check again")}
          </Button>
          {controls}
          {update?.body && <p>{update.body}</p>}
          {!update?.body && verifiedDownload?.notes && (
            <p>{verifiedDownload.notes}</p>
          )}
          {content && content > currentContent ? (
            <Button
              onClick={() => {
                setMessage(tr("Downloading"));
                void applyPublicContent().then(
                  () => setMessage(tr("Content updated.")),
                  (error: unknown) => setMessage(String(error)),
                );
              }}
            >
              {tr("Update content to version {content}", { content })}
            </Button>
          ) : null}
          {!available && !(content && content > currentContent) && (
            <p>
              {!checkedAt
                ? tr("Checking…")
                : checkError
                  ? tr("Content update check unavailable.")
                  : tr("You're up to date")}
            </p>
          )}
          {checkedAt && (
            <small>
              {tr("Last checked {time}", {
                time: checkedAt.toLocaleTimeString(locale()),
              })}
            </small>
          )}
          {!available && message && <p role="status">{message}</p>}
        </section>
      )}
    </div>
  );
}
