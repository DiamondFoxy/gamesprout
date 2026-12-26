import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button, Card, inEnglish, Status } from "../../components/ui";
import { msg, tr } from "../../i18n";
import { classify, refusal } from "../ai/scope";
import { cancelAnswer } from "../ai/service";
import { platform } from "../pro/platform";
import { SavedWork } from "../workspace/saved-work-card";
import { saveAll, saveText } from "./files";
import { engineNames, styles, type EngineId, type View } from "./games";
import {
  again,
  choose,
  join,
  longestIdea,
  neededBy,
  readIdea,
  readSaved,
  styleOf,
  suggested,
  type Choice,
  type Online,
  type Reading,
} from "./idea";
import { planMessages, planSchema, readPlan } from "./idea-model";
import { useIdea } from "./idea-store";
import { askHelper, useHelper } from "./local-model";
import { Picture, useOpen } from "./picture-view";
import {
  estimate,
  needsOf,
  phaseLabel,
  phases,
  phaseWhy,
  plans,
  planText,
  sizes,
} from "./plan";
import { groups, systems, type Group, type SystemId } from "./systems";

const examples = [
  msg(
    "A 3D multiplayer survival game where friends chop wood, craft tools and build a base before the night",
  ),
  msg("A 2D platformer about a frog that collects flies and finds secrets"),
  msg("A simple puzzle game for phones without enemies"),
] as const;
export const playerWords: Record<Online, string> = {
  none: msg("One player, or several on one device"),
  friends: msg("A small group over the internet"),
  many: msg("Many players on servers"),
};
const planSaid: Record<string, string> = {
  systems: msg("An arrow goes from a system to one that it uses."),
  roadmap: msg(
    "The order of the work. Each column ends with something to play.",
  ),
  flow: msg("What the player does again and again."),
  network: msg("Which computers take part, and what they send."),
  database: msg(
    "What the server keeps. Choose a table in the editor to see its fields.",
  ),
};
const name = (id: SystemId) => <bdi {...inEnglish}>{systems[id].name}</bdi>;
const listed = (ids: readonly SystemId[]) =>
  ids.map((id, i) => (
    <span key={id}>
      {i > 0 && ", "}
      {name(id)}
    </span>
  ));

export function Ideas({ shown }: { shown: boolean }) {
  const { text, choice, more, fresh } = useIdea();
  const helper = useHelper();
  const [state, setState] = useState<"" | "busy" | "kind" | "off">("");
  const [note, setNote] = useState<{ text: string; error?: boolean }>();
  /** What the last idea said, while the learner chooses the kind of game. */
  const reading = useRef<Reading>(undefined);
  const busy = useRef(false);
  useEffect(() => {
    if (shown) return;
    if (busy.current) void cancelAnswer().catch(() => undefined);
  }, [shown]);
  useEffect(
    () => () => {
      if (busy.current) void cancelAnswer().catch(() => undefined);
    },
    [],
  );
  function show(next: Choice, more: SystemId[] = []) {
    useIdea.setState({ choice: next, more });
    setState("");
  }
  async function make() {
    setNote(undefined);
    const rules = readIdea(text);
    reading.current = rules;
    if (!rules.style && classify(text) === "out") return setState("off");
    if (helper.state !== "ready" || rules.sure) {
      const plan = choose(rules);
      return plan ? show(plan) : setState("kind");
    }
    setState("busy");
    busy.current = true;
    try {
      const answer = await askHelper(helper.id, planMessages(text), planSchema);
      const found = answer === undefined ? undefined : readPlan(answer);
      const both = found ? join(rules, found) : rules;
      reading.current = both;
      const plan = choose(both, found?.title);
      if (plan)
        show(plan, found ? suggested(both, found, plan.parts).slice(0, 6) : []);
      else setState("kind");
    } catch (error) {
      // The rules still work without the model.
      const plan = choose(rules);
      if (plan) show(plan);
      else setState("kind");
      setNote({
        error: true,
        text: tr(error instanceof Error ? error.message : String(error)),
      });
    } finally {
      busy.current = false;
    }
  }
  return (
    <>
      <Card className="stack plan-idea">
        <form
          className="stack"
          onSubmit={(event) => {
            event.preventDefault();
            void make();
          }}
        >
          <label className="field">
            {tr("Your idea")}
            <textarea
              dir="auto"
              rows={4}
              maxLength={longestIdea}
              value={text}
              placeholder={tr(
                "What does the player do? Where? Alone or with others? 2D or 3D?",
              )}
              onChange={(event) =>
                useIdea.setState({ text: event.target.value })
              }
            />
          </label>
          <div className="actions">
            <Button
              variant="primary"
              type="submit"
              disabled={state === "busy" || !text.trim()}
            >
              {choice ? tr("Make the plan again") : tr("Make a plan")}
            </Button>
            {state === "busy" && (
              <Button
                type="button"
                onClick={() => void cancelAnswer().catch(() => undefined)}
              >
                {tr("Stop")}
              </Button>
            )}
          </div>
        </form>
        {!text && (
          <div className="stack">
            <p>{tr("Try one of these:")}</p>
            <div className="actions">
              {examples.map((example) => (
                <Button
                  key={example}
                  className="plan-example"
                  onClick={() => useIdea.setState({ text: tr(example) })}
                >
                  {tr(example)}
                </Button>
              ))}
            </div>
          </div>
        )}
        <p className="small">
          {helper.state === "ready"
            ? tr(
                "The local AI helps when the idea has no usual word for its kind of game. Your text stays on this computer.",
              )
            : helper.state === "off"
              ? tr(
                  "This works without AI. With a Standard or Advanced model running, unusual ideas are understood better.",
                )
              : helper.state === "small"
                ? tr(
                    "The running model is too small to understand ideas reliably, so it is not used here.",
                  )
                : tr(
                    "The app looks for words that it knows. Your text stays on this device.",
                  )}{" "}
          {helper.state === "off" && (
            <Link to="/assistant">{tr("Open the AI Assistant")}</Link>
          )}
        </p>
        {state === "busy" && <Status>{tr("Reading your idea…")}</Status>}
        {state === "off" && <Status>{tr(refusal)}</Status>}
        {note && <Status error={note.error}>{note.text}</Status>}
        {state === "kind" && (
          <div className="stack">
            <h2>{tr("Which kind of game is the closest?")}</h2>
            <p>
              {tr(
                "The idea has no clear word for it. Choose one, and you can still change everything.",
              )}
            </p>
            <div className="actions">
              {styles.map(({ id, name }) => (
                <Button
                  key={id}
                  onClick={() =>
                    show(
                      choose({
                        ...(reading.current ?? readIdea(text)),
                        style: id,
                      })!,
                    )
                  }
                >
                  {tr(name)}
                </Button>
              ))}
            </div>
          </div>
        )}
      </Card>
      {choice && state !== "kind" && state !== "off" && (
        <PlanView
          choice={choice}
          text={text}
          more={more}
          change={(next) => useIdea.setState({ choice: next })}
        />
      )}
      <SavedWork
        key={fresh}
        lab="ideas"
        current={{ text, choice }}
        start={{ text: "", choice: null }}
        read={readSaved}
        open={(value) => {
          setState("");
          useIdea.setState({ ...value, more: [] });
        }}
      />
    </>
  );
}

function PlanView({
  choice,
  text,
  more,
  change,
}: {
  choice: Choice;
  text: string;
  more: SystemId[];
  change: (choice: Choice) => void;
}) {
  const open = useOpen();
  const [note, setNote] = useState<{ text: string; error?: boolean }>();
  const style = styleOf(choice.style);
  const { size, hardest, later } = estimate(choice);
  const drawn = plans(choice);
  const named = (Object.keys(choice.because) as SystemId[]).filter(
    (id) => choice.because[id] && choice.parts.includes(id),
  );
  const offered = more.filter((id) => !choice.parts.includes(id));
  async function save(work: Promise<boolean>, done: string) {
    setNote(undefined);
    try {
      if (await work) setNote({ text: done });
    } catch (error) {
      setNote({ error: true, text: tr((error as Error).message) });
    }
  }
  const title = choice.name.trim() || style.name;
  const all = drawn.map(({ diagram }) => diagram);
  return (
    <>
      <Card className="stack plan-choice">
        <div className="plan-fields">
          <label className="field">
            {tr("Name of the game")}
            <input
              dir="auto"
              maxLength={40}
              value={choice.name}
              onChange={(event) =>
                change({ ...choice, name: event.target.value })
              }
            />
          </label>
          <label className="field">
            {tr("Kind of game")}
            <select
              value={choice.style}
              onChange={(event) =>
                change(again(choice, { style: event.target.value }))
              }
            >
              {styles.map(({ id, name }) => (
                <option key={id} value={id}>
                  {tr(name)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {tr("2D or 3D")}
            <select
              value={choice.view}
              onChange={(event) =>
                change(again(choice, { view: event.target.value as View }))
              }
            >
              {style.views.map((view) => (
                <option key={view} value={view}>
                  {view.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {tr("Players")}
            <select
              value={choice.online}
              onChange={(event) =>
                change(again(choice, { online: event.target.value as Online }))
              }
            >
              {(Object.keys(playerWords) as Online[]).map((id) => (
                <option key={id} value={id}>
                  {tr(playerWords[id])}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {tr("Engine")}
            <select
              value={choice.engine}
              onChange={(event) =>
                change(
                  again(choice, { engine: event.target.value as EngineId }),
                )
              }
            >
              {(Object.keys(engineNames) as EngineId[]).map((id) => (
                <option key={id} value={id}>
                  {engineNames[id]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p role="status">
          <strong>
            {tr("Size of this game: {size}", { size: tr(sizes[size]) })}
          </strong>{" "}
          {hardest.length > 0 && (
            <>
              {tr("The most work:")} {listed(hardest)}.
            </>
          )}
        </p>
        <p className="small">
          {tr(
            "The size counts the systems and how hard they are. It is a rough guess and says nothing about days or weeks.",
          )}
        </p>
        {later.length > 0 && (
          <p>
            {tr("These can wait for a second version:")} {listed(later)}.
          </p>
        )}
        {named.length > 0 && (
          <p>
            {tr("Found in your text:")}{" "}
            {named.map((id, i) => (
              <span key={id}>
                {i > 0 && ", "}
                {name(id)} (<bdi>{choice.because[id]}</bdi>)
              </span>
            ))}
          </p>
        )}
        {offered.length > 0 && (
          <div
            className="actions"
            role="group"
            aria-label={tr("Ideas of the AI")}
          >
            <span>{tr("The AI also thinks of:")}</span>
            {offered.map((id) => (
              <Button
                key={id}
                aria-label={tr("Add {part}", { part: systems[id].name })}
                onClick={() => change(again(choice, { add: id }))}
              >
                + {name(id)}
              </Button>
            ))}
          </div>
        )}
        <details>
          <summary>{tr("Change the systems of this game")}</summary>
          <div className="plan-picks">
            {(Object.keys(groups) as Group[]).map((group) => (
              <fieldset
                key={group}
                disabled={group === "online" && choice.online === "none"}
              >
                <legend>
                  <bdi {...inEnglish}>{groups[group][0]}</bdi>
                </legend>
                {(Object.keys(systems) as SystemId[])
                  .filter((id) => systems[id].group === group)
                  .map((id) => {
                    const on = choice.parts.includes(id);
                    const by = on ? neededBy(id, choice.parts) : [];
                    return (
                      <label className="check" key={id}>
                        <input
                          type="checkbox"
                          checked={on}
                          disabled={by.length > 0}
                          onChange={() =>
                            change(
                              again(choice, on ? { remove: id } : { add: id }),
                            )
                          }
                        />
                        <span>
                          {name(id)}
                          {by.length > 0 && (
                            <span className="small">
                              {" "}
                              {tr("needed by")} {listed(by)}
                            </span>
                          )}
                        </span>
                      </label>
                    );
                  })}
              </fieldset>
            ))}
          </div>
          {choice.online === "none" && (
            <p className="small">
              {tr(
                "Choose players over the internet to change the online parts.",
              )}
            </p>
          )}
        </details>
        <div className="actions">
          <Button
            variant="primary"
            onClick={() =>
              void save(
                saveText(title, planText(choice, text)),
                tr("Saved the plan as text."),
              )
            }
          >
            {tr("Save the plan as text")}
          </Button>
          <Button
            onClick={() =>
              void save(
                saveAll(title, all),
                tr("Saved as {format}.", { format: ".drawio" }),
              )
            }
          >
            {tr("Save all diagrams for draw.io")}
          </Button>
          {platform === "desktop" && (
            <Button
              onClick={() =>
                void save(
                  saveAll(title, all, true),
                  tr("Saved and opened in draw.io."),
                )
              }
            >
              {tr("Save and open in draw.io")}
            </Button>
          )}
        </div>
        {note && <Status error={note.error}>{note.text}</Status>}
      </Card>
      <h2>{tr("Diagrams of this game")}</h2>
      <div className="plan-drawn">
        {drawn.map(({ id, name, diagram }) => (
          <Card className="stack" key={id}>
            <h3>{tr(name)}</h3>
            <p className="small">{tr(planSaid[id])}</p>
            <Picture
              diagram={diagram}
              alt={tr("Picture of the diagram: {name}", { name: tr(name) })}
            />
            <Button
              aria-label={tr("Open the diagram: {name}", { name: tr(name) })}
              onClick={() => open(diagram)}
            >
              {tr("Open in the editor")}
            </Button>
          </Card>
        ))}
      </div>
      <h2>{tr("What to make, in order")}</h2>
      <div className="grid plan-guide">
        {phases(choice).map(([phase, own]) => (
          <Card key={phase}>
            <h3>{tr(phaseLabel(phase))}</h3>
            <p className="small" {...inEnglish}>
              {phaseWhy[phase]}
            </p>
            <ul {...inEnglish}>
              {own.map((id) => (
                <li key={id}>
                  <strong>{systems[id].name}</strong>: {systems[id].what}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
      <h2>{tr("What this game needs")}</h2>
      <div className="grid plan-guide">
        {needsOf(choice).map(({ title, items }) => (
          <Card key={title}>
            <h3>{tr(title)}</h3>
            <ul {...inEnglish}>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </>
  );
}
