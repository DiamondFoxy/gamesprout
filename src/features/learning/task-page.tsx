import { VideoPlayer } from "../video/player";
import { downloadBlob } from "../pro/downloads";
import { withBase } from "../../lib/picture";
import { TaskVideo } from "../video/task-video";
import { msg, rtl, tr } from "../../i18n";
import { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";
import { rememberBridgeItem } from "../engine/bridge";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  CircleHelp,
  Copy,
  Download,
  Flag,
  ListOrdered,
  Lock,
  MapPin,
  Target,
  TriangleAlert,
} from "lucide-react";
import hljs from "highlight.js/lib/core";
import csharp from "highlight.js/lib/languages/csharp";
import bash from "highlight.js/lib/languages/bash";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import xml from "highlight.js/lib/languages/xml";
import cpp from "highlight.js/lib/languages/cpp";
import gml from "highlight.js/lib/languages/gml";
import lua from "highlight.js/lib/languages/lua";
import python from "highlight.js/lib/languages/python";
import { Button, Progress, Slot, inEnglish } from "../../components/ui";
import { EditorPhoto } from "../admin/editor-fields";
import { useAppSettings } from "../account/settings-data";
import { useInlineEditor } from "../admin/inline";
import { fallbackToWeb, localPicture } from "../../lib/picture";
import {
  engineIds,
  engineNames,
  enginesOf,
  passed as passes,
  requiredCorrect,
  shuffled,
  type EngineId,
  type Question,
  type Snippet,
  type StructuredItem,
} from "./structured";
import { useCatalog } from "./catalog";
import type { Path } from "./model";
import { useTermMarks } from "./terms";
import {
  indexEntry,
  itemRoute,
  markDone,
  recordAttempt,
  setPreferredEngine,
  toggleStep,
  useItemEngine,
  useItemResult,
} from "./structured-content";
import "./task-page.css";
hljs.registerLanguage("csharp", csharp);
hljs.registerLanguage("cpp", cpp);
hljs.registerLanguage("gml", gml);
hljs.registerLanguage("lua", lua);
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("json", json);
hljs.registerLanguage("xml", xml);
hljs.registerLanguage("python", python);

const languageNames: Record<Snippet["lang"], string> = {
  csharp: "C#",
  cpp: "C++",
  blueprint: msg("Blueprint nodes"),
  gdscript: "GDScript",
  gdshader: "Godot Shader",
  luau: "Luau",
  gml: "GML",
  events: msg("Events"),
  nodes: msg("Visual Editor nodes"),
  javascript: "JavaScript",
  html: "HTML",
  json: "JSON",
  shell: msg("Terminal"),
  text: msg("Text"),
};
const highlightAs: Partial<Record<Snippet["lang"], string>> = {
  csharp: "csharp",
  cpp: "cpp",
  gdscript: "python",
  gdshader: "cpp",
  luau: "lua",
  gml: "gml",
  javascript: "javascript",
  html: "xml",
  json: "json",
  shell: "bash",
};

const fileEndings: Partial<Record<Snippet["lang"], string>> = {
  csharp: "cs",
  cpp: "cpp",
  gdscript: "gd",
  gdshader: "gdshader",
  luau: "luau",
  gml: "gml",
  javascript: "js",
  html: "html",
  json: "json",
};

/** Clickteam events: a "When:" line starts a row, the other lines are its actions. */
function EventRows({ text }: { text: string }) {
  return (
    <div className="task-events">
      {text.split("\n").map((line, index) => (
        <p
          key={index}
          className={
            line.startsWith("When:")
              ? "task-events-condition"
              : "task-events-action"
          }
        >
          {line}
        </p>
      ))}
    </div>
  );
}

/** The project of a task, so nobody has to build the scenes of older lessons. */
export function ProjectDownload({
  file,
  note,
}: {
  file: string;
  note?: string;
}) {
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    setProblem("");
    try {
      const answer = await fetch(withBase(file));
      if (!answer.ok) throw Error("No project");
      downloadBlob(await answer.blob(), file.split("/").at(-1)!);
    } catch {
      setProblem(tr("The project could not be downloaded. Try again."));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="bar">
      <Button disabled={busy} onClick={() => void download()}>
        <Download size={16} aria-hidden /> {tr("Download the project")}
      </Button>
      <span className="small">
        {note ??
          tr(
            "A ZIP file with the project at the start of this task, and finished.",
          )}
      </span>
      {problem && (
        <span role="alert" className="status error">
          {problem}
        </span>
      )}
    </div>
  );
}

export function CodeSnippet({ snippet }: { snippet: Snippet }) {
  const [copied, setCopied] = useState("");
  const language = highlightAs[snippet.lang];
  // Events are chosen from menus, so there is nothing to copy.
  if (snippet.lang === "events")
    return (
      <div className="task-code">
        <div className="task-code-bar task-events-bar">
          <span>{tr(languageNames.events)}</span>
        </div>
        <div lang="en" dir="ltr">
          <EventRows text={snippet.text} />
        </div>
      </div>
    );
  return (
    <div className="task-code">
      <div className="task-code-bar">
        <span>{tr(languageNames[snippet.lang] ?? snippet.lang)}</span>
        <span className="bar">
          <Button
            variant="quiet"
            onClick={() =>
              void navigator.clipboard.writeText(snippet.text).then(
                () => setCopied(tr("Copied")),
                () => setCopied(tr("Clipboard unavailable")),
              )
            }
          >
            <Copy size={14} aria-hidden /> {copied || tr("Copy")}
          </Button>
          <Button
            variant="quiet"
            aria-label={tr("Download the code")}
            title={tr("Download the code")}
            onClick={() =>
              downloadBlob(
                new Blob([snippet.text], { type: "text/plain;charset=utf-8" }),
                "example." + (fileEndings[snippet.lang] ?? "txt"),
              )
            }
          >
            <Download size={14} aria-hidden />
          </Button>
        </span>
      </div>
      <pre>
        {language ? (
          <code
            className="hljs"
            dangerouslySetInnerHTML={{
              __html: hljs.highlight(snippet.text, { language }).value,
            }}
          />
        ) : (
          <code>{snippet.text}</code>
        )}
      </pre>
    </div>
  );
}

/** On a phone one letter of a label is about 2% of the picture. */
const labelWidth = (label: string) => label.length * 2.2;
/** A long label near the middle fits on neither side, so it begins further left. */
function labelShift(label: string, x: number, w: number) {
  const over = x + labelWidth(label) - 100;
  return over > 0 ? { left: `${(-Math.min(over, x) / w) * 100}%` } : undefined;
}
/** Lime outlines and labels drawn over a real engine screenshot. */
function Highlights({ boxes }: { boxes?: { label: string; box: number[] }[] }) {
  return (
    <>
      {boxes?.map(({ label, box: [x, y, w, h] }) => {
        // A label near the right edge grows to the left.
        const end = x > 60 || (x + labelWidth(label) > 100 && x + w > 50);
        return (
          <span
            key={label + x + y}
            className={
              "task-shot-box" +
              (y < 6 ? " is-top" : "") +
              (end ? " is-end" : "")
            }
            style={{
              left: x + "%",
              top: y + "%",
              width: w + "%",
              height: h + "%",
            }}
            aria-hidden
          >
            <span
              className="task-shot-label"
              style={end ? undefined : labelShift(label, x, w)}
              {...inEnglish}
            >
              {label}
            </span>
          </span>
        );
      })}
    </>
  );
}

/** Numbered lines that match the numbered highlights drawn on a step photo. */
function PhotoCaption({ lines }: { lines?: string[] }) {
  if (!lines?.length) return null;
  return (
    <figcaption>
      <ol className="task-photo-notes">
        {lines.map((line, n) => (
          <li key={n}>
            <span className="task-photo-badge" aria-hidden>
              {n + 1}
            </span>
            <span {...inEnglish}>{line}</span>
          </li>
        ))}
      </ol>
    </figcaption>
  );
}

/** Location chips: "Inspector ▸ Add Component" or a list of trails joined by "then". */
export function Breadcrumbs({ trails }: { trails: string[][] }) {
  return (
    <div className="task-trails">
      {trails.map((trail, index) => (
        <div className="task-trail-row" key={index}>
          {index > 0 && <span className="task-then">{tr("then")}</span>}
          <ol className="task-crumbs" dir="ltr" aria-label={tr("Location")}>
            {trail.map((part, step) => (
              <li key={step}>
                {step > 0 && (
                  <span className="task-crumb-sep" aria-hidden>
                    ▸
                  </span>
                )}
                <span className="task-chip" {...inEnglish}>
                  {part}
                </span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}
const chipsOf = (where: string) => where.split(/\s*▸\s*/).filter(Boolean);

export function EngineTabs({
  engine,
  item,
  label = tr("Engine"),
  vertical = false,
}: {
  engine: EngineId;
  item?: StructuredItem;
  label?: string;
  vertical?: boolean;
}) {
  return (
    <div
      className={vertical ? "task-engines is-vertical" : "task-engines"}
      role="group"
      aria-label={label}
    >
      {engineIds.map((id) => (
        <button
          type="button"
          key={id}
          className="task-pill"
          aria-pressed={engine === id}
          onClick={() => setPreferredEngine(id)}
        >
          <bdi>{tr(engineNames[id])}</bdi>
          {item && !item.where[id]?.available && (
            <span className="task-pill-note"> · {tr("alternative")}</span>
          )}
        </button>
      ))}
    </div>
  );
}

function focusSection(id: string) {
  const heading = document.getElementById(id);
  heading?.focus({ preventScroll: true });
  heading?.scrollIntoView({ block: "start", behavior: "smooth" });
}

type Answer = number | number[] | undefined;
function initialAnswer(question: Question, seed: string): Answer {
  return question.type === "order"
    ? shuffled(
        question.options.map((_, index) => index),
        seed,
      )
    : undefined;
}
const isCorrect = (question: Question, answer: Answer) =>
  question.type === "order"
    ? Array.isArray(answer) && answer.every((value, index) => value === index)
    : answer === question.correct;

export function QuestionCard({
  question,
  index,
  name,
  answer,
  setAnswer,
  graded,
  disabled,
  onReview,
  review,
}: {
  question: Question;
  index: number;
  name: string;
  answer: Answer;
  setAnswer: (answer: Answer) => void;
  graded: boolean;
  disabled: boolean;
  onReview?: () => void;
  /** Where to read it again, when that is not on the same page. */
  review?: ReactNode;
}) {
  const right = graded && isCorrect(question, answer);
  const typeLabel = {
    choice: tr("Multiple choice"),
    truefalse: tr("True or false"),
    location: tr("Where is it?"),
    order: tr("Put in order"),
    spot: tr("Spot the mistake"),
  }[question.type];
  return (
    <div
      className={
        "task-question" + (graded ? (right ? " is-right" : " is-wrong") : "")
      }
    >
      <fieldset disabled={disabled}>
        <legend>
          <span className="task-question-type">
            {index + 1}. {typeLabel}
          </span>
          <span className="task-question-prompt" {...inEnglish}>
            {question.prompt}
          </span>
        </legend>
        {question.code && (
          <pre className="task-question-code">
            <code>{question.code}</code>
          </pre>
        )}
        {question.type === "order" && Array.isArray(answer) ? (
          <ol className="task-order">
            {answer.map((option, position) => (
              <li key={option}>
                <span {...inEnglish}>{question.options[option]}</span>
                <span className="task-order-moves">
                  <Button
                    variant="quiet"
                    aria-label={tr("Move up: {item}", {
                      item: question.options[option],
                    })}
                    disabled={position === 0}
                    onClick={() => {
                      const next = [...answer];
                      [next[position - 1], next[position]] = [
                        next[position],
                        next[position - 1],
                      ];
                      setAnswer(next);
                    }}
                  >
                    <ArrowUp size={14} aria-hidden />
                  </Button>
                  <Button
                    variant="quiet"
                    aria-label={tr("Move down: {item}", {
                      item: question.options[option],
                    })}
                    disabled={position === answer.length - 1}
                    onClick={() => {
                      const next = [...answer];
                      [next[position + 1], next[position]] = [
                        next[position],
                        next[position + 1],
                      ];
                      setAnswer(next);
                    }}
                  >
                    <ArrowDown size={14} aria-hidden />
                  </Button>
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <div className="task-options">
            {question.options.map((option, choice) => (
              <label
                key={choice}
                className={
                  "task-option" +
                  (graded && choice === question.correct ? " is-answer" : "")
                }
              >
                <input
                  type="radio"
                  name={name}
                  checked={answer === choice}
                  onChange={() => setAnswer(choice)}
                />
                <span {...inEnglish}>{option}</span>
              </label>
            ))}
          </div>
        )}
      </fieldset>
      {graded && (
        <div className="task-feedback" role="status">
          <strong>{right ? tr("✓ Correct.") : tr("✗ Not quite.")}</strong>{" "}
          <span {...inEnglish}>{question.explanation}</span> {!right && review}
          {!right && onReview && (
            <button type="button" className="task-link" onClick={onReview}>
              {question.review > 0
                ? tr("Review step {n}", { n: question.review })
                : tr("Review where to find it")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export interface PassResult {
  firstTry: boolean;
  correct: number;
  total: number;
}

/** Where to go on from a glossary term: other terms, courses and tasks. */
function TermLinks({
  item,
  paths,
  withTasks,
}: {
  item: StructuredItem;
  paths: Path[];
  withTasks: boolean;
}) {
  const lists = [
    [
      tr("Related terms"),
      (item.related ?? []).map((id) => [itemRoute(id), indexEntry(id)?.title]),
    ],
    [
      tr("Related courses"),
      (item.courses ?? []).map((id) => [
        "/paths/" + id,
        paths.find((path) => path.id === id)?.title,
      ]),
    ],
    [
      tr("Used in these tasks"),
      withTasks
        ? item.links.map((id) => [itemRoute(id), indexEntry(id)?.title])
        : [],
    ],
  ] as const;
  return (
    <div className="term-links">
      {lists.map(([title, links]) => {
        const shown = links.filter(([, label]) => label);
        return shown.length ? (
          <div key={title}>
            <h3>{title}</h3>
            <ul className="task-used">
              {shown.map(([to, label]) => (
                <li key={to}>
                  <Link to={to!} {...inEnglish}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null;
      })}
    </div>
  );
}

/**
 * The shared page for a Tutorial task, Chapter step or Glossary term:
 * ① what · ② where · ③ how · ④ questions, with a sticky section menu.
 */
export function TaskPage({
  item,
  heading,
  aside,
  next,
  reportTask,
  onPass,
  onFail,
  footer,
  engineMenu = false,
}: {
  item: StructuredItem;
  heading?: ReactNode;
  aside?: ReactNode;
  next?: { to: string; label: string };
  reportTask: string;
  /** Awards the reward and returns the message shown under the result. */
  onPass?: (result: PassResult) => string | void;
  onFail?: () => void;
  footer?: ReactNode;
  /** Choose the engine from the left menu instead of the tabs in ②. */
  engineMenu?: boolean;
}) {
  const glossary = item.kind === "glossary";
  const assistantOn = useAppSettings().data.assistant.enabled;
  const engine = useItemEngine(item);
  const engines = enginesOf(item);
  useEffect(() => {
    rememberBridgeItem(item.id);
  }, [item.id]);
  const result = useItemResult(item.id);
  const editor = useInlineEditor();
  const editing = Boolean(editor && !editor.preview);
  const where = item.where[engine];
  const how = item.how[engine];
  const steps = how?.steps ?? [];
  const checked = (result.checked[engine] ?? []).filter(
    (n) => n < steps.length,
  );
  const stepsDone = steps.length > 0 && checked.length === steps.length;
  // A term without instructions for the engines: only an explanation and questions.
  const plain = engines.length === 0;
  const unlocked = plain || stepsDone || result.done || result.passed;
  const seed = item.id + ":" + engine;
  const image = Boolean(item.what.image || !plain || editing);
  const [answers, setAnswers] = useState<Answer[]>(() =>
    item.questions.map((question, index) =>
      initialAnswer(question, item.id + ":" + index),
    ),
  );
  const [graded, setGraded] = useState(false);
  const [message, setMessage] = useState("");
  const correct = item.questions.filter((question, index) =>
    isCorrect(question, answers[index]),
  ).length;
  const total = item.questions.length;
  const ready = answers.every((answer) => answer !== undefined);
  const anchor = (part: string) => item.id + "-" + part;
  const photo = (field: string) => ({
    scope: "learning",
    item: item.id,
    field,
  });
  const mark = useTermMarks(
    [
      item.what.goal,
      item.what.why,
      item.detail,
      item.example,
      item.what.result,
      where?.notes,
      ...steps.flatMap((step) => [step.action, step.see]),
      how?.check,
      ...(how?.mistakes ?? []).flatMap(({ problem, fix }) => [problem, fix]),
    ],
    glossary ? item.id : undefined,
  );
  const paths = useCatalog(glossary).data.paths;
  const sections = (
    [
      ["what", glossary ? tr("What it is") : tr("What to do"), Target],
      ["where", tr("Where to find it"), MapPin],
      ["how", glossary ? tr("How to use it") : tr("How to do it"), ListOrdered],
      ["questions", tr("Questions"), CircleHelp],
    ] as const
  ).filter(([key]) => !plain || key === "what" || key === "questions");
  const number = (key: string) =>
    "①②③④"[sections.findIndex(([name]) => name === key)];
  const progress =
    (checked.length + (result.passed ? total : 0)) /
    Math.max(1, steps.length + total);
  const links = useMemo(
    () =>
      item.links
        .map((id) => ({ id, entry: indexEntry(id) }))
        .filter((link) => link.entry),
    [item.links],
  );

  function grade() {
    const pass = passes(correct, total);
    const firstTry = recordAttempt(item.id, correct, total, pass);
    setGraded(true);
    if (pass) {
      const note = result.passed
        ? tr("You already earned this reward.")
        : onPass?.({ firstTry, correct, total });
      setMessage(
        [
          tr("Passed!"),
          firstTry && !result.passed && tr("First-try bonus applied."),
          note,
        ]
          .filter(Boolean)
          .join(" "),
      );
    } else {
      onFail?.();
      setMessage(
        tr(
          "You need {count} of {total} to pass. Review the steps and try again.",
          { count: requiredCorrect(total), total },
        ),
      );
    }
  }
  function retry() {
    setGraded(false);
    setMessage("");
    setAnswers(
      item.questions.map((question, index) =>
        initialAnswer(question, item.id + ":" + index + ":" + result.attempts),
      ),
    );
  }

  return (
    <div className="task-layout">
      <nav className="task-menu card" aria-label={tr("Task sections")}>
        {engineMenu && (
          <div className="task-engine-menu">
            <small className="task-engine-menu-title">{tr("Engine")}</small>
            <EngineTabs engine={engine} item={item} vertical />
          </div>
        )}
        <div className="task-menu-progress">
          <small>
            {result.passed
              ? tr("Complete ✓")
              : tr("{percent}% complete", {
                  percent: Math.round(progress * 100),
                })}
          </small>
          <Progress value={progress * 100} label={tr("Task progress")} />
        </div>
        <ol className="task-menu-list">
          {sections.map(([key, label, Icon]) => {
            const state =
              key === "how"
                ? checked.length + "/" + steps.length
                : key === "questions"
                  ? result.passed
                    ? "✓"
                    : unlocked
                      ? tr("Ready")
                      : tr("Locked")
                  : "";
            return (
              <li key={key}>
                <button
                  type="button"
                  className="task-menu-item"
                  onClick={() => focusSection(anchor(key))}
                >
                  <span className="task-menu-num" aria-hidden>
                    {number(key)}
                  </span>
                  <Icon size={15} aria-hidden />
                  <span className="task-menu-label">{label}</span>
                  {state && <small className="task-menu-state">{state}</small>}
                </button>
              </li>
            );
          })}
        </ol>
        {assistantOn && (
          <Link
            className="text-link task-ask"
            to={
              "/assistant?item=" +
              encodeURIComponent(item.id) +
              (engine === "visual" ? "" : "&engine=" + engine)
            }
          >
            {tr("Ask the AI Assistant")}
          </Link>
        )}
        {aside}
      </nav>
      <div className="task-body">
        {heading}

        <section className="card task-section" aria-labelledby={anchor("what")}>
          <h2 className="task-section-title" id={anchor("what")} tabIndex={-1}>
            <span className="task-num" aria-hidden>
              ①
            </span>
            <Target size={18} aria-hidden />
            {glossary ? tr("WHAT IT IS") : tr("WHAT TO DO")}
          </h2>
          <p className="task-goal" {...inEnglish}>
            {mark(item.what.goal)}
          </p>
          <div className={image ? "task-what-grid" : ""}>
            <div className="stack">
              {glossary && item.arabic && (
                <p className="muted small">
                  {tr("In Arabic:")} <bdi lang="ar">{item.arabic}</bdi>
                </p>
              )}
              {item.what.why && (
                <div>
                  <h3>{tr("Why it matters")}</h3>
                  <p {...inEnglish}>{mark(item.what.why)}</p>
                </div>
              )}
              {glossary && item.detail && (
                <div>
                  <h3>{tr("In more detail")}</h3>
                  <p {...inEnglish}>{mark(item.detail)}</p>
                </div>
              )}
              {glossary && item.example && (
                <div>
                  <h3>{tr("Example")}</h3>
                  <p {...inEnglish}>{mark(item.example)}</p>
                </div>
              )}
              {!glossary && (
                <div>
                  <h3>{tr("End result")}</h3>
                  <p {...inEnglish}>{mark(item.what.result)}</p>
                </div>
              )}
            </div>
            {image && (
              <EditorPhoto
                target={photo("what/image")}
                name={glossary ? "term_picture" : "end_result"}
                size="1000×560"
                src={item.what.image}
              />
            )}
          </div>
          {glossary && (
            <TermLinks item={item} paths={paths} withTasks={plain} />
          )}
          {!glossary && (
            <dl className="task-info">
              <div>
                <dt>{tr("Difficulty")}</dt>
                <dd>{tr(item.what.difficulty)}</dd>
              </div>
              <div>
                <dt>{tr("Time")}</dt>
                <dd>{tr("{minutes} min", { minutes: item.what.minutes })}</dd>
              </div>
              <div>
                <dt>{tr("Reward")}</dt>
                <dd>{tr("+{xp} XP · +{gems} gems", item.what.reward)}</dd>
              </div>
              <div>
                <dt>{tr("Engines")}</dt>
                <dd>
                  {engines
                    .filter((id) => item.where[id]?.available)
                    .map((id, n) => (
                      <Fragment key={id}>
                        {n > 0 && (rtl() ? "، " : ", ")}
                        <bdi>{tr(engineNames[id])}</bdi>
                      </Fragment>
                    ))}
                </dd>
              </div>
              <div>
                <dt>{tr("Prerequisites")}</dt>
                {item.what.prerequisites.join() === "None" ? (
                  <dd>{tr("None")}</dd>
                ) : (
                  <dd {...inEnglish}>{item.what.prerequisites.join(", ")}</dd>
                )}
              </div>
            </dl>
          )}
        </section>

        {!plain && (
          <>
            <section
              className="card task-section"
              aria-labelledby={anchor("where")}
            >
              <h2
                className="task-section-title"
                id={anchor("where")}
                tabIndex={-1}
              >
                <span className="task-num" aria-hidden>
                  ②
                </span>
                <MapPin size={18} aria-hidden />
                {tr("WHERE TO FIND IT")}
              </h2>
              {engineMenu ? (
                <p className="muted small">
                  {tr("Showing")}{" "}
                  <strong>
                    <bdi>{tr(engineNames[engine])}</bdi>
                  </strong>
                  . {tr("Change the engine in the task menu.")}
                </p>
              ) : engines.length > 1 ? (
                <EngineTabs engine={engine} item={item} />
              ) : (
                <p className="muted small">
                  {tr("This lesson is only for")}{" "}
                  <strong>
                    <bdi>{tr(engineNames[engine])}</bdi>
                  </strong>
                  .
                </p>
              )}
              {where && (
                <div className="stack">
                  {!where.available && (
                    <p className="task-note">
                      <strong>
                        {tr("Not built into {engine}.", {
                          engine: tr(engineNames[engine]),
                        })}
                      </strong>{" "}
                      {tr("Closest alternative:")}{" "}
                      <span {...inEnglish}>{where.notes}</span>
                    </p>
                  )}
                  <p className="task-name">
                    {glossary &&
                      tr("In {engine} it is called", {
                        engine: tr(engineNames[engine]),
                      }) + " "}
                    <strong {...inEnglish}>{where.name}</strong>
                    {!where.verified && (
                      <span className="task-warn">
                        <TriangleAlert size={14} aria-hidden />{" "}
                        {tr("Check in your version")}
                      </span>
                    )}
                  </p>
                  <Breadcrumbs trails={where.breadcrumb} />
                  {where.available && where.notes && (
                    <p {...inEnglish}>{mark(where.notes)}</p>
                  )}
                  <figure className="task-shot">
                    <div className="task-shot-frame">
                      <EditorPhoto
                        target={photo("where/" + engine + "/image")}
                        name={engine + "_panel"}
                        size="1000×560"
                        src={where.image}
                        alt={tr(
                          "{engine} editor with the {panel} highlighted",
                          {
                            engine: tr(engineNames[engine]),
                            panel: where.panel,
                          },
                        )}
                      />
                      {where.image && <Highlights boxes={where.highlight} />}
                    </div>
                    <figcaption>
                      <span className="task-highlight" aria-hidden />
                      {tr("Highlighted panel:")}{" "}
                      <strong {...inEnglish}>{where.panel}</strong>
                    </figcaption>
                  </figure>
                  {where.docs && (
                    <a href={where.docs} target="_blank" rel="noreferrer">
                      {tr("Official {engine} documentation", {
                        engine: tr(engineNames[engine]),
                      })}
                    </a>
                  )}
                </div>
              )}
            </section>

            <section
              className="card task-section"
              aria-labelledby={anchor("how")}
            >
              <h2
                className="task-section-title"
                id={anchor("how")}
                tabIndex={-1}
              >
                <span className="task-num" aria-hidden>
                  ③
                </span>
                <ListOrdered size={18} aria-hidden />
                {glossary ? tr("HOW TO USE IT") : tr("HOW TO DO IT")}
              </h2>
              <p className="muted small">
                {tr("Steps for")}{" "}
                <strong>
                  <bdi>{tr(engineNames[engine])}</bdi>
                </strong>
                .{" "}
                {tr("Tick each step as you finish it; your progress is saved.")}
              </p>
              <TaskVideo item={item} engine={engine} />
              {/* Lessons for all engines have files for Godot only. */}
              {item.project && (item.engines || engine === "godot") && (
                <ProjectDownload file={item.project} />
              )}
              <ol className="task-steps">
                {steps.map((step, index) => {
                  const done = checked.includes(index);
                  return (
                    <li
                      key={seed + index}
                      className={done ? "is-done" : ""}
                      id={anchor("step-" + (index + 1))}
                      tabIndex={-1}
                    >
                      <label className="task-step-check">
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={(event) =>
                            toggleStep(
                              item.id,
                              engine,
                              index,
                              event.target.checked,
                            )
                          }
                        />
                        <span className="task-step-num" aria-hidden>
                          {index + 1}
                        </span>
                        <span {...inEnglish}>{mark(step.action)}</span>
                      </label>
                      <div className="task-step-body">
                        <ol
                          className="task-crumbs small"
                          dir="ltr"
                          aria-label={tr("Location")}
                        >
                          <MapPin size={13} aria-hidden />
                          {chipsOf(step.where).map((part, n) => (
                            <li key={n}>
                              {n > 0 && (
                                <span className="task-crumb-sep" aria-hidden>
                                  ▸
                                </span>
                              )}
                              <span className="task-chip" {...inEnglish}>
                                {part}
                              </span>
                            </li>
                          ))}
                        </ol>
                        {(step.image || editing) && (
                          <figure className="task-step-photo">
                            <div className="task-shot-frame">
                              <EditorPhoto
                                target={photo(
                                  "how/" +
                                    engine +
                                    "/steps/" +
                                    index +
                                    "/image",
                                )}
                                name={"step_" + (index + 1)}
                                size="1000×560"
                                src={step.image}
                                alt={tr("Step {n}: {title}", {
                                  n: index + 1,
                                  title: step.action,
                                })}
                              />
                              {step.image && (
                                <Highlights boxes={step.highlight} />
                              )}
                            </div>
                            <PhotoCaption lines={step.caption} />
                          </figure>
                        )}
                        {step.more?.map((extra, n) => (
                          <figure className="task-step-photo" key={extra.image}>
                            <Slot
                              name={"step_" + (index + 1) + "_" + (n + 2)}
                              size="1000×560"
                              src={extra.image}
                              alt={tr("Step {n}, photo {photo}: {title}", {
                                n: index + 1,
                                photo: n + 2,
                                title: extra.caption[0] ?? step.action,
                              })}
                            />
                            <PhotoCaption lines={extra.caption} />
                          </figure>
                        ))}
                        {step.code && <CodeSnippet snippet={step.code} />}
                        {step.see && (
                          <p className="task-see">
                            <Check size={14} aria-hidden />{" "}
                            <span>
                              {tr("You should now see:")}{" "}
                              <span {...inEnglish}>{mark(step.see)}</span>
                            </span>
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
              {how?.code && <CodeSnippet snippet={how.code} />}
              {how?.video && (
                <figure className="task-video">
                  <div className="video-box">
                    <VideoPlayer
                      id={["task", item.id, engine].join(":")}
                      title={tr("Video: {title}", { title: item.title })}
                      sources={[{ src: localPicture(how.video.src)! }]}
                      poster={localPicture(how.video.poster)}
                      preload="metadata"
                      item={{ id: item.id, engine }}
                      silent
                      onError={fallbackToWeb(how.video.src)}
                    />
                  </div>
                  <figcaption>
                    <strong>{tr("Watch the result.")}</strong>{" "}
                    <span {...inEnglish}>{how.video.caption}</span>
                  </figcaption>
                </figure>
              )}
              {how?.check && (
                <p className="task-see">
                  <Check size={14} aria-hidden />{" "}
                  <span>
                    <strong>{tr("Check it worked:")}</strong>{" "}
                    <span {...inEnglish}>{mark(how.check)}</span>
                  </span>
                </p>
              )}
              <div className="task-steps-done">
                <span role="status">
                  {tr("{count} of {total} steps done", {
                    count: checked.length,
                    total: steps.length,
                  })}
                </span>
                <Button
                  variant="primary"
                  disabled={stepsDone}
                  onClick={() => {
                    markDone(item.id, engine, steps.length);
                    focusSection(anchor("questions"));
                  }}
                >
                  {tr("I've done it")}
                </Button>
              </div>
              {how?.mistakes.length ? (
                <div className="task-mistakes">
                  <h3>{tr("Common mistakes")}</h3>
                  <ul>
                    {how.mistakes.map((mistake, index) => (
                      <li key={index}>
                        <span className="task-problem" {...inEnglish}>
                          {mark(mistake.problem)}
                        </span>
                        <ArrowRight size={14} aria-hidden />
                        <span {...inEnglish}>{mark(mistake.fix)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {item.practice && (
                <p className="task-practice">
                  <strong>{tr("Try it in the app:")}</strong>{" "}
                  <Link className="button" to={item.practice.to}>
                    <span {...inEnglish}>{item.practice.label}</span>
                  </Link>
                </p>
              )}
              {glossary && links.length > 0 && (
                <div>
                  <h3>{tr("Used in these tasks")}</h3>
                  <ul className="task-used">
                    {links.map(({ id, entry }) => (
                      <li key={id}>
                        <Link to={itemRoute(id)} {...inEnglish}>
                          {entry?.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </>
        )}

        <section
          className="card task-section"
          aria-labelledby={anchor("questions")}
        >
          <h2
            className="task-section-title"
            id={anchor("questions")}
            tabIndex={-1}
          >
            <span className="task-num" aria-hidden>
              {number("questions")}
            </span>
            <CircleHelp size={18} aria-hidden />
            {tr("QUESTIONS")}
          </h2>
          {!unlocked ? (
            <p className="task-locked">
              <Lock size={15} aria-hidden />{" "}
              {tr(
                "Finish the steps first. Tick every step or press “I've done it” to unlock {total} questions.",
                { total },
              )}
            </p>
          ) : (
            <p className="muted small">
              {tr(
                "Answer {total} questions. Pass with {count} of {total}. Passing on the first try earns a 1.5× bonus.",
                { total, count: requiredCorrect(total) },
              )}
              {result.passed &&
                " " +
                  tr("Passed ✓ · best {count} of {total}.", {
                    count: result.best,
                    total: result.total,
                  })}
            </p>
          )}
          <div className="task-questions">
            {item.questions.map((question, index) => (
              <QuestionCard
                key={index + ":" + result.attempts}
                question={question}
                index={index}
                name={item.id + "-q" + index}
                answer={answers[index]}
                setAnswer={(answer) =>
                  setAnswers((current) =>
                    current.map((value, n) => (n === index ? answer : value)),
                  )
                }
                graded={graded}
                disabled={!unlocked || graded}
                onReview={() =>
                  focusSection(
                    question.review > 0
                      ? anchor(
                          "step-" + Math.min(question.review, steps.length),
                        )
                      : anchor(plain ? "what" : "where"),
                  )
                }
              />
            ))}
          </div>
          <div className="task-steps-done">
            {graded ? (
              <>
                <strong role="status">
                  {tr("{count} of {total} correct", { count: correct, total })}
                </strong>
                <Button onClick={retry}>{tr("Try again")}</Button>
              </>
            ) : (
              <Button
                variant="primary"
                disabled={!unlocked || !ready}
                onClick={grade}
              >
                {tr("Check answers")}
              </Button>
            )}
          </div>
          {message && (
            <p className="status" role="status">
              {message}
            </p>
          )}
        </section>

        {footer}
        <section className="card task-summary" aria-label={tr("Task summary")}>
          <div>
            <h2>{tr("Summary")}</h2>
            <p {...inEnglish}>
              {glossary ? item.title + ": " : ""}
              {item.what.goal}
            </p>
            <p className="muted small">
              {!plain &&
                tr("{count} of {total} steps", {
                  count: checked.length,
                  total: steps.length,
                }) + " · "}
              {result.passed
                ? tr("Questions passed ({count}/{total})", {
                    count: result.best,
                    total: result.total,
                  })
                : result.attempts
                  ? tr("Questions not passed yet")
                  : tr("Questions not tried yet")}
            </p>
          </div>
          <div className="task-summary-actions">
            {next && (
              <Link className="button primary" to={next.to}>
                {next.label} <ArrowRight size={15} aria-hidden />
              </Link>
            )}
            <Link
              className="button quiet"
              to={"/help/bug?task=" + encodeURIComponent(reportTask)}
            >
              <Flag size={14} aria-hidden />{" "}
              {tr("Report a mistake in this task")}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
