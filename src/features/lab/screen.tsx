import { locale, tr } from "../../i18n";
import { afterSignIn, signInPath, useSession } from "../account/session";
import { localAvailable } from "../account/provider";
import { HelpLink } from "../help/screen";
import { InlineText } from "../admin/inline";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { Check, Code, Copy, Download, FolderDown, X } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import {
  Badge,
  Button,
  Card,
  Heading,
  Locked,
  Status,
  inEnglish,
} from "../../components/ui";
import { useCatalog } from "../learning/catalog";
import { canRead, type Role } from "../learning/model";
import { QuestionCard } from "../knowledge/screen";
import { useKnowledge } from "../knowledge/service";
import { downloadBlob } from "../pro/downloads";
import { platform } from "../pro/platform";
import { ImportScript } from "../vscode/import-script";
import {
  createProject,
  exerciseFiles,
  folderName,
  openInVsCode,
  scriptLanguage,
  scriptTypes,
  useVsCode,
} from "../vscode/project";
import { useEngines, type Editor } from "../engine/screen";
import {
  checkLabel,
  fileName,
  languages,
  tracks,
  type ExerciseSummary,
  type Result,
  type Track,
} from "./model";
import { useExercise, useLabCatalog, useSnippets } from "./service";
import { explainLines } from "./explain";
const LabEditor = lazy(() => import("./editor"));

function download(script: string, name: string) {
  downloadBlob(new Blob([script], { type: "text/plain;charset=utf-8" }), name);
}
export function CodeLab({ role }: { role: Role }) {
  const [params, setParams] = useSearchParams();
  const catalog = useLabCatalog();
  const chosen = params.get("exercise");
  const selectedTrack = params.get("track");
  const selected = catalog.data?.find((exercise) => exercise.id === chosen);
  const track =
    selected?.track ??
    ((selectedTrack && selectedTrack in tracks
      ? selectedTrack
      : "unity") as Track);
  const list = catalog.data?.filter((item) => item.track === track) ?? [];
  const exercise = selected ?? list[0];
  return (
    <>
      <HelpLink article="code-lab" />
      <Heading
        title={tr("Code Lab")}
        subtitle={tr(
          "Practise game development with guided exercises and a live web playground.",
        )}
      >
        <Link className="button" to="/my-code">
          <Code size={16} /> {tr("My Code")}
        </Link>
      </Heading>
      <nav aria-label={tr("Code Lab tracks")} className="bar filters">
        {(Object.keys(tracks) as Track[]).map((key) => (
          <Button
            className="chip"
            aria-pressed={track === key}
            key={key}
            onClick={() => setParams({ track: key })}
          >
            <bdi>
              {tr(tracks[key])}
              {key === "unity"
                ? " (C#)"
                : key === "godot"
                  ? " (GDScript)"
                  : key === "unreal"
                    ? " (C++ & Blueprints)"
                    : ""}
            </bdi>
          </Button>
        ))}
      </nav>
      {catalog.isError ? (
        <Status error>{tr(catalog.error.message)}</Status>
      ) : catalog.isPending ? (
        <div className="skeleton" aria-label={tr("Loading Code Lab")} />
      ) : list.length === 0 ? (
        <Status>{tr("No exercises for this track.")}</Status>
      ) : (
        <>
          <label className="field lab-picker">
            {tr("Choose an exercise")}
            <select
              value={exercise?.id ?? ""}
              onChange={(event) =>
                setParams({ track, exercise: event.target.value })
              }
            >
              {list.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                  {item.pro ? " · " + tr("Plus") : ""}
                </option>
              ))}
            </select>
          </label>
          {exercise &&
            (canRead(role, exercise.pro) ? (
              <ExercisePane key={exercise.id} summary={exercise} />
            ) : (
              <Card>
                <Badge pro />
                <h2 {...inEnglish}>{exercise.title}</h2>
                <p {...inEnglish}>{exercise.instructions}</p>
                <Link className="button primary" to="/pro">
                  <Locked />
                </Link>
              </Card>
            ))}
        </>
      )}
    </>
  );
}
const noChecks: Result[] = [];
function ExercisePane({ summary }: { summary: ExerciseSummary }) {
  const {
    exercise,
    progress,
    hints,
    code,
    draft,
    cursor,
    moved,
    result,
    reset,
    check,
    hint,
    solution,
  } = useExercise(summary.id);
  const { data } = useCatalog();
  const { save } = useSnippets();
  const isGuest = useSession((state) => state.status === "guest");
  const location = useLocation();
  const navigate = useNavigate();
  const { recent, saved } = useEngines();
  const vsCode = useVsCode();
  const knowledge = useKnowledge(undefined, summary.id);
  const [showExplanation, setShowExplanation] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState(summary.title);
  const preview = useRef<HTMLIFrameElement>(null);
  const [previewReady, setPreviewReady] = useState(false);
  useEffect(() => {
    if (summary.track !== "web" || !previewReady) return;
    const timer = window.setTimeout(() => {
      preview.current?.contentWindow?.postMessage(
        {
          kind: "game-preview",
          code,
          texts: {
            help: tr("Click the canvas, then use ← → ↑. On touch, tap a side."),
            failed: tr("The script could not run."),
            slow: tr("The preview stopped a script that ran too long."),
          },
        },
        "*",
      );
    }, 400);
    return () => window.clearTimeout(timer);
  }, [code, previewReady, summary.track]);
  async function run(work: () => Promise<void>) {
    setStatus("");
    setError(false);
    setBusy(true);
    try {
      await work();
    } catch (e) {
      setError(true);
      setStatus(tr(e instanceof Error ? e.message : String(e)));
    } finally {
      setBusy(false);
    }
  }
  async function send() {
    if (summary.track === "web") return;
    if (platform !== "desktop") {
      const file = new File([code], fileName(summary.language), {
        type: "text/plain",
      });
      if (navigator.canShare?.({ files: [file] }))
        await navigator.share({ title: summary.title, files: [file] });
      else download(code, file.name);
      setStatus(
        tr("Open Code Lab on your desktop to send this script to an engine."),
      );
      return;
    }
    const project = recent.find((project) => project.engine === summary.track);
    const editor =
      saved[summary.track] ??
      (await invoke<Editor[]>("detect_engines")).find(
        (editor) => editor.engine === summary.track,
      );
    if (!editor || !project)
      throw new Error(tr("Open a project in Engine Connect first."));
    const result = await invoke<string>("send_lab_script", {
      engine: editor.engine,
      path: editor.path,
      project: project.path,
      language: summary.language,
      source: code,
    });
    setStatus(tr("Script saved to {path}.", { path: result }));
  }
  if (exercise.isPending)
    return <div className="skeleton" aria-label={tr("Loading exercise")} />;
  if (exercise.isError || !exercise.data)
    return (
      <Status error>
        {exercise.error?.message ?? tr("This exercise is unavailable.")}
      </Status>
    );
  const item = exercise.data;
  const checks = result?.checks ?? noChecks;
  return (
    <>
      <div className="lab-workspace">
        <Card className="stack">
          <div id="lab-instructions">
            <div className="row">
              <Badge pro={item.pro} />
              <span className="tag">{tr(languages[item.language])}</span>
            </div>
            <h2 {...inEnglish}>
              <InlineText
                target={{
                  scope: "lab_exercises",
                  item: item.id,
                  field: "title",
                }}
                value={item.title}
              />
            </h2>
            <p {...inEnglish}>{item.instructions}</p>
          </div>
          <p className="small">
            {tr(
              "Checks look for specific elements in your script. Open the project in its engine to compile and run it.",
            )}
          </p>
          {Array.from(
            { length: item.hint_count ?? item.hints?.length ?? 0 },
            (_, index) => (
              <div key={index}>
                {hints[index] ? (
                  <p {...inEnglish}>{hints[index]}</p>
                ) : (
                  <Button
                    disabled={busy}
                    onClick={() =>
                      void run(async () => {
                        await hint(index);
                      })
                    }
                  >
                    {tr("Hint {n} · {gems} gems", { n: index + 1, gems: 5 })}
                  </Button>
                )}
              </div>
            ),
          )}
          <Button
            disabled={busy || progress.count < 3}
            onClick={() =>
              void run(async () => {
                draft(await solution());
                setStatus(tr("Solution loaded into the editor."));
              })
            }
          >
            {tr("Show solution · {count} of {total} tries", {
              count: Math.min(progress.count, 3),
              total: 3,
            })}
          </Button>
          <Link className="text-link" to="/engine">
            {tr("Open Engine Connect")}
          </Link>
        </Card>
        <Card className="stack">
          <h2>{tr("Script editor")}</h2>
          <Suspense
            fallback={
              <div
                className="skeleton"
                aria-label={tr("Loading code editor")}
              />
            }
          >
            <LabEditor
              code={code}
              change={draft}
              language={item.language}
              track={item.track}
              terms={data?.glossary ?? []}
              checks={checks}
              cursor={cursor}
              moved={moved}
            />
          </Suspense>
          <div className="bar">
            <Button
              variant="primary"
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await check(code);
                })
              }
            >
              {tr("Run checks")}
            </Button>
            <Button
              onClick={() => {
                reset();
                setShowExplanation(false);
              }}
            >
              {tr("Reset")}
            </Button>
            <Button
              aria-expanded={showExplanation}
              onClick={() => setShowExplanation(!showExplanation)}
            >
              {tr("Explain my code")}
            </Button>
            <Button
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await navigator.clipboard.writeText(code);
                  setStatus(tr("Script copied."));
                })
              }
            >
              <Copy size={15} /> {tr("Copy")}
            </Button>
            <Button onClick={() => download(code, fileName(item.language))}>
              <Download size={15} /> {tr("Download")}
            </Button>
            <ImportScript
              accept={scriptTypes[item.language]}
              onText={(text, name) => {
                draft(text);
                setError(false);
                setStatus(tr("{name} is in the editor now.", { name }));
              }}
              onError={(message) => {
                setError(true);
                setStatus(message);
              }}
            />
            <Button
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  const made = await createProject(
                    folderName(item.title),
                    exerciseFiles(item, code),
                  );
                  if (!made) return;
                  if (made === "zip")
                    return setStatus(
                      tr("Project downloaded. Unzip it, then open its folder."),
                    );
                  if (vsCode.data) await openInVsCode();
                  setStatus(tr("{name} was created.", { name: made.name }));
                })
              }
            >
              <FolderDown size={15} aria-hidden /> {tr("Save as a project")}
            </Button>
            {item.track !== "web" && (
              <Button disabled={busy} onClick={() => void run(send)}>
                {platform === "desktop"
                  ? tr("Send to Engine")
                  : tr("Share or download script")}
              </Button>
            )}
          </div>
          {showExplanation && (
            <section className="stack" aria-label={tr("What it does")}>
              <h3>{tr("What it does")}</h3>
              <p>{tr("Offline explanation based on common code patterns.")}</p>
              <ul>
                {explainLines(code).map(({ line, text }) => (
                  <li key={line}>
                    {tr("Line {line} · {text}", { line, text: tr(text) })}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <form
            className="bar"
            onSubmit={(event) => {
              event.preventDefault();
              void run(async () => {
                await save({
                  title: title.trim(),
                  language: item.language,
                  exercise_id: item.id,
                  code,
                });
                setStatus(tr("Saved to My Code."));
              });
            }}
          >
            <label className="field">
              {tr("Snippet name")}
              <input
                required
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <Button disabled={busy || !title.trim()}>
              {tr("Save to My Code")}
            </Button>
            {localAvailable && isGuest && (
              <Button
                type="button"
                disabled={busy || !title.trim()}
                onClick={() => {
                  const route =
                    location.pathname + location.search + location.hash;
                  afterSignIn({
                    route,
                    run: () =>
                      save({
                        title: title.trim(),
                        language: item.language,
                        exercise_id: item.id,
                        code,
                      }),
                  });
                  navigate(signInPath(route));
                }}
              >
                {tr("Sign in and save")}
              </Button>
            )}
          </form>
          {result && (
            <p className="small">
              {tr("Last checked {time}", {
                time: new Date(result.at).toLocaleString(locale(), {
                  day: "numeric",
                  month: "short",
                  hour: "numeric",
                  minute: "2-digit",
                }),
              })}
            </p>
          )}
          {checks.length > 0 && (
            <ul aria-label={tr("Code check results")} className="stack">
              {checks.map((result) => (
                <li key={result.label} className="bar">
                  <span className={result.passed ? "teal" : "error"}>
                    {result.passed ? <Check size={16} /> : <X size={16} />}
                  </span>
                  {result.passed ? tr("Pass") : tr("Fail")} ·{" "}
                  {checkLabel(result.label)}
                </li>
              ))}
            </ul>
          )}
          {status && <Status error={error}>{status}</Status>}
        </Card>
      </div>
      {item.track === "web" && (
        <Card className="dashboard-stats">
          <h2>{tr("Live game canvas")}</h2>
          <iframe
            title={tr("Live game canvas")}
            className="lab-canvas"
            sandbox="allow-scripts"
            ref={preview}
            src={import.meta.env.BASE_URL + "lab-runner.html"}
            onLoad={() => setPreviewReady(true)}
          />
        </Card>
      )}
      <div className="section-title">
        <h2>{tr("Exercise knowledge check")}</h2>
      </div>
      {knowledge.error ? (
        <Status error>{knowledge.error.message}</Status>
      ) : !progress.passed ? (
        <Status>{tr("Pass the code checks to unlock this question.")}</Status>
      ) : knowledge.loading ? (
        <div
          className="skeleton"
          aria-label={tr("Loading exercise questions")}
        />
      ) : (
        knowledge.questions.map((question) => (
          <QuestionCard
            key={question.id}
            question={question}
            stats={knowledge.stats[question.id]}
            submit={knowledge.submit}
            review="#lab-instructions"
          />
        ))
      )}
    </>
  );
}
export function MyCode() {
  const { rows, loading, error, remove, rename, save } = useSnippets();
  const [feedback, setFeedback] = useState("");
  const [renaming, setRenaming] = useState<{ id: string; value: string }>();
  return (
    <>
      <Heading
        title={tr("My Code")}
        subtitle={tr("View, copy, or download your saved scripts.")}
      >
        <Link to="/code-lab" className="button">
          {tr("Open Code Lab")}
        </Link>
        <ImportScript
          accept={Object.values(scriptTypes).flat()}
          onError={setFeedback}
          onText={(code, name) => {
            const language = scriptLanguage(name);
            if (!language)
              return setFeedback(
                "Choose a script file: .cs, .cpp, .h, .gd, .js or .txt.",
              );
            void save({
              title: name.slice(0, 100),
              language,
              exercise_id: null,
              code,
            }).then(() => setFeedback(tr("{name} was imported.", { name })));
          }}
        />
      </Heading>
      {error && <Status error>{error.message}</Status>}
      {feedback && <Status>{feedback}</Status>}
      {loading ? (
        <div className="skeleton" aria-label={tr("Loading snippets")} />
      ) : rows.length === 0 ? (
        <Status>{tr("Save a script from Code Lab to see it here.")}</Status>
      ) : (
        <div className="stack">
          {rows.map((row) => (
            <Card key={row.id}>
              <div className="row">
                <h2 dir="auto">{row.title}</h2>
                <span className="tag">{tr(languages[row.language])}</span>
              </div>
              {renaming?.id === row.id && (
                <form
                  className="bar"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void rename(row.id, renaming.value).then(
                      () => {
                        setRenaming(undefined);
                        setFeedback(tr("Snippet renamed."));
                      },
                      (error) => setFeedback(tr(error.message)),
                    );
                  }}
                >
                  <label>
                    {tr("Snippet name")}
                    <input
                      maxLength={100}
                      required
                      value={renaming.value}
                      onChange={(event) =>
                        setRenaming({ id: row.id, value: event.target.value })
                      }
                    />
                  </label>
                  <Button type="submit">{tr("Save name")}</Button>
                  <Button type="button" onClick={() => setRenaming(undefined)}>
                    {tr("Cancel")}
                  </Button>
                </form>
              )}
              <pre>
                <code>{row.code}</code>
              </pre>
              <div className="bar">
                <Button
                  onClick={() =>
                    void navigator.clipboard.writeText(row.code).then(
                      () => setFeedback(tr("Copied.")),
                      () => setFeedback(tr("Clipboard unavailable.")),
                    )
                  }
                >
                  {tr("Copy")}
                </Button>
                <Button
                  onClick={() => download(row.code, fileName(row.language))}
                >
                  {tr("Download")}
                </Button>{" "}
                <Button
                  onClick={() => setRenaming({ id: row.id, value: row.title })}
                >
                  {tr("Rename")}
                </Button>
                <Button
                  onClick={() => {
                    if (window.confirm(tr("Delete this saved snippet?")))
                      void remove(row.id).catch((error) =>
                        setFeedback(tr(error.message)),
                      );
                  }}
                >
                  {tr("Delete snippet")}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
