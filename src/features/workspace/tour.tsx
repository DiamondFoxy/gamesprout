import { useState } from "react";
import { PlayCircle } from "lucide-react";
import { languages, tr, type Language } from "../../i18n";
import { withBase } from "../../lib/picture";
import { VideoPlayer } from "../video/player";
import { chapters } from "./tour-chapters";
import tours from "./tours.json";

/**
 * A short silent video of a screen, with subtitles and the same words as text.
 * Nothing is loaded before it is opened, and it only plays when asked.
 * scripts/tours/record.mjs makes the videos.
 */
export function Tour({ id }: { id: keyof typeof tours }) {
  const [open, setOpen] = useState(false);
  const { seconds, cues } = tours[id];
  const file = withBase("/tours/" + id);
  return (
    <details
      className="card tour"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        <PlayCircle size={18} aria-hidden />{" "}
        {tr("Watch a short video ({n} seconds)", { n: Math.round(seconds) })}
      </summary>
      {open && (
        <div className="video-box">
          <VideoPlayer
            id={"tour:" + id}
            title={tr("Video of this screen, without sound")}
            sources={[
              { src: file + ".webm", type: "video/webm" },
              { src: file + ".mp4", type: "video/mp4" },
            ]}
            poster={file + ".jpg"}
            length={seconds}
            cues={cues.map(({ from, text }) => ({ from, text: tr(text) }))}
            chapters={chapters[id].map(([cue, title]) => ({
              from: cues[cue].from,
              title: tr(title),
            }))}
            subtitles={(Object.keys(languages) as Language[]).map((code) => ({
              code,
              src: `${file}.${code}.vtt`,
            }))}
            silent
          >
            <p className="small muted">
              {tr(
                "The video has no sound. The app in the video is in English.",
              )}
            </p>
          </VideoPlayer>
        </div>
      )}
    </details>
  );
}
