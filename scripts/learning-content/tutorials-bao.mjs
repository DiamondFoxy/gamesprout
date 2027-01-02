// Tutorials: Cooking Game in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./bao.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and dictionaries, for example from GDScript for Beginners",
);
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";
const DRAW = "tutorials/2d/custom_drawing_in_2d.html";
const SIGNALS = "getting_started/step_by_step/signals.html";
const DICT = CLASS + "dictionary.html";

const tasks = [
  task(
    [
      "A kitchen out of letters",
      "Build the kitchen from a plan, and take a tomato.",
      "Small paws on the tiles, and a red tomato in the hand. It is early in the morning, and nobody is awake yet, only you two.",
      "A panda with a tomato.",
    ],
    guide(
      "PLAN",
      ["Script", "kitchen.gd", "PLAN"],
      DRAW,
      [
        [
          "Select Kitchen, and attach a script. Each letter is a place, and use says what you get there.",
          tree("Main", "Kitchen"),
          code("1-s1", "kitchen.gd", "func use", "return hand"),
        ],
        [
          "In cook.gd, let Bao walk, and remember where he looks. Space uses the place in front of him.",
          script("cook.gd", "_process"),
          code("1-s1", "cook.gd", "func before", "kitchen.use(before(), hand)"),
        ],
        ["Run the scene, and take a tomato.", RUN],
      ],
      "Move the crate of tomatoes to another place. Which single letter do you move?",
      [
        [
          "Bao walks through the counter.",
          "is_free looks at four corners. Each of them has to be on a dot.",
        ],
        [
          "He gets stuck at the counter when he walks diagonally.",
          "Try the way to the side and the way up one after the other, and not together.",
        ],
      ],
    ),
    quiz(
      "Bao stands at cell 4, 1, and looks up. Which cell does he use?",
      "4, 0",
      ["4, 2", "3, 1"],
      "Up is one row less.",
      1,
    ),
  ),
  task(
    [
      "Only one hand",
      "Put things down, and take them again.",
      "You want to take the lettuce, but there is the tomato. Put it down, walk, come back. Already you begin to plan.",
      "A tomato on the counter.",
    ],
    guide(
      "items",
      ["Script", "kitchen.gd", "use"],
      DICT,
      [
        [
          "Add items, a dictionary that knows what lies on each cell.",
          script("kitchen.gd", "items"),
          code("1-s2", "kitchen.gd", "var items"),
        ],
        [
          "In use, take a thing when the hand is empty, and put it down when the place is.",
          script("kitchen.gd", "use"),
          code(
            "1-s2",
            "kitchen.gd",
            "var there = items.get(cell)",
            "return null",
          ),
        ],
        ["Run the scene, and carry two things to two places.", RUN],
      ],
      "Let Bao change both things when his hand and the place are full. Is this better, or too easy?",
      [
        [
          "My tomato has disappeared.",
          "When something cannot be put down, use has to give back the hand as it was.",
        ],
        ["I can put things onto the floor.", "fits only allows the counter."],
      ],
    ),
    quiz(
      "The hand is empty, and so is the place. What does use give back?",
      "null",
      ["A tomato", "An error"],
      "get gives null for a cell that it does not know.",
      1,
    ),
  ),
  task(
    [
      "Chop, chop, chop",
      "Cut vegetables while the key is held.",
      "You hold the key, and the bar grows. Only a second, but you cannot go away. This is how work feels.",
      "A cut tomato.",
    ],
    guide(
      "work",
      ["Script", "kitchen.gd", "work"],
      DICT,
      [
        [
          "In kitchen.gd, write work. It counts the time of this cell, and exchanges the thing at the end.",
          script("kitchen.gd", "work"),
          code("2-s1", "kitchen.gd", "func work", "times.erase(cell)"),
        ],
        [
          "In cook.gd, call it in each picture while Space is held.",
          script("cook.gd", "_process"),
          code(
            "2-s1",
            "cook.gd",
            "if Input.is_key_pressed(keys[4])",
            "kitchen.work",
          ),
        ],
        ["Run the scene, and cut a tomato.", RUN],
      ],
      "Write 0.2 and then 5 seconds. What happens to your game in each case?",
      [
        [
          "When I go on cutting, I take the tomato into my hand.",
          "In use, give back null as long as the thing on the board is not cut yet.",
        ],
        [
          "I can put an egg onto the board.",
          "fits asks whether CHOP knows the thing.",
        ],
      ],
    ),
    quiz(
      "Cutting needs 1.2 seconds. You hold for 0.7, let go, and hold again. How long now?",
      "0.5 seconds",
      ["1.2 seconds", "0.7 seconds"],
      "The board has kept the time.",
      1,
    ),
  ),
  task(
    [
      "Through the window",
      "Serve something, and get points for it.",
      "You push it through the window, and a voice says thank you. You do not see who it is. It is nice all the same.",
      "“Thank you!”",
    ],
    guide(
      "served",
      ["Script", "kitchen.gd", "served"],
      SIGNALS,
      [
        [
          "In kitchen.gd, send the signal served with the thing, when somebody uses the window.",
          script("kitchen.gd", "use"),
          code("2-s2", "kitchen.gd", 'if here == "W"', "return null"),
        ],
        [
          "In main.gd, connect it with serve. Only cut vegetables give points.",
          script("main.gd", "serve"),
          code("2-s2", "main.gd", "func serve", "show_all()"),
        ],
        ["Run the scene. Serve something whole, and something cut.", RUN],
      ],
      "Should a whole tomato be lost, or come back? Try both.",
      [
        [
          "Nothing happens at the window.",
          "The signal has to be connected in _ready of Main.",
        ],
        ["The thing stays in the hand.", "After emit, give back null."],
      ],
    ),
    quiz(
      "Who knows how many points a tomato is worth?",
      "Only main.gd",
      ["Only kitchen.gd", "Both of them"],
      "The kitchen only says that something was served.",
      1,
    ),
  ),
  task(
    [
      "On a plate",
      "Put several things onto a plate, and recognize the dish.",
      "Red and green on a white plate. Until now, it was only vegetables. Now it is a salad, and you are a little proud.",
      "“Salad! Thank you.”",
    ],
    guide(
      "Recipes",
      ["Script", "recipes.gd", "find"],
      CLASS + "array.html",
      [
        [
          "In recipes.gd, write the salad, and find, which compares two sorted lists.",
          script("recipes.gd", "find"),
          code("3-s1", "recipes.gd", "static func find", 'return ""'),
        ],
        [
          "In kitchen.gd, let a plate be a list. Things go onto it, from both directions.",
          script("kitchen.gd", "use"),
          code(
            "3-s1",
            "kitchen.gd",
            "elif there is Array",
            "items.erase(cell)",
          ),
        ],
        ["Run the scene, and serve a salad.", RUN],
      ],
      "Write a recipe with two tomatoes. Does find still work?",
      [
        [
          "The recipe changes by itself.",
          "duplicate makes a copy before you sort it.",
        ],
        ["Whole tomatoes lie on the plate.", "READY says what may go onto it."],
      ],
    ),
    quiz(
      "On the plate are cut tomato and cut lettuce. In which order does find see them?",
      "Lettuce, tomato",
      ["Tomato, lettuce", "It sees only one of them"],
      "In the order of the alphabet.",
      1,
    ),
  ),
  task(
    [
      "One salad, please!",
      "Let guests order, and show their cards.",
      "A card flies in, and then another one. Somebody out there has thought of you, and is hungry.",
      "Four cards at the top.",
    ],
    guide(
      "orders",
      ["Script", "main.gd", "orders"],
      DRAW,
      [
        [
          "In main.gd, add a new order after each twelve seconds, and never more than four.",
          script("main.gd", "new_order"),
          code("3-s2", "main.gd", "if orders.size() < 4", "new_order()"),
        ],
        [
          "Draw a card for each of them, with the pictures of its parts. In serve, look for the order that fits.",
          script("main.gd", "_draw"),
          code("3-s2", "main.gd", "func _draw", "draw_texture"),
        ],
        ["Run the scene, and serve three guests.", RUN],
      ],
      "Draw the face of a guest onto each card.",
      [
        [
          "Two orders disappear with one plate.",
          "Return after the first one that fits.",
        ],
        [
          "I do not see any cards.",
          "queue_redraw has to be called when the list changes.",
        ],
      ],
    ),
    quiz(
      "Why are there never more than four orders?",
      "More would only make people give up",
      ["The list is full then", "There are only four recipes"],
      "A hill should look as if it can be climbed.",
      1,
    ),
  ),
  task(
    [
      "It goes on without you",
      "Let an egg fry in a pan, while you do something else.",
      "The egg sizzles, and you cut the tomato. Four seconds. You do not look, but you think of it all the time.",
      "A white egg with a yellow eye.",
    ],
    guide(
      "FRY",
      ["Script", "kitchen.gd", "_process"],
      BASICS,
      [
        [
          "In kitchen.gd, add bread, eggs and pans. FRY says what becomes what.",
          script("kitchen.gd", "FRY"),
          code("4-s1", "kitchen.gd", "const CRATES", "const FRY"),
        ],
        [
          "In _process, count the time of each pan that has something to fry.",
          script("kitchen.gd", "_process"),
          code("4-s1", "kitchen.gd", "for cell in items", "times[cell] = 0.0"),
        ],
        ["Run the scene. Fry two eggs, and cut a tomato meanwhile.", RUN],
      ],
      "Add a toaster for the bread. Which two rows and which letter do you need?",
      [
        [
          "The egg is done at once.",
          "The time of the last egg is still there. Take the time away together with the thing.",
        ],
        ["Eggs also fry on the counter.", 'Ask for the letter "P" first.'],
      ],
    ),
    quiz(
      "What is the difference between a board and a pan for the player?",
      "The pan does not need anybody",
      ["The pan is quicker", "The board is only for two"],
      "So you can do something else.",
      1,
    ),
  ),
  task(
    [
      "Oh no, the egg!",
      "Let eggs burn, and add a bin.",
      "It smells a little strange in here. You turn around, and there it is, black as the night. And you know exactly whose fault it is.",
      "A black egg.",
    ],
    guide(
      "burnt_egg",
      ["Script", "kitchen.gd", "FRY"],
      BASICS,
      [
        [
          "Add a row to FRY: fried_egg becomes burnt_egg, after eight more seconds.",
          script("kitchen.gd", "FRY"),
          code("4-s2", "kitchen.gd", "const FRY"),
        ],
        [
          "Add the bin. A plate comes back empty, and everything else is gone.",
          script("kitchen.gd", "use"),
          code("4-s2", "kitchen.gd", 'if here == "X"', "The plate stays"),
        ],
        ["Run the scene, and burn an egg.", RUN],
      ],
      "Let smoke come out of the pan two seconds before it is too late.",
      [
        [
          "I do not see when it begins to burn.",
          "The bar gets red for a fried egg. Look at the color in _draw.",
        ],
        [
          "A burnt egg goes onto the plate.",
          "It is not in READY, and this is right.",
        ],
      ],
      "We let a program cook. At first, eggs burned after five seconds, and it lost nearly all of them on the way. With eight, and with the plate ready first, it served seven or eight meals in a day.",
    ),
    quiz(
      "An egg lies in the pan for 11 seconds. What is it?",
      "Fried",
      ["Burnt", "Raw"],
      "4 seconds to fry, and 8 more to burn.",
      1,
    ),
  ),
  task(
    [
      "I am hungry!",
      "Let guests lose their patience, and reward quick cooks.",
      "The bar on the card gets shorter, and gets red. Somebody out there looks at the clock. Run, Bao, run!",
      "“A guest has gone.”",
    ],
    guide(
      "time",
      ["Script", "main.gd", "_process"],
      CLASS + "array.html",
      [
        [
          "Give each order a time. Recipes with more parts get more of it.",
          script("main.gd", "new_order"),
          code("5-s1", "main.gd", "var all: float", "orders.append"),
        ],
        [
          "Count it down. At 0, the guest goes, and ten points are gone. In serve, add a tip for quick cooks.",
          script("main.gd", "_process"),
          code(
            "5-s1",
            "main.gd",
            "for order in orders.duplicate()",
            "maxi(points",
          ),
        ],
        ["Run the scene, and let one guest wait for too long.", RUN],
      ],
      "Add a guest who has no patience at all, but pays twice as much.",
      [
        [
          "Sometimes, a guest waits longer than the others.",
          "You remove from the list while you go through it. Use a copy.",
        ],
        ["The points fall below 0.", "maxi keeps them at 0 or more."],
      ],
    ),
    quiz(
      "A salad has two parts. How long does the guest wait?",
      "49 seconds",
      ["25 seconds", "37 seconds"],
      "25 + 2 x 12.",
      1,
    ),
  ),
  task(
    [
      "A real menu",
      "Add two more dishes.",
      "Egg on bread, and the big breakfast. Now a second plate stands ready, and you grin, because you know what will come.",
      "Three different cards.",
    ],
    guide(
      "ALL",
      ["Script", "recipes.gd", "ALL"],
      BASICS,
      [
        [
          "In recipes.gd, add two rows. The names have to be in the order of the alphabet.",
          script("recipes.gd", "ALL"),
          code("5-s2", "recipes.gd", "Egg on bread", "Big breakfast"),
        ],
        [
          "In main.gd, choose one of them by chance.",
          script("main.gd", "new_order"),
          code("5-s2", "main.gd", "var title: String", "pick_random"),
        ],
        ["Run the scene, and serve all three dishes.", RUN],
      ],
      "Invent a dish that uses everything that the kitchen has.",
      [
        [
          "My new dish is never accepted.",
          "Look at the order of its parts: bread, cut_lettuce, cut_tomato, fried_egg.",
        ],
        [
          "The same dish comes five times.",
          "Chance has no memory. Put all titles into a bag, and take them out one after the other.",
        ],
      ],
    ),
    quiz(
      "Which part do “Egg on bread” and “Big breakfast” share?",
      "Bread and egg",
      ["Only the plate", "Tomato and egg"],
      "So you can begin before you know.",
      1,
    ),
  ),
  task(
    [
      "The day is over",
      "Give the day an end, and count stars.",
      "Everything stops. You breathe out, and look at two stars. Two! There is still this one, and you press Enter.",
      "“Stars: 2 of 3”",
    ],
    guide(
      "end_day",
      ["Script", "main.gd", "end_day"],
      "tutorials/scripting/pausing_games.html",
      [
        [
          "Count left down from 150. At 0, call end_day.",
          script("main.gd", "_process"),
          code("6-s1", "main.gd", "left -= delta", "return"),
        ],
        [
          "Write end_day. It stops the kitchen, and gives a star for each goal that was reached.",
          script("main.gd", "end_day"),
          code("6-s1", "main.gd", "func end_day", "$End.show()"),
        ],
        ["Run the scene, and work for a whole day.", RUN],
      ],
      "Show the best day as well. Which two functions do you need?",
      [
        [
          "Enter does nothing at the end.",
          "Main has to stay awake during the pause. Its process mode is Always.",
        ],
        [
          "Bao walks on after the end.",
          "The kitchen has to be Pausable. Look at Process ▸ Mode in the inspector.",
        ],
      ],
      "A program that cooks alone got between 127 and 164 points in this kitchen. So three stars need a little more than it can do.",
    ),
    quiz(
      "You have 60 points. How many stars do you get?",
      "1",
      ["0", "2"],
      ">= 60 is also true for 60.",
      1,
    ),
  ),
  task(
    [
      "Dirty plates",
      "Give the kitchen only four plates, and let somebody wash them.",
      "The dish is ready, and there is no plate. You stare at the empty place. Who was going to wash?",
      "A dirty plate in the sink.",
    ],
    guide(
      "clean",
      ["Script", "kitchen.gd", "work"],
      BASICS,
      [
        [
          "In kitchen.gd, count clean and dirty plates. At the sink, holding the key washes one each second.",
          script("kitchen.gd", "work"),
          code("6-s2", "kitchen.gd", 'elif letter(cell) == "S"', "clean += 1"),
        ],
        [
          "In main.gd, bring a dirty plate back five seconds after each meal.",
          script("main.gd", "bring_back"),
          code("6-s2", "main.gd", "func bring_back", "dirty += 1"),
        ],
        ["Run the scene, and serve five guests.", RUN],
      ],
      "Write 2 and then 10 plates. When is the game the most exciting?",
      [
        [
          "All plates are gone for ever.",
          "Wrong dishes have to bring their plate back, too.",
        ],
        [
          "I get a plate although there is none.",
          "Ask for clean > 0 before you give one out.",
        ],
      ],
    ),
    quiz(
      "4 plates, 2 lie on the counter, and 1 is dirty. How many are clean?",
      "1",
      ["2", "3"],
      "No plate is ever lost.",
      1,
    ),
  ),
  task(
    [
      "Pip, the mouse",
      "Add a helper who looks for work by himself.",
      "You throw a tomato onto the board and run on, and behind you, it goes chop, chop, chop. You are not alone any more.",
      "A mouse at the board.",
    ],
    guide(
      "Helper",
      ["Script", "helper.gd", "_process"],
      CLASS + "astargrid2d.html",
      [
        [
          "In helper.gd, learn the ways of the kitchen, and find a job: a board with something to cut, or the sink.",
          script("helper.gd", "find_job"),
          code("7-s1", "helper.gd", "func find_job", "return"),
        ],
        [
          "Walk there, and call work, exactly as a player does, only slower.",
          script("helper.gd", "_process"),
          code("7-s1", "helper.gd", "func _process", "slower."),
        ],
        ["Run the scene, and put something onto each board.", RUN],
      ],
      "Let Pip wash first, and cut only afterwards. What do you have to turn around?",
      [
        [
          "Pip stands in front of a board and does nothing.",
          "Look whether has_work is still true. Somebody may have been quicker.",
        ],
        [
          "He walks through the counter.",
          "Each cell that is not a dot has to be solid.",
        ],
      ],
    ),
    quiz(
      "Pip works with delta * 0.6. How long does he need for a tomato?",
      "2 seconds",
      ["1.2 seconds", "0.7 seconds"],
      "1.2 divided by 0.6.",
      1,
    ),
  ),
  task(
    [
      "The storm",
      "Let twice as many guests come in the middle of the day.",
      "The clock gets orange, and the cards come flying. Nobody thinks any more, everybody runs. And then it is over, and you laugh.",
      "An orange clock.",
    ],
    guide(
      "is_rush",
      ["Script", "main.gd", "is_rush"],
      BASICS,
      [
        [
          "Write is_rush. It is true between 60 and 35 percent of the day.",
          script("main.gd", "is_rush"),
          code("7-s2", "main.gd", "func is_rush", "0.6"),
        ],
        [
          "During this time, a new order comes after 6 seconds, and not after 13. The clock changes its color.",
          script("main.gd", "_process"),
          code("7-s2", "main.gd", "next_order = 6.0 if is_rush()"),
        ],
        ["Run the scene, and survive the storm.", RUN],
      ],
      "Draw a line of the day: how many orders come in each minute? Where should the highest point be?",
      [
        [
          "The storm comes at the beginning.",
          "left runs backwards: 150 is the morning, and 0 the evening.",
        ],
        ["Nobody notices the storm.", "Announce it, with a color or a sound."],
      ],
    ),
    quiz(
      "The day has 150 seconds. At how many seconds left does the storm begin?",
      "90",
      ["60", "52"],
      "150 x 0.6.",
      1,
    ),
  ),
  task(
    [
      "Another kitchen",
      "Add a second kitchen for the next day.",
      "You run to the right, where the eggs have always been, and there is a wall. Everybody has to laugh, and begins anew.",
      "“Day 2”",
    ],
    guide(
      "PLANS",
      ["Script", "main.gd", "begin"],
      BASICS,
      [
        [
          "In kitchen.gd, write two plans, and let plan be the one of today.",
          script("kitchen.gd", "PLANS"),
          code("8-s1", "kitchen.gd", "const PLANS", "]"),
        ],
        [
          "In main.gd, write begin. It sets everything back, and takes the next plan.",
          script("main.gd", "begin"),
          code("8-s1", "main.gd", "func begin", "say("),
        ],
        ["Run the scene, and reach the second day.", RUN],
      ],
      "Draw a third kitchen in which two people are in each other's way.",
      [
        [
          "Pip walks through walls in the new kitchen.",
          "Call learn_ways when the plan has changed.",
        ],
        ["Eggs of yesterday lie around.", "Empty items and times in begin."],
      ],
    ),
    quiz(
      "number is 2, and there are two kitchens. Which one comes?",
      "The first one again",
      ["A third one", "None, there is an error"],
      "2 % 2 is 0.",
      1,
    ),
  ),
  task(
    [
      "Two pandas",
      "Let a second player join at the same keyboard.",
      "“I cut, you fry!” “Where is the plate?” “Behind you!” You sit shoulder to shoulder, and this is the best game of the world.",
      "Two pandas, one breakfast.",
    ],
    guide(
      "Lin",
      ["Script", "main.gd", "_unhandled_key_input"],
      BASICS,
      [
        [
          "In _ready, give Lin other keys: A, D, W, S and F. Her script is the same.",
          script("main.gd", "_ready"),
          code("8-s2", "main.gd", "$Kitchen/Lin.keys"),
        ],
        [
          "When somebody presses F, show her, and wake her up.",
          script("main.gd", "_unhandled_key_input"),
          code(
            "8-s2",
            "main.gd",
            "if event.pressed and event.keycode == KEY_F",
            "PROCESS_MODE_INHERIT",
          ),
        ],
        ["Run the scene, and look for somebody to play with you.", RUN],
      ],
      "Should the guests come more quickly when two people play? Ask those who have played it.",
      [
        [
          "Some keys do not work together.",
          "Many keyboards only notice a few keys at the same time. Try other ones, or a gamepad.",
        ],
        [
          "Lin is there, but does not move.",
          "Her process mode is Disabled at first. Set it to Inherit.",
        ],
      ],
    ),
    quiz(
      "What is different between Bao and Lin in the code?",
      "Only the keys and the picture",
      ["Everything", "The speed and the hands"],
      "A good script does not care who uses it.",
      1,
    ),
  ),
];

export default lessonsOf("cooking-game-in-godot", tasks);
