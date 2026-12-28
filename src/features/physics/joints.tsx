import { useEffect, useMemo, useState, type PointerEvent } from "react";
import { useReducedMotionConfig } from "framer-motion";
import { Button, Card } from "../../components/ui";
import { msg, tr } from "../../i18n";
import {
  EngineSettings,
  Goals,
  Words,
  number,
  type Setting,
} from "../workspace/parts";
import { usePlayback } from "../workspace/playback";
import { noScroll, usePull } from "../workspace/pull";
import { SavedWork } from "../workspace/saved-work-card";
import { Tour } from "../workspace/tour";
import {
  jointControls,
  jointGoals,
  jointSettings,
  jointWords,
  kindAbout,
  kindNames,
  readJoint,
} from "./joint-lessons";
import {
  change,
  frameRate,
  kinds,
  letGo,
  limits,
  reach,
  seconds,
  start,
  type Joint,
  type Point,
} from "./joint-model";
import { engines } from "./lessons";

const crate = 0.8;
const view = { x: -5.5, y: -2, width: 11, height: 8.5 };

function Line({
  kind,
  length,
  at,
}: Pick<Joint, "kind" | "length"> & { at: Point }) {
  const { x, y } = at;
  const far = Math.hypot(x, y);
  if (kind === "spring") {
    // Zigzag between two short straight ends.
    const turns = 14;
    const side = far > 0 ? { x: -y / far, y: x / far } : { x: 1, y: 0 };
    const points = Array.from({ length: turns + 1 }, (_, i) => {
      const along = 0.1 + (0.8 * i) / turns;
      const out = i === 0 || i === turns ? 0 : i % 2 ? 0.18 : -0.18;
      return `${(x * along + side.x * out).toFixed(3)},${(y * along + side.y * out).toFixed(3)}`;
    });
    return (
      <polyline
        className="joint"
        points={["0,0", ...points, `${x},${y}`].join(" ")}
      />
    );
  }
  // A loose rope hangs down in the middle.
  const loose =
    kind === "rope" ? Math.sqrt(Math.max(0, length ** 2 - far ** 2)) : 0;
  return (
    <path
      className={"joint " + kind}
      d={`M0 0Q${x / 2} ${y / 2 + (loose > 0.05 ? loose * 0.9 : 0)} ${x} ${y}`}
    />
  );
}

export function Joints({ shown }: { shown: boolean }) {
  const reduced = useReducedMotionConfig();
  const [choice, setChoice] = useState<boolean>();
  const auto = choice ?? !reduced;
  const [joint, setJoint] = useState(start);
  const [run, setRun] = useState(0);
  const [reached, setReached] = useState<number[]>([]);
  const pull = usePull<
    Point & {
      /** The newest joint. On a busy phone, the picture is still older. */
      joint: Joint;
    }
  >();
  const result = useMemo(() => letGo(joint), [joint]);
  const { time, setTime, playing, setPlaying } = usePlayback(
    seconds,
    false,
    auto,
    run,
  );
  useEffect(() => {
    if (!shown) setPlaying(false);
  }, [shown, setPlaying]);
  const at =
    result.frames[
      Math.min(result.frames.length - 1, Math.round(time * frameRate))
    ];

  /** Shows a joint from the beginning. While it is held, nothing moves. */
  function show(next: Joint, holding = false) {
    setJoint(next);
    setTime(0);
    setRun((old) => old + 1);
    setPlaying(auto && !holding);
    if (holding) return;
    const outcome = letGo(next);
    setReached((old) => [
      ...new Set([
        ...old,
        ...jointGoals.flatMap((goal, i) =>
          goal.done(next, outcome) ? [i] : [],
        ),
      ]),
    ]);
  }
  /** A place on the screen, in metres from the hook. */
  function place(event: PointerEvent<SVGElement>): Point {
    const svg = event.currentTarget.ownerSVGElement!;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      svg.getScreenCTM()!.inverse(),
    );
    return { x, y };
  }
  const drop = (event: PointerEvent) => {
    const from = pull.drop(event);
    if (from) show(from.joint);
  };

  const spring = joint.kind === "spring";
  const wide = spring ? reach.x : Math.min(reach.x, joint.length);
  const deep = spring ? reach.y : Math.min(reach.y, joint.length);
  const sliders = [
    ...jointControls
      .filter((control) => spring || !control.spring)
      .map((control) => ({ ...control, ...limits[control.key] })),
    {
      key: "x" as const,
      name: msg("Sideways"),
      unit: "m",
      min: -wide,
      max: wide,
      step: 0.05,
      about: msg("Where the crate is let go, left or right of the hook."),
    },
    {
      key: "y" as const,
      name: msg("Below the hook"),
      unit: "m",
      min: 0,
      max: deep,
      step: 0.05,
      about: msg("How far down the crate is let go."),
    },
  ];
  const facts: [string, string][] = [
    spring
      ? [tr("Bounces in {n} seconds", { n: seconds }), number(result.bounces)]
      : [
          tr("One swing there and back"),
          result.swing === null
            ? tr("Does not swing")
            : tr("{n} s", { n: number(result.swing) }),
        ],
    [tr("Furthest from the hook"), tr("{n} m", { n: number(result.longest) })],
    [
      tr("Hangs still after"),
      result.still === null
        ? tr("Still moving after {n} s", { n: seconds })
        : tr("{n} s", { n: number(result.still) }),
    ],
  ];

  return (
    <>
      <Tour id="joints" />
      <div className="work-layout">
        <div className="stack work-view">
          <Card className="stack work-room">
            <svg
              viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
              role="img"
              aria-label={tr("A crate that hangs from a hook")}
            >
              <polyline
                className="path original"
                points={result.frames
                  .map(({ x, y }) => `${x.toFixed(2)},${y.toFixed(2)}`)
                  .join(" ")}
                vectorEffect="non-scaling-stroke"
              />
              <Line kind={joint.kind} length={joint.length} at={at} />
              <circle className="hook" r={0.14} />
              <g
                ref={noScroll}
                className="held"
                onPointerDown={(event) => {
                  const { x, y } = place(event);
                  // The crate stays under the finger where it was taken.
                  const taken = change(joint, { x: at.x, y: at.y });
                  if (
                    pull.take(event, () => ({
                      ...{ x: at.x - x, y: at.y - y },
                      joint: taken,
                    }))
                  )
                    show(taken, true);
                }}
                onPointerMove={(event) => {
                  const from = pull.from(event);
                  if (!from) return;
                  const { x, y } = place(event);
                  from.joint = change(from.joint, {
                    x: x + from.x,
                    y: y + from.y,
                  });
                  show(from.joint, true);
                }}
                onPointerUp={drop}
                onLostPointerCapture={drop}
              >
                {/* It cannot be seen, and makes room for a finger. */}
                <circle className="reach" cx={at.x} cy={at.y} r={0.75} />
                <rect
                  className="crate yours"
                  x={at.x - crate / 2}
                  y={at.y - crate / 2}
                  width={crate}
                  height={crate}
                  rx={0.08}
                />
              </g>
            </svg>
            <div className="work-play">
              <Button variant="primary" onClick={() => setPlaying(!playing)}>
                {playing
                  ? tr("Pause")
                  : time >= seconds
                    ? tr("Let go again")
                    : tr("Play")}
              </Button>
              <label className="field">
                {tr("Time: {time} s", { time: number(time) })}
                <input
                  type="range"
                  min={0}
                  max={seconds}
                  step={0.05}
                  value={time}
                  onChange={(event) => {
                    setPlaying(false);
                    setTime(Number(event.target.value));
                  }}
                  aria-valuetext={tr("{n} s", { n: number(time) })}
                />
              </label>
            </div>
          </Card>
          <Card className="stack">
            <h2>{tr("What happened")}</h2>
            <table className="physics-facts">
              <tbody>
                {facts.map(([name, value]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
        <Card className="stack work-values">
          <h2>{tr("Joint")}</h2>
          <div className="actions" role="group" aria-label={tr("Joint")}>
            {kinds.map((kind) => (
              <Button
                className="chip"
                key={kind}
                aria-pressed={joint.kind === kind}
                onClick={() => show(change(joint, { kind }))}
              >
                {tr(kindNames[kind])}
              </Button>
            ))}
          </div>
          <p className="small">{tr(kindAbout[joint.kind])}</p>
          <p className="small">
            {tr("Pull the crate and let it go, or use the sliders.")}
          </p>
          {sliders.map(({ key, name, unit, min, max, step, about }) => (
            <div key={key}>
              <label className="field">
                <span>
                  <strong>{tr(name)}</strong>{" "}
                  <bdi dir="ltr">
                    {number(joint[key])} {unit}
                  </bdi>
                </span>
                <input
                  type="range"
                  aria-label={tr(name)}
                  aria-describedby={"joint-" + key}
                  min={min}
                  max={max}
                  step={step}
                  value={joint[key]}
                  onChange={(event) =>
                    show(change(joint, { [key]: Number(event.target.value) }))
                  }
                />
              </label>
              <p className="small" id={"joint-" + key}>
                {tr(about)}
              </p>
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
            <Button onClick={() => show(start)}>{tr("Reset values")}</Button>
          </div>
        </Card>
      </div>
      <SavedWork
        lab="joints"
        current={joint}
        start={start}
        read={readJoint}
        open={show}
      />
      <Goals goals={jointGoals} reached={reached} />
      <Words words={jointWords} />
      <EngineSettings
        engines={engines}
        settings={jointSettings.map(({ unity, ...setting }): Setting => ({
          ...setting,
          extra: (engine) =>
            engine === "unity" &&
            unity && (
              <>
                <br />
                {tr("Your value there:")}{" "}
                <bdi dir="ltr">{number(unity(joint))}</bdi>
              </>
            ),
        }))}
        note={tr(
          "Names can differ in other versions. This is a simple model: the crate cannot turn and there is no air, so the result in an engine will not be the same.",
        )}
      />
    </>
  );
}
