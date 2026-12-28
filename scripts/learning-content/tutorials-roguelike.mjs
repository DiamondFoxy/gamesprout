// Tutorials: Roguelike Dungeons. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 28 December 2026 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import * as c from "./roguelike.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const dungeon = (name) => "Script ▸ dungeon.gd" + (name ? " ▸ " + name : "");
const rules = (name) => "Script ▸ run.gd" + (name ? " ▸ " + name : "");
const key = (name) => "Game window ▸ key " + name;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You know loops, functions, arrays and dictionaries in GDScript, for example from GDScript for Beginners",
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
const RANDOM = "tutorials/math/random_number_generation.html";
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";
const DICTIONARY = "classes/class_dictionary.html";

const tasks = [
  task(
    [
      "One number, one dungeon",
      "Let a number decide everything that is random in a dungeon.",
      "Without it, you can never see a mistake twice. With it, you find the same dungeon again, and two friends can play the same one.",
      "Number 7 always gives the same rooms, and number 8 gives other ones.",
    ],
    godot(
      "Seed",
      ["Script", "dungeon.gd", "build"],
      RANDOM,
      [
        [
          "Press F6, and press R a few times.",
          key("R"),
          { see: "Dungeon 7 looks different each time." },
        ],
        [
          "Open dungeon.gd, and give the dungeon its own dice.",
          dungeon(),
          code("1-s1", "dungeon.gd", "var dice", "var dice"),
        ],
        [
          "Set the seed of the dice at the start of build.",
          dungeon("build"),
          code("1-s1", "dungeon.gd", "func build", "place_rooms"),
        ],
        [
          "Take all random numbers of a room from these dice.",
          dungeon("any_room"),
          code("1-s1", "dungeon.gd", "var size", "var y"),
        ],
        [
          "Press F6. Press R, and then N for the next number.",
          key("N"),
          { see: "R changes nothing now, and N gives another dungeon." },
        ],
      ],
      "Write down how dungeon 12 looks. Close the game, start it again, and go to number 12.",
      [
        [
          "R still changes the dungeon.",
          "One randi_range without dice. is left. It uses the common dice of Godot, and they have another seed.",
        ],
        [
          "All dungeons look the same.",
          "The seed is a fixed number. It has to be the number that build gets.",
        ],
      ],
      "Dice in a computer are not really random. They calculate a long list of numbers, and the seed says where the list begins.",
    ),
    quiz(
      "Two players use the same seed and the same game. What do they get?",
      "The same dungeon",
      ["Similar dungeons", "Two different dungeons"],
      "The same start of the list gives the same numbers.",
      1,
    ),
  ),
  task(
    [
      "Rooms that do not touch",
      "Try many places, and keep only those that are free.",
      "Rooms on top of each other melt into one big hall. Then there is nothing to explore.",
      "Six rooms with a wall between all of them.",
    ],
    godot(
      "Try and check",
      ["Script", "dungeon.gd", "place_rooms"],
      "classes/class_rect2i.html",
      [
        [
          "Press F6, and look at some dungeons with N.",
          key("N"),
          { see: "There should be six rooms. Many lie on top of each other." },
        ],
        [
          "Write a function that asks whether a room touches another one. grow(1) leaves space for a wall.",
          dungeon("touches"),
          code("1-s2", "dungeon.gd", "func touches", "return false"),
        ],
        [
          "Try 200 places, and keep the first six that are free.",
          dungeon("place_rooms"),
          code("1-s2", "dungeon.gd", "func place_rooms", "			add_room"),
        ],
        [
          "Press F6, and look at some dungeons again.",
          key("N"),
          { see: "Six rooms, and none touches another one." },
        ],
      ],
      "Set ROOMS to 12, and look at the number at the top. Not all of them find a place, but the game does not stop.",
      [
        [
          "The game hangs.",
          "A while loop waits for a free place that does not exist. A for loop with 200 tries always ends.",
        ],
        [
          "Two rooms stand wall to wall without a wall.",
          "grow(1) is missing. Without it, rooms may touch at their edges.",
        ],
      ],
    ),
    quiz(
      "Why does the loop end after 200 tries?",
      "Perhaps there is no free place left",
      ["200 rooms are allowed", "Loops in Godot end at 200"],
      "Random work always needs a limit. Otherwise it can go on forever.",
      2,
    ),
  ),
  task(
    [
      "Dig corridors",
      "Join each room to the one before it.",
      "Rooms alone are only islands. A chain is the simplest way in which no room can be forgotten.",
      "A way through all six rooms.",
    ],
    godot(
      "Corridor",
      ["Script", "dungeon.gd", "dig_corridors"],
      "classes/class_vector2i.html",
      [
        [
          "Sort the rooms from left to right. So the corridors stay short.",
          dungeon("dig_corridors"),
          code("2-s1", "dungeon.gd", "func dig_corridors", "sort_custom"),
        ],
        [
          "Take the middle of two rooms beside each other.",
          dungeon("dig_corridors"),
          code("2-s1", "dungeon.gd", "for i in range(1", "var b"),
        ],
        [
          "Dig first to the side, and then up or down.",
          dungeon("dig_corridors"),
          code("2-s1", "dungeon.gd", "for x in range(a.x", "Vector2i(b.x, y)"),
        ],
        [
          "Call it in build, after the rooms are placed.",
          dungeon("build"),
          code("2-s1", "dungeon.gd", "	place_rooms()", "	dig_corridors()"),
        ],
        [
          "Press F6, and look at some dungeons with N.",
          key("N"),
          { see: "Every room has a door to the next one." },
        ],
      ],
      "Take the line with sort_custom away, and look again. The corridors run through the whole dungeon.",
      [
        [
          "Some corridors end in the middle of nowhere.",
          "range stops before its last number. Write b.x + 1, so that the corner belongs to it.",
        ],
        [
          "Corridors that go up are missing.",
          "range counts only upwards. Use mini and maxi, so that the smaller number comes first.",
        ],
      ],
    ),
    quiz(
      "Five corridors join six rooms in a chain. How many rooms can you reach?",
      "All six",
      ["Only the first five", "It depends on the seed"],
      "Each new room is joined to one that you can reach already.",
      3,
    ),
  ),
  task(
    [
      "Walk on the grid",
      "Let the hero go from cell to cell, and stop at walls.",
      "On a grid, a wall needs no physics. One question is enough: is there ground?",
      "A hero who walks through the dungeon with the arrow keys.",
    ],
    godot(
      "step",
      ["Script", "run.gd", "step"],
      DICTIONARY,
      [
        [
          "Look at run.gd. It knows the rules, and where the hero is. main.gd calls step for each arrow key.",
          rules("step"),
        ],
        [
          "Work out the next cell. Go there only if it has ground.",
          rules("step"),
          code("2-s2", "run.gd", "func step", "	cell = next"),
        ],
        ["Press F6, and hold an arrow key.", key("Right")],
        [
          "Walk into a wall, and then through all rooms.",
          key("Down"),
          { see: "The hero stops exactly at the wall." },
        ],
      ],
      "Press N, and walk again. The hero always begins in the first room on the left.",
      [
        [
          "The hero walks through walls.",
          "cell is changed before the question. Ask for next first.",
        ],
        [
          "The hero does not move at all.",
          "The function changes next, but not cell. Only cell is drawn.",
        ],
      ],
      "The map only draws, main.gd only listens, and run.gd only knows the rules. In the last lesson, this makes it possible to play without a picture.",
    ),
    quiz(
      "ground is a dictionary with all cells. How does the game notice a wall?",
      "The cell is not in it",
      ["The hero touches a body", "The cell has the word wall"],
      "What is not ground is a wall. Nobody has to store it.",
      1,
    ),
  ),
  task(
    [
      "A wave through the dungeon",
      "Work out how far every cell is, and find places that nobody can reach.",
      "This one function will find the best place for the stairs, and it will show the monsters the way.",
      "A colored wave with a number in every cell, and a repaired corridor.",
    ],
    godot(
      "Distances",
      ["Script", "dungeon.gd", "distances"],
      "classes/class_array.html",
      [
        [
          "Press F6, and press W.",
          key("W"),
          { see: "Only the cell of the hero has a number: 0." },
        ],
        [
          "In distances, begin a queue with the first cell. Always take the front cell out.",
          dungeon("distances"),
          code("3-s1", "dungeon.gd", "var far := {from: 0}", "pop_front"),
        ],
        [
          "Look at its four neighbors. A new one is one step farther, and goes to the end of the queue.",
          dungeon("distances"),
          code("3-s1", "dungeon.gd", "for side in SIDES", "return far"),
        ],
        [
          "Press F6, and press W again.",
          key("W"),
          { see: "The wave fills the dungeon, but one room stays dark." },
        ],
        [
          "The last room has no corridor. Repair the range in dig_corridors, and test it.",
          dungeon("dig_corridors"),
          code("3-s1", "dungeon.gd", "for i in range(1", "for i in range(1"),
        ],
      ],
      "Look at the text at the top. Both numbers have to be the same in every dungeon.",
      [
        [
          "The game hangs when you press W.",
          "The question for far.has(next) is missing. The wave then runs in circles forever.",
        ],
        [
          "The numbers are too high in some places.",
          "pop_back takes the last cell. A wave needs the oldest one, and that is pop_front.",
        ],
      ],
      "This is called breadth-first search. It finds the shortest way on every grid on which each step costs the same.",
    ),
    quiz(
      "What does it mean when a cell has no number after the wave?",
      "Nobody can get there",
      ["It is very far away", "It is the cell of the hero"],
      "The wave goes everywhere where feet can go.",
      2,
    ),
  ),
  task(
    [
      "Stairs far away",
      "Put the stairs on the cell with the longest way.",
      "Stairs beside the start end a level after two steps. Then nobody sees what you built.",
      "Stairs that make you walk through the whole dungeon.",
    ],
    godot(
      "The farthest cell",
      ["Script", "dungeon.gd", "find_stairs"],
      DICTIONARY,
      [
        [
          "Press F6, and look at some dungeons with N.",
          key("N"),
          { see: "The stairs lie anywhere, and sometimes beside the hero." },
        ],
        [
          "In find_stairs, ask for all distances from the start.",
          dungeon("find_stairs"),
          code(
            "3-s2",
            "dungeon.gd",
            "var far := distances(start)",
            "stairs = start",
          ),
        ],
        [
          "Keep the cell with the highest number.",
          dungeon("find_stairs"),
          code("3-s2", "dungeon.gd", "	for cell in far:", "			stairs = cell"),
        ],
        [
          "Press F6. Press W to see the wave, and N for more dungeons.",
          key("W"),
          { see: "The stairs stand on the highest number." },
        ],
        [
          "Walk down the stairs.",
          key("Right"),
          { see: "Depth 2, and a new dungeon." },
        ],
      ],
      "In 1,000 dungeons that we tested, the way was always 15 steps or longer.",
      [
        [
          "The stairs are always on the start.",
          "The comparison is the wrong way round. A new cell has to be farther than the one that you have.",
        ],
        [
          "The stairs are far away in a straight line, but near on foot.",
          "distance_to ignores walls. Use the numbers of the wave.",
        ],
      ],
    ),
    quiz(
      "Why is the wave better than a ruler for finding the farthest cell?",
      "It walks around walls",
      ["It is always the shorter number", "A ruler works only in 3D"],
      "Two rooms can lie side by side, and still be a long walk apart.",
      3,
    ),
  ),
  task(
    [
      "Loot by chance",
      "Give common and rare things their own chance.",
      "If swords lie around like coins, nobody is happy to find one.",
      "Six coins, two potions and one sword in nine finds, on average.",
    ],
    godot(
      "Weighted chance",
      ["Script", "dungeon.gd", "pick"],
      RANDOM,
      [
        [
          "Press F6, and press T. It counts what lies in 1,000 dungeons.",
          key("T"),
          { see: "All three things are equally common, about 3,200 each." },
        ],
        [
          "Look at LOOT. The numbers are shares: 6, 2 and 1. In pick, add them up.",
          dungeon("pick"),
          code("4-s1", "dungeon.gd", "var sum := 0", "		sum +="),
        ],
        [
          "Throw a number from 1 to this sum, and take away one share after the other.",
          dungeon("pick"),
          code("4-s1", "dungeon.gd", "var number := dice", 'return ""'),
        ],
        [
          "Press F6, and press T again.",
          "Bottom panel ▸ Output",
          { see: "About 6,400 coins, 2,200 potions and 1,100 swords." },
        ],
        [
          "Walk around, and collect.",
          key("Right"),
          { see: "Hearts, sword and coins at the top change." },
        ],
      ],
      "Add a new thing to LOOT with the share 1. The other numbers do not have to be changed.",
      [
        [
          "The last thing in the list is never found.",
          "Throw from 1, and not from 0, and ask for number <= 0.",
        ],
        [
          "After a change, all dungeons look different.",
          "That is right. Each throw uses up a number of the list, so everything after it changes. Tell players that a new version has new dungeons.",
        ],
      ],
    ),
    quiz(
      "The shares are 6, 2 and 1. How often is it the sword?",
      "Once in nine times",
      ["Once in three times", "Once in a hundred times"],
      "6 + 2 + 1 is 9, and one share belongs to the sword.",
      1,
    ),
  ),
  task(
    [
      "Luck with a net",
      "Make sure that every dungeon has a potion before the stairs.",
      "Chance is fun until it is cruel. Good games throw the dice, and then repair the worst throws.",
      "0 dungeons without a potion, and before it were 82 of 1,000.",
    ],
    godot(
      "A fair dungeon",
      ["Script", "dungeon.gd", "add_help"],
      RANDOM,
      [
        [
          "Press F6, and press T. It counts the dungeons without a potion.",
          key("T"),
          { see: "Without a potion: 82 of 1000." },
        ],
        [
          "Write add_help. If there is a potion already, it does nothing.",
          dungeon("add_help"),
          code("4-s2", "dungeon.gd", "## Without a potion", "		return"),
        ],
        [
          "Otherwise, put one on the first free cell that is halfway to the stairs.",
          dungeon("add_help"),
          code("4-s2", "dungeon.gd", "var far", "			return", "func add_help"),
        ],
        [
          "Call it in build, after the loot.",
          dungeon("build"),
          code("4-s2", "dungeon.gd", "	add_loot()", "	add_help()"),
        ],
        [
          "Press F6, and press T again.",
          key("T"),
          { see: "Without a potion: 0 of 1000." },
        ],
      ],
      "Most dungeons did not change at all. Only the unlucky ones got help.",
      [
        [
          "The number does not become 0.",
          "add_help is called before add_loot, or not at all. Look at build.",
        ],
        [
          "Every dungeon has its potion at the same place.",
          "The question at the beginning is missing. Help only where help is needed.",
        ],
      ],
      "Test with a thousand dungeons, and not with ten. With ten, you would probably have missed the mistake.",
    ),
    quiz(
      "8 of 100 dungeons are unfair. You test 5 by hand. What will you probably see?",
      "Nothing wrong",
      ["Exactly 8 mistakes", "At least 2 mistakes"],
      "In two of three such tests, all five are fine. So let the computer test.",
      2,
    ),
  ),
  task(
    [
      "Take turns and fight",
      "Let everybody act once after each step, and hit by walking into a monster.",
      "In a game with turns, players can think as long as they like. Each step becomes a small decision.",
      "Rats with two hearts that hit back.",
    ],
    godot(
      "Turns",
      ["Script", "run.gd", "step"],
      BASICS,
      [
        [
          "Press F6, and walk through a rat.",
          key("Right"),
          { see: "Nothing happens. The rat is only a picture." },
        ],
        [
          "Write monster_at, attack, monsters_turn and hurt at the end of run.gd.",
          rules("attack"),
          code("5-s1", "run.gd", "func monster_at"),
        ],
        [
          "In step, ask who stands there. A monster is hit, and an empty cell is entered.",
          rules("step"),
          code("5-s1", "run.gd", "	var monster = monster_at", "		pick_up()"),
        ],
        [
          "After the hero, it is the turn of the monsters.",
          rules("step"),
          code("5-s1", "run.gd", "	monsters_turn()", "	monsters_turn()"),
        ],
        [
          "Press F6, and fight against some rats.",
          key("Right"),
          { see: "Two hits for a rat, and each round it bites back." },
        ],
      ],
      "Stand beside a rat, and wait. Nothing happens, because time only passes with your steps.",
      [
        [
          "The rat bites even when it is dead.",
          "erase comes too late, or monsters_turn is called before attack.",
        ],
        [
          "You can stand on a monster.",
          "The cell is changed in both cases. The step belongs below else.",
        ],
      ],
    ),
    quiz(
      "When do the monsters act in this game?",
      "After each step of the hero",
      ["60 times each second", "When a timer ends"],
      "No step, no time. That is what turns mean.",
      3,
    ),
  ),
  task(
    [
      "Monsters that find you",
      "Let monsters walk to the hero, around all corners.",
      "You have the wave already. Every monster only has to go where the number is smaller.",
      "Rats that come through the corridor when you are near.",
    ],
    godot(
      "Follow the numbers",
      ["Script", "run.gd", "walk"],
      "classes/class_dictionary.html#class-dictionary-method-get",
      [
        [
          "Write walk. It looks for a neighbor with a smaller number that is free.",
          rules("walk"),
          code("5-s2", "run.gd", "func walk"),
        ],
        [
          "In monsters_turn, start one wave at the hero, for all monsters together.",
          rules("monsters_turn"),
          code("5-s2", "run.gd", "	var far := dungeon", "	var far := dungeon"),
        ],
        [
          "With the number 1, a monster hits. Up to 6 it comes nearer, and beyond that it sleeps.",
          rules("monsters_turn"),
          code("5-s2", "run.gd", "		if far[monster.cell] == 1", "			walk("),
        ],
        [
          "Press F6, walk near a rat, and go back.",
          key("Left"),
          { see: "It follows you around the corner." },
        ],
        [
          "Turn around in the corridor, and fight there.",
          key("Left"),
          { see: "Only one monster at a time can reach you." },
        ],
      ],
      "Press W while a rat follows you. It always goes to the next smaller number.",
      [
        [
          "Two rats stand on the same cell.",
          "walk has to ask monster_at for the next cell, too.",
        ],
        [
          "All rats of the dungeon come at the same time.",
          "The limit is missing. Without <= 6, everybody is awake from the start.",
        ],
      ],
    ),
    quiz(
      "Ten monsters want to find the hero. How many waves do you need?",
      "One, from the hero",
      ["Ten, one for each monster", "One hundred"],
      "All of them read the same numbers. So a hundred monsters cost hardly more.",
      1,
    ),
  ),
  task(
    [
      "Deeper means harder",
      "Give each depth a number of points, and buy monsters with them.",
      "You write one line, and get a curve for the whole game. And each dungeon still has its own mixture.",
      "Rats at the top, and more and more ogres below.",
    ],
    godot(
      "Budget",
      ["Script", "dungeon.gd", "add_monsters"],
      BASICS,
      [
        [
          "Look at COSTS. A rat costs 1 point, a bat 2, and an ogre 4.",
          dungeon("COSTS"),
          { see: "Until now, there is one rat in each room, on every depth." },
        ],
        [
          "In add_monsters, work out the points of this depth.",
          dungeon("add_monsters"),
          code("6-s1", "dungeon.gd", "func add_monsters", "var points"),
        ],
        [
          "Take a random monster. Buy it if there are enough points, until none are left.",
          dungeon("add_monsters"),
          code("6-s1", "dungeon.gd", "	while points", "add_monster(kind"),
        ],
        [
          "Hand the depth over in build.",
          dungeon("build"),
          code("6-s1", "dungeon.gd", "func build", "func build"),
        ],
        [
          "Press F6, and walk down the stairs.",
          key("Right"),
          { see: "Bats and ogres. They need more hits, and bite harder." },
        ],
      ],
      "Work out the points of depth 5. Then count the monsters there, with their costs.",
      [
        [
          "The game hangs at the start of a level.",
          "The cheapest monster has to cost 1. Otherwise a rest of points can never be spent.",
        ],
        [
          "The first level is full of monsters already.",
          "The first number is too high. New players need a calm beginning.",
        ],
      ],
    ),
    quiz(
      "You have 5 points. Rats cost 1, bats 2, ogres 4. Which group is possible?",
      "An ogre and a rat",
      ["An ogre and a bat", "Three bats"],
      "4 + 1 is 5. The other two groups cost 6.",
      2,
    ),
  ),
  task(
    [
      "A gift at the stairs",
      "Offer two of three gifts after each level.",
      "A choice that changes the whole run is the heart of a roguelike. No run is like the one before.",
      "Two buttons, and a hero who becomes stronger in your own way.",
    ],
    godot(
      "Gifts",
      ["Script", "run.gd", "offer"],
      "classes/class_array.html",
      [
        [
          "Look at GIFTS. Write offer: copy the list, and take one of the three away.",
          rules("offer"),
          code("6-s2", "run.gd", "func offer", "gifts.remove_at"),
        ],
        [
          "Write take. Each gift does something else.",
          rules("take"),
          code("6-s2", "run.gd", "func take", "			strength += 1"),
        ],
        [
          "After that, the list is empty again, and the hero goes down.",
          rules("take"),
          code("6-s2", "run.gd", "	gifts = []", "	enter()"),
        ],
        [
          "In step, the stairs call offer now.",
          rules("step"),
          code("6-s2", "run.gd", "	if cell == dungeon.stairs", "		return"),
        ],
        [
          "Press F6, go to the stairs, and choose.",
          "Game window ▸ Gift",
          { see: "The numbers at the top change, and the next level begins." },
        ],
      ],
      "Try to say which gift is always the best one. If you can, change the numbers.",
      [
        [
          "After the first level, only two gifts are left in the game.",
          "remove_at changed the list itself. duplicate makes a copy first.",
        ],
        [
          "The hero walks on while the buttons are there.",
          "step has to stop when gifts is not empty.",
        ],
      ],
      "The two gifts come from the dice of the dungeon, too. So everybody with the same number gets the same offer.",
    ),
    quiz(
      "What makes a choice interesting?",
      "The best answer depends on the situation",
      ["One answer is always the best", "The answers have long names"],
      "Hurt heroes want hearts, and strong ones want a sharper sword.",
      3,
    ),
  ),
  task(
    [
      "See only what is near",
      "Light up what the hero can see, and stop at walls.",
      "A dungeon that you see from above has no secrets. Light makes a small level big.",
      "A circle of light that ends at every wall.",
    ],
    godot(
      "Line of sight",
      ["Script", "run.gd", "look"],
      "tutorials/math/vector_math.html",
      [
        [
          "Press F6.",
          RUN,
          { see: "You see everything, also what waits in the last room." },
        ],
        [
          "In look, light up only cells that are near and that can be seen.",
          rules("look"),
          code("7-s1", "run.gd", "		if (place - cell)", "			lit[place]"),
        ],
        [
          "Write sees. It goes from the hero to a cell, step by step.",
          rules("sees"),
          code("7-s1", "run.gd", "## Goes from here", "var steps"),
        ],
        [
          "If there is a wall between them, the cell cannot be seen.",
          rules("sees"),
          code("7-s1", "run.gd", "	for i in range(1, steps)", "	return true"),
        ],
        [
          "Press F6, and walk to a corner.",
          key("Right"),
          { see: "The next room appears only when you stand in its door." },
        ],
      ],
      "Set LIGHT to 2 and then to 10. How does the game feel?",
      [
        [
          "Light goes through walls.",
          "sees is not asked, or it looks only at the last cell.",
        ],
        [
          "Holes appear in the light.",
          "The steps are rounded, so single cells can be missed. More steps make it finer.",
        ],
      ],
    ),
    quiz(
      "How does the game know whether you see a cell?",
      "It checks all cells between you and it",
      ["It asks how bright the cell is", "It counts your steps"],
      "One wall between both of you is enough to hide it.",
      1,
    ),
  ),
  task(
    [
      "Remember where you were",
      "Show known places in pale colors.",
      "People remember a room that they have left. The map should do that, too. But nobody knows what moves there now.",
      "Bright cells around the hero, blue ones behind, and black where nobody was.",
    ],
    godot(
      "Fog of war",
      ["Script", "map.gd", "shade"],
      "classes/class_dictionary.html#class-dictionary-method-merge",
      [
        [
          "In run.gd, add a second list for everything that was ever seen.",
          rules(),
          code("7-s2", "run.gd", "var known", "var known"),
        ],
        [
          "At the end of look, add the lit cells to it. In enter, begin with an empty one.",
          rules("look"),
          code("7-s2", "run.gd", "	known.merge", "	known.merge"),
        ],
        [
          "In map.gd, draw known cells in a dark blue.",
          "Script ▸ map.gd ▸ shade",
          code("7-s2", "map.gd", "func shade", "return Color.BLACK"),
        ],
        [
          "Press F6, and walk through some rooms.",
          key("Right"),
          { see: "The way behind you stays on the map." },
        ],
      ],
      "Walk away from a monster. It disappears, although you still see the floor. It could be anywhere now.",
      [
        [
          "The new level is known already.",
          "known.clear() is missing in enter.",
        ],
        [
          "Monsters stand still in the blue part.",
          "Draw them only where lit has the cell, and not where known has it.",
        ],
      ],
      "Strategy games use the same idea, and call it fog of war.",
    ),
    quiz(
      "Why are monsters not drawn in known, dark cells?",
      "They could have moved",
      ["They are too dark to draw", "They sleep there"],
      "The map shows what you know, and not what is true.",
      2,
    ),
  ),
  task(
    [
      "The dungeon of the day",
      "Make a number from the date, and save the best depth of each dungeon.",
      "All players of a day play the same dungeon. Now they can talk about it, without any server.",
      "A daily dungeon, and a best result that is still there tomorrow.",
    ],
    godot(
      "Daily seed",
      ["Script", "main.gd", "_unhandled_key_input"],
      "tutorials/io/data_paths.html",
      [
        [
          "In main.gd, turn the date into a number with hash, for the key D.",
          "Script ▸ main.gd ▸ _unhandled_key_input",
          code("8-s1", "main.gd", "KEY_D:", "			start()"),
        ],
        [
          "Write save_best. It reads the old results, and keeps the better one.",
          "Script ▸ main.gd ▸ save_best",
          code("8-s1", "main.gd", "func save_best", "maxi(before"),
        ],
        [
          "Save the list, and show the best depth.",
          "Script ▸ main.gd ▸ save_best",
          code("8-s1", "main.gd", "	FileAccess.open", "Best of dungeon"),
        ],
        [
          "Call it in refresh, when the run is over.",
          "Script ▸ main.gd ▸ refresh",
          code("8-s1", "main.gd", "End.visible = run.over", "		save_best()"),
        ],
        [
          "Press F6, press D, and play until the end.",
          key("D"),
          { see: "Your depth, and the best one of this dungeon." },
        ],
      ],
      "Close the game, start it, and press D. It is the same dungeon again, until midnight.",
      [
        [
          "Two friends get different dungeons.",
          "They have different versions of the game, or it is already tomorrow where one of them lives.",
        ],
        [
          "The best result becomes worse.",
          "maxi is missing. Without it, the last run wins, and not the best one.",
        ],
      ],
      "Only the best depth is saved, and not the run. In a roguelike, a hero who died is gone. That is why each step counts.",
    ),
    quiz(
      "How do all players get the same daily dungeon without a server?",
      "The date is the same for everybody",
      ["The game sends it by mail", "There is only one dungeon"],
      "The same date gives the same number, and this gives the same dungeon.",
      3,
    ),
  ),
  task(
    [
      "Let a program play",
      "Add the end of the game, and let a program find out whether it is fair.",
      "You know every corner of your game, so you cannot feel how hard it is. A hundred runs in a few seconds tell you more.",
      "A game with a crown on depth 4, and a beginning that kills nobody.",
    ],
    godot(
      "Bot",
      ["Script", "bot.gd"],
      BASICS,
      [
        [
          "In step, add the end: on the last depth, the stairs are a crown.",
          rules("step"),
          code("8-s2", "run.gd", "		if depth == LAST", "			return"),
        ],
        [
          "Press F6, and press B. bot.gd plays 100 runs with your rules, and without a picture.",
          key("B"),
          { see: "Won 62 of 100, and 14 runs end on depth 1." },
        ],
        [
          "Too many die at the beginning, and hardly anybody at the end. Turn the curve around.",
          dungeon("add_monsters"),
          code("8-s2", "dungeon.gd", "	var points", "	var points"),
        ],
        [
          "Press F6, and press B again.",
          "Bottom panel ▸ Output",
          { see: "Won 67 of 100, and nobody dies on depth 1." },
        ],
        [
          "Now play it yourself, down to the crown.",
          key("Right"),
          { see: "You found the crown!" },
        ],
      ],
      "Change one number, such as the hearts at the start. Guess the result, and then let the program play.",
      [
        [
          "The numbers are different from ours.",
          "You changed something else, too. The same rules and the same seeds always give the same result.",
        ],
        [
          "The program wins, but people do not.",
          "It never gets tired, and never forgets a potion. Use it for comparing two versions, and people for the rest.",
        ],
      ],
      "This works because run.gd does not know anything about pictures and keys. The program only calls step.",
    ),
    quiz(
      "14 of 100 runs end on the first level, and 2 on the last one. What do you change?",
      "The beginning becomes easier, and the end harder",
      ["Everything becomes easier", "The last level gets more potions"],
      "Players should learn first, and be tested later.",
      1,
    ),
  ),
];

export default Object.fromEntries(
  Array.from({ length: tasks.length / 2 }, (_, i) => [
    `roguelike-dungeons-${i + 1}`,
    { ...tasks[i * 2], second: tasks[i * 2 + 1] },
  ]),
);
