// Tutorials: Cutscenes in Godot. Shorthand is documented in common.mjs, and `second` is
// the other task of a lesson. Every step was done in Godot 4.8 on 28 December 2026 and
// filmed (scripts/videos/godot). The videos show the same steps in the same order.
import * as c from "./cutscenes.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const TWEEN = "classes/class_tween.html";
const CAMERA = "classes/class_camera3d.html";
const ANIMATION = "tutorials/animation/introduction.html";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const inspector = (path) => "Inspector ▸ " + path;
const attach = (name) => `Scene dock ▸ ${name} ▸ Attach Script`;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You can add nodes, write a short script and run a scene, for example from Godot 4 Fundamentals",
];
/** The lines of a script, counted from 1. */
const code = (text, from, to = from) => ({
  code: [
    "gdscript",
    text
      .split("\n")
      .slice(from - 1, to)
      .join("\n"),
  ],
});
const godot = (name, at, docs, steps, check, mistakes, more = {}) => ({
  ...{ name, at: [at], panel: at[0], docs: D + docs, steps, check, mistakes },
  ...more,
});
const quiz = (question, right, wrong, why, place = 2) => [
  "choice",
  question,
  [right, ...wrong],
  0,
  why,
  place,
];
const end = (task, file) => c.projects[task].end[file];
const cut = end("1-s1", "main.gd");
const shots = end("1-s2", "main.gd");
const dolly = end("2-s1", "main.gd");
const soft = end("2-s2", "camera.gd");
const walks = end("4-s1", "robot.gd");
const turns = end("4-s2", "robot.gd");
const together = end("4-s2", "main.gd");
const talk = end("5-s1", "main.gd");
const curtain = end("6-s1", "main.gd");
const night = end("6-s2", "main.gd");
const heavy = end("7-s2", "main.gd");
const plays = end("8-s1", "robot.gd");
const starts = end("8-s1", "main.gd");
const skips = end("8-s2", "main.gd");
const MAIN = "Script ▸ main.gd";
const ROBOT = "Script ▸ robot.gd";

const course = {
  "cutscenes-in-godot-1": {
    task: "Cut to another camera",
    goal: "Show a robot from far away, and cut to its face after two seconds.",
    why: "A cut is the oldest and strongest tool of a film. The first picture says where we are, and the second one says who matters.",
    result: "A scene with two shots and one cut.",
    godot: godot(
      "make_current",
      ["Script", "main.gd", "make_current"],
      CAMERA + "#class-camera3d-method-make-current",
      [
        [
          "Look at the cameras Wide and Close. Press F6.",
          RUN,
          { see: "Only the wide picture is shown." },
        ],
        ["Attach a script without a template to Main.", attach("Main")],
        [
          "Show the wide camera, wait, and switch to the close one.",
          MAIN + " ▸ _ready",
          code(cut, 3, 6),
        ],
        ["Write the function that waits.", MAIN + " ▸ wait", code(cut, 8, 9)],
        [
          "Press F6.",
          RUN,
          { see: "After two seconds, the face fills the picture." },
        ],
      ],
      "The change happens from one picture to the next, without any movement between them.",
      [
        [
          "The close picture is there at once.",
          "The word await is missing before wait. Without it, the script does not stop.",
        ],
        [
          "Red text: Function wait() not found.",
          "The function wait has to stand in the same script, and without a space before func.",
        ],
      ],
    ),
    q: quiz(
      "What does await do in this script?",
      "It stops this function until the other one is done",
      [
        "It stops the whole game, with sound and movement",
        "It makes the next line run two times",
      ],
      "The rest of the game goes on. Only this function waits.",
      0,
    ),
    second: {
      task: "Build three shot sizes",
      goal: "Add a medium shot, and lead the eye in three cuts to the face.",
      why: "Each size of a shot has a job. Wide shows the place, medium shows what somebody does, and close shows what somebody feels.",
      result: "A wide, a medium and a close shot of the same robot.",
      godot: godot(
        "Fov",
        ["Inspector", "Camera3D", "Fov"],
        CAMERA + "#class-camera3d-property-fov",
        [
          [
            "Look at the cameras Wide and Close in the Scene dock.",
            "Scene dock",
          ],
          [
            "Add a Camera3D to Main and name it Medium. Set its Position to 0, 1.35 and 3.4.",
            "Scene dock ▸ Main ▸ +",
          ],
          ["Set its Fov to 40.", inspector("Fov")],
          ["Select Close and set its Fov to 26.", inspector("Fov")],
          [
            "Put the medium shot between both others.",
            MAIN + " ▸ _ready",
            code(shots, 6, 7),
          ],
          [
            "Press F6.",
            RUN,
            { see: "Yard, robot, face. Each cut brings you closer." },
          ],
        ],
        "In each shot, the robot is clearly larger than in the one before.",
        [
          [
            "The new camera shows only grass or sky.",
            "Its rotation has to be 0, and its Z has to be positive. A camera looks along minus Z.",
          ],
          [
            "The face looks round and strange.",
            "The Fov is large and the camera is very near. Move it back, and use a small Fov.",
          ],
        ],
      ),
      q: quiz(
        "Which shot shows best that somebody is afraid?",
        "A close-up of the face",
        ["A wide shot of the whole yard", "A medium shot from behind"],
        "Feelings are seen in the face, so the face has to be large.",
        1,
      ),
    },
  },

  "cutscenes-in-godot-2": {
    task: "Move in softly",
    goal: "Let the camera glide to the robot, with a soft start and a soft stop.",
    why: "A slow movement towards somebody builds tension. But only when nobody notices the camera itself.",
    result: "A camera that comes closer in three seconds, without a jerk.",
    godot: godot(
      "set_trans and set_ease",
      ["Script", "main.gd", "create_tween"],
      TWEEN,
      [
        ["Attach a script without a template to Main.", attach("Main")],
        [
          "Move the camera with a tween, in three seconds.",
          MAIN + " ▸ _ready",
          code(c.dollyPlain, 3, 5),
        ],
        [
          "Press F6.",
          RUN,
          { see: "The camera moves, but starts and stops suddenly." },
        ],
        [
          "Make the movement soft at both ends.",
          MAIN + " ▸ _ready",
          code(dolly, 4),
        ],
        [
          "Press F6 again.",
          RUN,
          { see: "The camera gets faster slowly, and comes to rest slowly." },
        ],
      ],
      "Watch only the first and the last half second. There is no jerk.",
      [
        [
          "The camera goes through the robot.",
          "The goal is too near. Keep at least two metres to a face.",
        ],
        [
          "Nothing moves.",
          "The name after the dollar sign has to be the same as the name of the camera in the Scene dock.",
        ],
      ],
      {
        notes:
          "This movement is called a dolly. A zoom looks similar, but there only the Fov changes and the camera stays. The Cinematics Lab of this app shows both beside each other.",
      },
    ),
    q: quiz(
      "What does EASE_IN_OUT do?",
      "It makes the start and the end soft",
      [
        "It makes the whole movement slower",
        "It moves the camera in and out again",
      ],
      "The movement takes just as long. Only the speed on the way changes.",
      0,
    ),
    second: {
      task: "Follow somebody",
      goal: "Let the camera look at a walking robot, like a calm person would do.",
      why: "When somebody moves, the camera should help the player to see it. If it follows too well, it makes people dizzy.",
      result:
        "A camera that turns with the robot, a little later than he does.",
      godot: godot(
        "look_at",
        ["Script", "camera.gd", "look_at"],
        "classes/class_node3d.html#class-node3d-method-look-at",
        [
          [
            "Press F6.",
            RUN,
            { see: "Bolt walks out of the picture on both sides." },
          ],
          [
            "Attach a script to Camera. Look at the chest of Bolt in every picture.",
            attach("Camera"),
            code(c.looksAt, 3, 4),
          ],
          [
            "Press F6.",
            RUN,
            { see: "Bolt stays in the middle, but the turns are hard." },
          ],
          [
            "Remember the point that was seen last, and move it only a part of the way.",
            "Script ▸ camera.gd ▸ _process",
            code(soft, 3, 8),
          ],
          [
            "Press F6.",
            RUN,
            { see: "The camera follows softly, and never jerks." },
          ],
        ],
        "When Bolt turns around, he moves away from the middle for a moment, and then comes back.",
        [
          [
            "The camera follows much too late.",
            "Make the 2.5 larger. With 8, it is nearly hard again.",
          ],
          [
            "Red text about look_at and the same position.",
            "The camera stands exactly at the point that it should look at. Move it away.",
          ],
        ],
      ),
      q: quiz(
        "Why does the camera not look straight at Bolt?",
        "A small delay feels like a person behind the camera",
        [
          "look_at is too slow for moving things",
          "The robot would become too large in the picture",
        ],
        "It also hides small, hard turns.",
        2,
      ),
    },
  },

  "cutscenes-in-godot-3": {
    task: "Fly with keyframes",
    goal: "Record a camera flight with two keys, without any code.",
    why: "In the Animation panel you see the time as a line. You can move a key with the mouse until it feels right, and artists can do it, too.",
    result:
      "A flight of four seconds, from the side to the front of the robot.",
    godot: godot(
      "Key of Position",
      ["Inspector", "Transform", "Position", "Key"],
      ANIMATION,
      [
        [
          "Select Moves. The panel below shows the empty animation called scene.",
          "Scene dock ▸ Moves",
          { see: "A line of five seconds, without a key." },
        ],
        [
          "Select Camera. Click the key beside Position, and press Create.",
          inspector("Transform ▸ Position ▸ Key"),
          { see: "A new track with a first diamond at 0." },
        ],
        [
          "Go to 4 seconds. Set Position to 1.5, 1.6 and 3.4.",
          "Animation panel ▸ Time",
        ],
        [
          "Click the key beside Position again.",
          inspector("Transform ▸ Position ▸ Key"),
          { see: "A second diamond at 4." },
        ],
        [
          "Press F6.",
          RUN,
          { see: "The camera flies from the left side to the front." },
        ],
      ],
      "Pull the blue line through the time. The camera moves in the 3D view, too.",
      [
        [
          "There are no keys beside the settings.",
          "The Animation panel is closed. Select the AnimationPlayer first.",
        ],
        [
          "The camera jumps back to the start.",
          "You changed the position and forgot to click the key. Only what has a key is kept.",
        ],
      ],
    ),
    q: quiz(
      "Which one is better made with keys than with a script?",
      "A flight that always looks the same",
      [
        "A camera that follows the player",
        "A cut that comes when an enemy dies",
      ],
      "Keys are for things that never change. A script can react.",
      1,
    ),
    second: {
      task: "Put a cut into the animation",
      goal: "Cut to the close camera at second 3, inside of the same animation.",
      why: "When flight, cut and sound lie on one line, nothing can get out of step. If the scene gets longer, you move everything together.",
      result: "A flight that ends with a cut to the face.",
      godot: godot(
        "Key of Current",
        ["Inspector", "Camera3D", "Current", "Key"],
        CAMERA + "#class-camera3d-property-current",
        [
          ["Select Moves, and then select Close.", "Scene dock ▸ Close"],
          [
            "At 0 seconds, Current is off. Click its key and press Create.",
            inspector("Current ▸ Key"),
          ],
          [
            "Go to 3 seconds. Switch Current on, and click the key again.",
            inspector("Current ▸ Key"),
            { see: "Two diamonds on the track Close." },
          ],
          [
            "Compare both tracks. The one of Current jumps, and the one of Position glides.",
            "Animation panel ▸ Tracks",
          ],
          [
            "Press F6.",
            RUN,
            { see: "The flight, and then a cut to the face at second 3." },
          ],
        ],
        "Move the second diamond of Close to 2. Now the cut comes earlier, and you changed no code.",
        [
          [
            "The cut never comes.",
            "Current was still off when you clicked the key. Look at the value of the second diamond.",
          ],
          [
            "The scene begins with the face.",
            "The first key is missing. Without it, the camera takes the first value that it finds.",
          ],
        ],
      ),
      q: quiz(
        "Why does the track of Current jump, and not glide?",
        "There is nothing between on and off",
        [
          "The time between the keys is too short",
          "Cameras cannot be animated",
        ],
        "Numbers can take every step between two values. A switch cannot.",
        0,
      ),
    },
  },

  "cutscenes-in-godot-4": {
    task: "Walk to a mark",
    goal: "Send a robot to a place, and cut in the moment when he arrives.",
    why: "Actors in a theater walk to marks on the floor. With a function that can be waited for, a scene reads like instructions to an actor.",
    result: "Bolt walks to his mark, stops, and looks into the close camera.",
    godot: godot(
      "await with your own function",
      ["Script", "robot.gd", "walk_to"],
      TWEEN + "#class-tween-signal-finished",
      [
        [
          "Look at the Marker3D called Mark. Open robot.gd, and work out how long the way takes.",
          ROBOT,
          code(walks, 3, 6),
        ],
        [
          "Move the robot, and let him hop at the same time.",
          ROBOT + " ▸ walk_to",
          code(walks, 7, 9),
        ],
        [
          "Let the function end only when he has arrived.",
          ROBOT + " ▸ walk_to",
          code(walks, 10),
        ],
        ["Write the hopping.", ROBOT + " ▸ hop", code(walks, 12, 13)],
        [
          "In main.gd, wait for the walk, and then cut.",
          MAIN + " ▸ _ready",
          code(end("4-s1", "main.gd"), 3, 5),
        ],
        [
          "Press F6.",
          RUN,
          { see: "Bolt walks to the mark, and the cut comes when he stops." },
        ],
      ],
      "Change SPEED to 4. He is faster, and the cut still comes at the right moment.",
      [
        [
          "The cut comes at once.",
          "One of both words await is missing: the one in main.gd, or the one at the end of walk_to.",
        ],
        [
          "The robot hops first, and walks later.",
          "set_parallel is missing. Without it, a tween does one thing after the other.",
        ],
      ],
    ),
    q: quiz(
      "Why is the time worked out, and not simply set to two seconds?",
      "So the speed is the same for every distance",
      [
        "Because a tween only takes results of a division",
        "So the robot always arrives after two seconds",
      ],
      "With a fixed time, he would run on long ways and crawl on short ones.",
      0,
    ),
    second: {
      task: "Turn to each other",
      goal: "Let two robots act at the same time, and look at each other.",
      why: "Figures who look at each other seem alive, even without a face that moves. And people do not wait politely until the other one has finished moving.",
      result: "Bolt arrives, Rust turns around, and Bolt looks back.",
      godot: godot(
        "angle_difference",
        ["Script", "robot.gd", "turn_to"],
        "classes/class_@globalscope.html#class-globalscope-method-angle-difference",
        [
          [
            "Open robot.gd. Below, write a function that finds the way to a point.",
            ROBOT,
            code(turns, 16, 17),
          ],
          [
            "Turn to it on the shorter side.",
            ROBOT + " ▸ turn_to",
            code(turns, 18, 21),
          ],
          [
            "Let everybody who walks turn first.",
            ROBOT + " ▸ walk_to",
            code(turns, 6),
          ],
          [
            "In main.gd, let Bolt walk without await. So the scene goes on.",
            MAIN + " ▸ _ready",
            code(together, 3, 5),
          ],
          [
            "Let Rust turn around, and then Bolt.",
            MAIN + " ▸ _ready",
            code(together, 6, 8),
          ],
          [
            "Press F6.",
            RUN,
            {
              see: "Rust turns while Bolt still walks. Then they look at each other.",
            },
          ],
        ],
        "Both faces are turned to each other in the end.",
        [
          [
            "A robot looks away from the point.",
            "These robots look along plus Z. For a model that looks along minus Z, add PI to the angle.",
          ],
          [
            "Rust waits until Bolt has arrived.",
            "There is an await in the first line. Remove it.",
          ],
        ],
      ),
      q: quiz(
        "You want two robots to walk at the same time. What do you do?",
        "Leave out await at the first one",
        [
          "Write await two times in the same line",
          "Give both robots the same name",
        ],
        "Without await, the script goes on while the first one walks.",
        1,
      ),
    },
  },

  "cutscenes-in-godot-5": {
    task: "Let them talk",
    goal: "Show lines of a dialogue, letter by letter, with the name of the speaker.",
    why: "Words that appear one after the other have a rhythm, like a voice. And with one good function, a long dialogue is only a list of lines.",
    result: "A short dialogue between two robots.",
    godot: godot(
      "visible_ratio",
      ["Script", "main.gd", "say"],
      "classes/class_label.html#class-label-property-visible-ratio",
      [
        [
          "Look at Speech below Screen. In main.gd, write a function that shows it.",
          MAIN + " ▸ say",
          code(talk, 10, 13),
        ],
        [
          "Let the letters appear, with 0.04 seconds for each.",
          MAIN + " ▸ say",
          code(talk, 14, 17),
        ],
        [
          "Leave time to read, and hide the box.",
          MAIN + " ▸ say",
          code(talk, 18, 19),
        ],
        ["Write the dialogue.", MAIN + " ▸ _ready", code(talk, 3, 5)],
        ["Press F6.", RUN, { see: "Rust asks, and then Bolt answers." }],
      ],
      "Each line stays long enough to read it aloud once.",
      [
        [
          "Both lines are there at once, or only the last one.",
          "Each call of say needs its own await.",
        ],
        [
          "The box never disappears.",
          "The last line, with hide, stands outside of the function. Compare the tabs at the beginning.",
        ],
      ],
      {
        notes:
          "In a real game, let players choose the size of the text, and go on with a key. The course Subtitles in Godot shows how to do this, and how to translate the lines.",
      },
    ),
    q: quiz(
      "A line has 50 letters. How long does it take to appear?",
      "Two seconds",
      ["Four seconds", "50 seconds"],
      "50 times 0.04. After that, there is still time to read.",
      0,
    ),
    second: {
      task: "Cut with the speaker",
      goal: "Show who is speaking, and keep both robots on their own side.",
      why: "In a dialogue, the picture changes between the speakers. There is one rule: never jump over the line between them. Otherwise nobody knows any more who looks at whom.",
      result:
        "A dialogue in which both robots really seem to look at each other.",
      godot: godot(
        "180-degree rule",
        ["Scene dock", "Main", "OnRust"],
        "tutorials/3d/introduction_to_3d.html",
        [
          [
            "Press F6.",
            RUN,
            { see: "Four lines, and always the same picture from far away." },
          ],
          [
            "Let say cut to the camera of the speaker.",
            MAIN + " ▸ say",
            code(end("5-s2", "main.gd"), 13),
          ],
          [
            "Press F6 and watch in which direction both look.",
            RUN,
            { see: "Both look to the same side. This feels wrong." },
          ],
          [
            "Think of a line from Bolt to Rust. OnBolt stands before it, and OnRust behind it.",
            "3D view",
          ],
          [
            "Select OnRust. Set Z of Position to 1.3, and Y of Rotation to -66.5.",
            inspector("Transform ▸ Position"),
          ],
          [
            "Press F6 again.",
            RUN,
            { see: "Bolt looks to the right, and Rust to the left." },
          ],
        ],
        "Bolt is always on the left side of the picture, and Rust on the right one, also when you see only one of them.",
        [
          [
            "Red text: Node not found: OnBolt.",
            "The name in the text has to be the name of the camera, with On before it. Large letters count.",
          ],
          [
            "The camera shows the back of a head.",
            "The rotation still belongs to the old place. Set both, position and rotation.",
          ],
        ],
      ),
      q: quiz(
        "What does the 180-degree rule say?",
        "All cameras stay on one side of the line between the actors",
        [
          "A camera must never turn by more than half a circle",
          "After each cut, the camera moves to the opposite side",
        ],
        "So everybody keeps looking in the same direction, from cut to cut.",
        0,
      ),
    },
  },

  "cutscenes-in-godot-6": {
    task: "Open the curtain",
    goal: "Fade from black, and let two bars slide into the picture.",
    why: "Players must feel at once: now I watch, and now I play. Bars and a fade say it without a word.",
    result: "A frame that you can use for every scene of your game.",
    godot: godot(
      "CanvasLayer with ColorRects",
      ["Scene dock", "Main", "Screen"],
      "tutorials/2d/canvas_layers.html",
      [
        [
          "Look at Black, Top and Bottom below Screen. Both bars lie outside of the picture.",
          "Scene dock ▸ Screen",
        ],
        [
          "Write a function that changes how strong the black is.",
          MAIN + " ▸ fade",
          code(curtain, 14, 17),
        ],
        [
          "Write a function that moves both bars at once.",
          MAIN + " ▸ bars",
          code(curtain, 19, 23),
        ],
        [
          "Put them in the right order.",
          MAIN + " ▸ _ready",
          code(curtain, 3, 9),
        ],
        [
          "Press F6.",
          RUN,
          { see: "Out of the black, bars in, bars out, and black again." },
        ],
      ],
      "In the end, the picture is completely black, and no edge can be seen.",
      [
        [
          "The bars cover the text of the dialogue.",
          "The order in the Scene dock counts. What stands further below is drawn on top.",
        ],
        [
          "The black never goes away.",
          "Another surface lies above it, or fade got 1.0 and not 0.0.",
        ],
      ],
    ),
    q: quiz(
      "Why do the bars lie in a CanvasLayer?",
      "So they stay on the screen when the camera moves",
      [
        "So they are drawn behind the robots",
        "Because a ColorRect cannot be moved elsewhere",
      ],
      "A CanvasLayer belongs to the window, and not to the world.",
      2,
    ),
    second: {
      task: "Change day into night",
      goal: "Let the sun go down in three seconds, and light a lamp.",
      why: "Light tells people how to feel, before anybody speaks. The same yard can be friendly or full of secrets.",
      result: "A blue night with one warm light at the house.",
      godot: godot(
        "Tween on light_energy",
        ["Script", "main.gd", "night"],
        "classes/class_light3d.html#class-light3d-property-light-energy",
        [
          [
            "Press F6. Then open main.gd and find the function night.",
            RUN,
            { see: "A bright day, and nothing changes." },
          ],
          [
            "Put this in the place of pass. The sun gets weak.",
            MAIN + " ▸ night",
            code(night, 11, 12),
          ],
          [
            "Make the light blue and the sky dark.",
            MAIN + " ▸ night",
            code(night, 13, 14),
          ],
          [
            "Wait for it, and switch the lamp on.",
            MAIN + " ▸ night",
            code(night, 15, 17),
          ],
          [
            "Press F6.",
            RUN,
            { see: "It gets dark, and then the house shines warmly." },
          ],
        ],
        "The robots can still be seen, although it is night.",
        [
          [
            "It gets dark in one jump.",
            "The time at the end of the lines is missing or 0. All three need 3.0.",
          ],
          [
            "Everything is black.",
            "A night in a film is blue and not black. Keep some light from the sun, here 0.25.",
          ],
        ],
      ),
      q: quiz(
        "How does a film show that it is night?",
        "With weak, blue light",
        ["With no light at all", "With warm, yellow light from everywhere"],
        "People have to see something. Blue light is understood as moonlight.",
        0,
      ),
    },
  },

  "cutscenes-in-godot-7": {
    task: "Let picture and sound meet",
    goal: "Give a falling star its whistle, its bang and a flash.",
    why: "A sound that comes at the right moment makes a simple picture strong. Even a tenth of a second too late feels wrong.",
    result:
      "A star that can be heard falling, and that hits exactly with its bang.",
    godot: godot(
      "AudioStreamPlayer.play",
      ["Script", "main.gd", "star"],
      "classes/class_audiostreamplayer.html",
      [
        [
          "Press F6.",
          RUN,
          { see: "A white dot falls to the ground, in silence." },
        ],
        [
          "Start the whistle together with the fall. Both take 1.6 seconds.",
          MAIN + " ▸ star",
          code(heavy, 12),
        ],
        [
          "Play the bang after await, when the star has landed.",
          MAIN + " ▸ star",
          code(heavy, 16),
        ],
        [
          "Let the light jump up, and fall back within a second.",
          MAIN + " ▸ star",
          code(heavy, 17, 18),
        ],
        [
          "Press F6, with your speakers on.",
          RUN,
          { see: "Whistle, bang and flash belong together." },
        ],
      ],
      "Close your eyes. You can hear when the star touches the ground.",
      [
        [
          "The bang comes too early.",
          "It stands before await tween.finished. It has to come after this line.",
        ],
        [
          "Nothing can be heard.",
          "Look at the mixer below, under Audio. A muted Master takes every sound away.",
        ],
      ],
      {
        notes:
          "Fall and Boom were made for this course by a small program. How to make such sounds yourself is shown in Sound Effects in Audacity.",
      },
    ),
    q: quiz(
      "The whistle takes 1.6 seconds, and the fall gets longer: 2 seconds. What happens?",
      "It is silent just before the bang",
      ["The whistle gets longer by itself", "The bang comes after 1.6 seconds"],
      "The bang waits for the fall. So change the sound together with the time.",
      0,
    ),
    second: {
      task: "Make it heavy",
      goal: "Let the camera shake, and stretch the most important moment.",
      why: "We cannot feel a hit on a screen. A short shake and half a second of slow motion tell the body what the eye sees.",
      result: "A hit that seems to move the ground.",
      godot: godot(
        "h_offset and time_scale",
        ["Script", "main.gd", "shake"],
        CAMERA + "#class-camera3d-property-h-offset",
        [
          [
            "Write a function that shakes the picture, and gets weaker in every tick.",
            MAIN + " ▸ shake",
            code(heavy, 22, 28),
          ],
          [
            "Put the picture back into its place.",
            MAIN + " ▸ shake",
            code(heavy, 29, 30),
          ],
          [
            "Write a function for slow motion. The last true lets the timer count real time.",
            MAIN + " ▸ slow",
            code(heavy, 32, 35),
          ],
          [
            "Call both right after the bang, without await.",
            MAIN + " ▸ star",
            code(heavy, 19, 20),
          ],
          [
            "Press F6.",
            RUN,
            {
              see: "The picture shakes, and the flash fades in slow motion.",
            },
          ],
        ],
        "After two seconds, the picture stands exactly as before.",
        [
          [
            "The slow motion does not end.",
            "The timer counts slow time as well. All four values are needed: 0.6, true, false, true.",
          ],
          [
            "Players get dizzy.",
            "Use a smaller strength, and offer a setting that switches shaking off.",
          ],
        ],
      ),
      q: quiz(
        "Why does shake change h_offset, and not the position of the camera?",
        "So the camera itself stays in its place",
        [
          "Because the position of a camera is locked",
          "So the robots shake as well",
        ],
        "A tween or an animation can go on moving the camera at the same time.",
        0,
      ),
    },
  },

  "cutscenes-in-godot-8": {
    task: "From the game into the film",
    goal: "Start the scene when the player walks through a gate, and give the control back in the end.",
    why: "The most common mistakes happen at the seams: the player still walks, the camera is wrong, or the game never goes on. A fixed order prevents this.",
    result: "A small game that becomes a film, and then a game again.",
    godot: godot(
      "body_entered of an Area3D",
      ["Script", "main.gd", "_on_gate_entered"],
      "classes/class_area3d.html#class-area3d-signal-body-entered",
      [
        [
          "Open robot.gd. Let Bolt be played with the arrow keys, but only when playable is true.",
          ROBOT,
          code(
            plays
              .split("\n")
              .filter((_, i) => i === 3 || i > 21)
              .join("\n"),
            1,
            10,
          ),
        ],
        [
          "In main.gd, begin with playing. The gate starts the scene once.",
          MAIN + " ▸ _ready",
          code(starts, 3, 5),
        ],
        [
          "Take the control away, and show the bars.",
          MAIN + " ▸ _on_gate_entered",
          code(starts, 7, 9),
        ],
        [
          "Play the scene. Then go back in the opposite order.",
          MAIN + " ▸ _on_gate_entered",
          code(starts, 10, 13),
        ],
        [
          "Press F6 and walk to the right with the arrow keys.",
          RUN,
          {
            see: "The scene begins by itself. After it, you can walk again.",
          },
        ],
      ],
      "Walk through the gate a second time. Nothing happens, because the scene was already shown.",
      [
        [
          "Bolt walks on during the scene.",
          "playable has to be false before the first await.",
        ],
        [
          "The scene never starts.",
          "The gate needs a shape, and Bolt has to be a body with a shape. Look for yellow triangles in the Scene dock.",
        ],
      ],
    ),
    q: quiz(
      "What comes first when a cutscene starts?",
      "Take the control away from the player",
      ["Play the first sound", "Give the control back to the player"],
      "Otherwise the player walks out of the picture while the bars come in.",
      0,
    ),
    second: {
      task: "Let players skip it",
      goal: "End the scene with Escape, without losing anything that happens in it.",
      why: "A scene is great the first time, and in the way the fifth time. But a skipped scene must leave the world exactly like a watched one.",
      result:
        "A scene that is over in a moment, with the star in its right place.",
      godot: godot(
        "Engine.time_scale",
        ["Script", "main.gd", "skip"],
        "classes/class_engine.html#class-engine-property-time-scale",
        [
          ["Open main.gd and add two variables.", MAIN, code(skips, 3, 4)],
          [
            "In _on_gate_entered, set running to true before the bars, and to false after the scene.",
            MAIN + " ▸ _on_gate_entered",
            code(skips, 11, 15),
          ],
          [
            "Cover the picture, and let the time run 30 times faster.",
            MAIN + " ▸ skip",
            code(skips, 23, 31),
          ],
          [
            "After the scene, put time, sound and picture back.",
            MAIN + " ▸ _on_gate_entered",
            code(skips, 16, 19),
          ],
          [
            "Keep slow from changing the time while the scene is skipped.",
            MAIN + " ▸ slow",
            code(skips, 91, 97),
          ],
          [
            "Press F6, walk through the gate, and press Escape.",
            RUN,
            {
              see: "After a moment, you can walk again, and the star lies there.",
            },
          ],
        ],
        "Play it once with Escape and once without. Bolt, Rust and the star are in the same places.",
        [
          [
            "The game stays black.",
            "The skipping also worked after the scene. The question for running prevents this.",
          ],
          [
            "The game runs much too fast afterwards.",
            "Engine.time_scale was not set back to 1. This has to happen after every scene.",
          ],
        ],
      ),
      q: quiz(
        "Why is the scene played fast, and not simply stopped?",
        "Everything that it changes still happens",
        [
          "Stopping a function is not allowed in Godot",
          "So the player can still read all the lines",
        ],
        "Doors that open, things that fall and places of figures are the same as after watching.",
        1,
      ),
    },
  },
};

export default Object.fromEntries(
  Object.entries(course).map(([id, { second, ...lesson }]) => [
    id,
    {
      engines: ["godot"],
      pre,
      ...lesson,
      second: { engines: ["godot"], pre, ...second },
    },
  ]),
);
