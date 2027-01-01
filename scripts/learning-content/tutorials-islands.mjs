// Tutorials: Unity 3D Third-Person Game. Shorthand is documented in common.mjs, and `second` is
// the other task of a lesson. Every step was done in Unity 6.3 on 1 January 2027 and filmed
// (scripts/videos/unity). The videos show the same steps in the same order.
import { lessonsOf } from "./code-lessons.mjs";
import { scripts } from "./islands.mjs";

const U = "https://docs.unity3d.com/6000.3/Documentation/";
const PLAY = "Toolbar ▸ Play";
const SAVE = "File ▸ Save, and Toolbar ▸ Play";
const NEW = "Assets ▸ Create ▸ MonoBehaviour Script";
const project = (more) => "Project ▸ " + more;
const row = (name) => "Hierarchy ▸ " + name;
const inspector = (more) => "Inspector ▸ " + more;
const editor = (name) => `Code editor ▸ ${name}.cs`;
const pre = [
  "Unity 6.3 with the template Universal 3D, and the project of this task. You can download it above the steps",
  "You can write a short script and pull it onto something, for example from Unity 2D Starter Path",
];
/** Lines of a script, from one text to another one. */
const code = (task, name, first, last = first) => {
  const rows = scripts[task][name + ".cs"].trimEnd().split("\n");
  const a = rows.findIndex((line) => line.includes(first));
  const b = rows.findIndex((line, n) => n >= a && line.includes(last));
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${name}: ${first} … ${last}`);
  return { code: ["csharp", rows.slice(a, b + 1).join("\n")] };
};
const whole = (task, name) => ({
  code: ["csharp", scripts[task][name + ".cs"].trimEnd()],
});
const unity = (name, at, docs, steps, check, mistakes, notes) => ({
  ...{ name, at: [at], panel: at[0], docs: U + docs, steps, check, mistakes },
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
  ...{ task: title, goal, why, result, engines: ["unity"], pre },
  unity: guide,
  q,
});

const tasks = [
  task(
    [
      "An island from cubes",
      "Build a small island from cubes, with colors and a tree.",
      "Nearly every 3D level begins with simple blocks. They show in minutes whether a place is good to play in.",
      "A green island with a stone block and a tree.",
    ],
    unity(
      "Position and Scale",
      ["Inspector", "Transform", "Scale"],
      "Manual/class-Transform.html",
      [
        [
          "Open the project. In the Scene window, X goes to the right, Y up, and Z away from you.",
          "Scene",
        ],
        ["Make a cube, and call it Island.", "GameObject ▸ 3D Object ▸ Cube"],
        [
          "Set its Position to 0, -0.5, 0 and its Scale to 12, 1, 12. A cube is 1 high, and half of it lies below its middle. So the top is exactly at 0.",
          inspector("Transform ▸ Scale"),
        ],
        [
          "Open the folder Materials, and pull Grass onto Island in the Hierarchy.",
          project("Materials ▸ Grass"),
        ],
        [
          "Make another cube with the name Block: Position 3, 1, 3 and Scale 2, 2, 2. Pull Stone onto it.",
          project("Materials ▸ Stone"),
        ],
        [
          "Pull Tree from the folder Models into the scene, and set its Position to -4, 0, 3. Save.",
          project("Models ▸ Tree"),
          {
            see: "An island with a block and a tree. Their feet stand exactly on the grass.",
          },
        ],
      ],
      "Set the Y of Block to 0.5. It sinks into the ground. How high must a cube with a Scale of 3 stand? Try 1.5.",
      [
        [
          "The block floats, or is half in the ground.",
          "Its Y has to be half of its height, when the ground is at 0.",
        ],
        [
          "I got lost in the Scene window.",
          "Select something in the Hierarchy, and press F with the mouse over the scene. The view flies there.",
        ],
      ],
    ),
    quiz(
      "The ground is at 0. A cube has a Scale of 4 in Y. Which Y lets it stand on the ground?",
      "2",
      ["4", "0"],
      "Half of its height lies below the middle.",
      3,
    ),
  ),
  task(
    [
      "Bolt, camera and sun",
      "Put Bolt on the island, place the camera behind it, and turn the sun.",
      "A figure with a parent of its own can be changed later without breaking anything. And a good camera is half of a 3D game.",
      "Bolt on its island, seen from behind.",
    ],
    unity(
      "Create Empty",
      ["GameObject", "Create Empty"],
      "Manual/class-GameObject.html",
      [
        [
          "Make an empty object with the name Bolt, at 0, 0, 0. It will carry the scripts.",
          "GameObject ▸ Create Empty",
        ],
        [
          "Pull BoltModel onto Bolt in the Hierarchy, and set its Position to 0, 0, 0. It counts from its parent now.",
          row("Bolt ▸ BoltModel"),
        ],
        [
          "Select Main Camera. Set its Position to 0, 4, -8, and the X of its Rotation to 20.",
          row("Main Camera"),
        ],
        [
          "Select Directional Light, and change the Y of its Rotation. Watch how the shadows go around.",
          row("Directional Light"),
        ],
        [
          "Save, and press Play.",
          SAVE,
          { see: "Bolt stands in the middle, and you see its back." },
        ],
      ],
      "Change the X of the light from 50 to 10. The shadows get long, like in the evening.",
      [
        [
          "The model stands beside Bolt.",
          "Its Position is not 0, 0, 0. As a child, this means: exactly where the parent is.",
        ],
        [
          "I see Bolt's face, and not its back.",
          "The camera is at Z 8 instead of -8, or the model is turned.",
        ],
      ],
    ),
    quiz(
      "Why does the model get an empty parent?",
      "Scripts stay on the parent when the model is changed",
      ["Models cannot stand alone", "The game gets faster"],
      "You can replace the model later, and everything else goes on working.",
      1,
    ),
  ),
  task(
    [
      "Walk on the island",
      "Let Bolt walk with W, A, S and D.",
      "A Character Controller knows stairs, slopes and walls. So you only say where to go.",
      "Bolt walks over the island, and stops at the block.",
    ],
    unity(
      "Character Controller",
      ["Component", "Physics", "Character Controller"],
      "ScriptReference/CharacterController.Move.html",
      [
        [
          "Select Bolt, and add a Character Controller.",
          "Component ▸ Physics ▸ Character Controller",
        ],
        [
          "Set the Y of Center to 0.75, Radius to 0.4, and Height to 1.5. The green capsule fits around the robot now.",
          inspector("Character Controller ▸ Center, Radius, Height"),
        ],
        [
          "Make a folder with the name Scripts, and in it a script with the name BoltWalk.",
          NEW,
        ],
        [
          "Write it. The keys give X and Y, and on the ground, the second number belongs to Z.",
          editor("BoltWalk"),
          whole("2-s1", "BoltWalk"),
        ],
        [
          "Look at fall. A controller has no gravity of its own. While Bolt stands, -2 presses it softly on the ground.",
          editor("BoltWalk"),
        ],
        [
          "Pull the script onto Bolt. Save, press Play, and walk.",
          project("Scripts ▸ BoltWalk"),
          { see: "Bolt walks, and cannot go through the block." },
        ],
      ],
      "Walk over the edge. Bolt falls for ever. A later lesson brings it back. For now, stop and play again.",
      [
        [
          "Bolt hovers above the ground.",
          "Center does not fit. For a height of 1.5, its Y is 0.75.",
        ],
        [
          "It is much faster on another computer.",
          "Time.deltaTime is missing in Move. It makes the speed the same everywhere.",
        ],
      ],
    ),
    quiz(
      "What does Time.deltaTime do in Move?",
      "It makes the speed the same on every computer",
      ["It makes Bolt twice as fast", "It switches gravity on"],
      "A fast computer draws more pictures, and each of them gets a smaller step.",
      4,
    ),
  ),
  task(
    [
      "Look where you go",
      "Turn Bolt softly into the direction of its way.",
      "A figure that slides sideways looks broken. A soft turn makes it alive, and tells the player where it will go.",
      "Bolt turns around with quick, soft movements.",
    ],
    unity(
      "Quaternion.RotateTowards",
      ["Code editor", "BoltWalk.cs", "RotateTowards"],
      "ScriptReference/Quaternion.RotateTowards.html",
      [
        [
          "In BoltWalk, add the number turn below speed.",
          editor("BoltWalk"),
          code("2-s2", "BoltWalk", "public float speed", "public float turn"),
        ],
        [
          "Below the line with way, turn Bolt. LookRotation makes a direction from the way, and RotateTowards goes there step by step.",
          editor("BoltWalk"),
          code("2-s2", "BoltWalk", "if (way", "LookRotation"),
        ],
        [
          "Look at the question before it. Without a way, there is nothing to look at.",
          editor("BoltWalk"),
        ],
        ["Save the script, press Play, and walk a circle.", PLAY],
        [
          "While the game runs, set Turn to 200, and then to 2000. Compare how heavy Bolt feels.",
          inspector("Bolt Walk ▸ Turn"),
          {
            see: "Small numbers feel like a truck, and large ones like a fly.",
          },
        ],
      ],
      "Take the question if (way != Vector3.zero) away for a moment. Unity writes a message for each picture, because it cannot look at nothing. Put it back.",
      [
        [
          "Bolt walks backwards.",
          "The model looks along -Z. Turn the child BoltModel by 180, and not the parent.",
        ],
        [
          "“Look rotation viewing vector is zero”",
          "The question before it is missing.",
        ],
      ],
    ),
    quiz(
      "A tank should turn slowly. What do you change?",
      "A smaller number for turn",
      ["A larger number for speed", "Its Scale"],
      "turn says how many degrees it can turn in a second.",
      5,
    ),
  ),
  task(
    [
      "A camera that turns",
      "Let the camera follow Bolt, and turn around it with the mouse.",
      "In a 3D game, players look around all the time. The camera decides whether they enjoy it, or feel sick.",
      "A camera that circles around Bolt while you hold the right mouse button.",
    ],
    unity(
      "LateUpdate",
      ["Code editor", "OrbitCamera.cs", "LateUpdate"],
      "ScriptReference/Quaternion.Euler.html",
      [
        ["In Scripts, make a script with the name OrbitCamera.", NEW],
        [
          "Write it. The mouse changes two angles: side has no limit, and up stays between -10 and 70.",
          editor("OrbitCamera"),
          whole("3-s1", "OrbitCamera"),
        ],
        [
          "Look at the last lines. The camera starts in the middle of Bolt, and goes back by distance, in the direction of both angles.",
          editor("OrbitCamera"),
        ],
        [
          "Pull the script onto Main Camera. Select the camera, and pull Bolt into the field Target.",
          inspector("Orbit Camera ▸ Target"),
        ],
        [
          "Save, press Play, hold the right mouse button, and move the mouse.",
          SAVE,
          { see: "The camera circles around Bolt, and follows when it walks." },
        ],
      ],
      "Take Mathf.Clamp away for a moment, and pull the mouse far down. The camera turns over, and left and right are exchanged.",
      [
        [
          "The camera trembles while Bolt walks.",
          "The code is in Update. In LateUpdate, Bolt has already moved.",
        ],
        [
          "Up and down feel wrong.",
          "Some people like it the other way around. Change the minus before mouse.y into a plus. Many games have a setting for it.",
        ],
      ],
    ),
    quiz(
      "Why is the angle up limited?",
      "So that the camera does not turn over",
      ["So that the game runs faster", "Because Unity only knows 90 degrees"],
      "Above 90 degrees, everything would stand on its head.",
      2,
    ),
  ),
  task(
    [
      "Forward is where you look",
      "Let W go where the camera looks, and keep the camera out of walls.",
      "These two things separate a tech demo from a game. Nobody notices them when they are there, and everybody when they are missing.",
      "Controls that follow the camera, and a view that is never blocked.",
    ],
    unity(
      "Physics.SphereCast",
      ["Code editor", "OrbitCamera.cs", "SphereCast"],
      "ScriptReference/Physics.SphereCast.html",
      [
        [
          "In BoltWalk, add the field view, and turn the way by the side angle of the camera.",
          editor("BoltWalk"),
          code("3-s2", "BoltWalk", "// Forward is", "Vector3 way"),
        ],
        [
          "In OrbitCamera, let a ball fly back from Bolt. Where it hits something, the camera stops.",
          editor("OrbitCamera"),
          code("3-s2", "OrbitCamera", "Vector3 back", "middle + back"),
        ],
        [
          "Select Bolt, and pull Main Camera into the field View.",
          inspector("Bolt Walk ▸ View"),
        ],
        ["Save, press Play, turn the camera, and press W.", SAVE],
        [
          "Walk behind the block, and look at Bolt from the front.",
          PLAY,
          {
            see: "The camera comes closer, instead of hiding behind the stone.",
          },
        ],
      ],
      "Set Distance of the camera to 12, and walk around the block. The camera jumps forward and back often. Which distance fits this small island?",
      [
        [
          "“UnassignedReferenceException: view”",
          "The field View is empty. Pull Main Camera into it.",
        ],
        [
          "The camera is always very close.",
          "The ball hits Bolt itself. It has to start inside of its capsule, so keep the height of 1.2.",
        ],
      ],
      "Only the side angle turns the way. With the whole rotation of the camera, W would press Bolt into the ground.",
    ),
    quiz(
      "The camera looks to the right. The player presses W. Where should the figure go?",
      "To the right, where the camera looks",
      ["Along Z, as always", "Towards the camera"],
      "Players think in what they see, and not in the axes of the world.",
      1,
    ),
  ),
  task(
    [
      "Jump onto the block",
      "Add a jump that is high enough for the stone block.",
      "Up is the third direction, and the reason for a 3D game. One line is enough for it.",
      "Bolt jumps, and lands on the block.",
    ],
    unity(
      "isGrounded",
      ["Code editor", "BoltWalk.cs", "isGrounded"],
      "ScriptReference/CharacterController-isGrounded.html",
      [
        [
          "In BoltWalk, add the number jump, the action leap, and find the action Jump in Awake.",
          editor("BoltWalk"),
          code("4-s1", "BoltWalk", "public Transform view", '"Jump"'),
        ],
        [
          "Below the line with fall = -2, add the jump. Then gravity makes the speed smaller by itself.",
          editor("BoltWalk"),
          code(
            "4-s1",
            "BoltWalk",
            "if (body.isGrounded && fall",
            "fall = jump",
          ),
        ],
        ["Save the script, press Play, and press Space.", PLAY],
        [
          "Stand before the block, and jump with Space and W.",
          PLAY,
          { see: "Bolt lands on the block, which is 2 high." },
        ],
      ],
      "Set Jump to 5. Bolt does not reach the block any more. The height is jump times jump, divided by 19.6. So 5 gives 1.3, and 8 gives 3.3.",
      [
        [
          "Some jumps are missed.",
          "isGrounded is only true when the last Move pressed Bolt down. This is why fall is -2, and not 0.",
        ],
        [
          "Bolt jumps again and again.",
          "You used IsPressed instead of WasPressedThisFrame.",
        ],
      ],
    ),
    quiz(
      "Jump 8 reaches 3.3. About how high is a jump with 16?",
      "About 13, four times as high",
      ["About 6.6, twice as high", "Also 3.3"],
      "The height grows with the square of the speed.",
      4,
    ),
  ),
  task(
    [
      "Forgiving jumps",
      "Let a jump work when the key comes a little too late, or a little too early.",
      "People press keys about a tenth of a second beside the right moment. Good games know that, and help without saying a word.",
      "Jumps that work even just behind the edge.",
    ],
    unity(
      "Time.time",
      ["Code editor", "BoltWalk.cs", "floorTime"],
      "ScriptReference/Time-time.html",
      [
        [
          "Run over an edge, and press Space just behind it. Nothing happens, although it felt right.",
          PLAY,
        ],
        [
          "In BoltWalk, add two times below fall.",
          editor("BoltWalk"),
          code("4-s2", "BoltWalk", "float fall", "pressTime"),
        ],
        [
          "Replace the line with the jump. When both times are less than 0.15 seconds ago, Bolt jumps.",
          editor("BoltWalk"),
          code("4-s2", "BoltWalk", "// A little too late", "pressTime = -1;"),
        ],
        [
          "Save the script, press Play, and try the edge again.",
          PLAY,
          { see: "Bolt jumps, although it has left the block already." },
        ],
      ],
      "Set both numbers to 1. Now it feels strange: Bolt jumps from the air. Between 0.1 and 0.2, nobody notices the help.",
      [
        [
          "Bolt jumps two times with one key.",
          "Both times have to be cleared after a jump. Look at the last line.",
        ],
        [
          "It jumps once at the very start.",
          "The times begin with -1. With 0, they would be “just now” in the first moments.",
        ],
      ],
      "The first half is called coyote time, after a cartoon coyote that runs on in the air. The second half is a jump buffer.",
    ),
    quiz(
      "What does the short time after the edge change for players?",
      "Jumps feel fair, and nobody sees the trick",
      ["Bolt can fly", "The jump gets higher"],
      "It accepts a key that comes a moment too late.",
      4,
    ),
  ),
  task(
    [
      "A platform that carries",
      "Build a second island, and a platform that carries Bolt over the gap.",
      "A moving platform asks for timing instead of speed. And it teaches how two scripts work together.",
      "A ride from one island to the other one.",
    ],
    unity(
      "Mathf.SmoothStep",
      ["Inspector", "Moving Platform", "Way"],
      "ScriptReference/Mathf.SmoothStep.html",
      [
        [
          "Select Island, and duplicate it with Ctrl+D. Set its Z to 26, and the Z of its Scale to 14.",
          "Edit ▸ Duplicate",
        ],
        [
          "Make a cube with the name Platform: Position 0, -0.25, 8 and Scale 3, 0.5, 3. Pull Wood onto it.",
          "GameObject ▸ 3D Object ▸ Cube",
        ],
        ["In Scripts, make a script with the name MovingPlatform.", NEW],
        [
          "Write it. PingPong goes from 0 to 1 and back, and SmoothStep brakes at both ends. Step remembers how far it went in this picture.",
          editor("MovingPlatform"),
          whole("5-s1", "MovingPlatform"),
        ],
        [
          "In BoltWalk, look down with a ray at the end of Update. If a platform is there, take the same step.",
          editor("BoltWalk"),
          code("5-s1", "BoltWalk", "// Whoever stands", "ride.Step"),
        ],
        [
          "Pull MovingPlatform onto Platform. Save, press Play, and ride over.",
          SAVE,
          { see: "Bolt stands still on the platform, and goes along." },
        ],
      ],
      "Set Way to 0, 6, 0. The platform is a lift now, and carries Bolt up, too.",
      [
        [
          "The platform slides away below Bolt.",
          "The ray does not reach it, or the script is not on Platform.",
        ],
        [
          "Bolt trembles on the platform.",
          "The platform has to move first. DefaultExecutionOrder(-10) takes care of this.",
        ],
      ],
    ),
    quiz(
      "Why does the platform get DefaultExecutionOrder(-10)?",
      "So that it has moved before Bolt asks for its step",
      ["So that it is ten times faster", "So that it moves backwards"],
      "Smaller numbers run earlier.",
      4,
    ),
  ),
  task(
    [
      "Fall and come back",
      "Bring Bolt back when it falls, and save the place with a flag.",
      "Nobody likes to play the same part ten times. A flag at the right place turns anger into one more try.",
      "A flag that remembers how far you came.",
    ],
    unity(
      "Checkpoint",
      ["Inspector", "Box Collider", "Is Trigger"],
      "ScriptReference/Collider.OnTriggerEnter.html",
      [
        ["In Scripts, make two scripts: BoltLife and Checkpoint.", NEW],
        [
          "Write BoltLife. The controller holds its place, so it is switched off for a moment while Bolt is moved.",
          editor("BoltLife"),
          whole("5-s2", "BoltLife"),
        ],
        [
          "Write Checkpoint. Whoever comes in and has a BoltLife gets a new place to come back to.",
          editor("Checkpoint"),
          whole("5-s2", "Checkpoint"),
        ],
        [
          "Pull BoltLife onto Bolt. Pull FlagModel into the scene, to -3, 0, 21.",
          project("Models ▸ FlagModel"),
        ],
        [
          "Give the flag a Box Collider with Is Trigger and a Size of 3, 3, 3. Then pull Checkpoint onto it.",
          inspector("Box Collider ▸ Is Trigger, Size"),
        ],
        [
          "Save, press Play, and fall. Then ride over, touch the flag, and fall again.",
          SAVE,
          { see: "First Bolt comes back to the start, and then to the flag." },
        ],
      ],
      "Put a second flag on the first island. Which one counts when you touched both? The last one, because Remember writes over the old place.",
      [
        [
          "Bolt is not moved.",
          "body.enabled = false is missing. The controller puts Bolt back to where it was.",
        ],
        [
          "The flag does nothing.",
          "Is Trigger is off, or BoltLife is not on Bolt.",
        ],
      ],
    ),
    quiz(
      "Where does a checkpoint help most?",
      "Right before a difficult part",
      ["In the middle of a fight", "Only at the end of the game"],
      "Then only the difficult part has to be played again.",
      5,
    ),
  ),
  task(
    [
      "Batteries to collect",
      "Place three batteries that turn, and count them on the screen.",
      "Things to collect lead players to places that they would miss. Put them where something is worth seeing.",
      "Three batteries, and a number at the top.",
    ],
    unity(
      "Sphere Collider",
      ["Inspector", "Sphere Collider", "Is Trigger"],
      "Manual/class-SphereCollider.html",
      [
        [
          "Make an empty object with the name Battery, at -4, 0.9, -3. Pull BatteryModel onto it, and set the model to 0, 0, 0.",
          "GameObject ▸ Create Empty",
        ],
        [
          "Select Battery, and add a Sphere Collider with Is Trigger.",
          "Component ▸ Physics ▸ Sphere Collider",
        ],
        [
          "Add a text with the name Score, with Pos X 0 and Pos Y 150. If Unity asks for TMP Essentials, press Import. On the Canvas, choose Scale With Screen Size.",
          "GameObject ▸ UI ▸ Text - TextMeshPro",
        ],
        [
          "In Scripts, make the scripts Score and Battery. Write Score first.",
          editor("Score"),
          whole("6-s1", "Score"),
        ],
        [
          "Write Battery. It turns by 120 degrees in a second, and disappears when Bolt touches it.",
          editor("Battery"),
          whole("6-s1", "Battery"),
        ],
        [
          "Pull each script onto its object. Pull Battery into a new folder Prefabs, and place two more: 3, 2.9, 3 and -3, 0.9, 29.",
          project("Prefabs ▸ Battery"),
        ],
        [
          "Save, press Play, and collect two of them.",
          SAVE,
          { see: "The text says 2 / 3." },
        ],
      ],
      "Put one battery at a place that can only be reached with a jump from the platform. Is it fun, or only annoying?",
      [
        [
          "“NullReferenceException” at a battery.",
          "Score is not on the text, so Instance is empty.",
        ],
        [
          "Only the model turns strangely.",
          "The model is not at 0, 0, 0 below Battery, so it goes in a circle.",
        ],
      ],
    ),
    quiz(
      "Why does the parent get the collider and the script, and not the model?",
      "The model can be replaced without losing them",
      ["Models cannot have colliders", "It makes the battery turn faster"],
      "The parent is the battery, and the model is only its look.",
      1,
    ),
  ),
  task(
    [
      "A guard that finds its way",
      "Let a guard hunt Bolt when it comes near, and go home when it is gone.",
      "An opponent does not have to be clever. It has to be understood: I came too close, and now it is coming.",
      "A red guard on the second island.",
    ],
    unity(
      "NavMeshSurface",
      ["Component", "Navigation", "NavMesh Surface"],
      "Packages/com.unity.ai.navigation@2.0/manual/index.html",
      [
        [
          "Select Island (1), add a NavMesh Surface, and press Bake. The blue area is where the guard can walk.",
          inspector("NavMeshSurface ▸ Bake"),
        ],
        [
          "Make an empty object with the name Guard, at 2, 0, 27. Pull GuardModel onto it, and set the model to 0, 0, 0.",
          "GameObject ▸ Create Empty",
        ],
        [
          "Give Guard a Nav Mesh Agent, and a Sphere Collider with Is Trigger. Set the Y of its Center to 0.7.",
          "Component ▸ Navigation ▸ Nav Mesh Agent",
        ],
        ["In Scripts, make a script with the name Guard.", NEW],
        [
          "Write it. Nearer than sight, it goes to Bolt, and otherwise home. The agent finds the way around everything.",
          editor("Guard"),
          whole("6-s2", "Guard"),
        ],
        [
          "Pull the script onto Guard, and Bolt into the field Prey.",
          inspector("Guard ▸ Prey"),
        ],
        [
          "Save, press Play, and go near it.",
          SAVE,
          {
            see: "The guard comes, and Bolt is back at the flag. Then the guard goes home.",
          },
        ],
      ],
      "Set Speed of the Nav Mesh Agent to 6. Bolt goes 5. Can anybody still win? A guard should be a little slower than the player.",
      [
        [
          "“SetDestination can only be called on an active agent”",
          "Guard does not stand on the blue area. Look at its place, and press Bake again.",
        ],
        [
          "After I moved a tree, the guard walks through it.",
          "The area is only calculated when you press Bake.",
        ],
      ],
    ),
    quiz(
      "What does Bake do?",
      "It calculates where the agents can walk",
      ["It makes the shadows softer", "It builds the finished game"],
      "The result is a map of the ground, which is stored with the scene.",
      1,
    ),
  ),
  task(
    [
      "Legs that walk",
      "Swing the arms and legs of Bolt with a script.",
      "Walking tells how fast somebody is, and how heavy. A sine is enough for a first version, and needs no animation program.",
      "A robot that walks, instead of gliding.",
    ],
    unity(
      "localEulerAngles",
      ["Code editor", "BoltSteps.cs", "localEulerAngles"],
      "ScriptReference/Transform-localEulerAngles.html",
      [
        [
          "Open Bolt and BoltModel in the Hierarchy, and select LegL. Set the X of its Rotation to 40, look at it, and set it back to 0.",
          row("Bolt ▸ BoltModel ▸ LegL"),
        ],
        ["In Scripts, make a script with the name BoltSteps.", NEW],
        [
          "Write it. way adds up how far Bolt has walked, and the sine makes a swing from it.",
          editor("BoltSteps"),
          whole("7-s1", "BoltSteps"),
        ],
        [
          "Look at the last four lines. The left leg and the right arm get the same sign.",
          editor("BoltSteps"),
        ],
        [
          "Pull the script onto BoltModel, because it looks for LegL among its own children. Save, and press Play.",
          project("Scripts ▸ BoltSteps"),
          {
            see: "Bolt walks with arms and legs, and spreads them in the air.",
          },
        ],
      ],
      "Change the 4 in Mathf.Sin to 8, and then to 2. With which number do the feet slide least?",
      [
        [
          "“NullReferenceException” in Update.",
          "The script is on Bolt, and not on BoltModel. So Find looks in the wrong place.",
        ],
        [
          "The legs go on swinging while Bolt stands.",
          "The swing has to be multiplied by the speed. At 0, nothing is left of it.",
        ],
      ],
    ),
    quiz(
      "Why does the swing follow the way, and not the time?",
      "The feet fit the ground at every speed",
      ["A sine does not know the time", "It saves memory"],
      "Twice as fast means twice as many steps.",
      3,
    ),
  ),
  task(
    [
      "Dust when it lands",
      "Let a little dust fly up when Bolt lands after a jump.",
      "Players feel weight when the world answers. Dust, sound and a small shake are the cheapest answers of all.",
      "Sixteen small clouds after each jump.",
    ],
    unity(
      "ParticleSystem.Emit",
      ["Inspector", "Particle System", "Play On Awake"],
      "ScriptReference/ParticleSystem.Emit.html",
      [
        [
          "Make a Particle System with the name Dust, pull it onto Bolt, and set its Position to 0, 0.1, 0.",
          "GameObject ▸ Effects ▸ Particle System",
        ],
        [
          "Switch off Looping and Play On Awake. Now it waits for a script.",
          inspector("Particle System ▸ Looping, Play On Awake"),
        ],
        [
          "Set Start Lifetime to 0.5, Start Speed to 2, and Start Size to 0.25.",
          inspector("Particle System ▸ Start Lifetime"),
        ],
        [
          "In BoltSteps, add the field dust and the time in the air.",
          editor("BoltSteps"),
          code("7-s2", "BoltSteps", "public ParticleSystem", "airTime"),
        ],
        [
          "In Update, ask for a landing: Bolt stands, and was longer than 0.3 seconds in the air.",
          editor("BoltSteps"),
          code("7-s2", "BoltSteps", "// Dust only", "airTime = body"),
        ],
        [
          "Select BoltModel, and pull Dust into its field. Save, press Play, and jump.",
          inspector("Bolt Steps ▸ Dust"),
          { see: "Dust flies up under its feet, but not after small steps." },
        ],
      ],
      "Set 0.3 to 0. Now dust comes with every small bump. A good effect is rare enough to mean something.",
      [
        ["Dust comes all the time.", "Looping and Play On Awake are still on."],
        [
          "The dust sticks to Bolt.",
          "Set Simulation Space to World. Then the clouds stay where they were born.",
        ],
      ],
    ),
    quiz(
      "Why is there a question about 0.3 seconds?",
      "Small bumps should not make dust",
      ["Particles need this time to load", "A jump always takes 0.3 seconds"],
      "On uneven ground, Bolt is in the air for tiny moments.",
      5,
    ),
  ),
  task(
    [
      "A goal and a clock",
      "Stop the time when Bolt reaches the last flag with all batteries.",
      "A time turns one round into many. People do not only want to finish, they want to be faster than yesterday.",
      "A clock, a goal, and a result.",
    ],
    unity(
      "TMP_Text",
      ["Inspector", "Goal", "Message"],
      "ScriptReference/Time-deltaTime.html",
      [
        [
          "Pull one more FlagModel into the scene, to 0, 0, 31. Give it a Box Collider with Is Trigger and a Size of 3, 3, 3.",
          project("Models ▸ FlagModel"),
        ],
        [
          "Select Canvas, and add a text with the name Clock: Pos X 0, Pos Y 110, Width 600.",
          "GameObject ▸ UI ▸ Text - TextMeshPro",
        ],
        ["In Scripts, make a script with the name Goal.", NEW],
        [
          "Write it. {time:0.0} shows one digit after the point.",
          editor("Goal"),
          whole("8-s1", "Goal"),
        ],
        [
          "Look at OnTriggerEnter. It asks three questions before you win: not yet won, everything collected, and really Bolt.",
          editor("Goal"),
        ],
        [
          "Pull the script onto the new flag, and Clock into the field Message.",
          inspector("Goal ▸ Message"),
        ],
        [
          "Save, press Play, and play the whole way.",
          SAVE,
          { see: "The clock stops, and shows your time." },
        ],
      ],
      "Let a friend play three rounds. Do they get faster? Then the way is clear, and the game is good to learn.",
      [
        [
          "The clock does not stop.",
          "A battery is still missing. Look at the number at the top.",
        ],
        [
          "The guard can win, too.",
          "The question for BoltLife is missing. The guard also touches the flag.",
        ],
      ],
    ),
    quiz(
      "What does {time:0.0} do with 12.3456?",
      "It shows 12.3",
      ["It shows 12.3456", "It shows 0.0"],
      "One digit after the point is enough for a clock.",
      4,
    ),
  ),
  task(
    [
      "A break",
      "Stop the game with P, and start again with R.",
      "The phone rings, or the cat sits on the keyboard. A game without a break is a game that people stop playing.",
      "A game that can wait.",
    ],
    unity(
      "Time.timeScale",
      ["Inspector", "Pause", "Message"],
      "ScriptReference/Time-timeScale.html",
      [
        [
          "Select Canvas, and add a text with the name Break: Pos X 0, Pos Y 20, Width 500. Write: Pause. R starts again.",
          "GameObject ▸ UI ▸ Text - TextMeshPro",
        ],
        [
          "Switch the text off with the box beside its name.",
          inspector("Break"),
        ],
        ["In Scripts, make a script with the name Pause.", NEW],
        [
          "Write it. P changes between break and game. R only works during a break.",
          editor("Pause"),
          whole("8-s2", "Pause"),
        ],
        [
          "Look at Stop. Before the scene is loaded again, timeScale goes back to 1.",
          editor("Pause"),
        ],
        [
          "Pull the script onto Canvas, and Break into its field. On Break itself, the script would sleep as long as the text is off.",
          inspector("Pause ▸ Message"),
        ],
        [
          "Save, press Play, and press P while you ride on the platform.",
          SAVE,
          { see: "Everything stands still. P goes on, and R begins again." },
        ],
      ],
      "Build the game as a program, with File, Build Profiles, Build. Or take the script BuildBolt from Unity 2D Starter Path with you.",
      [
        [
          "After R, nothing moves.",
          "timeScale is still 0. It is kept when a scene is loaded.",
        ],
        [
          "P does nothing.",
          "The script is on Break, which is switched off. Scripts on such objects do not run.",
        ],
      ],
    ),
    quiz(
      "Why is the script on the Canvas, and not on the text Break?",
      "Scripts on switched off objects do not run",
      ["Texts cannot have scripts", "The Canvas is larger"],
      "Break is off at the start, so it could never hear the key.",
      6,
    ),
  ),
];

export default lessonsOf("unity-3d-third-person-game", tasks);
