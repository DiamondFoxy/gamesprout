import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  BookmarkPlus,
  Maximize,
  Minimize,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../../components/ui";
import { language, languages, tr, type Language } from "../../i18n";
import { useSession } from "../account/session";
import { useAppSettings } from "../account/settings-data";
import {
  clock,
  currentIndex,
  longestNote,
  mostMarks,
  resumeAt,
  speeds,
  useVideos,
  useWatched,
  type Mark,
} from "./store";
import { useWholeFile, type Source } from "./whole-file";
import "./video.css";

export type Cue = { from: number; text: string };
export type Chapter = { from: number; title: string };
type Props = {
  /** Names the video in the saved progress, so it must never change. */
  id: string;
  title: string;
  sources: Source[];
  poster?: string;
  /** Seconds, when known before the video is loaded. */
  length?: number;
  /** The spoken or shown words, already translated. */
  cues?: Cue[];
  chapters?: Chapter[];
  subtitles?: { code: Language; src: string }[];
  silent?: boolean;
  preload?: "none" | "metadata";
  /** Adds the lesson to a question for the assistant. */
  item?: { id: string; engine?: string };
  onError?: (event: { currentTarget: HTMLVideoElement }) => void;
  children?: ReactNode;
};
/** Another account or another video starts with a new player. */
export function VideoPlayer(props: Props) {
  const owner = useSession((state) => state.user?.id);
  // The browser reads the first subtitle language only once.
  return (
    <Player
      key={[owner, props.id, language()].join("|")}
      {...props}
      owner={owner}
    />
  );
}

function Player({
  id,
  title,
  sources: files,
  poster,
  length = 0,
  cues = [],
  chapters = [],
  subtitles = [],
  silent = false,
  preload = "none",
  item,
  onError,
  children,
  owner,
}: Props & { owner?: string }) {
  const sources = useWholeFile(files);
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLOListElement>(null);
  const watched = useWatched(id);
  const { speed, subtitles: chosen, change, choose } = useVideos();
  const { data: settings } = useAppSettings();
  const [duration, setDuration] = useState(length);
  /** Before the first play this is the place to continue from. */
  const [moved, setMoved] = useState<number>();
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [full, setFull] = useState(false);
  const [failed, setFailed] = useState(false);
  const resume = resumeAt(watched, duration);
  const time = moved ?? resume;
  const shown = chosen ?? language();
  const cue = currentIndex(cues, time);
  const chapter = currentIndex(chapters, time);
  const place = useRef({ time: 0, saved: 0 });
  /** Before the jump to the saved place, the video says it is at 0. */
  const placed = useRef(false);
  /** The place of a jump that has not arrived yet. */
  const target = useRef<number>(undefined);
  /** Somebody pressed play before the file was there. */
  const waiting = useRef(false);

  /** Saves at most every few seconds while the video plays. */
  function save(now: number, done = false) {
    if (useSession.getState().user?.id !== owner) return;
    place.current = { time: now, saved: now };
    change(id, { time: now, done });
  }
  const latest = useRef(save);
  useEffect(() => {
    latest.current = save;
  });
  useEffect(() => {
    const keep = () => {
      const { time, saved } = place.current;
      if (time !== saved) latest.current(time);
    };
    window.addEventListener("pagehide", keep);
    return () => {
      window.removeEventListener("pagehide", keep);
      keep();
    };
  }, []);
  useEffect(() => {
    if (video.current) {
      video.current.defaultPlaybackRate = speed;
      video.current.playbackRate = speed;
    }
  }, [speed]);
  useEffect(() => {
    const tracks = video.current?.textTracks;
    if (!tracks) return;
    // The browser also picks a language, in the language of the computer.
    const apply = () => {
      for (const track of tracks) {
        const mode = track.language === shown ? "showing" : "disabled";
        if (track.mode !== mode) track.mode = mode;
      }
    };
    apply();
    tracks.addEventListener("change", apply);
    return () => tracks.removeEventListener("change", apply);
  }, [shown]);
  useEffect(() => {
    const changed = () => setFull(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, []);
  // Follows the words inside their own box, without moving the page.
  useEffect(() => {
    const box = words.current;
    const line = box?.querySelector<HTMLElement>("[aria-current]");
    if (!playing || !box || !line) return;
    const top = line.offsetTop - box.offsetTop;
    if (
      top < box.scrollTop ||
      top + line.offsetHeight > box.scrollTop + box.clientHeight
    )
      box.scrollTop = top - 8;
  }, [cue, playing]);

  function jump(element: HTMLVideoElement, to: number) {
    target.current = to;
    element.currentTime = to;
  }
  function seek(to: number) {
    const next = Math.min(Math.max(0, to), duration || to);
    setMoved(next);
    if (placed.current && video.current) jump(video.current, next);
    save(next);
  }
  function play() {
    setFailed(false);
    void video.current?.play().catch((error: unknown) => {
      // Pausing before the video has loaded is not a problem.
      if ((error as DOMException).name !== "AbortError") setFailed(true);
    });
  }
  const latestPlay = useRef(play);
  useEffect(() => {
    latestPlay.current = play;
  });
  const ready = sources.length > 0;
  useEffect(() => {
    if (!ready || !waiting.current) return;
    waiting.current = false;
    latestPlay.current();
  }, [ready]);
  function toggle() {
    if (!ready) {
      waiting.current = !waiting.current;
      return;
    }
    if (video.current?.paused) play();
    else video.current?.pause();
  }
  function step(direction: 1 | -1) {
    const list = chapters.length ? chapters : cues;
    const now = currentIndex(list, time);
    // Going back first returns to the start of this part.
    const back = now > 0 && time - list[now].from < 1.5 ? now - 1 : now;
    seek((direction > 0 ? list[now + 1]?.from : list[back]?.from) ?? 0);
  }
  function fullscreen() {
    void (
      full ? document.exitFullscreen() : frame.current?.requestFullscreen()
    )?.catch(() => undefined);
  }
  function mark() {
    const next: Mark = { id: crypto.randomUUID(), time, note: "" };
    change(id, {
      time,
      marks: [...watched.marks, next].sort((a, b) => a.time - b.time),
    });
  }
  const setMarks = (marks: Mark[]) => change(id, { marks });
  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as Element;
    if (target.matches("select")) return;
    const button = target.closest("button");
    const key = event.key.toLowerCase();
    const actions: Record<string, () => void> = {
      k: toggle,
      arrowleft: () => seek(time - 5),
      arrowright: () => seek(time + 5),
      f: fullscreen,
      ...(button ? {} : { " ": toggle }),
      ...(silent ? {} : { m: () => setMuted(!muted) }),
      ...(subtitles.length
        ? {
            c: () =>
              choose({ subtitles: shown === "off" ? language() : "off" }),
          }
        : {}),
    };
    if (!Object.hasOwn(actions, key)) return;
    event.preventDefault();
    actions[key]();
  }
  const question = cues[Math.max(cue, 0)]?.text ?? title;
  const ask = new URLSearchParams({
    ...(item ? { item: item.id } : {}),
    ...(item?.engine ? { engine: item.engine } : {}),
    q: tr("Explain this: {text}", { text: question }),
  });
  const parts = chapters.length ? chapters : cues;
  return (
    <div className="video-player">
      <div
        className="video-frame"
        ref={frame}
        role="group"
        aria-label={title}
        onKeyDown={keyboard}
      >
        <video
          ref={video}
          tabIndex={0}
          playsInline
          muted={muted}
          preload={preload}
          poster={poster}
          aria-label={title}
          src={sources.length === 1 ? sources[0].src : undefined}
          onClick={toggle}
          onPlay={() => setPlaying(true)}
          onPause={(event) => {
            setPlaying(false);
            if (placed.current && !event.currentTarget.ended)
              save(event.currentTarget.currentTime);
          }}
          onEnded={() => save(duration, true)}
          onLoadedMetadata={(event) => {
            const element = event.currentTarget;
            setFailed(false);
            element.playbackRate = speed;
            if (Number.isFinite(element.duration))
              setDuration(element.duration);
            const start = moved ?? resumeAt(watched, element.duration);
            if (start) jump(element, start);
            placed.current = true;
          }}
          onTimeUpdate={(event) => {
            const now = event.currentTarget.currentTime;
            // The first report comes before the jump to the saved place.
            if (
              !placed.current ||
              target.current !== undefined ||
              event.currentTarget.seeking
            )
              return;
            if (event.currentTarget.paused && moved === undefined) return;
            setMoved(now);
            place.current.time = now;
            if (Math.abs(now - place.current.saved) >= 5) save(now);
          }}
          onSeeked={(event) => {
            const element = event.currentTarget;
            const to = target.current;
            target.current = undefined;
            // A pause during the first jump can send Chrome back to 0.
            if (to !== undefined && to > 1 && element.currentTime < 0.01)
              element.currentTime = to;
          }}
          onError={(event) => {
            onError?.(event);
            setFailed(true);
          }}
          onLoadedData={() => setFailed(false)}
        >
          {sources.length > 1 &&
            sources.map(({ src, type }, index) => (
              <source
                key={src}
                src={src}
                type={type}
                // Only the last one means that none of them works.
                onError={
                  index === sources.length - 1
                    ? () => setFailed(true)
                    : undefined
                }
              />
            ))}
          {subtitles.map(({ code, src }) => (
            <track
              key={code}
              kind="subtitles"
              srcLang={code}
              label={languages[code].name}
              src={src}
              default={code === shown}
            />
          ))}
        </video>
        {/* Time runs from left to right in every language. */}
        <div className="video-bar" dir="ltr">
          <Button
            variant="quiet"
            aria-label={playing ? tr("Pause") : tr("Play")}
            title={playing ? tr("Pause") : tr("Play")}
            onClick={toggle}
          >
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </Button>
          <span className="video-seek">
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.1}
              value={Math.min(time, duration || 1)}
              aria-label={tr("Place in the video")}
              aria-valuetext={tr("{time} of {total}", {
                time: clock(time),
                total: clock(duration),
              })}
              onChange={(event) => seek(Number(event.target.value))}
            />
            {duration > 0 &&
              chapters
                .slice(1)
                .map(({ from }) => (
                  <i
                    key={from}
                    aria-hidden
                    style={{ left: `${(from / duration) * 100}%` }}
                  />
                ))}
          </span>
          <span className="video-time small" aria-hidden>
            {clock(time)} / {clock(duration)}
          </span>
        </div>
        <div className="video-bar video-more">
          {parts.length > 1 && (
            <span className="bar" dir="ltr">
              <Button
                variant="quiet"
                aria-label={tr("Previous part")}
                title={tr("Previous part")}
                disabled={time <= 0}
                onClick={() => step(-1)}
              >
                <SkipBack size={16} />
              </Button>
              <Button
                variant="quiet"
                aria-label={tr("Next part")}
                title={tr("Next part")}
                disabled={currentIndex(parts, time) >= parts.length - 1}
                onClick={() => step(1)}
              >
                <SkipForward size={16} />
              </Button>
            </span>
          )}
          <label>
            <span className="small">{tr("Speed")}</span>
            <select
              value={speed}
              onChange={(event) =>
                choose({ speed: Number(event.target.value) })
              }
            >
              {speeds.map((value) => (
                <option key={value} value={value}>
                  {value + "×"}
                </option>
              ))}
            </select>
          </label>
          {subtitles.length > 0 && (
            <label>
              <span className="small">{tr("Subtitles")}</span>
              <select
                value={shown}
                onChange={(event) =>
                  choose({
                    subtitles: event.target.value as Language | "off",
                  })
                }
              >
                <option value="off">{tr("Off")}</option>
                {subtitles.map(({ code }) => (
                  <option key={code} value={code}>
                    {languages[code].name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!silent && (
            <Button
              variant="quiet"
              aria-pressed={muted}
              aria-label={tr("Mute")}
              title={tr("Mute")}
              onClick={() => setMuted(!muted)}
            >
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </Button>
          )}
          {document.fullscreenEnabled && (
            <Button
              variant="quiet"
              aria-label={full ? tr("Leave full screen") : tr("Full screen")}
              title={full ? tr("Leave full screen") : tr("Full screen")}
              onClick={fullscreen}
            >
              {full ? <Minimize size={16} /> : <Maximize size={16} />}
            </Button>
          )}
        </div>
      </div>
      <div className="video-side">
        {failed && (
          <p role="alert" className="error">
            {tr("This video cannot be played here.")}
          </p>
        )}
        {moved === undefined && resume > 0 && (
          <p className="bar small" role="status">
            {tr("You stopped at {time}.", { time: clock(resume) })}
            <Button onClick={() => seek(0)}>{tr("Start again")}</Button>
          </p>
        )}
        {watched.done && !playing && (
          <p className="small teal">{tr("You watched this video.")}</p>
        )}
        {cues.length > 0 && (
          <>
            <h2>{tr("The video as text")}</h2>
            <ol className="video-words" ref={words}>
              {cues.map(({ from, text }, index) => {
                const start = chapters.find((entry) => entry.from === from);
                return (
                  <li key={from}>
                    {start && <h3>{start.title}</h3>}
                    <button
                      type="button"
                      aria-current={index === cue ? "true" : undefined}
                      onClick={() => {
                        seek(from);
                        play();
                      }}
                    >
                      <span className="small muted" dir="ltr">
                        {clock(from)}
                      </span>{" "}
                      {text}
                    </button>
                  </li>
                );
              })}
            </ol>
          </>
        )}
        {children}
        <div className="bar">
          <Button disabled={watched.marks.length >= mostMarks} onClick={mark}>
            <BookmarkPlus size={16} />{" "}
            {tr("Bookmark {time}", { time: clock(time) })}
          </Button>
          {settings.assistant.enabled && (
            <Link className="text-link" to={"/assistant?" + ask.toString()}>
              {chapter >= 0 || cues.length
                ? tr("Ask the assistant about this part")
                : tr("Ask the assistant about this video")}
            </Link>
          )}
        </div>
        {watched.marks.length > 0 && (
          <ul className="video-marks" aria-label={tr("Bookmarks and notes")}>
            {watched.marks.map((entry) => {
              const at = clock(entry.time);
              return (
                <li key={entry.id}>
                  <Button
                    aria-label={tr("Go to {time}", { time: at })}
                    onClick={() => seek(entry.time)}
                  >
                    <span dir="ltr">{at}</span>
                  </Button>
                  <input
                    dir="auto"
                    maxLength={longestNote}
                    value={entry.note}
                    placeholder={tr("Write a note")}
                    aria-label={tr("Note at {time}", { time: at })}
                    onChange={(event) =>
                      setMarks(
                        watched.marks.map((item) =>
                          item.id === entry.id
                            ? { ...item, note: event.target.value }
                            : item,
                        ),
                      )
                    }
                  />
                  <Button
                    variant="quiet"
                    aria-label={tr("Delete the bookmark at {time}", {
                      time: at,
                    })}
                    title={tr("Delete")}
                    onClick={() =>
                      setMarks(
                        watched.marks.filter((item) => item.id !== entry.id),
                      )
                    }
                  >
                    <Trash2 size={16} />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
        <p className="small muted">
          {tr(
            "Keys: Space plays, the arrows jump 5 seconds, F is full screen.",
          )}
        </p>
      </div>
    </div>
  );
}
