// Builds content/learning/<kind>/<id>.json from the authoring modules.
// Run: node scripts/learning-content/build.mjs
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { writeFileSync } from "../write.mjs";
import { join } from "node:path";
import {
  engines,
  enginesOf,
  engineShort,
  engineTitle,
  how,
  locationQuestion,
  orderQuestion,
  play,
  question,
  trail,
  where,
  arrange,
  hashOf,
} from "./common.mjs";
import { tutorials } from "./tutorials.mjs";
import { chapters } from "./chapters.mjs";
import { glossary } from "./glossary.mjs";
import { withMedia, withWhereMaps } from "./media.mjs";
import { coursePhotos } from "./engine-photos.mjs";
import { glossaryTerms } from "../glossary.mjs";
import { termPictures } from "./term-pictures.mjs";
import {
  courses,
  chapterRewards,
} from "../../src/features/chapters/catalog.ts";

const root = "content/learning";
// For terms that no course uses by name: the courses about the topic.
const topicCourses = {
  Programming: ["c-for-game-developers", "gdscript-for-beginners"],
  "Game engines": ["unity-2d-starter-path", "godot-4-fundamentals"],
  Mathematics: ["c-for-game-developers", "build-your-own-engine"],
  Physics: [
    "physics-in-godot",
    "hitboxes-in-godot",
    "unity-3d-third-person-game",
  ],
  Animation: ["animation-in-blender-and-godot", "2d-game-art-animation"],
  Modeling: ["character-modeling-in-blender", "blender-for-games"],
  Textures: ["model-and-texture-optimization", "shaders-vfx"],
  Lighting: ["3d-lighting-in-godot", "2d-lighting-in-godot"],
  Audio: ["sound-effects-in-audacity", "sound-in-godot"],
  "Game mechanics": ["game-design-basics", "plan-your-game"],
  "Artificial intelligence": ["enemy-ai-behavior-trees", "boss-battle-design"],
  Multiplayer: ["multiplayer-in-godot", "multiplayer-basics"],
  Optimization: ["optimization-in-godot", "optimization-performance"],
  Cinematics: ["cutscenes-in-godot", "subtitles-in-godot"],
  "Game publishing": ["publishing-monetization", "your-first-game-jam"],
};
const data = JSON.parse(
  readFileSync("src/features/learning/device-data.json", "utf8"),
);
const output = [];
const engineEntries = (spec) =>
  Object.fromEntries(enginesOf(spec).map((engine) => [engine, spec[engine]]));
const fill = (spec) => ({
  ...(spec.engines ? { engines: spec.engines } : {}),
  where: Object.fromEntries(enginesOf(spec).map((e) => [e, where(spec[e])])),
  how: Object.fromEntries(enginesOf(spec).map((e) => [e, how(spec[e])])),
});
const rotate = (index, spec, avoid) => {
  const order = spec.engines ?? ["unity", "godot", "unreal", "visual"];
  for (let offset = 0; offset < order.length; offset++) {
    const engine = order[(index + offset) % order.length];
    if (engine !== avoid && !spec[engine].na && spec[engine].steps.length >= 3)
      return engine;
  }
  return order.find((engine) => engine !== avoid) ?? order[0];
};
const missing = (kind, id) => {
  throw new Error(`No ${kind} content written for ${id}`);
};

// Gem-unlocked reward courses stay out of the older courses' quizzes and the
// glossary links, so those don't change or point at locked content.
const rewardLessons = new Set(
  data.lessons
    .filter((lesson) => data.paths.find((p) => p.id === lesson.path_id)?.reward)
    .map((lesson) => lesson.id),
);
// Courses that got lessons 5 to 8 later on, oldest first. Add new ones at the
// end. Those lessons are numbered after all others, and a quiz only uses text
// from its own group or an older one, so the older quizzes do not change.
// Each course with the number of its first new lesson.
const longerCourses = [
  // Enemy AI & Behavior Trees had its lessons 5 to 8 here, before it was written again.
  ["", 5],
  ["multiplayer-basics", 1],
  // Game Audio Basics had its lessons 4 to 7 here, before it was written again.
  ["", 4],
  ["blender-for-games", 1],
  // Build Your Own Engine had its six lessons here, before it was written again.
  ["", 1],
  ["visual-studio-code-for-games", 1],
  ["gdscript-for-beginners", 1],
  ["luau-for-beginners", 1],
  ["2d-lighting-in-godot", 1],
  ["3d-lighting-in-godot", 1],
  ["hitboxes-in-godot", 1],
  ["sound-in-godot", 1],
  ["optimization-in-godot", 1],
  ["large-worlds-in-godot", 1],
  ["subtitles-in-godot", 1],
  ["character-modeling-in-blender", 1],
  ["animation-in-blender-and-godot", 1],
  ["model-and-texture-optimization", 1],
  ["sound-effects-in-audacity", 1],
  ["godot-4-fundamentals", 4],
  ["physics-in-godot", 1],
  ["cutscenes-in-godot", 1],
  ["plan-your-game", 1],
  ["multiplayer-in-godot", 1],
  ["game-design-basics", 1],
  ["level-design-101", 1],
  ["inventory-crafting", 1],
  ["roguelike-dungeons", 1],
  ["puzzle-game-design", 1],
  ["boss-battle-design", 1],
  ["shaders-vfx", 1],
  ["tilemaps-world-building", 1],
  ["ui-ux-for-games", 1],
  ["mobile-game-development", 1],
  ["game-audio-basics", 1],
  ["enemy-ai-behavior-trees", 1],
  ["build-your-own-engine", 1],
  ["c-for-game-developers", 1],
  ["building-a-game-dev-portfolio", 1],
  ["publishing-monetization", 1],
  ["intro-to-pixel-art", 1],
  ["2d-game-art-animation", 1],
  ["optimization-performance", 1],
  ["unity-2d-starter-path", 1],
  ["unity-3d-third-person-game", 1],
  ["gamemaker-starter", 1],
  ["clickteam-fusion-starter", 1],
  ["roblox-studio-starter", 1],
  ["3d-adventure-in-godot", 1],
  ["tower-defense-in-godot", 1],
  ["snake-game-in-godot", 1],
  ["factory-game-in-godot", 1],
  ["cooking-game-in-godot", 1],
  ["gravity-game-in-godot", 1],
  ["falling-sand-in-godot", 1],
  ["typing-game-in-godot", 1],
  ["pinball-in-godot", 1],
  ["idle-game-in-godot", 1],
  ["stealth-game-in-godot", 1],
  ["survivor-game-in-godot", 1],
  ["2d-platformer-in-godot", 1],
  ["village-builder-in-godot", 1],
  ["turn-based-tactics-in-godot", 1],
  ["match-three-in-godot", 1],
  ["fishing-game-in-godot", 1],
  ["point-and-click-adventure-in-godot", 1],
  ["endless-runner-in-godot", 1],
  ["rhythm-game-in-godot", 1],
  ["dialogue-and-quests-in-godot", 1],
  ["farming-game-in-godot", 1],
  ["card-game-in-godot", 1],
  ["racing-game-in-godot", 1],
  ["your-first-game-jam", 1],
];
const group = (id) => {
  const lesson = id.replace(/-s\d+$/, "");
  const [, course, number] = lesson.match(/^(.*)-(\d+)$/) ?? [];
  const longer = longerCourses.findIndex(
    ([id, first]) => id === course && Number(number) >= first,
  );
  if (longer >= 0) return 2 + longer;
  return rewardLessons.has(lesson) ? 1 : 0;
};
const isLater = (id) => group(id) > 0;
/** Whether a lesson's quiz may use another lesson's text as a wrong answer. */
const mayQuote = (id, other) => group(id) >= group(other);
const later = (lesson) => Math.max(group(lesson.id), 1);
// These courses were written again. Their three old lessons keep their numbers, without
// a lesson, so the questions of all other courses keep their engines.
const oldLesson =
  /^(unity-2d-starter-path|game-design-basics|level-design-101|inventory-crafting|roguelike-dungeons|puzzle-game-design|boss-battle-design|tilemaps-world-building|game-audio-basics|c-for-game-developers|your-first-game-jam)-[1-3]$|^(shaders-vfx|ui-ux-for-games|mobile-game-development|enemy-ai-behavior-trees|building-a-game-dev-portfolio|publishing-monetization|intro-to-pixel-art|2d-game-art-animation|optimization-performance|multiplayer-basics|unity-3d-third-person-game)-[1-4]$|^(gamemaker-starter|clickteam-fusion-starter|roblox-studio-starter)-[1-6]$/;
const questionOrder = data.lessons
  .flatMap((lesson) => [
    ...(oldLesson.test(lesson.id) ? [{ id: "", at: 1 }] : []),
    ...(/^enemy-ai-behavior-trees-[5-8]$/.test(lesson.id)
      ? [{ id: "", at: 2 }]
      : []),
    ...(/^game-audio-basics-[4-7]$/.test(lesson.id) ? [{ id: "", at: 4 }] : []),
    ...(/^build-your-own-engine-[1-6]$/.test(lesson.id)
      ? [{ id: "", at: 6 }]
      : []),
    { id: lesson.id, at: later(lesson) },
  ])
  .toSorted((one, other) => one.at - other.at)
  .map(({ id }) => id);
// ---------- Tutorials: two tasks per lesson ----------
const allTutorialSpecs = data.lessons.map((lesson) => ({
  id: lesson.id + "-s1",
  ...(tutorials[lesson.id] ?? missing("tutorial", lesson.id)),
}));
data.lessons.forEach((lesson, position) => {
  const spec = allTutorialSpecs[position];
  const index = questionOrder.indexOf(lesson.id);
  const path = data.paths.find((item) => item.id === lesson.path_id);
  const previous = data.lessons[position - 1];
  const prereq =
    spec.pre ??
    (previous && previous.path_id === lesson.path_id
      ? [previous.title]
      : ["None"]);
  const task = (spec, order, id, prerequisites) => {
    const first = rotate(index, spec);
    const second = rotate(index + 1, spec, first);
    return {
      id,
      kind: "tutorial",
      title: `${lesson.title}: ${spec.task}`,
      parent: lesson.id,
      order,
      what: {
        goal: spec.goal,
        why: spec.why,
        result: spec.result,
        image: path
          ? (coursePhotos[path.id] ?? `/learning/art/${path.id}.svg`)
          : "",
        difficulty: path?.difficulty ?? "Beginner",
        minutes: Math.max(5, Math.round(lesson.duration * 0.6)),
        reward: { xp: 15, gems: 2 },
        prerequisites,
      },
      ...fill(spec),
      questions: [
        question(spec.q),
        locationQuestion(
          id,
          engineEntries(spec),
          first,
          allTutorialSpecs.filter(
            (other) => mayQuote(id, other.id) && other.id !== lesson.id + "-s1",
          ),
        ),
        orderQuestion(engineEntries(spec), second),
      ],
      ...(spec.practice
        ? { practice: { label: spec.practice[0], to: spec.practice[1] } }
        : {}),
      links: [],
    };
  };
  output.push(task(spec, 1, spec.id, prereq));

  // The second task tests the result and changes one thing, unless the lesson
  // brings another task.
  const reviewId = lesson.id + "-s2";
  if (spec.second) {
    output.push(
      task(
        spec.second,
        2,
        reviewId,
        spec.second.pre ?? [`${lesson.title}: ${spec.task}`],
      ),
    );
    return;
  }
  const review = Object.fromEntries(
    enginesOf(spec).map((engine) => {
      const source = spec[engine];
      const start = play[engine];
      const unavailable = source.na;
      return [
        engine,
        {
          ...start,
          ...(unavailable
            ? {
                na: `${engineTitle[engine][0].toUpperCase() + engineTitle[engine].slice(1)} has no direct equivalent for this task. ${source.na}`,
              }
            : {}),
          steps: [
            [
              `Write one sentence about what you expect to see: ${source.check}`,
              "Your notes",
            ],
            [
              `Start a test run with ${trail(start.at[0])}.`,
              trail(start.at[0]),
              {
                see: "The game runs and responds to input.",
              },
            ],
            [
              "Repeat the action from the previous task and watch the result.",
              start.panel,
              { see: source.check },
            ],
            (() => {
              const edited =
                [...source.steps]
                  .reverse()
                  .find(
                    ([, location]) =>
                      !/\bPlay\b|Run |Your notes|Phone|Browser|Output window|Save to File|Save Project|File ▸ Save|Start Without|Build Solution|Your game$/.test(
                        location,
                      ),
                  )?.[1] ?? source.panel;
              return [
                `Stop the run and change one value you set in the previous task, in ${edited}.`,
                edited,
              ];
            })(),
            [
              "Run it again and write down what changed. Keep the version that plays better.",
              trail(start.at[0]),
            ],
          ],
          check: source.check,
          mistakes: [
            ...(source.mistakes ?? []).slice(0, 2),
            [
              "You changed several things at once and can’t tell which change helped.",
              "Undo back to the working version and change one value per run.",
            ],
          ],
        },
      ];
    }),
  );
  if (spec.engines) review.engines = spec.engines;
  const reviewEngine = rotate(index + 2, review);
  const choiceEngine = rotate(index + 3, review, reviewEngine);
  const otherChecks = allTutorialSpecs
    .filter(
      (other) =>
        other.id !== spec.id &&
        other[choiceEngine] &&
        mayQuote(spec.id, other.id),
    )
    .map((other) => other[choiceEngine].check);
  const problem = spec[choiceEngine].mistakes?.[0]?.[0];
  const seeOptions = arrange(
    spec[choiceEngine].check,
    [
      ...(problem ? [problem] : []),
      otherChecks[hashOf(spec.id) % otherChecks.length],
    ],
    reviewId,
  );
  output.push({
    id: reviewId,
    kind: "tutorial",
    title: `${lesson.title}: Test and improve`,
    parent: lesson.id,
    order: 2,
    what: {
      goal: `Test your “${spec.task.toLowerCase()}” result and improve one thing.`,
      why: "Testing straight after you build something shows whether it works the way you planned. Changing one value per run tells you exactly which change made it better.",
      result: `A tested ${spec.task.toLowerCase()} result, plus one improvement you noted.`,
      image: path
        ? (coursePhotos[path.id] ?? `/learning/art/${path.id}.svg`)
        : "",
      difficulty: path?.difficulty ?? "Beginner",
      minutes: Math.max(5, Math.round(lesson.duration * 0.4)),
      reward: { xp: 15, gems: 2 },
      prerequisites: [`${lesson.title}: ${spec.task}`],
    },
    ...fill(review),
    questions: [
      {
        type: "choice",
        prompt: `In ${engineTitle[choiceEngine]}, what should you see when “${spec.task.toLowerCase()}” works?`,
        ...seeOptions,
        explanation: `Expected result: ${spec[choiceEngine].check}`,
        review: 3,
      },
      {
        type: "location",
        prompt: `In ${engineTitle[reviewEngine]}, where do you start a test run?`,
        ...arrange(
          trail(play[reviewEngine].at[0]),
          play[reviewEngine].others ??
            engines
              .filter((engine) => engine !== reviewEngine)
              .map((engine) => trail(play[engine].at[0]))
              .slice(hashOf(reviewId) % 2),
          reviewId + "play",
        ),
        explanation: `${engineTitle[reviewEngine][0].toUpperCase() + engineTitle[reviewEngine].slice(1)}: ${trail(play[reviewEngine].at[0])} (${play[reviewEngine].name}).`,
        review: 2,
      },
      {
        type: "order",
        prompt: "Put the testing routine in order.",
        options: [
          "Write what you expect to see",
          "Start a test run",
          "Compare the result with what you expected",
          "Change one value and run again",
        ],
        correct: 0,
        explanation:
          "Expect, run, compare, then change one value. Changing one value per run shows which change made the difference.",
        review: 1,
      },
    ],
    ...(spec.practice
      ? { practice: { label: spec.practice[0], to: spec.practice[1] } }
      : {}),
    links: [],
  });
});

// ---------- Chapters ----------
const chapterSpecs = courses.flatMap((course) =>
  course.topics.map((topic, index) => ({
    id: `${course.id}-${index + 1}`,
    topic,
    course,
    ...(chapters[`${course.id}-${index + 1}`] ??
      missing("chapter", `${course.id}-${index + 1}`)),
  })),
);
chapterSpecs.forEach((spec, index) => {
  const [title, concept, , correct, distractor, difficulty] = spec.topic;
  const [xp, gems] = chapterRewards[difficulty];
  const first = rotate(index, spec);
  const second = rotate(index + 1, spec, first);
  const choice = arrange(
    correct,
    [distractor, spec.distractor2 ?? "Nothing; it happens automatically"],
    spec.id,
  );
  output.push({
    id: spec.id,
    kind: "chapter",
    title,
    parent: spec.course.id,
    order: index,
    what: {
      goal: spec.goal,
      why: spec.why ?? concept,
      result: spec.result,
      image: "",
      difficulty,
      minutes: spec.minutes ?? 15,
      reward: { xp, gems },
      prerequisites:
        spec.pre ?? (index % 8 ? [chapterSpecs[index - 1].topic[0]] : ["None"]),
    },
    ...fill(spec),
    questions: [
      {
        type: "choice",
        prompt: spec.prompt,
        ...choice,
        explanation: concept,
        review: 1,
      },
      locationQuestion(spec.id, engineEntries(spec), first, chapterSpecs),
      orderQuestion(engineEntries(spec), second),
    ],
    ...(spec.practice
      ? { practice: { label: spec.practice[0], to: spec.practice[1] } }
      : {}),
    links: [],
  });
});

// ---------- Where the lessons use a term ----------
const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const lessonTexts = output
  .filter((item) => item.kind === "tutorial" && !rewardLessons.has(item.parent))
  .map((item) => {
    const path = data.paths.find((p) => item.parent.startsWith(p.id + "-"));
    return {
      id: item.id,
      path,
      title: item.title,
      goal: [item.what.goal, item.what.result].join(" "),
      text: Object.values(item.how)
        .flatMap((entry) => [
          ...entry.steps.map((step) => step.action + " " + step.where),
          entry.check,
        ])
        .join(" "),
    };
  });
/** Every lesson that uses the term, with how much it is about it. */
const uses = Object.fromEntries(
  glossaryTerms.map((term) => {
    const names = [term.term, ...term.also].map(escaped).join("|");
    const pattern = new RegExp(`(?<![\\w-])(${names})(?![\\w-])`, "gi");
    const count = (text) => (text.match(pattern) ?? []).length;
    return [
      term.id,
      lessonTexts
        .map((lesson) => ({
          ...lesson,
          points:
            count(lesson.title) * 6 +
            count(lesson.goal) * 3 +
            Math.min(3, count(lesson.text)),
        }))
        .filter((lesson) => lesson.points > 0)
        .sort((a, b) => b.points - a.points),
    ];
  }),
);
/** Up to four free lessons that use the term. A word with other meanings has to
 * be in the title or the goal. */
const enough = (term) => (term.marked.includes(term.term) ? 1 : 3);
const tasksOf = (term) => {
  const seen = new Set();
  return uses[term]
    .filter(({ id, points, path }) => {
      const lesson = id.replace(/-s\d+$/, "");
      if (points < enough(written.get(term)) || path.pro || seen.has(lesson))
        return false;
      seen.add(lesson);
      return true;
    })
    .slice(0, 4)
    .map(({ id }) => id);
};
/** The courses that use the term most, or those of its topic. */
function coursesOf(id) {
  const points = new Map();
  for (const lesson of uses[id])
    points.set(
      lesson.path.id,
      (points.get(lesson.path.id) ?? 0) + lesson.points,
    );
  const found = [...points]
    .filter(([, value]) => value >= enough(written.get(id)))
    .sort(([, a], [, b]) => b - a)
    .map(([course]) => course);
  return [
    ...new Set([...found, ...topicCourses[written.get(id).category]]),
  ].slice(0, 3);
}

// ---------- Glossary ----------
const written = new Map(glossaryTerms.map((term) => [term.id, term]));
/** What every term has, whether it has steps in the engines or not. */
const describe = (id) => {
  const { arabic, detail, example, related } = written.get(id);
  return { arabic, detail, example, related, courses: coursesOf(id) };
};
// The first terms also show where to find the thing in each engine, and how.
const termSpecs = data.glossary
  .filter((term) => glossary[term.id])
  .map((term) => ({ ...term, ...glossary[term.id] }));
termSpecs.forEach((spec, index) => {
  const others = termSpecs.filter((other) => other.id !== spec.id);
  const sameCategory = others.filter(
    (other) => other.category === spec.category,
  );
  const pool = [...sameCategory, ...others];
  const offset = hashOf(spec.id) % pool.length;
  const definitions = [...pool.slice(offset), ...pool.slice(0, offset)].map(
    (other) => other.definition,
  );
  const engine = rotate(index, spec);
  // Link tutorials and chapters that mention the term or an engine's name for it.
  const names = [
    spec.term,
    ...engines.filter((e) => !spec[e].na).map((e) => spec[e].name),
  ]
    .map((name) =>
      name
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, " ")
        .trim(),
    )
    .filter(
      (name) =>
        name.length > 3 && !/^(play|node|project|build|export)/.test(name),
    );
  const haystack = (item) =>
    [
      item.title,
      item.what.goal,
      ...engines.map((e) => item.where[e].name),
      ...engines.flatMap((e) => item.how[e].steps.map((step) => step.action)),
    ]
      .join(" ")
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, " ");
  const links = output
    .filter(
      (item) =>
        item.kind !== "glossary" &&
        !item.engines &&
        item.id.endsWith("-s2") === false &&
        !isLater(item.id),
    )
    .map((item) => ({ item, text: haystack(item) }))
    .filter(({ text }) =>
      names.some((name) => new RegExp(`\\b${name}s?\\b`).test(text)),
    )
    .map(({ item }) => item.id)
    .slice(0, 6);
  output.push({
    id: spec.id,
    kind: "glossary",
    title: spec.term,
    parent: spec.category,
    order: index,
    what: {
      goal: spec.definition,
      why: spec.why,
      result: "",
      image: spec.image ?? "",
      difficulty: "Beginner",
      minutes: 3,
      reward: { xp: 5, gems: 1 },
      prerequisites: [],
    },
    ...fill(spec),
    questions: [
      {
        type: "choice",
        prompt: `What is ${/^[aeiou]/i.test(spec.term) ? "an" : "a"} ${spec.term.toLowerCase()}?`,
        ...arrange(spec.definition, definitions, spec.id),
        explanation: `${spec.term}: ${spec.definition}`,
        review: 0,
      },
      locationQuestion(spec.id, engineEntries(spec), engine, termSpecs),
    ],
    links: [...new Set([...(spec.links ?? []), ...links])],
    ...describe(spec.id),
  });
});
glossaryTerms
  .filter((term) => !glossary[term.id])
  .forEach((term, index) => {
    const others = glossaryTerms.filter(
      (other) => other.id !== term.id && other.category === term.category,
    );
    const from = hashOf(term.id) % others.length;
    const pool = [...others.slice(from), ...others.slice(0, from)];
    // The example must not name its own term.
    const names = [term.term, ...term.also].sort((a, b) => b.length - a.length);
    const riddle = term.example.replace(
      new RegExp(
        `(?<![\\w-])(${names.map(escaped).join("|")})s?(?![\\w-])`,
        "gi",
      ),
      "…",
    );
    // Terms that belong together may fit the same example, so they are not offered.
    const strangers = pool.filter(
      (other) =>
        !term.related.includes(other.id) && !other.related.includes(term.id),
    );
    output.push({
      id: term.id,
      kind: "glossary",
      title: term.term,
      parent: term.category,
      order: termSpecs.length + index,
      what: {
        goal: term.definition,
        why: "",
        result: "",
        image: termPictures[term.id] ?? "",
        difficulty: "Beginner",
        minutes: 2,
        reward: { xp: 5, gems: 1 },
        prerequisites: [],
      },
      engines: [],
      where: {},
      how: {},
      questions: [
        {
          type: "choice",
          prompt: `What does “${term.term}” mean?`,
          ...arrange(
            term.definition,
            strangers.map((other) => other.definition),
            term.id,
          ),
          explanation: `${term.term}: ${term.definition}`,
          review: 0,
        },
        {
          type: "choice",
          prompt: `Which term fits this example? “${riddle}”`,
          ...arrange(
            term.term,
            strangers.map((other) => other.term),
            term.id + "-example",
          ),
          explanation: `${term.term}: ${term.definition}`,
          review: 0,
        },
      ],
      links: tasksOf(term.id),
      ...describe(term.id),
    });
  });

// ---------- Projects to download (projects.mjs) ----------
for (const item of output) {
  const file = `/learning/files/${item.id}.zip`;
  if (existsSync("public" + file)) item.project = file;
}

// ---------- Write ----------
rmSync(root, { recursive: true, force: true });
const folders = {
  tutorial: "tutorials",
  chapter: "chapters",
  glossary: "glossary",
};
for (const item of output) {
  const folder = join(root, folders[item.kind]);
  mkdirSync(folder, { recursive: true });
  writeFileSync(
    join(folder, item.id + ".json"),
    JSON.stringify(withWhereMaps(withMedia(item)), null, 2) + "\n",
  );
}
writeFileSync(
  join(root, "index.json"),
  JSON.stringify(
    output.map(({ id, kind, title, parent, order, where }) => ({
      id,
      kind,
      title,
      parent,
      order,
      // Engine names and location chips, so search finds "Box Collider 2D" or "Add Component".
      search: [
        ...new Set([
          ...(kind === "glossary" ? written.get(id).also : []),
          ...(kind === "glossary" ? [written.get(id).arabic] : []),
          ...Object.values(where).flatMap((entry) => [
            entry.name,
            ...entry.breadcrumb.flat(),
          ]),
        ]),
      ].join(" "),
      // The words that lessons underline.
      ...(kind === "glossary" && written.get(id).marked.length
        ? { marked: written.get(id).marked }
        : {}),
    })),
    null,
    2,
  ) + "\n",
);
const count = (kind) => output.filter((item) => item.kind === kind).length;
console.log(
  `Wrote ${output.length} items: ${count("tutorial")} tutorial tasks, ${count("chapter")} chapter steps, ${count("glossary")} glossary terms.`,
);
void engineShort;
