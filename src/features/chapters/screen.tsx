import { tr } from "../../i18n";
import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Button,
  Card,
  Heading,
  Progress,
  Slot,
  Status,
  inEnglish,
} from "../../components/ui";
import {
  awardChapter,
  recordChapterAttempt,
  useRewardWallet,
} from "../rewards/service";
import { chapterRewards, courses } from "./catalog";
import { TaskPage } from "../learning/task-page";
import {
  chapterItemId,
  useStructuredItem,
} from "../learning/structured-content";

const languages = ["Python", "C++", "C#"] as const;
type Course = (typeof courses)[number];

const claimOf = (course: Course, step: number) =>
  "chapter:" + course.id + ":" + step;
const sectionRoute = (course: Course, step: number) =>
  "/chapters/" + course.id + "/" + (step + 1);

function useDoneSections(course: Course) {
  const wallet = useRewardWallet();
  return course.topics.map((_, step) =>
    wallet.claims.includes(claimOf(course, step)),
  );
}

export default function Chapters() {
  const { course: selected, chapter } = useParams();
  const course = courses.find((item) => item.id === selected);
  if (selected && !course) return <Navigate to="/chapters" replace />;
  if (course) {
    const index = chapter ? Number(chapter) - 1 : undefined;
    if (
      index !== undefined &&
      !(Number.isInteger(index) && course.topics[index])
    )
      return <Navigate to={"/chapters/" + course.id} replace />;
    return <ChapterView key={course.id} course={course} index={index} />;
  }
  return <ChapterList />;
}

/** Chapter 1, Chapter 2…: one card per chapter with its cover and progress. */
function ChapterList() {
  return (
    <div className="stack">
      <Heading
        title={tr("Chapters")}
        subtitle={tr(
          "Build a whole game one chapter at a time. Each chapter has sections, and every section works in our editor, Unity, Unreal and Godot.",
        )}
      />
      <div className="chapter-cards">
        {courses.map((course, number) => (
          <ChapterCard key={course.id} course={course} number={number + 1} />
        ))}
      </div>
    </div>
  );
}

function ChapterCard({ course, number }: { course: Course; number: number }) {
  const done = useDoneSections(course);
  const completed = done.filter(Boolean).length;
  const next = done.findIndex((value) => !value);
  return (
    <Card className="chapter-card">
      <Slot
        name="chapter_cover"
        size="600×340"
        src={course.cover}
        alt={tr("Chapter {number}: {title}", { number, title: course.title })}
      />
      <div className="stack">
        <span className="tag">{tr("Chapter {number}", { number })}</span>
        <h2 {...inEnglish}>{course.title}</h2>
        <p className="muted" {...inEnglish}>
          {course.summary}
        </p>
        <Progress
          value={(completed * 100) / course.topics.length}
          label={tr("{name} progress", { name: course.title })}
        />
        <div className="chapter-card-foot">
          <span className="muted small">
            {tr("{total} sections · {count} of {total} done", {
              total: course.topics.length,
              count: completed,
            })}
          </span>
          <Link
            className="button primary"
            to={
              next === -1
                ? "/chapters/" + course.id
                : sectionRoute(course, next)
            }
          >
            {completed === 0
              ? tr("Start chapter")
              : next === -1
                ? tr("Review chapter")
                : tr("Continue")}{" "}
            <ChevronRight size={16} aria-hidden />
          </Link>
        </div>
      </div>
    </Card>
  );
}

/** One chapter: its sections as buttons, then the chosen section. */
function ChapterView({ course, index }: { course: Course; index?: number }) {
  const done = useDoneSections(course);
  const number = courses.indexOf(course) + 1;
  const previous = courses[number - 2];
  const following = courses[number];
  const firstOpen = done.findIndex((value) => !value);
  const current = index ?? (firstOpen === -1 ? 0 : firstOpen);
  return (
    <div className="stack">
      <header className="chapter-head">
        <div>
          <Link to="/chapters" className="muted small">
            {tr("← All chapters")}
          </Link>
          <h1>
            {tr("Chapter {number}", { number })} ·{" "}
            <span {...inEnglish}>{course.title}</span>
          </h1>
          <p className="muted">
            {tr("{count} of {total} sections done", {
              count: done.filter(Boolean).length,
              total: course.topics.length,
            })}
          </p>
        </div>
        <div className="bar">
          {previous && (
            <Link className="button secondary" to={"/chapters/" + previous.id}>
              <ChevronLeft size={16} aria-hidden />{" "}
              {tr("Chapter {number}", { number: number - 1 })}
            </Link>
          )}
          {following && (
            <Link className="button secondary" to={"/chapters/" + following.id}>
              {tr("Chapter {number}", { number: number + 1 })}{" "}
              <ChevronRight size={16} aria-hidden />
            </Link>
          )}
        </div>
      </header>
      <nav className="bar filters chapter-sections" aria-label={tr("Sections")}>
        {course.topics.map(([title, , , , , difficulty], step) => (
          <Link
            key={title}
            className="button secondary chip"
            to={sectionRoute(course, step)}
            aria-current={step === current ? "page" : undefined}
            title={tr(difficulty)}
          >
            <span className="chapter-section-num">{step + 1}</span>
            <span {...inEnglish}>{title}</span>
            {done[step] && <Check size={14} aria-label={tr("done")} />}
          </Link>
        ))}
      </nav>
      <Section key={current} course={course} index={current} />
    </div>
  );
}

function Section({ course, index }: { course: Course; index: number }) {
  const [title, concept, practice, , , difficulty, ...examples] =
    course.topics[index];
  const [language, setLanguage] = useState(0);
  const id = course.id + ":" + index;
  const [xp, gems] = chapterRewards[difficulty];
  const { item, isPending } = useStructuredItem(
    chapterItemId(course.id, index),
  );
  const heading = (
    <section className="card task-section">
      <Heading
        content="title"
        title={index + 1 + " · " + title}
        subtitle={tr(
          "Section {n} of {total} · {difficulty} · +{xp} XP · +{gems} gems",
          {
            n: index + 1,
            total: course.topics.length,
            difficulty: tr(difficulty),
            xp,
            gems,
          },
        )}
      />
      <p {...inEnglish}>{concept}</p>
      <p className="muted small" {...inEnglish}>
        {practice}
      </p>
    </section>
  );
  if (!item)
    return isPending ? (
      <div className="skeleton" aria-label={tr("Loading section")} />
    ) : (
      <Status error>{tr("This section could not be loaded.")}</Status>
    );
  return (
    <TaskPage
      item={item}
      heading={heading}
      engineMenu
      next={
        index + 1 < course.topics.length
          ? { to: sectionRoute(course, index + 1), label: tr("Next section") }
          : courses[courses.indexOf(course) + 1]
            ? {
                to: "/chapters/" + courses[courses.indexOf(course) + 1].id,
                label: tr("Next chapter"),
              }
            : undefined
      }
      reportTask={`${course.title}, section ${index + 1}: ${title}`}
      onFail={() => recordChapterAttempt(id)}
      onPass={() => {
        const earned = awardChapter(id, xp, gems);
        return earned
          ? tr("Section complete! +{xp} XP · +{gems} gems", earned)
          : tr("Section complete.");
      }}
      footer={
        <section className="card task-section chapter-code">
          <h3>{tr("Code example")}</h3>
          <div className="bar">
            {languages.map((name, i) => (
              <Button
                key={name}
                aria-pressed={language === i}
                onClick={() => setLanguage(i)}
              >
                {name}
              </Button>
            ))}
          </div>
          <pre>
            <code>{examples[language]}</code>
          </pre>
        </section>
      }
    />
  );
}
