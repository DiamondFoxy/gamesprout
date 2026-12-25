import { locale, tr } from "../../i18n";
import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button, Card, Status } from "../../components/ui";
import type { CodePlace, ErrorHelp } from "./errors";
import {
  buildFixMessages,
  checkFix,
  diffLines,
  pickSection,
  readFix,
  replaceSection,
  type Section,
} from "./fix";
import {
  applyChange,
  currentProject,
  findInProject,
  forgetProject,
  openInProject,
  pickProject,
  projectChanges,
  undoChange,
  type ProjectFile,
} from "./project";
import { countUse } from "./settings";
import { canFixCode, cancelAnswer, chat } from "./service";

const local = {
  networkMode: "always",
  staleTime: 0,
  gcTime: 0,
  retry: false,
  refetchOnWindowFocus: false,
} as const;
const reason = (error: unknown) =>
  error instanceof Error ? error.message : String(error);
type Model = { id: string | null; context: number; engine: string };

/** Lets the learner compare, apply and undo code changes in one folder. */
export function ProjectFix({
  problem,
  model,
  busy,
  setBusy,
}: {
  problem?: { log: string; place?: CodePlace; help?: ErrorHelp };
  model: Model;
  busy: boolean;
  setBusy: (busy: boolean) => void;
}) {
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();
  const [choice, setChoice] = useState("");
  const folder = useQuery({
    queryKey: ["ai-project"],
    queryFn: currentProject,
    ...local,
  });
  const root = folder.data?.path;
  const changes = useQuery({
    queryKey: ["ai-project-changes", root],
    queryFn: projectChanges,
    enabled: Boolean(root),
    ...local,
  });
  const place = problem?.place;
  const found = useQuery({
    queryKey: ["ai-project-find", root, place?.file],
    queryFn: () => findInProject(place!.file),
    enabled: Boolean(root && place),
    ...local,
  });
  const path = found.data?.includes(choice) ? choice : found.data?.[0];
  const file = useQuery({
    queryKey: ["ai-project-file", root, path],
    queryFn: () => openInProject(path!),
    enabled: Boolean(root && path),
    ...local,
  });

  async function run(task: () => Promise<string | undefined>) {
    setMessage(undefined);
    try {
      const text = await task();
      if (text) setMessage({ text });
    } catch (error) {
      setMessage({ text: reason(error), error: true });
    }
  }
  const choose = () =>
    run(async () => {
      if (await pickProject()) await folder.refetch();
      return undefined;
    });
  const refresh = () => Promise.all([changes.refetch(), file.refetch()]);

  return (
    <Card className="stack ai-ask">
      <h2>{tr("Fix it in your project")}</h2>
      {!root ? (
        <>
          <p>
            {tr(
              "Choose your game's folder to see the script here and change it. The app only uses code files in that folder. It changes a file only when you select Apply, and it keeps a backup.",
            )}
          </p>
          <div className="actions">
            <Button disabled={busy} onClick={() => void choose()}>
              {tr("Choose project folder")}
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="ai-folder">
            {tr("Project folder:")} <strong>{folder.data!.name}</strong>
            <small>{root}</small>
          </p>
          <div className="actions">
            <Button disabled={busy} onClick={() => void choose()}>
              {tr("Change folder")}
            </Button>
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
          </div>
        </>
      )}
      {root && problem && !place && (
        <p>
          {tr(
            "This error does not name a file and line, so there is no script to open.",
          )}
        </p>
      )}
      {root && place && found.data?.length === 0 && (
        <p>
          {tr(
            "{file} is not in this folder. Check that you chose the right project.",
            { file: place.file },
          )}
        </p>
      )}
      {root && found.data && found.data.length > 1 && (
        <label>
          {tr("Which file?")}
          <select
            value={path}
            disabled={busy}
            onChange={(event) => setChoice(event.target.value)}
          >
            {found.data.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      )}
      {root && file.isError && <Status error>{reason(file.error)}</Status>}
      {root && file.data && place && problem && (
        <EditFile
          key={root + file.data.path + file.data.sha256 + problem.log}
          file={file.data}
          line={place.line}
          log={problem.log}
          help={problem.help}
          model={model}
          busy={busy}
          setBusy={setBusy}
          apply={(text) =>
            run(async () => {
              setBusy(true);
              try {
                await applyChange(file.data, text);
                await refresh();
                return `${file.data.path} was changed. Run your game again to check the fix.`;
              } finally {
                setBusy(false);
              }
            })
          }
        />
      )}
      {message && <Status error={message.error}>{message.text}</Status>}
      {root && Boolean(changes.data?.length) && (
        <section className="stack" aria-label={tr("Changes made here")}>
          <h3>{tr("Changes made here")}</h3>
          <ul className="ai-changes">
            {changes.data!.map((change) => (
              <li key={change.id}>
                <span>
                  {change.path}
                  <small>
                    {new Date(change.time).toLocaleString(locale())}
                  </small>
                </span>
                {change.undone ? (
                  <span className="small">{tr("Undone")}</span>
                ) : (
                  <Button
                    disabled={busy}
                    aria-label={tr("Undo the change to {path}", {
                      path: change.path,
                    })}
                    onClick={() =>
                      void run(async () => {
                        await undoChange(change.id);
                        await refresh();
                        return `${change.path} is back to how it was before the change.`;
                      })
                    }
                  >
                    {tr("Undo")}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </Card>
  );
}

function EditFile({
  file,
  line,
  log,
  help,
  model,
  busy,
  setBusy,
  apply,
}: {
  file: ProjectFile;
  line: number;
  log: string;
  help?: ErrorHelp;
  model: Model;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  apply: (text: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState<{ section: Section; text: string }>();
  const [writing, setWriting] = useState(false);
  const [problem, setProblem] = useState("");
  const stopped = useRef(false);
  // The model reads the code once and writes it once, so both must fit.
  const room = Math.min(((model.context - 900) / 2) * 3, 5000);
  const name = file.path.split("/").at(-1);

  async function suggest() {
    const section = pickSection(file.text, line, room);
    setDraft(undefined);
    setProblem("");
    setWriting(true);
    setBusy(true);
    stopped.current = false;
    try {
      const answer = await chat(
        buildFixMessages({
          engine: model.engine,
          file: file.path,
          section,
          line,
          log,
          help,
        }),
        Math.ceil(section.text.length / 2.5) + 200,
        () => undefined,
      );
      if (answer.stopped || stopped.current) {
        countUse("stopped");
        return setProblem(tr("Stopped."));
      }
      if (model.id) countUse("model", model.id);
      const fix = readFix(answer.text, section);
      if ("error" in fix) setProblem(fix.error);
      else setDraft({ section, text: fix.text });
    } catch (error) {
      countUse("error");
      setProblem(reason(error));
    } finally {
      setWriting(false);
      setBusy(false);
    }
  }
  const changed = draft && draft.text !== draft.section.text;
  const warnings = changed ? checkFix(draft.section.text, draft.text) : [];
  return (
    <section className="stack" aria-label={tr("Change {name}", { name })}>
      <h3>{file.path}</h3>
      {!canFixCode(model.id) && (
        <p>
          {tr(
            "To get a suggested fix, turn on the Standard or Advanced model under Local AI. Smaller models made too many mistakes in our tests. You can still edit the code yourself.",
          )}
        </p>
      )}
      <div className="actions">
        {canFixCode(model.id) && (
          <Button
            variant={draft ? "secondary" : "primary"}
            disabled={busy}
            onClick={() => void suggest()}
          >
            {draft ? tr("Suggest another fix") : tr("Suggest a fix")}
          </Button>
        )}
        {!draft && (
          <Button
            disabled={busy}
            onClick={() => {
              const section = pickSection(file.text, line);
              setProblem("");
              setDraft({ section, text: section.text });
            }}
          >
            {tr("Edit it myself")}
          </Button>
        )}
        {writing && (
          <Button
            onClick={() => {
              stopped.current = true;
              void cancelAnswer().catch(() => undefined);
            }}
          >
            {tr("Stop")}
          </Button>
        )}
      </div>
      {writing && <Status>{tr("Writing a fix…")}</Status>}
      {problem && <Status>{problem}</Status>}
      {draft && (
        <>
          <label>
            {tr("New code for lines {from} to {to}", {
              from: draft.section.from,
              to: draft.section.to,
            })}
            <textarea
              className="ai-mono"
              rows={Math.min(
                16,
                Math.max(6, draft.text.split("\n").length + 1),
              )}
              spellCheck={false}
              maxLength={20000}
              value={draft.text}
              onChange={(event) =>
                setDraft({ ...draft, text: event.target.value })
              }
            />
          </label>
          {changed ? (
            <Comparison section={draft.section} text={draft.text} />
          ) : (
            <p className="small">
              {tr("Change the code above to compare it.")}
            </p>
          )}
          {warnings.map((warning) => (
            <p key={warning} className="ai-warning">
              {warning}
            </p>
          ))}
          <p className="small">
            {tr(
              "Read the change before you apply it. Save this file in your editor first.",
            )}
          </p>
          <div className="actions">
            <Button
              variant="primary"
              disabled={!changed || busy}
              onClick={() =>
                void apply(replaceSection(file.text, draft.section, draft.text))
              }
            >
              {tr("Apply to {name}", { name })}
            </Button>
            <Button
              variant="quiet"
              disabled={busy}
              onClick={() => setDraft(undefined)}
            >
              {tr("Discard")}
            </Button>
          </div>
        </>
      )}
    </section>
  );
}

function Comparison({ section, text }: { section: Section; text: string }) {
  const lines = diffLines(section.text, text, section.from);
  // Show changed lines with three lines around them.
  const near = lines.map((_, index) =>
    lines
      .slice(Math.max(0, index - 3), index + 4)
      .some((l) => l.kind !== "same"),
  );
  return (
    <div>
      <h4 id="ai-compare">{tr("What changes")}</h4>
      <pre className="ai-excerpt" tabIndex={0} aria-labelledby="ai-compare">
        {lines.map((line, index) =>
          near[index] ? (
            <span key={index} className={"ai-diff ai-diff-" + line.kind}>
              {String(line.after ?? line.before).padStart(4)}{" "}
              {{ same: " ", removed: "-", added: "+" }[line.kind]} {line.text}
              {line.kind !== "same" && (
                <span className="sr-only"> ({line.kind})</span>
              )}
              {"\n"}
            </span>
          ) : near[index - 1] ? (
            <span key={index} className="ai-diff">
              {"     …\n"}
            </span>
          ) : null,
        )}
      </pre>
    </div>
  );
}
