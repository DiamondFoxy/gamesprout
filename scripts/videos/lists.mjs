// The lists of all videos and pictures. Another program can hold such a file for a moment,
// for example a virus scanner, so reading and writing is tried again.
import * as fs from "node:fs";
import { patiently } from "../write.mjs";

/** An empty list when there is none yet. A list that cannot be read is an error. */
export const readList = (file) =>
  fs.existsSync(file)
    ? JSON.parse(patiently(() => fs.readFileSync(file, "utf8")))
    : {};
export const writeList = (file, list) =>
  patiently(() => fs.writeFileSync(file, JSON.stringify(list, null, 2) + "\n"));
