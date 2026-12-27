import { Fragment, useState } from "react";
import { useReducedMotionConfig } from "framer-motion";
import { Button, Card, Heading } from "../../components/ui";
import { tr } from "../../i18n";
import { EngineSettings, Goals, Words, number } from "../workspace/parts";
import { usePlayback } from "../workspace/playback";
import {
  engines,
  goals,
  joins,
  moves,
  paces,
  readShots,
  settings,
  sizes,
  subjects,
  words,
} from "./lessons";
import {
  addShot,
  at,
  blendOf,
  blends,
  cameraAt,
  cameraNow,
  lengths,
  letters,
  maxShots,
  moveShot,
  removeShot,
  start,
  startOf,
  total,
  type Shot,
} from "./model";
import { Choose } from "./choose";
import { Scene } from "./scene";
import { SubtitleCard, looks, type Look } from "./subtitle-card";
import { cueAt, cuesOf, latest, tooShort, twoLines } from "./subtitles";
import { SavedWork } from "../workspace/saved-work-card";
import { Tour } from "../workspace/tour";
import "./cinematics.css";

const nameOf = (
  list: readonly (readonly [string, string, string?])[],
  id: string,
) => tr(list.find((item) => item[0] === id)![1]);
const describe = (shot: Shot) =>
  [
    nameOf(subjects, shot.subject),
    nameOf(sizes, shot.size),
    nameOf(moves, shot.move),
  ].join(" · ");

export default function CinematicsLab() {
  const reduced = useReducedMotionConfig();
  const [shots, setShots] = useState<readonly Shot[]>(start);
  const [chosen, setChosen] = useState(start[0].id);
  const [reached, setReached] = useState<number[]>([]);
  const length = total(shots);
  const { time, setTime, playing, setPlaying } = usePlayback(
    length,
    false,
    !reduced,
  );
  const now = at(shots, time);
  const showing = shots[now.index];
  const index = Math.max(
    0,
    shots.findIndex((shot) => shot.id === chosen),
  );
  const shot = shots[index];
  const [look, setLook] = useState<Look>(looks);
  const cues = cuesOf(shots);
  const spoken = cueAt(cues, time);
  const own = cues.find((cue) => cue.shot === index);

  /** `show` is the place to see: the start of the shot, its blend or its line. */
  function update(
    next: readonly Shot[],
    id = shot.id,
    show?: "blend" | "line",
  ) {
    setShots(next);
    setChosen(id);
    setReached((old) => [
      ...new Set([
        ...old,
        ...goals.flatMap((goal, i) => (goal.done(next) ? [i] : [])),
      ]),
    ]);
    // While it is paused, show the start of the shot that is being changed.
    if (playing) return;
    const place = next.findIndex((item) => item.id === id);
    const mixed = show === "blend" ? blendOf(next, place) : 0;
    const line =
      show === "line" && cuesOf(next).find((cue) => cue.shot === place);
    setTime(
      mixed
        ? startOf(next, place + 1) - mixed / 2
        : line
          ? line.from
          : startOf(next, place),
    );
  }
  const set = (values: Partial<Shot>, show?: "blend" | "line") =>
    update(
      shots.map((item) =>
        item.id === shot.id ? { ...item, ...values } : item,
      ),
      shot.id,
      show,
    );
  const longest = Math.min(blends.max, shot.length);
  const mixed = blendOf(shots, index);

  return (
    <>
      <Heading
        title={tr("Cinematics Lab")}
        subtitle={tr(
          "Put camera shots in order and play them as a short cutscene.",
        )}
      />
      <Tour id="cinematics" />
      <div className="work-layout">
        <div className="stack work-view">
          <Card className="stack work-room">
            <div className="scene-box">
              <Scene
                camera={cameraNow(shots, time)}
                black={now.black}
                label={tr("Shot {n}: {about}", {
                  n: now.index + 1,
                  about: describe(showing),
                })}
              />
              {spoken && (
                <div
                  className="scene-line"
                  dir="auto"
                  data-size={look.size}
                  data-back={look.back}
                >
                  <span>
                    {spoken.who && <b>{spoken.who}: </b>}
                    {twoLines(spoken.text).map((line, i) => (
                      <Fragment key={i}>
                        {i > 0 && <br />}
                        {line}
                      </Fragment>
                    ))}
                  </span>
                </div>
              )}
            </div>
            <div className="shot-bar" dir="ltr" aria-hidden="true">
              {shots.map((item, i) => (
                <span
                  key={item.id}
                  className={i === index ? "chosen" : undefined}
                  style={{ flexGrow: item.length }}
                >
                  {i + 1}
                  {blendOf(shots, i) > 0 && (
                    <b
                      style={{
                        width: (blendOf(shots, i) / item.length) * 100 + "%",
                      }}
                    />
                  )}
                </span>
              ))}
              <i style={{ left: (time / length) * 100 + "%" }} />
            </div>
            <div className="work-play">
              <Button variant="primary" onClick={() => setPlaying(!playing)}>
                {playing
                  ? tr("Pause")
                  : time >= length
                    ? tr("Play again")
                    : tr("Play")}
              </Button>
              <label className="field">
                {tr("Time: {time} s", { time: number(time) })}
                <input
                  type="range"
                  min={0}
                  max={length}
                  step={0.05}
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
            <h2>{tr("Storyboard")}</h2>
            <ol className="storyboard">
              {shots.map((item, i) => (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-pressed={i === index}
                    onClick={() => {
                      setChosen(item.id);
                      if (!playing) setTime(startOf(shots, i));
                    }}
                  >
                    <Scene camera={cameraAt(item, 0.5)} />
                    <strong>
                      {tr("Shot {n}", { n: i + 1 })} ·{" "}
                      {tr("{n} s", { n: number(item.length) })}
                    </strong>
                    <span className="small">{describe(item)}</span>
                  </button>
                </li>
              ))}
            </ol>
          </Card>
        </div>
        <Card className="stack work-values">
          <h2>
            {tr("Shot {n} of {total}", { n: index + 1, total: shots.length })}
          </h2>
          <Choose
            name={tr("Subject")}
            list={subjects}
            value={shot.subject}
            change={(subject) => set({ subject })}
          />
          <Choose
            name={tr("Shot size")}
            list={sizes}
            value={shot.size}
            change={(size) => set({ size })}
          />
          <Choose
            name={tr("Camera movement")}
            list={moves}
            value={shot.move}
            change={(move) => set({ move })}
          />
          <label className="field">
            <span>
              <strong>{tr("Shot length")}</strong>{" "}
              {tr("{n} s", { n: number(shot.length) })}
            </span>
            <input
              type="range"
              aria-label={tr("Shot length")}
              {...lengths}
              value={shot.length}
              onChange={(event) => set({ length: Number(event.target.value) })}
            />
          </label>
          <label className="field">
            <strong>{tr("Speaker")}</strong>
            <input
              value={shot.who}
              maxLength={letters.who}
              dir="auto"
              onChange={(event) => set({ who: event.target.value }, "line")}
            />
          </label>
          <label className="field">
            <strong>{tr("What is said")}</strong>
            <input
              value={shot.say}
              maxLength={letters.say}
              dir="auto"
              aria-describedby={own ? "line-about" : undefined}
              onChange={(event) => set({ say: event.target.value }, "line")}
            />
          </label>
          {own && (
            <>
              <label className="field">
                <span>
                  <strong>{tr("The line starts after")}</strong>{" "}
                  {tr("{n} s", {
                    n: number(Math.min(shot.wait, latest(shot))),
                  })}
                </span>
                <input
                  type="range"
                  aria-label={tr("The line starts after")}
                  min={0}
                  max={latest(shot)}
                  step={0.5}
                  value={shot.wait}
                  onChange={(event) =>
                    set({ wait: Number(event.target.value) }, "line")
                  }
                />
              </label>
              <p
                id="line-about"
                className={tooShort(own) ? "small line-short" : "small"}
              >
                {tooShort(own)
                  ? tr(
                      "Too short: reading takes {needs} s, but the line has only {has} s. Make the shot longer or the text shorter.",
                      {
                        needs: number(own.needs),
                        has: number(own.to - own.from),
                      },
                    )
                  : tr("Reading takes {needs} s. There is enough time.", {
                      needs: number(own.needs),
                    })}
              </p>
            </>
          )}
          {index < shots.length - 1 ? (
            <>
              <Choose
                name={tr("Change to the next shot")}
                list={joins}
                value={shot.join}
                change={(join) => set({ join }, "blend")}
              />
              {mixed > 0 && (
                <>
                  <label className="field">
                    <span>
                      <strong>{tr("Blend time")}</strong>{" "}
                      {tr("{n} s", { n: number(mixed) })}
                    </span>
                    <input
                      type="range"
                      aria-label={tr("Blend time")}
                      aria-describedby="blend-about"
                      {...blends}
                      max={longest}
                      value={mixed}
                      onChange={(event) =>
                        set({ blend: Number(event.target.value) }, "blend")
                      }
                    />
                  </label>
                  <p className="small" id="blend-about">
                    {tr(
                      "The blend uses the end of this shot, so it cannot be longer than the shot.",
                    )}
                  </p>
                  <Choose
                    name={tr("Speed of the blend")}
                    list={paces}
                    value={shot.pace}
                    change={(pace) => set({ pace }, "blend")}
                  />
                </>
              )}
            </>
          ) : (
            <p className="small">
              {tr("This is the last shot, so nothing comes after it.")}
            </p>
          )}
          <div className="actions">
            <Button
              disabled={index === 0}
              onClick={() => update(moveShot(shots, shot.id, -1))}
            >
              {tr("Move earlier")}
            </Button>
            <Button
              disabled={index === shots.length - 1}
              onClick={() => update(moveShot(shots, shot.id, 1))}
            >
              {tr("Move later")}
            </Button>
            <Button
              disabled={shots.length >= maxShots}
              onClick={() => {
                const next = addShot(shots, shot.id);
                update(next, next[index + 1].id);
              }}
            >
              {tr("Add shot")}
            </Button>
            <Button
              disabled={shots.length === 1}
              onClick={() => {
                const next = removeShot(shots, shot.id);
                update(next, next[Math.max(0, index - 1)].id);
              }}
            >
              {tr("Delete shot")}
            </Button>
            <Button
              onClick={() => {
                setPlaying(false);
                setShots(start);
                setChosen(start[0].id);
                setTime(0);
              }}
            >
              {tr("Reset shots")}
            </Button>
          </div>
        </Card>
      </div>
      <SubtitleCard cues={cues} look={look} change={setLook} />
      <SavedWork
        lab="cinematics"
        current={shots}
        start={start}
        read={readShots}
        open={(next) => {
          setPlaying(false);
          update(next, next[0].id);
          setTime(0);
        }}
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
