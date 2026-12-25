/**
 * Measures how often the local models repair an error that involves two
 * scripts. Each case lists every solution that counts as right. Runs four
 * questions at a time. The app does not use these prompts: the best result was
 * 9 of 24 (see TEST_RESULTS.md). Set SHOW=1 to print the answers.
 * Usage: node scripts/benchmark-pair-fixes.mjs <ai folder> <model file> <device id> <parts|together> [runs]
 */
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pickSection, readFix } from "../src/features/ai/fix.ts";

const show = ({ path, section }) => `${path}:\n\`\`\`\n${section.text}\n\`\`\``;
function question({ parts, line, log, help }, scripts) {
  const at = parts[0].section.text
    .split("\n")
    .at(line - parts[0].section.from)
    ?.trim();
  return [
    `Error:\n${log.slice(0, 800)}`,
    ...(help ? [`Known cause: ${help.cause}\nUsual fix: ${help.fix}`] : []),
    ...(at ? [`The error is at this line of ${parts[0].path}:\n${at}`] : []),
    ...scripts,
  ].join("\n\n");
}
/** One answer for each script, with the others to read. */
function buildPartMessages(ask) {
  const { engine, parts, target } = ask;
  const { path } = parts[target];
  return [
    {
      role: "system",
      content: [
        `You repair game scripts for ${engine}. An error can come from a mistake in another script than the one it names. Make the smallest change that fixes the error.`,
        `Now correct only ${path}. Return its complete code in one code block. Copy every other line exactly. Do not shorten the code, add line numbers or rename anything that is right.`,
        `If the mistake is not in ${path}, return its code without any change.`,
        "Do not hide the error with an empty check or by deleting the feature.",
      ].join("\n"),
    },
    {
      role: "user",
      content: question(ask, [
        ...parts.filter((_, i) => i !== target).map(show),
        "The script to correct is " + show(parts[target]),
      ]),
    },
  ];
}
/** Every script that needs a change in one answer. */
function buildTogetherMessages(ask) {
  return [
    {
      role: "system",
      content: [
        `You repair game scripts for ${ask.engine}. An error can come from a mistake in another script than the one it names, and more than one script can need a change. Make the smallest changes that fix the error.`,
        "For each script that needs a change, write its file name on one line and then its complete code in one code block. Copy every other line exactly. Do not shorten the code, add line numbers or rename anything that is right.",
        "Leave out scripts that need no change. Do not hide the error with an empty check or by deleting the feature.",
      ].join("\n"),
    },
    { role: "user", content: question(ask, ask.parts.map(show)) },
  ];
}
/** Finds the script that each code block belongs to. */
function readTogether(answer, parts) {
  const found = new Map();
  for (const [block] of answer.matchAll(/```[^\n]*\n[\s\S]*?\n?```/g)) {
    const fits = parts
      .map((part, index) => ({ index, fix: readFix(block, part.section) }))
      .filter(({ fix }) => "text" in fix);
    if (fits.length !== 1) continue;
    const [{ index, fix }] = fits;
    const old = found.get(index);
    found.set(index, old === undefined || old === fix.text ? fix.text : null);
  }
  return parts.map((_, index) => found.get(index) ?? undefined);
}

const [folder, file, device, way, runs = "3"] = process.argv.slice(2);
const json = (path) =>
  JSON.parse(readFileSync(new URL("../" + path, import.meta.url), "utf8"));
const guide = json("content/ai/errors.json");
const cases = json("content/ai/fix-pair-cases.json");
const port = 18000 + Math.floor(Math.random() * 2000);
const server = spawn(
  join(folder, "runtime", "llama-server.exe"),
  `--host 127.0.0.1 --port ${port} --ctx-size 16384 --threads 4 --parallel 4 --cache-ram 0 --no-ui --reasoning off --device ${device} --gpu-layers all --model`
    .split(" ")
    .concat(join(folder, "models", file)),
  { stdio: "ignore", env: { ...process.env, LLAMA_API_KEY: "bench" } },
);
const base = `http://127.0.0.1:${port}`;
async function chat(messages, seed) {
  const response = await fetch(base + "/v1/chat/completions", {
    method: "POST",
    headers: {
      authorization: "Bearer bench",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      messages,
      max_tokens: 1200,
      temperature: 0.3,
      top_p: 0.9,
      repeat_penalty: 1.05,
      seed,
    }),
  });
  const text = (await response.json()).choices[0].message.content;
  if (process.env.SHOW)
    console.error(`\n=== ${messages[1].content.slice(0, 90)}\n${text}`);
  return text;
}
async function solve(test, seed) {
  const parts = test.files.map(({ path, code }, i) => ({
    path,
    section: pickSection(code.join("\n"), i ? 1 : test.line),
  }));
  const help = guide.find((e) => new RegExp(e.match, "i").test(test.log));
  const ask = { ...test, parts, help };
  let texts;
  if (way === "together")
    texts = readTogether(await chat(buildTogetherMessages(ask), seed), parts);
  else {
    texts = [];
    for (const target of parts.keys()) {
      const answer = await chat(buildPartMessages({ ...ask, target }), seed);
      const fix = readFix(answer, parts[target].section);
      texts.push("text" in fix ? fix.text : undefined);
    }
  }
  if (texts.every((text) => text === undefined)) return "not used";
  const right = test.pass.some((solution) =>
    parts.every(({ section }, i) => {
      // A script outside the solution has to stay as it was.
      const rule = solution[i];
      if (!rule) return texts[i] === undefined;
      const text = texts[i] ?? section.text;
      return (
        rule.want.every((w) => new RegExp(w).test(text)) &&
        !rule.avoid?.some((w) => new RegExp(w).test(text))
      );
    }),
  );
  return right ? "fixed" : "wrong";
}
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
  const jobs = cases.flatMap((test) =>
    Array.from({ length: +runs }, (_, seed) => ({ test, seed: seed + 1 })),
  );
  const results = new Map(cases.map((test) => [test.name, []]));
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let job; (job = jobs.shift());)
        results.get(job.test.name).push(await solve(job.test, job.seed));
    }),
  );
  const all = [...results.values()].flat();
  const count = (kind) => all.filter((r) => r === kind).length;
  console.log(
    `${file} ${way}: fixed ${count("fixed")}, wrong ${count("wrong")}, not used ${count("not used")} of ${all.length}`,
  );
  for (const [name, list] of results) console.log(`  ${name}: ${list}`);
} finally {
  server.kill();
}
process.exit(0);
