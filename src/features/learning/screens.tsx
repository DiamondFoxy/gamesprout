import { rtl, tr } from "../../i18n";
import { memo } from "react";
import { useArabicSearch } from "../arabic-search";
import { useCourseLock } from "../rewards/earned";
import { CourseUnlock } from "../rewards/course-unlock";
import { courseBadges } from "../rewards/collection";
import { CourseBadgeIcon } from "../rewards/visuals";
import { hasFeature } from "../pro/plans";
import { useSession } from "../account/session";
import { InlineText } from "../admin/inline";
import { EditorPhoto } from "../admin/editor-fields";
import { LessonContent } from "./lesson-content";
import { TaskPage } from "./task-page";
import {
  indexEntry,
  usePreferredEngine,
  useStructuredItem,
} from "./structured-content";
import { engineNames, type EngineId } from "./structured";
import { awardGlossary, useRewardWallet } from "../rewards/service";
import { certificate } from "../pro/downloads";
import { useId, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Check, ChevronRight, Clock, Search } from "lucide-react";
import "highlight.js/styles/github-dark.css";
import {
  Badge,
  Button,
  Card,
  Heading,
  Locked,
  Progress,
  Slot,
  Status,
  inEnglish,
} from "../../components/ui";
import { useCatalog } from "./catalog";
import { canRead, categories, type Path, type Term, type Role } from "./model";
import { activityKey, useProgress } from "./progress";

export function SearchBox({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <label className="search">
      <Search size={16} />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
/** The course's completion badge, shown in colour once every lesson is done. */
function PathBadge({ path }: { path: Path }) {
  const { activities } = useProgress();
  const paths = useCatalog().data?.paths ?? [path];
  const badge = courseBadges(paths, (lesson) =>
    Boolean(activities[activityKey({ lesson, kind: "complete", index: 0 })]),
  ).find((item) => item.id === path.id);
  return badge ? <CourseBadgeIcon badge={badge} size={28} /> : null;
}
export const PathCard = memo(function PathCard({
  path,
  role = "guest",
  featured = false,
}: {
  path: Path;
  role?: Role;
  featured?: boolean;
}) {
  const gemLocked = useCourseLock()(path);
  const allowed = canRead(role, path.pro);
  return (
    <Card className="lift path-card">
      <EditorPhoto
        target={{ scope: "paths", item: path.id, field: "cover" }}
        name="path_cover"
        size="600×340"
        src={path.cover}
      />
      <div className="row path-meta">
        <span className="tag">{tr(path.difficulty)}</span>
        <span className="bar">
          <PathBadge path={path} />
          {path.reward ? (
            <span className="badge pro">{tr("Gems")}</span>
          ) : (
            <Badge pro={path.pro} />
          )}
        </span>
      </div>
      <h3 dir="auto">
        <InlineText
          target={{ scope: "paths", item: path.id, field: "title" }}
          value={path.title}
        />
      </h3>
      <p className="small" dir="auto">
        <InlineText
          target={{ scope: "paths", item: path.id, field: "description" }}
          value={path.description}
        />
      </p>
      {!featured && (
        <div className="row path-footer">
          <span className="muted small">
            {tr("{count} lessons", { count: path.lessons.length })}
          </span>
          <Link
            className={allowed && !gemLocked ? "path-open" : "path-lock"}
            to={allowed || gemLocked ? "/paths/" + path.id : "/pro"}
          >
            {gemLocked ? (
              <Locked>{tr("Unlock with gems")}</Locked>
            ) : allowed ? (
              <>
                {tr("Open Path")} <ChevronRight size={14} />
              </>
            ) : (
              <Locked>{tr("Plus or Pro")}</Locked>
            )}
          </Link>
        </div>
      )}
      {!featured && allowed && !gemLocked && (
        <div className="quick-path-actions">
          {path.lessons[0] && (
            <Link to={"/lesson/" + path.lessons[0].id}>{tr("Continue")}</Link>
          )}
          <Link to={"/paths/" + path.id}>{tr("View lessons")}</Link>
          {/* Code Lab has no Roblox, GameMaker, Clickteam or Blender exercises. */}
          {!["Roblox", "GameMaker", "Clickteam", "Blender"].includes(
            path.category,
          ) && (
            <Link
              to={
                "/code-lab?track=" +
                (path.category === "Unity"
                  ? "unity"
                  : path.category === "Godot"
                    ? "godot"
                    : path.category === "Unreal"
                      ? "unreal"
                      : "web")
              }
            >
              {tr("Code exercises")}
            </Link>
          )}
        </div>
      )}
    </Card>
  );
});
export function Paths({ role }: { role: Role }) {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState(categories[0]);
  const [expanded, setExpanded] = useState(false);
  const catalog = useCatalog();
  const arabic = useArabicSearch(search);
  const matches =
    catalog.data?.paths.filter((p) => {
      if (category !== categories[0] && p.category !== category) return false;
      const text = [p.title, p.description, p.category].join(" ");
      return (
        text.toLowerCase().includes(search.toLowerCase()) ||
        Boolean(arabic.match?.(text + " " + tr(p.category)))
      );
    }) ?? [];
  const overview = category === categories[0] && !search;
  const shown = overview && !expanded ? matches.slice(0, 6) : matches;
  return (
    <>
      <Heading
        title={tr("Tutorials")}
        subtitle={tr(
          "Choose an engine or discipline. Core beginner paths are Free; advanced studio workflows need the Student, Plus or Pro plan.",
        )}
      >
        <SearchBox
          value={search}
          onChange={setSearch}
          label={tr("Search tutorials")}
        />
      </Heading>
      <Link className="button" to="/create/tutorials">
        {tr("Visual scripting tutorials")}
      </Link>
      <div className="bar filters">
        {categories.map((c) => (
          <Button
            key={c}
            className="chip"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {tr(c)}
          </Button>
        ))}
      </div>
      {catalog.isPending || arabic.loading ? (
        <div className="skeleton" aria-label={tr("Loading paths")} />
      ) : catalog.isError ? (
        <Status error>{tr("Could not load the learning paths.")}</Status>
      ) : matches.length ? (
        <div className="grid">
          {shown.map((p) => (
            <PathCard path={p} role={role} key={p.id} />
          ))}
        </div>
      ) : (
        <Status>{tr("No learning paths match your search.")}</Status>
      )}
      {overview && matches.length > 6 && (
        <div className="actions">
          <Button onClick={() => setExpanded(!expanded)}>
            {expanded
              ? tr("Show featured paths")
              : tr("Show all {count} paths", { count: matches.length })}
          </Button>
        </div>
      )}
      {overview && matches.length > 0 && (
        <>
          <div className="section-title">
            <h2>{tr("All Available Lessons")}</h2>
          </div>
          <div className="split">
            {matches
              .filter(
                (path) =>
                  path.category === "Unity" || path.category === "Unreal",
              )
              .slice(0, 2)
              .map((path) => (
                <div className="stack" key={path.id}>
                  {path.lessons.slice(0, 3).map((lesson, i) => (
                    <Card key={lesson.id}>
                      <div className="row">
                        <span className="tag" lang="en">
                          {path.title}
                        </span>
                        {path.reward ? (
                          <span className="badge pro">{tr("Gems")}</span>
                        ) : (
                          <Badge pro={path.pro || lesson.pro} />
                        )}
                      </div>
                      <h3 className="lesson-preview-title" lang="en" dir="auto">
                        {i + 1}. {lesson.title}
                      </h3>
                      <p className="small" lang="en" dir="auto">
                        {
                          catalog.data.paths.find(
                            (p) => p.id === lesson.path_id,
                          )?.description
                        }
                      </p>
                      <div className="row">
                        <p className="small">
                          {tr("{minutes} min · {level}", {
                            minutes: lesson.duration,
                            level: tr(path.difficulty),
                          })}
                        </p>
                        <Link
                          className="path-open"
                          to={
                            path.reward
                              ? "/paths/" + path.id
                              : canRead(role, path.pro || lesson.pro)
                                ? "/lesson/" + lesson.id
                                : "/pro"
                          }
                        >
                          {path.reward
                            ? tr("Gem course →")
                            : canRead(role, path.pro || lesson.pro)
                              ? tr("Start lesson →")
                              : tr("See the plans →")}
                        </Link>
                      </div>
                    </Card>
                  ))}
                </div>
              ))}
          </div>
        </>
      )}
    </>
  );
}
export function PathDetail({ role }: { role: Role }) {
  const learner = useSession((state) => state.user?.name);
  const [certificateMessage, setCertificateMessage] = useState("");
  const { id } = useParams();
  const { data, isPending } = useCatalog();
  const { activities } = useProgress();
  const locked = useCourseLock();
  const path = data?.paths.find((p) => p.id === id);
  const gemLocked = locked(path);
  if (isPending)
    return <div className="skeleton" aria-label={tr("Loading path")} />;
  if (!path) return <Heading title={tr("Path not found")} />;
  const count = path.lessons.filter(
    (l) =>
      activities[activityKey({ lesson: l.id, kind: "complete", index: 0 })],
  ).length;
  return (
    <>
      <Link to="/paths" className="muted small">
        {tr("← Tutorials")}
      </Link>
      <Heading title={path.title} subtitle={path.description} content>
        <PathBadge path={path} />
        <Badge pro={path.pro} />
      </Heading>
      {gemLocked && <CourseUnlock path={path} />}
      <Card>
        <div className="row">
          <h2>{tr("Lessons")}</h2>
          {hasFeature(role, "certificates") &&
            count === path.lessons.length &&
            count > 0 && (
              <Button
                onClick={() =>
                  void certificate(path.id, {
                    name: learner ?? "Game developer",
                    path: path.title,
                    date: new Date().toLocaleDateString(),
                  }).catch((error) => setCertificateMessage(error.message))
                }
              >
                {tr("Download certificate")}
              </Button>
            )}
        </div>
        {certificateMessage && <Status error>{certificateMessage}</Status>}
        <p>
          {tr("{count} of {total} completed", {
            count,
            total: path.lessons.length,
          })}
        </p>
        <Progress
          value={path.lessons.length ? (100 * count) / path.lessons.length : 0}
          label={tr("Path progress")}
        />
        {path.lessons.map((l) => {
          const allowed = canRead(role, path.pro || l.pro) && !gemLocked;
          return (
            <div className="row list-item" key={l.id}>
              <div>
                <h3 lang="en" dir="auto">
                  {l.title}
                </h3>
                <span className="bar muted small">
                  <Clock size={14} />
                  {tr("{minutes} min", { minutes: l.duration })}{" "}
                  {activities[
                    activityKey({ lesson: l.id, kind: "complete", index: 0 })
                  ] && <Check size={16} />}
                </span>
              </div>
              {gemLocked ? (
                <span className="button" aria-disabled="true">
                  <Locked>{tr("Gem course")}</Locked>
                </span>
              ) : (
                <Link
                  className="button"
                  to={allowed ? "/lesson/" + l.id : "/pro"}
                >
                  {allowed ? (
                    tr("Open lesson")
                  ) : (
                    <Locked>{tr("Plus or Pro")}</Locked>
                  )}
                </Link>
              )}
            </div>
          );
        })}
      </Card>
    </>
  );
}
const escapeRegex = (value: string) => value.replace(/[^a-z0-9 ]/gi, "\\$&");
export function GlossaryText({ text, terms }: { text: string; terms: Term[] }) {
  const prefix = useId();
  const preferred = usePreferredEngine();
  if (!terms.length) return <>{text}</>;
  const words = new Map(terms.map((t) => [t.term.toLowerCase(), t]));
  const pattern = new RegExp(
    "(?<![a-z0-9])(" +
      [...words.keys()]
        .filter(Boolean)
        .sort((a, b) => b.length - a.length)
        .map(escapeRegex)
        .join("|") +
      ")(?![a-z0-9])",
    "gi",
  );
  return (
    <>
      {text.split(pattern).map((part, index) => {
        const term =
          index % 2 === 1 ? words.get(part.toLowerCase()) : undefined;
        return term ? (
          <TermTip
            key={index}
            term={term}
            label={part}
            tipId={prefix + index}
            engine={preferred}
          />
        ) : (
          part
        );
      })}
    </>
  );
}
export function LessonPage({ role }: { role: Role }) {
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const raw = params.get("step");
  const step =
    raw && /^\d+$/.test(raw) ? Math.max(0, Number(raw) - 1) : undefined;
  return (
    <LessonContent
      key={id + ":" + (step ?? "")}
      initialStep={step}
      id={id}
      role={role}
      renderGlossary={(text, terms) => (
        <GlossaryText text={text} terms={terms} />
      )}
    />
  );
}
function TermTip({
  term,
  label,
  tipId,
  engine,
}: {
  term: Term;
  label: string;
  tipId: string;
  engine: EngineId;
}) {
  const { item } = useStructuredItem(term.id);
  const where = item?.where[engine];
  return (
    <span className="term">
      <button type="button" aria-describedby={tipId}>
        {label}
      </button>
      <span
        className="term-tooltip"
        id={tipId}
        role="tooltip"
        lang={rtl() ? "ar" : "en"}
        dir={rtl() ? "rtl" : "ltr"}
      >
        <strong {...inEnglish}>{term.term}</strong>
        <span {...inEnglish}>{term.definition}</span>
        <Slot
          name="tooltip_image"
          size="320×180"
          src={item?.what.image || term.image}
        />
        {where && (
          <span>
            <strong>{tr("Where to find it")}</strong> ({tr(engineNames[engine])}
            ) ·{" "}
            <span {...inEnglish}>
              {where.name} · {where.breadcrumb[0].join(" ▸ ")}
            </span>
            {!where.verified && " · ⚠ " + tr("Check in your version")}
          </span>
        )}
        <Link to={"/glossary/" + term.id}>{tr("Learn more")}</Link>
      </span>
    </span>
  );
}
export function Glossary() {
  const { id } = useParams();
  if (id) return <GlossaryTerm key={id} id={id} />;
  return <GlossaryList />;
}
function GlossaryTerm({ id }: { id: string }) {
  const { data } = useCatalog();
  const { item, isPending } = useStructuredItem(id);
  const learned = useRewardWallet().claims.includes("glossary:" + id);
  const terms = data?.glossary ?? [];
  const term = terms.find((entry) => entry.id === id);
  const position = terms.findIndex((entry) => entry.id === id);
  const next = position >= 0 ? terms[position + 1] : undefined;
  if (!item)
    return isPending ? (
      <div className="skeleton" aria-label={tr("Loading term")} />
    ) : (
      <Status error>{tr("This glossary term could not be found.")}</Status>
    );
  return (
    <TaskPage
      item={item}
      heading={
        <section className="card task-section">
          <Link to="/glossary" className="muted small">
            {tr("← Game Dev Glossary")}
          </Link>
          <Heading
            title={term?.term ?? item.title}
            subtitle={term && tr(term.category)}
            content="title"
          >
            {learned && <span className="term-learned">{tr("Learned ✓")}</span>}
          </Heading>
          {term && (
            <InlineText
              target={{ scope: "glossary", item: id, field: "definition" }}
              value={term.definition}
              buttonOnly
            />
          )}
        </section>
      }
      next={next && { to: "/glossary/" + next.id, label: tr("Next term") }}
      reportTask={"Glossary: " + (term?.term ?? item.title)}
      onPass={() => {
        const already = learned;
        awardGlossary(id);
        return already ? tr("Learned ✓") : tr("Learned ✓ +5 XP · +1 gem");
      }}
    />
  );
}
function GlossaryList() {
  const [params, setParams] = useSearchParams();
  const search = params.get("term") ?? "";
  const [category, setCategory] = useState("All");
  const { data, isPending, isError } = useCatalog();
  const claims = useRewardWallet().claims;
  const terms = data?.glossary ?? [];
  const groups = ["All", ...new Set(terms.map((t) => t.category))];
  const arabic = useArabicSearch(search);
  const filtered = terms
    .filter((t) => {
      if (category !== "All" && t.category !== category) return false;
      const text = [t.term, t.definition, indexEntry(t.id)?.search ?? ""].join(
        " ",
      );
      return (
        text.toLowerCase().includes(search.toLowerCase()) ||
        Boolean(arabic.match?.(text + " " + tr(t.category)))
      );
    })
    // The term itself comes before terms that only mention it.
    .sort((a, b) =>
      arabic.match ? arabic.match(b.term) - arabic.match(a.term) : 0,
    );
  const learned = terms.filter((t) => claims.includes("glossary:" + t.id));
  return (
    <>
      <Heading
        title={tr("Game Dev Glossary")}
        subtitle={tr(
          "Search beginner-friendly definitions for the terms you meet in lessons.",
        )}
      >
        <span className="tag">
          {tr("{count} Terms", { count: filtered.length })}
        </span>
        <span className="tag">
          {tr("{count} of {total} learned", {
            count: learned.length,
            total: terms.length,
          })}
        </span>
      </Heading>
      <div className="glossary-search">
        <SearchBox
          value={search}
          onChange={(term) =>
            setParams(term ? { term } : {}, { replace: true })
          }
          label={tr("Search glossary")}
        />
      </div>
      <div className="bar filters">
        {groups.map((group) => (
          <Button
            className="chip"
            aria-pressed={category === group}
            key={group}
            onClick={() => setCategory(group)}
          >
            {tr(group)}
          </Button>
        ))}
      </div>
      {isPending || arabic.loading ? (
        <div className="skeleton" aria-label={tr("Loading glossary")} />
      ) : isError ? (
        <Status error>{tr("Could not load glossary.")}</Status>
      ) : filtered.length ? (
        <div className="split glossary-grid">
          {filtered.map((t) => (
            <Card key={t.id} className="stack">
              <div className="row">
                <h3 {...inEnglish}>{t.term}</h3>
                <span className="tag">{tr(t.category)}</span>
              </div>
              <p className="small" {...inEnglish}>
                <InlineText
                  target={{
                    scope: "glossary",
                    item: t.id,
                    field: "definition",
                  }}
                  value={t.definition}
                />
              </p>
              <EditorPhoto
                target={{ scope: "glossary", item: t.id, field: "image" }}
                name="tooltip_image"
                size="320×180"
                src={t.image}
              />
              <div className="row">
                {claims.includes("glossary:" + t.id) ? (
                  <span className="term-learned">{tr("Learned ✓")}</span>
                ) : (
                  <span className="muted small">
                    {tr("2 questions · +5 XP")}
                  </span>
                )}
                <Link
                  className="button"
                  to={"/glossary/" + t.id}
                  aria-label={tr("Open {name}", { name: t.term })}
                >
                  {tr("Open term")} <ChevronRight size={15} aria-hidden />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Status>{tr("No glossary terms match.")}</Status>
      )}
    </>
  );
}
