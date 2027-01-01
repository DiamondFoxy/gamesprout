// Tutorials: Tower Defense in Godot. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 2 January 2027 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./snails.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const CLASS = "classes/class_";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const tree = (...names) => ["Scene", ...names].join(" ▸ ");
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You know variables, functions and signals, for example from GDScript for Beginners",
];
/** Lines of a finished file, from one text to another one. */
const code = (task, name, first, last = first) => {
  const rows = c.projects[task].end[name].trimEnd().split("\n");
  const a = rows.findIndex((row) => row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last));
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${name}: ${first} … ${last}`);
  return { code: ["gdscript", rows.slice(a, b + 1).join("\n")] };
};
const guide = (name, at, docs, steps, check, mistakes, notes) => ({
  ...{ name, at: [at], panel: at[0], docs: D + docs, steps, check, mistakes },
  ...(notes ? { notes } : {}),
});
const task = ([title, goal, why, result], godot, q) => ({
  ...{ task: title, goal, why, result, engines: ["godot"], pre, godot, q },
});

const tasks = [
  task(
    [
      "A way to the lettuce",
      "Draw a path, and let a snail crawl along it.",
      "In a tower defense game, the enemies never think. They follow one way, and everybody can see it. So the whole game is about places and time.",
      "A snail that takes every turn.",
    ],
    guide(
      "Path2D",
      ["Scene", "Path"],
      CLASS + "path2d.html",
      [
        [
          "Open main.tscn. Add a Path2D to Main, and call it Path.",
          tree("Main", "Add Child Node"),
        ],
        [
          "Press Add Point in the toolbar above the garden. Click the corners of the way, from the left edge to the lettuce.",
          "2D toolbar ▸ Add Point",
          { see: "A thin line along the way." },
        ],
        [
          "Add a PathFollow2D below Path, and call it Snail. Switch Loop off. Add a Sprite2D below Snail, and drag snail.svg into its Texture.",
          "Inspector ▸ Loop",
        ],
        [
          "Attach a script to Snail. progress is how far it has come on the path, in pixels.",
          script("snail.gd"),
          code("1-s1", "snail.gd", "@export var speed", "progress"),
        ],
        [
          "Run the scene.",
          RUN,
          { see: "The snail turns by itself at each corner." },
        ],
      ],
      "Select Path, and pull one corner to another place. The snail follows without any change in the code.",
      [
        [
          "The snail sits in the corner at the top left.",
          "Path has no points yet. Select Path, press Add Point, and click the corners.",
        ],
        [
          "The snail begins again and again.",
          "Loop is still on. Switch it off in the Inspector of Snail.",
        ],
      ],
    ),
    quiz(
      "What does progress of a PathFollow2D say?",
      "How many pixels it has come along the path",
      ["How much health it has", "How many corners are left"],
      "You only make this number larger. The node finds its place and its angle.",
      4,
    ),
  ),
  task(
    [
      "More and more snails",
      "Send a snail every 1.4 seconds, and count what they eat.",
      "A danger needs a price. Ten leaves are a price that everybody understands at a glance.",
      "A row of snails, and a lettuce that gets smaller.",
    ],
    guide(
      "Timer",
      ["Scene", "Main", "Clock"],
      CLASS + "timer.html",
      [
        [
          "Delete Snail below Path. snail.tscn is ready as a scene of its own.",
          tree("Path", "Snail"),
        ],
        [
          "In snail.gd, say that the snail has arrived, and remove it.",
          script("snail.gd"),
          code("1-s2", "snail.gd", "if progress_ratio", "queue_free"),
        ],
        [
          "Add a Timer to Main, and call it Clock. Set Wait Time to 1.4, and switch Autostart on.",
          "Inspector ▸ Autostart",
        ],
        [
          "Attach a script to Main. It sends a snail each time the clock rings, and counts the leaves.",
          script("main.gd"),
          code("1-s2", "main.gd", "var leaves", "Leaves.text"),
        ],
        [
          "Run the scene, and wait until the first ones arrive.",
          RUN,
          { see: "Leaves: 9" },
        ],
      ],
      "Set Wait Time to 0.3. How does the same garden feel now?",
      [
        [
          "No snails come.",
          "Is Autostart on? Without it, the clock stands still.",
        ],
        [
          "The leaves never get fewer.",
          "signal arrived has to stand at the top of snail.gd, and main.gd has to connect it in send.",
        ],
      ],
    ),
    quiz(
      "What is progress_ratio at the end of the path?",
      "1",
      ["100", "The length of the path in pixels"],
      "It runs from 0 to 1, whatever the length of the path is.",
      2,
    ),
  ),
  task(
    [
      "A frog that looks",
      "Let a frog find the most dangerous snail, and turn to it.",
      "A tower has to choose. The choice “whoever is farthest” is the one that players expect, because it saves the lettuce.",
      "A frog whose eyes follow a snail.",
    ],
    guide(
      "get_nodes_in_group",
      ["Script", "tower.gd", "find_target"],
      "tutorials/scripting/groups.html",
      [
        [
          "In snail.gd, let each snail join the group snails.",
          script("snail.gd"),
          code("2-s1", "snail.gd", "func _ready", "add_to_group"),
        ],
        [
          "Attach a script to Frog, and call it tower.gd. reach says how far it can see.",
          script("tower.gd"),
          code("2-s1", "tower.gd", "@export var reach"),
        ],
        [
          "In each picture, look for a target, and turn to it.",
          script("tower.gd", "_process"),
          code("2-s1", "tower.gd", "func _process", "angle_to_point"),
        ],
        [
          "Go through all snails. Leave out those that are too far away, and keep the one with the largest progress.",
          script("tower.gd", "find_target"),
          code("2-s1", "tower.gd", "func find_target", "return best"),
        ],
        [
          "Run the scene, and watch the eyes of the frog.",
          RUN,
          { see: "It changes its target when a snail leaves its reach." },
        ],
      ],
      "Turn the > into a <. Now the frog likes the last snail. Would you want such a frog?",
      [
        [
          "The frog looks into a wrong direction.",
          "The picture has to look to the right. This is angle 0 in Godot.",
        ],
        [
          "Nothing turns.",
          "Did the snails join the group? The name has to be the same in both scripts.",
        ],
      ],
    ),
    quiz(
      "Three snails are in reach. Which one does the frog take?",
      "The one that has come the farthest",
      ["The nearest one", "The one that came last"],
      "It is the next one to reach the lettuce.",
      4,
    ),
  ),
  task(
    [
      "Pebbles and health",
      "Let the frog throw pebbles until the snail has no health left.",
      "A hit that takes something away is more exciting than one that removes at once. The bar shows that every pebble counts.",
      "Snails that need three hits.",
    ],
    guide(
      "is_instance_valid",
      ["Script", "pebble.gd"],
      "classes/class_%40globalscope.html",
      [
        [
          "In snail.gd, add health, and show it in Bar. hit takes some of it away.",
          script("snail.gd"),
          code("2-s2", "snail.gd", "func hit", "queue_free"),
        ],
        [
          "Open pebble.tscn, and attach a script. The pebble flies to its target. When the target is gone, the pebble goes, too.",
          script("pebble.gd"),
          code("2-s2", "pebble.gd", "func _process", "target.hit"),
        ],
        [
          "In tower.gd, wait between two shots, and make a pebble.",
          script("tower.gd", "shoot"),
          code("2-s2", "tower.gd", "func shoot", "add_child"),
        ],
        ["Run the scene.", RUN, { see: "Three hits for each snail." }],
      ],
      "Set Pause to 0.2, and then to 2. Between them lies every tower that you will ever build.",
      [
        [
          "Error: previously freed.",
          "Another pebble was faster. Ask with is_instance_valid before you use the target.",
        ],
        [
          "The pebbles come from the corner of the garden.",
          "pebble.position = position is missing in shoot.",
        ],
      ],
    ),
    quiz(
      "Why does the pebble ask whether its target still exists?",
      "Another pebble may have hit it first",
      ["Snails can become invisible", "Otherwise it flies too fast"],
      "A removed node must not be used any more, or the game stops with an error.",
      2,
    ),
  ),
  task(
    [
      "Build where you click",
      "Divide the garden into cells, and place frogs with the mouse.",
      "The place is the most important choice in this game. A grid makes it clear, and nobody has to aim at pixels.",
      "Frogs wherever you want them, but not on the way.",
    ],
    guide(
      "Vector2i",
      ["Script", "main.gd", "cell_of"],
      CLASS + "vector2i.html",
      [
        [
          "Delete Frog below Towers. frog.tscn is ready as a scene.",
          tree("Towers", "Frog"),
        ],
        [
          "In main.gd, add the size of a cell, and a dictionary of all cells that are taken. At the start, this is the way.",
          script("main.gd", "_ready"),
          code("3-s1", "main.gd", "for spot in", "taken[cell_of"),
        ],
        [
          "Write three small functions for the grid.",
          script("main.gd"),
          code("3-s1", "main.gd", "func cell_of", "not taken.has"),
        ],
        [
          "A click into a free cell builds a frog there.",
          script("main.gd"),
          code("3-s1", "main.gd", "func _unhandled_input", "add_child(tower)"),
        ],
        [
          "Run the scene, and place three frogs.",
          RUN,
          { see: "On the way, and on another frog, nothing happens." },
        ],
      ],
      "Set CELL to 120. What changes, and why does this not fit to the way any more?",
      [
        [
          "Frogs can stand on the way.",
          "The loop over get_baked_points has to run in _ready.",
        ],
        [
          "The frog stands at the corner of the cell.",
          "middle has to add half a cell before it multiplies.",
        ],
      ],
      "_unhandled_input gets only clicks that no button has used. So a click on a button never builds a frog.",
    ),
    quiz(
      "A cell has 60 pixels. In which cell is the place 130, 70?",
      "2, 1",
      ["130, 70", "1, 2"],
      "130 / 60 is 2 and a bit, and 70 / 60 is 1 and a bit. floor cuts off the rest.",
      3,
    ),
  ),
  task(
    [
      "Dew for frogs",
      "Let towers cost something, and give dew for each snail.",
      "When everything is free, nothing is a decision. With little money, every frog is a small plan.",
      "60 drops at the start, and a reason to wait.",
    ],
    guide(
      "dew",
      ["Script", "main.gd", "dew"],
      "getting_started/step_by_step/signals.html",
      [
        [
          "Give tower.gd a price, and snail.gd a reward. The signal died takes the reward with it.",
          script("snail.gd"),
          code("3-s2", "snail.gd", "if health <= 0", "queue_free"),
        ],
        [
          "In main.gd, add the dew, show it, and earn some for each snail.",
          script("main.gd"),
          code("3-s2", "main.gd", "func earn", "show_numbers"),
        ],
        [
          "Let build look at the price first. Only then, take the dew.",
          script("main.gd", "build"),
          code("3-s2", "main.gd", "if dew < tower.price", "dew -="),
        ],
        [
          "Run the scene. Place two frogs, and wait for the third one.",
          RUN,
          { see: "Dew: 0, and then 5, 10, 15 …" },
        ],
      ],
      "Set the reward to 1, and then to 30. When is the game boring, and when is it unfair?",
      [
        [
          "The dew gets negative.",
          "return is missing after the check of the price.",
        ],
        ["No dew comes in.", "Connect died in send, beside arrived."],
      ],
    ),
    quiz(
      "Why does build call tower.free() when the dew is not enough?",
      "The tower was made already, and nobody needs it now",
      ["To sell the last frog", "To give the dew back"],
      "instantiate makes a real node. Without free, it would stay in the memory.",
      3,
    ),
  ),
  task(
    [
      "Waves as data",
      "Write down who comes and when, and let the game read it.",
      "An endless row has no rhythm. Waves give the player a goal, a rest, and time to think.",
      "Three waves, each one harder than the last.",
    ],
    guide(
      "await",
      ["Script", "main.gd", "start_wave"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        ["Delete Clock. The waves keep their own time.", tree("Main", "Clock")],
        [
          "In main.gd, write the waves as a list: how many, and the seconds between two of them.",
          script("main.gd", "WAVES"),
          code("4-s1", "main.gd", "const WAVES"),
        ],
        [
          "Write start_wave. await stops this function for a while, and the game goes on.",
          script("main.gd", "start_wave"),
          code("4-s1", "main.gd", "func start_wave", "		start_wave()"),
        ],
        [
          "Run the scene with two frogs.",
          RUN,
          { see: "After the sixth snail, there is a break." },
        ],
      ],
      "Add a fourth wave to the list. You do not need a single other line.",
      [
        [
          "All snails come at the same time.",
          "await is missing in front of create_timer.",
        ],
        [
          "The next wave never comes.",
          "The group snails must get empty. Do snails leave it at the end of the path?",
        ],
      ],
    ),
    quiz(
      "What does await do in start_wave?",
      "It stops this function, and the rest of the game goes on",
      ["It stops the whole game", "It removes the last snail"],
      "Frogs, pebbles and snails move on while the function waits.",
      3,
    ),
  ),
  task(
    [
      "Start, win and lose",
      "Let the player start each wave, and give the game an end.",
      "The quiet moment before the wave is where the thinking happens. It should last as long as the player wants.",
      "A real round, with a button, an end, and a new start.",
    ],
    guide(
      "Process Mode",
      ["Inspector", "Node", "Process", "Mode"],
      "tutorials/scripting/pausing_games.html",
      [
        [
          "Look at Start, Wave and End in the scene. They are ready, and End is hidden.",
          tree("Main", "End"),
        ],
        [
          "Set Process ▸ Mode of Main to Always. Path and Towers get Pausable. So they stand still at the end, and Main still hears Enter.",
          "Inspector ▸ Process ▸ Mode",
        ],
        [
          "In main.gd, connect Start. Lock it during the wave, and give 20 dew afterwards.",
          script("main.gd", "start_wave"),
          code("4-s2", "main.gd", "func start_wave", "disabled = false"),
        ],
        [
          "Write finish. Both ends use it: no leaves, and no more waves.",
          script("main.gd", "finish"),
          code("4-s2", "main.gd", "func finish", "paused = true"),
        ],
        [
          "Run the scene without any frog, and lose. Press Enter.",
          RUN,
          { see: "The lettuce is gone. Then a new garden." },
        ],
      ],
      "Win once, too. Both ends have to work, and both have to lead to a new round.",
      [
        [
          "Enter does nothing at the end.",
          "Main is paused, too. Its Mode has to be Always.",
        ],
        [
          "Error after the new start: get_node_count_in_group on a null value.",
          "The old wave was still waiting. The loop must end when leaves is 0.",
        ],
      ],
    ),
    quiz(
      "Why does the loop in start_wave also look at the leaves?",
      "After losing, this wave must not wait any longer",
      ["To count the snails", "To give more dew"],
      "Enter brings a new garden. A function of the old one that still waits would cause an error.",
      4,
    ),
  ),
  task(
    [
      "Water slows them down",
      "Add a second tower that helps the others.",
      "A tower that does no harm is a real choice. It is useless alone, and strong in a team.",
      "Blue, slow snails, and two buttons.",
    ],
    guide(
      "way",
      ["Inspector", "Sprinkler", "Way"],
      "tutorials/scripting/gdscript/gdscript_exports.html",
      [
        [
          "In snail.gd, count the seconds for which it stays slow.",
          script("snail.gd", "_process"),
          code("5-s1", "snail.gd", "	slow -= delta", "progress +="),
        ],
        [
          "In tower.gd, add way, a function near for all snails in reach, and the water. _draw shows a ring.",
          script("tower.gd", "shoot"),
          code("5-s1", "tower.gd", 'if way == "water"', "return"),
        ],
        ["Open sprinkler.tscn, and set Way to water.", "Inspector ▸ Way"],
        [
          "In main.gd, keep all towers in a dictionary, and let two buttons choose.",
          script("main.gd"),
          code("5-s1", "main.gd", "func choose", "chosen = kind"),
        ],
        [
          "Run the scene, and build a sprinkler. Then start a wave.",
          RUN,
          { see: "Snails turn blue, and need twice the time." },
        ],
      ],
      "Put a frog beside the sprinkler, and then far away from it. Count the hits.",
      [
        [
          "The sprinkler throws pebbles.",
          "Way is still pebble. Set it in sprinkler.tscn, and save the scene.",
        ],
        [
          "Snails stay slow for ever.",
          "slow -= delta is missing in _process of the snail.",
        ],
      ],
    ),
    quiz(
      "Why does the snail count its slow seconds itself?",
      "Then every tower can make it slow, and none has to remember it",
      ["Towers cannot count", "It would be blue otherwise"],
      "Each thing keeps its own state. This saves many connections between things.",
      1,
    ),
  ),
  task(
    [
      "Bees for a crowd",
      "Add a tower that hits everybody near it.",
      "Frogs are good against one, and helpless against twenty. A third tower gives this question an answer.",
      "A hive in a bend, and many small stings.",
    ],
    guide(
      "near()",
      ["Script", "tower.gd", "shoot"],
      "tutorials/best_practices/scenes_versus_scripts.html",
      [
        [
          "In tower.gd, add bees to way. They sting all snails in reach.",
          script("tower.gd", "shoot"),
          code("5-s2", "tower.gd", 'if way == "bees"', "snail.hit"),
        ],
        ["Open hive.tscn, and set Way to bees.", "Inspector ▸ Way"],
        [
          "In main.gd, add the hive to TOWERS, and connect its button.",
          script("main.gd", "TOWERS"),
          code("5-s2", "main.gd", "const TOWERS", "}"),
        ],
        [
          "Run the scene, and put the hive into a bend of the way.",
          RUN,
          { see: "Several bars get shorter at the same time." },
        ],
      ],
      "Compare a hive at a straight part with one in a bend. How often does each one sting the same snail?",
      [
        [
          "I cannot build the hive.",
          "It costs 50, and you have 60 at the start. Build it first.",
        ],
        [
          "Only one snail is stung.",
          "The loop has to go over near(), and not over target.",
        ],
      ],
    ),
    quiz(
      "Ten ants come close together. Which tower is best?",
      "A hive",
      ["One frog", "A sprinkler alone"],
      "It hits all of them at the same time. A frog hits one after the other.",
      1,
    ),
  ),
  task(
    [
      "Ants and beetles",
      "Add two animals that ask for other answers.",
      "If every wave is only longer, one plan wins for ever. New animals make the player change the plan.",
      "Fast ants, strong beetles, and five waves.",
    ],
    guide(
      "armor",
      ["Inspector", "Beetle", "Armor"],
      "tutorials/scripting/gdscript/gdscript_exports.html",
      [
        [
          "Open ant.tscn and beetle.tscn. They use the same script, with other numbers.",
          "Inspector ▸ Speed and Health",
        ],
        [
          "In snail.gd, add armor. At least 1 always gets through. Set Armor of the beetle to 1.",
          script("snail.gd", "hit"),
          code("6-s1", "snail.gd", "health -= maxi"),
        ],
        [
          "In main.gd, make each wave a list of groups.",
          script("main.gd", "WAVES"),
          code("6-s1", "main.gd", "const WAVES", "]"),
        ],
        [
          "Let send take the kind, and run the scene.",
          RUN,
          { see: "In the second wave, ants overtake the snails." },
        ],
      ],
      "Invent a fourth animal only with numbers. What is it good at, and which tower stops it?",
      [
        [
          "Beetles cannot be killed.",
          "maxi(…, 1) is missing, so a hit of 1 against armor 1 does nothing.",
        ],
        [
          "Invalid call: nonexistent function send without arguments.",
          "send needs the kind now: send(group[0]).",
        ],
      ],
    ),
    quiz(
      "A frog hits with 2, and the beetle has armor 1. How much health goes?",
      "1",
      ["2", "3"],
      "2 - 1 is 1. And with armor 5, it would still be 1.",
      2,
    ),
  ),
  task(
    [
      "No nasty surprises",
      "Show on the button who comes next.",
      "Losing because of a surprise feels unfair. Losing with a wrong plan makes people try again.",
      "Start: 3 beetles, 8 ants.",
    ],
    guide(
      "next_wave",
      ["Script", "main.gd", "next_wave"],
      CLASS + "string.html",
      [
        [
          "In main.gd, give the button its text in show_numbers.",
          script("main.gd", "show_numbers"),
          code("6-s2", "main.gd", "Start.text"),
        ],
        [
          "Write next_wave. It reads the same list that sends the animals.",
          script("main.gd", "next_wave"),
          code("6-s2", "main.gd", "func next_wave", 'return "Start'),
        ],
        [
          "Run the scene, and read the button before each wave.",
          RUN,
          { see: "Start: 6 snails" },
        ],
      ],
      "Change a number in WAVES. The button knows it at once.",
      [
        [
          "The text is too long for the button.",
          "Make the button wider, or the font smaller. Long waves need short names.",
        ],
        [
          "Error at the last wave.",
          "WAVES[wave] does not exist after the last one. Ask for the size first.",
        ],
      ],
    ),
    quiz(
      "Why does the text come from WAVES, and is not written by hand?",
      "It stays right when a wave changes",
      ["It is drawn faster", "Players could change it otherwise"],
      "One fact has one place. Everything else reads it there.",
      2,
    ),
  ),
  task(
    [
      "Improve or sell",
      "Let players make a tower better, or give it up.",
      "Something new, or something better? This one question keeps a tower defense game alive for hours.",
      "Frogs with a level, and two buttons.",
    ],
    guide(
      "improve",
      ["Script", "tower.gd", "improve"],
      "getting_started/step_by_step/signals.html",
      [
        [
          "In tower.gd, write improve. Each level gives more damage, more reach, and shorter pauses.",
          script("tower.gd", "improve"),
          code("7-s1", "tower.gd", "func improve", "Level.text"),
        ],
        [
          "In main.gd, mark the tower that was clicked, and show two buttons.",
          script("main.gd", "mark"),
          code("7-s1", "main.gd", "func mark", "Sell.text"),
        ],
        [
          "Set the prices. Each level costs more, and selling gives half of it back.",
          script("main.gd"),
          code("7-s1", "main.gd", "func cost", "/ 2"),
        ],
        [
          "Run the scene. Improve one frog, and sell another one.",
          RUN,
          { see: "A 2 on the better frog." },
        ],
      ],
      "Let selling give everything back. Play twice. Do you still think before you build?",
      [
        [
          "Error when I sell a tower and click again.",
          "mark(null) is missing in sell, so marked points to a tower that is gone.",
        ],
        [
          "I cannot build where the old tower stood.",
          "taken.erase has to free the cell.",
        ],
      ],
    ),
    quiz(
      "Why does selling give only half back?",
      "So that the place of a tower is a real decision",
      ["Because dew dries up", "Otherwise the number gets too large"],
      "If a mistake costs nothing, nobody has to plan. If it costs everything, nobody dares to try.",
      3,
    ),
  ),
  task(
    [
      "Show it before they pay",
      "Show the tower and its reach before the click.",
      "A good game answers questions before somebody asks them. Where can I build, and how far does it reach?",
      "A pale frog that follows the mouse.",
    ],
    guide(
      "_draw",
      ["Script", "main.gd", "_draw"],
      "tutorials/2d/custom_drawing_in_2d.html",
      [
        [
          "Look at Ghost, a pale Sprite2D. In main.gd, let choose change its picture.",
          script("main.gd", "choose"),
          code("7-s2", "main.gd", "func choose", "Ghost.texture"),
        ],
        [
          "Move it to the cell below the mouse, and hide it where nobody can build. Call show_ghost for each InputEventMouseMotion, and after building.",
          script("main.gd", "show_ghost"),
          code("7-s2", "main.gd", "func show_ghost", "Ghost.position"),
        ],
        [
          "Draw the reach of the marked tower.",
          script("main.gd", "_draw"),
          code("7-s2", "main.gd", "func _draw", "draw_arc"),
        ],
        [
          "Run the scene, and move over the garden.",
          RUN,
          { see: "It jumps from cell to cell, and is gone above the way." },
        ],
      ],
      "Let the ghost turn red when the dew is not enough. One line with modulate is enough.",
      [
        [
          "The circle stays when I mark nothing.",
          "queue_redraw asks for a new picture. Without it, the old one stays.",
        ],
        [
          "The picture of the ghost does not change.",
          "load needs the exact file name: frog.svg, sprinkler.svg and hive.svg.",
        ],
      ],
    ),
    quiz(
      "What does queue_redraw do?",
      "It asks Godot to call _draw again",
      ["It deletes the scene", "It loads all pictures anew"],
      "Godot keeps what was drawn until you ask for a new picture.",
      2,
    ),
  ),
  task(
    [
      "Three times as fast",
      "Add a button that makes the whole game faster.",
      "When the plan stands, waiting is no fun. Nearly every game of this kind has this button, and players miss it at once when it is not there.",
      "A garden in fast motion.",
    ],
    guide(
      "Engine.time_scale",
      ["Script", "main.gd", "_ready"],
      CLASS + "engine.html",
      [
        [
          "Look at Fast. Toggle Mode is on, so it stays pressed.",
          "Inspector ▸ Toggle Mode",
        ],
        [
          "In main.gd, connect toggled. It tells whether the button is pressed now.",
          script("main.gd", "_ready"),
          code("8-s1", "main.gd", "Fast.toggled"),
        ],
        [
          "Set the speed back before a new round.",
          script("main.gd", "_unhandled_input"),
          code("8-s1", "main.gd", "Engine.time_scale = 1.0"),
        ],
        [
          "Run the scene, start a wave, and press Fast.",
          RUN,
          { see: "Snails, pebbles and pauses are all three times as fast." },
        ],
      ],
      "Write 20 instead of 3. Do the frogs still hit everything?",
      [
        [
          "Only some things get faster.",
          "Whatever does not count with delta keeps its speed. Look for a number without delta.",
        ],
        [
          "The new round is fast, but the button is not pressed.",
          "time_scale belongs to the program, and stays when the scene is loaded again.",
        ],
      ],
    ),
    quiz(
      "Why does one line make snails, pebbles and pauses faster?",
      "All of them count with the same time",
      ["They are in the same group", "The button calls each of them"],
      "Engine.time_scale changes delta and all timers.",
      2,
    ),
  ),
  task(
    [
      "Let a program play",
      "Compare three plans with a player that never gets tired.",
      "Whoever has made a game cannot judge it any more. A small program plays it a hundred times, and only tells the truth.",
      "Three results that you can compare.",
    ],
    guide(
      "Tester",
      ["Scene", "Main", "Tester"],
      CLASS + "engine.html",
      [
        [
          "Add a Node to Main, call it Tester, and attach a script.",
          tree("Main", "Tester"),
        ],
        [
          "Write three plans. Each word is a tower, and the cell in which it stands.",
          script("tester.gd", "PLANS"),
          code("8-s2", "tester.gd", "const PLANS", "}"),
        ],
        [
          "Let it build, start the waves, and print the result.",
          script("tester.gd", "_process"),
          code("8-s2", "tester.gd", "func _process", "garden.start_wave"),
        ],
        [
          "Switch Active on, and run the scene. Look at Output. Then switch it off again.",
          "Output",
          { see: "The mixed team keeps the most leaves." },
        ],
      ],
      "Write a fourth plan that beats ours. Then make the hive cost 100. Is the mixed team still the best?",
      [
        [
          "Nothing happens.",
          "Active is off. It has to be off when you play yourself.",
        ],
        [
          "The results differ a little each time.",
          "At 16 times the speed, each picture is a large step. Compare clear differences, and not a single leaf.",
        ],
      ],
      "On our computer, the plans kept 1 to 2, 4 to 5, and 8 of 10 leaves.",
    ),
    quiz(
      "All three plans win with 10 leaves. What does this tell you?",
      "The game is too easy, and every plan is equally good",
      ["The game is perfect", "The tester is broken"],
      "Good plans should be rewarded. Make the last waves harder, and measure again.",
      4,
    ),
  ),
];

export default lessonsOf("tower-defense-in-godot", tasks);
