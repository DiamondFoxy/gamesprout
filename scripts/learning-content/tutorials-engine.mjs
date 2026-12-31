// Tutorials: Build Your Own Engine. A small 2D engine in JavaScript grows from an empty
// folder to ten files, and two games run on it. Shorthand is documented in common.mjs, and
// `second` is the other task of a lesson. Every step was done in Visual Studio Code on
// 31 December 2026 and filmed (scripts/videos/vscode). The videos show the same steps.
import { game5, loopSlow, projects } from "./sheep-engine.mjs";

const M = "https://developer.mozilla.org/en-US/docs/Web/API/";
const RUN = "Explorer ▸ index.html ▸ Open in Integrated Browser";
const AGAIN = "Browser tab ▸ Reload";
const pre = [
  "Visual Studio Code, which is free, on Windows, macOS or Linux",
  "You know variables, if and functions. Visual Studio Code for Games shows the editor",
];
const at = (file, more) => `Explorer ▸ ${file}${more ? " ▸ " + more : ""}`;
const js = (text) => ({ code: ["javascript", text.trimEnd()] });
const whole = (task, file) => js(projects[task].end[file]);
/** Lines of a finished file, from one text to another one, below the line `after`. */
const part = (task, file, first, last = first, after = "") => {
  const rows = projects[task].end[file].trimEnd().split("\n");
  const top = rows.findIndex((row) => row.includes(after));
  const a = rows.findIndex((row, n) => n >= top && row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last));
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${file}: ${first} … ${last}`);
  const lines = rows.slice(a, b + 1).join("\n");
  return { code: [file.endsWith("html") ? "html" : "javascript", lines] };
};
/** Loads a new part of the engine in the page. */
const load = (task, name, next) => [
  `In index.html, load it above ${next}. Save both files.`,
  at("index.html"),
  part(task, "index.html", `engine/${name}.js`),
];
const quiz = (question, right, wrong, why, place = 2) => [
  "choice",
  question,
  [right, ...wrong],
  0,
  why,
  place,
];
const task = ([title, goal, why, result], guide, q) => {
  const [name, where, docs, steps, check, mistakes, notes] = guide;
  return {
    ...{ task: title, goal, why, result, engines: ["vscode"], pre, q },
    vscode: {
      ...{ name, at: [where], panel: where[0], docs: M + docs },
      ...{ steps, check, mistakes },
      ...(notes ? { notes } : {}),
    },
  };
};

const tasks = [
  task(
    [
      "A page and a pen",
      "Make a page with a field to draw on, and the first two functions of your engine.",
      "Every engine begins with one small ability: it puts color on the screen. All else is built on top of it.",
      "A meadow with a barn, drawn by your own engine.",
    ],
    [
      "draw.js",
      ["Explorer", "engine", "draw.js"],
      "Canvas_API/Tutorial/Drawing_shapes",
      [
        [
          "Open an empty folder with File ▸ Open Folder. Make index.html in it, paste this and save. The canvas is the field, and two scripts will draw on it.",
          "Explorer ▸ New File",
          part("1-s1", "index.html", "<!DOCTYPE", "</html>"),
        ],
        [
          "Make the folder engine. Everything in it works for any game.",
          "Explorer ▸ New Folder",
        ],
        [
          "Make draw.js in it, paste this and save. The pen belongs to the engine, and clear is only a box as large as the field.",
          at("engine", "draw.js"),
          whole("1-s1", "engine/draw.js"),
        ],
        [
          "Make the folder game, and game.js in it. The game says what and where, and never touches the pen. Save.",
          at("game", "game.js"),
          whole("1-s1", "game/game.js"),
        ],
        [
          "Open the page. Right-click index.html for it.",
          RUN,
          { see: "Blue sky, green grass and a red barn." },
        ],
      ],
      "Change a number in game.js, save, and reload the page. The picture changes, and draw.js stays as it is.",
      [
        [
          "The field is dark and empty.",
          "A name is wrong. The folders are engine and game, and the page looks for engine/draw.js and game/game.js.",
        ],
        [
          "The barn is behind the grass or the sky.",
          "What is drawn later lies on top. Put clear first.",
        ],
      ],
      "X counts to the right and Y counts down. The corner at the top left is 0, 0.",
    ],
    quiz(
      "Why does game.js not use the pen itself?",
      "The engine can then change how it draws, and no game has to change",
      ["The pen only works once", "A game may not have variables"],
      "Unity and Godot do the same: you ask for a picture, and do not care how it gets to the screen.",
      4,
    ),
  ),
  task(
    [
      "Shapes, text and a sheep",
      "Let the engine draw circles and text, and make a sheep from a few shapes.",
      "A function for a sheep is written once and used a hundred times. That is how a few shapes become a world.",
      "Three sheep in front of the barn, and a title.",
    ],
    [
      "circle",
      ["Explorer", "engine", "draw.js", "circle"],
      "CanvasRenderingContext2D/arc",
      [
        [
          "Open draw.js. Add these two functions at the end, and save. A circle is an arc that goes all the way around.",
          at("engine", "draw.js"),
          {
            code: [
              "javascript",
              projects["1-s2"].end["engine/draw.js"]
                .slice(
                  projects["1-s2"].end["engine/draw.js"].indexOf(
                    "function circle",
                  ),
                )
                .trimEnd(),
            ],
          },
        ],
        [
          "Open game.js. Below the barn, add a sun and one function for a whole sheep. All its parts begin at x and y.",
          at("game", "game.js"),
          part("1-s2", "game/game.js", "circle(560", "}"),
        ],
        [
          "At the end, draw three sheep and the title. Save.",
          at("game", "game.js"),
          part("1-s2", "game/game.js", "drawSheep(100", "write("),
        ],
        [
          "Open the page.",
          RUN,
          { see: "A sun, three sheep and the words Dot's Meadow." },
        ],
        [
          "Change the first 260 to 200, save, and reload the page.",
          AGAIN,
          { see: "One sheep floats in the air, with all its parts." },
        ],
      ],
      "Add a fourth sheep with one line of code.",
      [
        [
          "The sheep falls apart when you move it.",
          "One of its parts has a fixed number. Each part needs x + or y + in front.",
        ],
        [
          "The text is not there.",
          "Its Y is the line on which the letters stand. With 0, they are above the field.",
        ],
      ],
    ],
    quiz(
      "In drawSheep, why does every part begin with x + and y +?",
      "So the whole sheep moves when x and y change",
      ["So the sheep is drawn faster", "Because a circle needs four numbers"],
      "The parts are placed from the corner of the sheep, not from the corner of the field.",
    ),
  ),
  task(
    [
      "The heart begins to beat",
      "Write a loop that moves the game and draws it again, many times each second.",
      "Nothing really moves on a screen. A game shows a new picture again and again, each a little different.",
      "A sheep that walks over the meadow.",
    ],
    [
      "loop.js",
      ["Explorer", "engine", "loop.js"],
      "Window/requestAnimationFrame",
      [
        [
          "Make loop.js in the folder engine, and paste this. The browser calls nextPicture before each new picture and tells it the time.",
          at("engine", "loop.js"),
          whole("2-s1", "engine/loop.js"),
        ],
        load("2-s1", "loop", "the game"),
        [
          "Open game.js and replace everything. The game now has two parts: update moves, and draw only draws.",
          at("game", "game.js"),
          {
            code: [
              "javascript",
              projects["2-s1"].end["game/game.js"].trimEnd(),
            ],
          },
        ],
        [
          "Save, and open the page.",
          RUN,
          { see: "The sheep walks, and comes back on the left." },
        ],
        [
          "Delete the line with clear, save, and reload.",
          AGAIN,
          {
            see: "The sheep leaves a long trail. The old pictures are still there.",
          },
        ],
        ["Put the line back with Ctrl+Z, and save.", at("game", "game.js")],
      ],
      "Count one, two, three while the sheep walks. It moves about 120 pixels each second.",
      [
        [
          "The page says that update is not defined.",
          "The engine calls the functions update and draw of your game. Both need exactly these names.",
        ],
        ["Nothing moves.", "startLoop() is missing at the end of game.js."],
      ],
    ],
    quiz(
      "Why is the speed multiplied by seconds?",
      "The sheep is then equally fast on a slow and on a fast screen",
      ["The sheep is then smoother", "A browser does not allow whole numbers"],
      "A screen with 144 pictures a second takes more steps, but each one is smaller.",
      3,
    ),
  ),
  task(
    [
      "Equal steps on every computer",
      "Give every step of the game the same length, however fast the computer is.",
      "With long steps, a hop gets lower and fast things can fly through walls. Equal steps make a game behave the same for everyone.",
      "A sheep that hops 92 pixels high, on a fast and on a slow computer.",
    ],
    [
      "STEP",
      ["Explorer", "engine", "loop.js", "STEP"],
      "Performance/now",
      [
        [
          "First, a test. Replace game.js with this. The sheep hops alone, and the game measures its height.",
          at("game", "game.js"),
          whole("2-s2", "game/game.js"),
        ],
        [
          "Open loop.js and replace everything. With the key L, your computer now plays a slow one.",
          at("engine", "loop.js"),
          js(loopSlow),
        ],
        [
          "Save all, and open the page. Read the height, press L, and read it again.",
          RUN,
          { see: "The height drops from about 92 to about 72." },
        ],
        [
          "In loop.js, add the length of a step and a jar for the time.",
          at("engine", "loop.js"),
          part("2-s2", "engine/loop.js", "const STEP", "let before"),
        ],
        [
          "Collect the time that has passed, and pay it out in equal steps. After a long pause, no more than a quarter of a second counts. Save.",
          at("engine", "loop.js", "nextPicture"),
          part("2-s2", "engine/loop.js", "waiting += Math.min", "  }"),
        ],
        [
          "Reload the page, and press L again.",
          AGAIN,
          { see: "The pictures get slow, but the height stays at 92." },
        ],
      ],
      "The height is the same with and without L.",
      [
        [
          "The page freezes.",
          "In the while loop, waiting must get smaller: waiting -= STEP.",
        ],
        [
          "After a visit to another tab, the game races.",
          "Math.min with 0.25 is missing. It throws the long pause away.",
        ],
      ],
      "Unity calls this FixedUpdate, and Godot calls it _physics_process.",
    ],
    quiz(
      "The computer needs 50 ms for one picture. A step is about 17 ms. What does the loop do?",
      "It takes about three steps, and then draws once",
      ["It takes one step of 50 ms", "It draws three pictures"],
      "The time is collected and paid out in equal steps.",
      5,
    ),
  ),
  task(
    [
      "Keys that are held",
      "Let the engine remember which keys are down, and walk with the arrow keys.",
      "The browser only tells you when a key goes down or up. A game wants to know in every step whether it is down now.",
      "A sheep that walks as long as you hold an arrow key.",
    ],
    [
      "keys.js",
      ["Explorer", "engine", "keys.js"],
      "KeyboardEvent/code",
      [
        [
          "Make keys.js in the folder engine and paste this. held is a list of all keys that are down.",
          at("engine", "keys.js"),
          whole("3-s1", "engine/keys.js"),
        ],
        load("3-s1", "keys", "loop.js"),
        [
          "Open game.js and replace everything. Only update is new: it asks for both keys, and keeps the sheep on the field.",
          at("game", "game.js"),
          {
            code: [
              "javascript",
              projects["3-s1"].end["game/game.js"].trimEnd(),
            ],
          },
        ],
        [
          "Save, open the page, and hold the right arrow key. Then hold both.",
          RUN,
          {
            see: "The sheep walks, and stops at the edge. With both keys, it stands still.",
          },
        ],
      ],
      "Hold the right key, and tap the left one. The sheep only pauses for a moment.",
      [
        [
          "The keys do nothing.",
          "Click into the game once. Keys go to the part of the window that you clicked last.",
        ],
        [
          "The sheep walks on by itself after you changed the window.",
          "The line with blur is missing. Another window got the keyup.",
        ],
      ],
      "event.code is the place of a key. KeyW is at the same place on every keyboard, whatever letter is printed on it.",
    ],
    quiz(
      "Why not move the sheep directly in keydown?",
      "The events come late and uneven, and stop when another key is pressed",
      ["keydown works only once", "The sheep has no place there"],
      "After the first press, the keyboard waits a moment before it repeats.",
      1,
    ),
  ),
  task(
    [
      "One press, one jump",
      "Give keys names such as jump, and tell a new press from a key that is held.",
      "Walking needs a held key, and jumping needs a fresh press. With names, a player can use several keys, and the game does not care which.",
      "A sheep that jumps once with each press of Space, W or the up key.",
    ],
    [
      "wasPressed",
      ["Explorer", "engine", "keys.js", "wasPressed"],
      "KeyboardEvent/repeat",
      [
        [
          "Open keys.js and replace everything. It now has a second list for new presses, and names for the keys.",
          at("engine", "keys.js"),
          whole("3-s2", "engine/keys.js"),
        ],
        [
          "In loop.js, forget the presses after each step. So each one counts exactly once.",
          at("engine", "loop.js", "nextPicture"),
          part("3-s2", "engine/loop.js", "while (waiting", "  }"),
        ],
        [
          "In game.js, give the sheep fall: 0, and replace update. A jump is a push up, and then the sheep falls faster and faster. Save all.",
          at("game", "game.js", "update"),
          {
            code: [
              "javascript",
              game5("isHeld").match(/function update[\s\S]*?\n\}/)[0],
            ],
          },
        ],
        [
          "Open the page, and hold Space.",
          RUN,
          { see: "The sheep jumps again and again, like a ball." },
        ],
        [
          'Change isHeld("jump") to wasPressed("jump"), and save.',
          at("game", "game.js", "update"),
          part("3-s2", "game/game.js", "wasPressed"),
        ],
        [
          "Reload the page, and hold Space again.",
          AGAIN,
          { see: "One press is one jump." },
        ],
      ],
      "Space, W and the up key all jump. The game only knows the word jump.",
      [
        [
          "The sheep jumps in the air.",
          "The question for sheep.onGround is missing.",
        ],
        [
          "Sometimes a jump is lost.",
          "forgetPresses belongs inside the while loop, after update. A picture without a step would throw the press away.",
        ],
      ],
    ],
    quiz(
      "Which question fits a button that opens a door?",
      "wasPressed, because it should happen once",
      ["isHeld, because it reacts faster", "Neither, a door needs the mouse"],
      "With isHeld, the door would open and close 60 times a second.",
      5,
    ),
  ),
  task(
    [
      "Load pictures first",
      "Load picture files, and begin the game only when all of them are there.",
      "A file needs a moment. If the game begins too early, its heroes are missing.",
      "A real sheep below two clouds, and a clear message when a file is missing.",
    ],
    [
      "loadPictures",
      ["Explorer", "engine", "pictures.js"],
      "HTMLImageElement/Image",
      [
        [
          "Look into the folder pictures. The project of this task brings a sheep and a cloud with it.",
          at("pictures", "sheep.svg"),
        ],
        [
          "Make pictures.js in the folder engine and paste this. A promise is done when its picture is there, and all together when the last one is.",
          at("engine", "pictures.js"),
          whole("4-s1", "engine/pictures.js"),
        ],
        load("4-s1", "pictures", "loop.js"),
        [
          "In game.js, draw pictures instead of shapes. The function drawSheep can go.",
          at("game", "game.js", "draw"),
          part("4-s1", "game/game.js", 'drawPicture("cloud", 90', '"sheep"'),
        ],
        [
          "At the end, replace startLoop() with this, and save. The game waits for the pictures, or says what is wrong.",
          at("game", "game.js"),
          {
            code: [
              "javascript",
              projects["4-s1"].end["game/game.js"]
                .slice(
                  projects["4-s1"].end["game/game.js"].indexOf("loadPictures"),
                )
                .trimEnd(),
            ],
          },
        ],
        ["Open the page.", RUN, { see: "A woolly sheep below two clouds." }],
        [
          'Write "clowd" in the list for a test, save, and reload. Then repair it.',
          AGAIN,
          { see: "There is no picture clowd." },
        ],
      ],
      "The game starts with all pictures at once, and a wrong name gives a message.",
      [
        [
          "The page stays dark, without a message.",
          "Look at .catch at the end of game.js. It writes the message.",
        ],
        [
          "It says that a picture is missing, but the file is there.",
          "The names must be the same, with small and capital letters.",
        ],
      ],
    ],
    quiz(
      "What would happen without waiting for the pictures?",
      "The first pictures of the game would be empty, or it would stop with an error",
      ["The pictures would be smaller", "Nothing, files are always ready"],
      "On your own computer it is fast, but over the internet a file can need seconds.",
      5,
    ),
  ),
  task(
    [
      "Legs that walk",
      "Draw one part of a strip of pictures, choose it by time, and turn it around.",
      "Four pictures in a row are enough for a walk. The engine cuts out the right one, and can mirror it, so you draw only one direction.",
      "A sheep that walks with its legs, to the left and to the right.",
    ],
    [
      "drawFrame",
      ["Explorer", "engine", "pictures.js", "drawFrame"],
      "CanvasRenderingContext2D/drawImage",
      [
        [
          "Click walk.svg. The four pictures are beside each other, and each one is 48 pixels wide.",
          at("pictures", "walk.svg"),
        ],
        [
          "At the end of pictures.js, add drawFrame. It cuts out one part. To mirror it, the engine turns the paper and not the picture. Save.",
          at("engine", "pictures.js"),
          {
            code: [
              "javascript",
              projects["4-s2"].end["engine/pictures.js"]
                .slice(
                  projects["4-s2"].end["engine/pictures.js"].indexOf(
                    "// Draws one",
                  ),
                )
                .trimEnd(),
            ],
          },
        ],
        [
          "In game.js, the sheep gets two more values.",
          at("game", "game.js", "sheep"),
          part("4-s2", "game/game.js", "const sheep = {", "};"),
        ],
        [
          "In update, count how long it walks, and remember its direction.",
          at("game", "game.js", "update"),
          part("4-s2", "game/game.js", "const steps", "sheep.walked = steps"),
        ],
        [
          "In draw, ten pictures a second make the walk. The % begins again after the fourth one.",
          at("game", "game.js", "draw"),
          part("4-s2", "game/game.js", "const number", "drawFrame"),
        ],
        [
          'Load "walk" in place of "sheep", save, and open the page.',
          RUN,
          {
            see: "The sheep walks with its legs, looks to where it goes, and stands still without a key.",
          },
        ],
      ],
      "Walk to the left and stop. The sheep still looks to the left.",
      [
        [
          "Two halves of a sheep can be seen.",
          "The width is wrong. The strip is 192 wide, and has 4 parts of 48.",
        ],
        [
          "All sheep of the game are mirrored.",
          "pen.restore() is missing. It turns the paper back.",
        ],
      ],
    ],
    quiz(
      "The walk has 4 pictures. Which one is shown for the number 6?",
      "Picture 2, because 6 % 4 is 2",
      ["Picture 4, because it is the last one", "None, there is no picture 6"],
      "The rest of a division runs through 0, 1, 2, 3 and begins again.",
      5,
    ),
  ),
  task(
    [
      "Does it touch?",
      "Find out whether two boxes touch, and let the sheep eat clover.",
      "Collecting, hitting, reaching a door: behind all of them is the same small question. Four comparisons answer it.",
      "Clover that disappears when the sheep touches it, and a number that counts it.",
    ],
    [
      "touches",
      ["Explorer", "engine", "touch.js"],
      "CanvasRenderingContext2D/strokeRect",
      [
        [
          "Make touch.js in the folder engine and paste this. Two boxes touch when neither is completely beside, above or below the other one.",
          at("engine", "touch.js"),
          whole("5-s1", "engine/touch.js"),
        ],
        load("5-s1", "touch", "loop.js"),
        [
          "In game.js, below speed, add a list with three clovers. Each one is a box.",
          at("game", "game.js"),
          part("5-s1", "game/game.js", "let clovers", "let eaten"),
        ],
        [
          "At the end of update, keep only the clovers that the sheep does not touch. What is missing was eaten.",
          at("game", "game.js", "update"),
          part("5-s1", "game/game.js", "const left", "clovers = left"),
        ],
        [
          "In draw, show the clovers before the sheep, and the boxes and the number after it. Load the picture clover, too. Save.",
          at("game", "game.js", "draw"),
          part(
            "5-s1",
            "game/game.js",
            "for (const { x, y } of clovers)",
            "write(",
          ),
        ],
        [
          "Open the page, eat all three, and press B to see the boxes.",
          RUN,
          {
            see: "Clover: 3. The box of the sheep is a little larger than the sheep.",
          },
        ],
      ],
      "Press B and walk up to a clover slowly. It disappears when the two boxes meet.",
      [
        [
          "The clover disappears, although the sheep is far away.",
          "A box has a wrong width or height. Press B and look.",
        ],
        [
          "The number does not count.",
          "eaten must be counted before clovers = left. Afterwards, both lists are equal.",
        ],
      ],
      "Large engines first look for things that are near, and ask this question only for them.",
    ],
    quiz(
      "Two boxes are at the same height, but a is completely to the left of b. Which comparison says no?",
      "b.x < a.x + a.width",
      ["a.y < b.y + b.height", "b.y < a.y + a.height"],
      "The right edge of a is not beyond the left edge of b, so they cannot touch.",
      1,
    ),
  ),
  task(
    [
      "Solid ground",
      "Let the sheep stand on blocks, and stop at their sides.",
      "To touch is one thing, and to stop is another. When both directions are solved one after the other, no corner can catch the player.",
      "A sheep that jumps onto blocks, and cannot walk through them.",
    ],
    [
      "move",
      ["Explorer", "engine", "touch.js", "move"],
      "Canvas_API/Tutorial/Basic_animations",
      [
        [
          "At the end of touch.js, add move. It goes to the side and pushes the thing out of every block. Then it does the same up or down. Save.",
          at("engine", "touch.js"),
          {
            code: [
              "javascript",
              projects["5-s2"].end["engine/touch.js"]
                .slice(
                  projects["5-s2"].end["engine/touch.js"].indexOf(
                    "// Moves a thing",
                  ),
                )
                .trimEnd(),
            ],
          },
        ],
        [
          "In game.js, the ground is a block now, and there are three more. The clovers get new places.",
          at("game", "game.js"),
          part("5-s2", "game/game.js", "const blocks", "let eaten"),
        ],
        [
          "Replace the first part of update. The number 260 is gone: the engine finds the ground by itself.",
          at("game", "game.js", "update"),
          part("5-s2", "game/game.js", "const steps", "sheep.x = Math.max"),
        ],
        [
          "In draw, remove the green box, and draw all blocks. Give them to drawBoxes, too. Save.",
          at("game", "game.js", "draw"),
          part("5-s2", "game/game.js", "of blocks)", "#5fae57"),
        ],
        [
          "Open the page. Jump onto the blocks, against one from below, and walk against the high one.",
          RUN,
          {
            see: "The sheep stands on every block, and never gets inside one.",
          },
        ],
      ],
      "All three clovers can be reached. The last one is behind the high block.",
      [
        [
          "The sheep cannot jump any more.",
          "onGround must be true after it fell on a block: thing.onGround = down > 0.",
        ],
        [
          "The sheep jumps to the side of a block when it lands on it.",
          "Both directions are solved at once. First x with its blocks, and then y with its blocks.",
        ],
      ],
    ],
    quiz(
      "Why does move go to the side first, and then up or down?",
      "It then knows for sure from which side the thing came into the block",
      ["It is only half the work", "Falling is slower than walking"],
      "When only x has changed, the block must be to the left or to the right.",
      1,
    ),
  ),
  task(
    [
      "A level made of letters",
      "Write a level as text, and let the engine build it.",
      "With numbers for each block, a level is slow work and hard to read. A map of letters shows you the level while you write it.",
      "A level with earth, clover and a gate, made from nine lines of text.",
    ],
    [
      "readLevel",
      ["Explorer", "engine", "level.js"],
      "Canvas_API/Tutorial/Drawing_shapes",
      [
        [
          "Make level.js in the folder engine and paste this. It goes through all letters, and makes a box for each one.",
          at("engine", "level.js"),
          whole("6-s1", "engine/level.js"),
        ],
        [
          "Make levels.js in the folder game. Can you see the level in it? Save.",
          at("game", "levels.js"),
          whole("6-s1", "game/levels.js"),
        ],
        [
          "Load both in index.html: level.js with the engine, and levels.js right before game.js.",
          at("index.html"),
          part("6-s1", "index.html", "engine/level.js", "game/game.js"),
        ],
        [
          "Open game.js and replace everything. The lists of numbers are gone, and drawLevel draws whatever is in the level. Save.",
          at("game", "game.js"),
          whole("6-s1", "game/game.js"),
        ],
        [
          "Open the page.",
          RUN,
          { see: "Brown earth with grass, four clovers and a gate." },
        ],
        [
          "In levels.js, write three more # into an empty line. Save, and reload.",
          AGAIN,
          { see: "A new platform, exactly where you wrote it." },
        ],
      ],
      "The picture in the game looks like the text in levels.js.",
      [
        [
          "Parts of the level are missing on the right.",
          "All lines need the same number of letters. Fill them up with dots.",
        ],
        [
          "A platform cannot be reached.",
          "The sheep jumps 112 pixels high. That is two squares and a little more.",
        ],
      ],
      "Dots are not needed by the engine. They only help your eyes to count.",
    ],
    quiz(
      "What do you change to add a new kind of thing, such as a mushroom?",
      "One letter in the map, and one line in readLevel",
      ["Every level of the game", "The loop of the engine"],
      "A letter means what readLevel makes of it.",
      1,
    ),
  ),
  task(
    [
      "A camera that follows",
      "Make a level that is wider than the window, and look at the part around the sheep.",
      "The camera does not move anything in the level. Only the drawing is shifted, and all rules of the game stay as they are.",
      "A level twice as wide, and a camera that glides after the sheep.",
    ],
    [
      "camera.js",
      ["Explorer", "engine", "camera.js"],
      "CanvasRenderingContext2D/translate",
      [
        [
          "Replace levels.js with a level that is 32 letters wide. The window shows only 16.",
          at("game", "levels.js"),
          whole("6-s2", "game/levels.js"),
        ],
        [
          "Open the page, and walk to the right.",
          RUN,
          {
            see: "The sheep leaves the window, and walks on where nobody sees it.",
          },
        ],
        [
          "Make camera.js in the folder engine and paste this. In each step, it goes a tenth of the way to the sheep.",
          at("engine", "camera.js"),
          whole("6-s2", "engine/camera.js"),
        ],
        load("6-s2", "camera", "loop.js"),
        [
          "In game.js, call follow at the end of update.",
          at("game", "game.js", "update"),
          part("6-s2", "game/game.js", "follow("),
        ],
        [
          "In draw, put everything that belongs to the level into throughCamera. The clouds and the number stay outside. Save.",
          at("game", "game.js", "draw"),
          part("6-s2", "game/game.js", "throughCamera", "});"),
        ],
        [
          "Reload the page, and walk to the gate.",
          AGAIN,
          {
            see: "The camera glides along. The clouds and the number stand still.",
          },
        ],
      ],
      "At both ends, the camera stops, and the sheep walks on to the edge.",
      [
        [
          "The number of clovers walks out of the window.",
          "write is inside throughCamera. It belongs behind it.",
        ],
        [
          "Thin lines flicker between the blocks.",
          "Math.round is missing in throughCamera. Squares must be drawn at whole pixels.",
        ],
      ],
    ],
    quiz(
      "The camera is at 200, and the sheep at 500. Where on the window is the sheep drawn?",
      "At 300",
      ["At 700", "At 500"],
      "The camera is subtracted from the place in the level.",
      3,
    ),
  ),
  task(
    [
      "A title, a level, an end",
      "Divide the game into scenes, and let the engine show one at a time.",
      "Without scenes, each line has to ask: is this the title, or the game? With scenes, each part knows only itself.",
      "A game with a beginning, a danger and an end.",
    ],
    [
      "scenes.js",
      ["Explorer", "engine", "scenes.js"],
      "Window/requestAnimationFrame",
      [
        [
          "Make scenes.js in the folder engine and paste this. A scene can have a start, which makes everything new.",
          at("engine", "scenes.js"),
          whole("7-s1", "engine/scenes.js"),
        ],
        load("7-s1", "scenes", "loop.js"),
        [
          "In loop.js, update and draw now belong to the scene.",
          at("engine", "loop.js", "nextPicture"),
          part("7-s1", "engine/loop.js", "while (waiting", "scene.draw();"),
        ],
        [
          "In levels.js, make two gaps in the ground.",
          at("game", "levels.js"),
          part("7-s1", "game/levels.js", "########.."),
        ],
        [
          "Open game.js and replace everything. The old game is the scene walk. Around it are a title and an end. Save all.",
          at("game", "game.js"),
          whole("7-s1", "game/game.js"),
        ],
        [
          "Open the page and press Space. Fall into a gap, and then walk home.",
          RUN,
          {
            see: "After a fall, the level begins again. At the gate, the end counts your clovers.",
          },
        ],
      ],
      "Play twice. The second round begins with all clovers and with 0.",
      [
        [
          "The second round begins at the gate.",
          "Everything that changes in a round must be made new in start.",
        ],
        [
          "It says: Cannot read properties of undefined.",
          "The loop runs before there is a scene. Call show(title) before startLoop().",
        ],
      ],
    ],
    quiz(
      "You want a page that explains the keys. What do you do?",
      "Write one more scene, and show it from the title",
      ["Ask in each scene whether it is open", "Copy the engine"],
      "The other scenes do not have to know that it exists.",
      1,
    ),
  ),
  task(
    [
      "Sounds from nothing",
      "Let the engine make short tones, and show them as text, too.",
      "A tone that goes up feels like a success, and one that goes down like a loss. For that, a game needs no sound file at all.",
      "Four sounds, a key that turns them off, and a caption for each one.",
    ],
    [
      "sounds.js",
      ["Explorer", "engine", "sounds.js"],
      "Web_Audio_API",
      [
        [
          "Make sounds.js in the folder engine and paste this. An oscillator makes the tone, and a gain makes it quieter until it is gone.",
          at("engine", "sounds.js"),
          whole("7-s2", "engine/sounds.js"),
        ],
        load("7-s2", "sounds", "loop.js"),
        [
          "In game.js, a jump gets a tone that goes up.",
          at("game", "game.js", "update"),
          part(
            "7-s2",
            "game/game.js",
            'if (wasPressed("jump") && sheep',
            "    }",
          ),
        ],
        [
          "A clover gets one, too. Write it before eaten is counted.",
          at("game", "game.js", "update"),
          part("7-s2", "game/game.js", 'play("clover"'),
        ],
        [
          "A fall goes down, and the way home goes far up.",
          at("game", "game.js", "update"),
          part("7-s2", "game/game.js", "if (sheep.y > canvas", "    }", "") && {
            code: [
              "javascript",
              projects["7-s2"].end["game/game.js"].match(
                / {4}if \(sheep\.y > canvas[\s\S]*?show\(end\);\n {4}\}/,
              )[0],
            ],
          },
        ],
        [
          "At the end of the scene walk, call drawCaption() after the number. Save, open the page, and play.",
          RUN,
          {
            see: "You hear each sound, and read its name at the bottom left. M turns the sound off, and the text stays.",
          },
        ],
      ],
      "Play one round with M. You still know what happened, because you can read it.",
      [
        [
          "There is no sound at all.",
          "Browsers wait until the player has pressed a key. The very first press may stay silent. Look at M, too.",
        ],
        [
          "Each sound clicks at its end.",
          "The volume must fade out. A tone that is cut off clicks.",
        ],
      ],
      "The video has no sound, but its captions show when you would hear one.",
    ],
    quiz(
      'What does play("fell", 300, 80, 0.5) sound like?',
      "A tone that slides down for half a second",
      ["A tone that gets higher", "80 short clicks"],
      "It begins at 300 hertz and ends at 80. Lower numbers sound deeper.",
      5,
    ),
  ),
  task(
    [
      "Paint levels with the mouse",
      "Build a small level editor into the engine, and keep the level after the game is closed.",
      "The large engines are known for their editors. Yours is only one more scene, and it uses the same level and the same camera as the game.",
      "Press E, paint earth and clover, press E again, and play your level.",
    ],
    [
      "editor.js",
      ["Explorer", "engine", "editor.js"],
      "Window/localStorage",
      [
        [
          "Make editor.js in the folder engine and paste this. It changes single letters of the level, and the rest of the engine does what it always does.",
          at("engine", "editor.js"),
          whole("8-s1", "engine/editor.js"),
        ],
        load("8-s1", "editor", "loop.js"),
        [
          "In game.js, below eaten, give the level to the editor. E changes between painting and playing, and keeps the level.",
          at("game", "game.js"),
          part(
            "8-s1",
            "game/game.js",
            "editor.text = localStorage",
            "});",
            "",
          ) && {
            code: [
              "javascript",
              projects["8-s1"].end["game/game.js"].match(
                /editor\.text = local[\s\S]*?walk : editor\);\n\}\);/,
              )[0],
            ],
          },
        ],
        [
          "In the scene walk, read the level from the editor. Save.",
          at("game", "game.js", "start"),
          part("8-s1", "game/game.js", "readLevel(editor.text)"),
        ],
        [
          "Open the page and press E. Take earth with 1 and paint a platform. Take clover with 2 and put some on it.",
          RUN,
          { see: "The level changes below the mouse." },
        ],
        [
          "Press E again, and play your level. Then reload the page.",
          AGAIN,
          { see: "Your level is still there." },
        ],
      ],
      "Paint a level that a friend can finish, but not at the first try.",
      [
        [
          "You want the old level back.",
          'Open the console of the browser and run localStorage.removeItem("meadow"). Then reload.',
        ],
        [
          "The earth appears beside the mouse.",
          "The camera must be added to the place of the mouse, because the level is shifted.",
        ],
      ],
      "To keep a level for ever, read editor.text in the console and copy the text into levels.js.",
    ],
    quiz(
      "Why does the editor add camera.x to the place of the mouse?",
      "The mouse is on the window, but the letters belong to the level",
      ["The mouse is always a little late", "So the camera follows the mouse"],
      "It is the other direction of what the camera does when it draws.",
      1,
    ),
  ),
  task(
    [
      "A second game, the same engine",
      "Make a completely different game without changing one line of the engine.",
      "This is the test of every engine. If a new game needs changes in the engine, a piece of the old game was still in it.",
      "Clover Rain, a finished second game with about 70 lines.",
    ],
    [
      "rain.html",
      ["Explorer", "rain.html"],
      "Canvas_API",
      [
        [
          "Make rain.html next to index.html and paste this. It loads only the parts of the engine that this game needs.",
          "Explorer ▸ New File",
          part("8-s2", "rain.html", "<!DOCTYPE", "</html>"),
        ],
        [
          "Make rain.js in the folder game and paste this. Look at what it does not contain: no pen, no loop, no list of keys. Save both.",
          at("game", "rain.js"),
          whole("8-s2", "game/rain.js"),
        ],
        [
          "Right-click rain.html and open it. Press Space, and catch the clover with the basket.",
          "Explorer ▸ rain.html ▸ Open in Integrated Browser",
          {
            see: "Clover falls, faster with every point. Even the sounds, their key M and the boxes with B are there.",
          },
        ],
        [
          "Search for the word sheep in the folder engine: press Ctrl+Shift+F.",
          "Search",
          {
            see: "It is only in the folder game. The engine does not know the sheep.",
          },
        ],
        [
          "Open index.html once more.",
          RUN,
          {
            see: "Dot's Meadow still works, because nothing in the engine has changed.",
          },
        ],
      ],
      "Two games run with the same ten files in the folder engine.",
      [
        [
          "It says that something is not defined.",
          "A part of the engine is missing in rain.html, or a script is loaded before the part that it uses.",
        ],
        [
          "Your new game needs something that the engine cannot do.",
          "Good. Add it to the engine in a way that both games could use it.",
        ],
      ],
      "For real projects, a finished engine saves you years. But now you know what happens inside.",
    ],
    quiz(
      "What belongs into the folder engine?",
      "What two different games can both use",
      [
        "Everything with more than 50 lines",
        "The rules and the levels of the game",
      ],
      "Boxes, keys and sounds are for all games. That a sheep eats clover is only for this one.",
      2,
    ),
  ),
];

const course = {};
for (let lesson = 1; lesson <= tasks.length / 2; lesson++)
  course["build-your-own-engine-" + lesson] = {
    ...tasks[lesson * 2 - 2],
    second: tasks[lesson * 2 - 1],
  };
export default course;
