import { useQuery } from "@tanstack/react-query";
import { PlayCircle } from "lucide-react";
import { Button } from "../../components/ui";
import { language, languages, tr, type Language } from "../../i18n";
import { withBase } from "../../lib/picture";
import {
  engineNames,
  type EngineId,
  type StructuredItem,
} from "../learning/structured";
import { setPreferredEngine } from "../learning/structured-content";
import { VideoPlayer } from "./player";
import { readSubtitles } from "./subtitles";
import videos from "./tasks.json";

type Video = { engine: string; seconds: number; sound?: boolean };
const all: Record<string, Video | undefined> = videos;
const codes = Object.keys(languages) as Language[];

/** The video that shows all steps of a task. scripts/videos makes them. */
export function TaskVideo({
  item,
  engine,
}: {
  item: StructuredItem;
  engine: EngineId;
}) {
  const video = all[item.id];
  const file = withBase("/learning/tasks/" + item.id);
  const code = language();
  const shown = video?.engine === engine;
  const { data: lines = [] } = useQuery({
    queryKey: ["task-video", item.id, code],
    enabled: shown,
    staleTime: Infinity,
    queryFn: async () => {
      const answer = await fetch(`${file}.${code}.vtt`);
      if (!answer.ok) throw Error("No subtitles");
      return readSubtitles(await answer.text());
    },
  });
  if (!video) return null;
  if (!shown)
    return (
      <p className="bar">
        <PlayCircle size={18} aria-hidden />
        {tr("A video shows this task in {engine}.", {
          engine: tr(engineNames[video.engine as EngineId]),
        })}
        <Button onClick={() => setPreferredEngine(video.engine as EngineId)}>
          {tr("Show the video")}
        </Button>
      </p>
    );
  const steps = item.how[engine]?.steps ?? [];
  return (
    <div className="video-box">
      <VideoPlayer
        id={["guide", item.id, engine].join(":")}
        title={tr("Video: {title}", { title: item.title })}
        sources={[{ src: file + ".mp4", type: "video/mp4" }]}
        poster={file + ".jpg"}
        length={video.seconds}
        cues={lines}
        chapters={lines.flatMap(({ from, step }, index) =>
          step
            ? [
                {
                  from,
                  title: tr("Step {n}: {title}", {
                    n: step,
                    title: (steps[step - 1]?.action ?? "").replace(/\.$/, ""),
                  }),
                },
              ]
            : index
              ? []
              : [{ from, title: tr("Before you start") }],
        )}
        subtitles={codes.map((code) => ({ code, src: `${file}.${code}.vtt` }))}
        item={{ id: item.id, engine }}
        silent={!video.sound}
      >
        <p className="small muted">
          {video.sound
            ? tr(
                "The video has the sound of the game. Words in [ ] tell what can be heard. The program in the video is in English.",
              )
            : tr(
                "The video has no sound. The program in the video is in English.",
              )}
        </p>
      </VideoPlayer>
    </div>
  );
}
