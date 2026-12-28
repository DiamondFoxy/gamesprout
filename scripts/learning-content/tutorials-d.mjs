// Tutorials: gem-unlocked reward courses (Tilemaps & World Building).
const U = "https://docs.unity3d.com/6000.0/Documentation/";
const UE = (page) =>
  `https://dev.epicgames.com/documentation/en-us/unreal-engine/${page}?application_version=5.4`;
const G = "https://docs.godotengine.org/en/4.3/";
const newScript = [
  "Project",
  "Right-click",
  "Create",
  "Scripting",
  "MonoBehaviour Script",
];

export default {
  // ---------- Tilemaps & World Building ----------
  "tilemaps-world-building-1": {
    task: "Paint a level with tiles",
    goal: "Paint ground, platforms and walls with a tile palette instead of placing single sprites.",
    why: "Tilemaps are fast to paint, cheap to render and easy to change, which is why most 2D levels use them.",
    result:
      "A short level painted with ground and platform tiles that the player can stand on.",
    visual: {
      name: "Tile asset",
      at: [["Create", "Your project", "Assets", "Tile"]],
      panel: "Assets panel",
      steps: [
        ["Open your platformer project.", "Create ▸ Platformer"],
        [
          "Add tiles side by side to make ground and two platforms.",
          "Create ▸ Assets ▸ Tile",
        ],
        ["Play and jump across.", "Create toolbar ▸ Play"],
      ],
      check: "The player stands and runs on every tile.",
      mistakes: [
        [
          "There are gaps between tiles.",
          "Place tiles one tile-width apart so their edges meet.",
        ],
      ],
    },
    unity: {
      name: "Tile Palette",
      at: [
        ["GameObject", "2D Object", "Tilemap", "Rectangular"],
        ["Window", "2D", "Tile Palette"],
      ],
      panel: "Tile Palette window",
      docs:
        U +
        "Manual/tilemaps/work-with-tilemaps/tile-palettes/create-tile-palette.html",
      steps: [
        [
          "Add a Rectangular Tilemap.",
          "GameObject ▸ 2D Object ▸ Tilemap ▸ Rectangular",
        ],
        [
          "Open the Tile Palette and create a new palette, then drag your sliced tile sprites into it.",
          "Window ▸ 2D ▸ Tile Palette",
        ],
        [
          "Paint ground and platforms with the Brush tool.",
          "Tile Palette ▸ Paint with active brush (B)",
        ],
        [
          "Add Tilemap Collider 2D to the Tilemap, then Play.",
          "Inspector ▸ Add Component ▸ Tilemap Collider 2D",
        ],
      ],
      check: "You can run and jump on the painted tiles.",
      mistakes: [
        [
          "The player falls through.",
          "Add Tilemap Collider 2D, and Composite Collider 2D for smooth edges.",
        ],
      ],
    },
    unreal: {
      name: "Paper2D Tile Map",
      at: [
        ["Content Browser", "Add", "Paper2D", "Tile Set"],
        ["Content Browser", "Add", "Paper2D", "Tile Map"],
      ],
      panel: "Content Browser",
      docs: UE("paper-2d-tile-sets-and-tile-maps-in-unreal-engine"),
      steps: [
        [
          "Create a Tile Set from your tile texture.",
          "Content Browser ▸ Right-click texture ▸ Sprite Actions ▸ Create Tile Set",
        ],
        [
          "Create a Tile Map and pick the Tile Set.",
          "Content Browser ▸ Add ▸ Paper2D ▸ Tile Map",
        ],
        [
          "Paint ground and platforms, then drag the Tile Map into the level.",
          "Tile Map editor ▸ Paint",
        ],
        ["Play.", "Level Editor toolbar ▸ Play"],
      ],
      check: "The character stands on the painted tiles.",
      mistakes: [
        [
          "No collision.",
          "Add collision shapes to tiles in the Tile Set editor.",
        ],
      ],
      notes: "Requires the Paper2D plugin (Edit ▸ Plugins ▸ Paper2D).",
      v: false,
    },
    godot: {
      name: "TileMapLayer",
      at: [
        ["Scene dock", "+", "TileMapLayer"],
        ["Bottom panel", "TileMap"],
      ],
      panel: "Bottom panel",
      docs: G + "tutorials/2d/using_tilemaps.html",
      steps: [
        [
          "Add a TileMapLayer and create a New TileSet in the Inspector.",
          "Scene dock ▸ + ▸ TileMapLayer",
        ],
        [
          "Drag your tile sheet into the TileSet panel and let Godot create tiles.",
          "Bottom panel ▸ TileSet",
        ],
        ["Paint ground and platforms.", "Bottom panel ▸ TileMap ▸ Paint"],
        [
          "Add a physics layer and draw tile collision, then Run.",
          "Inspector ▸ TileSet ▸ Physics Layers",
        ],
      ],
      check: "The player can walk on the painted ground.",
      mistakes: [
        [
          "Tiles have no collision.",
          "Add a Physics Layer to the TileSet, then paint polygons on each tile.",
        ],
      ],
    },
    q: [
      "choice",
      "Why use a tilemap for a 2D level?",
      [
        "It's quick to paint and easy to change",
        "It makes 3D levels",
        "It removes the need for collision",
      ],
      0,
      "Tilemaps make painting and editing 2D levels fast.",
      0,
    ],
  },
  "tilemaps-world-building-2": {
    task: "Let rules pick the right tile",
    goal: "Set up auto-tiling so edges and corners choose themselves as you paint.",
    why: "Placing every corner by hand is slow and error-prone. Rule-based tiles pick the right piece from its neighbours.",
    result: "A ground tile that shows correct edges and corners automatically.",
    visual: {
      name: "Tile asset",
      at: [["Create", "Your project", "Assets", "Tile"]],
      panel: "Assets panel",
      na: "Our editor has no auto-tiling. Closest alternative: place edge tiles in a different colour from the Assets panel so edges stand out.",
      steps: [
        ["Open your project.", "Create ▸ Platformer"],
        [
          "Place a different tile colour along the top edge of the ground.",
          "Create ▸ Assets ▸ Tile",
        ],
        ["Press Play and compare.", "Create toolbar ▸ Play"],
      ],
      check: "The ground edge is easy to read.",
      mistakes: [["Edges look random.", "Use one colour for top edges only."]],
    },
    unity: {
      name: "Rule Tile",
      at: [["Project", "Right-click", "Create", "2D", "Tiles", "Rule Tile"]],
      panel: "Project window",
      docs: "https://docs.unity3d.com/Packages/com.unity.2d.tilemap.extras@4.0/manual/RuleTile.html",
      steps: [
        [
          "Install 2D Tilemap Extras if it's missing.",
          "Window ▸ Package Manager ▸ 2D Tilemap Extras",
        ],
        [
          "Create a Rule Tile.",
          "Project ▸ Right-click ▸ Create ▸ 2D ▸ Tiles ▸ Rule Tile",
        ],
        [
          "Add rules: for each edge and corner sprite, mark which neighbours must be ground.",
          "Inspector ▸ Tiling Rules ▸ +",
        ],
        [
          "Drag the Rule Tile into your palette and paint.",
          "Window ▸ 2D ▸ Tile Palette",
        ],
      ],
      check: "Edges and corners appear by themselves as you paint.",
      mistakes: [
        [
          "The wrong corner appears.",
          "Rules are checked top to bottom: put the most specific rules first.",
        ],
      ],
      v: false,
    },
    unreal: {
      name: "Terrain-style tile painting",
      at: [["Tile Map editor", "Paint"]],
      panel: "Tile Map editor",
      na: "Unreal's Paper2D has no rule-based auto-tiling. Closest alternative: paint edges by hand, or use a marketplace auto-tile plugin.",
      steps: [
        ["Open the Tile Map.", "Content Browser ▸ Tile Map"],
        [
          "Paint the inside first, then pick edge and corner tiles by hand.",
          "Tile Map editor ▸ Paint",
        ],
        ["Play.", "Level Editor toolbar ▸ Play"],
      ],
      check: "Edges and corners read clearly.",
      mistakes: [
        [
          "Painting edges by hand takes too long.",
          "Paint one room, then copy and paste it with the selection tool.",
        ],
      ],
    },
    godot: {
      name: "Terrains",
      at: [
        ["Inspector", "TileSet", "Terrain Sets", "Add Element"],
        ["Bottom panel", "TileMap", "Terrains"],
      ],
      panel: "Inspector",
      docs:
        G + "tutorials/2d/using_tilesets.html#creating-terrain-sets-autotiling",
      steps: [
        [
          "Add a Terrain Set (Match Corners and Sides) and a Terrain to the TileSet.",
          "Inspector ▸ TileSet ▸ Terrain Sets ▸ Add Element",
        ],
        [
          "In the TileSet panel, paint terrain bits on each edge and corner tile.",
          "Bottom panel ▸ TileSet ▸ Paint ▸ Terrains",
        ],
        [
          "Paint with the terrain from the Terrains tab.",
          "Bottom panel ▸ TileMap ▸ Terrains",
        ],
        ["Run.", "Run bar ▸ Run Current Scene (F6)"],
      ],
      check: "Edges and corners pick themselves as you paint.",
      mistakes: [
        [
          "Holes appear in the middle.",
          "Make sure the centre tile has every terrain bit painted.",
        ],
      ],
    },
    q: [
      "choice",
      "What does auto-tiling decide for you?",
      [
        "Which edge or corner tile to show from its neighbours",
        "Where enemies spawn",
        "The level's music",
      ],
      0,
      "Auto-tiling looks at neighbouring tiles and picks the matching piece.",
      1,
    ],
  },
  "tilemaps-world-building-3": {
    task: "Add parallax backgrounds",
    goal: "Add background layers that move slower than the camera, so the world looks deep.",
    why: "Parallax, far layers moving slower, makes a flat 2D level feel like it has depth.",
    result:
      "Three background layers (sky, hills, trees) that scroll at different speeds.",
    visual: {
      name: "Background",
      at: [["Create", "Your project", "Assets"]],
      panel: "Assets panel",
      na: "Our editor has no parallax layers. Closest alternative: use Settings ▸ Appearance ▸ Background ▸ gradient for a sky colour behind the level.",
      steps: [
        ["Open your project.", "Create ▸ Platformer"],
        [
          "Place darker tiles at the back of the scene as distant scenery.",
          "Create ▸ Assets",
        ],
        ["Play and look at the depth.", "Create toolbar ▸ Play"],
      ],
      check: "The background reads as further away than the platforms.",
      mistakes: [
        [
          "The background looks like platforms.",
          "Use darker, less saturated colours for far objects.",
        ],
      ],
    },
    unity: {
      name: "Parallax script",
      at: [newScript, ["Inspector", "Sprite Renderer", "Sorting Layer"]],
      panel: "Script",
      docs: U + "ScriptReference/Transform-position.html",
      steps: [
        [
          "Add three background sprites on a Background sorting layer.",
          "Inspector ▸ Sprite Renderer ▸ Sorting Layer",
        ],
        [
          "Write a Parallax script that follows the camera by a factor.",
          "Project ▸ Right-click ▸ Create ▸ Scripting ▸ MonoBehaviour Script",
          {
            code: [
              "csharp",
              "public float factor = 0.5f; Vector3 start; Transform cam;\nvoid Start() { cam = Camera.main.transform; start = transform.position; }\nvoid LateUpdate() { transform.position = start + new Vector3(cam.position.x * factor, 0, 0); }",
            ],
          },
        ],
        [
          "Set factors 0.9 (sky), 0.6 (hills), 0.3 (trees).",
          "Inspector ▸ Parallax ▸ Factor",
        ],
        ["Play and run sideways.", "Toolbar ▸ Play"],
      ],
      check: "Far layers move slower than near ones.",
      mistakes: [
        [
          "The background jitters.",
          "Move it in LateUpdate, after the camera has moved.",
        ],
      ],
    },
    unreal: {
      name: "Depth placement",
      at: [["Details panel", "Transform", "Location"]],
      panel: "Details panel",
      docs: UE("cameras-in-unreal-engine"),
      steps: [
        [
          "Place background sprites further from the camera on the depth axis.",
          "Details panel ▸ Transform ▸ Location",
        ],
        [
          "Use a Perspective camera on the side-scroller so far layers move slower.",
          "Details panel ▸ Camera Settings ▸ Projection Mode",
        ],
        ["Play and run sideways.", "Level Editor toolbar ▸ Play"],
      ],
      check: "Distant layers scroll slower than the play area.",
      mistakes: [
        [
          "Everything moves at the same speed.",
          "An Orthographic camera has no parallax; use Perspective or move layers in Blueprint.",
        ],
      ],
      v: false,
    },
    godot: {
      name: "Parallax2D",
      at: [["Scene dock", "+", "Parallax2D"]],
      panel: "Scene dock",
      docs: G + "classes/class_parallax2d.html",
      steps: [
        [
          "Add three Parallax2D nodes, each with a Sprite2D child.",
          "Scene dock ▸ + ▸ Parallax2D",
        ],
        [
          "Set Scroll Scale to 0.1, 0.4 and 0.7 from far to near.",
          "Inspector ▸ Parallax2D ▸ Scroll Scale",
        ],
        [
          "Set Repeat Size to the texture width so the layer repeats.",
          "Inspector ▸ Parallax2D ▸ Repeat Size",
        ],
        ["Run and move the camera.", "Run bar ▸ Run Current Scene (F6)"],
      ],
      check: "Layers scroll at different speeds and repeat without gaps.",
      mistakes: [
        [
          "A gap appears at the edge.",
          "Repeat Size must match the texture width exactly.",
        ],
      ],
    },
    q: [
      "choice",
      "In parallax scrolling, which layer moves slowest?",
      ["The farthest layer, like the sky", "The nearest layer", "The player"],
      0,
      "Far layers move least, which makes the scene look deep.",
      2,
    ],
  },
};
