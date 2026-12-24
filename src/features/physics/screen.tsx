import { useEffect, useMemo, useState } from "react";
import { useReducedMotionConfig } from "framer-motion";
import { Check, Circle } from "lucide-react";
import { Button, Card, Heading } from "../../components/ui";
import { locale, tr } from "../../i18n";
import {
  controls,
  engineGravity,
  engines,
  goals,
  materials,
  places,
  type Engine,
} from "./lessons";
import {
  frameRate,
  room,
  seconds,
  start,
  throwCrate,
  type Frame,
  type Throw,
} from "./model";
import "./physics.css";

const original = throwCrate(start);
const number = (value: number) =>
  value.toLocaleString(locale(), { maximumFractionDigits: 2 });
const line = (frames: Frame[]) =>
  frames
    .map(({ x, y }) => `${x.toFixed(2)},${(-y - room.crate / 2).toFixed(2)}`)
    .join(" ");

function Crate({ at, className }: { at: Frame; className: string }) {
  return (
    <rect
      className={className}
      x={at.x - room.crate / 2}
      y={-at.y - room.crate}
      width={room.crate}
      height={room.crate}
      rx={0.08}
    />
  );
}

function Room({ result, auto }: { result: Throw; auto: boolean }) {
  const last = Math.round((result.stopped ?? seconds) * frameRate);
  const [frame, setFrame] = useState(auto ? 0 : last);
  const [playing, setPlaying] = useState(auto);
  useEffect(() => {
    if (!playing) return;
    let request = 0;
    let began: number | undefined;
    const from = frame;
    const draw = (now: number) => {
      began ??= now;
      const next = from + Math.round(((now - began) / 1000) * frameRate);
      setFrame(Math.min(last, next));
      if (next >= last) setPlaying(false);
      else request = requestAnimationFrame(draw);
    };
    request = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(request);
    // Playing goes on from the frame that was shown when it began.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, last]);
  const time = frame / frameRate;
  return (
    <Card className="stack physics-room">
      <svg
        viewBox={`0 ${-room.height - room.crate - 0.2} ${room.width} ${room.height + room.crate + 0.5}`}
        role="img"
        aria-label={tr("The path of your crate and of the original crate")}
      >
        <polyline
          className="path original"
          points={line(original.frames)}
          vectorEffect="non-scaling-stroke"
        />
        <polyline
          className="path yours"
          points={line(result.frames)}
          vectorEffect="non-scaling-stroke"
        />
        <rect className="floor" x={0} y={0} width={room.width} height={0.3} />
        <Crate className="crate original" at={original.frames[frame]} />
        <Crate className="crate yours" at={result.frames[frame]} />
      </svg>
      <p className="physics-legend small">
        <span className="yours">{tr("Your crate")}</span>
        <span className="original">{tr("Original values")}</span>
      </p>
      <div className="physics-play">
        <Button
          variant="primary"
          onClick={() => {
            if (!playing && frame >= last) setFrame(0);
            // The effect reads the new frame because both change together.
            setPlaying(!playing);
          }}
        >
          {playing
            ? tr("Pause")
            : frame >= last
              ? tr("Throw again")
              : tr("Play")}
        </Button>
        <label className="field">
          {tr("Time: {time} seconds", { time: number(time) })}
          <input
            type="range"
            min={0}
            max={last}
            value={frame}
            onChange={(event) => {
              setPlaying(false);
              setFrame(Number(event.target.value));
            }}
            aria-valuetext={tr("{n} seconds", { n: number(time) })}
          />
        </label>
      </div>
    </Card>
  );
}

function Facts({ result }: { result: Throw }) {
  const rows: [string, (item: Throw) => string][] = [
    [
      tr("Highest bounce"),
      (item) =>
        item.highest === null
          ? tr("Never lands")
          : tr("{n} m", { n: number(item.highest) }),
    ],
    [tr("Distance moved"), (item) => tr("{n} m", { n: number(item.distance) })],
    [
      tr("Stops after"),
      (item) =>
        item.stopped === null
          ? tr("Still moving after {n} s", { n: seconds })
          : tr("{n} s", { n: number(item.stopped) }),
    ],
  ];
  return (
    <Card className="stack">
      <h2>{tr("What happened")}</h2>
      <table className="physics-facts">
        <thead>
          <tr>
            <td />
            <th scope="col">{tr("Your crate")}</th>
            <th scope="col">{tr("Original values")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, show]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{show(result)}</td>
              <td className="muted">{show(original)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

export default function PhysicsLab() {
  const [values, setValues] = useState(start);
  const reduced = useReducedMotionConfig();
  const [choice, setChoice] = useState<boolean>();
  const auto = choice ?? !reduced;
  const [engine, setEngine] = useState<Engine>("unity");
  const [reached, setReached] = useState<number[]>([]);
  const result = useMemo(() => throwCrate(values), [values]);
  const change = (next: typeof values) => {
    setValues(next);
    const outcome = throwCrate(next);
    setReached((old) => [
      ...new Set([
        ...old,
        ...goals.flatMap((goal, i) => (goal.done(next, outcome) ? [i] : [])),
      ]),
    ]);
  };
  return (
    <>
      <Heading
        title={tr("Physics Lab")}
        subtitle={tr(
          "Change a value and see at once how the crate falls, bounces and slides.",
        )}
      />
      <div className="physics-layout">
        <div className="stack physics-view">
          <Room
            key={JSON.stringify(values) + auto}
            result={result}
            auto={auto}
          />
          <Facts result={result} />
        </div>
        <Card className="stack physics-values">
          <h2>{tr("Values")}</h2>
          {controls.map(({ key, name, unit, min, max, step, about }) => (
            <div key={key}>
              <label className="field">
                <span>
                  <strong>{tr(name)}</strong>{" "}
                  <bdi dir="ltr">
                    {number(values[key])} {unit}
                  </bdi>
                </span>
                <input
                  type="range"
                  aria-label={tr(name)}
                  aria-describedby={"physics-" + key}
                  min={min}
                  max={max}
                  step={step}
                  value={values[key]}
                  onChange={(event) =>
                    change({ ...values, [key]: Number(event.target.value) })
                  }
                />
              </label>
              <p className="small" id={"physics-" + key}>
                {tr(about)}
              </p>
              {key === "gravity" && (
                <div className="actions">
                  {places.map(([place, gravity]) => (
                    <Button
                      className="chip"
                      key={place}
                      aria-pressed={values.gravity === gravity}
                      onClick={() => change({ ...values, gravity })}
                    >
                      {tr(place)}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ))}
          <label>
            <input
              type="checkbox"
              checked={auto}
              onChange={(event) => setChoice(event.target.checked)}
            />{" "}
            {tr("Play the movement after each change")}
          </label>
          <div className="actions">
            <Button onClick={() => setValues(start)}>
              {tr("Reset values")}
            </Button>
          </div>
        </Card>
      </div>
      <Card className="stack physics-goals">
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
                  {!done && (
                    <span className="small muted">{tr(goal.hint)}</span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </Card>
      <Card className="stack physics-engines">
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
          {controls.map(({ key, name, where }) => (
            <div key={key}>
              <dt>{tr(name)}</dt>
              <dd>
                <bdi lang="en" dir="ltr">
                  {where[engine]}
                </bdi>
                {key === "gravity" && (
                  <>
                    <br />
                    {tr("Your value there:")}{" "}
                    <bdi dir="ltr">{engineGravity[engine](values.gravity)}</bdi>
                  </>
                )}
              </dd>
            </div>
          ))}
          {materials[engine] && (
            <div>
              <dt>{tr("New material")}</dt>
              <dd>
                <bdi lang="en" dir="ltr">
                  {materials[engine]}
                </bdi>
              </dd>
            </div>
          )}
        </dl>
        <p className="small">
          {tr(
            "Names can differ in other versions. This is a simple model: the crate cannot tip over, and an engine also mixes the bounce and friction of both surfaces, so its result will not be the same.",
          )}
        </p>
      </Card>
    </>
  );
}
