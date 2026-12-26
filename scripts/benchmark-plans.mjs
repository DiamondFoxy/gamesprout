/**
 * Measures how well the planner understands ideas for games: the rules alone, a local
 * model alone, and both together. It uses the app's own prompt and answer format.
 * Usage: node scripts/benchmark-plans.mjs <ai folder> <model file> <context> <device id> [set or edits]
 */
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";

const [folder, file, context, device, only] = process.argv.slice(2);
// The app's code, packed so that Node can run it.
const made = mkdtempSync(join(tmpdir(), "plans-"));
await build({
  configFile: false,
  logLevel: "error",
  ssr: { noExternal: true },
  build: {
    ssr: "scripts/benchmark-plans-entry.ts",
    outDir: made,
    emptyOutDir: true,
  },
});
const {
  choose,
  join: both,
  planMessages,
  planSchema,
  readIdea,
  readPlan,
  ...edits
} = await import(pathToFileURL(join(made, "benchmark-plans-entry.js")));
const { cases } = JSON.parse(
  readFileSync("content/ai/idea-cases.json", "utf8"),
);
if (only)
  cases.splice(0, cases.length, ...cases.filter((item) => item.set === only));
const port = 18000 + Math.floor(Math.random() * 2000);
const server = spawn(
  join(folder, "runtime", "llama-server.exe"),
  `--host 127.0.0.1 --port ${port} --ctx-size ${context} --threads 4 --parallel 1 --cache-ram 0 --no-ui --reasoning off --device ${device} --gpu-layers ${device === "none" ? 0 : "all"} --model`
    .split(" ")
    .concat(join(folder, "models", file)),
  { stdio: "ignore", env: { ...process.env, LLAMA_API_KEY: "bench" } },
);
const base = `http://127.0.0.1:${port}`;
/** The answer of the model in a fixed form, as the app asks for it. */
async function ask(messages, schema) {
  const response = await fetch(base + "/v1/chat/completions", {
    method: "POST",
    headers: {
      authorization: "Bearer bench",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      messages,
      max_tokens: 300,
      temperature: 0,
      seed: 1,
      response_format: {
        type: "json_schema",
        json_schema: { name: "answer", strict: true, schema },
      },
    }),
  });
  return (await response.json()).choices?.[0].message.content ?? "";
}
/** Wishes for a diagram: how many give exactly the expected steps. */
async function measureEdits() {
  const list = JSON.parse(readFileSync("content/ai/edit-cases.json", "utf8"));
  const short = (step) =>
    [
      step.do,
      step.do === "add" ? step.name : step.part,
      step.do === "rename" ? step.name : step.to,
    ]
      .filter(Boolean)
      .map((text) => text.toLowerCase().replace(/^the /, "").replace(/ة/g, "ه"))
      .join(":");
  const same = (steps, wanted) =>
    steps.length === wanted.length &&
    wanted.every((text) =>
      steps.some((step) =>
        new RegExp("^" + text.replaceAll("*", ".*") + "$").test(short(step)),
      ),
    );
  const right = { rules: [0, 0], model: [0, 0] };
  for (const { diagram: id, set, text, steps } of list.cases) {
    const { diagram } = edits.starters.find((item) => item.id === id);
    const at = set === "rules" ? 0 : 1;
    const names = edits.partNames(diagram);
    const read = edits.readWish(text, diagram);
    const answer = edits.readSteps(
      await ask(
        edits.editMessages(text, diagram, names),
        edits.editSchema(names),
      ),
    );
    const rules = !read.rest.length && same(read.steps, steps);
    right.rules[at] += rules;
    right.model[at] += same(answer, steps);
    if (!same(answer, steps))
      console.log("model:", text, "->", answer.map(short).join(", "));
    if (!at && !rules)
      console.log("rules:", text, "->", read.steps.map(short).join(", "));
  }
  console.log(file, "edits, simple and free of 10 each:", right);
}
const score = () => ({
  kind: 0,
  view: 0,
  online: 0,
  want: 0,
  avoid: 0,
  extra: 0,
});
try {
  for (let i = 0; ; i++) {
    if (
      await fetch(base + "/health").then(
        (response) => response.ok,
        () => false,
      )
    )
      break;
    if (i > 300 || server.exitCode !== null)
      throw new Error("Server did not start");
    await new Promise((done) => setTimeout(done, 100));
  }
  if (only === "edits") await measureEdits();
  const total = {};
  const wrong = [];
  let seconds = 0;
  let broken = 0;
  let wanted = {};
  for (const item of cases) {
    const begin = performance.now();
    const answer = await ask(planMessages(item.text), planSchema);
    seconds += (performance.now() - begin) / 1000;
    const plan = readPlan(answer);
    if (!plan) broken++;
    const rules = readIdea(item.text);
    const model = {
      ...rules,
      style: plan?.style ?? "",
      view: plan?.view ?? "",
      online: plan?.online ?? "none",
      add: new Map((plan?.systems ?? []).map((id) => [id, ""])),
      remove: new Set(),
    };
    wanted[item.set] = (wanted[item.set] ?? 0) + item.want.length;
    for (const [name, reading] of Object.entries({
      rules,
      model,
      both: plan ? both(rules, plan) : rules,
    })) {
      const parts = choose(reading)?.parts ?? [];
      const mark = ((total[item.set] ??= {})[name] ??= score());
      const kind = item.style.includes(reading.style);
      mark.kind += kind;
      mark.view += !item.view || choose(reading)?.view === item.view;
      mark.online += (reading.online !== "none") === item.online;
      mark.want += item.want.filter((id) => parts.includes(id)).length;
      mark.avoid += !item.avoid.some((id) => parts.includes(id));
      mark.extra += reading.add.size;
      if (!kind && name !== "model")
        wrong.push(
          `${name}: ${reading.style || "nothing"} for ${item.text.slice(0, 60)}`,
        );
    }
  }
  console.log(
    file,
    "seconds each",
    (seconds / cases.length).toFixed(2),
    "broken",
    broken,
  );
  for (const [set, names] of Object.entries(total)) {
    console.log(
      set,
      cases.filter((item) => item.set === set).length,
      "ideas,",
      wanted[set],
      "wanted systems",
    );
    console.table(names);
  }
  console.log(wrong.join("\n"));
} finally {
  server.kill();
  rmSync(made, { recursive: true, force: true });
}
