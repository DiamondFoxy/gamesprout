import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import { rtl, tr } from "../../i18n";
import { Slot, inEnglish } from "../../components/ui";
import { useCatalog } from "./catalog";
import type { Term } from "./model";
import { engineNames, enginesOf } from "./structured";
import {
  learningIndex,
  usePreferredEngine,
  useStructuredItem,
} from "./structured-content";

const escaped = (value: string) => value.replace(/[^a-z0-9 ]/gi, "\\$&");
const patternOf = (words: Iterable<string>) =>
  new RegExp(
    // Not inside of file names, such as index.html.
    "(?<![\\w.-])(" +
      [...words]
        .filter(Boolean)
        .sort((a, b) => b.length - a.length)
        .map(escaped)
        .join("|") +
      ")(?![\\w-]|\\.\\w)",
    "gi",
  );

/** The words that lessons underline, each with the id of its term. */
const marked = new Map<string, string>();
const known = new Set<string>();
for (const entry of learningIndex)
  if (entry.kind === "glossary") {
    known.add(entry.id);
    for (const word of entry.marked ?? [])
      marked.set(word.toLowerCase(), entry.id);
  }
let markedPattern: RegExp | undefined;

/** Splits a text into plain parts and terms, each term only once. */
export function splitTerms(text: string, seen: Set<string>) {
  const parts: { text: string; id?: string }[] = [];
  let from = 0;
  for (const match of text.matchAll(
    (markedPattern ??= patternOf(marked.keys())),
  )) {
    const id = marked.get(match[0].toLowerCase());
    if (!id || seen.has(id)) continue;
    seen.add(id);
    if (match.index > from) parts.push({ text: text.slice(from, match.index) });
    parts.push({ text: match[0], id });
    from = match.index + match[0].length;
  }
  if (from < text.length) parts.push({ text: text.slice(from) });
  return parts;
}

/**
 * Underlines the terms in the texts of one page. A term is only marked where it
 * comes first, so that a page does not fill up with lines.
 */
export function useTermMarks(texts: (string | undefined)[], own?: string) {
  const key = texts.join("\n");
  const marks = useMemo(() => {
    const seen = new Set(own ? [own] : []);
    const result = new Map<string, ReturnType<typeof splitTerms>>();
    for (const text of key.split("\n"))
      if (text && !result.has(text)) result.set(text, splitTerms(text, seen));
    return result;
  }, [key, own]);
  return (text: string): ReactNode =>
    marks
      .get(text)
      ?.map((part, index) =>
        part.id ? (
          <TermTip key={index} id={part.id} label={part.text} />
        ) : (
          part.text
        ),
      ) ?? text;
}

/** One text with every term underlined, also those an admin has added. */
export function GlossaryText({ text, terms }: { text: string; terms: Term[] }) {
  const { words, pattern } = useMemo(() => {
    const words = new Map<string, Term>();
    const byId = new Map(terms.map((term) => [term.id, term]));
    for (const term of terms)
      if (!known.has(term.id) && !words.has(term.term.toLowerCase()))
        words.set(term.term.toLowerCase(), term);
    for (const [word, id] of marked) {
      const term = byId.get(id);
      if (term && !words.has(word)) words.set(word, term);
    }
    return { words, pattern: patternOf(words.keys()) };
  }, [terms]);
  if (!terms.length) return <>{text}</>;
  return (
    <>
      {text.split(pattern).map((part, index) => {
        const term =
          index % 2 === 1 ? words.get(part.toLowerCase()) : undefined;
        return term ? (
          <TermTip key={index} id={term.id} term={term} label={part} />
        ) : (
          part
        );
      })}
    </>
  );
}

function TermTip({
  id,
  label,
  term,
}: {
  id: string;
  label: string;
  term?: Term;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const tipId = useId();
  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === "Escape"
          : !root.current?.contains(event.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
    };
  }, [open]);
  return (
    <span
      className="term"
      ref={root}
      onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(event) =>
        event.pointerType === "mouse" &&
        !root.current?.contains(document.activeElement) &&
        setOpen(false)
      }
      onFocus={() => setOpen(true)}
      onBlur={(event) =>
        !root.current?.contains(event.relatedTarget) && setOpen(false)
      }
      onClick={(event) => {
        // A term can stand in the label of a step, which must not be ticked by it.
        if (!(event.target as HTMLElement).closest("a")) event.preventDefault();
      }}
    >
      <button
        type="button"
        aria-describedby={open ? tipId : undefined}
        onClick={() => setOpen(true)}
      >
        {label}
      </button>
      {open && <Tip id={id} term={term} tipId={tipId} />}
    </span>
  );
}

function Tip({ id, term, tipId }: { id: string; term?: Term; tipId: string }) {
  const engine = usePreferredEngine();
  const { item } = useStructuredItem(id);
  const catalog = useCatalog(!term).data;
  const shown = term ?? catalog.glossary.find((entry) => entry.id === id);
  const where =
    item && enginesOf(item).includes(engine) ? item.where[engine] : undefined;
  const image = item?.what.image || shown?.image;
  const tip = useRef<HTMLSpanElement>(null);
  const [place, setPlace] = useState({ x: 0, below: false });
  // Keeps the box on the screen, whatever place the word has in its line.
  useLayoutEffect(() => {
    const box = tip.current?.getBoundingClientRect();
    if (!box) return;
    const left = box.left - place.x;
    const x = Math.round(
      Math.min(
        0,
        document.documentElement.clientWidth - 8 - left - box.width,
      ) || Math.max(0, 8 - left),
    );
    const below = place.below || box.top < 8;
    if (x !== place.x || below !== place.below) setPlace({ x, below });
  }, [place, item, shown]);
  return (
    <span
      className={"term-tooltip" + (place.below ? " below" : "")}
      style={{ transform: `translateX(${place.x}px)` }}
      id={tipId}
      ref={tip}
      role="tooltip"
      lang={rtl() ? "ar" : "en"}
      dir={rtl() ? "rtl" : "ltr"}
    >
      <strong {...inEnglish}>{shown?.term ?? item?.title}</strong>
      {rtl() && item?.arabic && <strong>{item.arabic}</strong>}
      <span {...inEnglish}>{shown?.definition ?? item?.what.goal}</span>
      {image && <Slot name="tooltip_image" size="320×180" src={image} />}
      {where && (
        <span>
          <strong>{tr("Where to find it")}</strong> ({tr(engineNames[engine])})
          ·{" "}
          <span {...inEnglish}>
            {where.name} · {where.breadcrumb[0].join(" ▸ ")}
          </span>
          {!where.verified && " · ⚠ " + tr("Check in your version")}
        </span>
      )}
      <Link to={"/glossary/" + id}>{tr("Learn more")}</Link>
    </span>
  );
}
