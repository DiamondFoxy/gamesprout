// Tutorials: GameMaker Starter. Every lesson here is for GameMaker only.
// Shorthand is documented in common.mjs. Menus, panels and code were checked in
// the official LTS manual and in GameMaker LTS 2026 on 25 December 2026.
const M = "https://manual.gamemaker.io/lts/en/";
const GML = M + "GameMaker_Language/GML_Reference/";
const RUN = "Toolbar ▸ Run (F5)";
const make = (type) => ["Asset Browser", "⊕", type, "Create"];

const create = `move_speed = 4;`;
const move = `var _x = keyboard_check(vk_right) - keyboard_check(vk_left);
var _y = keyboard_check(vk_down) - keyboard_check(vk_up);

x += _x * move_speed;
y += _y * move_speed;`;
const coin = `instance_destroy(other);
show_debug_message("Coin collected");`;
const start = `coins = 0;`;
const score = `draw_set_colour(c_white);
draw_text(24, 24, "Coins: " + string(coins));`;
const scoringCoin = `instance_destroy(other);
obj_game.coins += 1;`;
const walls = `var _x = keyboard_check(vk_right) - keyboard_check(vk_left);
var _y = keyboard_check(vk_down) - keyboard_check(vk_up);

move_and_collide(_x * move_speed, _y * move_speed, obj_wall);`;
const win = `draw_set_colour(c_white);
draw_text(24, 24, "Coins: " + string(coins));

if (!instance_exists(obj_coin))
{
    draw_text(24, 56, "You win! Press R to play again.");
}`;
const restart = `if (keyboard_check_pressed(ord("R")))
{
    room_restart();
}`;

const course = {
  "gamemaker-starter-1": {
    task: "Make your first project",
    goal: "Open GameMaker, make a blank project, change the colour of the room and run it.",
    why: "A room is one screen or level of a GameMaker game. Once you know the Asset Browser, the Inspector and the Run button, you can follow every other lesson in this course.",
    result:
      "A saved project that opens a coloured game window when you run it.",
    pre: [
      "GameMaker on a computer. You can follow this course without signing in to an account",
    ],
    gamemaker: {
      name: "Room1",
      at: [["Asset Browser", "Room1"]],
      panel: "Room editor and Inspector",
      docs: M + "The_Asset_Editors/Rooms.htm",
      notes:
        "The Asset Browser on the right lists everything in your game. The Inspector on the left shows the settings of the item you selected.",
      steps: [
        [
          "Open GameMaker and press New.",
          "Start page ▸ New",
          { see: "A page where you choose the type of project." },
        ],
        [
          "Choose Game and Blank Game. Type Coin Hunt as the project name, then press Let’s Go!",
          "New project ▸ Blank Game ▸ Let’s Go!",
          { see: "The editor opens. Room1 is in the Asset Browser." },
        ],
        [
          "Double-click Room1.",
          "Asset Browser ▸ Room1",
          { see: "The room opens as a large empty area with a grid." },
        ],
        ["Select the Background layer.", "Inspector ▸ Layers ▸ Background"],
        [
          "Press the box next to Colour and choose a dark blue.",
          "Inspector ▸ Properties ▸ Colour",
          { see: "The room changes colour." },
        ],
        [
          "Press Run, or F5 on the keyboard. The first run can take a little longer.",
          RUN,
          { see: "A game window filled with your colour." },
        ],
        [
          "Close the game window, then press Ctrl+S (Cmd+S on a Mac) to save.",
          "File ▸ Save Project",
        ],
      ],
      check: "A game window opens and shows the colour you chose.",
      mistakes: [
        [
          "The game window is black.",
          "Colour belongs to the Background layer. Select Background in the Layers list, change Colour and run again.",
        ],
        [
          "The Asset Browser or Inspector is missing.",
          "Open the Windows menu and choose the panel you need.",
        ],
      ],
    },
    q: [
      "choice",
      "What does the Asset Browser show?",
      [
        "Everything that is in your game",
        "Only the pictures you drew",
        "Games made by other people",
      ],
      0,
      "Sprites, objects and rooms are all listed in the Asset Browser. Double-click one to open it.",
      3,
    ],
  },
  "gamemaker-starter-2": {
    task: "Put a player in the room",
    goal: "Draw a green sprite, give it to an object and place that object in the room.",
    why: "A sprite is a picture. An object is a thing in your game that uses the picture and follows your code. Nearly everything you see in a GameMaker game is made this way.",
    result: "A green square in the room that also shows when you run the game.",
    gamemaker: {
      name: "obj_player",
      at: [make("Sprites"), make("Objects")],
      panel: "Create Asset window",
      docs: M + "The_Asset_Editors/Objects.htm",
      notes:
        "Names start with spr_ for sprites and obj_ for objects, so you can tell them apart in code. Use letters, numbers and underscores, without spaces.",
      steps: [
        [
          "Press ⊕ at the top of the Asset Browser, choose Sprites and press Create. Name the sprite spr_player.",
          "Asset Browser ▸ ⊕ ▸ Sprites ▸ Create",
          { see: "The sprite editor opens with an empty picture." },
        ],
        [
          "Press the size button next to W and H. Delete the old width, type 32 and press Apply.",
          "Sprite editor ▸ Resize Sprite",
          { see: "The size is now 32 by 32." },
        ],
        [
          "Press Edit Image. Pick a green, choose the Fill tool and click the picture.",
          "Image editor ▸ Toolbox ▸ Fill tool",
          { see: "The whole picture is green." },
        ],
        [
          "Go back to the sprite editor and set Origin to Middle Centre.",
          "Sprite editor ▸ Origin",
          { see: "A small cross in the middle of the picture." },
        ],
        [
          "Press ⊕ again, choose Objects and press Create. Name the object obj_player.",
          "Asset Browser ▸ ⊕ ▸ Objects ▸ Create",
        ],
        [
          "Press No Sprite and double-click spr_player.",
          "Object editor ▸ Sprite",
          { see: "The object shows the green square." },
        ],
        [
          "Open Room1 and select the Instances layer. Drag obj_player from the Asset Browser into the room, near the left side.",
          "Room editor ▸ Instances layer",
          { see: "The green square is in the room." },
        ],
        [
          "Press Run, then close the game window.",
          RUN,
          { see: "The square is there, but it does not move yet." },
        ],
      ],
      check: "The green square shows in the game window.",
      mistakes: [
        [
          "The sprite becomes thousands of pixels wide.",
          "The new number was added after the old one. Select the old number, delete it and type 32.",
        ],
        [
          "You can’t drop obj_player in the room.",
          "Select the Instances layer first. Objects can’t go on the Background layer.",
        ],
      ],
    },
    q: [
      "choice",
      "What is the difference between a sprite and an object?",
      [
        "A sprite is a picture, and an object uses it and follows code",
        "A sprite moves, and an object never moves",
        "They are two names for the same thing",
      ],
      0,
      "spr_player is only the picture. obj_player shows that picture and will hold the code that moves it.",
      6,
    ],
  },
  "gamemaker-starter-3": {
    task: "Move with the arrow keys",
    goal: "Add two events to obj_player so the arrow keys move it around the room.",
    why: "Events tell GameMaker when to run your code. Create runs once at the start and Step runs again and again while the game is on.",
    result: "A green square you can move in every direction.",
    gamemaker: {
      name: "Step event",
      at: [["obj_player", "Add Event", "Step", "Step"]],
      panel: "Object editor and its Events list",
      docs: GML + "Game_Input/Keyboard_Input/keyboard_check.htm",
      notes:
        "GameMaker’s language is called GML. keyboard_check gives 1 while a key is held down and 0 when it isn’t.",
      steps: [
        ["Double-click obj_player to open it.", "Asset Browser ▸ obj_player"],
        [
          "Press Add Event and choose Create.",
          "Object editor ▸ Add Event ▸ Create",
        ],
        [
          "If GameMaker asks for a scripting language, choose GML Code and press OK.",
          "Scripting Preference ▸ GML Code",
          { see: "An empty code window." },
        ],
        [
          "Type this line. It sets the speed of the player.",
          "Code window ▸ Create",
          { code: ["gml", create] },
        ],
        [
          "Press Add Event again. Choose Step, then Step.",
          "Object editor ▸ Add Event ▸ Step",
        ],
        ["Type this code.", "Code window ▸ Step", { code: ["gml", move] }],
        [
          "Press Run and hold the arrow keys.",
          RUN,
          { see: "The square moves while you hold a key." },
        ],
      ],
      check:
        "The green square moves with the arrow keys and stops when you let go.",
      mistakes: [
        [
          "An error says move_speed is “not set before reading it”.",
          "Add the Create event to obj_player and check that it has the line move_speed = 4;",
        ],
        [
          "The square does not move.",
          "Click the game window first, so it gets the keys. Then check that the code is in the Step event.",
        ],
      ],
    },
    q: [
      "choice",
      "Which event runs again and again while the game is on?",
      ["Step", "Create", "Destroy"],
      0,
      "Create runs once when the object appears. Step runs many times each second, so it is the place for movement.",
      5,
    ],
  },
  "gamemaker-starter-4": {
    task: "Collect a coin",
    goal: "Make a yellow coin that disappears when the player touches it.",
    why: "“When these two things touch, do that” is behind coins, doors, enemies and traps. In GameMaker this is called a Collision event.",
    result: "A coin that disappears when you move into it.",
    gamemaker: {
      name: "Collision event",
      at: [["obj_player", "Add Event", "Collision", "obj_coin"]],
      panel: "Add Event list",
      docs: GML + "Asset_Management/Instances/instance_destroy.htm",
      notes:
        "This event is inside obj_player. In the code, other means the thing the player touched, so here it is the coin.",
      steps: [
        [
          "Make a sprite called spr_coin. Set its size to 32 as before.",
          "Asset Browser ▸ ⊕ ▸ Sprites ▸ Create",
        ],
        [
          "Press Edit Image and pick a yellow. Choose the filled Ellipse tool and drag from one corner to the other.",
          "Image editor ▸ Toolbox ▸ Ellipse tool",
          { see: "A yellow circle." },
        ],
        [
          "Go back to the sprite editor and set Origin to Middle Centre.",
          "Sprite editor ▸ Origin",
        ],
        [
          "Make an object called obj_coin and give it spr_coin.",
          "Asset Browser ▸ ⊕ ▸ Objects ▸ Create",
        ],
        [
          "Open Room1, select the Instances layer and drag one obj_coin to the right of the player.",
          "Room editor ▸ Instances layer",
        ],
        [
          "Open obj_player. Press Add Event, choose Collision and then obj_coin.",
          "Object editor ▸ Add Event ▸ Collision ▸ obj_coin",
        ],
        ["Type this code.", "Code window ▸ obj_coin", { code: ["gml", coin] }],
        [
          "Press Run and move into the coin.",
          RUN,
          { see: "The coin disappears." },
        ],
        [
          "Look for your message at the bottom of GameMaker, then close the game window.",
          "Output window",
          { see: "The line “Coin collected”." },
        ],
      ],
      check: "The coin disappears and Output shows “Coin collected”.",
      mistakes: [
        [
          "The player disappears instead of the coin.",
          "Write instance_destroy(other); with the word other. Without it, the object that runs the code is removed.",
        ],
        [
          "Nothing happens when you touch the coin.",
          "The Collision event must be in obj_player and must name obj_coin.",
        ],
      ],
    },
    q: [
      "choice",
      "The Collision event is in obj_player. What does other mean in its code?",
      ["The coin that was touched", "The player", "Every object in the room"],
      0,
      "other is the second thing in the collision. The code runs in the player, so other is the coin.",
      6,
    ],
  },
  "gamemaker-starter-5": {
    task: "Count the coins",
    goal: "Show a Coins score on the screen and add one point for every coin.",
    why: "A score gives players a reason to collect things. Keeping it in its own object means every other object can use it.",
    result: "The text “Coins: 0” in the corner, which goes up with each coin.",
    gamemaker: {
      name: "Draw GUI event",
      at: [["obj_game", "Add Event", "Draw", "Draw GUI"]],
      panel: "Collision code window",
      docs: M + "The_Asset_Editors/Object_Properties/Draw_Events.htm",
      notes:
        "Draw GUI draws on top of the game. Position 0, 0 is the top left corner of the screen.",
      steps: [
        [
          "Make an object called obj_game. It does not need a sprite.",
          "Asset Browser ▸ ⊕ ▸ Objects ▸ Create",
        ],
        [
          "Add a Create event to obj_game and type this line.",
          "Code window ▸ Create",
          { code: ["gml", start] },
        ],
        [
          "Press Add Event, choose Draw and then Draw GUI. Type this code.",
          "Code window ▸ Draw GUI",
          { code: ["gml", score] },
        ],
        [
          "Open the obj_coin event in obj_player and replace its code with this.",
          "Collision code window",
          {
            code: ["gml", scoringCoin],
            see: "The new version adds 1 to the score.",
          },
        ],
        [
          "Open Room1 and select the Instances layer. Drag one obj_game into the room.",
          "Room editor ▸ Instances layer",
          { see: "A small question mark, because obj_game has no picture." },
        ],
        [
          "Drag two more obj_coin into the room, so there are three.",
          "Room editor ▸ Instances layer",
        ],
        [
          "Press Run and collect the coins.",
          RUN,
          { see: "The number goes up by 1 for each coin." },
        ],
      ],
      check:
        "The corner shows “Coins: 0” and the number goes up by 1 per coin.",
      mistakes: [
        [
          "An error says “Unable to find instance for object index”.",
          "obj_game is not in the room. Open Room1 and drag one in.",
        ],
        [
          "The score never shows.",
          "Check that the text code is in the Draw GUI event of obj_game, and that obj_game is in the room.",
        ],
      ],
    },
    q: [
      "spot",
      "This line stops the game with an error. What is missing?",
      ["string(coins)", "A second draw_text", "The word other"],
      0,
      "You can only join text to text. string() turns the number into text first.",
      2,
      'draw_text(24, 24, "Coins: " + coins);',
    ],
  },
  "gamemaker-starter-6": {
    task: "Add walls and finish the game",
    goal: "Add walls, a win message and a restart key, then test the whole game.",
    why: "Walls give the room a shape, and an ending tells players they made it. Now your project is a complete small game.",
    result:
      "A small game with a start, a goal, an ending and a way to play again.",
    gamemaker: {
      name: "obj_wall",
      at: [["Asset Browser", "obj_wall"]],
      panel: "Room editor and Asset Browser",
      docs: GML + "Movement_And_Collisions/Movement/move_and_collide.htm",
      notes:
        "move_and_collide moves the player and keeps it out of the object you name. If it can, the player slides around the wall.",
      steps: [
        [
          "Make a sprite called spr_wall. Keep the size at 64, fill it with a grey-blue and set Origin to Middle Centre.",
          "Asset Browser ▸ ⊕ ▸ Sprites ▸ Create",
        ],
        [
          "Make an object called obj_wall and give it spr_wall.",
          "Asset Browser ▸ ⊕ ▸ Objects ▸ Create",
        ],
        [
          "Open Room1 and select the Instances layer. Place a row of obj_wall. Hold Alt and click to add more copies.",
          "Room editor ▸ Instances layer",
          { see: "A wall made of blocks. Leave space around the player." },
        ],
        [
          "Open the Step event of obj_player and replace its code with this.",
          "Step code window with walls",
          { code: ["gml", walls] },
        ],
        [
          "Open the Draw GUI event of obj_game and replace its code with this.",
          "Draw GUI code window with the win message",
          { code: ["gml", win] },
        ],
        [
          "Add a Step event to obj_game and type this code.",
          "Code window ▸ Step in obj_game",
          { code: ["gml", restart] },
        ],
        [
          "Press Run. Walk into the wall, collect all three coins and press R.",
          RUN,
          {
            see: "The wall stops you. The win message shows, and R starts again.",
          },
        ],
        [
          "Close the game window and press Ctrl+S (Cmd+S on a Mac) to save your game.",
          "File ▸ Save Project",
        ],
      ],
      check:
        "Walls stop the player, the win message shows after the last coin and R starts the game again.",
      mistakes: [
        [
          "The player can’t move at all.",
          "The player may be inside a wall. Move obj_player to an empty place in the room.",
        ],
        [
          "R does nothing.",
          'The check needs a capital letter: ord("R"). The code must be in the Step event of obj_game.',
        ],
      ],
    },
    q: [
      "choice",
      "How does the game know that every coin is collected?",
      [
        "instance_exists(obj_coin) finds no coins",
        "The score reaches 100",
        "The player touches the wall",
      ],
      0,
      "instance_exists checks for a coin in the room. The ! in front means “not”, so the message shows when none are left.",
      5,
    ],
  },
};

for (const lesson of Object.values(course)) lesson.engines = ["gamemaker"];
export default course;
