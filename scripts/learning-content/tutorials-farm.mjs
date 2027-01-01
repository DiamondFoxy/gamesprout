// Tutorials: Farming Game in Godot. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 2 January 2027 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./farm.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const CLASS = "classes/class_";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const tree = (...names) => ["Scene", ...names].join(" ▸ ");
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You know variables, functions and dictionaries, for example from GDScript for Beginners",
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
      "A rabbit that looks",
      "Let the rabbit walk, and remember which cell lies in front of it.",
      "On a farm, everything happens on the cell in front of you. So the game has to know where you look, also when you stand still.",
      "A white frame that runs ahead of the rabbit.",
    ],
    guide(
      "cell_ahead",
      ["Script", "rabbit.gd", "cell_ahead"],
      "tutorials/math/vector_math.html",
      [
        ["Select Rabbit, and attach a script.", tree("Main", "Rabbit")],
        [
          "Let it walk with the arrow keys, and keep it on the farm.",
          script("rabbit.gd", "_process"),
          code("1-s1", "rabbit.gd", "var way", "clamp"),
        ],
        [
          "Remember the direction of the last step in facing. cell_ahead adds it to the cell of the rabbit.",
          script("rabbit.gd", "cell_ahead"),
          code("1-s1", "rabbit.gd", "# The stronger", "+ facing"),
        ],
        [
          "Run the scene.",
          RUN,
          { see: "The frame stays when you let go of the keys." },
        ],
      ],
      "Walk at an angle. Which direction wins, and why?",
      [
        [
          "The frame is always on the rabbit.",
          "facing is still zero. It may only change while the rabbit walks.",
        ],
        [
          "The frame lies between two cells.",
          "global_position of a ReferenceRect is its upper left corner, and not its center.",
        ],
      ],
    ),
    quiz(
      "The rabbit stands still. What does facing say?",
      "The direction of its last step",
      ["Nothing, because it does not move", "Always down"],
      "It changes only while the rabbit walks.",
      3,
    ),
  ),
  task(
    [
      "Till the soil",
      "Remember each tilled cell in a dictionary, and draw it.",
      "A field with a hundred cells does not need a hundred nodes. A list of what has changed is enough, and the rest is meadow.",
      "Brown squares wherever you press Space.",
    ],
    guide(
      "soil",
      ["Script", "field.gd", "soil"],
      "tutorials/2d/custom_drawing_in_2d.html",
      [
        [
          "Attach a script to Field. soil has an entry for each tilled cell.",
          script("field.gd", "till"),
          code("1-s2", "field.gd", "var soil", "return true"),
        ],
        [
          "Draw a square with three furrows for each of them.",
          script("field.gd", "_draw"),
          code("1-s2", "field.gd", "func _draw", "draw_line"),
        ],
        [
          "Attach a script to Main. It knows the tools.",
          script("main.gd"),
          code("1-s2", "main.gd", "const TOOLS", "var tool"),
        ],
        [
          "The number keys choose a tool, and Space uses it on the cell ahead.",
          script("main.gd", "_unhandled_input"),
          code("1-s2", "main.gd", "func _unhandled_input", "$Field.till"),
        ],
        ["Run the scene, and till four cells.", RUN],
      ],
      "Try to till the meadow beside the field. Why does nothing happen?",
      [
        [
          "I press Space, and see nothing.",
          "queue_redraw is missing in till. Godot draws the field only when you ask for it.",
        ],
        [
          "Error: Invalid access to key.",
          "Ask with soil.has(cell) before you read a cell.",
        ],
      ],
    ),
    quiz(
      "What is the key in the dictionary soil?",
      "The cell, a Vector2i",
      ["The name of the plant", "A number that counts up"],
      "So one look is enough to know what is on a cell.",
      1,
    ),
  ),
  task(
    [
      "Sow",
      "Put a plant onto a tilled cell, and show its picture.",
      "Three pictures are enough for a plant: a sprout, leaves and the fruit. The player sees at a glance how far it is.",
      "Small sprouts on brown soil.",
    ],
    guide(
      "PICTURES",
      ["Script", "field.gd", "PICTURES"],
      CLASS + "canvasitem.html",
      [
        [
          "Open crops.gd. It knows all plants.",
          script("crops.gd", "ALL"),
          code("2-s1", "crops.gd", "const ALL", "}"),
        ],
        [
          "In field.gd, give each cell a crop and an age, and write sow.",
          script("field.gd", "sow"),
          code("2-s1", "field.gd", "func sow", "return true"),
        ],
        [
          "Keep the pictures in a constant, and choose one by the age.",
          script("field.gd", "picture_of"),
          code("2-s1", "field.gd", "const PICTURES", "}"),
        ],
        [
          "Add turnip to the tools in main.gd. Run the scene, press 2, and sow.",
          RUN,
          { see: "A sprout on each cell." },
        ],
      ],
      "Press Space two times on the same cell. The second seed must not disappear.",
      [
        [
          "There are white squares instead of plants.",
          "The picture was loaded only for drawing, and thrown away at once. Keep it in PICTURES with preload.",
        ],
        ["I can sow on the meadow.", "sow has to ask soil.has(cell) first."],
      ],
    ),
    quiz(
      "Why are the pictures kept in a constant?",
      "A picture that nobody holds is removed before it is drawn",
      [
        "Constants are drawn in front of everything",
        "So that the plants grow faster",
      ],
      "draw_texture does not hold the picture. Something else has to do it.",
      3,
    ),
  ),
  task(
    [
      "Water",
      "Let the can make a cell wet.",
      "Watering is the daily work of a farm. It asks a small question every morning: how many plants can I care for?",
      "Dark, wet soil.",
    ],
    guide(
      "match",
      ["Script", "main.gd", "use"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In field.gd, add wet to each cell, and write pour. _draw takes a darker color.",
          script("field.gd", "pour"),
          code("2-s2", "field.gd", "func pour", "return true"),
        ],
        [
          "In main.gd, add the can. match does what fits to the tool.",
          script("main.gd", "use"),
          code("2-s2", "main.gd", "match what", "sow(cell, what)"),
        ],
        [
          "Run the scene: till, sow, and water.",
          RUN,
          { see: "The wet cells are darker." },
        ],
      ],
      "Water an empty cell. Is this useful? Decide, and change pour if you like.",
      [
        [
          "The can sows plants.",
          'The line _: fits to everything that did not fit above it. Put "can" before it.',
        ],
        [
          "Error: Invalid access to key wet.",
          "till has to write wet into each new cell.",
        ],
      ],
    ),
    quiz(
      "What does _: mean in match?",
      "Everything that did not fit before",
      ["Nothing at all", "The first tool"],
      "Here, these are all seeds.",
      2,
    ),
  ),
  task(
    [
      "The clock",
      "Let a day pass from 6 in the morning until 10 in the evening.",
      "Time makes a toy into a game. Suddenly it matters what you do first.",
      "Day 1, 06:00, and a clock that does not wait.",
    ],
    guide(
      "hour",
      ["Script", "main.gd", "_process"],
      "tutorials/scripting/gdscript/gdscript_format_string.html",
      [
        [
          "In main.gd, write down when a day begins and ends, and how fast it goes.",
          script("main.gd"),
          code("3-s1", "main.gd", "const MORNING", "HOURS_PER_SECOND"),
        ],
        [
          "Let hour grow, and show it. The fraction becomes steps of ten minutes.",
          script("main.gd", "_process"),
          code("3-s1", "main.gd", "hour += delta", "Clock.text"),
        ],
        [
          "Run the scene. In the video it is ten times as fast.",
          RUN,
          { see: "After 22:00, day 2 begins." },
        ],
      ],
      "How long is a day in seconds? Work it out, and then measure it.",
      [
        [
          "The clock shows 9:70.",
          "int(hour * 6) % 6 * 10 gives 0 to 50. Look at the % 6.",
        ],
        [
          "The day never ends.",
          "Compare with >=, and not with ==. hour hardly ever is exactly 22.",
        ],
      ],
    ),
    quiz(
      "hour is 13.5. What does the clock show?",
      "13:30",
      ["13:50", "13:05"],
      "Half an hour is 30 minutes.",
      2,
    ),
  ),
  task(
    [
      "Good night",
      "Let wet plants grow over night.",
      "Growing that you cannot see happens in your head. You go to sleep, and look forward to the morning.",
      "Leaves where yesterday was a sprout.",
    ],
    guide(
      "grow",
      ["Script", "field.gd", "grow"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In field.gd, write grow. Only wet plants get older, and everything dries.",
          script("field.gd", "grow"),
          code("3-s2", "field.gd", "func grow", "wet = false"),
        ],
        [
          "In main.gd, write sleep. Call it at 22:00, and when the rabbit uses the door of its house.",
          script("main.gd", "sleep"),
          code("3-s2", "main.gd", "func sleep", "show_all"),
        ],
        [
          "Run the scene. Sow two cells, water one of them, and go to the door.",
          RUN,
          { see: "Only the wet one has grown." },
        ],
      ],
      "Forget to water for three days. Should a plant die? Write down what you would do as a player.",
      [
        [
          "Everything grows, also without water.",
          "grow has to ask spot.wet before it makes the plant older.",
        ],
        [
          "Nothing ever grows.",
          "wet is set to false before the question. The order matters.",
        ],
      ],
    ),
    quiz(
      "Why does grow dry all cells at the end?",
      "So that there is something to do each morning",
      ["Wet cells cannot be drawn", "To save water in the can"],
      "Without it, watering once would be enough for ever.",
      1,
    ),
  ),
  task(
    [
      "The harvest",
      "Take ripe plants, and put them into a bag.",
      "For this moment, the player has waited for days. It has to be easy, and it needs a small reward.",
      "+1 turnip.",
    ],
    guide(
      "harvest",
      ["Script", "field.gd", "harvest"],
      CLASS + "dictionary.html",
      [
        [
          "In field.gd, write harvest. It tells what was there, and empties the cell.",
          script("field.gd", "harvest"),
          code("4-s1", "field.gd", "func harvest", "return crop"),
        ],
        [
          "In main.gd, ask for a ripe plant before all tools.",
          script("main.gd", "use"),
          code("4-s1", "main.gd", "if $Field.is_ripe", "return"),
        ],
        [
          "Write take and say: one thing more in the bag, and a message that fades.",
          script("main.gd", "take"),
          code("4-s1", "main.gd", "func take", "show_all"),
        ],
        ["Run the scene, and grow a turnip.", RUN, { see: "Bag: turnip 1" }],
      ],
      "Hold another tool in your hand, and harvest. It has to work with each one.",
      [
        [
          "The ripe plant was watered, and not harvested.",
          "The question for ripe plants has to come first in use.",
        ],
        [
          "The bag shows turnip 0.",
          "Show only things of which there is more than 0.",
        ],
      ],
    ),
    quiz(
      "Why does harvest give back the name of the plant?",
      "So that main.gd knows what comes into the bag",
      [
        "So that the cell stays tilled",
        "Because functions always give something back",
      ],
      "The field knows plants, and main.gd knows the bag.",
      1,
    ),
  ),
  task(
    [
      "Evening light",
      "Color the whole farm by the hour of the day.",
      "A number says that it is late. An orange sky lets you feel it, and makes you walk faster.",
      "Blue mornings and orange evenings.",
    ],
    guide(
      "CanvasModulate",
      ["Scene", "Main", "Light"],
      CLASS + "canvasmodulate.html",
      [
        [
          "Look at Light, a CanvasModulate. Its color lies over everything.",
          tree("Main", "Light"),
        ],
        [
          "In main.gd, write light_at. It goes softly from one color to the next.",
          script("main.gd", "light_at"),
          code("4-s2", "main.gd", "func light_at", "(now - 19.5)"),
        ],
        [
          "Run the scene, and watch a day.",
          RUN,
          { see: "The numbers on the screen stay bright." },
        ],
      ],
      "Add a red moment at sunrise. Which times does it need?",
      [
        [
          "The color jumps.",
          "The second part of lerp has to go from 0 to 1 within its time.",
        ],
        [
          "The text gets dark, too.",
          "It has to lie below a CanvasLayer. This one has a light of its own.",
        ],
      ],
    ),
    quiz(
      "What does WHITE do in a CanvasModulate?",
      "Nothing, because all colors stay as they are",
      ["It makes everything white", "It makes it night"],
      "Each color is multiplied, and white is 1.",
      1,
    ),
  ),
  task(
    [
      "The box beside the house",
      "Turn the harvest into coins.",
      "Coins are a promise: what you have done today makes more possible tomorrow.",
      "+208 coins.",
    ],
    guide(
      "sell",
      ["Script", "main.gd", "sell"],
      CLASS + "dictionary.html",
      [
        [
          "Look at Box. In main.gd, the cell of the box calls sell.",
          script("main.gd", "use"),
          code("5-s1", "main.gd", "if cell == Vector2i(2, 5)", "return"),
        ],
        [
          "Write sell. It looks up each price, and empties the bag.",
          script("main.gd", "sell"),
          code("5-s1", "main.gd", "func sell", "show_all"),
        ],
        ["Run the scene, and sell something.", RUN],
      ],
      "Sell with an empty bag. What does the message say, and what should it say?",
      [
        ["The coins grow with each press.", "bag.clear() is missing."],
        [
          "Error: Invalid access to key.",
          "Something lies in the bag that is not in Crops.ALL.",
        ],
      ],
    ),
    quiz(
      "3 turnips at 16 and 1 pumpkin at 130. How much is this?",
      "178",
      ["146", "438"],
      "3 times 16 is 48, and 130 more is 178.",
      2,
    ),
  ),
  task(
    [
      "The shop",
      "Buy seeds with buttons.",
      "Now the circle is closed: sow, harvest, sell, buy. Each round is a little larger than the last one.",
      "Three buttons, and a plan for tomorrow.",
    ],
    guide(
      "bind",
      ["Script", "main.gd", "_ready"],
      CLASS + "callable.html",
      [
        [
          "In main.gd, count the seeds in a dictionary, and write buy.",
          script("main.gd", "buy"),
          code("5-s2", "main.gd", "func buy", "show_all"),
        ],
        [
          "In _ready, connect the three buttons below Shop. bind gives each one its own plant.",
          script("main.gd", "_ready"),
          code("5-s2", "main.gd", "for button in $Screen/Shop", "buy.bind"),
        ],
        [
          "Lock a button when there are not enough coins.",
          script("main.gd", "show_all"),
          code("5-s2", "main.gd", "button.disabled"),
        ],
        [
          "Run the scene, and buy a sunflower.",
          RUN,
          { see: "sunflower x1, and 10 coins left." },
        ],
      ],
      "Add a fourth plant to crops.gd and a button for it. How many places did you have to change?",
      [
        [
          "All buttons buy the same plant.",
          "bind has to be called in the loop, with the name of this button.",
        ],
        ["I can sow without seeds.", "use has to ask seeds[what] > 0 first."],
      ],
    ),
    quiz(
      'What does buy.bind("turnip") make?',
      "A call of buy that knows its plant already",
      ["A new button with this name", "A turnip in the bag"],
      "The signal pressed gives no values, so bind adds one.",
      2,
    ),
  ),
  task(
    [
      "Rain",
      "Let it rain on some mornings.",
      "Chance makes days different. Rain is a small gift, because it waters everything, and nobody is angry about it.",
      "A wet field without work.",
    ],
    guide(
      "randf",
      ["Script", "main.gd", "sleep"],
      "tutorials/math/random_number_generation.html",
      [
        [
          "In main.gd, decide about the weather in sleep.",
          script("main.gd", "sleep"),
          code("6-s1", "main.gd", "raining = randf", "emitting"),
        ],
        [
          "When it rains, pour water on each tilled cell.",
          script("main.gd", "sleep"),
          code("6-s1", "main.gd", "if raining", "pour(cell)"),
        ],
        ["Run the scene, and sleep until it rains.", RUN],
      ],
      "Write 1.0 instead of 0.3. Is a farm with rain every day still fun?",
      [
        [
          "It rains, and the field stays dry.",
          "First grow, and then pour. Otherwise, grow dries everything again.",
        ],
        [
          "I cannot see the rain.",
          "Rain has to lie in front of the meadow, and begin above the picture.",
        ],
      ],
    ),
    quiz(
      "How often is randf() < 0.3 true?",
      "About three times out of ten",
      ["Every third time exactly", "Thirty times each day"],
      "It can also happen three times in a row.",
      1,
    ),
  ),
  task(
    [
      "A hen",
      "Let a hen walk around, and lay an egg each morning.",
      "Plants wait for you. An animal has a life of its own, and the farm feels inhabited.",
      "An egg, each day at another place.",
    ],
    guide(
      "laid",
      ["Script", "hen.gd", "lay"],
      "getting_started/step_by_step/signals.html",
      [
        [
          "Attach a script to Hen. It walks to a place, and chooses the next one.",
          script("hen.gd", "_process"),
          code("6-s2", "hen.gd", "func _process", "move_toward"),
        ],
        [
          "lay only tells where the egg is.",
          script("hen.gd", "lay"),
          code("6-s2", "hen.gd", "func lay", "laid.emit"),
        ],
        [
          "In main.gd, listen, put an egg there, and let the rabbit pick it up.",
          script("main.gd", "egg_at"),
          code("6-s2", "main.gd", "func egg_at", "return egg"),
        ],
        ["Run the scene, sleep, and find the egg.", RUN, { see: "Bag: egg 1" }],
      ],
      "Copy the hen. What do you have to change so that both lay eggs?",
      [
        [
          "The hen trembles on one spot.",
          "It steps over its goal. Ask for a small distance, and not for the same place.",
        ],
        [
          "Error when I sell an egg.",
          "An egg does not stand in Crops.ALL. Give it a price of its own in sell.",
        ],
      ],
    ),
    quiz(
      "Why does the hen only send a signal, and does not make the egg itself?",
      "So it works on any farm, whatever happens with its eggs",
      ["Hens cannot make nodes", "Signals are faster than functions"],
      "It tells what has happened, and others decide what to do.",
      2,
    ),
  ),
  task(
    [
      "Tired",
      "Give each day 20 actions.",
      "More plants than strength: now you have to choose. Which cells are worth your water today?",
      "A rabbit that has to go to bed.",
    ],
    guide(
      "energy",
      ["Script", "main.gd", "use"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In main.gd, add energy, and ask for it before each tool.",
          script("main.gd", "use"),
          code("7-s1", "main.gd", "if energy == 0", "return"),
        ],
        [
          "Take 1 away only when something has really happened. The next morning, it is 20 again.",
          script("main.gd", "use"),
          code("7-s1", "main.gd", "if done", "energy -= 1"),
        ],
        [
          "Run the scene, and work until you are tired.",
          RUN,
          { see: "Too tired. Go to bed!" },
        ],
      ],
      "How many pumpkins can you care for with 20 energy? Count tilling, sowing and watering.",
      [
        [
          "Walking over the meadow with Space costs energy.",
          "till, sow and pour have to say whether they worked.",
        ],
        [
          "I cannot go to bed any more.",
          "The door has to be asked before the energy.",
        ],
      ],
    ),
    quiz(
      "Harvesting costs no energy here. What does this mean for players?",
      "They never lose a ripe plant because they are tired",
      ["They should never harvest", "Plants grow faster"],
      "Be generous with the reward, and strict with the work.",
      1,
    ),
  ),
  task(
    [
      "An order",
      "Let somebody ask for three turnips until day 5.",
      "Without a wish from outside, each day is like the one before. An order gives the week a goal.",
      "Order done: +40.",
    ],
    guide(
      "order",
      ["Script", "main.gd", "order"],
      CLASS + "dictionary.html",
      [
        [
          "In main.gd, write the order as a dictionary, and show it.",
          script("main.gd", "order"),
          code("7-s2", "main.gd", "var order"),
        ],
        [
          "Let sell look at the order first.",
          script("main.gd", "sell"),
          code("7-s2", "main.gd", "if order and bag.get", "return"),
        ],
        ["Run the scene, and bring three turnips.", RUN],
      ],
      "Write a list of five orders, and take the next one when one is done.",
      [
        [
          "The order stays for ever.",
          "sleep has to compare the day, and empty the order.",
        ],
        [
          "All turnips are gone, although only three were wanted.",
          "Take away only count, and leave the rest in the bag.",
        ],
      ],
    ),
    quiz(
      "What is an empty dictionary in the question: if order?",
      "false",
      ["true", "An error"],
      "So {} means: there is no order.",
      1,
    ),
  ),
  task(
    [
      "Saved every night",
      "Write the whole farm into a file when the rabbit sleeps.",
      "People play a farm for weeks, ten minutes a day. Sleeping is the perfect moment to save: nobody has to think of it.",
      "Your farm, as it was yesterday.",
    ],
    guide(
      "save_farm",
      ["Script", "main.gd", "save_farm"],
      "tutorials/io/saving_games.html",
      [
        [
          "In main.gd, write save_farm, and call it at the end of sleep.",
          script("main.gd", "save_farm"),
          code("8-s1", "main.gd", "func save_farm", "store_string"),
        ],
        [
          "Look at cells. JSON cannot use a Vector2i as a key, so each cell becomes a list.",
          script("main.gd", "save_farm"),
          code("8-s1", "main.gd", "cells.append"),
        ],
        [
          "Write load_farm. It makes cells out of the lists, and runs in _ready.",
          script("main.gd", "load_farm"),
          code("8-s1", "main.gd", "func load_farm", "queue_redraw"),
        ],
        [
          "Run the scene, sow and sleep. Close it, and run it again.",
          RUN,
          { see: "Day 2, with your plants." },
        ],
      ],
      "Should rain be saved, too? Try what happens now when you close the game on a rainy morning.",
      [
        [
          "The plants are there, but do not grow.",
          "JSON makes 1.0 out of 1. int turns the age into a whole number again.",
        ],
        [
          "The farm is empty after loading.",
          "The keys have to be Vector2i, and not texts.",
        ],
      ],
    ),
    quiz(
      "Why does each cell become a list in the file?",
      "JSON knows only texts as keys",
      ["Lists need less room", "Dictionaries cannot be saved at all"],
      "A cell would become a text, and could not be found again.",
      2,
    ),
  ),
  task(
    [
      "Twelve days",
      "Give the farm an end, and a new beginning.",
      "An end is a present. It gives the days a weight, and the question: could I do it better?",
      "A famous farm!",
    ],
    guide(
      "finish",
      ["Script", "main.gd", "finish"],
      "tutorials/scripting/change_scenes_manually.html",
      [
        [
          "In main.gd, write finish, and call it after the last day.",
          script("main.gd", "finish"),
          code("8-s2", "main.gd", "func finish", "End.show"),
        ],
        [
          "Write begin_again. It removes the file first.",
          script("main.gd", "begin_again"),
          code("8-s2", "main.gd", "func begin_again", "reload_current"),
        ],
        ["Run the scene, and play all twelve days.", RUN],
      ],
      "Play three farms with three plans. Write down the coins of each one.",
      [
        [
          "Enter brings back the old farm.",
          "The file has to be removed before the scene is loaded again.",
        ],
        [
          "The clock goes on behind the words.",
          "_process has to end early while End is visible.",
        ],
      ],
      "We let a program play twelve days with five plans. Only turnips brought about 560 coins, only pumpkins 700, and a mixed farm 1,500. With our first prices, turnips alone had won, so we changed three numbers.",
    ),
    quiz(
      "In a test, one plant brings more than all others, whatever you do. What should you change?",
      "Its price or its days, a little, and then measure again",
      ["Remove all other plants", "Nothing, because players will find it out"],
      "If one plan always wins, there is no choice any more.",
      3,
    ),
  ),
];

export default lessonsOf("farming-game-in-godot", tasks);
