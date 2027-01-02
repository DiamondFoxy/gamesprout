// Tutorials: Match Three in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";
import * as c from "./orchard.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and dictionaries, for example from GDScript for Beginners",
);
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";

const tasks = [
  task(
    [
      "A board full of fruit",
      "Put a fruit onto each of 49 cells, and remember what lies where.",
      "The board in your code is not the picture. It is a list of what lies where. If you keep these two apart, everything that follows gets simple.",
      "Seven rows of apples, pears and plums.",
    ],
    guide(
      "kinds",
      ["Script", "board.gd", "add"],
      CLASS + "dictionary.html",
      [
        [
          "Select Board, and attach a script. kinds holds the names, and pictures the sprites.",
          tree("Main", "Board"),
          code("1-s1", "board.gd", "const SIZE", "var pictures"),
        ],
        [
          "Write place_of and add. One works out the middle of a cell, and the other one puts a fruit there.",
          script("board.gd", "add"),
          code("1-s1", "board.gd", "func place_of", "return picture"),
        ],
        ["Fill all cells in _ready, and run the scene.", RUN],
      ],
      "Write 5 for SIZE, and 80 for CELL. What else would have to change?",
      [
        [
          "All fruit lies in the upper left corner.",
          "Multiply the cell with CELL. A cell is a number from 0 to 6, and not a place in pixels.",
        ],
        [
          "The fruit lies between two cells.",
          "Add half a cell, so that you get the middle.",
        ],
      ],
    ),
    quiz(
      "A cell is 58 pixels wide. Where is the middle of the third column, counted from the left edge of the board?",
      "At 145 pixels",
      ["At 174 pixels", "At 116 pixels"],
      "The third column has the number 2. 2.5 times 58 is 145.",
      1,
    ),
  ),
  task(
    [
      "No presents at the start",
      "Fill the board without three of a kind in a row.",
      "If rows disappear before the player has done anything, it feels like a mistake. The first row belongs to the player.",
      "A calm board.",
    ],
    guide(
      "makes_row",
      ["Script", "board.gd", "makes_row"],
      BASICS,
      [
        [
          "Write makes_row. Are the two to the left the same, or the two above?",
          script("board.gd", "makes_row"),
          code("1-s2", "board.gd", "func makes_row", "return false"),
        ],
        [
          "In fill, throw the dice again as long as it makes a row.",
          script("board.gd", "fill"),
          code("1-s2", "board.gd", "while makes_row", "pick_random"),
        ],
        ["Run the scene some times.", RUN],
      ],
      "Why is it enough to look to the left and up? Draw the order in which the cells are filled.",
      [
        [
          "The game hangs at the start.",
          "With only two kinds, sometimes nothing fits. Use three at least.",
        ],
        [
          "There are still rows.",
          "Ask before you add the fruit, and not afterwards.",
        ],
      ],
    ),
    quiz(
      "What does kinds.get(cell) give for a cell outside of the board?",
      "null, and this is never the same as a fruit",
      ["An error", "The fruit on the other side"],
      "So the edge needs no question of its own.",
      2,
    ),
  ),
  task(
    [
      "Which cell was it?",
      "Turn a click into a cell, and show what is chosen.",
      "Pixels are for the screen, and cells are for the game. This small step between them is in every board game.",
      "A large pear.",
    ],
    guide(
      "to_local",
      ["Script", "board.gd", "_unhandled_input"],
      "tutorials/2d/2d_transforms.html",
      [
        [
          "Take the place inside of the board, divide it by CELL, and cut off the rest.",
          script("board.gd", "_unhandled_input"),
          code(
            "2-s1",
            "board.gd",
            "var cell := Vector2i((to_local",
            "choose(cell)",
          ),
        ],
        [
          "Make the chosen fruit larger, and the old one small again.",
          script("board.gd", "mark"),
          code("2-s1", "board.gd", "func mark", "0.95"),
        ],
        ["Run the scene, and click around.", RUN],
      ],
      "Move Board to another place in the scene. Does clicking still work? Why?",
      [
        [
          "The wrong fruit is chosen.",
          "floor cuts off the rest. round would take the neighbor in half of all cases.",
        ],
        [
          "An error when I click beside the board.",
          "Ask kinds.has(cell) first.",
        ],
      ],
    ),
    quiz(
      "The place in the board is (130, 20), and CELL is 58. Which cell is it?",
      "Column 2, row 0",
      ["Column 3, row 1", "Column 2, row 1"],
      "130 by 58 is 2.24, and 20 by 58 is 0.34.",
      1,
    ),
  ),
  task(
    [
      "Change places",
      "Swap two neighbors, in the lists and on the screen.",
      "This is the only thing that players do in this game. So it has to be quick, soft, and always right.",
      "Two pieces that slide past each other.",
    ],
    guide(
      "swap",
      ["Script", "board.gd", "swap"],
      CLASS + "tween.html",
      [
        [
          "When the second cell lies beside the first one, swap them.",
          script("board.gd", "choose"),
          code(
            "2-s2",
            "board.gd",
            "if chosen != null and cell - chosen",
            "return",
          ),
        ],
        [
          "Change kinds, pictures and the places on the screen. set_parallel moves both at the same time.",
          script("board.gd", "swap"),
          code("2-s2", "board.gd", "func swap", "await move.finished"),
        ],
        ["Run the scene, and swap some.", RUN],
      ],
      "Let players drag a fruit, too. Which event tells that the mouse was let go?",
      [
        [
          "After some fast clicks, fruit lies on fruit.",
          "busy is missing. Nobody may click while something moves.",
        ],
        [
          "I can swap with cells far away.",
          "The difference of both cells has to be in SIDES.",
        ],
      ],
    ),
    quiz(
      "Why does swapping need a third variable, such as kind?",
      "Otherwise, the first value is lost when the second one is written",
      ["So that the move is faster", "Because a dictionary has three parts"],
      "It is like two cups: you need a third one to change what is in them.",
      1,
    ),
  ),
  task(
    [
      "Three of a kind",
      "Find all cells that belong to a row.",
      "The computer does not see a row. It compares, cell by cell. When you have written this once, you understand how it looks at every board.",
      "Three bright apples.",
    ],
    guide(
      "find_rows",
      ["Script", "board.gd", "find_rows"],
      CLASS + "dictionary.html",
      [
        [
          "For each cell, compare the next two to the right, and the next two below.",
          script("board.gd", "find_rows"),
          code("3-s1", "board.gd", "func find_rows", "return found.keys"),
        ],
        [
          "Show them after a swap. This is only for now.",
          script("board.gd", "try_swap"),
          code("3-s1", "board.gd", "# Show them", "modulate"),
        ],
        ["Run the scene, and make a row.", RUN],
      ],
      "Lay five in a row in your head. How often is each cell found, and why does it not matter?",
      [
        [
          "Rows of four are found only in part.",
          "Each cell starts a question of its own. So the first three and the last three are found, and together these are four.",
        ],
        [
          "Everything shines.",
          "null is the same as null. Go only through cells that have a fruit.",
        ],
      ],
    ),
    quiz(
      "Why is found a dictionary, and not a list?",
      "A cell can belong to two rows, and should be there once",
      ["A list cannot hold cells", "So that the rows are sorted"],
      "In an L or a T, one cell belongs to both lines.",
      3,
    ),
  ),
  task(
    [
      "No, this does not fit",
      "Take a swap back when it makes no row.",
      "A rule gives each move a meaning. Without it, you could push everything to where you want it, and there would be nothing to think about.",
      "There, and back again.",
    ],
    guide(
      "is_empty",
      ["Script", "board.gd", "try_swap"],
      BASICS,
      [
        [
          "After the swap, look for rows. If there are none, swap once more.",
          script("board.gd", "try_swap"),
          code("3-s2", "board.gd", "if find_rows().is_empty", "return"),
        ],
        [
          "swap does not care who calls it. So the way back costs one line.",
          script("board.gd", "swap"),
        ],
        ["Run the scene. Try a wrong swap, and then a right one.", RUN],
      ],
      "Should a wrong swap cost something? Play both ways for five minutes.",
      [
        [
          "After a wrong swap, nothing works any more.",
          "busy is still true. Set it back before return.",
        ],
        [
          "The fruit jumps back.",
          "Use await, so that the first move is over before the second one begins.",
        ],
      ],
    ),
    quiz(
      "What does the player learn from seeing the fruit go there and back?",
      "The click was understood, but the swap does not fit",
      ["The game has a mistake", "They have to click harder"],
      "An answer is better than silence, also when it is a no.",
      1,
    ),
  ),
  task(
    [
      "Gone",
      "Let rows shrink, and take them off the board.",
      "Tidying up feels good. This small moment, a hundred times in a game, is why people come back.",
      "Three holes.",
    ],
    guide(
      "clear",
      ["Script", "board.gd", "clear"],
      CLASS + "tween.html",
      [
        [
          "Shrink all pictures together, and wait for the end.",
          script("board.gd", "clear"),
          code("4-s1", "board.gd", "func clear", "await away.finished"),
        ],
        [
          "Then remove the sprites, and take the cells out of both lists.",
          script("board.gd", "clear"),
          code("4-s1", "board.gd", "pictures[cell].queue_free", "kinds.erase"),
        ],
        ["Run the scene, and make a row.", RUN],
      ],
      "Let the fruit fly to the hedgehog, and not only shrink. What has to change?",
      [
        [
          "Error: Tween without commands.",
          "With no cells, the tween is empty. Wait only when there is something to do.",
        ],
        [
          "Error: previously freed instance.",
          "pictures still holds a sprite that was removed.",
        ],
      ],
    ),
    quiz(
      "Three cells were cleared. How many are left in kinds?",
      "46",
      ["49", "43"],
      "49 minus 3. The holes are simply not there.",
      2,
    ),
  ),
  task(
    [
      "Gravity",
      "Let fruit fall into the holes, and fill up from above.",
      "Nobody thinks about physics here. It is enough that each column closes its holes from below, and the eye believes the rest.",
      "A board that is always full.",
    ],
    guide(
      "drop",
      ["Script", "board.gd", "drop"],
      BASICS,
      [
        [
          "Go through a column from below. hole is the lowest empty cell, and each fruit moves into it.",
          script("board.gd", "drop"),
          code("4-s2", "board.gd", "var hole", "hole -= 1"),
        ],
        [
          "What is left empty at the top gets new fruit. They start above the board.",
          script("board.gd", "drop"),
          code("4-s2", "board.gd", "# New ones", "position.y -="),
        ],
        ["Run the scene.", RUN],
      ],
      "Play a column by hand with coins on a table. At which moment does hole go up?",
      [
        [
          "Fruit falls through other fruit.",
          "Begin at the bottom. From the top, the lower ones are still in the way.",
        ],
        [
          "New fruit is seen over the roof of the market.",
          "Let it begin higher, or cover it. Board can also clip its children.",
        ],
      ],
    ),
    quiz(
      "A column has holes in the rows 3 and 5, counted from above, and 6 is the lowest row. Where does the fruit of row 4 end?",
      "In row 5",
      ["In row 3", "In row 6"],
      "Row 6 is full, so 5 is the lowest hole.",
      1,
    ),
  ),
  task(
    [
      "One thing leads to another",
      "Look for new rows after the fall, again and again.",
      "You have planned one row, and then three more come by themselves. This is the moment in which everybody smiles.",
      "Apples, and then pears.",
    ],
    guide(
      "settle",
      ["Script", "board.gd", "settle"],
      BASICS,
      [
        [
          "Write settle. As long as there are rows, clear them, let everything fall, and look again.",
          script("board.gd", "settle"),
          code("5-s1", "board.gd", "func settle", "rows = find_rows()"),
        ],
        [
          "Call it after a swap that fits.",
          script("board.gd", "try_swap"),
          code("5-s1", "board.gd", "await settle()"),
        ],
        ["Run the scene, and watch for chains.", RUN],
      ],
      "Could this go on for ever? Think about how likely it is that new fruit makes a row.",
      [
        [
          "Only the first round is cleared.",
          "Look for rows again at the end of the loop, and not only before it.",
        ],
        ["Everything happens at the same time.", "Each step needs await."],
      ],
    ),
    quiz(
      "Who has made the second row of a chain?",
      "Often chance, but the player feels clever",
      ["The function swap", "Always the player, with a plan"],
      "Good games are generous with such feelings.",
      1,
    ),
  ),
  task(
    [
      "Points",
      "Tell Main what has gone, and count points.",
      "The board knows fruit, and Main knows the market. If each of them only knows its own part, you can change one without breaking the other.",
      "90, x2",
    ],
    guide(
      "cleared",
      ["Script", "board.gd", "report"],
      "getting_started/step_by_step/signals.html",
      [
        [
          "In board.gd, count each kind, and send a signal for it.",
          script("board.gd", "report"),
          code("5-s2", "board.gd", "func report", "cleared.emit"),
        ],
        [
          "Attach a script to Main. Later rounds of a chain count more.",
          script("main.gd", "count"),
          code("5-s2", "main.gd", "func count", "Score.text"),
        ],
        ["Run the scene, and collect points.", RUN],
      ],
      "Write another rule: only rows of four give points. Did you have to change the board?",
      [
        [
          "The points come too late.",
          "Send the signal before the fruit is cleared.",
        ],
        [
          "A cell counts twice.",
          "find_rows gives each cell once. Count cells, and not rows.",
        ],
      ],
    ),
    quiz(
      "Three apples in the first round, and three pears in the second. How many points, with 10 * number * chain?",
      "90",
      ["60", "120"],
      "30 for the apples, and 60 for the pears.",
      1,
    ),
  ),
  task(
    [
      "A star for four",
      "Leave a star when four lie in one line.",
      "Now there are two kinds of moves: quick ones, and clever ones. Who waits for the fourth fruit gets something much better.",
      "A star in the middle of the board.",
    ],
    guide(
      "star_place",
      ["Script", "board.gd", "star_place"],
      CLASS + "array.html",
      [
        [
          "Look for four in one line. all asks for each of them.",
          script("board.gd", "star_place"),
          code("6-s1", "board.gd", "func star_place", "return null"),
        ],
        [
          "When a star is swapped, take all fruit of the other kind.",
          script("board.gd", "use_star"),
          code("6-s1", "board.gd", "func use_star", "cells.append"),
        ],
        ["Run the scene, make a star, and use it.", RUN],
      ],
      "Invent a prize for five in a line, or for an L. How would players find out about it?",
      [
        [
          "The star disappears with the row.",
          "Clear the row first, and then put the star there.",
        ],
        [
          "An error when two stars are swapped.",
          "Each cell may be in the list only once. Ask before you add it.",
        ],
      ],
      "We had this mistake with two stars ourselves. It happened after more than a hundred moves, when a program played for us.",
    ),
    quiz(
      "Why does find_rows leave out stars?",
      "Three stars in a row are not three of a kind",
      ["Stars are not on the board", "So that the search is faster"],
      "A star has its own rule, and works only when it is swapped.",
      1,
    ),
  ),
  task(
    [
      "The large moment",
      "Let the star work with a wave.",
      "The strongest thing in your game should also look like it. One after the other is more than all at once.",
      "Ten oranges that swell up.",
    ],
    guide(
      "create_timer",
      ["Script", "board.gd", "use_star"],
      CLASS + "scenetree.html",
      [
        [
          "For each cell, let the fruit grow, and wait for a very short time.",
          script("board.gd", "use_star"),
          code("6-s2", "board.gd", "picture.z_index", "create_timer"),
        ],
        [
          "z_index lifts it above its neighbors.",
          script("board.gd", "use_star"),
          code("6-s2", "board.gd", "picture.z_index"),
        ],
        ["Run the scene, and use a star.", RUN],
      ],
      "Write 0.15 instead of 0.04. From which number on does it get boring?",
      [
        [
          "The board can be clicked during the wave.",
          "busy has to stay true until everything is over.",
        ],
        [
          "All of them grow together.",
          "await belongs into the loop, and not behind it.",
        ],
      ],
    ),
    quiz(
      "Twelve pieces, with 0.04 seconds between them. How long is the wave?",
      "About half a second",
      ["About five seconds", "0.04 seconds"],
      "12 times 0.04 is 0.48.",
      2,
    ),
  ),
  task(
    [
      "Nothing fits any more",
      "Notice when there is no swap left, and lay a new board.",
      "This happens seldom, and then somebody looks for a solution that does not exist. A good game never lets you down like this.",
      "A fresh board at the right time.",
    ],
    guide(
      "best_move",
      ["Script", "board.gd", "best_move"],
      BASICS,
      [
        [
          "Try each swap in kinds only, count the rows, and take it back.",
          script("board.gd", "best_move"),
          code("7-s1", "board.gd", "func best_move", "return best"),
        ],
        [
          "If nothing was found, fill the board anew.",
          script("board.gd", "settle"),
          code("7-s1", "board.gd", "if best_move().is_empty():", "fill()"),
        ],
        ["Run the scene, and play for a while.", RUN],
      ],
      "How many swaps are there on a board of seven by seven? Count the neighbors to the right and below.",
      [
        [
          "The board changes while I look at it.",
          "exchange has to be called two times, also when a row was found.",
        ],
        [
          "The new board has no swap either.",
          "fill asks again at its end, and calls itself.",
        ],
      ],
    ),
    quiz(
      "Why does best_move change only kinds, and no pictures?",
      "It only thinks, and nobody should see it",
      ["Pictures cannot be swapped", "So that the player learns something"],
      "This is the advantage of keeping list and picture apart.",
      2,
    ),
  ),
  task(
    [
      "A small push",
      "Shake a good swap when nobody has clicked for six seconds.",
      "Some people see every row at once, and others look for a long time. A quiet hint helps them, and does not bother the rest.",
      "Two pieces that tremble.",
    ],
    guide(
      "idle",
      ["Script", "board.gd", "_process"],
      CLASS + "tween.html",
      [
        [
          "Count the seconds without a click. After six, shake both cells of best_move.",
          script("board.gd", "_process"),
          code("7-s2", "board.gd", "func _process", "best_move()"),
        ],
        [
          "A click sets idle back to 0.",
          script("board.gd", "_unhandled_input"),
          code("7-s2", "board.gd", "idle = 0.0"),
        ],
        ["Run the scene, and wait.", RUN],
      ],
      "Let the hint show not the best swap, but any that fits. Is this fairer?",
      [
        [
          "The fruit stays crooked.",
          "The last step of the tween has to bring rotation back to 0.",
        ],
        ["It shakes while fruit is falling.", "Ask not busy."],
      ],
    ),
    quiz(
      "Why does idle go back to 3, and not to 0, after a hint?",
      "So the next hint comes after three more seconds",
      ["So that the hint comes only once", "Because 0 is not allowed"],
      "Who is stuck needs the second hint earlier.",
      2,
    ),
  ),
  task(
    [
      "Somebody is waiting",
      "Add an order, and a number of moves.",
      "Without a goal, each row is as good as any other. With an order, you suddenly see only apples.",
      "All done!",
    ],
    guide(
      "order",
      ["Script", "main.gd", "order"],
      CLASS + "dictionary.html",
      [
        [
          "In board.gd, send moved after a swap that counts.",
          script("board.gd", "try_swap"),
          code("8-s1", "board.gd", "moved.emit()"),
        ],
        [
          "In main.gd, take cleared fruit off the order, and see whether it is done.",
          script("main.gd", "_process"),
          code("8-s1", "main.gd", "func _process", "No moves left"),
        ],
        ["Run the scene, and do the order.", RUN],
      ],
      "Play with 8 moves, and then with 30. What do you feel in the last three moves?",
      [
        [
          "The game ends while fruit is still falling.",
          "Wait until the board is no longer busy. The last chain may still do it.",
        ],
        [
          "A wrong swap costs a move.",
          "Send moved only after the swap was accepted.",
        ],
      ],
    ),
    quiz(
      "The last move is used, and a chain is still running. When may the game say: no moves left?",
      "When the board is quiet",
      ["At once, because moves is 0", "After ten seconds"],
      "Winning with the last falling apple is the best way to win.",
      1,
    ),
  ),
  task(
    [
      "Three days at the market",
      "Write days as data, and let a program test them.",
      "How hard is a level? You cannot feel it any more after a week. But you can count it: let a program play, and look at how often it wins.",
      "The market is sold out!",
    ],
    guide(
      "DAYS",
      ["Script", "main.gd", "DAYS"],
      CLASS + "dictionary.html",
      [
        [
          "In main.gd, write one line for each day: kinds, moves and order.",
          script("main.gd", "DAYS"),
          code("8-s2", "main.gd", "const DAYS", "]"),
        ],
        [
          "In board.gd, use only so many kinds. Enter goes on, or lets you try again.",
          script("board.gd", "fill"),
          code("8-s2", "board.gd", "var colors"),
        ],
        ["Run the scene, and play all three days.", RUN],
      ],
      "Add a fourth day, and let three people try it. How many of them should do it at the first time?",
      [
        [
          "With four kinds, chains never end.",
          "This is why the first day is so easy. With three, it would be too much.",
        ],
        [
          "After Enter, the old order is done already.",
          "Use duplicate. Otherwise, you change the line in DAYS itself.",
        ],
      ],
      "A program played each day twelve times. With our first orders, it won almost always, also with random swaps. So we raised them. Afterwards, a player who only looks at the order, and forgets the stars, won the first day each time, and the others about every second time.",
    ),
    quiz(
      "You want a harder day without a new rule. What is the gentlest way?",
      "One more kind of fruit",
      ["Hide a part of the board", "Count wrong swaps twice"],
      "With more kinds, fewer swaps fit.",
      1,
    ),
  ),
];

export default lessonsOf("match-three-in-godot", tasks);
