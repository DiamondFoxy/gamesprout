// Tutorials: the second half of Multiplayer Basics.
// Every Unity and Godot script here was run with two or more copies of a test
// game on one computer before it was added: Unity 6.3 (Netcode for GameObjects
// 2.7.0) and Godot 4.8. The Unreal steps follow Epic's 5.4 documentation and
// were not run.
import { G, noVisual, UE } from "./tutorials-c.mjs";

const NGO =
  "https://docs.unity3d.com/Packages/com.unity.netcode.gameobjects@2.7/manual/";
const manager = ["Inspector", "Add Component", "Netcode", "Network Manager"];
const unityTwo = [
  "Start a second copy of the game with Build And Run. Then press Play in the editor. Press H in one window and J in the other.",
  "File ▸ Build And Run",
];
const godotTwo = "Debug ▸ Customize Run Instances… ▸ Enable Multiple Instances";
const unrealTwo = "Play ▸ ⋮ ▸ Net Mode ▸ Play Standalone";

export default {
  "multiplayer-basics-5": {
    task: "Host and join",
    goal: "Start a game in one window and join it from a second window, with one player object for each.",
    why: "Every online game starts here. One copy of the game hosts, and the others connect to its address.",
    result: "Two windows that both show two players.",
    visual: noVisual(
      "network play",
      "make a level with two start places that are far enough apart. Write down who would start at each one.",
    ),
    unity: {
      name: "Network Manager",
      at: [manager],
      panel: "Inspector and Code editor",
      docs: NGO + "tutorials/get-started-with-ngo.html",
      steps: [
        [
          "Install Netcode for GameObjects.",
          "Window ▸ Package Manager ▸ Unity Registry ▸ Netcode for GameObjects",
        ],
        [
          "Add an empty object named NetworkManager. Give it a Network Manager and choose Unity Transport under Select transport.",
          "Inspector ▸ Add Component ▸ Netcode ▸ Network Manager",
        ],
        [
          "Add a Capsule named Player with a Network Object. Drag it into the Project window to make a prefab, then delete it from the scene.",
          "Inspector ▸ Add Component ▸ Netcode ▸ Network Object",
        ],
        [
          "Drag the Player prefab into Default Player Prefab.",
          "Inspector ▸ Network Manager ▸ Default Player Prefab",
        ],
        [
          "Create a script named ConnectMenu and add it to the NetworkManager object.",
          "Code editor",
          {
            code: [
              "csharp",
              'using Unity.Netcode;\nusing UnityEngine;\nusing UnityEngine.InputSystem;\n\npublic class ConnectMenu : MonoBehaviour\n{\n    NetworkManager network;\n\n    void Start() => network = GetComponent<NetworkManager>();\n\n    void Update()\n    {\n        if (network.IsListening) return;\n        if (Keyboard.current.hKey.wasPressedThisFrame) network.StartHost();\n        else if (Keyboard.current.jKey.wasPressedThisFrame) network.StartClient();\n    }\n\n    void OnGUI()\n    {\n        var text = "H = host, J = join";\n        if (network.IsHost) text = "Hosting";\n        else if (network.IsConnectedClient) text = "Connected";\n        else if (network.IsListening) text = "Joining";\n        GUI.Label(new Rect(10, 10, 300, 30), text);\n    }\n}',
            ],
          },
        ],
        unityTwo,
      ],
      check:
        "One window says “Hosting” and the other “Connected”. Both players start in the same place, so you see one capsule. The Hierarchy lists two. The next lesson moves them apart.",
      mistakes: [
        [
          "The second window stays on “Joining”.",
          "Press H in the other window first. Both copies must be built from the same project.",
        ],
        [
          "The Hierarchy shows no players.",
          "Default Player Prefab is empty, or the prefab has no Network Object.",
        ],
      ],
    },
    unreal: {
      name: "Open Level (by Name)",
      at: [["Event Graph", "Right-click", "Open Level (by Name)"]],
      panel: "Level Blueprint",
      docs: UE("BlueprintAPI/Game/OpenLevel_byName"),
      steps: [
        [
          "Start from the Third Person template and add a second Player Start.",
          "Place Actors ▸ search “Player Start”",
        ],
        ["Make an empty level named Menu.", "File ▸ New Level ▸ Empty Level"],
        [
          "In its Level Blueprint, press H to host and J to join.",
          "Toolbar ▸ Blueprints ▸ Open Level Blueprint",
          {
            code: [
              "blueprint",
              "Keyboard Event H\n  → Open Level (by Name) (Level Name = ThirdPersonMap, Options = listen)\nKeyboard Event J\n  → Open Level (by Name) (Level Name = 127.0.0.1)",
            ],
          },
        ],
        [
          "Set Number of Players to 2 and play. Press H in one window, then J in the other.",
          unrealTwo,
        ],
      ],
      check: "Both windows show two characters.",
      mistakes: [
        [
          "The second player gets their own empty game.",
          "The host must open the level with the option “listen”.",
        ],
      ],
      v: false,
    },
    godot: {
      name: "MultiplayerSpawner",
      at: [["Scene dock", "+", "MultiplayerSpawner"]],
      panel: "Scene dock and Script editor",
      docs: G + "tutorials/networking/high_level_multiplayer.html",
      steps: [
        [
          "Make a scene player.tscn with one Sprite2D named Player and the picture icon.svg. Attach this script.",
          "Scene ▸ New Scene",
          {
            code: [
              "gdscript",
              "extends Sprite2D\n\nfunc _ready():\n\tposition = Vector2(200 + 180 * get_index(), 300)",
            ],
          },
        ],
        [
          "Make a scene main.tscn: a Node named Main with a Node2D named Players, a MultiplayerSpawner, a VBoxContainer named Menu with the Buttons Host and Join, and a Label named Status.",
          "Scene dock ▸ +",
        ],
        [
          "Set Spawn Path of the MultiplayerSpawner to Players. Add player.tscn to Auto Spawn List.",
          "Inspector ▸ MultiplayerSpawner ▸ Auto Spawn List",
        ],
        [
          "Attach this script to Main.",
          "Script editor",
          {
            code: [
              "gdscript",
              'extends Node\n\nconst PORT := 7000\nconst PLAYER := preload("res://player.tscn")\n\nfunc _ready():\n\t$Menu/Host.pressed.connect(host)\n\t$Menu/Join.pressed.connect(join)\n\tmultiplayer.peer_connected.connect(add_player)\n\tmultiplayer.peer_disconnected.connect(remove_player)\n\tmultiplayer.connected_to_server.connect(func(): $Status.text = "Connected")\n\nfunc host():\n\tvar peer := ENetMultiplayerPeer.new()\n\tif peer.create_server(PORT, 3) != OK:\n\t\t$Status.text = "Port 7000 is already in use"\n\t\treturn\n\tmultiplayer.multiplayer_peer = peer\n\t$Status.text = "Hosting"\n\t$Menu.hide()\n\tadd_player(1)\n\nfunc join():\n\tvar peer := ENetMultiplayerPeer.new()\n\tpeer.create_client("127.0.0.1", PORT)\n\tmultiplayer.multiplayer_peer = peer\n\t$Status.text = "Joining"\n\t$Menu.hide()\n\nfunc add_player(id: int):\n\tif not multiplayer.is_server(): return\n\tvar player := PLAYER.instantiate()\n\tplayer.name = str(id)\n\t$Players.add_child(player)\n\nfunc remove_player(id: int):\n\tif multiplayer.is_server() and $Players.has_node(str(id)):\n\t\t$Players.get_node(str(id)).queue_free()',
            ],
          },
        ],
        [
          "Turn on two instances and run. Press Host in one window and Join in the other.",
          godotTwo,
        ],
      ],
      check: "Both windows show two players next to each other.",
      mistakes: [
        [
          "“Port 7000 is already in use” appears.",
          "You pressed Host in both windows. Press Join in the second one.",
        ],
        [
          "The second window says “Connected” but shows no players.",
          "Add player.tscn to Auto Spawn List and set Spawn Path to Players.",
        ],
      ],
    },
    q: [
      "choice",
      "The second window joins 127.0.0.1. What does that address mean?",
      [
        "This same computer",
        "The fastest server nearby",
        "Every computer in the world",
      ],
      0,
      "127.0.0.1 always means “this computer”. To join another computer, you use its address instead.",
      3,
    ],
  },

  "multiplayer-basics-6": {
    task: "Smooth out movement",
    goal: "Send a player’s position a few times a second and make it look smooth in the other window.",
    why: "Sending a position for every frame wastes data, and sending it less often makes players jump. So games send a few positions and fill in the way between them. This is called interpolation.",
    result: "A player that glides in the other window instead of jumping.",
    visual: noVisual(
      "network play",
      "move a platform in five separate jumps, then slowly in one go. Compare how the two look.",
    ),
    unity: {
      name: "Network Transform",
      at: [["Inspector", "Add Component", "Netcode", "Network Transform"]],
      panel: "Inspector and Code editor",
      docs: NGO + "components/helper/networktransform.html",
      steps: [
        [
          "Open the Player prefab and add a Network Transform.",
          "Inspector ▸ Add Component ▸ Netcode ▸ Network Transform",
        ],
        [
          "Set Authority Mode to Owner, so each player moves their own capsule. Check that Interpolate is on.",
          "Inspector ▸ Network Transform ▸ Authority Mode",
        ],
        [
          "Create a script named PlayerMove and add it to the prefab.",
          "Code editor",
          {
            code: [
              "csharp",
              "using Unity.Netcode;\nusing UnityEngine;\nusing UnityEngine.InputSystem;\n\npublic class PlayerMove : NetworkBehaviour\n{\n    [SerializeField] float speed = 5;\n\n    public override void OnNetworkSpawn()\n    {\n        if (IsOwner) transform.position = new Vector3(OwnerClientId * 2, 1, 0);\n    }\n\n    void Update()\n    {\n        if (!IsOwner) return;\n        var keys = Keyboard.current;\n        var way = Vector3.zero;\n        if (keys.aKey.isPressed) way.x -= 1;\n        if (keys.dKey.isPressed) way.x += 1;\n        if (keys.sKey.isPressed) way.z -= 1;\n        if (keys.wKey.isPressed) way.z += 1;\n        transform.position += way * speed * Time.deltaTime;\n    }\n}",
            ],
          },
        ],
        [...unityTwo],
        [
          "Move with W, A, S and D in one window and watch the other. Then turn off Interpolate and compare.",
          "Inspector ▸ Network Transform ▸ Interpolate",
        ],
      ],
      check:
        "The capsule glides in the other window. Without Interpolate it moves in small jumps.",
      mistakes: [
        [
          "The player who joined cannot move.",
          "Set Authority Mode to Owner. With Server, only the host may move objects.",
        ],
        [
          "One key moves both players.",
          "Keep the line “if (!IsOwner) return;”.",
        ],
      ],
    },
    unreal: {
      name: "Replicate Movement",
      at: [["Details panel", "Replication", "Replicate Movement"]],
      panel: "Class Defaults and Editor Preferences",
      docs: UE(
        "understanding-networked-movement-in-the-character-movement-component-for-unreal-engine",
      ),
      steps: [
        [
          "Use a Character. Its Character Movement component already sends and smooths movement.",
          "Content Browser ▸ BP_ThirdPersonCharacter",
        ],
        [
          "Check that Replicates and Replicate Movement are on.",
          "Class Defaults ▸ Details panel ▸ Replication",
        ],
        [
          "Turn on Network Emulation with the Average profile.",
          "Edit ▸ Editor Preferences ▸ Level Editor ▸ Play ▸ Multiplayer Options",
        ],
        [
          "Play with 2 players and walk in one window. Then try the Bad profile and compare.",
          "Play ▸ ⋮ ▸ Net Mode ▸ Play As Listen Server",
        ],
      ],
      check: "The other character walks smoothly with the Average profile.",
      mistakes: [
        [
          "Your character snaps back.",
          "Move it with Add Movement Input. The server corrects a position that you set yourself on the client.",
        ],
      ],
      v: false,
    },
    godot: {
      name: "MultiplayerSynchronizer",
      at: [["Scene dock", "+", "MultiplayerSynchronizer"]],
      panel: "Script editor and Replication panel",
      docs: G + "classes/class_multiplayersynchronizer.html",
      steps: [
        [
          "Replace the script of player.tscn with this one.",
          "Script editor",
          {
            code: [
              "gdscript",
              'extends Sprite2D\n\n@export var speed := 300.0\n@export var sent_position := Vector2.ZERO\n\nfunc _enter_tree():\n\tset_multiplayer_authority(name.to_int())\n\nfunc _ready():\n\tposition = Vector2(200 + 180 * get_index(), 300)\n\tsent_position = position\n\nfunc _process(delta):\n\tif is_multiplayer_authority():\n\t\tposition += Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * speed * delta\n\t\tsent_position = position\n\telse:\n\t\tposition = position.lerp(sent_position, 1 - exp(-15 * delta))',
            ],
          },
        ],
        [
          "Add a MultiplayerSynchronizer to Player. Set Replication Interval to 0.1, so it sends ten times a second.",
          "Inspector ▸ MultiplayerSynchronizer ▸ Replication Interval",
        ],
        [
          "Add the property sent_position. Leave Spawn on and Replicate on Always.",
          "Bottom panel ▸ Replication ▸ Add property to sync…",
        ],
        [
          "Run two instances. Move with the arrow keys in one window and watch the other.",
          godotTwo,
        ],
        [
          "Change the last line to “position = sent_position” and compare. Then change it back.",
          "Script editor",
        ],
      ],
      check:
        "The player glides in the other window. With the changed line it jumps ten times a second.",
      mistakes: [
        [
          "One key moves both players.",
          "The player’s name must be the number of its owner. network.gd sets it before add_child.",
        ],
        [
          "The other player never moves.",
          "Add sent_position, not position, in the Replication panel.",
        ],
      ],
    },
    q: [
      "choice",
      "A game sends positions ten times a second. What fills the frames in between?",
      [
        "Interpolation: moving smoothly towards the newest position",
        "A faster internet connection",
        "A second server",
      ],
      0,
      "The game draws about 60 frames a second but gets ten positions. Interpolation draws the way between them.",
      3,
    ],
  },

  "multiplayer-basics-7": {
    task: "Make a lobby",
    goal: "Show who has joined and start the match when everyone is ready.",
    why: "Players connect at different times. A lobby lets them wait for each other, so nobody misses the start.",
    result:
      "A waiting room that starts the match by itself when all players are ready.",
    visual: noVisual(
      "network play",
      "draw a waiting room on paper: a list of players, who is ready, and one button.",
    ),
    unity: {
      name: "NetworkSceneManager",
      at: [["Code editor", "NetworkManager.SceneManager.LoadScene"]],
      panel: "Code editor and Build Profiles",
      docs: NGO + "basics/scenemanagement/using-networkscenemanager.html",
      steps: [
        [
          "Save your scene as Lobby. Save a second copy as Game and delete the NetworkManager object from the copy.",
          "File ▸ Save As…",
        ],
        [
          "Add both scenes to the list, with Lobby first.",
          "File ▸ Build Profiles ▸ Scene List ▸ Add Open Scenes",
        ],
        [
          "In the Lobby scene, add an empty object named Lobby with a Network Object.",
          "Inspector ▸ Add Component ▸ Netcode ▸ Network Object",
        ],
        [
          "Create a script named Lobby and add it to that object.",
          "Code editor",
          {
            code: [
              "csharp",
              'using System.Collections.Generic;\nusing Unity.Netcode;\nusing UnityEngine;\nusing UnityEngine.InputSystem;\nusing UnityEngine.SceneManagement;\n\npublic class Lobby : NetworkBehaviour\n{\n    readonly HashSet<ulong> ready = new();\n    readonly NetworkVariable<int> readyCount = new();\n    readonly NetworkVariable<int> playerCount = new();\n    bool isReady;\n\n    void Update()\n    {\n        if (!IsSpawned) return;\n        if (Keyboard.current.rKey.wasPressedThisFrame)\n        {\n            isReady = !isReady;\n            ReadyRpc(isReady);\n        }\n        if (!IsServer) return;\n        ready.IntersectWith(NetworkManager.ConnectedClientsIds);\n        readyCount.Value = ready.Count;\n        playerCount.Value = NetworkManager.ConnectedClientsIds.Count;\n        if (playerCount.Value < 2 || readyCount.Value < playerCount.Value) return;\n        enabled = false;\n        NetworkManager.SceneManager.LoadScene("Game", LoadSceneMode.Single);\n    }\n\n    [Rpc(SendTo.Server)]\n    void ReadyRpc(bool on, RpcParams info = default)\n    {\n        if (on) ready.Add(info.Receive.SenderClientId);\n        else ready.Remove(info.Receive.SenderClientId);\n    }\n\n    void OnGUI()\n    {\n        if (!IsSpawned) return;\n        var text = $"{readyCount.Value} of {playerCount.Value} ready. R = ready";\n        GUI.Label(new Rect(10, 40, 300, 30), text);\n    }\n}',
            ],
          },
        ],
        [...unityTwo],
        ["Press R in both windows.", "Game view"],
      ],
      check:
        "Both windows count the ready players. When both are ready, both windows load the Game scene.",
      mistakes: [
        [
          "The Game scene does not load.",
          "Add it to the Scene List in Build Profiles.",
        ],
        [
          "The lobby text never appears.",
          "The Lobby object needs a Network Object.",
        ],
      ],
    },
    unreal: {
      name: "Player State",
      at: [
        ["Content Browser", "Right-click", "Blueprint Class", "Player State"],
      ],
      panel: "Blueprint editor",
      docs: UE("game-mode-and-game-state-in-unreal-engine"),
      steps: [
        [
          "Make a Player State Blueprint with a Boolean named IsReady. Set its Replication to Replicated.",
          "Content Browser ▸ Right-click ▸ Blueprint Class ▸ Player State",
        ],
        [
          "Add a custom event Server_SetReady that sets IsReady. Set it to Run on Server and Reliable.",
          "Details panel ▸ Graph ▸ Replicates ▸ Run on Server",
        ],
        [
          "Make a Game Mode for the lobby level and choose your Player State in it. Check once a second if everyone is ready.",
          "Class Defaults ▸ Player State Class",
          {
            code: [
              "blueprint",
              "Event BeginPlay → Set Timer by Event (1.0, Looping ✓)\nTimer event\n  → Get Game State → Player Array → at least 2, and every IsReady is true?\n  → Branch\n      True → Execute Console Command (servertravel ThirdPersonMap)",
            ],
          },
        ],
        [
          "In the Player Controller, call Server_SetReady when the player presses R.",
          "Event Graph ▸ Right-click ▸ Keyboard Events ▸ R",
        ],
        [
          "Play with 2 players and press R in both windows.",
          "Play ▸ ⋮ ▸ Net Mode ▸ Play As Listen Server",
        ],
      ],
      check: "The match level opens in both windows when both are ready.",
      mistakes: [
        [
          "Only the host changes level.",
          "Use servertravel. Open Level moves only one player.",
        ],
      ],
      v: false,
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
          "Add a VBoxContainer named Lobby to Main. Put a Label named List and a CheckButton named Ready in it. Hide the Lobby.",
          "Scene dock ▸ +",
        ],
        [
          "Replace the script of Main with this one.",
          "Script editor",
          {
            code: [
              "gdscript",
              'extends Node\n\nconst PORT := 7000\nconst PLAYER := preload("res://player.tscn")\nvar lobby := {}\n\nfunc _ready():\n\t$Menu/Host.pressed.connect(host)\n\t$Menu/Join.pressed.connect(join)\n\t$Lobby/Ready.toggled.connect(func(on): set_ready.rpc_id(1, on))\n\tmultiplayer.peer_connected.connect(enter)\n\tmultiplayer.peer_disconnected.connect(leave)\n\nfunc host():\n\tvar peer := ENetMultiplayerPeer.new()\n\tif peer.create_server(PORT, 3) != OK:\n\t\t$Status.text = "Port 7000 is already in use"\n\t\treturn\n\tmultiplayer.multiplayer_peer = peer\n\topen_lobby()\n\tenter(1)\n\nfunc join():\n\tvar peer := ENetMultiplayerPeer.new()\n\tpeer.create_client("127.0.0.1", PORT)\n\tmultiplayer.multiplayer_peer = peer\n\topen_lobby()\n\nfunc open_lobby():\n\t$Status.text = ""\n\t$Menu.hide()\n\t$Lobby.show()\n\nfunc enter(id: int):\n\tif not multiplayer.is_server(): return\n\tlobby[id] = false\n\tshow_lobby.rpc(lobby)\n\nfunc leave(id: int):\n\tif not multiplayer.is_server(): return\n\tlobby.erase(id)\n\tif $Players.has_node(str(id)): $Players.get_node(str(id)).queue_free()\n\tshow_lobby.rpc(lobby)\n\n@rpc("any_peer", "call_local", "reliable")\nfunc set_ready(on: bool):\n\tif not multiplayer.is_server(): return\n\tlobby[multiplayer.get_remote_sender_id()] = on\n\tshow_lobby.rpc(lobby)\n\tif lobby.size() >= 2 and not lobby.values().has(false):\n\t\tmultiplayer.multiplayer_peer.refuse_new_connections = true\n\t\tstart_game.rpc()\n\t\tfor id in lobby: add_player(id)\n\n@rpc("authority", "call_local", "reliable")\nfunc show_lobby(players: Dictionary):\n\t$Lobby/List.text = ""\n\tfor id in players:\n\t\t$Lobby/List.text += "Player %d: %s\\n" % [id, "ready" if players[id] else "waiting"]\n\n@rpc("authority", "call_local", "reliable")\nfunc start_game():\n\t$Lobby.hide()\n\nfunc add_player(id: int):\n\tvar player := PLAYER.instantiate()\n\tplayer.name = str(id)\n\t$Players.add_child(player)',
            ],
          },
        ],
        ["Run two instances. Host in one and join in the other.", godotTwo],
        ["Turn on Ready in both windows.", "Game window"],
      ],
      check:
        "Both windows show the same list. When both are ready, the lobby closes and both players appear.",
      mistakes: [
        [
          "“Node not found: Lobby/List” appears.",
          "The names in the scene must match the script: Lobby, List and Ready.",
        ],
        [
          "A friend cannot join after the start.",
          "That is on purpose: refuse_new_connections closes the door when the match starts.",
        ],
      ],
    },
    q: [
      "choice",
      "Who decides that the match starts?",
      [
        "The host, after every player says they are ready",
        "The first player who presses Ready",
        "Each player for themselves",
      ],
      0,
      "One place must decide. If every player started alone, some would play while others still wait.",
      3,
    ],
  },

  "multiplayer-basics-8": {
    task: "Survive a lost connection",
    goal: "Show a message and go back to the menu when a player leaves, the host closes the game, or nobody answers.",
    why: "Connections break all the time. Without a message, the game just freezes and the player does not know why.",
    result:
      "A clear message, a clean menu, and the choice to host or join again.",
    visual: noVisual(
      "network play",
      "write three short messages for: you left, the host left, and no host was found.",
    ),
    unity: {
      name: "OnClientStopped",
      at: [["Code editor", "NetworkManager.OnClientStopped"]],
      panel: "Code editor and Inspector",
      docs: NGO + "components/core/networkmanager.html",
      steps: [
        [
          "Create a script named LostConnection and add it to the NetworkManager object, below Network Manager.",
          "Code editor",
          {
            code: [
              "csharp",
              'using Unity.Netcode;\nusing UnityEngine;\nusing UnityEngine.InputSystem;\nusing UnityEngine.SceneManagement;\n\npublic class LostConnection : MonoBehaviour\n{\n    NetworkManager network;\n    string message = "";\n\n    void Start()\n    {\n        network = GetComponent<NetworkManager>();\n        // The first scene has a second copy when we come back to it.\n        if (NetworkManager.Singleton != network) Destroy(gameObject);\n        else network.OnClientStopped += Stopped;\n    }\n\n    void Update()\n    {\n        if (network.IsListening && Keyboard.current.lKey.wasPressedThisFrame)\n            network.Shutdown();\n    }\n\n    void Stopped(bool wasHost)\n    {\n        message = wasHost ? "You closed the game" : "The connection ended";\n        SceneManager.LoadScene(0);\n    }\n\n    void OnGUI()\n    {\n        var text = network.IsListening ? "L = leave" : message;\n        GUI.Label(new Rect(10, 70, 300, 30), text);\n    }\n}',
            ],
          },
        ],
        [
          "Set Max Connect Attempts to 5. A game without a host then gives up after about 5 seconds instead of a minute.",
          "Inspector ▸ Unity Transport ▸ Max Connect Attempts",
        ],
        [...unityTwo],
        ["Press L in the host window. Then host and join again.", "Game view"],
        [
          "Close both games. Start one and press J, with no host running.",
          "Game view",
        ],
      ],
      check:
        "Each time you are back in the first scene with a message, and H and J work again.",
      mistakes: [
        [
          "After coming back, players do not appear.",
          "There are two Network Managers. Keep the lines in Awake that remove the second one.",
        ],
        [
          "When the host crashes, the other player waits.",
          "That is normal. The game cannot know at once, so it waits for Disconnect Timeout: 30 seconds unless you change it.",
        ],
      ],
    },
    unreal: {
      name: "Event NetworkError",
      at: [
        ["Game Instance", "Event Graph", "Right-click", "Event NetworkError"],
      ],
      panel: "Game Instance Blueprint",
      docs: UE("API/Runtime/Engine/Engine/UGameInstance"),
      steps: [
        [
          "Make a Game Instance Blueprint with a Text named Message, and choose it in the project settings.",
          "Edit ▸ Project Settings ▸ Maps & Modes ▸ Game Instance Class",
        ],
        [
          "Store a message when the network fails, then open the menu.",
          "Event Graph",
          {
            code: [
              "blueprint",
              "Event NetworkError\n  → Set Message (“The connection ended”)\n  → Open Level (by Name) (Menu)",
            ],
          },
        ],
        [
          "In the Menu level, show the message.",
          "Level Blueprint",
          {
            code: [
              "blueprint",
              "Event BeginPlay → Get Game Instance → Cast to BP_GameInstance\n  → Print String (Message)",
            ],
          },
        ],
        [
          "In the Game Mode, print a line in Event OnLogout, so the host sees who left.",
          "Event Graph ▸ Right-click ▸ Event OnLogout",
        ],
        ["Play with 2 players and close the host window.", unrealTwo],
      ],
      check: "The other window goes back to the menu and shows the message.",
      mistakes: [
        [
          "The message is empty.",
          "Keep it in the Game Instance. Everything in a level is gone when a new level opens.",
        ],
      ],
      v: false,
    },
    godot: {
      name: "server_disconnected",
      at: [["Script editor"]],
      panel: "Script editor",
      docs: G + "classes/class_multiplayerapi.html",
      steps: [
        [
          "Open the main.tscn from “Connect two players”, with network.gd. Add a Button named Leave and a Node named Connection to Main.",
          "Scene dock ▸ +",
        ],
        [
          "Attach this script to Connection.",
          "Script editor",
          {
            code: [
              "gdscript",
              'extends Node\n\nfunc _ready():\n\t$"../Leave".pressed.connect(func(): stop("You left the game"))\n\tmultiplayer.connection_failed.connect(stop.bind("No host found"))\n\tmultiplayer.server_disconnected.connect(stop.bind("The host left the game"))\n\nfunc stop(message: String):\n\tmultiplayer.multiplayer_peer.close()\n\tmultiplayer.multiplayer_peer = OfflineMultiplayerPeer.new()\n\tfor player in $"../Players".get_children(): player.queue_free()\n\t$"../Status".text = message\n\t$"../Menu".show()',
            ],
          },
        ],
        [
          "Run two instances, host and join. Press Leave in the host window.",
          godotTwo,
        ],
        [
          "Host and join again. Now press Leave in the other window.",
          "Game window",
        ],
        [
          "Close both. Run one instance and press Join, with no host.",
          "Run bar ▸ Run Project (F5)",
        ],
      ],
      check:
        "Each time you see a message and the menu, and you can host or join again.",
      mistakes: [
        [
          "“No host found” takes half a minute.",
          "That is how long Godot keeps trying. Start your own Timer and call stop() if you want to give up sooner.",
        ],
        [
          "When the host crashes, the other player waits a few seconds.",
          "That is normal. A crashed game cannot say goodbye, so the other side has to notice the silence.",
        ],
      ],
    },
    q: [
      "choice",
      "Why does the game notice a crashed host later than a host who presses Leave?",
      [
        "A crashed game cannot send a goodbye, so the others wait for an answer",
        "Crashed games use a slower port",
        "The game first saves the match",
      ],
      0,
      "Leaving sends a message at once. After a crash there is only silence, and the game waits a while before it gives up.",
      3,
    ],
  },
};
