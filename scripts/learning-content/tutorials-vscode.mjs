// Tutorials: Visual Studio Code for Games. One web game grows from an empty
// folder to a finished ZIP. Shorthand is documented in common.mjs. Here a lesson
// has two different tasks: `second` is the other one.
// Every step was done in Visual Studio Code 1.148 on 26 December 2026 and filmed
// (scripts/videos/vscode). The videos show the same steps in the same order.
import * as c from "./vscode-code.mjs";

const D = "https://code.visualstudio.com/docs/";
const code = (lang, text, see) => ({
  code: [lang, text.trimEnd()],
  ...(see ? { see } : {}),
});
const js = (text, see) => code("javascript", text, see);
const html = (text, see) => code("html", text, see);
const json = (text, see) => code("json", text, see);
const run = (text, see) => code("shell", text, see);
const lines = (text, from, to) =>
  text
    .split("\n")
    .slice(from - 1, to)
    .join("\n");
const MAC = "On a Mac, press Cmd where a step says Ctrl.";
const TERMINAL = "Terminal";

const course = {
  "visual-studio-code-for-games-1": {
    task: "Install it and look around",
    goal: "Get VS Code, a free editor for code, and find its five main parts.",
    why: "Unity, Godot, Unreal and web games all use text files with code. One good editor works for all of them.",
    result: "VS Code is open, and you can find any command in it.",
    pre: [
      "A computer with Windows, macOS or Linux",
      "No programming knowledge is needed",
    ],
    vscode: {
      name: "Command Palette",
      at: [["View", "Command Palette"]],
      panel: "View menu",
      docs: D + "setup/windows",
      notes: MAC,
      steps: [
        [
          "Open code.visualstudio.com in your browser and press Download.",
          "Browser ▸ code.visualstudio.com",
        ],
        [
          "Run the file and press Next on each page. Keep the tick at “Add to PATH”.",
          "Setup",
        ],
        [
          "Open Visual Studio Code from the Start menu. Close the welcome page if you see one. You do not need an account.",
          "Start menu ▸ Visual Studio Code",
        ],
        [
          "Click the icons on the left one after the other: Explorer, Search, Source Control, Run and Debug, Extensions.",
          "Activity Bar",
          { see: "The side changes with each icon." },
        ],
        [
          "Press Ctrl+Shift+P and type “theme”. Press Esc to close the list.",
          "View ▸ Command Palette",
          { see: "A list of commands with this word." },
        ],
      ],
      check: "VS Code opens, and Ctrl+Shift+P shows the list of commands.",
      mistakes: [
        [
          "You installed Visual Studio, a much larger program with a purple icon.",
          "Both are by Microsoft, but they are different. The one for this course is Visual Studio Code, with a blue icon.",
        ],
        [
          "The icons on the left are missing.",
          "Choose View ▸ Appearance ▸ Activity Bar Position ▸ Default.",
        ],
      ],
    },
    q: [
      "choice",
      "You forgot where a command is. What is the fastest way to find it?",
      [
        "Press Ctrl+Shift+P and type a part of its name",
        "Install VS Code again",
        "Open every menu in turn",
      ],
      0,
      "The Command Palette lists everything that VS Code can do, with its shortcut beside it.",
      5,
    ],
    second: {
      task: "Make it comfortable",
      goal: "Set bigger letters, automatic saving and colours that you like.",
      why: "You will read code for hours. Letters that are too small make you tired and hide mistakes.",
      result: "VS Code looks the way you want, and you can undo each setting.",
      vscode: {
        name: "Settings",
        at: [["File", "Preferences", "Settings"]],
        panel: "File menu",
        docs: D + "configure/settings",
        notes: MAC,
        steps: [
          [
            "Open the settings, or press Ctrl+Comma.",
            "File ▸ Preferences ▸ Settings",
          ],
          [
            "Search for “editor font size” and write 18.",
            "Settings ▸ Editor: Font Size",
            { see: "The setting is saved at once. There is no OK button." },
          ],
          [
            "Search for “files.autoSave” and choose afterDelay.",
            "Settings ▸ Files: Auto Save",
          ],
          [
            "Press Ctrl+Shift+P and choose Preferences: Color Theme. Move with the arrow keys and press Enter.",
            "Command Palette ▸ Preferences: Color Theme",
            { see: "You see each theme before you choose it." },
          ],
          [
            "Open the settings again. Press the gear beside Auto Save and choose Reset Setting.",
            "Settings ▸ Files: Auto Save ▸ Gear",
            {
              see: "Auto Save is off again. In this course you save with Ctrl+S, so you see when it happens.",
            },
          ],
        ],
        check: "Code is easy to read from your normal place at the desk.",
        mistakes: [
          [
            "The letters of the menus are still small.",
            "Font Size changes only the code. Press Ctrl and plus to make everything bigger, and Ctrl and minus to make it smaller.",
          ],
          [
            "You cannot find a setting.",
            "Empty the search box first. It still holds your last search.",
          ],
        ],
      },
      q: [
        "truefalse",
        "A setting that you changed can be put back without knowing its old value.",
        ["True", "False"],
        0,
        "Press the gear beside the setting and choose Reset Setting.",
        5,
      ],
    },
  },

  "visual-studio-code-for-games-2": {
    task: "Make a folder and a page",
    goal: "Make a project folder with a web page and open the page inside VS Code.",
    why: "A project in VS Code is just a folder. If you open the whole folder, VS Code knows which files belong together.",
    result: "Your own page with a heading, open in a tab of VS Code.",
    vscode: {
      name: "Open Folder",
      at: [["File", "Open Folder"]],
      panel: "File menu",
      docs: D + "editing/workspaces/workspace-trust",
      notes:
        "The page opens in the browser that is built into VS Code. Your normal browser works too: open index.html with a double click.",
      steps: [
        [
          "Make an empty folder named star-game on your computer. In VS Code, open it.",
          "File ▸ Open Folder",
          { see: "The Explorer shows the name of your folder." },
        ],
        [
          "VS Code opens it in Restricted Mode. Press Manage, then Trust. Do this only with folders whose code you know.",
          "Restricted Mode ▸ Manage",
        ],
        ["Press New File and name it index.html.", "Explorer ▸ New File"],
        [
          "Type an exclamation mark and press Tab. VS Code writes an empty page. Press Esc when it is done.",
          "index.html",
        ],
        [
          "Change the title to Star game and write a heading between the body tags. Save with Ctrl+S.",
          "index.html",
          html(c.page1),
        ],
        [
          "Right-click index.html and open it in the browser of VS Code.",
          "Explorer ▸ index.html ▸ Open in Integrated Browser",
          { see: "A white page with “My star game”." },
        ],
      ],
      check: "The page shows your heading, and the tab is named Star game.",
      mistakes: [
        [
          "Nothing happens after the exclamation mark.",
          "The file name must end with .html, and the mark must stand alone in the empty file.",
        ],
        [
          "The page is empty.",
          "The file was not saved. A dot on the tab means unsaved. Press Ctrl+S.",
        ],
      ],
    },
    q: [
      "choice",
      "When should you trust a folder?",
      [
        "When you wrote the code or know who did",
        "Always, so that the message goes away",
        "Never, not even your own",
      ],
      0,
      "A trusted folder may run code on your computer. In Restricted Mode you can still read it.",
      2,
    ],
    second: {
      task: "Draw the player with a script",
      goal: "Write a script that draws the player and change it while you watch.",
      why: "The page only holds things. The script tells them what to do.",
      result: "A purple bar on a dark field, with the code beside it.",
      vscode: {
        name: "Split Right",
        at: [["Tab of game.js", "Split Right"]],
        panel: "Tab of game.js",
        docs: D + "debugtest/integrated-browser",
        notes: "Ctrl+B hides and shows the Explorer when you need more room.",
        steps: [
          ["Make a second file and name it game.js.", "Explorer ▸ New File"],
          [
            "Paste this code and save. It finds the drawing area, describes the player and draws it.",
            "game.js",
            js(c.game1),
          ],
          [
            "In index.html, replace the heading with these two lines. The canvas has to come first.",
            "index.html",
            html(lines(c.page2, 9, 10)),
          ],
          [
            "Right-click index.html and open it again.",
            "Explorer ▸ index.html ▸ Open in Integrated Browser",
            { see: "A purple bar near the bottom of a dark field." },
          ],
          [
            "Right-click the tab of game.js and choose Split Right. Change x from 290 to 40, save, and press Reload above the game.",
            "Tab of game.js ▸ Split Right",
            { see: "The bar is on the left." },
          ],
        ],
        check: "The bar moves when you change x, save and reload.",
        mistakes: [
          [
            "The field is dark, but there is no bar.",
            "The name in the script line has to be exactly the name of the file, with the same capital letters.",
          ],
          [
            "There is no dark field.",
            "Check that the canvas line is between the body tags and that index.html was saved.",
          ],
        ],
      },
      q: [
        "choice",
        "Why does the canvas line come before the script line?",
        [
          "The script looks for the canvas as soon as it starts",
          "The lines are in the order of the alphabet",
          "The canvas is bigger",
        ],
        0,
        "The browser reads a page from top to bottom. A script cannot find something that is not there yet.",
        3,
      ],
    },
  },

  "visual-studio-code-for-games-3": {
    task: "Split the code into files",
    goal: "Put the player, the star and the game into three small scripts.",
    why: "In one long script you search for everything. With one script for each thing you know where to look.",
    result: "A game you can play: catch the falling stars.",
    vscode: {
      name: "New Folder",
      at: [["Explorer", "New Folder"]],
      panel: "Explorer",
      docs: D + "editing/codebasics",
      notes:
        "Unity and Godot projects work the same way: one folder for scripts, and one script for each kind of thing.",
      steps: [
        [
          "Press New Folder and name it scripts. Drag game.js into it.",
          "Explorer ▸ New Folder",
        ],
        [
          "Click the folder, make player.js in it, paste this and save.",
          "Explorer ▸ scripts ▸ player.js",
          js(c.player),
        ],
        [
          "Make star.js in the same folder, paste this and save.",
          "Explorer ▸ scripts ▸ star.js",
          js(c.star),
        ],
        [
          "Open game.js, replace everything with this and save.",
          "Explorer ▸ scripts ▸ game.js",
          js(c.game3),
        ],
        [
          "In index.html, replace the script line with these three. game.js is last, because it uses the others.",
          "index.html",
          html(lines(c.page3, 10, 12)),
        ],
        [
          "Open index.html in the browser and play with the left and right arrow keys.",
          "Explorer ▸ index.html ▸ Open in Integrated Browser",
          { see: "Stars fall, and each one you catch gives a point." },
        ],
      ],
      check: "You can catch a star, and the number goes up.",
      mistakes: [
        [
          "The field stays dark.",
          "One of the three names in index.html is wrong, or a script is not in the folder scripts.",
        ],
        [
          "The arrow keys do nothing.",
          "Click in the game once. The keys go to the part of the window that you clicked last.",
        ],
      ],
    },
    q: [
      "choice",
      "Where would you put the code of a new enemy?",
      [
        "In a new script, enemy.js",
        "At the end of player.js",
        "Into index.html",
      ],
      0,
      "One script for each thing keeps every script short and easy to find.",
      2,
    ],
    second: {
      task: "Find your way in the code",
      goal: "Jump to any file, function or word, and rename something everywhere at once.",
      why: "In a real project you read code far more often than you write it.",
      result: "All scripts are connected, and fall is now called fallSpeed.",
      vscode: {
        name: "Go to Definition",
        at: [["Go", "Go to Definition"]],
        panel: "Go menu",
        docs: D + "editing/editingevolved",
        notes: MAC,
        steps: [
          [
            "Make jsconfig.json next to index.html, paste this and save. It says that the scripts belong together and should be checked.",
            "Explorer ▸ New File",
            json(c.jsconfig),
          ],
          ["Press Ctrl+P, type game.js and press Enter.", "Go ▸ Go to File"],
          [
            "Click starIsCaught in line 9 and press F12. Press Alt+Left to come back.",
            "game.js ▸ starIsCaught",
            { see: "star.js opens at the function." },
          ],
          [
            "Press Ctrl+Shift+F and type score.",
            "Search",
            { see: "Every line with this word, in every file." },
          ],
          [
            "Open star.js and click fall in line 1. Press F2, type fallSpeed and press Enter. Save.",
            "star.js ▸ fall",
            { see: "The name changed in line 9 too." },
          ],
        ],
        check:
          "F12 on starIsCaught opens star.js, and the word fall is gone from line 9.",
        mistakes: [
          [
            "F12 says that no definition was found.",
            "jsconfig.json has another name or is in the folder scripts. It belongs next to index.html.",
          ],
          [
            "After the rename the star does not fall.",
            "Save all files with File ▸ Save All. One of them still has the old name.",
          ],
        ],
      },
      q: [
        "choice",
        "Why is F2 better than search and replace for a new name?",
        [
          "It changes only this thing, not other words with the same letters",
          "It is the only way that works",
          "It makes the game faster",
        ],
        0,
        "Search and replace would turn “falling” into “fallSpeeding”. Rename Symbol understands the code.",
        5,
      ],
    },
  },

  "visual-studio-code-for-games-4": {
    task: "Install a spell checker",
    goal: "Add one extension, and check who made it before you do.",
    why: "VS Code is small at first. Extensions add what you need, but each one is a program from someone else.",
    result: "Wrong words in your comments get a blue line.",
    pre: ["The star game from lesson 3", "An internet connection"],
    vscode: {
      name: "Extensions",
      at: [["Activity Bar", "Extensions"]],
      panel: "Activity Bar",
      docs: D + "configure/extensions/extension-marketplace",
      notes:
        "The extension in this task is Code Spell Checker by Street Side Software. It is free and checks English at first.",
      steps: [
        [
          "Open Extensions, or press Ctrl+Shift+X.",
          "Activity Bar ▸ Extensions",
        ],
        ["Type “code spell checker” in the search box.", "Extensions ▸ Search"],
        [
          "Click the one by Street Side Software. Look for the tick of a verified publisher, the number of downloads and the last update.",
          "Extensions ▸ Code Spell Checker",
        ],
        [
          "Press Install. If you trust the publisher, say so.",
          "Code Spell Checker ▸ Install",
        ],
        [
          "Open player.js and write this as the first line. Click the wrong word, press Ctrl+Full stop and take the first suggestion. Save.",
          "scripts ▸ player.js",
          js(
            "// The player moves left and rihgt.",
            "“rihgt” gets a blue line and becomes “right”.",
          ),
        ],
      ],
      check: "A wrong word in a comment gets a blue line.",
      mistakes: [
        [
          "There is no Install button, only Disable and Uninstall.",
          "It is already installed. That is fine.",
        ],
        [
          "A right word is marked.",
          "Press Ctrl+Full stop on it and add it to the settings of this project.",
        ],
      ],
    },
    q: [
      "choice",
      "Two extensions do the same. Which one do you choose?",
      [
        "The one from a verified publisher with a recent update",
        "The one with the nicest picture",
        "Both, to be safe",
      ],
      0,
      "Extensions can do everything that you can do on your computer, so it matters who made them.",
      3,
    ],
    second: {
      task: "Choose extensions for your engine",
      goal: "Find the right extension for your game engine and suggest it to your team.",
      why: "VS Code does not know Godot or Roblox by itself. With the right extension it knows their words and shows mistakes.",
      result: "Your project suggests its extensions to everyone who opens it.",
      vscode: {
        name: "Add to Workspace Recommendations",
        at: [["Extensions", "Gear", "Add to Workspace Recommendations"]],
        panel: "Extensions",
        docs: D + "configure/extensions/extension-marketplace",
        notes:
          "Godot: godot-tools. Unity: Unity by Microsoft. Unreal: C/C++ by Microsoft. Roblox: Luau Language Server.",
        steps: [
          [
            "Open Extensions and type the name of your engine, such as godot-tools.",
            "Activity Bar ▸ Extensions",
          ],
          [
            "Open its page and check who made it, how many people use it and when it was last changed.",
            "Extensions ▸ godot-tools",
          ],
          [
            "Press the gear and add it to the recommendations. You do not have to install it for that.",
            "godot-tools ▸ Gear ▸ Add to Workspace Recommendations",
          ],
          [
            "Open the new file extensions.json in the folder .vscode.",
            "Explorer ▸ .vscode ▸ extensions.json",
            json(
              '{\n  "recommendations": [\n    "geequlim.godot-tools"\n  ]\n}',
              "Everyone who opens this folder gets the tip.",
            ),
          ],
          [
            "Type @installed in the search box. Right-click the spell checker, choose Disable (Workspace) and press Restart Extensions.",
            "Extensions ▸ @installed",
            { see: "It is off in this project and still on in others." },
          ],
        ],
        check: "extensions.json lists the extension of your engine.",
        mistakes: [
          [
            "Many extensions have the name of your engine.",
            "Read the guide of the engine. It names the one that its makers suggest.",
          ],
          [
            "You miss the spell checker now.",
            "Right-click it again and choose Enable (Workspace).",
          ],
        ],
      },
      q: [
        "truefalse",
        "A friend opens your folder. VS Code installs all recommended extensions without asking.",
        ["True", "False"],
        1,
        "VS Code only suggests them. Your friend decides.",
        4,
      ],
    },
  },

  "visual-studio-code-for-games-5": {
    task: "Run your first commands",
    goal: "Move between folders and make a new one, only by writing.",
    why: "Many tools for games have no window. You start them by writing their name in a terminal.",
    result: "A new folder named tools, made with a command.",
    vscode: {
      name: "New Terminal",
      at: [["Terminal", "New Terminal"]],
      panel: "Terminal menu",
      docs: D + "terminal/getting-started",
      notes:
        "These commands work in PowerShell on Windows and in the terminals of macOS and Linux.",
      steps: [
        [
          "Open a terminal. The key for it is Ctrl with the key above Tab.",
          "Terminal ▸ New Terminal",
          { see: "The line shows the folder of your project." },
        ],
        [
          "Write ls and press Enter.",
          TERMINAL,
          run("ls", "The files of your project."),
        ],
        [
          "Go into the folder scripts, look at it and come back. Two dots mean one folder up.",
          TERMINAL,
          run("cd scripts\nls\ncd .."),
        ],
        [
          "Make a folder for the next task.",
          TERMINAL,
          run("mkdir tools", "The Explorer shows it too."),
        ],
        [
          "Press the up arrow to see your older commands. Write clear to empty the window. Then write a wrong name and read the message.",
          TERMINAL,
          run("clear\ncd script", "A red message: the path does not exist."),
        ],
      ],
      check: "There is a folder tools, and you are still in star-game.",
      mistakes: [
        [
          "It says that the path does not exist.",
          "Write the first letters and press Tab. The terminal writes the rest, without mistakes.",
        ],
        [
          "You do not know where you are.",
          "Read the start of the line, or write pwd.",
        ],
      ],
    },
    q: [
      "choice",
      "What does cd .. do?",
      [
        "It goes to the folder above",
        "It deletes the folder",
        "It closes the terminal",
      ],
      0,
      "cd means change directory. Two dots are the short name of the folder above.",
      3,
    ],
    second: {
      task: "Run a small tool",
      goal: "Write a tool that makes places for stars, and let it run again by itself.",
      why: "Small tools save work: they can make levels, count words or change a hundred files.",
      result: "A tool that prints as many star places as you ask for.",
      pre: ["Node.js, free from nodejs.org", "Run your first commands"],
      vscode: {
        name: "Terminal",
        at: [["Terminal", "New Terminal"]],
        panel: "Terminal menu",
        docs: "https://nodejs.org/en/learn/command-line/run-nodejs-scripts-from-the-command-line",
        notes:
          "Node.js runs JavaScript without a browser. Close VS Code and open it again after you install it.",
        steps: [
          [
            "Ask for the version of Node.js.",
            TERMINAL,
            run("node --version", "A number, such as v24."),
          ],
          [
            "Make the file tools/stars.js, paste this and save.",
            "Explorer ▸ New File",
            js(c.stars),
          ],
          [
            "Run it. The 5 at the end tells how many stars you want.",
            TERMINAL,
            run("node tools/stars.js 5", "Five lines with places."),
          ],
          [
            "Run it with --watch. Then change Star to Star number in the script and save.",
            TERMINAL,
            run(
              "node --watch tools/stars.js 5",
              "The tool runs again each time you save.",
            ),
          ],
          [
            "Click in the terminal and press Ctrl+C to stop it.",
            TERMINAL,
            { see: "You can write commands again." },
          ],
        ],
        check: "node tools/stars.js 3 prints exactly three lines.",
        mistakes: [
          [
            "The word node is not recognised.",
            "Node.js is not installed, or VS Code was open while you installed it. Close VS Code and open it again.",
          ],
          [
            "It says “Cannot find module”.",
            "You are in another folder. Go back to star-game with cd ..",
          ],
        ],
      },
      q: [
        "choice",
        "A program in the terminal does not end. What do you press?",
        ["Ctrl+C", "Ctrl+S", "The space bar"],
        0,
        "Ctrl+C stops nearly every program in a terminal.",
        5,
      ],
    },
  },

  "visual-studio-code-for-games-6": {
    task: "Pause the game with a breakpoint",
    goal: "Start the game with F5, stop it at one line and look at its values.",
    why: "Guessing why a game does something wrong takes hours. Looking inside takes minutes.",
    result: "The game stands still, and you see that the score is 0.",
    vscode: {
      name: "Start Debugging",
      at: [["Run", "Start Debugging"]],
      panel: "Run and Debug",
      docs: D + "debugtest/debugging",
      notes:
        "On a Mac and on Linux, write file:// with two slashes in launch.json, because the path already starts with one.",
      steps: [
        [
          "Make the file .vscode/launch.json, with the dot, paste this and save. It says what F5 starts.",
          "Explorer ▸ New File",
          json(c.launch),
        ],
        [
          "Open game.js and click left of the number 10, where the score goes up.",
          "scripts ▸ game.js ▸ line 10",
          { see: "A red dot. It is called a breakpoint." },
        ],
        [
          "Press F5, click in the game and catch a star.",
          "Run ▸ Start Debugging",
        ],
        [
          "Open Script under Variables and look for score. The yellow line has not run yet.",
          "Run and Debug ▸ Variables",
          { see: "The game stands still, and score is 0." },
        ],
        [
          "Press F10 to run one line.",
          "Run ▸ Step Over",
          { see: "score is 1." },
        ],
        [
          "Press F5 to go on. Click the red dot to remove it, and press Shift+F5 to end the game.",
          "Run ▸ Stop Debugging",
        ],
      ],
      check: "The game stops at line 10 each time you catch a star.",
      mistakes: [
        [
          "The dot turns grey and the game never stops.",
          "The address in launch.json has to start with file:/// or the debugger cannot match your files.",
        ],
        [
          "F5 only reloads the page.",
          "You clicked in the game before. Click in a script first, then press F5.",
        ],
      ],
    },
    q: [
      "choice",
      "The game stops at a yellow line. Has this line run already?",
      ["No, it runs next", "Yes, just now", "Only half of it"],
      0,
      "A breakpoint stops the game before its line. That is why the score was still 0.",
      4,
    ],
    second: {
      task: "Follow one value",
      goal: "Watch a value change, and stop only when something interesting happens.",
      why: "A game draws 60 pictures each second. You do not want to stop in each of them.",
      result: "The game stops only when the star is near the bottom.",
      vscode: {
        name: "Edit Breakpoint",
        at: [["Red dot", "Edit Breakpoint"]],
        panel: "Left of the line numbers",
        docs: D + "debugtest/debugging",
        notes:
          "Visual Studio for Unity has the same three things: Watch, conditions and tracepoints.",
        steps: [
          [
            "Open star.js, click left of the number 9 and press F5.",
            "scripts ▸ star.js ▸ line 9",
            { see: "The game stops at once. This line runs in every frame." },
          ],
          [
            "Point at Watch, press the plus and write star.y.",
            "Run and Debug ▸ Watch",
          ],
          [
            "Press F5 a few times.",
            "Run ▸ Continue",
            { see: "star.y gets a little bigger each time. The star falls." },
          ],
          [
            "Right-click the red dot, choose Edit Breakpoint, write this and press Enter. Press F5.",
            "Red dot ▸ Edit Breakpoint",
            js(
              "star.y > 300",
              "The game runs and stops when the star is near the bottom.",
            ),
          ],
          [
            "Remove the dot. Right-click left of the number 4, choose Add Logpoint, write this and press Enter. Press F5, then Ctrl+Shift+Y.",
            "Left of line 4 ▸ Add Logpoint",
            code(
              "text",
              "star was at {star.x}",
              "Each new star writes a line, and the game goes on.",
            ),
          ],
          [
            "End the game with Shift+F5 and remove all breakpoints.",
            "Run ▸ Remove All Breakpoints",
          ],
        ],
        check: "The Debug Console shows a line for each new star.",
        mistakes: [
          [
            "Watch says “not available”.",
            "The game is running. Values can be read only while it stands still.",
          ],
          [
            "The condition never stops the game.",
            "Look for a typing mistake. A name that does not exist never becomes true.",
          ],
        ],
      },
      q: [
        "choice",
        "You want to see values without stopping the game. What do you add?",
        ["A logpoint", "A breakpoint", "A new branch"],
        0,
        "A logpoint writes a message and lets the game go on. You need not change your script for it.",
        5,
      ],
    },
  },

  "visual-studio-code-for-games-7": {
    task: "Fix what VS Code underlines",
    goal: "Make two mistakes on purpose, read the messages and repair them.",
    why: "A message tells you the file, the line and the reason. Who reads it slowly is done quickly.",
    result: "An empty list of problems.",
    vscode: {
      name: "Problems",
      at: [["View", "Problems"]],
      panel: "View menu",
      docs: D + "nodejs/working-with-javascript",
      notes:
        "VS Code checks these scripts because of jsconfig.json from lesson 3.",
      steps: [
        [
          "Open game.js. In line 23, change fillRect to filRect.",
          "scripts ▸ game.js ▸ line 23",
          { see: "A red line, and the file is red in the Explorer." },
        ],
        [
          "Press Ctrl+Shift+M and read the message.",
          "View ▸ Problems",
          {
            see: "“Property 'filRect' does not exist … Did you mean 'fillRect'?”",
          },
        ],
        [
          "Click the message. Press Ctrl+Full stop on the word and choose Change spelling to 'fillRect'.",
          "Problems ▸ The message",
        ],
        [
          "Delete the } at the start of line 12, before else.",
          "scripts ▸ game.js ▸ line 12",
          {
            see: "One missing bracket gives two messages, and the second one is far below.",
          },
        ],
        [
          "Start with the first message. Press Ctrl+Z to take the change back, and save.",
          "Edit ▸ Undo",
          { see: "The list is empty." },
        ],
      ],
      check: "Problems shows no messages, and the game still runs.",
      mistakes: [
        [
          "There is no red line.",
          'Look for jsconfig.json next to index.html. It has to contain "checkJs": true.',
        ],
        [
          "Many messages appear, and you do not know where to start.",
          "Repair only the first one. The others often disappear with it.",
        ],
      ],
    },
    q: [
      "choice",
      "You see seven messages at once. Which one do you read first?",
      ["The first one", "The longest one", "The last one"],
      0,
      "One mistake at the top can confuse VS Code for the rest of the file.",
      4,
    ],
    second: {
      task: "Find an error in the running game",
      goal: "Find a mistake that shows only while the game runs.",
      why: "Every line can be right and the game can still be wrong. Then the running game tells you more than the editor.",
      result: "You found the missing script from one red message.",
      vscode: {
        name: "Debug Console",
        at: [["View", "Debug Console"]],
        panel: "View menu",
        docs: D + "nodejs/browser-debugging",
        notes:
          "Unity has the Console, Godot has the Debugger and Roblox Studio has the Output window. All show the kind, the reason and the place.",
        steps: [
          [
            "Open index.html, click the line of star.js and press Ctrl+Shift+K. The line is gone. Save.",
            "index.html ▸ line 11",
            { see: "VS Code underlines nothing." },
          ],
          [
            "Press F5.",
            "Run ▸ Start Debugging",
            { see: "The field stays dark." },
          ],
          [
            "Press Ctrl+Shift+Y and read the red message: the kind, the reason, then the place.",
            "View ▸ Debug Console",
            code(
              "text",
              "Uncaught ReferenceError: newStar is not defined\n    at game.js:37",
            ),
          ],
          [
            "Click the place on the right. Then ask: where is newStar written, and who loads that file?",
            "Debug Console ▸ game.js:37",
            {
              see: "The line itself is right. The page does not load star.js.",
            },
          ],
          [
            "Press Shift+F5. Put the line back below player.js and save.",
            "index.html",
            html('<script src="scripts/star.js"></script>'),
          ],
          [
            "Press F5 again.",
            "Run ▸ Start Debugging",
            { see: "The game runs." },
          ],
        ],
        check: "The game runs, and the Debug Console has no red message.",
        mistakes: [
          [
            "The Debug Console is empty.",
            "It shows messages only for a game that you started with F5.",
          ],
          [
            "You change the line that the message names, and nothing gets better.",
            "The message names the line where it was noticed. The reason can be in another file.",
          ],
        ],
      },
      q: [
        "choice",
        "The message says “newStar is not defined”. What is most likely?",
        [
          "The script with newStar was not loaded, or the name is misspelled",
          "The computer is too slow",
          "The star is outside the screen",
        ],
        0,
        "“Not defined” means that nobody has told the browser what this name is.",
        3,
      ],
    },
  },

  "visual-studio-code-for-games-8": {
    task: "Tidy a script",
    goal: "Let VS Code put every space and every line in the right place.",
    why: "Tidy code shows at once what belongs together. And nobody has to argue about spaces.",
    result: "Your scripts tidy themselves each time you save.",
    vscode: {
      name: "Format Document",
      at: [["Right-click in the script", "Format Document"]],
      panel: "Script",
      docs: D + "editing/codebasics",
      notes:
        "VS Code can format JavaScript, HTML and JSON by itself. For GDScript, C# or Luau you need the extension of that language.",
      steps: [
        [
          "Make colours.js in the folder scripts, paste this and save. It works, but it is hard to read.",
          "Explorer ▸ scripts ▸ colours.js",
          js(c.messy),
        ],
        [
          "Press Shift+Alt+F.",
          "Right-click ▸ Format Document",
          js(c.tidyFixed, "The same code, but easy to read."),
        ],
        [
          "Open the settings, search for “editor.formatOnSave” and tick the box.",
          "Settings ▸ Editor: Format On Save",
        ],
        [
          "Add some spaces at the start of line 4 and save.",
          "scripts ▸ colours.js ▸ line 4",
          { see: "The line jumps back into place." },
        ],
      ],
      check: "A line with too many spaces is right again after Ctrl+S.",
      mistakes: [
        [
          "VS Code says that there is no formatter.",
          "Install the extension for this language, or check that the file name has the right ending.",
        ],
        [
          "Nothing changes when you save.",
          "There is a mistake in the script. Look at Problems first.",
        ],
      ],
    },
    q: [
      "truefalse",
      "After formatting, the game does something else than before.",
      ["True", "False"],
      1,
      "Formatting changes only spaces and line breaks. The computer does not care about them here.",
      2,
    ],
    second: {
      task: "Write faster with four shortcuts",
      goal: "Copy, move, comment out and change many words at once, and give each star a colour.",
      why: "Your ideas are faster than your fingers. A few shortcuts close the gap.",
      result: "Every new star has one of three colours.",
      vscode: {
        name: "Copy Line Down",
        at: [["Selection", "Copy Line Down"]],
        panel: "Selection menu",
        docs: D + "editing/codebasics",
        notes:
          "On a Mac: Option in place of Alt, and Cmd in place of Ctrl. The menu Selection shows all of these shortcuts.",
        steps: [
          [
            "In index.html, click the line of star.js and press Shift+Alt+Down. Change star to colours in the copy and save.",
            "index.html ▸ line 11",
            html(lines(c.page8, 10, 13)),
          ],
          [
            "In colours.js, double-click list. Press Ctrl+D twice, type colours and save.",
            "scripts ▸ colours.js",
            js(c.colours, "All three places changed together."),
          ],
          [
            "In star.js, give the star a colour and choose a new one in newStar. Alt+Up moves the new line up. Save.",
            "scripts ▸ star.js",
            js(lines(c.star8, 1, 7)),
          ],
          [
            "In game.js, click line 22 and press Ctrl+Slash. Write the new line below it and save.",
            "scripts ▸ game.js ▸ line 22",
            js(
              lines(c.game8, 22, 23),
              "The old line is grey. It is kept, but it does not run.",
            ),
          ],
          [
            "Press F5 and catch some stars.",
            "Run ▸ Start Debugging",
            { see: "Yellow, pink and green stars." },
          ],
        ],
        check: "The stars have different colours.",
        mistakes: [
          [
            "The game stays dark, and the message names randomColour.",
            "index.html has to load colours.js before game.js.",
          ],
          [
            "Ctrl+D also selected a word you did not want.",
            "Press Ctrl+U to take back the last one.",
          ],
        ],
      },
      q: [
        "choice",
        "What does Ctrl+Slash do to a line of code?",
        [
          "It turns the line into a comment, so it does not run",
          "It deletes the line",
          "It copies the line",
        ],
        0,
        "The line stays there for later. Press Ctrl+Slash again to bring it back.",
        4,
      ],
    },
  },

  "visual-studio-code-for-games-9": {
    task: "Save your first version",
    goal: "Turn your folder into a Git repository and save the first version.",
    why: "With Git you can go back to every version that worked. You never need folders named “final 2” again.",
    result: "One commit with all files of your game.",
    pre: ["Git, free from git-scm.com", "The star game from lesson 8"],
    vscode: {
      name: "Initialize Repository",
      at: [["Source Control", "Initialize Repository"]],
      panel: "Source Control",
      docs: D + "sourcecontrol/intro-to-git",
      notes:
        "Everything stays on your computer. The button Publish Branch would send it to GitHub. You do not need it here.",
      steps: [
        [
          "Ask for the version of Git.",
          TERMINAL,
          run("git --version", "A number, such as 2.56."),
        ],
        [
          "Tell Git your name and email, once for this computer. They are saved in every version, so take ones that others may see.",
          TERMINAL,
          run(
            'git config --global user.name "Your Name"\ngit config --global user.email "you@example.com"',
          ),
        ],
        [
          "Open Source Control and press Initialize Repository.",
          "Source Control ▸ Initialize Repository",
          { see: "All files are listed with a U. They are new to Git." },
        ],
        [
          "Write “First playable version” in the box at the top.",
          "Source Control ▸ Message",
        ],
        [
          "Press Commit. VS Code asks to include all changes. Press Yes.",
          "Source Control ▸ Commit",
          { see: "The list is empty." },
        ],
        [
          "Look at your commit in the terminal.",
          TERMINAL,
          run("git log", "Your message, your name and the time."),
        ],
      ],
      check: "git log shows “First playable version”.",
      mistakes: [
        [
          "Source Control says that Git is missing.",
          "Install Git from git-scm.com, close VS Code and open it again.",
        ],
        [
          "Git asks who you are.",
          "Do step 2 again and look for the quotation marks around your name.",
        ],
      ],
    },
    q: [
      "choice",
      "When is a good moment for a commit?",
      [
        "Each time something new works",
        "Once, when the game is finished",
        "Only when something is broken",
      ],
      0,
      "Small steps are easy to understand and easy to go back to.",
      5,
    ],
    second: {
      task: "See changes and go back",
      goal: "Look at a change, take it back, and try an idea in its own branch.",
      why: "You dare more when nothing can get lost.",
      result:
        "A branch with a bigger star, and a main version that still works.",
      vscode: {
        name: "Discard Changes",
        at: [["Source Control", "Discard Changes"]],
        panel: "Source Control",
        docs: D + "sourcecontrol/overview",
        notes:
          "Discard Changes throws your unsaved version away for good. Look at the change before you press it.",
        steps: [
          [
            "Open player.js, change the speed to 3200 and save.",
            "scripts ▸ player.js ▸ line 3",
          ],
          [
            "Open Source Control and click player.js.",
            "Source Control ▸ player.js",
            { see: "The old line is red, the new one is green." },
          ],
          [
            "Press the bent arrow beside the file and confirm.",
            "Source Control ▸ player.js ▸ Discard Changes",
            { see: "The speed is 320 again." },
          ],
          [
            "Click main at the bottom left, choose Create new branch and name it big-star.",
            "Status Bar ▸ main",
          ],
          [
            "In star.js, change size from 14 to 40 and save. Write “Try a bigger star” and commit.",
            "Source Control ▸ Commit",
          ],
          [
            "Click big-star at the bottom left and choose main.",
            "Status Bar ▸ big-star",
            { see: "The size is 14 again. The idea waits in its branch." },
          ],
        ],
        check: "In main the size is 14, and in big-star it is 40.",
        mistakes: [
          [
            "You cannot change the branch.",
            "You have changes that are not saved in Git. Commit or discard them first.",
          ],
          [
            "You committed in the wrong branch.",
            "That is not lost. Create a new branch from there, and read the guide about branches before you delete anything.",
          ],
        ],
      },
      q: [
        "choice",
        "You want to try something that may break the game. What do you do first?",
        [
          "Make a branch",
          "Copy the folder three times",
          "Delete the old version",
        ],
        0,
        "In a branch you can break everything. main stays as it was.",
        4,
      ],
    },
  },

  "visual-studio-code-for-games-10": {
    task: "Take in new code safely",
    goal: "Compare a new version of a script with yours before you use it.",
    why: "Code from a friend, a website or an AI can remove something you need. Compare first, then decide.",
    result: "Stars that get faster with each catch, and you know why.",
    vscode: {
      name: "Compare with Selected",
      at: [["Explorer", "Right-click", "Compare with Selected"]],
      panel: "Explorer",
      docs: D + "sourcecontrol/overview",
      notes:
        "You can also drag a file from your computer into the Explorer. In this app, Code Lab and My Code can import and download scripts.",
      steps: [
        [
          "Make new-game.js next to index.html, paste the new version and save.",
          "Explorer ▸ New File",
          js(c.game10),
        ],
        [
          "Right-click your own game.js and choose Select for Compare. Then right-click new-game.js and choose Compare with Selected.",
          "Explorer ▸ game.js ▸ Select for Compare",
        ],
        [
          "Read each green line and say what it does. Do not use lines that you do not understand.",
          "game.js ↔ new-game.js",
          {
            see: "Two new lines: one makes the star faster, one makes it slow again.",
          },
        ],
        [
          "Open your game.js, replace everything with the new version and save.",
          "scripts ▸ game.js",
        ],
        ["Delete new-game.js.", "Explorer ▸ new-game.js ▸ Delete"],
        [
          "Press F5 and play. Commit when it works.",
          "Run ▸ Start Debugging",
          { see: "The stars get faster and faster." },
        ],
      ],
      check: "After five stars the next one falls clearly faster.",
      mistakes: [
        [
          "Every line is coloured.",
          "You compared two different scripts, or one of them has other line ends. Select both again.",
        ],
        [
          "The new version does not work.",
          "Open Source Control and discard the change. Your last commit is back.",
        ],
      ],
    },
    q: [
      "choice",
      "An AI gives you a new version of your script. What do you do first?",
      [
        "Compare it with yours and read the changes",
        "Replace yours at once",
        "Delete your old version",
      ],
      0,
      "The comparison shows what was added and also what was quietly removed.",
      3,
    ],
    second: {
      task: "Make a ZIP to share",
      goal: "Pack the project into one file and test the copy.",
      why: "“It works on my computer” is not enough. Only an unpacked copy shows whether something is missing.",
      result: "star-game.zip, with everything that others need.",
      vscode: {
        name: "Terminal",
        at: [["Terminal", "New Terminal"]],
        panel: "Terminal menu",
        docs: "https://git-scm.com/docs/git-archive",
        notes:
          "Never put passwords or keys into a project that you share. A ZIP made by Git holds only what you committed.",
        steps: [
          [
            "Make README.md, paste this and save.",
            "Explorer ▸ New File",
            code("text", c.readme),
          ],
          [
            "Make .gitignore with this line and save. Git then leaves ZIP files out.",
            "Explorer ▸ New File",
            code("text", "*.zip"),
          ],
          [
            "Write “Explain how to play” and commit.",
            "Source Control ▸ Commit",
          ],
          [
            "Make the ZIP. HEAD means the last commit.",
            TERMINAL,
            run(
              "git archive -o star-game.zip HEAD",
              "star-game.zip is in the Explorer.",
            ),
          ],
          [
            "Look inside.",
            TERMINAL,
            run("tar -tf star-game.zip", "The names of all files."),
          ],
          [
            "Unpack it into an empty folder and open the index.html of the copy in your browser.",
            TERMINAL,
            run("mkdir ../test\ntar -xf star-game.zip -C ../test\nls ../test"),
          ],
        ],
        check: "The unpacked copy runs in a browser.",
        mistakes: [
          [
            "Your last change is not in the ZIP.",
            "You saved the file, but did not commit it. Commit and make the ZIP again.",
          ],
          [
            "It says “not a valid object name: HEAD”.",
            "There is no commit yet. Do lesson 9 first.",
          ],
        ],
      },
      q: [
        "choice",
        "Why do you unpack your own ZIP?",
        [
          "To see that nothing is missing",
          "To make it smaller",
          "Because Git needs it",
        ],
        0,
        "You test exactly what the others get, not your own folder.",
        6,
      ],
    },
  },

  "visual-studio-code-for-games-11": {
    task: "Edit a Godot game in VS Code",
    goal: "Open the folder of a Godot project and change a script.",
    why: "You keep the shortcuts, Git and the search from this course, and use them for your real game.",
    result: "A Godot game whose player is twice as fast.",
    pre: [
      "Godot, free from godotengine.org",
      "A Godot project. The VS Code page of this app can make one: 2D game (Godot)",
    ],
    practice: ["Open the VS Code page", "/vscode"],
    vscode: {
      name: "Open Folder",
      at: [["File", "Open Folder"]],
      panel: "File menu",
      docs: "https://docs.godotengine.org/en/stable/tutorials/editor/external_editor.html",
      notes:
        "Unity: open the folder that holds Assets. Unreal: open the folder with the .uproject file. The VS Code page of this app explains both. Roblox Studio keeps scripts inside the place, so copy them.",
      steps: [
        [
          "Open the folder that holds project.godot, not a folder inside it.",
          "File ▸ Open Folder",
        ],
        [
          "Search for godot-tools and install it. If it asks for the Godot program, you can select it or press Ignore.",
          "Extensions ▸ godot-tools",
        ],
        [
          "Open player.gd. Change only scripts here. Leave scenes, which end with .tscn, to Godot.",
          "Explorer ▸ player.gd",
          { see: "The script has colours." },
        ],
        [
          "Change the speed from 300 to 600 and save.",
          "player.gd ▸ line 3",
          code("gdscript", "const SPEED := 600.0"),
        ],
        [
          "Go back to Godot and press F5. It sees the change by itself.",
          "Godot ▸ Run Project",
          { see: "The player is twice as fast." },
        ],
      ],
      check: "The player in Godot moves with the speed from VS Code.",
      mistakes: [
        [
          "Godot still uses the old speed.",
          "Save the file in VS Code. Then click in the Godot window once, so that it looks for changes.",
        ],
        [
          "VS Code says that it cannot connect to Godot.",
          "Open the project in Godot first. Colours and saving work without it.",
        ],
      ],
    },
    q: [
      "choice",
      "Which folder of a Godot game do you open in VS Code?",
      [
        "The one that holds project.godot",
        "The one that holds only the scripts",
        "The one where Godot is installed",
      ],
      0,
      "From there VS Code sees all scripts, and the extension knows which project it is.",
      1,
    ],
    second: {
      task: "Open scripts from Godot",
      goal: "Set up Godot so that a double click on a script opens VS Code at the right line.",
      why: "When Godot shows an error, you want to be at that line with one click.",
      result: "Godot and VS Code work as one tool.",
      practice: ["Open the VS Code page", "/vscode"],
      vscode: {
        name: "Use External Editor",
        at: [["Godot", "Editor", "Editor Settings", "Text Editor", "External"]],
        panel: "Editor Settings of Godot",
        docs: "https://docs.godotengine.org/en/stable/tutorials/editor/external_editor.html",
        notes:
          "Unity has the same: Edit ▸ Preferences ▸ External Tools ▸ External Script Editor.",
        steps: [
          [
            "In Godot, open the Editor Settings.",
            "Godot ▸ Editor ▸ Editor Settings",
          ],
          [
            "Search for “external”, click External below Text Editor and tick Use External Editor.",
            "Editor Settings ▸ Text Editor ▸ External",
          ],
          [
            "Set Exec Path to the place of VS Code. On Windows it is one of these two.",
            "External ▸ Exec Path",
            code(
              "text",
              "C:/Program Files/Microsoft VS Code/Code.exe\nC:/Users/YOUR NAME/AppData/Local/Programs/Microsoft VS Code/Code.exe",
            ),
          ],
          [
            "Copy this into Exec Flags.",
            "External ▸ Exec Flags",
            code("text", "{project} --goto {file}:{line}:{col}"),
          ],
          [
            "Close the settings and press F5 to see that the game still runs.",
            "Godot ▸ Run Project",
          ],
          [
            "Double-click player.gd in the FileSystem of Godot.",
            "Godot ▸ FileSystem ▸ player.gd",
            { see: "VS Code opens the project and shows the script." },
          ],
        ],
        check: "A double click on a script in Godot opens it in VS Code.",
        mistakes: [
          [
            "Nothing opens.",
            "The path is wrong. Right-click the shortcut of VS Code, open its properties and copy the target without the quotation marks.",
          ],
          [
            "VS Code opens, but with an empty window.",
            "Exec Flags are missing or have a typing mistake. Copy them again.",
          ],
        ],
      },
      q: [
        "choice",
        "What does {line} in the Exec Flags stand for?",
        [
          "The number of the line that Godot wants to show",
          "The first line of the script",
          "The number of scripts",
        ],
        0,
        "Godot puts the real number there each time, so VS Code opens at the right place.",
        4,
      ],
    },
  },

  "visual-studio-code-for-games-12": {
    task: "Add a danger to your game",
    goal: "Plan, write, test and save a new part of the game by yourself.",
    why: "This is how real teams work: a branch, a small change, a test, a commit and a merge.",
    result: "A red box that takes all your points, merged into main.",
    pre: ["The star game from lesson 10, saved with Git"],
    vscode: {
      name: "Git: Merge",
      at: [["Command Palette", "Git: Merge"]],
      panel: "Command Palette",
      docs: D + "sourcecontrol/branches-worktrees",
      notes:
        "Try each step before you open the video. Look at it only when you are stuck.",
      steps: [
        [
          "Make a branch named danger. Your working game stays safe in main.",
          "Status Bar ▸ main ▸ Create new branch",
        ],
        [
          "Make danger.js in the folder scripts, paste this and save.",
          "Explorer ▸ scripts ▸ danger.js",
          js(c.danger),
        ],
        [
          "Load it in index.html, below star.js. Save.",
          "index.html ▸ line 12",
          html('<script src="scripts/danger.js"></script>'),
        ],
        [
          "In game.js, add two lines below moveStar and one line in draw, before the white text. Save.",
          "scripts ▸ game.js",
          js(
            "  // in update, below moveStar(seconds);\n  moveDanger(seconds);\n  if (dangerHits()) score = 0;\n\n  // in draw, before the white text\n  drawDanger();",
          ),
        ],
        [
          "Look at Problems. When it is empty, press F5 and play.",
          "Run ▸ Start Debugging",
          { see: "A red box falls. It takes your points when it hits you." },
        ],
        ["Write “Add a danger” and commit.", "Source Control ▸ Commit"],
        [
          "Go back to main. Press Ctrl+Shift+P, choose Git: Merge and then danger.",
          "Command Palette ▸ Git: Merge",
          { see: "The red box is in main too." },
        ],
      ],
      check: "In main, the red box falls and sets your points to zero.",
      mistakes: [
        [
          "The number of stars is red.",
          "drawDanger is below the line with “white”. It has to be above it, because it changes the colour of the pen.",
        ],
        [
          "The red box is missing in main.",
          "You changed the branch, but did not merge. Do the last step again.",
        ],
      ],
    },
    q: [
      "order",
      "Put the work of a team in the right order.",
      [
        "Make a branch",
        "Write and test the change",
        "Commit it",
        "Merge it into main",
      ],
      0,
      "First a safe place, then the work, then the commit. Only what works goes into main.",
      1,
    ],
    second: {
      task: "Check your work and share it",
      goal: "Give your game a version number and let somebody play it.",
      why: "A game is finished when somebody else can play it without your help.",
      result: "Version 1.0 of your game, tested by a real person.",
      vscode: {
        name: "Open Preview",
        at: [["Tab of README.md", "Open Preview"]],
        panel: "Tab of README.md",
        docs: D + "languages/markdown",
        notes:
          "This task is your final project. Keep the ZIP: it can go into your portfolio.",
        steps: [
          [
            "Play from the start and write down everything that annoys you.",
            "Run ▸ Start Debugging",
          ],
          [
            "Add this rule to README.md and save. Press Ctrl+Shift+V to see it as others do.",
            "README.md",
            code("text", "- Stay away from the red box."),
          ],
          [
            "Commit it. Then give this version a name.",
            TERMINAL,
            run("git tag v1.0"),
          ],
          [
            "Make the ZIP of that version.",
            TERMINAL,
            run(
              "git archive -o star-game-1.0.zip v1.0",
              "star-game-1.0.zip is in the Explorer.",
            ),
          ],
          [
            "Give it to one person and watch. Do not explain anything. Write down where they stop.",
            "Your notes",
          ],
          [
            "Change one thing because of that, commit it and make version 1.1.",
            TERMINAL,
            run("git tag v1.1\ngit archive -o star-game-1.1.zip v1.1"),
          ],
        ],
        check:
          "Somebody else unpacked your ZIP and played your game without help.",
        mistakes: [
          [
            "You explained the game while they played.",
            "Then you tested your explanation. Ask another person and stay quiet.",
          ],
          [
            "You want to change ten things now.",
            "Choose the one where they stopped the longest. The others can wait for version 1.2.",
          ],
        ],
      },
      q: [
        "choice",
        "What is a tag in Git?",
        [
          "A name for one exact version",
          "A copy of the project",
          "A message to your team",
        ],
        0,
        "With the tag v1.0 you find this version again, no matter how much you change later.",
        3,
      ],
    },
  },
};

export default Object.fromEntries(
  Object.entries(course).map(([id, { second, ...lesson }]) => [
    id,
    {
      engines: ["vscode"],
      ...lesson,
      second: { engines: ["vscode"], ...second },
    },
  ]),
);
