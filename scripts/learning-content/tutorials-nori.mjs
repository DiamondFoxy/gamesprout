// Tutorials: Falling Sand in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./nori.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";

const { code, task } = kit(
  c,
  "You know variables, lists and loops, for example from GDScript for Beginners",
);
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";
const SCOPE = "classes/class_@globalscope.html";
const IMAGE = CLASS + "image.html";

const tasks = [
  task(
    [
      "7,200 numbers",
      "Store a world in a list, paint it, and draw with the mouse.",
      "It looks like a small drawing program. But each dot is a grain that waits for its rules. You are about to make a world.",
      "Yellow dots in the dark.",
    ],
    guide(
      "cells",
      ["Script", "world.gd", "cells"],
      IMAGE,
      [
        [
          "Select World, and attach a script. cells holds one number for each grain, and look and put find the place.",
          tree("Main", "World"),
          code("1-s1", "world.gd", "func look", "= what"),
        ],
        [
          "Write paint. It gives each pixel of a small picture the color of its grain.",
          script("world.gd", "paint"),
          code("1-s1", "world.gd", "func paint", "texture.update"),
        ],
        ["Run the scene, and draw.", RUN],
      ],
      "Write 16 for SIZE, and change WIDE and HIGH so that the window is full again.",
      [
        [
          "The picture is blurred.",
          "Set the texture filter of World to Nearest in the inspector.",
        ],
        [
          "An error at the edge.",
          "look and put have to ask first whether the place lies in the world.",
        ],
      ],
    ),
    quiz(
      "WIDE is 120. Which cell is right below cells[7]?",
      "cells[127]",
      ["cells[8]", "cells[14]"],
      "One row further is 120 more.",
      1,
    ),
  ),
  task(
    [
      "Let it fall",
      "Let each grain fall when the place below it is free.",
      "You draw a line, and it rains down. It is one single rule, and already you cannot stop.",
      "Sand on the ground.",
    ],
    guide(
      "step",
      ["Script", "world.gd", "step"],
      BASICS,
      [
        [
          "Write step. It goes through all rows, from the bottom to the top.",
          script("world.gd", "step"),
          code("1-s2", "world.gd", "func step", "move(x, y)"),
        ],
        [
          "Write swap. It moves a grain when the new place is free, and says whether it has worked.",
          script("world.gd", "swap"),
          code("1-s2", "world.gd", "func swap", "return true"),
        ],
        ["Run the scene, and let it rain.", RUN],
      ],
      "Turn the loop around, so that it begins at the top. What do you see, and why?",
      [
        [
          "Sand falls out of the world.",
          "look has to give something solid for places outside.",
        ],
        [
          "It falls in jumps.",
          "moved marks who has moved already. Empty it at the beginning of each step.",
        ],
      ],
    ),
    quiz(
      "There are 60 steps in a second. How long does a grain need for 30 rows?",
      "Half a second",
      ["30 seconds", "Two seconds"],
      "One row in each step.",
      1,
    ),
  ),
  task(
    [
      "Hills",
      "Let grains slide down to the side.",
      "A tower became a hill. Nobody has explained to the sand what a hill is, and still it knows it.",
      "A hill with two equal sides.",
    ],
    guide(
      "move",
      ["Script", "world.gd", "move"],
      SCOPE,
      [
        [
          "If a grain cannot fall, try the lower left or the lower right. The first side is random.",
          script("world.gd", "move"),
          code("2-s1", "world.gd", "func move", "x - side, y + 1)"),
        ],
        [
          "Go through each row sometimes from the left, and sometimes from the right.",
          script("world.gd", "step"),
          code("2-s1", "world.gd", "var to_right", "WIDE - 1 - i"),
        ],
        ["Run the scene, and hold the mouse at one place.", RUN],
      ],
      "Let sand slide only in three of ten steps. How steep do the hills get?",
      [
        [
          "The hill leans to one side.",
          "Look whether side is chosen anew for each grain.",
        ],
        [
          "There are no hills, only towers.",
          "y + 1 belongs to the side steps, too.",
        ],
      ],
    ),
    quiz(
      "Below a grain, and at its lower left, there is sand. What does it do?",
      "It goes to the lower right, if this is free",
      ["It stays there in any case", "It pushes the sand away"],
      "Both sides are tried.",
      1,
    ),
  ),
  task(
    [
      "Stone",
      "Add stone and an eraser, and choose them with buttons.",
      "A slide here, a bowl there. Suddenly you are not drawing any more. You are building machines.",
      "Sand slides down a stone.",
    ],
    guide(
      "kind",
      ["Script", "main.gd", "choose"],
      "getting_started/step_by_step/signals.html",
      [
        [
          "In world.gd, add STONE with its color, and a variable kind for what you draw.",
          script("world.gd", "kind"),
          code("2-s2", "world.gd", "enum", "STONE"),
        ],
        [
          "In main.gd, connect the three buttons. Each of them sends its number.",
          script("main.gd", "_ready"),
          code("2-s2", "main.gd", "for button in", "kind += 1"),
        ],
        ["Run the scene, and build a slide.", RUN],
      ],
      "Build an hourglass that runs for ten seconds.",
      [
        [
          "I draw sand through the stone.",
          "put does not ask what is there. This is good for the eraser. Decide whether sand may do it, too.",
        ],
        [
          "A button also draws below itself.",
          "The mouse is outside the world there, so put does nothing.",
        ],
      ],
    ),
    quiz(
      "How many lines does stone have in move?",
      "None",
      ["Three", "One for each side"],
      "Who has no rule stays where it is.",
      1,
    ),
  ),
  task(
    [
      "Water",
      "Let water flow to the side.",
      "You pour a tower, and it melts into a lake. It looks for each little hole, and finds it.",
      "A flat lake.",
    ],
    guide(
      "flow",
      ["Script", "world.gd", "flow"],
      BASICS,
      [
        [
          "Add WATER. It falls like sand, and flows when it cannot fall.",
          script("world.gd", "move"),
          code("3-s1", "world.gd", "elif what == WATER", "flow(x, y)"),
        ],
        [
          "Write flow. It goes up to four places to one side, as long as they are free.",
          script("world.gd", "flow"),
          code("3-s1", "world.gd", "func flow", "swap(x, y, to, y)"),
        ],
        ["Run the scene, and fill a bowl out of stone.", RUN],
      ],
      "Write 1 and then 30 instead of 4. Which one is honey?",
      [
        [
          "Water runs through a thin diagonal wall.",
          "It moves diagonally between two corners. Draw the wall thicker.",
        ],
        [
          "The lake trembles.",
          "Water at the top always looks for a place. This is how waves look here.",
        ],
      ],
      "With one place in a step, our water stood like a hill for many seconds. With four, it is flat soon.",
    ),
    quiz(
      "Why does flow stop at the first place that is not free?",
      "Otherwise, water would jump over walls",
      ["Because four is the largest number", "So that it can turn into ice"],
      "It goes step by step.",
      1,
    ),
  ),
  task(
    [
      "Who is heavier?",
      "Let sand sink in water.",
      "The sand slides into the lake, and the water rises. It is so simple, and so right.",
      "A hill under water.",
    ],
    guide(
      "swap",
      ["Script", "world.gd", "swap"],
      BASICS,
      [
        [
          "In swap, allow sand to go into water. Both change their places.",
          script("world.gd", "swap"),
          code("3-s2", "world.gd", "func swap", "put(to_x, to_y, mine)"),
        ],
        [
          "Mark both places as moved.",
          script("world.gd", "swap"),
          code("3-s2", "world.gd", "moved[to_y", "moved[y"),
        ],
        ["Run the scene, and drop sand into a lake.", RUN],
      ],
      "How many grains of water are there before and after? Count them with cells.count(WATER).",
      [
        [
          "The water disappears below the sand.",
          "put the other one into the old place, and not AIR.",
        ],
        [
          "Water shoots up like a fountain.",
          "It moves several times in one step. Mark it, too.",
        ],
      ],
    ),
    quiz(
      "A swap has worked. How many grains has the world now?",
      "As many as before",
      ["One less", "One more"],
      "Nothing is made, and nothing is lost.",
      1,
    ),
  ),
  task(
    [
      "A table for everything",
      "Describe all materials in a table.",
      "Your rules were about sand and water. Now they are about heavy and light, and you can invent materials faster than you can name them.",
      "Five buttons, out of a table.",
    ],
    guide(
      "Grains",
      ["Script", "grains.gd", "ALL"],
      BASICS,
      [
        [
          "In grains.gd, write a row for each material: name, color, movement and weight.",
          script("grains.gd", "ALL"),
          code("4-s1", "grains.gd", "const ALL", "WOOD:"),
        ],
        [
          "In world.gd, ask the table. In main.gd, make one button for each row.",
          script("world.gd", "move"),
          code(
            "4-s1",
            "world.gd",
            "match Grains.ALL[what].moves",
            "flow(x, y)",
          ),
        ],
        [
          "Run the scene. Everything should work as before, and there is wood.",
          RUN,
        ],
      ],
      "Add oil, which flows, and swims on water. You need one number and one row.",
      [
        [
          "Oil sinks.",
          "Its weight has to be less than 3, and more than the 1 of air.",
        ],
        [
          "Sand falls through wood.",
          "Only things that flow, and air, can be replaced. Look at free in swap.",
        ],
      ],
    ),
    quiz(
      "Sand weighs 5, water 3, and oil 2. What lies at the bottom?",
      "Sand",
      ["Water", "Oil"],
      "The heaviest one sinks.",
      1,
    ),
  ),
  task(
    [
      "A real brush",
      "Draw without gaps, and give each cell its own shade.",
      "Before, it was paint. Now it is sand, and you almost want to touch it. It is only a little chance in the color.",
      "Sand with shades.",
    ],
    guide(
      "draw_to",
      ["Script", "world.gd", "draw_to"],
      CLASS + "color.html",
      [
        [
          "Write draw_to. It sets a dot at each place between the last one and this one.",
          script("world.gd", "draw_to"),
          code("4-s2", "world.gd", "func draw_to", "last_place = cell"),
        ],
        [
          "Make the dot round, and darken each grain by the shade of its cell.",
          script("world.gd", "dot"),
          code("4-s2", "world.gd", "func dot", "kind)"),
        ],
        ["Run the scene. Draw quickly, and turn the wheel of the mouse.", RUN],
      ],
      "Make a brush that only hits every third place. What is it good for?",
      [
        [
          "A line goes from my last stroke to the new one.",
          "When the button is up, forget last_place.",
        ],
        [
          "The sand flickers.",
          "The shade belongs to the cell, and is chosen only once, in _ready.",
        ],
      ],
    ),
    quiz(
      "The mouse goes from 10, 10 to 16, 13. How many steps does draw_to make?",
      "6",
      ["3", "9"],
      "The longer one of both ways.",
      1,
    ),
  ),
  task(
    [
      "Fire",
      "Let fire spread over wood, and die.",
      "It eats its way along the beam, and you look at it like at a real campfire. Two numbers decide whether it lives.",
      "A burning beam.",
    ],
    guide(
      "burn",
      ["Script", "world.gd", "burn"],
      SCOPE,
      [
        [
          "In grains.gd, add FIRE, and a list of what burns.",
          script("grains.gd", "BURNS"),
          code("5-s1", "grains.gd", "const BURNS"),
        ],
        [
          "In world.gd, write burn. It looks at four neighbors. Water puts it out, and wood may burn, too.",
          script("world.gd", "burn"),
          code("5-s1", "world.gd", "func burn", "if randf() < 0.05"),
        ],
        ["Run the scene, and set fire to a beam.", RUN],
      ],
      "Find two numbers with which half of the beam is left.",
      [
        [
          "The fire goes out at once.",
          "It dies faster than it spreads. Change one of both chances.",
        ],
        [
          "Everything burns in one moment.",
          "New flames burn in the same step. A smaller chance makes this rare.",
        ],
      ],
    ),
    quiz(
      "A flame dies with a chance of 5 percent in each step. How many steps does it live on average?",
      "20",
      ["5", "95"],
      "1 divided by 0.05.",
      1,
    ),
  ),
  task(
    [
      "Smoke",
      "Let smoke rise, and disappear slowly.",
      "It curls around your stones, and gathers below the ceiling. With smoke, a fire gets a story.",
      "Gray clouds.",
    ],
    guide(
      "gas",
      ["Script", "world.gd", "move"],
      BASICS,
      [
        [
          "In grains.gd, add SMOKE, the lightest one of all.",
          script("grains.gd", "ALL"),
          code("5-s2", "grains.gd", "SMOKE: {"),
        ],
        [
          "In world.gd, add gas to move: like a liquid, but up. Two percent of it disappear in each step.",
          script("world.gd", "move"),
          code("5-s2", "world.gd", '"gas":', "side(), 0])"),
        ],
        ["Run the scene. Make a fire, and put it out with water.", RUN],
      ],
      "Build a chimney. Does the smoke find its way out?",
      [
        [
          "Smoke falls.",
          "Up is -1. And look at swap: up, the lighter one wins.",
        ],
        [
          "There is a button for smoke missing.",
          "We leave it out, because smoke comes from fire. Take away the two lines in main.gd if you want one.",
        ],
      ],
    ),
    quiz(
      "Smoke is below water. What happens?",
      "It rises, and the water sinks",
      ["It stays there for ever", "It turns into fire"],
      "0 is lighter than 3.",
      1,
    ),
  ),
  task(
    [
      "Something grows",
      "Let plants drink water, and grow at the top.",
      "You draw three green dots, and let it rain. And then it grows, crooked and beautiful, and each time in another way.",
      "A little green forest.",
    ],
    guide(
      "grow",
      ["Script", "world.gd", "grow"],
      SCOPE,
      [
        [
          "In grains.gd, add PLANT, and let it burn, too.",
          script("grains.gd", "ALL"),
          code("6-s1", "grains.gd", "PLANT: {"),
        ],
        [
          "In world.gd, write grow. It drinks one grain of water, climbs to a tip, and adds a grain there.",
          script("world.gd", "grow"),
          code("6-s1", "world.gd", "func grow", "put(tip.x, tip.y"),
        ],
        ["Run the scene. Draw seeds, and let it rain.", RUN],
      ],
      "Let flowers come when a plant is higher than ten grains.",
      [
        [
          "The plant drinks, but does not grow.",
          "Its tip has hit a stone or other water. Then the grain is lost.",
        ],
        [
          "It grows in one second up to the sky.",
          "5 percent in each step are a lot already. Try 1.",
        ],
      ],
    ),
    quiz(
      "What does the while loop in grow do?",
      "It climbs up until the plant ends",
      ["It waits for rain", "It counts all plants"],
      "There is the place for the new grain.",
      1,
    ),
  ),
  task(
    [
      "Lava meets water",
      "Add lava, which turns into stone when it meets water.",
      "It hisses, and steam rises. When it is clear again, there is an island that was not there before. Nobody has drawn it.",
      "New land.",
    ],
    guide(
      "cool",
      ["Script", "world.gd", "cool"],
      BASICS,
      [
        [
          "In grains.gd, add LAVA. It flows, and is heavier than water.",
          script("grains.gd", "ALL"),
          code("6-s2", "grains.gd", "LAVA: {"),
        ],
        [
          "In world.gd, write cool. Water becomes steam, lava becomes stone, and wood begins to burn.",
          script("world.gd", "cool"),
          code("6-s2", "world.gd", "func cool", "Grains.FIRE)"),
        ],
        ["Run the scene, and pour lava into a lake.", RUN],
      ],
      "Write down all meetings of two materials in a table. Which fields are still empty?",
      [
        [
          "All of the lava becomes stone at once.",
          "Return after the first neighbor, and change only this one grain.",
        ],
        [
          "Steam and smoke look the same.",
          "They are the same. Add a row for steam that turns into water at the top!",
        ],
      ],
    ),
    quiz(
      "Who has decided that islands look like this?",
      "Nobody, they come out of the rules",
      ["The function cool", "The table of weights"],
      "Large things come out of small ones.",
      1,
    ),
  ),
  task(
    [
      "Let it sleep",
      "Only look at parts of the world in which something changes.",
      "The number falls: 7,200, 900, 300, 0. The hill lies there, and costs nothing. This is one of the most beautiful tricks of all.",
      "0 grains looked at.",
    ],
    guide(
      "wake",
      ["Script", "world.gd", "wake"],
      "tutorials/performance/cpu_optimization.html",
      [
        [
          "Write wake. Each change wakes its part for the next step, and the neighbors at the edge.",
          script("world.gd", "wake"),
          code("7-s1", "world.gd", "func wake", "= true"),
        ],
        [
          "In step, leave out all cells in parts that sleep. In main.gd, show how many you have looked at.",
          script("world.gd", "step"),
          code("7-s1", "world.gd", "if not awake.has", "looked_at += 1"),
        ],
        ["Run the scene. Draw, and wait until the number is 0.", RUN],
      ],
      "Write 5 and then 30 for PART. With which one is the number the smallest?",
      [
        [
          "Sand hangs in the air over a hole.",
          "A change has to wake the neighbors, too, and not only its own part.",
        ],
        [
          "The number never gets to 0.",
          "Fire, plants at the water, and lava stay awake. So does water that still moves.",
        ],
      ],
      "We have measured a step: 5.4 milliseconds when all 7,200 cells are awake, and about 2 with 1,000.",
    ),
    quiz(
      "A part is 10 x 10 cells. How many parts does a world of 120 x 60 have?",
      "72",
      ["18", "7200"],
      "12 x 6.",
      1,
    ),
  ),
  task(
    [
      "Stop the time",
      "Pause the world, go one step further, and clear it.",
      "Time stands still, and you draw a machine into the air. One press, and everything falls into its place.",
      "“Pause”",
    ],
    guide(
      "running",
      ["Script", "main.gd", "_unhandled_input"],
      "tutorials/inputs/inputevent.html",
      [
        [
          "In world.gd, call step only while running is true.",
          script("world.gd", "_physics_process"),
          code("7-s2", "world.gd", "if running:", "step()"),
        ],
        [
          "In main.gd, use Space for the pause, the right arrow for one step, and Delete to clear.",
          script("main.gd", "_unhandled_input"),
          code("7-s2", "main.gd", "match event.keycode", "Grains.AIR)"),
        ],
        ["Run the scene, stop it, and go through ten steps.", RUN],
      ],
      "Add slow motion: only every tenth step.",
      [
        [
          "Space presses a button.",
          "A button that was clicked keeps the focus. Set its focus mode to None.",
        ],
        [
          "I cannot draw during the pause.",
          "Only step has to stop, and not the whole _physics_process.",
        ],
      ],
    ),
    quiz(
      "Why are single steps so useful for you?",
      "You can see what each rule does",
      ["They make the game faster", "They save power"],
      "Most mistakes hide in one single step.",
      1,
    ),
  ),
  task(
    [
      "A world as a picture",
      "Save the world as a PNG, and load it again.",
      "You send your friend a small dark picture, and inside is a whole world with a lake. That feels like a secret.",
      "“Saved”",
    ],
    guide(
      "save_png",
      ["Script", "world.gd", "save_world"],
      IMAGE,
      [
        [
          "In world.gd, turn the list into a gray picture, and save it.",
          script("world.gd", "save_world"),
          code("8-s1", "world.gd", "func save_world", "save_png"),
        ],
        [
          "Write load_world, and wake everything afterwards. In main.gd, add the keys S and L.",
          script("world.gd", "load_world"),
          code("8-s1", "world.gd", "func load_world", "wake_all()"),
        ],
        ["Run the scene. Save, clear, and load.", RUN],
      ],
      "Save ten worlds, with the time in the name of each file.",
      [
        [
          "The picture is completely black.",
          "Grains have numbers from 0 to 8, and 255 would be white. So everything is nearly black, and still right.",
        ],
        [
          "Other materials come after loading.",
          "You have changed the order in enum. Only add new ones at the end.",
        ],
      ],
    ),
    quiz(
      "Why is the PNG and not a JPG used?",
      "A PNG keeps each number exactly",
      ["A PNG has more colors", "A JPG cannot be loaded"],
      "A JPG changes pixels a little, and 3 could become 4.",
      1,
    ),
  ),
  task(
    [
      "Fill the cup",
      "Ask one question, and let players find their own answer.",
      "A lake, a wall, lava, and a cup. Nobody says how. And then you see a solution that you have never thought of.",
      "Water in the cup: 108 of 150.",
    ],
    guide(
      "count_in",
      ["Script", "main.gd", "build_task"],
      BASICS,
      [
        [
          "In world.gd, write count_in. It counts one material in a rectangle.",
          script("world.gd", "count_in"),
          code("8-s2", "world.gd", "func count_in", "return sum"),
        ],
        [
          "In main.gd, build the lake, the cup and the lava, and show how much water has arrived.",
          script("main.gd", "_process"),
          code("8-s2", "main.gd", "var sum: int", "Done!"),
        ],
        ["Run the scene, and fill the cup.", RUN],
      ],
      "Count how many grains of stone players use. Who needs the fewest?",
      [
        [
          "Somebody draws water directly into the cup.",
          "Is this cheating, or a clever idea? You can take the button away.",
        ],
        [
          "The water never arrives.",
          "Look for thin places in the slide. Water slips through corners.",
        ],
      ],
      "We have tried one solution with a slide out of stone and a burning wall. The cup was full after five seconds.",
    ),
    quiz(
      "What makes this question better than a list of steps?",
      "Each player can have an answer of their own",
      ["It is shorter to read", "Nobody can solve it"],
      "And you will learn from them.",
      1,
    ),
  ),
];

export default lessonsOf("falling-sand-in-godot", tasks);
