// Tutorials: Turn-Based Tactics in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";
import * as c from "./meadow.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and dictionaries, for example from GDScript for Beginners",
);
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";

const tasks = [
  task(
    [
      "Six neighbors",
      "Draw a field of hexagons.",
      "On squares, the way across a corner is longer than the way to the side. On hexagons, all six neighbors are equally far away. This makes distances honest, and fields look natural.",
      "63 green cells.",
    ],
    guide(
      "Hex.to_place",
      ["Script", "hex.gd", "to_place"],
      "tutorials/2d/custom_drawing_in_2d.html",
      [
        [
          "Read hex.gd. A cell has a column and a slanted row, and to_place gives its middle.",
          script("hex.gd", "to_place"),
          code("1-s1", "hex.gd", "static func to_place", "return Vector2"),
        ],
        [
          "Select Field, and attach a script. Each row begins half a cell further to the left.",
          tree("Main", "Field"),
          code("1-s1", "field.gd", "func _ready", "= true"),
        ],
        ["Draw each cell, and run the scene.", RUN],
      ],
      "Draw the field on paper, and write the two numbers of each cell into it. Walk around one cell: how do the numbers change?",
      [
        [
          "The field is slanted to the right.",
          "Take half of the row away from the column. So the left edge stays straight.",
        ],
        [
          "There are gaps between the cells.",
          "Only 1.5 pixels are taken off in corners. Look at SIZE in both functions.",
        ],
      ],
    ),
    quiz(
      "How many cells lie exactly one step away from a cell in the middle?",
      "Six",
      ["Four", "Eight"],
      "And each of them is equally far away.",
      3,
    ),
  ),
  task(
    [
      "Which cell is it?",
      "Find the hexagon below the mouse.",
      "With squares, you divide and cut off. With hexagons, this would often be the neighbor. Three numbers that belong together solve it.",
      "A white line around the cell below the mouse.",
    ],
    guide(
      "Hex.to_cell",
      ["Script", "hex.gd", "to_cell"],
      CLASS + "vector3.html",
      [
        [
          "In hex.gd, round all three numbers. Work out the worst one from the other two.",
          script("hex.gd", "to_cell"),
          code("1-s2", "hex.gd", "static func to_cell", "return Vector2i"),
        ],
        [
          "In field.gd, remember the cell below the mouse, and draw a line around it.",
          script("field.gd", "_unhandled_input"),
          code(
            "1-s2",
            "field.gd",
            "if event is InputEventMouseMotion",
            "queue_redraw",
          ),
        ],
        ["Run the scene, and move the mouse slowly over an edge.", RUN],
      ],
      "Take the repair out, and round only q and r. At which places is the wrong cell marked?",
      [
        [
          "The line is one cell too far to the right.",
          "Use to_local. Field does not begin at the corner of the window.",
        ],
        [
          "An error beside the field.",
          "Ask cells.has(cell) before you use it.",
        ],
      ],
    ),
    quiz(
      "q is 2 and r is 3. What is the third number?",
      "-5",
      ["5", "1"],
      "All three together are 0.",
      1,
    ),
  ),
  task(
    [
      "Grass, forest, pond",
      "Read the ground out of rows of letters.",
      "An empty field has no places. With a forest here and a hill there, people begin to say: I want to be there.",
      "A pond in the middle of the green.",
    ],
    guide(
      "MAP",
      ["Script", "field.gd", "MAP"],
      CLASS + "string.html",
      [
        [
          "Write the map, the colors, and the price of each ground.",
          script("field.gd", "MAP"),
          code("2-s1", "field.gd", "const MAP", "const PRICE"),
        ],
        [
          "Read the letters into cells, and draw each one in its color.",
          script("field.gd", "_ready"),
          code("2-s1", "field.gd", "for row in MAP.size", "MAP[row][column]"),
        ],
        ["Run the scene.", RUN],
      ],
      "Draw a river with one bridge. Which side would you rather defend?",
      [
        [
          "The map in the game looks shifted.",
          "Each second row is moved by half a cell. Put a space before it in your head.",
        ],
        [
          "Error: Invalid access to key.",
          "There is a letter in the map that has no color.",
        ],
      ],
    ),
    quiz(
      "Why does water have the price 99, and no rule of its own?",
      "Nobody has so many steps, so it closes itself",
      ["Water is 99 cells deep", "So that swimming is possible later"],
      "One large number replaces an if in three places.",
      1,
    ),
  ),
  task(
    [
      "Ducks and foxes",
      "Put figures onto the field, and choose one.",
      "A guard who stands everything, and an archer who strikes from far away: two numbers in the inspector make two characters.",
      "A bright duck.",
    ],
    guide(
      "Unit",
      ["Script", "unit.gd"],
      "tutorials/scripting/gdscript/gdscript_exports.html",
      [
        [
          "Read unit.gd, and compare Guard and Archer in the inspector.",
          script("unit.gd"),
          code("2-s2", "unit.gd", "@export var cell", "is_fox"),
        ],
        [
          "In field.gd, find out who stands on a cell. Attach a script to Main, and choose a duck with a click.",
          script("main.gd", "click"),
          code("2-s2", "main.gd", "func click", "choose(null)"),
        ],
        ["Run the scene, and choose both ducks.", RUN],
      ],
      "Copy the archer, and change only its numbers until it is a third character. What is its name?",
      [
        [
          "All figures stand in one corner.",
          "cell has to be set in the inspector, and _ready puts the figure there.",
        ],
        ["I can choose foxes.", "Ask not unit.is_fox."],
      ],
    ),
    quiz(
      "Where does the game look when it wants to know who stands on a cell?",
      "It asks each figure for its cell",
      ["It compares the colors of the picture", "It remembers all clicks"],
      "With seven figures, this is quick enough.",
      1,
    ),
  ),
  task(
    [
      "How far can I go?",
      "Show all cells that a duck can reach.",
      "This bright area is the heart of each tactics game. It answers a question before it is asked, and lets you plan.",
      "A bright field around the duck.",
    ],
    guide(
      "reachable",
      ["Script", "field.gd", "reachable"],
      CLASS + "array.html",
      [
        [
          "Begin with the own cell. Take the cheapest open cell, look at its neighbors, and add up the price.",
          script("field.gd", "reachable"),
          code("3-s1", "field.gd", "func reachable", "return ways"),
        ],
        [
          "In main.gd, color all cells of the answer.",
          script("main.gd", "choose"),
          code(
            "3-s1",
            "main.gd",
            "ways = field.reachable",
            "field.marked[cell]",
          ),
        ],
        ["Run the scene, and choose both ducks.", RUN],
      ],
      "Put a coin on a paper field, and do it by hand with three steps. Write the price into each cell.",
      [
        [
          "The area goes through foxes.",
          "Cells on which somebody stands must be left out.",
        ],
        [
          "A way around a forest is missing.",
          "Take a cell again when you find a cheaper way to it.",
        ],
      ],
    ),
    quiz(
      "A duck has 3 steps, and two forests lie in front of it. How many forests can it cross?",
      "One",
      ["Two", "Three"],
      "A forest costs 2, so 1 step is left.",
      1,
    ),
  ),
  task(
    [
      "Along the way",
      "Let the duck walk, cell by cell.",
      "A figure that jumps to its goal is a chess piece. One that walks around the corner is somebody.",
      "A guard on its way.",
    ],
    guide(
      "way_to",
      ["Script", "field.gd", "way_to"],
      BASICS,
      [
        [
          "In field.gd, go back from the goal. Each cell knows where it was reached from.",
          script("field.gd", "way_to"),
          code("3-s2", "field.gd", "func way_to", "return way"),
        ],
        [
          "In main.gd, let the duck walk this way with one tween for each cell.",
          script("main.gd", "go"),
          code("3-s2", "main.gd", "func go", "busy = false"),
        ],
        ["Run the scene, and walk around the forest.", RUN],
      ],
      "Draw the way as a line while the mouse is over a goal. Which function do you have already?",
      [
        [
          "The duck walks through the pond.",
          "It goes straight to the goal. Use all cells of the way.",
        ],
        [
          "After a fast second click, the duck is between two cells.",
          "busy has to lock the clicks.",
        ],
      ],
    ),
    quiz(
      "Why does way_to begin at the goal?",
      "Each cell knows only where it was reached from",
      ["The goal is always nearer", "So that the duck walks backwards"],
      "Forwards, there would be many ways. Backwards, there is one.",
      2,
    ),
  ),
  task(
    [
      "Strike",
      "Let figures strike who is near enough, and show their health.",
      "Everything until now was a walk. From here on, each cell is a decision: near enough to strike also means near enough to be struck.",
      "Two red pieces less.",
    ],
    guide(
      "can_strike",
      ["Script", "main.gd", "can_strike"],
      CLASS + "canvasitem.html",
      [
        [
          "In unit.gd, draw one small piece for each point of health.",
          script("unit.gd", "_draw"),
          code("4-s1", "unit.gd", "func _draw", "draw_rect"),
        ],
        [
          "In main.gd, ask for the distance, and let the figure jump and strike.",
          script("main.gd", "strike"),
          code("4-s1", "main.gd", "func can_strike", "queue_redraw"),
        ],
        ["Run the scene. Go to a fox, and strike.", RUN],
      ],
      "Give the archer 1 for far, and the guard 3. How does the game change?",
      [
        [
          "The red pieces do not change.",
          "Call queue_redraw for the figure that was struck.",
        ],
        [
          "Ducks strike ducks.",
          "Compare is_fox of both. It has to be different.",
        ],
      ],
    ),
    quiz(
      "What is the distance between the cells (2, 3) and (4, 4)?",
      "3",
      ["2", "1"],
      "2 and 1 and 3 together are 6, and half of it is 3.",
      1,
    ),
  ),
  task(
    [
      "Running away",
      "Let figures without health leave the field.",
      "A short farewell gives the moment its weight. And it tells the player: this was you.",
      "One fox less.",
    ],
    guide(
      "queue_free",
      ["Script", "main.gd", "strike"],
      CLASS + "node.html",
      [
        [
          "When health is gone, let the figure fade, and remove it.",
          script("main.gd", "strike"),
          code("4-s2", "main.gd", "if other.health <= 0", "queue_free"),
        ],
        [
          "Look at unit_at again. It leaves out figures that are being removed.",
          script("field.gd", "unit_at"),
          code("4-s2", "field.gd", "func unit_at", "return null"),
        ],
        ["Run the scene, and strike one fox with both ducks.", RUN],
      ],
      "Should a duck be gone for ever, or come back in the next wave? Write down what each answer does to the player.",
      [
        [
          "Somebody invisible blocks a cell.",
          "queue_free removes only at the end of the picture. Ask is_queued_for_deletion.",
        ],
        [
          "The next click makes an error.",
          "chosen still holds somebody who is gone. Choose null after each strike.",
        ],
      ],
    ),
    quiz(
      "A fox has 4 health. Guard and archer have a strength of 2. What is the quickest way to drive it away?",
      "Both strike the same fox",
      [
        "Each strikes another fox",
        "Only the guard strikes, two times in one turn",
      ],
      "A hurt fox strikes as hard as a healthy one. So finish one first.",
      2,
    ),
  ),
  task(
    [
      "Your turn, my turn",
      "Give each duck one way and one strike in a turn.",
      "Turns give time. Nobody has to be quick, and everybody has to think. This is why such games can be played by all ages.",
      "The foxes move …",
    ],
    guide(
      "end_turn",
      ["Script", "main.gd", "end_turn"],
      BASICS,
      [
        [
          "Write side and end_turn. After the foxes, all ducks are fresh again.",
          script("main.gd", "end_turn"),
          code("5-s1", "main.gd", "func end_turn", "Your turn"),
        ],
        [
          "Who has moved already gets no bright cells.",
          script("main.gd", "choose"),
          code("5-s1", "main.gd", "ways = {} if chosen.moved"),
        ],
        ["Run the scene. Move, press Enter, and move again.", RUN],
      ],
      "Show which ducks can still do something, for example with a small dot. Where is the best place for this code?",
      [
        [
          "I can move while the foxes move.",
          "Each fox sets busy while it walks. Between two foxes, set it, too, if you want to be sure.",
        ],
        [
          "A duck can strike, and then walk away.",
          "This is a rule, and not a mistake. Decide whether you like it.",
        ],
      ],
    ),
    quiz(
      "What would happen if moved were never set back?",
      "Each duck could walk only once in the whole game",
      ["All ducks would walk twice as far", "The foxes would never move"],
      "The new turn makes them fresh.",
      1,
    ),
  ),
  task(
    [
      "The foxes come",
      "Let the computer play the foxes.",
      "You have built good tools for the player. The computer can use them, too. This is fair, and there is hardly anything left to write.",
      "Two foxes beside your ducks.",
    ],
    guide(
      "foxes_move",
      ["Script", "main.gd", "foxes_move"],
      BASICS,
      [
        [
          "Find the nearest duck, and go to the cell that is closest to it.",
          script("main.gd", "foxes_move"),
          code("5-s2", "main.gd", "func foxes_move", "way_to(ways, best)"),
        ],
        [
          "Strike if somebody is near enough.",
          script("main.gd", "foxes_move"),
          code("5-s2", "main.gd", "var target", "await strike"),
        ],
        ["Run the scene, and end your turn.", RUN],
      ],
      "Stand so that only one fox can reach you. How do you use the pond for it?",
      [
        [
          "All foxes walk at the same time.",
          "await has to stand before go and before strike.",
        ],
        [
          "An error when the last duck is gone.",
          "Ask whether there are ducks left before each fox.",
        ],
      ],
    ),
    quiz(
      "Foxes use reachable, as you do. What is good about this?",
      "They follow the same rules",
      ["They are always cleverer than you", "They need no turn of their own"],
      "Players accept a strong enemy, but not one that cheats.",
      1,
    ),
  ),
  task(
    [
      "What is a cell worth?",
      "Let foxes think before they move.",
      "You do not write down what a fox does. You write down what it likes. Then it finds out on its own, and will surprise even you.",
      "A fox that goes for the weakest.",
    ],
    guide(
      "worth_of",
      ["Script", "main.gd", "worth_of"],
      BASICS,
      [
        [
          "Write worth_of. Somebody to strike is worth a lot, and the weakest one most.",
          script("main.gd", "worth_of"),
          code("6-s1", "main.gd", "func worth_of", "return -float"),
        ],
        [
          "Go to the cell that is worth most.",
          script("main.gd", "foxes_move"),
          code("6-s1", "main.gd", "var most", "best = cell"),
        ],
        ["Run the scene, and watch who is struck.", RUN],
      ],
      "Write a shy fox: cells beside two ducks are worth less. Does it play better, or only differently?",
      [
        [
          "The fox stays where it is.",
          "All cells are worth the same. Distance has to count when nobody can be struck.",
        ],
        [
          "It runs past a weak duck.",
          "Print the worth of each cell, and look at the numbers.",
        ],
      ],
    ),
    quiz(
      "From one cell, a fox can strike a duck with 2 health, and from another one a duck with 5. Which cell does it take?",
      "The one beside the duck with 2",
      ["The one beside the duck with 5", "The one that is nearer"],
      "100 - 20 is more than 100 - 50.",
      1,
    ),
  ),
  task(
    [
      "No surprises",
      "Show what a strike will do.",
      "In chess, nothing is hidden, and it is still hard. Good tactics games show everything, and let you worry about the rest.",
      "4 → 2",
    ],
    guide(
      "show_preview",
      ["Script", "main.gd", "show_preview"],
      CLASS + "label.html",
      [
        [
          "Write damage. Strike and preview both ask it.",
          script("main.gd", "damage"),
          code("6-s2", "main.gd", "func damage", "return unit.strength"),
        ],
        [
          "When the mouse is over somebody who can be struck, show the health before and after.",
          script("main.gd", "show_preview"),
          code("6-s2", "main.gd", "func show_preview", "Preview.position"),
        ],
        ["Run the scene, and point at a fox.", RUN],
      ],
      "Could you also show who might strike your duck on a cell? Which functions would you need?",
      [
        [
          "The preview stays on the screen.",
          "Make it empty when somebody else is chosen, and before each question.",
        ],
        [
          "The preview says 2, and the strike takes 3.",
          "Two places do the same sum. Let both ask damage.",
        ],
      ],
    ),
    quiz(
      "A game shows all numbers before the click. What is left to think about?",
      "What the others will do next",
      ["Nothing any more", "How fast you can click"],
      "Seeing one step ahead is easy. Three steps are an art.",
      1,
    ),
  ),
  task(
    [
      "The healer",
      "Add a duck that helps others.",
      "With a healer, retreat is suddenly a good idea. One new character can change everything that the others do.",
      "Three red pieces more.",
    ],
    guide(
      "heals",
      ["Script", "main.gd", "can_strike"],
      BASICS,
      [
        [
          "In can_strike, the healer asks another question: who of us is hurt?",
          script("main.gd", "can_strike"),
          code("7-s1", "main.gd", "if unit.heals:", "<= unit.far"),
        ],
        [
          "In strike, health grows, but never above its full value.",
          script("main.gd", "strike"),
          code("7-s1", "main.gd", "other.health = mini", "damage(unit, other)"),
        ],
        ["Run the scene, and heal the archer.", RUN],
      ],
      "Invent a fourth duck whose strength is neither striking nor healing. What does it do for the others?",
      [
        ["The healer heals foxes.", "Ask not other.is_fox."],
        [
          "Blue cells appear beside healthy ducks.",
          "Only who has less than full health needs help.",
        ],
      ],
    ),
    quiz(
      "A duck has 4 of 5 health, and the healer gives 3. How much has it afterwards?",
      "5",
      ["7", "3"],
      "mini stops at the full value.",
      1,
    ),
  ),
  task(
    [
      "High ground",
      "Let hills make stronger, and forests protect.",
      "Two small numbers, and the map becomes a player. Now you look at it before the fight, and not only at the foxes.",
      "4 → 1 from the hill.",
    ],
    guide(
      "damage",
      ["Script", "main.gd", "damage"],
      BASICS,
      [
        [
          "In damage, a hill adds 1, and a forest takes 1 away.",
          script("main.gd", "damage"),
          code("7-s2", "main.gd", "func damage", "maxi(sum, 1)"),
        ],
        [
          "Foxes like forests, too. A few points are enough.",
          script("main.gd", "worth_of"),
          code("7-s2", "main.gd", "return 100.0", "5.0"),
        ],
        ["Run the scene, and strike from a hill.", RUN],
      ],
      "Write 50.0 instead of 5.0. What do the foxes do now, and why is it bad for them?",
      [
        [
          "Somebody in the forest cannot be hurt at all.",
          "maxi keeps at least 1. Otherwise, a fight might never end.",
        ],
        [
          "Nobody notices the forest.",
          "Say it on the screen: the preview shows the smaller number already.",
        ],
      ],
    ),
    quiz(
      "A guard with a strength of 2 stands on a hill, and the fox in a forest. How much health does the fox lose?",
      "2",
      ["3", "1"],
      "2 plus 1 minus 1.",
      1,
    ),
  ),
  task(
    [
      "Three waves",
      "Let new foxes come, and end the game with a victory or a defeat.",
      "Between two waves, there is a moment to breathe: heal, and choose a good place. This change of speed makes an evening out of a fight.",
      "Wave 3 of 3.",
    ],
    guide(
      "WAVES",
      ["Script", "main.gd", "WAVES"],
      CLASS + "packedscene.html",
      [
        [
          "Write the waves as lists, and let each fox come through a door.",
          script("main.gd", "next_wave"),
          code("8-s1", "main.gd", "func next_wave", "wave += 1"),
        ],
        [
          "After each strike, look whether somebody has won.",
          script("main.gd", "look_at_end"),
          code("8-s1", "main.gd", "func look_at_end", "pond is safe"),
        ],
        ["Run the scene, and defend the pond.", RUN],
      ],
      "Add a fourth wave. How many foxes are exciting, and how many are only work?",
      [
        [
          "Two foxes stand on one cell.",
          "Look for a free cell beside the door.",
        ],
        [
          "The next wave comes before I can move.",
          "Send it at the end of the foxes' turn, so that you have a whole turn.",
        ],
      ],
      "We let a program play six whole games, in a clever and in a plain way, each time with the guard at another place. Both won two out of three. The clever one lost no duck in its victories, and the plain one lost one each time.",
    ),
    quiz(
      "Why is a wave a list of names, and not a number?",
      "So a wave can mix different foxes",
      ["Numbers cannot be in a list", "So that the foxes know each other"],
      "The chief in the last one is only another name.",
      2,
    ),
  ),
  task(
    [
      "Oh no, not there!",
      "Take back the last way.",
      "A wrong click should never lose a game. Taking back costs ten lines, and saves your players a lot of anger.",
      "Back at the old place.",
    ],
    guide(
      "take_back",
      ["Script", "main.gd", "take_back"],
      CLASS + "dictionary.html",
      [
        [
          "Before a duck walks, remember it and its cell.",
          script("main.gd", "click"),
          code("8-s2", "main.gd", "before = {", "await go"),
        ],
        [
          "Write take_back. After a strike or a turn, there is nothing to take back.",
          script("main.gd", "take_back"),
          code("8-s2", "main.gd", "func take_back", "before = {}"),
        ],
        ["Run the scene, walk, and press Z.", RUN],
      ],
      "Turn before into a list, so that all ways of this turn can be taken back. What has to be at its end?",
      [
        [
          "The duck stands there, but the game thinks it is elsewhere.",
          "Set both: cell, and position.",
        ],
        [
          "I can strike, go back, and strike again.",
          "A strike has to make before empty.",
        ],
      ],
    ),
    quiz(
      "Why may a strike not be taken back?",
      "Then everybody would try everything until it fits",
      ["Health cannot grow again", "The foxes would forget it"],
      "Taking back is for wrong clicks, and not for wrong plans.",
      1,
    ),
  ),
];

export default lessonsOf("turn-based-tactics-in-godot", tasks);
