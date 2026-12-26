import { useEffect, useRef, useState } from "react";
import { Button, Card, Status } from "../../components/ui";
import { msg, tr } from "../../i18n";
import { cancelAnswer } from "../ai/service";
import {
  apply,
  editMessages,
  editSchema,
  partNames,
  readSteps,
  readWish,
  type Said,
  type Step,
} from "./edit";
import { askHelper, useHelper } from "./local-model";
import { change, settle, usePlan } from "./store";
import type { Diagram } from "./model";

const examples = [
  msg("Add Shop after Inventory"),
  msg("Connect Shop to Save file"),
  msg("Rename Shop to Market"),
  msg("Remove Market"),
];
const tell = ({ text, part, to }: Said) => tr(text, { part, to });

/** Changes the diagram from a sentence. The steps of a model are shown first. */
export function Wish({ choose }: { choose: () => void }) {
  const helper = useHelper();
  const [wish, setWish] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ said: Said[]; missed: string[] }>();
  const [offer, setOffer] = useState<{
    steps: Step[];
    said: Said[];
    on: Diagram;
  }>();
  const [problem, setProblem] = useState("");
  const running = useRef(false);
  useEffect(
    () => () => {
      if (running.current) void cancelAnswer().catch(() => undefined);
    },
    [],
  );
  // The steps were made for the diagram as it was then.
  const now = usePlan((state) => state.diagram);
  const open = offer?.on === now ? offer : undefined;
  function put(steps: Step[]) {
    const { diagram, done } = apply(usePlan.getState().diagram, steps);
    settle();
    change(diagram);
    choose();
    return done;
  }
  async function send() {
    setProblem("");
    setOffer(undefined);
    setDone(undefined);
    const { steps, rest } = readWish(wish, usePlan.getState().diagram);
    const said = steps.length ? put(steps) : [];
    const diagram = usePlan.getState().diagram;
    const names = partNames(diagram);
    if (!rest.length || helper.state !== "ready" || !names) {
      setDone({ said, missed: rest });
      if (!rest.length) setWish("");
      return;
    }
    setBusy(true);
    running.current = true;
    try {
      const answer = await askHelper(
        helper.id,
        editMessages(rest.join(". "), diagram, names),
        editSchema(names),
      );
      const found = answer === undefined ? [] : readSteps(answer);
      const tried = apply(diagram, found);
      setDone({ said, missed: tried.done.length ? [] : rest });
      if (tried.done.length)
        setOffer({ steps: found, said: tried.done, on: diagram });
    } catch (error) {
      setDone({ said, missed: rest });
      setProblem(tr(error instanceof Error ? error.message : String(error)));
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  return (
    <Card className="stack plan-wish">
      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <label className="field">
          {tr("Change the diagram with words")}
          <input
            dir="auto"
            maxLength={500}
            value={wish}
            placeholder={tr(examples[0])}
            onChange={(event) => setWish(event.target.value)}
          />
        </label>
        <div className="actions">
          <Button type="submit" disabled={busy || !wish.trim()}>
            {tr("Change it")}
          </Button>
          {busy && (
            <Button
              type="button"
              onClick={() => void cancelAnswer().catch(() => undefined)}
            >
              {tr("Stop")}
            </Button>
          )}
        </div>
      </form>
      <details>
        <summary>{tr("What can I write?")}</summary>
        <ul>
          {examples.map((example) => (
            <li key={example}>{tr(example)}</li>
          ))}
        </ul>
        <p className="small">
          {helper.state === "ready"
            ? tr(
                "Other sentences go to the local AI. It proposes steps, and nothing changes before you accept them.",
              )
            : tr(
                "Use the names of the parts. With a Standard or Advanced model running in the AI Assistant, freer sentences work too.",
              )}
        </p>
      </details>
      <div role="status" className="stack">
        {busy && <p>{tr("The AI is reading your sentence…")}</p>}
        {done?.said.map((item, i) => (
          <p key={i}>{tell(item)}</p>
        ))}
        {done?.missed.map((text) => (
          <p key={text}>
            {tr(
              "I could not do this: “{text}”. Check the names of the parts.",
              {
                text,
              },
            )}
          </p>
        ))}
      </div>
      {problem && <Status error>{problem}</Status>}
      {open && (
        <div className="stack">
          <h3>{tr("The AI proposes:")}</h3>
          <ul>
            {open.said.map((item, i) => (
              <li key={i}>{tell(item)}</li>
            ))}
          </ul>
          <div className="actions">
            <Button
              variant="primary"
              onClick={() => {
                setDone({ said: put(open.steps), missed: [] });
                setOffer(undefined);
                setWish("");
              }}
            >
              {tr("Accept")}
            </Button>
            <Button onClick={() => setOffer(undefined)}>{tr("Discard")}</Button>
          </div>
        </div>
      )}
    </Card>
  );
}
