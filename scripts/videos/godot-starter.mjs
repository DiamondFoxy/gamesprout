// The Godot starter project of the app's VS Code page, for the videos.
import { readFileSync } from "node:fs";

const text = readFileSync(
  new URL("../../src/features/vscode/starters.ts", import.meta.url),
  "utf8",
).replaceAll("\r\n", "\n");
const part = (name) => {
  const found = new RegExp(`^const ${name} = \`([^\`]*)\``, "m").exec(text);
  if (!found) throw Error("No starter file " + name);
  return found[1];
};
export const godotStarter = {
  "project.godot": part("godotProject"),
  "main.tscn": part("godotScene"),
  "player.gd": part("gdscript"),
  ".vscode/extensions.json": `{
  "recommendations": ["geequlim.godot-tools"]
}
`,
};
