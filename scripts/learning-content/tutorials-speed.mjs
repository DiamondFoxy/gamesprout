// Tutorials: Optimization & Performance. A meadow with thousands of bees gets faster from
// task to task, in Visual Studio Code and its own browser. The ways of thinking fit every
// engine. Shorthand is documented in common.mjs, and `second` is the other task of a
// lesson. Every step was done and filmed.
import { course, projects } from "./bees.mjs";
import { codeOf, lessonsOf, quiz, taskOf } from "./code-lessons.mjs";

const pre = [
  "Visual Studio Code, on Windows, macOS or Linux",
  "You know functions, lists and loops",
];
const M = "https://developer.mozilla.org/en-US/docs/";
const task = taskOf(pre, M);
const { whole, part, piece } = codeOf(projects, {
  js: "javascript",
  html: "html",
});
/** A whole function, or everything from one line to the next bracket at the edge. */
const fn = (id, file, first) => {
  const rows = projects[id].end[file].split("\n");
  const a = rows.findIndex((row) => row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row === "}");
  if (a < 0 || b < 0) throw Error(`${id}: not in ${file}: ${first}`);
  return { code: ["javascript", rows.slice(a, b + 1).join("\n")] };
};
const at = (file) => `Explorer ▸ ${file}`;
const open = (text, see, file = "index.html") => [
  text,
  `Explorer ▸ ${file} ▸ Open in Integrated Browser`,
  { see },
];
const again = (text, see) => [text, "Browser tab ▸ Reload", { see }];
const NOW = "Web/API/Performance/now";
const ARRAY = "Web/JavaScript/Reference/Global_Objects/Array";
const CANVAS = "Web/API/Canvas_API/Tutorial/Optimizing_canvas";

const tasks = [
  task(
    [
      "A frame has a budget",
      "Measure how long the game works for each picture, and compare it with the time that it has.",
      "Before you make anything faster, you need a number. “It feels slow” cannot be compared with tomorrow.",
      "A line below the meadow that shows the work in milliseconds and in percent.",
    ],
    [
      "performance.now",
      ["Explorer", "game.js", "frame"],
      NOW,
      [
        open(
          "Open the project. Click index.html with the right mouse button, and choose Open in Integrated Browser.",
          "2,000 bees fly from flower to flower.",
        ),
        [
          "Make the file meter.js. For 60 pictures in a second, each one may take 1000 / 60 milliseconds. That is the budget. The line with usual makes the number calm.",
          "Explorer ▸ New File",
          whole("1-s1", "meter.js"),
        ],
        [
          "In index.html, load meter.js after bees.js.",
          at("index.html"),
          part("1-s1", "index.html", "bees.js", "draw.js"),
        ],
        [
          "In game.js, look at the clock before the work and after it.",
          at("game.js"),
          fn("1-s1", "game.js", "function frame"),
        ],
        again(
          "Save everything, and load the page again.",
          "The work in milliseconds, and its part of the budget.",
        ),
      ],
      "Change the 2000 in bees.js to 1000, and load the page again. Is the work half, or much less? Then put it back.",
      [
        [
          "panel is null.",
          "The scripts must stand below the pre in index.html.",
        ],
        [
          "I want to use pictures per second.",
          "Milliseconds are better: they can be added, and they also show how much room is left at 60 pictures.",
        ],
      ],
      "Your numbers are different from ours. Only compare numbers from the same computer. The clock measures the scripts, and not the work that the graphics card does afterwards.",
    ],
    quiz(
      "A game has to show 30 pictures in a second. How long may one take?",
      "About 33 milliseconds",
      ["About 3 milliseconds", "30 milliseconds for all pictures together"],
      "1000 milliseconds divided by 30 pictures.",
      1,
    ),
  ),
  task(
    [
      "The worst moments",
      "Collect the last 300 times, and show the usual one and the bad ones.",
      "An average hides single long pictures. But players feel exactly those: the game hangs for a moment.",
      "Three lines: usual, worst of 100, and the budget.",
    ],
    [
      "sort",
      ["Explorer", "meter.js", "report"],
      ARRAY + "/sort",
      [
        open(
          "Open index.html, and look at the bees for some seconds.",
          "About every second, they stop for a moment. The number hardly shows it.",
        ),
        [
          "In meter.js, replace usual by a list with the last 300 times.",
          at("meter.js"),
          fn("1-s2", "meter.js", "const times"),
        ],
        [
          "Add report. It sorts a copy of the list. The value in the middle is usual, and 99 of 100 pictures are faster than the last value.",
          at("meter.js"),
          piece("1-s2", "meter.js", "// Sorted from", ""),
        ],
        again(
          "Save, load the page again, and wait five seconds.",
          "Worst of 100 is clearly higher than Usual.",
        ),
      ],
      "Which of both numbers changes when you open another program at the same time?",
      [
        [
          "The times are sorted wrongly.",
          "sort needs (a, b) => a - b. Without it, JavaScript sorts numbers like words, and 10 comes before 9.",
        ],
        [
          "The pauses are gone from the list.",
          "Without the three points, sort changes the list itself, and shift throws away the shortest time.",
        ],
      ],
      "The value in the middle is called the median. The other one is the 99th percentile. Many games also call it the “1% low”.",
    ],
    quiz(
      "99 pictures take 10 ms, and one takes 200 ms. What does the player notice?",
      "One clear stop, although the average is only about 12 ms",
      [
        "Nothing, because the average is fine",
        "That all pictures are a little slower",
      ],
      "So always look at the worst moments, too.",
      2,
    ),
  ),
  task(
    [
      "Who takes the time?",
      "Measure each part of the game, and sort the parts by their time.",
      "People like to guess, and are often wrong. The list tells you where the work pays off.",
      "A list of nine parts, with the slowest one at the top.",
    ],
    [
      "measure",
      ["Explorer", "meter.js", "measure"],
      NOW,
      [
        [
          "First guess: which function is the slowest one? Look at step and draw, and write your answer down.",
          at("game.js"),
        ],
        [
          "In meter.js, add measure and list. measure gets a function, starts it, and remembers its time under its name.",
          at("meter.js"),
          piece("2-s1", "meter.js", "// The usual time", ""),
        ],
        [
          "In report, show the list below the budget.",
          at("meter.js"),
          part("2-s1", "meter.js", "Budget: ", "list()"),
        ],
        [
          "In game.js, call each part through measure. Write the name without brackets, because measure starts it.",
          at("game.js"),
          fn("2-s1", "game.js", "function step"),
        ],
        [
          "Do the same in draw.js.",
          at("draw.js"),
          fn("2-s1", "draw.js", "function draw() {"),
        ],
        again(
          "Save all files, and load the page again.",
          "The list. Was your guess right?",
        ),
      ],
      "Add up the numbers without makeGround. The sum should be close to Usual.",
      [
        [
          "job is not a function.",
          "There are brackets after the name, such as measure(think()).",
        ],
        [
          "makeGround has a large number, but it is not in Usual.",
          "It only runs in one of 60 pictures. It is the pause from the task before.",
        ],
      ],
      "Unity, Unreal, Godot and every browser have a profiler that does the same with more detail. Now you know what is inside of it.",
    ],
    quiz(
      "A part takes 1 ms of 20 ms. You make it twice as fast. What is left?",
      "19.5 ms, so nobody will notice it",
      ["10 ms, because twice as fast is half", "1 ms"],
      "Begin with the part at the top of the list.",
      3,
    ),
  ),
  task(
    [
      "The same run every time",
      "Give the meadow numbers that look like chance but repeat, and build a page that tests the speed.",
      "When each run is different, you never know if your change helped, or if you were only lucky.",
      "A test page that always collects the same amount of pollen.",
    ],
    [
      "test.js",
      ["Explorer", "test.html", "Speed test"],
      "Web/JavaScript/Reference/Global_Objects/Math/random",
      [
        [
          "Look at step.js. The step has its own file now, so the game and the test can use the same one.",
          at("step.js"),
        ],
        [
          "In bees.js, replace Math.random by a function of your own. It makes each number from the last one, and always begins with 7.",
          at("bees.js"),
          fn("2-s2", "bees.js", "// Numbers that look"),
        ],
        [
          "Make test.js. It takes 300 steps without a picture, and shows how long one of them takes.",
          "Explorer ▸ New File",
          whole("2-s2", "test.js"),
        ],
        [
          "Make test.html. It loads the meadow, the step and the test, and no drawing.",
          "Explorer ▸ New File",
          whole("2-s2", "test.html"),
        ],
        open(
          "Save everything, and open test.html. Load it three times.",
          "The time changes a little, but Collected is always the same.",
          "test.html",
        ),
        [
          "Write down the time of one step. All later tasks are compared with it.",
          "Your notes",
        ],
      ],
      "Change the 7 to 8. Collected is different now, but it still repeats. Put the 7 back.",
      [
        [
          "Collected changes from run to run.",
          "Somewhere, Math.random is still used, or the test counts seconds instead of steps.",
        ],
        [
          "The page stays empty for a moment.",
          "That is right. The browser shows nothing before all 300 steps are done.",
        ],
      ],
      "The start number is called a seed. Roguelikes use one to build the same dungeon again.",
    ],
    quiz(
      "Why does the test count steps, and not five seconds?",
      "So that each run has exactly the same work",
      [
        "Because browsers cannot count seconds",
        "Because steps are shorter than seconds",
      ],
      "A slow computer would do less work in five seconds, and then nothing can be compared.",
      1,
    ),
  ),
  task(
    [
      "Ask only the neighbors",
      "Sort the bees into squares, so that each one only looks at the bees near it.",
      "Each of 2,000 bees asks all 2,000 bees: that makes four million questions in every step. Nearly all answers are “far away”.",
      "The same bees with the same rules, and keepApart nearly disappears from the top of the list.",
    ],
    [
      "squares",
      ["Explorer", "bees.js", "keepApart"],
      "Games/Techniques/2D_collision_detection",
      [
        open(
          "Open test.html, and write down the time of keepApart.",
          "It is one of the two slowest parts.",
          "test.html",
        ),
        [
          "In bees.js, replace keepApart. First, each bee goes into the list of its square. A square is 10 wide, and bees only push up to a distance of 7.",
          at("bees.js"),
          piece("3-s1", "bees.js", "const CELL", "function squareOf"),
        ],
        [
          "Add squareOf. It calculates the number of a square from a place.",
          at("bees.js"),
          fn("3-s1", "bees.js", "function squareOf"),
        ],
        again(
          "Save, and load test.html again.",
          "keepApart needs only a small part of its old time.",
        ),
        open("Look at the meadow, too.", "The bees fly as before."),
      ],
      "Double the bees to 4,000, and compare. The old way needs four times as long, and the new one far less.",
      [
        [
          "Some bees sit on top of each other.",
          "The squares are smaller than the distance of a push. Then a neighbor can be two squares away.",
        ],
        [
          "undefined is not iterable.",
          "At the edge, there is no square. The ?? [] gives an empty list instead.",
        ],
      ],
      "Engines do this for you with their physics: the first, rough search is called the broad phase. Collected may change a little, because the pushes are added in another order.",
    ],
    quiz(
      "A game compares everybody with everybody. The number of enemies grows from 100 to 300. How much longer does it take?",
      "About nine times as long",
      ["Three times as long", "The same time"],
      "Three times as many enemies each ask three times as many others.",
      2,
    ),
  ),
  task(
    [
      "Cheap questions first",
      "Skip bees and flowers that do not matter, and compare distances without a root.",
      "A loop with 400,000 rounds makes every small thing large. The cheapest question is the one that nobody has to ask.",
      "think falls to a small part of its time, and the pause of the ground gets shorter, too.",
    ],
    [
      "continue",
      ["Explorer", "bees.js", "think"],
      "Web/JavaScript/Reference/Statements/continue",
      [
        [
          "Look at think in bees.js. It calculates the distance to every flower, also for bees that are not hungry at all.",
          at("bees.js"),
        ],
        [
          "Ask the cheap questions first: is the bee full? Is the flower empty? continue goes on with the next one.",
          at("bees.js"),
          part("3-s2", "bees.js", "function think", "flower.pollen === 0"),
        ],
        [
          "Compare the squares of the distances. What is nearer also has the smaller square, so the root is not needed.",
          at("bees.js"),
          part("3-s2", "bees.js", "const x = flower.x", "if (far < best"),
        ],
        [
          "Do the same in makeRow. Here, one root at the end is enough for all flowers.",
          at("bees.js"),
          fn("3-s2", "bees.js", "function makeRow"),
        ],
        open(
          "Save, and open test.html.",
          "think and makeGround are much faster. Collected is the same as before.",
          "test.html",
        ),
      ],
      "Collected has not changed. That is the proof that the bees still do the same.",
      [
        [
          "The bees fly to flowers without pollen.",
          "The question about the pollen is gone. It has to stand before the distance.",
        ],
        [
          "I compare far with 50, and it is wrong.",
          "far is a square now. So compare it with 50 * 50.",
        ],
      ],
    ],
    quiz(
      "Enemies shoot when the player is nearer than 20. You have the square of the distance. What do you compare it with?",
      "400",
      ["20", "The root of 20"],
      "20 times 20 is 400. Then no root is needed.",
      3,
    ),
  ),
  task(
    [
      "Empty a list instead of making a new one",
      "Make the lists for the squares once, and use them again in each step.",
      "Each step makes more than 2,000 lists, and throws them away. Somebody has to clean up: the computer, in the middle of the game.",
      "No new lists in keepApart, and less to clean up.",
    ],
    [
      "length",
      ["Explorer", "bees.js", "squares"],
      ARRAY + "/length",
      [
        [
          "Find the line with squares in keepApart. It stands inside of the function, so it runs in every step.",
          at("bees.js"),
        ],
        [
          "Move it above the function. At the start of keepApart, set the length of each list to 0.",
          at("bees.js"),
          part("4-s1", "bees.js", "const squares", "square.length = 0"),
        ],
        open(
          "Save, and open test.html.",
          "Collected is the same, and keepApart needs about the same time. The gain comes later: at 60 steps in a second, 140,000 lists are not made any more.",
          "test.html",
        ),
      ],
      "Take the line with length = 0 out for a moment. The game gets slower and slower, because the lists only grow. Put it back.",
      [
        [
          "Bees are pushed by nothing.",
          "The lists were not emptied, so there are still bees from old steps in them.",
        ],
        [
          "I wrote square = [].",
          "That only changes the name inside of the loop. The list in squares stays full.",
        ],
      ],
      "The cleaning is called garbage collection. JavaScript and C# do it by themselves, so Unity games have the same problem.",
    ],
    quiz(
      "Where should you look for new lists and objects first?",
      "In code that runs in every picture",
      ["In the code that loads the menu", "In the names of the files"],
      "Once at the start does not matter. Sixty times in a second does.",
      1,
    ),
  ),
  task(
    [
      "A pool of dust",
      "Make all grains of pollen before the game begins, and use each one again and again.",
      "Each meal of a bee makes four new grains, and each step makes a copy of all of them. After 40 steps, a grain is rubbish.",
      "The same dust, without a single new object.",
    ],
    [
      "sparks",
      ["Explorer", "bees.js", "throwPollen"],
      ARRAY + "/from",
      [
        [
          "In bees.js, delete the line let sparks at the top. The pool takes its place.",
          at("bees.js"),
        ],
        [
          "Replace throwPollen. A pool with 8,000 grains is made once. next says which one is taken now, and after the last one comes the first.",
          at("bees.js"),
          piece("4-s2", "bees.js", "const sparks", "function moveSparks"),
        ],
        [
          "Replace moveSparks. It changes the grains instead of copying them, and skips those with no life.",
          at("bees.js"),
          fn("4-s2", "bees.js", "function moveSparks"),
        ],
        [
          "In draw.js, only draw grains that are alive.",
          at("draw.js"),
          part("4-s2", "draw.js", "for (const spark", "fillRect(spark"),
        ],
        open(
          "Save both files, and open test.html.",
          "moveSparks is faster.",
          "test.html",
        ),
        open("Open index.html.", "The dust looks as before."),
      ],
      "Make the pool much too small, with 100 grains. What do you see? Then put the 8,000 back.",
      [
        [
          "Dust disappears too early.",
          "The pool is too small, so grains are taken again while they still fly.",
        ],
        [
          "Something flies from an old place.",
          "A grain that is used again needs new values for everything, not only for its place.",
        ],
      ],
      "In Unity and Unreal, pools are common for bullets and enemies, because making those is expensive.",
    ],
    quiz(
      "What must you not forget when you take a thing out of a pool?",
      "To set all of its values again",
      ["To delete it first", "To make the pool larger each time"],
      "Else a new enemy begins with the life that the old one had left.",
      2,
    ),
  ),
  task(
    [
      "Everybody thinks, but not at once",
      "Let only one of eight bees look for a flower in each step.",
      "Nobody sees whether a bee decides now or a tenth of a second later. But the computer does.",
      "think takes about an eighth of its time, and the meadow looks the same.",
    ],
    [
      "GROUPS",
      ["Explorer", "bees.js", "think"],
      "Web/JavaScript/Reference/Operators/Remainder",
      [
        [
          "In bees.js, change the loop in think. It begins at another bee in each step, and always jumps by eight.",
          at("bees.js"),
          part("5-s1", "bees.js", "const GROUPS", "const bee = bees[i]"),
        ],
        [
          "Read it with numbers: step 0 takes the bees 0, 8 and 16, and step 1 takes 1, 9 and 17. After eight steps, everybody had a turn.",
          at("bees.js"),
        ],
        open(
          "Save, and open test.html.",
          "think is much faster. Collected is a little lower, because hungry bees wait a moment.",
          "test.html",
        ),
        open("Open index.html.", "Can you see a difference?"),
      ],
      "Set GROUPS to 120. Now some bees wait for two seconds, and you see it. Look for the highest number that nobody notices.",
      [
        [
          "Only some bees ever move.",
          "The loop always begins at 0. It needs steps % GROUPS.",
        ],
        [
          "All bees think in the same step, and then there is a pause.",
          "if (steps % 8 === 0) around the loop does that. The work must be shared, not only be done less often.",
        ],
      ],
      "This is the first change that also changes the rules a little. Always decide whether the player would notice it.",
    ],
    quiz(
      "Which work must be done in every step?",
      "Moving the hero that the player steers",
      ["Looking for a new target", "Updating a small map in the corner"],
      "Players feel a late answer to a key at once. The others may wait.",
      3,
    ),
  ),
  task(
    [
      "A large job in small bites",
      "Calculate the ground row by row, one in each step, instead of everything at once.",
      "Once in every second, the whole ground is made new. That was the pause that you found in the first lesson.",
      "Worst of 100 comes close to Usual.",
    ],
    [
      "growGround",
      ["Explorer", "bees.js", "growGround"],
      "Web/JavaScript/Guide/Loops_and_iteration",
      [
        open(
          "Open index.html, and compare Usual with Worst of 100.",
          "makeGround is in the list, and only runs in one of 60 pictures.",
        ),
        [
          "In bees.js, replace makeGround. At the start, all rows are made once. Later, growGround makes one row, and remembers which one is next.",
          at("bees.js"),
          fn("5-s2", "bees.js", "for (let y = 0; y < HIGH / SQUARE"),
        ],
        [
          "In step.js, take out the line with 60, and call growGround in each step.",
          at("step.js"),
          fn("5-s2", "step.js", "function step"),
        ],
        again(
          "Save both files, and load index.html again.",
          "Both numbers are closer together.",
        ),
      ],
      "How long does it take until the whole ground is new? There are 72 rows, and 60 steps in a second.",
      [
        [
          "ground[y] is undefined.",
          "The first loop is missing. Everything has to be there before the first picture.",
        ],
        [
          "The ground changes in stripes.",
          "That is the price. Here nobody sees it. If it matters, calculate a new list in bites, and swap both at the end.",
        ],
      ],
      "The work is not less. It is only shared, and that is enough against a pause.",
    ],
    quiz(
      "A path takes 40 ms to calculate, and the budget is 16 ms. What helps?",
      "Calculate a part of it in each step, and let the enemy wait for the end",
      [
        "Calculate it in the picture in which the enemy appears",
        "Show the average instead of the worst time",
      ],
      "An enemy may think for half a second. A game that stops may not.",
      1,
    ),
  ),
  task(
    [
      "Draw once, copy often",
      "Draw one bee into a small picture of its own, and copy it 2,000 times.",
      "Each bee has two wings, a body and two stripes. That makes thousands of shapes, and all bees look the same.",
      "The same bees, and drawBees takes less time.",
    ],
    [
      "drawImage",
      ["Explorer", "draw.js", "stamp"],
      CANVAS,
      [
        open(
          "Open index.html, and write down the time of drawBees.",
          "Now that the steps are fast, drawing is at the top of the list.",
        ),
        [
          "In draw.js, make a small canvas below drawBees, and draw one bee into it.",
          at("draw.js"),
          part("6-s1", "draw.js", "// One bee is drawn", "drawBee(stamp"),
        ],
        [
          "In drawBees, copy the picture for each bee. The 6 and the 7 are the middle of the bee in it.",
          at("draw.js"),
          fn("6-s1", "draw.js", "function drawBees"),
        ],
        again(
          "Save, and load the page again.",
          "The bees look the same, and drawBees is faster.",
        ),
      ],
      "Change the color of the body in drawBee. All bees change, because all are copies.",
      [
        [
          "The wings are cut off.",
          "The small canvas is too small, or the bee is not in its middle.",
        ],
        [
          "Nothing got faster, because I draw the stamp in drawBees.",
          "The stamp has to be made once, outside of the function.",
        ],
      ],
      "Each engine has this idea: sprites, texture atlases and baked light are all work that was done before the game.",
    ],
    quiz(
      "When does a finished picture not help?",
      "When each thing looks different in every moment",
      ["When there are more than 1,000 copies", "When the picture is small"],
      "Then each copy would need a new picture, and nothing is saved.",
      2,
    ),
  ),
  task(
    [
      "Paint only what is new",
      "Keep the ground in a picture, and only paint the one row that has changed.",
      "The ground has 9,216 squares, and all of them are painted 60 times in a second. But only 128 of them can be new.",
      "drawGround nearly disappears from the list.",
    ],
    [
      "carpet",
      ["Explorer", "draw.js", "drawGround"],
      CANVAS,
      [
        [
          "In draw.js, make a canvas that is as large as the field. It keeps the ground from picture to picture.",
          at("draw.js"),
          part("6-s2", "draw.js", "// The ground has its own", "const brush"),
        ],
        [
          "Add paintRow. It paints one row with the brush. The loop below it paints everything once at the start.",
          at("draw.js"),
          part(
            "6-s2",
            "draw.js",
            "function paintRow",
            "for (let y = 0; y < ground",
          ),
        ],
        [
          "Now drawGround only paints the row that comes next, and copies the whole picture.",
          at("draw.js"),
          fn("6-s2", "draw.js", "function drawGround"),
        ],
        open(
          "Save, and open index.html.",
          "drawGround is far down in the list now.",
        ),
      ],
      "Take the call of paintRow out of drawGround. The ground never changes again, although the numbers in ground do. Put it back.",
      [
        [
          "The ground is black.",
          "The loop that paints all rows at the start is missing.",
        ],
        [
          "Old bees stay on the ground.",
          "They were drawn with the brush. Only the ground belongs onto the carpet.",
        ],
      ],
      "The same idea helps with a score: only write the text when the number has changed.",
    ],
    quiz(
      "A text shows the number of coins. When do you make it new?",
      "When the number of coins has changed",
      ["In every picture", "Once in a second, even if nothing happened"],
      "Remember the old value, and compare. That is much cheaper than writing.",
      3,
    ),
  ),
  task(
    [
      "Do not draw what nobody sees",
      "Leave out all bees, flowers and grains outside of the view.",
      "The meadow is 16 times as large now, and has 12,000 bees. The view shows only a small part of it.",
      "The same picture, with a small part of the work.",
    ],
    [
      "seen",
      ["Explorer", "draw.js", "seen"],
      CANVAS,
      [
        open(
          "Open index.html. The view flies over the large meadow.",
          "All bees are drawn, also those that are far outside.",
        ),
        [
          "In draw.js, add seen. It answers whether a place is in the view. The 10 is for things that only stick into the picture with one wing.",
          at("draw.js"),
          fn("7-s1", "draw.js", "// Is it in the view"),
        ],
        [
          "Ask it in drawFlowers, before anything is drawn.",
          at("draw.js"),
          part("7-s1", "draw.js", "function drawFlowers", "if (!seen(flower))"),
        ],
        [
          "Ask it for the bees and for the dust, too.",
          at("draw.js"),
          fn("7-s1", "draw.js", "function drawBees"),
        ],
        again(
          "Save, and load the page again.",
          "drawBees, drawFlowers and drawSparks are faster, and the picture is the same.",
        ),
      ],
      "Change the 10 to -40. Now you see the edge at which things are left out. Put the 10 back.",
      [
        [
          "Bees jump into the picture at the edge.",
          "The extra space is smaller than the thing. Large things need more of it.",
        ],
        [
          "Nothing got faster.",
          "seen stands behind the drawing. It has to come first.",
        ],
      ],
      "Engines do this by themselves. It is called culling. But they can only leave out whole things, so do not make one large thing out of a whole level.",
    ],
    quiz(
      "A tree is 200 wide, and its place is its middle. How much extra space does seen need?",
      "At least 100",
      ["10 is enough for everything", "None, because the middle counts"],
      "Else the tree disappears while half of it can still be seen.",
      1,
    ),
  ),
  task(
    [
      "Far away may be simple",
      "Only let bees in the view push each other away.",
      "What cannot be seen may be simpler. But it must go on: the bees outside still fly and eat.",
      "keepApart only works for a small part of the 12,000 bees.",
    ],
    [
      "filter",
      ["Explorer", "bees.js", "keepApart"],
      ARRAY + "/filter",
      [
        [
          "Look at view.js. The view has its own file now, so the step can ask it, too.",
          at("view.js"),
        ],
        open(
          "Open test.html, and write down the time of keepApart.",
          "It is the slowest part again, because there are six times as many bees.",
          "test.html",
        ),
        [
          "In bees.js, make a list of the bees in the view. Only they go into the squares, and only they are pushed.",
          at("bees.js"),
          part(
            "7-s2",
            "bees.js",
            "// Nobody sees whether",
            "for (const a of near)",
          ),
        ],
        again("Save, and load test.html again.", "keepApart is much faster."),
        open("Look at the meadow.", "In the view, nothing has changed."),
      ],
      "Which rules of your own game may be simpler outside of the view? Which ones may not?",
      [
        [
          "Bees sit on top of each other when the view arrives.",
          "They separate after a moment. With a larger edge in seen, that happens before anybody sees it.",
        ],
        [
          "I stop the bees outside completely.",
          "Then the flowers there never get empty, and the meadow is dead when the view comes back.",
        ],
      ],
      "In a game for several players, there is more than one view. Then ask whether a thing is near any of the players.",
    ],
    quiz(
      "What may an enemy skip while it is far away from the player?",
      "Fine movements, such as avoiding its friends",
      ["Losing life when a bomb hits it", "Its place in the world"],
      "The player can find out about results, but not about details.",
      2,
    ),
  ),
  task(
    [
      "A guard for the speed",
      "Write two rules with limits into the test, so that you notice when the game gets slow again.",
      "Games get slow in small steps, over months. A rule finds it on the same day.",
      "Two green lines below the test, and a red one when somebody forgets what nobody sees.",
    ],
    [
      "rules",
      ["Explorer", "test.js", "rules"],
      "Web/API/Document/createElement",
      [
        [
          "In bees.js, count how often two bees are compared.",
          at("bees.js"),
          part("8-s1", "bees.js", "let asked", "asked += 1"),
        ],
        [
          "In test.js, add the rules at the end. Each one has a name, a value and a limit.",
          at("test.js"),
          piece("8-s1", "test.js", "// The rules that", ""),
        ],
        open("Save, and open test.html.", "Two green lines.", "test.html"),
        [
          "Now break something: in bees.js, write const near = bees without the filter, and load the test again.",
          at("bees.js"),
          {
            see: "The comparisons are far above their limit, and the line is red. On a fast computer, the time is still fine.",
          },
        ],
        ["Put the filter back, and look at the test once more.", at("bees.js")],
      ],
      "The comparisons are the same number on every computer. The milliseconds are not. Which rule can you trust more?",
      [
        [
          "The rule with the milliseconds is red on a slow computer.",
          "Choose the limit for the weakest computer that you support, and measure there.",
        ],
        [
          "The limit is exactly today's value.",
          "Then every small change makes it red, and soon nobody looks any more. Leave some room.",
        ],
      ],
      "Teams let such a test run by itself after each change. When it gets red, the change is known, and the search is short.",
    ],
    quiz(
      "Why does the test count comparisons, and not only time?",
      "The number is the same on every computer and in every run",
      ["Counting is faster than a clock", "Time cannot be measured in a test"],
      "Time depends on the computer and on other programs. The number of comparisons depends only on your code.",
      3,
    ),
  ),
  task(
    [
      "Beauty that adapts",
      "Let the game take shadows and dust away when a computer is too slow, and bring them back.",
      "Your players have computers that you never measured. A game that helps itself runs well on more of them.",
      "A meadow that stays smooth on a slow computer, with fewer shadows and less dust.",
    ],
    [
      "quality.js",
      ["Explorer", "quality.js", "adapt"],
      NOW,
      [
        open(
          "Open index.html, and press Slow computer. Now each picture takes five times as long. Wait some seconds, until most of the 300 times are new.",
          "The time is above the budget, and the bees move more slowly.",
        ),
        [
          "Make quality.js. Above 80 percent of the budget, the quality falls by one. It only rises after seven good reports in a row, and only below 40 percent.",
          "Explorer ▸ New File",
          whole("8-s2", "quality.js"),
        ],
        [
          "In index.html, load it after view.js.",
          at("index.html"),
          part("8-s2", "index.html", "view.js", "bees.js"),
        ],
        [
          "In meter.js, call adapt with the usual time, and show the quality. A list of 60 times answers faster than one of 300.",
          at("meter.js"),
          part("8-s2", "meter.js", "adapt(", "Quality"),
        ],
        [
          "In draw.js, shadows need quality 2, and dust needs quality 3.",
          at("draw.js"),
          fn("8-s2", "draw.js", "function draw() {"),
        ],
        again(
          "Save everything, load the page again, and press Slow computer. Later, switch it off.",
          "The quality falls, and comes back after some seconds.",
        ),
      ],
      "Write the 0.4 as 0.8, and switch the slow computer on. The quality jumps up and down. Then put the 0.4 back.",
      [
        [
          "The quality flickers.",
          "Both limits are too close to each other. Leave a large gap between them.",
        ],
        [
          "On a slow computer, players see fewer bees than others.",
          "Never take away what matters for the rules. Only take what is beautiful.",
        ],
      ],
      "Also give players a menu to choose for themselves. Some like shadows more than smooth movement.",
    ],
    quiz(
      "Which of these may the game leave out on a slow computer?",
      "Grass that moves in the wind",
      ["An enemy behind the player", "The sound of a trap"],
      "Everything that helps players to decide has to stay.",
      1,
    ),
  ),
];

export default lessonsOf(course, tasks);
