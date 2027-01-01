// The lists of all videos and pictures. Another program can hold such a file for a moment,
// for example a virus scanner, so reading and writing is tried again.
import * as fs from "node:fs";
import { fileURLToPath } from "node:url";
import { patiently } from "../write.mjs";

/** An empty list when there is none yet. A list that cannot be read is an error. */
export const readList = (file) =>
  fs.existsSync(file)
    ? JSON.parse(patiently(() => fs.readFileSync(file, "utf8")))
    : {};
/** In one step, so that a build never reads half of a list. */
export const writeList = (place, list) => {
  const file = place instanceof URL ? fileURLToPath(place) : place;
  const next = `${file}.${process.pid}.new`;
  fs.writeFileSync(next, JSON.stringify(list, null, 2) + "\n");
  patiently(() => fs.renameSync(next, file));
};
