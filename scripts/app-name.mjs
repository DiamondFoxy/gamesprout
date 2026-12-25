// The app name is `productName` in package.json. The app, the web page and the
// scripts read it there. Installers, Rust and the engine plugins cannot, so
// this keeps their copies the same.
// Run: node scripts/app-name.mjs --check
//      node scripts/app-name.mjs "New Name"   (then review the diff and build)
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

/** Files with their own copy of the name. */
const copies = [
  /^src-tauri\/tauri(\.\w+)?\.conf\.json$/,
  /^src-tauri\/src\/.+\.rs$/,
  /^engine-assets\//,
  /^public\/learning\/where\/visual-.+\.svg$/,
  /^tests\/.+\.json$/,
  /^e2e\//,
  /^\.github\/workflows\/(android-debian-release|ubuntu-deb-smoke)\.yml$/,
];
/** Files that must read the name and not repeat it. */
const readers = [/^src\//, /^index\.html$/, /^vite\.config\.ts$/];

const pack = readFileSync("package.json", "utf8");
const current = JSON.parse(pack).productName;
const list = (folder, recursive = true) =>
  readdirSync(folder, { recursive, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) =>
      (entry.parentPath + "/" + entry.name)
        .replaceAll("\\", "/")
        .replace(/^\.\//, ""),
    );
const files = [
  ...["src", "src-tauri/src", "engine-assets", "public/learning/where"],
  ...["tests", "e2e", ".github/workflows"],
]
  .flatMap((folder) => list(folder))
  .concat(list("src-tauri", false), list(".", false));
const having = (patterns) =>
  files.filter(
    (file) =>
      patterns.some((pattern) => pattern.test(file)) &&
      readFileSync(file, "utf8").includes(current),
  );

const next = process.argv[2];
if (!next || next === "--check") {
  const problems = having(readers).map(
    (file) => `${file} repeats the app name. Use {app} in texts.`,
  );
  // One file of each kind, so a copy that kept an old name is noticed.
  for (const file of [
    "src-tauri/tauri.conf.json",
    "src-tauri/tauri.linux.conf.json",
    "src-tauri/tauri.windows.conf.json",
    "src-tauri/src/oauth_loopback.rs",
    "src-tauri/src/auth_callback.rs",
    "src-tauri/src/engines/bridge.rs",
    "engine-assets/unity-helper/GameDevLearningHelper/Editor/LearningWindow.cs",
    "engine-assets/unreal-helper/GameDevLearningHelper/GameDevLearningHelper.uplugin",
    "engine-assets/unreal-helper/GameDevLearningHelper/Source/GameDevLearningHelper/Private/GameDevLearningHelper.cpp",
    "engine-assets/godot-helper/GameDevLearningHelper/plugin.cfg",
    "public/learning/where/visual-create.svg",
  ])
    if (!readFileSync(file, "utf8").includes(current))
      problems.push(`${file} does not have the app name "${current}".`);
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  console.log(`The app name "${current}" is the same everywhere.`);
} else {
  // Letters, digits and plain signs only: the name goes into code as it is.
  if (!/^[\p{L}\p{N}][\p{L}\p{N} .-]{0,39}$/u.test(next))
    throw Error("Use 1 to 40 letters, digits, spaces, dots or hyphens.");
  const changed = having(copies);
  for (const file of changed)
    writeFileSync(file, readFileSync(file, "utf8").replaceAll(current, next));
  writeFileSync(
    "package.json",
    pack.replace(
      `"productName": ${JSON.stringify(current)}`,
      () => `"productName": ${JSON.stringify(next)}`,
    ),
  );
  console.log(`Changed "${current}" to "${next}" in ${changed.length + 1} files.
Still to do by hand before a release:
- src-tauri/windows/hooks.nsh: also move installs that are called "${current}".
  Without this, an update installs a second copy.
- .github/workflows/windows-update-smoke.yml: check that move.
- Documents, release notes, pictures and the logo.
Do not change com.gamedev.learning, gamedevlearning://, game-dev-learning or
GameDevLearningHelper. Saved progress and installed plugins depend on them.`);
}
