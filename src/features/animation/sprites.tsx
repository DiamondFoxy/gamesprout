import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotionConfig } from "framer-motion";
import { Button, Card, Status } from "../../components/ui";
import { tr } from "../../i18n";
import { EngineSettings, Goals, Words, number } from "../workspace/parts";
import { usePlayback } from "../workspace/playback";
import { SavedWork } from "../workspace/saved-work-card";
import { Tour } from "../workspace/tour";
import { engines } from "./lessons";
import { kinds, openPicture } from "./open-picture";
import { goals, readClip, settings, words } from "./sprite-lessons";
import {
  cell,
  change,
  frameAt,
  limitsFor,
  pixels,
  sizeOf,
  start,
  startOwn,
  total,
  type Clip,
  type Own,
} from "./sprite-model";

function Picture({ own, url }: { own?: Own; url?: string }) {
  if (own)
    return url ? (
      <image
        href={url}
        width={own.width}
        height={own.height}
        className={own.width <= 512 ? "pixels" : undefined}
      />
    ) : null;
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
  const [file, setFile] = useState<Own & { url: string }>();
  const picker = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState("");
  const { own } = clip;
  const same = (a?: Own, b?: Own) =>
    a?.name === b?.name && a?.width === b?.width && a?.height === b?.height;
  // Saved work remembers which picture it was for, but not the picture.
  const url = own && file && same(own, file) ? file.url : undefined;
  useEffect(() => {
    const old = file?.url;
    return () => {
      if (old) URL.revokeObjectURL(old);
    };
  }, [file]);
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
  const even = Number.isInteger(now.width) && Number.isInteger(now.height);
  const size = sizeOf(clip);
  const limits = limitsFor(own);
  // Lines and numbers look the same on a small and a large picture.
  const unit = Math.max(size.width, 2 * size.height) / 192;
  const roomy = now.width > 12 * unit && now.height > 8 * unit;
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
  async function choose(chosen: File) {
    setProblem("");
    try {
      const next = await openPicture(chosen);
      setFile(next);
      const { name, width, height } = next;
      const picture = { name, width, height };
      // A new version of the same sheet keeps the grid.
      if (own && own.width === width && own.height === height)
        show({ ...clip, own: picture });
      else show(startOwn(picture));
    } catch (reason) {
      setProblem(reason instanceof Error ? reason.message : String(reason));
    }
  }
  const go = (to: number) => {
    setPlaying(false);
    // The middle of a frame, so that rounding cannot show the one before it.
    setTime((to - clip.first + 0.5) / clip.rate);
  };
  const sliders: (readonly [
    name: string,
    key: Exclude<keyof Clip, "own">,
    min: number,
    max: number,
    about?: string,
  ])[] = [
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
    ...(own
      ? ([
          [
            tr("Border"),
            "border",
            limits.border.min,
            limits.border.max,
            tr("Empty pixels around the whole sheet."),
          ],
          [
            tr("Gap"),
            "gap",
            limits.gap.min,
            limits.gap.max,
            tr("Empty pixels between two cells."),
          ],
        ] as const)
      : []),
    [tr("First frame"), "first", 1, total(clip)],
    [tr("Last frame"), "last", 1, total(clip)],
    [tr("Frames a second"), "rate", limits.rate.min, limits.rate.max],
  ];

  return (
    <>
      <Tour id="sprites" />
      <div className="work-layout">
        <div className="stack work-view">
          <Card className="stack work-room sprite-room">
            <div className="sprite-pictures">
              <svg
                className="sprite-sheet"
                viewBox={`0 0 ${size.width} ${size.height}`}
                role="img"
                aria-label={
                  own
                    ? tr(
                        "Your picture. The grid has {columns} columns and {rows} rows.",
                        { columns: clip.columns, rows: clip.rows },
                      )
                    : tr(
                        "A sprite sheet with a small character standing, walking and jumping. The grid has {columns} columns and {rows} rows.",
                        { columns: clip.columns, rows: clip.rows },
                      )
                }
                style={{ "--unit": unit } as CSSProperties}
              >
                <Picture own={own} url={url} />
                {frames.map((n) => {
                  const box = cell(clip, n);
                  const used = n >= clip.first && n <= clip.last;
                  return (
                    <g key={n} className={used ? "used" : undefined}>
                      <rect {...box} className="cell" />
                      {roomy && (
                        <text x={box.x + 1.5 * unit} y={box.y + 6 * unit}>
                          {number(n)}
                        </text>
                      )}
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
                style={{ "--unit": now.width / 64 } as CSSProperties}
              >
                {/* The inner picture hides everything outside the cell. */}
                <svg
                  width={now.width}
                  height={now.height}
                  viewBox={`${now.x} ${now.y} ${now.width} ${now.height}`}
                >
                  <Picture own={own} url={url} />
                </svg>
                <rect className="cell" width={now.width} height={now.height} />
              </svg>
            </div>
            {own && !url && (
              <Status>
                {tr(
                  "Open “{name}” again. Saved work does not hold the picture.",
                  {
                    name: own.name,
                  },
                )}
              </Status>
            )}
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
          <h2>{tr("Picture")}</h2>
          <input
            ref={picker}
            type="file"
            hidden
            aria-label={tr("Open your own sprite sheet")}
            accept={kinds}
            onChange={(event) => {
              const chosen = event.target.files?.[0];
              event.target.value = "";
              if (chosen) void choose(chosen);
            }}
          />
          <div className="actions">
            <Button onClick={() => picker.current?.click()}>
              {tr("Open your own sprite sheet")}
            </Button>
          </div>
          {problem && <Status error>{problem}</Status>}
          {own ? (
            <div className="bar">
              <bdi className="sprite-name">{own.name}</bdi>
              <Button onClick={() => show(start)}>
                {tr("Use the example")}
              </Button>
            </div>
          ) : (
            <p className="small">
              {tr("PNG, WebP or JPG, up to 10 MB. It stays on this device.")}
            </p>
          )}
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
              width: number(size.width),
              height: number(size.height),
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
                setClip(own ? startOwn(own) : start);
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
      {/* The goals are about the example. */}
      {!own && <Goals goals={goals} reached={reached} />}
      <Words words={words} />
      <EngineSettings
        engines={engines}
        settings={settings}
        note={tr("Names can differ in other versions.")}
      />
    </>
  );
}
