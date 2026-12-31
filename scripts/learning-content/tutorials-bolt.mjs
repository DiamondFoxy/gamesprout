// Tutorials: Unity 2D Starter Path. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Unity 6.3 on 1 January 2027 and filmed
// (scripts/videos/unity). The videos show the same steps in the same order.
import { scripts } from "./bolt.mjs";
import { lessonsOf } from "./code-lessons.mjs";

const U = "https://docs.unity3d.com/6000.3/Documentation/";
const PLAY = "Toolbar ▸ Play";
const SAVE = "File ▸ Save, and Toolbar ▸ Play";
const project = (more) => "Project ▸ " + more;
const row = (name) => "Hierarchy ▸ " + name;
const inspector = (more) => "Inspector ▸ " + more;
const editor = (name) => `Code editor ▸ ${name}.cs`;
const pre = [
  "Unity 6.3 with the template Universal 2D, and the project of this task. You can download it above the steps",
  "A code editor, such as Visual Studio Code. It is free",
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
      "Pictures in the scene",
      "Pull a night sky and a robot into an empty scene, and see them in the game.",
      "Everything in a Unity game lies in a scene. Whoever knows how things get there, and who lies in front of whom, can build any level.",
      "Bolt, a small robot, in front of a city at night.",
    ],
    unity(
      "Order in Layer",
      ["Inspector", "Sprite Renderer", "Order in Layer"],
      "Manual/sprite/renderer/renderer-landing.html",
      [
        [
          "Open the project, and look around. The Hierarchy shows what is in the scene, and the Project window shows the files. Click the folder Sprites.",
          project("Assets ▸ Sprites"),
        ],
        [
          "Pull Night from the Project window into the Scene window.",
          project("Night"),
        ],
        [
          "In the Inspector, set Position to 0, 0. Set Order in Layer to -10. Smaller numbers lie further behind.",
          inspector("Transform ▸ Position"),
        ],
        ["Pull Bolt into the scene, too.", project("Bolt")],
        [
          "Save with Ctrl+S, and press Play.",
          SAVE,
          {
            see: "The Game window shows Bolt in front of the city. Press Play again to stop.",
          },
        ],
      ],
      "Set Order in Layer of Bolt to -20. It disappears behind the night. Then set it back to 0.",
      [
        [
          "Bolt cannot be seen in the game.",
          "It is outside of the white frame, which is what the camera sees. Or its Order in Layer is smaller than the one of Night.",
        ],
        [
          "My changes are gone after the game.",
          "You made them while the game was running. Unity forgets these. Stop first, and then change something.",
        ],
      ],
    ),
    quiz(
      "A tree should stand in front of the house. The house has the order 2. What does the tree get?",
      "3",
      ["1", "-2"],
      "Larger numbers lie further in front.",
      3,
    ),
  ),
  task(
    [
      "Falling and standing",
      "Give the ground and the robot a body, so that Bolt falls and lands on its feet.",
      "Pictures are only paint. Physics needs bodies: one that moves, and one that stops it.",
      "Bolt falls from the sky, and stands on the ground.",
    ],
    unity(
      "Rigidbody 2D",
      ["Component", "Physics 2D", "Rigidbody 2D"],
      "Manual/2d-physics/rigidbody/rigidbody-2d-landing.html",
      [
        [
          "Pull Ground into the scene, and set its Position to 0, -4.",
          project("Ground"),
        ],
        [
          "Give it a body: choose Component, Physics 2D, Box Collider 2D.",
          "Component ▸ Physics 2D ▸ Box Collider 2D",
        ],
        [
          "Select Bolt, and add a Capsule Collider 2D. Set the X of its Size to 0.7, which is as wide as the robot.",
          "Component ▸ Physics 2D ▸ Capsule Collider 2D",
        ],
        [
          "Add a Rigidbody 2D. Now gravity pulls at Bolt. Set the Y of its Position to 2, so you can see it fall.",
          "Component ▸ Physics 2D ▸ Rigidbody 2D",
        ],
        [
          "In the Rigidbody 2D, open Constraints, and switch on Freeze Rotation.",
          inspector("Rigidbody 2D ▸ Constraints ▸ Freeze Rotation"),
        ],
        [
          "Save, and press Play.",
          SAVE,
          { see: "Bolt falls, and lands on its feet." },
        ],
      ],
      "Take the Box Collider 2D of the ground away for a moment: switch off the box beside its name. Bolt falls through the ground. Switch it on again.",
      [
        [
          "Bolt falls through the ground.",
          "One of both has no collider. Or you took a collider without 2D in its name. Those only work with each other.",
        ],
        [
          "The ground falls, too.",
          "It has a Rigidbody 2D. Only things that move need one.",
        ],
      ],
    ),
    quiz(
      "A stone wall should stop the player, and never move. What does it need?",
      "Only a Collider 2D",
      ["Only a Rigidbody 2D", "Neither of them"],
      "The collider stops others. Without a Rigidbody 2D, it stays where it is.",
      2,
    ),
  ),
  task(
    [
      "Your first script",
      "Write a script that moves Bolt with the arrow keys.",
      "A script tells a thing what to do. This one is short, and you will find its parts in nearly every game.",
      "Bolt walks to both sides.",
    ],
    unity(
      "InputAction",
      ["Assets", "Create", "MonoBehaviour Script"],
      "ScriptReference/Rigidbody2D-linearVelocity.html",
      [
        [
          "Make a folder with the name Scripts, and open it.",
          "Assets ▸ Create ▸ Folder",
        ],
        [
          "Make a new script in it, and call it BoltMover. The name has to be right at once, because it is also written in the script.",
          "Assets ▸ Create ▸ MonoBehaviour Script",
        ],
        [
          "Open it with a double click. Write the whole script. Awake finds the body of Bolt, and the action Move, which the template has made for you.",
          editor("BoltMover"),
          whole("2-s1", "BoltMover"),
        ],
        [
          "Look at FixedUpdate. It runs in step with the physics, 50 times in a second. It only changes the speed to the side, so falling still works.",
          editor("BoltMover"),
        ],
        [
          "Save the script. Back in Unity, pull it onto Bolt.",
          project("Scripts ▸ BoltMover"),
        ],
        [
          "Save the scene, and press Play. Use the arrow keys, or A and D.",
          SAVE,
          {
            see: "Bolt walks. Change Speed in the Inspector, and it gets faster.",
          },
        ],
      ],
      "While the game runs, set Speed to 12. It works at once, and is forgotten when you stop. This is good for trying things out.",
      [
        [
          "“The script class cannot be found.”",
          "The name of the file and the name behind class are different. Both must be BoltMover.",
        ],
        [
          "Nothing moves.",
          "Click into the Game window first. And look whether the script is on Bolt, not only in the folder.",
        ],
      ],
      "public makes a number visible in the Inspector. So somebody who does not write scripts can change it, too.",
    ),
    quiz(
      "Why does the script change linearVelocityX, and not the whole velocity?",
      "So that gravity can still change Y",
      ["Because Y is always 0", "Because it is faster to write"],
      "Y belongs to falling and jumping. Setting it to 0 in each step would stop both.",
      4,
    ),
  ),
  task(
    [
      "Jump",
      "Let Bolt jump with Space, but only from the floor.",
      "A jump is one line. The interesting part is the question when it is allowed.",
      "Jumps from the ground, and no second jump in the air.",
    ],
    unity(
      "ContactFilter2D",
      ["Code editor", "BoltMover.cs", "SetNormalAngle"],
      "ScriptReference/ContactFilter2D.html",
      [
        [
          "In BoltMover, add the number jump and the action leap, and find the action Jump in Awake.",
          editor("BoltMover"),
          code("2-s2", "BoltMover", "public float speed", "SetNormalAngle"),
        ],
        [
          "Look at the filter floor. It only counts touches from below, between 45 and 135 degrees.",
          editor("BoltMover"),
        ],
        [
          "Add Update above FixedUpdate. WasPressedThisFrame is only true in the first moment.",
          editor("BoltMover"),
          code("2-s2", "BoltMover", "void Update()", "linearVelocityY = jump"),
        ],
        ["Save, press Play, and press Space.", PLAY],
        [
          "Press Space again in the air.",
          PLAY,
          { see: "Nothing happens, because no floor is touched." },
        ],
      ],
      "Set Gravity Scale of the Rigidbody 2D to 2, and Jump to 13. The jump is as high as before, but feels faster. Take what you like better.",
      [
        [
          "Sometimes a jump is missed.",
          "The key is read in FixedUpdate. This runs less often than pictures are drawn, so short moments get lost. Read keys in Update.",
        ],
        [
          "Bolt climbs up walls.",
          "The filter is missing in IsTouching. Then a wall counts as a floor.",
        ],
      ],
    ),
    quiz(
      "Where do you ask whether a key was pressed in this moment?",
      "In Update",
      ["In FixedUpdate", "In Awake"],
      "Update runs once for each picture, so no short moment gets lost.",
      3,
    ),
  ),
  task(
    [
      "Platforms from one pattern",
      "Build a platform, make a prefab of it, and put three of them into the level.",
      "A level has hundreds of things. When each one is a copy, one change means hundreds of clicks. With a prefab, it is one.",
      "Three platforms that all follow one pattern.",
    ],
    unity(
      "Prefab",
      ["Project", "Prefabs", "Platform"],
      "Manual/Prefabs.html",
      [
        [
          "In Assets, make a folder with the name Prefabs.",
          "Assets ▸ Create ▸ Folder",
        ],
        [
          "Pull Platform into the scene, to -1, -1.2. Give it a Box Collider 2D.",
          "Component ▸ Physics 2D ▸ Box Collider 2D",
        ],
        [
          "Open the folder Prefabs, and pull Platform from the Hierarchy into it. Its name gets blue: it now belongs to a prefab.",
          row("Platform"),
        ],
        [
          "Pull the prefab into the scene two times: to 3.5, 0.4 and to 8, -0.8.",
          project("Prefabs ▸ Platform"),
        ],
        [
          "Click the prefab in the folder, and set the X of its Scale to 1.2.",
          inspector("Transform ▸ Scale"),
          { see: "All three platforms get wider." },
        ],
        ["Save, press Play, and jump onto them.", SAVE],
      ],
      "Change the Color of one platform in the scene, and then the Color of the prefab. The one that you changed keeps its own color. Everything else follows the pattern.",
      [
        [
          "Only one platform changes.",
          "You changed the one in the scene, and not the prefab in the folder.",
        ],
        [
          "Bolt hits its head.",
          "The platform hangs too low. Bolt is about 1.3 units high, and jumps about 4 units.",
        ],
      ],
    ),
    quiz(
      "80 coins should be a little smaller. All come from one prefab. What do you do?",
      "Change the prefab once",
      ["Change all 80 coins", "Delete them, and make new ones"],
      "All coins follow their pattern.",
      5,
    ),
  ),
  task(
    [
      "A camera that follows",
      "Make the level longer, and let the camera follow Bolt softly.",
      "Most games are larger than the screen. A camera that follows too hard makes people dizzy, so it should brake softly.",
      "A level of two screens, and a camera that glides along.",
    ],
    unity(
      "LateUpdate",
      ["Code editor", "CameraFollow.cs", "LateUpdate"],
      "ScriptReference/Vector3.SmoothDamp.html",
      [
        [
          "Select Ground, duplicate it with Ctrl+D, and set the X of the new one to 20.",
          "Edit ▸ Duplicate",
        ],
        [
          "In the Hierarchy, pull Night onto Main Camera. It is a child now, and goes wherever the camera goes.",
          row("Night"),
        ],
        [
          "In the folder Scripts, make a script with the name CameraFollow.",
          "Assets ▸ Create ▸ MonoBehaviour Script",
        ],
        [
          "Write the script. Mathf.Max stops the camera at 0, so nobody sees the empty part on the left.",
          editor("CameraFollow"),
          whole("3-s2", "CameraFollow"),
        ],
        [
          "Pull the script onto Main Camera. Select the camera, and pull Bolt from the Hierarchy into the field Target.",
          inspector("Camera Follow ▸ Target"),
        ],
        [
          "Select Bolt, and set Interpolate to Interpolate. The body moves 50 times in a second, and Unity fills in the pictures between.",
          inspector("Rigidbody 2D ▸ Interpolate"),
        ],
        [
          "Save, press Play, and walk to the right.",
          SAVE,
          { see: "The camera follows, and the moon stays in its place." },
        ],
      ],
      "Set Time of the camera to 0, and then to 1. At 0 it is stiff, and at 1 it is late. Good values are often between 0.1 and 0.3.",
      [
        [
          "“UnassignedReferenceException: target”",
          "The field Target is empty. Pull Bolt into it.",
        ],
        [
          "Everything is blue.",
          "The Z of the camera is 0. It has to stand in front of the scene, at -10.",
        ],
      ],
    ),
    quiz(
      "Why does the camera move in LateUpdate?",
      "Because Bolt has already moved then",
      [
        "Because it needs less power",
        "Because Update is forbidden for cameras",
      ],
      "Otherwise the camera sometimes looks at the place of the last picture, and trembles.",
      4,
    ),
  ),
  task(
    [
      "Collect batteries",
      "Put batteries into the level that disappear when Bolt touches them.",
      "Coins, hearts, keys and doors all work like this: something notices that the player is there.",
      "Three batteries that can be collected.",
    ],
    unity(
      "OnTriggerEnter2D",
      ["Inspector", "Circle Collider 2D", "Is Trigger"],
      "ScriptReference/MonoBehaviour.OnTriggerEnter2D.html",
      [
        ["Select Bolt, and set its Tag to Player.", inspector("Tag ▸ Player")],
        [
          "Pull Battery into the scene, to -1, -0.2. Add a Circle Collider 2D, and switch on Is Trigger. Then things can go through it, but it is noticed.",
          inspector("Circle Collider 2D ▸ Is Trigger"),
        ],
        [
          "In Scripts, make a script with the name Battery.",
          "Assets ▸ Create ▸ MonoBehaviour Script",
        ],
        [
          "Write it. return ends the function at once, when it was not the player.",
          editor("Battery"),
          whole("4-s1", "Battery"),
        ],
        [
          "Pull the script onto the battery. Pull the battery into the folder Prefabs, and put two more into the scene: 3.5, 1.5 and 8, 0.3.",
          project("Prefabs ▸ Battery"),
        ],
        [
          "Save, press Play, and jump to a battery.",
          SAVE,
          { see: "It disappears." },
        ],
      ],
      "Switch Is Trigger off for a moment. Bolt bumps into the battery, and it stays, because OnTriggerEnter2D is not called any more.",
      [
        [
          "Nothing happens.",
          "Is Trigger is off, or Bolt does not have the tag Player.",
        ],
        [
          "“Tag is not defined.”",
          "The tag in the script is written differently. Player begins with a large P.",
        ],
      ],
    ),
    quiz(
      "A door should notice the player, but not stop anybody. What does its collider need?",
      "Is Trigger",
      ["A Rigidbody 2D", "The tag Player"],
      "A trigger notices others, and lets them through.",
      2,
    ),
  ),
  task(
    [
      "Count and show",
      "Show on the screen how many batteries are collected, and how many there are.",
      "Players want to know how far they are. A number is the shortest answer.",
      "A text that says 2 / 3.",
    ],
    unity(
      "Canvas",
      ["GameObject", "UI", "Text - TextMeshPro"],
      "Manual/class-CanvasScaler.html",
      [
        [
          "Choose GameObject, UI, Text - TextMeshPro. The first time, Unity asks for TMP Essentials. Press Import, and close the window. Call the text Batteries.",
          "GameObject ▸ UI ▸ Text - TextMeshPro",
        ],
        [
          "Set Pos X to 0, and Pos Y to 150.",
          inspector("Rect Transform ▸ Pos X, Pos Y"),
        ],
        [
          "Select Canvas, and set UI Scale Mode to Scale With Screen Size.",
          inspector("Canvas Scaler ▸ UI Scale Mode"),
        ],
        [
          "In Scripts, make a script with the name BatteryCounter.",
          "Assets ▸ Create ▸ MonoBehaviour Script",
        ],
        [
          "Write it. Awake counts all batteries by itself. Instance lets other scripts find the counter.",
          editor("BatteryCounter"),
          whole("4-s2", "BatteryCounter"),
        ],
        [
          "In Battery, tell the counter before the battery disappears.",
          editor("Battery"),
          code("4-s2", "Battery", "BatteryCounter", "Destroy"),
        ],
        [
          "Pull BatteryCounter onto the text Batteries. Save, and press Play.",
          SAVE,
          { see: "0 / 3, and one more with each battery." },
        ],
      ],
      "Put a fourth battery into the scene. The text says 0 / 4, and you did not change a single line.",
      [
        [
          "“NullReferenceException” when a battery is touched.",
          "The counter is not on the text, so Instance is empty.",
        ],
        [
          "The text is not there.",
          "Look at the Game window, not at the Scene window. In the Scene window, the canvas is very large.",
        ],
      ],
    ),
    quiz(
      "Why does the counter count the batteries itself?",
      "The number is right in every level",
      [
        "Counting is faster than writing 3",
        "Unity does not allow numbers in scripts",
      ],
      "A number that is written by hand is wrong as soon as the level changes.",
      5,
    ),
  ),
  task(
    [
      "A flip book",
      "Let Bolt breathe while it stands, and run with moving legs.",
      "An animation is nothing but pictures, one after the other. When you have made it yourself once, the large tools are easy to understand.",
      "A robot that breathes and runs.",
    ],
    unity(
      "Sprite[]",
      ["Inspector", "Bolt Look", "Idle"],
      "ScriptReference/SpriteRenderer-sprite.html",
      [
        [
          "In Sprites, open BoltSheet with the small triangle. The sheet is already cut into 12 pictures. For a sheet of your own, set Sprite Mode to Multiple, and cut it in the Sprite Editor.",
          project("Sprites ▸ BoltSheet"),
        ],
        [
          "In Scripts, make a script with the name BoltLook.",
          "Assets ▸ Create ▸ MonoBehaviour Script",
        ],
        [
          "Write it. Sprite[] is a list of pictures, and there are two of them.",
          editor("BoltLook"),
          whole("5-s1", "BoltLook"),
        ],
        [
          "Look at the line with book.Length. The time chooses the picture, and % brings it back to the first one.",
          editor("BoltLook"),
        ],
        [
          "Pull the script onto Bolt, and select Bolt.",
          project("Scripts ▸ BoltLook"),
        ],
        [
          "Mark Idle_0 to Idle_3 with Shift, and pull them onto the name Idle in the Inspector. Do the same with Run_0 to Run_5 and Run.",
          inspector("Bolt Look ▸ Idle"),
        ],
        [
          "Save, and press Play.",
          SAVE,
          { see: "Bolt breathes, and its legs move when it runs." },
        ],
      ],
      "Change the 12 to 4, and then to 30. When do the feet fit the ground best?",
      [
        [
          "“DivideByZeroException”",
          "One of the lists is empty. Then its Length is 0.",
        ],
        [
          "The Inspector shows something else while I mark the pictures.",
          "Click the small lock at the top right of the Inspector while Bolt is selected. Open it again afterwards.",
        ],
      ],
      "Unity has a larger tool for this, the Animator. It is good for many animations that blend into each other. For a few pictures, a list is enough.",
    ),
    quiz(
      "A list has 4 pictures. Which one is shown when the number is 6?",
      "Number 2, because 6 % 4 is 2",
      ["None, because there are only 4", "Number 4, the last one"],
      "% gives what is left after dividing. So it starts again from the beginning.",
      4,
    ),
  ),
  task(
    [
      "Look and jump",
      "Let Bolt look to the side where it goes, and give it pictures for the jump.",
      "Players believe a figure when its picture fits what it does. Two lines can be enough.",
      "Bolt turns around, and pulls up its legs in the air.",
    ],
    unity(
      "flipX",
      ["Code editor", "BoltLook.cs", "flipX"],
      "ScriptReference/SpriteRenderer-flipX.html",
      [
        [
          "In BoltLook, add a third list with the name air.",
          editor("BoltLook"),
          code(
            "5-s2",
            "BoltLook",
            "public Sprite[] idle",
            "public Sprite[] air",
          ),
        ],
        [
          "At the end of Update, choose the pictures for the air. The speed says whether Bolt goes up or down.",
          editor("BoltLook"),
          code("5-s2", "BoltLook", "// In the air", "air["),
        ],
        [
          "Below it, turn the picture around. This only happens while Bolt runs, so it keeps looking to the last side.",
          editor("BoltLook"),
          code("5-s2", "BoltLook", "// Bolt looks", "flipX"),
        ],
        [
          "Select Bolt, mark Jump_0 and Jump_1, and pull them onto the name Air.",
          inspector("Bolt Look ▸ Air"),
        ],
        [
          "Save, press Play, run to both sides, and jump.",
          SAVE,
          {
            see: "Bolt looks where it goes, and has its own pictures in the air.",
          },
        ],
      ],
      "Delete if (runs) for a moment. When Bolt stops, it always looks to the right. This is why the question is there.",
      [
        [
          "“IndexOutOfRangeException”",
          "The list Air needs two pictures. Look at the number beside its name.",
        ],
        [
          "Bolt trembles between two pictures while it stands.",
          "The limit of 0.5 is missing. A body that stands still has a tiny speed now and then.",
        ],
      ],
    ),
    quiz(
      "Why is flipX only changed while Bolt runs?",
      "So that it keeps looking to the last side when it stops",
      ["Because flipX is slow", "Because it cannot turn in the air"],
      "When it stands, its speed is 0, and this says nothing about a side.",
      3,
    ),
  ),
  task(
    [
      "Something that rolls",
      "Build a roller with spikes that goes there and back, and turns as it rolls.",
      "A danger that moves in a clear pattern is fair: players can watch it, and find the right moment.",
      "A roller that watches over a part of the way.",
    ],
    unity(
      "Mathf.PingPong",
      ["Inspector", "Roller", "Way"],
      "ScriptReference/Mathf.PingPong.html",
      [
        [
          "Pull Roller into the scene, to 14, -2.4. Give it a Circle Collider 2D.",
          "Component ▸ Physics 2D ▸ Circle Collider 2D",
        ],
        [
          "In Scripts, make a script with the name Roller.",
          "Assets ▸ Create ▸ MonoBehaviour Script",
        ],
        [
          "Write it. PingPong counts from 0 to a number and back. Minus way, it goes to both sides of the start.",
          editor("Roller"),
          whole("6-s1", "Roller"),
        ],
        [
          "Look at Rotate. The further it has moved, the further it turns. 115 fits a wheel with a radius of half a unit.",
          editor("Roller"),
        ],
        [
          "Pull the script onto the roller, and set Way to 3.",
          inspector("Roller ▸ Way"),
        ],
        [
          "Save, press Play, and go to the roller.",
          SAVE,
          { see: "It rolls there and back, and pushes Bolt." },
        ],
      ],
      "Set Speed to 5. Is it still fair? A good test: can somebody who has never seen it get past at the second try?",
      [
        [
          "It slides, but does not turn.",
          "The line with Rotate comes after the place was changed. before has to be read above it.",
        ],
        [
          "It floats.",
          "Its Y is wrong. The ground ends at -3, and the roller is 1.2 high. So its middle is at -2.4.",
        ],
      ],
    ),
    quiz(
      "A guard should walk between two points for ever. What helps?",
      "Mathf.PingPong",
      ["Mathf.Max", "Destroy"],
      "It counts up and down again and again.",
      3,
    ),
  ),
  task(
    [
      "Hurt, and try again",
      "Bring Bolt back to the start when it touches the roller, and protect it for a moment.",
      "Losing is part of a game. But it should be quick and clear, so that people want to try again at once.",
      "Bolt comes back to the start, and blinks.",
    ],
    unity(
      "Time.time",
      ["Code editor", "BoltLife.cs", "Hurt"],
      "ScriptReference/Time-time.html",
      [
        [
          "In Scripts, make a script with the name BoltLife.",
          "Assets ▸ Create ▸ MonoBehaviour Script",
        ],
        [
          "Write it. Hurt does nothing while Bolt is safe. Otherwise it goes back to the start, and is safe for one and a half seconds.",
          editor("BoltLife"),
          whole("6-s2", "BoltLife"),
        ],
        [
          "Look at look.enabled. While Bolt is safe, it is switched on and off 12 times in a second.",
          editor("BoltLife"),
        ],
        [
          "In Roller, add OnTriggerStay2D at the end. It runs as long as somebody is inside.",
          editor("Roller"),
          code("6-s2", "Roller", "void OnTriggerStay2D", "Hurt"),
        ],
        [
          "Pull BoltLife onto Bolt. Select Roller, and switch on Is Trigger.",
          inspector("Circle Collider 2D ▸ Is Trigger"),
        ],
        [
          "Save, press Play, and run into the roller.",
          SAVE,
          { see: "Bolt stands at the start, and blinks." },
        ],
      ],
      "Walk off the left end of the ground. Bolt falls, and comes back, too. Find the line that does this.",
      [
        [
          "“NullReferenceException” at the roller.",
          "BoltLife is not on Bolt, so GetComponent finds nothing.",
        ],
        [
          "Bolt stays invisible.",
          "The line with look.enabled has to be in Update, not in Hurt.",
        ],
      ],
    ),
    quiz(
      "What is the time without danger good for?",
      "Nobody is hurt many times by one touch",
      ["The game needs a break", "The picture has to be loaded again"],
      "A touch lasts many steps. Without protection, each of them would hurt.",
      2,
    ),
  ),
  task(
    [
      "Light in the dark",
      "Make the world dark, and give Bolt a lamp.",
      "Light leads the eye. It makes flat pictures deep, and tells players what is important.",
      "A dark level with a warm circle of light around Bolt.",
    ],
    unity(
      "Light 2D",
      ["GameObject", "Light", "Spot Light 2D"],
      "Manual/urp/Lights-2D-intro.html",
      [
        [
          "Select Global Light 2D, and set Intensity to 0.35.",
          inspector("Light 2D ▸ Intensity"),
        ],
        [
          "Choose GameObject, Light, Spot Light 2D, and call it Lamp.",
          "GameObject ▸ Light ▸ Spot Light 2D",
        ],
        [
          "Pull Lamp onto Bolt in the Hierarchy. Set its Position to 0, 0. This is the middle of Bolt now.",
          row("Lamp"),
        ],
        [
          "Set the Outer of its Radius to 5, and its Intensity to 1.5.",
          inspector("Light 2D ▸ Intensity"),
        ],
        [
          "Save, press Play, and walk through the night.",
          SAVE,
          { see: "The light goes along with Bolt." },
        ],
      ],
      "Give the prefab Battery a light of its own: open it with a double click, and add a small Spot Light 2D. Now the batteries glow in the dark.",
      [
        [
          "Everything stays bright.",
          "Only pictures with the material Sprite-Lit-Default react to light. The template Universal 2D uses it by itself.",
        ],
        [
          "The lamp stays behind.",
          "It is not a child of Bolt. In the Hierarchy, it has to stand further to the right, below Bolt.",
        ],
      ],
    ),
    quiz(
      "Why is Lamp a child of Bolt?",
      "So that it goes wherever Bolt goes",
      ["So that it is brighter", "Because lights are not allowed alone"],
      "Children move with their parent.",
      3,
    ),
  ),
  task(
    [
      "Sparks as a reward",
      "Let sparks fly when a battery is collected.",
      "A good answer to a good action makes people smile. Experts call this juice.",
      "Fourteen sparks for each battery.",
    ],
    unity(
      "Particle System",
      ["GameObject", "Effects", "Particle System"],
      "Manual/class-ParticleSystem.html",
      [
        [
          "Choose GameObject, Effects, Particle System, and call it Sparks.",
          "GameObject ▸ Effects ▸ Particle System",
        ],
        [
          "Set Duration to 0.1, and switch off Looping.",
          inspector("Particle System ▸ Duration, Looping"),
        ],
        [
          "Set Start Lifetime to 0.6, Start Size to 0.2, and Gravity Modifier to 1.",
          inspector("Particle System ▸ Start Lifetime"),
        ],
        [
          "Set Stop Action to Destroy. So nothing stays behind.",
          inspector("Particle System ▸ Stop Action"),
        ],
        [
          "Pull Sparks into the folder Prefabs, and delete the one in the scene.",
          project("Prefabs"),
        ],
        [
          "In Battery, add the field sparks, and one line that makes them. Emit throws 14 at once.",
          editor("Battery"),
          whole("7-s2", "Battery"),
        ],
        [
          "Click the prefab Battery, and pull the prefab Sparks into its field Sparks.",
          inspector("Battery ▸ Sparks"),
        ],
        [
          "Save, press Play, and collect a battery.",
          SAVE,
          { see: "Sparks fly up, and fall down." },
        ],
      ],
      "Set the number to 100, and then to 3. More is not always better. Which number feels like a small reward?",
      [
        [
          "“UnassignedReferenceException: sparks”",
          "You pulled Sparks into one battery of the scene, but the others have none. Do it in the prefab.",
        ],
        [
          "The sparks stay in the Hierarchy.",
          "Stop Action is not Destroy, or Looping is still on.",
        ],
      ],
    ),
    quiz(
      "The sparks should clean up after themselves. What do you set?",
      "Stop Action to Destroy",
      ["Start Size to 0", "Looping on"],
      "Then Unity deletes the object when the last spark is gone.",
      4,
    ),
  ),
  task(
    [
      "The way out",
      "Build a door that ends the game when all batteries are collected.",
      "A game needs an end. It gives everything before it a meaning.",
      "A door, a message, and a new game with Enter.",
    ],
    unity(
      "SceneManager",
      ["Code editor", "Door.cs", "LoadScene"],
      "ScriptReference/SceneManagement.SceneManager.LoadScene.html",
      [
        [
          "Pull Door into the scene, to 26, -2. Add a Box Collider 2D, and switch on Is Trigger.",
          inspector("Box Collider 2D ▸ Is Trigger"),
        ],
        [
          "Select Canvas, and add another text. Call it Message, set Pos X to 0, Pos Y to 40 and Width to 400, and write: You win! Press Enter. Then switch it off with the box beside its name.",
          "GameObject ▸ UI ▸ Text - TextMeshPro",
        ],
        [
          "In Scripts, make a script with the name Door.",
          "Assets ▸ Create ▸ MonoBehaviour Script",
        ],
        [
          "Write it. Two questions come first: is it the player, and is everything collected?",
          editor("Door"),
          whole("8-s1", "Door"),
        ],
        [
          "Look at Time.timeScale. 0 stops everything that moves, and 1 lets it go on. LoadScene begins the scene from the start.",
          editor("Door"),
        ],
        [
          "Pull the script onto the door. Select the door, and pull Message into its field.",
          inspector("Door ▸ Message"),
        ],
        [
          "Save, press Play, and win.",
          SAVE,
          { see: "The message appears, and Enter starts a new game." },
        ],
      ],
      "Go to the door without all batteries. Nothing happens. How could the game tell the player why?",
      [
        [
          "After Enter, nothing moves.",
          "timeScale is still 0. It has to be 1 before the scene is loaded.",
        ],
        [
          "The message is there from the start.",
          "It is still switched on. The box beside its name has to be empty.",
        ],
      ],
    ),
    quiz(
      "What does Time.timeScale = 0 do?",
      "Everything that depends on time stands still",
      ["The game is closed", "The scene begins again"],
      "Update still runs, so the game can wait for a key.",
      5,
    ),
  ),
  task(
    [
      "Your own program",
      "Build a Windows game of your project that runs without Unity.",
      "A game is finished when somebody else can play it. With a menu entry of your own, this takes one click.",
      "A folder with Bolt.exe that you can send to friends.",
    ],
    unity(
      "BuildPipeline",
      ["Bolt", "Build for Windows"],
      "ScriptReference/BuildPipeline.BuildPlayer.html",
      [
        [
          "In Scripts, make a script with the name BuildBolt.",
          "Assets ▸ Create ▸ MonoBehaviour Script",
        ],
        [
          "Write it. #if UNITY_EDITOR keeps it out of the finished game, because only Unity itself needs it.",
          editor("BuildBolt"),
          whole("8-s2", "BuildBolt"),
        ],
        [
          "Back in Unity, there is a new menu with the name Bolt. Choose Build for Windows, and wait a minute or two.",
          "Bolt ▸ Build for Windows",
        ],
        [
          "In the folder of the project, open Builds, and start Bolt.exe.",
          "File Explorer ▸ Builds ▸ Bolt",
          { see: "Your game runs in its own window. Alt+F4 closes it." },
        ],
      ],
      "Copy the folder Builds to another place, and start the game there. It has to work, because this is how your friends get it.",
      [
        [
          "The menu does not appear.",
          "There is an error in one of the scripts. Look into the Console, and repair the first red line.",
        ],
        [
          "It starts here, but not at my friend's.",
          "Send the whole folder, not only Bolt.exe. The pictures and scripts lie beside it.",
        ],
      ],
      "You can also build without a script: File, Build Profiles, Build.",
    ),
    quiz(
      "What do you send to a friend who wants to play?",
      "The whole folder Builds",
      ["Only Bolt.exe", "The folder Assets"],
      "The program needs the files beside it.",
      4,
    ),
  ),
];

export default lessonsOf("unity-2d-starter-path", tasks);
