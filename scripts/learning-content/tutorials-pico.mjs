// Tutorials: Gravity Game in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./pico.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and vectors, for example from GDScript for Beginners",
);
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";
const MATH = "tutorials/math/vector_math.html";
const DRAW = "tutorials/2d/custom_drawing_in_2d.html";
const INPUT = "tutorials/inputs/inputevent.html";

const tasks = [
  task(
    [
      "A slingshot in space",
      "Pull Pico back with the mouse, and let him fly.",
      "You pull, you let go, and he flies. Nothing stops him, because there is nothing in space. It is quiet, and a bit lonely.",
      "A rocket that flies straight on.",
    ],
    guide(
      "Flight",
      ["Script", "flight.gd", "step"],
      MATH,
      [
        [
          "In flight.gd, store the place and the speed. In each step, the place moves on by a little bit of speed.",
          script("flight.gd", "step"),
          code("1-s1", "flight.gd", "func step", "place += speed * STEP"),
        ],
        [
          "Attach main.gd to Main. The push goes from the mouse to the start, and is limited.",
          tree("Main"),
          code("1-s1", "main.gd", "func push", "limit_length"),
        ],
        ["Run the scene. Pull back, and let go.", RUN],
      ],
      "Turn the slingshot around: Pico should fly to the mouse. Which sign do you change?",
      [
        [
          "Pico does not move.",
          "step has to be called in _physics_process, as long as there is a flight.",
        ],
        [
          "He flies backwards.",
          "start minus mouse is a slingshot, and mouse minus start is a pointer.",
        ],
      ],
    ),
    quiz(
      "The start is at 120, and the mouse at 20. In which direction does the push go?",
      "To the right",
      ["To the left", "Nowhere"],
      "120 - 20 is more than 0.",
      1,
    ),
  ),
  task(
    [
      "The pull",
      "Let a planet pull Pico in each step.",
      "You have added three lines, and the straight flight bends. Real moons and real rockets do exactly the same. This is not a trick.",
      "A curve around a planet.",
    ],
    guide(
      "pull",
      ["Script", "flight.gd", "pull"],
      MATH,
      [
        [
          "Write pull. For each planet, add its direction, divided by the square of the distance.",
          script("flight.gd", "pull"),
          code("1-s2", "flight.gd", "func pull", "return sum"),
        ],
        [
          "In step, change the speed by the pull, before you move the place.",
          script("flight.gd", "step"),
          code("1-s2", "flight.gd", "speed += pull() * STEP"),
        ],
        ["Run the scene, and shoot past the planet.", RUN],
      ],
      "Find a shot that goes around the planet once.",
      [
        [
          "Pico is thrown away when he meets the middle of the planet.",
          "Near 0, the pull would be endless. maxf divides by at least 400.",
        ],
        [
          "Nothing bends.",
          "The number has to be large, because the square of the distance is large, too.",
        ],
      ],
    ),
    quiz(
      "At 100 pixels, the pull is 260. How strong is it at 200 pixels?",
      "65",
      ["130", "520"],
      "Twice as far, four times as weak.",
      1,
    ),
  ),
  task(
    [
      "A line that never lies",
      "Show the beginning of the flight with dots.",
      "You move the mouse by a hair, and the dots swing to the other side. Now you understand the sky a little better with each try.",
      "White dots.",
    ],
    guide(
      "test",
      ["Script", "main.gd", "_draw"],
      DRAW,
      [
        [
          "While you aim, make a second flight with the same push.",
          script("main.gd", "_draw"),
          code("2-s1", "main.gd", "var test := Flight.new", "test.step()"),
        ],
        [
          "Draw a dot after each six steps, paler and paler.",
          script("main.gd", "_draw"),
          code("2-s1", "main.gd", "if i % 6 == 5", "draw_circle(test.place"),
        ],
        ["Run the scene, aim slowly, and compare.", RUN],
      ],
      "Show 20 steps, and then 600. Which game is more fun?",
      [
        [
          "The dots stay where they are.",
          "queue_redraw has to be called while you aim.",
        ],
        [
          "The real flight goes another way.",
          "Both have to use the same push. Do not round it in between.",
        ],
      ],
    ),
    quiz(
      "90 steps with 60 in a second. How much of the flight do you see?",
      "One and a half seconds",
      ["Half a second", "90 seconds"],
      "90 divided by 60.",
      1,
    ),
  ),
  task(
    [
      "Landed!",
      "Find out whether Pico lands, crashes, or gets lost.",
      "“Ouch!” And at once, he stands there again, and you pull back before you have even thought about it. This is how you know that a game is good.",
      "“Landed! Tries: 4”",
    ],
    guide(
      "where",
      ["Script", "flight.gd", "where"],
      BASICS,
      [
        [
          "In flight.gd, write where. It gives a word for each end, and an empty one in between.",
          script("flight.gd", "where"),
          code("2-s2", "flight.gd", "func where", 'return ""'),
        ],
        [
          "In main.gd, write finish. After a mistake, it goes on after 0.7 seconds.",
          script("main.gd", "finish"),
          code("2-s2", "main.gd", "func finish", "func say"),
        ],
        ["Run the scene. Crash once, and land once.", RUN],
      ],
      "Write 3 seconds instead of 0.7. How many tries do you make now before you stop?",
      [
        [
          "Pico is lost as soon as he leaves the picture.",
          "grow makes the space larger by 250 on each side, so that he can come back.",
        ],
        [
          "I can shoot while the text is still there.",
          "waiting has to be asked when the mouse is pressed.",
        ],
      ],
    ),
    quiz(
      "Why does where give an empty word during the flight?",
      "So that the game knows: it goes on",
      ["Words are not allowed in space", "It has forgotten the place"],
      "Only an end has a name.",
      1,
    ),
  ),
  task(
    [
      "More than one sky",
      "Describe levels as a list, and go from one to the next.",
      "A new sky, and everything that you have learned is worth something, and not enough. Exactly so it should be.",
      "“Level 2”",
    ],
    guide(
      "Levels",
      ["Script", "levels.gd", "ALL"],
      BASICS,
      [
        [
          "In levels.gd, write each sky as a dictionary: start, goal and planets.",
          script("levels.gd", "ALL"),
          code("3-s1", "levels.gd", "const ALL", '"planets"'),
        ],
        [
          "In main.gd, write begin. It takes a level, and sets everything back.",
          script("main.gd", "begin"),
          code("3-s1", "main.gd", "func begin", "say("),
        ],
        ["Run the scene, and solve three levels.", RUN],
      ],
      "Build a fourth sky with one idea that the others do not have.",
      [
        [
          "Nobody can solve my level.",
          "Try it yourself first. Later, the computer will help you.",
        ],
        [
          "After the last level, there is an error.",
          "% begins again at 0 when the list is over.",
        ],
      ],
    ),
    quiz(
      "What do you have to program for a new level?",
      "Nothing, only a new entry in the list",
      ["A new flight", "A new scene with planets"],
      "This is why it is data.",
      1,
    ),
  ),
  task(
    [
      "Three stars",
      "Lay three stars into each sky, and collect them on the way.",
      "You have landed already. You could go on. But there is this one star on the other side, and you press R.",
      "“Stars: 3, tries: 7”",
    ],
    guide(
      "found",
      ["Script", "flight.gd", "found"],
      CLASS + "array.html",
      [
        [
          "In levels.gd, add three places for stars to each level.",
          script("levels.gd", "ALL"),
          code("3-s2", "levels.gd", '"stars"'),
        ],
        [
          "In flight.gd, remember the numbers of the stars that are near enough. In main.gd, draw only the others.",
          script("flight.gd", "step"),
          code(
            "3-s2",
            "flight.gd",
            "for i in level.stars.size()",
            "found.append(i)",
          ),
        ],
        ["Run the scene, and look for all three.", RUN],
      ],
      "Move one star so that the shortest way is not the best one any more.",
      [
        [
          "One star counts many times.",
          "Ask whether its number is in found already.",
        ],
        [
          "Stars are missing after a failed try.",
          "They belong to the flight, and not to the level. A new flight begins with an empty list.",
        ],
      ],
      "We have laid the stars onto a way that really lands. First we had placed them by eye, and not one of 216 test shots found all three.",
    ),
    quiz(
      "Why does the flight remember the stars, and not the level?",
      "With each new try, all of them are there again",
      ["Levels cannot have lists", "So that stars are faster"],
      "The level itself never changes.",
      1,
    ),
  ),
  task(
    [
      "Round and round",
      "Let a moon turn around a planet, and pull as well.",
      "Now it is not only the question where, but also when. You wait, the moon goes on, and, now!",
      "A gray moon on its way.",
    ],
    guide(
      "at",
      ["Script", "flight.gd", "at"],
      CLASS + "vector2.html",
      [
        [
          "In flight.gd, write at. It calculates where something is at a certain time.",
          script("flight.gd", "at"),
          code("4-s1", "flight.gd", "static func at", "* planet.far"),
        ],
        [
          "Give the time to each flight, also to the preview. While you aim, it stands still.",
          script("main.gd", "_physics_process"),
          code(
            "4-s1",
            "main.gd",
            "if flight == null and not aiming",
            "time += delta",
          ),
        ],
        [
          "Run the scene, skip to level 4 with N, and wait for the right moment.",
          RUN,
        ],
      ],
      "Add a second moon that turns the other way. Which number does it need?",
      [
        [
          "The preview is right, and the flight is not.",
          "Both have to begin with the same time. Look at start_time.",
        ],
        [
          "The moon jumps back after each flight.",
          "Take over the time of the flight into time.",
        ],
      ],
    ),
    quiz(
      "speed is 1.1. About how long does one round take?",
      "5.7 seconds",
      ["1.1 seconds", "11 seconds"],
      "TAU is 6.28, divided by 1.1.",
      1,
    ),
  ),
  task(
    [
      "Your last try",
      "Draw the way of the flight, and keep the last one.",
      "There it was, a finger's breadth too low. You do not have to remember anything. The sky remembers it for you.",
      "A pale line, and a yellow one.",
    ],
    guide(
      "old_trail",
      ["Script", "main.gd", "old_trail"],
      DRAW,
      [
        [
          "In each step, add the place to trail. In reset, the new line becomes the old one.",
          script("main.gd", "reset"),
          code("4-s2", "main.gd", "if trail.size() > 1", "trail.clear()"),
        ],
        [
          "Draw both: the old one pale, and the new one yellow.",
          script("main.gd", "_draw"),
          code("4-s2", "main.gd", "if old_trail.size() > 1", "3.0)"),
        ],
        ["Run the scene. Try, look at the line, and try again.", RUN],
      ],
      "Keep the last five tries, each of them paler than the one before.",
      [
        [
          "Both lines are always the same.",
          "duplicate makes a real copy. Without it, both names mean one list.",
        ],
        [
          "The old line of the last level is still there.",
          "Clear both in begin.",
        ],
      ],
    ),
    quiz(
      "What does the pale line tell a player?",
      "In which direction to change the shot",
      ["Where the goal is", "How many tries are left"],
      "A mistake that you can see is half a solution.",
      1,
    ),
  ),
  task(
    [
      "The purple ones",
      "Add planets that push Pico away.",
      "You have learned for an hour that planets pull. And now there is one that does the opposite. Your head makes a small jump.",
      "A purple planet.",
    ],
    guide(
      "PUSH",
      ["Script", "levels.gd", "ALL"],
      MATH,
      [
        [
          "In levels.gd, write a level with a planet whose pull is less than 0.",
          script("levels.gd", "ALL"),
          code("5-s1", "levels.gd", "const ALL", "]},"),
        ],
        [
          "In main.gd, choose another picture for it. Nothing changes in flight.gd.",
          script("main.gd", "_draw"),
          code("5-s1", "main.gd", "var picture: Texture2D", "show_picture"),
        ],
        ["Run the scene, and solve level 5.", RUN],
      ],
      "Build a narrow way between two purple planets.",
      [
        [
          "It looks like the others.",
          "The picture has to ask for planet.pull < 0.0.",
        ],
        [
          "Pico cannot crash into it.",
          "He can, when he is fast enough. Try a strong shot straight at it.",
        ],
      ],
    ),
    quiz(
      "Why does a purple planet need no new rule for flying?",
      "A minus turns the same push around",
      ["It is only a picture", "It is too far away"],
      "One number, and a new idea.",
      1,
    ),
  ),
  task(
    [
      "Fog",
      "Add fog that brakes Pico.",
      "He dives in, and it gets slow, as in a dream. And then the planet takes him, gently, and you did not want that at all.",
      "A bright circle.",
    ],
    guide(
      "clouds",
      ["Script", "flight.gd", "step"],
      BASICS,
      [
        [
          "In flight.gd, multiply the speed by 0.985 in each step inside of the fog.",
          script("flight.gd", "step"),
          code("5-s2", "flight.gd", "for cloud in", "*= 0.985"),
        ],
        [
          "In levels.gd, add a level with fog, and draw it in main.gd.",
          script("main.gd", "_draw"),
          code("5-s2", "main.gd", "for cloud in", "draw_circle(cloud.at"),
        ],
        ["Run the scene, and solve level 6.", RUN],
      ],
      "Make a cloud with a tail wind. Which number do you write?",
      [
        [
          "An error in levels without fog.",
          'get("clouds", []) gives an empty list when there is none.',
        ],
        [
          "Pico stands still.",
          "Write a number that is closer to 1. 0.9 leaves almost nothing after one second.",
        ],
      ],
    ),
    quiz(
      "After 60 steps with 0.985, how much of the speed is left?",
      "About 40 percent",
      ["98.5 percent", "Nothing"],
      "0.985 times itself, 60 times, is about 0.4.",
      1,
    ),
  ),
  task(
    [
      "In here, out there",
      "Add two holes that are connected.",
      "A wall, and no way through. You look at the two black circles, and then you have to smile.",
      "Two circles with a bright edge.",
    ],
    guide(
      "holes",
      ["Script", "flight.gd", "step"],
      BASICS,
      [
        [
          "In flight.gd, set the place to the second hole when Pico is near the first one.",
          script("flight.gd", "step"),
          code("6-s1", "flight.gd", 'if level.has("holes")', "through = true"),
        ],
        [
          "In levels.gd, add a level with a wall of purple planets, and draw the holes in main.gd.",
          script("main.gd", "_draw"),
          code("6-s1", "main.gd", "for hole in", "draw_arc"),
        ],
        ["Run the scene, and solve level 7.", RUN],
      ],
      "Turn the speed by a quarter when he comes out. Which function of Vector2 does this?",
      [
        [
          "The preview ends at the hole.",
          "It uses the same step, so it goes through. Look whether it has enough dots.",
        ],
        [
          "He jumps to and fro.",
          "through remembers that he has been in there.",
        ],
      ],
      "In one of our first layouts, one could fly straight past the holes. A small program has shown it to us: 34 ways without them, and none through them. Now there are 35 through them, and none without.",
    ),
    quiz(
      "He flies into the hole to the right. In which direction does he come out?",
      "To the right",
      ["To the left", "Straight up"],
      "Only the place changes.",
      1,
    ),
  ),
  task(
    [
      "One push",
      "Give one boost for each flight.",
      "Your finger lies on the key, and you wait. Not yet. Not yet. Now! This one second makes the whole flight exciting.",
      "A rocket that gets faster.",
    ],
    guide(
      "boosts",
      ["Script", "main.gd", "_unhandled_input"],
      INPUT,
      [
        [
          "With Space, add 120 to the speed, in the direction of the flight.",
          script("main.gd", "_unhandled_input"),
          code("6-s2", "main.gd", "KEY_SPACE:", "* 120.0"),
        ],
        [
          "In reset, give the boost back.",
          script("main.gd", "reset"),
          code("6-s2", "main.gd", "func reset", "boosts = 1"),
        ],
        ["Run the scene, and save a bad shot.", RUN],
      ],
      "Should somebody who lands without the boost get a fourth star? Write down what this would change.",
      [
        [
          "The boost pushes to the right, always.",
          "normalized gives the direction of the speed. Do not use a fixed vector.",
        ],
        [
          "I can press it ten times.",
          "Take 1 away from boosts, and ask whether there is one left.",
        ],
      ],
    ),
    quiz(
      "The speed is (0, -200). What is it after the boost?",
      "(0, -320)",
      ["(120, -200)", "(0, -80)"],
      "120 more, in the same direction.",
      1,
    ),
  ),
  task(
    [
      "A large sky",
      "Let the camera go back for large levels.",
      "The picture gets wide, and Pico tiny. It is a long journey, past three worlds, and you hold your breath until the end.",
      "“Level 8”",
    ],
    guide(
      "zoom",
      ["Script", "main.gd", "begin"],
      CLASS + "camera2d.html",
      [
        [
          "In begin, set the place and the zoom of the camera for a big level.",
          script("main.gd", "begin"),
          code("7-s1", "main.gd", "var is_big", "zoom"),
        ],
        [
          "Look at _unhandled_input. make_input_local turns the mouse into a place in space.",
          script("main.gd", "_unhandled_input"),
          code(
            "7-s1",
            "main.gd",
            "if event is InputEventMouse:",
            "make_input_local",
          ),
        ],
        ["Run the scene, and solve level 8.", RUN],
      ],
      "Let the camera follow Pico instead. Is it easier to aim now, or harder?",
      [
        [
          "Aiming goes to a wrong place.",
          "event.position belongs to the screen. With a camera, this is not the same as the place in space.",
        ],
        [
          "Pico is lost in the middle of the sky.",
          "where has to use the large rectangle for big levels.",
        ],
      ],
    ),
    quiz(
      "zoom is 0.6. How wide is the part of space that you see in a window of 960?",
      "1600",
      ["576", "960"],
      "960 divided by 0.6.",
      1,
    ),
  ),
  task(
    [
      "Ask the computer",
      "Let the computer try 216 shots, and tell how hard a level is.",
      "You press H, and a moment later, you know something that no player could tell you. It has flown 216 times, and nobody has seen it.",
      "“4 of 216 shots land”",
    ],
    guide(
      "shots",
      ["Script", "main.gd", "shots"],
      BASICS,
      [
        [
          "Write shots. It tries 72 directions with three strengths, without drawing anything.",
          script("main.gd", "shots"),
          code("7-s2", "main.gd", "func shots", "good.append(test)"),
        ],
        [
          "With H, show how many of them land.",
          script("main.gd", "_unhandled_input"),
          code("7-s2", "main.gd", "KEY_H:", "shots land"),
        ],
        ["Run the scene, and measure all eight levels.", RUN],
      ],
      "Write the numbers of all levels into a list, and sort your levels by them. Do you agree?",
      [
        [
          "The game stops for a moment.",
          "await process_frame lets a picture come in between. Do it more often.",
        ],
        [
          "0 shots land, but I can solve it.",
          "The computer only tries every fifth degree. Write 360 directions, and it will find your way.",
        ],
      ],
      "We did this with our own levels. One of them could not be solved in the first version, not even with 1,800 shots, and nobody had noticed.",
    ),
    quiz(
      "Why does this only work because Flight draws nothing?",
      "Rules alone are much quicker",
      ["Pictures are forbidden in loops", "A flight cannot be seen anyway"],
      "Keep rules and pictures apart.",
      1,
    ),
  ),
  task(
    [
      "Your best flights",
      "Save the best number of stars for each level.",
      "Level 3, best: 2 stars. It does not say that you have to. But you know exactly which one is missing.",
      "“Level 1, best: 3 stars”",
    ],
    guide(
      "best",
      ["Script", "main.gd", "best"],
      "tutorials/io/saving_games.html",
      [
        [
          "In finish, write a result down only when it is better than the last one.",
          script("main.gd", "finish"),
          code("8-s1", "main.gd", "if stars > best.get", "store_string"),
        ],
        [
          "In _ready, load it. In begin, show it together with the level.",
          script("main.gd", "_ready"),
          code("8-s1", "main.gd", "func _ready", "JSON.parse_string"),
        ],
        ["Run the scene. Land, close it, and run it again.", RUN],
      ],
      "Save the number of tries, too, and show the better one of both.",
      [
        [
          "The best result is never found.",
          "In JSON, names are words. Use str(number), and not number.",
        ],
        [
          "0 stars are not saved.",
          "The value for an unknown level is -1, so that 0 is better.",
        ],
      ],
    ),
    quiz(
      "best has 2 for this level, and you land with 1 star. What is saved?",
      "Nothing, 2 stays",
      ["1", "3"],
      "1 is not more than 2.",
      1,
    ),
  ),
  task(
    [
      "Skies without an end",
      "Let the computer invent new skies that can be solved.",
      "This sky has never been seen by anybody, not even by you. And still, you know that there is a way with three stars.",
      "“Level 9”",
    ],
    guide(
      "random_level",
      ["Script", "main.gd", "random_level"],
      "tutorials/math/random_number_generation.html",
      [
        [
          "Write random_level. It throws three planets into space, and tries whether shots land.",
          script("main.gd", "random_level"),
          code("8-s2", "main.gd", "func random_level", "continue"),
        ],
        [
          "Lay the stars onto one of the ways that have landed.",
          script("main.gd", "random_level"),
          code("8-s2", "main.gd", "var path := Flight.new(new", "return new"),
        ],
        ["Run the scene, and go past level 8 with N.", RUN],
      ],
      "Make skies harder with each level. Which of the two numbers, 3 and 30, do you change?",
      [
        [
          "It searches for a long time.",
          "Your limits are too narrow. Allow more or fewer shots.",
        ],
        [
          "Two planets lie on top of each other.",
          "Each of them has its own column: 260, 460 and 660.",
        ],
      ],
      "Our first version compared each flight with the clock of the game. After four seconds, no sky was good enough any more, and it searched for ever. We only noticed it in the video of this task.",
    ),
    quiz(
      "Why are skies with more than 30 good shots thrown away?",
      "They would be too easy",
      ["They cannot be drawn", "They have too many planets"],
      "Impossible is bad, and boring is, too.",
      1,
    ),
  ),
];

export default lessonsOf("gravity-game-in-godot", tasks);
