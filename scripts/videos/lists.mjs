// The lists of all videos and pictures. Another program can hold such a file for a moment,
// for example a virus scanner, so reading and writing is tried again.
import * as fs from "node:fs";

function patiently(work) {
  for (let left = 40; ; left--)
    try {
      return work();
    } catch (error) {
      if (
        !left ||
        !["UNKNOWN", "EBUSY", "EPERM", "EACCES"].includes(error.code)
      )
        throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
    }
}
/** An empty list when there is none yet. A list that cannot be read is an error. */
export const readList = (file) =>
  fs.existsSync(file)
    ? JSON.parse(patiently(() => fs.readFileSync(file, "utf8")))
    : {};
export const writeList = (file, list) =>
  patiently(() => fs.writeFileSync(file, JSON.stringify(list, null, 2) + "\n"));
