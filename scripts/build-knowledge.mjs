/**
 * Packs the lessons, chapters, glossary and error guide into one offline
 * search file for the AI assistant. `--check` fails when the file is stale.
 */
import { glossaryTerms } from "./glossary.mjs";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, root), "utf8"));
const engines = {
  visual: "",
  unity: "6 LTS",
  unreal: "5.4+",
  godot: "4.3+",
  roblox: "",
  gamemaker: "LTS 2026",
  clickteam: "2.5",
  blender: "5.3",
  custom: "",
  vscode: "1.148",
  audacity: "3.7",
  planner: "",
};
const route = (item) => {
  if (item.kind === "glossary") return "/glossary/" + item.id;
  const [, parent, step] = /^(.*)-s?(\d+)$/.exec(item.id);
  return item.kind === "chapter"
    ? `/chapters/${parent}/${step}`
    : `/lesson/${parent}?step=${step}`;
};
const also = new Map(
  glossaryTerms
    .filter((term) => term.also.length)
    .map((term) => [term.id, term.also.join(" ")]),
);
const chunks = [];
for (const folder of ["glossary", "tutorials", "chapters"])
  for (const file of readdirSync(
    new URL("content/learning/" + folder, root),
  ).sort()) {
    const item = read(`content/learning/${folder}/${file}`);
    const to = route(item);
    chunks.push({
      id: item.id,
      title: item.title,
      kind: item.kind,
      engine: "",
      version: "",
      to,
      text: [
        item.what.goal,
        item.detail,
        item.example && "Example: " + item.example,
        item.what.why,
        item.what.result,
      ]
        .filter(Boolean)
        .join(" "),
      ...(also.has(item.id) ? { words: also.get(item.id) } : {}),
    });
    for (const [engine, version] of Object.entries(engines)) {
      const where = item.where[engine];
      const how = item.how[engine];
      if (!where || !how) continue;
      const text = [
        where.available
          ? `In ${engine} this is ${where.name}, found at ${where.breadcrumb.map((trail) => trail.join(" > ")).join(", then ")}.`
          : "",
        where.notes,
        ...how.steps.map((step, index) => `${index + 1}. ${step.action}`),
        how.code?.text
          ? "```" + how.code.lang + "\n" + how.code.text + "\n```"
          : "",
        how.check ? "Check: " + how.check : "",
        ...how.mistakes.map((m) => `Problem: ${m.problem} Fix: ${m.fix}`),
      ]
        .filter(Boolean)
        .join("\n");
      chunks.push({
        id: item.id + ":" + engine,
        title: item.title,
        kind: item.kind,
        engine,
        version,
        to,
        text,
        ...(where.docs ? { docs: where.docs } : {}),
      });
    }
  }
for (const error of read("content/ai/errors.json"))
  chunks.push({
    id: "error:" + error.id,
    title: error.title,
    kind: "error",
    engine: error.engine,
    version: "",
    to: "/assistant?tab=fix",
    text: `${error.cause} Fix: ${error.fix} Simpler option: ${error.simpler}`,
  });
for (const guide of read("content/ai/guides.json"))
  chunks.push({
    id: "guide:" + guide.id,
    title: guide.title,
    kind: "guide",
    engine: guide.engine,
    version: engines[guide.engine] ?? "",
    to: guide.to ?? "",
    text: guide.text,
    words: guide.words,
    ...(guide.docs ? { docs: guide.docs } : {}),
  });
const output = new URL("content/ai/knowledge.json", root);
const next = "[\n" + chunks.map((c) => JSON.stringify(c)).join(",\n") + "\n]\n";
if (process.argv.includes("--check")) {
  if (readFileSync(output, "utf8").replaceAll("\r\n", "\n") !== next) {
    console.error("content/ai/knowledge.json is stale. Run pnpm ai:knowledge.");
    process.exit(1);
  }
  console.log(`Knowledge pack is current (${chunks.length} entries).`);
} else {
  writeFileSync(output, next);
  console.log(`Wrote ${chunks.length} knowledge entries.`);
}
