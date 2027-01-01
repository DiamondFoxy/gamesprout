// Works a real Clickteam Fusion in the background. A helper inside of it (hook.c) gives it the
// mouse and the keys of the lesson, and tells the names and places of everything in its windows.
// camera.c films only the windows of this Fusion and its games, wherever they lie.
import { execFileSync, spawn } from "node:child_process";
import * as fs from "node:fs";
import net from "node:net";
import { resolve } from "node:path";
import { now, sleep, until } from "../unity/unity.mjs";

const program =
  process.env.CLICKTEAM ??
  "C:/Program Files (x86)/Steam/steamapps/common/Clickteam Fusion 2.5 Free Edition/mmf2u.exe";
const settings = "HKCU\\Software\\Clickteam";
export const port = 19900;
/** The part of the screen in the film */
export const view = [60, 40, 1440, 810];
const rate = 20;

/** One question for the helper in Fusion, or in the game that runs (`game`) */
export const ask = (words, game = false) =>
  new Promise((done, fail) => {
    const parts = [];
    const line = net.connect(port + (game ? 1 : 0), "127.0.0.1", () =>
      line.write(words.join("\t") + "\n"),
    );
    line.on("data", (data) => parts.push(data));
    line.on("end", () =>
      done(Buffer.concat(parts).toString("latin1").trimEnd()),
    );
    line.on("error", fail);
    line.setTimeout(9000, () => {
      line.destroy();
      fail(Error("Fusion does not answer: " + words.join(" ")));
    });
  });

/** Makes the helper and the camera, when they are new. */
export function build(base) {
  const files = ["hook.c", "launch.c", "camera.c"].map((name) =>
    resolve(import.meta.dirname, name),
  );
  const made = ["hook.dll", "launch.exe", "camera.exe"].map(
    (name) => `${base}/${name}`,
  );
  const time = (file) => (fs.existsSync(file) ? fs.statSync(file).mtimeMs : 0);
  if (Math.min(...made.map(time)) > Math.max(...files.map(time))) return;
  execFileSync(
    "cmd",
    ["/c", resolve(import.meta.dirname, "build.bat"), resolve(base)],
    { stdio: "ignore" },
  );
}
const reg = (...words) =>
  execFileSync("reg", words, { stdio: ["ignore", "ignore", "ignore"] });

/** Starts Fusion. The settings of the owner come back when it is closed. */
export async function openFusion({ base, file }) {
  build(base);
  const kept = resolve(base, "settings.reg");
  reg("export", settings, kept, "/y");
  const pid = execFileSync(
    `${base}/launch.exe`,
    [resolve(base, "hook.dll"), program, ...(file ? [resolve(file)] : [])],
    {
      encoding: "utf8",
      env: {
        ...process.env,
        GSREC_PORT: String(port),
        SteamAppId: "478960",
        SteamGameId: "478960",
        __COMPAT_LAYER: "HighDpiAware",
      },
    },
  ).trim();
  const close = () => {
    try {
      execFileSync("taskkill", ["/F", "/T", "/PID", pid], { stdio: "ignore" });
    } catch {
      // It is closed already.
    }
    reg("delete", settings, "/f");
    reg("import", kept);
  };
  try {
    const main = await until(
      "Fusion",
      async () =>
        /^0\|(\d+)\|[^|]*\|Clickteam Fusion 2\.5 - /m.exec(
          await ask(["tree"]),
        )?.[1],
      40,
    );
    for (let i = 0; i < 2; i++) {
      await ask(["place", main, view[0] - 8, view[1], view[2] + 16, 818]);
      await sleep(1.2);
    }
    return { pid, main, close, base };
  } catch (error) {
    close();
    throw error;
  }
}

/** Films Fusion. `began` is the moment of the first picture. */
export async function camera({ base, pid }, out) {
  const eye = spawn(
    `${base}/camera.exe`,
    [...view.map(String), String(rate), pid],
    { stdio: ["pipe", "pipe", "pipe"] },
  );
  const film = spawn(
    "ffmpeg",
    [
      ...["-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr0"],
      ...["-s", `${view[2]}x${view[3]}`, "-r", String(rate), "-i", "-"],
      ...["-c:v", "libx264", "-preset", "ultrafast", "-qp", "6"],
      ...["-pix_fmt", "yuv444p", out],
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  eye.stdout.pipe(film.stdin);
  const ended = new Promise((done) => film.on("exit", done));
  const began = await new Promise((done) =>
    eye.stderr.once("data", (data) => done(Number(String(data)) / 1000)),
  );
  return {
    began,
    rest: (still) => eye.stdin.write(still ? "p" : "r"),
    async stop() {
      eye.stdin.write("\n");
      await ended;
    },
  };
}
export function still({ base, pid }, file) {
  const picture = execFileSync(
    `${base}/camera.exe`,
    [...view.map(String), "0", pid],
    { maxBuffer: 1e8, stdio: ["ignore", "pipe", "ignore"] },
  );
  execFileSync(
    "ffmpeg",
    [
      ...["-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr0"],
      ...["-s", `${view[2]}x${view[3]}`, "-i", "-", "-frames:v", "1", file],
    ],
    { input: picture },
  );
}
/** Watches the running game, and finds things by their colors: { finn: [255, 146, 43] } */
export function watch({ base, pid }, [x, y, w, h], colors) {
  const eye = spawn(`${base}/camera.exe`, [x, y, w, h, 25, pid].map(String), {
    stdio: ["pipe", "pipe", "ignore"],
  });
  const size = w * h * 4;
  const places = {};
  let seen;
  let rest = [];
  let length = 0;
  eye.stdout.on("data", (data) => {
    rest.push(data);
    length += data.length;
    if (length < size) return;
    const all = Buffer.concat(rest);
    const last = Math.floor(all.length / size) * size;
    const picture = all.subarray(last - size, last);
    seen = picture;
    rest = [all.subarray(last)];
    length = all.length - last;
    for (const [name, [r, g, b]] of Object.entries(colors)) {
      let [sumX, sumY, count] = [0, 0, 0];
      for (let row = 0; row < h; row += 2)
        for (let column = 0; column < w; column += 2) {
          const i = (row * w + column) * 4;
          if (
            Math.abs(picture[i] - b) < 12 &&
            Math.abs(picture[i + 1] - g) < 12 &&
            Math.abs(picture[i + 2] - r) < 12
          ) {
            sumX += column;
            sumY += row;
            count++;
          }
        }
      places[name] = count > 12 ? [sumX / count, sumY / count] : undefined;
    }
  });
  return {
    places,
    /** The color at a place, as red, green and blue */
    color([column, row]) {
      const i = (row * w + column) * 4;
      return seen && [seen[i + 2], seen[i + 1], seen[i]];
    },
    end: () => eye.stdin.write("\n"),
  };
}
export { now, sleep, until };
