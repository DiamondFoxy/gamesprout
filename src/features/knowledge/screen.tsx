import { tr } from "../../i18n";
import { InlineText } from "../admin/inline";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp } from "lucide-react";
import {
  Button,
  Card,
  Heading,
  Progress,
  Status,
  inEnglish,
} from "../../components/ui";
import { useCatalog } from "../learning/catalog";
import {
  scores,
  type Answer,
  type Feedback,
  type ProgressByQuestion,
  type Question,
} from "./model";
import { useKnowledgeReview } from "./service";

export function QuestionCard({
  question,
  stats,
  submit,
  onAnswer,
  review,
}: {
  question: Question;
  stats?: ProgressByQuestion[string];
  submit: (question: Question, answer: Answer) => Promise<Feedback>;
  onAnswer?: (correct: boolean) => void;
  review: string;
}) {
  const [value, setValue] = useState("");
  const [order, setOrder] = useState(question.options);
  const [feedback, setFeedback] = useState<Feedback>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const ordering = question.question_type === "order";
  const done = Boolean(stats?.correct || feedback?.correct);
  async function answer() {
    setBusy(true);
    setError("");
    try {
      const result = await submit(question, ordering ? order : value);
      setFeedback(result);
      onAnswer?.(result.correct);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : tr("Could not check your answer."),
      );
    } finally {
      setBusy(false);
    }
  }
  function move(from: number, to: number) {
    const next = [...order];
    [next[from], next[to]] = [next[to], next[from]];
    setOrder(next);
  }
  return (
    <Card className="knowledge-card">
      <div className="stack">
        <fieldset disabled={busy || done}>
          <legend {...inEnglish}>
            <InlineText
              target={{
                scope: "knowledge_questions",
                item: question.id,
                field: "prompt",
              }}
              value={question.prompt}
            />
          </legend>
          {ordering ? (
            <ol className="stack">
              {order.map((part, index) => (
                <li className="row" key={part}>
                  <span {...inEnglish}>
                    {index + 1}. {part}
                  </span>
                  <span className="bar">
                    <Button
                      type="button"
                      disabled={index === 0}
                      aria-label={tr("Move {item} up", { item: part })}
                      onClick={() => move(index, index - 1)}
                    >
                      <ArrowUp size={15} />
                    </Button>
                    <Button
                      type="button"
                      disabled={index === order.length - 1}
                      aria-label={tr("Move {item} down", { item: part })}
                      onClick={() => move(index, index + 1)}
                    >
                      <ArrowDown size={15} />
                    </Button>
                  </span>
                </li>
              ))}
            </ol>
          ) : question.question_type === "code" ? (
            <label className="field">
              {tr("Missing code")}
              <input
                autoComplete="off"
                spellCheck={false}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </label>
          ) : (
            question.options.map((option) => (
              <label className="list-item bar" key={option}>
                <input
                  type="radio"
                  name={question.id}
                  checked={value === option}
                  onChange={() => setValue(option)}
                />
                <span {...inEnglish}>{option}</span>
              </label>
            ))
          )}
        </fieldset>
        <Button
          type="button"
          onClick={() => void answer()}
          disabled={busy || done || (!ordering && !value)}
        >
          {done
            ? tr("Passed")
            : busy
              ? tr("Checking answer…")
              : feedback
                ? tr("Retry answer")
                : tr("Check answer")}
        </Button>
      </div>
      {feedback && (
        <Status error={!feedback.correct && !feedback.queued}>
          {feedback.queued
            ? tr("Answer queued for sync.")
            : feedback.correct
              ? tr("Correct.")
              : tr("Incorrect.")}{" "}
          <span {...inEnglish}>{feedback.explanation}</span>
          {(feedback.gems > 0 || feedback.xp > 0) && (
            <>
              {" "}
              {feedback.gems
                ? tr("+{xp} XP, +{gems} gems.", {
                    xp: feedback.xp,
                    gems: feedback.gems,
                  })
                : tr("+{xp} XP.", { xp: feedback.xp })}
            </>
          )}
          <div>
            <a
              className="text-link"
              href={review}
              onClick={(event) => {
                event.preventDefault();
                document
                  .querySelector(review)
                  ?.scrollIntoView({ block: "start" });
              }}
            >
              {tr("Review this step")}
            </a>
          </div>
        </Status>
      )}
      {error && <Status error>{error}</Status>}
    </Card>
  );
}
export function Mistakes() {
  const review = useKnowledgeReview();
  const { data } = useCatalog();
  const rows = review.rows.map((row) => ({
    ...row,
    path:
      row.path ??
      data?.paths.find((path) =>
        path.lessons.some((lesson) => lesson.id === row.lesson_id),
      )?.title ??
      null,
  }));
  // Exercises have no course, so they are grouped under Code Lab.
  const name = (label: string) =>
    label === "Code Lab" ? tr(label) : <bdi lang="en">{label}</bdi>;
  const mistakes = rows.filter((row) => !row.first_try_correct);
  return (
    <>
      <Heading
        title={tr("Review mistakes")}
        subtitle={tr(
          "See where you need more practice and revisit the original lesson.",
        )}
      />
      {review.error && <Status error>{tr(review.error.message)}</Status>}
      {review.loading ? (
        <div className="skeleton" aria-label={tr("Loading your results")} />
      ) : rows.length === 0 ? (
        <Status>
          {tr("Answer a knowledge check to see your accuracy here.")}
        </Status>
      ) : (
        <>
          <div className="split">
            <Card>
              <h2>{tr("First-try accuracy by path")}</h2>
              {scores(rows, "path").map((group) => (
                <div className="list-item" key={group.label}>
                  <p>
                    {name(group.label)} · {group.percent}%
                  </p>
                  <Progress
                    value={group.percent}
                    label={tr("{name} accuracy", { name: group.label })}
                  />
                </div>
              ))}
            </Card>
            <Card>
              <h2>{tr("Topics to practise")}</h2>
              {scores(rows, "topic").map((group) => (
                <div className="list-item" key={group.label}>
                  <p>
                    <bdi lang="en">{group.label}</bdi> ·{" "}
                    {tr("{count} of {total}", {
                      count: group.correct,
                      total: group.total,
                    })}
                  </p>
                  <Progress
                    value={group.percent}
                    label={tr("{name} accuracy", { name: group.label })}
                  />
                </div>
              ))}
            </Card>
          </div>
          <Card className="dashboard-stats">
            <h2>{tr("Questions to revisit")}</h2>
            {mistakes.length ? (
              mistakes.map((row) => (
                <div className="list-item row" key={row.question_id}>
                  <div>
                    <h3 {...inEnglish}>{row.prompt}</h3>
                    <p>
                      {tr("Attempts: {count}", { count: row.attempts })} ·{" "}
                      {row.correct
                        ? tr("Passed on retry")
                        : tr("Practice needed")}
                    </p>
                  </div>
                  <Link
                    className="button"
                    to={
                      row.lesson_id
                        ? "/lesson/" + row.lesson_id
                        : "/code-lab?exercise=" +
                          encodeURIComponent(row.lab_id ?? "")
                    }
                  >
                    {tr("Review")}
                  </Link>
                </div>
              ))
            ) : (
              <p>{tr("No missed questions yet.")}</p>
            )}
          </Card>
        </>
      )}
    </>
  );
}
