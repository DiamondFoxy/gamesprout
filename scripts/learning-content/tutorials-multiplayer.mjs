// Tutorials: Multiplayer in Godot. Shorthand is documented in common.mjs, and `second` is
// the other task of a lesson. Every step was done in Godot 4.8 on 28 December 2026 and
// filmed (scripts/videos/godot). The videos show the same steps in the same order.
import * as c from "./multiplayer.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const HIGH = "tutorials/networking/high_level_multiplayer.html";
const API = "classes/class_multiplayerapi.html";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const PROJECT = "Run bar ▸ Run Project (F5)";
const MAIN = "Script ▸ main.gd";
const PLAYER = "Script ▸ player.gd";
const PANEL = "Bottom panel ▸ Replication";
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "Two windows: Debug ▸ Customize Run Instances ▸ Enable Multiple Instances, with the number 2. Every project needs this once",
  "You can write a short script with functions and signals, for example from GDScript for Beginners",
];
/** The lines of a finished script, from one text to another one. */
const code = (task, file, first, last = first) => {
  const rows = c.projects[task].end[file].split("\n");
  const a = rows.findIndex((row) => row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last));
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${file}: ${first} … ${last}`);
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

const tasks = [
  task(
    [
      "Run the game in two windows",
      "Start the same game two times, and see that both know nothing of each other.",
      "You cannot test a game for two alone in one window. Two windows on one computer are the fastest way, and you need them in every lesson.",
      "Two windows that show two different numbers.",
    ],
    godot(
      "Customize Run Instances",
      ["Debug", "Customize Run Instances..."],
      "tutorials/scripting/debug/overview_of_debugging_tools.html",
      [
        [
          "Open the menu Debug, and choose Customize Run Instances.",
          "Debug ▸ Customize Run Instances",
        ],
        [
          "Switch on Enable Multiple Instances, set the number to 2, and click OK.",
          "Debug ▸ Customize Run Instances",
        ],
        [
          "Press F6, and move the beetle with the arrow keys.",
          RUN,
          { see: "Only one window moves its beetle." },
        ],
        [
          "Let each window show the number of its program.",
          MAIN + " ▸ _ready",
          code("1-s1", "main.gd", "func _ready", "$Text"),
        ],
        ["Press F6 again.", RUN, { see: "Two different numbers." }],
      ],
      "Close one window. The other one goes on, because it is a program of its own.",
      [
        [
          "Only one window opens.",
          "The number is still 1, or the box is not ticked. Godot keeps both for each project.",
        ],
        [
          "You see one window, but the Debugger shows two.",
          "They lie exactly on top of each other. Move the first one away.",
        ],
      ],
      "In your own projects, you can give each window other words to start with, such as host. Write them under Launch Arguments, and read them with OS.get_cmdline_user_args().",
    ),
    quiz(
      "You move the beetle in the first window. What happens in the second one?",
      "Nothing, because nobody told it",
      [
        "The same, because it is the same game",
        "It closes, because only one may run",
      ],
      "Two programs share nothing by themselves. Everything has to be sent.",
      1,
    ),
  ),
  task(
    [
      "Host and join",
      "Open a server in one window, and connect the other one to it.",
      "Every online game begins like this: one side listens, and the other side calls it.",
      "Both windows show their own number, and the number of the other one.",
    ],
    godot(
      "ENetMultiplayerPeer",
      ["Script", "main.gd", "ENetMultiplayerPeer"],
      "classes/class_enetmultiplayerpeer.html",
      [
        [
          "Choose a port, and connect the buttons and the signal peer_connected.",
          MAIN,
          code("1-s2", "main.gd", "const PORT", "peer_connected.connect"),
        ],
        [
          "Write host. It only listens on 127.0.0.1, which is this computer.",
          MAIN + " ▸ host",
          code("1-s2", "main.gd", "func host", "start(peer)"),
        ],
        [
          "Write join, with the same address and the same port.",
          MAIN + " ▸ join",
          {
            code: [
              "gdscript",
              c.connected
                .slice(
                  c.connected.indexOf("func join"),
                  c.connected.indexOf("\n\nfunc start"),
                )
                .trimEnd(),
            ],
          },
        ],
        [
          "Give the connection to Godot, and show the own number and the one of the other side.",
          MAIN + " ▸ start",
          code("1-s2", "main.gd", "func start", "Connected to"),
        ],
        [
          "Press F6. Click Host in the first window, and Join in the second one.",
          RUN,
          { see: "The host is 1, and the guest has a long number." },
        ],
      ],
      "Click Join first, and Host a few seconds later. The guest keeps trying for a while, so it often works, too.",
      [
        [
          "The guest never arrives.",
          "Write 127.0.0.1, and not localhost. On Windows, localhost can mean another kind of address, and nobody listens there.",
        ],
        [
          "Red text: Couldn't create an ENet host.",
          "The port is in use, mostly by a window that is still open. Stop all of them.",
        ],
      ],
      "To play with another computer in the same house, remove the line with set_bind_ip, and let the guest call the address of the host, such as 192.168.1.20. Windows then asks whether Godot may use the network. Over the internet, you also need a relay or an open port. The course Multiplayer Basics tells more.",
    ),
    quiz(
      "Which number does the server always have?",
      "1",
      ["0", "A long number that changes"],
      "Guests get a long random number. So rpc_id(1) always reaches the server.",
    ),
  ),
  task(
    [
      "Spawn a player for everybody",
      "Let the server add a beetle for each guest, in all windows.",
      "If every window made its own players, one would soon have three and another one two. So only one side decides.",
      "A yellow and a blue beetle, at the same places in both windows.",
    ],
    godot(
      "MultiplayerSpawner",
      ["Scene dock", "Add Child Node", "MultiplayerSpawner"],
      "classes/class_multiplayerspawner.html",
      [
        [
          "Add a MultiplayerSpawner to Main, and name it Spawner.",
          "Scene dock ▸ Add Child Node",
        ],
        ["Set its Spawn Path to Players.", "Inspector ▸ Spawn Path"],
        [
          "Load the scene of a player, and write down four colors.",
          MAIN,
          code("2-s1", "main.gd", "const PLAYER", "const COLORS"),
        ],
        [
          "Let only the server add players, for itself and for each guest.",
          MAIN + " ▸ add_player",
          code("2-s1", "main.gd", "func _on_peer_connected", "$Spawner.spawn("),
        ],
        [
          "Write make_player, connect it in _ready, and call add_player(1) at the end of host.",
          MAIN + " ▸ make_player",
          code("2-s1", "main.gd", "func make_player", "return player"),
        ],
        [
          "Press F6, host and join.",
          RUN,
          { see: "Two beetles in both windows." },
        ],
      ],
      "Set the number of windows to 3. The third guest is red, and it sees all beetles at once.",
      [
        [
          "The guest sees no beetles.",
          "The line with spawn_function has to run in every window, so it belongs into _ready, and not into host.",
        ],
        [
          "All beetles stand at the same place.",
          "Send the number inside of spawn. Values that you set only on the server do not travel.",
        ],
      ],
      "The name of a beetle is the number of its player. Names have to be the same in all windows, because Godot finds nodes over the network by their path.",
    ),
    quiz(
      "Where does make_player run?",
      "In every window, with the same data",
      ["Only on the server", "Only in the window of the new guest"],
      "The server sends the small note, and each window builds the beetle from it.",
    ),
  ),
  task(
    [
      "Give everybody their own player",
      "Let each window move only the beetle that belongs to it.",
      "Without an owner, one key moves everybody. The owner of a node is called its authority.",
      "Each window has one beetle with the word you, and only this one listens to the keys.",
    ],
    godot(
      "set_multiplayer_authority",
      ["Script", "main.gd", "set_multiplayer_authority"],
      "classes/class_node.html#class-node-method-set-multiplayer-authority",
      [
        [
          "Press F6, host, join, and walk.",
          RUN,
          { see: "One key moves both beetles." },
        ],
        [
          "Give each beetle to its player, before make_player returns it.",
          MAIN + " ▸ make_player",
          code("2-s2", "main.gd", "player.set_multiplayer_authority"),
        ],
        [
          "Show the word you only to the owner.",
          PLAYER + " ▸ _ready",
          code("2-s2", "player.gd", "func _ready", "$You"),
        ],
        [
          "Stop before the keys are read when this window is not the owner.",
          PLAYER + " ▸ _physics_process",
          code("2-s2", "player.gd", "func _physics_process", "return"),
        ],
        [
          "Press F6, and walk in both windows.",
          RUN,
          { see: "Each window moves its own beetle." },
        ],
      ],
      "The other window does not see your steps yet. That is right, and the next lesson changes it.",
      [
        [
          "Nobody can walk.",
          "The number is wrong. Use data.id, and set it in make_player, so that every window knows the owner.",
        ],
        [
          "The word you is above both beetles.",
          "_ready ran before the owner was set. Set it before the beetle is returned.",
        ],
      ],
    ),
    quiz(
      "What is the authority of a node?",
      "The player whose computer decides about it",
      ["The node above it in the tree", "The fastest computer in the game"],
      "At first, the server owns everything. set_multiplayer_authority gives a node to somebody else.",
    ),
  ),
  task(
    [
      "Share the position",
      "Send the position of each beetle to all others, without code.",
      "Movement is the first thing that everybody has to see. Godot has a node for values that change all the time.",
      "Both windows show the same movement.",
    ],
    godot(
      "Replication",
      ["Bottom panel", "Replication"],
      "classes/class_multiplayersynchronizer.html",
      [
        ["Open player.tscn, and choose the node Player.", "FileSystem dock"],
        [
          "Add a MultiplayerSynchronizer, and name it Synchronizer.",
          "Scene dock ▸ Add Child Node",
        ],
        [
          "In the panel Replication, write :position into Path, and click Add from path.",
          PANEL,
          { see: "Player:position is in the list, with Always." },
        ],
        [
          "Press F5, host and join, and walk in both windows.",
          PROJECT,
          { see: "Both windows show both movements." },
        ],
        [
          "Look at the list once more: Spawn sends the value to new players, and Always sends it again and again.",
          PANEL,
        ],
      ],
      "Let both beetles stop beside the same flower. Both windows show the same picture.",
      [
        [
          "The panel Replication is not there.",
          "It appears when the synchronizer is chosen in the Scene dock. Look for its name at the lower edge.",
        ],
        [
          "Only the server is seen moving.",
          "The owner was set only on the server. The synchronizer sends from the owner, so every window has to know who that is.",
        ],
      ],
      "Share as few values as you can. A picture or an animation often follows from the position, and does not have to be sent.",
    ),
    quiz(
      "Who sends the values of a MultiplayerSynchronizer?",
      "The owner of the node",
      ["Every window at the same time", "The one with the fastest network"],
      "The others only receive them. So nobody writes over the values of somebody else.",
    ),
  ),
  task(
    [
      "Make the movement smooth",
      "Send only ten messages a second, and let the others glide in between.",
      "Eight players with 60 messages a second are far too many for a phone or a slow line. Fewer messages look as good, when you fill the gaps.",
      "Smooth beetles with a sixth of the messages.",
    ],
    godot(
      "Replication Interval",
      ["Inspector", "MultiplayerSynchronizer", "Replication Interval"],
      "classes/class_multiplayersynchronizer.html#class-multiplayersynchronizer-property-replication-interval",
      [
        [
          "Open player.tscn, choose Synchronizer, and set Replication Interval to 0.1.",
          "Inspector ▸ Replication Interval",
        ],
        [
          "Press F5, and watch the beetle of the other player.",
          PROJECT,
          { see: "It jumps from place to place." },
        ],
        [
          "Add the variable goal. The owner writes its position into it, at the start and after each step.",
          PLAYER,
          code("3-s2", "player.gd", "var goal", "goal = position"),
        ],
        [
          "All others glide to goal, a part of the way in every tick.",
          PLAYER + " ▸ _physics_process",
          code("3-s2", "player.gd", "func _physics_process", "return"),
        ],
        ["In the panel Replication, remove position, and add :goal.", PANEL],
        ["Press F5, and compare.", PROJECT, { see: "It glides now." }],
      ],
      "Try 4 and 30 instead of 12. A small number is soft and late, and a large one is quick and hard.",
      [
        [
          "The beetle trembles.",
          "position is still in the list. Then both the network and the script set it. Remove it.",
        ],
        [
          "A new beetle flies in from the corner.",
          "Set goal in _ready to the position, or it begins at zero.",
        ],
      ],
      "The others see you about a tenth of a second late. For walking that is fine. For a sword, the server has to know about it. The course Hitboxes in Godot shows how.",
    ),
    quiz(
      "What is the price of smooth movement with few messages?",
      "The others see you a little later",
      ["Your own beetle gets slower", "The server needs a better picture"],
      "They glide to the last place that they heard of, and you are already further.",
      1,
    ),
  ),
  task(
    [
      "Say hello with an RPC",
      "Call a function in all windows when somebody presses Enter.",
      "A position is a value that is always there. A greeting, a jump or a bang is an event. For events, one window calls a function in all others.",
      "A beetle says Hello! in both windows.",
    ],
    godot(
      "@rpc",
      ["Script", "player.gd", "@rpc"],
      HIGH + "#remote-procedure-calls",
      [
        [
          "Open player.gd. Think of what is a value here, and what is an event.",
          PLAYER,
        ],
        [
          "When the owner presses Enter, call wave.rpc().",
          PLAYER + " ▸ _unhandled_key_input",
          code("4-s1", "player.gd", "func _unhandled_key_input", "wave.rpc"),
        ],
        [
          "Write wave, with @rpc above it. It shows the text for a second.",
          PLAYER + " ▸ wave",
          code("4-s1", "player.gd", '@rpc("call_local")', "$Wave.hide"),
        ],
        [
          "Press F6, and press Enter in both windows.",
          RUN,
          { see: "Both windows see who said hello." },
        ],
        [
          "Look at the brackets behind @rpc. Without any_peer, only the owner may call this function.",
          PLAYER + " ▸ wave",
        ],
      ],
      "Remove call_local. The others still see your greeting, but you do not.",
      [
        [
          "Red text: the RPC is not allowed, or the checksum is different.",
          "All windows need the same script. Save it, stop all windows, and start them again.",
        ],
        [
          "Nothing happens when you press Enter.",
          "A button has the focus and takes the key. Set its Focus Mode to None.",
        ],
      ],
    ),
    quiz(
      "What fits best to an RPC?",
      "A door that opens once",
      ["A position that changes all the time", "The color of the sky"],
      "Events are calls. Values that change all the time belong into a synchronizer.",
    ),
  ),
  task(
    [
      "Build a chat",
      "Send a text to the server, which shows it in all windows.",
      "A guest should not write directly into the windows of others. When everything goes through the server, it can check and shorten it.",
      "A chat in which the number in front of each line is always true.",
    ],
    godot(
      "rpc_id",
      ["Script", "main.gd", "rpc_id"],
      HIGH + "#remote-procedure-calls",
      [
        [
          "Send the text of the field only to the server, which is number 1.",
          MAIN + " ▸ send",
          code("4-s2", "main.gd", "func send", "say.rpc_id"),
        ],
        [
          "Write say, which everybody may call.",
          MAIN + " ▸ say",
          code("4-s2", "main.gd", '@rpc("any_peer"', "show_line.rpc("),
        ],
        [
          "Write show_line, which only the server may call. Connect the field in _ready.",
          MAIN + " ▸ show_line",
          {
            code: [
              "gdscript",
              c.chats.slice(c.chats.lastIndexOf("@rpc")).trimEnd(),
            ],
          },
        ],
        [
          "Look at say once more: the number comes from Godot, and left cuts long lines.",
          MAIN + " ▸ say",
        ],
        [
          "Press F6, and write in both windows.",
          RUN,
          { see: "The same lines in the same order." },
        ],
      ],
      "Send an empty line, and one with 60 letters. The first one does not appear, and the second one is cut.",
      [
        [
          "The guest gets a message, but the host does not.",
          "call_local is missing. The host is a player, too, and calls itself.",
        ],
        [
          "Every line begins with 1.",
          "The number was read in the wrong place. Ask get_remote_sender_id in the function that the guest called.",
        ],
      ],
      "A chat between strangers needs more: a way to mute and to report somebody, and rules. For children, ready-made sentences are safer than free text.",
    ),
    quiz(
      "Why does the server ask Godot who called, and not the guest?",
      "The guest could write any name",
      ["The guest does not know its number", "It saves electricity"],
      "Everything that a guest sends can be wrong. The sender cannot be faked in this way.",
    ),
  ),
  task(
    [
      "Let the server count",
      "Collect stars in a race, with one computer that decides who got them.",
      "Two windows never see the same moment. If both counted, both players would get the same star.",
      "Stars that appear and vanish everywhere, and points that are always the same.",
    ],
    godot(
      "is_server",
      ["Script", "star.gd", "multiplayer.is_server"],
      API + "#class-multiplayerapi-method-is-server",
      [
        [
          "Write the script of the star. Look for the line that asks who is the server.",
          "Script ▸ star.gd",
          code("5-s1", "star.gd", "signal taken", "taken.emit"),
        ],
        [
          "Read it: only the server listens to the touch, and removes the star.",
          "Script ▸ star.gd",
        ],
        [
          "Keep the points in a Dictionary, and spawn stars like players.",
          MAIN,
          code("5-s1", "main.gd", "func add_star", "return star"),
        ],
        [
          "Let the server count, and send the points to everybody.",
          MAIN + " ▸ _on_star_taken",
          code("5-s1", "main.gd", "func _on_star_taken", "$Points.text +="),
        ],
        [
          "Connect make_star in _ready, call add_star in host, and press F6.",
          RUN,
          { see: "Both windows show the same points." },
        ],
      ],
      "Let both beetles run to the same star. It counts only for one, and both windows agree for which one.",
      [
        [
          "Red text: Can't change this state while flushing queries.",
          "A star was added during a touch. add_star.call_deferred() waits until Godot is done with it.",
        ],
        [
          "The guest runs through the star, and it vanishes a moment later.",
          "That is the way to the server and back. Hide the star at once in the own window, and let the server count.",
        ],
      ],
    ),
    quiz(
      "Who notices that a beetle touched a star?",
      "Only the server",
      ["The window of the beetle", "Both windows, and then they compare"],
      "One place decides, so there is only one answer.",
    ),
  ),
  task(
    [
      "Check every wish",
      "Let guests ask for something, and let the server decide.",
      "Everybody can change a program on their own computer. A server that believes everything has cheaters after one day.",
      "A shop that gives speed only to those who have three stars.",
    ],
    godot(
      "any_peer",
      ["Script", "main.gd", "any_peer"],
      HIGH + "#remote-procedure-calls",
      [
        [
          "Press F6. Click the button in the second window, without any stars.",
          RUN,
          { see: "The beetle is fast, and paid nothing." },
        ],
        [
          "Change buy, so that it only asks the server.",
          MAIN + " ▸ buy",
          code("5-s2", "main.gd", "func buy", "ask_for_speed.rpc_id"),
        ],
        [
          "Write ask_for_speed. The server looks into its own list, and takes the stars.",
          MAIN + " ▸ ask_for_speed",
          code("5-s2", "main.gd", '@rpc("any_peer"', "make_fast.rpc"),
        ],
        [
          "Remove any_peer above make_fast. Now only the server may call it.",
          MAIN + " ▸ make_fast",
          {
            code: [
              "gdscript",
              c.buysChecked.slice(c.buysChecked.lastIndexOf("@rpc")).trimEnd(),
            ],
          },
        ],
        [
          "Press F6. Try it without stars, and then with three.",
          RUN,
          { see: "It works only with three stars." },
        ],
      ],
      "Go through your game, and look for any_peer. For each one, ask: what if somebody calls this a thousand times, with silly values?",
      [
        [
          "The guest sends the price, or the number of its stars.",
          "Never take such values from a guest. The server knows them itself.",
        ],
        [
          "The button does nothing, also with three stars.",
          "points has the number of the player as its key. Take it from get_remote_sender_id.",
        ],
      ],
      "Here, each player still moves its own beetle, so a cheater could walk too fast. In the next lesson, the server moves everybody.",
    ),
    quiz(
      "A guest calls: I have 99 stars, give me speed. What should the server do?",
      "Look into its own list of points",
      ["Believe it, because it is polite", "Close the game for everybody"],
      "A guest sends wishes, and never facts.",
    ),
  ),
  task(
    [
      "Measure the ping",
      "Make the network slow on purpose, and measure how slow it is.",
      "On your own computer, everything looks good. Real players sit in other cities. Test with a delay from the beginning, and not at the end.",
      "A number that shows how long a message needs, there and back.",
    ],
    godot(
      "Time.get_ticks_msec",
      ["Script", "main.gd", "Time.get_ticks_msec"],
      "classes/class_time.html#class-time-method-get-ticks-msec",
      [
        [
          "Add the constant DELAY with 0.15 seconds.",
          MAIN,
          code("6-s1", "main.gd", "const DELAY"),
        ],
        [
          "Twice a second, send the time of the own clock to the server.",
          MAIN + " ▸ _on_clock_timeout",
          code("6-s1", "main.gd", "func _on_clock_timeout", "ping.rpc_id"),
        ],
        [
          "The server waits, and sends the same number back. The guest works out the difference.",
          MAIN + " ▸ ping, pong",
          code(
            "6-s1",
            "main.gd",
            '@rpc("any_peer", "unreliable")',
            "$Ping.text",
          ),
        ],
        [
          "Connect the timer in _ready.",
          MAIN + " ▸ _ready",
          code("6-s1", "main.gd", "$Clock.timeout.connect"),
        ],
        [
          "Press F6, host and join.",
          RUN,
          { see: "The guest shows about 300 ms." },
        ],
      ],
      "Set DELAY to 0. The number falls to a few milliseconds, about the length of one or two pictures.",
      [
        [
          "The number is huge, or below zero.",
          "You compared the clocks of two computers. Send the time to the server and back, and use only one clock.",
        ],
        [
          "The ping grows and grows.",
          "Messages with reliable wait for lost ones. Use unreliable for a ping.",
        ],
      ],
      "Under 50 ms feels direct, 100 ms is fine for most games, and with 300 ms you have to hide the delay. The next task does that.",
    ),
    quiz(
      "What does a ping of 80 ms mean?",
      "A message there and back takes 80 ms",
      ["The game shows 80 pictures a second", "80 messages were lost"],
      "So the way in one direction takes about 40 ms.",
      1,
    ),
  ),
  task(
    [
      "Move at once with prediction",
      "Let the server decide about all movement, and still feel no delay.",
      "When the server moves everybody, nobody can walk too fast. But waiting for it feels like walking through mud. Prediction gives you both.",
      "A guest who moves at once, although each message takes 0.15 seconds.",
    ],
    godot(
      "Prediction",
      ["Script", "player.gd", "answer"],
      HIGH,
      [
        [
          "Press F6, and walk as the guest.",
          RUN,
          { see: "The beetle starts and stops too late." },
        ],
        [
          "Number each wish, remember it, and take the step at once.",
          PLAYER + " ▸ _physics_process",
          code("6-s2", "player.gd", "	number += 1", "send(number, way)"),
        ],
        [
          "Let the number travel to the server and back.",
          PLAYER + " ▸ send, move",
          code("6-s2", "player.gd", "func send", "answer.rpc"),
        ],
        [
          "Take the place of the server, and repeat all wishes that it did not know yet.",
          PLAYER + " ▸ answer",
          code(
            "6-s2",
            "player.gd",
            '@rpc("unreliable_ordered")',
            "step(wish.way)",
          ),
        ],
        [
          "Press F6, and walk again.",
          RUN,
          { see: "The guest starts at once." },
        ],
      ],
      "Walk against the fence and along it. If the beetle does not jump back, both sides work out the same steps.",
      [
        [
          "The beetle is pulled back all the time.",
          "Both sides have to take exactly the same steps. That is why step uses a fixed way, and not move_and_slide, which depends on the time of a picture.",
        ],
        [
          "It drifts away after some time.",
          "Some wishes were not removed. Compare the numbers with >, so that all answered ones go.",
        ],
      ],
      "Here, a message that gets lost is one step that the server never takes, and the next answer corrects it. Large games also watch how many wishes come in a second, so that nobody sends twice as many.",
    ),
    quiz(
      "The answer of the server is 0.3 seconds old. What does the guest do with it?",
      "Take it, and repeat all newer wishes",
      ["Take it, and wait for the next one", "Ignore it, because it is old"],
      "The old place plus the newer steps is the place where the guest should be now.",
      1,
    ),
  ),
  task(
    [
      "Say goodbye without a mess",
      "Handle a guest who leaves, a host who leaves, and a call without an answer.",
      "Connections break every day. A game that hangs then gets bad reviews, even when everything else is great.",
      "The menu comes back with a reason, and nobody has to restart the game.",
    ],
    godot(
      "peer_disconnected",
      ["Script", "main.gd", "peer_disconnected"],
      API + "#class-multiplayerapi-signal-peer-disconnected",
      [
        [
          "Look at _ready: four signals and one button lead to a goodbye.",
          MAIN + " ▸ _ready",
          code("7-s1", "main.gd", "$Leave.pressed", "connection_failed"),
        ],
        [
          "When a guest is gone, the server removes its beetle.",
          MAIN + " ▸ _on_peer_disconnected",
          code("7-s1", "main.gd", "func _on_peer_disconnected", "queue_free"),
        ],
        [
          "Write leave: close the connection, remove everything, and show the menu with the reason.",
          MAIN + " ▸ leave",
          code("7-s1", "main.gd", "func leave", "$Menu.show"),
        ],
        [
          "Press F6. Let the guest leave, and join again.",
          RUN,
          { see: "Its beetle vanishes, and a new one comes." },
        ],
        [
          "Now let the host leave.",
          RUN,
          { see: "The guest reads: The host is gone." },
        ],
      ],
      "Click Join without a host, and wait. After about half a minute, the menu says: Nobody answered. If that is too long for you, count yourself with a Timer.",
      [
        [
          "The program of a guest crashes, or its cable is pulled, and its beetle still stands there.",
          "Then nobody said goodbye. The server gives up after some seconds without an answer, here after about six.",
        ],
        [
          "After joining again, old beetles are still there.",
          "Remove everything that came over the network in leave.",
        ],
      ],
    ),
    quiz(
      "The host leaves. What should a guest see?",
      "A message and the menu",
      [
        "A picture that does not move any more",
        "Nothing, the game just closes",
      ],
      "People forgive a lost connection, but not a game that hangs.",
    ),
  ),
  task(
    [
      "Join in the middle of a game",
      "Send everything that a guest missed, when it arrives.",
      "Messages reach only those who are there. Who comes later knows nothing about them, and this mistake is easy to miss.",
      "A late guest who sees the right points at once.",
    ],
    godot(
      "Late joining",
      ["Script", "main.gd", "_on_peer_connected"],
      HIGH,
      [
        [
          "Press F6. Host, collect two stars, and only then join.",
          RUN,
          { see: "The guest sees no points." },
        ],
        [
          "Send the points to the new guest, right after its beetle.",
          MAIN + " ▸ _on_peer_connected",
          code(
            "7-s2",
            "main.gd",
            "func _on_peer_connected",
            "show_points.rpc_id",
          ),
        ],
        [
          "When somebody leaves, remove their points, and tell the others.",
          MAIN + " ▸ _on_peer_disconnected",
          code(
            "7-s2",
            "main.gd",
            "func _on_peer_disconnected",
            "show_points.rpc(points)",
          ),
        ],
        [
          "Press F6, and join late again.",
          RUN,
          { see: "The points are there at once." },
        ],
        [
          "Make a list of all values of your game. Write behind each one how a late guest learns it.",
          "On paper",
        ],
      ],
      "Leave and join again. The own points begin at zero, because a guest gets a new number each time.",
      [
        [
          "The new name is missing in the list.",
          "The points were sent before the beetle existed. Call add_player first.",
        ],
        [
          "Everybody gets the message, and not only the new guest.",
          "Use rpc_id with its number, and not rpc.",
        ],
      ],
      "Nodes from a spawner and values from a synchronizer reach late guests by themselves. Only your own calls need help. To give somebody their points back, remember them by a name or an account, and not by the number.",
    ),
    quiz(
      "What does a late guest get by itself?",
      "The nodes of a MultiplayerSpawner",
      ["All calls that were made before", "The points in a Dictionary"],
      "A spawner sends all nodes that exist. Calls are gone once they were made.",
    ),
  ),
  task(
    [
      "Wait until everybody is ready",
      "Start the game for all players in the same moment.",
      "Nobody likes to arrive when half of the round is over. A lobby is the place where everybody waits.",
      "A button Ready, a number of how many are ready, and a common start.",
    ],
    godot(
      "Lobby",
      ["Script", "main.gd", "be_ready"],
      HIGH + "#example-lobby-implementation",
      [
        [
          "Hide the button, and tell the server.",
          MAIN + " ▸ tell_ready",
          code("8-s1", "main.gd", "func tell_ready", "be_ready.rpc_id"),
        ],
        [
          "The server writes down who is ready. When all are, it begins.",
          MAIN + " ▸ be_ready",
          code("8-s1", "main.gd", '@rpc("any_peer"', "		begin()"),
        ],
        [
          "Set all points to zero, and add three stars.",
          MAIN + " ▸ begin",
          code("8-s1", "main.gd", "func begin", "add_star()"),
        ],
        [
          "Write show_text, which writes a line in all windows.",
          MAIN + " ▸ show_text",
          {
            code: [
              "gdscript",
              c.lobby.slice(c.lobby.lastIndexOf("@rpc")).trimEnd(),
            ],
          },
        ],
        [
          "Press F6, and click Ready in both windows.",
          RUN,
          { see: "1 of 2, and then Go!" },
        ],
      ],
      "Click Ready in only one window, and wait. The game may not start.",
      [
        ["One player alone can start.", "Ask for more than one: count > 1."],
        [
          "Somebody who is ready leaves, and the game waits for ever.",
          "Remove them from is_ready, too. This project does that in _on_peer_disconnected.",
        ],
      ],
    ),
    quiz(
      "Who decides that the game begins?",
      "The server, when all are ready",
      ["The first one who clicks", "Each window for itself"],
      "Only the server knows for sure who is ready.",
    ),
  ),
  task(
    [
      "Play a round and find the winner",
      "Add a clock, an end, a winner, and another round.",
      "A game needs an end. After it, a new round has to be one click away, or people leave.",
      "A complete small game for two or more: ready, 15 seconds, winner, and again.",
    ],
    godot(
      "Round clock",
      ["Script", "main.gd", "_on_clock_timeout"],
      "classes/class_timer.html",
      [
        [
          "Let the server count down, and show the time to everybody.",
          MAIN + " ▸ _on_clock_timeout",
          code("8-s2", "main.gd", "func _on_clock_timeout", "		finish()"),
        ],
        [
          "At zero, remove the stars, and look for the most points.",
          MAIN + " ▸ finish",
          code("8-s2", "main.gd", "func finish", "ask_again.rpc"),
        ],
        [
          "Show the button Ready again.",
          MAIN + " ▸ ask_again",
          {
            code: [
              "gdscript",
              c.rounds.slice(c.rounds.lastIndexOf("@rpc")).trimEnd(),
            ],
          },
        ],
        [
          "Connect the clock, start it in begin, and stop new stars and late clicks with left.",
          MAIN + " ▸ begin",
          code("8-s2", "main.gd", "func begin", "$Clock.start"),
        ],
        [
          "Press F6, and play a whole round.",
          RUN,
          { see: "Both windows show the same winner." },
        ],
      ],
      "Play a second round without a restart. All points begin at zero, and three stars are there.",
      [
        [
          "The time runs twice as fast.",
          "Every window counts. Start the clock only in begin, which runs on the server.",
        ],
        [
          "New stars appear after the end.",
          "Ask for left > 0 before a star is added.",
        ],
      ],
      "For more than two players, only the number of windows changes. The project works with four, and more need more colors.",
    ),
    quiz(
      "Why does the clock run only on the server?",
      "So that the round ends for all at once",
      ["Because guests have no clock", "Because a Timer costs money"],
      "Many clocks are never exactly equal. One clock tells the time to all.",
      1,
    ),
  ),
];

export default Object.fromEntries(
  Array.from({ length: tasks.length / 2 }, (_, i) => [
    `multiplayer-in-godot-${i + 1}`,
    { ...tasks[i * 2], second: tasks[i * 2 + 1] },
  ]),
);
