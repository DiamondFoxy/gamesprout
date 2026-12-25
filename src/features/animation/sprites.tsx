import { useEffect, useState } from "react";
import { useReducedMotionConfig } from "framer-motion";
import { Button, Card } from "../../components/ui";
import { tr } from "../../i18n";
import { EngineSettings, Goals, Words, number } from "../workspace/parts";
import { usePlayback } from "../workspace/playback";
import { SavedWork } from "../workspace/saved-work-card";
import { engines } from "./lessons";
import { goals, readClip, settings, words } from "./sprite-lessons";
import {
  cell,
  change,
  frameAt,
  limits,
  pixels,
  sheet,
  start,
  total,
  type Clip,
} from "./sprite-model";

function Picture() {
  return (
    <g shapeRendering="crispEdges">
      {pixels.map(([x, y, width, height, fill], i) => (
        <rect key={i} {...{ x, y, width, height, fill }} />
      ))}
    </g>
  );
}

export function SpriteSheet({ shown }: { shown: boolean }) {
  const reduced = useReducedMotionConfig();
  const [clip, setClip] = useState<Clip>(start);
  const [reached, setReached] = useState<number[]>([]);
  const count = clip.last - clip.first + 1;
  const { time, setTime, playing, setPlaying } = usePlayback(
    count / clip.rate,
    true,
    !reduced,
  );
  useEffect(() => {
    if (!shown) setPlaying(false);
  }, [shown, setPlaying]);
  const frame = playing
    ? frameAt(clip, time)
    : // A paused clip can stand at its very end, which is its last frame.
      Math.min(clip.last, clip.first + Math.floor(time * clip.rate + 1e-6));
  const now = cell(clip, frame);
  const even =
    sheet.width % clip.columns === 0 && sheet.height % clip.rows === 0;
  const frames = Array.from({ length: total(clip) }, (_, i) => i + 1);

  function show(next: Clip) {
    setClip(next);
    setReached((old) => [
      ...new Set([
        ...old,
        ...goals.flatMap((goal, i) => (goal.done(next) ? [i] : [])),
      ]),
    ]);
    if (!playing) setTime(0);
  }
  const go = (to: number) => {
    setPlaying(false);
    // The middle of a frame, so that rounding cannot show the one before it.
    setTime((to - clip.first + 0.5) / clip.rate);
  };
  const sliders: [
    name: string,
    key: keyof Clip,
    min: number,
    max: number,
    about?: string,
  ][] = [
    [
      tr("Columns"),
      "columns",
      limits.columns.min,
      limits.columns.max,
      tr("How many frames are beside each other."),
    ],
    [
      tr("Rows"),
      "rows",
      limits.rows.min,
      limits.rows.max,
      tr("How many frames are below each other."),
    ],
    [tr("First frame"), "first", 1, total(clip)],
    [tr("Last frame"), "last", 1, total(clip)],
    [tr("Frames a second"), "rate", limits.rate.min, limits.rate.max],
  ];

  return (
    <>
      <div className="work-layout">
        <div className="stack work-view">
          <Card className="stack work-room sprite-room">
            <div className="sprite-pictures">
              <svg
                className="sprite-sheet"
                viewBox={`0 0 ${sheet.width} ${sheet.height}`}
                role="img"
                aria-label={tr(
                  "A sprite sheet with a small character standing, walking and jumping. The grid has {columns} columns and {rows} rows.",
                  { columns: clip.columns, rows: clip.rows },
                )}
              >
                <Picture />
                {frames.map((n) => {
                  const box = cell(clip, n);
                  const used = n >= clip.first && n <= clip.last;
                  return (
                    <g key={n} className={used ? "used" : undefined}>
                      <rect {...box} className="cell" />
                      <text x={box.x + 1.5} y={box.y + 6}>
                        {number(n)}
                      </text>
                    </g>
                  );
                })}
                <rect {...now} className="cell now" />
              </svg>
              <svg
                className="sprite-now"
                viewBox={`0 0 ${now.width} ${now.height}`}
                role="img"
                aria-label={tr("Frame {n} of the sprite sheet", { n: frame })}
              >
                {/* The inner picture hides everything outside the cell. */}
                <svg
                  width={now.width}
                  height={now.height}
                  viewBox={`${now.x} ${now.y} ${now.width} ${now.height}`}
                >
                  <Picture />
                </svg>
                <rect className="cell" width={now.width} height={now.height} />
              </svg>
            </div>
            <div className="work-play">
              <Button variant="primary" onClick={() => setPlaying(!playing)}>
                {playing ? tr("Pause") : tr("Play")}
              </Button>
              <label className="field">
                {tr("Frame: {n}", { n: frame })}
                <input
                  type="range"
                  min={clip.first}
                  max={clip.last}
                  value={frame}
                  disabled={count === 1}
                  onChange={(event) => go(Number(event.target.value))}
                />
              </label>
            </div>
          </Card>
        </div>
        <Card className="stack work-values">
          <h2>{tr("Values")}</h2>
          {sliders.map(([name, key, min, max, about]) => (
            <label className="field" key={key}>
              <span>
                <strong>{name}</strong> {number(clip[key])}
              </span>
              <input
                type="range"
                aria-label={name}
                min={min}
                max={max}
                value={clip[key]}
                onChange={(event) =>
                  show(change(clip, { [key]: Number(event.target.value) }))
                }
              />
              {about && <span className="small">{about}</span>}
            </label>
          ))}
          <p className="small">
            {tr("The picture is {width} × {height} pixels.", {
              width: number(sheet.width),
              height: number(sheet.height),
            })}{" "}
            {tr("Each cell is {width} × {height} pixels.", {
              width: number(now.width),
              height: number(now.height),
            })}{" "}
            {!even &&
              tr(
                "A cell cannot hold a part of a pixel, so this grid cannot be right.",
              )}
          </p>
          <p className="small">
            {tr(
              "This page counts frames from 1. Many engines count from 0, so frame 7 here is frame 6 there.",
            )}
          </p>
          <div className="actions">
            <Button
              onClick={() => {
                setClip(start);
                setTime(0);
              }}
            >
              {tr("Reset values")}
            </Button>
          </div>
        </Card>
      </div>
      <SavedWork
        lab="sprites"
        current={clip}
        start={start}
        read={readClip}
        open={show}
      />
      <Goals goals={goals} reached={reached} />
      <Words words={words} />
      <EngineSettings
        engines={engines}
        settings={settings}
        note={tr("Names can differ in other versions.")}
      />
    </>
  );
}
