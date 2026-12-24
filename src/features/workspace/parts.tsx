import { useState, type ReactNode } from "react";
import { Check, Circle } from "lucide-react";
import { Button, Card } from "../../components/ui";
import { locale, tr } from "../../i18n";
import "./workspace.css";

export type Engine = "unity" | "unreal" | "godot";
export const number = (value: number) =>
  value.toLocaleString(locale(), { maximumFractionDigits: 2 });

export function Goals({
  goals,
  reached,
}: {
  goals: readonly { name: string; hint: string }[];
  reached: number[];
}) {
  return (
    <Card className="stack work-goals">
      <h2>{tr("Try these goals")}</h2>
      <ul role="status">
        {goals.map((goal, i) => {
          const done = reached.includes(i);
          return (
            <li key={goal.name}>
              {done ? (
                <Check
                  size={18}
                  role="img"
                  aria-label={tr("Done")}
                  className="teal"
                />
              ) : (
                <Circle size={18} role="img" aria-label={tr("Not done")} />
              )}
              <span>
                {tr(goal.name)}{" "}
                {!done && <span className="small muted">{tr(goal.hint)}</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export function Words({
  words,
}: {
  words: readonly (readonly [string, string])[];
}) {
  return (
    <Card className="stack work-goals">
      <h2>{tr("Words to know")}</h2>
      <dl className="work-words">
        {words.map(([word, meaning]) => (
          <div key={word}>
            <dt>
              <strong>{tr(word)}</strong>
            </dt>
            <dd>{tr(meaning)}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export type Setting = {
  name: string;
  /** An engine without a place has no such setting in its manual. */
  where: Partial<Record<Engine, string>>;
  extra?: (engine: Engine) => ReactNode;
};

/** Where the same settings are in each engine. Menu names stay in English. */
export function EngineSettings({
  engines,
  settings,
  note,
}: {
  engines: readonly (readonly [Engine, string])[];
  settings: readonly Setting[];
  note: string;
}) {
  const [engine, setEngine] = useState<Engine>("unity");
  return (
    <Card className="stack work-engines">
      <h2>{tr("Find these settings in your engine")}</h2>
      <div className="bar filters">
        {engines.map(([id, name]) => (
          <Button
            className="chip"
            key={id}
            aria-pressed={engine === id}
            onClick={() => setEngine(id)}
          >
            <bdi lang="en">{name}</bdi>
          </Button>
        ))}
      </div>
      <dl>
        {settings.map(({ name, where, extra }) => (
          <div key={name}>
            <dt>{tr(name)}</dt>
            <dd>
              {where[engine] ? (
                <bdi lang="en" dir="ltr">
                  {where[engine]}
                </bdi>
              ) : (
                tr("We did not find this in the engine's manual.")
              )}
              {extra?.(engine)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="small">{note}</p>
    </Card>
  );
}
