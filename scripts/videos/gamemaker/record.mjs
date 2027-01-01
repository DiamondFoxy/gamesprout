// Records the task videos made in GameMaker. Windows only.
//
//   node scripts/videos/gamemaker/record.mjs [--try] <task id> …
//
// It works with a project and settings of its own (GAMEMAKER_REC), never with yours. Each task
// begins with the project that the task before it has made. --try works fast through the
// steps, and keeps pictures instead of a video. --edit puts a video together again from what
// was filmed before.
import * as fs from "node:fs";
import { resolve } from "node:path";
import { finish } from "../finish.mjs";
import { fillSteps, photos } from "../pictures.mjs";
import { edit } from "../unity/film.mjs";
import { still } from "../unity/unity.mjs";
import { openGameMaker } from "./gamemaker.mjs";
import { lessonTools } from "./tools.mjs";

const here = import.meta.dirname;
const base = process.env.GAMEMAKER_REC ?? "C:/dev/gs-media/gamemaker-rec";
const has = (name) => process.argv.includes(name);
const ids = process.argv.slice(2).filter((id) => !id.startsWith("--"));
const clear = (path) =>
  fs.rmSync(path, { recursive: true, force: true, maxRetries: 20 });
const copy = (from, to) => fs.cpSync(from, to, { recursive: true });

async function lessonOf(id) {
  const [, course, task] = /^(.+?)-(\d+-s\d)$/.exec(id);
  const { name, tasks } = (await import(`./lessons/${course}.mjs`)).default;
  return { course, task, name, tasks, out: `${base}/out/${id}` };
}
function publish(id, out, seen) {
  const result = edit(out, seen, null);
  const times = result.cues.map(({ t }) => t);
  fs.writeFileSync(
    out + ".json",
    JSON.stringify({ seconds: result.seconds, times }),
  );
  fs.writeFileSync(out + ".lead", "0");
  finish({
    ...{ id, engine: "gamemaker", out },
    steps: result.cues.map(({ en, ar, step }) => ["say", en, ar, step]),
  });
  photos("gamemaker", id, out, result.pictures);
  fillSteps("gamemaker", id);
  console.log(id, "ok", result.seconds, "s", times.length, "sentences");
}
/** What the room must have after a task: what each task says, and all objects together */
function roomAfter(tasks, last) {
  const room = { things: [] };
  for (const [name, { room: fresh = {} }] of Object.entries(tasks)) {
    const { things = [], ...rest } = fresh;
    Object.assign(room, rest);
    room.things.push(...things);
    if (name === last) return room;
  }
}
async function again(id) {
  const { out } = await lessonOf(id);
  publish(id, out, JSON.parse(fs.readFileSync(out + ".seen.json", "utf8")));
}
async function record(id) {
  const { course, task, name, tasks, out } = await lessonOf(id);
  const names = Object.keys(tasks);
  const before = names[names.indexOf(task) - 1];
  const { steps, makes = {} } = tasks[task];
  fs.mkdirSync(base + "/out", { recursive: true });
  for (const file of fs.readdirSync(base + "/out"))
    if (file.startsWith(id + ".") || file.startsWith(id + "-"))
      clear(`${base}/out/${file}`);
  const states = `${base}/states/${course}`;
  const start = before
    ? `${states}/${before}`
    : resolve(here, `../../learning-content/gamemaker/${course}`);
  if (!fs.existsSync(start)) throw Error(`First make ${course}-${before}`);
  const project = `${base}/Projects/${name}`;
  clear(project);
  copy(start, project);
  // GameMaker remembers there which windows were open.
  clear(`${base}/home/AppData/Roaming/GameMakerStudio2-LTS2026/Cache`);
  const maker = await openGameMaker({
    ...{ base, project: `${project}/${name}.yyp` },
  });
  let u;
  try {
    // First without the camera: every lesson has the same windows at its start.
    const first = lessonTools({ maker, project, out, record: false });
    const panel = await first.tidy();
    u = lessonTools({ maker, project, out, panel, record: !has("--try") });
    await steps(u);
    const seen = await u.end();
    still(maker.main, out + "-end.png");
    for (const [object, events] of Object.entries(makes))
      for (const [event, text] of Object.entries(events)) {
        const made = u.saved(object, event);
        if (made.trimEnd() !== text.trimEnd())
          throw Error(`${object} ${event} is not as planned:\n${made}`);
      }
    const room = u.savedRoom();
    for (const [name, value] of Object.entries(roomAfter(tasks, task)))
      if (JSON.stringify(room[name]) !== JSON.stringify(value))
        throw Error(`The room is not as planned: ${JSON.stringify(room)}`);
    clear(`${states}/${task}`);
    copy(project, `${states}/${task}`);
    if (has("--try")) console.log(id, "ok", seen.cues.length, "sentences");
    else publish(id, out, seen);
  } catch (error) {
    await u?.fail().catch(() => 0);
    throw error;
  } finally {
    maker.close();
  }
}

for (const id of ids)
  await (has("--edit") ? again : record)(id).catch((error) => {
    console.error(
      id,
      "FAILED:",
      error.stack.split("\n").slice(0, 8).join("\n"),
    );
    process.exitCode = 1;
  });
