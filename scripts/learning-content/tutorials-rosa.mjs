// Tutorials: Snake Game in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./rosa.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";

const { code, task } = kit(
  c,
  "You know variables, lists and loops, for example from GDScript for Beginners",
);
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";
const ARRAY = CLASS + "array.html";
const SCOPE = CLASS + "@globalscope.html";
const INPUT = "tutorials/inputs/inputevent.html";

const tasks = [
  task(
    [
      "Rosa goes for a walk",
      "Let a caterpillar out of four cells walk through the garden.",
      "Four circles and two eyes, and already she is alive. She walks and walks, and does not know yet that she will fly one day.",
      "A yellow caterpillar.",
    ],
    guide(
      "step",
      ["Script", "worm.gd", "step"],
      ARRAY,
      [
        [
          "In worm.gd, write step. A new head comes in front, and the last cell goes.",
          script("worm.gd", "step"),
          code("1-s1", "worm.gd", "func step", "body.pop_back()"),
        ],
        [
          "Attach main.gd to Main. It makes a step each 0.18 seconds, and draws a circle for each cell.",
          tree("Main"),
          code("1-s1", "main.gd", "func _process", "queue_redraw()"),
        ],
        ["Run the scene, and watch her.", RUN],
      ],
      "Make her ten cells long. Which number do you change?",
      [
        ["She gets longer with each step.", "pop_back is missing."],
        [
          "She leaves the garden, and never comes back.",
          "posmod turns 24 into 0, and -1 into 23.",
        ],
      ],
    ),
    quiz(
      "posmod(-1, 24) gives a number. Which one?",
      "23",
      ["-1", "1"],
      "One step to the left of 0 is the last column.",
      1,
    ),
  ),
  task(
    [
      "Left, no, right!",
      "Steer her with the arrow keys, and lose no key.",
      "Up, left, up! Your fingers are quicker than she is. But she has a small memory, and does everything, one after the other.",
      "A quick turn.",
    ],
    guide(
      "wishes",
      ["Script", "worm.gd", "turn"],
      INPUT,
      [
        [
          "In worm.gd, write turn. It remembers up to two wishes, and never the opposite direction.",
          script("worm.gd", "turn"),
          code("1-s2", "worm.gd", "func turn", "wishes.append(wish)"),
        ],
        [
          "In main.gd, take one wish in each step, and send the keys to turn.",
          script("main.gd", "_unhandled_key_input"),
          code("1-s2", "main.gd", "const KEYS", "rosa.turn"),
        ],
        ["Run the scene, and turn twice, very quickly.", RUN],
      ],
      "Let five wishes wait instead of two. Why does this feel wrong?",
      [
        [
          "She turns around into herself.",
          "Compare with the last wish, and not with the direction in which she is walking now.",
        ],
        ["Keys do nothing.", "Click into the window of the game first."],
      ],
    ),
    quiz(
      "She walks to the right, and up is waiting already. You press left. Is this allowed?",
      "Yes, because she will walk up then",
      ["No, never", "Only with four cells"],
      "It is compared with the last wish.",
      1,
    ),
  ),
  task(
    [
      "The first leaf",
      "Lay leaves, and let her grow.",
      "Crunch. She is a little longer. Crunch. And again. You are proud of each single cell.",
      "A green leaf.",
    ],
    guide(
      "hungry",
      ["Script", "worm.gd", "hungry"],
      ARRAY,
      [
        [
          "In worm.gd, add hungry. As long as it is more than 0, the last cell stays.",
          script("worm.gd", "step"),
          code("2-s1", "worm.gd", "if hungry > 0", "body.pop_back()"),
        ],
        [
          "In main.gd, write free_cell, and lay a new leaf when she has eaten one.",
          script("main.gd", "free_cell"),
          code("2-s1", "main.gd", "func free_cell", "return cell"),
        ],
        ["Run the scene, and eat ten leaves.", RUN],
      ],
      "Let her grow by three cells with each leaf.",
      [
        ["The leaf is hidden.", "It lies below her body. Ask for a free cell."],
        [
          "The game freezes when she is very long.",
          "free_cell tries until it finds a place. If the garden is full, there is none. Then you have won!",
        ],
      ],
    ),
    quiz(
      "hungry is 3. After how many steps is she three cells longer?",
      "3",
      ["1", "0"],
      "One cell in each step.",
      1,
    ),
  ),
  task(
    [
      "Ouch!",
      "End the game at the edge, and at her own body.",
      "It was close. It was very close. And then it was too close. Enter!",
      "“Ouch!”",
    ],
    guide(
      "is_free",
      ["Script", "main.gd", "is_free"],
      BASICS,
      [
        [
          "Write is_free. It is false outside of the garden, and in her body.",
          script("main.gd", "is_free"),
          code(
            "2-s2",
            "main.gd",
            "func is_free",
            "return not cell in rosa.body",
          ),
        ],
        [
          "In go, ask before each step. If the cell is not free, end the game.",
          script("main.gd", "go"),
          code("2-s2", "main.gd", "if not is_free(to)", "return"),
        ],
        ["Run the scene, and bump into the edge.", RUN],
      ],
      "May she go to the cell that her tail is just leaving? Write down both answers, and choose one.",
      [
        [
          "She dies as soon as the game begins.",
          "Look for the order. First ask whether the new cell is free, and then make the step.",
        ],
        [
          "After Enter, it is over at once.",
          "begin has to set over back to false.",
        ],
      ],
    ),
    quiz(
      "How many times is is_free used for one leaf and one step?",
      "For both of them",
      ["Only for the step", "Only for the leaf"],
      "One question, two uses.",
      1,
    ),
  ),
  task(
    [
      "She glides",
      "Draw her between two cells.",
      "Before, she hopped like a toy. Now she flows through the grass, and you have not changed a single rule.",
      "The same steps, and no jumps.",
    ],
    guide(
      "lerp",
      ["Script", "main.gd", "draw_worm"],
      CLASS + "vector2.html",
      [
        [
          "In worm.gd, remember the old cells before each step.",
          script("worm.gd", "step"),
          code("3-s1", "worm.gd", "old = body.duplicate()"),
        ],
        [
          "In draw_worm, find out how much of the step is over, and draw each part in between.",
          script("main.gd", "draw_worm"),
          code("3-s1", "main.gd", "# Between two steps", "lerp(place, part)"),
        ],
        ["Run the scene, and look at the corners.", RUN],
      ],
      "Write part * part instead of part. How does she walk now?",
      [
        [
          "She is always one step behind.",
          "This is true, and nobody notices it. The rules know already where she will be.",
        ],
        [
          "Parts of her fly across the garden.",
          "When two cells are far from each other, do not draw in between.",
        ],
      ],
    ),
    quiz(
      "The pause is 0.2, and time is 0.05. What is part?",
      "0.25",
      ["0.05", "4"],
      "0.05 divided by 0.2.",
      1,
    ),
  ),
  task(
    [
      "A little faster",
      "Count points, and make her faster with each leaf.",
      "5, 6, 7. Your eyes are wide open. When did it get so fast? You do not know, and this is the trick.",
      "“12 points”",
    ],
    guide(
      "pause",
      ["Script", "main.gd", "go"],
      SCOPE,
      [
        [
          "With each leaf, add a point, and make the pause two percent shorter, down to 0.08.",
          script("main.gd", "go"),
          code("3-s2", "main.gd", "points += 1", "pause = maxf"),
        ],
        [
          "Show the points, and set everything back in begin.",
          script("main.gd", "begin"),
          code("3-s2", "main.gd", "func begin", "pause = 0.18"),
        ],
        ["Run the scene, and get 20 points.", RUN],
      ],
      "Find a number with which your parents survive for one minute.",
      [
        ["The next game begins fast.", "Set pause back in begin."],
        [
          "It never gets faster.",
          "0.98 is a little less than 1. With 1.02, it would get slower.",
        ],
      ],
    ),
    quiz(
      "What does maxf(0.05, 0.08) give?",
      "0.08",
      ["0.05", "0.13"],
      "The larger one of both.",
      1,
    ),
  ),
  task(
    [
      "Hedges",
      "Build a second garden out of letters.",
      "The same caterpillar, the same leaves, and everything is different. Two hedges are enough for a new adventure.",
      "“Garden 2”",
    ],
    guide(
      "Gardens",
      ["Script", "gardens.gd", "ALL"],
      BASICS,
      [
        [
          "In gardens.gd, write two gardens, with 13 rows of 24 letters each.",
          script("gardens.gd", "ALL"),
          code("4-s1", "gardens.gd", "const ALL", "######"),
        ],
        [
          "In main.gd, let is_free ask for hedges, and draw them.",
          script("main.gd", "is_free"),
          code("4-s1", "main.gd", "if Gardens.ALL", "return false"),
        ],
        ["Run the scene. Write 1 for garden at the beginning, and play.", RUN],
      ],
      "Build a garden that looks like the first letter of your name.",
      [
        [
          "An error about an index.",
          "Each row needs exactly 24 letters, and there have to be 13 rows.",
        ],
        [
          "She starts inside of a hedge.",
          "Leave the cells around column 6 and row 6 free.",
        ],
      ],
    ),
    quiz(
      "What do you change so that leaves do not lie in hedges?",
      "Nothing, because free_cell asks is_free",
      ["The picture of the leaf", "The number of leaves"],
      "This is why one question is better than two.",
      1,
    ),
  ),
  task(
    [
      "A strawberry",
      "Add a berry that is good and bad.",
      "There! A strawberry! Five points! But it is far away, and you will be longer, and it will be gone soon. Hm. Go!",
      "A red strawberry.",
    ],
    guide(
      "berry",
      ["Script", "main.gd", "berry"],
      SCOPE,
      [
        [
          "After one of five leaves, lay a berry, and count down 40 steps.",
          script("main.gd", "go"),
          code("4-s2", "main.gd", "if randf() < 0.2", "berry_left = 40"),
        ],
        [
          "Who eats it gets five points, and three more cells.",
          script("main.gd", "go"),
          code("4-s2", "main.gd", "if to == berry", "show_all()"),
        ],
        ["Run the scene, and catch a strawberry.", RUN],
      ],
      "Invent a mushroom that makes her slower for a while. Is it good, or bad?",
      [
        [
          "The berry never comes.",
          "0.2 is one of five leaves, on average. Write 1 to try it out.",
        ],
        [
          "It disappears much too soon.",
          "Count steps, and not pictures. Subtract in step.",
        ],
      ],
    ),
    quiz(
      "The pause is 0.1 seconds. For how long can a berry be seen?",
      "4 seconds",
      ["40 seconds", "1 second"],
      "40 steps of 0.1.",
      1,
    ),
  ),
  task(
    [
      "The butterfly",
      "Open a flower after eight leaves, and let her fly away.",
      "You had forgotten that she wanted to fly. And then there are wings, orange and large, and you are really a bit touched.",
      "“A butterfly!”",
    ],
    guide(
      "flower",
      ["Script", "main.gd", "flower"],
      BASICS,
      [
        [
          "Count leaves. With the eighth one, lay a flower.",
          script("main.gd", "go"),
          code("5-s1", "main.gd", "eaten += 1", "flower = free_cell()"),
        ],
        [
          "When she reaches it, show the butterfly. In begin, go to the next garden.",
          script("main.gd", "go"),
          code("5-s1", "main.gd", "if to == flower", "$Butterfly.show()"),
        ],
        ["Run the scene, and let her become a butterfly.", RUN],
      ],
      "May players go on eating after the flower has opened? What would be the reason?",
      [
        [
          "The next garden appears too early.",
          "Change the garden in begin, and not when the flower is reached.",
        ],
        [
          "The flower comes again with each leaf.",
          "Compare with == 8, and not with >= 8.",
        ],
      ],
      "The first mistake was ours. The new hedges lay on top of the old caterpillar.",
    ),
    quiz(
      "garden is 2, and there are three gardens. Which one comes next?",
      "The first one",
      ["A fourth one", "The same one again"],
      "(2 + 1) % 3 is 0.",
      1,
    ),
  ),
  task(
    [
      "Through the hole",
      "Connect two holes in the third garden.",
      "Her head is gone! And over there, it comes out of the ground again. Half of her is here, and the other half there.",
      "Two brown holes.",
    ],
    guide(
      "holes",
      ["Script", "main.gd", "holes"],
      CLASS + "string.html",
      [
        [
          "In gardens.gd, write a third garden with two letters o.",
          script("gardens.gd", "ALL"),
          code("5-s2", "gardens.gd", "..o......"),
        ],
        [
          "In go, change the goal when it is a hole: the other one, and one step further.",
          script("main.gd", "go"),
          code("5-s2", "main.gd", "if to in all", "worm.way"),
        ],
        ["Run the scene, and creep through.", RUN],
      ],
      "What happens with four holes? Write a rule that says which ones belong together.",
      [
        [
          "She dies when she comes out.",
          "The cell behind the other hole has to be free, in each direction.",
        ],
        [
          "An error in a garden without holes.",
          "holes gives an empty list there, and nothing is in an empty list.",
        ],
      ],
    ),
    quiz(
      "all has two holes, and she enters number 0. What is all[1 - 0]?",
      "The other hole",
      ["The same hole", "An error"],
      "1 - 0 is 1, and 1 - 1 is 0.",
      1,
    ),
  ),
  task(
    [
      "The violet one",
      "Add a rival who finds the shortest way.",
      "It was your leaf! You were almost there! The violet one chews, and looks at you. All right. Now it is serious.",
      "Another caterpillar.",
    ],
    guide(
      "way_to",
      ["Script", "brain.gd", "way_to"],
      "tutorials/navigation/navigation_introduction_2d.html",
      [
        [
          "In brain.gd, write way_to. It spreads from cell to cell, and remembers where it came from.",
          script("brain.gd", "way_to"),
          code("6-s1", "brain.gd", "static func way_to", "open.append(to)"),
        ],
        [
          "In main.gd, let the rival look for the leaf in each step, and make its own step.",
          script("main.gd", "step"),
          code("6-s1", "main.gd", "if rival:", "go(rival)"),
        ],
        ["Run the scene in the second garden, and be quicker.", RUN],
      ],
      "Let the rival make a mistake in one of ten steps. Is it more fun now?",
      [
        [
          "The rival runs to and fro at a hole.",
          "The search does not know where a hole leads. is_safe tells it to go around.",
        ],
        [
          "It stops, and does not move any more.",
          "There is no way, and its next cell is not free. So it waits.",
        ],
      ],
      "In our first version, a player controlled by this search ran around in circles at a hole for 1,500 steps.",
    ),
    quiz(
      "What does came remember for each cell?",
      "From which cell it was reached",
      ["How long the way is", "Who was there first"],
      "With it, you can go all the way back.",
      1,
    ),
  ),
  task(
    [
      "Snap!",
      "Let Rosa bite off the end of her rival.",
      "It lies across your way, long and proud. You do not turn away. Snap! And it is short again.",
      "+3 points.",
    ],
    guide(
      "resize",
      ["Script", "main.gd", "go"],
      ARRAY,
      [
        [
          "Look for the place in the body of the rival. Only the head, which is number 0, is hard.",
          script("main.gd", "go"),
          code("6-s2", "main.gd", "if worm == rosa and rival", "if i > 0"),
        ],
        [
          "Count the cells from there to the end, and cut them off.",
          script("main.gd", "go"),
          code("6-s2", "main.gd", "points += rival.body.size()", "resize(i)"),
        ],
        ["Run the scene, and bite.", RUN],
      ],
      "Should the rival be allowed to bite, too? Try it, and ask somebody else.",
      [
        [
          "I die when I bite.",
          "Cut first, and ask afterwards whether the cell is free.",
        ],
        [
          "I get points for nothing.",
          "find gives -1 when the cell is not in the list. Ask for this first.",
        ],
      ],
    ),
    quiz(
      "The rival has 9 cells, and she bites into number 6. How many points?",
      "3",
      ["6", "9"],
      "9 - 6.",
      1,
    ),
  ),
  task(
    [
      "With one finger",
      "Steer her with a swipe.",
      "You lie on the couch, with the phone in one hand. A little to the left, a little up. She follows your thumb.",
      "A white dot that moves.",
    ],
    guide(
      "swipe",
      ["Script", "main.gd", "_unhandled_input"],
      CLASS + "inputeventscreendrag.html",
      [
        [
          "When a finger comes, remember its place.",
          script("main.gd", "_unhandled_input"),
          code(
            "7-s1",
            "main.gd",
            "if event is InputEventScreenTouch",
            "finger = event.position",
          ),
        ],
        [
          "When it has moved by 30 pixels, turn her. The longer side decides.",
          script("main.gd", "_unhandled_input"),
          code(
            "7-s1",
            "main.gd",
            "elif event is InputEventScreenDrag",
            "signf(far.y)))",
          ),
        ],
        [
          "Run the scene on a phone. On a computer, switch on Emulate Touch From Mouse in the project settings.",
          "Project ▸ Project Settings ▸ Input Devices ▸ Pointing",
        ],
      ],
      "Write 10 and then 100 pixels instead of 30. Which one fits your thumb?",
      [
        [
          "She turns two times with one swipe.",
          "Set finger to the new place after each turn.",
        ],
        ["Small movements turn her by mistake.", "Ask for a longer way."],
      ],
    ),
    quiz(
      "far is (-40, 25). Where does she go?",
      "To the left",
      ["Down", "To the right"],
      "40 is more than 25, and the sign is minus.",
      1,
    ),
  ),
  task(
    [
      "The blue friend",
      "Let a second player join.",
      "“No, that was my leaf!” “There is no name on it!” You have known each other for years, and a small caterpillar is enough.",
      "Yellow and blue.",
    ],
    guide(
      "friend",
      ["Script", "main.gd", "friend"],
      BASICS,
      [
        [
          "With the key 2, make a second caterpillar, or take it away again. It listens to W, A, S and D.",
          script("main.gd", "_unhandled_key_input"),
          code("7-s2", "main.gd", "const FRIEND", "begin()"),
        ],
        [
          "In step, let both of them go. Whoever bumps into something has lost.",
          script("main.gd", "go"),
          code("7-s2", "main.gd", "if not is_free(to)", "return"),
        ],
        ["Run the scene, press 2, and look for a friend.", RUN],
      ],
      "Both reach the same cell in the same step. Who wins? Look into the code, and find a fairer rule.",
      [
        [
          "I can run through my friend.",
          "is_free has to look at all three bodies.",
        ],
        [
          "Both get the same points.",
          "points belongs to the game. Give each of them a number of their own if you want to compare.",
        ],
      ],
    ),
    quiz(
      "What is new in worm.gd for the second player?",
      "Nothing",
      ["Other keys", "A second body"],
      "Each one is a Worm of its own.",
      1,
    ),
  ),
  task(
    [
      "The computer plays",
      "Let the computer steer, and avoid traps.",
      "You press C, and lean back. She runs, she turns, she thinks. It is strange to watch somebody whom you have taught it yourself.",
      "Very, very quick.",
    ],
    guide(
      "think",
      ["Script", "main.gd", "think"],
      BASICS,
      [
        [
          "In brain.gd, write room. It counts how many cells can be reached from a place.",
          script("brain.gd", "room"),
          code("8-s1", "brain.gd", "static func room", "return seen.size()"),
        ],
        [
          "In main.gd, write think. It takes the way to the leaf if she fits into the room behind it. Otherwise, it goes where the most room is.",
          script("main.gd", "think"),
          code("8-s1", "main.gd", "func think", "rosa.way = best_way"),
        ],
        ["Run the scene, press C, and watch.", RUN],
      ],
      "Write down how far the computer gets in ten games. Then change one thing, and try again.",
      [
        [
          "It locks itself in, although it counts.",
          "It only looks one step ahead. This is often enough, and not always.",
        ],
        ["It is too quick to follow.", "Write 0.18 instead of 0.04."],
      ],
      "We let it play 36 games. In 32 of them, she became a butterfly.",
    ),
    quiz(
      "She has 30 cells. Behind a step to the leaf, there is room for 12. What does the computer do?",
      "It goes where more room is",
      ["It takes the leaf anyway", "It stops"],
      "30 do not fit into 12.",
      1,
    ),
  ),
  task(
    [
      "Once more, please",
      "Save your best game, and show it again.",
      "There you are again, step by step. Here you hesitated. And here, this was brilliant! You had not even noticed it.",
      "A game out of letters.",
    ],
    guide(
      "moves",
      ["Script", "main.gd", "moves"],
      CLASS + "randomnumbergenerator.html",
      [
        [
          "Give chance a beginning, a seed. With the same one, the same leaves come. Then write down one letter for each step.",
          script("main.gd", "begin"),
          code("8-s2", "main.gd", "start_seed = new_seed", 'moves = ""'),
        ],
        [
          "With B, begin with the seed of the best game, and take the directions out of its letters.",
          script("main.gd", "step"),
          code("8-s2", "main.gd", "if playing != ", "moves += LETTERS"),
        ],
        ["Run the scene. Play until the end, and press B.", RUN],
      ],
      "Send your letters to a friend. What else do they need to see your game?",
      [
        [
          "After a while, the replay goes another way.",
          "Everything has to come from the same chance, and count steps. randf would be another chance.",
        ],
        [
          "B does nothing.",
          "There is no best game yet. It needs at least one point.",
        ],
      ],
      "We have compared it: a game with 211 steps and 38 points had 211 steps and 38 points again.",
    ),
    quiz(
      "Why do we not save a film of the game?",
      "One letter for each step is enough",
      ["Films cannot be saved", "The film would be shorter"],
      "The rules make the rest again.",
      1,
    ),
  ),
];

export default lessonsOf("snake-game-in-godot", tasks);
