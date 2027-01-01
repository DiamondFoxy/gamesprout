// Works a real GameMaker in the background. A helper inside of it (Hook.cs) gives it the mouse
// and the keys of the lesson, and tells the names and places of all parts of its window. Your
// own mouse stays free, and your own GameMaker keeps its settings: this one has a home folder
// of its own.
import { execFileSync, spawn } from "node:child_process";
import * as fs from "node:fs";
import net from "node:net";
import { resolve } from "node:path";
import { now, sleep, until } from "../unity/unity.mjs";
import { helper } from "../unity/windows.mjs";

const program =
  process.env.GAMEMAKER ??
  "C:/Program Files/GameMaker-LTS2026/GameMaker-LTS2026.exe";
const port = 19800;
const place = [60, 40, 1920, 1080];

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
    line.setTimeout(8000, () => {
      line.destroy();
      fail(Error("GameMaker does not answer: " + words.join(" ")));
    });
  });
const soon = (...words) =>
  Promise.race([ask(...words), sleep(0.8).then(() => "")]).catch(() => "");

/** Makes the helper, when it is new, with the compiler of .NET. */
function buildHook(base) {
  const source = resolve(import.meta.dirname, "Hook.cs");
  const made = `${base}/Hook.dll`;
  if (
    fs.existsSync(made) &&
    fs.statSync(made).mtimeMs > fs.statSync(source).mtimeMs
  )
    return made;
  const dotnet = process.env.ProgramFiles + "/dotnet";
  const newest = (folder, start = "") =>
    fs
      .readdirSync(folder)
      .filter((name) => name.startsWith(start))
      .sort((a, b) => b.localeCompare(a, "en", { numeric: true }))[0];
  const kit = `${dotnet}/sdk/${newest(dotnet + "/sdk")}/Roslyn/bincore/csc.dll`;
  const shared = dotnet + "/shared/Microsoft.NETCore.App";
  const parts = `${shared}/${newest(shared, "8.")}`;
  const names = fs
    .readdirSync(parts)
    .filter((name) => /^(System|Microsoft|netstandard).*\.dll$/.test(name))
    .filter((name) => !/Native|VisualBasic|DiaSym/.test(name));
  execFileSync(dotnet + "/dotnet.exe", [
    ...[kit, "-nologo", "-target:library", "-langversion:latest"],
    ...["-out:" + made, ...names.map((name) => `-r:${parts}/${name}`), source],
  ]);
  return made;
}

export async function openGameMaker({ base, project }) {
  const hook = buildHook(base);
  const windows = helper();
  const front = (await windows.ask("front"))[0];
  const back = () => front && windows.ask("back", front);
  const own = resolve(base, "home");
  for (const path of ["Roaming", "Local"])
    fs.mkdirSync(`${own}/AppData/${path}`, { recursive: true });
  const child = spawn(program, [project], {
    detached: true,
    stdio: "ignore",
    env: {
      ...process.env,
      USERPROFILE: own,
      APPDATA: own + "\\AppData\\Roaming",
      LOCALAPPDATA: own + "\\AppData\\Local",
      DOTNET_STARTUP_HOOKS: hook,
      GSREC_PORT: String(port),
      GSREC_LOG: base + "/hook.log",
    },
  });
  child.unref();
  const list = async (pid) =>
    (await windows.ask("windows", pid)).map((line) => line.split("|"));
  let pid, main;
  const name = project.split(/[\\/]/).at(-1).replace(".yyp", "");
  // GameMaker starts itself again, so its number changes.
  for (const end = now() + 60; ;) {
    if (now() > end) throw Error("GameMaker did not start");
    await sleep(0.15);
    const answer = await soon("pid");
    if (!/^\d+$/.test(answer)) continue;
    pid = answer;
    const found = (await list(pid)).find((item) => item[3] > 300);
    if (!found) continue;
    if (found[0] !== main) {
      main = found[0];
      await windows.ask("place", main, ...place);
      await back();
    }
    if (found[5].startsWith(name)) break;
  }
  await sleep(1.5);
  await windows.ask("place", main, ...place);
  await back();
  const [, , left, top] = (
    await until("the window", async () => {
      const answer = await ask("ready");
      return answer.startsWith("ready") && answer;
    })
  ).split(" ");
  return {
    ...{ main, pid, windows, back },
    corner: [Number(left), Number(top)],
    close() {
      windows.end();
      try {
        execFileSync("taskkill", ["/F", "/T", "/PID", pid], {
          stdio: "ignore",
        });
      } catch {
        // It is closed already.
      }
    },
  };
}
/** The window of the game that GameMaker has started */
export async function openedGame(windows, seconds = 60) {
  return until(
    "the game",
    async () => {
      const text = execFileSync(
        "tasklist",
        ["/FI", "IMAGENAME eq Runner.exe", "/FO", "CSV", "/NH"],
        { encoding: "utf8" },
      );
      const pid = /"Runner.exe","(\d+)"/.exec(text)?.[1];
      if (!pid) return;
      const found = (await windows.ask("windows", pid))
        .map((line) => line.split("|"))
        .find((item) => item[3] > 200);
      return found && { pid, window: found[0], w: +found[3], h: +found[4] };
    },
    seconds,
  );
}
