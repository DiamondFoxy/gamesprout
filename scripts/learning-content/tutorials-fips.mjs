// Tutorials: Stealth Game in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./fips.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and dictionaries, for example from GDScript for Beginners",
);
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";
const MATH = "tutorials/math/vector_math.html";

const tasks = [
  task(
    [
      "A museum at night",
      "Build the museum from a plan, and let Fips walk and sneak.",
      "Two speeds are the heart of this game. One of them is fast, and the other one is safe, and you will change between them all the time.",
      "A raccoon between dark walls.",
    ],
    guide(
      "SNEAK",
      ["Script", "fips.gd", "_physics_process"],
      "tutorials/physics/using_character_body_2d.html",
      [
        [
          "Select Museum, and attach a script. Each letter becomes a wall, a thing or a place.",
          tree("Main", "Museum"),
          code("1-s1", "museum.gd", "func build", "things.out"),
        ],
        [
          "Attach scripts to Fips and Main. Shift makes him slow and small.",
          script("fips.gd", "_physics_process"),
          code("1-s1", "fips.gd", "var sneaking", "move_and_slide"),
        ],
        ["Run the scene. Walk, and then sneak.", RUN],
      ],
      "Write 150 for SNEAK. What would players do all the time now?",
      [
        [
          "Fips gets stuck at each corner.",
          "His shape is a circle with a radius of 17. In a corridor of 60, there is enough room.",
        ],
        ["An error at things.start.", "There has to be one @ in the plan."],
      ],
    ),
    quiz(
      "Why must sneaking be clearly slower than walking?",
      "Otherwise, nobody would ever walk",
      ["Otherwise, Fips could not turn", "So that the night takes longer"],
      "A choice needs a price on both sides.",
      1,
    ),
  ),
  task(
    [
      "In, and out again",
      "Take the teapot, and bring it to the way out.",
      "The way back is another game. You know the rooms now, and they know that something is missing.",
      "“The teapot! Now out of here.”",
    ],
    guide(
      "has_teapot",
      ["Script", "main.gd", "_process"],
      "tutorials/scripting/pausing_games.html",
      [
        [
          "When Fips is near the teapot, take it. With it, the green square is the end.",
          script("main.gd", "_process"),
          code("1-s2", "main.gd", "var things", "show_end("),
        ],
        [
          "Look at Main in the inspector. Its process mode is Always, and the others are Pausable. So it still hears Enter.",
          "Inspector ▸ Node ▸ Process ▸ Mode",
        ],
        ["Run the scene, and steal the teapot.", RUN],
      ],
      "Let the second way be different from the first one. What could close behind Fips?",
      [
        [
          "I win without the teapot.",
          "Ask for both: has_teapot, and the distance to the way out.",
        ],
        [
          "Enter does nothing at the end.",
          "The whole tree is paused. Somebody has to stay awake.",
        ],
      ],
    ),
    quiz(
      "Why is the way out at the beginning, and not behind the teapot?",
      "Players have to cross the museum two times, with other feelings",
      ["Museums have only one door", "So that the plan is smaller"],
      "On the way in, you explore. On the way out, you hurry.",
      1,
    ),
  ),
  task(
    [
      "The guards' round",
      "Let guards walk from cell to cell, and turn their eyes.",
      "You sit behind a corner, and count: now it turns, now it goes, now! This waiting is half of the game.",
      "Two caps in the dark.",
    ],
    guide(
      "rotate_toward",
      ["Script", "guard.gd", "walk_to"],
      "classes/class_@globalscope.html",
      [
        [
          "In main.gd, make a guard for each list of cells in the plan.",
          script("main.gd", "add_guards"),
          code("2-s1", "main.gd", "func add_guards", "add_child(guard)"),
        ],
        [
          "In guard.gd, go to the next cell. look turns there slowly.",
          script("guard.gd", "walk_to"),
          code("2-s1", "guard.gd", "func walk_to", "return"),
        ],
        ["Run the scene, and watch their way.", RUN],
      ],
      "Draw both ways on paper, with a second at each corner. When are both guards far away from the key?",
      [
        [
          "A guard walks through walls.",
          "Each part of its way has to be a straight corridor.",
        ],
        [
          "It spins around at the end.",
          "Change look only while it walks. At the goal, the direction means nothing.",
        ],
      ],
    ),
    quiz(
      "A way has four cells, and next is 3. What is (next + 1) % 4?",
      "0",
      ["4", "1"],
      "So the round begins again.",
      1,
    ),
  ),
  task(
    [
      "Near, and in front",
      "Find out whether a guard sees Fips, and draw its cone.",
      "The cone is a promise: here you are seen, and there you are not. If it is right to the pixel, you can dare to pass a hand's breadth beside it.",
      "A yellow cone.",
    ],
    guide(
      "sees",
      ["Script", "guard.gd", "sees"],
      MATH,
      [
        [
          "Ask for the distance, and for the angle between the eyes and Fips.",
          script("guard.gd", "sees"),
          code("2-s2", "guard.gd", "func sees", "return true"),
        ],
        [
          "Draw a shape with the same two numbers.",
          script("guard.gd", "_draw"),
          code("2-s2", "guard.gd", "func _draw", "draw_colored_polygon"),
        ],
        ["Run the scene. Stand in front of a guard, and behind it.", RUN],
      ],
      "Make the cone twice as wide, and half as long. Is the museum easier now?",
      [
        [
          "It sees me only on one side.",
          "absf turns -0.3 into 0.3. Both sides count.",
        ],
        [
          "At the left, it goes wrong.",
          "Angles jump there from PI to -PI. angle_difference knows this.",
        ],
      ],
    ),
    quiz(
      "WIDE is 0.55. How wide is the whole cone, in radians?",
      "1.1",
      ["0.55", "0.275"],
      "0.55 to the left, and 0.55 to the right.",
      2,
    ),
  ),
  task(
    [
      "Behind the corner",
      "Let walls stop the eyes.",
      "Now the museum itself becomes your friend. Each corner is a place to breathe, and the cone shows you how safe it is.",
      "A cone that bends around a wall.",
    ],
    guide(
      "ray",
      ["Script", "guard.gd", "ray"],
      "tutorials/physics/ray-casting.html",
      [
        [
          "Write ray. It walks in steps of six pixels, until there is a wall.",
          script("guard.gd", "ray"),
          code("3-s1", "guard.gd", "func ray", "return length"),
        ],
        [
          "Use it in sees, and for each of the 21 lines of the cone.",
          script("guard.gd", "_draw"),
          code("3-s1", "guard.gd", "points.append"),
        ],
        ["Run the scene, and hide behind a wall.", RUN],
      ],
      "Write 60 for the step, and then 1. What happens to the corners, and what to the speed?",
      [
        [
          "The cone has steps at the walls.",
          "21 lines are few. With 41, it is smoother.",
        ],
        [
          "An error at the edge of the museum.",
          "The plan needs walls all around, so that no ray leaves it.",
        ],
      ],
    ),
    quiz(
      "Fips is 120 pixels away, and ray gives 90. Is he seen?",
      "No, because there is a wall before him",
      ["Yes, because 120 is less than 210", "Yes, but only a little"],
      "The eyes get only 90 pixels far in this direction.",
      1,
    ),
  ),
  task(
    [
      "Was there something?",
      "Let doubt grow while Fips is seen.",
      "A moment in the light is allowed. This makes you brave, and the ring above its head makes you nervous. Both together are wonderful.",
      "A red ring that fills.",
    ],
    guide(
      "doubt",
      ["Script", "guard.gd", "doubt"],
      "classes/class_@globalscope.html",
      [
        [
          "Let doubt grow faster when Fips is near, and shrink when he is gone.",
          script("guard.gd", "_process"),
          code("3-s2", "guard.gd", "# Near is quickly", "clampf(doubt"),
        ],
        [
          "At 1, send caught. In main.gd, this is the end for now.",
          script("main.gd", "lose"),
          code("3-s2", "main.gd", "func lose", "show_end"),
        ],
        ["Run the scene. Cross a cone quickly, and then stay in it.", RUN],
      ],
      "At the far end, doubt grows by 0.7 in a second. How long can Fips stay there?",
      [
        [
          "I am caught at once, also from far away.",
          "Multiply with delta, and look at the order of the numbers in remap.",
        ],
        ["The guard never forgets.", "doubt has to fall again, slowly."],
      ],
    ),
    quiz(
      "What does remap(distance, 0, 210, 3, 0.7) give when Fips stands right beside the guard?",
      "3",
      ["0.7", "0"],
      "Distance 0 becomes the first number, which is 3.",
      1,
    ),
  ),
  task(
    [
      "Step, step, step",
      "Let walking make noise, and sneaking none.",
      "Until now, you only looked. Now you also listen to yourself. The fastest way is no longer always the best one.",
      "White rings around Fips.",
    ],
    guide(
      "noise",
      ["Script", "fips.gd", "noise"],
      "getting_started/step_by_step/signals.html",
      [
        [
          "In fips.gd, send a signal for each step. In main.gd, tell all guards, and draw a ring.",
          script("main.gd", "make_noise"),
          code("4-s1", "main.gd", "func make_noise", "guard.hear"),
        ],
        [
          "In guard.gd, turn to the noise when it is near enough.",
          script("guard.gd", "hear"),
          code("4-s1", "guard.gd", "func hear", "angle()"),
        ],
        ["Run the scene. Walk, and then sneak.", RUN],
      ],
      "Write a carpet into the plan, on which steps are quiet. Which two files do you have to change?",
      [
        [
          "A hundred rings at once.",
          "Count the time between two steps with step.",
        ],
        [
          "Guards hear me when I stand still.",
          "Ask whether there is any velocity.",
        ],
      ],
    ),
    quiz(
      "Why does the ring end exactly where nobody can hear it any more?",
      "So that players can plan with it",
      ["Rings cannot be larger", "So that it looks like water"],
      "What counts should be seen.",
      1,
    ),
  ),
  task(
    [
      "Go and look",
      "Let guards walk to a noise, look around, and go back.",
      "A guard who comes nearer, step by step, while you stand behind a corner and hold your breath: this is the moment for which people play such games.",
      "“Hm. Nobody here.”",
    ],
    guide(
      "State",
      ["Script", "guard.gd", "State"],
      CLASS + "astargrid2d.html",
      [
        [
          "In guard.gd, write three states: walk, search and look.",
          script("guard.gd", "_process"),
          code("4-s2", "guard.gd", "match state", "go_back()"),
        ],
        [
          "In museum.gd, let AStarGrid2D know the walls. It finds the way around them.",
          script("museum.gd", "ways"),
          code("4-s2", "museum.gd", "ways.region", "false)"),
        ],
        ["Run the scene. Make a noise, and hide.", RUN],
      ],
      "Draw the three states with arrows. What leads from each one to the next?",
      [
        [
          "The guard walks through walls to the noise.",
          "Use the path from find_path, and not a straight line.",
        ],
        [
          "In the second museum, guards find no way.",
          "The old walls are still in the search. Empty it with fill_solid_region before you build.",
        ],
      ],
      "We had this second mistake ourselves. A program that played the second museum could not find the way to the door.",
    ),
    quiz(
      "After looking around, go_back searches for the nearest cell of its way. Why not always for the first one?",
      "It would walk through half of the museum for nothing",
      ["The first cell is always a wall", "It has forgotten the first one"],
      "And players could not foresee where it goes.",
      1,
    ),
  ),
  task(
    [
      "Over there!",
      "Throw a coin, and lead a guard away.",
      "Until now, you could only wait. With a coin, you decide where a guard goes. It is the most powerful feeling in this game.",
      "Two coins left.",
    ],
    guide(
      "throw_coin",
      ["Script", "main.gd", "throw_coin"],
      CLASS + "tween.html",
      [
        [
          "With a click, let a coin fly, and make a noise where it lands.",
          script("main.gd", "throw_coin"),
          code(
            "5-s1",
            "main.gd",
            "func throw_coin",
            "make_noise(place, 260.0)",
          ),
        ],
        [
          "Limit it: three coins, and 320 pixels at most.",
          script("main.gd", "throw_coin"),
          code("5-s1", "main.gd", "if coins == 0", "return"),
        ],
        ["Run the scene, and send a guard away.", RUN],
      ],
      "Should coins be found again? Play one night with this rule, and one without.",
      [
        [
          "Guards come to Fips, and not to the coin.",
          "The noise has to be at the place where it lands.",
        ],
        [
          "I can throw through walls.",
          "Yes, over them. If you do not like it, ask the ray first.",
        ],
      ],
    ),
    quiz(
      "Why are there only three coins?",
      "Each throw has to be worth a thought",
      ["More would not fit on the screen", "Guards gather the others"],
      "With a hundred, nobody would sneak.",
      1,
    ),
  ),
  task(
    [
      "Into the box",
      "Hide in a box, and wait until the danger is over.",
      "A raccoon in a cardboard box is funny, and a little exciting. You hear the steps, and cannot do anything but wait.",
      "An innocent box.",
    ],
    guide(
      "inside",
      ["Script", "main.gd", "use_something"],
      BASICS,
      [
        [
          "With Space, go into a box that is near, and out again.",
          script("main.gd", "use_something"),
          code("5-s2", "main.gd", "func use_something", "$Fips.hide()"),
        ],
        [
          "In guard.gd, ask first whether he is inside. In fips.gd, do not walk then.",
          script("guard.gd", "sees"),
          code("5-s2", "guard.gd", "if fips.inside", "return false"),
        ],
        ["Run the scene, and hide.", RUN],
      ],
      "What should happen when a guard has seen Fips climb in? Write down a fair rule.",
      [
        [
          "Fips stands beside the box after hiding.",
          "Set his position to the place of the box.",
        ],
        [
          "I cannot get out again.",
          "Ask for inside before you look for things.",
        ],
      ],
    ),
    quiz(
      "What is the price of hiding?",
      "You cannot walk, and time goes by",
      ["A coin for each time", "There is none"],
      "Without a price, everybody would wait in a box for the morning.",
      1,
    ),
  ),
  task(
    [
      "Lights out",
      "Switch off the light, and make all eyes weaker.",
      "One switch changes the whole museum. What was impossible a moment ago is a way now, and everything feels different.",
      "Short cones in the dark.",
    ],
    guide(
      "far",
      ["Script", "guard.gd", "far"],
      BASICS,
      [
        [
          "In museum.gd, add dark, and draw the floor darker. In guard.gd, see half as far.",
          script("guard.gd", "far"),
          code("6-s1", "guard.gd", "func far", "return FAR"),
        ],
        [
          "In main.gd, let Space use the switch, too.",
          script("main.gd", "use_something"),
          code("6-s1", "main.gd", 'if title == "switch"', "queue_redraw"),
        ],
        ["Run the scene, and use the switch.", RUN],
      ],
      "Let a guard notice the dark, and go to the switch. Which function do you have already?",
      [
        [
          "The cone is long, but nobody sees me.",
          "sees and _draw use different numbers. Both have to call far.",
        ],
        [
          "I cannot see anything myself.",
          "Make the floor dark, but leave walls and cones readable.",
        ],
      ],
    ),
    quiz(
      "Why does far exist, and not two numbers in two places?",
      "Eyes and picture can never say different things",
      ["Functions are faster than numbers", "So that the dark is darker"],
      "What belongs together should be written once.",
      1,
    ),
  ),
  task(
    [
      "The glass eye",
      "Add a camera that turns, and rings.",
      "A guard can be led away, and a camera cannot. It asks for patience, and for a good feeling for rhythm.",
      "“Ring, ring!”",
    ],
    guide(
      "Lens",
      ["Script", "lens.gd"],
      BASICS,
      [
        [
          "In lens.gd, extend Guard, and change only how it moves and what it does.",
          script("lens.gd", "_process"),
          code("6-s2", "lens.gd", "extends Guard", "class_name Lens"),
        ],
        [
          "In main.gd, build cameras from the plan. When one is sure, it rings, and everybody comes.",
          script("main.gd", "ring"),
          code("6-s2", "main.gd", "func ring", "make_noise"),
        ],
        ["Run the scene, and get past the camera.", RUN],
      ],
      "Let the switch turn off cameras, too. Is the museum still exciting?",
      [
        [
          "The camera walks.",
          "Its _process replaces the one of the guard. Look whether it has the same name.",
        ],
        ["It rings without an end.", "Set doubt back to 0 after each alarm."],
      ],
    ),
    quiz(
      "The camera extends Guard. What does it get without one line?",
      "Eyes, a cone, and the ray",
      ["A cap and a way to walk", "Nothing, everything has to be written"],
      "Only what is different stands in lens.gd.",
      2,
    ),
  ),
  task(
    [
      "After him!",
      "Let a guard run after Fips, and give him a chance to get away.",
      "To be caught at once is an end. To be chased is a story, and most people tell it with a smile, also when it went wrong.",
      "A raccoon that runs.",
    ],
    guide(
      "CHASE",
      ["Script", "guard.gd", "_process"],
      BASICS,
      [
        [
          "Add the state CHASE. While the guard sees him, it finds a new way.",
          script("guard.gd", "_process"),
          code("7-s1", "guard.gd", "State.CHASE:", "caught.emit()"),
        ],
        [
          "When doubt is at 1, the chase begins.",
          script("guard.gd", "_process"),
          code("7-s1", "guard.gd", "if doubt == 1.0", "path = []"),
        ],
        ["Run the scene. Be seen, and run.", RUN],
      ],
      "A guard runs with 133, and Fips walks with 170. When does he still lose?",
      [
        [
          "Nobody can escape.",
          "Compare both speeds. Fips should be a little faster, and have to know the way.",
        ],
        [
          "The guard stands still during the chase.",
          "When it loses him, it still goes to the end of its path. Only then does it look around.",
        ],
      ],
    ),
    quiz(
      "The guard has lost Fips. Where does it go?",
      "To the place where it has seen him last",
      ["Back to its way at once", "To the teapot"],
      "This is what you would do, too.",
      1,
    ),
  ),
  task(
    [
      "The locked door",
      "Lock the room with the teapot, and hide a key.",
      "A key is the simplest reason in the world to go to a place where nobody wants to go.",
      "Click. The door is open.",
    ],
    guide(
      "open_door",
      ["Script", "museum.gd", "open_door"],
      CLASS + "astargrid2d.html",
      [
        [
          "In museum.gd, build the door as a wall, and write open_door. In guard.gd, let it stop rays as long as it is there.",
          script("museum.gd", "open_door"),
          code("7-s2", "museum.gd", "func open_door", "erase"),
        ],
        [
          "In main.gd, take the key, and open the door when Fips is near.",
          script("main.gd", "_process"),
          code("7-s2", "main.gd", "if not has_key", "open_door"),
        ],
        ["Run the scene. Get the key, and then the teapot.", RUN],
      ],
      "Should a guard notice an open door? Write down what it would do.",
      [
        [
          "The door is open, but guards still walk around it.",
          "The search has to know it, too. Set its cell to not solid.",
        ],
        [
          "An error when the door is gone.",
          'Ask has("door") before you look for its place.',
        ],
      ],
    ),
    quiz(
      "Who has to know that the door is open?",
      "Feet, eyes, and the search for ways",
      ["Only the picture", "Only Fips"],
      "Three parts of the game treat it as a wall.",
      1,
    ),
  ),
  task(
    [
      "Another night",
      "Add a second museum, and set everything back between two nights.",
      "With a second plan, the first one was practice. And building it takes ten minutes, because everything is a letter.",
      "Three guards this time.",
    ],
    guide(
      "begin",
      ["Script", "main.gd", "begin"],
      BASICS,
      [
        [
          "Write begin. It sets everything back, and builds the plan with this number.",
          script("main.gd", "begin"),
          code("8-s1", "main.gd", "func begin", "show_all()"),
        ],
        [
          "With Enter, go on after a success, and try again after a defeat.",
          script("main.gd", "_input"),
          code("8-s1", "main.gd", "begin((number + 1)"),
        ],
        ["Run the scene, and play both nights.", RUN],
      ],
      "Write a third plan with only one guard and no box. Can it still be exciting?",
      [
        [
          "Guards of the last night are still there.",
          "Remove them with free, and not with queue_free. The new ones come at once.",
        ],
        [
          "Fips sits in an invisible box.",
          "inside and visible have to be set back, too.",
        ],
      ],
      "We let a simple program play. It got out of the first museum in 6 of 16 nights, and out of the second one in 7 of 8. So our second night is easier than our first one. Which guard would you move?",
    ),
    quiz(
      "What is the safest way to set everything back?",
      "One function that lists everything",
      ["To remember it in each place", "To close the window"],
      "What is missing in the list will be a mistake one day.",
      1,
    ),
  ),
  task(
    [
      "A ghost!",
      "Count how often Fips was noticed, and give a rank.",
      "Points would say how much. A word says who you were tonight. And nobody wants to be a raccoon in a china shop.",
      "A ghost!",
    ],
    guide(
      "rank",
      ["Script", "main.gd", "win"],
      "tutorials/io/saving_games.html",
      [
        [
          "In guard.gd, send noticed when a chase begins. In main.gd, count it.",
          script("guard.gd", "noticed"),
          code("8-s2", "guard.gd", "noticed.emit"),
        ],
        [
          "At the end, choose a rank, and keep the best time.",
          script("main.gd", "win"),
          code("8-s2", "main.gd", "func win", "show_end"),
        ],
        ["Run the scene, and try to become a ghost.", RUN],
      ],
      "Write a fourth rank for somebody who did it without coins and without boxes.",
      [
        [
          "I am a ghost, although a camera has rung.",
          "Count alarms of cameras, too.",
        ],
        [
          "The best time is always the last one.",
          "minf keeps the smaller one of both.",
        ],
      ],
    ),
    quiz(
      "Why does the rank depend on being noticed, and not on the time?",
      "It rewards what this game is about",
      [
        "Time cannot be measured at night",
        "So that everybody gets the best one",
      ],
      "What you praise is what people will do.",
      1,
    ),
  ),
];

export default lessonsOf("stealth-game-in-godot", tasks);
