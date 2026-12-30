import { locale, tr } from "../../i18n";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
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
  listProject,
  mostFiles,
  openInProject,
  pickProject,
  projectChanges,
  undoChange,
  type CodeChange,
  type CodeEdit,
  type ProjectFile,
} from "./project";
import { openInVsCode, useVsCode } from "../vscode/project";
import { relatedLine, relatedScripts } from "./related";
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
const nameOf = (path: string) => path.split("/").at(-1)!;
const pathsOf = (change: CodeChange) =>
  [change, ...(change.more ?? [])].map(({ path }) => path).join(", ");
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
  /** Other scripts the learner opened for this error. */
  const [others, setOthers] = useState<{ for: string; paths: string[] }>();
  /** New versions that are not saved yet, by editor. */
  const [edits, setEdits] = useState<Record<string, CodeEdit | undefined>>({});
  const [left, setLeft] = useState<string[]>([]);
  const folder = useQuery({
    queryKey: ["ai-project"],
    queryFn: currentProject,
    ...local,
  });
  const root = folder.data?.path;
  const queries = useQueryClient();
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
  const scope = [root, path, problem?.log].join("\n");
  const added = others?.for === scope ? others.paths : [];
  const addedFiles = useQueries({
    queries: added.map((name) => ({
      queryKey: ["ai-project-file", root, name],
      queryFn: () => openInProject(name),
      ...local,
    })),
  });
  const scripts = useQuery({
    queryKey: ["ai-project-list", root],
    queryFn: listProject,
    enabled: Boolean(root && file.data && place),
    ...local,
  });
  // An editor starts again when its file or the error is another one.
  const editor = (item: ProjectFile) =>
    [root, item.path, item.sha256, problem?.log].join("\n");
  const open = [file, ...addedFiles].flatMap(({ data }) => data ?? []);
  const ready = open.flatMap((item) => {
    const edit = edits[editor(item)];
    return edit && !left.includes(editor(item)) ? [edit] : [];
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
  const refresh = () =>
    Promise.all([
      changes.refetch(),
      file.refetch(),
      ...addedFiles.map((item) => item.refetch()),
    ]);
  const apply = (list: CodeEdit[]) =>
    run(async () => {
      setBusy(true);
      try {
        const change = await applyChange(list);
        await refresh();
        // A change can always be undone, also when the list came without it.
        queries.setQueryData<CodeChange[]>(
          ["ai-project-changes", root],
          (all = []) =>
            all.some(({ id }) => id === change.id) ? all : [change, ...all],
        );
        return tr(
          list.length > 1
            ? "These files were changed: {files}. Run your game again to check the fix."
            : "{files} was changed. Run your game again to check the fix.",
          { files: pathsOf(change) },
        );
      } finally {
        setBusy(false);
      }
    });
  const common = { model, busy, setBusy };
  const reported = file.data?.text.split(/\r\n|\r|\n/)[(place?.line ?? 0) - 1];
  const choices = (scripts.data ?? []).filter(
    (name) => name !== path && !added.includes(name),
  );
  const add = (name: string) =>
    setOthers({ for: scope, paths: [...added, name] });

  /** Only shown when several scripts are open. */
  function include(item: ProjectFile) {
    if (!added.length) return undefined;
    const key = editor(item);
    return {
      on: !left.includes(key),
      set: (on: boolean) =>
        setLeft((all) =>
          on ? all.filter((other) => other !== key) : [...all, key],
        ),
    };
  }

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
          key={editor(file.data)}
          file={file.data}
          line={place.line}
          log={problem.log}
          help={problem.help}
          {...common}
          id={editor(file.data)}
          store={setEdits}
          apply={
            added.length
              ? undefined
              : (text) => apply([{ file: file.data, text }])
          }
          include={include(file.data)}
        />
      )}
      {root && file.data && place && problem && (
        <section className="stack" aria-label={tr("Other scripts")}>
          <h3>{tr("Other scripts")}</h3>
          <p>
            {tr(
              "The cause can be in another script. Open the scripts that work together. Check that the names match, that methods get the right values, and that what one script uses from another is public.",
            )}
          </p>
          <p className="small">
            {tr(
              "Here you make the change yourself. In our tests, the AI models were wrong too often when an error involved two scripts.",
            )}
          </p>
          {scripts.isError && <Status error>{reason(scripts.error)}</Status>}
          {added.length + 1 < mostFiles ? (
            <>
              <div className="actions">
                {relatedScripts(
                  choices,
                  file.data,
                  place.line,
                  problem.log,
                ).map((name) => (
                  <Button
                    key={name}
                    disabled={busy}
                    title={name}
                    onClick={() => add(name)}
                  >
                    {tr("Open {name}", { name: nameOf(name) })}
                  </Button>
                ))}
              </div>
              {choices.length > 0 && (
                <label>
                  {tr("Open another script")}
                  <select
                    value=""
                    disabled={busy}
                    onChange={(event) => add(event.target.value)}
                  >
                    <option value="" disabled>
                      {tr("Choose a script")}
                    </option>
                    {choices.map((name) => (
                      <option key={name}>{name}</option>
                    ))}
                  </select>
                </label>
              )}
            </>
          ) : (
            <p className="small">
              {tr("You can change up to {count} files at a time.", {
                count: mostFiles,
              })}
            </p>
          )}
        </section>
      )}
      {root &&
        problem &&
        addedFiles.map((item, index) => {
          const name = added[index];
          const close = () =>
            setOthers({
              for: scope,
              paths: added.filter((other) => other !== name),
            });
          return item.data ? (
            <EditFile
              key={editor(item.data)}
              file={item.data}
              line={relatedLine(item.data.text, reported ?? "")}
              log={problem.log}
              {...common}
              id={editor(item.data)}
              store={setEdits}
              include={include(item.data)}
              close={close}
            />
          ) : item.isError ? (
            <div key={name} className="stack">
              <Status error>{reason(item.error)}</Status>
              <div className="actions">
                <Button onClick={close}>
                  {tr("Close {name}", { name: nameOf(name) })}
                </Button>
              </div>
            </div>
          ) : null;
        })}
      {added.length > 0 && file.data && (
        <section className="stack" aria-label={tr("Apply together")}>
          <h3>{tr("Apply together")}</h3>
          <p className="small">
            {tr(
              "All selected files are changed together. If one cannot be saved, none is changed. Save these files in your editor first.",
            )}
          </p>
          {ready.length > 0 && (
            <ul>
              {ready.map((edit) => (
                <li key={edit.file.path}>
                  <bdi>{edit.file.path}</bdi>
                </li>
              ))}
            </ul>
          )}
          <div className="actions">
            <Button
              variant="primary"
              disabled={busy || !ready.length}
              onClick={() => void apply(ready)}
            >
              {tr("Apply the selected changes ({count})", {
                count: ready.length,
              })}
            </Button>
          </div>
        </section>
      )}
      {message && <Status error={message.error}>{message.text}</Status>}
      {root && Boolean(changes.data?.length) && (
        <section className="stack" aria-label={tr("Changes made here")}>
          <h3>{tr("Changes made here")}</h3>
          <ul className="ai-changes">
            {changes.data!.map((change) => (
              <li key={change.id}>
                <span>
                  {pathsOf(change)}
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
                      path: pathsOf(change),
                    })}
                    onClick={() =>
                      void run(async () => {
                        await undoChange(change.id);
                        await refresh();
                        return tr(
                          change.more?.length
                            ? "These files are back to how they were before the change: {files}."
                            : "{files} is back to how it was before the change.",
                          { files: pathsOf(change) },
                        );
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
  id,
  store,
  apply,
  include,
  close,
}: {
  file: ProjectFile;
  line: number;
  log: string;
  help?: ErrorHelp;
  model: Model;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  id: string;
  /** Where the card keeps the new version of the whole file. */
  store: Dispatch<SetStateAction<Record<string, CodeEdit | undefined>>>;
  /** Saves only this file. Left out when several scripts are open. */
  apply?: (text: string) => Promise<void>;
  include?: { on: boolean; set: (on: boolean) => void };
  /** Set for another script that the learner opened. */
  close?: () => void;
}) {
  const [draft, showDraft] = useState<{ section: Section; text: string }>();
  const [start, setStart] = useState(line);
  const length = file.text.split(/\r\n|\r|\n/).length;
  function setDraft(next?: { section: Section; text: string }) {
    showDraft(next);
    const text = next && replaceSection(file.text, next.section, next.text);
    store((all) => ({
      ...all,
      [id]: text && text !== file.text ? { file, text } : undefined,
    }));
  }
  // An editor that closes must not leave a change that nobody can see.
  useEffect(
    () => () => store((all) => ({ ...all, [id]: undefined })),
    [store, id],
  );
  const [writing, setWriting] = useState(false);
  const [problem, setProblem] = useState("");
  const stopped = useRef(false);
  const code = useVsCode();
  // The model reads the code once and writes it once, so both must fit.
  const room = Math.min(((model.context - 900) / 2) * 3, 5000);
  const name = nameOf(file.path);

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
      {!close && !canFixCode(model.id) && (
        <p>
          {tr(
            "To get a suggested fix, turn on the Standard or Advanced model under Local AI. Smaller models made too many mistakes in our tests. You can still edit the code yourself.",
          )}
        </p>
      )}
      {close && !draft && length > 90 && (
        <label>
          {tr("Line to change (1 to {count})", { count: length })}
          <input
            type="number"
            min={1}
            max={length}
            value={start || ""}
            onChange={(event) => setStart(Number(event.target.value))}
          />
        </label>
      )}
      <div className="actions">
        {!close && canFixCode(model.id) && (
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
              const section = pickSection(file.text, start);
              setProblem("");
              setDraft({ section, text: section.text });
            }}
          >
            {close ? tr("Edit {name}", { name }) : tr("Edit it myself")}
          </Button>
        )}
        {code.data && (
          <Button
            disabled={busy}
            onClick={() => {
              setProblem("");
              void openInVsCode(file.path, line).catch((error) =>
                setProblem(reason(error)),
              );
            }}
          >
            {tr("Open line {line} in VS Code", { line })}
          </Button>
        )}
        {close && (
          <Button variant="quiet" disabled={busy} onClick={close}>
            {tr("Close {name}", { name })}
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
              {tr(warning)}
            </p>
          ))}
          {include && changed && (
            <label className="bar">
              <input
                type="checkbox"
                checked={include.on}
                onChange={(event) => include.set(event.target.checked)}
              />
              {tr("Include the change to {name}", { name })}
            </label>
          )}
          <p className="small">
            {tr(
              "Read the change before you apply it. Save this file in your editor first.",
            )}
          </p>
          <div className="actions">
            {apply && (
              <Button
                variant="primary"
                disabled={!changed || busy}
                onClick={() =>
                  void apply(
                    replaceSection(file.text, draft.section, draft.text),
                  )
                }
              >
                {tr("Apply to {name}", { name })}
              </Button>
            )}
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
  const id = useId();
  const lines = diffLines(section.text, text, section.from);
  // Show changed lines with three lines around them.
  const near = lines.map((_, index) =>
    lines
      .slice(Math.max(0, index - 3), index + 4)
      .some((l) => l.kind !== "same"),
  );
  return (
    <div>
      <h4 id={id}>{tr("What changes")}</h4>
      <pre className="ai-excerpt" tabIndex={0} aria-labelledby={id}>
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
