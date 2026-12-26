import { VideoPlayer } from "../video/player";
import { rtl, tr } from "../../i18n";
import { InlineText, useDraftValue } from "../admin/inline";
import { CourseUnlock } from "../rewards/course-unlock";
import { useCourseLock } from "../rewards/earned";
import { CodeSnippet, TaskPage } from "./task-page";
import {
  tutorialItemId,
  useLearningResults,
  useStructuredItem,
} from "./structured-content";
import { awardTask } from "../rewards/service";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SignInLink } from "../account/signin";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import "highlight.js/styles/github-dark.css";
import {
  Badge,
  Button,
  Card,
  Heading,
  Locked,
  Progress,
  Status,
  inEnglish,
} from "../../components/ui";
import { LessonText } from "../../components/lesson-text";
import { useSession } from "../account/session";
import { QuestionCard } from "../knowledge/screen";
import { passesFinal } from "../knowledge/model";
import { useKnowledge } from "../knowledge/service";
import { saveOffline } from "../pro/offline";
import { useCatalog, useLesson } from "./catalog";
import { activityKey, useProgress } from "./progress";
import { canRead, type Role, type Term } from "./model";
import { fallbackToWeb, localPicture } from "../../lib/picture";

export function LessonContent({
  id,
  role,
  renderGlossary,
  initialStep,
}: {
  id: string;
  initialStep?: number;
  role: Role;
  renderGlossary: (text: string, terms: Term[]) => ReactNode;
}) {
  const session = useSession((s) => s.user);
  const [selectedStep, setStep] = useState<{ lesson: string; step: number }>();
  const [choice, setChoice] = useState<number>();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const { data, isError } = useCatalog();
  const path = data?.paths.find((p) =>
    p.lessons.some((lesson) => lesson.id === id),
  );
  const summary = path?.lessons.find((lesson) => lesson.id === id);
  const locked = useCourseLock();
  const allowed = Boolean(
    path && summary && canRead(role, path.pro || summary.pro) && !locked(path),
  );
  const lesson = useLesson(allowed ? id : "");
  const { activities, resume, record, position, ready } = useProgress();
  const lastOpened = useRef<string>();
  const assessments = useKnowledge(allowed ? id : undefined);
  const step = Math.max(
    0,
    Math.min(
      (lesson.data?.steps.length ?? 1) - 1,
      selectedStep?.lesson === id
        ? selectedStep.step
        : (initialStep ?? (position?.lesson === id ? position.step : 0)),
    ),
  );
  const stepText = useDraftValue(
    { scope: "lessons", item: id, field: "steps/" + step + "/text" },
    lesson.data?.steps[step]?.text ?? "",
  );
  const { item } = useStructuredItem(
    allowed && lesson.data ? tutorialItemId(id, step) : undefined,
  );
  const taskResults = useLearningResults((state) => state.items);
  const lessonTitle = useDraftValue(
    { scope: "lessons", item: id, field: "title" },
    lesson.data?.title ?? "",
  );
  useEffect(() => {
    if (!ready || !allowed || !lesson.data || lastOpened.current === id) return;
    lastOpened.current = id;
    if (initialStep !== undefined || position?.lesson !== id) resume(id, step);
  }, [id, initialStep, step, resume, allowed, lesson.data, position, ready]);
  if (isError)
    return <Status error>{tr("Could not load lesson information.")}</Status>;
  if (!data || (allowed && lesson.isPending))
    return <div className="skeleton" aria-label={tr("Loading lesson")} />;
  if (!path || !summary) return <Heading title={tr("Lesson not found")} />;
  if (locked(path))
    return (
      <>
        <Heading title={summary.title} subtitle={path.title} content />
        <CourseUnlock path={path} />
      </>
    );
  if (!allowed)
    return (
      <>
        <Heading
          title={tr("Advanced lesson")}
          subtitle={tr("The Student, Plus and Pro plans open this lesson.")}
        />
        {role === "guest" && (
          <SignInLink className="button">
            {tr("Sign in to open this lesson")}
          </SignInLink>
        )}
        <Link className="button primary" to="/pro">
          <Locked />
        </Link>
      </>
    );
  if (!lesson.data)
    return (
      <Status error>
        {tr("Lesson content is unavailable. Reconnect and try again.")}
      </Status>
    );
  const content = lesson.data;
  const current = content.steps[step];
  function selectStep(index: number) {
    setStep({ lesson: id, step: index });
    resume(id, index);
  }
  const stepChecks = (i: number) =>
    assessments.questions.filter(
      (q) => q.scope === "step" && q.step_index === i,
    );
  const isStepPassed = (i: number) =>
    Boolean(activities[activityKey({ lesson: id, kind: "step", index: i })]) ||
    Boolean(taskResults[tutorialItemId(id, i)]?.passed) ||
    (stepChecks(i).length > 0 &&
      stepChecks(i).every((q) => assessments.stats[q.id]?.correct));
  const allSteps = content.steps.every((_, i) => isStepPassed(i));
  const finals = assessments.questions.filter((q) => q.scope === "final");
  const answered = finals.filter(
    (q) => assessments.stats[q.id]?.correct,
  ).length;
  const structured = assessments.questions.length > 0;
  const quiz = activities[activityKey({ lesson: id, kind: "quiz", index: 0 })];
  const completed =
    Boolean(
      activities[activityKey({ lesson: id, kind: "complete", index: 0 })],
    ) ||
    (allSteps && passesFinal(finals.length, answered));
  const previous = path.lessons[path.lessons.findIndex((l) => l.id === id) - 1];
  const next = path.lessons[path.lessons.findIndex((l) => l.id === id) + 1];
  async function legacy(kind: "step" | "quiz" | "complete", index: number) {
    setBusy(true);
    setStatus("");
    try {
      if (
        kind === "quiz" &&
        typeof content.quiz.answer === "number" &&
        choice !== content.quiz.answer
      ) {
        setStatus(tr("Try again. Compare the outcome with what you expected."));
        return;
      }
      await record({
        lesson: id,
        kind,
        index,
        choice: kind === "quiz" ? choice : undefined,
      });
      setStatus(
        kind === "complete"
          ? tr("Lesson completed.")
          : kind === "step"
            ? tr("Step completed.")
            : tr("Quiz passed."),
      );
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : tr("Could not save progress."),
      );
    } finally {
      setBusy(false);
    }
  }
  function credit(
    idOfQuestion: string,
    correct: boolean,
    phase: "step" | "final",
  ) {
    if (!correct) return;
    const collection = phase === "step" ? stepChecks(step) : finals;
    const count = collection.filter(
      (q) => idOfQuestion === q.id || assessments.stats[q.id]?.correct,
    ).length;
    if (phase === "step" && collection.length === count)
      void record({ lesson: id, kind: "step", index: step });
    if (phase === "final" && passesFinal(collection.length, count)) {
      void record({
        lesson: id,
        kind: "quiz",
        index: 0,
        choice: content.quiz.answer,
      }).then(() => record({ lesson: id, kind: "complete", index: 0 }));
    }
  }
  return (
    <>
      <Link to={"/paths/" + path.id} className="muted small">
        {rtl() ? "→" : "←"} <span {...inEnglish}>{path.title}</span>
      </Link>
      <Heading
        title={lessonTitle}
        subtitle={tr("{minutes} min", { minutes: content.duration })}
        content="title"
      >
        <div className="bar">
          <Badge pro={path.pro || content.pro} />
          <InlineText
            target={{ scope: "lessons", item: id, field: "title" }}
            value={content.title}
            buttonOnly
          />
          <Link to="/review" className="button">
            {tr("Review mistakes")}
          </Link>
          {session && (
            <Button
              onClick={() => {
                try {
                  saveOffline(session.id, content);
                  setStatus(tr("Lesson text saved for offline use."));
                } catch {
                  setStatus(tr("Could not save the lesson on this device."));
                }
              }}
            >
              {tr("Save offline")}
            </Button>
          )}
        </div>
      </Heading>
      {item ? (
        <TaskPage
          key={item.id}
          item={item}
          heading={
            <section className="card task-section" id="lesson-step">
              <p className="muted small">
                {tr("Step {step} of {count}", {
                  step: step + 1,
                  count: content.steps.length,
                })}
              </p>
              <h2 {...inEnglish}>
                <InlineText
                  value={current.title}
                  target={{
                    scope: "lessons",
                    item: id,
                    field: "steps/" + step + "/title",
                  }}
                />
              </h2>
              <p className="lesson-text" {...inEnglish}>
                <LessonText
                  text={stepText}
                  part={(text) => renderGlossary(text, data.glossary)}
                />
              </p>
              <InlineText
                value={current.text}
                buttonOnly
                target={{
                  scope: "lessons",
                  item: id,
                  field: "steps/" + step + "/text",
                }}
              />
              {current.image && (
                <img
                  className="slot image lesson-step-photo"
                  src={localPicture(current.image)}
                  onError={fallbackToWeb(current.image)}
                  alt={tr("Step {n}: {title}", {
                    n: step + 1,
                    title: current.title,
                  })}
                  loading="lazy"
                  decoding="async"
                />
              )}
              {current.code && (
                <CodeSnippet
                  snippet={{
                    lang: current.language === "csharp" ? "csharp" : "text",
                    text: current.code,
                  }}
                />
              )}
              {content.video && (
                <div className="video-box">
                  <VideoPlayer
                    id={"lesson:" + id}
                    title={tr("Video: {title}", { title: content.title })}
                    sources={[{ src: content.video }]}
                    preload="metadata"
                  />
                </div>
              )}
            </section>
          }
          aside={
            <div className="task-aside">
              <h2>{tr("Lesson steps")}</h2>
              {content.steps.map((entry, i) => (
                <button
                  type="button"
                  key={i}
                  aria-current={i === step ? "step" : undefined}
                  disabled={
                    i > 0 &&
                    !content.steps.slice(0, i).every((_, n) => isStepPassed(n))
                  }
                  onClick={() => selectStep(i)}
                >
                  {isStepPassed(i) ? <Check size={14} /> : i + 1 + "."}{" "}
                  <span {...inEnglish}>{entry.title}</span>
                </button>
              ))}
            </div>
          }
          next={
            step + 1 < content.steps.length
              ? {
                  to: "/lesson/" + id + "?step=" + (step + 2),
                  label: tr("Next task"),
                }
              : next
                ? { to: "/lesson/" + next.id, label: tr("Next task") }
                : undefined
          }
          reportTask={`${lessonTitle}, step ${step + 1}: ${item.title}`}
          onPass={({ firstTry }) => {
            if (!isStepPassed(step)) void legacy("step", step);
            const earned = awardTask(
              item.id,
              item.what.reward.xp,
              item.what.reward.gems,
              firstTry,
            );
            return earned
              ? tr("+{xp} XP · +{gems} gems. Step completed.", earned)
              : tr("Step completed.");
          }}
        />
      ) : (
        <div className="skeleton" aria-label={tr("Loading task")} />
      )}
      <div className="stack lesson-checks">
        {assessments.loading ? (
          <p role="status">{tr("Loading knowledge checks…")}</p>
        ) : assessments.error ? (
          <Status error>
            {tr(
              "Could not load the knowledge checks. Reconnect and try again.",
            )}
          </Status>
        ) : (
          stepChecks(step).length > 0 && (
            <Card className="lesson-question-group">
              <h3>{tr("Step knowledge check")}</h3>
              {stepChecks(step).map((question) => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  stats={assessments.stats[question.id]}
                  submit={assessments.submit}
                  review="#lesson-step"
                  onAnswer={(correct) => credit(question.id, correct, "step")}
                />
              ))}
            </Card>
          )
        )}
        {structured ? (
          <Card>
            <h2>{tr("Final quiz")}</h2>
            {!allSteps ? (
              <p>
                {tr("Pass the questions in each step to unlock this quiz.")}
              </p>
            ) : finals.length > 0 ? (
              <div className="lesson-question-group">
                <p>
                  {tr("{count} of {total} correct · Pass with 70% or higher.", {
                    count: answered,
                    total: finals.length,
                  })}
                </p>
                <Progress
                  value={(100 * answered) / finals.length}
                  label={tr("Final quiz score")}
                />
                {finals.map((question) => (
                  <QuestionCard
                    key={question.id}
                    question={question}
                    stats={assessments.stats[question.id]}
                    submit={assessments.submit}
                    review="#lesson-step"
                    onAnswer={(correct) =>
                      credit(question.id, correct, "final")
                    }
                  />
                ))}
              </div>
            ) : (
              <p>{tr("This lesson has no final questions yet.")}</p>
            )}
          </Card>
        ) : (
          !assessments.loading &&
          !assessments.error && (
            <Card>
              <h2>{tr("Lesson quiz")}</h2>
              <fieldset>
                <legend {...inEnglish}>{content.quiz.question}</legend>
                {content.quiz.choices.map((c, i) => (
                  <label className="list-item bar" key={i}>
                    <input
                      type="radio"
                      name="quiz"
                      disabled={Boolean(quiz) || !allSteps}
                      checked={(quiz?.choice ?? choice) === i}
                      onChange={() => setChoice(i)}
                    />
                    <span {...inEnglish}>{c}</span>
                  </label>
                ))}
              </fieldset>
              <Button
                disabled={
                  busy || !allSteps || choice === undefined || Boolean(quiz)
                }
                onClick={() => void legacy("quiz", 0)}
              >
                {quiz ? tr("Quiz passed") : tr("Check answer")}
              </Button>
            </Card>
          )
        )}
      </div>
      {status && <Status>{status}</Status>}
      <div className="actions">
        {previous && (
          <Link className="button" to={"/lesson/" + previous.id}>
            {tr("Previous")}
          </Link>
        )}
        {completed ? (
          <span className="button" role="status">
            <Check size={15} /> {tr("Lesson completed")}
          </span>
        ) : (
          !structured && (
            <Button
              variant="primary"
              disabled={busy || !allSteps || !quiz}
              onClick={() => void legacy("complete", 0)}
            >
              {tr("Mark Complete")}
            </Button>
          )
        )}
        {next && (
          <Link className="button" to={"/lesson/" + next.id}>
            {tr("Next lesson")}
          </Link>
        )}
      </div>
    </>
  );
}
