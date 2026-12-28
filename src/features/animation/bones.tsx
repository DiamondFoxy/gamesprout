import { useState, type PointerEvent, type SVGProps } from "react";
import { Button, Card } from "../../components/ui";
import { tr } from "../../i18n";
import { EngineSettings, Goals, Words, number } from "../workspace/parts";
import { noScroll, usePull } from "../workspace/pull";
import { SavedWork } from "../workspace/saved-work-card";
import { Tour } from "../workspace/tour";
import {
  boneControls,
  boneGoals,
  boneSettings,
  boneWords,
  modes,
  readArm,
} from "./bone-lessons";
import {
  ball,
  change,
  distance,
  forward,
  limits,
  start,
  tooFar,
  touches,
  turnTo,
  type Arm,
  type Point,
} from "./bone-model";
import { engines } from "./lessons";

type Part = "upper" | "lower" | "hand";
const view = { x: -5.4, y: -4.2, width: 10.8, height: 8.4 };
const angle = (from: Point, to: Point) =>
  (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
const shoulder = { x: 0, y: 0 };

function Bone({ from, to }: { from: Point; to: Point }) {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  return (
    <path
      className="bone"
      transform={`translate(${from.x} ${-from.y}) rotate(${-angle(from, to)})`}
      d={`M0 0L0.35 -0.16L${length} 0L0.35 0.16Z`}
    />
  );
}

/** The wide line cannot be seen. It makes room for a finger. */
function Limb({
  a,
  b,
  ...props
}: { a: Point; b: Point } & SVGProps<SVGGElement>) {
  const line = { x1: a.x, y1: -a.y, x2: b.x, y2: -b.y };
  return (
    <g {...props}>
      <line className="reach" {...line} />
      <line className="edge" {...line} />
      <line {...line} />
    </g>
  );
}

export function Bones() {
  const [arm, setArm] = useState(start);
  const [reached, setReached] = useState<number[]>([]);
  const pull = usePull<{
    part: Part;
    x: number;
    y: number;
    angle: number;
    /** The newest arm. On a busy phone, the picture is still older. */
    arm: Arm;
  }>();
  const { elbow, hand } = forward(arm);
  const pulling = arm.mode === "pull";
  const touching = touches(arm);

  /** Goals count when the arm is let go, not on the way. */
  function show(next: Arm, holding = false) {
    setArm(next);
    if (holding) return;
    setReached((old) => [
      ...new Set([
        ...old,
        ...boneGoals.flatMap((goal, i) => (goal.done(next) ? [i] : [])),
      ]),
    ]);
  }
  /** A place on the screen, in metres from the shoulder. */
  function place(event: PointerEvent<SVGElement>): Point {
    const svg = event.currentTarget.ownerSVGElement!;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      svg.getScreenCTM()!.inverse(),
    );
    return { x, y: -y };
  }
  const drop = (event: PointerEvent) => {
    const from = pull.drop(event);
    if (from) show(from.arm);
  };
  const grab = (part: Part) => ({
    ref: noScroll,
    onPointerDown: (event: PointerEvent<SVGElement>) => {
      const at = place(event);
      // The arm stays under the finger where it was taken.
      pull.take(event, () => ({
        part,
        arm,
        x: hand.x - at.x,
        y: hand.y - at.y,
        angle:
          part === "upper"
            ? arm.upper - angle(shoulder, at)
            : arm.lower - angle(elbow, at),
      }));
    },
    onPointerMove: (event: PointerEvent<SVGElement>) => {
      const from = pull.from(event);
      if (!from) return;
      const at = place(event);
      const upper = from.part === "upper";
      from.arm = pulling
        ? change(from.arm, { x: at.x + from.x, y: at.y + from.y })
        : turnTo(
            from.arm,
            upper ? "upper" : "lower",
            angle(upper ? shoulder : elbow, at) + from.angle,
          );
      show(from.arm, true);
    },
    onPointerUp: drop,
    onLostPointerCapture: drop,
  });
  // While the hand is pulled, the bones only follow.
  const bone = (part: Part) =>
    pulling ? { className: "limb" } : { className: "limb held", ...grab(part) };

  return (
    <>
      <Tour id="bones" />
      <div className="work-layout">
        <div className="stack work-view">
          <Card className="stack work-room">
            <svg
              className="arm"
              viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
              role="img"
              aria-label={tr("A robot with an arm of two bones, and a ball")}
            >
              <g className="robot">
                <rect x={-2.1} y={-0.6} width={2.2} height={3.1} rx={0.5} />
                <rect x={-1.85} y={-2.5} width={1.7} height={1.6} rx={0.4} />
                <circle className="eye" cx={-1.3} cy={-1.75} r={0.14} />
                <circle className="eye" cx={-0.65} cy={-1.75} r={0.14} />
                <rect x={-1.8} y={2.7} width={0.6} height={1.5} rx={0.2} />
                <rect x={-0.8} y={2.7} width={0.6} height={1.5} rx={0.2} />
              </g>
              <circle
                className={touching ? "ball touched" : "ball"}
                cx={ball.x}
                cy={-ball.y}
                r={ball.size}
              />
              <Limb a={shoulder} b={elbow} {...bone("upper")} />
              <Limb a={elbow} b={hand} {...bone("lower")} />
              <Bone from={shoulder} to={elbow} />
              <Bone from={elbow} to={hand} />
              {tooFar(arm) && (
                <line
                  className="too-far"
                  x1={hand.x}
                  y1={-hand.y}
                  x2={arm.x}
                  y2={-arm.y}
                />
              )}
              <g className="held" {...grab("hand")}>
                <circle className="reach" cx={hand.x} cy={-hand.y} r={0.75} />
                <circle className="hand" cx={hand.x} cy={-hand.y} r={0.36} />
              </g>
            </svg>
            <p className="small" role="status">
              {touching
                ? tr("The hand touches the ball.")
                : tooFar(arm)
                  ? tr("Too far. The arm is as long as it can be.")
                  : tr("The hand is {n} m from the ball.", {
                      n: number(distance(arm)),
                    })}
            </p>
          </Card>
        </div>
        <Card className="stack work-values">
          <h2>{tr("Arm")}</h2>
          <div className="actions" role="group" aria-label={tr("Arm")}>
            {modes.map(([id, name]) => (
              <Button
                className="chip"
                key={id}
                aria-pressed={arm.mode === id}
                onClick={() => show(change(arm, { mode: id }))}
              >
                {tr(name)}
              </Button>
            ))}
          </div>
          <p className="small">
            {tr(modes.find(([id]) => id === arm.mode)![2])}
          </p>
          <p className="small">
            {pulling
              ? tr("Pull the hand in the picture, or use the sliders.")
              : tr(
                  "Pull a bone in the picture to turn it, or use the sliders.",
                )}
          </p>
          {boneControls[arm.mode].map(({ key, name, unit, step, about }) => (
            <div key={key}>
              <label className="field">
                <span>
                  <strong>{tr(name)}</strong>{" "}
                  <bdi dir="ltr">
                    {number(arm[key])}
                    {unit === "°" ? unit : " " + unit}
                  </bdi>
                </span>
                <input
                  type="range"
                  aria-label={tr(name)}
                  aria-describedby={"bone-" + key}
                  {...limits[key]}
                  step={step}
                  value={arm[key]}
                  onChange={(event) =>
                    show(change(arm, { [key]: Number(event.target.value) }))
                  }
                />
              </label>
              <p className="small" id={"bone-" + key}>
                {tr(about)}
              </p>
            </div>
          ))}
          {pulling && (
            <p className="small">
              {/* `|| 0` because rounding can give -0. */}
              {tr(
                "The computer turned the upper arm to {upper}° and the lower arm to {lower}°.",
                {
                  upper: number(Math.round(arm.upper) || 0),
                  lower: number(Math.round(arm.lower) || 0),
                },
              )}
            </p>
          )}
          <div className="actions">
            {pulling && (
              <Button
                onClick={() =>
                  show(change(arm, { side: arm.side === 1 ? -1 : 1 }))
                }
              >
                {tr("Swap the elbow")}
              </Button>
            )}
            <Button onClick={() => show(start)}>{tr("Reset values")}</Button>
          </div>
        </Card>
      </div>
      <SavedWork
        lab="bones"
        current={arm}
        start={start}
        read={readArm}
        open={show}
      />
      <Goals goals={boneGoals} reached={reached} />
      <Words words={boneWords} />
      <EngineSettings
        engines={engines}
        settings={boneSettings}
        note={tr(
          "Names can differ in other versions. Godot says that its 2D modifications are experimental and can change.",
        )}
      />
    </>
  );
}
