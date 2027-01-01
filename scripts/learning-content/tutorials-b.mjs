// Tutorials: C#, Pixel Art, Audio, Level Design, Game Jam, Unity 3D.
const U = "https://docs.unity3d.com/6000.0/Documentation/";
const UE = (page) =>
  `https://dev.epicgames.com/documentation/en-us/unreal-engine/${page}?application_version=5.4`;
const G = "https://docs.godotengine.org/en/4.3/";
export default {
  "your-first-game-jam-1": {
    task: "Scope a weekend game",
    goal: "Write a one-page plan with one mechanic, one level and a must/nice list that fits 48 hours.",
    why: "Most jam games fail by being too big. A tiny scope you finish beats a big one you don't.",
    result: "A one-page plan with must-haves you can build by Saturday night.",
    visual: {
      name: "Template",
      at: [
        ["Create", "Platformer"],
        ["Create", "Top-down collector"],
        ["Create", "Clicker"],
      ],
      panel: "Create",
      steps: [
        ["Pick the closest template.", "Create ▸ Platformer"],
        ["Write must-haves (3) and nice-to-haves.", "Your notes"],
        ["Build the first must-have and Play.", "Create toolbar ▸ Play"],
      ],
      check: "You have a plan and a running start.",
      mistakes: [["Too many must-haves.", "Keep three."]],
    },
    unity: {
      name: "Template",
      at: [["Unity Hub", "New project", "Universal 2D"]],
      panel: "Unity Hub",
      steps: [
        ["Start from a template.", "Unity Hub ▸ New project ▸ Universal 2D"],
        ["Write the one-page plan.", "Your notes"],
        ["Build the core mechanic first.", "Toolbar ▸ Play"],
      ],
      check: "Core mechanic is playable on day one.",
      mistakes: [["Starting with menus.", "Build the mechanic first."]],
    },
    unreal: {
      name: "Template",
      at: [["Unreal Project Browser", "Games", "Third Person"]],
      panel: "Project Browser",
      steps: [
        [
          "Start from a template.",
          "Unreal Project Browser ▸ Games ▸ Third Person",
        ],
        ["Write the plan.", "Your notes"],
        ["Build the core mechanic first.", "Level Editor toolbar ▸ Play"],
      ],
      check: "Core mechanic works on day one.",
      mistakes: [["Huge open world.", "One small level."]],
    },
    godot: {
      name: "New Project",
      at: [["Project Manager", "Create"]],
      panel: "Project Manager",
      steps: [
        ["Create a new project.", "Project Manager ▸ Create"],
        ["Write the plan.", "Your notes"],
        ["Build the core mechanic first.", "Run bar ▸ Run Project (F5)"],
      ],
      check: "Core mechanic works on day one.",
      mistakes: [["New tools mid-jam.", "Use what you know."]],
    },
    q: [
      "choice",
      "What should a jam plan focus on?",
      [
        "One mechanic and one small level",
        "Many levels and a story",
        "Online multiplayer",
      ],
      0,
      "Small scope gets finished.",
      1,
    ],
  },

  "your-first-game-jam-2": {
    task: "Make a playable build",
    goal: "Export a build that someone else can run, and test it on another computer.",
    why: "A jam entry only counts if others can play it. Exporting early finds problems while you still have time.",
    result:
      "A build file that runs on a computer without the engine installed.",
    visual: {
      name: "Export to Web",
      at: [["Create", "Your project", "Export to Web"]],
      panel: "Create toolbar",
      steps: [
        ["Export the game.", "Create toolbar ▸ Export to Web"],
        ["Unzip and open index.html in a browser.", "Downloads ▸ game-web.zip"],
        ["Play to the end.", "Browser"],
      ],
      check: "The exported game plays in a browser.",
      mistakes: [
        ["Never tested the export.", "Always play the exported file."],
      ],
    },
    unity: {
      name: "Build Profiles",
      at: [
        ["File", "Build Profiles"],
        ["File", "Build Profiles", "Web"],
      ],
      panel: "Build Profiles window",
      docs: U + "Manual/build-profiles.html",
      steps: [
        [
          "Add your scene to the scene list.",
          "File ▸ Build Profiles ▸ Scene List",
        ],
        ["Pick Windows or Web and Build.", "File ▸ Build Profiles ▸ Build"],
        ["Test on another computer.", "Your checklist"],
      ],
      check: "The build runs on another computer.",
      mistakes: [
        ["Empty scene in build.", "Add your scene to the Scene List."],
      ],
      v: false,
    },
    unreal: {
      name: "Package Project",
      at: [["Platforms", "Windows", "Package Project"]],
      panel: "Platforms menu",
      docs: UE("packaging-your-project"),
      steps: [
        [
          "Set Game Default Map.",
          "Edit ▸ Project Settings ▸ Maps & Modes ▸ Game Default Map",
        ],
        ["Package for Windows.", "Platforms ▸ Windows ▸ Package Project"],
        ["Test on another computer.", "Your checklist"],
      ],
      check: "The packaged game runs elsewhere.",
      mistakes: [["Starts on an empty map.", "Set Game Default Map."]],
    },
    godot: {
      name: "Export",
      at: [["Project", "Export…"]],
      panel: "Export dialog",
      docs: G + "tutorials/export/exporting_projects.html",
      steps: [
        [
          "Set the main scene.",
          "Project ▸ Project Settings ▸ Application ▸ Run ▸ Main Scene",
        ],
        [
          "Add a preset and export.",
          "Project ▸ Export… ▸ Add… ▸ Export Project",
        ],
        ["Test on another computer.", "Your checklist"],
      ],
      check: "The export runs elsewhere.",
      mistakes: [["No main scene.", "Set Run ▸ Main Scene."]],
    },
    q: [
      "choice",
      "When should you first export during a jam?",
      ["Early, on day one", "Only in the last hour", "After the jam ends"],
      0,
      "Early exports find problems while there's time.",
      1,
    ],
  },

  "your-first-game-jam-3": {
    task: "Submit and reflect",
    goal: "Submit your game with a clear page, then write three things that went well and one to change.",
    why: "Submitting finishes the project. Reflecting turns one jam into skills for the next.",
    result: "A submitted entry and a short reflection.",
    visual: {
      name: "Export to Web",
      at: [["Create", "Your project", "Export to Web"]],
      panel: "Create toolbar",
      steps: [
        ["Export the final build.", "Create toolbar ▸ Export to Web"],
        ["Upload it with screenshots and controls.", "Jam page"],
        ["Write your reflection.", "Your notes"],
      ],
      check: "The entry is submitted and playable.",
      mistakes: [["Controls not listed.", "List controls on the page."]],
    },
    unity: {
      name: "Web build",
      at: [["File", "Build Profiles", "Web", "Build"]],
      panel: "Build Profiles window",
      steps: [
        ["Build for Web.", "File ▸ Build Profiles ▸ Web ▸ Build"],
        ["Upload with screenshots and controls.", "Jam page"],
        ["Write your reflection.", "Your notes"],
      ],
      check: "The entry plays on the jam page.",
      mistakes: [
        [
          "Compression errors on the host.",
          "Enable Decompression Fallback in Player Settings ▸ Publishing Settings.",
        ],
      ],
      v: false,
    },
    unreal: {
      name: "Package Project",
      at: [["Platforms", "Windows", "Package Project"]],
      panel: "Platforms menu",
      steps: [
        ["Package and zip the build.", "Platforms ▸ Windows ▸ Package Project"],
        ["Upload with screenshots and controls.", "Jam page"],
        ["Write your reflection.", "Your notes"],
      ],
      check: "The download runs for players.",
      mistakes: [["Huge download.", "Exclude unused content."]],
    },
    godot: {
      name: "Web export",
      at: [["Project", "Export…", "Add…", "Web"]],
      panel: "Export dialog",
      steps: [
        ["Export for Web.", "Project ▸ Export… ▸ Add… ▸ Web"],
        ["Upload with screenshots and controls.", "Jam page"],
        ["Write your reflection.", "Your notes"],
      ],
      check: "The entry plays on the jam page.",
      mistakes: [
        [
          "Blank page on the host.",
          "Enable SharedArrayBuffer support on the host, or turn off Thread Support in the Web export.",
        ],
      ],
      v: false,
    },
    q: [
      "choice",
      "What makes a jam page useful to players?",
      [
        "Screenshots and a clear list of controls",
        "A long development diary only",
        "No description",
      ],
      0,
      "Players need to know what it is and how to play.",
      2,
    ],
  },
};
