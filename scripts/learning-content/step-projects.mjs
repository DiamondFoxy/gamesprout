// The projects of the courses for Unity, GameMaker and Clickteam Fusion, put together from the start project and the changes
// that each task has made (scripts/videos/states.mjs).
import { existsSync, readdirSync, readFileSync } from "node:fs";

const read = (engine, name) => {
  const url = new URL(encodeURI(`./${engine}/${name}/`), import.meta.url);
  return Object.fromEntries(
    readdirSync(url, { recursive: true, withFileTypes: true })
      .filter((item) => item.isFile())
      .map((item) => {
        const path = `${item.parentPath}/${item.name}`.replace(/[\\/]+/g, "/");
        const key = path.slice(
          path.indexOf(`/${engine}/${name}/`) + engine.length + name.length + 3,
        );
        return [key, readFileSync(path)];
      }),
  );
};

/** For each task the project at its start and at its end */
export function stepProjects(engine, course) {
  const folder = new URL(`./${engine}/${course}-steps/`, import.meta.url);
  if (!existsSync(folder)) return {};
  const steps = readdirSync(folder).sort();
  let now = read(engine, course);
  return Object.fromEntries(
    steps.map((task) => {
      const { "gone.txt": gone, ...files } = read(
        engine,
        `${course}-steps/${task}`,
      );
      const start = now;
      now = { ...now, ...files };
      for (const file of gone?.toString().trim().split(/\r?\n/) ?? [])
        delete now[file];
      return [task, { start, finished: now }];
    }),
  );
}
