// Tutorials: 3D Adventure in Godot. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 1 January 2027 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./forest.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const CLASS = "classes/class_";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const tree = (...names) => ["Scene", ...names].join(" ▸ ");
const pre = [
  "Godot 4.4 or newer, with the project of this task. You can download it above the steps",
  "You know variables, functions and signals, for example from GDScript for Beginners",
];
/** Lines of a finished file, from one text to another one. */
const code = (task, name, first, last = first) => {
  const rows = c.projects[task].end[name].trimEnd().split("\n");
  const a = rows.findIndex((row) => row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last));
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${name}: ${first} … ${last}`);
  return { code: ["gdscript", rows.slice(a, b + 1).join("\n")] };
};
const guide = (name, at, docs, steps, check, mistakes, notes) => ({
  ...{ name, at: [at], panel: at[0], docs: D + docs, steps, check, mistakes },
  ...(notes ? { notes } : {}),
});
const task = ([title, goal, why, result], godot, q) => ({
  ...{ task: title, goal, why, result, engines: ["godot"], pre, godot, q },
});

const tasks = [
  task(
    [
      "First steps in 3D",
      "Let a figure walk through a forest with the arrow keys.",
      "Most of what you know from 2D stays the same. New is only one direction more, and that up is now plus.",
      "Moss walks between the trees, and slides along them.",
    ],
    guide(
      "CharacterBody3D",
      ["Scene", "Moss"],
      CLASS + "characterbody3d.html",
      [
        [
          "Look at the forest in main.tscn. Then open moss.tscn.",
          "FileSystem ▸ moss.tscn",
          { see: "A figure with a red hat, made of simple shapes." },
        ],
        [
          "Select the root Moss, a CharacterBody3D. Attach a script with the name moss.gd, without a template.",
          tree("Moss", "Attach Script"),
        ],
        [
          "Write the speed, and the gravity. It works as long as no floor is below.",
          script("moss.gd"),
          code("1-s1", "moss.gd", "const SPEED", "velocity += get_gravity"),
        ],
        [
          "The ground lies between x and z, and y goes up. Give the keys to x and z, and call move_and_slide.",
          script("moss.gd"),
          code("1-s1", "moss.gd", "var keys", "move_and_slide"),
        ],
        [
          "Run main.tscn, and walk with the arrow keys.",
          RUN,
          { see: "At a tree, Moss slides along instead of stopping." },
        ],
      ],
      "Walk into a tree at an angle, and then straight. Feel the difference.",
      [
        [
          "Moss falls through the ground.",
          "Look whether Moss has a CollisionShape3D, and whether move_and_slide is the last line.",
        ],
        [
          "Up and down are the wrong way round.",
          "In 3D, minus z is forwards. Vector3(keys.x, 0, keys.y) is right, without a minus.",
        ],
      ],
      "One unit is one meter. Moss is a little less than two meters high, with the hat.",
    ),
    quiz(
      "Which direction is up in Godot 3D?",
      "Plus y",
      ["Plus z", "Minus y, as in 2D"],
      "In 2D, y grows downwards. In 3D, it grows upwards.",
      4,
    ),
  ),
  task(
    [
      "A camera on an arm",
      "Let the camera follow, turn with the mouse, and avoid trees.",
      "In a 3D game, the camera is half of the steering. When it is bad, players say that the whole game is bad.",
      "A view over the shoulder that never gets stuck in a tree.",
    ],
    guide(
      "SpringArm3D",
      ["Scene", "Moss", "Pivot", "Arm"],
      "tutorials/3d/spring_arm.html",
      [
        ["In main.tscn, select Camera and delete it.", tree("Main", "Camera")],
        [
          "In moss.tscn, add a Node3D below Moss, and call it Pivot. Set y of its Position to 1.4, and x of its Rotation to -23.",
          "Inspector ▸ Transform",
        ],
        [
          "Below Pivot, add a SpringArm3D, call it Arm, and set Spring Length to 7. It gets shorter when something is in the way.",
          "Inspector ▸ Spring Length",
        ],
        [
          "Below Arm, add a Camera3D, call it Camera, and set Fov to 60.",
          "Inspector ▸ Fov",
        ],
        [
          "In moss.gd, turn the direction like the pivot, below var way. At the end, let the right mouse button turn the view.",
          script("moss.gd"),
          code("1-s2", "moss.gd", "func _unhandled_input", "Pivot.rotation.x"),
        ],
        [
          "Run the game. Hold the right mouse button to look around, and walk.",
          RUN,
          { see: "Up always means: away from the camera." },
        ],
      ],
      "Walk backwards against a tree. The camera has to come nearer, and the tree must not hide Moss.",
      [
        [
          "I see only grey, or nothing at all.",
          "The Camera3D has to lie below Arm, and its own Position has to be 0.",
        ],
        [
          "Up walks to the side when I have turned the view.",
          "The line with way.rotated is missing. It stands directly below var way.",
        ],
      ],
    ),
    quiz(
      "What does a SpringArm3D do when a tree is behind Moss?",
      "It gets shorter, and brings the camera nearer",
      ["It hides the tree", "It pushes Moss forwards"],
      "So the camera stays in front of the tree, and we can still see Moss.",
      3,
    ),
  ),
  task(
    [
      "A jump that feels good",
      "Let Moss jump, and fall faster than it rises.",
      "On the moon, every jump looks like this: slow up, slow down. Games pull harder on the way down, because it feels better.",
      "Three stones that can be climbed.",
    ],
    guide(
      "get_gravity",
      ["Script", "moss.gd", "_physics_process"],
      "tutorials/physics/using_character_body_2d.html",
      [
        ["Open moss.gd.", "FileSystem ▸ moss.gd"],
        [
          "Write down the speed of a jump in the first moment.",
          script("moss.gd"),
          code("2-s1", "moss.gd", "const JUMP"),
        ],
        [
          "Change the part about the floor: pull harder on the way down, and jump with Space.",
          script("moss.gd", "_physics_process"),
          code("2-s1", "moss.gd", "if not is_on_floor", "velocity.y = JUMP"),
        ],
        [
          "Run the game. Go to the stones on the left, and climb them.",
          RUN,
          { see: "Something waits on the highest stone later on." },
        ],
      ],
      "Set both numbers of pull to 1, and jump. Then set them back. Which jump would you like to do a hundred times?",
      [
        [
          "Moss jumps again and again in the air.",
          "It has to be elif below if not is_on_floor. So jumping needs a floor.",
        ],
        [
          "The stones are too high.",
          "Jump while you walk. And look at JUMP: 7.0 reaches about 1.7 meters.",
        ],
      ],
    ),
    quiz(
      "Why is the gravity stronger on the way down?",
      "The jump ends quickly, and is easier to steer",
      ["Otherwise Moss would never land", "It saves work for the computer"],
      "Players decide early where they want to land, and do not like to wait for it.",
      3,
    ),
  ),
  task(
    [
      "Turn, and stop softly",
      "Let Moss look where they go, and speed up within a moment.",
      "A figure that starts and stops at once looks like a chess piece. A tenth of a second makes a body out of it.",
      "Moss turns on the shortest way, and slides a little.",
    ],
    guide(
      "lerp_angle",
      ["Script", "moss.gd", "_physics_process"],
      "classes/class_%40globalscope.html",
      [
        [
          "In moss.gd, write down how quickly the speed changes.",
          script("moss.gd"),
          code("2-s2", "moss.gd", "const GRIP"),
        ],
        [
          "Replace the two lines about the speed. move_toward goes one small step nearer to the goal each time.",
          script("moss.gd", "_physics_process"),
          code("2-s2", "moss.gd", "velocity.x = move", "velocity.z = move"),
        ],
        [
          "Turn the body. atan2 makes an angle out of a direction, and lerp_angle takes the shortest way to it.",
          script("moss.gd", "_physics_process"),
          code("2-s2", "moss.gd", "if way:", "lerp_angle"),
        ],
        [
          "Run the game, and change the direction often.",
          RUN,
          { see: "Moss looks where they go." },
        ],
      ],
      "Set GRIP to 5. Now the forest is covered with ice. Which games could need that?",
      [
        [
          "Moss walks sideways or backwards.",
          "The order matters: atan2(way.x, way.z), with x first.",
        ],
        [
          "Moss turns once around itself.",
          "You have used lerpf. Only lerp_angle knows that 359 and 1 degree are neighbors.",
        ],
      ],
      "Only Body turns, and not Moss. Otherwise, the camera would turn along.",
    ),
    quiz(
      "Why does only Body turn, and not the root Moss?",
      "The camera hangs on the root, and would turn, too",
      ["Roots can never turn", "The feet would fall off"],
      "What belongs to the figure lies below Body. What belongs to the view lies below Pivot.",
      3,
    ),
  ),
  task(
    [
      "Feet that walk",
      "Let two feet swing, with one line of mathematics.",
      "You do not need an animator for a small figure. A sine wave swings like a leg, and it always fits to the speed.",
      "Moss walks, and the hat hops along.",
    ],
    guide(
      "sin",
      ["Script", "moss.gd", "walk_legs"],
      "tutorials/math/interpolation.html",
      [
        [
          "In moss.gd, add a variable that counts the way.",
          script("moss.gd"),
          code("3-s1", "moss.gd", "var steps"),
        ],
        [
          "Write walk_legs. steps grows with the way that Moss has gone, and not with the time.",
          script("moss.gd", "walk_legs"),
          code("3-s1", "moss.gd", "func walk_legs", "steps +="),
        ],
        [
          "sin goes up and down between -1 and 1. One foot gets the number, and the other one the opposite. Call the function below move_and_slide.",
          script("moss.gd", "walk_legs"),
          code("3-s1", "moss.gd", "var swing", "$Body.position.y"),
        ],
        [
          "Run the game, and look at the feet.",
          RUN,
          { see: "Left, right, left, right, and still when Moss stands." },
        ],
      ],
      "Change 2.5 to 5, and then to 1. When does Moss look busy, and when tired?",
      [
        [
          "The feet slide over the grass.",
          "The number 2.5 is too small or too large for your SPEED. Try others.",
        ],
        [
          "The feet go on while Moss stands.",
          "steps has to grow with fast * delta, and not only with delta.",
        ],
      ],
    ),
    quiz(
      "Why does steps grow with the speed, and not only with the time?",
      "So the feet fit to how fast Moss walks",
      ["sin does not know any time", "Otherwise Moss would fall over"],
      "Slow walking gives slow steps, and standing gives none.",
      2,
    ),
  ),
  task(
    [
      "States, long and flat",
      "Give names to what Moss does, and answer when it changes.",
      "As soon as a figure can do three things, questions like “in the air, or not?” are everywhere. A state answers them once.",
      "A soft landing, and quiet feet in the air.",
    ],
    guide(
      "enum State",
      ["Script", "moss.gd", "change_state"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In moss.gd, write an enum with three states, and a variable for the current one.",
          script("moss.gd"),
          code("3-s2", "moss.gd", "enum State", "var state"),
        ],
        [
          "Write change_state. It finds the state that fits now, and goes back at once when nothing is new.",
          script("moss.gd", "change_state"),
          code("3-s2", "moss.gd", "func change_state", "		return"),
        ],
        [
          "Answer a change: long when Moss jumps, and flat when it lands. A tween brings the body back. Call change_state below move_and_slide, and walk_legs only while walking.",
          script("moss.gd", "squash"),
          code("3-s2", "moss.gd", "if state == State.AIR", "tween_property"),
        ],
        [
          "Run the game, and jump.",
          RUN,
          { see: "Moss stretches, and lands softly." },
        ],
      ],
      "Write 2 and 0.3 instead of 1.25 and 0.7. Now it is a cartoon. Where is your limit?",
      [
        [
          "Moss stays flat.",
          "The tween has to end at Vector3.ONE, and squash has to set the size first.",
        ],
        [
          "Moss wobbles all the time.",
          "if next == state has to end the function. Otherwise, it answers in each step.",
        ],
      ],
    ),
    quiz(
      "What does change_state do when Moss goes on walking?",
      "Nothing. It ends with return",
      ["It starts a new tween", "It sets the state to IDLE"],
      "Only a change gets an answer. This is the whole trick.",
      2,
    ),
  ),
  task(
    [
      "A mushroom to pick",
      "Build an Area3D that notices Moss, and disappears.",
      "An area stops nobody, and sees everybody. Things to collect, doors, traps and goals are all built with it.",
      "The first mushroom that can be picked.",
    ],
    guide(
      "Area3D",
      ["Scene", "Mushroom"],
      "tutorials/physics/using_area_2d.html",
      [
        [
          "Open mushroom.tscn. Its root is an Area3D.",
          "FileSystem ▸ mushroom.tscn",
        ],
        [
          "Add a CollisionShape3D, call it Shape, and choose SphereShape3D in the list of its Shape. Set Radius to 0.6, a little more than what we see.",
          "Inspector ▸ Shape ▸ Radius",
        ],
        [
          "Attach a script to Mushroom. Connect body_entered, and let the mushroom turn.",
          script("mushroom.gd"),
          code("4-s1", "mushroom.gd", "func _ready", "rotate_y"),
        ],
        [
          "Only Moss may pick it. queue_free removes it.",
          script("mushroom.gd"),
          code("4-s1", "mushroom.gd", "func _on_body", "queue_free"),
        ],
        [
          "In main.tscn, select Mushrooms, click the chain (Instantiate Child Scene), and choose mushroom.tscn. Set z of its Position to 1. Run the game.",
          tree("Mushrooms", "Instantiate Child Scene"),
          { see: "You walk through it, and it is gone." },
        ],
      ],
      "Place three more, and change only the instances, not the scene.",
      [
        [
          "Nothing happens when I walk through it.",
          "Does Shape have a shape? A yellow triangle beside it says: no.",
        ],
        [
          "I cannot see the mushroom.",
          "It lies at 0, 0, 0 inside of something else. Look at its Position.",
        ],
      ],
    ),
    quiz(
      "Why is the shape a little larger than the mushroom?",
      "Players who come close enough should get it",
      [
        "Smaller shapes are not allowed",
        "So that the mushroom can be seen better",
      ],
      "Be generous with everything that is good, and strict with what hurts.",
      2,
    ),
  ),
  task(
    [
      "Kinds, colors and a bag",
      "Give each mushroom a kind, and count them in a dictionary.",
      "One scene with a setting is better than three scenes. And a dictionary counts kinds that you have not even thought of yet.",
      "Red, blue and golden mushrooms, and a bag on the screen.",
    ],
    guide(
      "@export_enum",
      ["Inspector", "Mushroom", "Kind"],
      "tutorials/scripting/gdscript/gdscript_exports.html",
      [
        [
          "In mushroom.gd, add a signal, the colors, and a kind that can be chosen in the Inspector.",
          script("mushroom.gd"),
          code("4-s2", "mushroom.gd", "signal picked", "@export_enum"),
        ],
        [
          "Paint the cap in _ready. And tell the kind before the mushroom disappears.",
          script("mushroom.gd"),
          code("4-s2", "mushroom.gd", "var paint", "material_override"),
        ],
        [
          "Attach a script with the name main.gd to Main. Listen to all mushrooms, and count with a dictionary.",
          script("main.gd"),
          code("4-s2", "main.gd", "var bag", "Bag.text"),
        ],
        [
          "Save. Then select Mushroom3, Mushroom5 and Mushroom7, one after the other, and set Kind to blue. Mushroom9 on the stones gets gold.",
          "Inspector ▸ Kind",
        ],
        [
          "Run the game, and fill your bag.",
          RUN,
          { see: "red: 2 and blue: 1, at the top left." },
        ],
      ],
      "Add a green kind. In how many places do you have to change something?",
      [
        [
          "Kind is not in the Inspector.",
          "Save the script first. And select the mushroom in main.tscn.",
        ],
        [
          "Output says: Invalid access to key.",
          "bag.get(kind, 0) gives 0 for a new kind. bag[kind] alone cannot do that.",
        ],
      ],
    ),
    quiz(
      "What does bag.get(kind, 0) give for a kind that is not in the bag yet?",
      "0",
      ["An error", "The first kind of the bag"],
      "The second value is the answer when nothing is found.",
      3,
    ),
  ),
  task(
    [
      "Press E at the kettle",
      "Show a hint when Moss is near, and answer a key.",
      "Doors, letters, shops and people all need this: am I near, and did somebody press the key?",
      "A kettle that can be used.",
    ],
    guide(
      "body_exited",
      ["Script", "kettle.gd"],
      CLASS + "area3d.html",
      [
        ["Open kettle.tscn, and look at Hint.", "FileSystem ▸ kettle.tscn"],
        ["Hide Hint with the eye beside it.", tree("Kettle", "Hint", "Eye")],
        [
          "Attach a script to Kettle. Remember who comes and who goes.",
          script("kettle.gd"),
          code("5-s1", "kettle.gd", "signal used", "Hint.hide"),
        ],
        [
          "E counts only when Moss is near. The kettle only says that it was used.",
          script("kettle.gd"),
          code("5-s1", "kettle.gd", "func _unhandled_input", "used.emit"),
        ],
        [
          "In main.gd, connect the signal in _ready, and write cook.",
          script("main.gd"),
          code("5-s1", "main.gd", "func cook", "Message.text"),
        ],
        [
          "Run the game. Go to the kettle, press E, and go away again.",
          RUN,
          { see: "The hint comes and goes." },
        ],
      ],
      "Press E far away from the kettle. Nothing may happen.",
      [
        [
          "The hint stays when I go away.",
          "body_exited is not connected, or near is not set back to false.",
        ],
        [
          "E works more than once when I hold it.",
          "event.echo is true for repeated keys. The line with not event.echo keeps them out.",
        ],
      ],
    ),
    quiz(
      "Why does the kettle not cook by itself?",
      "It does not know the bag. It only tells that it was used",
      ["Areas cannot call functions", "Cooking would take too long"],
      "So you can use the same kettle in another game, without changing it.",
      4,
    ),
  ),
  task(
    [
      "A recipe",
      "Compare the bag with a recipe, and say what is missing.",
      "“Not possible” is the worst answer of a game. “Still missing: 1 blue” sends the player back into the forest, with a plan.",
      "Your first soup.",
    ],
    guide(
      "RECIPE",
      ["Script", "main.gd", "cook"],
      CLASS + "dictionary.html",
      [
        [
          "In main.gd, write the recipe as a dictionary, and remember whether the soup is cooked.",
          script("main.gd"),
          code("5-s2", "main.gd", "const RECIPE"),
        ],
        [
          "Write cook anew: collect what is missing in a list, and show it.",
          script("main.gd", "cook"),
          code("5-s2", "main.gd", "	var missing", "Still missing"),
        ],
        [
          "Only when nothing is missing, take the mushrooms out of the bag. Then let the fire grow.",
          script("main.gd", "cook"),
          code("5-s2", "main.gd", "bag[kind] -=", "light_energy"),
        ],
        [
          "Run the game. Ask the kettle first, gather, and cook.",
          RUN,
          { see: "The soup is ready!" },
        ],
      ],
      "Write a recipe with the golden mushroom. How does your game change when it is needed?",
      [
        [
          "The bag has negative numbers.",
          "You take things away before the check is finished. Two loops are needed.",
        ],
        [
          "It is ready without all mushrooms.",
          "return is missing after the message.",
        ],
      ],
    ),
    quiz(
      "Why does cook need two loops?",
      "First check everything, and only then take it",
      ["A dictionary can be read only once", "One for red and one for blue"],
      "With only one loop, the red ones would be gone when a blue one is missing.",
      3,
    ),
  ),
  task(
    [
      "A bear finds its way",
      "Let a bear walk around the trees from place to place.",
      "Walking straight to a goal ends at the first tree. A map of the ground gives a way around everything, for free.",
      "A bear on its rounds.",
    ],
    guide(
      "NavigationAgent3D",
      ["Scene", "Bear", "Guide"],
      "tutorials/navigation/navigation_introduction_3d.html",
      [
        [
          "Look at Forest. It is a NavigationRegion3D now, and will hold the map.",
          tree("Forest"),
        ],
        [
          "In bear.tscn, add a NavigationAgent3D below Bear, and call it Guide. Set Path Desired Distance to 0.6.",
          "Inspector ▸ Pathfinding",
        ],
        [
          "Attach a script to Bear, with a list of four places.",
          script("bear.gd"),
          code("6-s1", "bear.gd", "const SPEED", "	guide.target_position"),
        ],
        [
          "Take the next place when the bear has arrived. And walk to the next point of the way, not to the goal itself.",
          script("bear.gd"),
          code("6-s1", "bear.gd", "func _physics_process", "move_and_slide"),
        ],
        [
          "In main.gd, draw the map at the start, with one line in _ready.",
          script("main.gd", "_ready"),
          code("6-s1", "main.gd", "bake_navigation_mesh"),
        ],
        [
          "Run the game, and watch the bear.",
          RUN,
          { see: "It goes around every tree." },
        ],
      ],
      "Switch on Debug ▸ Visible Navigation, and run again. The blue ground is where the bear may go.",
      [
        [
          "The bear does not move.",
          "Is the line with bake_navigation_mesh in _ready of main.gd? Without a map, there is no way.",
        ],
        [
          "The bear touches the trees.",
          "Agent Radius of the NavigationMesh has to be as large as the bear: 0.75.",
        ],
      ],
    ),
    quiz(
      "What does get_next_path_position give?",
      "The next point on the way around the trees",
      ["The goal itself", "The nearest tree"],
      "The agent knows the whole way, and hands out one point after the other.",
      4,
    ),
  ),
  task(
    [
      "Does it see me?",
      "Let the bear follow Moss, but only when it can see them.",
      "An enemy that knows everything is unfair. One that can be tricked makes players creep, wait and laugh.",
      "A bear that can be fooled with a tree.",
    ],
    guide(
      "intersect_ray",
      ["Script", "bear.gd", "sees_moss"],
      "tutorials/physics/ray-casting.html",
      [
        [
          "In bear.gd, add a signal, the speed for running, and how far it sees.",
          script("bear.gd"),
          code("6-s2", "bear.gd", "const RUN", "const SIGHT"),
        ],
        [
          "Write sees_moss with three questions: near, in front, and nothing between?",
          script("bear.gd", "sees_moss"),
          code("6-s2", "bear.gd", "func sees_moss", "hit.collider"),
        ],
        [
          "While it hunts, Moss is the goal. After a catch, it begins at its first place again. Otherwise, it goes on with its rounds.",
          script("bear.gd", "_physics_process"),
          code("6-s2", "bear.gd", "hunting = sees", "is_navigation_finished"),
        ],
        [
          "In main.gd, connect caught, and carry Moss home.",
          script("main.gd"),
          code("6-s2", "main.gd", "func go_home", "carried you"),
        ],
        [
          "Run the game, and let it catch you once. Then hide behind a tree.",
          RUN,
          { see: "The bear has carried you home." },
        ],
      ],
      "Walk behind the bear. How near can you come before it notices you?",
      [
        [
          "The bear sees through trees.",
          "The ray has to start and end one meter above the ground. On the ground it hits nothing, or only grass.",
        ],
        [
          "The bear never sees anybody.",
          "Without exclude, the ray hits the bear itself.",
        ],
        [
          "Moss cannot move after a catch.",
          "The bear still stands there, and catches Moss again and again. The line with ROUNDS[0] sends it away.",
        ],
      ],
      "Moss walks with 5 meters per second, and the bear runs with 4. So running away always works, when you begin in time.",
    ),
    quiz(
      "What does to.dot(global_basis.z) < 0 mean?",
      "Moss is behind the back of the bear",
      ["Moss is too far away", "Moss is below the ground"],
      "The dot product is positive in front, and negative behind.",
      2,
    ),
  ),
  task(
    [
      "Write it down",
      "Save the bag, the picked mushrooms and the place of Moss in a file.",
      "Nobody finishes a game at one go. Whoever finds their forest as they have left it comes back.",
      "A file with everything that matters.",
    ],
    guide(
      "FileAccess",
      ["Script", "main.gd", "save_game"],
      "tutorials/io/saving_games.html",
      [
        [
          "In main.gd, choose a file below user://, and remember the names of the picked mushrooms.",
          script("main.gd"),
          code("7-s1", "main.gd", "const FILE"),
        ],
        [
          "Add the name of the mushroom to the signal with bind, and give pick a second parameter.",
          script("main.gd", "pick"),
          code("7-s1", "main.gd", "func pick", "save_game"),
        ],
        [
          "Write save_game. One dictionary holds everything, with a version number, and becomes JSON.",
          script("main.gd", "save_game"),
          code("7-s1", "main.gd", "func save_game", "store_string"),
        ],
        [
          "Run the game, and pick two mushrooms.",
          RUN,
          { see: "Output says: Saved with 2 mushrooms picked." },
        ],
      ],
      "Choose Project ▸ Open User Data Folder, and open forest.json in a text editor. Can you read your own game?",
      [
        [
          "Output says: Cannot call method store_string on a null value.",
          "The file could not be opened. The name has to begin with user://, and not with res://.",
        ],
        [
          "pick expects 2 arguments.",
          "bind is missing in the line with connect.",
        ],
      ],
    ),
    quiz(
      "Why does the file have a version number?",
      "A later game can notice that the file is an old one",
      ["JSON does not work without it", "It makes the file shorter"],
      "When you change your game, old files have other contents. With the number, you can answer that.",
      3,
    ),
  ),
  task(
    [
      "Bring it back",
      "Load the file, and expect surprises.",
      "Files get lost, and people open them out of curiosity. A game that crashes then loses more than a few mushrooms.",
      "Your forest, as you have left it.",
    ],
    guide(
      "JSON.parse_string",
      ["Script", "main.gd", "load_game"],
      CLASS + "json.html",
      [
        [
          "In main.gd, call load_game in _ready, before show_bag. When there is no file yet, it ends at once.",
          script("main.gd", "load_game"),
          code("7-s2", "main.gd", "func load_game", "		return"),
        ],
        [
          "Check the contents before you use them. A broken file begins a new game.",
          script("main.gd", "load_game"),
          code("7-s2", "main.gd", "var data = JSON", "push_warning"),
        ],
        [
          "Put everything back. int makes whole numbers again, because JSON knows only one kind of number.",
          script("main.gd", "load_game"),
          code("7-s2", "main.gd", "for kind in data.bag", "queue_free"),
        ],
        [
          "Run the game, pick two, and close it. Run it again. N begins a new game.",
          RUN,
          { see: "The bag is full, and the two are gone." },
        ],
      ],
      "Open forest.json, delete half of it, and run the game. It has to begin anew, with a warning.",
      [
        [
          "The bag says 2.0 instead of 2.",
          "int is missing around data.bag[kind].",
        ],
        [
          "The picked mushrooms are there again.",
          "The names in gone have to be the names of the nodes. Look into the file.",
        ],
      ],
    ),
    quiz(
      "What happens when forest.json is broken?",
      "A new game begins, with a warning for you",
      ["The game crashes", "Godot repairs the file"],
      "parse_string gives null then, and null is not a Dictionary.",
      2,
    ),
  ),
  task(
    [
      "12,000 blades of grass",
      "Grow a whole meadow, and measure what it costs.",
      "Each node has a price, even when it only stands there. For thousands of equal things, there is a much cheaper way.",
      "The same meadow, with a fraction of the work.",
    ],
    guide(
      "MultiMesh",
      ["Script", "grass.gd", "_ready"],
      "tutorials/performance/using_multimesh.html",
      [
        [
          "Run the game, and write down both numbers at the top right.",
          RUN,
          { see: "More than 12,000 nodes." },
        ],
        [
          "Open grass.gd. Each blade is a node of its own.",
          script("grass.gd", "_ready"),
        ],
        [
          "Replace the loop. A MultiMesh needs the mesh, the number, and a place for each blade.",
          script("grass.gd", "_ready"),
          code("8-s1", "grass.gd", "var many", "add_child"),
        ],
        [
          "Run it again, and compare.",
          RUN,
          { see: "About 400 nodes, and much less time for the processor." },
        ],
      ],
      "Write 100000 as COUNT. Would your first way have managed that, too?",
      [
        [
          "There is no grass at all.",
          "instance_count has to come after transform_format and mesh, and before the loop.",
        ],
        [
          "All blades stand in one place.",
          "set_instance_transform needs i as its first value.",
        ],
      ],
      "On our computer (GeForce RTX 5070 Ti), the processor needed about 2 milliseconds for each picture before, and 0.3 after. Yours will show other numbers.",
    ),
    quiz(
      "For what is a MultiMesh right?",
      "For many equal things that nobody touches",
      ["For a single large boss", "For things that all have their own script"],
      "The blades have no nodes, so they have no scripts and no collisions.",
      3,
    ),
  ),
  task(
    [
      "A whole game",
      "Add a title, a pause, a clock and a new round.",
      "Without a beginning and an end, it is a forest. With both, it is a game that you can show to somebody.",
      "Mushroom Soup, from Enter to Enter.",
    ],
    guide(
      "Process Mode",
      ["Inspector", "Node", "Process", "Mode"],
      "tutorials/scripting/pausing_games.html",
      [
        [
          "In main.tscn, show Title below Screen with the eye beside it.",
          tree("Main", "Screen", "Title"),
        ],
        [
          "Main has to work during the pause: set Process ▸ Mode to Always. Moss and Bear get Pausable.",
          "Inspector ▸ Process ▸ Mode",
        ],
        [
          "In main.gd, add a clock and a pause at the start. Enter begins, and begins again after the soup.",
          script("main.gd"),
          code("8-s2", "main.gd", "func _process", "Time.text"),
        ],
        [
          "Run your whole game: start, gather, escape from the bear, and cook.",
          RUN,
          { see: "The soup is ready, with your time." },
        ],
      ],
      "Let two people play, and say nothing. Where do they stop, and what do they ask?",
      [
        [
          "Enter does nothing at the start.",
          "Main is paused, too. Its Mode has to be Always.",
        ],
        [
          "The bear walks while the title is there.",
          "Bear inherits Always from Main. Set its own Mode to Pausable.",
        ],
      ],
    ),
    quiz(
      "Why does Main need the mode Always?",
      "It has to hear Enter while everything else waits",
      ["So that the game never ends", "Because it has the most children"],
      "A paused script gets no keys, so nobody could end the pause.",
      2,
    ),
  ),
];

export default lessonsOf("3d-adventure-in-godot", tasks);
