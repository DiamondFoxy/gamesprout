// Moves the large files of the lessons out of the web app, into dist-media. An installed app
// gets them as normal files beside the program (src-tauri/media.tauri.json and media.rs).
import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";

rmSync("dist-media", { recursive: true, force: true });
mkdirSync("dist-media/learning", { recursive: true });
for (const folder of ["tasks", "files", "photo"]) {
  const from = "dist/learning/" + folder;
  if (!existsSync(from)) throw Error("Build the web app first: no " + from);
  renameSync(from, "dist-media/learning/" + folder);
}
console.log("The lesson files are in dist-media.");
