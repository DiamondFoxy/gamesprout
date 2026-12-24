/**
 * Measures how often the local models repair a small broken script, using the
 * app's own prompt and checks. Each script has one known mistake.
 * Usage: node scripts/benchmark-fixes.mjs <ai folder> <model file> <context> <device id>
 */
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  buildFixMessages,
  checkFix,
  pickSection,
  readFix,
} from "../src/features/ai/fix.ts";

const [folder, file, context, device] = process.argv.slice(2);
const json = (path) =>
  JSON.parse(readFileSync(new URL("../" + path, import.meta.url), "utf8"));
const guide = json("content/ai/errors.json");
const cases = json("content/ai/fix-cases.json");
const port = 18000 + Math.floor(Math.random() * 2000);
const server = spawn(
  join(folder, "runtime", "llama-server.exe"),
  `--host 127.0.0.1 --port ${port} --ctx-size ${context} --threads 4 --parallel 1 --cache-ram 0 --no-ui --reasoning off --device ${device} --gpu-layers all --model`
    .split(" ")
    .concat(join(folder, "models", file)),
  { stdio: "ignore", env: { ...process.env, LLAMA_API_KEY: "bench" } },
);
const base = `http://127.0.0.1:${port}`;
try {
  for (let i = 0; ; i++) {
    if (
      await fetch(base + "/health").then(
        (r) => r.ok,
        () => false,
      )
    )
      break;
    if (i > 300 || server.exitCode !== null)
      throw new Error("Server did not start");
    await new Promise((r) => setTimeout(r, 100));
  }
  const results = [];
  for (const test of cases) {
    const code = test.code.join("\n");
    const section = pickSection(code, test.line);
    const help = guide.find((e) => new RegExp(e.match, "i").test(test.log));
    const begin = performance.now();
    const response = await fetch(base + "/v1/chat/completions", {
      method: "POST",
      headers: {
        authorization: "Bearer bench",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        messages: buildFixMessages({ ...test, section, help }),
        max_tokens: 900,
        temperature: 0.3,
        top_p: 0.9,
        repeat_penalty: 1.05,
        seed: 1,
      }),
    });
    const answer = (await response.json()).choices[0].message.content;
    const fix = readFix(answer, section);
    results.push({
      name: test.name,
      result:
        "error" in fix
          ? "not used"
          : test.want.every((w) => new RegExp(w).test(fix.text)) &&
              !test.avoid?.some((w) => new RegExp(w).test(fix.text))
            ? "fixed"
            : "wrong",
      warnings: "error" in fix ? [] : checkFix(section.text, fix.text),
      seconds: +((performance.now() - begin) / 1000).toFixed(1),
      answer,
    });
  }
  const count = (kind) => results.filter((r) => r.result === kind).length;
  console.log(
    JSON.stringify(
      {
        file,
        fixed: count("fixed"),
        wrong: count("wrong"),
        notUsed: count("not used"),
        results,
      },
      null,
      1,
    ),
  );
} finally {
  server.kill();
}
process.exit(0);
