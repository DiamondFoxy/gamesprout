import { Download } from "lucide-react";
import { Button, Card } from "../../components/ui";
import { msg, tr } from "../../i18n";
import { downloadBlob } from "../pro/downloads";
import { number } from "../workspace/parts";
import { Choose } from "./choose";
import { kinds, subtitleFile, tooShort, types, type Cue } from "./subtitles";

/** How the subtitles look in the picture. */
export type Look = {
  size: "small" | "medium" | "large";
  back: "none" | "half" | "solid";
};
export const looks: Look = { size: "medium", back: "half" };
export const lineSizes: readonly (readonly [Look["size"], string])[] = [
  ["small", msg("Small")],
  ["medium", msg("Medium")],
  ["large", msg("Large")],
];
export const backs: readonly (readonly [Look["back"], string])[] = [
  ["none", msg("Outline only")],
  ["half", msg("Half dark")],
  ["solid", msg("Black")],
];
const names = { srt: "SRT", vtt: "WebVTT", json: "JSON" };

export function SubtitleCard({
  cues,
  look,
  change,
}: {
  cues: readonly Cue[];
  look: Look;
  change: (look: Look) => void;
}) {
  return (
    <Card className="stack line-card">
      <h2>{tr("Subtitles")}</h2>
      {cues.length ? (
        <ol className="line-list">
          {cues.map((cue) => (
            <li key={cue.shot}>
              <span className="small">
                {tr("Shot {n}", { n: cue.shot + 1 })} ·{" "}
                {tr("{from} to {to} s", {
                  from: number(cue.from),
                  to: number(cue.to),
                })}
                {tooShort(cue) && (
                  <strong className="line-short"> · {tr("Too short")}</strong>
                )}
              </span>
              <span dir="auto">
                {cue.who && <strong>{cue.who}: </strong>}
                {cue.text}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p>
          {tr("No shot has words yet. Choose a shot and write what is said.")}
        </p>
      )}
      <div className="line-looks">
        <Choose
          name={tr("Text size")}
          list={lineSizes}
          value={look.size}
          change={(size) => change({ ...look, size })}
        />
        <Choose
          name={tr("Background of the text")}
          list={backs}
          value={look.back}
          change={(back) => change({ ...look, back })}
        />
      </div>
      <div className="actions">
        {kinds.map((kind) => (
          <Button
            key={kind}
            disabled={!cues.length}
            onClick={() =>
              downloadBlob(
                new Blob([subtitleFile(cues, kind)], { type: types[kind] }),
                "cutscene." + kind,
              )
            }
          >
            <Download size={18} aria-hidden />{" "}
            {tr("Save as {kind}", { kind: names[kind] })}
          </Button>
        ))}
      </div>
      <p className="small">
        {tr(
          "SRT works in most video editors, WebVTT on web pages, and JSON is easy to read in your own game. The course Subtitles in Godot shows how to load all three.",
        )}
      </p>
    </Card>
  );
}
