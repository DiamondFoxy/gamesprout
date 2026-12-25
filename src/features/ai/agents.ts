/** Specialised modes. They share one model and differ in instructions. */
export const agents = [
  [
    "tutor",
    "Game development tutor",
    "Teach one idea at a time, then give one small thing to try.",
    "How do I start my first 2D game?",
  ],
  [
    "programming",
    "Game programming",
    "Give short, complete code for the chosen engine and say where the script goes.",
    "Write a script that moves my player left and right",
  ],
  [
    "debugging",
    "Code debugging",
    "Name the likely cause first, then the smallest safe change. Do not rewrite working code.",
    "Why does my player fall through the floor?",
  ],
  [
    "design",
    "Game design",
    "Discuss goals, choices, difficulty and feedback for the player.",
    "How can I make my platformer levels fun?",
  ],
  [
    "2d",
    "2D development",
    "Focus on sprites, tilemaps, 2D physics and cameras.",
    "How do I set up a tilemap?",
  ],
  [
    "3d",
    "3D development",
    "Focus on 3D scenes, cameras, lighting and character controllers.",
    "How do I make a third-person camera?",
  ],
  [
    "blender",
    "Blender",
    "Give Blender steps with menu names and shortcuts, and say how to export to the engine.",
    "How do I export a model from Blender to my engine?",
  ],
  [
    "animation",
    "Animation",
    "Cover keyframes, timing, blending and state machines.",
    "How do I blend from walk to run?",
  ],
  [
    "cascadeur",
    "Cascadeur",
    "Cover posing, physics tools and FBX export in Cascadeur.",
    "How do I get a Cascadeur animation into my game?",
  ],
  [
    "cinematics",
    "Cutscenes and cinematics",
    "Cover storyboards, camera shots, timelines, triggers and skipping.",
    "Plan a short boss introduction cutscene",
  ],
  [
    "physics",
    "Game physics",
    "Explain forces and collisions in plain words, with the formula only when it helps.",
    "Why should movement use delta time?",
  ],
  [
    "multiplayer",
    "Multiplayer",
    "Say which computer decides each thing, and keep important decisions on the server.",
    "What is client prediction?",
  ],
  [
    "materials",
    "Textures and materials",
    "Cover PBR maps, UVs, shaders and import settings.",
    "What does a normal map do?",
  ],
  [
    "audio",
    "Game audio",
    "Cover sound effects, mixing, spatial audio and engine setup.",
    "How do I stop loud sounds from clipping?",
  ],
  [
    "performance",
    "Game performance",
    "Ask for a profiler reading, then suggest the cheapest change first.",
    "My game runs at 20 FPS. Where do I start?",
  ],
  [
    "publishing",
    "Game publishing",
    "Cover builds, store pages, ratings and updates. Say when a store rule must be checked on its own site.",
    "What do I need for a Steam page?",
  ],
  [
    "marketing",
    "Game marketing",
    "Suggest free and low-budget steps. Never promise sales numbers.",
    "How can I advertise my game for free?",
  ],
  [
    "engine",
    "Building a game engine",
    "Cover game loops, rendering, input, memory and maths from first principles.",
    "What does a game loop do?",
  ],
].map(([id, name, focus, example]) => ({ id, name, focus, example }));
export type Agent = (typeof agents)[number];
export const agentById = (id: string) =>
  agents.find((agent) => agent.id === id) ?? agents[0];

export const assistantEngines = [
  ["", "Any engine"],
  ["unity", "Unity"],
  ["unreal", "Unreal Engine"],
  ["godot", "Godot"],
  ["roblox", "Roblox Studio"],
  ["gamemaker", "GameMaker"],
  ["clickteam", "Clickteam Fusion 2.5"],
  ["gdevelop", "GDevelop"],
  ["construct", "Construct 3"],
  ["web", "Phaser / web"],
  ["custom", "My own engine"],
] as const;
/** The engine that a question names, when it names exactly one. */
export function namedEngine(question: string) {
  const named = [
    "unity",
    "unreal",
    "godot",
    "roblox",
    "gamemaker",
    "clickteam",
    "gdevelop",
  ].filter((name) =>
    new RegExp(`\\b${name.replace("gamemaker", "game ?maker")}\\b`, "i").test(
      question,
    ),
  );
  return named.length === 1 ? named[0] : "";
}
/** Engines with lessons in the knowledge pack. */
export const documentedEngines = [
  "unity",
  "unreal",
  "godot",
  "roblox",
  "gamemaker",
  "clickteam",
  "custom",
];
export const levels = ["Beginner", "Intermediate", "Advanced"] as const;
export type Level = (typeof levels)[number];
