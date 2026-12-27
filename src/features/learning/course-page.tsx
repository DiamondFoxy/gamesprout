import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Clock, Flag, Hammer } from "lucide-react";
import { tr } from "../../i18n";
import {
  Button,
  Card,
  Heading,
  Locked,
  Progress,
  Slot,
  inEnglish,
} from "../../components/ui";
import { awardTask } from "../rewards/service";
import { readCourse, type CourseChapter, type CoursePlan } from "./course";
import type { LessonSummary, Path } from "./model";
import {
  requiredCorrect,
  passed as passes,
  shuffled,
  type Question,
} from "./structured";
import {
  indexEntry,
  itemRoute,
  markDone,
  recordAttempt,
  toggleStep,
  useItemResult,
} from "./structured-content";
import { ProjectDownload, QuestionCard } from "./task-page";
import { useTermMarks } from "./terms";

const files = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>("../../../content/courses/*.txt", {
      query: "?raw",
      import: "default",
    }),
  ).map(([path, load]) => [
    path.slice(path.lastIndexOf("/") + 1, -".txt".length),
    load,
  ]),
);
/** The introduction, chapters, final test and project of a course, if it has them. */
export function useCoursePlan(id = "") {
  const query = useQuery({
    queryKey: ["course-plan", id],
    enabled: id in files,
    queryFn: async () => readCourse(id, await files[id]()),
    staleTime: Infinity,
    networkMode: "always",
  });
  return { plan: query.data, isPending: id in files && query.isPending };
}

// Course results are kept with those of the tasks, so they are saved the same way.
export const testId = (course: string) => `course:${course}:test`;
export const projectId = (course: string) => `course:${course}:project`;
const workId = (course: string) => `course:${course}:work`;
const ticked = (result: ReturnType<typeof useItemResult>) =>
  result.checked.visual ?? [];

/** "2 h 50 min" */
const duration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  if (!hours) return tr("{minutes} min", { minutes });
  return minutes % 60
    ? tr("{hours} h {minutes} min", { hours, minutes: minutes % 60 })
    : tr("{hours} h", { hours });
};

function List({ items }: { items: string[] }) {
  return (
    <ul className="course-list" {...inEnglish}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function CourseIntro({ plan, path }: { plan: CoursePlan; path: Path }) {
  const minutes = path.lessons.reduce((sum, { duration }) => sum + duration, 0);
  return (
    <Card className="stack course-intro">
      <h2>{tr("About this course")}</h2>
      <p {...inEnglish}>{plan.intro}</p>
      <dl className="task-info">
        <div>
          <dt>{tr("Difficulty")}</dt>
          <dd>{tr(path.difficulty)}</dd>
        </div>
        <div>
          <dt>{tr("Time")}</dt>
          <dd>{duration(minutes)}</dd>
        </div>
        <div>
          <dt>{tr("Lessons")}</dt>
          <dd>{path.lessons.length}</dd>
        </div>
        <div>
          <dt>{tr("Chapters")}</dt>
          <dd>{plan.chapters.length}</dd>
        </div>
      </dl>
      <div className="course-columns">
        <div>
          <h3>{tr("What you will learn")}</h3>
          <List items={plan.learn} />
        </div>
        <div>
          <h3>{tr("What you need")}</h3>
          <List items={plan.need} />
        </div>
        <div>
          <h3>{tr("What you should know before")}</h3>
          <List items={plan.before} />
        </div>
      </div>
    </Card>
  );
}

export function CourseChapters({
  plan,
  path,
  row,
  done,
}: {
  plan: CoursePlan;
  path: Path;
  row: (lesson: LessonSummary) => React.ReactNode;
  done: (lesson: LessonSummary) => boolean;
}) {
  return (
    <>
      {plan.chapters.map((chapter, index) => (
        <Chapter
          key={chapter.title}
          {...{ chapter, index, row, done }}
          course={plan.id}
          lessons={path.lessons.slice(chapter.from - 1, chapter.to)}
        />
      ))}
    </>
  );
}

function Chapter({
  chapter,
  index,
  course,
  lessons,
  row,
  done,
}: {
  chapter: CourseChapter;
  index: number;
  course: string;
  lessons: LessonSummary[];
  row: (lesson: LessonSummary) => React.ReactNode;
  done: (lesson: LessonSummary) => boolean;
}) {
  const work = ticked(useItemResult(workId(course))).includes(index);
  const mark = useTermMarks([
    chapter.what,
    chapter.when,
    chapter.how,
    chapter.stuck,
    chapter.fast,
  ]);
  const count = lessons.filter(done).length;
  return (
    <Card className="stack course-chapter">
      <div className="row">
        <h2>
          {tr("Chapter {n}", { n: index + 1 })}
          {": "}
          <span {...inEnglish}>{chapter.title}</span>
        </h2>
        <span className="muted small">
          {tr("{count} of {total} completed", {
            count,
            total: lessons.length,
          })}
        </span>
      </div>
      <details open={index === 0}>
        <summary>{tr("Explanation")}</summary>
        <div className="course-explain">
          <div className="stack">
            {(
              [
                [tr("What it is"), chapter.what],
                [tr("When to use it"), chapter.when],
                [tr("How it works"), chapter.how],
                [tr("If it does not work"), chapter.stuck],
                [tr("Make it faster and better"), chapter.fast],
              ] as const
            ).map(([title, text]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p {...inEnglish}>{mark(text)}</p>
              </div>
            ))}
          </div>
          <Slot
            name="chapter_diagram"
            size="640×360"
            src={`/learning/terms/${chapter.diagram}.svg`}
            alt={tr("Diagram: {title}", { title: chapter.title })}
          />
        </div>
      </details>
      {lessons.map(row)}
      <div className="course-summary">
        <h3>{tr("Remember")}</h3>
        <List items={chapter.summary} />
        <p className="small course-terms">
          {tr("Terms of this chapter:")}{" "}
          {chapter.terms.map((id) => (
            <Link key={id} to={itemRoute(id)} {...inEnglish}>
              {indexEntry(id)?.title}
            </Link>
          ))}
        </p>
      </div>
      <label className="course-work">
        <input
          type="checkbox"
          checked={work}
          onChange={(event) =>
            toggleStep(workId(course), "visual", index, event.target.checked)
          }
        />
        <span>
          <strong>{tr("Assignment")}</strong>{" "}
          <span {...inEnglish}>{chapter.work}</span>
        </span>
      </label>
    </Card>
  );
}

/** The last two steps of a course. */
export function CourseFinish({ plan }: { plan: CoursePlan }) {
  const test = useItemResult(testId(plan.id));
  const project = useItemResult(projectId(plan.id));
  const must = plan.project.must.length;
  return (
    <div className="split course-finish">
      <Card className="stack">
        <div className="row">
          <h2>
            <Flag size={18} aria-hidden /> {tr("Final test")}
          </h2>
          {test.passed && (
            <span className="term-learned">{tr("Complete ✓")}</span>
          )}
        </div>
        <p>
          {tr("{total} questions about the whole course. Pass with {count}.", {
            total: plan.test.length,
            count: requiredCorrect(plan.test.length),
          })}
        </p>
        {test.attempts > 0 && (
          <p className="small muted">
            {tr("Best result: {count} of {total}", {
              count: test.best,
              total: plan.test.length,
            })}
          </p>
        )}
        <Link className="button primary" to={`/paths/${plan.id}/test`}>
          {test.passed ? tr("Take the test again") : tr("Open the final test")}
        </Link>
      </Card>
      <Card className="stack">
        <div className="row">
          <h2>
            <Hammer size={18} aria-hidden /> {tr("Final project")}
          </h2>
          {project.passed && (
            <span className="term-learned">{tr("Complete ✓")}</span>
          )}
        </div>
        <p {...inEnglish}>{plan.project.title}</p>
        <p className="small muted">
          {tr("{count} of {total} points done", {
            count: project.passed ? must : ticked(project).length,
            total: must,
          })}
        </p>
        <Link className="button primary" to={`/paths/${plan.id}/project`}>
          {tr("Open the final project")}
        </Link>
      </Card>
    </div>
  );
}

const Back = ({ path }: { path: Path }) => (
  <Link to={"/paths/" + path.id} className="muted small">
    ← <span {...inEnglish}>{path.title}</span>
  </Link>
);

export function CourseTest({ plan, path }: { plan: CoursePlan; path: Path }) {
  const id = testId(plan.id);
  const result = useItemResult(id);
  // A new order for each attempt, but the same one while it is on the screen.
  const [attempt, setAttempt] = useState(result.attempts);
  const questions = shuffled(plan.test, id + attempt).map((entry) => {
    const options = shuffled(entry.options, entry.prompt + attempt);
    const question: Question = {
      type: "choice",
      prompt: entry.prompt,
      options,
      correct: options.indexOf(entry.options[0]),
      explanation: entry.explanation,
      review: 0,
    };
    return { question, lesson: path.lessons[entry.lesson - 1] };
  });
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [graded, setGraded] = useState(false);
  const [message, setMessage] = useState("");
  const total = questions.length;
  const correct = questions.filter(
    ({ question }, index) => answers[index] === question.correct,
  ).length;
  function grade() {
    const pass = passes(correct, total);
    const before = result.passed;
    const firstTry = recordAttempt(id, correct, total, pass);
    setGraded(true);
    const earned = pass && !before && awardTask(id, 100, 10, firstTry);
    setMessage(
      !pass
        ? tr(
            "You need {count} of {total} to pass. Look at the lessons named above, and try again.",
            { count: requiredCorrect(total), total },
          )
        : [
            tr("Passed!"),
            earned && tr("+{xp} XP · +{gems} gems", { ...earned }),
          ]
            .filter(Boolean)
            .join(" "),
    );
  }
  return (
    <>
      <Back path={path} />
      <Heading
        title={tr("Final test")}
        subtitle={tr(
          "{total} questions about the whole course. Pass with {count}.",
          { total, count: requiredCorrect(total) },
        )}
      />
      <Card className="stack course-test">
        <div className="task-questions">
          {questions.map(({ question, lesson }, index) => (
            <QuestionCard
              key={attempt + question.prompt}
              question={question}
              index={index}
              name={`${id}-${index}`}
              answer={answers[index]}
              setAnswer={(answer) =>
                setAnswers((all) => ({ ...all, [index]: answer as number }))
              }
              graded={graded}
              disabled={graded}
              review={
                lesson && (
                  <Link to={"/lesson/" + lesson.id}>
                    {tr("Lesson:")} <span {...inEnglish}>{lesson.title}</span>
                  </Link>
                )
              }
            />
          ))}
        </div>
        {graded && (
          <strong role="status">
            {tr("{count} of {total} correct", { count: correct, total })}
          </strong>
        )}
        {message && <p className="status">{message}</p>}
        <div className="actions">
          {graded ? (
            <>
              <Button
                onClick={() => {
                  setAnswers({});
                  setGraded(false);
                  setMessage("");
                  setAttempt(attempt + 1);
                  window.scrollTo(0, 0);
                }}
              >
                {tr("Try again")}
              </Button>
              {passes(correct, total) && (
                <Link
                  className="button primary"
                  to={`/paths/${plan.id}/project`}
                >
                  {tr("Open the final project")} <ArrowRight size={15} />
                </Link>
              )}
            </>
          ) : (
            <Button
              variant="primary"
              disabled={Object.keys(answers).length < total}
              onClick={grade}
            >
              {tr("Check answers")}
            </Button>
          )}
        </div>
      </Card>
    </>
  );
}

export function CourseProject({
  plan,
  path,
}: {
  plan: CoursePlan;
  path: Path;
}) {
  const id = projectId(plan.id);
  const result = useItemResult(id);
  const [message, setMessage] = useState("");
  const { title, brief, must, extra, start } = plan.project;
  const done = result.passed ? must.map((_, index) => index) : ticked(result);
  const lesson = path.lessons.find(({ id }) => start.startsWith(id + "-s"));
  function finish() {
    markDone(id, "visual", must.length);
    const firstTry = recordAttempt(id, must.length, must.length, true);
    const earned = awardTask(id, 150, 15, firstTry);
    setMessage(
      [
        tr("Well done. You finished the project."),
        earned && tr("+{xp} XP · +{gems} gems", { ...earned }),
      ]
        .filter(Boolean)
        .join(" "),
    );
  }
  return (
    <>
      <Back path={path} />
      <Heading title={tr("Final project")} subtitle={title} />
      <Card className="stack course-project">
        <p className="task-goal" {...inEnglish}>
          {brief}
        </p>
        <div>
          <h2>{tr("Files to begin with")}</h2>
          <ProjectDownload
            file={`/learning/files/${start}.zip`}
            note={tr(
              "Begin with the folder that holds the finished work, or with an empty project.",
            )}
          />
          {lesson && (
            <p className="small">
              {tr("They come from this lesson:")}{" "}
              <Link to={"/lesson/" + lesson.id} {...inEnglish}>
                {lesson.title}
              </Link>
            </p>
          )}
        </div>
        <div>
          <h2>{tr("Your project is finished when")}</h2>
          <p className="small muted">
            {tr(
              "Nobody checks this for you. Tick a point only when you have seen that it is true.",
            )}
          </p>
          <ul className="course-checks">
            {must.map((point, index) => (
              <li key={point}>
                <label className="course-work">
                  <input
                    type="checkbox"
                    disabled={result.passed}
                    checked={done.includes(index)}
                    onChange={(event) =>
                      toggleStep(id, "visual", index, event.target.checked)
                    }
                  />
                  <span {...inEnglish}>{point}</span>
                </label>
              </li>
            ))}
          </ul>
          <Progress
            value={(100 * done.length) / must.length}
            label={tr("Progress of the project")}
          />
        </div>
        <div>
          <h2>{tr("If you want more")}</h2>
          <List items={extra} />
        </div>
        {(message || result.passed) && (
          <p className="status" role="status">
            {message || tr("Well done. You finished the project.")}
          </p>
        )}
        {!result.passed && (
          <Button
            variant="primary"
            disabled={done.length < must.length}
            onClick={finish}
          >
            <Check size={16} aria-hidden /> {tr("My project is finished")}
          </Button>
        )}
      </Card>
    </>
  );
}

/** One lesson in the list of a course. */
export function LessonRow({
  lesson,
  done,
  allowed,
  gems,
}: {
  lesson: LessonSummary;
  done: boolean;
  allowed: boolean;
  gems: boolean;
}) {
  return (
    <div className="row list-item">
      <div>
        <h3 lang="en" dir="auto">
          {lesson.title}
        </h3>
        <span className="bar muted small">
          <Clock size={14} />
          {tr("{minutes} min", { minutes: lesson.duration })}{" "}
          {done && <Check size={16} aria-label={tr("Complete ✓")} />}
        </span>
      </div>
      {gems ? (
        <span className="button" aria-disabled="true">
          <Locked>{tr("Gem course")}</Locked>
        </span>
      ) : (
        <Link className="button" to={allowed ? "/lesson/" + lesson.id : "/pro"}>
          {allowed ? tr("Open lesson") : <Locked>{tr("Plus or Pro")}</Locked>}
        </Link>
      )}
    </div>
  );
}
