// Tutorials: Luau for Beginners. The language of Roblox, from a first print to a
// small round-based game. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson.
//
// NOT IN THE APP YET. The scripts were written with the official documentation, but
// not run in Roblox Studio. Add the course to content/paths.txt and tutorials.mjs
// only after every script ran and every task has its video.
import * as c from "./luau-code.mjs";

const D = "https://create.roblox.com/docs/";
const lua = (text, see) => ({
  // Studio shows tabs; four spaces read better on a phone.
  code: ["luau", text.trimEnd().replaceAll("\t", "    ")],
  ...(see ? { see } : {}),
});
const lines = (text, from, to) =>
  text
    .split("\n")
    .slice(from - 1, to)
    .join("\n");
const MAIN = "ServerScriptService ▸ Main";
const PLAY = "Top bar ▸ Play (F5)";
const OUTPUT = "Window ▸ Output";
const PLACE = "The place of this task. You can download it above the steps";
const run = (action, see) => [action, PLAY, { see }];

const course = {
  "luau-for-beginners-1": {
    task: "Write your first script",
    goal: "Put a script into a place and let it write two lines into Output.",
    why: "Everything that happens in a Roblox game is told by scripts. They are written in Luau.",
    result: "“Hello, game!” in the Output window.",
    pre: [
      "Roblox Studio, free from create.roblox.com, and a Roblox account",
      "No programming knowledge is needed",
    ],
    roblox: {
      name: "Script",
      at: [["Top bar", "Home", "Script"]],
      panel: "Explorer",
      docs: D + "luau",
      notes:
        "Scripts in ServerScriptService run on the server, for all players together.",
      steps: [
        [
          "Open the Baseplate template and show the Output window.",
          OUTPUT,
          { see: "An empty Output window at the bottom." },
        ],
        [
          "Select ServerScriptService and press Script in the top bar. Name it Main.",
          "Top bar ▸ Home ▸ Script",
        ],
        ["Delete the example line and write these two.", MAIN, lua(c.hello)],
        run(
          "Press Play.",
          "Both lines are in Output: a text, and the result 5.",
        ),
        [
          "Press Stop. Change the text to your own greeting and play again.",
          MAIN,
          { see: "Your own words in Output." },
        ],
      ],
      check: "Output shows your text each time you press Play.",
      mistakes: [
        [
          "Output shows a red line.",
          "Look for a missing quotation mark or bracket. The message names the line.",
        ],
        [
          "Nothing appears.",
          "The script is in the wrong place. A Script runs in ServerScriptService, but not in ReplicatedStorage.",
        ],
      ],
    },
    q: [
      "choice",
      "What does print do?",
      [
        "It writes something into the Output window",
        "It shows a text to all players",
        "It saves the place",
      ],
      0,
      "print is for you, the developer. Players do not see it.",
      3,
    ],
    second: {
      task: "Learn the rules of the language",
      goal: "Write a comment and a block, and repair two mistakes that you make on purpose.",
      why: "Most errors of beginners are a missing end or a wrong capital letter. When you have seen them once, you find them quickly.",
      result: "A script without red lines, and you know what end is for.",
      roblox: {
        name: "Script editor",
        at: [["Explorer", "ServerScriptService", "Main"]],
        panel: "Script editor",
        docs: D + "luau/comments",
        steps: [
          [
            "Write a note for people. It starts with two minus signs, and Luau skips it.",
            MAIN,
            lua(lines(c.rules, 1, 1)),
          ],
          [
            "Write a block. It begins with then and ends with end.",
            MAIN,
            lua(lines(c.rules, 2, 6)),
          ],
          [
            "Delete the word end and look at the red line. Then write it again.",
            MAIN,
            { see: "Luau expected “end”. Each block needs its own." },
          ],
          [
            "Write Print with a capital P and play. Then change it back.",
            MAIN,
            { see: "Attempt to call a nil value. Capital letters count." },
          ],
          run("Play again.", "Enough coins"),
        ],
        check:
          "The script has no red line, and you can point at the start and end of the block.",
        mistakes: [
          [
            "The red line is at the very end of the script.",
            "An end is missing somewhere above. Go through the blocks from top to bottom.",
          ],
          [
            "You come from Python and miss the colon.",
            "Luau has none here. Spaces at the start of a line are only for people, too.",
          ],
        ],
      },
      q: [
        "choice",
        "Which word closes a block in Luau?",
        ["end", "stop", "}"],
        0,
        "Every if, for, while and function has its own end.",
        2,
      ],
    },
  },

  "luau-for-beginners-2": {
    task: "Remember a name and a score",
    goal: "Make two variables, change one and put both into a text.",
    why: "Coins, levels, names and times are all variables.",
    result: "“Mia has 15 points”, written in two ways.",
    roblox: {
      name: "local",
      at: [["Explorer", "ServerScriptService", "Main"]],
      panel: "Script editor",
      docs: D + "luau/variables",
      notes:
        "Always write local. A variable without it can be changed by the whole script, and it is slower.",
      steps: [
        ["Make a text and a number.", MAIN, lua(lines(c.score, 1, 2))],
        [
          "Add points. += adds to what is already there.",
          MAIN,
          lua(lines(c.score, 4, 5)),
        ],
        ["Join texts with two points.", MAIN, lua(lines(c.score, 7, 7))],
        [
          "Do the same with backticks and curly brackets. This is easier to read.",
          MAIN,
          lua(lines(c.score, 8, 8)),
        ],
        run("Press Play.", "Mia has 15 points, two times."),
      ],
      check: "When you change the name, both lines change.",
      mistakes: [
        [
          "The curly brackets appear in the text.",
          "The text stands in normal quotation marks. It needs backticks: `",
        ],
        [
          "Attempt to concatenate nil.",
          "One of the names is misspelled, so there is nothing in it.",
        ],
      ],
    },
    q: [
      "choice",
      "score is 5. What is it after score += 3?",
      ["8", "3", "53"],
      0,
      "+= takes the old value, adds to it and puts the result back.",
      2,
    ],
    second: {
      task: "Give every value a type",
      goal: "Write types behind the names and let Studio warn you.",
      why: "With types, Studio finds mistakes while you write. This is one of the big differences between Luau and the older Lua.",
      result:
        "Health that is never more than 100, and a script without warnings.",
      roblox: {
        name: "--!strict",
        at: [["Explorer", "ServerScriptService", "Main"]],
        panel: "Script editor",
        docs: D + "luau/type-checking",
        notes:
          "Luau grew out of Lua 5.1. It added types, +=, continue, backtick texts, if as a value, and a loop without pairs. Older Lua scripts mostly still run.",
        steps: [
          [
            "Write --!strict as the very first line. Studio now checks types carefully.",
            MAIN,
            lua(lines(c.types, 1, 1)),
          ],
          [
            "Write the type behind each name. A question mark means: or nothing.",
            MAIN,
            lua(lines(c.types, 2, 6)),
          ],
          [
            "Heal the player. math.min takes the smaller of two numbers.",
            MAIN,
            lua(lines(c.types, 8, 8)),
          ],
          [
            "Print everything. typeof tells the type of a value.",
            MAIN,
            lua(lines(c.types, 9, 10)),
          ],
          run("Press Play.", "Level 1 100 true nil, and then number Instance."),
          [
            'Write health = "full" at the end and read the warning. Then delete the line.',
            MAIN,
            { see: "The line is underlined before you press Play." },
          ],
        ],
        check: "Script Analysis shows no warning for this script.",
        mistakes: [
          [
            "Nothing is underlined.",
            "--!strict has to be the first line, with two minus signs and an exclamation mark.",
          ],
          [
            "Output says nil where you expected a text.",
            "nil means nothing. This variable was never filled.",
          ],
        ],
      },
      q: [
        "choice",
        "What does string? mean?",
        [
          "A text, or nothing",
          "A question for the player",
          "A text with a question mark",
        ],
        0,
        "The question mark says that the value may be nil.",
        2,
      ],
    },
  },

  "luau-for-beginners-3": {
    task: "React to the health",
    goal: "Show a different message for no health, little health and enough health.",
    why: "A game decides all the time: is there enough money, was the button pressed, is the round over?",
    result: "Three branches, of which exactly one runs.",
    roblox: {
      name: "if, elseif and else",
      at: [["Explorer", "ServerScriptService", "Main"]],
      panel: "Script editor",
      docs: D + "luau/control-structures",
      steps: [
        [
          "Make a variable and the first question.",
          MAIN,
          lua(lines(c.health, 1, 4)),
        ],
        [
          "Add a second question. elseif is one word.",
          MAIN,
          lua(lines(c.health, 5, 6)),
        ],
        [
          "Catch everything else and close the block.",
          MAIN,
          lua(lines(c.health, 7, 9)),
        ],
        run("Press Play.", "Careful!"),
        [
          "Try 0 and 100 for health.",
          MAIN,
          { see: "“Game over”, then “All is well”." },
        ],
      ],
      check: "Each value of health gives exactly one message.",
      mistakes: [
        [
          "Studio wants a second end.",
          "You wrote else if in two words. That begins a new block. Write elseif.",
        ],
        [
          "You want to compare two values.",
          "Use == for equal and ~= for not equal. One = puts a value into a variable.",
        ],
      ],
    },
    q: [
      "choice",
      "How do you write “not equal” in Luau?",
      ["~=", "!=", "<>"],
      0,
      "Most languages use !=. Luau kept ~= from Lua.",
      2,
    ],
    second: {
      task: "Repeat with loops",
      goal: "Count three rounds, and let the player run until the energy is gone.",
      why: "Rounds, waves of enemies and countdowns are loops.",
      result: "Three rounds, two energy values and “Tired!”.",
      roblox: {
        name: "for and while",
        at: [["Explorer", "ServerScriptService", "Main"]],
        panel: "Script editor",
        docs: D + "luau/control-structures",
        steps: [
          [
            "Count from 1 to 3. Both numbers are included.",
            MAIN,
            lua(lines(c.loops, 1, 3)),
          ],
          [
            "Repeat while there is energy, and leave the loop with break.",
            MAIN,
            lua(lines(c.loops, 5, 10)),
          ],
          [
            "Wait half a second in each round. Without a pause, a long loop would freeze the game.",
            MAIN,
            lua(lines(c.loops, 11, 14)),
          ],
          run("Press Play.", "Round 1 to 3, energy 60 and 20, then Tired!"),
          [
            "Change the first loop to for round = 3, 1, -1 do.",
            MAIN,
            { see: "It counts down. The third number is the step." },
          ],
        ],
        check:
          "With 200 energy there are five lines with energy: 160, 120, 80, 40 and 0.",
        mistakes: [
          [
            "Studio does not answer any more.",
            "A while loop has no task.wait and never ends. Close Studio and add the pause.",
          ],
          [
            "The loop counts one time too often.",
            "In Luau the last number is included. for i = 0, 3 runs four times.",
          ],
        ],
      },
      q: [
        "choice",
        "How often does for i = 1, 5 do run?",
        ["5 times", "4 times", "6 times"],
        0,
        "1, 2, 3, 4 and 5. The last number is included.",
        1,
      ],
    },
  },

  "luau-for-beginners-4": {
    task: "Write a function of your own",
    goal: "Write takeDamage once and use it twice.",
    why: "Code that stands in one place has to be changed in one place only.",
    result: "Two hits, and the health goes from 100 to 20.",
    roblox: {
      name: "local function",
      at: [["Explorer", "ServerScriptService", "Main"]],
      panel: "Script editor",
      docs: D + "luau/functions",
      steps: [
        ["Make a variable for the health.", MAIN, lua(lines(c.damage, 1, 1))],
        [
          "Write the function. amount is what it needs to know.",
          MAIN,
          lua(lines(c.damage, 3, 6)),
        ],
        [
          "Call it two times, below the function.",
          MAIN,
          lua(lines(c.damage, 8, 9)),
        ],
        run("Press Play.", "Ouch! Health: 70, then 20."),
        [
          "Write a function heal that adds health, and call it.",
          MAIN,
          { see: "The health goes up again." },
        ],
      ],
      check: "takeDamage(10) takes exactly 10 health.",
      mistakes: [
        [
          "Attempt to call a nil value.",
          "The call stands above the function. Luau reads from top to bottom.",
        ],
        [
          "Nothing happens.",
          "A function runs only when it is called, with brackets.",
        ],
      ],
    },
    q: [
      "choice",
      "Where does a local function have to stand?",
      [
        "Above the lines that call it",
        "At the very end of the script",
        "In its own script",
      ],
      0,
      "Its name is known only from that line on.",
      3,
    ],
    second: {
      task: "Get an answer back",
      goal: "Write a function that works out the damage after armor and returns it.",
      why: "Functions that answer a question can be used anywhere, and they are easy to test.",
      result: "A hit of 50 does 30 damage, and a weak hit still does 1.",
      roblox: {
        name: "return",
        at: [["Explorer", "ServerScriptService", "Main"]],
        panel: "Script editor",
        docs: D + "luau/functions",
        steps: [
          [
            "Write the first line. The type behind the brackets is the type of the answer.",
            MAIN,
            lua(lines(c.armor, 1, 1)),
          ],
          [
            "Give the answer back. math.max takes the bigger of two numbers.",
            MAIN,
            lua(lines(c.armor, 2, 3)),
          ],
          ["Ask it twice.", MAIN, lua(lines(c.armor, 5, 6))],
          run("Press Play.", "Hit: 30 and Hit: 1"),
          [
            "Write isAlive. It takes health and returns true or false.",
            MAIN,
            lua(
              "local function isAlive(health: number): boolean\n\treturn health > 0\nend",
            ),
          ],
        ],
        check: "damageAfterArmor(5, 5) gives 1.",
        mistakes: [
          [
            "Output shows nil.",
            "The function has no return, or the return stands in a branch that did not run.",
          ],
          [
            "The answer does not appear.",
            "return only gives it back. Print it, or put it into a variable.",
          ],
        ],
      },
      q: [
        "choice",
        "What do you get from a function without return?",
        ["nil", "0", "true"],
        0,
        "Without an answer you get nothing, and nothing is called nil.",
        2,
      ],
    },
  },

  "luau-for-beginners-5": {
    task: "Keep things in a list",
    goal: "Build a small bag: add, count, remove and look for things.",
    why: "Bags, teams, levels and high scores are all lists.",
    result: "A bag with a sword and a key, and an open door.",
    roblox: {
      name: "Array",
      at: [["Explorer", "ServerScriptService", "Main"]],
      panel: "Script editor",
      docs: D + "luau/tables",
      notes:
        "Luau has only one kind of collection, the table. With numbers it is a list, with names a dictionary.",
      steps: [
        ["Make a table with two things.", MAIN, lua(lines(c.items, 1, 1))],
        [
          "Add a key, and print the first thing and how many there are.",
          MAIN,
          lua(lines(c.items, 3, 4)),
        ],
        [
          "Take out thing number 2 and go through the rest.",
          MAIN,
          lua(lines(c.items, 6, 9)),
        ],
        [
          "Ask whether the key is in the list.",
          MAIN,
          lua(lines(c.items, 11, 13)),
        ],
        run("Press Play.", "Sword and Key are left, and the door opens."),
      ],
      check: "You can say what items[2] is before you press Play.",
      mistakes: [
        [
          "items[0] is nil.",
          "In Luau counting starts at 1. This is different from most languages.",
        ],
        [
          "# gives a wrong number.",
          "There is a hole in the list. Take things out with table.remove, and never with = nil.",
        ],
      ],
    },
    q: [
      "choice",
      "Which number has the first thing in a Luau list?",
      ["1", "0", "It depends on the list"],
      0,
      "Most languages start at 0. Luau and Lua start at 1.",
      2,
    ],
    second: {
      task: "Look things up by name",
      goal: "Build a price list in which each thing has a name and a price.",
      why: "In a shop nobody asks for thing number 17. A dictionary finds it by its name.",
      result:
        "A list of prices, and an answer for things that are not for sale.",
      roblox: {
        name: "Dictionary",
        at: [["Explorer", "ServerScriptService", "Main"]],
        panel: "Script editor",
        docs: D + "luau/tables",
        steps: [
          ["Make a table with names.", MAIN, lua(lines(c.prices, 1, 1))],
          [
            "Add a key and make the apple more expensive.",
            MAIN,
            lua(lines(c.prices, 3, 4)),
          ],
          ["Print the whole list.", MAIN, lua(lines(c.prices, 6, 8))],
          [
            "Ask for something that is not there. or gives the second value when the first is nil.",
            MAIN,
            lua(lines(c.prices, 9, 9)),
          ],
          run(
            "Press Play a few times.",
            "All prices. Their order is not fixed, so do not rely on it.",
          ),
        ],
        check: "prices.Shield is nil, and the script does not stop.",
        mistakes: [
          [
            "A name with a space gives an error.",
            'Write it in square brackets: prices["Iron Sword"] = 80.',
          ],
          [
            "You need the things in a fixed order.",
            "Then use a list, or sort the names first with table.sort.",
          ],
        ],
      },
      q: [
        "choice",
        "What is prices.Dragon when there is no Dragon?",
        ["nil", "0", "An error"],
        0,
        "A missing entry is nil. Only counting with it would be an error.",
        4,
      ],
    },
  },

  "luau-for-beginners-6": {
    task: "Build stairs with a script",
    goal: "Make eight parts with a loop and place them like stairs.",
    why: "Whole towers, mazes and islands can be built by a few lines.",
    result: "Colourful stairs in front of the start pad.",
    roblox: {
      name: "Instance.new",
      at: [["Explorer", "ServerScriptService", "Main"]],
      panel: "Script editor",
      docs: D + "reference/engine/datatypes/Instance",
      steps: [
        [
          "Start a loop and make a part in each round.",
          MAIN,
          lua(lines(c.stairs, 1, 3)),
        ],
        [
          "Set its size and its place. Each step is higher and further away.",
          MAIN,
          lua(lines(c.stairs, 4, 5)),
        ],
        [
          "Give it a colour and anchor it, so it does not fall.",
          MAIN,
          lua(lines(c.stairs, 6, 7)),
        ],
        [
          "Put it into the world as the last thing.",
          MAIN,
          lua(lines(c.stairs, 8, 9)),
        ],
        run("Press Play and walk up.", "Eight steps in eight colours."),
      ],
      check: "Your character can walk to the top.",
      mistakes: [
        [
          "The parts are missing.",
          "Without Parent they are not in the world. Look for step.Parent = workspace.",
        ],
        [
          "The parts are gone after Stop.",
          "That is right. What a script makes exists only while the game runs.",
        ],
      ],
    },
    q: [
      "choice",
      "Why is Parent set last?",
      [
        "The part appears finished, and the game has less work",
        "Otherwise the colour is wrong",
        "Parent does not work earlier",
      ],
      0,
      "Every change to something in the world has to be sent to the players. Before that it costs nothing.",
      4,
    ],
    second: {
      task: "Use services",
      goal: "Let the day pass, and light a lamp at night.",
      why: "Services are the tools of Roblox: for light, players, sounds and saving.",
      result: "Day and night in a few seconds, with a glowing lamp.",
      pre: [PLACE],
      roblox: {
        name: "GetService",
        at: [["Explorer", "Lighting"]],
        panel: "Explorer",
        docs: D + "scripting/services",
        steps: [
          ["Get two services at the top.", MAIN, lua(lines(c.day, 1, 2))],
          [
            "Wait for the lamp. WaitForChild is safe when something is not loaded yet.",
            MAIN,
            lua(lines(c.day, 4, 4)),
          ],
          [
            "Move the clock in an endless loop. % 24 starts again at 0.",
            MAIN,
            lua(lines(c.day, 6, 7)),
          ],
          [
            "Decide whether it is night. In Luau, if can also give a value.",
            MAIN,
            lua(lines(c.day, 8, 11)),
          ],
          run("Press Play.", "The sun moves, and the lamp glows at night."),
        ],
        check: "The lamp glows only while it is dark.",
        mistakes: [
          [
            'Infinite yield possible on Workspace:WaitForChild("Lamp").',
            "There is no part with exactly this name. Look at capital letters.",
          ],
          [
            "Studio stops answering.",
            "task.wait is missing in the endless loop.",
          ],
        ],
      },
      q: [
        "choice",
        "What does WaitForChild do?",
        [
          "It waits until something with this name is there",
          "It makes a new part",
          "It waits for a player",
        ],
        0,
        "Things load one after the other. WaitForChild avoids errors at the start.",
        2,
      ],
    },
  },

  "luau-for-beginners-7": {
    task: "React to a touch",
    goal: "Let a pad turn green for one second when a player steps on it.",
    why: "Buttons, traps, checkpoints and coins all begin with a touch.",
    result: "A pad that answers once, not ten times.",
    pre: [PLACE],
    roblox: {
      name: "Touched",
      at: [["Explorer", "Workspace", "Pad", "Script"]],
      panel: "Script editor",
      docs: D + "scripting/events",
      steps: [
        [
          "Open the script inside Pad. script.Parent is the pad.",
          "Workspace ▸ Pad ▸ Script",
          lua(lines(c.pad, 1, 4)),
        ],
        [
          "Write the answer to a touch. First find out whether a player did it.",
          "Workspace ▸ Pad ▸ Script",
          lua(lines(c.pad, 6, 10)),
        ],
        [
          "Change the colour, wait and change it back. busy keeps it from running twice.",
          "Workspace ▸ Pad ▸ Script",
          lua(lines(c.pad, 12, 18)),
        ],
        [
          "Connect the event with the function. There are no brackets after its name.",
          "Workspace ▸ Pad ▸ Script",
          lua(lines(c.pad, 20, 20)),
        ],
        run(
          "Press Play and walk over the pad.",
          "It turns green for one second.",
        ),
      ],
      check:
        "Output has one line for each second that you stand and move on the pad.",
      mistakes: [
        [
          "Output is full of lines.",
          "Two feet touch many times. busy has to be set to true before task.wait.",
        ],
        [
          "The pad stays green.",
          "The last lines of the function did not run. Look for an error in Output.",
        ],
      ],
    },
    q: [
      "choice",
      "What is busy good for?",
      [
        "One step does not count many times",
        "It makes the pad faster",
        "It counts the players",
      ],
      0,
      "This trick is called debounce. You need it for nearly every touch.",
      3,
    ],
    second: {
      task: "Open a door smoothly",
      goal: "Open and close a door with a key press and a soft movement.",
      why: "Things that move softly feel right. TweenService does the work for you.",
      result: "A door that slides to the side when you press E.",
      pre: [PLACE],
      roblox: {
        name: "TweenService",
        at: [["Explorer", "Workspace", "Door", "Script"]],
        panel: "Script editor",
        docs: D + "reference/engine/classes/TweenService",
        steps: [
          [
            "Look at the door. It has a ProximityPrompt, which shows a key when you come near.",
            "Workspace ▸ Door ▸ ProximityPrompt",
          ],
          [
            "Get the service, the door and the prompt.",
            "Workspace ▸ Door ▸ Script",
            lua(lines(c.door, 1, 4)),
          ],
          [
            "Say how long the movement takes, and where the door is closed and open.",
            "Workspace ▸ Door ▸ Script",
            lua(lines(c.door, 5, 8)),
          ],
          [
            "Turn isOpen around each time, and move the door there.",
            "Workspace ▸ Door ▸ Script",
            lua(lines(c.door, 10, 15)),
          ],
          run(
            "Press Play, go to the door and press E.",
            "It slides to the side in one second.",
          ),
        ],
        check: "The second press closes the door again.",
        mistakes: [
          [
            "The key does not appear, or you cannot close the open door.",
            "Raise MaxActivationDistance of the ProximityPrompt. It is 18 here, because the open door is further away.",
          ],
          [
            "The door jumps instead of sliding.",
            "You set Position directly. The tween has to do it.",
          ],
        ],
      },
      q: [
        "choice",
        "What does TweenInfo.new(1) say?",
        [
          "The movement takes one second",
          "The door moves one stud",
          "The movement happens once a day",
        ],
        0,
        "The first number is the time in seconds.",
        3,
      ],
    },
  },

  "luau-for-beginners-8": {
    task: "Give every player coins",
    goal: "Show a Coins number for each player on the leaderboard.",
    why: "Roblox games are played together. Every player needs values of their own.",
    result: "A leaderboard with 20 coins for each player.",
    pre: [PLACE],
    roblox: {
      name: "PlayerAdded",
      at: [["Explorer", "ServerScriptService", "Leaderboard"]],
      panel: "Script editor",
      docs: D + "players/leaderboards",
      steps: [
        [
          "Get the service Players and write a function for one player.",
          "ServerScriptService ▸ Leaderboard",
          lua(lines(c.board, 1, 3)),
        ],
        [
          "Make a folder named leaderstats, in small letters. Roblox looks for this name.",
          "ServerScriptService ▸ Leaderboard",
          lua(lines(c.board, 4, 6)),
        ],
        [
          "Put a number into it.",
          "ServerScriptService ▸ Leaderboard",
          lua(lines(c.board, 8, 12)),
        ],
        [
          "Run it for each new player, and for those who are already there.",
          "ServerScriptService ▸ Leaderboard",
          lua(lines(c.board, 14, 17)),
        ],
        run(
          "Press Play, and then the Tab key.",
          "The leaderboard opens and shows Coins and 20.",
        ),
      ],
      check: "The leaderboard at the top right shows your name and 20.",
      mistakes: [
        [
          "The leaderboard has no Coins.",
          "Press Tab to open the list of players. If Coins is missing there, look at the folder: it has to be called leaderstats, in small letters, and be inside the player.",
        ],
        [
          "It works for others, but not for the first player.",
          "The last three lines are missing. In Studio the first player can be faster than the script.",
        ],
      ],
    },
    q: [
      "choice",
      "When does PlayerAdded happen?",
      [
        "When a player joins the game",
        "When a player gets a point",
        "When a player buys something",
      ],
      0,
      "It happens once for every player who comes in.",
      4,
    ],
    second: {
      task: "Make the player faster",
      goal: "Let a pad triple the walking speed for three seconds.",
      why: "The Humanoid is the heart of a character: speed, jumping and health are there.",
      result: "A pad that makes you run.",
      pre: [PLACE],
      roblox: {
        name: "Humanoid",
        at: [["Explorer", "Workspace", "Pad", "Script"]],
        panel: "Script editor",
        docs: D + "reference/engine/classes/Humanoid",
        steps: [
          [
            "Name the two speeds at the top. 16 is the normal one.",
            "Workspace ▸ Pad ▸ Script",
            lua(lines(c.boost, 1, 3)),
          ],
          [
            "Look for a Humanoid when something touches the pad, and stop if there is none.",
            "Workspace ▸ Pad ▸ Script",
            lua(lines(c.boost, 5, 9)),
          ],
          [
            "Make the player fast, wait, and make them slow again.",
            "Workspace ▸ Pad ▸ Script",
            lua(lines(c.boost, 11, 14)),
          ],
          run(
            "Press Play and run over the pad.",
            "You are fast for three seconds.",
          ),
          [
            "Try humanoid.JumpHeight as well. 7.2 is the normal value.",
            "Workspace ▸ Pad ▸ Script",
            { see: "The character jumps higher." },
          ],
        ],
        check: "After three seconds the speed is normal again.",
        mistakes: [
          [
            "The player stays fast for ever.",
            "The character was fast already when it touched the pad again. The question in the first if prevents that.",
          ],
          [
            "Attempt to index nil with FindFirstChildWhichIsA.",
            "hit.Parent was gone. This happens when a part is deleted at the same moment.",
          ],
        ],
      },
      q: [
        "choice",
        "What holds the walking speed of a character?",
        ["The Humanoid", "The Camera", "The leaderboard"],
        0,
        "Every character has a Humanoid with WalkSpeed, JumpHeight and Health.",
        2,
      ],
    },
  },

  "luau-for-beginners-9": {
    task: "Share code with a ModuleScript",
    goal: "Keep all prices in one place and use them from another script.",
    why: "When the shop and the price tag use the same list, they can never disagree.",
    result: "One module, and a script that asks it.",
    pre: [PLACE],
    roblox: {
      name: "ModuleScript",
      at: [["Explorer", "ReplicatedStorage", "⊕", "ModuleScript"]],
      panel: "Explorer",
      docs: D + "reference/engine/classes/ModuleScript",
      steps: [
        [
          "Open Prices in ReplicatedStorage. It is a ModuleScript. Write the table.",
          "ReplicatedStorage ▸ Prices",
          lua(lines(c.priceModule, 1, 4)),
        ],
        [
          "Add a function to the table, and return the table at the end.",
          "ReplicatedStorage ▸ Prices",
          lua(lines(c.priceModule, 6, 11)),
        ],
        [
          "Load the module in Main with require.",
          MAIN,
          lua(lines(c.usePrices, 1, 2)),
        ],
        [
          "Use the values and the function.",
          MAIN,
          lua(lines(c.usePrices, 4, 6)),
        ],
        run("Press Play.", "5, then false and true."),
      ],
      check:
        "When you change the price in the module, the answer in Main changes.",
      mistakes: [
        [
          "Module code did not return exactly one value.",
          "The last line has to be return Prices.",
        ],
        [
          "The module does nothing when you press Play.",
          "A ModuleScript never runs by itself. Another script has to load it with require.",
        ],
      ],
    },
    q: [
      "choice",
      "Three scripts load the same module. How often does its code run on the server?",
      ["Once", "Three times", "Never"],
      0,
      "All three get the same table. So they also see each other's changes.",
      3,
    ],
    second: {
      task: "Write a class for pets",
      goal: "Write a plan for pets and make two of them.",
      why: "Every pet has a name and can eat. You write that only once.",
      result: "A cat and a dog, each with its own number of meals.",
      pre: [PLACE],
      roblox: {
        name: "setmetatable",
        at: [["Explorer", "ReplicatedStorage", "Pet"]],
        panel: "Script editor",
        docs: D + "luau/metatables",
        steps: [
          [
            "Start the plan. The second line lets each pet look into it.",
            "ReplicatedStorage ▸ Pet",
            lua(lines(c.petModule, 1, 2)),
          ],
          [
            "Write new. It makes one pet with its own values.",
            "ReplicatedStorage ▸ Pet",
            lua(lines(c.petModule, 4, 10)),
          ],
          [
            "Write feed with a colon. Then self is the pet that eats.",
            "ReplicatedStorage ▸ Pet",
            lua(lines(c.petModule, 12, 17)),
          ],
          ["Make two pets in Main and feed them.", MAIN, lua(c.usePets)],
          run("Press Play.", "Luna has 2 meals, Rex has 1."),
        ],
        check: "Feeding Luna does not change the meals of Rex.",
        mistakes: [
          [
            "Attempt to index nil with food.",
            "You wrote cat.feed() with a point. The colon gives the pet to the function.",
          ],
          [
            "Attempt to call a nil value for feed.",
            "The line with __index is missing, or it has only one underscore.",
          ],
        ],
      },
      q: [
        "choice",
        "What is self in cat:feed()?",
        ["The cat", "The script", "All pets"],
        0,
        "The colon hands over what stands in front of it.",
        3,
      ],
    },
  },

  "luau-for-beginners-10": {
    task: "Make a button on the screen",
    goal: "Count the clicks on a button with a LocalScript.",
    why: "Some things belong to one player only: the screen, the keys and the camera.",
    result: "A button that shows how often you clicked it.",
    pre: [PLACE],
    roblox: {
      name: "LocalScript",
      at: [["Top bar", "Home", "Script", "Local Script"]],
      panel: "Explorer",
      docs: D + "ui",
      notes:
        "A Script runs on the server, once for everybody. A LocalScript runs on the device of each player.",
      steps: [
        [
          "Look at StarterGui. A ScreenGui named Shop holds a TextButton named Buy.",
          "StarterGui ▸ Shop ▸ Buy",
        ],
        [
          "Select Buy, open the arrow beside Script in the top bar and choose Local Script.",
          "Top bar ▸ Home ▸ Script ▸ Local Script",
          lua(lines(c.button, 1, 2)),
        ],
        [
          "Answer each click. Activated works for mouse, touch and gamepad.",
          "Buy ▸ LocalScript",
          lua(lines(c.button, 4, 7)),
        ],
        run("Press Play and click the button.", "The number goes up."),
        [
          "Think about it: would another player see your clicks?",
          "Your notes",
          { see: "No. They exist only on your screen." },
        ],
      ],
      check: "The text of the button changes with every click.",
      mistakes: [
        [
          "Nothing happens when you click.",
          "You added a Script. On the screen only a LocalScript runs.",
        ],
        [
          "The button is not visible in the game.",
          "It has to be in a ScreenGui inside StarterGui.",
        ],
      ],
    },
    q: [
      "choice",
      "Where does a LocalScript run?",
      [
        "On the device of one player",
        "On the server of Roblox",
        "Only in Studio",
      ],
      0,
      "Each player has their own copy of it.",
      5,
    ],
    second: {
      task: "Ask the server to sell something",
      goal: "Send a message from the button to the server, and let the server take the coins.",
      why: "The screen may ask, but only the server may decide. Otherwise everybody could give themselves coins.",
      result: "A potion for 5 coins, and the leaderboard shows 15.",
      pre: [PLACE],
      roblox: {
        name: "RemoteEvent",
        at: [["Explorer", "ReplicatedStorage", "⊕", "RemoteEvent"]],
        panel: "Explorer",
        docs: D + "scripting/events/remote",
        steps: [
          [
            "Add a RemoteEvent to ReplicatedStorage and name it BuyPotion. Both sides can see it there.",
            "Explorer ▸ ReplicatedStorage ▸ ⊕ ▸ RemoteEvent",
          ],
          [
            "Change the LocalScript of the button. It only sends a message.",
            "Buy ▸ LocalScript",
            lua(c.buyClient),
          ],
          [
            "Receive it in the script Shop. The first value is always the player who sent it.",
            "ServerScriptService ▸ Shop",
            lua(lines(c.buyServer, 1, 6)),
          ],
          [
            "Check the coins before you take them.",
            "ServerScriptService ▸ Shop",
            lua(lines(c.buyServer, 7, 13)),
          ],
          run(
            "Press Play, open the leaderboard with Tab and buy five times.",
            "The coins go from 20 to 0, and the fifth click does nothing.",
          ),
        ],
        check: "The coins never go below 0.",
        mistakes: [
          [
            "The coins change on the screen, but the server does not know.",
            "You changed the value in the LocalScript. Such a change stays on that device.",
          ],
          [
            "BuyPotion is not a valid member.",
            "The RemoteEvent has another name, or it is not in ReplicatedStorage.",
          ],
        ],
      },
      q: [
        "choice",
        "Who takes the coins away?",
        ["The server", "The button", "The LocalScript"],
        0,
        "Values that count belong to the server. Everything else can be cheated.",
        4,
      ],
    },
  },

  "luau-for-beginners-11": {
    task: "Never trust the client",
    goal: "Build a shop in which the server checks every wish and gives an answer.",
    why: "Cheaters can send any message to your server. A safe server checks each one.",
    result: "A shop that sells a potion, and refuses a shield and a dragon.",
    pre: [PLACE],
    roblox: {
      name: "RemoteFunction",
      at: [["Explorer", "ReplicatedStorage", "BuyItem"]],
      panel: "Explorer",
      docs: D + "scripting/security/security-tactics",
      notes:
        "A RemoteEvent only sends. A RemoteFunction also waits for an answer.",
      steps: [
        [
          "Keep the prices on the server.",
          "ServerScriptService ▸ Shop",
          lua(lines(c.shopServer, 1, 3)),
        ],
        [
          "Check the wish first: is it a text, and is it for sale?",
          "ServerScriptService ▸ Shop",
          lua(lines(c.shopServer, 5, 9)),
        ],
        [
          "Then check the money, and only then sell. Every way out gives an answer.",
          "ServerScriptService ▸ Shop",
          lua(lines(c.shopServer, 11, 18)),
        ],
        [
          "Connect all three buttons with one LocalScript, and show the answer.",
          "StarterGui ▸ Shop ▸ LocalScript",
          lua(c.shopClient),
        ],
        run(
          "Press Play and try all buttons.",
          "The potion is sold. The shield is too expensive, and the dragon is not for sale.",
        ),
      ],
      check:
        "The client never sends a price. It sends only the name of the thing.",
      mistakes: [
        [
          "The button hangs after a click.",
          "OnServerInvoke has an error or gives no answer. Look at Output.",
        ],
        [
          "You send the price from the button.",
          "Then a cheater sends 0. The server has to look it up.",
        ],
      ],
    },
    q: [
      "choice",
      "What may a client send to the shop?",
      [
        "What the player wants",
        "How much it costs",
        "How many coins the player has left",
      ],
      0,
      "A wish can be checked. A price from the client could be anything.",
      2,
    ],
    second: {
      task: "Save the coins",
      goal: "Load the coins when a player joins, save them when they leave, and stay safe when that fails.",
      why: "Players come back when their things are still there. But saving goes over the internet, and that can fail.",
      result:
        "A script that saves in a published game, and only writes a message in a local one.",
      pre: [PLACE],
      roblox: {
        name: "DataStoreService",
        at: [["Explorer", "ServerScriptService", "Saving"]],
        panel: "Script editor",
        docs: D + "cloud-services/data-stores",
        notes:
          "DataStores work only in a published game. To test them in Studio, switch on Enable Studio Access to API Services in the settings of your own game.",
        steps: [
          [
            "Load inside pcall. It catches the error and tells you if it worked.",
            "ServerScriptService ▸ Saving",
            lua(lines(c.saving, 1, 13)),
          ],
          [
            "Remember whether loading worked.",
            "ServerScriptService ▸ Saving",
            lua(lines(c.saving, 14, 15)),
          ],
          [
            "Save only what was loaded. Otherwise a failed start would delete the coins.",
            "ServerScriptService ▸ Saving",
            lua(lines(c.saving, 17, 29)),
          ],
          [
            "Connect both, and save everybody when the server closes.",
            "ServerScriptService ▸ Saving",
            lua(lines(c.saving, 31, 40)),
          ],
          run(
            "Press Play in your local place.",
            "“Could not load”, because the place is not published. The game goes on anyway.",
          ),
        ],
        check: "The game still works when loading fails.",
        mistakes: [
          [
            "The coins are 20 again each time.",
            "The place is not published, or the access for Studio is switched off.",
          ],
          [
            "You save in every second.",
            "There is a limit. Save when a player leaves, and now and then.",
          ],
        ],
      },
      q: [
        "choice",
        "What does pcall do?",
        [
          "It runs code and tells you whether it failed",
          "It calls a player",
          "It makes code faster",
        ],
        0,
        "Without pcall, one failed answer from the internet would stop the whole script.",
        1,
      ],
    },
  },

  "luau-for-beginners-12": {
    task: "One script for all coins",
    goal: "Replace a script in every coin by a single one that finds coins by their tag.",
    why: "A hundred scripts that never rest make a game slow, above all on phones.",
    result: "The same coins, with one script and without endless loops.",
    pre: [PLACE],
    roblox: {
      name: "CollectionService",
      at: [["Properties", "Tags"]],
      panel: "Properties",
      docs: D + "reference/engine/classes/CollectionService",
      notes:
        "The Script Profiler of Studio shows which script needs the most time.",
      steps: [
        [
          "Look into a coin. Each has a script that turns it for ever. Delete these five scripts.",
          "Workspace ▸ Coin ▸ Turn",
          lua(c.manyCoins),
        ],
        ["Select all coins and look at their tag, Coin.", "Properties ▸ Tags"],
        [
          "Write one function that prepares a coin. It waits for a touch and does not run in between.",
          "ServerScriptService ▸ Coins",
          lua(lines(c.taggedCoins, 1, 14)),
        ],
        [
          "Use it for all coins that exist, and for those that come later.",
          "ServerScriptService ▸ Coins",
          lua(lines(c.taggedCoins, 16, 19)),
        ],
        run("Press Play and collect.", "Each coin counts once."),
      ],
      check: "A copy of a coin works at once, without a new script.",
      mistakes: [
        [
          "A new coin does nothing.",
          "It has no tag. Copy a coin that works, or add the tag Coin in Properties.",
        ],
        [
          "One coin counts twice.",
          "Two feet touched it. The attribute Taken has to be set before the point is given.",
        ],
      ],
    },
    q: [
      "choice",
      "Why is Touched better than a loop that asks all the time?",
      [
        "It does something only when something happens",
        "It works without a script",
        "Loops are forbidden",
      ],
      0,
      "Waiting for an event costs nearly nothing. Asking sixty times a second does.",
      3,
    ],
    second: {
      task: "Finish a game with rounds",
      goal: "Place coins at random, count down and show who was faster: the players or the clock.",
      why: "This is a whole game loop: prepare, play, result, and again from the start.",
      result: "Rounds of 20 seconds that all players see.",
      pre: [PLACE],
      roblox: {
        name: "Round",
        at: [["Explorer", "ServerScriptService", "Round"]],
        panel: "Script editor",
        docs: D + "tutorials",
        notes:
          "This is your final project. Try each step before you look at the video.",
        steps: [
          [
            "Get everything you need: the message for the screen, and the coin that waits in ServerStorage.",
            "ServerScriptService ▸ Round",
            lua(lines(c.round, 1, 8)),
          ],
          [
            "Write a function that places copies at random.",
            "ServerScriptService ▸ Round",
            lua(lines(c.round, 10, 17)),
          ],
          [
            "Start the endless game loop: make a folder and fill it.",
            "ServerScriptService ▸ Round",
            lua(lines(c.round, 18, 22)),
          ],
          [
            "Count down, stop early when all coins are gone, and show the result.",
            "ServerScriptService ▸ Round",
            lua(lines(c.round, 24, 35)),
          ],
          [
            "Show the message on every screen.",
            "StarterGui ▸ Messages ▸ Message ▸ LocalScript",
            lua(c.messageClient),
          ],
          run(
            "Press Play and collect. Then change one rule of the game.",
            "“You win!” or “Time is up!”, and then the next round.",
          ),
        ],
        check: "The next round starts by itself, with coins in new places.",
        mistakes: [
          [
            "Old coins stay from the last round.",
            "folder:Destroy() removes all of them at once. It has to run after each round.",
          ],
          [
            "The text does not change.",
            "The server changes Message in ReplicatedStorage, and the LocalScript has to listen to the same one.",
          ],
        ],
      },
      q: [
        "choice",
        "Why is the message in ReplicatedStorage?",
        [
          "The server and all players can see it there",
          "It is saved there for ever",
          "Only the server can see it there",
        ],
        0,
        "ServerStorage is only for the server. ReplicatedStorage is shared.",
        5,
      ],
    },
  },
};

export default Object.fromEntries(
  Object.entries(course).map(([id, { second, ...lesson }]) => [
    id,
    {
      engines: ["roblox"],
      ...lesson,
      second: { engines: ["roblox"], ...second },
    },
  ]),
);
