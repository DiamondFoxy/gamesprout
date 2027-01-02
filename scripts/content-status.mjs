// Counts what really exists, for COURSE_STATUS.md and VIDEO_STATUS.md.
// node scripts/content-status.mjs [--check] [--decode]
// --decode decodes all videos again, also those that have not changed.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  globSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { promisify } from "node:util";
import { format } from "prettier";
import { planProblems, readCourse } from "../src/features/learning/course.ts";

const json = (file) => JSON.parse(readFileSync(file, "utf8"));
/** What the owner wants, and the courses that count for it now. */
const plan = [
  [
    "Game development fundamentals",
    8,
    [
      "Game Design Basics",
      "Level Design 101",
      "Puzzle Game Design",
      "Boss Battle Design",
    ],
  ],
  [
    "Programming",
    16,
    [
      "C# for Game Developers",
      "Roguelike Dungeons",
      "Inventory & Crafting",
      "Mobile Game Development",
      "Enemy AI & Behavior Trees",
      "Build Your Own Engine",
    ],
  ],
  ["Unity", 9, ["Unity 2D Starter Path", "Unity 3D Third-Person Game"]],
  ["Unreal Engine", 9, ["Unreal Engine 5 Blueprints"]],
  [
    "Godot",
    10,
    [
      "Godot 4 Fundamentals",
      "GDScript for Beginners",
      "3D Adventure in Godot",
      "Tower Defense in Godot",
      "Snake Game in Godot",
      "Factory Game in Godot",
      "Cooking Game in Godot",
      "Gravity Game in Godot",
      "Falling Sand in Godot",
      "Typing Game in Godot",
      "Pinball in Godot",
      "Idle Game in Godot",
      "Stealth Game in Godot",
      "Survivor Game in Godot",
      "2D Platformer in Godot",
      "Village Builder in Godot",
      "Turn-Based Tactics in Godot",
      "Match Three in Godot",
      "Fishing Game in Godot",
      "Point-and-Click Adventure in Godot",
      "Endless Runner in Godot",
      "Rhythm Game in Godot",
      "Dialogue and Quests in Godot",
      "Farming Game in Godot",
      "Card Game in Godot",
      "Racing Game in Godot",
    ],
  ],
  ["Roblox Studio", 10, ["Roblox Studio Starter", "Luau for Beginners"]],
  ["GameMaker", 8, ["GameMaker Starter"]],
  ["Clickteam Fusion 2.5", 8, ["Clickteam Fusion Starter"]],
  [
    "Blender and character modeling",
    10,
    ["Blender for Games", "Character Modeling in Blender"],
  ],
  [
    "Cascadeur and animation",
    8,
    ["2D Game Art & Animation", "Animation in Blender and Godot"],
  ],
  ["Physics and game mechanics", 8, ["Hitboxes in Godot", "Physics in Godot"]],
  [
    "Lighting, graphics and shaders",
    8,
    [
      "Shaders & VFX",
      "Intro to Pixel Art",
      "Tilemaps & World Building",
      "2D Lighting in Godot",
      "3D Lighting in Godot",
    ],
  ],
  ["Cutscenes and cinematics", 8, ["Cutscenes in Godot"]],
  [
    "SFX and game audio",
    5,
    ["Game Audio Basics", "Sound in Godot", "Sound Effects in Audacity"],
  ],
  [
    "Optimization and large maps",
    8,
    [
      "Optimization & Performance",
      "Optimization in Godot",
      "Large Worlds in Godot",
      "Model and Texture Optimization",
    ],
  ],
  [
    "Multiplayer development",
    5,
    ["Multiplayer Basics", "Multiplayer in Godot"],
  ],
  ["Planning and game architecture", 5, ["UI/UX for Games", "Plan Your Game"]],
  [
    "Publishing and marketing",
    4,
    [
      "Publishing & Monetization",
      "Your First Game Jam",
      "Building a Game Dev Portfolio",
    ],
  ],
  ["Subtitles and accessibility", 3, ["Subtitles in Godot"]],
  ["Visual Studio Code", 2, ["Visual Studio Code for Games"]],
];
const courses = readFileSync("content/paths.txt", "utf8")
  .split(/\r?\n/)
  .filter(Boolean)
  .map((line) => {
    const [title, , , lessons] = line.split("|");
    return { title, lessons: lessons.split(/;(?=[^;:]+:)/).length };
  });
const known = plan.flatMap(([, , titles]) => titles);
for (const { title } of courses)
  if (!known.includes(title)) throw Error("Give a category to: " + title);
for (const title of known)
  if (!courses.some((course) => course.title === title))
    throw Error("Not a course: " + title);

/** The video of a task is public/learning/tasks/<task id>.mp4, with subtitles. */
const tasks = json("content/learning/index.json").filter(
  ({ kind }) => kind !== "glossary",
);
const languages = ["en", "ar"];
const run = promisify(execFile);
const seconds = async (file) => {
  try {
    // Decodes the whole file, so a broken one is found.
    await run("ffmpeg", [
      "-v",
      "error",
      "-xerror",
      "-i",
      file,
      "-f",
      "null",
      "-",
    ]);
    const { stdout } = await run("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "csv=p=0",
      file,
    ]);
    return Number(stdout);
  } catch {
    return 0;
  }
};
/** Six files are decoded at a time, which leaves room for other work. */
const lengths = new Map();
/** Lengths of videos that were decoded without a fault, by the SHA-256 of the file. */
const memory = "node_modules/.cache/checked-videos.json";
const decoded =
  existsSync(memory) && !process.argv.includes("--decode") ? json(memory) : {};
const queue = tasks
  .map(({ id }) => `public/learning/tasks/${id}.mp4`)
  .filter((file) => existsSync(file));
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let file; (file = queue.pop());) {
      const sum = createHash("sha256").update(readFileSync(file)).digest("hex");
      const length = decoded[sum] ?? (await seconds(file));
      if (length) decoded[sum] = length;
      lengths.set(file, length);
    }
  }),
);
mkdirSync("node_modules/.cache", { recursive: true });
writeFileSync(memory, JSON.stringify(decoded));
const videos = tasks.map(({ id, title }) => {
  const file = `public/learning/tasks/${id}.mp4`;
  return {
    id,
    title,
    found: lengths.has(file),
    length: lengths.get(file) ?? 0,
    subtitles: languages.filter((l) =>
      existsSync(file.replace("mp4", l + ".vtt")),
    ),
  };
});
const done = videos.filter(
  ({ length, subtitles }) =>
    length > 0 && subtitles.length === languages.length,
);
const glossary = globSync("content/learning/glossary/*.json").length;
const pictures = globSync("public/learning/photo/**/*.{jpg,png,webp}").length;
const extras = globSync("public/{tours,learning/video}/*.mp4").length;
const lessons = courses.reduce((sum, course) => sum + course.lessons, 0);
const chapters = tasks.filter(({ kind }) => kind === "chapter").length;

/**
 * Why a course is not complete by section 3 of the brief. It needs its plan, and each
 * task needs a checked video, pictures, steps, mistakes and questions.
 */
const checked = new Set(done.map(({ id }) => id));
const missing = (path) => {
  const file = `content/courses/${path.id}.txt`;
  if (!existsSync(file)) return ["introduction, chapters, final test, project"];
  const plan = readCourse(path.id, readFileSync(file, "utf8"));
  const problems = planProblems(plan, path.lessons.length);
  for (const [index, lesson] of path.lessons.entries())
    for (const step of [1, 2]) {
      const task = json(
        `content/learning/tutorials/${lesson.id}-s${step}.json`,
      );
      const name = `${index + 1}-s${step}`;
      if (!checked.has(task.id)) problems.push(`${name}: video`);
      if (!task.what.image.startsWith("/learning/"))
        problems.push(`${name}: picture`);
      if (task.questions.length < 3) problems.push(`${name}: questions`);
      for (const how of Object.values(task.how)) {
        if (how.steps.length < 3) problems.push(`${name}: steps`);
        if (!how.mistakes.length) problems.push(`${name}: mistakes`);
      }
    }
  for (const chapter of plan.chapters)
    if (
      !path.lessons
        .slice(chapter.from - 1, chapter.to)
        .some(({ id }) => existsSync(`public/learning/files/${id}-s1.zip`))
    )
      problems.push(`${chapter.title}: files`);
  if (!existsSync(`public/learning/files/${plan.project.start}.zip`))
    problems.push("files of the project");
  return problems;
};
const states = json("src/features/learning/device-data.json").paths.map(
  (path) => ({ title: path.title, problems: missing(path) }),
);
const complete = states.filter(({ problems }) => !problems.length);
for (const { title, problems } of states)
  if (
    problems.length &&
    existsSync("content/courses") &&
    problems[0] !== "introduction, chapters, final test, project"
  )
    console.log(`Not complete: ${title}: ${problems.slice(0, 5).join("; ")}`);
const table = (rows) => rows.map((row) => `| ${row.join(" | ")} |`).join("\n");

const isComplete = new Set(complete.map(({ title }) => title));
const course = `# Course status

Made by \`node scripts/content-status.mjs\`. Do not edit by hand.

A course is **complete** when it has all parts of section 3 of the brief: an introduction, goals, requirements, chapters with an explanation, a diagram, a summary and an assignment, a checked video with subtitles for every task, steps with pictures, common mistakes, questions, files to download, a final test and a final project. The script checks each part.

${table([
  ["What", "Now", "Goal"],
  ["---", "---", "---"],
  ["**Complete courses**", complete.length, "100 to 150"],
  ["All courses that can be learned", courses.length, ""],
  ["Lessons in the courses", lessons, ""],
  ["Chapter sections", chapters, ""],
  [
    "Tasks (guided tutorials and chapter sections)",
    tasks.length,
    "about 1,200",
  ],
  ["Task videos", done.length, "one for each task"],
  ["Glossary terms", glossary, "500"],
  ["Engine and software pictures", pictures, ""],
])}

## By category

${table([
  ["Category", "Complete", "All", "Goal", "Courses"],
  ["---", "---", "---", "---", "---"],
  ...plan.map(([name, goal, titles]) => [
    name,
    titles.filter((title) => isComplete.has(title)).length,
    titles.length,
    goal,
    titles
      .map((title) => (isComplete.has(title) ? `**${title}**` : title))
      .join(", ") || "none",
  ]),
  [
    "**Total**",
    complete.length,
    courses.length,
    plan.reduce((sum, [, goal]) => sum + goal, 0),
    "",
  ],
])}
`;
const video = `# Video status

Made by \`node scripts/content-status.mjs\`. Do not edit by hand.

A task video counts only when \`public/learning/tasks/<task id>.mp4\` exists, plays to its end and has English and Arabic subtitles.

${table([
  ["What", "Count"],
  ["---", "---"],
  ["Tasks", tasks.length],
  ["Recorded task videos", videos.filter(({ found }) => found).length],
  ["Checked task videos", done.length],
  ["Tasks without a video", tasks.length - done.length],
  ["Other videos (labs, assistant, two engine clips)", extras],
])}

## Checked

${done.map(({ id, title, length }) => `- \`${id}\`: ${title} (${Math.round(length)} s)`).join("\n") || "None yet."}

## Recorded, but not complete

${
  videos
    .filter((item) => item.found && !done.includes(item))
    .map(
      ({ id, length }) =>
        `- \`${id}\`: ${length ? "subtitles are missing" : "does not play"}`,
    )
    .join("\n") || "None."
}
`;
const files = { "COURSE_STATUS.md": course, "VIDEO_STATUS.md": video };
for (const [name, text] of Object.entries(files)) {
  const next = await format(text, { parser: "markdown" });
  if (process.argv.includes("--check")) {
    const now = existsSync(name)
      ? readFileSync(name, "utf8").replaceAll("\r\n", "\n")
      : "";
    if (now !== next)
      throw Error(name + " is old. Run node scripts/content-status.mjs");
  } else writeFileSync(name, next);
}
console.log(
  `${courses.length} courses, ${complete.length} complete, ${tasks.length} tasks, ${done.length} task videos, ${glossary} terms.`,
);
