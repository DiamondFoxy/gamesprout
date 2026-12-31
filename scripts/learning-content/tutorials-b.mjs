// Tutorials: C#, Pixel Art, Audio, Level Design, Game Jam, Unity 3D.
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

export default {
  "your-first-game-jam-1": {
    task: "Scope a weekend game",
    goal: "Write a one-page plan with one mechanic, one level and a must/nice list that fits 48 hours.",
    why: "Most jam games fail by being too big. A tiny scope you finish beats a big one you don't.",
    result: "A one-page plan with must-haves you can build by Saturday night.",
    visual: {
      name: "Template",
      at: [
        ["Create", "Platformer"],
        ["Create", "Top-down collector"],
        ["Create", "Clicker"],
      ],
      panel: "Create",
      steps: [
        ["Pick the closest template.", "Create ▸ Platformer"],
        ["Write must-haves (3) and nice-to-haves.", "Your notes"],
        ["Build the first must-have and Play.", "Create toolbar ▸ Play"],
      ],
      check: "You have a plan and a running start.",
      mistakes: [["Too many must-haves.", "Keep three."]],
    },
    unity: {
      name: "Template",
      at: [["Unity Hub", "New project", "Universal 2D"]],
      panel: "Unity Hub",
      steps: [
        ["Start from a template.", "Unity Hub ▸ New project ▸ Universal 2D"],
        ["Write the one-page plan.", "Your notes"],
        ["Build the core mechanic first.", "Toolbar ▸ Play"],
      ],
      check: "Core mechanic is playable on day one.",
      mistakes: [["Starting with menus.", "Build the mechanic first."]],
    },
    unreal: {
      name: "Template",
      at: [["Unreal Project Browser", "Games", "Third Person"]],
      panel: "Project Browser",
      steps: [
        [
          "Start from a template.",
          "Unreal Project Browser ▸ Games ▸ Third Person",
        ],
        ["Write the plan.", "Your notes"],
        ["Build the core mechanic first.", "Level Editor toolbar ▸ Play"],
      ],
      check: "Core mechanic works on day one.",
      mistakes: [["Huge open world.", "One small level."]],
    },
    godot: {
      name: "New Project",
      at: [["Project Manager", "Create"]],
      panel: "Project Manager",
      steps: [
        ["Create a new project.", "Project Manager ▸ Create"],
        ["Write the plan.", "Your notes"],
        ["Build the core mechanic first.", "Run bar ▸ Run Project (F5)"],
      ],
      check: "Core mechanic works on day one.",
      mistakes: [["New tools mid-jam.", "Use what you know."]],
    },
    q: [
      "choice",
      "What should a jam plan focus on?",
      [
        "One mechanic and one small level",
        "Many levels and a story",
        "Online multiplayer",
      ],
      0,
      "Small scope gets finished.",
      1,
    ],
  },

  "your-first-game-jam-2": {
    task: "Make a playable build",
    goal: "Export a build that someone else can run, and test it on another computer.",
    why: "A jam entry only counts if others can play it. Exporting early finds problems while you still have time.",
    result:
      "A build file that runs on a computer without the engine installed.",
    visual: {
      name: "Export to Web",
      at: [["Create", "Your project", "Export to Web"]],
      panel: "Create toolbar",
      steps: [
        ["Export the game.", "Create toolbar ▸ Export to Web"],
        ["Unzip and open index.html in a browser.", "Downloads ▸ game-web.zip"],
        ["Play to the end.", "Browser"],
      ],
      check: "The exported game plays in a browser.",
      mistakes: [
        ["Never tested the export.", "Always play the exported file."],
      ],
    },
    unity: {
      name: "Build Profiles",
      at: [
        ["File", "Build Profiles"],
        ["File", "Build Profiles", "Web"],
      ],
      panel: "Build Profiles window",
      docs: U + "Manual/build-profiles.html",
      steps: [
        [
          "Add your scene to the scene list.",
          "File ▸ Build Profiles ▸ Scene List",
        ],
        ["Pick Windows or Web and Build.", "File ▸ Build Profiles ▸ Build"],
        ["Test on another computer.", "Your checklist"],
      ],
      check: "The build runs on another computer.",
      mistakes: [
        ["Empty scene in build.", "Add your scene to the Scene List."],
      ],
      v: false,
    },
    unreal: {
      name: "Package Project",
      at: [["Platforms", "Windows", "Package Project"]],
      panel: "Platforms menu",
      docs: UE("packaging-your-project"),
      steps: [
        [
          "Set Game Default Map.",
          "Edit ▸ Project Settings ▸ Maps & Modes ▸ Game Default Map",
        ],
        ["Package for Windows.", "Platforms ▸ Windows ▸ Package Project"],
        ["Test on another computer.", "Your checklist"],
      ],
      check: "The packaged game runs elsewhere.",
      mistakes: [["Starts on an empty map.", "Set Game Default Map."]],
    },
    godot: {
      name: "Export",
      at: [["Project", "Export…"]],
      panel: "Export dialog",
      docs: G + "tutorials/export/exporting_projects.html",
      steps: [
        [
          "Set the main scene.",
          "Project ▸ Project Settings ▸ Application ▸ Run ▸ Main Scene",
        ],
        [
          "Add a preset and export.",
          "Project ▸ Export… ▸ Add… ▸ Export Project",
        ],
        ["Test on another computer.", "Your checklist"],
      ],
      check: "The export runs elsewhere.",
      mistakes: [["No main scene.", "Set Run ▸ Main Scene."]],
    },
    q: [
      "choice",
      "When should you first export during a jam?",
      ["Early, on day one", "Only in the last hour", "After the jam ends"],
      0,
      "Early exports find problems while there's time.",
      1,
    ],
  },

  "your-first-game-jam-3": {
    task: "Submit and reflect",
    goal: "Submit your game with a clear page, then write three things that went well and one to change.",
    why: "Submitting finishes the project. Reflecting turns one jam into skills for the next.",
    result: "A submitted entry and a short reflection.",
    visual: {
      name: "Export to Web",
      at: [["Create", "Your project", "Export to Web"]],
      panel: "Create toolbar",
      steps: [
        ["Export the final build.", "Create toolbar ▸ Export to Web"],
        ["Upload it with screenshots and controls.", "Jam page"],
        ["Write your reflection.", "Your notes"],
      ],
      check: "The entry is submitted and playable.",
      mistakes: [["Controls not listed.", "List controls on the page."]],
    },
    unity: {
      name: "Web build",
      at: [["File", "Build Profiles", "Web", "Build"]],
      panel: "Build Profiles window",
      steps: [
        ["Build for Web.", "File ▸ Build Profiles ▸ Web ▸ Build"],
        ["Upload with screenshots and controls.", "Jam page"],
        ["Write your reflection.", "Your notes"],
      ],
      check: "The entry plays on the jam page.",
      mistakes: [
        [
          "Compression errors on the host.",
          "Enable Decompression Fallback in Player Settings ▸ Publishing Settings.",
        ],
      ],
      v: false,
    },
    unreal: {
      name: "Package Project",
      at: [["Platforms", "Windows", "Package Project"]],
      panel: "Platforms menu",
      steps: [
        ["Package and zip the build.", "Platforms ▸ Windows ▸ Package Project"],
        ["Upload with screenshots and controls.", "Jam page"],
        ["Write your reflection.", "Your notes"],
      ],
      check: "The download runs for players.",
      mistakes: [["Huge download.", "Exclude unused content."]],
    },
    godot: {
      name: "Web export",
      at: [["Project", "Export…", "Add…", "Web"]],
      panel: "Export dialog",
      steps: [
        ["Export for Web.", "Project ▸ Export… ▸ Add… ▸ Web"],
        ["Upload with screenshots and controls.", "Jam page"],
        ["Write your reflection.", "Your notes"],
      ],
      check: "The entry plays on the jam page.",
      mistakes: [
        [
          "Blank page on the host.",
          "Enable SharedArrayBuffer support on the host, or turn off Thread Support in the Web export.",
        ],
      ],
      v: false,
    },
    q: [
      "choice",
      "What makes a jam page useful to players?",
      [
        "Screenshots and a clear list of controls",
        "A long development diary only",
        "No description",
      ],
      0,
      "Players need to know what it is and how to play.",
      2,
    ],
  },

  "unity-3d-third-person-game-1": {
    task: "Set up a character controller",
    goal: "Make a 3D capsule walk with WASD using a CharacterController.",
    why: "A CharacterController handles slopes and steps without physics surprises, which makes movement predictable.",
    result:
      "A capsule that walks around a 3D floor and can't walk through walls.",
    practice: [
      "Practise in Code Practice: Move a character with an axis",
      "/code-lab?track=unreal&exercise=unreal-8",
    ],
    visual: {
      name: "Top-down collector",
      at: [["Create", "Top-down collector"]],
      panel: "Create",
      na: "Our editor is 2D only. Closest alternative: the Top-down collector template moves in four directions.",
      steps: [
        ["Open Top-down collector.", "Create ▸ Top-down collector"],
        ["Change Move value.", "Inspector ▸ Move value"],
        ["Play.", "Create toolbar ▸ Play"],
      ],
      check: "The player moves in four directions.",
      mistakes: [["Too fast.", "Lower Move value."]],
    },
    unity: {
      name: "Character Controller",
      at: [
        ["Hierarchy", "Right-click", "3D Object", "Capsule"],
        ["Inspector", "Add Component", "Character Controller"],
      ],
      panel: "Hierarchy and Inspector",
      docs: U + "Manual/class-CharacterController.html",
      steps: [
        [
          "Create a Capsule named Player and remove its Capsule Collider.",
          "Hierarchy ▸ Right-click ▸ 3D Object ▸ Capsule",
        ],
        [
          "Add a Character Controller.",
          "Inspector ▸ Add Component ▸ Character Controller",
        ],
        [
          "Add a movement script.",
          newScript.join(" ▸ "),
          {
            code: [
              "csharp",
              'using UnityEngine;\nusing UnityEngine.InputSystem;\n\n[RequireComponent(typeof(CharacterController))]\npublic class ThirdPersonMove : MonoBehaviour\n{\n    [SerializeField] float speed = 4f;\n    CharacterController controller;\n    InputAction move;\n    Vector3 fall;\n\n    void Awake()\n    {\n        controller = GetComponent<CharacterController>();\n        move = InputSystem.actions.FindAction("Move");\n    }\n\n    void Update()\n    {\n        Vector2 v = move.ReadValue<Vector2>();\n        Vector3 dir = new Vector3(v.x, 0, v.y);\n        if (controller.isGrounded) fall.y = -1f;\n        else fall.y += Physics.gravity.y * Time.deltaTime;\n        controller.Move((dir * speed + fall) * Time.deltaTime);\n    }\n}',
            ],
          },
        ],
        ["Play and walk.", "Toolbar ▸ Play"],
      ],
      check: "The capsule walks, falls off edges and stops at walls.",
      mistakes: [
        [
          "Floating capsule.",
          "Apply gravity yourself; CharacterController has none.",
        ],
      ],
    },
    unreal: {
      name: "Character Movement",
      at: [
        ["Unreal Project Browser", "Games", "Third Person"],
        ["Components", "Character Movement"],
      ],
      panel: "Project Browser and Components",
      steps: [
        [
          "Start from the Third Person template.",
          "Unreal Project Browser ▸ Games ▸ Third Person",
        ],
        [
          "Open BP_ThirdPersonCharacter and select Character Movement.",
          "Components ▸ Character Movement",
        ],
        ["Change Max Walk Speed.", "Details panel ▸ Max Walk Speed"],
        ["Play.", "Level Editor toolbar ▸ Play"],
      ],
      check: "The character walks at the new speed.",
      mistakes: [["Changes lost.", "Compile and Save."]],
    },
    godot: {
      name: "CharacterBody3D",
      at: [
        ["Scene dock", "+", "CharacterBody3D"],
        ["Inspector", "Script", "New Script", "Template: Basic Movement"],
      ],
      panel: "Scene dock and Attach Script dialog",
      docs: G + "classes/class_characterbody3d.html",
      steps: [
        [
          "Add a CharacterBody3D with a MeshInstance3D (CapsuleMesh) and CollisionShape3D (CapsuleShape3D).",
          "Scene dock ▸ + ▸ CharacterBody3D",
        ],
        [
          "Attach a script with the Basic Movement template.",
          "Attach Script ▸ Template ▸ CharacterBody3D: Basic Movement",
        ],
        [
          "Add a Camera3D and a floor, then run.",
          "Run bar ▸ Run Current Scene (F6)",
        ],
      ],
      code: [
        "gdscript",
        'var input := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")\nvar dir := (transform.basis * Vector3(input.x, 0, input.y)).normalized()',
      ],
      check: "The capsule walks on the floor.",
      mistakes: [["Falls forever.", "Add a floor with collision."]],
    },
    q: [
      "choice",
      "Why use a CharacterController in Unity?",
      [
        "Predictable movement on slopes and steps without physics surprises",
        "It adds animations automatically",
        "It replaces the camera",
      ],
      0,
      "It is made for character movement you control directly.",
      2,
    ],
  },

  "unity-3d-third-person-game-2": {
    task: "Orbit a camera",
    goal: "Make the camera orbit the player with the mouse and follow it smoothly.",
    why: "A good third-person camera shows where you are going and never fights the player.",
    result:
      "A camera that circles the player with the mouse and follows behind.",
    practice: [
      "Practise in Code Practice: Follow the player",
      "/code-lab?track=unity&exercise=unity-4",
    ],
    visual: {
      name: "Camera",
      at: [["Create", "Your project", "Play"]],
      panel: "Scene preview",
      na: "Our editor's camera is fixed. Closest alternative: design the level to fit the fixed view.",
      steps: [
        ["Open your project.", "Create ▸ Platformer"],
        ["Keep the level within the view.", "Scene preview"],
        ["Play.", "Create toolbar ▸ Play"],
      ],
      check: "The whole level is visible.",
      mistakes: [["Level off-screen.", "Move tiles into view."]],
    },
    unity: {
      name: "Cinemachine Orbital Follow",
      at: [
        ["Window", "Package Manager", "Unity Registry", "Cinemachine"],
        ["GameObject", "Cinemachine", "Targeted Cameras", "FreeLook Camera"],
      ],
      panel: "Package Manager and GameObject menu",
      docs: "https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineOrbitalFollow.html",
      steps: [
        [
          "Install Cinemachine.",
          "Window ▸ Package Manager ▸ Unity Registry ▸ Cinemachine",
        ],
        [
          "Add a FreeLook Camera.",
          "GameObject ▸ Cinemachine ▸ Targeted Cameras ▸ FreeLook Camera",
        ],
        [
          "Set Tracking Target to the player.",
          "Inspector ▸ CinemachineCamera ▸ Tracking Target",
        ],
        ["Play and move the mouse.", "Toolbar ▸ Play"],
      ],
      check: "The camera orbits with the mouse and follows the player.",
      mistakes: [
        [
          "Camera doesn't respond to mouse.",
          "Add a Cinemachine Input Axis Controller component.",
        ],
      ],
      v: false,
    },
    unreal: {
      name: "Spring Arm",
      at: [
        ["Components", "Add", "Spring Arm"],
        ["Details panel", "Use Pawn Control Rotation"],
      ],
      panel: "Components and Details",
      docs: UE("using-spring-arm-components-in-unreal-engine"),
      steps: [
        [
          "Add a Spring Arm with a Camera child.",
          "Components ▸ Add ▸ Spring Arm",
        ],
        [
          "Tick Use Pawn Control Rotation on the Spring Arm.",
          "Details panel ▸ Camera Settings ▸ Use Pawn Control Rotation",
        ],
        [
          "Feed mouse input to Add Controller Yaw/Pitch Input.",
          "Event Graph",
          {
            code: [
              "blueprint",
              "IA_Look (Triggered) → Add Controller Yaw Input (X) → Add Controller Pitch Input (Y)",
            ],
          },
        ],
        ["Play.", "Level Editor toolbar ▸ Play"],
      ],
      check: "The camera orbits with the mouse.",
      mistakes: [["Camera clips walls.", "Keep Do Collision Test on."]],
    },
    godot: {
      name: "SpringArm3D",
      at: [
        ["Scene dock", "+", "SpringArm3D"],
        ["Scene dock", "SpringArm3D", "+", "Camera3D"],
      ],
      panel: "Scene dock",
      docs: G + "classes/class_springarm3d.html",
      steps: [
        [
          "Add a SpringArm3D under the player, with a Camera3D child.",
          "Scene dock ▸ + ▸ SpringArm3D",
        ],
        [
          "Rotate the arm with the mouse.",
          "Script editor",
          {
            code: [
              "gdscript",
              "@onready var arm: SpringArm3D = $SpringArm3D\n\nfunc _unhandled_input(event):\n\tif event is InputEventMouseMotion:\n\t\tarm.rotation.y -= event.relative.x * 0.005\n\t\tarm.rotation.x = clamp(arm.rotation.x - event.relative.y * 0.005, -1.2, 0.3)",
            ],
          },
        ],
        [
          "Capture the mouse and run.",
          "Script editor ▸ Input.mouse_mode = Input.MOUSE_MODE_CAPTURED",
        ],
      ],
      check: "The camera orbits and stays behind walls.",
      mistakes: [["Camera flips.", "Clamp the vertical rotation."]],
    },
    q: [
      "choice",
      "What does a spring arm do?",
      [
        "Keeps the camera at a distance and pulls it in when a wall is in the way",
        "Makes the player jump",
        "Adds gravity",
      ],
      0,
      "It prevents the camera going through walls.",
      2,
    ],
  },

  "unity-3d-third-person-game-3": {
    task: "Build a jump",
    goal: "Make the player jump when you press Space, only when grounded.",
    why: "A consistent jump is the base of 3D platforming. Grounded checks stop infinite jumps.",
    result: "A 3D character that jumps a set height and can't jump in mid-air.",
    practice: [
      "Practise in Code Practice: Jump on command",
      "/code-lab?track=unity&exercise=unity-3",
    ],
    visual: {
      name: "Jump node",
      at: [addNode("Jump")],
      panel: "Node list and Inspector",
      steps: [
        ["Add On Key Pressed → Jump.", "Node ▸ Jump ▸ Add node"],
        ["Set Jump height.", "Inspector ▸ Jump height"],
        ["Play and press Space.", "Create toolbar ▸ Play"],
      ],
      check: "Space jumps.",
      mistakes: [["Too floaty.", "Raise Gravity."]],
    },
    unity: {
      name: "CharacterController.isGrounded",
      at: [["Inspector", "ThirdPersonMove", "Jump Height"], newScript],
      panel: "Code editor and Inspector",
      docs: U + "ScriptReference/CharacterController-isGrounded.html",
      steps: [
        ["Open ThirdPersonMove.", "Project ▸ double-click script"],
        [
          "Add a jump.",
          "Code editor",
          {
            code: [
              "csharp",
              "[SerializeField] float jumpHeight = 1.5f;\n// in Update, after the grounded check:\nif (controller.isGrounded && Keyboard.current.spaceKey.wasPressedThisFrame)\n    fall.y = Mathf.Sqrt(jumpHeight * -2f * Physics.gravity.y);",
            ],
          },
        ],
        [
          "Play and press Space.",
          "Toolbar ▸ Play",
          { see: "The player jumps about 1.5 m." },
        ],
      ],
      check: "The player jumps 1.5 m and only from the ground.",
      mistakes: [
        [
          "Jump sometimes fails.",
          "Keep a small downward speed when grounded so isGrounded stays true.",
        ],
      ],
    },
    unreal: {
      name: "Jump Z Velocity",
      at: [
        ["Components", "Character Movement", "Jump Z Velocity"],
        ["Event Graph", "Right-click", "Jump"],
      ],
      panel: "Components and Details",
      steps: [
        [
          "Set Jump Z Velocity (e.g. 600).",
          "Components ▸ Character Movement ▸ Jump Z Velocity",
        ],
        [
          "Bind IA_Jump to Jump / Stop Jumping.",
          "Event Graph ▸ Right-click ▸ Jump",
        ],
        ["Play.", "Level Editor toolbar ▸ Play"],
      ],
      check: "The character jumps and can't double jump.",
      mistakes: [["Double jumps.", "Jump Max Count should be 1."]],
    },
    godot: {
      name: "is_on_floor()",
      at: [["Script editor"], ["Project", "Project Settings", "Input Map"]],
      panel: "Script editor",
      docs: G + "classes/class_characterbody3d.html",
      steps: [
        ["Open the player script.", "Scene dock ▸ script icon"],
        [
          "Add the jump.",
          "Script editor",
          {
            code: [
              "gdscript",
              'const JUMP_VELOCITY = 4.5\n\nif Input.is_action_just_pressed("ui_accept") and is_on_floor():\n\tvelocity.y = JUMP_VELOCITY',
            ],
          },
        ],
        ["Run and press Space.", "Run bar ▸ Run Current Scene (F6)"],
      ],
      check: "The player jumps from the floor only.",
      mistakes: [
        ["No jump.", "In 3D up is positive Y; use a positive velocity."],
      ],
    },
    q: [
      "spot",
      "This Unity jump works in mid-air too. What's missing?",
      ["A controller.isGrounded check", "A Rigidbody", "A camera"],
      0,
      "Only allow jumping when grounded.",
      2,
      "if (Keyboard.current.spaceKey.wasPressedThisFrame)\n    fall.y = jumpSpeed;",
    ],
  },

  "unity-3d-third-person-game-4": {
    task: "Add a checkpoint",
    goal: "Add a checkpoint that saves the player's position and respawns them there after falling.",
    why: "Checkpoints reduce frustration. Players retry hard parts instead of replaying the whole level.",
    result:
      "A trigger that saves a respawn point, and a kill zone that sends the player back to it.",
    visual: {
      name: "On Collision node",
      at: [addNode("On Collision"), addNode("Change Scene")],
      panel: "Node list",
      na: "Our editor has no saved respawn point. Closest alternative: use On Collision → Change Scene to restart a shorter scene.",
      steps: [
        ["Split the level into two scenes.", "Create ▸ Add scene"],
        [
          "Use On Collision → Change Scene at the halfway point.",
          "Node ▸ Change Scene ▸ Add node",
        ],
        ["Play and fall after the halfway point.", "Create toolbar ▸ Play"],
      ],
      check: "You restart from the second scene.",
      mistakes: [
        ["Wrong scene.", "Pick the Destination scene in the Inspector."],
      ],
    },
    unity: {
      name: "Box Collider (Is Trigger)",
      at: [
        ["Hierarchy", "Right-click", "3D Object", "Cube"],
        ["Inspector", "Box Collider", "Is Trigger"],
      ],
      panel: "Hierarchy and Inspector",
      docs: U + "ScriptReference/Collider.OnTriggerEnter.html",
      steps: [
        [
          "Create a Cube named Checkpoint, tick Is Trigger and hide its Mesh Renderer.",
          "Inspector ▸ Box Collider ▸ Is Trigger",
        ],
        [
          "Add a Checkpoint script.",
          newScript.join(" ▸ "),
          {
            code: [
              "csharp",
              'public class Checkpoint : MonoBehaviour\n{\n    public static Vector3 respawn;\n    void OnTriggerEnter(Collider other)\n    {\n        if (other.CompareTag("Player")) respawn = transform.position;\n    }\n}',
            ],
          },
        ],
        [
          "Make a KillZone trigger below the level that moves the player back.",
          "Code editor",
          {
            code: [
              "csharp",
              'void OnTriggerEnter(Collider other)\n{\n    if (!other.CompareTag("Player")) return;\n    var cc = other.GetComponent<CharacterController>();\n    cc.enabled = false; // allow teleport\n    other.transform.position = Checkpoint.respawn;\n    cc.enabled = true;\n}',
            ],
          },
        ],
        ["Play, pass the checkpoint and fall.", "Toolbar ▸ Play"],
      ],
      check: "After falling you reappear at the checkpoint.",
      mistakes: [
        [
          "Teleport ignored.",
          "Disable the CharacterController before moving it.",
        ],
      ],
    },
    unreal: {
      name: "Trigger Box",
      at: [
        [
          "Quickly Add to the Project",
          "Place Actors",
          "Volumes",
          "Trigger Box",
        ],
        [
          "Quickly Add to the Project",
          "Place Actors",
          "Volumes",
          "Kill Z Volume",
        ],
      ],
      panel: "Place Actors",
      steps: [
        [
          "Place a Trigger Box as the checkpoint.",
          "Quickly Add to the Project ▸ Place Actors ▸ Volumes ▸ Trigger Box",
        ],
        [
          "In the Level Blueprint, store the location on overlap.",
          "Blueprints ▸ Open Level Blueprint",
          {
            code: [
              "blueprint",
              "OnActorBeginOverlap (Trigger Box) → Set RespawnLocation (Trigger Box Location)",
            ],
          },
        ],
        [
          "When the player falls, Set Actor Location to RespawnLocation.",
          "Event Graph ▸ Right-click ▸ Set Actor Location",
        ],
        ["Play.", "Level Editor toolbar ▸ Play"],
      ],
      check: "The player respawns at the checkpoint.",
      mistakes: [
        [
          "Kill Z destroys the pawn.",
          "Handle falling in Blueprint before Kill Z, or respawn on Destroyed.",
        ],
      ],
      v: false,
    },
    godot: {
      name: "Area3D",
      at: [
        ["Scene dock", "+", "Area3D"],
        ["Node dock", "Signals", "body_entered"],
      ],
      panel: "Scene dock and Node dock",
      steps: [
        [
          "Add an Area3D checkpoint with a CollisionShape3D.",
          "Scene dock ▸ + ▸ Area3D",
        ],
        [
          "Store the respawn point on body_entered.",
          "Node dock ▸ Signals ▸ body_entered ▸ Connect",
          {
            code: [
              "gdscript",
              'func _on_body_entered(body):\n\tif body.is_in_group("player"):\n\t\tbody.respawn = global_position',
            ],
          },
        ],
        [
          "In the player, respawn when falling too low.",
          "Script editor",
          {
            code: [
              "gdscript",
              "var respawn := Vector3.ZERO\nfunc _physics_process(delta):\n\tif global_position.y < -10:\n\t\tglobal_position = respawn\n\t\tvelocity = Vector3.ZERO",
            ],
          },
        ],
        ["Run.", "Run bar ▸ Run Current Scene (F6)"],
      ],
      check: "The player respawns at the checkpoint.",
      mistakes: [["Signal not firing.", "Add the player to the group player."]],
    },
    q: [
      "choice",
      "What should a checkpoint store?",
      [
        "The position to respawn at",
        "The player's sound volume",
        "The camera colour",
      ],
      0,
      "The respawn point is where the player returns after failing.",
      2,
    ],
  },
};
