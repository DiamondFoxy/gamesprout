// Tutorials: Puzzle Game Design. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 28 December 2026 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import * as c from "./puzzle.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const key = (name) => "Game window ▸ key " + name;
const OUT = "Bottom panel ▸ Output";
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You can change a script and run a scene. Loops and arrays help, for example from GDScript for Beginners",
];
/** Lines of a finished script, from one text to another one, below the line `after`. */
const code = (task, name, first, last, after = "") => {
  const rows = c.projects[task].end[name].trimEnd().split("\n");
  const top = rows.findIndex((row) => row.includes(after));
  const a = rows.findIndex((row, n) => n >= top && row.includes(first));
  const b = last
    ? rows.findIndex((row, n) => n >= a && row.includes(last))
    : rows.length - 1;
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${name}: ${first} … ${last}`);
  return { code: ["gdscript", rows.slice(a, b + 1).join("\n")] };
};
const godot = (name, at, docs, steps, check, mistakes, notes) => ({
  ...{ name, at: [at], panel: at[0], docs: D + docs, steps, check, mistakes },
  ...(notes ? { notes } : {}),
});
const quiz = (question, right, wrong, why, place = 2) => [
  "choice",
  question,
  [right, ...wrong],
  0,
  why,
  place,
];
const task = ([title, goal, why, result], guide, q) => ({
  ...{ task: title, goal, why, result, engines: ["godot"], pre },
  godot: guide,
  q,
});
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";
const ARRAY = "classes/class_array.html";
const DICTIONARY = "classes/class_dictionary.html";

const tasks = [
  task(
    [
      "One rule: pushing",
      "Let the hero push a box, but only if there is room behind it.",
      "A good puzzle needs few rules. This one has fed games for more than forty years, because every push has a consequence.",
      "A box that moves when you walk into it, and that stops at walls.",
    ],
    godot(
      "push",
      ["Script", "rules.gd", "push"],
      "classes/class_vector2i.html",
      [
        [
          "Press F6, and walk into the box with the arrow keys.",
          key("Up"),
          { see: "The box is like a wall." },
        ],
        [
          "Open rules.gd, and write push. It looks at the cell behind the box.",
          script("rules.gd", "push"),
          code("1-s1", "rules.gd", "func push", "	return true"),
        ],
        [
          "In step, call push when a box stands in the way.",
          script("rules.gd", "step"),
          code("1-s1", "rules.gd", "if next in boxes and", "		return false"),
        ],
        [
          "Press F6, and push the box onto the green circle.",
          key("Up"),
          { see: "The box becomes green." },
        ],
        [
          "Push it against a wall.",
          key("Up"),
          { see: "Neither the box nor the hero moves." },
        ],
      ],
      "Try to pull the box back. It is not possible, and exactly that makes you think before you push.",
      [
        [
          "The hero walks into the box, and both are in one cell.",
          "step has to stop when push returns false.",
        ],
        [
          "Two boxes can be pushed at the same time.",
          "The question for target in boxes is missing.",
        ],
      ],
    ),
    quiz(
      "Why is a box that cannot be pulled more interesting?",
      "A wrong push has a consequence",
      ["It saves one key", "It is easier for players"],
      "If everything can be taken back in the level, nobody has to plan.",
      1,
    ),
  ),
  task(
    [
      "A clear goal",
      "Notice when all goals have a box, and lead on to the next level.",
      "Players need to know at every moment what they want to reach, and when they have done it.",
      "“Solved in 5 steps!”, and a new level with N.",
    ],
    godot(
      "is_solved",
      ["Script", "rules.gd", "is_solved"],
      BASICS,
      [
        [
          "Press F6, and push the box onto the goal.",
          key("Right"),
          { see: "Nothing tells you that you are finished." },
        ],
        [
          "In is_solved, look for a goal without a box. If there is none, the level is solved.",
          script("rules.gd", "is_solved"),
          code("1-s2", "rules.gd", "func is_solved", "	return true"),
        ],
        [
          "Press F6, and solve the level.",
          key("Right"),
          { see: "Solved in 4 steps! Press N." },
        ],
        [
          "Press N, and solve the next one.",
          key("N"),
          { see: "Level 2 of 3." },
        ],
      ],
      "Level 3 has two boxes. The message comes only after the second one.",
      [
        [
          "The level is solved after the first of two boxes.",
          "return true stands inside of the loop. It belongs after it.",
        ],
        [
          "A level without goals is solved at once.",
          "That is right for the function, but not for the level. Every map needs an o.",
        ],
      ],
    ),
    quiz(
      "How do you check that all goals are filled?",
      "Look for one that is empty",
      ["Count the steps", "Look only at the last box"],
      "One empty goal is enough for a no. If you find none, it is a yes.",
      2,
    ),
  ),
  task(
    [
      "Take a step back",
      "Remember every step, and undo it with Z.",
      "With undo, people dare to try things. Without it, they are afraid of every push, and stop.",
      "Z takes back one step after the other, up to the start.",
    ],
    godot(
      "Undo",
      ["Script", "rules.gd", "undo"],
      ARRAY + "#class-array-method-pop-back",
      [
        [
          "In rules.gd, make a list for everything that was.",
          script("rules.gd"),
          code("2-s1", "rules.gd", "var past", "var past"),
        ],
        [
          "In move, note where the hero and the boxes are, before the step. Keep it only if the step was possible.",
          script("rules.gd", "move"),
          code("2-s1", "rules.gd", "func move", "		steps += 1"),
        ],
        [
          "In undo, take the last note out, and put everything back.",
          script("rules.gd", "undo"),
          code("2-s1", "rules.gd", "func undo", "	steps -= 1"),
        ],
        [
          "In main.gd, call it for the key Z.",
          script("main.gd", "_unhandled_key_input"),
          code("2-s1", "main.gd", "KEY_Z", "refresh()"),
        ],
        [
          "Press F6, push the box into a corner, and hold Z.",
          key("Z"),
          { see: "The box comes out of the corner again." },
        ],
      ],
      "Walk against a wall three times, and press Z once. The last real step is taken back, and not the wall.",
      [
        [
          "The hero goes back, but the box does not.",
          "duplicate is missing. Without it, the note and the game share the same list.",
        ],
        [
          "Z does nothing after walking against a wall.",
          "The note was kept although nothing happened. Keep it only if step returned true.",
        ],
      ],
      "Undo has no price here, and that is on purpose. In a puzzle, thinking is the task, and not typing without mistakes.",
    ),
    quiz(
      "Why do you save boxes.duplicate(), and not boxes?",
      "Otherwise the note would change with the game",
      ["A copy needs less memory", "Arrays cannot be saved"],
      "Without a copy, both names mean the same list.",
      3,
    ),
  ),
  task(
    [
      "Say when it is over",
      "Color a box red when it can never be moved out of a corner.",
      "Nothing is worse than thinking for ten minutes about a level that cannot be solved any more.",
      "A red box that says: take a step back.",
    ],
    godot(
      "is_stuck",
      ["Script", "rules.gd", "is_stuck"],
      BASICS,
      [
        [
          "Press F6, and push the box into the corner at the bottom right.",
          key("Down"),
          { see: "The level is lost, but the game does not tell you." },
        ],
        [
          "In is_stuck, a box on a goal is fine.",
          script("rules.gd", "is_stuck"),
          code("2-s2", "rules.gd", "	if goals.has(box)", "		return false"),
        ],
        [
          "Look for a wall at the side, and for one above or below. Both together are a corner.",
          script("rules.gd", "is_stuck"),
          code("2-s2", "rules.gd", "	var side", "	return side and above"),
        ],
        [
          "Press F6, and push the box into the corner again.",
          key("Down"),
          { see: "It becomes red." },
        ],
        [
          "Press Z, and solve the level.",
          key("Z"),
          { see: "The box is brown again, and then green." },
        ],
      ],
      "Push a box along a wall. It stays brown, because it can still be moved to two sides.",
      [
        [
          "Boxes at every wall become red.",
          "You need and, and not or. One wall alone is no corner.",
        ],
        [
          "A box on its goal in a corner becomes red.",
          "The question for goals has to come first.",
        ],
      ],
      "There are other lost positions, such as two boxes beside each other at a wall. In lesson 7, a program finds all of them.",
    ),
    quiz(
      "A box has a wall on its left and one above. Why is it stuck?",
      "You would have to stand in a wall to push it away",
      ["Boxes near walls are heavier", "Walls hold boxes"],
      "To push it right, you stand on the left, and there is the wall.",
      1,
    ),
  ),
  task(
    [
      "Teach without words",
      "Replace one confusing room by three small levels.",
      "Nobody reads a long explanation. A level in which only one thing is possible explains itself.",
      "Three levels: push, walk around, and think about the corner.",
    ],
    godot(
      "Levels",
      ["Script", "levels.gd", "ALL"],
      BASICS + "#literals",
      [
        [
          "Press F6. This is supposed to be the first level of the game.",
          RUN,
          { see: "Three boxes and three goals. Where do you begin?" },
        ],
        [
          "Open levels.gd. Draw a first level that is only a corridor.",
          script("levels.gd", "ALL"),
          code("3-s1", "levels.gd", '"one": """', '""",'),
        ],
        [
          "In the second one, players have to walk around the box first.",
          script("levels.gd", "ALL"),
          code("3-s1", "levels.gd", '"around": """', '""",'),
        ],
        [
          "In the third one, a push to the wrong side is a mistake.",
          script("levels.gd", "ALL"),
          code("3-s1", "levels.gd", '"corner": """', '""",'),
        ],
        [
          "Write the order, press F6, and play all three.",
          script("levels.gd", "ORDER"),
          code("3-s1", "levels.gd", "const ORDER", "const ORDER"),
        ],
      ],
      "Let somebody play who does not know the game. Say nothing. Where does this person stop?",
      [
        [
          "The room looks torn.",
          "A row has too few letters. All rows of a level need the same length.",
        ],
        [
          "The first level is boring for you.",
          "It is not for you. It takes four seconds, and teaches the whole rule.",
        ],
      ],
    ),
    quiz(
      "What belongs into the very first level?",
      "Only the one thing that players should learn",
      ["Everything, so that nobody is bored", "A long text"],
      "If only one thing is possible, everybody does the right thing, and feels clever.",
      2,
    ),
  ),
  task(
    [
      "A new rule: plate and door",
      "Open a door while something lies on a plate.",
      "Suddenly, a box is not only something for a goal. It is also a stone that holds a door open.",
      "A door that closes when the hero leaves the plate, and stays open for a box.",
    ],
    godot(
      "is_open",
      ["Script", "rules.gd", "is_open"],
      DICTIONARY,
      [
        [
          "Press F6. Walk through the door without touching the plate.",
          key("Right"),
          { see: "It is always open, so the first box has no job." },
        ],
        [
          "In is_open, look for a plate on which nothing lies. The hero counts, too.",
          script("rules.gd", "is_open"),
          code("3-s2", "rules.gd", "func is_open", "	return true"),
        ],
        [
          "In is_closed, a door counts like a wall while it is not open.",
          script("rules.gd", "is_closed"),
          code("3-s2", "rules.gd", "	if doors.has(cell)", "		return true"),
        ],
        [
          "Press F6. Step on the plate, and leave it again.",
          key("Right"),
          { see: "The door opens and closes." },
        ],
        [
          "Push the box onto the plate, and walk through.",
          key("Right"),
          { see: "The door stays open." },
        ],
      ],
      "One rule more, and still no word of text. The door is beside the plate, so everybody sees what belongs together.",
      [
        [
          "The door never opens.",
          "is_open returns false in every round of the loop. Only a plate without anything may do that.",
        ],
        [
          "A level without plates has only open doors.",
          "That is right: no plate is empty. Give each level with a door at least one plate.",
        ],
      ],
    ),
    quiz(
      "What makes a new rule good?",
      "It gives old things a new meaning",
      ["It needs three new keys", "It replaces all old rules"],
      "The box is the same, but now you look at it with other eyes.",
      3,
    ),
  ),
  task(
    [
      "Combine two rules",
      "Put two levels before a hard one, so that players know both rules when they need them.",
      "A puzzle is hard when you do not know the rules, and beautiful when you do. The difference is what came before it.",
      "Door alone, then door and box together, and only then the hard level.",
    ],
    godot(
      "Order of learning",
      ["Script", "levels.gd", "ORDER"],
      BASICS + "#literals",
      [
        [
          "Press F6, and try it for a moment. This is the first level with a door.",
          RUN,
          { see: "28 steps, two boxes and a door at once. That is too much." },
        ],
        [
          "Draw a level that needs only the door.",
          script("levels.gd", "ALL"),
          code("4-s1", "levels.gd", '"door": """', '""",'),
        ],
        [
          "Draw a second one in which the box has to come from above.",
          script("levels.gd", "ALL"),
          code("4-s1", "levels.gd", '"loan": """', '""",'),
        ],
        [
          "Write the order: alone, combined, hard.",
          script("levels.gd", "ORDER"),
          code("4-s1", "levels.gd", "const ORDER", "const ORDER"),
        ],
        [
          "Press F6, and play the first two levels.",
          key("N"),
          { see: "Now you look at the hard one, and have an idea." },
        ],
      ],
      "Say for each level in one sentence what is new. If you need two sentences, make two levels.",
      [
        [
          "Players solve a level, but do not know why.",
          "It can be solved by accident. Close the other ways with walls.",
        ],
        [
          "The hard level is skipped by most people.",
          "The step before it is too big. Put one more level between them.",
        ],
      ],
    ),
    quiz(
      "A level needs rule A and rule B. What should come before it?",
      "A level for A, and one for B",
      ["A harder level", "A page of text about both"],
      "Then the new thing is only the combination.",
      1,
    ),
  ),
  task(
    [
      "A twist: ice",
      "Let boxes slide on ice until something stops them.",
      "A twist turns what players know upside down. After ten levels, it wakes everybody up again.",
      "A box that slides, and a level in which that costs you eight steps more.",
    ],
    godot(
      "Ice",
      ["Script", "rules.gd", "push"],
      BASICS + "#while",
      [
        [
          "Press F6. Push the box over the ice.",
          key("Right"),
          { see: "Until now, ice is only paint." },
        ],
        [
          "In push, let the box go on while it is on ice and the next cell is free.",
          script("rules.gd", "push"),
          code("4-s2", "rules.gd", "	while ice.has", "		target += side"),
        ],
        [
          "Press F6, and push it again.",
          key("Right"),
          { see: "One push is enough for four cells." },
        ],
        [
          "Press N, and solve the second level with ice.",
          key("N"),
          { see: "21 steps. Without ice, it would be 13." },
        ],
      ],
      "Put a wall into the ice. The box stops before it, and you have found a new kind of puzzle.",
      [
        [
          "The game hangs.",
          "The loop never ends. target has to change in each round, and a wall has to stop it.",
        ],
        [
          "The box slides through another box.",
          "The question for boxes is missing in the while line.",
        ],
      ],
    ),
    quiz(
      "When do you bring in a twist?",
      "When players know the old rules well",
      ["In the first level", "After the last level"],
      "Only somebody who knows the rule can be surprised by the exception.",
      2,
    ),
  ),
  task(
    [
      "A program that solves levels",
      "Try all ways at the same time, and find the shortest one.",
      "You will change your levels a hundred times. After each change, the program tells you in a moment whether they can still be solved.",
      "The key S plays the shortest solution, and tells how long it is.",
    ],
    godot(
      "Solver",
      ["Script", "solver.gd", "solve"],
      ARRAY,
      [
        [
          "Look at state in rules.gd. It is everything that can change: the hero and the boxes.",
          script("rules.gd", "state"),
        ],
        [
          "In solve, begin with the state of now. came remembers how each state was reached.",
          script("solver.gd", "solve"),
          code("5-s1", "solver.gd", "func solve", "	looked = 0"),
        ],
        [
          "Take one state after the other, and try all four sides. What is known already is not looked at again.",
          script("solver.gd", "solve"),
          code("5-s1", "solver.gd", "	while looked", "			queue.append"),
        ],
        [
          "If a state is solved, go back to the start, and collect the steps.",
          script("solver.gd", "solve"),
          code("5-s1", "solver.gd", "			if rules.is_solved", "	return found"),
        ],
        [
          "Press F6, and press S.",
          key("S"),
          {
            see: "12 steps, 184 places looked at. And the hero walks by itself.",
          },
        ],
      ],
      "Press N and S for the other levels. The second one has 1,266 places, although it is hardly bigger. It has two boxes.",
      [
        [
          "The program never ends.",
          "The question came.has(next) is missing, so it walks in circles.",
        ],
        [
          "It finds a way, but not the shortest one.",
          "You take the newest state, and not the oldest one. looked has to count upwards from 0.",
        ],
      ],
      "Two boxes that change their places are the same situation. That is why state sorts them. Without it, the program would have twice as much work.",
    ),
    quiz(
      "Why does the first solution that the program finds have the fewest steps?",
      "It looks at all short ways before any longer one",
      ["It tries the best way first", "It sorts all solutions at the end"],
      "First all states after one step, then all after two, and so on.",
      3,
    ),
  ),
  task(
    [
      "The way that you did not plan",
      "Find a shortcut in your level, and close it.",
      "Every designer builds holes without seeing them. Players find them on the first day, and miss the best idea of the level.",
      "A level that needs 28 steps again, and not 16.",
    ],
    godot(
      "Shortcut",
      ["Script", "levels.gd", "ALL"],
      BASICS + "#literals",
      [
        [
          "This level was planned with 28 steps. Press F6, and press S.",
          key("S"),
          { see: "16 steps." },
        ],
        [
          "Watch the way of the program. Where does it go through, although you did not want that?",
          "Game window",
          { see: "Through the middle, in the fourth row." },
        ],
        [
          "In levels.gd, close the hole with a wall.",
          script("levels.gd", "ALL"),
          { code: ["text", "#oD..#B.#"] },
        ],
        [
          "Press F6, and press S again.",
          key("S"),
          { see: "28 steps, 1087 places looked at." },
        ],
      ],
      "Write the planned number of steps beside each of your levels. If the program finds less, look at its way.",
      [
        [
          "After the change, the program finds 0 steps.",
          "The new wall closed the only way. Take it out, and look for another place.",
        ],
        [
          "The shortcut is more beautiful than your way.",
          "Then keep it, and make a level out of it. Many of the best ideas were mistakes first.",
        ],
      ],
    ),
    quiz(
      "You planned 28 steps, and the program needs 16. What does that mean?",
      "There is a way that you did not see",
      ["The program made a mistake", "The level cannot be solved"],
      "The program knows only the rules, and not your plan.",
      1,
    ),
  ),
  task(
    [
      "Measure how hard it is",
      "Let the program measure all levels, and print a table.",
      "You know your own solutions, so everything looks easy to you. Numbers do not know them.",
      "A table with the steps and the places of all ten levels.",
    ],
    godot(
      "measure",
      ["Script", "main.gd", "measure"],
      BASICS,
      [
        [
          "In main.gd, write measure. It goes through all levels, and reads each one into new rules.",
          script("main.gd", "measure"),
          code("6-s1", "main.gd", "func measure", "one.read"),
        ],
        [
          "Solve it, and print the name, the steps, and how many places the program looked at.",
          script("main.gd", "measure"),
          code("6-s1", "main.gd", "		var solver", "places", "func measure"),
        ],
        [
          "Call it for the key T.",
          script("main.gd", "_unhandled_key_input"),
          code("6-s1", "main.gd", "KEY_T", "measure()"),
        ],
        ["Press F6, and press T.", key("T")],
        [
          "Stop the game, and read the table.",
          OUT,
          { see: "one: 4 steps. both: 38 steps, 4991 places." },
        ],
      ],
      "Play three levels, and guess their order first. Compare it with the table.",
      [
        [
          "All levels have the same numbers.",
          "The rules are read only once. Rules.new() has to stand inside of the loop.",
        ],
        [
          "The level ice has fewer places than two, but feels harder.",
          "That is possible. Numbers are a start. Surprise and new rules make a level harder, too, and only people can tell that.",
        ],
      ],
    ),
    quiz(
      "What does a high number of places tell you?",
      "Players have many ways to go wrong",
      ["The level is very big", "The computer is slow"],
      "In a corridor, there is only one way. In a hall with two boxes, there are thousands.",
      2,
    ),
  ),
  task(
    [
      "A curve for the whole game",
      "Bring the levels into a good order.",
      "Too hard, and people leave. Too easy, and they fall asleep. A good order goes up, and has places to rest.",
      "Ten levels that rise from 4 to 38 steps, with an easy one at each new rule.",
    ],
    godot(
      "Difficulty curve of levels",
      ["Script", "levels.gd", "ORDER"],
      BASICS,
      [
        [
          "Press F6, and press T. Stop, and look at the order.",
          OUT,
          { see: "4, 38, 2, 28, 5 … The hardest level is number 2." },
        ],
        [
          "Begin with the rule of pushing: one, around, corner, two.",
          script("levels.gd", "ORDER"),
          code("6-s2", "levels.gd", '	"one", "around"', '	"one", "around"'),
        ],
        [
          "Then come the door and the ice. Each new rule begins with an easy level. Both hard ones stand at the end.",
          script("levels.gd", "ORDER"),
          code("6-s2", "levels.gd", '	"loan"', '	"loan"'),
        ],
        [
          "Press F6, and press T again.",
          OUT,
          { see: "4, 5, 12, 18, 10, 13, 2, 21, 28, 38." },
        ],
      ],
      "Draw the ten numbers as a line on paper. It goes up like stairs, with two steps down where a new rule begins.",
      [
        [
          "The game stops after changing the order.",
          "A name in ORDER is not in ALL. Look for a missing letter.",
        ],
        [
          "Everybody stops at the same level.",
          "Then its step is too high for people, whatever the numbers say. Put an easier level before it.",
        ],
      ],
    ),
    quiz(
      "Why does the level slide, with 2 steps, stand in the middle?",
      "It shows the new rule of ice",
      ["It was put there by mistake", "Short levels belong into the middle"],
      "A new rule begins easily. After that, the line goes up again.",
      3,
    ),
  ),
  task(
    [
      "A hint at the right moment",
      "Offer help after some time, and show which box comes next.",
      "People do not want the solution. They want to go on. The smallest help that does this is the best one.",
      "After ten seconds without a step, the game offers a hint, and marks a box.",
    ],
    godot(
      "Hint",
      ["Script", "main.gd", "hint"],
      "tutorials/scripting/idle_and_physics_processing.html",
      [
        [
          "In main.gd, count the seconds without a step. After WAIT, offer help, but do not show it yet.",
          script("main.gd", "_process"),
          code("7-s1", "main.gd", "func _process", "Press H for"),
        ],
        [
          "In hint, let the program solve the level from here. If there is no way any more, say so.",
          script("main.gd", "hint"),
          code("7-s1", "main.gd", "func hint", "	hints += 1"),
        ],
        [
          "Go along the solution until a box moves. The hero stands now where this box was.",
          script("main.gd", "hint"),
          code("7-s1", "main.gd", "	var here := rules.state()", "			break"),
        ],
        [
          "Then put everything back.",
          script("main.gd", "hint"),
          code(
            "7-s1",
            "main.gd",
            "	rules.load_state(here)",
            "	refresh()",
            "func hint",
          ),
        ],
        [
          "Press F6, make a step, and wait. Then press H.",
          key("H"),
          { see: "“Press H for a hint”, and then a red frame around the box." },
        ],
      ],
      "Push the box into a corner, and press H. The game tells you to press Z.",
      [
        [
          "The hero jumps when you ask for a hint.",
          "load_state is missing at the end. The program moved the real hero.",
        ],
        [
          "The offer comes while you are still walking.",
          "The seconds have to go back to 0 with each step. forget_hint does that.",
        ],
      ],
    ),
    quiz(
      "Somebody has been thinking for a while. What should the game do?",
      "Ask whether help is wanted",
      ["Show the whole solution", "Go on to the next level"],
      "Some people love to think. Never take the best moment away from them.",
      1,
    ),
  ),
  task(
    [
      "A second hint",
      "Show also the direction, but only if somebody asks again.",
      "Every person needs another amount of help. If it comes in small portions, everybody can stop at the right place.",
      "First the box, then an arrow, and the number of hints at the top.",
    ],
    godot(
      "Two hints",
      ["Script", "main.gd", "hint"],
      BASICS,
      [
        [
          "Press F6, and press H twice.",
          key("H"),
          { see: "The second hint says the same as the first one." },
        ],
        [
          "Before the search, note whether a box is marked already.",
          script("main.gd", "hint"),
          code("7-s2", "main.gd", "	var second", "	var second"),
        ],
        [
          "If it is, show the side to which it has to be pushed.",
          script("main.gd", "hint"),
          code("7-s2", "main.gd", "			if second", "				$Map.arrow"),
        ],
        [
          "Press F6, and press H twice.",
          key("H"),
          { see: "First a frame, and then an arrow." },
        ],
        [
          "Make the step, and look at the number of hints.",
          key("Up"),
          { see: "The arrow is gone, and at the top stands: Hints 2." },
        ],
      ],
      "Write down at which level your testers ask for hints. That is where your curve is too steep.",
      [
        [
          "The arrow comes at once.",
          "second is read after the box was marked. It has to stand before the loop.",
        ],
        [
          "Players feel punished for hints.",
          "Count them only for yourself, or show them without a red color. Asking is nothing bad.",
        ],
      ],
    ),
    quiz(
      "In which order do hints help best?",
      "First where to look, and then what to do",
      ["First the solution, then the reason", "All of them at the same time"],
      "Many people need only the first one, and find the rest themselves.",
      2,
    ),
  ),
  task(
    [
      "Stars for a good solution",
      "Compare the steps of the player with the shortest way, and save the best result.",
      "Solving it once is for everybody. Solving it well is for those who want more. So one level is enough for both.",
      "One to three stars, which are still there tomorrow.",
    ],
    godot(
      "Stars",
      ["Script", "main.gd", "save_stars"],
      "tutorials/io/saving_games.html",
      [
        [
          "In save_stars, compare the steps with least. The solver has worked it out at the start of the level.",
          script("main.gd", "save_stars"),
          code("8-s1", "main.gd", "func save_stars", "		stars = 2"),
        ],
        [
          "Read the old stars, and keep the better number.",
          script("main.gd", "save_stars"),
          code("8-s1", "main.gd", "	var all := {}", "maxi(stars"),
        ],
        [
          "Save them, and give the number back.",
          script("main.gd", "save_stars"),
          code("8-s1", "main.gd", "	FileAccess.open", "	return stars"),
        ],
        [
          "In refresh, show the stars when a level is solved.",
          script("main.gd", "refresh"),
          code(
            "8-s1",
            "main.gd",
            "	if rules.is_solved():",
            "stars",
            "func refresh",
          ),
        ],
        [
          "Press F6. Solve level 2 with a detour, and then in the shortest way.",
          key("R"),
          { see: "1 of 3 stars, and then 3 of 3." },
        ],
      ],
      "You never typed the best number of any level. If you change a level, it changes by itself.",
      [
        [
          "Everybody gets three stars.",
          "least is 0 or too high. It has to be worked out after the level was read.",
        ],
        ["A bad round deletes the good result.", "maxi is missing."],
      ],
    ),
    quiz(
      "What are stars for in a puzzle?",
      "A second goal for those who want one",
      ["A wall before the next level", "A punishment for slow people"],
      "Everybody may go on. Who likes it, comes back.",
      3,
    ),
  ),
  task(
    [
      "Let chance make levels",
      "Draw 200 rooms by chance, and keep the one with the longest solution.",
      "Most random rooms are boring or impossible. But your solver can judge them, and so a treasure comes out of a lot of rubbish.",
      "The key M makes a new level, and it always has a solution.",
    ],
    godot(
      "Maker",
      ["Script", "maker.gd", "best_of"],
      "tutorials/math/random_number_generation.html",
      [
        [
          "Press F6, and press M a few times.",
          key("M"),
          { see: "“Steps 0 of 0”. Most of these rooms cannot be solved." },
        ],
        [
          "In best_of, draw a room, read it, and let the solver judge it.",
          script("maker.gd", "best_of"),
          code("8-s2", "maker.gd", '	var best := ""', "		var way"),
        ],
        [
          "Keep it if its way is longer than the best one so far.",
          script("maker.gd", "best_of"),
          code("8-s2", "maker.gd", "		if way.size()", "	return best"),
        ],
        [
          "Press F6, and press M.",
          key("M"),
          { see: "A level with about 30 steps, after two seconds." },
        ],
        [
          "Press S, and watch the solution.",
          key("S"),
          { see: "A way that nobody has planned." },
        ],
      ],
      "Make ten levels, and choose the one that you like best. Write its map into levels.gd, and give it a name.",
      [
        [
          "The level is empty.",
          "None of the rooms had a solution. Take more tries, or fewer walls.",
        ],
        [
          "The levels are long, but not beautiful.",
          "Long is not the same as good. The program finds candidates, and you are the one with taste.",
        ],
      ],
    ),
    quiz(
      "What is the program good at, and what are you good at?",
      "It finds long solutions, and you find beautiful ones",
      ["It has better taste", "Both can do the same"],
      "Let it search, and choose yourself.",
      1,
    ),
  ),
];

export default Object.fromEntries(
  Array.from({ length: tasks.length / 2 }, (_, i) => [
    `puzzle-game-design-${i + 1}`,
    { ...tasks[i * 2], second: tasks[i * 2 + 1] },
  ]),
);
