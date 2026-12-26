import { msg, tr } from "../i18n";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Code,
  HelpCircle,
  Layers,
  ListChecks,
  Lock,
  Package,
  Search,
  Settings,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useArabicSearch } from "./arabic-search";
import { useContent, mergeRows } from "./admin/local-data";
import { useEntitlementRole } from "./pro/entitlement";
import { articles } from "./help/articles";
import { useSupportConfig } from "./help/service";
import { localExercises } from "./lab/service";
import { localQuestions } from "./knowledge/service";
import { useCatalog } from "./learning/catalog";
import { inEnglish } from "../components/ui";
import { indexEntry } from "./learning/structured-content";
import { canRead } from "./learning/model";
import { courses } from "./chapters/catalog";
import { resources } from "./resources/list";

const icons = {
  Paths: Layers,
  Lessons: BookOpen,
  Chapters: BookOpen,
  Steps: ListChecks,
  Questions: ListChecks,
  Glossary: BookOpen,
  "Code Lab": Code,
  Help: HelpCircle,
  Resources: Package,
  Settings,
  Admin: Settings,
};
type Kind = keyof typeof icons;
void [
  msg("Paths"),
  msg("Chapters"),
  msg("Questions"),
  msg("Resources"),
  msg("Settings"),
  msg("Admin"),
];
type Entry = {
  kind: Kind;
  title: string;
  /** The course, lesson or exercise it is in. Many steps share a title. */
  from?: string;
  detail?: string;
  to: string;
  pro?: boolean;
};
const filters = [
  msg("All"),
  msg("Lessons"),
  msg("Steps"),
  msg("Glossary"),
  msg("Code Lab"),
  msg("Help"),
] as const;
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ـ/g, "");
const words = (s: string) => normalize(s).match(/[\p{L}\p{N}]+/gu) ?? [];

function fuzzy(word: string, token: string) {
  if (token.includes(word)) return true;
  if (word.length < 4 || Math.abs(word.length - token.length) > 1) return false;
  const [short, long] =
    word.length <= token.length ? [word, token] : [token, word];
  let i = 0,
    j = 0,
    edits = 0;
  while (i < short.length && j < long.length) {
    if (short[i] === long[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (short.length === long.length) {
      if (short[i] === long[j + 1] && short[i + 1] === long[j]) {
        i += 2;
        j += 2;
        continue;
      }
      i++;
    }
    j++;
  }
  return edits + long.length - j <= 1;
}

function Highlight({ value, query }: { value: string; query: string }) {
  const index = value.toLowerCase().indexOf(query.toLowerCase());
  if (index < 0 || !query) return value;
  return (
    <>
      {value.slice(0, index)}
      <mark>{value.slice(index, index + query.length)}</mark>
      {value.slice(index + query.length)}
    </>
  );
}

export function GlobalSearch() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (!dialog.current?.open) dialog.current?.showModal();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", show);
    return () => document.removeEventListener("keydown", show);
  }, []);
  return (
    <>
      <button
        className="button global-search-trigger"
        type="button"
        aria-label={tr("Search the app")}
        title={tr("Search the app")}
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
      >
        <Search size={16} /> <span>{tr("Search")}</span>{" "}
        <kbd>{"Ctrl / ⌘ K"}</kbd>
      </button>
      <dialog
        ref={dialog}
        className="global-search"
        aria-label={tr("Search the app")}
        onClose={() => setOpen(false)}
      >
        {open && <SearchResults close={() => dialog.current?.close()} />}
      </dialog>
    </>
  );
}

function SearchResults({ close }: { close: () => void }) {
  const role = useEntitlementRole();
  const navigate = useNavigate();
  const { data } = useCatalog();
  const published = useContent().data?.content;
  const help = useSupportConfig().data?.articles ?? articles;
  const id = useId();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [active, setActive] = useState(0);
  const [recent] = useState<string[]>(() => {
    try {
      const stored: unknown = JSON.parse(
        localStorage.getItem("search-recent") ?? "[]",
      );
      return Array.isArray(stored)
        ? stored
            .filter((value): value is string => typeof value === "string")
            .slice(0, 6)
        : [];
    } catch {
      return [];
    }
  });
  const index = useMemo(() => {
    const lab = mergeRows(localExercises, published?.exercises);
    const lessonPath = new Map(data.paths.map((path) => [path.id, path]));
    const paid = (lesson: (typeof data.lessons)[number]) =>
      lesson.pro || lessonPath.get(lesson.path_id)?.pro;
    const entries: Entry[] = [
      ...data.paths.map((path): Entry => ({
        kind: "Paths",
        title: path.title,
        detail: path.description,
        to: "/paths/" + path.id,
        pro: path.pro,
      })),
      ...data.lessons.flatMap((lesson): Entry[] => [
        {
          kind: "Lessons",
          title: lesson.title,
          from: lessonPath.get(lesson.path_id)?.title,
          to: "/lesson/" + lesson.id,
          pro: paid(lesson),
        },
        ...lesson.steps.map((step, i): Entry => ({
          kind: "Steps",
          title: step.title,
          from: lesson.title,
          detail: [
            lesson.title,
            step.text,
            // Names of tools and places, such as "Box Collider 2D".
            indexEntry(`${lesson.id}-s${i + 1}`)?.search,
          ]
            .filter(Boolean)
            .join(" · "),
          to: "/lesson/" + lesson.id + "?step=" + (i + 1),
          pro: paid(lesson),
        })),
      ]),
      ...data.glossary.map((term): Entry => ({
        kind: "Glossary",
        title: term.term,
        detail: [term.definition, indexEntry(term.id)?.search]
          .filter(Boolean)
          .join(" · "),
        to: "/glossary/" + term.id,
      })),
      ...lab.map((exercise): Entry => ({
        kind: "Code Lab",
        title: exercise.title,
        detail: exercise.instructions,
        to: "/code-lab?exercise=" + encodeURIComponent(exercise.id),
        pro: exercise.pro,
      })),
      ...help.map((article): Entry => ({
        kind: "Help",
        title: tr(article.title),
        detail: tr(article.body),
        to: "/help/faq?article=" + encodeURIComponent(article.id),
      })),
      ...resources.map((item): Entry => ({
        kind: "Resources",
        title: item.name,
        detail: tr(item.about),
        to: "/resources?q=" + encodeURIComponent(item.name),
      })),
      {
        kind: "Resources",
        title: tr("Physics Lab"),
        detail: tr("Try gravity, mass, bounce and friction"),
        to: "/physics",
      },
      {
        kind: "Resources",
        title: tr("Joints"),
        detail: tr("Try a rope, a spring and a rod in the Physics Lab"),
        to: "/physics?tab=joints",
      },
      {
        kind: "Resources",
        title: tr("Hitboxes"),
        detail: tr(
          "Strike a target in 2D and 3D in the Physics Lab: hitbox and hurtbox",
        ),
        to: "/physics?tab=hits",
      },
      {
        kind: "Resources",
        title: tr("Animation Lab"),
        detail: tr("Try keyframes, easing and frame rate"),
        to: "/animation",
      },
      {
        kind: "Resources",
        title: tr("Sprite sheet"),
        detail: tr("Cut a picture into frames in the Animation Lab"),
        to: "/animation?tab=sprites",
      },
      {
        kind: "Resources",
        title: tr("Bones"),
        detail: tr("Move an arm with bones, FK and IK in the Animation Lab"),
        to: "/animation?tab=bones",
      },
      {
        kind: "Resources",
        title: tr("3D basics"),
        detail: tr("Move, turn and scale a box in the Animation Lab"),
        to: "/animation?tab=3d",
      },
      {
        kind: "Resources",
        title: tr("Cinematics Lab"),
        detail: tr("Plan camera shots for a cutscene"),
        to: "/cinematics",
      },
      {
        kind: "Resources",
        title: tr("Game Planner"),
        detail: tr("Draw a plan of your game"),
        to: "/planner",
      },
      {
        kind: "Resources",
        title: tr("Game templates"),
        detail: tr("What each kind of game needs, from platformer to MMORPG"),
        to: "/planner?tab=games",
      },
      ...["Display", "Appearance", "General", "Account", "About"].map(
        (title): Entry => ({
          kind: "Settings",
          title: tr(title),
          to: "/settings?tab=" + title,
        }),
      ),
      ...courses.flatMap((course) =>
        course.topics.map(([title, detail], index): Entry => ({
          kind: "Chapters",
          title,
          from: course.title,
          detail: course.title + " · " + detail,
          to: "/chapters/" + course.id + "/" + (index + 1),
        })),
      ),
      {
        kind: "Settings",
        title: tr("Update"),
        to: "/settings?tab=About&updates=1",
        detail: tr("Check for app and content updates"),
      } satisfies Entry,
      ...(role === "admin"
        ? [
            "Dashboard",
            "Users",
            "Content",
            "Glossary",
            "Code Lab",
            "Media Library",
            "Rewards & Shop",
            "Plans & Pricing",
            "Appearance",
            "Support",
            "App Settings",
          ].map((title): Entry => ({
            kind: "Admin",
            title: tr(title),
            detail: title,
            to: "/admin?section=" + encodeURIComponent(title),
          }))
        : []),
    ];
    const byLesson = new Map(data.lessons.map((lesson) => [lesson.id, lesson]));
    const byLab = new Map(lab.map((exercise) => [exercise.id, exercise]));
    for (const question of mergeRows(localQuestions, published?.questions)) {
      const lesson = question.lesson_id
        ? byLesson.get(question.lesson_id)
        : undefined;
      const exercise = question.lab_id ? byLab.get(question.lab_id) : undefined;
      if (lesson)
        entries.push({
          kind: "Questions",
          title: question.prompt,
          from: lesson.title,
          detail: lesson.title,
          to:
            "/lesson/" +
            lesson.id +
            (question.step_index == null
              ? ""
              : "?step=" + (question.step_index + 1)),
          pro: paid(lesson),
        });
      else if (exercise)
        entries.push({
          kind: "Questions",
          title: question.prompt,
          from: exercise.title,
          detail: exercise.title,
          to: "/code-lab?exercise=" + encodeURIComponent(exercise.id),
          pro: exercise.pro,
        });
    }
    return entries.map((entry) => ({
      entry,
      title: normalize(entry.title),
      text: entry.title + " " + (entry.detail ?? ""),
      tokens: [...new Set(words(entry.title + " " + (entry.detail ?? "")))],
    }));
  }, [data, help, role, published?.exercises, published?.questions]);
  const trimmed = query.trim();
  const terms = words(trimmed);
  const arabic = useArabicSearch(trimmed);
  const matches =
    trimmed && terms.length
      ? index
          .filter(
            ({ entry, tokens, text }) =>
              (filter === "All" || entry.kind === filter) &&
              (terms.every((word) =>
                tokens.some((token) => fuzzy(word, token)),
              ) ||
                Boolean(arabic.match?.(text))),
          )
          .sort(
            (a, b) =>
              Number(b.title.includes(normalize(trimmed))) -
                Number(a.title.includes(normalize(trimmed))) ||
              (arabic.match
                ? arabic.match(b.entry.title) - arabic.match(a.entry.title)
                : 0),
          )
          .slice(0, 32)
          .map(({ entry }) => entry)
      : [];
  const grouped = [...new Set(matches.map((entry) => entry.kind))].flatMap(
    (kind) => matches.filter((entry) => entry.kind === kind),
  );
  useEffect(() => {
    // Row 0 is the start of a new list, where the search field stays in view.
    if (active)
      document
        .getElementById(id + "-" + active)
        ?.scrollIntoView({ block: "nearest" });
  }, [active, id]);
  function select(entry: Entry) {
    try {
      localStorage.setItem(
        "search-recent",
        JSON.stringify(
          [trimmed, ...recent.filter((value) => value !== trimmed)].slice(0, 6),
        ),
      );
    } catch {
      /* Search remains available without storage. */
    }
    close();
    navigate(entry.to);
  }
  return (
    <div
      className="stack"
      onKeyDown={(event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          if (!grouped.length) return;
          event.preventDefault();
          setActive(
            (active + (event.key === "ArrowDown" ? 1 : -1) + grouped.length) %
              grouped.length,
          );
        } else if (
          event.key === "Enter" &&
          event.target instanceof HTMLInputElement &&
          grouped[active]
        ) {
          event.preventDefault();
          select(grouped[active]);
        }
      }}
    >
      <input
        autoFocus
        aria-label={tr("Search lessons, steps and more")}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={grouped.length > 0}
        aria-controls={id}
        aria-activedescendant={grouped[active] ? id + "-" + active : undefined}
        placeholder={tr("Search lessons, steps and more")}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value.slice(0, 160));
          setActive(0);
        }}
      />
      <div className="bar filters">
        {filters.map((item) => (
          <button
            type="button"
            className="button"
            key={item}
            aria-pressed={item === filter}
            onClick={() => {
              setFilter(item);
              setActive(0);
            }}
          >
            {tr(item)}
          </button>
        ))}
      </div>
      {!trimmed && recent.length > 0 && (
        <div>
          {tr("Recent searches")}{" "}
          {recent.map((value) => (
            <button
              type="button"
              className="button"
              key={value}
              onClick={() => {
                setQuery(value);
                setActive(0);
              }}
            >
              {value}
            </button>
          ))}
        </div>
      )}
      {trimmed && !grouped.length && !arabic.loading && (
        <p role="status">{tr("No matches.")}</p>
      )}
      <div role="listbox" aria-label={tr("Search results")} id={id}>
        {grouped.map((entry, i) => {
          const Icon = icons[entry.kind];
          return (
            <div key={entry.to + ":" + i}>
              {grouped[i - 1]?.kind !== entry.kind && <h3>{tr(entry.kind)}</h3>}
              <button
                type="button"
                role="option"
                aria-selected={i === active}
                id={id + "-" + i}
                className="button search-result"
                onClick={() => select(entry)}
              >
                <Icon size={16} />{" "}
                <span className="search-result-text">
                  <span dir="auto">
                    <Highlight value={entry.title} query={trimmed} />
                  </span>
                  {entry.from && (
                    <>
                      {" "}
                      <small className="muted" {...inEnglish}>
                        {entry.from}
                      </small>
                    </>
                  )}
                </span>
                {entry.pro && !canRead(role, true) && (
                  <Lock size={14} aria-label={tr("Locked")} />
                )}
                {entry.pro !== undefined && (
                  <small className={entry.pro ? "badge pro" : "badge free"}>
                    {entry.pro ? tr("Plus") : tr("FREE")}
                  </small>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
