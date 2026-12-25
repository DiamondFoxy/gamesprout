import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { useReducedMotionConfig } from "framer-motion";
import { Button, Card, Heading } from "../../components/ui";
import { msg, tr } from "../../i18n";
import { EngineSettings, Goals, Words, number } from "../workspace/parts";
import { usePlayback } from "../workspace/playback";
import {
  controls,
  easings,
  engines,
  goals,
  rates,
  readAnimation,
  type Saved,
  settings,
  words,
} from "./lessons";
import {
  addKey,
  canAdd,
  duration,
  framePoses,
  frameTime,
  moveKey,
  poseAt,
  removeKey,
  stage,
  start,
  type Ease,
  type Key,
  type Pose,
} from "./model";
import { SpriteSheet } from "./sprites";
import { SavedWork } from "../workspace/saved-work-card";
import { Tour } from "../workspace/tour";
import "./animation.css";

function Box({ pose, className }: { pose: Pose; className: string }) {
  return (
    <g
      className={className}
      transform={`translate(${pose.x} ${-pose.y - 0.5}) rotate(${pose.turn}) scale(${pose.size})`}
    >
      <rect x={-0.5} y={-0.5} width={1} height={1} rx={0.12} />
      <circle cx={0.02} cy={-0.12} r={0.08} />
      <circle cx={0.3} cy={-0.12} r={0.08} />
    </g>
  );
}

const original: Saved = { keys: start, loop: true, onion: true, rate: 24 };

const tabs = [
  ["keyframes", msg("Keyframes")],
  ["sprites", msg("Sprite sheet")],
] as const;

export default function AnimationLab() {
  const [params, setParams] = useSearchParams();
  const tab = tabs.find(([id]) => id === params.get("tab"))?.[0] ?? tabs[0][0];
  // A part that was opened stays, so changing the tab does not lose work.
  const [visited, setVisited] = useState<readonly string[]>([tab]);
  if (!visited.includes(tab)) setVisited([...visited, tab]);
  return (
    <>
      <Heading
        title={tr("Animation Lab")}
        subtitle={
          tab === "sprites"
            ? tr("Cut one picture into frames and play them as an animation.")
            : tr(
                "Set a few poses on the timeline and watch the box move between them.",
              )
        }
      />
      <div className="filters" role="group" aria-label={tr("Animation tools")}>
        {tabs.map(([id, name]) => (
          <Button
            className="chip"
            key={id}
            aria-pressed={tab === id}
            onClick={() => setParams(id === "keyframes" ? {} : { tab: id })}
          >
            {tr(name)}
          </Button>
        ))}
      </div>
      {tabs.map(([id]) => {
        const Part = id === "sprites" ? SpriteSheet : Keyframes;
        return (
          visited.includes(id) && (
            <div key={id} hidden={tab !== id}>
              <Part shown={tab === id} />
            </div>
          )
        );
      })}
    </>
  );
}

function Keyframes({ shown: visible }: { shown: boolean }) {
  const reduced = useReducedMotionConfig();
  const [keys, setKeys] = useState<readonly Key[]>(start);
  const [chosen, setChosen] = useState(start[1].id);
  const [loop, setLoop] = useState(true);
  const { time, setTime, playing, setPlaying } = usePlayback(
    duration,
    loop,
    !reduced,
  );
  useEffect(() => {
    if (!visible) setPlaying(false);
  }, [visible, setPlaying]);
  const [onion, setOnion] = useState(true);
  const [rate, setRate] = useState<number>(24);
  const [reached, setReached] = useState<number[]>([]);
  const track = useRef<HTMLDivElement>(null);

  const key = keys.find((item) => item.id === chosen) ?? keys[0];
  const place = keys.indexOf(key) + 1;
  const shown = frameTime(time, rate);
  const dots = useMemo(() => framePoses(keys, rate), [keys, rate]);
  const between = Math.max(1 / rate, 0.12);
  const copies = onion
    ? [-3, -2, -1, 1, 2, 3]
        .map((step) => ({ step, at: shown + step * between }))
        .filter(({ at }) => at >= 0 && at <= duration)
    : [];

  function check(next: readonly Key[], looping: boolean) {
    setReached((old) => [
      ...new Set([
        ...old,
        ...goals.flatMap((goal, i) => (goal.done(next, looping) ? [i] : [])),
      ]),
    ]);
  }
  function change(next: readonly Key[], id = key.id) {
    setKeys(next);
    check(next, loop);
    // While it is paused, show the keyframe that is being changed.
    const edited = next.find((item) => item.id === id);
    if (!playing && edited) setTime(edited.time);
  }
  function choose(item: Key) {
    setChosen(item.id);
    if (!playing) setTime(item.time);
  }
  const set = (values: Partial<Key>) =>
    change(
      keys.map((item) => (item.id === key.id ? { ...item, ...values } : item)),
    );
  function drag(event: PointerEvent<HTMLButtonElement>, item: Key) {
    const box = track.current?.getBoundingClientRect();
    if (!box || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const at = ((event.clientX - box.left) / box.width) * duration;
    if (Math.abs(at - item.time) >= 0.01)
      change(moveKey(keys, item.id, at), item.id);
  }
  function add() {
    const next = addKey(keys, frameTime(time, 100));
    const added = next.find((item) => !keys.includes(item));
    if (!added) return;
    setPlaying(false);
    setChosen(added.id);
    setKeys(next);
    check(next, loop);
    setTime(added.time);
  }

  const saved: Saved = { keys, loop, onion, rate };
  function open(next: Saved) {
    setPlaying(false);
    setKeys(next.keys);
    setChosen(next.keys[0].id);
    setLoop(next.loop);
    setOnion(next.onion);
    setRate(next.rate);
    check(next.keys, next.loop);
    setTime(next.keys[0].time);
  }

  return (
    <>
      <Tour id="animation" />
      <div className="work-layout">
        <div className="stack work-view">
          <Card className="stack work-room">
            <svg
              viewBox={`0 ${-stage.height} ${stage.width} ${stage.height + 0.3}`}
              role="img"
              aria-label={tr("The box and its path")}
            >
              <rect
                className="floor"
                x={0}
                y={0}
                width={stage.width}
                height={0.3}
              />
              <g className="dots">
                {dots.map((pose, i) => (
                  <circle key={i} cx={pose.x} cy={-pose.y - 0.5} r={0.06} />
                ))}
              </g>
              {copies.map(({ step, at }) => (
                <g
                  key={step}
                  className="copy"
                  opacity={0.4 - Math.abs(step) * 0.09}
                >
                  <Box pose={poseAt(keys, at)} className="box" />
                </g>
              ))}
              <Box pose={key} className="chosen" />
              <Box pose={poseAt(keys, shown)} className="box now" />
            </svg>
            <div
              className="timeline"
              dir="ltr"
              role="group"
              aria-label={tr("Timeline")}
            >
              <div className="track" ref={track}>
                <span
                  className="playhead"
                  style={{ left: (time / duration) * 100 + "%" }}
                />
                {keys.map((item, i) => (
                  <button
                    type="button"
                    className="keyframe"
                    key={item.id}
                    style={{ left: (item.time / duration) * 100 + "%" }}
                    aria-pressed={item === key}
                    aria-label={tr("Keyframe {n} at {time} s", {
                      n: i + 1,
                      time: number(item.time),
                    })}
                    onClick={() => choose(item)}
                    onPointerDown={(event) => {
                      choose(item);
                      event.currentTarget.setPointerCapture(event.pointerId);
                    }}
                    onPointerMove={(event) => drag(event, item)}
                    onKeyDown={(event) => {
                      const step =
                        event.key === "ArrowRight"
                          ? 0.05
                          : event.key === "ArrowLeft"
                            ? -0.05
                            : 0;
                      if (!step) return;
                      event.preventDefault();
                      setChosen(item.id);
                      change(moveKey(keys, item.id, item.time + step), item.id);
                    }}
                  />
                ))}
              </div>
            </div>
            <div className="work-play">
              <Button variant="primary" onClick={() => setPlaying(!playing)}>
                {playing ? tr("Pause") : tr("Play")}
              </Button>
              <label className="field">
                {tr("Time: {time} s", { time: number(time) })}
                <input
                  type="range"
                  min={0}
                  max={duration}
                  step={0.01}
                  value={time}
                  onChange={(event) => {
                    setPlaying(false);
                    setTime(Number(event.target.value));
                  }}
                />
              </label>
            </div>
          </Card>
          <Card className="stack">
            <h2>{tr("Playback")}</h2>
            <div className="actions" role="group" aria-label={tr("Frame rate")}>
              {rates.map((item) => (
                <Button
                  className="chip"
                  key={item}
                  aria-pressed={rate === item}
                  onClick={() => setRate(item)}
                >
                  {tr("{n} frames a second", { n: item })}
                </Button>
              ))}
            </div>
            <label>
              <input
                type="checkbox"
                checked={loop}
                onChange={(event) => {
                  setLoop(event.target.checked);
                  check(keys, event.target.checked);
                }}
              />{" "}
              {tr("Loop")}
            </label>
            <label>
              <input
                type="checkbox"
                checked={onion}
                onChange={(event) => setOnion(event.target.checked)}
              />{" "}
              {tr("Onion skin")}
            </label>
          </Card>
        </div>
        <Card className="stack work-values">
          <h2>
            {tr("Keyframe {n} of {total}", { n: place, total: keys.length })}
          </h2>
          <label className="field">
            <span>
              <strong>{tr("Keyframe time")}</strong>{" "}
              {tr("{n} s", { n: number(key.time) })}
            </span>
            <input
              type="range"
              aria-label={tr("Keyframe time")}
              min={0}
              max={duration}
              step={0.05}
              value={key.time}
              onChange={(event) =>
                change(moveKey(keys, key.id, Number(event.target.value)))
              }
            />
          </label>
          {controls.map(({ key: name, name: label, unit, min, max, step }) => (
            <label className="field" key={name}>
              <span>
                <strong>{tr(label)}</strong>{" "}
                <bdi dir="ltr">
                  {number(key[name])}
                  {unit}
                </bdi>
              </span>
              <input
                type="range"
                aria-label={tr(label)}
                min={min}
                max={max}
                step={step}
                value={key[name]}
                onChange={(event) =>
                  set({ [name]: Number(event.target.value) })
                }
              />
            </label>
          ))}
          {place < keys.length ? (
            <label className="field">
              {tr("Easing to the next keyframe")}
              <select
                value={key.ease}
                onChange={(event) => set({ ease: event.target.value as Ease })}
              >
                {easings.map(([id, name]) => (
                  <option key={id} value={id}>
                    {tr(name)}
                  </option>
                ))}
              </select>
              <span className="small">
                {tr(easings.find(([id]) => id === key.ease)![2])}
              </span>
            </label>
          ) : (
            <p className="small">
              {tr("This is the last keyframe, so it has no easing.")}
            </p>
          )}
          <div className="actions">
            <Button
              disabled={!playing && !canAdd(keys, frameTime(time, 100))}
              onClick={add}
            >
              {tr("Add keyframe")}
            </Button>
            <Button
              disabled={keys.length <= 2}
              onClick={() => {
                const next = removeKey(keys, key.id);
                const near = next[Math.max(0, place - 2)];
                setChosen(near.id);
                change(next, near.id);
              }}
            >
              {tr("Delete keyframe")}
            </Button>
            <Button
              onClick={() => {
                setKeys(start);
                setChosen(start[1].id);
                setRate(24);
                setLoop(true);
                setOnion(true);
                setTime(0);
              }}
            >
              {tr("Reset animation")}
            </Button>
          </div>
        </Card>
      </div>
      <SavedWork
        lab="animation"
        current={saved}
        start={original}
        read={readAnimation}
        open={open}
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
