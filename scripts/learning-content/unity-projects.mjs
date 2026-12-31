// The projects of the courses for Unity, put together from the start project and the changes
// that each task has made (scripts/videos/unity/states.mjs).
import { existsSync, readdirSync, readFileSync } from "node:fs";

const folder = new URL("./unity/", import.meta.url);
const read = (name) => {
  const url = new URL(encodeURI(name) + "/", folder);
  return Object.fromEntries(
    readdirSync(url, { recursive: true, withFileTypes: true })
      .filter((item) => item.isFile())
      .map((item) => {
        const path = `${item.parentPath}/${item.name}`.replaceAll("\\", "/");
        const key = path.slice(
          path.indexOf(`/unity/${name}/`) + name.length + 8,
        );
        return [key, readFileSync(path)];
      }),
  );
};

/** For each task the project at its start and at its end */
export function unityProjects(course) {
  if (!existsSync(new URL(`${course}-steps/`, folder))) return {};
  const steps = readdirSync(new URL(`${course}-steps/`, folder)).sort();
  let now = read(course);
  return Object.fromEntries(
    steps.map((task) => {
      const { "gone.txt": gone, ...files } = read(`${course}-steps/${task}`);
      const start = now;
      now = { ...now, ...files };
      for (const file of gone?.toString().trim().split(/\r?\n/) ?? [])
        delete now[file];
      return [task, { start, finished: now }];
    }),
  );
}
