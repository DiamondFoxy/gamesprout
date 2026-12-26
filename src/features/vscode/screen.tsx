import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { invoke } from "@tauri-apps/api/core";
import { Button, Card, Heading, inEnglish, Status } from "../../components/ui";
import { msg, tr } from "../../i18n";
import {
  currentProject,
  forgetProject,
  listProject,
  pickProject,
} from "../ai/project";
import { openExternal, platform } from "../pro/platform";
import { createProject, openInVsCode, useVsCode } from "./project";
import { starters } from "./starters";
import "../ai/assistant.css";

const local = {
  networkMode: "always",
  staleTime: 0,
  gcTime: 0,
  retry: false,
} as const;
/** Where each engine keeps the choice of the code editor. */
const engines = [
  [
    "Unity",
    msg(
      "Open Edit > Preferences > External Tools. Choose Visual Studio Code as External Script Editor. Install the Unity extension in VS Code.",
    ),
    "https://code.visualstudio.com/docs/other/unity",
  ],
  [
    "Godot",
    msg(
      "Open Editor > Editor Settings > Text Editor > External. Turn on Use External Editor and choose the VS Code program. Write {flags} in Exec Flags. Install the godot-tools extension.",
    ),
    "https://docs.godotengine.org/en/stable/tutorials/editor/external_editor.html",
  ],
  [
    "Unreal Engine",
    msg(
      "Open Edit > Editor Preferences > Source Code. Choose Visual Studio Code and restart the editor. C++ projects also need a compiler.",
    ),
    "https://dev.epicgames.com/documentation/en-us/unreal-engine/setting-up-visual-studio-code-for-unreal-engine",
  ],
] as const;
const most = 10;

export function VsCodeScreen() {
  const desktop = platform === "desktop";
  const code = useVsCode();
  const folder = useQuery({
    queryKey: ["ai-project"],
    queryFn: currentProject,
    enabled: desktop,
    ...local,
  });
  const root = folder.data?.path;
  const files = useQuery({
    queryKey: ["ai-project-list", root],
    queryFn: listProject,
    enabled: Boolean(root),
    ...local,
  });
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [line, setLine] = useState(1);
  const [kind, setKind] = useState(starters[0].id);
  const [name, setName] = useState("My Game");
  const starter = starters.find(({ id }) => id === kind)!;
  const shown = (files.data ?? []).filter((path) =>
    path.toLowerCase().includes(search.trim().toLowerCase()),
  );

  async function run(task: () => Promise<string | undefined>) {
    setMessage(undefined);
    setBusy(true);
    try {
      const text = await task();
      if (text) setMessage({ text });
    } catch (error) {
      setMessage({
        text: error instanceof Error ? error.message : String(error),
        error: true,
      });
    } finally {
      setBusy(false);
    }
  }
  const open = (path?: string) =>
    void run(async () => {
      await openInVsCode(path, path ? line : undefined);
      return tr("Opening {name}…", { name: path ?? folder.data!.name });
    });
  const create = () =>
    void run(async () => {
      const made = await createProject(name, starter.files);
      if (!made) return undefined;
      if (made === "zip")
        return tr("Project downloaded. Unzip it, then open its folder.");
      await folder.refetch();
      const done = tr("{name} was created.", { name: made.name });
      if (!code.data) return done;
      await openInVsCode();
      return done + " " + tr("Opening {name}…", { name: "VS Code" });
    });

  return (
    <>
      <Heading
        title={tr("VS Code for your games")}
        subtitle={tr("Write your game scripts in a free code editor.")}
      />
      <div className="stack">
        {message && <Status error={message.error}>{message.text}</Status>}
        <Card className="stack">
          <h2>{tr("The program")}</h2>
          {!desktop ? (
            <p>
              {tr(
                "The desktop app can open your projects in VS Code. Here you can download a project to start with.",
              )}
            </p>
          ) : code.isPending ? (
            <p>{tr("Checking…")}</p>
          ) : code.data ? (
            <p>{tr("VS Code is installed.")}</p>
          ) : (
            <p>
              {tr(
                "VS Code was not found. Install it from its website, then check again.",
              )}
            </p>
          )}
          <div className="actions">
            {code.data && (
              <Button
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await invoke("open_software", { id: "vscode" });
                    return tr("Opening {name}…", { name: "VS Code" });
                  })
                }
              >
                {tr("Open {name}", { name: "VS Code" })}
              </Button>
            )}
            {!code.data && (
              <Button
                onClick={() =>
                  void openExternal("https://code.visualstudio.com/download")
                }
              >
                {tr("Open the VS Code website")}
              </Button>
            )}
            {desktop && code.data === false && (
              <Button disabled={busy} onClick={() => void code.refetch()}>
                {tr("Check again")}
              </Button>
            )}
          </div>
        </Card>
        {desktop && (
          <Card className="stack">
            <h2>{tr("Your project")}</h2>
            {!root ? (
              <p>
                {tr(
                  "Choose your game's folder. The app then lists its scripts, and VS Code opens the one you select.",
                )}
              </p>
            ) : (
              <p className="ai-folder">
                {tr("Project folder:")} <strong>{folder.data!.name}</strong>
                <small>{root}</small>
              </p>
            )}
            <div className="actions">
              {root && (
                <Button
                  variant="primary"
                  disabled={busy || !code.data}
                  onClick={() => open()}
                >
                  {tr("Open folder in VS Code")}
                </Button>
              )}
              <Button
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    if (await pickProject()) await folder.refetch();
                    return undefined;
                  })
                }
              >
                {root ? tr("Change folder") : tr("Choose project folder")}
              </Button>
              {root && (
                <Button
                  variant="quiet"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await forgetProject();
                      await folder.refetch();
                      return undefined;
                    })
                  }
                >
                  {tr("Stop using this folder")}
                </Button>
              )}
            </div>
            {files.isError && <Status error>{String(files.error)}</Status>}
            {files.data?.length === 0 && (
              <p>{tr("There are no scripts in this folder yet.")}</p>
            )}
            {Boolean(files.data?.length) && (
              <section className="stack" aria-label={tr("Scripts")}>
                <h3>{tr("Scripts")}</h3>
                <div className="bar">
                  <label className="field">
                    {tr("Find a script")}
                    <input
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                    />
                  </label>
                  <label className="field">
                    {tr("Go to line")}
                    <input
                      type="number"
                      min={1}
                      value={line || ""}
                      onChange={(event) =>
                        setLine(
                          Math.min(
                            999_999,
                            Math.max(0, Math.floor(Number(event.target.value))),
                          ),
                        )
                      }
                    />
                  </label>
                </div>
                <ul className="ai-changes">
                  {shown.slice(0, most).map((path) => (
                    <li key={path}>
                      <bdi>{path}</bdi>
                      <Button
                        disabled={busy || !code.data}
                        aria-label={tr("Open {name} in VS Code", {
                          name: path,
                        })}
                        onClick={() => open(path)}
                      >
                        {tr("Open")}
                      </Button>
                    </li>
                  ))}
                </ul>
                {shown.length > most && (
                  <p className="small">
                    {tr(
                      "Showing {count} of {total}. Search to find the others.",
                      {
                        count: most,
                        total: shown.length,
                      },
                    )}
                  </p>
                )}
                {!shown.length && <p>{tr("No script has this name.")}</p>}
              </section>
            )}
            <p className="small">
              {tr("Do you have an error message?")}{" "}
              <Link className="text-link" to="/assistant?tab=fix">
                {tr("Paste it in the AI Assistant")}
              </Link>
              {". "}
              {tr(
                "It finds the script and line. You compare each change before it is saved, and a backup is kept.",
              )}
            </p>
          </Card>
        )}
        <Card className="stack">
          <h2>{tr("Start a new project")}</h2>
          <form
            className="stack"
            onSubmit={(event) => {
              event.preventDefault();
              create();
            }}
          >
            <div className="bar">
              <label className="field">
                {tr("Kind of project")}
                <select
                  value={kind}
                  onChange={(event) => setKind(event.target.value)}
                >
                  {starters.map((item) => (
                    <option key={item.id} value={item.id}>
                      {tr(item.name)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                {tr("Project name")}
                <input
                  required
                  maxLength={60}
                  pattern="[\p{L}\p{N} _\-]+"
                  title={tr(
                    "Use 1 to 60 letters, numbers, spaces, - or _ for the name.",
                  )}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </label>
            </div>
            <p>
              {tr(starter.about)} {tr(starter.needs)}
            </p>
            <p className="small">
              {tr("Files:")}{" "}
              <bdi {...inEnglish}>{Object.keys(starter.files).join(", ")}</bdi>
            </p>
            <div className="actions">
              <Button
                variant="primary"
                type="submit"
                disabled={busy || !name.trim()}
              >
                {desktop
                  ? tr("Choose a place and create")
                  : tr("Download project")}
              </Button>
            </div>
          </form>
          {desktop && (
            <p className="small">
              {tr(
                "The app makes a new folder and never writes into an existing one. VS Code starts new folders in Restricted Mode. For a project you made here, select Manage, then Trust. Debugging and most extensions need it.",
              )}
            </p>
          )}
        </Card>
        <Card className="stack">
          <h2>{tr("Use VS Code with your engine")}</h2>
          {engines.map(([engine, steps, guide]) => (
            <section key={engine}>
              <h3 {...inEnglish}>{engine}</h3>
              <p>
                {tr(steps, { flags: "{project} --goto {file}:{line}:{col}" })}
              </p>
              <Button variant="quiet" onClick={() => void openExternal(guide)}>
                {tr("Official guide for {name}", { name: engine })}
              </Button>
            </section>
          ))}
          <p className="small">
            {tr(
              "Roblox Studio, GameMaker and Clickteam Fusion have their own editors. Copy a script from VS Code into Roblox Studio.",
            )}
          </p>
        </Card>
      </div>
    </>
  );
}
