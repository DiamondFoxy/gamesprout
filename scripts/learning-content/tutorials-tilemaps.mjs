// Tutorials: Tilemaps & World Building. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 30 December 2026 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import * as c from "./tilemaps.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const tiles = (more) => `TileMap panel${more ? " ▸ " + more : ""}`;
const set = (more) => `TileSet panel${more ? " ▸ " + more : ""}`;
const file = (name) => "FileSystem dock ▸ " + name;
const key = (name) => "Game window ▸ key " + name;
const inspector = (more) => "Inspector ▸ " + more;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You can open a scene and run it, for example from Godot 4 Fundamentals",
];
/** Lines of a finished file, from one text to another one, below the line `after`. */
const code = (task, name, first, last = first, after = "") => {
  const rows = c.projects[task].end[name].trimEnd().split("\n");
  const top = rows.findIndex((row) => row.includes(after));
  const a = rows.findIndex((row, n) => n >= top && row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last));
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${name}: ${first} … ${last}`);
  return {
    code: ["gdscript", rows.slice(a, b + 1).join("\n")],
  };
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
const SETS = "tutorials/2d/using_tilesets.html";
const MAPS = "tutorials/2d/using_tilemaps.html";
const LAYER = "classes/class_tilemaplayer.html";
const NOISE = "classes/class_fastnoiselite.html";

const tasks = [
  task(
    [
      "A set of tiles",
      "Make a TileSet from one picture, and place your first tiles.",
      "Nearly every 2D world is made of tiles: a few small pictures that are used again and again. You paint with them, and a large level needs hardly any memory.",
      "A layer named Ground with three tiles from your own set.",
    ],
    godot(
      "Your first TileSet",
      ["TileSet panel", "Tile Sources"],
      SETS,
      [
        [
          "Select Main, add a TileMapLayer, and name it Ground. It is a grid that holds one tile in each square.",
          "Scene dock ▸ + ▸ TileMapLayer",
        ],
        [
          "At Tile Set, choose the new TileSet. Then set its Tile Size to 64 by 64, because the pictures have this size.",
          inspector("Tile Set ▸ New TileSet ▸ Tile Size"),
        ],
        [
          "Open the TileSet panel, drag tiles.svg into its list, and answer Yes. Godot cuts the picture into eight tiles.",
          set("Tile Sources"),
        ],
        [
          "Open the TileMap panel, choose a tile, and click in the scene. Place grass, a meadow and sand side by side, and press F6.",
          tiles("Tiles"),
          { see: "Three tiles that touch without a gap." },
        ],
      ],
      "Choose the planks, and click on one of your tiles. The new tile replaces the old one.",
      [
        [
          "The tiles are cut in the wrong places.",
          "Set the Tile Size to 64 before you drag the picture into the panel. Otherwise Godot cuts it into squares of 16.",
        ],
        [
          "There is no TileMap panel.",
          "It only shows while a TileMapLayer is selected. Click Ground in the Scene dock.",
        ],
      ],
    ),
    quiz(
      "What is the difference between a TileSet and a TileMapLayer?",
      "The set holds the tiles, and the layer says where they lie",
      ["The set is for 3D, and the layer is for 2D", "There is none"],
      "Many layers and many levels can use the same set.",
      1,
    ),
  ),
  task(
    [
      "Paint fast",
      "Build an island with the rectangle, the line, the bucket and the eraser.",
      "A level has hundreds of tiles. With the right tool, that is a matter of seconds, and you dare to try more ideas.",
      "Deep water, a beach, grass, and a way of stone.",
    ],
    godot(
      "Tools for painting",
      ["TileMap panel", "Tiles"],
      MAPS,
      [
        [
          "Select Ground, choose the rectangle and the water, and drag over 15 by 9 squares.",
          tiles("Rectangle"),
        ],
        [
          "Drag a smaller rectangle of sand on it, and one of grass on the sand.",
          tiles("Rectangle"),
        ],
        ["Draw the way of stone with the line tool.", tiles("Line")],
        [
          "Try the eraser, and take it back with Ctrl+Z. Then choose the bucket and the deep water, and click the sea.",
          tiles("Bucket"),
          { see: "All water that is connected changes at once." },
        ],
        [
          "Press F6, and look at the edges. They are hard squares. The next lesson gives them a real coast.",
          RUN,
        ],
      ],
      "With the picker, click any tile in the scene. It becomes the chosen tile, so you do not have to look for it in the list.",
      [
        [
          "The bucket fills more than you want.",
          "Leave Contiguous on. Then it only fills tiles that touch each other.",
        ],
        [
          "Nothing is painted any more.",
          "Look at the eraser. While it is on, every tool takes tiles away.",
        ],
      ],
    ),
    quiz(
      "You want to change the whole sea, and leave a lake with the same tile as it is. What do you use?",
      "The bucket with Contiguous on",
      ["The bucket with Contiguous off", "The line"],
      "Contiguous means that only tiles that touch each other are filled.",
      0,
    ),
  ),
  task(
    [
      "A coast that fits by itself",
      "Paint an island with a terrain, and let Godot choose the right piece for every edge.",
      "This is called auto-tiling. The set has 47 coast pieces, and choosing them by hand would take hours. Rules do it while you paint.",
      "An island with round corners, bays and a lake, without one wrong edge.",
    ],
    godot(
      "Auto-tiling with terrains",
      ["TileMap panel", "Terrains", "Island"],
      MAPS,
      [
        [
          "Select Ground, and look at the picture Coast. Every piece has its beach on other sides.",
          tiles("Tiles ▸ Coast"),
        ],
        [
          "Open the page Terrains, and choose Island. In this set, each piece already knows its neighbors.",
          tiles("Terrains ▸ Island"),
        ],
        [
          "Choose the rectangle, and drag two of them that overlap.",
          tiles("Terrains ▸ Rectangle"),
          { see: "They become one island with one coast around it." },
        ],
        [
          "Change to the brush, and add bays and corners.",
          tiles("Terrains ▸ Paint"),
        ],
        [
          "Turn the eraser on, and draw a lake into the land. Press F6.",
          tiles("Terrains ▸ Eraser"),
          { see: "The lake gets its own beach." },
        ],
      ],
      "Take away single squares until only a thin strip of land is left. A fitting piece exists for this, too.",
      [
        [
          "Straight pieces lie beside each other without a connection.",
          "Paint with the terrain, and not with single tiles from the page Tiles.",
        ],
        [
          "Two islands that touch do not join.",
          "Choose Connect Mode at the beginning of the row of tiles, and not Path Mode.",
        ],
      ],
    ),
    quiz(
      "How does Godot know which coast piece belongs into a square?",
      "It looks at the squares around it",
      ["It takes one by chance", "It takes the piece that you painted last"],
      "Each piece says on which sides and corners land goes on.",
      2,
    ),
  ),
  task(
    [
      "Teach a way",
      "Make a terrain of your own, so that a way finds its bends and crossings.",
      "The coast came ready for use. For your own pictures you have to tell Godot what fits together. After that, you never think about it again.",
      "A terrain named Way, and a way with bends and a junction.",
    ],
    godot(
      "A terrain of your own",
      ["TileSet panel", "Paint", "Terrains"],
      SETS,
      [
        [
          "Double-click world.tres. Open Terrain Sets, and add a second element.",
          inspector("Terrain Sets ▸ Add Element"),
        ],
        [
          "Set its Mode to Match Sides: a way only goes to four sides. Open Terrains, add an element, and name it Way.",
          inspector("Terrain Sets ▸ Mode, Terrains"),
        ],
        [
          "Choose the picture Way, then Paint, and Terrains as the property. Take Terrain Set 1, and draw over all 16 pieces.",
          set("Paint ▸ Terrains ▸ Terrain Set"),
        ],
        [
          "Now choose Way as the Terrain, and draw along the ways in the picture, from the middle of a piece to the middle of the next one. The single dot at the top left gets one click.",
          set("Paint ▸ Terrains ▸ Terrain"),
          { see: "The color covers the ways, and no side that is closed." },
        ],
        [
          "Save. Select Paths, choose Way on the page Terrains, and draw a way with bends and a junction. Press F6.",
          tiles("Terrains ▸ Way"),
          { see: "Every piece fits, also where two ways meet." },
        ],
      ],
      "Draw one way across another one. A crossing with four arms appears.",
      [
        [
          "A wrong piece appears at one place.",
          "One side is marked too much or is missing. Choose No Terrain, draw over the wrong side, and mark it again.",
        ],
        [
          "Painting on the pieces does nothing.",
          "First give the pieces the Terrain Set, and then the Terrain. These are two steps.",
        ],
      ],
      "Not sure whether all sides are right? Compare with the finished project of this task.",
    ),
    quiz(
      "Why does a way need only 16 pieces, and the coast 47?",
      "For a way, only the four sides count, and not the corners",
      ["A way is smaller", "A way has only one color"],
      "Four sides that are open or closed give 2 × 2 × 2 × 2 = 16 pieces.",
      0,
    ),
  ),
  task(
    [
      "Things on their own layer",
      "Put trees, rocks and flowers on a second layer above the ground.",
      "One square of a layer has room for one tile. With layers you can change the forest and keep the ground.",
      "A layer named Things with trees, a rock, flowers and a mushroom.",
    ],
    godot(
      "A second layer",
      ["Scene dock", "TileMapLayer"],
      MAPS,
      [
        [
          "Select Ground, and place one tree from the picture Things. The grass below it is gone. Take it back with Ctrl+Z.",
          tiles("Tiles ▸ Things"),
        ],
        [
          "Select Main, add another TileMapLayer, name it Things, and drag world.tres to its Tile Set.",
          "Scene dock ▸ + ▸ TileMapLayer",
        ],
        [
          "Choose the tree, and plant a few. Then take the pine.",
          tiles("Tiles ▸ Things"),
          {
            see: "The grass stays, and the trees reach into the square above.",
          },
        ],
        [
          "Add a rock, flowers and a mushroom. Press F6.",
          tiles("Tiles ▸ Things"),
        ],
      ],
      "Click the eye beside Things in the Scene dock. Only the things vanish, and the ground is complete.",
      [
        [
          "The trees are below the grass.",
          "What is lower in the Scene dock is drawn later. Drag Things below Ground and Paths.",
        ],
        [
          "The new layer has no tiles.",
          "Every layer needs a Tile Set. Drag world.tres to it.",
        ],
      ],
      "With Shift you can choose several tiles. Turn on the dice, and the brush mixes them by chance, which is good for a meadow.",
    ),
    quiz(
      "Why do trees get a layer of their own?",
      "One square of a layer has room for only one tile",
      ["Trees are too large for the ground", "Layers make the game faster"],
      "Without it, each tree would replace the grass below it.",
      2,
    ),
  ),
  task(
    [
      "In front or behind",
      "Let the explorer walk behind the trees and in front of them.",
      "From above and a little from the side: many famous games look like this. The view only works if things are drawn in the right order.",
      "An explorer who vanishes behind a tree, and comes back in front of it.",
    ],
    godot(
      "Y Sort",
      ["Inspector", "CanvasItem", "Ordering", "Y Sort Enabled"],
      "classes/class_canvasitem.html",
      [
        [
          "Press F6, and walk to the tree at the left. The explorer is always in front.",
          key("Left"),
        ],
        [
          "Select Main, open Ordering, and turn on Y Sort Enabled. Now its children are drawn from top to bottom.",
          inspector("Ordering ▸ Y Sort Enabled"),
        ],
        [
          "Do the same for the layer Things, so that every tree is sorted for itself.",
          inspector("Ordering ▸ Y Sort Enabled"),
        ],
        [
          "Press F6 again. Walk above the trunk, and then below it.",
          key("Left, then Down"),
          { see: "First the leaves hide the explorer, then not any more." },
        ],
      ],
      "Turn it off for Things only. The whole forest is now one single picture, and the explorer is wrong again.",
      [
        [
          "The explorer still stands in front of all trees.",
          "Both need the switch: Main and Things.",
        ],
        [
          "The order changes too early or too late.",
          "Each tree tile has a Y Sort Origin, which says where it touches the ground. The position of the explorer is at the feet, too.",
        ],
      ],
    ),
    quiz(
      "Two things stand in the same place, but one is a little lower on the screen. Which one is drawn in front?",
      "The lower one, because it is closer to us",
      ["The higher one", "The larger one"],
      "Y Sort compares the height on the screen.",
      0,
    ),
  ),
  task(
    [
      "Solid trunks",
      "Give the rock and the trees a shape for physics.",
      "A world feels real when it pushes back. One shape in the TileSet counts for each copy of the tile, also in the next level.",
      "Trees and a rock that stop the explorer, and leaves that do not.",
    ],
    godot(
      "Shapes for tiles",
      ["TileSet panel", "Paint", "Physics Layer 0"],
      SETS,
      [
        ["Press F6, and walk through a tree. Nothing stops you.", RUN],
        [
          "Double-click world.tres, open Physics Layers, and add an element. Then choose the picture Things, Paint, and Physics Layer 0.",
          inspector("Physics Layers ▸ Add Element"),
        ],
        [
          "The shape is a full square. Click the rock.",
          set("Paint ▸ Physics Layer 0"),
        ],
        [
          "Drag the four corners to a small box at the bottom, as wide as a trunk. Then paint all three trees, and save.",
          set("Paint ▸ Physics Layer 0"),
        ],
        [
          "Press F6. Walk against a trunk, and then behind the leaves.",
          RUN,
          { see: "The trunk stops you, and the leaves do not." },
        ],
      ],
      "Turn on Visible Collision Shapes in the menu Debug. Every tree shows its small box.",
      [
        [
          "The explorer gets stuck far away from the trunk.",
          "The shape is still the full square. Make it smaller, and paint the trees once more.",
        ],
        [
          "Nothing stops the explorer.",
          "Save the TileSet with Ctrl+S, and look whether the trees are painted in color while the property is chosen.",
        ],
      ],
      "Why does the water stop the explorer without a shape? The script asks the layer Ground whether there is a tile. You see it in the next task.",
    ),
    quiz(
      "A level has 200 trees. How often do you draw the shape of the trunk?",
      "Once for each kind of tree, in the TileSet",
      ["200 times", "Once for each level"],
      "The shape belongs to the tile, and every copy has it.",
      1,
    ),
  ),
  task(
    [
      "Tiles that know something",
      "Let the way make the explorer faster with a number in its tiles.",
      "Ice, mud, lava, a bush that rustles: a tile can carry any information. The script asks one question, and new tiles work without new code.",
      "An explorer who runs on the way, and walks on the grass.",
    ],
    godot(
      "Custom data",
      ["TileSet panel", "Paint", "speed"],
      SETS,
      [
        ["Press F6. On the way, the explorer is as slow as on grass.", RUN],
        [
          "Double-click world.tres, open Custom Data Layers, and add an element. Name it speed, and choose the type float.",
          inspector("Custom Data Layers ▸ Add Element"),
        ],
        [
          "Choose the picture Way, Paint, and speed. Write 1.6, draw over all 16 pieces, and save.",
          set("Paint ▸ speed"),
        ],
        [
          "Open main.gd. local_to_map finds the square, and the tile in it knows its speed. Where no tile is, it is 1.",
          script("main.gd", "speed_at"),
          code(
            "4-s2",
            "main.gd",
            "## The way makes",
            '	return data.get_custom_data("speed")',
          ),
        ],
        [
          "In hero.gd, multiply the velocity by it.",
          script("hero.gd", "_physics_process"),
          code("4-s2", "hero.gd", "	velocity = way"),
        ],
        [
          "Press F6, and walk along the way.",
          key("Up, then Right"),
          { see: "On the way, the explorer is clearly faster." },
        ],
      ],
      "Paint 0.4 on a few pieces of the way. Now they are mud.",
      [
        [
          "The explorer cannot move on the way.",
          "A piece was forgotten. Its number is 0, and 0 times the speed is nothing.",
        ],
        [
          "An error about a layer named speed appears.",
          "The name in the TileSet and in the script has to be the same, also in small and capital letters.",
        ],
      ],
    ),
    quiz(
      "You add ice on which the explorer slides fast. What do you have to change in the script?",
      "Nothing. The tile gets its own number",
      ["Add a question for ice", "Write a second function speed_at"],
      "The script asks the tile, and does not care what it looks like.",
      1,
    ),
  ),
  task(
    [
      "Coins in the brush",
      "Paint whole scenes, such as coins, with the TileMap panel.",
      "A tile is only a picture. A coin has a script, an area and later a sound. As a scene tile, you still place a hundred of them in a minute.",
      "Coins along the way that can be collected.",
    ],
    godot(
      "Scene tiles",
      ["TileSet panel", "+", "Scenes Collection"],
      SETS,
      [
        [
          "Open coin.tscn. It is an Area2D with a script that tells the main scene when it is touched. Go back to main.tscn.",
          file("coin.tscn"),
        ],
        [
          "Double-click world.tres. Click the plus below the list of pictures, and choose Scenes Collection.",
          set("+ ▸ Scenes Collection"),
        ],
        [
          "Name it Coins, drag coin.tscn into the empty field, and save.",
          set("Coins"),
        ],
        [
          "Select Things, choose Coins and then the coin, and paint some on the way and beside it.",
          tiles("Tiles ▸ Coins"),
        ],
        [
          "Press F6, and collect them.",
          RUN,
          { see: "The number at the top left goes up." },
        ],
      ],
      "Change the picture in coin.tscn. All painted coins change with it.",
      [
        [
          "The coin replaces a flower.",
          "It is on the same layer, and one square holds one tile. Take another square, or give coins their own layer.",
        ],
        [
          "The coins are not visible in the editor.",
          "Save coin.tscn, and close and open main.tscn once.",
        ],
      ],
      "Every scene tile becomes a node when the game starts. For some hundred that is fine, but not for a whole floor.",
    ),
    quiz(
      "What is the advantage of a scene tile over a normal tile?",
      "It can have a script and react",
      ["It is faster to draw", "It fits between two squares"],
      "A normal tile is a picture with data, and a scene can do something.",
      0,
    ),
  ),
  task(
    [
      "Marks become things",
      "Read painted marks at the start, and put gems and slimes in their places.",
      "So you plan a level like a map: a mark for each thing. The game reads it, and you can change the plan without touching the code.",
      "Two slimes that hop, three gems, and no visible marks.",
    ],
    godot(
      "Marks on a map",
      ["Script", "main.gd", "_ready"],
      LAYER,
      [
        [
          "Press F6. The layer Marks shows signs, and nothing happens. Each sign has a text in its tile: gem or slime.",
          RUN,
        ],
        [
          "Add _ready to main.gd. It hides the marks, and goes through all squares that have one.",
          script("main.gd"),
          code("5-s2", "main.gd", "func _ready", "	for cell in"),
        ],
        [
          "Ask each tile for its kind, make the scene for it, and put it into the middle of the square.",
          script("main.gd", "_ready"),
          code("5-s2", "main.gd", "		var kind", "		add_child"),
        ],
        [
          "Press F6, and walk to a gem at the right.",
          RUN,
          { see: "The slimes hop, and Gems goes up." },
        ],
      ],
      "Paint two more marks for slimes. Two more slimes appear, without any change in the code.",
      [
        [
          "The things stand in the corner of the squares.",
          "map_to_local gives the middle. If you calculate with 64 yourself, you get the corner.",
        ],
        [
          "An error about get_custom_data on a null value appears.",
          "The loop has to go through get_used_cells of Marks, and not of another layer.",
        ],
      ],
    ),
    quiz(
      "What does map_to_local do?",
      "It turns a square into a place in the scene",
      ["It turns a place into a square", "It loads a map"],
      "local_to_map goes the other way.",
      1,
    ),
  ),
  task(
    [
      "Water that moves",
      "Animate one tile, and with it the whole sea.",
      "Nothing makes a map more alive for less work. Godot changes the picture of all tiles at once, without any script.",
      "A sea with small waves, in the editor and in the game.",
    ],
    godot(
      "Animated tiles",
      ["TileSet panel", "Select", "Animation"],
      SETS,
      [
        [
          "Press F6. The sea is still. Its picture has four versions side by side.",
          RUN,
        ],
        [
          "Double-click world.tres, choose Select, and click the first water tile. Open its section Animation.",
          set("Select ▸ Animation"),
        ],
        [
          "Set Speed to 3. Open Frames, and click Add Element until there are four. Then save.",
          set("Select ▸ Animation ▸ Frames"),
          { see: "All four pictures now belong to the tile." },
        ],
        [
          "Look at the scene, and press F6.",
          RUN,
          { see: "The whole sea moves." },
        ],
      ],
      "Set the Mode of the animation to Random Start Times. Now each square is in another moment.",
      [
        [
          "No more frames can be added.",
          "The pictures beside the tile must be free. If they are tiles of their own, delete these with the eraser first.",
        ],
        [
          "The waves are much too fast.",
          "Speed counts pictures in one second. Try 2 or 3.",
        ],
      ],
    ),
    quiz(
      "The sea has 1,000 squares. How many animations do you set up?",
      "One, in the TileSet",
      ["1,000", "Four, one for each picture"],
      "Every square with this tile shows the same animation.",
      2,
    ),
  ),
  task(
    [
      "Shadows of clouds",
      "Let soft shadows drift over the island with Parallax2D.",
      "Parallax means that near things pass faster than far ones. It gives a flat world depth: clouds above it, or hills behind it.",
      "Large, soft shadows that move with the wind and never end.",
    ],
    godot(
      "Parallax2D",
      ["Inspector", "Parallax2D", "Scroll"],
      "tutorials/2d/2d_parallax.html",
      [
        [
          "Select Main, add a Parallax2D, and name it Clouds.",
          "Scene dock ▸ + ▸ Parallax2D",
        ],
        [
          "Add a Sprite2D below it, name it Shadow, drag clouds.svg to Texture, and turn Centered off.",
          inspector("Sprite2D ▸ Offset ▸ Centered"),
        ],
        [
          "Select Clouds. Set Scroll Scale to 1.3 and 1.3, Repeat Size to 1200 and 800, Autoscroll to 30 and 10, and Repeat Times to 3.",
          inspector("Parallax2D ▸ Scroll, Repeat"),
        ],
        [
          "At Modulate, write the color ffffff40, which is almost clear. Under Ordering, set Z Index to 3.",
          inspector("CanvasItem ▸ Visibility, Ordering"),
        ],
        [
          "Press F6, wait a moment, and walk.",
          RUN,
          { see: "The shadows drift, and pass faster than the ground." },
        ],
      ],
      "Set Scroll Scale to 0.5. Now the clouds look as if they were below the island, like in deep water.",
      [
        [
          "A gap or a hard edge runs over the screen.",
          "Repeat Size has to be as large as the picture, and Centered has to be off.",
        ],
        [
          "The explorer walks above the shadows.",
          "Raise the Z Index of Clouds. It is stronger than the order in the Scene dock.",
        ],
      ],
      "For hills and a sky behind a level seen from the side, use the same node with numbers below 1: the farther away, the smaller.",
    ),
    quiz(
      "A mountain far behind the level should look distant. Which Scroll Scale fits?",
      "0.2",
      ["1", "1.5"],
      "Below 1, a layer moves slower than the world, and looks far away.",
      0,
    ),
  ),
  task(
    [
      "An island from a number",
      "Let a script build an island from noise, with a fitting coast.",
      "Some games have more worlds than anybody could paint. The computer builds them from one number, and the terrain takes care of the edges.",
      "A large island that is new for each number, and always the same for the same one.",
    ],
    godot(
      "Island from noise",
      ["Script", "main.gd", "build"],
      NOISE,
      [
        ["Press F6. The map is empty.", RUN],
        [
          "In build, make a noise. It gives each place a value like a height, and neighbors are similar. The seed decides which landscape it is.",
          script("main.gd", "build"),
          code("7-s1", "main.gd", "	var noise", "	noise.frequency"),
        ],
        [
          "Go through all squares. far is 0 in the middle and grows toward the edge, so there is always water around.",
          script("main.gd", "build"),
          code("7-s1", "main.gd", "	var land", "				land.append"),
        ],
        [
          "Give the whole list to the terrain, and put the explorer on the land in the middle. Press F6, and walk around.",
          script("main.gd", "build"),
          code("7-s1", "main.gd", "	$Ground.clear", "	$Hero.position"),
        ],
        [
          "Write another number at the top, such as 2, and press F6 again. Then write 1, and the first island is back.",
          script("main.gd"),
          { see: "Another island, and then the old one." },
        ],
      ],
      "Change 0.7 to 0.5, and then to 0.9. One makes small islands, and the other one makes a large land.",
      [
        [
          "The script says that build needs an indented block.",
          "Replace the line pass, and use one tab at the beginning of each line.",
        ],
        [
          "The island is full of tiny holes.",
          "The frequency is too high. A small number makes large, soft shapes.",
        ],
      ],
      "set_cells_terrain_connect looks at the neighbors of every square. Call it once with the whole list. One call for each square would be many times slower.",
    ),
    quiz(
      "Two players write the same number. What do they see?",
      "The same island",
      ["Two islands that look a little alike", "Something else each time"],
      "Noise has no chance in it. The seed decides everything.",
      2,
    ),
  ),
  task(
    [
      "Woods and treasures",
      "Plant woods, flowers and coins on the new island with rules.",
      "Pure chance looks like spilled salt. With a second noise there are woods and clearings, as a person would plan them.",
      "Islands with woods, open meadows and hidden coins, and a new one with each press of N.",
    ],
    godot(
      "Rules for planting",
      ["Script", "main.gd", "plant"],
      NOISE,
      [
        [
          "Add names for the tiles below ISLAND, and call plant at the end of build.",
          script("main.gd"),
          code("7-s2", "main.gd", "const THINGS", "const FLOWERS"),
        ],
        [
          "Begin the function plant with a second noise and dice. Both get a seed from the number of the world.",
          script("main.gd", "plant"),
          code("7-s2", "main.gd", "## Woods grow", "	dice.seed"),
        ],
        [
          "Go through the land. Leave out the beach and the place around the explorer.",
          script("main.gd", "plant"),
          code("7-s2", "main.gd", "	$Things.clear", "			continue"),
        ],
        [
          "Where the noise is high, plant many trees. Elsewhere, a few flowers, and rarely a coin.",
          script("main.gd", "plant"),
          code("7-s2", "main.gd", "		var luck", "			$Things.set_cell(cell, COINS"),
        ],
        [
          "Press F6, and then N a few times.",
          key("N"),
          { see: "Each island has its own woods and clearings." },
        ],
      ],
      "Write the number of a world down, stop the game, and set it at the top. Each tree is in its old place.",
      [
        [
          "The trees are different each time.",
          "Use dice.randf, and not randf alone. Only dice have the seed of the world.",
        ],
        [
          "Trees stand on the beach.",
          "INLAND is the tile without any coast. Compare its place in the picture: column 10, row 3.",
        ],
      ],
    ),
    quiz(
      "Why does the forest need noise, and not only dice?",
      "With noise, trees stand together in groups",
      ["Noise is faster", "Dice cannot have a seed"],
      "Dice decide every square for itself, and noise makes neighbors similar.",
      0,
    ),
  ),
  task(
    [
      "Cut and build",
      "Let the player cut trees, and build bridges with the wood.",
      "A world that you can change belongs to the player. For the code, it is only one new tile in one square.",
      "Trees that become stumps, a count of wood, and bridges to land that nobody could reach.",
    ],
    godot(
      "Change the map",
      ["Script", "main.gd", "_unhandled_input"],
      LAYER,
      [
        [
          "Press F6, walk up a little, and then to the right until the water stops you. There is land on the other side.",
          RUN,
        ],
        [
          "Add _unhandled_input. It finds the square below the mouse, and shows the frame if it is near.",
          script("main.gd", "_unhandled_input"),
          code("8-s1", "main.gd", "func _unhandled_input", "			use(cell)"),
        ],
        [
          "Add use. A tree becomes a stump and gives wood. Water takes one wood, and becomes a bridge.",
          script("main.gd", "use"),
          code("8-s1", "main.gd", "func use", "	show_count"),
        ],
        [
          "Press F6. Click trees that are near, go to the shore, and click the water in front of you, one square after the other.",
          RUN,
          {
            see: "The number of wood goes up and down, and you cross the water.",
          },
        ],
      ],
      "Try to cut a tree that is far away. The frame does not show, and nothing happens.",
      [
        [
          "The wrong square changes when the camera moves.",
          "Use make_input_local of the layer. It knows where the camera is, and the position of the event alone does not.",
        ],
        [
          "The explorer does not walk on the bridge.",
          "is_land has to look at Paths, too. In the project of this task it does.",
        ],
      ],
    ),
    quiz(
      "What has to happen before a click can change a tile?",
      "The place of the mouse becomes a square",
      ["The map is built again", "The tree gets its own scene"],
      "local_to_map does it, and set_cell puts the new tile there.",
      1,
    ),
  ),
  task(
    [
      "Save only what changed",
      "Keep the world with its number and a short list of changes.",
      "The map has more than a thousand squares, but the player has changed ten. Games with endless worlds save in this way.",
      "A game that starts again with the same island, the same stumps and the same bridges.",
    ],
    godot(
      "Number and changes",
      ["Script", "main.gd", "write"],
      "tutorials/io/saving_games.html",
      [
        [
          "Open main.gd. The number at the top can build the island again. Only cut trees and bridges would be lost.",
          script("main.gd"),
        ],
        [
          "Add the list changes, and let use call change and write. _ready reads the file if there is one, and N deletes it.",
          script("main.gd"),
          code("8-s2", "main.gd", "func _ready", "		build()"),
        ],
        [
          "Add change, write and read. read builds the island first, and then does every change again.",
          script("main.gd", "write"),
          code("8-s2", "main.gd", "func change", "	$Hero.position = old.place"),
        ],
        ["Press F6, cut a tree, and stop the game.", RUN],
        [
          "Press F6 again.",
          RUN,
          { see: "The same island, the same stump, and your wood." },
        ],
      ],
      "Build a bridge, go across it, cut a tree there, and start again. You are back on the other side.",
      [
        [
          "The old world does not come back.",
          "write has to be the last line of use. Without it, the list only lives as long as the game.",
        ],
        [
          "The game starts with an error in read.",
          "The file comes from an older version of your script. Press N once, or delete island.save in the user folder: Project ▸ Open User Data Folder.",
        ],
      ],
      "Collected coins come back, because they are not in the list yet. Can you add them as a third kind of change?",
    ),
    quiz(
      "The rule for planting trees changes in an update of the game. What happens to old saves?",
      "The number now builds another island, and the changes do not fit",
      ["Nothing, because the trees are in the file", "The file gets larger"],
      "So a game keeps the old rule for old worlds, or saves its version, too.",
      1,
    ),
  ),
];
export default Object.fromEntries(
  Array.from({ length: 8 }, (_, n) => [
    `tilemaps-world-building-${n + 1}`,
    { ...tasks[2 * n], second: tasks[2 * n + 1] },
  ]),
);
