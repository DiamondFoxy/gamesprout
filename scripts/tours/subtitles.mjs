// Writes the subtitle files in public/tours from tours.json and ar.json.
// With --check it only reports files that are not up to date.
import { readFileSync, writeFileSync } from "node:fs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const tours = read("src/features/workspace/tours.json");
const words = { en: {}, ar: read("src/i18n/ar.json") };
const time = (seconds) =>
  new Date(Math.round(seconds * 1000)).toISOString().slice(11, 23);
let old = 0;
for (const [id, { seconds, cues }] of Object.entries(tours))
  for (const [code, translated] of Object.entries(words)) {
    const text =
      "WEBVTT\n\n" +
      cues
        .map(
          (cue, i) =>
            `${time(cue.from)} --> ${time(cues[i + 1] ? cues[i + 1].from - 0.03 : seconds)}\n${translated[cue.text] ?? cue.text}\n`,
        )
        .join("\n");
    const file = `public/tours/${id}.${code}.vtt`;
    if (!process.argv.includes("--check")) writeFileSync(file, text);
    else if (readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== text) {
      console.error(file + " is old. Run node scripts/tours/subtitles.mjs");
      old++;
    }
  }
process.exitCode = old ? 1 : 0;
if (!old) console.log("Subtitles are up to date.");
