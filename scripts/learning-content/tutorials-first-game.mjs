// Tutorials: the lessons 4 to 8 of Godot 4 Fundamentals. Shorthand is documented in
// common.mjs, and `second` is the other task of a lesson. Every step was done in Godot
// 4.8 on 27 December 2026 and filmed (scripts/videos/godot). The videos show the same
// steps in the same order.
import * as c from "./first-game.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const gd = (text) => ({ code: ["gdscript", text.trimEnd()] });
const RUN = "Run bar ▸ Run Current Scene (F6)";
const inspector = (path) => "Inspector ▸ " + path;
const plus = (parent) => `Scene dock ▸ ${parent} ▸ +`;
const settings = (path) => "Project ▸ Project Settings ▸ " + path;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "Walk with the arrow keys",
];
const godot = (name, at, docs, steps, check, mistakes, more = {}) => ({
  ...{ name, at: [at], panel: at[0], docs: D + docs, steps, check, mistakes },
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

const course = {
  "godot-4-fundamentals-4": {
    task: "Make a coin and place copies",
    goal: "Build a coin as a scene of its own, and place it three times.",
    why: "A level can have a hundred coins. Nobody wants to build each of them from three nodes.",
    result: "Three coins in the level, and one file from which they all come.",
    pre,
    godot: godot(
      "Instanced scene",
      ["Scene tabs", "+", "Other Node", "Area2D"],
      "getting_started/step_by_step/instancing.html",
      [
        [
          "Open an empty scene with the plus beside the tab main.",
          "Scene tabs ▸ Add a new scene",
        ],
        [
          "Press Other Node, create an Area2D, and name it Coin.",
          "Scene dock ▸ Other Node",
        ],
        [
          "Add a Sprite2D named Look, and drag coin.svg onto Texture.",
          plus("Coin"),
        ],
        [
          "Select Coin and add a CollisionShape2D named Shape. Give it a CircleShape2D with a Radius of 20.",
          plus("Coin"),
        ],
        ["Save it with Ctrl+S as coin.tscn.", "Scene ▸ Save Scene (Ctrl+S)"],
        [
          "Go back to the tab main, and drag coin.tscn into the picture three times.",
          "FileSystem dock ▸ coin.tscn",
          { see: "Coin, Coin2 and Coin3 in the Scene dock." },
        ],
      ],
      "A small film icon stands beside each coin. It opens the file from which this copy comes.",
      [
        [
          "The coins lie inside of another node.",
          "Select Main before you drag. A new copy becomes a child of the chosen node.",
        ],
        [
          "The triangle at Coin is yellow.",
          "The area has no shape yet. The CollisionShape2D has to be its child, and its Shape must not be empty.",
        ],
      ],
    ),
    q: quiz(
      "What does an Area2D do?",
      "It notices what comes in, but does not block it",
      ["It stops everything that touches it", "It only draws a picture"],
      "That is why it fits things to collect, doors and dangers.",
    ),
    second: {
      task: "Change one, change all",
      goal: "Let every coin grow and be collected, by changing one file.",
      why: "This is why scenes are so useful: you repair or improve a thing once, and it is right everywhere.",
      result: "Larger coins that disappear when the hero touches them.",
      pre,
      godot: godot(
        "body_entered",
        ["Scene dock", "Coin", "Open in Editor"],
        "tutorials/physics/using_area_2d.html",
        [
          [
            "Click the film icon beside Coin. Its scene opens.",
            "Scene dock ▸ Coin ▸ Open in Editor",
          ],
          [
            "Select Look, open Transform, and set both numbers of Scale to 1.5.",
            inspector("Transform ▸ Scale"),
          ],
          [
            "Select Coin, press the button with the scroll, switch Template off, and press Create.",
            "Scene dock ▸ Attach Script",
          ],
          [
            "Write the script, and save. body_entered is sent when a body comes in.",
            "Script editor",
            gd(c.coinSimple),
          ],
          [
            "Go back to main, press F6, and collect the coins.",
            RUN,
            { see: "All three are larger, and all three disappear." },
          ],
        ],
        "You never touched Coin2 and Coin3, and they work as well.",
        [
          [
            "Only one coin changed.",
            "You changed the copy in main. Open the scene of the coin with the film icon.",
          ],
          [
            "Nothing happens at a touch.",
            "The line with connect is missing, or the function has another name than in this line.",
          ],
        ],
      ),
      q: quiz(
        "You change coin.tscn. What happens to the copies in main?",
        "All of them change",
        ["Only the first one changes", "They have to be placed again"],
        "They come from this file. A value that you change at one copy stays its own.",
      ),
    },
  },
  "godot-4-fundamentals-5": {
    task: "Give jumping its own keys",
    goal: "Make an action named jump, and let two keys start it.",
    why: "Players want other keys, or play with a gamepad. With actions you never have to change the code for that.",
    result: "A hero who jumps with Space and with W.",
    pre,
    godot: godot(
      "Input Map",
      ["Project", "Project Settings", "Input Map"],
      "tutorials/inputs/input_examples.html",
      [
        [
          "Open hero.gd, and find the line that asks for ui_up.",
          "FileSystem dock ▸ hero.gd",
        ],
        [
          "Open the Project Settings, and choose the tab Input Map.",
          settings("Input Map"),
        ],
        [
          "Write jump into Add New Action, and press Add.",
          settings("Input Map ▸ Add New Action"),
        ],
        [
          "Press the plus beside jump, then the space bar, and OK. Do it again with W.",
          settings("Input Map ▸ jump ▸ +"),
          { see: "Two keys below jump." },
        ],
        [
          "In the script, replace ui_up by jump.",
          "Script editor",
          { code: ["gdscript", 'Input.is_action_just_pressed("jump")'] },
        ],
        ["Press F6, and jump with both keys.", RUN],
      ],
      "The arrow up does nothing any more, because it does not belong to jump.",
      [
        [
          "The Output says that the action does not exist.",
          "The name in the script and in the Input Map must be the same, letter by letter.",
        ],
        [
          "The hero flies up while the key is held.",
          "Ask with is_action_just_pressed and is_on_floor, not with is_action_pressed.",
        ],
      ],
    ),
    q: quiz(
      "Why does the script ask for jump, and not for the space bar?",
      "So the keys can change without new code",
      ["Because Space is too long a word", "So the hero jumps higher"],
      "One action can hold keys, mouse buttons and buttons of a gamepad.",
    ),
    second: {
      task: "Let a camera follow",
      goal: "Add a camera to the hero that stays inside of the world.",
      why: "Worlds are larger than the window. The camera decides what the player sees, and what stays a secret.",
      result: "A camera that follows softly, and stops at the edges.",
      pre: [pre[0], "Walk with the arrow keys, and jump with Space"],
      godot: godot(
        "Camera2D",
        ["Scene dock", "Hero", "+", "Camera2D"],
        "tutorials/2d/2d_transforms.html",
        [
          [
            "Press F6 and walk to the right.",
            RUN,
            { see: "The hero leaves the window." },
          ],
          [
            "Open the scene of the hero with the film icon. Add a Camera2D, name it Camera, and save.",
            plus("Hero"),
          ],
          [
            "Run main again.",
            RUN,
            { see: "The camera follows, but shows gray places." },
          ],
          [
            "Select Camera and open Limit. Write 0 for Left and Top, 2560 for Right, and 540 for Bottom.",
            inspector("Limit"),
          ],
          [
            "Switch Position Smoothing on, and save.",
            inspector("Position Smoothing"),
          ],
          [
            "Run main, and walk to the end of the world.",
            RUN,
            { see: "The camera stops at the edge, and the hero walks on." },
          ],
        ],
        "There is no gray to be seen, neither at the left nor at the right end.",
        [
          [
            "The camera does not move.",
            "It has to be a child of Hero, not of Main.",
          ],
          [
            "The camera lags far behind.",
            "Raise Speed below Position Smoothing. 5 is the usual value.",
          ],
        ],
      ),
      q: quiz(
        "Why does the camera follow without any code?",
        "It is a child of the hero",
        ["Cameras always follow the mouse", "It has the same name"],
        "Children move with their parent.",
      ),
    },
  },
  "godot-4-fundamentals-6": {
    task: "Paint a level with tiles",
    goal: "Paint grass, earth and stone with a brush.",
    why: "Placing each stone by hand takes hours. With tiles you paint a level in minutes, and change it just as fast.",
    result: "Ground and two platforms from three small pictures.",
    pre: [pre[0], "Walk with the arrow keys, and jump with Space"],
    godot: godot(
      "TileMapLayer",
      ["Scene dock", "Main", "+", "TileMapLayer"],
      "tutorials/2d/using_tilemaps.html",
      [
        ["Select Main, add a TileMapLayer, and name it Tiles.", plus("Main")],
        [
          "Click the empty field beside Tile Set, choose TileSet, and set Tile Size to 64 and 64.",
          inspector("Tile Set"),
        ],
        [
          "Drag grass.svg, earth.svg and stone.svg one by one into the list of the TileSet panel. Answer Yes each time.",
          "TileSet ▸ Tile Sources",
        ],
        [
          "Open TileMap at the bottom, and zoom out with the minus in the 2D view.",
          "Bottom panel ▸ TileMap",
        ],
        [
          "Choose grass, click its tile, and paint a line. Do the same with earth and stone.",
          "TileMap ▸ Tiles",
          { see: "The level in squares." },
        ],
        [
          "Press F6.",
          RUN,
          { see: "The level is there, but the hero falls through it." },
        ],
      ],
      "The right mouse button removes a tile again.",
      [
        [
          "The tiles are cut into small pieces.",
          "Tile Size was still 16. Set it to 64 before you drag the pictures in, or remove the source and add it again.",
        ],
        [
          "Nothing is painted.",
          "Tiles has to be selected in the Scene dock, and one tile in the TileMap panel.",
        ],
      ],
    ),
    q: quiz(
      "What is a TileSet?",
      "The collection of tiles that you paint with",
      ["The finished level", "A script for the ground"],
      "The TileMapLayer is the paper, and the TileSet is the box of colors.",
    ),
    second: {
      task: "Make the tiles solid",
      goal: "Give each kind of tile a shape, so that the hero can stand on it.",
      why: "The shape belongs to the kind of tile. Every square that you paint later is solid at once.",
      result:
        "A level in which the hero walks and jumps from platform to platform.",
      pre: [pre[0], "Walk with the arrow keys, and jump with Space"],
      godot: godot(
        "Physics Layers",
        ["Inspector", "Tile Set", "Physics Layers"],
        "tutorials/2d/using_tilesets.html",
        [
          [
            "Select Tiles, and click the TileSet beside Tile Set.",
            inspector("Tile Set"),
          ],
          [
            "Open Physics Layers, and press Add Element.",
            inspector("Tile Set ▸ Physics Layers"),
          ],
          [
            "In the TileSet panel choose Paint, and as the property Physics Layer 0.",
            "TileSet ▸ Paint",
          ],
          [
            "Open the menu with three dots, and choose Reset to default tile shape.",
            "TileSet ▸ Paint ▸ Physics Layer 0",
          ],
          [
            "Click the tile at the right. Choose earth and stone in the list, and click their tiles, too.",
            "TileSet ▸ Tile Sources",
            { see: "A blue cover on each tile." },
          ],
          [
            "Press F6, and jump onto the platforms.",
            RUN,
            { see: "The hero stands on every square." },
          ],
        ],
        "Paint one more platform. It is solid without another step.",
        [
          [
            "The hero still falls through one kind.",
            "This tile has no blue cover. Choose it in the list, and click it in Paint.",
          ],
          [
            "There is no Physics Layer 0 in the list.",
            "Add Element was not pressed, or another TileSet is chosen.",
          ],
        ],
      ),
      q: quiz(
        "You paint 50 more squares of stone. How many shapes do you have to add?",
        "None",
        ["50", "One for each platform"],
        "The shape belongs to the tile in the TileSet.",
      ),
    },
  },
  "godot-4-fundamentals-7": {
    task: "Count and show the coins",
    goal: "Show a number in the corner that grows with each coin.",
    why: "A game has to tell the player what has changed. Numbers in a corner are the simplest way.",
    result: "“Coins: 3” at the top left, wherever the camera is.",
    pre: [pre[0], "Walk with the arrow keys, and jump with Space"],
    godot: godot(
      "CanvasLayer",
      ["Scene dock", "Main", "+", "CanvasLayer"],
      "tutorials/2d/canvas_layers.html",
      [
        ["Press F6 and collect a coin.", RUN, { see: "Nobody counts." }],
        ["Select Main, add a CanvasLayer, and name it Hud.", plus("Main")],
        [
          "Add a Label to Hud, name it Points, and write Coins: 0 into Text.",
          plus("Hud"),
        ],
        [
          "Set Position to 24 and 16, and in Theme Overrides the Font Size to 32.",
          inspector("Layout ▸ Transform ▸ Position"),
        ],
        [
          "Write main.gd. It connects all coins with one function.",
          "Script editor",
          gd(c.mainCounts),
        ],
        [
          "Press F6, and collect a few coins.",
          RUN,
          { see: "The number grows, and stays in its corner." },
        ],
      ],
      "Walk to the end of the world. The number is still at the same place of the window.",
      [
        [
          "The number moves away with the world.",
          "The Label has to be a child of the CanvasLayer.",
        ],
        [
          "The game stops with “null instance”.",
          "The names in the script are Coins, Hud and Points. The nodes need exactly these names.",
        ],
      ],
    ),
    q: quiz(
      "Why does the Label lie in a CanvasLayer?",
      "So the camera does not move it",
      ["So it is drawn faster", "Labels work only there"],
      "A CanvasLayer belongs to the window, and not to the world.",
    ),
    second: {
      task: "Build a start menu",
      goal: "Add two buttons that start and end the game.",
      why: "Players want to get ready before it begins. A menu is also the place for settings and names later.",
      result: "A menu with Start and Quit.",
      pre: [pre[0], "The scene menu.tscn, which already has a title"],
      godot: godot(
        "VBoxContainer and Button",
        ["Scene dock", "Buttons", "+", "Button"],
        "tutorials/scripting/change_scenes_manually.html",
        [
          [
            "Open menu.tscn, and look at Buttons. It is a VBoxContainer.",
            "FileSystem dock ▸ menu.tscn",
          ],
          [
            "Add a Button to Buttons. Name it Start, and write Start into Text.",
            plus("Buttons"),
          ],
          [
            "Select Buttons again, and add a second Button named Quit with this text.",
            plus("Buttons"),
          ],
          [
            "Select Menu, and give it a script without a template.",
            "Scene dock ▸ Attach Script",
          ],
          ["Write the script, and save.", "Script editor", gd(c.menuScript)],
          [
            "Press F6, and click Start.",
            RUN,
            { see: "The menu is gone, and the level begins." },
          ],
        ],
        "Quit closes the window.",
        [
          [
            "The buttons lie on top of each other.",
            "They have to be children of Buttons. The container places its children, and nothing else.",
          ],
          [
            "Start does nothing.",
            "Look at the Output. Mostly the path of the scene is wrong. It is res://main.tscn.",
          ],
        ],
      ),
      q: quiz(
        "What does a VBoxContainer do?",
        "It places its children below each other",
        ["It changes the scene", "It draws a frame around the window"],
        "So you never have to move buttons by hand. An HBoxContainer places them side by side.",
      ),
    },
  },
  "godot-4-fundamentals-8": {
    task: "Give the game a name and a start",
    goal: "Set the name, the first scene and the window of your game.",
    why: "Until now you started single scenes. A finished game knows by itself where it begins.",
    result: "A game named Coin Run that begins with its menu.",
    pre: [pre[0], "Walk with the arrow keys, and jump with Space"],
    godot: godot(
      "Project Settings",
      ["Project", "Project Settings", "General"],
      "tutorials/rendering/multiple_resolutions.html",
      [
        ["Open the Project Settings, and choose General.", settings("General")],
        [
          "In Config, write Coin Run into Name.",
          settings("Application ▸ Config ▸ Name"),
        ],
        [
          "In Run, set Main Scene to menu.tscn.",
          settings("Application ▸ Run ▸ Main Scene"),
        ],
        [
          "In Window, set the Mode below Stretch to canvas_items, and close the settings.",
          settings("Display ▸ Window ▸ Stretch ▸ Mode"),
        ],
        [
          "Press F5.",
          "Run bar ▸ Run Project (F5)",
          { see: "The game begins with the menu." },
        ],
      ],
      "Pull at the corner of the game window. The picture grows with it, and keeps its shape.",
      [
        [
          "F5 starts the wrong scene.",
          "F5 starts the Main Scene, and F6 the scene that is open.",
        ],
        [
          "There are bars at the sides.",
          "The window has another shape than the game. Set Aspect to expand, if it may show more of the world.",
        ],
      ],
    ),
    q: quiz(
      "What is the difference between F5 and F6?",
      "F5 starts the whole game, and F6 the open scene",
      ["F5 is faster", "F6 saves the project first, and F5 does not"],
      "F6 is good for trying out, and F5 for testing the game as players see it.",
    ),
    second: {
      task: "Prepare the export",
      goal: "Make an export preset, and pack the game into one file.",
      why: "Your friends have no Godot. An export gives them a program that they only have to open.",
      result: "coin-run.zip with the whole game, and a preset for Windows.",
      pre: [
        pre[0],
        "For a finished program: the export templates of your version, about one gigabyte. The steps here also work without them",
      ],
      godot: godot(
        "Export preset",
        ["Project", "Export", "Add..."],
        "tutorials/export/exporting_projects.html",
        [
          ["Choose Project ▸ Export.", "Project ▸ Export..."],
          [
            "Press Add, and choose Windows Desktop, or the system of your players.",
            "Export ▸ Add...",
          ],
          [
            "Read the red lines. Manage Export Templates loads what is missing, once for each version of Godot.",
            "Export ▸ Manage Export Templates",
          ],
          [
            "Press Export PCK/ZIP, write coin-run.zip, switch Export As Patch off, and save.",
            "Export ▸ Export PCK/ZIP...",
            { see: "The file coin-run.zip in the folder of the project." },
          ],
          [
            "With the templates, press Export Project instead. Then you get a program for this system.",
            "Export ▸ Export Project...",
          ],
        ],
        "The export ends without a red message in the Output. That means that no file is missing.",
        [
          [
            "Export Project is gray.",
            "The templates are missing. They must have exactly the version of your Godot.",
          ],
          [
            "Windows warns when a friend opens the game.",
            "The program has no signature. That is normal for small games, and your friend can still decide to open it.",
          ],
        ],
        {
          notes:
            "The video shows the export without the templates, so it does not show a finished program. Try the exported game on another computer before you give it to many people.",
        },
      ),
      q: quiz(
        "What are export templates?",
        "The ready-made programs into which Godot puts your game",
        ["Levels that you can copy", "Pictures for the page in the store"],
        "Each system has its own one, and each version of Godot as well.",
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
