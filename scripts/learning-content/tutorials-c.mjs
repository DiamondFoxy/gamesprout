// Tutorials: Multiplayer, Mobile, UI/UX, Optimization.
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
};
