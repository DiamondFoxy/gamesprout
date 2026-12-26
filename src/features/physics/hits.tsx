import { useEffect, useMemo, useState } from "react";
import { useReducedMotionConfig } from "framer-motion";
import { Button, Card } from "../../components/ui";
import { tr } from "../../i18n";
import { EngineSettings, Goals, Words, number } from "../workspace/parts";
import { usePlayback } from "../workspace/playback";
import { SavedWork } from "../workspace/saved-work-card";
import {
  hitControls,
  hitGoals,
  hitSettings,
  hitWords,
  partNames,
  phaseNames,
  readAttack,
  reasons,
  views,
} from "./hit-lessons";
import {
  damage,
  faces,
  hero,
  hitbox,
  hurtboxes,
  limits,
  phase,
  project,
  start,
  strike,
  type Attack,
  type Box,
  type Camera,
  type Point,
} from "./hit-model";
import { engines } from "./lessons";

/** An attack is too fast to see, so a second takes three. */
const slow = 3;

const corners = (points: { x: number; y: number }[]) =>
  points.map(({ x, y }) => `${x.toFixed(3)},${y.toFixed(3)}`).join(" ");
const flat = (box: Box, camera: Camera) =>
  corners(
    (
      [
        [box.from[0], 0, box.from[2]],
        [box.to[0], 0, box.from[2]],
        [box.to[0], 0, box.to[2]],
        [box.from[0], 0, box.to[2]],
      ] as Point[]
    ).map((point) => project(point, camera)),
  );

function Fight({
  attack,
  time,
  camera,
  hurt,
}: {
  attack: Attack;
  time: number;
  camera: Camera;
  hurt: string | undefined;
}) {
  const target = hurtboxes(attack, time);
  const awake = phase(attack, time) === "active";
  const things = [
    { name: "hero", box: hero },
    { name: "hurt body" + (hurt === "body" ? " now" : ""), box: target.body },
    { name: "hurt head" + (hurt === "head" ? " now" : ""), box: target.head },
    { name: "hit" + (awake ? " awake" : ""), box: hitbox(attack) },
  ];
  const near = ({ from, to }: Box) =>
    project(from.map((value, i) => (value + to[i]) / 2) as never, camera).near;
  const floor: Box = { from: [-1, 0, -1.6], to: [3.8, 0, 1.6] };
  return (
    <svg
      viewBox={attack.view === "2d" ? "-3.2 -3.2 6.4 3.5" : "-3.2 -3.2 6.4 4.5"}
      role="img"
      aria-label={tr("A strike with its hitbox, and a target with hurtboxes")}
      data-hit={hurt}
    >
      {attack.view === "2d" ? (
        <rect className="floor" x={-3.2} y={0} width={6.4} height={0.12} />
      ) : (
        <>
          <polygon className="ground" points={flat(floor, camera)} />
          {things.map(({ name, box }) => (
            <polygon className="shade" key={name} points={flat(box, camera)} />
          ))}
        </>
      )}
      {things
        .sort((a, b) => near(a.box) - near(b.box))
        .map(({ name, box }) => (
          <g className={"fight-box " + name} key={name.split(" now")[0]}>
            {faces(box, camera).map((face, i) => (
              <polygon key={i} points={corners(face)} />
            ))}
          </g>
        ))}
    </svg>
  );
}

export function Hits({ shown }: { shown: boolean }) {
  const reduced = useReducedMotionConfig();
  const [choice, setChoice] = useState<boolean>();
  const auto = choice ?? !reduced;
  const [attack, setAttack] = useState(start);
  const [around, setAround] = useState(-30);
  const [run, setRun] = useState(0);
  const [reached, setReached] = useState<number[]>([]);
  const outcome = useMemo(() => strike(attack), [attack]);
  const { length, hit, miss } = outcome;
  const clock = usePlayback(length * slow, false, auto, run);
  const { playing, setPlaying } = clock;
  const time = clock.time / slow;
  useEffect(() => {
    if (!shown) setPlaying(false);
  }, [shown, setPlaying]);

  function show(next: Attack) {
    setAttack(next);
    clock.setTime(0);
    setRun((old) => old + 1);
    setPlaying(auto);
    const result = strike(next);
    setReached((old) => [
      ...new Set([
        ...old,
        ...hitGoals.flatMap((goal, i) => (goal.done(next, result) ? [i] : [])),
      ]),
    ]);
  }
  const now = phase(attack, time);
  // Shares below 1 in all would leave a part of the bar empty.
  const share = 100 / length;
  const flash = hit && time >= hit.at - 1e-9 && time < hit.at + 0.2;
  const facts: [string, string][] = [
    [tr("Result"), hit ? tr(partNames[hit.part]) : tr("Miss")],
    [
      tr("Why"),
      hit
        ? tr("The boxes overlap after {n} s.", { n: number(hit.at) })
        : tr(reasons[miss!]),
    ],
    [tr("Damage"), number(hit ? damage[hit.part] : 0)],
    [tr("Time to react"), tr("{n} s", { n: number(attack.windup) })],
    [tr("Time to strike back"), tr("{n} s", { n: number(attack.recovery) })],
  ];

  return (
    <>
      <div className="work-layout">
        <div className="stack work-view">
          <Card className="stack work-room">
            <Fight
              attack={attack}
              time={time}
              camera={
                attack.view === "3d"
                  ? { around, down: 25 }
                  : { around: 0, down: 0 }
              }
              hurt={flash ? hit.part : undefined}
            />
            <div className="fight-phases" aria-hidden="true">
              {(["windup", "active", "recovery"] as const).map((name) => (
                <span
                  className={name + (now === name ? " now" : "")}
                  key={name}
                  style={{ flexGrow: attack[name] * share }}
                />
              ))}
              <span
                style={{
                  flexGrow:
                    (length - attack.windup - attack.active - attack.recovery) *
                    share,
                }}
              />
            </div>
            <p className="fight-now">
              <strong>{tr(phaseNames[now])}</strong>
            </p>
            <div className="work-play">
              <Button variant="primary" onClick={() => setPlaying(!playing)}>
                {playing
                  ? tr("Pause")
                  : time >= length
                    ? tr("Strike again")
                    : tr("Play")}
              </Button>
              <label className="field">
                {tr("Time: {time} s", { time: number(time) })}
                <input
                  type="range"
                  min={0}
                  max={length}
                  step={0.01}
                  value={time}
                  onChange={(event) => {
                    setPlaying(false);
                    clock.setTime(Number(event.target.value) * slow);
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
          <h2>{tr("Attack")}</h2>
          <div className="actions" role="group" aria-label={tr("View")}>
            {views.map(([view, name]) => (
              <Button
                className="chip"
                key={view}
                aria-pressed={attack.view === view}
                onClick={() => show({ ...attack, view })}
              >
                {name}
              </Button>
            ))}
          </div>
          {attack.view === "3d" && (
            <label className="field">
              <span>
                <strong>{tr("Camera around")}</strong>{" "}
                <bdi dir="ltr">{number(around)}°</bdi>
              </span>
              <input
                type="range"
                aria-label={tr("Camera around")}
                min={-90}
                max={90}
                step={5}
                value={around}
                onChange={(event) => setAround(Number(event.target.value))}
              />
            </label>
          )}
          <p className="physics-legend fight-legend small">
            <span className="awake">{tr("Hitbox, awake")}</span>
            <span className="asleep">{tr("Hitbox, asleep")}</span>
            <span className="hurt">{tr("Hurtbox")}</span>
          </p>
          <label>
            <input
              type="checkbox"
              checked={attack.jumps}
              onChange={(event) =>
                show({ ...attack, jumps: event.target.checked })
              }
            />{" "}
            {tr("The target jumps")}
          </label>
          {hitControls
            .filter(
              ({ only }) =>
                !only || (only === "3d" ? attack.view === "3d" : attack.jumps),
            )
            .map(({ key, name, unit, step, about }) => (
              <div key={key}>
                <label className="field">
                  <span>
                    <strong>{tr(name)}</strong>{" "}
                    <bdi dir="ltr">
                      {number(attack[key])} {unit}
                    </bdi>
                  </span>
                  <input
                    type="range"
                    aria-label={tr(name)}
                    aria-describedby={"hit-" + key}
                    {...limits[key]}
                    step={step}
                    value={attack[key]}
                    onChange={(event) =>
                      show({ ...attack, [key]: Number(event.target.value) })
                    }
                  />
                </label>
                <p className="small" id={"hit-" + key}>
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
          <p className="small">
            {tr("It plays three times slower than in a game.")}
          </p>
          <div className="actions">
            <Button onClick={() => show(start)}>{tr("Reset values")}</Button>
          </div>
        </Card>
      </div>
      <SavedWork
        lab="hits"
        current={attack}
        start={start}
        read={readAttack}
        open={show}
      />
      <Goals goals={hitGoals} reached={reached} />
      <Words words={hitWords} />
      <EngineSettings
        engines={engines}
        settings={hitSettings}
        note={tr(
          "Names can differ in other versions. This is a simple model: a strike is one straight box, and it can hit only once.",
        )}
      />
    </>
  );
}
