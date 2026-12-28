import { makeExercises, makeQuestions } from "./seed-checks.mjs";
import { readFileSync, mkdirSync } from "node:fs";
import { writeFileSync } from "./write.mjs";
import { glossaryTerms } from "./glossary.mjs";
import { coursePhotos } from "./learning-content/engine-photos.mjs";
import { termPictures } from "./learning-content/term-pictures.mjs";
import { tutorials } from "./learning-content/tutorials.mjs";
const read = (name) =>
  readFileSync(new URL("../content/" + name, import.meta.url), "utf8")
    .trim()
    .split(/\r?\n/);
// Covers, step pictures and glossary pictures were added after seeding. Keep them by id.
const saved = JSON.parse(
  readFileSync(
    new URL("../src/features/learning/device-data.json", import.meta.url),
    "utf8",
  ),
);
const pictures = new Map([
  ...saved.paths.map((path) => ["path:" + path.id, path.cover]),
  ...saved.lessons.flatMap((lesson) =>
    lesson.steps.map((step, index) => [
      "step:" + lesson.id + ":" + index,
      step.image,
    ]),
  ),
  ...saved.glossary.map((term) => ["term:" + term.id, term.image]),
]);
const slug = (title) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
/** Free courses that are not for the first day, because they build on scripts. */
const needsScripting = new Set(["multiplayer-in-godot"]);
const paths = read("paths.txt").map((line, position) => {
  const [title, category, description, exercises, unlock] = line.split("|");
  const id = slug(title);
  const count = exercises.split(";").length;
  // "gems" courses are unlocked only with reward gems, on every plan.
  // "free" keeps a longer course open to everyone.
  const reward = unlock === "gems";
  const pro = !reward && unlock !== "free" && count >= 4;
  const lessons = exercises.split(";").map((exercise, index) => {
    const [title, text] = exercise.split(":");
    const code =
      title === "Variables and state"
        ? "int score = 0;\nbool roundEnded = false;\nscore += 10;"
        : "";
    // A lesson with two tasks of its own names them. The others test the first.
    const written = tutorials[id + "-" + (index + 1)];
    const other = written?.second;
    return {
      id: id + "-" + (index + 1),
      path_id: id,
      title,
      position: index,
      duration: 12 + index * 3,
      pro,
      steps: [
        {
          title: other ? written.task : "Try it",
          text,
          image: pictures.get("step:" + id + "-" + (index + 1) + ":0") ?? "",
          code,
          language: code ? "csharp" : "plaintext",
        },
        {
          title: other ? other.task : "Review your result",
          text:
            other?.goal ??
            "Run the exercise for " +
              title.toLowerCase() +
              " twice. Record what you expect, compare it with what happens, and change one thing based on your observations.",
          image: pictures.get("step:" + id + "-" + (index + 1) + ":1") ?? "",
          code: "",
          language: "plaintext",
        },
      ],
      quiz: {
        question: "How can you verify your result in “" + title + "”?",
        choices: [
          "Assume the first result is correct",
          "Compare what happens with an expectation",
          "Add unrelated features first",
        ],
        answer: 1,
      },
      video: "",
    };
  });
  return {
    id,
    title,
    category,
    description,
    pro,
    position,
    difficulty:
      pro || reward || needsScripting.has(id) ? "Intermediate" : "Beginner",
    cover: pictures.get("path:" + id) || coursePhotos[id] || "",
    ...(reward ? { reward: true } : {}),
    lessons,
  };
});
const glossary = glossaryTerms
  .map(({ id, term, definition, category }) => ({
    ...{ id, term, definition, category },
    image: termPictures[id] ?? pictures.get("term:" + id) ?? "",
  }))
  .sort((a, b) => a.term.localeCompare(b.term));
const summaries = paths.map(({ lessons, ...path }) => ({
  ...path,
  lessons: lessons.map(({ id, path_id, title, position, duration, pro }) => ({
    id,
    path_id,
    title,
    position,
    duration,
    pro,
  })),
}));
const lessons = paths.flatMap((path) => path.lessons);
const exercises = makeExercises();
const questions = makeQuestions(paths, exercises);
const quote = (value) => "'" + String(value).replaceAll("'", "''") + "'";
// Built-in pictures ship with the app, so the database rows leave them empty.
const noPictures = (row) => ({
  ...row,
  ...("cover" in row ? { cover: "" } : {}),
  ...("image" in row ? { image: "" } : {}),
  ...("steps" in row
    ? { steps: row.steps.map((step) => ({ ...step, image: "" })) }
    : {}),
});
const sql = (table, rows) =>
  rows
    .map(noPictures)
    .map((row) => {
      const cols = Object.keys(row);
      const values = Object.entries(row).map(([key, v]) =>
        v === null
          ? "null"
          : typeof v === "object" ||
              (table === "knowledge_questions" && key === "answer")
            ? quote(JSON.stringify(v)) + "::jsonb"
            : typeof v === "string"
              ? quote(v)
              : String(v),
      );
      return (
        "insert into public." +
        table +
        " (" +
        cols.join(",") +
        ") values (" +
        values.join(",") +
        ") on conflict (id) do nothing;"
      );
    })
    .join("\n");
mkdirSync(new URL("../src/features/learning", import.meta.url), {
  recursive: true,
});
mkdirSync(new URL("../supabase", import.meta.url), { recursive: true });
writeFileSync(
  new URL("../src/features/learning/guest-data.json", import.meta.url),
  JSON.stringify(
    { paths: summaries, lessons: lessons.filter((l) => !l.pro), glossary },
    null,
    2,
  ) + "\n",
);
writeFileSync(
  new URL("../supabase/seed.sql", import.meta.url),
  sql(
    "paths",
    paths.map((path) =>
      Object.fromEntries(
        Object.entries(path).filter(
          ([key]) => key !== "lessons" && key !== "reward",
        ),
      ),
    ),
  ) +
    "\n" +
    sql("lessons", lessons) +
    "\n" +
    sql("glossary", glossary) +
    "\n" +
    sql("lab_exercises", exercises) +
    "\n" +
    sql("knowledge_questions", questions) +
    "\n",
);

mkdirSync(new URL("../src/features/knowledge", import.meta.url), {
  recursive: true,
});
mkdirSync(new URL("../src/features/lab", import.meta.url), { recursive: true });
const freeLessons = new Set(
  lessons.filter((lesson) => !lesson.pro).map((lesson) => lesson.id),
);
const freeTracks = new Set(
  exercises.filter((exercise) => !exercise.pro).map((exercise) => exercise.id),
);
writeFileSync(
  new URL("../src/features/knowledge/guest-questions.json", import.meta.url),
  JSON.stringify(
    questions.filter(
      (question) =>
        freeLessons.has(question.lesson_id) || freeTracks.has(question.lab_id),
    ),
    null,
    2,
  ) + "\n",
);
writeFileSync(
  new URL("../src/features/lab/guest-exercises.json", import.meta.url),
  JSON.stringify(
    exercises.map((exercise) =>
      exercise.pro
        ? (({ id, track, language, title, instructions, position, pro }) => ({
            id,
            track,
            language,
            title,
            instructions,
            position,
            pro,
          }))(exercise)
        : exercise,
    ),
    null,
    2,
  ) + "\n",
);

writeFileSync(
  new URL("../src/features/learning/device-data.json", import.meta.url),
  JSON.stringify({ paths: summaries, lessons, glossary }, null, 2) + "\n",
);
writeFileSync(
  new URL("../src/features/knowledge/device-questions.json", import.meta.url),
  JSON.stringify(questions, null, 2) + "\n",
);
writeFileSync(
  new URL("../src/features/lab/device-exercises.json", import.meta.url),
  JSON.stringify(exercises, null, 2) + "\n",
);
