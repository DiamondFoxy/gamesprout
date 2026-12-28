import { useEffect, useMemo, useState, type ReactNode } from "react";
import { msg, tr } from "../../i18n";
import { Button, Card, Status } from "../../components/ui";
import { authNotice } from "../account/session";
import {
  enginesOf,
  engineNames,
  itemProblems,
  type EngineId,
  type HowStep,
  type ItemKind,
  type Question,
  type QuestionType,
  type StructuredItem,
} from "../learning/structured";
import {
  learningIndex,
  useStructuredItem,
} from "../learning/structured-content";
import { InlinePhoto, useInlineEditor } from "./inline";

const kindLabel: Record<ItemKind, string> = {
  tutorial: msg("Tutorial tasks"),
  chapter: msg("Chapter steps"),
  glossary: msg("Glossary terms"),
};
const questionTypes: QuestionType[] = [
  "choice",
  "truefalse",
  "location",
  "order",
  "spot",
];
const typeLabel: Record<QuestionType, string> = {
  choice: msg("choice"),
  truefalse: msg("truefalse"),
  location: msg("location"),
  order: msg("order"),
  spot: msg("spot"),
};
void [
  msg("① missing goal/definition"),
  msg("① missing why it matters"),
  msg("① missing result"),
  msg("② missing {engine} tab"),
  msg("② {engine} is unavailable without a note"),
  msg("② {engine} has no location breadcrumb"),
  msg("② {engine} has no panel name"),
  msg("③ missing {engine} tab"),
  msg("③ {engine} needs {range} steps"),
  msg("③ {engine} step without action or location"),
  msg("③ {engine} has no check"),
  msg("③ {engine} has no mistakes"),
  msg("④ needs {count} questions"),
  msg("④ needs a location question"),
  msg("④ malformed question: {prompt}"),
];
/** `itemProblems` writes English. This finds the text and its values again. */
export function problemLabel(problem: string) {
  const [, prompt] = /^④ malformed question: (.*)$/s.exec(problem) ?? [];
  if (prompt !== undefined)
    return tr("④ malformed question: {prompt}", { prompt });
  const engine = Object.keys(engineNames).find((id) =>
    problem.split(" ").includes(id),
  ) as EngineId | undefined;
  const range = /\d+–\d+/.exec(problem)?.[0];
  const count = /needs (\d+) questions/.exec(problem)?.[1];
  let text = problem;
  if (engine) text = text.replace(engine, "{engine}");
  if (range) text = text.replace(range, "{range}");
  if (count) text = text.replace(count, "{count}");
  return tr(text, { engine: engine && tr(engineNames[engine]), range, count });
}
const splitChips = (line: string) =>
  line
    .split(/\s*(?:▸|>)\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
const trailsText = (trails: string[][]) =>
  trails.map((trail) => trail.join(" ▸ ")).join("\n");
const parseTrails = (text: string) =>
  text
    .split("\n")
    .map(splitChips)
    .filter((trail) => trail.length);
const lines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

/**
 * Admin → Content: edit any Tutorial task, Chapter step or Glossary term
 * in the same four sections learners see, with one tab per engine.
 */
export function LearningEditor({ kinds }: { kinds: ItemKind[] }) {
  const editor = useInlineEditor();
  const entries = learningIndex.filter((entry) => kinds.includes(entry.kind));
  const [id, setId] = useState(entries[0]?.id ?? "");
  const [filter, setFilter] = useState("");
  const { item } = useStructuredItem(id);
  const [draft, setDraft] = useState<StructuredItem>();
  const [chosenEngine, setEngine] = useState<EngineId>("visual");
  const [section, setSection] = useState(0);
  useEffect(() => setDraft(item && structuredClone(item)), [item]);
  const problems = useMemo(() => (draft ? itemProblems(draft) : []), [draft]);
  const engines = draft ? enginesOf(draft) : [];
  const engine = engines.includes(chosenEngine)
    ? chosenEngine
    : (engines[0] ?? "visual");
  if (!editor) return null;
  const shown = entries.filter((entry) =>
    (entry.title + " " + entry.id).toLowerCase().includes(filter.toLowerCase()),
  );
  function change(update: (item: StructuredItem) => void) {
    setDraft((current) => {
      if (!current) return current;
      const next = structuredClone(current);
      update(next);
      return next;
    });
  }
  const where = draft?.where[engine];
  const how = draft?.how[engine];
  const setStep = (index: number, patch: Partial<HowStep>) =>
    change((next) => {
      next.how[engine].steps[index] = {
        ...next.how[engine].steps[index],
        ...patch,
      };
    });
  const setQuestion = (index: number, patch: Partial<Question>) =>
    change((next) => {
      next.questions[index] = { ...next.questions[index], ...patch };
    });
  const engineTabs = (
    <div
      className="task-engines"
      role="group"
      aria-label={tr("Engine to edit")}
    >
      {engines.map((value) => (
        <button
          type="button"
          key={value}
          className="task-pill"
          aria-pressed={engine === value}
          onClick={() => setEngine(value)}
        >
          <bdi>{tr(engineNames[value])}</bdi>
        </button>
      ))}
    </div>
  );
  return (
    <Card className="stack learning-editor">
      <h2>{tr("Structured learning content")}</h2>
      <p className="muted small">
        {kinds.map((kind) => tr(kindLabel[kind])).join(" · ")}
        {". "}
        {tr(
          "Every item uses the same four sections. Save a draft here, then use Save Changes to publish it. Published content reaches learners through content updates.",
        )}
      </p>
      <div className="row">
        <Field label={tr("Find an item")}>
          <input
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder={tr("Search by title or ID")}
          />
        </Field>
        <Field label={tr("Item")}>
          <select
            // Item names are English; this keeps their start visible.
            dir="ltr"
            value={id}
            onChange={(event) => {
              setId(event.target.value);
              setSection(0);
            }}
          >
            {kinds.map((kind) => (
              <optgroup key={kind} label={tr(kindLabel[kind])}>
                {shown
                  .filter((entry) => entry.kind === kind)
                  .map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.title} ({entry.id})
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </Field>
      </div>
      {!draft ? (
        <div className="skeleton" aria-label={tr("Loading item")} />
      ) : (
        <>
          <Field label={tr("Title")}>
            <input
              value={draft.title}
              onChange={(event) =>
                change((next) => {
                  next.title = event.target.value;
                })
              }
            />
          </Field>
          <div className="task-engines" role="group" aria-label={tr("Section")}>
            {[tr("① What"), tr("② Where"), tr("③ How"), tr("④ Questions")].map(
              (label, index) => (
                <button
                  type="button"
                  key={label}
                  className="task-pill"
                  aria-pressed={section === index}
                  onClick={() => setSection(index)}
                >
                  {label}
                </button>
              ),
            )}
          </div>
          {section === 0 && (
            <div className="stack">
              <Field
                label={
                  draft.kind === "glossary"
                    ? tr("Definition")
                    : tr("Goal (one sentence)")
                }
              >
                <textarea
                  value={draft.what.goal}
                  onChange={(event) =>
                    change((next) => {
                      next.what.goal = event.target.value;
                    })
                  }
                />
              </Field>
              <Field label={tr("Why it matters")}>
                <textarea
                  value={draft.what.why}
                  onChange={(event) =>
                    change((next) => {
                      next.what.why = event.target.value;
                    })
                  }
                />
              </Field>
              {draft.kind !== "glossary" && (
                <>
                  <Field label={tr("End result")}>
                    <textarea
                      value={draft.what.result}
                      onChange={(event) =>
                        change((next) => {
                          next.what.result = event.target.value;
                        })
                      }
                    />
                  </Field>
                  <div className="row">
                    <Field label={tr("Difficulty")}>
                      <input
                        value={draft.what.difficulty}
                        onChange={(event) =>
                          change((next) => {
                            next.what.difficulty = event.target.value;
                          })
                        }
                      />
                    </Field>
                    <Field label={tr("Minutes")}>
                      <input
                        type="number"
                        min={1}
                        value={draft.what.minutes}
                        onChange={(event) =>
                          change((next) => {
                            next.what.minutes = Number(event.target.value);
                          })
                        }
                      />
                    </Field>
                    <Field label={tr("XP")}>
                      <input
                        type="number"
                        min={0}
                        value={draft.what.reward.xp}
                        onChange={(event) =>
                          change((next) => {
                            next.what.reward.xp = Number(event.target.value);
                          })
                        }
                      />
                    </Field>
                    <Field label={tr("Gems")}>
                      <input
                        type="number"
                        min={0}
                        value={draft.what.reward.gems}
                        onChange={(event) =>
                          change((next) => {
                            next.what.reward.gems = Number(event.target.value);
                          })
                        }
                      />
                    </Field>
                  </div>
                  <Field label={tr("Prerequisites (comma separated)")}>
                    <input
                      value={draft.what.prerequisites.join(", ")}
                      onChange={(event) =>
                        change((next) => {
                          next.what.prerequisites = event.target.value
                            .split(",")
                            .map((part) => part.trim())
                            .filter(Boolean);
                        })
                      }
                    />
                  </Field>
                </>
              )}
              <InlinePhoto
                target={{
                  scope: "learning",
                  item: draft.id,
                  field: "what/image",
                }}
                size="1000×560"
              />
            </div>
          )}
          {section === 1 && where && (
            <div className="stack">
              {engineTabs}
              <label className="bar">
                <input
                  type="checkbox"
                  checked={where.available}
                  onChange={(event) =>
                    change((next) => {
                      next.where[engine].available = event.target.checked;
                    })
                  }
                />
                {tr("{engine} has this feature", {
                  engine: tr(engineNames[engine]),
                })}
              </label>
              <Field label={tr("Name in this engine")}>
                <input
                  value={where.name}
                  onChange={(event) =>
                    change((next) => {
                      next.where[engine].name = event.target.value;
                    })
                  }
                />
              </Field>
              <Field
                label={tr(
                  "Breadcrumbs (one trail per line, chips separated by ▸ or >)",
                )}
              >
                <textarea
                  rows={3}
                  value={trailsText(where.breadcrumb)}
                  onChange={(event) =>
                    change((next) => {
                      next.where[engine].breadcrumb = parseTrails(
                        event.target.value,
                      );
                    })
                  }
                />
              </Field>
              <Field label={tr("Panel name (highlighted in the screenshot)")}>
                <input
                  value={where.panel}
                  onChange={(event) =>
                    change((next) => {
                      next.where[engine].panel = event.target.value;
                    })
                  }
                />
              </Field>
              <Field
                label={
                  where.available
                    ? tr("Notes")
                    : tr("Not available: closest alternative (required)")
                }
              >
                <textarea
                  value={where.notes}
                  onChange={(event) =>
                    change((next) => {
                      next.where[engine].notes = event.target.value;
                    })
                  }
                />
              </Field>
              <Field label={tr("Official documentation link")}>
                <input
                  type="url"
                  value={where.docs ?? ""}
                  onChange={(event) =>
                    change((next) => {
                      next.where[engine].docs = event.target.value || undefined;
                    })
                  }
                />
              </Field>
              <label className="bar">
                <input
                  type="checkbox"
                  checked={where.verified}
                  onChange={(event) =>
                    change((next) => {
                      next.where[engine].verified = event.target.checked;
                    })
                  }
                />
                {tr(
                  "Location checked against the official docs (otherwise learners see “⚠ Check in your version”)",
                )}
              </label>
              <InlinePhoto
                target={{
                  scope: "learning",
                  item: draft.id,
                  field: "where/" + engine + "/image",
                }}
                size="1000×560"
              />
            </div>
          )}
          {section === 2 && how && (
            <div className="stack">
              {engineTabs}
              <ol className="stack">
                {how.steps.map((step, index) => (
                  <li key={index} className="stack">
                    <Field
                      label={tr("Step {number}: action", { number: index + 1 })}
                    >
                      <input
                        value={step.action}
                        onChange={(event) =>
                          setStep(index, { action: event.target.value })
                        }
                      />
                    </Field>
                    <Field label={tr("Location (chips separated by ▸)")}>
                      <input
                        value={step.where}
                        onChange={(event) =>
                          setStep(index, {
                            where: splitChips(event.target.value).join(" ▸ "),
                          })
                        }
                      />
                    </Field>
                    <Field label={tr("✓ You should now see… (optional)")}>
                      <input
                        value={step.see ?? ""}
                        onChange={(event) =>
                          setStep(index, {
                            see: event.target.value || undefined,
                          })
                        }
                      />
                    </Field>
                    <Field label={tr("Code or nodes (optional)")}>
                      <textarea
                        value={step.code?.text ?? ""}
                        onChange={(event) =>
                          setStep(index, {
                            code: event.target.value
                              ? {
                                  lang:
                                    step.code?.lang ??
                                    (
                                      {
                                        visual: "nodes",
                                        unity: "csharp",
                                        unreal: "blueprint",
                                        godot: "gdscript",
                                        roblox: "luau",
                                        gamemaker: "gml",
                                        clickteam: "events",
                                        blender: "text",
                                        custom: "cpp",
                                        vscode: "javascript",
                                        audacity: "text",
                                        planner: "text",
                                      } as const
                                    )[engine],
                                  text: event.target.value,
                                }
                              : undefined,
                          })
                        }
                      />
                    </Field>
                    <div className="actions">
                      <InlinePhoto
                        target={{
                          scope: "learning",
                          item: draft.id,
                          field: "how/" + engine + "/steps/" + index + "/image",
                        }}
                        size="1000×560"
                      />
                      <Button
                        variant="quiet"
                        onClick={() =>
                          change((next) => {
                            next.how[engine].steps.splice(index, 1);
                          })
                        }
                      >
                        {tr("Remove step")}
                      </Button>
                    </div>
                  </li>
                ))}
              </ol>
              <Button
                onClick={() =>
                  change((next) => {
                    next.how[engine].steps.push({ action: "", where: "" });
                  })
                }
              >
                {tr("Add step")}
              </Button>
              <Field label={tr("Check it worked")}>
                <input
                  value={how.check}
                  onChange={(event) =>
                    change((next) => {
                      next.how[engine].check = event.target.value;
                    })
                  }
                />
              </Field>
              <Field
                label={tr("Common mistakes (one per line: problem → fix)")}
              >
                <textarea
                  rows={3}
                  value={how.mistakes
                    .map((mistake) => mistake.problem + " → " + mistake.fix)
                    .join("\n")}
                  onChange={(event) =>
                    change((next) => {
                      next.how[engine].mistakes = lines(event.target.value).map(
                        (line) => {
                          const [problem, ...fix] =
                            line.split(/\s*(?:→|->)\s*/);
                          return { problem, fix: fix.join(" → ") };
                        },
                      );
                    })
                  }
                />
              </Field>
            </div>
          )}
          {section === 3 && (
            <div className="stack">
              {draft.questions.map((question, index) => (
                <fieldset key={index} className="stack card">
                  <legend>
                    {tr("Question {number}", { number: index + 1 })}
                  </legend>
                  <div className="row">
                    <Field label={tr("Type")}>
                      <select
                        value={question.type}
                        onChange={(event) =>
                          setQuestion(index, {
                            type: event.target.value as QuestionType,
                          })
                        }
                      >
                        {questionTypes.map((type) => (
                          <option key={type} value={type}>
                            {tr(typeLabel[type])}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label={tr("Correct option (1-based)")}>
                      <input
                        type="number"
                        min={1}
                        max={question.options.length}
                        value={question.correct + 1}
                        disabled={question.type === "order"}
                        onChange={(event) =>
                          setQuestion(index, {
                            correct: Number(event.target.value) - 1,
                          })
                        }
                      />
                    </Field>
                    <Field label={tr("Review step (0 = section ②)")}>
                      <input
                        type="number"
                        min={0}
                        value={question.review}
                        onChange={(event) =>
                          setQuestion(index, {
                            review: Number(event.target.value),
                          })
                        }
                      />
                    </Field>
                  </div>
                  <Field label={tr("Prompt")}>
                    <input
                      value={question.prompt}
                      onChange={(event) =>
                        setQuestion(index, { prompt: event.target.value })
                      }
                    />
                  </Field>
                  <Field
                    label={
                      question.type === "order"
                        ? tr("Steps in the correct order (one per line)")
                        : tr("Options (one per line)")
                    }
                  >
                    <textarea
                      rows={4}
                      value={question.options.join("\n")}
                      onChange={(event) =>
                        setQuestion(index, {
                          options: lines(event.target.value),
                        })
                      }
                    />
                  </Field>
                  <Field label={tr("Explanation")}>
                    <textarea
                      value={question.explanation}
                      onChange={(event) =>
                        setQuestion(index, { explanation: event.target.value })
                      }
                    />
                  </Field>
                </fieldset>
              ))}
            </div>
          )}
          {problems.length > 0 ? (
            <Status error>
              {tr("Fix before saving:")}{" "}
              {problems.slice(0, 6).map(problemLabel).join(" · ")}
            </Status>
          ) : (
            <Status>{tr("All four sections are complete.")}</Status>
          )}
          <div className="actions">
            <Button onClick={() => setDraft(item && structuredClone(item))}>
              {tr("Discard changes")}
            </Button>
            <Button
              variant="primary"
              disabled={problems.length > 0}
              onClick={() =>
                void editor
                  .save(
                    { scope: "learning", item: draft.id, field: "item" },
                    draft,
                  )
                  .then(() =>
                    authNotice(
                      msg("Draft saved. Use Save Changes to publish."),
                    ),
                  )
                  .catch((error) => authNotice(error.message))
              }
            >
              {tr("Save draft")}
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}
