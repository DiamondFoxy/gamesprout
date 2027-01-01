// What every recorder of a window does: sentences, the drawn mouse, frames and cuts. It only
// notes what happens and when. unity/film.mjs draws it into the film afterwards.
import { joinCuts } from "./unity/film.mjs";
import { now, sleep } from "./unity/unity.mjs";

/** `hover` tells the program where the mouse is, and `press` clicks there. */
export function stage({ record, hover, press }) {
  const began = now();
  const seen = {
    ...{ began, moves: [], clicks: [], rings: [], layers: [], keys: [] },
    ...{ cuts: [], code: [], cues: [], marks: [], games: [] },
  };
  let ready = 0;
  let step = 1;
  let at = [900, 560];
  const filmed = () =>
    now() - began - joinCuts(seen.cuts).reduce((sum, [a, b]) => sum + b - a, 0);
  const s = {
    seen,
    wait: (seconds) => sleep(record ? seconds : Math.min(seconds, 0.3)),
    /** A sentence. The next one waits until this one can be read. */
    async say(en, ar, number) {
      if (record) await sleep(ready - filmed());
      if (number) step = number;
      seen.cues.push({ t: now(), en, ar, step: number });
      ready = filmed() + Math.max(3.4, en.split(" ").length * 0.36);
      await sleep(record ? 0.8 : 0.05);
    },
    read: () => record && sleep(ready - filmed() + 0.4),
    /** This part is not in the film. */
    async cut(work) {
      const from = now();
      const result = await work();
      seen.cuts.push([from, now()]);
      return result;
    },
    async move(to) {
      const from = at;
      const far = Math.hypot(to[0] - at[0], to[1] - at[1]);
      const time = record ? Math.min(0.8, Math.max(0.25, far / 1600)) : 0.05;
      const t = now();
      seen.moves.push({ from: t, to: t + time, a: from, b: to });
      for (let part = 0; part < 1;) {
        part = Math.min(1, (now() - t) / time);
        const soft = part * part * (3 - 2 * part);
        at = from.map((n, i) => n + (to[i] - n) * soft);
        await hover(at);
        await sleep(0.02);
      }
      at = to;
    },
    mark(box, label) {
      if (label) seen.marks.push({ step, label, box, t: now() + 0.15 });
    },
    async show(box, label, seconds = 1.6) {
      s.mark(box, label);
      const t = now();
      await s.move([box[0] + Math.min(box[2] + 16, 1200), box[1] + box[3] / 2]);
      await s.wait(seconds);
      seen.rings.push({ from: t + 0.15, to: now(), box });
    },
    async click(box, label, { part = 0.5, times = 1, button = 1 } = {}) {
      const spot = [box[0] + box[2] * part, box[1] + box[3] / 2];
      s.mark(box, label);
      const t = now();
      await s.move(spot);
      if (label) seen.rings.push({ from: t + 0.1, to: now() + 0.3, box });
      await s.wait(0.3);
      seen.clicks.push({ t: now(), x: spot[0], y: spot[1] });
      await press(spot, times, button);
      await s.wait(0.35);
    },
    badge: (text, seconds = 0.9) =>
      seen.keys.push({ from: now(), to: now() + seconds, text }),
    sure(right, what) {
      if (!right) throw Error("Not as planned: " + what);
    },
    async end() {
      if (record) await sleep(Math.max(1, ready - filmed() + 0.5));
      seen.ended = now();
      return seen;
    },
  };
  return s;
}
