// Works a real Unity editor in the background, and keeps what it shows. A helper inside of
// Unity (Rec.cs) finds the parts of the editor and sends the clicks to its windows. So the
// mouse and the keyboard of this computer stay free.
import { execFileSync, spawn } from "node:child_process";
import * as fs from "node:fs";
import net from "node:net";
import { resolve } from "node:path";
import { helper } from "./windows.mjs";

const program =
  process.env.UNITY ??
  "C:/Program Files/Unity/Hub/Editor/6000.3.2f1/Editor/Unity.exe";
const port = 19700;
/** The window on the screen, and the part of it in the film: without its shadow. */
const place = [60, 40, 1920, 1080];
const seen = [68, 40, 1904, 1072];
export const zoom = 1920 / seen[2];
export const inFilm = ([x, y, w = 0, h = 0]) =>
  [(x - seen[0]) * zoom, (y - seen[1]) * zoom, w * zoom, h * zoom].map((n) =>
    Math.round(n),
  );
export const sleep = (seconds) =>
  new Promise((done) => setTimeout(done, Math.max(0, seconds) * 1000));
export const now = () => Date.now() / 1000;

/** One question for the helper in Unity, and its answer */
export const ask = (...words) =>
  new Promise((done, fail) => {
    let text = "";
    const line = net.connect(port, "127.0.0.1", () =>
      line.write(words.join("\t") + "\n"),
    );
    line.on("data", (data) => (text += data));
    line.on("end", () => {
      const answer = text.trimEnd();
      if (answer.startsWith("error")) fail(Error(answer.slice(0, 400)));
      else done(answer);
    });
    line.on("error", fail);
    line.setTimeout(25000, () => {
      line.destroy();
      fail(Error("Unity does not answer: " + words.join(" ")));
    });
  });
const soon = (promise, seconds = 0.8) =>
  Promise.race([promise, sleep(seconds).then(() => "")]).catch(() => "");
/** Asks again until the answer is right. */
export async function until(what, check, seconds = 20) {
  for (const end = now() + seconds; now() < end;) {
    const answer = await check().catch(() => undefined);
    if (answer) return answer;
    await sleep(0.1);
  }
  throw Error("Waited for " + what);
}

export function stopUnity() {
  execFileSync(
    "powershell",
    [
      ...["-NoProfile", "-ExecutionPolicy", "Bypass"],
      ...["-File", resolve(import.meta.dirname, "stop.ps1")],
    ],
    { stdio: "ignore" },
  );
}

export async function openUnity({ project, log, wait = 60 }) {
  stopUnity();
  const windows = helper();
  const before = (await windows.ask("front"))[0];
  const child = spawn(program, ["-projectPath", project, "-logFile", log], {
    detached: true,
    stdio: "ignore",
    env: { ...process.env, GSREC_PORT: String(port) },
  });
  child.unref();
  const list = async () =>
    (await windows.ask("windows", child.pid)).map((line) => line.split("|"));
  let main;
  let good = 0;
  for (const end = now() + wait; good < 5;) {
    if (now() > end) {
      const all = (await list()).map((item) => item.slice(3).join(" "));
      windows.end();
      stopUnity();
      throw Error("Unity did not start:\n" + all.join("\n"));
    }
    await sleep(0.4);
    const all = await list();
    const found = all.find((item) => item[5].includes("DX12"))?.[0];
    if (found && found !== main) {
      main = found;
      await windows.ask("place", main, ...place);
      if (before) await windows.ask("back", before);
    }
    // It asks about our helper, which has no signature. Esc means: not now.
    const question = all.find((item) => item[5] === "Packages with Errors");
    if (question) {
      await windows.ask("key", question[0], 27, 1);
      good = 0;
      await sleep(0.8);
      continue;
    }
    const answer = await soon(ask("ready"));
    good = main && answer.startsWith("ready") ? good + 1 : 0;
    if (good === 5) await windows.ask("place", main, ...place);
  }
  const size = Number((await ask("ready")).split(" ")[1]);
  await ask("calm");
  await sleep(0.6);
  return {
    main,
    size,
    async close() {
      await soon(ask("call", "UnityEditor.EditorApplication.Exit", "0"), 1);
      for (let i = 0; i < 30 && (await list()).length; i++) await sleep(0.2);
      windows.end();
      stopUnity();
    },
  };
}

/** Starts a finished game in a window behind the others. */
export async function openProgram(file, [x, y, w, h]) {
  const windows = helper();
  const before = (await windows.ask("front"))[0];
  const child = spawn(
    file,
    [
      ...["-screen-fullscreen", "0", "-screen-width", String(w)],
      ...["-screen-height", String(h)],
    ],
    { stdio: "ignore" },
  );
  const window = await until("the window of the game", async () => {
    const all = await windows.ask("windows", child.pid);
    return all
      .map((line) => line.split("|"))
      .find((item) => item[3] > 600)?.[0];
  });
  await windows.ask("place", window, x, y, w, h);
  if (before) await windows.ask("back", before);
  return {
    window,
    close() {
      windows.end();
      child.kill();
    },
  };
}

/** Films the window. The time in the file is the clock of this computer, minus `clock`. */
export function camera(main, out, clock, [wide, high] = seen.slice(2)) {
  const film = spawn(
    "ffmpeg",
    [
      ...["-loglevel", "error", "-y", "-f", "lavfi", "-i"],
      `gfxcapture=hwnd=${main}:capture_border=1:capture_cursor=0:max_framerate=30`,
      ...["-vf"],
      `hwdownload,format=bgra,crop=${wide}:${high}:0:0,setpts=(RTCTIME-${Math.round(clock * 1000)}000)/(TB*1000000)`,
      ...["-fps_mode", "vfr", "-c:v", "libx264", "-preset", "ultrafast"],
      ...["-tune", "zerolatency", "-flush_packets", "1"],
      ...["-qp", "8", "-pix_fmt", "yuv444p", out],
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  return async () => {
    const ended = new Promise((done) => film.on("exit", done));
    let over = false;
    ended.then(() => (over = true));
    film.stdin.write("q");
    // It ends with the next picture, so the window has to change.
    for (let i = 0; i < 60 && !over; i++) {
      await soon(ask("fresh"), 0.3);
      await sleep(0.1);
    }
    if (!over) film.kill();
    if (!over) throw Error("The camera did not end");
  };
}
export function still(main, file) {
  fs.rmSync(file, { force: true });
  try {
    execFileSync(
      "ffmpeg",
      [
        ...["-loglevel", "error", "-y", "-f", "lavfi", "-i"],
        `gfxcapture=hwnd=${main}:capture_border=1:capture_cursor=0`,
        ...["-vf", "hwdownload,format=bgra,scale=1280:-1"],
        ...["-frames:v", "1", "-update", "1", file],
      ],
      { timeout: 2500, stdio: "ignore" },
    );
  } catch {
    // A window without changes gives one picture, and then nothing more.
  }
}
