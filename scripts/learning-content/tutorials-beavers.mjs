// Tutorials: Village Builder in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import * as c from "./beavers.mjs";
import { lessonsOf, quiz } from "./code-lessons.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and dictionaries, for example from GDScript for Beginners",
);
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";

const tasks = [
  task(
    [
      "An island out of letters",
      "Draw the map, and show the cell below the mouse.",
      "Before anybody builds, they want to look around. An island with trees and a coast makes you think: here a house, and there a field.",
      "A white square that follows the mouse.",
    ],
    guide(
      "MAP",
      ["Script", "map.gd", "MAP"],
      "tutorials/2d/custom_drawing_in_2d.html",
      [
        [
          "Select Map, and attach a script. Read the letters into ground.",
          tree("Main", "Map"),
          code("1-s1", "map.gd", "const MAP", "]"),
        ],
        [
          "Draw grass and trees, and a bright square on the cell of the mouse.",
          script("map.gd", "_draw"),
          code(
            "1-s1",
            "map.gd",
            "func _draw",
            "draw_rect(Rect2(Vector2(ghost)",
          ),
        ],
        ["Run the scene, and move the mouse.", RUN],
      ],
      "Draw an island of your own with letters. Where is a good place for a harbor?",
      [
        [
          "The square does not move.",
          "queue_redraw has to be called in _process.",
        ],
        [
          "An error at the edge of the map.",
          "Ask ground.has(ghost) before you draw it.",
        ],
      ],
    ),
    quiz(
      "What is the advantage of a map out of letters?",
      "You see it in the code, and change it in a second",
      ["It is drawn faster than pictures", "Letters need no colors"],
      "Seven rows are the whole island.",
      1,
    ),
  ),
  task(
    [
      "The first house",
      "Build with a click, and remember what stands where.",
      "A click, and something is there that was not there before. This is the whole magic of such games.",
      "Three houses on the grass.",
    ],
    guide(
      "built",
      ["Script", "map.gd", "add"],
      CLASS + "dictionary.html",
      [
        [
          "Write add. It makes a building, puts it onto its cell, and remembers it in built.",
          script("map.gd", "add"),
          code("1-s2", "map.gd", "func add", "return building"),
        ],
        [
          "Call it with a click, when the cell is free.",
          script("map.gd", "_unhandled_input"),
          code(
            "1-s2",
            "map.gd",
            "if event is InputEventMouseButton",
            'add("house", ghost)',
          ),
        ],
        ["Run the scene, and build three houses.", RUN],
      ],
      "Click twice on the same cell. Which question stops the second house?",
      [
        [
          "The house lies between four cells.",
          "centered is on. Turn it off, or add half a cell.",
        ],
        ["I can build on water.", "The next lesson takes care of it."],
      ],
    ),
    quiz(
      "What does built hold?",
      "For each cell, the building that lies on it",
      ["The number of all houses", "The pictures of all kinds"],
      "So one look tells whether a cell is free.",
      2,
    ),
  ),
  task(
    [
      "A catalog of buildings",
      "Write kinds as data, and choose them with buttons.",
      "You will invent many buildings. If each one is a line, you need a minute for it. If each one is code, you need an evening.",
      "House, lumber camp and field.",
    ],
    guide(
      "Buildings.ALL",
      ["Script", "buildings.gd", "ALL"],
      CLASS + "dictionary.html",
      [
        [
          "Read buildings.gd. Each kind has a size and a price.",
          script("buildings.gd", "ALL"),
          code("2-s1", "buildings.gd", "const ALL", "}"),
        ],
        [
          "In map.gd, build the chosen kind. cells_of gives all cells of a large one.",
          script("map.gd", "cells_of"),
          code("2-s1", "map.gd", "func cells_of", "return cells"),
        ],
        [
          "Attach a script to Main, and connect the buttons.",
          script("main.gd", "_ready"),
          code("2-s1", "main.gd", "func _ready", "$Map.kind"),
        ],
        ["Run the scene, and build one of each.", RUN],
      ],
      "Add a bakery: one line in buildings.gd, a picture, and a button. Did you have to touch any function?",
      [
        [
          "All buttons build the same kind.",
          "Take the name of this button in the loop, and turn it into small letters.",
        ],
        [
          "Error: Resource file not found.",
          "The picture has the name of the kind, in small letters.",
        ],
      ],
    ),
    quiz(
      "A building of 2 by 3 cells lies on the map. How often is it in built?",
      "Six times",
      ["Once", "Five times"],
      "Once for each of its cells, and always the same building.",
      1,
    ),
  ),
  task(
    [
      "May I build here?",
      "Ask for ground, room and neighbors, and answer with a color.",
      "A rule that you see before the click feels like help. The same rule after the click feels like a punishment.",
      "Green, or red.",
    ],
    guide(
      "can_build",
      ["Script", "map.gd", "can_build"],
      BASICS,
      [
        [
          "Write can_build. Each cell has to be grass and free, and some kinds need a neighbor.",
          script("map.gd", "can_build"),
          code("2-s2", "map.gd", "func can_build", "return false"),
        ],
        [
          "Color the ghost with the answer, and ask the same function for the click.",
          script("map.gd", "_draw"),
          code("2-s2", "map.gd", "var color"),
        ],
        ["Run the scene, and look for a place for the lumber camp.", RUN],
      ],
      "Write a rule for a mill: it needs a free cell on each side. Which part of can_build helps you?",
      [
        [
          "The ghost is green, but the click does nothing.",
          "Two places ask different questions. Let both ask can_build.",
        ],
        [
          "Everybody finds the color, except some.",
          "Red and green look alike for many people. Draw a cross into the red one, too.",
        ],
      ],
    ),
    quiz(
      "Why does a lumber camp need a tree beside it?",
      "Places become different, and you have to choose",
      [
        "The picture looks better with a tree",
        "So that the map is drawn faster",
      ],
      "Without such rules, each cell is as good as any other.",
      1,
    ),
  ),
  task(
    [
      "Forty pieces of wood",
      "Give the village a store, and each building a price.",
      "With endless wood, you paint a picture. With forty pieces, you play a game.",
      "Wood 0.",
    ],
    guide(
      "stores",
      ["Script", "main.gd", "stores"],
      CLASS + "dictionary.html",
      [
        [
          "In main.gd, take the price off, build, and show what is left.",
          script("main.gd", "build"),
          code("3-s1", "main.gd", "func build", "show_all"),
        ],
        [
          "In map.gd, let can_build ask for the wood first.",
          script("map.gd", "can_build"),
          code("3-s1", "map.gd", "if owner.stores.wood", "return false"),
        ],
        ["Run the scene, and use up all wood.", RUN],
      ],
      "Which is the worst first building, with only 40 wood? Why?",
      [
        [
          "The wood goes below zero.",
          "Ask before you build. can_build is the right place for it.",
        ],
        [
          "The number on the screen is old.",
          "Call show_all after each change.",
        ],
      ],
    ),
    quiz(
      "A house costs 10, and a field 5. What can you build with 40 wood?",
      "Two houses and four fields",
      ["Four houses and one field", "Three houses and three fields"],
      "20 and 20 make 40. The others cost 45.",
      1,
    ),
  ),
  task(
    [
      "A new morning",
      "Let buildings make wood and food each day.",
      "Now something happens while you do nothing. You wait for the morning, and have a plan for it already.",
      "+3",
    ],
    guide(
      "new_day",
      ["Script", "main.gd", "new_day"],
      CLASS + "tween.html",
      [
        [
          "In main.gd, count the time, and let each building add what it makes.",
          script("main.gd", "new_day"),
          code("3-s2", "main.gd", "func new_day", "show_all"),
        ],
        [
          "In building.gd, let a small number float up, and remove it afterwards.",
          script("building.gd", "float_up"),
          code("3-s2", "building.gd", "func float_up", "queue_free"),
        ],
        ["Run the scene, and wait for three mornings.", RUN],
      ],
      "Work out after how many days a lumber camp has earned its price. Is this soon enough to be fun?",
      [
        [
          "Hundreds of labels pile up.",
          "The tween has to remove the label at its end.",
        ],
        [
          "With a high speed, days get lost.",
          "Take DAY away from time, and do not set it to 0.",
        ],
      ],
    ),
    quiz(
      "A lumber camp costs 8 wood, and makes 3 a day. After how many days is it worth it?",
      "After three days",
      ["After eight days", "After one day"],
      "After two days, it has made 6, and after three days 9.",
      2,
    ),
  ),
  task(
    [
      "Many hands",
      "Let beavers live in houses, and work in workplaces.",
      "Suddenly everything hangs together: fields need beavers, beavers need houses, and houses need wood. You have built a circle.",
      "2 beavers, 2 at work.",
    ],
    guide(
      "share_work",
      ["Script", "main.gd", "share_work"],
      BASICS,
      [
        [
          "Count all beds. Then go through the workplaces, as long as there are beavers.",
          script("main.gd", "share_work"),
          code("4-s1", "main.gd", "func share_work", "building.modulate"),
        ],
        [
          "Call it after each building, and each morning.",
          script("main.gd", "build"),
          code("4-s1", "main.gd", "func build", "show_all"),
        ],
        ["Run the scene. Build fields first, and then a house.", RUN],
      ],
      "Who should get the first beaver, a field or a lumber camp? Write a better order.",
      [
        [
          "The number of beavers grows each morning.",
          "Set it to 0 before you count.",
        ],
        ["A house is dark.", "It needs no workers, so it always works."],
      ],
    ),
    quiz(
      "Three houses, two lumber camps and five fields. How many workplaces stand still?",
      "One",
      ["None", "Four"],
      "Six beavers, and seven workplaces.",
      1,
    ),
  ),
  task(
    [
      "Breakfast",
      "Let beavers eat, and get slow when there is nothing.",
      "Each new house is a help, and also one more hungry mouth. Now growing too fast is a mistake that you can feel.",
      "Day 4, hungry!",
    ],
    guide(
      "hungry",
      ["Script", "main.gd", "hungry"],
      BASICS,
      [
        [
          "Each morning, take one food for each beaver. Remember whether it was enough.",
          script("main.gd", "new_day"),
          code("4-s2", "main.gd", "hungry = stores.food", "maxi"),
        ],
        [
          "Hungry beavers make only 1, whatever the building could do.",
          script("main.gd", "new_day"),
          code("4-s2", "main.gd", "if hungry:", "count = 1"),
        ],
        ["Run the scene, and let them go hungry.", RUN],
      ],
      "What would happen if hungry beavers left the village? Play it in your head for five days.",
      [
        ["The food goes below zero.", "maxi keeps it at 0."],
        [
          "One bad day, and the village never recovers.",
          "Hungry beavers must still make something. So there is always a way back.",
        ],
      ],
    ),
    quiz(
      "A field makes 3 food, and needs one worker. How many beavers can one field feed?",
      "Three, and one of them is the farmer",
      ["One, only the farmer", "Six"],
      "So two are free for other work. This is how a village grows.",
      3,
    ),
  ),
  task(
    [
      "Paths",
      "Let only those take part who are connected with the store.",
      "With paths, a heap of buildings becomes a village. You begin to think in streets, and each island looks different.",
      "A field that wakes up.",
    ],
    guide(
      "connected",
      ["Script", "map.gd", "connected"],
      CLASS + "array.html",
      [
        [
          "In map.gd, begin at the store, and go along the paths. Remember everything that you touch.",
          script("map.gd", "connected"),
          code("5-s1", "map.gd", "func connected", "return found"),
        ],
        [
          "In main.gd, count only who is connected.",
          script("main.gd", "share_work"),
          code("5-s1", "main.gd", "building.works = busy"),
        ],
        ["Run the scene. Build a field far away, and then a path.", RUN],
      ],
      "Do it with a coin on paper: put it on the store, and mark all cells that it can reach.",
      [
        [
          "Everything is connected, also without paths.",
          "Only paths may lead on. A house is found, but the search ends there.",
        ],
        [
          "The game hangs.",
          "Skip what was found already. Otherwise, the search runs in circles.",
        ],
      ],
    ),
    quiz(
      "A house stands beside the store, and a field beside the house. Is the field connected?",
      "No, because a house does not lead on",
      ["Yes, because they touch each other", "Only in summer"],
      "It needs a path, or a place beside the store.",
      1,
    ),
  ),
  task(
    [
      "Somebody is on the way",
      "Let beavers walk from their work to the store.",
      "They carry nothing, and change no number. But without them, it is a table, and with them, it is a village.",
      "Small beavers on sandy paths.",
    ],
    guide(
      "way_home",
      ["Script", "main.gd", "way_home"],
      CLASS + "tween.html",
      [
        [
          "Search from the store again. This time, each cell remembers where it was reached from.",
          script("main.gd", "way_home"),
          code("5-s2", "main.gd", "func way_home", "return way"),
        ],
        [
          "Send a beaver along the way each morning, with one step of a tween for each cell.",
          script("main.gd", "send_walkers"),
          code("5-s2", "main.gd", "func send_walkers", "queue_free"),
        ],
        ["Run the scene, and watch the morning.", RUN],
      ],
      "Let them carry a small piece of wood or a loaf. How do they know which one?",
      [
        [
          "A beaver walks over the grass.",
          "It jumps from the first cell to the last one. Use all cells of the way.",
        ],
        [
          "The ways are longer than they should be.",
          "pop_front takes the oldest cell first, and so finds the shortest way. pop_back does not.",
        ],
      ],
    ),
    quiz(
      "The beavers are only for the eye. Why is it good that no number depends on them?",
      "The game stays right, also when a picture is late",
      ["Beavers cannot count", "They would be too heavy otherwise"],
      "Keep what is true apart from what looks nice.",
      1,
    ),
  ),
  task(
    [
      "Oh, not there",
      "Take buildings away, and give half of the wood back.",
      "Who cannot take anything back does not dare to try. Half of the price is a fair fee for an experiment.",
      "+5 wood, and a free cell.",
    ],
    guide(
      "tear_down",
      ["Script", "main.gd", "tear_down"],
      BASICS,
      [
        [
          "In map.gd, listen to the right button. The store stays.",
          script("map.gd", "_unhandled_input"),
          code("6-s1", "map.gd", "MOUSE_BUTTON_RIGHT", "tear_down"),
        ],
        [
          "In main.gd, give wood back, free all cells, and share the work anew.",
          script("main.gd", "tear_down"),
          code("6-s1", "main.gd", "func tear_down", "show_all"),
        ],
        ["Run the scene, build, and take away.", RUN],
      ],
      "Should it cost nothing in the first ten seconds after building? Think of a wrong click.",
      [
        [
          "I cannot build there again.",
          "All cells of the building have to leave built.",
        ],
        [
          "The building still works for one more day.",
          "It is removed at the end of the picture. Leave it out when you count.",
        ],
      ],
    ),
    quiz(
      "What could players do if the full price came back?",
      "Move the whole village each morning",
      ["Nothing, because it would be the same", "Build without any wood"],
      "Then no place would matter any more.",
      2,
    ),
  ),
  task(
    [
      "Why does it not work?",
      "Say the reason when a building stands still.",
      "A dark field is a riddle. One sentence turns it into a task: aha, a path is missing.",
      "“Field: No way to the store”",
    ],
    guide(
      "problem",
      ["Script", "main.gd", "share_work"],
      BASICS,
      [
        [
          "share_work knows the reason. Let it write it into the building.",
          script("main.gd", "share_work"),
          code("6-s2", "main.gd", "building.problem ="),
        ],
        [
          "Show it for the building below the mouse, and the price for a free cell.",
          script("main.gd", "show_info"),
          code("6-s2", "main.gd", "func show_info", "wood"),
        ],
        ["Run the scene, and ask two dark fields.", RUN],
      ],
      "Write the words as somebody who lives there would say them: “Nobody comes to us.”",
      [
        [
          "It says the wrong reason.",
          "When both are missing, say the one first that can be repaired first.",
        ],
        [
          "The text stays when I go away.",
          "Make it empty at the beginning of show_info.",
        ],
      ],
    ),
    quiz(
      "Who should find out why a building stands still?",
      "The function that has decided it",
      ["The player, by trying", "A new function that guesses"],
      "It has the answer already, and only has to say it.",
      1,
    ),
  ),
  task(
    [
      "Winter",
      "Let fields rest for five days, and paint the island white.",
      "Until now, every day was like the one before. With winter, autumn gets a meaning: is the store full enough?",
      "Day 11, winter.",
    ],
    guide(
      "is_winter",
      ["Script", "main.gd", "is_winter"],
      BASICS,
      [
        [
          "In main.gd, work out the season from the day. Fields make nothing in winter.",
          script("main.gd", "is_winter"),
          code("7-s1", "main.gd", "func is_winter", "return"),
        ],
        [
          "In map.gd, draw the ground white.",
          script("map.gd", "_draw"),
          code("7-s1", "map.gd", "var grass"),
        ],
        ["Run the scene, and live through a winter.", RUN],
      ],
      "How much food do eight beavers need for five days? Write it on a note beside the screen.",
      [
        [
          "Winter comes as a surprise.",
          "Warn two days before, for example with yellow trees.",
        ],
        [
          "The first winter is the end for everybody.",
          "Let it begin later, or last only three days the first time.",
        ],
      ],
    ),
    quiz(
      "(day - 1) % 15 >= 10 is the question. Is day 27 in winter?",
      "Yes",
      ["No", "Only at night"],
      "26 % 15 is 11.",
      1,
    ),
  ),
  task(
    [
      "What should I do now?",
      "Lead through the first minutes with small goals.",
      "An empty island can be frightening. “Build 3 houses” is not. After four goals, nobody needs help any more.",
      "Build 4 fields.",
    ],
    guide(
      "GOALS",
      ["Script", "main.gd", "GOALS"],
      CLASS + "array.html",
      [
        [
          "Write the goals as a list: a text, what is counted, and a gift.",
          script("main.gd", "GOALS"),
          code("7-s2", "main.gd", "const GOALS", "]"),
        ],
        [
          "After each building, look whether the goal is reached, and go on to the next one.",
          script("main.gd", "look_at_goal"),
          code("7-s2", "main.gd", "func look_at_goal", "look_at_goal()"),
        ],
        ["Run the scene, and reach the first goal.", RUN],
      ],
      "Watch somebody who plays for the first time. At which moment do they stop reading the goals?",
      [
        [
          "A goal is reached, but the next one is not noticed.",
          "look_at_goal calls itself, so that several goals can be reached at once.",
        ],
        [
          "Somebody tears down and builds again to get gifts.",
          "The goal number only goes up, so each gift comes once.",
        ],
      ],
    ),
    quiz(
      "Why does each goal give some wood?",
      "So the next step is possible at once",
      ["To make the game longer", "So that nobody needs a lumber camp"],
      "A good gift opens the next door.",
      1,
    ),
  ),
  task(
    [
      "The village stays",
      "Save what stands where, and build it again.",
      "A village grows over many evenings. The list is short, because you save only what cannot be worked out.",
      "The same island tomorrow.",
    ],
    guide(
      "save_village",
      ["Script", "main.gd", "save_village"],
      "tutorials/io/saving_games.html",
      [
        [
          "Write each building as its name and its cell, together with stores, day and goal.",
          script("main.gd", "save_village"),
          code("8-s1", "main.gd", "func save_village", "store_string"),
        ],
        [
          "Read the file, and call add for each of them.",
          script("main.gd", "load_village"),
          code("8-s1", "main.gd", "func load_village", "share_work()"),
        ],
        ["Run the scene, build, wait for a morning, and run it again.", RUN],
      ],
      "What happens when you change the map after somebody has saved? Write down two answers.",
      [
        [
          "After loading, there is no wood left.",
          "Call add, and not build. build takes the price again.",
        ],
        [
          "3 wood becomes 3.0 on the screen.",
          "JSON knows only one kind of number. int repairs it.",
        ],
      ],
    ),
    quiz(
      "Why are the beavers not in the file?",
      "They follow from the houses",
      ["They are asleep at that moment", "JSON cannot save animals"],
      "share_work counts the beds again.",
      1,
    ),
  ),
  task(
    [
      "The great dam",
      "Set a large goal at the end, and let players choose the speed.",
      "Everything until now was for this: 150 pieces of wood, and a dam between two shores. Then the island has a story.",
      "The dam stands!",
    ],
    guide(
      "finish",
      ["Script", "main.gd", "finish"],
      CLASS + "engine.html",
      [
        [
          "Look at the line for the dam. It is two cells wide, and needs water beside it.",
          script("buildings.gd", "ALL"),
          code("8-s2", "buildings.gd", '"dam":'),
        ],
        [
          "Add the last goal, the end, and three speeds.",
          script("main.gd", "_unhandled_key_input"),
          code(
            "8-s2",
            "main.gd",
            "func _unhandled_key_input",
            "Engine.time_scale = [1.0",
          ),
        ],
        ["Run the scene, and build the dam.", RUN],
      ],
      "How many days do you need? Play twice, and change your plan for the second time.",
      [
        [
          "The new game runs eight times as fast.",
          "Engine.time_scale stays when the scene is loaded again. Set it back.",
        ],
        [
          "The dam hangs over the coast.",
          "can_build has to ask all cells of a building, and not only the first one.",
        ],
      ],
      "We let a program build a village with a fixed plan. It reached all goals, lived through the first winter, and built the dam on day 27, in the second one.",
    ),
    quiz(
      "Why should players be able to make the game faster?",
      "Waiting without a decision is not play",
      ["So that the computer has more to do", "Because winter is too long"],
      "And they can slow down when it gets interesting.",
      1,
    ),
  ),
];

export default lessonsOf("village-builder-in-godot", tasks);
