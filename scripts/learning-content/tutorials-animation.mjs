// Tutorials: Animation in Blender and Godot. Shorthand is documented in common.mjs, and
// `second` is the other task of a lesson. The first five lessons were done in Blender
// 5.3.1 and the others in Godot 4.8, on 27 December 2026, and filmed (scripts/videos).
// The videos show the same steps in the same order. All numbers were measured.
import * as c from "./animation.mjs";

const B = "https://docs.blender.org/manual/en/latest/";
const G = "https://docs.godotengine.org/en/stable/";
const VIEW = "Pose Mode ▸ 3D Viewport";
const ACTION = "Dope Sheet ▸ Action Editor";
const GRAPH = "Graph Editor";
const EXPORT = "Properties ▸ Collection ▸ Exporters";
const pre = {
  blender: [
    "Blender 5 or newer, and the file of this task. You can download it above the steps",
    "The course Character Modeling in Blender, or a figure of your own with bones",
  ],
  godot: [
    "Godot 4.4 or newer, and the project of this task. You can download it above the steps",
    "Pip with his five movements. The file pip-moves.glb is part of the project",
  ],
};
const quiz = (question, right, wrong, why, place = 2) => [
  "choice",
  question,
  [right, ...wrong],
  0,
  why,
  place,
];
/** Lines of a script, counted from 1. */
const lines = (text, from, to) => ({
  code: [
    "gdscript",
    text
      .trimEnd()
      .split("\n")
      .slice(from - 1, to)
      .join("\n"),
  ],
});
/** The lines between two texts. */
const from = (text, first, last) => {
  const rows = text.trimEnd().split("\n");
  const a = rows.findIndex((row) => row.includes(first));
  const b = last ? rows.findIndex((row, n) => n >= a && row.includes(last)) : a;
  if (a < 0 || b < 0) throw Error("Not in the script: " + first);
  return lines(text, a + 1, b + 1);
};
const RUN = "Run bar ▸ Run Current Scene (F6)";
const task = (engine, docs) => (words, guide, q) => {
  const [name, at, page, steps, check, mistakes, more = {}] = guide;
  const [title, goal, why, result] = words;
  return {
    ...{ task: title, goal, why, result, engines: [engine], pre: pre[engine] },
    [engine]: {
      ...{ name, at: [at], panel: at[0], docs: docs + page, steps, check },
      ...{ mistakes, ...more },
    },
    q,
  };
};
const blender = task("blender", B);
const godot = task("godot", G);

const tasks = [
  // ---------- Movements in Blender ----------
  blender(
    [
      "Make a figure breathe",
      "Make an idle animation from three keyframes.",
      "A figure that stands completely still looks broken. A small breath is enough to make it alive.",
      "Pip stands, and breathes in and out in an endless loop.",
    ],
    [
      "Actions and keyframes",
      ["Dope Sheet", "Action Editor"],
      "animation/actions.html",
      [
        [
          "Switch X on at the top right, so that the pose is mirrored. Click the left upper arm, and turn it down with R 72 Enter.",
          VIEW,
          { see: "Both arms hang down." },
        ],
        [
          "Press A and then I. Name the new action Idle, and click the shield beside the name.",
          ACTION,
          { see: "A dot at frame 1, and Idle with a blue shield." },
        ],
        [
          "Go to frame 25. Turn the chest by R X 3, the head by R X -3 and the arm by R -4. Press A and I.",
          VIEW,
        ],
        [
          "Go to frame 1, press A, and choose Copy Pose. Go to frame 49, choose Paste Pose, and press I.",
          "Pose menu, or F3 and the name",
        ],
        [
          "Press Space to play it.",
          "Timeline",
          { see: "The loop has no hitch, because End is 48." },
        ],
      ],
      "Watch only the head. It goes up and down slowly, and never jumps.",
      [
        [
          "The movement disappears when the file is opened again.",
          "Blender forgets actions that nobody uses. Click the shield, called Fake User.",
        ],
        [
          "The loop stops for a moment.",
          "The last key has to lie one frame behind the end. The key is at 49, and the end at 48.",
        ],
      ],
    ],
    quiz(
      "Why does the timeline end at 48, when the last key is at 49?",
      "Frame 49 is the same picture as frame 1",
      ["Blender can only count to 48", "The last key is not used"],
      "Shown twice in a row, the same picture would stop the loop for a moment.",
    ),
  ),
  blender(
    [
      "Make a walk from two poses",
      "Build a walk cycle of 24 frames, and let Blender flip the poses.",
      "Nearly every game figure walks. Two good poses are enough for it.",
      "Pip walks on the spot, one second for two steps.",
    ],
    [
      "Walk cycle",
      ["3D Viewport", "Pose", "Paste Pose Flipped"],
      "animation/armatures/posing/editing/copy_paste.html",
      [
        ["Click the x beside Idle, and switch the mirror X off.", ACTION],
        [
          "Frame 1, both feet on the ground. Left upper leg R X -28, right one R X 20, right lower leg R X 15, left foot R X -10, and right foot R X -15.",
          VIEW,
        ],
        [
          "Left upper arm R X 28, and the right one R X -28. Move the bone Root with G Z -0.011. Press A and I, and name the action Walk.",
          VIEW,
          { see: "Both feet touch the ground." },
        ],
        [
          "Copy the pose. Go to frame 13, choose Paste Pose Flipped, and press I. Paste it without flipping into frame 25.",
          "Pose menu, or F3 and the name",
        ],
        [
          "Go to frame 7. Right upper leg R X -30, and right lower leg R X 45. Press A and I.",
          VIEW,
          { see: "The back leg passes the other one with a bent knee." },
        ],
        [
          "Copy it, paste it flipped into frame 19, and set End to 24.",
          "Pose menu ▸ Paste Pose Flipped",
        ],
        ["Press Space.", "Timeline", { see: "Pip walks on the spot." }],
      ],
      "Look at the feet from the side. The foot on the ground stays on the ground.",
      [
        [
          "A foot drags through the ground.",
          "The passing leg needs a stronger bent knee in frame 7.",
        ],
        [
          "Left and right do not change.",
          "The bones need names with .L and .R at the end. Blender uses them to flip a pose.",
        ],
      ],
    ],
    quiz(
      "How do arms and legs belong together in a walk?",
      "The left arm goes forward with the right leg",
      [
        "The left arm goes forward with the left leg",
        "Both arms go forward together",
      ],
      "The arms keep the body from turning. Try it yourself: walking with the same side feels strange.",
    ),
  ),
  blender(
    [
      "Make a run that flies",
      "Turn the walk into a run with a moment in the air.",
      "Many beginners only play a walk faster. A real run has a flight, and the body leans forward.",
      "Pip runs, with 16 frames for two steps.",
    ],
    [
      "Run cycle",
      ["3D Viewport", "Pose Mode"],
      "animation/armatures/posing/index.html",
      [
        [
          "Unlink the walk. The pose of frame 1 stays, and you go on with it.",
          ACTION,
        ],
        [
          "Left upper leg R X -17, left lower leg R X 20, left foot R X 10. Right upper leg R X 10, right lower leg R X 40, right foot R X 15.",
          VIEW,
        ],
        [
          "Left upper arm R X 22, right one R X -17, both lower arms R X -60, and the spine R X 12.",
          VIEW,
          { see: "Pip leans forward, with bent elbows." },
        ],
        [
          "Move Root with G Z 0.011. Press A and I, and name the action Run.",
          VIEW,
          { see: "No foot touches the ground." },
        ],
        [
          "Copy the pose. Paste it flipped into frame 9, and as it is into frame 17.",
          "Pose menu ▸ Paste Pose Flipped",
        ],
        [
          "Go to frame 5. Left lower leg R X -17, left foot R X -15, right upper leg R X -42, right lower leg R X 57, and Root G Z -0.02. Press A and I.",
          VIEW,
        ],
        [
          "Copy it, paste it flipped into frame 13, set End to 16, and press Space.",
          "Timeline",
          { see: "Pip runs." },
        ],
      ],
      "Stop at frame 1 and frame 9. In both, there is light between the feet and the ground.",
      [
        [
          "It looks like a fast walk.",
          "Root has to go up in the flight, and down when one foot carries the body.",
        ],
        [
          "The figure falls backwards.",
          "Turn the spine forward. The faster the run, the more it leans.",
        ],
      ],
    ],
    quiz(
      "What is the real difference between walking and running?",
      "In a run, for a moment, no foot touches the ground",
      ["A run has more keyframes", "In a run, the arms stay still"],
      "In a walk, there is always at least one foot on the ground.",
      1,
    ),
  ),
  blender(
    [
      "Make a jump with a preparation",
      "Build a jump with crouch, take-off, highest point and landing.",
      "Players read a movement by its beginning. A crouch says: now he jumps.",
      "Pip goes down, jumps 25 centimetres high, and lands softly.",
    ],
    [
      "Jump",
      ["3D Viewport", "Pose Mode"],
      "animation/armatures/posing/index.html",
      [
        [
          "Unlink the run. Press A, Alt+R and Alt+G, and turn the arms down with X-Mirror. Set this pose in frame 1, name it Jump, and copy it to frame 26.",
          VIEW,
        ],
        [
          "Frame 7, the crouch: spine R X 25, upper leg R X -60, lower leg R X 95, foot R X -35, upper arm R X 50, and Root G Z -0.115.",
          VIEW,
          { see: "The knees are bent, and the feet stand on the ground." },
        ],
        [
          "Copy the crouch, and paste it into frame 21 for the landing.",
          "Pose menu ▸ Paste Pose",
        ],
        [
          "Frame 11, the take-off: put everything back, turn the arms up with R Y -20, the feet with R X 40, and Root G Z 0.063.",
          VIEW,
        ],
        [
          "Frame 16, the highest point: arms up again, upper leg R X -60, lower leg R X 90, and Root G Z 0.25.",
          VIEW,
        ],
        [
          "Set End to 25, and press Space.",
          "Timeline",
          { see: "Pip jumps. Near the ground, something is still wrong." },
        ],
      ],
      "Every key pose for itself looks right: stop at 1, 7, 11, 16, 21 and 26.",
      [
        [
          "Only one leg moves.",
          "Switch X-Mirror on at the top right of the 3D Viewport.",
        ],
        [
          "The pose of the last frame is still there.",
          "Press A first, and then Alt+R and Alt+G. They only work on selected bones.",
        ],
      ],
    ],
    quiz(
      "What is the crouch before a jump good for?",
      "It shows that a jump comes, and where the strength is from",
      ["It makes the file smaller", "Without it, Blender cannot set keys"],
      "This is called anticipation. In a fast game, keep it short, or the controls feel slow.",
    ),
  ),
  blender(
    [
      "Find errors between the keyframes",
      "Look at the frames between your keys, and repair sinking feet.",
      "Blender calculates the frames between two poses. Two good poses can still have a bad way between them.",
      "The feet stay on the ground during the whole jump.",
    ],
    [
      "In-between keys",
      ["Timeline"],
      "animation/keyframes/introduction.html",
      [
        [
          "Go through the jump with the right arrow key. Stop at frame 9.",
          "Timeline",
          { see: "The feet are almost six centimetres under the grass." },
        ],
        [
          "Click Root, press G Z 0.057 Enter, and I. Only this bone gets a key.",
          VIEW,
        ],
        [
          "Do the same in frame 4 with 0.025, and in frame 23 with 0.039.",
          VIEW,
        ],
        ["Press Space.", "Timeline", { see: "The feet stay on the ground." }],
      ],
      "Go through all 25 frames once more. No foot sinks deeper than about one centimetre.",
      [
        [
          "There are keys for all bones now.",
          "Select only Root before you press I. More keys than needed make later changes hard.",
        ],
        [
          "The figure trembles.",
          "Too many keys close together. Use as few as possible, and move them first.",
        ],
      ],
    ],
    quiz(
      "Two poses are right, but between them a foot sinks. What do you do?",
      "Add one key for the root bone between them",
      ["Add a key for all bones in every frame", "Make the ground lower"],
      "One key for one bone repairs it, and the animation stays easy to change.",
    ),
  ),
  blender(
    [
      "Shape a jump with animation curves",
      "Give the jump weight in the Graph Editor.",
      "The same keys can look heavy or light. The curve between them decides.",
      "Pip leaves the ground fast, slows down at the top, and falls faster and faster.",
    ],
    [
      "Optimizing animation curves",
      ["Graph Editor"],
      "editors/graph_editor/introduction.html",
      [
        [
          "Click Root. Make the lower area larger, and press Shift+F6 with the mouse over it.",
          GRAPH,
        ],
        [
          "Write Y Location into the search field, and press Home.",
          GRAPH + " ▸ Search",
          { see: "One curve with a hill: the height of Root." },
        ],
        [
          "Click the key of frame 11. Press T and choose Quadratic, then Ctrl+E and Ease Out.",
          GRAPH + " ▸ Key ▸ Interpolation Mode",
        ],
        [
          "Click the key of frame 16. Press T and choose Quadratic, then Ctrl+E and Ease In.",
          GRAPH + " ▸ Key ▸ Easing Type",
          { see: "The hill is round at the top and steep at both sides." },
        ],
        [
          "Clear the search. Press Shift+F12 for the Action Editor, and Space to play.",
          ACTION,
        ],
      ],
      "Compare with a ball that you throw up: fast, slow, still for a moment, and fast again.",
      [
        [
          "There is no curve.",
          "The Graph Editor shows only selected bones. Click Root in the 3D Viewport.",
        ],
        [
          "Up is Y, and not Z.",
          "Every bone has its own directions, and Y always points along the bone. Root stands upright.",
        ],
      ],
    ],
    quiz(
      "Which curve fits a body that flies up?",
      "Fast at first, and then slower",
      ["The same speed all the time", "Slow at first, and then faster"],
      "Gravity takes away speed on the way up, and adds it on the way down.",
      1,
    ),
  ),
  blender(
    [
      "Make a leap that really goes forward",
      "Copy an action, and move only the root bone.",
      "Walks usually stay on the spot, and code moves the figure. For a leap, an attack or a dodge, the animation knows better how fast the body moves.",
      "Pip leaps 80 centimetres forward, but only while he is in the air.",
    ],
    [
      "Root motion",
      ["Dope Sheet", "Action Editor", "New Action"],
      "animation/actions.html",
      [
        [
          "Click New Action beside the name Jump. This copies it. Name the copy Leap, and click the shield.",
          ACTION,
        ],
        ["Go to frame 16, click Root, press G Y -0.4 Enter, and I.", VIEW],
        [
          "Go to the frames 21, 23 and 26. Move Root in each with G Y -0.8 Enter, and press I.",
          VIEW,
          { see: "Until frame 11, the feet stay where they are." },
        ],
        [
          "Press Space.",
          "Timeline",
          { see: "Pip leaps forward, and starts again from the beginning." },
        ],
      ],
      "Jump is still on the spot. Choose it in the list of actions and play it.",
      [
        [
          "Jump leaps forward, too.",
          "You changed the original. Undo, click New Action first, and check the name.",
        ],
        [
          "The feet slide before the take-off.",
          "The key of frame 11 has to keep the way 0. The way begins in the air.",
        ],
      ],
    ],
    quiz(
      "Which bone carries the way in root motion?",
      "Only the root bone",
      ["Both feet", "All bones together"],
      "All other bones hang on it. So an engine has to read only one bone to move the figure.",
    ),
  ),
  blender(
    [
      "Take away nine of ten keyframes",
      "Reduce the keys of a dense animation, and keep how it looks.",
      "Motion capture and other programs, such as Cascadeur, can deliver one key per frame. Nobody can change that by hand.",
      "A walk with 468 keys instead of 5040, which looks the same.",
    ],
    [
      "Keyframe reduction",
      ["Graph Editor", "Key", "Density", "Decimate (Allowed Change)"],
      "editors/graph_editor/fcurves/editing.html",
      [
        [
          "Choose the action Walk, and press A. Press F3, write bake action, press Enter, and click OK.",
          "Pose ▸ Animation ▸ Bake Action",
          { see: "A new action with a key in every frame." },
        ],
        [
          "Press Shift+F6 with the mouse over the lower area, then Home and A.",
          GRAPH,
          { see: "Every curve is full of dots: 5040 keys." },
        ],
        [
          "Press F3, write decimate, and choose Decimate (Allowed Change).",
          GRAPH + " ▸ Key ▸ Density",
        ],
        [
          "Open the small panel Decimate Keyframes, and set Max Error Margin to 0.01.",
          "Panel at the lower left",
        ],
        [
          "Press Space, and compare.",
          "Timeline",
          { see: "468 keys are left, and the walk looks the same." },
        ],
      ],
      "The lowest point of the feet moves by one millimetre at most.",
      [
        [
          "The feet slide or tremble now.",
          "The margin is too large. Try 0.005, or leave out the leg bones.",
        ],
        [
          "Nothing disappears.",
          "The margin is 0. Open the panel directly after the command, before you click anything else.",
        ],
      ],
      {
        notes:
          "For the game file, this matters less than you may think: the glTF exporter reads every frame anyway and leaves out what is not needed. Fewer keys are for the people who change the animation. The next lessons make the game faster.",
      },
    ],
    quiz(
      "What is the main gain of fewer keys in Blender?",
      "People can change the animation again",
      ["The figure gets fewer triangles", "The game needs no bones any more"],
      "468 keys are still many, but the curves show again where something happens.",
    ),
  ),
  blender(
    [
      "Remove bones that never move",
      "Find unnecessary bones, delete them, and share the skin anew.",
      "A game calculates every bone, for every figure, in every frame. With 300 figures, five bones are 1500 calculations.",
      "Pip with 16 bones instead of 21, and the same movements.",
    ],
    [
      "Reducing unnecessary bones",
      ["Armature", "Delete", "Bones"],
      "animation/armatures/bones/editing/delete.html",
      [
        [
          "Play all movements, and look for bones that never turn.",
          VIEW,
          { see: "Shoulders, hips and neck stay still." },
        ],
        [
          "Press Tab. Click these five bones, with Shift held.",
          "Edit Mode ▸ 3D Viewport",
        ],
        [
          "Press X and choose Bones.",
          "Armature ▸ Delete ▸ Bones",
          { see: "Arms and legs now hang directly on chest and root." },
        ],
        [
          "Go to Object Mode. Click the body, and then the bones with Shift.",
          "Object Mode ▸ 3D Viewport",
        ],
        ["Press Ctrl+P, and choose With Automatic Weights.", "Object ▸ Parent"],
        [
          "Go back to Pose Mode, choose the action Run, and play it.",
          ACTION,
          { see: "The run looks as before." },
        ],
      ],
      "Compare a few frames of every movement with the file from before.",
      [
        [
          "Parts of the body stay behind.",
          "They still listen to a deleted bone. Repeat the automatic weights with the body selected first.",
        ],
        [
          "An arm bends in a wrong place.",
          "You removed a bone that moves. Go back, and only take those that never turn.",
        ],
      ],
      {
        notes:
          "Candidates in larger figures: fingers of people in a crowd, bones at the tips, and helpers that are only for the animator. Keep them in the Blender file for close-ups, and export a second version.",
      },
    ],
    quiz(
      "Which bones may go?",
      "Those that no movement ever turns",
      ["Always the smallest ones", "Those in the middle of the body"],
      "A small bone can be important, such as a jaw. What counts is whether it moves.",
      1,
    ),
  ),
  blender(
    [
      "Export all movements in one file",
      "Send the figure with all its actions to a game engine.",
      "One wrong setting, and half a body or a stumbling loop arrives in the engine.",
      "The file pip-moves.glb with one figure, 16 bones and five movements.",
    ],
    [
      "glTF exporter",
      ["Properties", "Collection", "Exporters", "glTF 2.0"],
      "addons/scene_gltf2.html",
      [
        [
          "Click the collection of Pip, open its tab, and add the exporter glTF 2.0.",
          EXPORT,
        ],
        ["Write //pip-moves.glb as File Path.", EXPORT + " ▸ File Path"],
        ["Switch Apply Modifiers on.", EXPORT + " ▸ Data ▸ Mesh"],
        [
          "Leave Animation Mode on Actions.",
          EXPORT + " ▸ Animation",
          { see: "Every action becomes its own movement." },
        ],
        [
          "Switch on Set All glTF Animation Starting at 0.",
          EXPORT + " ▸ Animation ▸ Rest & Ranges",
        ],
        [
          "Click Export All.",
          EXPORT,
          { see: "pip-moves.glb lies beside the Blender file." },
        ],
      ],
      "In the engine, Walk lasts exactly 1.00 seconds. Without the last switch it is 1.04 seconds.",
      [
        [
          "A movement is missing.",
          "It has no user and no shield, so Blender forgot it. Click the shield of every action.",
        ],
        [
          "Every loop stumbles.",
          "The movements begin at frame 1 and not at 0. The switch under Rest & Ranges repairs it.",
        ],
      ],
      {
        notes:
          "Unity and Unreal Engine can also read glTF, or FBX from File ▸ Export. The names of the actions stay the same.",
      },
    ],
    quiz(
      "Why Set All glTF Animation Starting at 0?",
      "Otherwise every movement waits for one frame at its start",
      ["Otherwise the file has no bones", "Otherwise the figure is too large"],
      "Our keys begin at frame 1. In the file, that would be a wait of 0.04 seconds.",
    ),
  ),

  // ---------- Movements in Godot ----------
  godot(
    [
      "Play movements and blend them",
      "Start movements with keys, and mix the old one with the new one.",
      "Without blending, a figure snaps from one pose to the next one. 0.2 seconds are enough to hide it.",
      "Pip stands, walks, runs and jumps, with the keys 1 to 4.",
    ],
    [
      "AnimationPlayer",
      ["Scene", "Pip", "AnimationPlayer"],
      "classes/class_animationplayer.html",
      [
        [
          "Give Main a script, and find the AnimationPlayer that came with the file.",
          "Script ▸ main.gd",
          lines(c.moves, 2, 3),
        ],
        [
          "Let three movements repeat, and play Idle.",
          "Script ▸ main.gd ▸ _ready",
          lines(c.moves, 5, 8),
        ],
        [
          "Give every movement a key.",
          "Script ▸ main.gd ▸ _unhandled_key_input",
          lines(c.moves, 10, 12),
        ],
        [
          "Play the movement with a blend time of 0.2 seconds.",
          "Script ▸ main.gd ▸ _unhandled_key_input",
          lines(c.moves, 13, 14),
        ],
        [
          "Let Idle follow the jump.",
          "Script ▸ main.gd ▸ _unhandled_key_input",
          lines(c.moves, 15, 16),
        ],
        [
          "Press F6, and try the keys 1 to 4.",
          RUN,
          { see: "Pip changes his movement without a snap." },
        ],
      ],
      "Change 0.2 to 0.0 and compare. Then try 1.0, which looks like slow motion.",
      [
        [
          "Pip walks one step, and stops.",
          "Set the loop mode of this movement to LOOP_LINEAR.",
        ],
        [
          "Animation not found.",
          "The names come from the actions in Blender, with the same large letters.",
        ],
      ],
    ],
    quiz(
      "What does the 0.2 in play(name, 0.2) do?",
      "The old and the new movement mix for 0.2 seconds",
      [
        "The movement plays at a fifth of its speed",
        "It waits before it starts",
      ],
      "The speed is the third value, and it is 1.0 if you leave it out.",
      1,
    ),
  ),
  godot(
    [
      "Blend walking into running by speed",
      "Mix three movements for every speed with a blend space.",
      "A figure on a gamepad has every speed between standing and running. Three animations are enough for all of them.",
      "Pip goes from standing over walking to running, without a step in between.",
    ],
    [
      "Animation blending optimization",
      ["AnimationTree", "Tree Root", "AnimationNodeBlendSpace1D"],
      "tutorials/animation/animation_tree.html",
      [
        ["Add an AnimationTree to Main, and name it Blend.", "Scene dock"],
        [
          "Give it a script, and make a blend space from 0 to 2.3 metres per second.",
          "Script ▸ blend.gd",
          lines(c.blend, 1, 8),
        ],
        [
          "Go through the three movements and their speeds.",
          "Script ▸ blend.gd ▸ _ready",
          lines(c.blend, 9, 11),
        ],
        [
          "Stretch all movements to one second, and add them.",
          "Script ▸ blend.gd ▸ _ready",
          lines(c.blend, 12, 20),
        ],
        [
          "Change the speed with the arrow keys, and give it to the tree.",
          "Script ▸ blend.gd ▸ _process",
          lines(c.blend, 22, 25),
        ],
        [
          "Press F6, and hold the arrow key up.",
          RUN,
          { see: "Standing becomes walking, and walking becomes running." },
        ],
      ],
      "Remove the four lines that stretch the movements. At a speed of 1.6, the legs get mixed up.",
      [
        [
          "The legs hardly move at some speeds.",
          "The movements have different lengths, so a left foot mixes with a right one. Stretch them to one length.",
        ],
        [
          "Nothing moves.",
          "active has to be true, and anim_player needs the way to the AnimationPlayer.",
        ],
      ],
      {
        notes:
          "Every mixed movement costs time. Where a figure only stands, or is far away, play a single movement with an AnimationPlayer instead of a tree.",
      },
    ],
    quiz(
      "Why are walk and run stretched to the same length?",
      "So that the same foot touches the ground at the same time",
      [
        "So that Pip is always equally fast",
        "Because Godot only knows one length",
      ],
      "Two movements can only be mixed well when they are in the same phase.",
    ),
  ),
  godot(
    [
      "Stop feet from sliding",
      "Match the speed of the steps to the speed of the figure.",
      "Sliding feet are the most common animation error in games. One line repairs it.",
      "The feet stay on their place on the ground, at every speed.",
    ],
    [
      "speed_scale",
      ["AnimationPlayer", "Playback Options", "Speed Scale"],
      "classes/class_animationplayer.html",
      [
        ["Press F6, and watch the feet on the white lines.", RUN],
        [
          "Hold the arrow key up for a second.",
          "Game window",
          { see: "Pip is faster than his steps. The feet slide." },
        ],
        [
          "Look at the speed that fits the movement.",
          "Script ▸ main.gd",
          from(c.strides, "const WALK"),
        ],
        [
          "Play the steps as many times faster as the figure is faster.",
          "Script ▸ main.gd ▸ _process",
          from(c.strides, "speed_scale"),
        ],
        [
          "Press F6 again, and try it fast and slowly.",
          RUN,
          { see: "The feet hold on to the ground." },
        ],
      ],
      "Change WALK to 0.5. The feet slide backwards now, so the number matters.",
      [
        [
          "Which number belongs to my walk?",
          "Measure in Blender how far a foot on the ground goes back, and divide it by the time. For Pip it is 0.9 metres per second.",
        ],
        [
          "Fast walking looks like an old film.",
          "Above about twice the speed, blend into a run instead.",
        ],
      ],
    ],
    quiz(
      "WALK is 0.9, and Pip goes 1.8 metres per second. What is speed_scale?",
      "2.0",
      ["0.5", "0.9"],
      "1.8 divided by 0.9 is 2: twice as fast needs twice as many steps.",
    ),
  ),
  godot(
    [
      "Let the animation move the figure",
      "Use root motion for a leap.",
      "The leap travels in the animation. If the game does not know that, the figure jumps back at the end.",
      "Pip leaps 80 centimetres, and stays there.",
    ],
    [
      "Root motion optimization",
      ["AnimationMixer", "Root Motion", "Track"],
      "classes/class_animationmixer.html",
      [
        [
          "Press F6, and press Space.",
          RUN,
          { see: "After the leap, Pip jumps back." },
        ],
        [
          "Open main.gd. Only the bones move here, and the node Pip never does.",
          "Script ▸ main.gd",
        ],
        [
          "Name the root bone as root motion track.",
          "Script ▸ main.gd ▸ _ready",
          from(c.leap, "root_motion_track"),
        ],
        [
          "Add the way of this bone to the position of Pip, in every frame.",
          "Script ▸ main.gd ▸ _process",
          from(c.leap, "func _process", "root_motion_position"),
        ],
        [
          "Press F6, and leap twice.",
          RUN,
          { see: "The second leap begins where the first one ended." },
        ],
      ],
      "Turn Pip by 90 degrees in the Inspector. He leaps to the side where he looks.",
      [
        [
          "Pip leaps in the wrong direction.",
          "Multiply the way with $Pip.basis, so that it turns with him.",
        ],
        [
          "Pip leaps through a wall.",
          "Use a CharacterBody3D. Divide the way by delta, set it as velocity, and call move_and_slide.",
        ],
      ],
      {
        notes:
          "Root motion is only worth it where the speed changes within a movement, such as a leap, a dodge or an attack. A walk with a constant speed is cheaper and easier to control in code, without a root motion track.",
      },
    ],
    quiz(
      "For which movement is root motion the best choice?",
      "A dodge that starts fast and ends slowly",
      ["Standing", "A walk with a constant speed"],
      "The animation knows its own speed in every frame. For a constant speed, one number is enough.",
    ),
  ),
  godot(
    [
      "Share movements between figures",
      "Use the movements of Pip for a figure with longer legs.",
      "Nobody makes a new walk for each of 50 people. One library serves all of them, and lies in the memory only once.",
      "Pip and Mo jump together, and both land on the ground.",
    ],
    [
      "Animation retargeting",
      ["Skeleton3D", "Motion Scale"],
      "tutorials/assets_pipeline/retargeting_3d_skeletons.html",
      [
        [
          "Open main.gd. Mo gets an AnimationPlayer, and the library of Pip.",
          "Script ▸ main.gd ▸ _ready",
          from(c.shared, "AnimationPlayer.new", "add_animation_library"),
        ],
        [
          "Press F6, and look at Mo when he lands.",
          RUN,
          { see: "His feet hang in the air." },
        ],
        [
          "Find the reason: Root goes down 11 centimetres. That fits Pip, but Mo has longer legs.",
          "Scene ▸ Mo",
        ],
        [
          "Stretch all ways of the skeleton of Mo by the length of his legs.",
          "Script ▸ main.gd ▸ _ready",
          from(c.shared, "motion_scale"),
        ],
        ["Press F6 again.", RUN, { see: "Both land on the ground." }],
      ],
      "Set motion_scale to 0.5 and to 3. You see at once what it does.",
      [
        [
          "Mo does not move.",
          "The names of the bones have to be the same, and so has the way to the Skeleton3D.",
        ],
        [
          "The bones have other names.",
          "Double-click the file, select the Skeleton3D, and give it a BoneMap. Godot then renames the bones when it imports the file.",
        ],
      ],
    ],
    quiz(
      "What does not fit by itself when a figure has longer legs?",
      "Ways, such as the height of the root bone",
      ["The turning of the knees", "The names of the movements"],
      "Angles fit every size. Lengths have to be stretched.",
    ),
  ),
  godot(
    [
      "Compress movements when importing",
      "Halve the memory of animations with two switches.",
      "One figure needs little. Large games have thousands of movements, and they all want to lie in the memory.",
      "25 kilobytes instead of 48, and Pip walks as before.",
    ],
    [
      "Animation compression",
      ["Advanced Import Settings", "AnimationPlayer", "Compression"],
      "tutorials/assets_pipeline/importing_3d_scenes/advanced_import_settings.html",
      [
        [
          "Press F6. The label saves every movement, and shows its size.",
          RUN,
          { see: "All: 48.2 kB." },
        ],
        ["Double-click pip-moves.glb.", "FileSystem dock"],
        [
          "Select the AnimationPlayer. Leave the Optimizer switched on.",
          "Advanced Import Settings ▸ Scene",
        ],
        [
          "Switch Compression on, and click Reimport.",
          "Advanced Import Settings ▸ Compression ▸ Enabled",
        ],
        ["Press F6 again.", RUN, { see: "All: 25.3 kB." }],
      ],
      "Look at the feet and hands of Pip from close up. They must not tremble.",
      [
        [
          "The size did not change.",
          "Click Reimport, and not Close. Then run the scene again.",
        ],
        [
          "A hand trembles.",
          "Compression stores fewer digits. Leave it off for movements that players see from very close.",
        ],
      ],
      {
        notes:
          "Animation memory management in short: share one library between figures, compress it, and load rare movements such as a cutscene only when they are needed, with load() instead of preload().",
      },
    ],
    quiz(
      "What does compression cost?",
      "A little exactness",
      ["Bones", "The names of the movements"],
      "The keys are stored with fewer digits. On most movements, nobody sees it.",
      1,
    ),
  ),
  // ---------- Many figures ----------
  godot(
    [
      "Draw far figures with simpler shapes",
      "Lower the triangles of a crowd with mesh LODs.",
      "A figure in the distance is ten pixels high. 4800 triangles for it are wasted.",
      "A third of the triangles, and the crowd looks the same.",
    ],
    [
      "Skeletal mesh LODs",
      ["GeometryInstance3D", "Geometry", "LOD Bias"],
      "tutorials/3d/mesh_lod.html",
      [
        [
          "Press F6, wait a few seconds, and note the triangles.",
          RUN,
          { see: "About 1.2 million." },
        ],
        [
          "Open crowd.gd. Godot already made simpler shapes when it imported the file.",
          "Import dock ▸ Meshes ▸ Generate LODs",
        ],
        [
          "Let every part take the simpler shapes earlier.",
          "Script ▸ crowd.gd ▸ _ready",
          from(c.crowdParts, "for part", "lod_bias"),
        ],
        [
          "Hide eyes and mouth beyond 10 metres.",
          "Script ▸ crowd.gd ▸ _ready",
          from(c.crowdParts, "# Nobody", "visibility_range_end"),
        ],
        ["Press F6 again.", RUN, { see: "About 0.4 million." }],
      ],
      "Set lod_bias to 0.02 and look at the figures in front. Now you see what the simpler shapes look like.",
      [
        [
          "The frame did not get faster.",
          "Then triangles are not the brake. Here, the bones are. Measure first, and then change something.",
        ],
        [
          "Figures change their shape visibly.",
          "The bias is too low. Go up in small steps until you no longer see it.",
        ],
      ],
    ],
    quiz(
      "The triangles fall to a third, but the frame stays the same. What does that mean?",
      "Something else is the brake here",
      [
        "LODs do not work with bones",
        "The number of triangles is never important",
      ],
      "On a phone or a weak graphics card, the same change can help a lot. That is why you measure there, too.",
    ),
  ),
  godot(
    [
      "Pause animations nobody sees",
      "Stop the movements of figures outside of the picture.",
      "Godot does not draw what the camera cannot see. But without your help, it still moves all bones there.",
      "The frame needs less than half of the time, and the picture is the same.",
    ],
    [
      "Offscreen animation optimization",
      ["VisibleOnScreenEnabler3D"],
      "classes/class_visibleonscreenenabler3d.html",
      [
        [
          "Press F6, wait a few seconds, and note the frame time.",
          RUN,
          { see: "300 figures stand on all sides of the camera." },
        ],
        ["Open crowd.gd, which makes the figures.", "Script ▸ crowd.gd"],
        [
          "Give every figure a VisibleOnScreenEnabler3D with a box around it.",
          "Script ▸ crowd.gd ▸ _ready",
          from(c.crowdSeen, "# Only", "add_child(eye)"),
        ],
        [
          "Tell it which node to switch.",
          "Script ▸ crowd.gd ▸ _ready",
          from(c.crowdSeen, "enable_node_path"),
        ],
        ["Press F6 again.", RUN, { see: "The frame time is far lower." }],
      ],
      "In our measurement, the frame went from 6.2 to 2.3 milliseconds. The video shows a little more, because filming costs time, too. Your numbers are different, but the direction is the same.",
      [
        [
          "Figures at the edge stand still.",
          "The box is too small. It has to hold the figure with stretched arms.",
        ],
        [
          "Important events do not happen.",
          "Only switch off the movement, and not the thinking. An enemy behind the player still has to come closer.",
        ],
      ],
    ],
    quiz(
      "What may stop when nobody sees a figure?",
      "Its animation",
      ["Its health and its position", "Everything, always"],
      "The rules of the game go on behind the player. Only what is for the eyes may pause.",
    ),
  ),
  godot(
    [
      "Move far figures less often",
      "Lower the animation update frequency with the distance.",
      "A figure that is 30 pixels high needs no 60 new poses in a second. 15 are enough.",
      "A shorter frame for a crowd in which everyone is visible.",
    ],
    [
      "Animation update frequency",
      ["AnimationMixer", "Callback Mode", "Process", "Manual"],
      "classes/class_animationmixer.html",
      [
        ["Press F6, wait a few seconds, and note the frame time.", RUN],
        [
          "Collect the AnimationPlayers in a list.",
          "Script ▸ crowd.gd",
          from(c.crowdRare, "var players", "var frame"),
        ],
        [
          "Let the players move only when your code says so.",
          "Script ▸ crowd.gd ▸ _ready",
          from(c.crowdRare, "MANUAL", "append"),
        ],
        [
          "Move near figures in every frame, and far ones in every fourth.",
          "Script ▸ crowd.gd ▸ _process",
          from(c.crowdRare, "func _process", "delta * 4.0"),
        ],
        ["Press F6 again.", RUN, { see: "The frame time is lower." }],
      ],
      "In our measurement, the frame went from 8.7 to 6.2 milliseconds, and a little more in the video, because filming costs time. Look at the figures behind 8 metres: can you see it?",
      [
        [
          "Far figures walk in slow motion.",
          "They have to make up for the time. Advance them by delta times the number of frames.",
        ],
        [
          "Every fourth frame is slow.",
          "All far figures move in the same frame. Add i to the frame number, so that they take turns.",
        ],
      ],
      {
        notes:
          "This is the same idea as the update rate optimization of Unreal Engine. It is good for reducing CPU animation overhead, because the bones are calculated by the processor.",
      },
    ],
    quiz(
      "Why is it (i + frame) % 4, and not only frame % 4?",
      "So that a quarter of the figures moves in each frame",
      [
        "So that they walk in different directions",
        "So that near figures move faster",
      ],
      "Without i, three frames would be empty, and the fourth would do all the work.",
    ),
  ),
  godot(
    [
      "Show a crowd of 1000 NPCs",
      "Draw far figures as frozen poses, without any bones.",
      "Every figure with bones costs time on the processor. For a stadium or an army, you need another idea.",
      "1000 walking figures in about a tenth of the time.",
    ],
    [
      "Optimizing crowds",
      ["MultiMeshInstance3D"],
      "classes/class_multimeshinstance3d.html",
      [
        [
          "Press F6, wait a few seconds, and note the frame time.",
          RUN,
          { see: "1000 figures, about 30 milliseconds on our computer." },
        ],
        [
          "Open crowd.gd, delete everything, and begin with two lists.",
          "Script ▸ crowd.gd",
          lines(c.crowdPoses, 1, 4),
        ],
        [
          "Write a function that freezes a figure into one mesh.",
          "Script ▸ crowd.gd ▸ pose",
          from(c.crowdPoses, "func pose", "return whole"),
        ],
        [
          "Freeze eight moments of the walk of one Pip.",
          "Script ▸ crowd.gd ▸ _ready",
          from(c.crowdPoses, "func _ready", "queue_free"),
        ],
        [
          "Make eight MultiMeshes with 125 figures each.",
          "Script ▸ crowd.gd ▸ _ready",
          lines(c.crowdPoses, 15, 26),
        ],
        [
          "Give every group the next pose, eight times a second.",
          "Script ▸ crowd.gd ▸ _process",
          from(c.crowdPoses, "func _process", "groups[i].mesh"),
        ],
        [
          "Press F6 again.",
          RUN,
          { see: "The same crowd, about 3 milliseconds." },
        ],
      ],
      "Go up to 10,000 figures: 1250 in each group. Watch the time of the graphics card now.",
      [
        [
          "All figures walk in step.",
          "Every group has to start with another pose: (i + step) % 8.",
        ],
        [
          "The graphics card is slow now.",
          "A MultiMesh has no simpler shapes by itself here. Switch the shadows of the groups off, or freeze a simpler model.",
        ],
      ],
      {
        notes:
          "A good crowd has three rings: real figures near the camera, figures with fewer updates behind them, and frozen poses in the distance.",
      },
    ],
    quiz(
      "Why is a MultiMesh so much faster here?",
      "No bones are calculated, and 125 figures are drawn at once",
      ["The figures have no colors", "Godot leaves out every second figure"],
      "The price is that a whole group shows the same pose, and nobody can react for himself.",
      1,
    ),
  ),
];

export default Object.fromEntries(
  Array.from({ length: tasks.length / 2 }, (_, i) => [
    `animation-in-blender-and-godot-${i + 1}`,
    { ...tasks[i * 2], second: tasks[i * 2 + 1] },
  ]),
);
