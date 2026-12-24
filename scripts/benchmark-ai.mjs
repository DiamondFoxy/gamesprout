/**
 * Measures the local models with the app's own prompts and search.
 * Usage: node scripts/benchmark-ai.mjs <ai folder> <model file> <context> <cpu|device id>
 * Prints one JSON object. Answers are graded by required words, so read the
 * saved answers too before trusting a score.
 */
import { spawn, execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { agentById } from "../src/features/ai/agents.ts";
import { createSearch } from "../src/features/ai/knowledge.ts";
import { buildMessages } from "../src/features/ai/prompt.ts";

const [folder, file, contextText, device] = process.argv.slice(2);
const context = Number(contextText);
const cpu = device === "cpu";
const json = (path) =>
  JSON.parse(readFileSync(new URL("../" + path, import.meta.url), "utf8"));
const search = createSearch(json("content/ai/knowledge.json"));
const port = 18000 + Math.floor(Math.random() * 2000);
const started = performance.now();
const server = spawn(
  join(folder, "runtime", "llama-server.exe"),
  [
    "--host",
    "127.0.0.1",
    "--port",
    String(port),
    "--ctx-size",
    String(context),
    "--threads",
    "4",
    "--parallel",
    "1",
    "--cache-ram",
    "0",
    "--no-ui",
    "--reasoning",
    "off",
    "--model",
    join(folder, "models", file),
    "--device",
    cpu ? "none" : device,
    "--gpu-layers",
    cpu ? "0" : "all",
  ],
  { stdio: "ignore", env: { ...process.env, LLAMA_API_KEY: "bench" } },
);
const base = `http://127.0.0.1:${port}`;
for (let i = 0; ; i++) {
  const ok = await fetch(base + "/health")
    .then((r) => r.ok)
    .catch(() => false);
  if (ok) break;
  if (i > 400 || server.exitCode !== null)
    throw new Error("Server did not start");
  await new Promise((r) => setTimeout(r, 100));
}
const loadSeconds = (performance.now() - started) / 1000;
async function complete(messages, max_tokens) {
  const begin = performance.now();
  const response = await fetch(base + "/v1/chat/completions", {
    method: "POST",
    headers: {
      authorization: "Bearer bench",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      messages,
      max_tokens,
      temperature: 0.3,
      top_p: 0.9,
      repeat_penalty: 1.05,
      seed: 1,
    }),
  });
  if (!response.ok) throw new Error(await response.text());
  const data = await response.json();
  return {
    text: data.choices[0].message.content,
    seconds: (performance.now() - begin) / 1000,
    timings: data.timings,
  };
}
// Each word group must appear once: [any of these], [any of these] …
const questions = [
  [
    "What does a collider do in my game?",
    "tutor",
    "unity",
    [["collision", "touch", "overlap", "solid", "pass through"]],
  ],
  [
    "Write a script that moves my player left and right.",
    "programming",
    "unity",
    [
      ["Rigidbody2D", "transform", "linearVelocity"],
      ["Input", "GetAxis", "InputAction", "Keyboard"],
    ],
  ],
  [
    "Why should movement use delta time?",
    "physics",
    "godot",
    [["delta"], ["frame"]],
  ],
  [
    "I get NullReferenceException at Player.cs:12. What now?",
    "debugging",
    "unity",
    [
      ["null", "not assigned", "not set"],
      ["12", "line"],
    ],
  ],
  ["What is client prediction?", "multiplayer", "", [["client"], ["server"]]],
  [
    "What does a normal map do?",
    "materials",
    "",
    [["surface", "light", "detail", "bump"]],
  ],
  [
    "How do I export a model from Blender for my engine?",
    "blender",
    "godot",
    [["File"], ["Export"], ["glTF", "GLB", "FBX"]],
  ],
  [
    "Write a GDScript that moves a CharacterBody2D.",
    "programming",
    "godot",
    [["extends CharacterBody2D"], ["move_and_slide()"], ["velocity"]],
  ],
];
// Not covered by the guides, so these show what the model knows by itself.
const uncovered = [
  [
    "What is a quaternion used for in games?",
    "3d",
    "",
    [["rotation"], ["gimbal"]],
  ],
  [
    "How do coroutines work in Unity?",
    "programming",
    "unity",
    [["IEnumerator"], ["yield"], ["StartCoroutine"]],
  ],
  [
    "What is an autoload in Godot?",
    "programming",
    "godot",
    [["singleton", "global", "every scene", "any scene"]],
  ],
  [
    "What does vertical sync do in a game?",
    "performance",
    "",
    [["tear"], ["monitor", "display", "screen"]],
  ],
];
const answers = [];
for (const [question, agent, engine, wanted] of cpu
  ? questions.slice(0, 3)
  : [...questions, ...uncovered]) {
  const hits = search(
    question,
    engine,
    3,
    question.includes("NullReferenceException") ? ["error:unity-nullref"] : [],
  );
  const reply = Math.min(350, Math.floor(context / 3));
  const messages = buildMessages({
    shown: ["guide", "error"].includes(hits[0]?.chunk.kind),
    agent: agentById(agent),
    engine,
    level: "Beginner",
    language: "English",
    hits,
    history: [],
    question,
    context,
    reply,
  });
  const { text, seconds, timings } = await complete(messages, reply);
  answers.push({
    covered: hits.length > 0,
    question,
    sources: hits.map((h) => h.chunk.id),
    seconds: +seconds.toFixed(1),
    promptTokens: timings.prompt_n,
    firstTokenSeconds: +(timings.prompt_ms / 1000).toFixed(2),
    tokensPerSecond: +timings.predicted_per_second.toFixed(1),
    pass: wanted.every((group) =>
      group.some((word) => text.toLowerCase().includes(word.toLowerCase())),
    ),
    text,
  });
}
const memory = execFileSync(
  "powershell",
  [
    "-NoProfile",
    "-Command",
    `$p=Get-Process -Id ${server.pid}; "$($p.PeakWorkingSet64) $($p.PrivateMemorySize64) $($p.TotalProcessorTime.TotalSeconds)"`,
  ],
  { encoding: "utf8" },
)
  .trim()
  .split(" ")
  .map(Number);
let vram = null;
if (!cpu)
  try {
    vram = Number(
      execFileSync(
        "nvidia-smi",
        ["--query-gpu=memory.used", "--format=csv,noheader,nounits"],
        { encoding: "utf8" },
      ).trim(),
    );
  } catch {
    /* no NVIDIA card */
  }
server.kill();
console.log(
  JSON.stringify(
    {
      file,
      context,
      device,
      loadSeconds: +loadSeconds.toFixed(1),
      peakRamMB: Math.round(memory[0] / 1e6),
      privateRamMB: Math.round(memory[1] / 1e6),
      cpuSeconds: Math.round(memory[2]),
      totalVramInUseMB: vram,
      passed: answers.filter((a) => a.pass).length + "/" + answers.length,
      answers,
    },
    null,
    1,
  ),
);
process.exit(0);
