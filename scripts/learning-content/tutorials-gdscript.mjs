// Tutorials: GDScript for Beginners. From a first print to a small coin game with a
// saved result. Shorthand is documented in common.mjs, and `second` is the other
// task of a lesson. Every step was done in Godot 4.8 on 26 December 2026 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import * as c from "./gdscript-code.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const gd = (text, see) => ({
  code: ["gdscript", text.replace(/^\n+/, "").trimEnd()],
  ...(see ? { see } : {}),
});
const lines = (text, from, to) =>
  text
    .split("\n")
    .slice(from - 1, to)
    .join("\n");
const MAIN = "Script ▸ main.gd";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const run = (action, see) => [action, RUN, { see }];
const PROJECT = "The project of this task. You can download it above the steps";

const course = {
  "gdscript-for-beginners-1": {
    task: "Write your first script",
    goal: "Give a node a script that writes two lines into the Output panel.",
    why: "Without a script, a scene only stands there. GDScript is the language that brings a Godot game to life.",
    result: "“Hello, game!” in the Output panel.",
    pre: [
      "Godot 4.3 or newer, free from godotengine.org",
      "No programming knowledge is needed",
    ],
    godot: {
      name: "Attach Script",
      at: [["Scene dock", "Attach Script"]],
      panel: "Scene dock",
      docs: D + "getting_started/step_by_step/scripting_first_script.html",
      steps: [
        [
          "Make a new project and press 2D Scene. Press F2 and name the node Main.",
          "Scene dock ▸ 2D Scene",
        ],
        [
          "Press the button with the scroll. Switch Template off and press Create.",
          "Scene dock ▸ Attach Script",
        ],
        [
          "Leave the first line as it is. Write the rest below it, with a Tab at the start of the last two lines.",
          MAIN,
          gd(c.hello),
        ],
        [
          "Press Ctrl+S, save the scene as main.tscn and press F6.",
          RUN,
          { see: "An empty game window opens." },
        ],
        [
          "Look at Output and stop the game with F8.",
          "Bottom panel ▸ Output",
          { see: "“Hello, game!” and “My name is Main”." },
        ],
      ],
      check: "Output shows both lines after you press F6.",
      mistakes: [
        [
          "Godot says: Can't run project, no main scene defined.",
          "You have pressed F5, and Godot does not know yet which scene to start. Save your scene with Ctrl+S, and choose Select Current in this window. Or press F6, which runs the open scene.",
        ],
        [
          "A line is red.",
          "Look for a missing colon, bracket or quotation mark in this line and in the one before it.",
        ],
        [
          "The game runs, but Output stays empty.",
          "The script does not belong to the node. Main needs a small scroll beside its name in the Scene dock.",
        ],
      ],
    },
    q: [
      "choice",
      "When does Godot run the function _ready?",
      [
        "Once, when the node is in the scene and ready",
        "In every picture of the game",
        "Only when you call it yourself",
      ],
      0,
      "_ready is the right place for everything that happens once at the start.",
      3,
    ],
    second: {
      task: "Learn the rules of the language",
      goal: "Write a comment and a block, and repair two mistakes that you make on purpose.",
      why: "Most errors of beginners are only four small things. When you have seen them once, you find them in seconds.",
      result: "A script without red lines, and you know what they mean.",
      godot: {
        name: "Script editor",
        at: [["Script"]],
        panel: "Script editor",
        docs: D + "tutorials/scripting/gdscript/gdscript_basics.html",
        steps: [
          [
            "Write a comment above the function. It starts with #, and Godot skips it.",
            MAIN,
            gd("# This runs once, when the scene is ready."),
          ],
          [
            "Change the last line. Both lines with a Tab belong to the function above them.",
            MAIN,
            gd(lines(c.rules, 4, 6)),
          ],
          [
            "Delete the colon after _ready() and read the message at the bottom. Then put it back.",
            "Script ▸ main.gd ▸ line 4",
            {
              see: "The next lines are red. The mistake is often one line before the red one.",
            },
          ],
          [
            "Write Print with a capital P, read the message, and change it back.",
            "Script ▸ main.gd ▸ line 5",
            { see: "Function “Print()” not found. Capital letters count." },
          ],
          run("Press F6.", "Both lines, in the same order as in the script."),
        ],
        check: "The script has no red line, and you can say what a Tab does.",
        mistakes: [
          [
            "Godot says “Mixed use of tabs and spaces”.",
            "Use only Tab at the start of lines. Delete the spaces and press Tab.",
          ],
          [
            "A line does nothing.",
            "Look for a # in front of it. Then it is a comment.",
          ],
        ],
      },
      q: [
        "choice",
        "How does Godot know which lines belong to a function?",
        [
          "They start with a Tab below the line with the colon",
          "They are green",
          "They stand between two empty lines",
        ],
        0,
        "Other languages use curly brackets for this. GDScript uses the space at the start of the line.",
        2,
      ],
    },
  },

  "gdscript-for-beginners-2": {
    task: "Remember a name and a score",
    goal: "Make two variables, change one of them and print both.",
    why: "Every game remembers things: points, names, lives and places. Each of them is a variable.",
    result: "“Mia has 15 points” in Output.",
    pre: ["Your first script"],
    godot: {
      name: "Variables",
      at: [["Script", "main.gd"]],
      panel: "Script editor",
      docs: D + "tutorials/scripting/gdscript/gdscript_basics.html",
      steps: [
        [
          "Make two variables at the top, outside of any function. Text needs quotation marks.",
          MAIN,
          gd(lines(c.score, 3, 4)),
        ],
        [
          "Add points in _ready. += adds to what is already there.",
          MAIN,
          gd(lines(c.score, 6, 8)),
        ],
        [
          "Print the text and the values in one line, with commas between them.",
          MAIN,
          gd(lines(c.score, 9, 9)),
        ],
        run("Press F6.", "Mia has 15 points"),
        [
          "Add a third variable for the level and print it too.",
          MAIN,
          { see: "The new value appears in Output." },
        ],
      ],
      check: "When you change 10 to 100, Output shows 105 points.",
      mistakes: [
        [
          "Output shows the word player_name and not the name.",
          "The variable stands in quotation marks. Remove them, then Godot shows what is inside.",
        ],
        [
          "Identifier “scor” not declared.",
          "The name is misspelled. It has to be the same everywhere.",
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
      goal: "Use the four most common types and let Godot refuse a wrong value.",
      why: "When Godot knows the type, it finds mistakes while you write, not when a player meets them.",
      result: "Health that can never be more than 100, and never a text.",
      godot: {
        name: "Typed variables",
        at: [["Script", "main.gd"]],
        panel: "Script editor",
        docs: D + "tutorials/scripting/gdscript/static_typing.html",
        notes:
          "With := Godot finds the type by itself. var speed := 2.5 is the same as var speed: float = 2.5.",
        steps: [
          [
            "Make a constant. Its value can never change.",
            MAIN,
            gd(lines(c.types, 3, 3)),
          ],
          [
            "Make one variable of each type: a whole number, a number with a point, a text, and true or false.",
            MAIN,
            gd(lines(c.types, 4, 7)),
          ],
          [
            "Try to put a text into health and read the message.",
            MAIN,
            gd(
              'func _ready():\n\thealth = "full"',
              "Cannot assign a value of type “String” as “int”.",
            ),
          ],
          [
            "Replace that line with a real healing. mini takes the smaller of two numbers.",
            MAIN,
            gd(lines(c.types, 9, 13)),
          ],
          run("Press F6.", "Level 1: 100 health, speed 2.5"),
        ],
        check: "Health stays at 100, no matter how much you add.",
        mistakes: [
          [
            "7 / 2 gives 3 and not 3.5.",
            "Two whole numbers give a whole number. Write 7 / 2.0 when you need the rest.",
          ],
          [
            "Godot will not change MAX_HEALTH.",
            "That is what const is for. Use var for a value that changes.",
          ],
        ],
      },
      q: [
        "choice",
        "Which type fits for the number of lives?",
        ["int", "float", "String"],
        0,
        "Lives are counted in whole numbers. There is no half life here.",
        2,
      ],
    },
  },

  "gdscript-for-beginners-3": {
    task: "React to the health",
    goal: "Show a different message for no health, little health and enough health.",
    why: "A game is a long row of decisions: is the door open, was the enemy hit, is the time over?",
    result: "Three branches, of which exactly one runs.",
    godot: {
      name: "if, elif and else",
      at: [["Script", "main.gd"]],
      panel: "Script editor",
      docs: D + "tutorials/scripting/gdscript/gdscript_basics.html",
      steps: [
        [
          "Make a variable and an if. The line below runs only when the condition is true.",
          MAIN,
          gd(lines(c.health, 3, 7)),
        ],
        [
          "Add a second question. It is asked only when the first answer was no.",
          MAIN,
          gd(lines(c.health, 8, 9)),
        ],
        ["Catch everything else.", MAIN, gd(lines(c.health, 10, 11))],
        run("Press F6.", "Careful!"),
        [
          "Change health to 0, then to 100, and run it each time.",
          "Script ▸ main.gd ▸ line 3",
          { see: "“Game over”, then “All is well”." },
        ],
      ],
      check: "Each value of health gives exactly one message.",
      mistakes: [
        [
          "Godot complains about a single = in the condition.",
          "Write == to compare. One = puts a value into a variable.",
        ],
        [
          "The wrong branch runs.",
          "The questions are asked from top to bottom. Put the narrowest one first.",
        ],
      ],
    },
    q: [
      "choice",
      "health is 0. Which branches run in this script?",
      ["Only the first one", "The first and the second one", "All three"],
      0,
      "0 is also less than 50, but elif is not asked any more when the if was true.",
      2,
    ],
    second: {
      task: "Combine conditions",
      goal: "Open a door only with a key and enough coins, and choose an attack with match.",
      why: "Real rules have more than one part. and, or and match keep them short.",
      result: "A door that stays closed, and an attack that fits the weapon.",
      godot: {
        name: "and, or and match",
        at: [["Script", "main.gd"]],
        panel: "Script editor",
        docs: D + "tutorials/scripting/gdscript/gdscript_basics.html",
        steps: [
          [
            "Make three variables for what the player has.",
            MAIN,
            gd(lines(c.door, 3, 5)),
          ],
          ["Ask for both things with and.", MAIN, gd(lines(c.door, 7, 11))],
          [
            "Compare the weapon with several values. The line with _ stands for everything else.",
            MAIN,
            gd(lines(c.door, 13, 19)),
          ],
          run(
            "Press F6.",
            "The door stays closed, and the attack is from far.",
          ),
          [
            "Change and to or, and run it again.",
            "Script ▸ main.gd ▸ line 8",
            { see: "The door opens. The key alone is enough now." },
          ],
        ],
        check:
          "With has_key true and coins 5, the door opens in both versions.",
        mistakes: [
          [
            "No branch of match runs.",
            "The text has to be exactly the same. “Bow” is not “bow”.",
          ],
          [
            "You want the opposite of a condition.",
            "Write not in front of it: if not has_key.",
          ],
        ],
      },
      q: [
        "choice",
        "has_key is true and coins is 3. What is has_key or coins >= 5?",
        ["true", "false", "3"],
        0,
        "With or, one true part is enough.",
        5,
      ],
    },
  },

  "gdscript-for-beginners-4": {
    task: "Place eight pictures with a loop",
    goal: "Make eight sprites in a row with one block of code.",
    why: "Coins, bullets, stars and enemies come in crowds. A loop makes them all.",
    result: "Eight pictures beside each other in the game window.",
    godot: {
      name: "for",
      at: [["Script", "main.gd"]],
      panel: "Script editor",
      docs: D + "tutorials/scripting/gdscript/gdscript_basics.html",
      notes: "Every new Godot project has the picture icon.svg.",
      steps: [
        ["Load the picture once, at the top.", MAIN, gd(lines(c.row, 3, 3))],
        [
          "Start a loop with eight rounds. i is 0 in the first round and 7 in the last.",
          MAIN,
          gd(lines(c.row, 5, 6)),
        ],
        [
          "In each round, make a sprite with this picture.",
          MAIN,
          gd(lines(c.row, 7, 9)),
        ],
        [
          "Put each one further to the right, and add it to the scene.",
          MAIN,
          gd(lines(c.row, 10, 11)),
        ],
        run("Press F6.", "Eight pictures in a row."),
      ],
      check: "With range(4) there are only four pictures.",
      mistakes: [
        [
          "The window is empty.",
          "add_child is missing, or it stands outside of the loop. It needs two Tabs.",
        ],
        [
          "All pictures are in the same place.",
          "The position has to use i. Without it, every round gives the same number.",
        ],
      ],
    },
    q: [
      "choice",
      "Which numbers does range(3) give?",
      ["0, 1 and 2", "1, 2 and 3", "0, 1, 2 and 3"],
      0,
      "Counting starts at 0 and stops before 3. That still makes three rounds.",
      2,
    ],
    second: {
      task: "Repeat until it is enough",
      goal: "Use while, continue and break to control a loop.",
      why: "Sometimes you do not know how often something must happen, only when it should stop.",
      result: "Three jumps, and then the numbers 1, 3, 5 and 7.",
      godot: {
        name: "while",
        at: [["Script", "main.gd"]],
        panel: "Script editor",
        docs: D + "tutorials/scripting/gdscript/gdscript_basics.html",
        steps: [
          [
            "Let the player jump while there is enough energy. Print the result after the loop.",
            MAIN,
            gd(lines(c.energy, 3, 10)),
          ],
          [
            "Count from 1 to 10. The second number of range is not included.",
            MAIN,
            gd(lines(c.energy, 12, 12)),
          ],
          [
            "Skip even numbers with continue, and leave the loop with break.",
            MAIN,
            gd(lines(c.energy, 13, 17)),
          ],
          run("Press F6.", "Jumps: 3, energy left: 10. Then 1, 3, 5 and 7."),
          [
            "Remember how to stop a loop that never ends.",
            "Run bar ▸ Stop (F8)",
          ],
        ],
        check: "With 200 energy the player jumps six times.",
        mistakes: [
          [
            "The game window hangs.",
            "Nothing in the while block changes its condition. Press F8 and add that line.",
          ],
          [
            "break ends too early.",
            "Look at the order. What stands above break still runs in that round.",
          ],
        ],
      },
      q: [
        "choice",
        "What does continue do?",
        [
          "It goes on with the next round",
          "It ends the loop",
          "It pauses the game",
        ],
        0,
        "continue skips only the rest of this round. break ends the whole loop.",
        3,
      ],
    },
  },

  "gdscript-for-beginners-5": {
    task: "Write a function of your own",
    goal: "Write take_damage once and use it twice.",
    why: "Code that stands in one place has to be changed in one place only.",
    result: "Two hits, and the health goes from 100 to 20.",
    godot: {
      name: "func",
      at: [["Script", "main.gd"]],
      panel: "Script editor",
      docs: D + "tutorials/scripting/gdscript/gdscript_basics.html",
      steps: [
        ["Make a variable for the health.", MAIN, gd(lines(c.damage, 3, 3))],
        [
          "Write the function. amount is what it needs to know.",
          MAIN,
          gd(lines(c.damage, 9, 11)),
        ],
        [
          "Call it two times in _ready, with different numbers.",
          MAIN,
          gd(lines(c.damage, 5, 7)),
        ],
        run("Press F6.", "Ouch! Health: 70, then 20."),
        [
          "Write a function heal that adds health, and call it after the hits.",
          MAIN,
          { see: "The health goes up again." },
        ],
      ],
      check: "take_damage(10) in _ready takes exactly 10 health.",
      mistakes: [
        [
          "Nothing happens.",
          "A function runs only when it is called. Its name with brackets has to stand somewhere.",
        ],
        [
          "Too few arguments for “take_damage()” call.",
          "The brackets are empty. The function wants to know how much.",
        ],
      ],
    },
    q: [
      "choice",
      "Why is a function better than writing the same lines twice?",
      [
        "You change it in one place, and it is right everywhere",
        "The game needs no memory for it",
        "Godot allows only short scripts",
      ],
      0,
      "Two copies are soon different, and then one of them is wrong.",
      2,
    ],
    second: {
      task: "Get an answer back",
      goal: "Write a function that works out the damage after armor and returns it.",
      why: "Functions that answer a question can be used anywhere, and they are easy to test.",
      result: "A hit of 50 does 30 damage, and a weak hit still does 1.",
      godot: {
        name: "return",
        at: [["Script", "main.gd"]],
        panel: "Script editor",
        docs: D + "tutorials/scripting/gdscript/gdscript_basics.html",
        steps: [
          [
            "Write the first line. -> int says that the answer is a whole number.",
            MAIN,
            gd(lines(c.armor, 7, 7)),
          ],
          [
            "Give the answer back. maxi takes the bigger of two numbers.",
            MAIN,
            gd(lines(c.armor, 8, 8)),
          ],
          ["Ask it twice in _ready.", MAIN, gd(lines(c.armor, 3, 5))],
          run("Press F6.", "Hit: 30 and Hit: 1"),
          [
            "Write is_alive. It takes health and returns true or false.",
            MAIN,
            gd("func is_alive(health: int) -> bool:\n\treturn health > 0"),
          ],
        ],
        check: "print(damage_after_armor(5, 5)) shows 1.",
        mistakes: [
          [
            "Not all code paths return a value.",
            "There is a way through the function without return. Give an answer there too.",
          ],
          [
            "The answer does not appear.",
            "return only gives it back. Print it, or put it into a variable.",
          ],
        ],
      },
      q: [
        "choice",
        "What happens with lines below return in the same block?",
        ["They never run", "They run first", "They run once more"],
        0,
        "return leaves the function at once.",
        2,
      ],
    },
  },

  "gdscript-for-beginners-6": {
    task: "Keep things in a list",
    goal: "Build a small bag: add, count, remove and look for things.",
    why: "Bags, enemies, levels and high scores are all lists.",
    result: "A bag with a sword and a key, and an open door.",
    godot: {
      name: "Array",
      at: [["Script", "main.gd"]],
      panel: "Script editor",
      docs: D + "classes/class_array.html",
      steps: [
        ["Make an array with two things.", MAIN, gd(lines(c.items, 3, 3))],
        [
          "Add a third thing, and print the first one and how many there are.",
          MAIN,
          gd(lines(c.items, 5, 7)),
        ],
        [
          "Take the apple out, go through the rest and ask for the key.",
          MAIN,
          gd(lines(c.items, 8, 12)),
        ],
        run("Press F6.", "Sword and Key are left, and the door opens."),
        [
          "Print items[2] after the apple is gone and read the error. Then remove that line.",
          MAIN,
          { see: "Out of bounds. With two things the last number is 1." },
        ],
      ],
      check: "You can say what items[1] is before you run the script.",
      mistakes: [
        [
          "The first thing is missing in your loop.",
          "Counting starts at 0. items[0] is the first one.",
        ],
        [
          "erase took out only one of two apples.",
          "It removes the first one that it finds. Call it again for the next.",
        ],
      ],
    },
    q: [
      "choice",
      "An array has five things. Which number has the last one?",
      ["4", "5", "0"],
      0,
      "The numbers go from 0 to 4. That makes five.",
      2,
    ],
    second: {
      task: "Look things up by name",
      goal: "Build a price list in which each thing has a name and a price.",
      why: "In a shop nobody asks for thing number 17. A dictionary finds it by its name.",
      result:
        "A list of prices, and a safe answer for things that are not for sale.",
      godot: {
        name: "Dictionary",
        at: [["Script", "main.gd"]],
        panel: "Script editor",
        docs: D + "classes/class_dictionary.html",
        steps: [
          [
            "Make a dictionary. The name stands before the colon and the price after it.",
            MAIN,
            gd(lines(c.prices, 3, 3)),
          ],
          [
            "Add a key and make the apple more expensive.",
            MAIN,
            gd(lines(c.prices, 5, 7)),
          ],
          [
            "Print the whole list, and ask for something that is not there.",
            MAIN,
            gd(lines(c.prices, 8, 10)),
          ],
          run("Press F6.", "Three prices, and 0 for the dragon."),
          [
            "Decide: is an array or a dictionary better for the levels of a game, and for the names of players with their points?",
            "Your notes",
          ],
        ],
        check: 'prices.get("Shield", 0) gives 0 and no error.',
        mistakes: [
          [
            "Invalid access to property or key.",
            "This name is not in the dictionary. Use get, or ask with in first.",
          ],
          [
            "You have the same thing twice.",
            "“Apple” and “apple” are two names. Decide on one way to write them.",
          ],
        ],
      },
      q: [
        "choice",
        'The key “Sword” is there already. What does prices["Sword"] = 60 do?',
        ["It changes the price", "It adds a second sword", "It is an error"],
        0,
        "Each name can be there only once.",
        2,
      ],
    },
  },

  "gdscript-for-beginners-7": {
    task: "Change other nodes",
    goal: "Change a picture and a text from the script of their parent, and let the picture turn.",
    why: "Nearly every script talks to other nodes: a health bar, a door, a sound.",
    result: "A golden, turning hero and the title “Level 1”.",
    pre: [PROJECT],
    godot: {
      name: "$ and @onready",
      at: [["Script", "main.gd"]],
      panel: "Script editor",
      docs: D + "tutorials/scripting/nodes_and_scene_instances.html",
      steps: [
        [
          "Look at the scene: Hero and Title are children of Main.",
          "Scene dock ▸ Main",
        ],
        [
          "Open the script of Main and find both nodes by name.",
          MAIN,
          gd(lines(c.hero, 3, 4)),
        ],
        ["Change them when the scene starts.", MAIN, gd(lines(c.hero, 6, 9))],
        [
          "Turn the hero a little in every picture.",
          MAIN,
          gd(lines(c.hero, 11, 12)),
        ],
        run("Press F6.", "The hero is golden and turns below “Level 1”."),
      ],
      check: "With 4.0 in the last line the hero turns twice as fast.",
      mistakes: [
        [
          "The game stops with “null instance”.",
          "The name after $ is not the name in the Scene dock. Capital letters count here too.",
        ],
        [
          "You want a node deeper in the tree.",
          "Write the whole way: $Player/Picture.",
        ],
      ],
    },
    q: [
      "choice",
      "Why do the variables need @onready?",
      [
        "The children are there only when the scene is ready",
        "It makes the game faster",
        "Without it, the picture is not golden",
      ],
      0,
      "Variables at the top are filled very early. @onready waits until the nodes exist.",
      2,
    ],
    second: {
      task: "Make copies of a scene",
      goal: "Place ten coins from one coin scene at random places.",
      why: "You build one coin well, and then you have as many as you like.",
      result: "Ten coins, in other places each time you start.",
      pre: [PROJECT],
      godot: {
        name: "instantiate",
        at: [["Script", "main.gd"]],
        panel: "Script editor",
        docs: D + "tutorials/scripting/nodes_and_scene_instances.html",
        steps: [
          [
            "Open coin.tscn and look at the coin. Your own small scene works too.",
            "FileSystem ▸ coin.tscn",
          ],
          [
            "Open the script of the main scene and load the coin at the top.",
            MAIN,
            gd(lines(c.spawn, 3, 3)),
          ],
          [
            "Make a new copy in each round of a loop.",
            MAIN,
            gd(lines(c.spawn, 5, 7)),
          ],
          [
            "Give it a random place and add it.",
            MAIN,
            gd(lines(c.spawn, 8, 9)),
          ],
          run("Press F6 two times.", "Ten coins, each time in other places."),
        ],
        check: "When you change the colour in coin.tscn, all ten coins change.",
        mistakes: [
          [
            "Godot cannot load coin.tscn.",
            "The path has to be exact. Drag the file from FileSystem into the script, and Godot writes it for you.",
          ],
          [
            "All coins lie in one place.",
            "The line with randf_range has to be inside the loop.",
          ],
        ],
      },
      q: [
        "choice",
        "You change coin.tscn. What happens with the ten coins of the loop?",
        [
          "All of them have the change",
          "Only the first one changes",
          "Nothing, they are copies",
        ],
        0,
        "The copies are made from the scene each time the game starts.",
        3,
      ],
    },
  },

  "gdscript-for-beginners-8": {
    task: "Move with the arrow keys",
    goal: "Move a picture in all directions, equally fast on every computer.",
    why: "This is the moment when a program becomes a game: the player decides.",
    result: "A picture that follows the arrow keys.",
    pre: [PROJECT],
    godot: {
      name: "Input.get_vector",
      at: [["Script", "player.gd"]],
      panel: "Script editor",
      docs: D + "tutorials/inputs/input_examples.html",
      notes:
        "ui_left, ui_right, ui_up and ui_down are in every project. Your own keys are made in Project ▸ Project Settings ▸ Input Map.",
      steps: [
        [
          "Decide on a speed. The number is pixels each second.",
          "Script ▸ player.gd",
          gd(lines(c.mover, 3, 3)),
        ],
        [
          "Ask in every picture which arrow keys are held.",
          "Script ▸ player.gd",
          gd(lines(c.mover, 5, 6)),
        ],
        [
          "Move by direction, speed and time.",
          "Script ▸ player.gd",
          gd(lines(c.mover, 7, 7)),
        ],
        run("Press F6 and hold the arrow keys.", "The picture moves."),
        [
          "Take delta out and run it again. Then put it back.",
          "Script ▸ player.gd ▸ line 7",
          {
            see: "The picture is gone at once. It moved 300 pixels in every frame.",
          },
        ],
      ],
      check: "Two keys at the same time move it diagonally, but not faster.",
      mistakes: [
        [
          "The picture does not move.",
          "Click in the game window once. The keys go to the window in front.",
        ],
        [
          "Up and down are swapped.",
          "y grows downwards in 2D. Keep the order: left, right, up, down.",
        ],
      ],
    },
    q: [
      "choice",
      "What would happen without delta?",
      [
        "The game would be faster on a faster computer",
        "The picture would be bigger",
        "The keys would be swapped",
      ],
      0,
      "_process runs more often on a fast computer. delta evens that out.",
      3,
    ],
    second: {
      task: "Stop at a wall",
      goal: "Use a CharacterBody2D that stops at walls, and print what it hits.",
      why: "Walls, floors and doors only work when something can touch them.",
      result: "A player that slides along the wall.",
      pre: [PROJECT],
      godot: {
        name: "move_and_slide",
        at: [["Script", "player.gd"]],
        panel: "Script editor",
        docs: D + "tutorials/physics/using_character_body_2d.html",
        steps: [
          [
            "Look at the scene. The player is a CharacterBody2D and the wall a StaticBody2D, each with a CollisionShape2D.",
            "Scene dock ▸ Player",
          ],
          [
            "Open the script of the player. Bodies move in _physics_process.",
            "Script ▸ player.gd",
            gd(lines(c.walker, 3, 5)),
          ],
          [
            "Set the velocity and let Godot move the body. There is no delta here, because move_and_slide uses it already.",
            "Script ▸ player.gd",
            gd(lines(c.walker, 6, 7)),
          ],
          [
            "Print what was touched.",
            "Script ▸ player.gd",
            gd(lines(c.walker, 8, 9)),
          ],
          run(
            "Press F6 and walk into the wall.",
            "The player stops, and Output says “Hit: Wall”.",
          ),
        ],
        check:
          "Right and down together let the player slide down along the wall.",
        mistakes: [
          [
            "The player walks through the wall.",
            "One of them has no CollisionShape2D, or the shape is empty.",
          ],
          [
            "Output is full of the same line.",
            "It is printed in every step while they touch. That is right here.",
          ],
        ],
      },
      q: [
        "choice",
        "Which node is right for a wall that never moves?",
        ["StaticBody2D", "CharacterBody2D", "Sprite2D"],
        0,
        "A Sprite2D is only a picture. A StaticBody2D is solid and stays where it is.",
        1,
      ],
    },
  },

  "gdscript-for-beginners-9": {
    task: "Collect coins with a signal",
    goal: "Let a coin disappear when the player touches it.",
    why: "With signals you do not have to ask in every frame. The coin tells you when something happens.",
    result: "Coins that you can collect.",
    pre: [PROJECT],
    godot: {
      name: "body_entered",
      at: [["Script", "coin.gd"]],
      panel: "Script editor",
      docs: D + "getting_started/step_by_step/signals.html",
      steps: [
        [
          "Open coin.tscn. The coin is an Area2D: it notices who comes in.",
          "FileSystem ▸ coin.tscn",
        ],
        ["Open the script of the coin.", "Scene dock ▸ Coin ▸ Open Script"],
        [
          "Connect the signal with a function. There are no brackets after the name of the function.",
          "Script ▸ coin.gd",
          gd(lines(c.coin, 3, 4)),
        ],
        [
          "Remove the coin in that function.",
          "Script ▸ coin.gd",
          gd(lines(c.coin, 6, 7)),
        ],
        run(
          "Open main.tscn, press F6 and walk over some coins.",
          "Each coin disappears when you touch it.",
        ),
      ],
      check: "Only the coin that you touch is gone. The others stay.",
      mistakes: [
        [
          "Nothing happens.",
          "The coin or the player has no CollisionShape2D, or the function was never connected.",
        ],
        [
          "The game stops at the line with connect.",
          "Remove the brackets: connect(_on_body_entered) and not connect(_on_body_entered()).",
        ],
      ],
    },
    q: [
      "choice",
      "What is a signal?",
      [
        "A message from a node that something happened",
        "A sound",
        "A line between two nodes on the screen",
      ],
      0,
      "Whoever is interested connects a function. The sender does not need to know who listens.",
      3,
    ],
    second: {
      task: "Send your own signal",
      goal: "Let every coin report that it was collected, and count the points in the main scene.",
      why: "The coin does its job, the score does its own. So both can be used again.",
      result: "“Coins: 5” when you have them all.",
      pre: [PROJECT],
      godot: {
        name: "signal and emit",
        at: [["Script", "coin.gd"]],
        panel: "Script editor",
        docs: D + "getting_started/step_by_step/signals.html",
        steps: [
          [
            "Name your signal at the top of coin.gd.",
            "Script ▸ coin.gd",
            gd(lines(c.coinSignal, 3, 3)),
          ],
          [
            "Send it just before the coin disappears. Save.",
            "Script ▸ coin.gd",
            gd(lines(c.coinSignal, 8, 10)),
          ],
          [
            "Open main.gd and connect all coins. They are children of the node Coins.",
            MAIN,
            gd(lines(c.counter, 3, 7)),
          ],
          ["Count and show the points.", MAIN, gd(lines(c.counter, 9, 11))],
          run("Press F6 and collect coins.", "The number at the top goes up."),
        ],
        check: "When you add a sixth coin below Coins, it counts too.",
        mistakes: [
          [
            "The coins disappear, but nothing is counted.",
            "emit has to stand above queue_free, and the loop has to run in _ready.",
          ],
          [
            "Invalid assignment on a null instance.",
            "The Label has to be named Score, exactly as in the script.",
          ],
        ],
      },
      q: [
        "choice",
        "Why does the coin not change the text itself?",
        [
          "Then it can be used in other games without this text",
          "Coins cannot change texts",
          "It would be too slow",
        ],
        0,
        "The less a node knows about others, the more often you can use it.",
        2,
      ],
    },
  },

  "gdscript-for-beginners-10": {
    task: "Write a class for enemies",
    goal: "Write a plan for enemies, and a boss that takes over nearly everything from it.",
    why: "Slimes, dragons and ghosts have much in common. You write that only once.",
    result: "A slime and a dragon that take the same hit in different ways.",
    pre: [PROJECT],
    godot: {
      name: "class_name and extends",
      at: [["Script", "enemy.gd"]],
      panel: "Script editor",
      docs: D + "tutorials/scripting/gdscript/gdscript_basics.html",
      notes:
        "New scripts are made in FileSystem: right-click ▸ Create New ▸ Script.",
      steps: [
        [
          "Open enemy.gd. The first line gives the class a name for the whole project.",
          "FileSystem ▸ enemy.gd",
          gd(lines(c.enemy, 1, 1)),
        ],
        [
          "Write what every enemy has and can do. _init runs when a new one is made.",
          "Script ▸ enemy.gd",
          gd(lines(c.enemy, 3, 12)),
        ],
        [
          "Open boss.gd. Only hurt is different, and super calls the version of Enemy.",
          "Script ▸ boss.gd",
          gd(c.boss),
        ],
        [
          "Make one of each in main.gd and hurt both.",
          MAIN,
          gd(lines(c.fight, 3, 7)),
        ],
        run("Press F6.", "The slime has 10 health, the dragon 190."),
      ],
      check: "The dragon loses 10 less than every other enemy.",
      mistakes: [
        [
          "Godot does not know Enemy.",
          "Save enemy.gd first. The name is known only after that.",
        ],
        [
          "The dragon loses the full amount.",
          "The function in boss.gd has to have the same name, hurt.",
        ],
      ],
    },
    q: [
      "choice",
      "What does extends Enemy mean?",
      [
        "Boss has everything that Enemy has",
        "Boss is a child in the Scene dock",
        "Enemy is deleted",
      ],
      0,
      "This is called inheritance. You write only what is different.",
      3,
    ],
    second: {
      task: "Describe an item in the Inspector",
      goal: "Make a resource for items and fill it in without writing code.",
      why: "Designers can change prices and names, and nobody has to touch a script.",
      result: "A sword for 50 coins, made in the Inspector.",
      pre: [PROJECT],
      godot: {
        name: "Resource and @export",
        at: [["Inspector", "Item"]],
        panel: "Inspector",
        docs: D + "tutorials/scripting/resources.html",
        steps: [
          [
            "Open item.gd. It extends Resource, and @export shows a variable in the Inspector.",
            "FileSystem ▸ item.gd",
            gd(c.item),
          ],
          ["Open main.gd. It asks for an item.", MAIN, gd(c.shop)],
          [
            "Select Main, click the empty place beside Item and choose Item below New.",
            "Inspector ▸ Item",
          ],
          [
            "Write Sword as the title and 50 as the price.",
            "Inspector ▸ Item ▸ Title",
          ],
          run("Press F6.", "Sword costs 50"),
        ],
        check: "You can change the price without opening a script.",
        mistakes: [
          [
            "Item is missing in the Inspector.",
            "Save both scripts and select Main again.",
          ],
          [
            "The game stops with “null instance”.",
            "The place is still empty. Choose Item below New first.",
          ],
        ],
      },
      q: [
        "choice",
        "What does @export do?",
        [
          "It shows the variable in the Inspector",
          "It makes a ZIP file of the game",
          "It sends the value to other players",
        ],
        0,
        "So each node or resource can have its own value.",
        1,
      ],
    },
  },

  "gdscript-for-beginners-11": {
    task: "Look inside with a breakpoint",
    goal: "Find a mistake that Godot does not underline.",
    why: "The hardest mistakes are correct code that does the wrong thing. The debugger shows what really happens.",
    result: "One life is left, as it should be.",
    pre: [PROJECT],
    godot: {
      name: "Breakpoint",
      at: [["Script", "Left of the line number"]],
      panel: "Script editor",
      docs: D + "tutorials/scripting/debug/overview_of_debugging_tools.html",
      steps: [
        run("Press F6. Three lives minus two should be one.", "Lives left: -1"),
        [
          "Click left of the number 11, or press F9 in this line.",
          "Script ▸ main.gd ▸ line 11",
          gd(lines(c.buggy, 10, 11), "A red dot. The game will stop here."),
        ],
        [
          "Press F6 again and look at the Debugger.",
          "Debugger ▸ Stack Trace",
          { see: "The game stands still, and lives is 3." },
        ],
        [
          "Press F10 to run one line.",
          "Debugger ▸ Step Over",
          { see: "lives is -1, not 2." },
        ],
        [
          "Stop the game, remove the dot and correct the line. =- puts -1 into the variable, -= takes 1 away.",
          "Script ▸ main.gd ▸ line 11",
          gd("\tlives -= 1"),
        ],
        run("Press F6 once more.", "Lives left: 1"),
      ],
      check: "Output shows 1, and no red dot is left.",
      mistakes: [
        [
          "The game does not stop at the dot.",
          "This line never ran. Put the dot into a line that surely runs, and go on from there.",
        ],
        [
          "The game stands still, and you do not know why.",
          "Look for a forgotten red dot. Debug ▸ Remove All Breakpoints takes them all away.",
        ],
      ],
    },
    q: [
      "choice",
      "The game stopped at a red dot. Has this line run already?",
      ["No, it runs next", "Yes", "Only in the editor"],
      0,
      "That is why lives was still 3.",
      3,
    ],
    second: {
      task: "Repair a crash",
      goal: "Read the message of a crash and follow it back to its reason.",
      why: "“Null instance” is the most common error in Godot. After this task it does not scare you any more.",
      result: "The game runs again after you changed one letter.",
      pre: [PROJECT],
      godot: {
        name: "Stack Trace",
        at: [["Debugger", "Stack Trace"]],
        panel: "Bottom panel",
        docs: D + "tutorials/scripting/debug/overview_of_debugging_tools.html",
        steps: [
          run("Press F6.", "The game stops at once."),
          [
            "Look at the line with the yellow arrow.",
            "Script ▸ main.gd ▸ line 7",
            gd(lines(c.crash, 7, 7)),
          ],
          [
            "Read the message: something is a null instance. null means nothing.",
            "Debugger ▸ Stack Trace",
          ],
          [
            "title is empty. Look where it gets its value, and compare the name with the Scene dock.",
            "Script ▸ main.gd ▸ line 4",
            gd(lines(c.crash, 4, 4), "The node is called Title."),
          ],
          [
            "Stop the game with F8 and correct the name.",
            "Script ▸ main.gd ▸ line 4",
            gd(lines(c.hero, 4, 4)),
          ],
          run("Press F6 again.", "The hero turns below “Level 1”."),
        ],
        check: "The Debugger shows no error.",
        mistakes: [
          [
            "You change line 7, and it does not help.",
            "Line 7 is only where it was noticed. The reason is line 4.",
          ],
          [
            "The name is right, but it still crashes.",
            "Look for @onready. Without it the node does not exist yet.",
          ],
        ],
      },
      q: [
        "choice",
        "What does “null instance” tell you?",
        [
          "The variable holds nothing, so look where it is filled",
          "Your computer has too little memory",
          "The value is the number 0",
        ],
        0,
        "null is not 0. It means that there is no node at all.",
        3,
      ],
    },
  },

  "gdscript-for-beginners-12": {
    task: "Make a game with a clock",
    goal: "Turn the coins into a game that you can win and lose.",
    why: "You have learned all the parts. Now you put them together.",
    result: "Five coins in ten seconds, with “You win!” or “Too slow!”.",
    pre: ["Send your own signal", PROJECT],
    godot: {
      name: "Run Current Scene",
      at: [["Run bar", "Run Current Scene (F6)"]],
      panel: "Run bar",
      docs: D + "getting_started/first_2d_game/index.html",
      notes:
        "This is your final project. Try each step before you look at the video.",
      steps: [
        [
          "Add two variables below score: the time that is left, and whether the game goes on.",
          MAIN,
          gd(lines(c.game, 4, 5)),
        ],
        [
          "Count the time down in every picture. finish does not exist yet, so its line is red for now.",
          MAIN,
          gd(lines(c.game, 11, 17)),
        ],
        [
          "Check for the fifth coin at the end of _on_coin_collected.",
          MAIN,
          gd(lines(c.game, 22, 23)),
        ],
        [
          "Write finish. It shows the message and stops the player.",
          MAIN,
          gd(lines(c.game, 25, 28)),
        ],
        run(
          "Press F6 and play. Then lose on purpose.",
          "“You win!”, and “Too slow!”.",
        ),
        [
          "Change one rule: the time, the number of coins or the speed.",
          MAIN,
          { see: "The game is easier or harder." },
        ],
      ],
      check: "You can win and lose, and the clock stops in both cases.",
      mistakes: [
        [
          "You lose after you have already won.",
          "_process has to return at once when playing is false.",
        ],
        [
          "The clock shows many digits.",
          "ceili rounds up to a whole number. Look at the line with $Time.text.",
        ],
      ],
    },
    q: [
      "choice",
      "Why does _process start with if not playing: return?",
      [
        "So the clock stands still after the end",
        "So the game starts faster",
        "Because _process needs a return",
      ],
      0,
      "Without it, the time would run on and finish would be called again.",
      2,
    ],
    second: {
      task: "Save the best result",
      goal: "Write the best time into a file and read it at the next start.",
      why: "Players come back when the game remembers them.",
      result: "Your best result is still there after you close the game.",
      pre: [PROJECT],
      godot: {
        name: "FileAccess",
        at: [["Script", "main.gd"]],
        panel: "Script editor",
        docs: D + "tutorials/io/saving_games.html",
        notes:
          "user:// is a folder of your game. Project ▸ Open User Data Folder shows it.",
        steps: [
          [
            "Name the file and make a variable for the best result.",
            MAIN,
            gd(lines(c.saved, 3, 5)),
          ],
          [
            "Write a function that saves, at the end of the script.",
            MAIN,
            gd(lines(c.saved, 36, 39)),
          ],
          [
            "Write a function that loads. The first time there is no file yet.",
            MAIN,
            gd(lines(c.saved, 41, 44)),
          ],
          [
            "Load at the start of _ready, and save when you win with more time left.",
            MAIN,
            gd(lines(c.saved, 26, 29)),
          ],
          run("Press F6 and win.", "“You win!”"),
          run(
            "Close the game and press F6 again.",
            "The best result is at the top left until you take the first coin.",
          ),
        ],
        check: "The best result changes only when you are faster.",
        mistakes: [
          [
            "The best result is always 0.",
            "load_best has to be called in _ready, and save_best when you win.",
          ],
          [
            "You want to start again from zero.",
            "Open Project ▸ Open User Data Folder and delete best.txt.",
          ],
        ],
      },
      q: [
        "choice",
        "Why user:// and not res://?",
        [
          "A finished game may not write into res://",
          "user:// is faster",
          "res:// is only for pictures",
        ],
        0,
        "res:// is packed into the game when you export it. user:// always belongs to the player.",
        1,
      ],
    },
  },
};

export default Object.fromEntries(
  Object.entries(course).map(([id, { second, ...lesson }]) => [
    id,
    {
      engines: ["godot"],
      ...lesson,
      second: { engines: ["godot"], ...second },
    },
  ]),
);
