// Puts the measured values into the Figma script.
// Import design/design-system/figma-plugin/manifest.json in the Figma desktop
// app: Plugins > Development > Import plugin from manifest.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const values = read("design/design-system/values.json");
const tours = read("src/features/workspace/tours.json");
const arabic = read("src/i18n/ar.json");
const { name } = read("package.json");
const lines = tours.assistant.cues.slice(0, 3).map((cue) => cue.text);
values.screens.cues = {
  en: { title: "The video as text", lines },
  ar: {
    title: arabic["The video as text"],
    lines: lines.map((line) => arabic[line]),
  },
};
values.poster = readFileSync("public/tours/assistant.jpg").toString("base64");
const out = "design/design-system/figma-plugin";
mkdirSync(out, { recursive: true });
writeFileSync(
  out + "/code.js",
  `const DATA = ${JSON.stringify(values)};\n` +
    readFileSync("scripts/design/figma/code.js", "utf8"),
);
writeFileSync(
  out + "/manifest.json",
  JSON.stringify(
    {
      name: "Design system builder",
      id: name + "-design-system-local",
      api: "1.0.0",
      main: "code.js",
      editorType: ["figma"],
      networkAccess: { allowedDomains: ["none"] },
    },
    null,
    2,
  ) + "\n",
);
console.log("Made " + out);
