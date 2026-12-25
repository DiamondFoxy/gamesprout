// Tutorials: Build Your Own Engine. A tiny 2D engine in C++ with only Windows functions.
// Shorthand is documented in common.mjs. The code lives in own-engine/ as real C++:
// engine.h only grows (e1a, e1b, e2, ...) and main.cpp is replaced in every lesson (m1 to m6).
// Every lesson was built in Visual Studio Community 2026 and played on 25 December 2026.
import { readFileSync } from "node:fs";

const L = "https://learn.microsoft.com/en-us/";
const code = (file) => ({
  code: [
    "cpp",
    readFileSync(new URL("own-engine/" + file, import.meta.url), "utf8")
      .replaceAll("\r\n", "\n")
      .trimEnd(),
  ],
});
const RUN = "Debug ▸ Start Without Debugging";
const ENGINE = "Solution Explorer ▸ Header Files ▸ engine.h";
const GAME = "Solution Explorer ▸ Source Files ▸ main.cpp";
const below = (file, text = "Add this at the end of engine.h.") => [
  text,
  ENGINE,
  code(file),
];
const replace = (file, see) => [
  "Replace everything in main.cpp with this.",
  GAME,
  { ...code(file), ...(see ? { see } : {}) },
];
const run = (see) => ["Press Ctrl+F5 to run it.", RUN, { see }];

const course = {
  "build-your-own-engine-1": {
    task: "Open your first window",
    goal: "Make a C++ project with two files and open your own empty window.",
    why: "Every game needs a window. Unity and Godot ask Windows for one too; here you do it yourself.",
    result: "A window with the title “My engine” that closes cleanly.",
    pre: [
      "Windows, and Visual Studio Community with “Desktop development with C++” (free)",
      "You know what a variable and a function are",
    ],
    custom: {
      name: "Empty Project",
      at: [["Create a new project", "Empty Project (C++)"]],
      panel: "Create a new project",
      docs: L + "windows/win32/learnwin32/creating-a-window",
      notes:
        "engine.h will hold your engine. main.cpp will hold the game that uses it. This course works on Windows only.",
      steps: [
        [
          "Open Visual Studio and choose “Create a new project”. Search for Empty Project, click the one with C++ and press Next.",
          "Create a new project ▸ Empty Project",
        ],
        [
          "Name it MyEngine and press Create.",
          "Configure your new project ▸ Project name",
        ],
        [
          "Press Ctrl+Shift+A, type main.cpp and press Add. Do the same again for engine.h.",
          "Project ▸ Add New Item",
          { see: "Both files are in Solution Explorer." },
        ],
        [
          "Open engine.h and replace everything in it with this. OnMessage is called when something happens to the window.",
          ENGINE,
          code("e1a.h"),
        ],
        below(
          "e1b.h",
          "Add this below it. The first function opens the window. The second one reads what Windows has to say, such as “the user closed the window”.",
        ),
        [
          "Open main.cpp and add this. It is your whole game for now.",
          GAME,
          code("m1.cpp"),
        ],
        run(
          "An empty white window. A black text window opens too; you can ignore it.",
        ),
      ],
      check:
        "A window named “My engine” opens, you can move it, and the program ends when you close it.",
      mistakes: [
        [
          "Visual Studio says it cannot open engine.h.",
          "The file has another name or is in another folder. Add it with Ctrl+Shift+A so it is next to main.cpp.",
        ],
        [
          "There is no Empty Project with C++ in the list.",
          "Open the Visual Studio Installer, press Modify and tick “Desktop development with C++”.",
        ],
      ],
    },
    q: [
      "choice",
      "What happens when a program stops reading its messages?",
      [
        "Windows says that it is not responding",
        "The window gets bigger",
        "The game runs faster",
      ],
      0,
      "Moving, closing and clicking all arrive as messages. If nobody reads them, the window is stuck.",
      5,
    ],
  },

  "build-your-own-engine-2": {
    task: "Count steady steps",
    goal: "Make the game take exactly 60 steps every second, on any computer.",
    why: "A fast computer goes around the loop more often than a slow one. Without a fixed step, the game would run at a different speed on each of them.",
    result: "The title of the window counts the seconds.",
    custom: {
      name: "engine.h",
      at: [["Solution Explorer", "Header Files", "engine.h"]],
      panel: "Solution Explorer",
      docs: L + "windows/win32/sysinfo/acquiring-high-resolution-time-stamps",
      notes:
        "Unity has the same idea: FixedUpdate. In Godot it is _physics_process.",
      steps: [
        below(
          "e2.h",
          "Add this at the end of engine.h. NextStep collects the time that has passed and pays it out in small, equal steps.",
        ),
        replace("m2.cpp"),
        run("The title says Seconds: 1, then Seconds: 2, and so on."),
        [
          "Hold the title bar with the mouse for five seconds, then let go.",
          "Your game",
          {
            see: "The counting stops and then goes on. The game does not race to catch up.",
          },
        ],
      ],
      check: "The number in the title goes up by one every second.",
      mistakes: [
        [
          "The number does not change.",
          "Check that ReadMessages and the inner while are both inside while (running).",
        ],
        [
          "After a pause the game jumps far ahead.",
          "The line with 0.25 is missing. It throws away waiting time that is too long.",
        ],
      ],
    },
    q: [
      "choice",
      "Why does every step have the same length?",
      [
        "So the game runs at the same speed on every computer",
        "So the window opens faster",
        "So the game uses less memory",
      ],
      0,
      "A slow computer takes several steps in one round, and a fast one waits. Both take 60 steps a second.",
      1,
    ],
  },

  "build-your-own-engine-3": {
    task: "Draw a moving box",
    goal: "Draw a green box that slides over a dark background without flickering.",
    why: "If you draw straight into the window, the player can see half-finished pictures. So you draw on a hidden canvas first and then copy it in one go.",
    result: "A green box that moves to the right and comes back on the left.",
    custom: {
      name: "main.cpp",
      at: [["Solution Explorer", "Source Files", "main.cpp"]],
      panel: "Solution Explorer",
      docs: L + "windows/win32/api/wingdi/nf-wingdi-bitblt",
      notes:
        "x goes to the right and y goes down. The point 0, 0 is the top left corner.",
      steps: [
        below(
          "e3a.h",
          "Add this at the end of engine.h. A Box has a place and a size. MakeCanvas makes the hidden canvas.",
        ),
        below(
          "e3b.h",
          "Add this below it. Clear fills the canvas, DrawBox draws on it, and Show copies it to the window.",
        ),
        replace("m3.cpp"),
        run("A green box slides to the right over dark blue."),
      ],
      check: "The box moves smoothly and leaves no trail.",
      mistakes: [
        [
          "The box leaves a long green trail.",
          "Clear is missing. Call it before you draw the box.",
        ],
        [
          "The window stays white.",
          "Call MakeCanvas after OpenWindow, and Show after drawing.",
        ],
      ],
    },
    q: [
      "order",
      "Put one picture of the game in order.",
      [
        "Clear the canvas",
        "Draw the boxes on the canvas",
        "Copy the canvas to the window",
      ],
      0,
      "First wipe, then draw, then show. The player only ever sees finished pictures.",
      3,
    ],
  },

  "build-your-own-engine-4": {
    task: "Move with the arrow keys",
    goal: "Let the player move the green box with the arrow keys.",
    why: "A game asks “is this key down now?” in every step. That gives smooth movement while the key is held.",
    result: "A box that moves in all directions while you hold a key.",
    custom: {
      name: "Build Solution",
      at: [["Build", "Build Solution"]],
      panel: "Menu bar",
      docs: L + "windows/win32/api/winuser/nf-winuser-getasynckeystate",
      notes:
        "Build Solution checks your code without starting the game. The shortcut is Ctrl+Shift+B.",
      steps: [
        below("e4.h"),
        replace("m4.cpp"),
        [
          "Build the project to check your typing.",
          "Build ▸ Build Solution",
          { see: "“Build succeeded” at the bottom of the window." },
        ],
        run("The box waits for you."),
        [
          "Hold the arrow keys, also two at the same time.",
          "Your game",
          { see: "The box moves, and stops when you let go." },
        ],
      ],
      check:
        "The box follows the arrow keys and stands still when you press nothing.",
      mistakes: [
        [
          "The box moves while you type in another program.",
          "The check with GetForegroundWindow is missing in KeyDown.",
        ],
        [
          "Nothing moves.",
          "Click the game window first. The black text window may be in front.",
        ],
      ],
    },
    q: [
      "choice",
      "The speed is 240. How far does the box move in one second?",
      ["240 pixels", "60 pixels", "4 pixels"],
      0,
      "Each step moves 240 ÷ 60 = 4 pixels, and there are 60 steps in a second.",
      2,
    ],
  },

  "build-your-own-engine-5": {
    task: "Add solid walls",
    goal: "Put walls in the level and stop the player exactly at their edge.",
    why: "This is the smallest version of a physics engine: move, look for an overlap, and push the player back out.",
    result: "A small room with two walls that nobody can walk through.",
    custom: {
      name: "Error List",
      at: [["View", "Error List"]],
      panel: "Menu bar",
      docs: L + "visualstudio/ide/reference/error-list-window",
      notes:
        "If something does not build, open the Error List and start with the first line. The others often come from the same mistake.",
      steps: [
        below(
          "e5.h",
          "Add this at the end of engine.h. Touching tells you if two boxes overlap. MoveBox moves one box and pushes it out of the walls.",
        ),
        replace("m5.cpp"),
        run("A room with four outer walls and two walls inside."),
        [
          "Walk against a wall, and then along it.",
          "Your game",
          { see: "The box stops at the edge and still slides along the wall." },
        ],
      ],
      check: "The box never enters a wall, and never gets stuck on one.",
      mistakes: [
        [
          "The box jumps to the other side of a wall.",
          "Move x and check the walls first. Only then move y and check again.",
        ],
        [
          "A fast box goes through a thin wall.",
          "One step is longer than the wall is wide. Make the wall thicker or the speed lower.",
        ],
      ],
    },
    q: [
      "choice",
      "Why does MoveBox move x and y one after the other?",
      [
        "So it knows which side was hit and can still slide",
        "So the code runs twice as fast",
        "So the player cannot move diagonally",
      ],
      0,
      "If the x move causes the overlap, only x is corrected. The y move goes on, so the box slides along the wall.",
      1,
    ],
  },

  "build-your-own-engine-6": {
    task: "Add coins with a sound",
    goal: "Collect coins that make a short sound, and make a version you can share.",
    why: "A sound is only a long list of numbers. You can calculate them, so you do not need a sound file.",
    result: "A small finished game that runs on your own engine.",
    custom: {
      name: "Release",
      at: [["Toolbar", "Solution Configurations", "Release"]],
      panel: "Toolbar",
      docs: L + "visualstudio/ide/understanding-build-configurations",
      notes:
        "Debug is for finding mistakes. Release is smaller and faster, and it is the one to share. Other computers may first need the free Visual C++ Redistributable from Microsoft.",
      steps: [
        below(
          "e6.h",
          "Add this at the end of engine.h. PlayTone writes a small sound into memory and hands it to Windows.",
        ),
        replace("m6.cpp"),
        run("A yellow coin at the top right."),
        [
          "Walk to the coin.",
          "Your game",
          {
            see: "You hear a short tone, the title counts, and the coin jumps to another place.",
          },
        ],
        [
          "Change Debug to Release and press Ctrl+F5 again.",
          "Toolbar ▸ Release ▸ Start Without Debugging",
          {
            see: "The same game. Your file MyEngine.exe is in the folder x64\\Release.",
          },
        ],
      ],
      check: "Every coin makes a sound and adds one to the title.",
      mistakes: [
        [
          "You hear nothing.",
          "Check the volume of Windows. Then check that PlayTone is inside the if with Touching.",
        ],
        [
          "The game stops for a moment at every coin.",
          "SND_ASYNC is missing. Without it the game waits until the sound is over.",
        ],
      ],
    },
    q: [
      "choice",
      "What does the number 880 in PlayTone change?",
      [
        "How high the tone is",
        "How loud the tone is",
        "How long the tone lasts",
      ],
      0,
      "It is the pitch: 880 waves in a second. A bigger number sounds higher.",
      2,
    ],
  },
};

for (const lesson of Object.values(course)) lesson.engines = ["custom"];
export default course;
