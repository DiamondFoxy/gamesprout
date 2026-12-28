// Writes a file. Another program can hold it for a moment, for example a virus scanner,
// so writing is tried again for some seconds.
import * as fs from "node:fs";

const BUSY = ["UNKNOWN", "EBUSY", "EPERM", "EACCES"];

export function patiently(work) {
  for (let left = 60; ; left--)
    try {
      return work();
    } catch (error) {
      if (!left || !BUSY.includes(error.code)) throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
    }
}
export const writeFileSync = (file, text) =>
  patiently(() => fs.writeFileSync(file, text));
