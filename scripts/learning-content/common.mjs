// Shared helpers for authoring structured learning content.
// Engine entry shorthand (all fields except `at`, `panel`, `steps`, `check` optional):
// {
//   name: "Box Collider 2D",              // what the engine calls it
//   at: [["Inspector", "Add Component", "Box Collider 2D"]], // breadcrumb trails
//   panel: "Inspector",
//   steps: [["Action", "Where", { code: ["csharp", "..."], see: "..." }]],
//   code: ["csharp", "..."],
//   check: "What the learner should see",
//   mistakes: [["Problem", "Fix"]],
//   v: true,                              // verified against the official docs
//   docs: "https://...",
//   na: "Not built in. Closest alternative: ...",  // marks the feature unavailable
//   notes: "Extra note",
// }
// `engines` on a lesson lists the only engines it covers (Roblox, GameMaker, Clickteam, Blender, own-engine, VS Code and Audacity lessons).
export const engines = ["visual", "unity", "unreal", "godot"];
export const enginesOf = (spec) => spec.engines ?? engines;
export const engineShort = {
  gamemaker: "GameMaker",
  clickteam: "Clickteam",
  blender: "Blender",
  custom: "Visual Studio",
  vscode: "VS Code",
  audacity: "Audacity",
  visual: "our editor",
  unity: "Unity",
  unreal: "Unreal",
  godot: "Godot",
  roblox: "Roblox Studio",
};
export const engineTitle = {
  gamemaker: "GameMaker",
  clickteam: "Clickteam Fusion",
  blender: "Blender",
  custom: "Visual Studio",
  vscode: "VS Code",
  audacity: "Audacity",
  visual: "our Visual Editor",
  unity: "Unity",
  unreal: "Unreal",
  godot: "Godot",
  roblox: "Roblox Studio",
};

const snippet = (value) =>
  value ? { lang: value[0], text: value[1] } : undefined;

export function where(entry) {
  return {
    available: !entry.na,
    name: entry.name ?? entry.at[0][entry.at[0].length - 1],
    breadcrumb: entry.at,
    panel: entry.panel,
    image: "",
    notes: entry.na ?? entry.notes ?? "",
    verified: entry.v !== false,
    ...(entry.docs ? { docs: entry.docs } : {}),
  };
}
export function how(entry) {
  return {
    steps: entry.steps.map(([action, location, extra = {}]) => ({
      action,
      where: location,
      image: "",
      ...(extra.code ? { code: snippet(extra.code) } : {}),
      ...(extra.see ? { see: extra.see } : {}),
    })),
    ...(entry.code ? { code: snippet(entry.code) } : {}),
    check: entry.check,
    mistakes: (entry.mistakes ?? []).map(([problem, fix]) => ({
      problem,
      fix,
    })),
  };
}

let seedValue = 0;
export function pick(list, seed) {
  seedValue = 0;
  for (const char of seed)
    seedValue = (seedValue * 31 + char.charCodeAt(0)) >>> 0;
  return list[seedValue % list.length];
}
/** Deterministically place the correct option among distractors. */
export function arrange(correct, distractors, seed) {
  const unique = [...new Set(distractors.filter((value) => value !== correct))];
  const options = unique.slice(0, 2);
  let hash = 0;
  for (const char of seed) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  const index = hash % (options.length + 1);
  options.splice(index, 0, correct);
  return { options, correct: index };
}
export const trail = (path) => path.join(" ▸ ");

/** Location question: "In Unity, where do you find Rigidbody 2D?" */
export function locationQuestion(id, entries, engine, pool, verb = "find") {
  const entry = entries[engine];
  const label = (entry.name ?? "").toLowerCase();
  const named = entry.at.find((path) =>
    path.some(
      (part) =>
        part.toLowerCase().includes(label) ||
        label.includes(part.toLowerCase()),
    ),
  );
  const correct = trail(named ?? entry.at[entry.at.length - 1]);
  const distractors = pool
    .filter((other) => other.id !== id && other[engine])
    .map((other) => trail(other[engine].at[0]))
    .filter((value) => value !== correct);
  const rotated = [
    ...distractors.slice(hashOf(id) % Math.max(distractors.length, 1)),
    ...distractors,
  ];
  const { options, correct: index } = arrange(correct, rotated, id + engine);
  const name = entry.name ?? entry.at[0][entry.at[0].length - 1];
  return {
    type: "location",
    prompt: `In ${engineTitle[engine]}, where do you ${verb} ${name}?`,
    options,
    correct: index,
    explanation: `${engineShort[engine][0].toUpperCase() + engineShort[engine].slice(1)}: ${correct}. It is in the ${entry.panel}.`,
    review: 0,
  };
}
/** "Put the steps in order" from an engine's own steps. */
export function orderQuestion(entries, engine) {
  const steps = entries[engine].steps.slice(0, 4).map(([action]) => action);
  return {
    type: "order",
    prompt: `Put these ${engineTitle[engine]} steps in order.`,
    options: steps,
    correct: 0,
    explanation: `In ${engineTitle[engine]}: ${steps.map((step, index) => `${index + 1}. ${step}`).join(" ")}`,
    review: 1,
  };
}
export function hashOf(text) {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash;
}
/** Handwritten question shorthand: [type, prompt, options, correct, explanation, review?, code?] */
export function question([
  type,
  prompt,
  options,
  correct,
  explanation,
  review = 1,
  code,
]) {
  return {
    type,
    prompt,
    options,
    correct,
    explanation,
    review,
    ...(code ? { code } : {}),
  };
}

// Where each engine starts a test run. Used by the generated "Test and improve" steps.
export const play = {
  gamemaker: {
    name: "Run",
    at: [["Toolbar", "Run (F5)"]],
    panel: "Game window",
    v: true,
    docs: "https://manual.gamemaker.io/lts/en/Introduction/The_Start_Page.htm",
    others: ["File ▸ Save Project", "Asset Browser ▸ Room1"],
  },
  clickteam: {
    name: "Run Frame",
    at: [["Toolbar", "Run Frame"]],
    panel: "Game window",
    v: true,
    docs: "https://docs.clickteam.com/clickteam-fusion/exploring-the-screen/the-run-toolbar/",
    others: ["File ▸ Save", "Workspace ▸ Frame 1"],
  },
  // "custom" is the learner's own engine, written in Visual Studio.
  custom: {
    name: "Start Without Debugging",
    at: [["Debug", "Start Without Debugging"]],
    panel: "Game window",
    v: true,
    docs: "https://learn.microsoft.com/en-us/cpp/build/vscpp-step-2-build",
    others: ["File ▸ Save All", "Build ▸ Clean Solution"],
  },
  // Blender makes models, so "testing" means looking at the result from all sides.
  blender: {
    name: "Turn the view",
    at: [["3D Viewport", "Middle mouse button"]],
    panel: "3D Viewport",
    v: true,
    docs: "https://docs.blender.org/manual/en/latest/editors/3dview/navigate/navigation.html",
    others: ["File ▸ Save", "Object ▸ Apply ▸ All Transforms"],
    words: {
      start:
        "Hold the middle mouse button in the 3D Viewport and look at your work from every side.",
      see: "You can see the front, the back and the top.",
      stop: "Change",
      again:
        "Look at it from every side again and write down what changed. Keep the version that looks better.",
      prompt: "how do you look at your model from every side?",
      routine: "Look at your model from every side",
    },
  },
  visual: {
    name: "Play",
    at: [["Create", "Your project", "Play"]],
    panel: "Create toolbar",
    v: true,
  },
  unity: {
    name: "Play mode",
    at: [
      ["Toolbar", "Play"],
      ["Window", "General", "Console"],
    ],
    panel: "Toolbar, Game view and Console",
    v: true,
    docs: "https://docs.unity3d.com/6000.0/Documentation/Manual/GameView.html",
  },
  unreal: {
    name: "Play In Editor",
    at: [
      ["Level Editor toolbar", "Play"],
      ["Window", "Output Log"],
    ],
    panel: "Level Editor toolbar and Output Log",
    v: true,
    docs: "https://dev.epicgames.com/documentation/en-us/unreal-engine/playing-and-simulating-in-unreal-engine?application_version=5.4",
  },
  godot: {
    name: "Run Current Scene",
    at: [
      ["Run bar", "Run Current Scene (F6)"],
      ["Bottom panel", "Output"],
    ],
    panel: "Run bar and Output panel",
    v: true,
    docs: "https://docs.godotengine.org/en/4.3/getting_started/step_by_step/scripting_first_script.html",
  },
  roblox: {
    name: "Play",
    at: [
      ["Top bar", "Play (F5)"],
      ["Window", "Output"],
    ],
    panel: "Top bar and game view",
    v: true,
    docs: "https://create.roblox.com/docs/studio/testing-modes",
    // Wrong answers for "where do you start a test run?"
    others: ["File ▸ Save to File", "Explorer ▸ ServerScriptService"],
  },
};
