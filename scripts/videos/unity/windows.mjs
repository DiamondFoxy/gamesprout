// Commands for the windows of Unity, one after the other
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { createInterface } from "node:readline";

export function helper() {
  const shell = spawn(
    "powershell",
    [
      ...["-NoProfile", "-ExecutionPolicy", "Bypass"],
      ...["-File", resolve(import.meta.dirname, "windows.ps1")],
    ],
    { stdio: ["pipe", "pipe", "inherit"] },
  );
  let lines = [];
  let done;
  createInterface({ input: shell.stdout }).on("line", (line) => {
    if (line !== ".") return lines.push(line);
    done(lines);
    lines = [];
  });
  let last = Promise.resolve();
  const ask = (...words) =>
    (last = last.then(
      () =>
        new Promise((resolve) => {
          done = resolve;
          shell.stdin.write(words.join(" ") + "\n");
        }),
    ));
  return { ask, end: () => shell.stdin.end() };
}
