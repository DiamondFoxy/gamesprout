import { useState } from "react";
import { PlayCircle } from "lucide-react";
import { language, languages, tr, type Language } from "../../i18n";
import { withBase } from "../../lib/picture";
import { number } from "./parts";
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
  const now = language();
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
        <div className="tour-body">
          <video
            // The browser reads the first language only once.
            key={now}
            controls
            playsInline
            preload="none"
            width={960}
            height={640}
            poster={file + ".jpg"}
            aria-label={tr("Video of this screen, without sound")}
          >
            <source src={file + ".webm"} type="video/webm" />
            <source src={file + ".mp4"} type="video/mp4" />
            {(Object.keys(languages) as Language[]).map((code) => (
              <track
                key={code}
                kind="subtitles"
                srcLang={code}
                label={languages[code].name}
                src={`${file}.${code}.vtt`}
                default={code === now}
              />
            ))}
          </video>
          <div>
            <h2>{tr("The video as text")}</h2>
            <ol>
              {cues.map(({ from, text }) => (
                <li key={from}>
                  <span className="small muted">
                    {tr("{n} s", { n: number(Math.floor(from)) })}
                  </span>{" "}
                  {tr(text)}
                </li>
              ))}
            </ol>
            <p className="small muted">
              {tr(
                "The video has no sound. The app in the video is in English.",
              )}
            </p>
          </div>
        </div>
      )}
    </details>
  );
}
