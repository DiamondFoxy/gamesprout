import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  Button,
  Card,
  Heading,
  inEnglish,
  Locked,
  Status,
} from "../../components/ui";
import { locale, msg, tr } from "../../i18n";
import type { Role } from "../learning/model";
import { hasFeature } from "../pro/plans";
import {
  connectedClient,
  pluginEngines,
  useBridgeClients,
  type PluginEngine,
} from "./bridge";
import { downloadBlob } from "../pro/downloads";
import { CreativeSoftware } from "./software-list";
import { openExternal, platform } from "../pro/platform";

export type Engine = "unity" | "unreal" | "godot";
export type Editor = { engine: Engine; path: string; version: string };
type Project = { engine: Engine; path: string; opened: string };
const engines = {
  unity: "Unity Editor",
  unreal: "Unreal Engine 5",
  godot: "Godot 4",
} as const;
const pluginInfo: Record<
  PluginEngine,
  { folder: string; pick: string; open: string; note?: string }
> = {
  unity: {
    folder: "Assets/GameDevLearningHelper",
    pick: msg(
      "Choose your Unity project folder (the one with Assets and ProjectSettings)",
    ),
    open: msg(
      "Open the project in Unity. The GameSprout window opens by itself; you can also use Window → GameSprout.",
    ),
  },
  unreal: {
    folder: "Plugins/GameDevLearningHelper",
    pick: msg(
      "Choose your Unreal project folder (the one with the .uproject file)",
    ),
    open: msg(
      "Open the project in Unreal and choose Yes when it asks to build the plugin. Then use Window → GameSprout.",
    ),
    note: msg(
      "Unreal builds the plugin the first time you open the project. This needs Visual Studio 2022 with the “Game development with C++” workload.",
    ),
  },
};
/** Messages from the desktop app that contain a file name or a reason. */
function engineError(text: string) {
  const start = /^Could not start the editor: ([\s\S]*)$/.exec(text);
  if (start)
    return tr("Could not start the editor: {reason}", { reason: start[1] });
  const choose = /^Choose an installed (.+) executable\.$/.exec(text);
  if (choose)
    return tr("Choose an installed {name} executable.", { name: choose[1] });
  return tr(text);
}
export const useEngines = create<{
  saved: Partial<Record<Engine, Editor>>;
  recent: Project[];
  plugins: Partial<Record<PluginEngine, string>>;
  save: (editor: Editor) => void;
  opened: (engine: Engine, path: string) => void;
  installed: (engine: PluginEngine, project: string) => void;
}>()(
  persist(
    (set) => ({
      saved: {},
      recent: [],
      plugins: {},
      installed: (engine, project) =>
        set(({ plugins }) => ({ plugins: { ...plugins, [engine]: project } })),
      save: (editor) =>
        set(({ saved }) => ({ saved: { ...saved, [editor.engine]: editor } })),
      opened: (engine, path) =>
        set(({ recent }) => ({
          recent: [
            { engine, path, opened: new Date().toISOString() },
            ...recent.filter((project) => project.path !== path),
          ].slice(0, 8),
        })),
    }),
    { name: "engine-connect" },
  ),
);
export function EngineConnect({ role }: { role: Role }) {
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [projectChoice, setProjectChoice] = useState<Project | null>(null);
  const { saved, recent, plugins, save, opened, installed } = useEngines();
  const [confirm, setConfirm] = useState<PluginEngine | null>(null);
  const clients = useBridgeClients((state) => state.clients);
  const desktop = platform === "desktop";
  const pro = hasFeature(role, "starterProjects");
  const pluginAllowed = hasFeature(role, "enginePlugin");
  const detected = useQuery({
    queryKey: ["engine-detection", saved],
    enabled: desktop,
    queryFn: async () => {
      const installed = await invoke<Editor[]>("detect_engines");
      const manual = await Promise.all(
        Object.values(saved).map((editor) =>
          invoke<Editor>("validate_engine", {
            engine: editor.engine,
            path: editor.path,
          }).catch(() => null),
        ),
      );
      return [
        ...manual.filter((editor): editor is Editor => Boolean(editor)),
        ...installed,
      ];
    },
  });
  async function run(task: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    setFailed(false);
    try {
      await task();
    } catch (error) {
      setFailed(true);
      setMessage(
        engineError(error instanceof Error ? error.message : String(error)),
      );
    } finally {
      setBusy(false);
    }
  }
  function browse(engine: Engine) {
    return run(async () => {
      const path = await open({
        multiple: false,
        title: tr("Choose {name} executable", { name: engines[engine] }),
      });
      if (path) save(await invoke<Editor>("validate_engine", { engine, path }));
    });
  }
  function pickProject(engine: Engine) {
    return run(async () => {
      const path = await open(
        engine !== "unreal"
          ? {
              directory: true,
              title: tr("Choose the {name} project folder", {
                name: engines[engine],
              }),
            }
          : {
              title: tr("Choose the Unreal project file"),
              filters: [
                { name: tr("Unreal Project"), extensions: ["uproject"] },
              ],
            },
      );
      if (path) setProjectChoice({ path, engine, opened: "" });
    });
  }
  function start() {
    if (!projectChoice) return;
    const editor = detected.data?.find(
      (e) => e.engine === projectChoice.engine,
    );
    if (!editor) {
      setMessage(tr("Connect the editor first."));
      setFailed(true);
      return;
    }
    void run(async () => {
      await invoke("launch_project", {
        engine: editor.engine,
        path: editor.path,
        project: projectChoice.path,
      });
      opened(editor.engine, projectChoice.path);
      setProjectChoice(null);
      setMessage(tr("{name} started.", { name: engines[editor.engine] }));
    });
  }
  function download(engine: Engine, kind: "starter" | "helper") {
    return run(async () => {
      const project =
        kind === "helper" && desktop
          ? await open({
              directory: true,
              title:
                engine === "godot"
                  ? tr("Choose the project to install the helper in")
                  : tr(pluginInfo[engine].pick),
            })
          : null;
      if (kind === "helper" && desktop && !project) return;
      const response = await fetch(
        import.meta.env.BASE_URL + "engine/" + engine + "-" + kind + ".zip",
      );
      if (!response.ok) throw new Error(tr("Could not download the file."));
      if (project) {
        const bytes = new Uint8Array(await response.arrayBuffer());
        if (bytes.length > 5 * 1024 * 1024)
          throw new Error(tr("The helper exceeds 5 MB."));
        await invoke("install_helper", {
          engine,
          project,
          archive: Array.from(bytes),
        });
        if (engine === "godot") {
          setMessage(
            tr("Helper installed. Enable it in Project Settings → Plugins."),
          );
          return;
        }
        installed(engine, project);
        setConfirm(null);
        setMessage(tr("Plugin installed.") + " " + tr(pluginInfo[engine].open));
        return;
      }
      downloadBlob(await response.blob(), engine + "-" + kind + ".zip");
      setMessage(
        kind === "helper"
          ? engine === "unity"
            ? tr("Extract the helper archive into the Assets folder in Unity.")
            : engine === "godot"
              ? tr(
                  "Extract the helper into the Godot addons folder, then enable it in Project Settings.",
                )
              : tr(
                  "Extract the helper into the Plugins directory of your Unreal project, then reopen the project.",
                )
          : tr("Starter project downloaded."),
      );
    });
  }
  function renderEditor(engine: Engine) {
    const editor = detected.data?.find((e) => e.engine === engine);
    return (
      <Card key={engine}>
        <div className="row">
          <div>
            <h2 {...inEnglish}>{engines[engine]}</h2>
            <p className="small">
              {editor
                ? tr(editor.version)
                : detected.isFetching
                  ? tr("Checking installations…")
                  : tr("No editor detected")}
            </p>
          </div>
          <span className={"badge " + (editor ? "free" : "danger")}>
            {editor ? tr("Connected") : tr("Not found")}
          </span>
        </div>
        <div className="row engine-path">
          {editor ? (
            <code>{editor.path}</code>
          ) : (
            <span className="small muted">
              {tr("Choose your editor executable to connect.")}
            </span>
          )}
          <Button
            disabled={!desktop || busy}
            onClick={() => void browse(engine)}
          >
            {tr("Browse")}
          </Button>
        </div>
        <div className="actions">
          <Button
            variant="primary"
            disabled={!desktop || !editor || busy}
            onClick={() => void pickProject(engine)}
          >
            {tr("Open in Engine")}
          </Button>
          {pro ? (
            <Button
              disabled={busy}
              onClick={() => void download(engine, "starter")}
            >
              {tr("Download Starter")}
            </Button>
          ) : (
            <Link className="button" to="/pro">
              <Locked>{tr("Download Starter (Pro)")}</Locked>
            </Link>
          )}
          {engine === "godot" &&
            (pluginAllowed ? (
              <Button
                disabled={busy}
                onClick={() => void download(engine, "helper")}
              >
                {tr("Install Helper Plugin")}
              </Button>
            ) : (
              <Link className="button" to="/pro">
                <Locked>{tr("Install Helper Plugin")}</Locked>
              </Link>
            ))}
        </div>
      </Card>
    );
  }
  function renderPlugin(engine: PluginEngine) {
    const client = connectedClient(clients, engine);
    const project = plugins[engine];
    const info = pluginInfo[engine];
    const adds = tr(
      "Adds the folder {folder} to the project you choose. Nothing else in the project changes.",
    ).split("{folder}");
    return (
      <Card key={engine} className="stack plugin-card">
        <div className="row">
          <h3>{tr("{name} plugin", { name: engines[engine] })}</h3>
          <span
            className={"badge " + (client ? "free" : project ? "" : "danger")}
          >
            {client
              ? tr("Connected")
              : project
                ? tr("Installed · waiting")
                : tr("Not installed")}
          </span>
        </div>
        <p className="small">
          {tr(
            "Shows your level, gems, progress and the current task’s steps inside {name}. Tick a step there and it ticks here too.",
            { name: engine === "unity" ? "Unity" : "Unreal Engine 5" },
          )}
        </p>
        {client && (
          <p className="small">
            {tr("Connected to")}{" "}
            <strong dir="auto">{client.project || tr("a project")}</strong>
          </p>
        )}
        {!client && project && (
          <p className="small muted">
            {tr("Installed in {folder}.", { folder: project })} {tr(info.open)}
          </p>
        )}
        {confirm === engine ? (
          <div
            className="stack plugin-confirm"
            role="group"
            aria-label={tr("Install the {name} plugin", {
              name: engines[engine],
            })}
          >
            <strong>
              {tr("Install the {name} plugin?", { name: engines[engine] })}
            </strong>
            <ul className="small">
              <li>
                {adds[0]}
                <code>{info.folder}</code>
                {adds[1]}
              </li>
              <li>
                {tr(
                  "Connects only to this app on this computer. Nothing is sent to the internet.",
                )}
              </li>
              <li>
                {tr("You can remove it at any time by deleting that folder.")}
              </li>
              {info.note && <li>{tr(info.note)}</li>}
            </ul>
            <div className="actions">
              <Button
                variant="primary"
                disabled={busy || !desktop}
                onClick={() => void download(engine, "helper")}
              >
                {tr("Choose project and install")}
              </Button>
              <Button
                disabled={busy}
                onClick={() => {
                  if (desktop) {
                    void run(async () => {
                      const response = await fetch(
                        import.meta.env.BASE_URL +
                          "engine/" +
                          engine +
                          "-helper.zip",
                      );
                      if (!response.ok)
                        throw new Error(tr("Could not download the file."));
                      downloadBlob(
                        await response.blob(),
                        engine + "-plugin.zip",
                      );
                      setConfirm(null);
                      setMessage(
                        tr(
                          "Plugin downloaded. Unzip it into {folder} in your project.",
                          { folder: info.folder.split("/")[0] },
                        ),
                      );
                    });
                  } else void download(engine, "helper");
                }}
              >
                {tr("Download ZIP instead")}
              </Button>
              <Button onClick={() => setConfirm(null)}>{tr("Cancel")}</Button>
            </div>
          </div>
        ) : pluginAllowed ? (
          <Button disabled={busy} onClick={() => setConfirm(engine)}>
            {project
              ? tr("Install in another project…")
              : tr("Install plugin…")}
          </Button>
        ) : (
          <Link className="button" to="/pro">
            <Locked>{tr("Plus or Pro")}</Locked>
          </Link>
        )}
      </Card>
    );
  }
  return (
    <>
      <Heading
        title={tr("Engine Connect")}
        subtitle={tr(
          "Connect Unity, Unreal Engine, and Godot to open local projects and use editor helpers.",
        )}
      />
      {!desktop && (
        <div className="row engine-platform">
          <span className="bar">
            {tr("Connect editors in the Windows or Linux app.")}
          </span>
          <Button
            onClick={() =>
              void run(async () => {
                const base =
                  import.meta.env.VITE_AUTH_REDIRECT || window.location.origin;
                const web = base.startsWith("http") ? base : "";
                await openExternal(
                  "mailto:?subject=" +
                    encodeURIComponent(
                      tr("Open Engine Connect on my computer"),
                    ) +
                    "&body=" +
                    encodeURIComponent(
                      tr("Open Engine Connect in the desktop app.") +
                        " " +
                        (web ? web + "/#/engine" : ""),
                    ),
                );
              })
            }
          >
            {tr("Send to my computer")}
          </Button>
        </div>
      )}
      {desktop && (
        <div className="actions filters">
          <Button
            onClick={() => void detected.refetch()}
            disabled={detected.isFetching}
          >
            {tr("Scan for editors")}
          </Button>
          {detected.isError && (
            <Status error>
              {tr("Editor detection failed. Try browsing to the executable.")}
            </Status>
          )}
        </div>
      )}
      {message && <Status error={failed}>{message}</Status>}
      <div className="split">
        {renderEditor("unity")}
        {renderEditor("unreal")}
      </div>
      <h2>{tr("Editor plugins")}</h2>
      <div className="split">{pluginEngines.map(renderPlugin)}</div>
      {projectChoice && (
        <Card className="dashboard-stats">
          <h2>{tr("Open local project")}</h2>
          <p dir="auto">{projectChoice.path}</p>
          <div className="actions">
            <Button variant="primary" disabled={busy} onClick={start}>
              {tr("Open project")}
            </Button>
            <Button onClick={() => setProjectChoice(null)}>
              {tr("Cancel")}
            </Button>
          </div>
        </Card>
      )}
      <Card className="dashboard-stats">
        <h2>{tr("Recent Starter Projects")}</h2>
        {recent.length ? (
          recent.map((project) => (
            <div className="row list-item" key={project.path}>
              <div>
                <h3 dir="auto">{project.path.split(/[\\/]/).at(-1)}</h3>
                <p className="small">
                  <bdi {...inEnglish}>{project.path}</bdi> ·{" "}
                  {new Date(project.opened).toLocaleDateString(locale())}
                </p>
              </div>
              <Button
                disabled={!desktop || busy}
                onClick={() => setProjectChoice(project)}
              >
                <span
                  className={
                    "badge " + (project.engine === "unreal" ? "pro" : "free")
                  }
                >
                  {engines[project.engine]}
                </span>
              </Button>
            </div>
          ))
        ) : (
          <p>{tr("Projects you open from here will appear in this list.")}</p>
        )}
      </Card>
      <CreativeSoftware />
      <details className="dashboard-stats extra-editor">
        <summary>Godot 4</summary>
        {renderEditor("godot")}
      </details>
    </>
  );
}
