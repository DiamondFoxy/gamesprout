// Tutorials: Large Worlds in Godot. Shorthand is documented in common.mjs, and
// `second` is the other task of a lesson. Every step was done in Godot 4.8 on
// 27 December 2026 and filmed (scripts/videos/godot). The videos show the same
// steps in the same order. All numbers were measured on one computer.
import * as c from "./worlds.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const gd = (text) => ({
  code: ["gdscript", text.replace(/^\n+/, "").trimEnd()],
});
const lines = (text, from, to) =>
  text
    .split("\n")
    .slice(from - 1, to)
    .join("\n");
/** A part of a script, from one text to the line before another one. */
const from = (text, first, last) => {
  const start = text.indexOf(first);
  const end = last ? text.indexOf(last, start) : text.length;
  if (start < 0 || end < 0) throw Error("Not in the script: " + first);
  return text.slice(start, end);
};
const RUN = "Run bar ▸ Run Current Scene (F6)";
const inspector = (path) => "Inspector ▸ " + path;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "The game shows its numbers in the corner. Yours will differ from ours, so compare only before and after on the same computer",
];
/** What the video shows, and on which computer. */
const ours = (text) => ({
  notes: `In our recording (Ryzen 9 7900X, RTX 5070 Ti, 960 × 540) ${text} Times change a little from run to run, and on an older computer or a phone they are longer.`,
});
const godot = (name, at, docs, steps, check, mistakes, more = {}) => ({
  ...{ name, at: [at], panel: at[0], docs, steps, check, mistakes },
  ...more,
});
const quiz = (question, right, wrong, why, place = 2) => [
  "choice",
  question,
  [right, ...wrong],
  0,
  why,
  place,
];
const editor = { panel: "Script editor" };

const course = {
  "large-worlds-in-godot-1": {
    task: "Build only what is near",
    goal: "Cut a 2D world into chunks, and keep only those around the hero.",
    why: "No computer can hold a whole world at once. Nearly every large game works with chunks.",
    result: "A 2D world without an end, from about 50 chunks.",
    pre: [...pre, "Move the hero with the arrow keys"],
    godot: godot(
      "Chunks",
      ["Script", "world.gd"],
      D + "tutorials/performance/index.html",
      [
        [
          "Press F6 and walk.",
          RUN,
          { see: "2500 chunks, and a very long frame." },
        ],
        [
          "Open world.gd and replace WORLD by NEAR.",
          "Script ▸ world.gd",
          gd("const NEAR := 3"),
        ],
        [
          "Delete _ready. The world is no longer built at the start.",
          "Script ▸ world.gd",
        ],
        [
          "Find the chunk below the hero, add what is missing around it, and remove what is far away.",
          "Script ▸ world.gd ▸ _process",
          gd(from(c.near2D, "func _process", "\nfunc _init")),
        ],
        [
          "Press F6 and walk for a while.",
          RUN,
          { see: "About 50 chunks, wherever you go." },
        ],
      ],
      "You never see an edge, also when you walk diagonally.",
      [
        [
          "I see empty places at the edge.",
          "NEAR is too small for your window. Raise it by one.",
        ],
        [
          "The world is different each time.",
          "Every chunk has to be made from its place alone. Do not use randf without a fixed seed.",
        ],
      ],
      { ...editor, ...ours("the frame went from about 13 to 0.7 ms.") },
    ),
    q: quiz(
      "What does a chunk need to know so that it always looks the same?",
      "Its place in the world",
      ["The time of day", "How many chunks there are"],
      "Noise gives the same value for the same place every time. So nothing has to be stored.",
    ),
    second: {
      task: "Let the world remember",
      goal: "Keep collected gems collected, also when their chunk was removed.",
      why: "Players feel cheated when a chest is full again behind the next hill. The world must not forget what they did.",
      result: "A gem that stays taken.",
      pre: [...pre, "Move the hero with the arrow keys"],
      godot: godot(
        "Remember changes",
        ["Script", "world.gd"],
        D + "classes/class_dictionary.html",
        [
          [
            "Press F6, take a gem, walk five screens away and come back.",
            RUN,
            { see: "The gem is there again." },
          ],
          [
            "Open world.gd and add a dictionary.",
            "Script ▸ world.gd",
            gd("var taken := {}"),
          ],
          [
            "Hide the gem when a chunk is built whose gem was taken.",
            "Script ▸ world.gd ▸ end of add_chunk",
            gd(
              '\tif taken.has(place):\n\t\tchunk.get_node("Gem").visible = false',
            ),
          ],
          [
            "Write down each gem that is taken.",
            "Script ▸ world.gd ▸ collect",
            gd("\t\t\ttaken[place] = true"),
          ],
          [
            "Press F6 and go the same way again.",
            RUN,
            { see: "Its place stays empty, and it is counted once." },
          ],
        ],
        "Every gem can be counted only once.",
        [
          [
            "Everything is back after a restart.",
            "The dictionary lives only as long as the game. Save it to a file, as in the course GDScript for Beginners.",
          ],
          [
            "Chunks have more than one gem.",
            "Then use the place of the gem as the key, and not the place of the chunk.",
          ],
        ],
        editor,
      ),
      q: quiz(
        "What belongs into a save file of an endless world?",
        "The seed, and what the player has changed",
        ["All chunks with all tiles", "Only the place of the player"],
        "Everything that nobody touched can be built again. This keeps save files small.",
        3,
      ),
    },
  },

  "large-worlds-in-godot-2": {
    task: "Grow mountains from noise",
    goal: "Turn a flat square into a land with hills, rocks and snow.",
    why: "Nobody can draw a world of a hundred square kilometres by hand. Noise gives you a first version in a second.",
    result: "A land with green valleys and white mountains.",
    pre: [pre[0]],
    godot: godot(
      "FastNoiseLite",
      ["Script", "land.gd"],
      D + "classes/class_fastnoiselite.html",
      [
        ["Press F6.", RUN, { see: "A flat, green square." }],
        [
          "Open land.gd and add two noises.",
          "Script ▸ land.gd",
          gd(from(c.hillyLand, "var hills", "\nfunc _ready")),
        ],
        [
          "Work out the height from both. maxf lets the mountains begin above 0.",
          "Script ▸ land.gd ▸ height",
          gd(from(c.hillyLand, "func height", "\nfunc color")),
        ],
        [
          "Choose the color by the height.",
          "Script ▸ land.gd ▸ color",
          gd(from(c.hillyLand, "func color")),
        ],
        [
          "Press F6 again.",
          RUN,
          { see: "Mountains, with the same number of triangles." },
        ],
      ],
      "Change the seeds, and you get another land each time.",
      [
        [
          "The land looks like needles.",
          "frequency is too high. Smaller values make wider hills.",
        ],
        [
          "The land is still nearly flat.",
          "The noise only gives values between about −1 and 1. Multiply it by the height that you want.",
        ],
      ],
      editor,
    ),
    q: quiz(
      "Why two noises instead of one?",
      "One makes the large shapes, and the other one the small ones",
      ["One is for x, and the other one for z", "Godot needs a pair"],
      "Real landscapes have large and small shapes at once. Many games add up four or more noises.",
    ),
    second: {
      task: "Make the land solid",
      goal: "Give the hills a shape for the physics.",
      why: "Players have to stand on the land. A shape from triangles would work, but there is a better one for heights.",
      result: "Balls that roll down into the valleys.",
      pre: [pre[0]],
      godot: godot(
        "HeightMapShape3D",
        ["Script", "valley.gd"],
        D + "classes/class_heightmapshape3d.html",
        [
          [
            "Press F6 and watch the balls.",
            RUN,
            { see: "They fall through the hills." },
          ],
          [
            "Open valley.gd. The heights are already collected in a list.",
            "Script ▸ valley.gd ▸ _ready",
          ],
          [
            "Make a shape from them, and put it into a body.",
            "Script ▸ valley.gd ▸ end of _ready",
            gd(from(c.valleyShape, "\tvar shape :=")),
          ],
          [
            "Press F6 again.",
            RUN,
            { see: "The balls roll downhill and stay in the valleys." },
          ],
        ],
        "No ball sinks in, and none floats.",
        [
          [
            "The shape is moved to the side.",
            "The middle of the shape lies at 0. The picture has to be centred in the same way.",
          ],
          [
            "Godot reports a wrong size.",
            "The list needs map_width times map_depth values, one more than there are squares on each side.",
          ],
        ],
        editor,
      ),
      q: quiz(
        "64 squares lie side by side. How many heights are in one row?",
        "65",
        ["64", "128"],
        "Each square has a corner on both sides. This is the most common mistake with terrain.",
        3,
      ),
    },
  },

  "large-worlds-in-godot-3": {
    task: "Build in the background",
    goal: "Let another thread build new chunks while the game goes on.",
    why: "One slow frame is felt more than a slightly lower average. New chunks are the most common reason for it.",
    result: "A smooth flight over an endless land.",
    pre,
    godot: godot(
      "WorkerThreadPool",
      ["Script", "land.gd"],
      D + "classes/class_workerthreadpool.html",
      [
        [
          "Press F6 and wait for the flight.",
          RUN,
          { see: "It jerks each time a new row begins." },
        ],
        [
          "Open land.gd and find order. It builds the chunk at once.",
          "Script ▸ land.gd ▸ order",
        ],
        [
          "Add a list of running tasks, and tidy it up in each frame.",
          "Script ▸ land.gd ▸ above _ready, and at the beginning of _process",
          gd(
            "var tasks: Array[int] = []\n\n# at the beginning of _process:\n" +
              from(c.landThreads, "\tfor task in", "\tvar camera"),
          ),
        ],
        [
          "Hand the work over. Only the game itself may add nodes, so show_chunk is called deferred.",
          "Script ▸ land.gd ▸ order",
          gd(from(c.landThreads, "func order", "\nfunc show_chunk")),
        ],
        [
          "Press F6 again.",
          RUN,
          { see: "The longest frame is many times shorter." },
        ],
      ],
      "The flight is smooth, and new land still appears in time.",
      [
        [
          "The game crashes at random.",
          "The thread touches nodes of the scene. It may only work with its own values, and hand over the result.",
        ],
        [
          "I see holes in front of me.",
          "The chunks are ready too late. Raise NEAR, so that they are ordered earlier.",
        ],
      ],
      { ...editor, ...ours("the longest frame went from about 50 to 3 ms.") },
    ),
    q: quiz(
      "What may a thread not do by itself?",
      "Add nodes to the running scene",
      ["Work with numbers", "Build a mesh"],
      "The scene belongs to the main thread. call_deferred lets it do the last step.",
    ),
    second: {
      task: "Work in small portions",
      goal: "Plant trees for one millisecond in each frame, instead of all at once.",
      why: "Some work cannot move to another thread. Then it helps to spread it over several frames.",
      result: "A forest that grows in without a long stop.",
      pre,
      godot: godot(
        "A budget of time",
        ["Script", "forest.gd"],
        D + "classes/class_time.html",
        [
          [
            "Press F6 and read the longest frame.",
            RUN,
            { see: "Each new row plants hundreds of trees at once." },
          ],
          [
            "Open forest.gd and add a list for the work.",
            "Script ▸ forest.gd",
            gd("var jobs: Array[Callable] = []"),
          ],
          [
            "Write a function that works until a millisecond is over.",
            "Script ▸ forest.gd ▸ at the end",
            gd(from(c.forestInTurns, "func work")),
          ],
          [
            "Write each tree onto the list instead of planting it, and call work in each frame.",
            "Script ▸ forest.gd ▸ order, and the beginning of _process",
            gd(
              "\t\tjobs.append(plant.bind(chunk))\n\n# at the beginning of _process:\n\twork()",
            ),
          ],
          [
            "Press F6 again.",
            RUN,
            { see: "The longest frame is much shorter." },
          ],
        ],
        "Trees far away appear a little later, and nobody notices.",
        [
          [
            "Near trees appear too late.",
            "pop_back takes the newest work first. Sort the list by distance, or raise the budget.",
          ],
          [
            "An error says that the chunk was freed.",
            "The chunk is gone before its trees were planted. is_instance_valid checks this.",
          ],
        ],
        { ...editor, ...ours("the longest frame went from about 12 to 5 ms.") },
      ),
      q: quiz(
        "Why a budget in milliseconds, and not “20 trees in each frame”?",
        "It fits to fast and to slow computers",
        ["Trees cannot be counted", "It plants more trees"],
        "A fast computer plants more in a millisecond. The frame stays equally short on both.",
        3,
      ),
    },
  },

  "large-worlds-in-godot-4": {
    task: "Make distant land coarser",
    goal: "Give chunks fewer squares, the further away they are.",
    why: "Most of a landscape is far away. That is where most triangles are wasted.",
    result: "The same view with a third of the triangles.",
    pre,
    godot: godot(
      "Terrain LOD",
      ["Script", "view.gd"],
      D + "tutorials/3d/mesh_lod.html",
      [
        ["Press F6 and read the triangles.", RUN, { see: "About 220,000." }],
        [
          "Open view.gd. squares always answers 32.",
          "Script ▸ view.gd ▸ squares",
        ],
        [
          "Let the answer depend on the distance.",
          "Script ▸ view.gd ▸ squares",
          gd(from(c.viewCoarse, "func squares", "\nfunc build")),
        ],
        [
          "Press F6 again and compare the hills.",
          RUN,
          { see: "About 74,000 triangles." },
        ],
      ],
      "You find it hard to say which picture is which.",
      [
        [
          "I see thin gaps between the chunks.",
          "A fine edge and a coarse one do not fit exactly. Let the edge of each chunk hang down a little, like a skirt.",
        ],
        [
          "Chunks change visibly when I come closer.",
          "Choose larger distances, and build the finer chunk before you remove the coarse one.",
        ],
      ],
      {
        ...editor,
        ...ours(
          "the triangles went from 221,424 to 74,348. The graphics card is so fast that its time hardly changed.",
        ),
      },
    ),
    q: quiz(
      "A chunk has half as many squares on each side. How many triangles are left?",
      "A quarter",
      ["Half", "A tenth"],
      "Half of the columns and half of the rows. This is why coarser land saves so much.",
      3,
    ),
    second: {
      task: "Hide the end of the world",
      goal: "Use fog, so that nobody sees where the land ends.",
      why: "Every world ends somewhere. Fog makes the end look like distance.",
      result: "Hills that disappear softly.",
      pre,
      godot: godot(
        "Fog and Far",
        ["Inspector", "Environment", "Fog"],
        D + "tutorials/3d/environment_and_post_processing.html",
        [
          [
            "Press F6 and look behind the last hills.",
            RUN,
            { see: "The land ends in the dark." },
          ],
          [
            "Select World, click Environment, and switch Fog on.",
            inspector("Environment ▸ Fog"),
          ],
          [
            "Set Mode to Depth, Light Color to a3a8ad, Depth Begin to 60 and Depth End to 170.",
            inspector("Environment ▸ Fog"),
          ],
          [
            "Select Camera and set Far to 180. Nothing behind it is drawn.",
            inspector("Far"),
          ],
          [
            "Press F6 again.",
            RUN,
            { see: "The last hills fade into the sky." },
          ],
        ],
        "There is no line between the land and the sky.",
        [
          [
            "The fog has another color than the sky.",
            "Take the color of the sky at the horizon, or raise Sky Affect.",
          ],
          [
            "Hills are cut off.",
            "Far of the camera is smaller than Depth End. It has to be a little larger.",
          ],
        ],
        {
          notes:
            "Here the fog is for the eye. In our small scene, the numbers did not change. In a large world, everything behind Far is saved.",
        },
      ),
      q: quiz(
        "Which number should be larger: Depth End or Far?",
        "Far",
        ["Depth End", "They must be equal to 0"],
        "First the fog has to hide everything. Only then may the camera stop drawing.",
      ),
    },
  },

  "large-worlds-in-godot-5": {
    task: "Show grass only nearby",
    goal: "Let the grass of far chunks disappear.",
    why: "Grass makes a world alive, and it is often the most expensive part of the picture.",
    result: "A meadow with a fifth of the triangles.",
    pre,
    godot: godot(
      "Foliage and Visibility Range",
      ["Script", "meadow.gd"],
      D + "tutorials/3d/visibility_ranges.html",
      [
        [
          "Press F6 and look at Graphics card.",
          RUN,
          { see: "12 million triangles." },
        ],
        [
          "Open meadow.gd. Each chunk has a MultiMesh of its own.",
          "Script ▸ meadow.gd ▸ _ready",
        ],
        [
          "Let each of them end at 60 metres.",
          "Script ▸ meadow.gd ▸ above add_child",
          gd("\t\tgrass.visibility_range_end = 60.0"),
        ],
        ["Press F6 again.", RUN, { see: "About 2.4 million triangles." }],
      ],
      "You have to look for the border to find it.",
      [
        [
          "Grass jumps into the picture.",
          "Set visibility_range_end_margin and Fade Mode, so that it grows in softly.",
        ],
        [
          "The border is a clear line.",
          "Give the ground nearly the color of the grass.",
        ],
      ],
      {
        ...editor,
        ...ours("the graphics card went from about 6.1 to 0.8 ms."),
      },
    ),
    q: quiz(
      "Why is the meadow cut into chunks here?",
      "Only then can its far parts disappear while the near ones stay",
      ["A MultiMesh holds only 4000 blades", "Chunks have a nicer color"],
      "A MultiMesh is one thing: it is there or not. Smaller ones give you more control.",
    ),
    second: {
      task: "Use sparks again",
      goal: "Hide things and use them again, instead of deleting and making them.",
      why: "Making a node costs more than moving one. With hundreds in a second, this is felt.",
      result: "The same sparks for less than half of the time.",
      pre,
      godot: godot(
        "Object pooling",
        ["Script", "sparks.gd"],
        D + "tutorials/performance/cpu_optimization.html",
        [
          [
            "Press F6 and read “Sparks”.",
            RUN,
            {
              see: "Making and deleting takes a few milliseconds in each step.",
            },
          ],
          [
            "Open sparks.gd and add a list for sparks that wait.",
            "Script ▸ sparks.gd",
            gd("var waiting: Array[Node3D] = []"),
          ],
          [
            "In take, use a waiting one first.",
            "Script ▸ sparks.gd ▸ beginning of take",
            gd(
              "\tif waiting:\n\t\tvar old: Node3D = waiting.pop_back()\n\t\told.visible = true\n\t\treturn old",
            ),
          ],
          [
            "In give, hide the spark and put it into the list.",
            "Script ▸ sparks.gd ▸ give",
            gd("\tspark.visible = false\n\twaiting.append(spark)"),
          ],
          ["Press F6 again.", RUN, { see: "Less than half of the time." }],
        ],
        "The sparks look exactly as before.",
        [
          [
            "Old sparks have strange values.",
            "A used thing keeps everything: color, speed, size. Set all of it back in take.",
          ],
          [
            "Hidden things still hit something.",
            "visible only hides the picture. Switch the shape and the script off, too.",
          ],
        ],
        { ...editor, ...ours("the sparks went from about 4.6 to 2 ms.") },
      ),
      q: quiz(
        "Where is a pool not worth it?",
        "For the three doors of a house",
        ["For the bullets of a machine gun", "For the drops of a fountain"],
        "A pool makes the code longer. Use it only where many things come and go all the time.",
        3,
      ),
    },
  },

  "large-worlds-in-godot-6": {
    task: "Bring the world to the player",
    goal: "Move the world back to the middle when the player is far away.",
    why: "Numbers have only a limited number of digits. Far from the middle, things begin to shake and to fall apart.",
    result: "A robot that is whole again, 10,000 kilometres away.",
    pre: [pre[0]],
    godot: godot(
      "Floating origin",
      ["Script", "far.gd"],
      D + "tutorials/physics/large_world_coordinates.html",
      [
        [
          "Press F6 and look closely at the robot.",
          RUN,
          { see: "Its parts are at wrong places, and it jumps." },
        ],
        [
          "Open far.gd. The player stands at 10,000,000 metres.",
          "Script ▸ far.gd ▸ _ready",
        ],
        [
          "Write a function that moves all 3D things by the same way.",
          "Script ▸ far.gd ▸ at the end",
          gd(from(c.shifts, "func move_world")),
        ],
        [
          "Call it when the player is more than 1000 metres away from the middle.",
          "Script ▸ far.gd ▸ _process",
          gd(
            "\tif $Player.position.length() > 1000.0:\n\t\tmove_world(-$Player.position)",
          ),
        ],
        [
          "Press F6 again.",
          RUN,
          { see: "The robot is whole and turns smoothly." },
        ],
      ],
      "The distance from the middle stays small.",
      [
        [
          "Everything jumps once.",
          "Something was forgotten and did not move along, for example the camera or particles.",
        ],
        [
          "How do I know where the player really is?",
          "Add up all moves in a variable of your own, best with whole numbers.",
        ],
      ],
      {
        ...editor,
        notes:
          "Godot can also be built with double precision for very large worlds. The usual version, which you download, uses single precision.",
      },
    ),
    q: quiz(
      "Why does the robot fall apart so far away?",
      "The number has no digits left for centimetres",
      ["The camera cannot see so far", "The physics is switched off"],
      "About seven digits are stored. At 10,000,000 metres, the last one is a whole metre.",
    ),
    second: {
      task: "Let far things rest",
      goal: "Freeze moving bodies that are far away from the camera.",
      why: "The physics works for everything that moves, also for things that nobody sees.",
      result: "Balls that only move near the camera.",
      pre,
      godot: godot(
        "Freeze",
        ["Script", "bowls.gd"],
        D + "classes/class_rigidbody3d.html",
        [
          [
            "Press F6 and read “Moving” and “Physics”.",
            RUN,
            { see: "700 balls are moving." },
          ],
          [
            "Open bowls.gd and find the loop over all balls.",
            "Script ▸ bowls.gd ▸ _physics_process",
          ],
          [
            "Freeze each ball that is more than 40 metres away.",
            "Script ▸ bowls.gd ▸ beginning of the loop",
            gd(
              '\t\tball.freeze = $"../Camera".position.distance_to(ball.position) > 40.0',
            ),
          ],
          ["Press F6 again.", RUN, { see: "Fewer than 200 are moving." }],
        ],
        "The balls near you roll as before.",
        [
          [
            "A frozen ball hangs in the air.",
            "It stopped in the middle of a jump. Let it fall for a moment, or freeze it only when it is slow.",
          ],
          [
            "It does not get faster.",
            "Your bodies are asleep already. Godot does this by itself when something lies still.",
          ],
        ],
        { ...editor, ...ours("the physics went from about 6.3 to 1.6 ms.") },
      ),
      q: quiz(
        "Which body costs nothing, even without freeze?",
        "A crate that lies still",
        ["A ball that rolls", "A flag that a script moves"],
        "Bodies that rest fall asleep until something touches them.",
        3,
      ),
    },
  },

  "large-worlds-in-godot-7": {
    task: "Let villagers live by distance",
    goal: "Work out near characters in every frame, and far ones only now and then.",
    why: "A living world has thousands of characters. But the player only looks at a few of them.",
    result: "2000 villagers for a fraction of the time.",
    pre,
    godot: godot(
      "Simulation distance",
      ["Script", "people.gd"],
      D + "tutorials/performance/cpu_optimization.html",
      [
        [
          "Press F6 and read “Villagers”.",
          RUN,
          { see: "They need most of the frame." },
        ],
        [
          "Open people.gd. All of them live in every frame.",
          "Script ▸ people.gd ▸ _process",
        ],
        [
          "Let the far ones live in every 30th frame, with 30 times the delta.",
          "Script ▸ people.gd ▸ _process",
          gd(from(c.peopleNear, "\t\tvar far", "\tusual")),
        ],
        ["Press F6 again.", RUN, { see: "Less than half of the time." }],
      ],
      "The villagers in front of you walk smoothly.",
      [
        [
          "Far villagers are too slow.",
          "delta was not multiplied by 30, so they walk only a thirtieth of the way.",
        ],
        [
          "I see them jump.",
          "40 metres are too near for your game. Add a middle step, for example every 5th frame up to 80 metres.",
        ],
      ],
      { ...editor, ...ours("the villagers went from about 15 to 3 ms.") },
    ),
    q: quiz(
      "What is the + i in the check for?",
      "So that not all far villagers live in the same frame",
      ["So that they walk faster", "So that each gets a name"],
      "Without it, every 30th frame would be very long, and the game would jerk.",
      3,
    ),
    second: {
      task: "Find ways less often",
      goal: "Let 400 guards look for a new way twice in a second.",
      why: "Finding a way around walls is a lot of work. The answer from half a second ago is nearly always good enough.",
      result: "Guards who still find you, for a small part of the time.",
      pre,
      godot: godot(
        "NavigationServer3D",
        ["Script", "guards.gd"],
        D + "tutorials/navigation/navigation_optimizing_performance.html",
        [
          [
            "Press F6 and read “Finding ways”.",
            RUN,
            { see: "400 ways are found 60 times in a second." },
          ],
          [
            "Open guards.gd and find the loop with find.",
            "Script ▸ guards.gd ▸ _physics_process",
          ],
          [
            "Let each guard look only in every 30th step.",
            "Script ▸ guards.gd ▸ _physics_process",
            gd(from(c.guardsSometimes, "\t\tif (Engine", "\tusual")),
          ],
          [
            "Press F6 again.",
            RUN,
            { see: "A small part of the time, and they still reach the cube." },
          ],
        ],
        "The guards walk around the walls and follow the cube.",
        [
          [
            "Guards run into a wall.",
            "The wall was moved, but the navigation mesh is old. Bake it again.",
          ],
          [
            "They react too late.",
            "Let guards who are near the player look more often than the others.",
          ],
        ],
        { ...editor, ...ours("finding ways went from about 2.4 to 0.2 ms.") },
      ),
      q: quiz(
        "Which guard should look for a new way most often?",
        "The one who is nearest to the player",
        ["The one who is furthest away", "The one who sleeps"],
        "Near the player, a wrong step is seen at once. Far away, an old way is fine.",
      ),
    },
  },

  "large-worlds-in-godot-8": {
    task: "Give memory a budget",
    goal: "Keep only the newest maps, and forget the oldest ones.",
    why: "What is loaded has to go away again. Otherwise each game crashes at some point, only later on a large computer.",
    result: "Memory that grows and then stands still.",
    pre,
    godot: godot(
      "Memory budget",
      ["Script", "maps.gd"],
      D + "classes/class_performance.html",
      [
        [
          "Press F6 and watch Pictures in memory.",
          RUN,
          { see: "The number grows with every map." },
        ],
        [
          "Open maps.gd. Each map has 1024 by 1024 points, which are 4 megabytes.",
          "Script ▸ maps.gd ▸ draw_map",
        ],
        [
          "When there are more than 8, free the oldest one and take it out of the list.",
          "Script ▸ maps.gd ▸ _process",
          gd(from(c.mapsFew, "\tif maps.size()", '\t$"../Hud')),
        ],
        ["Press F6 again.", RUN, { see: "It stops at 8 maps." }],
      ],
      "The number stays the same, however long you fly.",
      [
        [
          "The memory still grows.",
          "Something else holds the picture, for example a variable or an array. It is only freed when nobody uses it.",
        ],
        [
          "Maps disappear in front of me.",
          "The budget is smaller than what the camera sees. Raise it, or make the maps smaller.",
        ],
      ],
      {
        ...editor,
        ...ours("the pictures in memory ended at about 113 instead of 181 MB."),
      },
    ),
    q: quiz(
      "How do you find the right budget?",
      "Test on the weakest device that you want to support",
      [
        "Take all memory of your own computer",
        "Ask the graphics card at night",
      ],
      "Other programs need memory as well. Leave clearly more room than you think you need.",
      3,
    ),
    second: {
      task: "Load once, not again and again",
      goal: "Use two borders for loading and removing a village.",
      why: "Players often walk along a border. With only one, everything is loaded again and again.",
      result: "A village that is loaded once.",
      pre: [pre[0]],
      godot: godot(
        "Two borders (hysteresis)",
        ["Script", "border.gd"],
        D + "tutorials/io/background_loading.html",
        [
          [
            "Press F6 and watch “Loaded”.",
            RUN,
            { see: "The village comes and goes." },
          ],
          [
            "Open border.gd. LOAD and REMOVE have the same value.",
            "Script ▸ border.gd",
          ],
          [
            "Remove the village only at 30 metres.",
            "Script ▸ border.gd",
            gd("const REMOVE := 30.0"),
          ],
          ["Press F6 again.", RUN, { see: "Loaded: 1 times." }],
        ],
        "The village stays while the ball walks back and forth.",
        [
          [
            "The village is never removed.",
            "The player does not go further than REMOVE. This is fine, as long as the memory is enough.",
          ],
          [
            "Loading still jerks once.",
            "Load in the background with load_threaded_request. The course Optimization in Godot shows it.",
          ],
        ],
        editor,
      ),
      q: quiz(
        "Which pair of borders is a good choice?",
        "Load at 100 metres, remove at 130",
        ["Load at 100, remove at 100", "Load at 130, remove at 100"],
        "Between the two borders nothing happens. With the last pair, the village would be removed as soon as it is loaded.",
        3,
      ),
    },
  },

  "large-worlds-in-godot-9": {
    task: "Light a whole city",
    goal: "Let lamps and their shadows fade with the distance.",
    why: "At night, a city needs hundreds of lights. Shadows are the most expensive part of them.",
    result: "400 lamps, and only the near ones cost something.",
    pre,
    godot: godot(
      "Distance Fade",
      ["Inspector", "Distance Fade"],
      D + "classes/class_light3d.html",
      [
        [
          "Press F6 and look at Graphics card.",
          RUN,
          { see: "400 lamps with shadows." },
        ],
        [
          "Double-click lamp.tscn and select Light.",
          "FileSystem dock ▸ lamp.tscn",
        ],
        [
          "Switch Distance Fade on. Leave Begin at 40, and set Shadow to 25.",
          inspector("Distance Fade"),
        ],
        [
          "Save, go back to main and press F6.",
          RUN,
          { see: "Less work, and still a glowing city." },
        ],
      ],
      "The street near you has shadows as before.",
      [
        [
          "The far streets are dark now.",
          "Let the bulb glow with an emissive material, as here. It costs nearly nothing.",
        ],
        [
          "Shadows disappear visibly.",
          "Raise Shadow a little. It should be smaller than Begin.",
        ],
      ],
      ours("the graphics card went from about 0.64 to 0.38 ms."),
    ),
    q: quiz(
      "Why does the city still glow far away?",
      "The bulbs have a material that shines by itself",
      ["The lamps are never switched off", "The sky reflects them"],
      "A glowing material is only a color. It does not light up other things, but from far away nobody misses that.",
    ),
    second: {
      task: "Measure a whole ride",
      goal: "Record ten seconds of a flight, and show the average, the worst percent and the longest frame.",
      why: "An average hides jerks. With three numbers and the same ride each time, you can compare honestly.",
      result: "A small test that you can use for every world.",
      pre,
      godot: godot(
        "Frame-time analysis",
        ["Script", "ride.gd"],
        D + "classes/class_performance.html",
        [
          [
            "Press F6 and look at Frame.",
            RUN,
            { see: "A short time, although the flight jerks." },
          ],
          [
            "Add a Node named Ride to Main, with a script without a template. Write down the time of each frame.",
            "Script ▸ ride.gd",
            gd(lines(c.ride, 3, 10)),
          ],
          [
            "After each hundred frames, sort the times and work out average and worst percent.",
            "Script ▸ ride.gd ▸ _process",
            gd(lines(c.ride, 11, 15)),
          ],
          [
            "Show all three values.",
            "Script ▸ ride.gd ▸ _process",
            gd(lines(c.ride, 16, 17)),
          ],
          [
            "Press F6 and wait for ten seconds.",
            RUN,
            {
              see: "A very good average, and a longest frame that is many times longer.",
            },
          ],
        ],
        "Two runs in a row give similar numbers.",
        [
          [
            "The first second ruins everything.",
            "Loading does not belong to the ride. The script begins to count after one second.",
          ],
          [
            "The numbers differ from run to run.",
            "Close other programs, and take the middle of three runs.",
          ],
        ],
        {
          ...editor,
          ...ours(
            "the average was 0.59 ms, the worst percent 1.39 ms, and the longest frame 46 ms.",
          ),
        },
      ),
      q: quiz(
        "Average 2 ms, longest frame 80 ms. What does the player feel?",
        "Jerks",
        ["A perfectly smooth game", "Nothing at all"],
        "80 ms are five missing pictures at 60 pictures in a second. Everybody sees this.",
        3,
      ),
    },
  },
};

export default Object.fromEntries(
  Object.entries(course).map(([id, { second, ...lesson }]) => [
    id,
    {
      engines: ["godot"],
      ...lesson,
      second: { engines: ["godot"], ...second },
    },
  ]),
);
