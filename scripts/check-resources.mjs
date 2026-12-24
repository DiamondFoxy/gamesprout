/**
 * Checks content/resources.json. `--links` also opens every link, which needs
 * the internet. Some sites refuse automated visits; open those by hand.
 */
import { readFileSync } from "node:fs";

const list = JSON.parse(
  readFileSync(new URL("../content/resources.json", import.meta.url), "utf8"),
);
const allowed = {
  family: ["cc0", "by", "open", "custom", "varies"],
  credit: ["no", "yes", "notice", "varies"],
  commercial: ["yes", "no", "varies"],
};
const types = [
  "2d",
  "3d",
  "textures",
  "icons",
  "fonts",
  "sound",
  "music",
  "tools",
  "engines",
];
const problems = [];
const old = [];
const seen = new Set();
const today = new Date();
for (const item of list) {
  const fail = (text) => problems.push(`${item.id ?? item.name}: ${text}`);
  if (!/^[a-z0-9-]+$/.test(item.id ?? "")) fail("needs a simple id");
  if (seen.has(item.id)) fail("id is used twice");
  seen.add(item.id);
  for (const key of ["name", "about", "licence"])
    if (!item[key]?.trim()) fail("needs " + key);
  for (const key of ["url", "licenceUrl"])
    if (!/^https:\/\/\S+$/.test(item[key] ?? "")) fail("needs an https " + key);
  for (const [key, values] of Object.entries(allowed))
    if (!values.includes(item[key])) fail(`unknown ${key}: ${item[key]}`);
  if (!item.types?.length || item.types.some((type) => !types.includes(type)))
    fail("unknown or missing type");
  if (item.family === "varies" && !item.note)
    fail("needs a note, because its licences vary");
  const checked = new Date(item.checked + "T00:00:00Z");
  if (!/^\d{4}-\d\d-\d\d$/.test(item.checked) || !(checked <= today))
    fail("needs the date it was checked");
  else if (today - checked > 180 * 864e5) old.push(item.name);
}
if (old.length)
  console.log("Check these licences again (over 180 days):", old.join(", "));

if (process.argv.includes("--links")) {
  const queue = [
    ...new Set(list.flatMap((item) => [item.url, item.licenceUrl])),
  ];
  const visit = async () => {
    for (let url = queue.shift(); url; url = queue.shift()) {
      const status = await fetch(url, {
        headers: { "user-agent": "Mozilla/5.0" },
        signal: AbortSignal.timeout(20000),
      }).then(
        async (response) => {
          await response.body?.cancel();
          return response.status;
        },
        (error) => String(error.cause?.code ?? error.name),
      );
      if ([403, 406, 429].includes(status))
        console.log("Open by hand:", status, url);
      else if (status !== 200) problems.push(`${url}: ${status}`);
    }
  };
  await Promise.all(Array.from({ length: 6 }, visit));
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Free resources: ${list.length} entries are complete.`);
