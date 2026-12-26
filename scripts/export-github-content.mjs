import { createHash } from "node:crypto";
import {
  copyFile,
  mkdir,
  readdir,
  readFile,
  writeFile,
} from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

// Usage: node scripts/export-github-content.mjs [folder]
//   --check   fails when the content changed and its version did not
//   --record  remembers the content of the version in feed-version.json
const record = "src/features/settings/feed-version.json";
const [choice] = process.argv.slice(2);
const output = resolve(choice ?? "github-content-export");
// Pictures and videos the app ships with are also published next to the
// feed, and the feed points at those web copies, so apps that don't have a
// file yet (an older version) still show it. Newer apps use their own copy
// first (src/lib/picture.ts).
export const RAW =
  "https://raw.githubusercontent.com/DiamondFoxy/gamedev-content/main/";
const media = new Set();
const pictureUrl =
  /^\/learning\/(?:photo|unity|unreal|art|where|video)\/[\w./-]+$/;
function hosted(value) {
  if (typeof value === "string" && pictureUrl.test(value)) {
    media.add(value);
    return RAW + "public" + value;
  }
  if (Array.isArray(value)) return value.map(hosted);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, hosted(v)]),
    );
  return value;
}
const source = async (path) => JSON.parse(await readFile(path, "utf8"));
const { paths, lessons, glossary } = await source(
  "src/features/learning/device-data.json",
);
const exercises = await source("src/features/lab/device-exercises.json");
const guide = await source("src/features/help/guide.strings.json");
const files = new Map([
  ["content/ui/strings.json", { guide }],
  ["content/glossary.json", glossary],
  [
    "content/settings.json",
    {
      // The same fields as defaultPlans in src/features/pro/plans.ts.
      pricing: {
        planCurrency: "USD",
        studentMonthly: 1.99,
        plusMonthly: 3.99,
        proMonthly: 6.99,
        yearlyDiscount: 20,
      },
    },
  ],
]);
for (const [folder, rows] of [
  ["paths", paths],
  ["lessons", lessons],
  ["codelab", exercises],
]) {
  for (const row of rows) {
    if (!/^[a-z\d-]+$/i.test(row.id)) throw Error("Invalid content ID");
    files.set("content/" + folder + "/" + row.id + ".json", row);
  }
}
// ①–④ structured Tutorials, Chapters and Glossary terms (content/learning/<kind>/<id>.json).
const learning = "content/learning";
for (const kind of await readdir(learning)) {
  if (kind.endsWith(".json")) continue;
  for (const name of await readdir(join(learning, kind))) {
    const row = await source(join(learning, kind, name));
    if (!/^[a-z\d-]+$/i.test(row.id) || name !== row.id + ".json")
      throw Error("Invalid learning content ID: " + name);
    files.set(learning + "/" + kind + "/" + name, row);
  }
}
files.set(learning + "/index.json", await source(join(learning, "index.json")));
const hashes = {};
for (const [path, value] of files) {
  const bytes = JSON.stringify(hosted(value), null, 2) + "\n";
  hashes[path] = createHash("sha256").update(bytes).digest("hex");
  if (choice?.startsWith("--")) continue;
  const file = join(output, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, bytes);
}
const feed = await source(record);
const sha256 = createHash("sha256")
  .update(JSON.stringify(Object.entries(hashes).sort()))
  .digest("hex");
if (choice === "--record") {
  await writeFile(record, JSON.stringify({ ...feed, sha256 }, null, 2) + "\n");
  console.log("Recorded the content of version " + feed.version + ".");
  process.exit();
}
if (feed.sha256 !== sha256) {
  console.error(
    "The lessons, glossary or exercises changed. If content version " +
      feed.version +
      " is already public or in a released app, raise it in " +
      record +
      ". Then run this script with --record.",
  );
  process.exit(1);
}
if (choice === "--check") {
  console.log("Content version " + feed.version + " is up to date.");
  process.exit();
}
await writeFile(
  join(output, "content/manifest.json"),
  JSON.stringify({ version: feed.version, sha256: hashes }, null, 2) + "\n",
);
// Copy every picture and video the feed points at.
for (const url of media) {
  const target = join(output, "public", url);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(join("public", url), target);
}
console.log(
  "Exported " +
    files.size +
    " public content files and " +
    media.size +
    " pictures and videos to " +
    output,
);
