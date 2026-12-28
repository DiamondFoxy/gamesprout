// Tutorials: gem-unlocked reward courses (Boss Battle Design,
// Tilemaps & World Building).
const U = "https://docs.unity3d.com/6000.0/Documentation/";
const UE = (page) =>
  `https://dev.epicgames.com/documentation/en-us/unreal-engine/${page}?application_version=5.4`;
const G = "https://docs.godotengine.org/en/4.3/";
const addNode = (block) => [
  "Create",
  "Your project",
  "Node",
  block,
  "Add node",
];
const newScript = [
  "Project",
  "Right-click",
  "Create",
  "Scripting",
  "MonoBehaviour Script",
];
const godotScript = ["Scene dock", "Right-click node", "Attach Script"];

export default {
  // ---------- Boss Battle Design ----------
  "boss-battle-design-1": {
    task: "Telegraph a boss attack",
    goal: "Warn the player half a second before a boss attack with a flash and a sound.",
    why: "A clear warning, or tell, makes a hard attack fair. Players lose because they missed the tell, not because the game hid it.",
    result:
      "A boss that flashes and plays a sound, then attacks 0.5 seconds later.",
    visual: {
      name: "Timer node",
      at: [addNode("Timer"), addNode("Play Sound")],
      panel: "Node list",
      steps: [
        [
          "Add Every X Seconds (3) for the boss attack loop.",
          "Node ▸ Every X Seconds ▸ Add node",
        ],
        [
          'First connect Play Sound and Show Text ("!") above the boss.',
          "Node ▸ Play Sound ▸ Add node",
        ],
        [
          "Then a Timer (0.5) before Spawn creates the attack.",
          "Node ▸ Timer ▸ Add node",
        ],
        ["Play and dodge.", "Create toolbar ▸ Play"],
      ],
      check: "You always see and hear the warning before the attack lands.",
      mistakes: [
        [
          "The attack lands with the warning.",
          "Wire Spawn after the Timer, not in parallel with the sound.",
        ],
      ],
    },
    unity: {
      name: "Coroutine",
      at: [newScript, ["Window", "Animation", "Animator"]],
      panel: "Script",
      docs: U + "Manual/Coroutines.html",
      steps: [
        [
          "Create a Boss script with an attack coroutine.",
          "Project ▸ Right-click ▸ Create ▸ Scripting ▸ MonoBehaviour Script",
          {
            code: [
              "csharp",
              "IEnumerator Attack() {\n  sprite.color = Color.red; warnSound.Play();\n  yield return new WaitForSeconds(0.5f);\n  sprite.color = Color.white; Instantiate(shockwave, transform.position, Quaternion.identity);\n}",
            ],
          },
        ],
        ["Start it every 3 seconds with StartCoroutine.", "Script"],
        ["Play and watch for the red flash.", "Toolbar ▸ Play"],
      ],
      check: "The boss flashes red and plays a sound 0.5 s before each attack.",
      mistakes: [
        [
          "The warning is too short to react to.",
          "Use at least 0.4 s; increase it for attacks that do more damage.",
        ],
      ],
    },
    unreal: {
      name: "Delay",
      at: [["Event Graph", "Right-click", "Delay"]],
      panel: "Event Graph",
      docs: UE("flow-control-in-unreal-engine"),
      steps: [
        [
          "In BP_Boss, make an Attack custom event.",
          "Event Graph ▸ Right-click ▸ Add Custom Event",
        ],
        [
          "Spawn a warning Niagara effect and Play Sound at Location.",
          "Event Graph",
        ],
        [
          "Add Delay 0.5, then spawn the attack.",
          "Event Graph ▸ Right-click ▸ Delay",
        ],
        ["Play and watch the warning.", "Toolbar ▸ Play"],
      ],
      check: "Every attack is preceded by a visible and audible tell.",
      mistakes: [
        [
          "Attacks overlap.",
          "Call Attack from a looping timer longer than the attack itself.",
        ],
      ],
    },
    godot: {
      name: "AnimationPlayer",
      at: [["Scene dock", "+", "AnimationPlayer"]],
      panel: "Scene dock",
      docs: G + "classes/class_animationplayer.html",
      steps: [
        [
          "Add an AnimationPlayer to the boss.",
          "Scene dock ▸ + ▸ AnimationPlayer",
        ],
        [
          "Make an attack animation: key modulate red at 0 s and white at 0.5 s.",
          "Bottom panel ▸ Animation",
        ],
        [
          "Add a Call Method track at 0.5 s that spawns the attack.",
          "Bottom panel ▸ Animation ▸ Add Track ▸ Call Method Track",
        ],
        ["Run and dodge.", "Run bar ▸ Run Current Scene (F6)"],
      ],
      check: "The boss flashes, then attacks half a second later.",
      mistakes: [
        [
          "Call Method doesn't run.",
          "Pick the boss node as the track target and type the method name exactly.",
        ],
      ],
    },
    q: [
      "choice",
      "What is a telegraph in a boss fight?",
      [
        "A warning just before an attack",
        "The boss's health bar",
        "A cutscene before the fight",
      ],
      0,
      "A telegraph (tell) warns the player so they can react.",
      0,
    ],
  },
  "boss-battle-design-2": {
    task: "Add phases at health thresholds",
    goal: "Change the boss's attack pattern when its health falls below 50%.",
    why: "Phases keep a long fight interesting and show the player they are making progress.",
    result:
      "A boss with a Health Bar that switches to a faster pattern at half health.",
    visual: {
      name: "Health Bar node",
      at: [addNode("Health Bar"), addNode("Compare")],
      panel: "Node list",
      steps: [
        [
          "Add a Health Bar for the boss set to 100.",
          "Node ▸ Health Bar ▸ Add node",
        ],
        ["Use Compare (health < 50) into If.", "Node ▸ Compare ▸ Add node"],
        [
          "When true, Set Variable (phase = 2) and make Every X Seconds faster.",
          "Node ▸ Set Variable ▸ Add node",
        ],
        ["Play and damage the boss.", "Create toolbar ▸ Play"],
      ],
      check: "The attack pattern speeds up once the bar is below half.",
      mistakes: [
        [
          "Phase 2 starts again and again.",
          "Check phase = 1 in the If so the change happens once.",
        ],
      ],
    },
    unity: {
      name: "Animator parameter",
      at: [
        ["Window", "Animation", "Animator"],
        ["Animator", "Parameters", "+", "Int"],
      ],
      panel: "Animator window",
      docs: U + "Manual/AnimationParameters.html",
      steps: [
        [
          "Open the boss's Animator Controller.",
          "Window ▸ Animation ▸ Animator",
        ],
        [
          "Add an Int parameter Phase and a transition to the Phase 2 state when Phase equals 2.",
          "Animator ▸ Parameters ▸ + ▸ Int",
        ],
        [
          "In TakeDamage, set Phase to 2 when health drops below half.",
          "Script",
          {
            code: [
              "csharp",
              'if (phase == 1 && health < maxHealth / 2) { phase = 2; animator.SetInteger("Phase", 2); }',
            ],
          },
        ],
        ["Play and damage the boss.", "Toolbar ▸ Play"],
      ],
      check:
        "The boss switches to its phase 2 animation and pattern at half health.",
      mistakes: [
        [
          "The transition waits for the animation to end.",
          "Untick Has Exit Time on the transition.",
        ],
      ],
    },
    unreal: {
      name: "Enumeration",
      at: [["Content Browser", "Add", "Blueprint", "Enumeration"]],
      panel: "Content Browser",
      docs: UE("blueprint-enumerations"),
      steps: [
        [
          "Create an E_BossPhase enumeration with Phase1 and Phase2.",
          "Content Browser ▸ Add ▸ Blueprint ▸ Enumeration",
        ],
        [
          "In BP_Boss, add a Phase variable and switch on it before each attack.",
          "Event Graph ▸ Switch on E_BossPhase",
        ],
        [
          "After damage, set Phase to Phase2 when Health is below half.",
          "Event Graph ▸ Event AnyDamage",
        ],
        ["Play and damage the boss.", "Toolbar ▸ Play"],
      ],
      check: "The boss uses its phase 2 attacks once below half health.",
      mistakes: [
        [
          "Damage never arrives.",
          "Call Apply Damage on the boss from the player's attack.",
        ],
      ],
      v: false,
    },
    godot: {
      name: "enum and match",
      at: [godotScript],
      panel: "Script editor",
      docs: G + "tutorials/scripting/gdscript/gdscript_basics.html#match",
      steps: [
        [
          "Declare enum Phase { ONE, TWO } in the boss script.",
          "Scene dock ▸ Right-click node ▸ Attach Script",
        ],
        [
          "In take_damage(), switch to Phase.TWO below half health.",
          "Script editor",
          {
            code: [
              "gdscript",
              "func take_damage(amount):\n\thealth -= amount\n\tif phase == Phase.ONE and health < max_health / 2:\n\t\tphase = Phase.TWO\n\t\t$AttackTimer.wait_time = 1.5",
            ],
          },
        ],
        ["Use match phase to choose the attack.", "Script editor"],
        ["Run and damage the boss.", "Run bar ▸ Run Current Scene (F6)"],
      ],
      check: "Attacks speed up and change at half health.",
      mistakes: [
        [
          "Integer division hides the threshold.",
          "Use max_health / 2.0 if health is a float.",
        ],
      ],
    },
    q: [
      "choice",
      "Why give a boss phases?",
      [
        "To keep the fight fresh and show progress",
        "To make the boss invincible",
        "To skip the fight",
      ],
      0,
      "New patterns at thresholds keep players engaged and signal progress.",
      1,
    ],
  },
  "boss-battle-design-3": {
    task: "Create an opening to strike back",
    goal: "After each big attack, leave the boss open for 1.5 seconds so the player can deal extra damage.",
    why: "Openings reward players who learn the pattern. Without them a boss fight is only dodging.",
    result:
      "A boss that is stunned after its big attack and takes double damage while stunned.",
    visual: {
      name: "Set Variable node",
      at: [addNode("Set Variable"), addNode("Timer")],
      panel: "Node list",
      steps: [
        [
          "After the big attack, Set Variable (stunned = 1).",
          "Node ▸ Set Variable ▸ Add node",
        ],
        [
          "Add a Timer (1.5) that sets stunned back to 0.",
          "Node ▸ Timer ▸ Add node",
        ],
        [
          "On Collision with the player's attack, If stunned = 1, damage the Health Bar twice.",
          "Node ▸ If ▸ Add node",
        ],
        ["Play and strike during the stun.", "Create toolbar ▸ Play"],
      ],
      check: "Hits during the stun take twice as much health.",
      mistakes: [
        [
          "The stun never ends.",
          "Connect the Timer's output to Set Variable (stunned = 0).",
        ],
      ],
    },
    unity: {
      name: "WaitForSeconds",
      at: [newScript],
      panel: "Script",
      docs: U + "ScriptReference/WaitForSeconds.html",
      steps: [
        [
          "At the end of the attack coroutine, set stunned = true and change the sprite colour.",
          "Script",
        ],
        [
          "Wait 1.5 seconds, then set stunned = false.",
          "Script",
          {
            code: [
              "csharp",
              "stunned = true;\nyield return new WaitForSeconds(1.5f);\nstunned = false;",
            ],
          },
        ],
        ["In TakeDamage, double the amount while stunned.", "Script"],
        ["Play and hit the boss during the stun.", "Toolbar ▸ Play"],
      ],
      check: "The boss takes double damage only while stunned.",
      mistakes: [
        [
          "Players can't tell it's stunned.",
          "Change colour or play a dizzy animation during the opening.",
        ],
      ],
    },
    unreal: {
      name: "Retriggerable Delay",
      at: [["Event Graph", "Right-click", "Retriggerable Delay"]],
      panel: "Event Graph",
      docs: UE("flow-control-in-unreal-engine"),
      steps: [
        ["After the big attack, set a Stunned boolean to true.", "Event Graph"],
        [
          "Add Retriggerable Delay 1.5, then set Stunned to false.",
          "Event Graph ▸ Right-click ▸ Retriggerable Delay",
        ],
        [
          "In Event AnyDamage, multiply Damage by 2 when Stunned.",
          "Event Graph ▸ Event AnyDamage",
        ],
        ["Play and attack during the stun.", "Toolbar ▸ Play"],
      ],
      check: "Damage doubles during the 1.5-second opening.",
      mistakes: [
        [
          "The stun is invisible.",
          "Play a stun montage or Niagara effect at the same time.",
        ],
      ],
    },
    godot: {
      name: "create_timer",
      at: [godotScript],
      panel: "Script editor",
      docs:
        G + "classes/class_scenetree.html#class-scenetree-method-create-timer",
      steps: [
        ["After the big attack, set stunned = true.", "Script editor"],
        [
          "Wait 1.5 seconds with a one-off timer, then clear it.",
          "Script editor",
          {
            code: [
              "gdscript",
              "stunned = true\nawait get_tree().create_timer(1.5).timeout\nstunned = false",
            ],
          },
        ],
        ["Double damage in take_damage() while stunned.", "Script editor"],
        ["Run and attack during the stun.", "Run bar ▸ Run Current Scene (F6)"],
      ],
      check: "Hits during the stun do double damage.",
      mistakes: [
        [
          "The boss keeps attacking while stunned.",
          "Stop the attack timer while stunned and restart it afterwards.",
        ],
      ],
    },
    q: [
      "choice",
      "What does an opening after a big attack reward?",
      ["Learning the boss's pattern", "Button mashing", "Running away"],
      0,
      "Openings reward players who read the pattern and wait for the right moment.",
      2,
    ],
  },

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
