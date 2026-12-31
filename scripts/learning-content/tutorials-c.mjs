// Tutorials: Multiplayer, Mobile, UI/UX, Optimization, Portfolio.
const U = "https://docs.unity3d.com/6000.0/Documentation/";
export const UE = (page) =>
  `https://dev.epicgames.com/documentation/en-us/unreal-engine/${page}?application_version=5.4`;
export const G = "https://docs.godotengine.org/en/4.3/";
const newScript = [
  "Project",
  "Right-click",
  "Create",
  "Scripting",
  "MonoBehaviour Script",
];
export const noVisual = (what, alt) => ({
  name: what,
  at: [["Create", "Your project", "Play"]],
  panel: "Create toolbar",
  na: `Our editor has no ${what}. Closest alternative: ${alt}`,
  steps: [
    ["Open your project.", "Create ▸ Platformer"],
    ["Apply the alternative described above.", "Inspector"],
    ["Press Play and observe.", "Create toolbar ▸ Play"],
  ],
  check: "You can describe how the idea would apply to your project.",
  mistakes: [
    [
      "Skipping the idea.",
      "Try it in Unity, Unreal or Godot using their tabs.",
    ],
  ],
});

export default {
  "multiplayer-basics-1": {
    task: "Decide who has authority",
    goal: "Make the server decide the score so clients can't cheat it.",
    why: "If every player decides shared values, they disagree or cheat. One authority keeps the game fair.",
    result:
      "A score that only the server changes; clients see the server's value.",
    visual: noVisual(
      "multiplayer",
      "write down which values a server would own (score, health) and which a player may control (input).",
    ),
    unity: {
      name: "NetworkObject",
      at: [
        [
          "Window",
          "Package Manager",
          "Unity Registry",
          "Netcode for GameObjects",
        ],
        ["Inspector", "Add Component", "NetworkObject"],
      ],
      panel: "Package Manager and Inspector",
      docs: "https://docs-multiplayer.unity3d.com/netcode/current/basics/networkobject/",
      steps: [
        [
          "Install Netcode for GameObjects.",
          "Window ▸ Package Manager ▸ Unity Registry ▸ Netcode for GameObjects",
        ],
        [
          "Add a NetworkManager and NetworkObject.",
          "Inspector ▸ Add Component ▸ NetworkObject",
        ],
        [
          "Only change score on the server.",
          "Code editor",
          {
            code: [
              "csharp",
              "public class Score : NetworkBehaviour\n{\n    public NetworkVariable<int> value = new();\n    public void Add(int amount)\n    {\n        if (!IsServer) return; // server is the authority\n        value.Value += amount;\n    }\n}",
            ],
          },
        ],
        ["Start Host and a Client to test.", "NetworkManager ▸ Start Host"],
      ],
      check: "Clients see the server's score and can't change it locally.",
      mistakes: [
        [
          "Client changes are lost.",
          "Clients must ask the server (an RPC) to change shared state.",
        ],
      ],
      v: false,
    },
    unreal: {
      name: "Has Authority",
      at: [["Event Graph", "Right-click", "Switch Has Authority"]],
      panel: "Event Graph",
      docs: UE("networking-overview-for-unreal-engine"),
      steps: [
        [
          "Before changing score, add Switch Has Authority.",
          "Event Graph ▸ Right-click ▸ Switch Has Authority",
        ],
        [
          "Change score only on Authority.",
          "Event Graph",
          {
            code: [
              "blueprint",
              "On Coin Collected → Switch Has Authority\n  Authority → Set Score (Score + 1)\n  Remote → (do nothing)",
            ],
          },
        ],
        [
          "Play as Listen Server with 2 players.",
          "Play ▸ ⋮ ▸ Net Mode ▸ Play As Listen Server",
        ],
      ],
      check: "Only the server changes the score.",
      mistakes: [["Score differs per player.", "Make Score replicated."]],
    },
    godot: {
      name: "Multiplayer authority",
      at: [["Script editor"], ["Debug", "Customize Run Instances…"]],
      panel: "Script editor and Debug menu",
      docs: G + "tutorials/networking/high_level_multiplayer.html",
      steps: [
        [
          "Check multiplayer.is_server() before changing score.",
          "Script editor",
          {
            code: [
              "gdscript",
              "func add_score(amount: int):\n\tif not multiplayer.is_server():\n\t\treturn\n\tscore += amount",
            ],
          },
        ],
        ["Run two instances.", "Debug ▸ Customize Run Instances…"],
        ["Host on one, join on the other.", "Run bar ▸ Run Project (F5)"],
      ],
      check: "Only the server changes score.",
      mistakes: [["Both change score.", "Gate changes with is_server()."]],
      v: false,
    },
    q: [
      "choice",
      "Who should decide the shared score?",
      [
        "The server (authority)",
        "Each client on its own",
        "Whoever has the fastest PC",
      ],
      0,
      "One authority prevents disagreement and cheating.",
      3,
    ],
  },

  "multiplayer-basics-2": {
    task: "Replicate state",
    goal: "Make a door's open state sync from the server to every player.",
    why: "Replication sends the authority's state to everyone, so all players see the same world.",
    result:
      "A door that opens for every connected player when the server opens it.",
    visual: noVisual(
      "network replication",
      "plan which values every player must see the same.",
    ),
    unity: {
      name: "NetworkVariable",
      at: [["Inspector", "Add Component", "NetworkObject"], newScript],
      panel: "Inspector and Code editor",
      docs: "https://docs-multiplayer.unity3d.com/netcode/current/basics/networkvariable/",
      steps: [
        [
          "Add NetworkObject to the door.",
          "Inspector ▸ Add Component ▸ NetworkObject",
        ],
        [
          "Sync the open state.",
          "Code editor",
          {
            code: [
              "csharp",
              "public class Door : NetworkBehaviour\n{\n    public NetworkVariable<bool> open = new();\n    public override void OnNetworkSpawn() =>\n        open.OnValueChanged += (_, now) => Animate(now);\n}",
            ],
          },
        ],
        [
          "Set open.Value on the server; test with Host + Client.",
          "NetworkManager ▸ Start Host",
        ],
      ],
      check: "The client sees the door open when the host opens it.",
      mistakes: [
        [
          "Client sets the value.",
          "Only the server writes NetworkVariables by default.",
        ],
      ],
      v: false,
    },
    unreal: {
      name: "RepNotify",
      at: [
        ["My Blueprint", "Variables", "IsOpen"],
        ["Details panel", "Replication", "RepNotify"],
      ],
      panel: "My Blueprint and Details",
      docs: UE("replicate-actor-properties-in-unreal-engine"),
      steps: [
        [
          "Tick Replicates on the door Blueprint.",
          "Class Defaults ▸ Details panel ▸ Replication ▸ Replicates",
        ],
        [
          "Add bool IsOpen with Replication: RepNotify.",
          "Details panel ▸ Replication ▸ RepNotify",
        ],
        [
          "Animate the door in OnRep_IsOpen.",
          "My Blueprint ▸ Functions ▸ OnRep_IsOpen",
        ],
        [
          "Play as Listen Server with 2 players.",
          "Play ▸ ⋮ ▸ Net Mode ▸ Play As Listen Server",
        ],
      ],
      check: "Both players see the door open.",
      mistakes: [
        ["Door opens only on server.", "Tick Replicates on the actor."],
      ],
    },
    godot: {
      name: "MultiplayerSynchronizer",
      at: [
        ["Scene dock", "+", "MultiplayerSynchronizer"],
        ["Bottom panel", "Replication"],
      ],
      panel: "Scene dock and Replication panel",
      docs: G + "classes/class_multiplayersynchronizer.html",
      steps: [
        [
          "Add a MultiplayerSynchronizer to the door.",
          "Scene dock ▸ + ▸ MultiplayerSynchronizer",
        ],
        [
          "Add the is_open property in the Replication panel.",
          "Bottom panel ▸ Replication ▸ Add property",
        ],
        [
          "Run two instances and open the door on the server.",
          "Debug ▸ Customize Run Instances…",
        ],
      ],
      code: [
        "gdscript",
        '@export var is_open := false:\n\tset(value):\n\t\tis_open = value\n\t\t$AnimationPlayer.play("open" if value else "close")',
      ],
      check: "All instances see the door open.",
      mistakes: [
        [
          "Property not syncing.",
          "Use an exported property and add it in Replication.",
        ],
      ],
    },
    q: [
      "choice",
      "What does replication do?",
      [
        "Sends the authority's state to all players",
        "Lets each player keep their own version",
        "Speeds up the game",
      ],
      0,
      "Everyone sees the same state.",
      2,
    ],
  },

  "multiplayer-basics-3": {
    task: "Test with latency",
    goal: "Play your multiplayer game with 150 ms simulated latency and fix one thing that feels wrong.",
    why: "Your local test has no delay, but real players do. Simulating latency reveals jitter and lag early.",
    result: "A note of what broke at 150 ms and one fix you tested.",
    visual: noVisual(
      "network simulation",
      "note how a 150 ms delay would affect each action in your game.",
    ),
    unity: {
      name: "Network Simulator",
      at: [
        ["Inspector", "Unity Transport", "Debug Simulator"],
        ["Window", "Multiplayer", "Multiplayer Tools"],
      ],
      panel: "Inspector (Unity Transport)",
      docs: "https://docs-multiplayer.unity3d.com/tools/current/tools-network-simulator/",
      steps: [
        [
          "Install Multiplayer Tools.",
          "Window ▸ Package Manager ▸ Multiplayer Tools",
        ],
        [
          "Add a Network Simulator and choose a preset with ~150 ms.",
          "Inspector ▸ Add Component ▸ Network Simulator",
        ],
        ["Play as Host + Client.", "NetworkManager ▸ Start Host"],
        ["Note what feels laggy and fix one thing.", "Your notes"],
      ],
      check: "The game stays playable at 150 ms.",
      mistakes: [
        ["Movement jitters.", "Interpolate remote players' positions."],
      ],
      v: false,
    },
    unreal: {
      name: "Network Emulation",
      at: [
        [
          "Edit",
          "Editor Preferences",
          "Level Editor",
          "Play",
          "Multiplayer Options",
          "Enable Network Emulation",
        ],
      ],
      panel: "Editor Preferences",
      docs: UE("using-network-emulation-in-unreal-engine"),
      steps: [
        [
          "Enable Network Emulation and choose the Average profile.",
          "Edit ▸ Editor Preferences ▸ Level Editor ▸ Play ▸ Multiplayer Options",
        ],
        [
          "Play as Client with 2 players.",
          "Play ▸ ⋮ ▸ Net Mode ▸ Play As Client",
        ],
        ["Fix one laggy thing.", "Your notes"],
      ],
      check: "The game remains playable with emulated latency.",
      mistakes: [
        ["No delay felt.", "Apply emulation to Everyone, not just the server."],
      ],
    },
    godot: {
      name: "Latency test",
      at: [["Debug", "Customize Run Instances…"]],
      panel: "Debug menu",
      na: "Godot has no built-in latency simulator. Closest alternative: an OS-level tool (e.g. clumsy on Windows) or a timer that delays applying received state.",
      steps: [
        ["Run two instances.", "Debug ▸ Customize Run Instances…"],
        [
          "Add artificial delay before applying received positions.",
          "Script editor",
          {
            code: [
              "gdscript",
              "await get_tree().create_timer(0.15).timeout\nposition = received_position",
            ],
          },
        ],
        ["Note and fix one issue.", "Your notes"],
      ],
      check: "The game is playable with 150 ms delay.",
      mistakes: [
        ["Teleporting players.", "Interpolate toward received positions."],
      ],
    },
    q: [
      "choice",
      "Why simulate latency?",
      [
        "Real players have delay; testing it reveals lag problems early",
        "It makes the game faster",
        "To save bandwidth",
      ],
      0,
      "Local tests have no delay; real networks do.",
      1,
    ],
  },

  "multiplayer-basics-4": {
    task: "Validate a match",
    goal: "Check on the server that a player's action is allowed before applying it.",
    why: "Clients can be modified. Server-side checks stop impossible moves like collecting a coin from across the map.",
    result:
      "A server check that rejects a pickup when the player is too far away.",
    visual: noVisual(
      "server",
      "use Compare and If to check a value before acting.",
    ),
    unity: {
      name: "ServerRpc / Rpc",
      at: [newScript],
      panel: "Code editor",
      docs: "https://docs-multiplayer.unity3d.com/netcode/current/advanced-topics/message-system/rpc/",
      steps: [
        [
          "Send pickup requests to the server.",
          "Code editor",
          {
            code: [
              "csharp",
              "[Rpc(SendTo.Server)]\nvoid PickupRpc(ulong coinId, RpcParams p = default)\n{\n    var player = NetworkManager.ConnectedClients[p.Receive.SenderClientId].PlayerObject;\n    var coin = GetNetworkObject(coinId);\n    if (Vector3.Distance(player.transform.position, coin.transform.position) > 2f)\n        return; // reject impossible pickup\n    coin.Despawn();\n}",
            ],
          },
        ],
        ["Test a normal pickup.", "NetworkManager ▸ Start Host"],
        ["Test a far pickup and confirm it is rejected.", "Console"],
      ],
      check: "Far pickups are rejected.",
      mistakes: [
        [
          "Trusting the client's position.",
          "Read positions from the server's copy.",
        ],
      ],
      v: false,
    },
    unreal: {
      name: "Run on Server event",
      at: [
        ["My Blueprint", "Custom Event"],
        ["Details panel", "Graph", "Replicates", "Run on Server"],
      ],
      panel: "Event Graph and Details",
      docs: UE("remote-procedure-calls-in-unreal-engine"),
      steps: [
        [
          "Add a custom event Server_Pickup set to Run on Server, Reliable.",
          "Details panel ▸ Graph ▸ Replicates ▸ Run on Server",
        ],
        [
          "Check distance before destroying.",
          "Event Graph",
          {
            code: [
              "blueprint",
              "Server_Pickup (Coin) → Get Distance To (Coin) → Branch (≤ 200)\n  True → Destroy Actor (Coin) → Add Score",
            ],
          },
        ],
        ["Play as Client and test.", "Play ▸ ⋮ ▸ Net Mode ▸ Play As Client"],
      ],
      check: "Far pickups do nothing.",
      mistakes: [["Event runs on client.", "Set Replicates to Run on Server."]],
    },
    godot: {
      name: "@rpc",
      at: [["Script editor"]],
      panel: "Script editor",
      docs:
        G +
        "tutorials/networking/high_level_multiplayer.html#remote-procedure-calls",
      steps: [
        [
          "Add a server-side RPC.",
          "Script editor",
          {
            code: [
              "gdscript",
              '@rpc("any_peer", "reliable")\nfunc request_pickup(coin_path: NodePath):\n\tif not multiplayer.is_server(): return\n\tvar coin = get_node(coin_path)\n\tvar player = get_player(multiplayer.get_remote_sender_id())\n\tif player.global_position.distance_to(coin.global_position) > 32:\n\t\treturn\n\tcoin.queue_free()',
            ],
          },
        ],
        [
          "Call it from the client with request_pickup.rpc_id(1, path).",
          "Script editor",
        ],
        ["Run two instances and test.", "Debug ▸ Customize Run Instances…"],
      ],
      check: "Far pickups are rejected.",
      mistakes: [
        ["RPC not received.", "Both peers need the same node path and script."],
      ],
    },
    q: [
      "choice",
      "Where should a pickup be validated?",
      ["On the server", "On the client that picked it up", "Nowhere"],
      0,
      "The server is the authority and can't be modified by players.",
      1,
    ],
  },

  "optimization-performance-1": {
    task: "Measure a baseline",
    goal: "Record the frame time in a busy scene before optimising anything.",
    why: "Without a baseline you can't tell if a change helped. Measure first, then optimise.",
    result: "A note with average and worst frame time for one scene.",
    visual: noVisual(
      "profiler",
      "play your busiest scene and note if it ever stutters.",
    ),
    unity: {
      name: "Profiler",
      at: [["Window", "Analysis", "Profiler"]],
      panel: "Profiler window",
      docs: U + "Manual/Profiler.html",
      steps: [
        ["Open the Profiler.", "Window ▸ Analysis ▸ Profiler"],
        ["Play the busiest scene for 30 s with Record on.", "Toolbar ▸ Play"],
        ["Note average and worst CPU frame time.", "Profiler ▸ CPU Usage"],
      ],
      check: "You have a written baseline.",
      mistakes: [
        ["Measuring in the Editor only.", "Confirm with a development build."],
      ],
    },
    unreal: {
      name: "stat unit",
      at: [
        ["Viewport", "Console (`)", "stat unit"],
        ["Viewport", "Console (`)", "stat fps"],
      ],
      panel: "Console",
      docs: UE("stat-commands-in-unreal-engine"),
      steps: [
        ["Play the busiest level.", "Level Editor toolbar ▸ Play"],
        ["Run stat unit.", "Console (`) ▸ stat unit"],
        ["Note Frame, Game, Draw and GPU times.", "Viewport"],
      ],
      check: "You have a written baseline.",
      mistakes: [
        ["Editor overhead.", "Use Standalone Game for cleaner numbers."],
      ],
    },
    godot: {
      name: "Profiler",
      at: [["Bottom panel", "Debugger", "Profiler"]],
      panel: "Debugger panel",
      docs: G + "tutorials/scripting/debug/the_profiler.html",
      steps: [
        ["Run the busiest scene.", "Run bar ▸ Run Current Scene (F6)"],
        [
          "Start the Profiler for 30 s.",
          "Bottom panel ▸ Debugger ▸ Profiler ▸ Start",
        ],
        ["Note Frame Time average and peak.", "Profiler graph"],
      ],
      check: "You have a written baseline.",
      mistakes: [["Profiling a quiet scene.", "Profile the busiest moment."]],
    },
    q: [
      "choice",
      "What should you do before optimising?",
      ["Measure a baseline", "Rewrite everything", "Lower all settings"],
      0,
      "A baseline shows whether a change helps.",
      3,
    ],
  },

  "optimization-performance-2": {
    task: "Find the bottleneck",
    goal: "Use the profiler to decide whether the CPU or the GPU is limiting the frame rate.",
    why: "Optimising the wrong side wastes time. Find the real bottleneck first.",
    result: "A note saying CPU- or GPU-bound, with the top cost named.",
    visual: noVisual(
      "profiler",
      "remove half the objects and see if the game runs smoother.",
    ),
    unity: {
      name: "Profiler Hierarchy",
      at: [
        ["Window", "Analysis", "Profiler"],
        ["Profiler", "CPU Usage", "Hierarchy"],
      ],
      panel: "Profiler window",
      steps: [
        ["Record a slow moment.", "Window ▸ Analysis ▸ Profiler"],
        [
          "Click a slow frame; sort Hierarchy by Total.",
          "Profiler ▸ CPU Usage ▸ Hierarchy",
        ],
        [
          "If Gfx.WaitForPresent dominates, you are GPU-bound.",
          "Profiler ▸ CPU Usage",
        ],
      ],
      check: "You can name the top cost and the bound side.",
      mistakes: [["Reading one frame only.", "Check several slow frames."]],
    },
    unreal: {
      name: "stat unit / ProfileGPU",
      at: [
        ["Viewport", "Console (`)", "stat unit"],
        ["Viewport", "Console (`)", "ProfileGPU"],
      ],
      panel: "Console",
      steps: [
        [
          "Run stat unit and compare Game, Draw and GPU.",
          "Console (`) ▸ stat unit",
        ],
        ["If GPU is highest, run ProfileGPU.", "Console (`) ▸ ProfileGPU"],
        ["Note the top pass or function.", "GPU Visualizer"],
      ],
      check: "You know which side limits the frame.",
      mistakes: [
        ["Frame ≈ GPU but you optimise Blueprints.", "Fix the GPU cost first."],
      ],
      v: false,
    },
    godot: {
      name: "Visual Profiler",
      at: [["Bottom panel", "Debugger", "Visual Profiler"]],
      panel: "Debugger panel",
      steps: [
        [
          "Start the Visual Profiler.",
          "Bottom panel ▸ Debugger ▸ Visual Profiler",
        ],
        ["Compare CPU and GPU time per frame.", "Visual Profiler graph"],
        ["Note the top item on the bound side.", "Visual Profiler list"],
      ],
      check: "You know CPU- or GPU-bound.",
      mistakes: [
        [
          "Only using the script Profiler.",
          "Rendering costs show in the Visual Profiler.",
        ],
      ],
    },
    q: [
      "choice",
      "Why find the bottleneck first?",
      [
        "Optimising the wrong side doesn't help",
        "Profilers are required by stores",
        "It makes builds smaller",
      ],
      0,
      "Fix the side that is actually slow.",
      2,
    ],
  },

  "optimization-performance-3": {
    task: "Reduce allocations",
    goal: "Reuse bullets with an object pool instead of creating and destroying them.",
    why: "Creating and destroying objects every frame causes garbage-collection stutters. Pools reuse objects.",
    result: "Shooting that creates no new objects after warm-up.",
    practice: [
      "Practise in Code Practice: Start a projectile",
      "/code-lab?track=unity&exercise=unity-5",
    ],
    visual: noVisual(
      "object pooling",
      "limit Spawn with a Timer so few objects exist at once.",
    ),
    unity: {
      name: "ObjectPool<T>",
      at: [newScript, ["Window", "Analysis", "Profiler", "Memory"]],
      panel: "Code editor and Profiler",
      docs: U + "ScriptReference/Pool.ObjectPool_1.html",
      steps: [
        [
          "Create a pool.",
          "Code editor",
          {
            code: [
              "csharp",
              "using UnityEngine.Pool;\n\nObjectPool<GameObject> pool;\nvoid Awake() => pool = new ObjectPool<GameObject>(\n    () => Instantiate(bullet),\n    b => b.SetActive(true),\n    b => b.SetActive(false));\n\npublic GameObject Fire() => pool.Get();\npublic void Return(GameObject b) => pool.Release(b);",
            ],
          },
        ],
        ["Release bullets instead of destroying them.", "Code editor"],
        [
          "Check GC Alloc in the Profiler while firing.",
          "Window ▸ Analysis ▸ Profiler ▸ CPU Usage ▸ GC Alloc",
        ],
      ],
      check: "GC Alloc stays at 0 while shooting after warm-up.",
      mistakes: [
        [
          "Pooled bullets keep old velocity.",
          "Reset state in the Get callback.",
        ],
      ],
    },
    unreal: {
      name: "Pooling actors",
      at: [["Event Graph", "Right-click", "Set Actor Hidden In Game"]],
      panel: "Event Graph",
      notes:
        "Unreal has no general Blueprint pool; reuse actors by hiding and disabling them.",
      steps: [
        [
          "Spawn 20 bullets at BeginPlay into an array.",
          "Event Graph ▸ Right-click ▸ Spawn Actor from Class",
        ],
        [
          "To fire, take a hidden one, unhide and enable it.",
          "Event Graph ▸ Right-click ▸ Set Actor Hidden In Game",
        ],
        ["On hit, hide and disable instead of Destroy.", "Event Graph"],
      ],
      check: "No new bullets spawn during play.",
      mistakes: [
        [
          "Hidden bullets still collide.",
          "Also call Set Actor Enable Collision (false).",
        ],
      ],
      v: false,
    },
    godot: {
      name: "Reusing nodes",
      at: [["Script editor"]],
      panel: "Script editor",
      notes:
        "Godot uses reference counting for most objects, but reusing nodes still avoids instantiate costs.",
      steps: [
        [
          "Instantiate bullets once into an array.",
          "Script editor",
          {
            code: [
              "gdscript",
              "var pool: Array[Node2D] = []\nfunc _ready():\n\tfor i in 20:\n\t\tvar b = bullet_scene.instantiate()\n\t\tb.hide(); b.set_process(false)\n\t\tadd_child(b); pool.append(b)\n\nfunc fire():\n\tfor b in pool:\n\t\tif not b.visible:\n\t\t\tb.show(); b.set_process(true); return b",
            ],
          },
        ],
        ["Hide bullets instead of queue_free().", "Script editor"],
        [
          "Check Object count in Monitors.",
          "Bottom panel ▸ Debugger ▸ Monitors ▸ Object",
        ],
      ],
      check: "Object count stays flat while shooting.",
      mistakes: [["Hidden bullets still hit.", "Disable their collision too."]],
    },
    q: [
      "choice",
      "What does an object pool do?",
      [
        "Reuses objects instead of creating and destroying them",
        "Adds water to the level",
        "Groups sounds",
      ],
      0,
      "Reuse avoids allocation spikes.",
      1,
    ],
  },

  "optimization-performance-4": {
    task: "Document a regression",
    goal: "When performance gets worse, record the before/after numbers and the change that caused it.",
    why: "Written regressions stop the same slowdown coming back and help others fix it fast.",
    result: "A short report: scene, before, after, cause and fix.",
    visual: {
      name: "Project history",
      at: [["Create", "Your project", "Undo"]],
      panel: "Create toolbar",
      steps: [
        ["Note when the game started feeling slower.", "Your notes"],
        [
          "Undo recent changes one at a time and Play.",
          "Create toolbar ▸ Undo",
        ],
        ["Write down the change that caused it.", "Your notes"],
      ],
      check: "You know which change slowed the game.",
      mistakes: [["Undoing many at once.", "Undo one change per test."]],
    },
    unity: {
      name: "Profile Analyzer",
      at: [["Window", "Analysis", "Profile Analyzer"]],
      panel: "Profile Analyzer",
      docs: "https://docs.unity3d.com/Packages/com.unity.performance.profile-analyzer@1.2/manual/index.html",
      steps: [
        [
          "Save a profile before and after the change.",
          "Window ▸ Analysis ▸ Profiler ▸ Save",
        ],
        [
          "Compare them in Profile Analyzer.",
          "Window ▸ Analysis ▸ Profile Analyzer ▸ Compare",
        ],
        ["Write the report.", "Your notes"],
      ],
      check: "The report names the change and the cost.",
      mistakes: [
        ["Menu missing.", "Install Profile Analyzer from the Package Manager."],
      ],
      v: false,
    },
    unreal: {
      name: "Unreal Insights compare",
      at: [["Tools", "Run Unreal Insights"]],
      panel: "Unreal Insights",
      steps: [
        ["Capture a trace before and after.", "Tools ▸ Run Unreal Insights"],
        ["Compare frame times.", "Unreal Insights ▸ Timing Insights"],
        ["Write the report.", "Your notes"],
      ],
      check: "The report has before/after numbers.",
      mistakes: [["Different test paths.", "Repeat exactly the same actions."]],
      v: false,
    },
    godot: {
      name: "Profiler export",
      at: [
        ["Bottom panel", "Debugger", "Profiler"],
        ["Bottom panel", "Debugger", "Monitors"],
      ],
      panel: "Debugger panel",
      steps: [
        [
          "Record the Profiler before and after.",
          "Bottom panel ▸ Debugger ▸ Profiler",
        ],
        ["Note frame time for both.", "Profiler graph"],
        ["Write the report.", "Your notes"],
      ],
      check: "The report has before/after numbers.",
      mistakes: [["Guessing the cause.", "Test one change at a time."]],
    },
    q: [
      "choice",
      "What should a regression report include?",
      [
        "Before and after numbers and the change that caused it",
        "Only 'it feels slower'",
        "A screenshot of the title screen",
      ],
      0,
      "Numbers and a cause make it fixable.",
      3,
    ],
  },

  "building-a-game-dev-portfolio-1": {
    task: "Select your best projects",
    goal: "Pick 3 projects that show different skills and are playable.",
    why: "Reviewers look at a few projects briefly. Three strong, varied pieces beat ten unfinished ones.",
    result: "A list of 3 projects with the skill each one shows.",
    visual: {
      name: "Projects",
      at: [["Create", "Projects"]],
      panel: "Create",
      steps: [
        ["Open your projects list.", "Create ▸ Projects"],
        ["Pick three that work and differ.", "Your notes"],
        ["Play each once to confirm.", "Create toolbar ▸ Play"],
      ],
      check: "Three playable, different projects are chosen.",
      mistakes: [["Picking unfinished work.", "Only pick playable projects."]],
    },
    unity: {
      name: "Build",
      at: [["File", "Build Profiles"]],
      panel: "Build Profiles",
      steps: [
        ["List your projects and the skill each shows.", "Your notes"],
        ["Open each and build it.", "File ▸ Build Profiles ▸ Build"],
        ["Keep the three best.", "Your notes"],
      ],
      check: "Three playable builds.",
      mistakes: [["Builds fail.", "Fix or drop that project."]],
      v: false,
    },
    unreal: {
      name: "Package",
      at: [["Platforms", "Windows", "Package Project"]],
      panel: "Platforms menu",
      steps: [
        ["List projects and skills.", "Your notes"],
        ["Package each.", "Platforms ▸ Windows ▸ Package Project"],
        ["Keep the three best.", "Your notes"],
      ],
      check: "Three playable builds.",
      mistakes: [["Huge downloads.", "Prefer video plus a smaller build."]],
    },
    godot: {
      name: "Export",
      at: [["Project", "Export…"]],
      panel: "Export dialog",
      steps: [
        ["List projects and skills.", "Your notes"],
        ["Export each (Web is easy to share).", "Project ▸ Export… ▸ Web"],
        ["Keep the three best.", "Your notes"],
      ],
      check: "Three playable exports.",
      mistakes: [["Missing templates.", "Editor ▸ Manage Export Templates."]],
    },
    q: [
      "choice",
      "How many projects should a starter portfolio feature?",
      [
        "About three strong, varied ones",
        "Every project you've ever started",
        "One unfinished project",
      ],
      0,
      "Few, strong and varied.",
      2,
    ],
  },

  "building-a-game-dev-portfolio-2": {
    task: "Capture evidence",
    goal: "Record a 30–60 s gameplay clip and 3 screenshots for each project.",
    why: "Many reviewers won't download a build. A short clip proves the game works in seconds.",
    result: "A clip and three screenshots per project.",
    visual: {
      name: "Play",
      at: [["Create", "Your project", "Play"]],
      panel: "Create toolbar",
      steps: [
        ["Play the project.", "Create toolbar ▸ Play"],
        [
          "Record 30–60 s with your OS recorder (Win+Alt+R on Windows).",
          "Game Bar",
        ],
        ["Take 3 screenshots.", "Your OS screenshot tool"],
      ],
      check: "Clip and screenshots show real gameplay.",
      mistakes: [["Long intro.", "Start the clip in the action."]],
    },
    unity: {
      name: "Recorder",
      at: [["Window", "General", "Recorder", "Recorder Window"]],
      panel: "Recorder window",
      docs: "https://docs.unity3d.com/Packages/com.unity.recorder@5.1/manual/index.html",
      steps: [
        [
          "Install Recorder and open the window.",
          "Window ▸ General ▸ Recorder ▸ Recorder Window",
        ],
        [
          "Add a Movie recorder and an Image recorder.",
          "Recorder ▸ Add Recorder",
        ],
        ["Play and record.", "Recorder ▸ Start Recording"],
      ],
      check: "You have an MP4 and screenshots.",
      mistakes: [["Recorder missing.", "Install it from the Package Manager."]],
      v: false,
    },
    unreal: {
      name: "HighResShot",
      at: [["Viewport", "Console (`)", "HighResShot 1"]],
      panel: "Console",
      steps: [
        [
          "Play and record with your OS recorder.",
          "Level Editor toolbar ▸ Play",
        ],
        ["Take screenshots with HighResShot 1.", "Console (`) ▸ HighResShot 1"],
        [
          "Find them in Saved/Screenshots.",
          "Project folder ▸ Saved ▸ Screenshots",
        ],
      ],
      check: "Clip and screenshots captured.",
      mistakes: [
        [
          "Editor UI in shots.",
          "Press F11 for immersive mode or use Standalone Game.",
        ],
      ],
    },
    godot: {
      name: "Movie Maker",
      at: [
        ["Run bar", "Movie Maker mode"],
        ["Project", "Project Settings", "Editor", "Movie Writer"],
      ],
      panel: "Run bar and Project Settings",
      docs: G + "tutorials/animation/creating_movies.html",
      steps: [
        [
          "Set a Movie File path.",
          "Project ▸ Project Settings ▸ Editor ▸ Movie Writer",
        ],
        ["Turn on Movie Maker mode and run.", "Run bar ▸ Movie Maker mode"],
        [
          "Save screenshots from code or your OS tool.",
          "Your OS screenshot tool",
        ],
      ],
      check: "You have a clip and screenshots.",
      mistakes: [["AVI too large.", "Convert to MP4 after recording."]],
    },
    q: [
      "choice",
      "Why include a gameplay clip?",
      [
        "Reviewers can see the game work without downloading",
        "Clips replace builds entirely",
        "Stores require it",
      ],
      0,
      "A clip proves it works in seconds.",
      1,
    ],
  },

  "building-a-game-dev-portfolio-3": {
    task: "Write a case study",
    goal: "Write one page per project: goal, your role, one problem you solved and what you'd change.",
    why: "Case studies show how you think, not just what you made.",
    result: "A one-page case study for each project.",
    visual: {
      name: "Project notes",
      at: [["Create", "Your project", "Inspector", "Project name"]],
      panel: "Inspector",
      steps: [
        ["Open the project and recall its goal.", "Create ▸ Projects"],
        ["Write goal, role, problem, change.", "Your notes"],
        ["Add one screenshot.", "Your notes"],
      ],
      check: "Each case study fits on one page.",
      mistakes: [
        ["Feature list only.", "Explain one problem and how you solved it."],
      ],
    },
    unity: {
      name: "Code reference",
      at: [["Project", "Scripts"]],
      panel: "Project window",
      steps: [
        ["Pick one script that solved a real problem.", "Project ▸ Scripts"],
        ["Explain the problem and your solution.", "Your notes"],
        ["Include a short snippet.", "Your notes"],
      ],
      check: "The case study explains a real problem.",
      mistakes: [["Huge code dumps.", "Keep snippets under 15 lines."]],
    },
    unreal: {
      name: "Blueprint screenshot",
      at: [["Blueprint editor", "Event Graph"]],
      panel: "Blueprint editor",
      steps: [
        ["Pick a Blueprint that solved a problem.", "Content Browser"],
        ["Screenshot the key graph section.", "Blueprint editor ▸ Event Graph"],
        ["Explain it.", "Your notes"],
      ],
      check: "The case study explains one problem.",
      mistakes: [
        ["Unreadable graph image.", "Zoom so node titles are legible."],
      ],
    },
    godot: {
      name: "Script reference",
      at: [["FileSystem dock", "Scripts"]],
      panel: "FileSystem dock",
      steps: [
        ["Pick a script that solved a problem.", "FileSystem dock"],
        ["Explain the problem and solution.", "Your notes"],
        ["Include a short snippet.", "Your notes"],
      ],
      check: "The case study explains one problem.",
      mistakes: [["No reflection.", "Add what you would change."]],
    },
    q: [
      "choice",
      "What makes a case study useful?",
      [
        "One real problem and how you solved it",
        "A list of every feature",
        "Only screenshots",
      ],
      0,
      "It shows how you think.",
      2,
    ],
  },

  "building-a-game-dev-portfolio-4": {
    task: "Publish your portfolio",
    goal: "Publish a portfolio page with your 3 projects, clips, case studies and contact link.",
    why: "A single link is easy to share in applications and on social media.",
    result: "A live portfolio URL that loads fast and works on a phone.",
    visual: {
      name: "Export to Web",
      at: [["Create", "Your project", "Export to Web"]],
      panel: "Create toolbar",
      steps: [
        ["Export each project to Web.", "Create toolbar ▸ Export to Web"],
        ["Upload builds and clips to your portfolio host.", "Portfolio host"],
        ["Open the page on a phone.", "Phone browser"],
      ],
      check: "The page loads on a phone and links work.",
      mistakes: [["Broken links.", "Click every link after publishing."]],
    },
    unity: {
      name: "Web build",
      at: [["File", "Build Profiles", "Web", "Build"]],
      panel: "Build Profiles",
      steps: [
        ["Build each project for Web.", "File ▸ Build Profiles ▸ Web ▸ Build"],
        ["Upload builds, clips and case studies.", "Portfolio host"],
        ["Test on a phone.", "Phone browser"],
      ],
      check: "The portfolio page works.",
      mistakes: [
        [
          "Web build won't load.",
          "Check the host serves .br/.gz correctly or enable Decompression Fallback.",
        ],
      ],
      v: false,
    },
    unreal: {
      name: "Video + download",
      at: [["Platforms", "Windows", "Package Project"]],
      panel: "Platforms menu",
      notes:
        "Unreal 5 has no web export; share videos and downloadable builds.",
      steps: [
        ["Package each project.", "Platforms ▸ Windows ▸ Package Project"],
        ["Upload clips and downloads.", "Portfolio host"],
        ["Test on a phone.", "Phone browser"],
      ],
      check: "The portfolio page works.",
      mistakes: [["Only downloads.", "Lead with videos."]],
    },
    godot: {
      name: "Web export",
      at: [["Project", "Export…", "Web"]],
      panel: "Export dialog",
      steps: [
        ["Export each project for Web.", "Project ▸ Export… ▸ Web"],
        ["Upload builds, clips and case studies.", "Portfolio host"],
        ["Test on a phone.", "Phone browser"],
      ],
      check: "The portfolio page works.",
      mistakes: [
        [
          "Blank web build.",
          "Turn off Thread Support or enable cross-origin isolation.",
        ],
      ],
    },
    q: [
      "choice",
      "What's the final check before sharing your portfolio?",
      [
        "Open it on a phone and click every link",
        "Make it longer",
        "Remove contact details",
      ],
      0,
      "Many reviewers open links on phones.",
      3,
    ],
  },
};
