/**
 * What turns a list of lessons into a course: content/courses/<course id>.txt.
 * Lists use " | " between their parts. The parts of the file are:
 *
 *   intro: learn: need: before:             the course itself
 *   # title | lessons | diagram | terms     a chapter, for example "# Shapes | 1-3 | quad | mesh, edge"
 *   what: when: how: stuck: fast: sum: work:    its explanation, summary and assignment
 *   ? question | right | wrong | wrong | why | lesson    the final test
 *   project: title | task whose finished files are the start
 *   brief: must: extra:                     the final project
 */
export interface CourseChapter {
  title: string;
  /** Numbers of the first and the last lesson, counted from 1. */
  from: number;
  to: number;
  /** A drawing in public/learning/terms. */
  diagram: string;
  /** Ids of glossary terms. */
  terms: string[];
  what: string;
  when: string;
  how: string;
  stuck: string;
  fast: string;
  summary: string[];
  work: string;
}
export interface CourseQuestion {
  prompt: string;
  /** The right answer comes first here. It is shuffled for display. */
  options: string[];
  explanation: string;
  /** Number of the lesson that teaches it. */
  lesson: number;
}
export interface CoursePlan {
  id: string;
  intro: string;
  learn: string[];
  need: string[];
  before: string[];
  chapters: CourseChapter[];
  test: CourseQuestion[];
  project: {
    title: string;
    /** Task whose ZIP holds the files to begin with. */
    start: string;
    brief: string;
    must: string[];
    extra: string[];
  };
}

const parts = (text = "") =>
  text
    .split(" | ")
    .map((part) => part.trim())
    .filter(Boolean);

export function readCourse(id: string, source: string): CoursePlan {
  const plan: CoursePlan = {
    id,
    intro: "",
    learn: [],
    need: [],
    before: [],
    chapters: [],
    test: [],
    project: { title: "", start: "", brief: "", must: [], extra: [] },
  };
  for (const line of source.split(/\r?\n/)) {
    if (!line.trim()) continue;
    if (line.startsWith("# ")) {
      const [title, lessons, diagram, terms] = parts(line.slice(2));
      const [from, to = from] = lessons.split("-").map(Number);
      plan.chapters.push({
        ...{ title, from, to, diagram, terms: terms.split(", ") },
        ...{ what: "", when: "", how: "", stuck: "", fast: "" },
        ...{ summary: [], work: "" },
      });
      continue;
    }
    if (line.startsWith("? ")) {
      const all = parts(line.slice(2));
      plan.test.push({
        prompt: all[0],
        options: all.slice(1, -2),
        explanation: all.at(-2)!,
        lesson: Number(all.at(-1)),
      });
      continue;
    }
    const cut = line.indexOf(": ");
    const key = line.slice(0, cut);
    const text = line.slice(cut + 2).trim();
    const chapter = plan.chapters.at(-1);
    if (key === "intro") plan.intro = text;
    else if (key === "learn" || key === "need" || key === "before")
      plan[key] = parts(text);
    else if (key === "project")
      [plan.project.title, plan.project.start] = parts(text);
    else if (key === "brief") plan.project.brief = text;
    else if (key === "must" || key === "extra") plan.project[key] = parts(text);
    else if (chapter && key === "sum") chapter.summary = parts(text);
    else if (
      chapter &&
      (key === "what" ||
        key === "when" ||
        key === "how" ||
        key === "stuck" ||
        key === "fast" ||
        key === "work")
    )
      chapter[key] = text;
    else throw Error(`${id}: cannot read "${line.slice(0, 50)}"`);
  }
  return plan;
}

/** What is missing before a plan with this many lessons is complete. */
export function planProblems(plan: CoursePlan, lessons: number): string[] {
  const problems: string[] = [];
  const need = (ok: unknown, text: string) => {
    if (!ok) problems.push(text);
  };
  need(plan.intro.length > 80, "introduction");
  need(plan.learn.length >= 4, "learning objectives");
  need(plan.need.length, "software requirements");
  need(plan.before.length, "previous knowledge");
  need(plan.chapters.length >= 3, "chapters");
  let next = 1;
  for (const chapter of plan.chapters) {
    need(chapter.from === next && chapter.to >= next, "lesson order");
    next = chapter.to + 1;
    for (const key of [
      "what",
      "when",
      "how",
      "stuck",
      "fast",
      "work",
      "diagram",
    ] as const)
      need(chapter[key], `${chapter.title}: ${key}`);
    need(chapter.summary.length >= 3, chapter.title + ": summary");
    need(chapter.terms.length >= 2, chapter.title + ": terms");
  }
  need(next === lessons + 1, "a chapter for every lesson");
  need(plan.test.length >= 10, "final test with 10 questions");
  for (const question of plan.test) {
    need(new Set(question.options).size >= 3, "answers: " + question.prompt);
    need(question.explanation, "explanation: " + question.prompt);
    need(
      question.lesson >= 1 && question.lesson <= lessons,
      "lesson: " + question.prompt,
    );
  }
  need(plan.project.brief && plan.project.start, "final project");
  need(plan.project.must.length >= 6, "checklist of the project");
  return problems;
}
