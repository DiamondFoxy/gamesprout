// Tutorials: Factory Game in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./juna.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and dictionaries, for example from GDScript for Beginners",
);
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";
const DICT = CLASS + "dictionary.html";
const INPUT = "tutorials/inputs/inputevent.html";
const SIGNALS = "getting_started/step_by_step/signals.html";

const tasks = [
  task(
    [
      "Around and around",
      "Let belts hand an apple on, from cell to cell.",
      "One apple goes around in a circle, and you cannot look away. Nobody steers it. Each belt only does its own small part.",
      "An apple on its way.",
    ],
    guide(
      "hand_on",
      ["Script", "factory.gd", "hand_on"],
      DICT,
      [
        [
          "Select Factory, and attach a script. tiles knows the part, the direction and the item of each cell.",
          tree("Main", "Factory"),
          code("1-s1", "factory.gd", "func place", "0.0}"),
        ],
        [
          "When the time of an item is over, give it to the next cell. Then attach main.gd, which lays eight belts.",
          script("factory.gd", "hand_on"),
          code("1-s1", "factory.gd", "func hand_on", "return true"),
        ],
        ["Run the scene, and watch.", RUN],
      ],
      "Lay a second apple onto the circle. Then turn one belt around. What happens?",
      [
        [
          "The apple stops at a corner.",
          "Look at the direction of this belt: 0 is right, 1 is down, 2 is left, and 3 is up.",
        ],
        [
          "It jumps from cell to cell.",
          "Draw it with its time: at 0 it is at the beginning of the cell, and at 1 at the end.",
        ],
      ],
    ),
    quiz(
      "A belt looks to the right, and turns by one quarter to the right. Where does it look now?",
      "Down",
      ["Up", "Left"],
      "way goes from 0 to 1.",
      1,
    ),
  ),
  task(
    [
      "Draw your own belts",
      "Build, erase and turn belts with the mouse.",
      "You draw a line, and there it lies, and moves. A minute later, you have a labyrinth, and no idea why it is so much fun.",
      "A pale belt below the mouse.",
    ],
    guide(
      "build",
      ["Script", "main.gd", "_unhandled_input"],
      INPUT,
      [
        [
          "With the left button, build on the cell below the mouse. With the right one, take it away. R turns it.",
          script("main.gd", "_unhandled_input"),
          code("1-s2", "main.gd", "func _unhandled_input", "show_ghost()"),
        ],
        [
          "Show a pale picture of what would be built.",
          script("main.gd", "show_ghost"),
          code("1-s2", "main.gd", "func show_ghost", "$Ghost.rotation"),
        ],
        ["Run the scene, and draw a way around the whole field.", RUN],
      ],
      "Let belts turn by themselves in the direction in which you draw.",
      [
        [
          "A click on a button also builds something.",
          "Use _unhandled_input. Buttons take their clicks away first.",
        ],
        [
          "It builds in the wrong cell.",
          "Subtract the place of the factory before you divide by the size.",
        ],
      ],
    ),
    quiz(
      "The factory begins at y 50, and a cell is 60 high. You click at y 120. Which row is it?",
      "1",
      ["2", "0"],
      "120 - 50 is 70, and this is in the second row, with the number 1.",
      1,
    ),
  ),
  task(
    [
      "The apple tree",
      "Add a tree that makes apples.",
      "Plop. And another one. Plop. It is not much, but it never stops. Your factory has begun to live.",
      "A tree with a yellow dot.",
    ],
    guide(
      "make",
      ["Script", "parts.gd", "ALL"],
      BASICS,
      [
        [
          "In parts.gd, write a row for each part. A tree makes an apple in two seconds.",
          script("parts.gd", "ALL"),
          code("2-s1", "parts.gd", "const ALL", '"tree"'),
        ],
        [
          "In factory.gd, write make. It counts the time, and lays the finished thing down.",
          script("factory.gd", "make"),
          code("2-s1", "factory.gd", "func make", "= part.makes"),
        ],
        ["Run the scene. Build a tree, and a belt beside it.", RUN],
      ],
      "Add a second tree with pears. What do you need besides the row?",
      [
        [
          "The tree does not give its apples away.",
          "The yellow dot shows where they come out. There has to be a belt.",
        ],
        [
          "Apples disappear when two of them meet.",
          "Yes, still. In lesson 3, they learn to wait.",
        ],
      ],
    ),
    quiz(
      "How many apples does one tree make in a minute?",
      "30",
      ["60", "2"],
      "One in two seconds.",
      1,
    ),
  ),
  task(
    [
      "The first coin",
      "Sell apples in a shop.",
      "1 coin. It is the smallest sum in the world, and you have earned it with your own factory.",
      "“3 coins”",
    ],
    guide(
      "sold",
      ["Script", "factory.gd", "sold"],
      SIGNALS,
      [
        [
          "In factory.gd, send the signal sold when something reaches the shop.",
          script("factory.gd", "give"),
          code("2-s2", "factory.gd", 'if next.kind == "shop"', "sold.emit"),
        ],
        [
          "In main.gd, count the money, and how many of each thing were sold.",
          script("main.gd", "sold"),
          code("2-s2", "main.gd", "func sold", "show_all()"),
        ],
        ["Run the scene, and sell ten apples.", RUN],
      ],
      "Let the shop pay less when it gets too many apples in a row.",
      [
        [
          "I can take the shop away.",
          "build and remove have to leave it alone.",
        ],
        [
          "An error for a new thing.",
          "Each thing that can be sold needs a value in WORTH.",
        ],
      ],
    ),
    quiz(
      'counts.get("apple", 0) gives 0. What does this mean?',
      "No apple has been sold yet",
      ["An apple is worth nothing", "The shop is missing"],
      "0 is the answer for an unknown word.",
      1,
    ),
  ),
  task(
    [
      "The press",
      "Make juice out of two apples.",
      "Two go in, and one golden drop comes out. You do not sell fruit any more. You make something.",
      "A drop of juice.",
    ],
    guide(
      "needs",
      ["Script", "parts.gd", "press"],
      CLASS + "array.html",
      [
        [
          "In parts.gd, add the press. It needs two apples, and makes a juice.",
          script("parts.gd", "ALL"),
          code("3-s1", "parts.gd", '"press"'),
        ],
        [
          "In factory.gd, look whether everything is there before time goes by.",
          script("factory.gd", "make"),
          code("3-s1", "factory.gd", 'if part.has("needs")', "is missing"),
        ],
        ["Run the scene. Lead two trees to one press.", RUN],
      ],
      "Calculate: is it worth it to press apples? One tree, one minute, with and without a press.",
      [
        [
          "The press does nothing.",
          "Apples have to come in, and it needs two. One tree alone is slow.",
        ],
        [
          "One apple is enough for it.",
          "erase takes away only one at a time. This is why the list has the word two times.",
        ],
      ],
    ),
    quiz(
      "needs has two apples, and has one apple. What is left in all?",
      "One apple",
      ["Nothing", "Two apples"],
      "So it still waits.",
      1,
    ),
  ),
  task(
    [
      "Please wait",
      "Let things wait when the next part does not take them.",
      "The last one stops. And the one behind it, and the next one. You have not written a jam. You have written one question.",
      "Apples in a row.",
    ],
    guide(
      "takes",
      ["Script", "factory.gd", "takes"],
      BASICS,
      [
        [
          "Write takes. A belt only takes something when it is empty, and not from the front.",
          script("factory.gd", "takes"),
          code("3-s2", "factory.gd", "func takes", "!= way"),
        ],
        [
          "In give, ask takes first. If it says no, the thing stays where it is.",
          script("factory.gd", "give"),
          code(
            "3-s2",
            "factory.gd",
            "if next == null or not takes",
            "return false",
          ),
        ],
        ["Run the scene. Let a belt end nowhere, and look.", RUN],
      ],
      "Lead apples and juice onto the same belt, and then to a press. What happens, and how could a player solve this?",
      [
        [
          "The press has fifty apples inside.",
          "takes compares how many it has with how many it needs.",
        ],
        [
          "Two belts that look at each other do not move.",
          "This is right. Nothing may come from the front.",
        ],
      ],
    ),
    quiz(
      "The press needs two apples, and has two. What does takes say to a third one?",
      "No",
      ["Yes", "Later, yes"],
      "2 is not less than 2.",
      1,
    ),
  ),
  task(
    [
      "Left, right, left",
      "Share things between two belts.",
      "One to you, and one to you. It is fair, it is simple, and with three of them, you can do magic.",
      "A yellow fork.",
    ],
    guide(
      "splitter",
      ["Script", "factory.gd", "hand_on"],
      BASICS,
      [
        [
          "In parts.gd, add the splitter.",
          script("parts.gd", "ALL"),
          code("4-s1", "parts.gd", '"splitter"'),
        ],
        [
          "In hand_on, change the side each time. If one side is full, try the other one.",
          script("factory.gd", "hand_on"),
          code(
            "4-s1",
            "factory.gd",
            'if tile.kind == "splitter"',
            "return false",
          ),
        ],
        ["Run the scene, and share the apples of one tree.", RUN],
      ],
      "Build a way in which only each fourth apple goes to the shop.",
      [
        [
          "Everything goes to the same side.",
          "turn has to change between 0 and 1. Look whether you save it in the tile.",
        ],
        [
          "It also gives something straight ahead.",
          "Our splitter only knows left and right. Put belts at its sides.",
        ],
      ],
    ),
    quiz(
      "A splitter gets 12 apples, and both sides are free. How many go to the left?",
      "6",
      ["12", "4"],
      "By turns.",
      1,
    ),
  ),
  task(
    [
      "Everything has a price",
      "Let parts cost money, and give it back.",
      "100 coins, and a press for 30. You count on your fingers, and begin to draw on a piece of paper. Now it is a game.",
      "“This costs 30.”",
    ],
    guide(
      "price",
      ["Script", "main.gd", "build"],
      BASICS,
      [
        [
          "In build, ask for the price. If there was another part, only the difference has to be paid.",
          script("main.gd", "build"),
          code("4-s2", "main.gd", "var price: int", "money -= price"),
        ],
        [
          "In remove, give the whole price back.",
          script("main.gd", "remove"),
          code("4-s2", "main.gd", "func remove", "everything back"),
        ],
        ["Run the scene, and build a juice factory for 100 coins.", RUN],
      ],
      "Give only half of it back. How does your way of playing change?",
      [
        [
          "I have no money, and cannot do anything.",
          "With everything back, this cannot happen. With half of it, you need a way out.",
        ],
        [
          "Turning a belt costs money.",
          "If the same part is there already, only turn it, and return.",
        ],
      ],
    ),
    quiz(
      "A belt costs 1, and a splitter 10. You build a splitter onto a belt. What do you pay?",
      "9",
      ["10", "11"],
      "The belt is given back.",
      1,
    ),
  ),
  task(
    [
      "Juice to go",
      "Fill juice into cups.",
      "Two ways meet: one with drops, and one with cups. Now it is a real factory, and you explain it to everybody who passes by.",
      "20 coins for one drink.",
    ],
    guide(
      "filler",
      ["Script", "parts.gd", "ALL"],
      DICT,
      [
        [
          "In parts.gd, add the oven and the filler, and the values of a cup and a drink.",
          script("parts.gd", "ALL"),
          code("5-s1", "parts.gd", '"oven"', '"filler"'),
        ],
        [
          "Look at make in factory.gd. Nothing has to change, because it only reads the rows.",
          script("factory.gd", "make"),
          code("5-s1", "factory.gd", "var all: Array", "is missing"),
        ],
        ["Run the scene, and sell your first drink.", RUN],
      ],
      "Invent a third step: a straw, a lemon, or a paper bag.",
      [
        [
          "The filler is full of cups, and there is no juice.",
          "takes only lets in one cup. The others wait, and this is right.",
        ],
        [
          "Cups and juice block each other on one belt.",
          "Lead them to the filler from two sides.",
        ],
      ],
    ),
    quiz(
      "Juice is worth 5, a cup 1, and a drink 20. How much does the filler add?",
      "14",
      ["15", "20"],
      "20 - 5 - 1.",
      1,
    ),
  ),
  task(
    [
      "The next step",
      "Give players goals that are a little too large.",
      "“Sell 25 of drink.” You look at your factory, and then at the number. No, this will not work. You have to think bigger.",
      "“Goal reached! +100”",
    ],
    guide(
      "GOALS",
      ["Script", "main.gd", "GOALS"],
      BASICS,
      [
        [
          "Write three goals, each with a thing and a number.",
          script("main.gd", "GOALS"),
          code("5-s2", "main.gd", "const GOALS"),
        ],
        [
          "In sold, look whether the goal is reached. Each one pays more than the last one.",
          script("main.gd", "sold"),
          code("5-s2", "main.gd", "if goal < GOALS.size() and", "Goal reached"),
        ],
        ["Run the scene, and reach the first goal.", RUN],
      ],
      "Write a goal that can only be reached with a second line.",
      [
        [
          "The goal counts things from before.",
          "counts has everything since the beginning. Save the number at the start of a goal if you do not like this.",
        ],
        [
          "An error after the last goal.",
          "Ask whether goal is still smaller than the size of the list.",
        ],
      ],
    ),
    quiz(
      "goal is 2 after the second goal. How much money was paid for it?",
      "100",
      ["50", "150"],
      "50 x 2.",
      1,
    ),
  ),
  task(
    [
      "How many in a minute?",
      "Measure how fast your factory is.",
      "14 in a minute. You move one belt, and look again. 16! Nobody else would understand why you jump up now.",
      "“16 in a minute”",
    ],
    guide(
      "last",
      ["Script", "main.gd", "_process"],
      CLASS + "array.html",
      [
        [
          "When something is sold, remember the time in a list.",
          script("main.gd", "sold"),
          code("6-s1", "main.gd", "last.append(time)"),
        ],
        [
          "In _process, forget everything older than 30 seconds, and show the number times two.",
          script("main.gd", "_process"),
          code("6-s1", "main.gd", "func _process", "in a minute"),
        ],
        ["Run the scene, and measure your factory.", RUN],
      ],
      "Show coins in a minute instead. Which number tells you more?",
      [
        [
          "The number is 0, although I have sold something.",
          "It was more than 30 seconds ago.",
        ],
        [
          "The number jumps up and down.",
          "With a longer time, it is calmer, but it also answers later.",
        ],
      ],
      "We have measured a whole line with two trees: it stays at about 15 drinks in a minute, and this is exactly what one oven can do.",
    ),
    quiz(
      "7 things were sold in the last 30 seconds. What does it show?",
      "14 in a minute",
      ["7 in a minute", "30 in a minute"],
      "Times two.",
      1,
    ),
  ),
  task(
    [
      "Where is it stuck?",
      "Color parts that have waited for too long.",
      "Red, red, red, and then it stops. There! It was never the belts. It was this one little oven, all the time.",
      "A red belt full of apples.",
    ],
    guide(
      "stuck",
      ["Script", "factory.gd", "stuck"],
      "tutorials/2d/custom_drawing_in_2d.html",
      [
        [
          "Count how long a part cannot give its thing away. When it works, begin at 0 again.",
          script("factory.gd", "_physics_process"),
          code("6-s2", "factory.gd", "if hand_on(cell, tile)", "+= delta"),
        ],
        [
          "Draw it red after more than a second.",
          script("factory.gd", "_draw"),
          code("6-s2", "factory.gd", "var color := Color(", "it is stuck."),
        ],
        ["Run the scene, and find the slowest part of your factory.", RUN],
      ],
      "Remove the jam with only one new part. Which one is it?",
      [
        [
          "Everything flickers.",
          "Short waits are normal. Only color after a whole second.",
        ],
        [
          "The slow part itself is not red.",
          "It does not wait to give something away. It lets the others wait. So look where red ends.",
        ],
      ],
    ),
    quiz(
      "Three belts in front of the press are red. What is too slow?",
      "The press",
      ["The belts", "The tree"],
      "Red ends at the press.",
      1,
    ),
  ),
  task(
    [
      "Red belts",
      "Add belts that are twice as fast.",
      "You spend all your money on fast belts, and the number stays the same. Hm. And then you understand something about the whole world.",
      "Three arrows instead of two.",
    ],
    guide(
      "speed_of",
      ["Script", "factory.gd", "speed_of"],
      BASICS,
      [
        [
          "In parts.gd, add fast, for five coins.",
          script("parts.gd", "ALL"),
          code("7-s1", "parts.gd", '"fast"'),
        ],
        [
          "In factory.gd, let speed_of give 4 cells in a second for it.",
          script("factory.gd", "speed_of"),
          code("7-s1", "factory.gd", "func speed_of", "Cells in a second"),
        ],
        ["Run the scene. Lay both kinds beside each other, and compare.", RUN],
      ],
      "Find a factory in which fast belts really help. What is different there?",
      [
        [
          "Fast belts do not turn with R.",
          "Add their name to TURNS, so that the picture turns, too.",
        ],
        [
          "I sell as much as before.",
          "Even a slow belt carries much more than one machine makes. Look for the red parts first.",
        ],
      ],
    ),
    quiz(
      "The oven makes 15 cups in a minute. All belts get twice as fast. How many cups now?",
      "15",
      ["30", "120"],
      "The oven has not changed.",
      1,
    ),
  ),
  task(
    [
      "Under the ground",
      "Let a belt go below another one.",
      "An apple goes into the dark, and comes out on the other side. You clap your hands. Now there is a way for everything.",
      "Two small gates.",
    ],
    guide(
      "tunnel",
      ["Script", "factory.gd", "hand_on"],
      BASICS,
      [
        [
          "In parts.gd, add the tunnel.",
          script("parts.gd", "ALL"),
          code("7-s2", "parts.gd", '"tunnel"'),
        ],
        [
          "In hand_on, look for the next tunnel in the same direction, and lay the thing there.",
          script("factory.gd", "hand_on"),
          code(
            "7-s2",
            "factory.gd",
            'if tile.kind == "tunnel"',
            "return false",
          ),
        ],
        ["Run the scene, and cross two belts.", RUN],
      ],
      "Draw a thin line between two tunnels that belong together.",
      [
        [
          "Nothing comes out.",
          "Both have to look in the same direction, with one to four cells between them.",
        ],
        [
          "Things go to and fro.",
          "came remembers that something has come out here. Then it goes on to the next belt.",
        ],
      ],
    ),
    quiz(
      "A tunnel stands in column 5, and looks for its partner at a distance of 2 to 5. What is the last column?",
      "10",
      ["5", "15"],
      "5 + 5.",
      1,
    ),
  ),
  task(
    [
      "Until tomorrow",
      "Save the factory after each change.",
      "You open the game, and everything still runs. Somebody has been working all night, and it was not you.",
      "The same belts as yesterday.",
    ],
    guide(
      "save_factory",
      ["Script", "main.gd", "save_factory"],
      "tutorials/io/saving_games.html",
      [
        [
          "Write each part as a list of four values, and save them together with money and goals.",
          script("main.gd", "save_factory"),
          code("8-s1", "main.gd", "func save_factory", "store_string"),
        ],
        [
          "Write load_factory. It builds everything again with place.",
          script("main.gd", "load_factory"),
          code("8-s1", "main.gd", "func load_factory", "int(one[3]))"),
        ],
        ["Run the scene. Build, close it, and run it again.", RUN],
      ],
      "Give players three places for saving, with three buttons.",
      [
        [
          "All belts look to the right after loading.",
          "JSON gives numbers with a point. int makes a direction out of them again.",
        ],
        [
          "I do not pay, and do not get money for things from the file.",
          "This is right. Loading calls place, and not build.",
        ],
      ],
    ),
    quiz(
      "Why do we not save a cell as a Vector2i?",
      "JSON does not know this type",
      ["It is too large", "Cells may not be saved"],
      "So we save two numbers.",
      1,
    ),
  ),
  task(
    [
      "Rocks",
      "Add two more grounds with rocks in the way.",
      "One single gap, and everything has to go through it. You have all parts already. Now you need an idea.",
      "“Map 2”",
    ],
    guide(
      "MAPS",
      ["Script", "main.gd", "MAPS"],
      BASICS,
      [
        [
          "In main.gd, write the places of the rocks. In factory.gd, draw them.",
          script("main.gd", "MAPS"),
          code("8-s2", "main.gd", "const MAPS", "]"),
        ],
        [
          "Write new_map. It clears the field, and begins again with 100 coins. N calls it.",
          script("main.gd", "new_map"),
          code("8-s2", "main.gd", "func new_map", "show_all()"),
        ],
        ["Run the scene, and reach all goals on the second map.", RUN],
      ],
      "Draw a fourth map in which tunnels are the only way.",
      [
        [
          "I can build on rocks.",
          "build has to ask whether the cell is in factory.rocks.",
        ],
        [
          "My old factory is gone.",
          "N clears the field at once. Ask players first, or save each map on its own.",
        ],
      ],
    ),
    quiz(
      "A wall of rocks is one cell thick. Can a tunnel go through below it?",
      "Yes, with one end on each side",
      ["No, never", "Only with fast belts"],
      "Tunnels only need their two ends.",
      1,
    ),
  ),
];

export default lessonsOf("factory-game-in-godot", tasks);
