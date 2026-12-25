import { useRef, useState, type PointerEvent } from "react";
import { Button, Card } from "../../components/ui";
import { tr } from "../../i18n";
import { EngineSettings, Goals, Words, number } from "../workspace/parts";
import { SavedWork } from "../workspace/saved-work-card";
import { Tour } from "../workspace/tour";
import { wrap } from "./bone-model";
import { engines } from "./lessons";
import {
  directions,
  readBox,
  spaceGoals,
  spaceSettings,
  spaceWords,
  stretches,
  tools,
  views,
  ways,
  type Tool,
} from "./space-lessons";
import {
  axisNames,
  distance,
  fits,
  isThere,
  limits,
  placeOf,
  pointOf,
  project,
  rules,
  shown,
  sides,
  sizeAlong,
  start,
  target,
  turnShown,
  visibleSides,
  type Box,
  type Camera,
  type Place,
  type Side,
} from "./space-model";

const view = { width: 10.8, height: 7.6 };
type Dot = { x: number; y: number };
const path = (dots: readonly Dot[]) =>
  "M" + dots.map(({ x, y }) => `${x} ${y}`).join("L") + "Z";

function Line({ from, to, name }: { from: Dot; to: Dot; name?: string }) {
  return <line className={name} x1={from.x} y1={from.y} x2={to.x} y2={to.y} />;
}

/** The floor, with a line for every metre. Two of them are the flat axes. */
function Floor({ box, camera }: { box: Box; camera: Camera }) {
  const at = (right: number, forward: number) =>
    project({ right, up: 0, forward }, camera);
  const { axes } = rules[box.engine];
  const nameOf = (place: keyof Place) =>
    "axis-" + axisNames.find((axis) => axes[axis].place === place);
  return (
    <g className="floor">
      {[-4, -3, -2, -1, 1, 2, 3, 4].map((n) => (
        <g key={n}>
          <Line from={at(n, -4)} to={at(n, 4)} />
          <Line from={at(-4, n)} to={at(4, n)} />
        </g>
      ))}
      <Line name={nameOf("right")} from={at(-4, 0)} to={at(4, 0)} />
      <Line name={nameOf("forward")} from={at(0, -4)} to={at(0, 4)} />
    </g>
  );
}

/** The three arrows on the box. They show where each number grows. */
function Arrows({ box, camera }: { box: Box; camera: Camera }) {
  const middle = pointOf(box, 0, 0.5, 0);
  const from = project(middle, camera);
  return (
    <g className="arrows">
      {axisNames.map((axis) => {
        const { place, sign } = rules[box.engine].axes[axis];
        const to = project(
          { ...middle, [place]: middle[place] + sign * 1.9 },
          camera,
        );
        const length = Math.hypot(to.x - from.x, to.y - from.y);
        // An arrow that points at the camera would only be a stub.
        if (length < 0.8) return;
        const way = {
          x: (to.x - from.x) / length,
          y: (to.y - from.y) / length,
        };
        const side = { x: -way.y * 0.13, y: way.x * 0.13 };
        const neck = { x: to.x - way.x * 0.32, y: to.y - way.y * 0.32 };
        return (
          <g key={axis} className={"axis-" + axis}>
            <Line from={from} to={neck} />
            <path
              d={path([
                to,
                { x: neck.x + side.x, y: neck.y + side.y },
                { x: neck.x - side.x, y: neck.y - side.y },
              ])}
            />
            <text x={to.x + way.x * 0.28} y={to.y + way.y * 0.28}>
              {axis.toUpperCase()}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export function Space() {
  const [box, setBox] = useState(start);
  const [tool, setTool] = useState<Tool>("move");
  const [camera, setCamera] = useState(views[0][1]);
  const [reached, setReached] = useState<number[]>([]);
  const held = useRef<{ x: number; y: number; camera: Camera }>(undefined);
  const { engine } = box;
  const { axes, up, unit, spin } = rules[engine];
  const letter = up.toUpperCase();
  const there = isThere(box);
  const fitting = fits(box);

  function show(next: Box) {
    setBox(next);
    setReached((old) => [
      ...new Set([
        ...old,
        ...spaceGoals.flatMap((goal, i) => (goal.done(next) ? [i] : [])),
      ]),
    ]);
  }
  const drop = () => (held.current = undefined);
  const corners = (shape: typeof target, side: Side) =>
    sides[side].map(([r, u, f]) => project(pointOf(shape, r, u, f), camera));
  /** Straight down from the box, because height is hard to see. */
  const shadow = corners({ ...box, up: 0 }, "bottom");
  const eye = (right: number) =>
    path(
      [
        [-0.08, 0.55],
        [0.08, 0.55],
        [0.08, 0.75],
        [-0.08, 0.75],
      ].map(([r, u]) => project(pointOf(box, right + r, u, 0.5), camera)),
    );
  const slider = (
    id: string,
    name: string,
    about: string,
    text: string,
    input: { min: number; max: number; step: number; value: number },
    change: (value: number) => void,
  ) => (
    <div key={id}>
      <label className="field">
        <span>
          <strong>{name}</strong> <bdi dir="ltr">{text}</bdi>
        </span>
        <input
          type="range"
          aria-label={name}
          aria-describedby={"space-" + id}
          {...input}
          onChange={(event) => change(Number(event.target.value))}
        />
      </label>
      <p className="small" id={"space-" + id}>
        {about}
      </p>
    </div>
  );

  return (
    <>
      <Tour id="3d" />
      <div className="work-layout">
        <div className="stack work-view">
          <Card className="stack work-room">
            <svg
              className="space"
              viewBox={`${-view.width / 2} ${-view.height / 2} ${view.width} ${view.height}`}
              role="img"
              aria-label={tr("A box in 3D and the outline of its target")}
              onPointerDown={(event: PointerEvent<SVGSVGElement>) => {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                held.current = { x: event.clientX, y: event.clientY, camera };
              }}
              onPointerMove={(event) => {
                const from = held.current;
                if (!from) return;
                // The whole width is half a turn.
                const turn = 180 / event.currentTarget.clientWidth;
                const height =
                  from.camera.above + (event.clientY - from.y) * turn;
                setCamera({
                  around: wrap(
                    from.camera.around + (event.clientX - from.x) * turn,
                  ),
                  above: Math.min(90, Math.max(0, height)),
                });
              }}
              onPointerUp={drop}
              onLostPointerCapture={drop}
            >
              <Floor box={box} camera={camera} />
              <path className="shadow" d={path(shadow)} />
              {box.up > 0 && (
                <Line
                  name="height"
                  from={project(box, camera)}
                  to={project({ ...box, up: 0 }, camera)}
                />
              )}
              <g className="box">
                {visibleSides(box, camera).map(({ side, corners }) => (
                  <g key={side} className={"side-" + side}>
                    <path d={path(corners)} />
                    {side === "front" && (
                      <path className="eyes" d={eye(-0.2) + eye(0.2)} />
                    )}
                  </g>
                ))}
              </g>
              <path
                className={fitting ? "target fits" : "target"}
                d={(["top", "bottom", "right", "left"] as const)
                  .map((side) => path(corners(target, side)))
                  .join("")}
              />
              <Arrows box={box} camera={camera} />
            </svg>
            <div className="actions" role="group" aria-label={tr("Look from")}>
              {views.map(([name, place]) => (
                <Button
                  className="chip"
                  key={name}
                  aria-pressed={
                    camera.around === place.around &&
                    camera.above === place.above
                  }
                  onClick={() => setCamera(place)}
                >
                  {tr(name)}
                </Button>
              ))}
            </div>
            <p role="status" className="small">
              {fitting
                ? tr("The box fits the target.")
                : there
                  ? tr("The place is right. Now turn and scale the box.")
                  : tr("The box is {n} m from the target.", {
                      n: number(distance(box, target)),
                    })}
            </p>
          </Card>
        </div>
        <Card className="stack work-values">
          <h2>{tr("Box")}</h2>
          <div className="actions" role="group" aria-label={tr("Axes of")}>
            {engines.map(([id, name]) => (
              <Button
                className="chip"
                key={id}
                aria-pressed={engine === id}
                // The box stays where it is, so this alone reaches no goal.
                onClick={() => setBox({ ...box, engine: id })}
              >
                <bdi lang="en">{name}</bdi>
              </Button>
            ))}
          </div>
          <p className="small">{tr(directions[engine])}</p>
          <div className="actions" role="group" aria-label={tr("Tool")}>
            {tools.map(([id, name]) => (
              <Button
                className="chip"
                key={id}
                aria-pressed={tool === id}
                onClick={() => setTool(id)}
              >
                {tr(name)}
              </Button>
            ))}
          </div>
          {tool === "move" &&
            axisNames.map((axis) => {
              const { place, ...input } = shown(engine, axis, box);
              return slider(
                axis,
                tr("Position {axis}", { axis: axis.toUpperCase() }),
                tr(ways[place][axes[axis].sign === 1 ? 0 : 1]),
                number(input.value) + " " + unit,
                input,
                (value) => show({ ...box, ...placeOf(engine, axis, value) }),
              );
            })}
          {tool === "turn" &&
            slider(
              "turn",
              tr("Rotation {axis}", { axis: letter }),
              spin === 1
                ? tr(
                    "Turns around the axis that points up. From above, larger numbers go with the clock.",
                  )
                : tr(
                    "Turns around the axis that points up. From above, larger numbers go against the clock.",
                  ),
              number(turnShown(engine, box.turn)) + "°",
              {
                ...limits.turn,
                step: 5,
                value: turnShown(engine, box.turn),
              },
              (value) => show({ ...box, turn: turnShown(engine, value) }),
            )}
          {tool === "scale" &&
            axisNames.map((axis) => {
              const { place } = axes[axis];
              const key = sizeAlong[place];
              return slider(
                axis,
                tr("Scale {axis}", { axis: axis.toUpperCase() }),
                tr(stretches[place]),
                number(box[key]) + "×",
                { ...limits[key], step: 0.1, value: box[key] },
                (value) => show({ ...box, [key]: value }),
              );
            })}
          <div className="actions">
            <Button onClick={() => show({ ...start, engine })}>
              {tr("Reset values")}
            </Button>
          </div>
          <h3>{tr("Camera")}</h3>
          <p className="small">
            {tr("Pull the picture to look around, or use the sliders.")}
          </p>
          {slider(
            "around",
            tr("Camera around"),
            tr("Goes around the box. At 0° you look forward."),
            number(Math.round(camera.around) || 0) + "°",
            { min: -180, max: 180, step: 5, value: camera.around },
            (around) => setCamera({ ...camera, around }),
          )}
          {slider(
            "above",
            tr("Camera height"),
            tr("At 90° you look straight down."),
            number(Math.round(camera.above)) + "°",
            { min: 0, max: 90, step: 5, value: camera.above },
            (above) => setCamera({ ...camera, above }),
          )}
        </Card>
      </div>
      <SavedWork
        lab="3d"
        current={box}
        start={start}
        read={readBox}
        open={show}
      />
      <Goals goals={spaceGoals} reached={reached} />
      <Words words={spaceWords} />
      <EngineSettings
        engines={engines}
        settings={spaceSettings}
        note={tr(
          "Names can differ in other versions. Here the position is the middle of the bottom of the box. New cubes in the engines count from their middle.",
        )}
      />
    </>
  );
}
