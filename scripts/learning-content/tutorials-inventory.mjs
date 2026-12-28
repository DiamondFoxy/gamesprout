// Tutorials: Inventory & Crafting. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 28 December 2026 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import * as c from "./inventory.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const file = (name) => "FileSystem ▸ " + name;
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const key = (name) => "Game window ▸ key " + name;
const WINDOW = "Game window ▸ Bag";
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You know variables, functions, arrays and signals in GDScript, for example from GDScript for Beginners",
];
/** Lines of a finished script, from one text to another one. */
const code = (task, name, first, last) => {
  const rows = c.projects[task].end[name].trimEnd().split("\n");
  const a = first ? rows.findIndex((row) => row.includes(first)) : 0;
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
const RESOURCES = "tutorials/scripting/resources.html";
const EXPORTS = "tutorials/scripting/gdscript/gdscript_exports.html";
const CONTROL = "classes/class_control.html";

const tasks = [
  task(
    [
      "Describe an item",
      "Make a plan for all items, and fill it in for an apple.",
      "A game can have hundreds of items. If each one is a small file, you can add new ones without touching a script.",
      "The file apple.tres with a name, a picture, a text and the size of a stack.",
    ],
    godot(
      "Resource",
      ["Inspector", "Item"],
      RESOURCES,
      [
        [
          "Open item.gd, and write what every item has: a title, a picture, how many fit in one stack, and a text.",
          file("item.gd"),
          code("1-s1", "item.gd"),
        ],
        [
          "Save the script. In the Inspector, open the menu with the three points, choose New Resource, and look for Item.",
          "Inspector ▸ ⋮ ▸ New Resource",
        ],
        [
          "Write Apple as the title, and drag apple.svg onto Icon.",
          "Inspector ▸ Title",
        ],
        [
          "Write 3 for Most, and a short text.",
          "Inspector ▸ Most",
          { see: "Three apples fit in one stack." },
        ],
        [
          "Save the resource as apple.tres.",
          "Inspector ▸ ⋮ ▸ Save Resource As",
        ],
        [
          "Select Main, drag apple.tres onto Item, and press F6.",
          "Inspector ▸ Item",
          { see: "The game shows your apple with its text." },
        ],
      ],
      "Change the text of the apple in the Inspector, and run it again. You did not open a script.",
      [
        [
          "Item is not in the list of new resources.",
          "Save item.gd first, and look at its first line: class_name Item.",
        ],
        [
          "The changes of the apple are gone after a restart.",
          "The resource was not saved. Double-click the item in FileSystem, and choose Save Resource in the same menu.",
        ],
      ],
      "Older versions of Godot 4 have two icons at the top of the Inspector instead of the menu: a new page, and a disk. In Unity, a ScriptableObject does the same job, and in Unreal Engine a Data Asset.",
    ),
    quiz(
      "Why is each item a file, and not a line in a script?",
      "You can add and change items without a script",
      ["Files are faster than scripts", "Scripts cannot hold a name"],
      "One script describes what all items have. The files fill it in.",
      1,
    ),
  ),
  task(
    [
      "Lay items on the ground",
      "Use one scene for all things that a hero can pick up.",
      "If the scene asks for an item, you do not need a scene for apples, one for wood and one for stones.",
      "An apple, wood and a stone that disappear when the hero touches them.",
    ],
    godot(
      "@export",
      ["Inspector", "Item"],
      EXPORTS,
      [
        [
          "Open pickup.gd. It asks for an item, shows its picture, and waits for the hero.",
          file("pickup.gd"),
          code("1-s2", "pickup.gd", "@export", "body_entered"),
        ],
        [
          "Write what happens when the hero touches it.",
          script("pickup.gd", "_on_body_entered"),
          code("1-s2", "pickup.gd", "func _on_body"),
        ],
        [
          "Save it. Select Thing1 in the scene, and drag apple.tres onto Item.",
          "Inspector ▸ Item",
        ],
        [
          "Give wood.tres to Thing2, and stone.tres to Thing3.",
          "Inspector ▸ Item",
        ],
        [
          "Press F6, and walk to the right with the arrow keys.",
          RUN,
          { see: "Found: Apple. Found: Wood. Found: Stone." },
        ],
      ],
      "Copy Thing3 with Ctrl+D, move it, and give it another item. It takes ten seconds.",
      [
        [
          "The game stops with “null instance” at item.icon.",
          "One of the things has no item yet. Look at Item in the Inspector for each of them.",
        ],
        [
          "The hero walks past, and nothing happens.",
          "The line with body_entered.connect is missing, or the name of the function is written in another way.",
        ],
      ],
    ),
    quiz(
      "How many scenes do you need for 50 different things on the ground?",
      "One",
      ["50", "One for each picture size"],
      "The scene stays the same. Only the item that it holds is different.",
      2,
    ),
  ),
  task(
    [
      "Stack equal items",
      "Put equal items on one stack, before a new slot is used.",
      "Without stacks, ten pieces of wood fill the whole bag, and players throw things away all the time.",
      "Twelve things that need four slots, and not twelve.",
    ],
    godot(
      "Slots and stacks",
      ["Script", "bag.gd", "add"],
      "classes/class_array.html",
      [
        [
          "Press F6, and collect everything.",
          RUN,
          { see: "Eight slots are full, and the last four things are lost." },
        ],
        [
          "Open bag.gd. A slot is empty, which is null, or it has an item and a count.",
          file("bag.gd"),
          { see: "Each new thing goes into an empty slot." },
        ],
        [
          "First, look for stacks with the same item, and fill them up to their limit.",
          script("bag.gd", "add"),
          code("2-s1", "bag.gd", "for slot in slots", "count -= fits"),
        ],
        [
          "Only then use empty slots, and put as much into one as a stack can hold.",
          script("bag.gd", "add"),
          code("2-s1", "bag.gd", "for i in size", "return count"),
        ],
        [
          "Press F6, and collect everything again.",
          RUN,
          { see: "5 Wood, 3 Apple, 3 Stone, 1 Apple. Four slots are free." },
        ],
      ],
      "Count the apples. Three fit in one stack, so the fourth one starts a new stack.",
      [
        [
          "There are two stacks of the same item, and both are not full.",
          "The empty slots came first. Look for stacks before you look for empty slots.",
        ],
        [
          "A stack has more things than allowed.",
          "Use mini. It takes the smaller number of what you have and what still fits.",
        ],
      ],
    ),
    quiz(
      "A stack holds 10. It has 8, and 5 more come. What happens?",
      "2 go on this stack, and 3 start a new one",
      ["The stack grows to 13", "All 5 start a new stack"],
      "10 minus 8 is 2. The other 3 need the next free slot.",
      3,
    ),
  ),
  task(
    [
      "When the bag is full",
      "Leave on the ground what does not fit.",
      "Nothing makes players angrier than things that vanish. A bag has to tell how much it could take.",
      "A pile of wood that keeps six pieces, because the bag is full.",
    ],
    godot(
      "Return value",
      ["Script", "pickup.gd", "_on_body_entered"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "Press F6, and collect all three piles. This bag has only two slots.",
          RUN,
          { see: "8 and 8 are 16, but only 10 pieces of wood arrive." },
        ],
        [
          "Look at the end of add in bag.gd. It returns what did not fit.",
          script("bag.gd", "add"),
          { see: "return count. Until now, nobody listens to it." },
        ],
        [
          "In pickup.gd, keep this number. Only an empty pile disappears.",
          script("pickup.gd", "_on_body_entered"),
          code("2-s2", "pickup.gd", "count = body"),
        ],
        [
          "Press F6, and collect everything again.",
          RUN,
          { see: "Six pieces of wood stay on the ground." },
        ],
      ],
      "Add what is in the bag and what lies on the ground. It is always the same number.",
      [
        [
          "The number at the pile does not change.",
          "The text has to be set again after add, and not only in _ready.",
        ],
        [
          "The pile cannot be picked up a second time.",
          "body_entered comes only when the hero enters. Walk away, and come back.",
        ],
      ],
    ),
    quiz(
      "add(wood, 8) returns 6. What does that mean?",
      "Six pieces did not fit",
      ["Six pieces were added", "The bag has six slots"],
      "Two found a place, and the others still belong to the pile.",
      1,
    ),
  ),
  task(
    [
      "Show the slots",
      "Draw the bag as a grid that always shows what is inside.",
      "Players think in pictures. And if the grid only looks at the bag, both can never disagree.",
      "Eight slots with pictures and numbers that fill while you walk.",
    ],
    godot(
      "GridContainer",
      ["Inspector", "Columns"],
      "tutorials/ui/gui_containers.html",
      [
        [
          "Open slot.gd. A slot knows its bag and its number, and shows what is there.",
          script("slot.gd", "refresh"),
          code("3-s1", "slot.gd", "func refresh"),
        ],
        [
          "Open view.gd. Make one slot for each place in the bag.",
          script("view.gd", "_ready"),
          code("3-s1", "view.gd", "func _ready", "refresh()"),
        ],
        [
          "Draw all slots again whenever the bag says that it has changed.",
          script("view.gd", "refresh"),
          code("3-s1", "view.gd", "func refresh"),
        ],
        [
          "Select View in the scene, and set Columns to 4.",
          "Inspector ▸ Columns",
        ],
        [
          "Press F6, and collect everything.",
          RUN,
          { see: "The slots fill. 11 pieces of wood need two of them." },
        ],
      ],
      "Set the size of the bag in hero.tscn to 6. The grid follows without any change.",
      [
        [
          "All slots are below each other, and leave the window.",
          "Columns is still 1. Set it to 4.",
        ],
        [
          "The slots stay empty when you collect something.",
          "The view does not listen. Look for bag.changed.connect(refresh).",
        ],
      ],
    ),
    quiz(
      "Who keeps the items: the bag or the slots on the screen?",
      "The bag. The slots only show it",
      ["The slots. The bag only counts", "Both, to be safe"],
      "One place for the truth. Everything else looks at it.",
      2,
    ),
  ),
  task(
    [
      "Open the bag, and explain items",
      "Open and close the bag with a key, stop the game meanwhile, and show a help text.",
      "A bag that is always open covers the game. And without a pause, an enemy bites you while you read.",
      "The key I opens the bag, the game waits, and the mouse shows what a thing is.",
    ],
    godot(
      "Pause and Process Mode",
      ["Inspector", "Node", "Process", "Mode"],
      "tutorials/scripting/pausing_games.html",
      [
        [
          "Open window.gd. The key I shows or hides the window, and stops the game while it is open.",
          file("window.gd"),
          code("3-s2", "window.gd", "func _unhandled"),
        ],
        [
          "In slot.gd, give each slot a help text with the name and the text of its item.",
          script("slot.gd", "refresh"),
          code("3-s2", "slot.gd", "tooltip_text", "tooltip_text"),
        ],
        [
          "Select Screen, and set Mode below Process to Always. Otherwise the window would stop, too.",
          "Inspector ▸ Node ▸ Process ▸ Mode",
        ],
        [
          "Hide Window with the eye beside its name, so that the game starts with a closed bag.",
          "Scene ▸ Window ▸ eye",
        ],
        [
          "Press F6, collect everything, and press I. Hold the mouse on a slot.",
          key("I"),
          { see: "Apple. Red and sweet." },
        ],
      ],
      "Hold an arrow key while the bag is open. The hero does not move.",
      [
        [
          "The bag opens, but it does not close.",
          "The window was stopped, too. Set Mode of Screen to Always.",
        ],
        [
          "Nothing happens when you press I.",
          "Click into the game window first, so that it gets the keys.",
        ],
      ],
    ),
    quiz(
      "The game is paused. What does Mode ▸ Always do?",
      "This node works on during the pause",
      ["It pauses this node forever", "It starts the game again"],
      "The window has to work while everything else waits.",
      3,
    ),
  ),
  task(
    [
      "Move things with the mouse",
      "Pick up a stack with the mouse, and drop it on another slot.",
      "Players like to tidy up. Godot does the hardest part, and you only answer three questions.",
      "Stacks that change their places.",
    ],
    godot(
      "Drag and drop",
      ["Script", "slot.gd"],
      CONTROL + "#class-control-private-method-get-drag-data",
      [
        [
          "Open slot.gd. First question: what is dragged? The slot itself, with its picture below the mouse.",
          script("slot.gd", "_get_drag_data"),
          code("4-s1", "slot.gd", "func _get_drag", "return self"),
        ],
        [
          "Second question: may it be dropped here? Yes, if it comes from a slot.",
          script("slot.gd", "_can_drop_data"),
          code("4-s1", "slot.gd", "func _can_drop", "return from"),
        ],
        [
          "Third question: what happens then? Both slots change what they have.",
          script("slot.gd", "_drop_data"),
          code("4-s1", "slot.gd", "func _drop_data"),
        ],
        [
          "Press F6, and drag the wood into an empty slot, and then onto the apples.",
          WINDOW,
          { see: "The stacks change their places." },
        ],
      ],
      "Drop something beside the window. It stays where it was.",
      [
        [
          "Nothing can be dragged.",
          "The picture and the number catch the mouse. Set Mouse ▸ Filter of both to Ignore.",
        ],
        [
          "The picture appears, but it cannot be dropped anywhere.",
          "_can_drop_data has to return true. Look at class_name Slot in the first line, too.",
        ],
      ],
    ),
    quiz(
      "Which function decides whether a slot takes what is dropped?",
      "_can_drop_data",
      ["_get_drag_data", "_drop_data"],
      "Godot asks it while the mouse is above. Only after a yes, _drop_data is called.",
      1,
    ),
  ),
  task(
    [
      "Join and split stacks",
      "Drop equal items together, and take half of a stack with the right mouse button.",
      "These two moves are in nearly every game with a bag. Players try them without asking.",
      "13 pieces of wood that can be joined and divided as you like.",
    ],
    godot(
      "Join and split",
      ["Script", "slot.gd", "_drop_data"],
      CONTROL + "#class-control-private-method-gui-input",
      [
        [
          "In slot.gd, ask first whether both have the same item. Then move only what fits.",
          script("slot.gd", "_drop_data"),
          code("4-s2", "slot.gd", "var mine", "slots[from.number] = mine"),
        ],
        [
          "In bag.gd, write split. Half of the stack goes into the first empty slot.",
          script("bag.gd", "split"),
          code("4-s2", "bag.gd", "## Puts half"),
        ],
        [
          "In slot.gd, call it for the right mouse button.",
          script("slot.gd", "_gui_input"),
          code("4-s2", "slot.gd", "func _gui_input"),
        ],
        [
          "Press F6. Click the wood with the right button, and join the halves again.",
          WINDOW,
          { see: "10 becomes 5 and 5." },
        ],
        [
          "Drop two apples onto the three others.",
          WINDOW,
          { see: "Nothing moves, because three apples are a full stack." },
        ],
      ],
      "Split and join as often as you like. The sum of all wood is always 13.",
      [
        [
          "A stack disappears when you drop it on itself.",
          "The check from != self is missing. Otherwise a stack is joined with itself.",
        ],
        [
          "After joining, an empty stack with 0 stays.",
          "Set the slot to null when nothing is left in it.",
        ],
      ],
      "If you have seven things, int(7 / 2.0) is 3. So one stack gets 4, and the other one 3.",
    ),
    quiz(
      "A stack holds 10. You drop 6 onto 7. What do you have?",
      "10 and 3",
      ["13", "7 and 6"],
      "Three more fit. The other three stay in their old slot.",
      2,
    ),
  ),
  task(
    [
      "A belt with four places",
      "Give the hero a second, small bag, and choose from it with the keys 1 to 4.",
      "In a hurry, nobody opens a bag. What you need often belongs on the belt.",
      "Four slots at the bottom, and the chosen thing in the hand of the hero.",
    ],
    godot(
      "Hotbar",
      ["Script", "belt.gd"],
      "tutorials/scripting/gdscript/gdscript_basics.html#inheritance",
      [
        [
          "Look at hero.tscn. The belt is a second bag with size 4, and uses the same script.",
          "Scene ▸ Hero ▸ Belt",
        ],
        [
          "Open belt.gd. It extends view.gd, so it can draw slots already. Add the chosen slot and the keys.",
          script("belt.gd", "_unhandled_key_input"),
          code("5-s1", "belt.gd", "var chosen", "		refresh()"),
        ],
        [
          "Make the other slots pale, and put the picture of the chosen thing into the hand.",
          script("belt.gd", "refresh"),
          code("5-s1", "belt.gd", "func refresh"),
        ],
        [
          "Press F6. Drag apples and wood onto the belt.",
          WINDOW,
          {
            see: "It works at once, because a slot does not care whose bag it is.",
          },
        ],
        [
          "Press 1 and 2.",
          key("1"),
          { see: "The hero holds the wood, and then the apple." },
        ],
      ],
      "Take the chosen thing away from the belt. The hand is empty, too.",
      [
        [
          "The slots of the belt are not drawn any more.",
          "super() is missing. It calls refresh of view.gd first.",
        ],
        [
          "The key 1 chooses the second place.",
          "Counting starts at 0. So take KEY_1 away from the key.",
        ],
      ],
    ),
    quiz(
      "Why does dragging work with the belt at once?",
      "It uses the same bag and the same slots",
      ["Godot adds it to every scene", "The belt is a copy of the big bag"],
      "Small parts that know little about others can be used again.",
      3,
    ),
  ),
  task(
    [
      "Use an item",
      "Let the hero eat an apple. Each kind of item decides what it does.",
      "An apple heals, an axe cuts, and a key opens. A long list of ifs for all of them is hard to change.",
      "Three apples that fill the health of the hero up to 100.",
    ],
    godot(
      "func use(hero)",
      ["Script", "food.gd", "use"],
      "tutorials/scripting/gdscript/gdscript_basics.html#inheritance",
      [
        [
          "Look at item.gd. Every item has a function use, and it does nothing.",
          file("item.gd"),
          { see: "false means: it was not used up." },
        ],
        [
          "Open food.gd. Food is an item, and its use heals.",
          script("food.gd", "use"),
          code("5-s2", "food.gd", "func use"),
        ],
        [
          "In belt.gd, use the chosen item with the space bar. If it is used up, take one away.",
          script("belt.gd", "_unhandled_key_input"),
          code("5-s2", "belt.gd", "if event.keycode == KEY_SPACE", "bag.lose"),
        ],
        [
          "Press F6, drag the apples onto the belt, and press Space.",
          key("Space"),
          { see: "40, 60, 80, 100. All three apples are eaten." },
        ],
        [
          "Open apple.tres, and set Health to 50. Try it again.",
          "Inspector ▸ Health",
          { see: "Two apples are enough, and the third one is kept." },
        ],
      ],
      "With full health, Space does not take an apple away.",
      [
        [
          "The apple disappears, but the health is full already.",
          "Return false when nothing happened. Then the belt keeps the item.",
        ],
        [
          "Wood can be eaten.",
          "wood.tres uses food.gd. Its script has to be item.gd.",
        ],
      ],
    ),
    quiz(
      "What does it mean when use returns true?",
      "The item is used up",
      ["The hero is healthy", "The item can be used again"],
      "The belt then takes one away from the stack.",
      1,
    ),
  ),
  task(
    [
      "Write a recipe",
      "Describe what an axe needs, and make it from the things in the bag.",
      "A recipe is data, like an item. So a hundred recipes need only one script.",
      "Two pieces of wood and a stone become an axe.",
    ],
    godot(
      "Recipe",
      ["Inspector", "Recipe"],
      RESOURCES,
      [
        [
          "Open recipe.gd. A recipe has a list of what it needs, and what it makes. Ask whether the bag has enough.",
          script("recipe.gd", "can_make"),
          code("6-s1", "recipe.gd", "func can_make", "	return true"),
        ],
        [
          "Take the things out, and add the new one. If it has no place, everything goes back.",
          script("recipe.gd", "make"),
          code("6-s1", "recipe.gd", "func make"),
        ],
        [
          "Open axe_recipe.tres. Drag wood.tres onto Needs twice, and stone.tres once. Save it.",
          "Inspector ▸ Needs",
          { see: "Needs has the size 3." },
        ],
        [
          "Press F6, and press C.",
          key("C"),
          { see: "3 Wood, 1 Stone, and an axe." },
        ],
        [
          "Press C again, and a third time.",
          key("C"),
          { see: "A second axe, and then nothing. The wood is not enough." },
        ],
      ],
      "Fill the bag, so that the axe has no place. No wood and no stone is lost.",
      [
        [
          "The wood is gone, but there is no axe.",
          "Check everything before you take the first thing away.",
        ],
        [
          "One piece of wood is enough for the axe.",
          "Needs has only one wood. An item that is needed twice stands in the list twice.",
        ],
      ],
    ),
    quiz(
      "When do you take the material out of the bag?",
      "After you checked that everything is there",
      ["Piece by piece while you check", "Before you look into the recipe"],
      "Otherwise wood is lost when the stone is missing.",
      2,
    ),
  ),
  task(
    [
      "A list for crafting",
      "Show a button for each recipe, and switch it off while something is missing.",
      "Players should not have to guess. A pale button tells what is possible, and what to look for next.",
      "Two buttons with a picture and all materials, made from the recipes.",
    ],
    godot(
      "Buttons from data",
      ["Script", "craft.gd"],
      "classes/class_basebutton.html",
      [
        [
          "Open craft.gd. Make a button for each recipe, with its words and its picture.",
          script("craft.gd", "_ready"),
          code("6-s2", "craft.gd", "func _ready", "	refresh()"),
        ],
        [
          "When the bag changes, switch off what cannot be made.",
          script("craft.gd", "refresh"),
          code("6-s2", "craft.gd", "func refresh"),
        ],
        [
          "Press F6, and make an axe.",
          "Game window ▸ Axe",
          { see: "The numbers in the bag change at once." },
        ],
        [
          "Select Craft in the scene, and drag torch_recipe.tres onto Recipes.",
          "Inspector ▸ Recipes",
        ],
        [
          "Press F6, and make a torch. Then try a second one.",
          "Game window ▸ Torch",
          { see: "The button is pale, because the rope is gone." },
        ],
      ],
      "You added a second recipe without one new line of code.",
      [
        [
          "The space bar makes an axe.",
          "The button has the focus. FOCUS_NONE takes it away, so that Space is for the belt.",
        ],
        [
          "A button stays pale, although you have everything.",
          "refresh is not called. Connect it with bag.changed.",
        ],
      ],
    ),
    quiz(
      "Why is a button switched off, and not hidden?",
      "Players see what they could make later",
      ["Hidden buttons need more memory", "Godot cannot hide buttons"],
      "It gives them a goal: now I need a rope.",
      3,
    ),
  ),
  task(
    [
      "A chest",
      "Open a chest beside the hero, and move things in both directions.",
      "A chest, a shop, a dead enemy: all of them are only a second bag beside yours.",
      "Two windows beside each other, and rope from the chest in your bag.",
    ],
    godot(
      "Chest",
      ["Script", "chest.gd"],
      "tutorials/physics/using_area_2d.html",
      [
        [
          "Open chest.tscn. It has its own bag, and a window with the view that you know.",
          "Scene ▸ Chest ▸ Bag",
        ],
        [
          "In chest.gd, remember whether the hero is near, and close the chest with the bag.",
          script("chest.gd", "_ready"),
          code("7-s1", "chest.gd", "var near", "visibility_changed"),
        ],
        [
          "The key E opens both windows, but only near the chest.",
          script("chest.gd", "_unhandled_key_input"),
          code("7-s1", "chest.gd", "func _unhandled"),
        ],
        [
          "Press F6, collect the wood, walk to the chest, and press E.",
          key("E"),
          { see: "Chest on the left, and your bag on the right." },
        ],
        [
          "Take the rope, and leave your stones in the chest.",
          "Game window ▸ Chest",
          { see: "With the rope, you can make a torch." },
        ],
      ],
      "Close everything, walk away, and come back. The stones are still in the chest.",
      [
        [
          "The chest opens from the other end of the world.",
          "near is not used, or body_exited is missing.",
        ],
        [
          "The chest does not close with the key I.",
          "It has to hide when the bag hides. visibility_changed tells it.",
        ],
      ],
    ),
    quiz(
      "What is the difference between a chest and the bag of the hero?",
      "Only where it is, and who opens it",
      ["A chest needs other slots", "A chest cannot stack items"],
      "Both use bag.gd and view.gd. So everything works in both.",
      1,
    ),
  ),
  task(
    [
      "Throw things away",
      "Drop a stack outside of the window, and let it lie on the ground.",
      "A full bag needs a way out. And what is thrown away should not be lost.",
      "Wood that lies beside the hero, and can be picked up again.",
    ],
    godot(
      "Outside",
      ["Script", "outside.gd"],
      "tutorials/scripting/nodes_and_scene_instances.html",
      [
        [
          "Look at Outside in the scene. It fills the whole screen, and lies below the windows.",
          "Scene ▸ Screen ▸ Outside",
        ],
        [
          "Open outside.gd. It takes everything that comes from a slot.",
          script("outside.gd", "_can_drop_data"),
          code("7-s2", "outside.gd", "func _can_drop", "return from"),
        ],
        [
          "Make a pickup with the same item and count beside the hero, and empty the slot.",
          script("outside.gd", "_drop_data"),
          code("7-s2", "outside.gd", "func _drop_data"),
        ],
        [
          "Press F6, collect everything, press I, and drag the wood out of the window.",
          WINDOW,
          { see: "The wood lies beside the hero." },
        ],
        [
          "Close the bag, and pick it up again.",
          key("I"),
          { see: "All four pieces are back." },
        ],
      ],
      "Count before and after. Throwing away and picking up does not change the number.",
      [
        [
          "The hero picks it up again at once.",
          "It lies too near. Put it about 100 pixels away.",
        ],
        [
          "Dropping between two slots throws the stack away.",
          "The window has to catch the mouse. Its Mouse ▸ Filter must be Stop.",
        ],
      ],
      "In many games, the last step asks: “Really throw it away?” Ask only for rare things. Otherwise people stop reading.",
    ),
    quiz(
      "Why does Outside lie below the windows in the scene?",
      "The windows then get the mouse first",
      ["Nodes below are drawn faster", "Otherwise it would be visible"],
      "In a scene, what comes later lies on top, and is asked first.",
      2,
    ),
  ),
  task(
    [
      "Save the bag",
      "Write all bags and all things on the ground into a file, and read them at the start.",
      "Hours of collecting must not be lost. And if you save only the bag, players could collect the same wood again and again.",
      "A camp that looks the same after a restart.",
    ],
    godot(
      "Save file",
      ["Script", "camp.gd", "save"],
      "tutorials/io/saving_games.html",
      [
        [
          "In bag.gd, turn the slots into a list, and back. Of an item, only the path of its file is saved.",
          script("bag.gd", "to_list"),
          code("8-s1", "bag.gd", "func to_list"),
        ],
        [
          "In camp.gd, save each time when a bag has changed. DEFERRED waits until everything is done.",
          script("camp.gd", "_ready"),
          code("8-s1", "camp.gd", "func _ready", "CONNECT_DEFERRED"),
        ],
        [
          "Write the three bags and the things on the ground into one file.",
          script("camp.gd", "save"),
          code("8-s1", "camp.gd", "func save", "FileAccess.open"),
        ],
        [
          "Read the file, and put everything back into its place.",
          script("camp.gd", "read"),
          code("8-s1", "camp.gd", "func read"),
        ],
        [
          "Press F6, collect, and put something onto the belt. Stop, and start again.",
          RUN,
          { see: "Everything is where you left it." },
        ],
      ],
      "Collect all things, and restart. Nothing lies on the ground a second time.",
      [
        [
          "After renaming a file, an item is missing.",
          "The saved path does not exist any more. Rename the title, and not the file.",
        ],
        [
          "The game stops when it reads an old or broken file.",
          "Check that the text could be read, and use an empty bag if not. For tests, delete camp.json in the user folder.",
        ],
      ],
      "You find the file with Project ▸ Open User Data Folder. People can change it. In a game for several players, the server has to keep the bags.",
    ),
    quiz(
      "Why are the things on the ground saved, too?",
      "Otherwise they could be collected twice",
      ["The file would be empty without them", "JSON needs at least two lists"],
      "The bag remembers the wood, and the world has to remember that it is gone.",
      1,
    ),
  ),
  task(
    [
      "The way across the river",
      "Join everything to a small game: make an axe, cut trees, build a raft, and leave.",
      "Now every part has a reason. Without the axe there is no wood, and without the wood no raft.",
      "A finished game that takes about a minute.",
    ],
    godot(
      "The finished camp",
      ["Script", "axe.gd", "use"],
      "tutorials/scripting/groups.html",
      [
        [
          "Open axe.gd. The axe cuts all trees that are near. It returns false, because it is not used up.",
          script("axe.gd", "use"),
          code("8-s2", "axe.gd", "func use"),
        ],
        [
          "Open raft_recipe.tres. Drag wood.tres onto Needs four times, and rope.tres once. Save it.",
          "Inspector ▸ Needs",
          { see: "Needs has the size 5." },
        ],
        [
          "Press F6. Make an axe, and put it onto the belt.",
          "Game window ▸ Axe",
        ],
        [
          "Cut both trees with Space, and take the rope out of the chest.",
          key("Space"),
          { see: "Six pieces of wood, and a rope." },
        ],
        [
          "Build the raft, take it into your hand, and press Space at the river.",
          key("Space"),
          { see: "You crossed the river!" },
        ],
      ],
      "Let somebody play it who does not know it. Does this person find the way without your help?",
      [
        [
          "The tree does not notice the axe.",
          "It has to be in the group trees. Look at Node ▸ Groups. The hero has to stand close to it, too.",
        ],
        [
          "There is not enough wood for the raft.",
          "Somebody made two axes. Count what your world gives, and what all recipes need.",
        ],
      ],
      "Saving is not switched on in this project. Add camp.gd from the last task, and think about the trees: a tree that was cut must not grow again after a restart.",
    ),
    quiz(
      "The world gives 8 wood. The axe needs 2, and the raft 4. What is left?",
      "2 wood",
      ["No wood", "4 wood"],
      "Always leave a little more than needed. Then a mistake does not end the game.",
      3,
    ),
  ),
];

export default Object.fromEntries(
  Array.from({ length: tasks.length / 2 }, (_, i) => [
    `inventory-crafting-${i + 1}`,
    { ...tasks[i * 2], second: tasks[i * 2 + 1] },
  ]),
);
