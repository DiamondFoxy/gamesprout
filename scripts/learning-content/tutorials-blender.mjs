// Tutorials: Blender for Games. Shorthand is documented in common.mjs, and `second` is
// the other task of a lesson. Every step was done in Blender 5.3.1 with factory settings
// on 27 December 2026 and filmed (scripts/videos/blender), and the result was opened in
// Godot 4.8. The FBX settings for Unity were tried with the first crate in Unity 6.3.
import { chest } from "./crate.mjs";

const D = "https://docs.blender.org/manual/en/latest/";
const VIEW = "3D Viewport";
const SAVE = "File ▸ Save";
const ITEM = "Sidebar ▸ Item";
const MATERIAL = "Properties ▸ Material";
const PAINT = "Texture Paint ▸ 3D Viewport";
const ACTIONS = "Action Editor";
const pre = [
  "Blender 5 or newer, and the file of this task. You can download it above the steps",
  "A mouse with a wheel. Without a number pad, switch on Edit ▸ Preferences ▸ Input ▸ Emulate Numpad",
];
const blender = (name, at, docs, steps, check, mistakes, more = {}) => ({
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
/** The lines of the script, counted from 1. */
const code = (from, to) => ({
  code: [
    "gdscript",
    chest
      .split("\n")
      .slice(from - 1, to)
      .join("\n"),
  ],
});

const course = {
  "blender-for-games-1": {
    task: "Look around the cube",
    goal: "Open Blender, turn the view around the cube, and save your first file.",
    why: "In Blender you work on a model from all sides. Turning the view should feel easy before you change anything.",
    result: "A saved file named crate.blend, and a view you can turn.",
    pre: [
      "Blender 5 or newer, free from blender.org",
      "A mouse with a wheel. Without a number pad, switch on Edit ▸ Preferences ▸ Input ▸ Emulate Numpad",
    ],
    blender: {
      name: "3D Viewport",
      at: [["Layout tab", "3D Viewport"]],
      panel: "3D Viewport",
      docs: D + "editors/3dview/navigate/navigation.html",
      notes:
        "No middle mouse button? Drag the coloured circles in the top right corner of the 3D Viewport instead.",
      steps: [
        [
          "Open Blender and choose General.",
          "File ▸ New ▸ General",
          { see: "A grey cube, a camera and a light." },
        ],
        [
          "Hold the middle mouse button and move the mouse to turn the view.",
          VIEW,
        ],
        [
          "Turn the wheel to go closer. Hold Shift and the middle mouse button to slide the view.",
          VIEW,
        ],
        [
          "Press 7 on the number pad to look from the top. Press 3 for the right side and 1 for the front.",
          "View ▸ Viewpoint",
          {
            see: "The cube looks like a flat square. Home shows everything again.",
          },
        ],
        [
          "Press Ctrl+S. The first time, choose a folder and the name crate.blend.",
          SAVE,
          { see: "The name crate.blend at the top of the window." },
        ],
      ],
      check: "You can look at the cube from the front, the side and the top.",
      mistakes: [
        [
          "You lost the cube.",
          "Press Home with the mouse over the 3D Viewport. It shows everything again.",
        ],
        [
          "A shortcut does something else, or nothing.",
          "Blender sends keys to the area under the mouse. Move the mouse over the 3D Viewport first.",
        ],
      ],
    },
    q: [
      "choice",
      "You press a shortcut and the wrong part of Blender reacts. Why?",
      [
        "The mouse was over another area",
        "The cube was not selected",
        "The file was not saved",
      ],
      0,
      "Blender sends keys to the area under the mouse, not to the one you clicked last.",
      1,
    ],
    second: {
      task: "Build a tower from three blocks",
      goal: "Move, turn, scale and copy with exact numbers.",
      why: "G, R and S are the three keys you press most in Blender. With numbers, things fit together without a gap.",
      result:
        "Three blocks on top of each other. Each one is half as large as the one below.",
      blender: blender(
        "Move, Rotate, Scale",
        ["3D Viewport", "Object", "Transform"],
        "scene_layout/object/editing/transform/introduction.html",
        [
          [
            "Click the cube and press G. Move the mouse and click. Ctrl+Z takes it back.",
            "Object ▸ Transform ▸ Move",
          ],
          [
            "Press G, Z, type 1 and press Enter.",
            VIEW,
            { see: "The cube stands on the grid." },
          ],
          [
            "Press Shift+D, Z, type 1.5 and press Enter. Then press S, type 0.5 and press Enter.",
            "Object ▸ Duplicate Objects",
            { see: "A block of half the size stands on the first one." },
          ],
          [
            "Press R, Z, type 45 and press Enter.",
            "Object ▸ Transform ▸ Rotate",
            { see: "The upper block is turned by an eighth." },
          ],
          [
            "Copy it once more with Shift+D, Z, 0.75, Enter. Then S, 0.5, Enter.",
            VIEW,
          ],
          [
            "Look from the front with Numpad 1. Save the tower as tower.blend with Shift+Ctrl+S.",
            "File ▸ Save As",
            { see: "The blocks touch, without a gap." },
          ],
        ],
        "From the front there is no gap between the blocks, and the lowest one stands on the red line.",
        [
          [
            "The block moves in all directions.",
            "Press Z after G. Then it only moves up and down.",
          ],
          [
            "There is a second block at the same place.",
            "You pressed Shift+D and stopped. Even Escape keeps the copy. Press X to delete it.",
          ],
        ],
        {
          notes:
            "Use Save As here, so crate.blend stays as it is. The next lesson goes on with it.",
        },
      ),
      q: quiz(
        "What does G, Z, 2, Enter do?",
        "It moves the object two metres up",
        [
          "It makes the object two times as large",
          "It turns the object by two degrees around Z",
        ],
        "G is for grab, Z is the upright axis, and the number is the distance.",
        1,
      ),
    },
  },

  "blender-for-games-2": {
    task: "Model a crate",
    goal: "Turn the grey cube into an open wooden crate that is one metre wide.",
    why: "Many game props start as a cube. Size, thick walls and small details make it look real.",
    result: "A hollow crate, one metre in size, that stands on the ground.",
    blender: {
      name: "Edit Mode",
      at: [["3D Viewport", "Tab", "Edit Mode"]],
      panel: "3D Viewport and Properties",
      docs: D + "modeling/meshes/editing/face/inset_faces.html",
      notes:
        "Typing numbers works while you move, turn or scale. S, then 0.5, then Enter makes something half as big.",
      steps: [
        ["Click the cube, press F2 and name it Crate.", VIEW],
        [
          "Press S, type 0.5 and press Enter. Then press G, Z, type 0.5 and press Enter.",
          VIEW,
          { see: "A cube of one metre that stands on the grid." },
        ],
        [
          "Press Ctrl+A and choose All Transforms.",
          "Object ▸ Apply ▸ All Transforms",
          { see: "Location is 0 and Scale is 1 again." },
        ],
        [
          "Press Tab for Edit Mode and 3 to select faces. Click the top.",
          VIEW + " ▸ Edit Mode",
        ],
        [
          "Press X and choose Faces. Press Tab to leave Edit Mode.",
          "Mesh ▸ Delete ▸ Faces",
          { see: "You can look inside the box." },
        ],
        [
          "Add the Solidify modifier to give the walls a thickness.",
          "Properties ▸ Modifiers ▸ Add Modifier ▸ Generate ▸ Solidify",
        ],
        [
          "Set Thickness to 0.08 m. Then open the small arrow at the top of the modifier and choose Apply.",
          "Properties ▸ Modifiers ▸ Solidify",
          { see: "The modifier is gone and the walls stay thick." },
        ],
        [
          "Press Tab and 3. Click one outer side, then Shift+click the other three. Numpad 1 and 3 turn the view, and Ctrl shows the opposite side.",
          VIEW + " ▸ Edit Mode",
        ],
        [
          "Press I two times, type 0.1 and press Enter.",
          "Face ▸ Inset Faces",
          { see: "Every side has its own frame." },
        ],
        [
          "Press Alt+S, type -0.03 and press Enter. Press Tab and save.",
          "Mesh ▸ Transform ▸ Shrink/Fatten",
          { see: "The four panels sit a little deeper than the frame." },
        ],
      ],
      check:
        "The crate is open at the top, has thick walls and a panel on each side.",
      mistakes: [
        [
          "The frame goes around all four sides together.",
          "Press I a second time before you type the number. That makes a frame for each face.",
        ],
        ["The panels move the wrong way.", "Type -0.03 with the minus sign."],
      ],
    },
    q: [
      "choice",
      "Why do you apply the size with Ctrl+A before you go on?",
      [
        "So later steps and the game engine use the real size",
        "So the file gets smaller",
        "So the cube cannot move any more",
      ],
      0,
      "Without it Blender remembers “half of a two-metre cube”. Thickness and frames then come out in the wrong size.",
      2,
    ],
    second: {
      task: "Add two handles",
      goal: "Pull a handle out of a bar, and mirror it to the other side.",
      why: "Extrude makes new faces out of old ones. It is the tool behind most game models. Mirror saves you half of the work.",
      result: "A crate with a handle on the left and on the right.",
      blender: blender(
        "Extrude Faces",
        ["3D Viewport", "Edit Mode", "Face", "Extrude Faces"],
        "modeling/meshes/editing/face/extrude_faces.html",
        [
          [
            "Add a cube with Shift+A and name it Handle. Press S 0.2 Enter, S X 0.1 Enter and S Z 0.15 Enter.",
            VIEW,
            { see: "A flat bar, 40 centimetres long." },
          ],
          [
            "Press G X 0.56 Enter and G Z 0.7 Enter. Then Ctrl+A ▸ All Transforms.",
            VIEW,
            { see: "The orange dot is in the middle of the crate again." },
          ],
          [
            "Press / on the number pad to see only the bar. Look from the left with Ctrl+Numpad 3, and press Tab.",
            "View ▸ Local View",
          ],
          [
            "Press Ctrl+R over the bar and turn the wheel once. Click, and then press the right mouse button.",
            "Edge ▸ Loop Cut and Slide",
            { see: "Two cuts make three equal parts." },
          ],
          [
            "Press 3, click the left end and Shift+click the right end. Press E, type 0.09 and press Enter.",
            "Face ▸ Extrude Faces",
            { see: "Two feet that reach into the wood." },
          ],
          [
            "Press Tab and Numpad / again. Add the modifier Mirror, open its small arrow and choose Apply.",
            "Properties ▸ Modifiers ▸ Add Modifier ▸ Generate ▸ Mirror",
            { see: "The same handle on the left side." },
          ],
          [
            "Shift+click the crate and press Ctrl+J. Save.",
            "Object ▸ Join",
            { see: "The Outliner shows only one object, called Crate." },
          ],
        ],
        "Look from the front. Both handles are at the same height and touch the wood.",
        [
          [
            "The second handle is in the wrong place, or there is none.",
            "Mirror works around the orange dot. Apply All Transforms first, so the dot is in the middle of the crate.",
          ],
          [
            "The joined object is called Handle.",
            "Click the crate last. The last one keeps its name.",
          ],
        ],
      ),
      q: quiz(
        "What does Extrude do with a face?",
        "It pulls the face out and builds new sides around it",
        [
          "It copies the face and leaves a gap between both",
          "It makes the face smaller, but keeps it in its place",
        ],
        "The new part stays connected with the rest of the model.",
        1,
      ),
    },
  },

  "blender-for-games-3": {
    task: "Add a lid with a hinge",
    goal: "Make a lid as its own object that turns around the back edge of the crate.",
    why: "A part that moves must be its own object, and it turns around its origin. For a lid the origin belongs on the hinge.",
    result: "A lid that sits on the crate and opens around its back edge.",
    blender: {
      name: "Set Origin",
      at: [["3D Viewport", "Object", "Set Origin", "Origin to 3D Cursor"]],
      panel: "3D Viewport and Sidebar",
      docs: D + "scene_layout/object/origin.html",
      steps: [
        [
          "Press Shift+A and choose Mesh, then Cube. Press F2 and name it Lid.",
          "Add ▸ Mesh ▸ Cube",
        ],
        [
          "Press N. Set Dimensions to 1.1, 1.1 and 0.1, and Location Z to 1.05.",
          "Sidebar ▸ Item",
          { see: "A flat lid on top of the crate." },
        ],
        ["Press Ctrl+A and choose Scale.", "Object ▸ Apply ▸ Scale"],
        [
          "Open the View tab. Set the location of the 3D Cursor to X 0, Y 0.55 and Z 1.",
          "Sidebar ▸ View ▸ 3D Cursor",
          {
            see: "The small red and white circle is at the back edge of the lid.",
          },
        ],
        [
          "Move the origin of the lid to that place.",
          "Object ▸ Set Origin ▸ Origin to 3D Cursor",
          { see: "In the Item tab, Location is now 0, 0.55 and 1." },
        ],
        [
          "Click the lid, then Shift+click the crate. Press Ctrl+P and choose Object.",
          "Object ▸ Parent ▸ Object",
          { see: "In the Outliner the lid is now inside the crate." },
        ],
        [
          "Select only the lid. Set Rotation X to -110 to test the hinge, then set it back to 0 and save.",
          "Sidebar ▸ Item ▸ Rotation",
          { see: "The lid opens to the back and closes again." },
        ],
      ],
      check:
        "The lid turns around the back edge of the crate, and moves along when you move the crate.",
      mistakes: [
        [
          "The lid turns around its middle.",
          "The origin is still in the middle. Set the 3D Cursor and use Origin to 3D Cursor again.",
        ],
        [
          "The crate moves with the lid, and not the other way around.",
          "Click the lid first and the crate last. The last one becomes the parent.",
        ],
      ],
    },
    q: [
      "choice",
      "Around which point does an object turn?",
      ["Its origin", "The camera", "The corner you clicked last"],
      0,
      "The origin is the small orange dot. That is why a door or lid needs it on the hinge.",
      4,
    ],
    second: {
      task: "Add a lock that follows the lid",
      goal: "Give the lid a lock with soft edges, and make it a child of the lid.",
      why: "Children move with their parents. So a chain of parts works by itself: move the crate, and lid and lock come along.",
      result: "A lock that opens together with the lid.",
      blender: blender(
        "Bevel Edges",
        ["3D Viewport", "Edit Mode", "Edge", "Bevel Edges"],
        "modeling/meshes/editing/edge/bevel.html",
        [
          [
            "Press Shift+C. It puts the 3D cursor back into the middle, because new objects appear there.",
            "Object ▸ Snap ▸ Cursor to World Origin",
          ],
          [
            "Add a cube and name it Lock. Set Dimensions to 0.16, 0.06 and 0.2, Location Y to -0.58 and Z to 1. Press Ctrl+A ▸ Scale.",
            ITEM,
            { see: "A small block at the front edge of the lid." },
          ],
          [
            "Press Tab and A. Press Ctrl+B, type 0.015, turn the wheel up two steps and press Enter. Press Tab.",
            "Edge ▸ Bevel Edges",
            { see: "The edges are round and catch the light." },
          ],
          [
            "Shift+click the lid, press Ctrl+P and choose Object.",
            "Object ▸ Parent ▸ Object",
            { see: "In the Outliner the lock is inside the lid." },
          ],
          [
            "Click only the lid. Set Rotation X to -110, look at the lock, and set it back to 0. Save.",
            ITEM,
            { see: "The lock goes up with the lid." },
          ],
        ],
        "Turn the lid and move the crate. The lock always stays at the edge of the lid.",
        [
          [
            "The lock appears at the back of the crate.",
            "The 3D cursor was still at the hinge. Press Shift+C before you add something.",
          ],
          [
            "The round edges are wide on one side and narrow on the other.",
            "The scale was not applied. Undo the bevel, press Ctrl+A ▸ Scale, and try again.",
          ],
        ],
      ),
      q: quiz(
        "The lock is a child of the lid, and the lid is a child of the crate. You move the crate. What happens?",
        "Lid and lock move with it",
        [
          "Only the lid moves with it",
          "Lid and lock stay where they are, and the crate leaves",
        ],
        "A movement goes down through the whole family.",
        0,
      ),
    },
  },

  "blender-for-games-4": {
    task: "Give it colour",
    goal: "Give the crate and the lid their own wood colour.",
    why: "A material says how a surface looks: its colour, and how shiny it is. Game engines read these two values from your file.",
    result: "A light brown crate with a dark brown lid.",
    blender: {
      name: "Material Properties",
      at: [["Properties", "Material", "Surface", "Base Color"]],
      panel: "Properties",
      docs: D + "render/materials/introduction.html",
      steps: [
        [
          "Click the crate and open the Material tab. The first cube already had a material. Name it Wood.",
          "Properties ▸ Material",
        ],
        [
          "Click Base Color and choose a light brown. Set Roughness to 0.8.",
          "Properties ▸ Material ▸ Surface ▸ Base Color",
        ],
        [
          "Press the third round button at the top right to see colours.",
          VIEW + " ▸ Material Preview",
          { see: "The crate is brown. The lid is still white." },
        ],
        [
          "Click the lid, press New and name the material DarkWood.",
          "Properties ▸ Material ▸ New",
        ],
        [
          "Choose a dark brown Base Color, set Roughness to 0.8 and save.",
          "Properties ▸ Material ▸ Surface ▸ Base Color",
        ],
      ],
      check:
        "The crate and the lid have two different browns and do not shine.",
      mistakes: [
        [
          "Everything is still grey.",
          "The view is in Solid mode. Press the Material Preview button.",
        ],
        [
          "Both parts change colour together.",
          "They share one material. Select the lid and make a new material for it.",
        ],
      ],
    },
    q: [
      "choice",
      "What does a high Roughness do?",
      [
        "It makes the surface dull, like dry wood",
        "It makes the surface bumpy",
        "It makes the colour darker",
      ],
      0,
      "Rough surfaces spread the light, so they do not shine. The shape does not change.",
      1,
    ],
    second: {
      task: "Make metal parts",
      goal: "Give the lock and the handles one metal material.",
      why: "One object can have several materials, and one material can be used by several objects. Both save work, and fewer materials keep a game fast.",
      result:
        "A lock and two handles that look like metal, on a crate of wood.",
      blender: blender(
        "Material slots",
        ["Properties", "Material", "Material Slots"],
        "render/materials/assignment.html",
        [
          ["Click the lock, press New and name the material Metal.", MATERIAL],
          [
            "Choose a light grey. Set Metallic to 1 and Roughness to 0.3.",
            "Properties ▸ Material ▸ Surface",
            { see: "The lock shines and mirrors its surroundings." },
          ],
          [
            "Click the crate. It has two slots, because the handles brought an empty one along. Click the second slot.",
            "Properties ▸ Material ▸ Material Slots",
          ],
          [
            "Open the list beside New and choose Metal.",
            MATERIAL,
            { see: "Only the handles become metal." },
          ],
          [
            "Set Roughness to 0.5 and save.",
            "Properties ▸ Material ▸ Surface",
            { see: "Lock and handles change together." },
          ],
        ],
        "The wood is dull, the metal shines a little, and the lock looks like the handles.",
        [
          [
            "The whole crate becomes metal.",
            "The first slot was selected. Undo with Ctrl+Z, and click the empty slot first.",
          ],
          [
            "There is no second slot.",
            "Press + beside the slots. In Edit Mode, select the handles with L, click the new slot and press Assign.",
          ],
        ],
      ),
      q: quiz(
        "Which value of Metallic fits to old, dull iron?",
        "1, with a high Roughness",
        [
          "0.5, because it only shines a little",
          "0, because old iron does not shine at all",
        ],
        "A surface is metal or it is not. How much it shines is the job of Roughness.",
        1,
      ),
    },
  },

  "blender-for-games-5": {
    task: "Paint a picture on it",
    goal: "Unfold the crate into a flat picture and paint wooden planks on it.",
    why: "A picture on a 3D model needs a flat plan, like a paper box that you fold open. This plan is called a UV map.",
    result:
      "A crate with painted planks. The picture lies inside of the Blender file.",
    blender: {
      name: "UV Editing",
      at: [["UV Editing tab", "3D Viewport", "U", "Smart UV Project"]],
      panel: "UV Editing and Texture Paint",
      docs: D + "sculpt_paint/texture_paint/introduction.html",
      steps: [
        [
          "Click the crate and open the UV Editing tab at the top.",
          "UV Editing tab",
        ],
        [
          "With the mouse over the 3D Viewport press A, then U. Choose Smart UV Project, set Island Margin to 0.02 and press Unwrap.",
          "UV ▸ Smart UV Project",
          { see: "The sides of the crate lie flat on the left." },
        ],
        [
          "Open the Texture Paint tab.",
          "Texture Paint tab",
          {
            see: "The crate is pink. That means: this part has no picture yet.",
          },
        ],
        [
          "Open Texture Slots, choose Wood, press + and choose Base Color. Name it CratePicture, choose a light brown and press Add.",
          "Texture Paint ▸ Texture Slots ▸ + ▸ Base Color",
        ],
        [
          "Click the first colour box and choose a dark brown. Set Size to 14 px.",
          "Texture Paint ▸ Color and Size",
        ],
        [
          "Paint three lines across each side with the left mouse button. Turn the view to reach every side.",
          PAINT,
          { see: "The lines also show up in the flat picture on the left." },
        ],
        [
          "Choose Pack. It puts the picture into the Blender file. Then press Ctrl+S.",
          "Image Editor ▸ Image ▸ Pack",
        ],
      ],
      check: "Close the file and open it again. The planks are still there.",
      mistakes: [
        [
          "The paint is gone when you open the file again.",
          "The picture was not packed. Saving crate.blend alone is not enough: use Image ▸ Pack first.",
        ],
        [
          "A line shows up on two sides.",
          "The sides lie on top of each other in the flat picture. Do Smart UV Project again before you paint.",
        ],
      ],
    },
    q: [
      "choice",
      "What is a UV map?",
      [
        "A flat plan that says which part of the picture goes where",
        "A map of the game level",
        "A list of all colours in the file",
      ],
      0,
      "It works like a paper box that you fold open, paint and fold back.",
      1,
    ],
    second: {
      task: "Paint nails and an arrow",
      goal: "Paint nails with single clicks, and a straight arrow with the stroke method Line.",
      why: "Small signs tell a story: somebody built this crate, and somebody wants it to stand upright. They cost no faces at all.",
      result: "A front side with eight nails and an arrow.",
      blender: blender(
        "Stroke Method",
        ["Texture Paint", "3D Viewport", "Alt+E", "Stroke Method"],
        "sculpt_paint/brush/stroke.html",
        [
          [
            "Stay in the Texture Paint tab. If the menu at the top left of the view says Object Mode, choose Texture Paint there. Press Numpad 1. Choose a dark grey and a Size of 20 px.",
            "Texture Paint ▸ Color and Size",
          ],
          [
            "Click once at both ends of each plank.",
            PAINT,
            { see: "Eight nails." },
          ],
          [
            "Choose a light colour and a Size of 40 px.",
            "Texture Paint ▸ Color and Size",
          ],
          [
            "Press Alt+E over the view and choose Line.",
            "Brush Settings ▸ Stroke ▸ Stroke Method",
          ],
          [
            "Drag one long line from the bottom to the top, and two short ones for the tip.",
            PAINT,
            { see: "An arrow that points up." },
          ],
          [
            "Press Alt+E and choose Space. With the mouse over the picture on the left, press Alt+S. Then save the file with Ctrl+S.",
            "Image Editor ▸ Image ▸ Save",
            { see: "The star beside the word Image is gone." },
          ],
        ],
        "The arrow points up, and it is still there after you open the file again.",
        [
          [
            "A click selects the crate and paints nothing.",
            "The view is in Object Mode. Choose Texture Paint in the menu at its top left.",
          ],
          [
            "The colour does not arrive on the handles.",
            "They have the material Metal, which has no picture. That is right: here only the wood is painted.",
          ],
        ],
      ),
      q: quiz(
        "Why do you paint the nails, and do not model them?",
        "A picture costs no additional faces",
        [
          "Blender cannot make things as small as nails",
          "Painted nails throw a real shadow in the game",
        ],
        "Small, flat details belong into the picture. Model only what changes the outline.",
        2,
      ),
    },
  },

  "blender-for-games-6": {
    task: "Animate the lid",
    goal: "Make the lid open in about one second.",
    why: "You only set the first and the last position. Blender works out everything in between.",
    result: "An animation named Open that a game can play.",
    blender: {
      name: "Insert Keyframe",
      at: [["3D Viewport", "Object", "Animation", "Insert Keyframe"]],
      panel: "3D Viewport and Timeline",
      docs: D + "animation/keyframes/introduction.html",
      steps: [
        ["Open the Layout tab, click the lid and press N.", "Layout tab"],
        [
          "Go to frame 1. With the mouse over the 3D Viewport press I.",
          "Timeline ▸ Current Frame",
          { see: "The boxes in the Item tab turn yellow." },
        ],
        [
          "Go to frame 30. Set Rotation X to -110 and press I over the 3D Viewport again.",
          "Sidebar ▸ Item ▸ Rotation",
        ],
        [
          "Set End to 30 and press Space.",
          "Timeline ▸ End",
          { see: "The lid opens again and again." },
        ],
        [
          "Press Space to stop. Pull the timeline up and press Shift+F12. Change Dope Sheet to Action Editor.",
          "Timeline ▸ Dope Sheet ▸ Action Editor",
        ],
        [
          "Change the name LidAction to Open. Go back to frame 1 and save.",
          ACTIONS,
        ],
      ],
      check: "The lid opens smoothly from frame 1 to frame 30.",
      mistakes: [
        [
          "The lid does not move.",
          "Set the rotation first and press I after it. A change without a keyframe is lost when the frame changes.",
        ],
        [
          "The lid waits at the end for a long time.",
          "End is still 250. Set it to 30.",
        ],
      ],
    },
    q: [
      "choice",
      "What is a keyframe?",
      [
        "A saved position at one moment",
        "The most important picture of a film",
        "A key that unlocks the crate",
      ],
      0,
      "You save a few positions, and Blender fills in the movement between them.",
      2,
    ],
    second: {
      task: "Let the lid swing",
      goal: "Open the lid faster, a little too far, and let it come to rest.",
      why: "Heavy things do not stop at once. Two more keyframes tell the player how heavy the lid is.",
      result: "An animation with weight, which ends after 42 frames.",
      blender: blender(
        "Action Editor",
        ["Dope Sheet", "Action Editor"],
        "editors/dope_sheet/modes/action.html",
        [
          [
            "Click the lid and go to frame 30. Set Rotation X to -118 and press I over the 3D Viewport.",
            ITEM,
            { see: "The box is yellow: the keyframe has a new value." },
          ],
          ["Go to frame 36, set -105 and press I.", ITEM],
          [
            "Go to frame 42, set -110 and press I. Set End to 42, and play it with Space.",
            ITEM,
            { see: "The lid swings back and rests." },
          ],
          [
            "Click the key of frame 30 in the Action Editor. Press G, type -8 and press Enter.",
            ACTIONS,
            { see: "The key is at frame 22 now." },
          ],
          [
            "Play it once more. Go back to frame 1 and save.",
            "Timeline ▸ Current Frame",
          ],
        ],
        "The lid flies open, goes a little too far, comes back and rests.",
        [
          [
            "The value jumps back when you go to another frame.",
            "Press I before you leave the frame. The mouse must be over the 3D Viewport.",
          ],
          [
            "The lid goes through the back of the crate.",
            "The angle is too large. Stay between -100 and -120.",
          ],
        ],
      ),
      q: quiz(
        "The lid should open faster. What do you do with its second keyframe?",
        "Move it closer to the first one",
        [
          "Move it further away from the first one",
          "Give it a larger angle, but leave it where it is in time",
        ],
        "The same way in less time means more speed.",
        2,
      ),
    },
  },

  "blender-for-games-7": {
    task: "Export the crate",
    goal: "Write shape, colours, picture and animation of the crate into one file for your game.",
    why: "A game engine does not need your camera, your light or your trials. A collection holds only what belongs to the model.",
    result:
      "The file crate.glb, and an exporter that writes it again with one click.",
    pre,
    blender: blender(
      "Exporters",
      ["Properties", "Collection", "Exporters", "glTF 2.0"],
      "files/import_export/index.html",
      [
        [
          "Go to frame 1. Click the crate, then Shift+click the lid and the lock.",
          VIEW,
        ],
        [
          "Press M and choose New Collection. Name it Crate.",
          "Object ▸ Collection ▸ Move to Collection",
          { see: "In the Outliner the crate lies in its own collection." },
        ],
        [
          "Click the collection in the Outliner and open the Collection tab. Press + under Exporters and choose glTF 2.0.",
          "Properties ▸ Collection ▸ Exporters",
        ],
        [
          "Set File Path to //crate.glb. The two slashes mean: beside this Blender file.",
          "Properties ▸ Collection ▸ glTF 2.0",
        ],
        [
          "Press Export All, and save.",
          "Properties ▸ Collection ▸ Exporters",
          { see: "The file crate.glb lies beside crate.blend." },
        ],
      ],
      "Your folder holds crate.glb, and it is larger than zero bytes.",
      [
        [
          "A camera and a light came along.",
          "You exported the whole file, or the wrong collection. Click the collection Crate first.",
        ],
        [
          "The planks are missing in Unity.",
          "An FBX file needs the picture as a file. Use Image ▸ Save As in Texture Paint, and export again with Path Mode on Copy.",
        ],
      ],
      {
        notes:
          "Godot reads glTF. For Unity, select the three parts and use File ▸ Export ▸ FBX: Path Mode Copy, Selected Objects on, and Apply Scalings FBX All. Save it in the Assets folder, and drag Lid|Open onto the crate in the scene. For Unreal, drag the FBX file into the Content Browser. We tried Unity 6.3 and Godot 4.8, but not Unreal.",
      },
    ),
    q: quiz(
      "Why does the crate get a collection of its own?",
      "So the camera and the light of Blender stay out of the game",
      [
        "So the file gets better colours and a sharper picture",
        "So nobody else can open the model",
      ],
      "Every new Blender file has a camera and a light. Your game has its own.",
      1,
    ),
    second: {
      engines: ["godot"],
      task: "Open the crate in Godot",
      goal: "Put the crate into a Godot scene, and open and close it with the space bar.",
      why: "Only in the game do you see if size, origin, picture and animation are right.",
      result: "Your own crate in a game. Its lid opens and closes.",
      pre: [
        "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
      ],
      godot: {
        name: "Imported scene",
        at: [["Scene dock", "Instantiate Child Scene"]],
        panel: "Scene dock",
        docs: "https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/index.html",
        steps: [
          [
            "Put crate.glb into the folder of the project. In our project it is already there.",
            "FileSystem",
            { see: "A picture appears beside it: your planks." },
          ],
          [
            "Select Main, click Instantiate Child Scene, and choose crate.glb.",
            "Scene dock",
            { see: "The crate stands on the grass." },
          ],
          [
            "The new node is called Crate2, because the box inside is already a Crate. Rename it to Crate with F2.",
            "Scene dock",
          ],
          [
            "Give Main a script. A variable remembers if the crate is open.",
            "Script ▸ main.gd",
            code(2, 3),
          ],
          [
            "Turn the variable around each time the space bar is pressed.",
            "Script ▸ main.gd ▸ _unhandled_input",
            code(5, 7),
          ],
          [
            "Play the animation Open, or play it backwards.",
            "Script ▸ main.gd ▸ _unhandled_input",
            code(8, 11),
          ],
          [
            "Press F6, and then the space bar.",
            "Run bar ▸ Run Current Scene (F6)",
            { see: "The lid opens, swings and rests. Space closes it again." },
          ],
        ],
        check:
          "Change a colour in Blender and press Export All again. Godot shows the new colour without any other step.",
        mistakes: [
          [
            "Attempt to call function 'play' on a null instance.",
            "The name in the script and the name of the node are different. Is the node called Crate, or still Crate2?",
          ],
          [
            "The animation Open does not exist.",
            "Look at the name in the Action Editor of Blender. It must be Open, with a large O. Then export again.",
          ],
        ],
      },
      q: quiz(
        "How does the lid close without a second animation?",
        "The same animation is played backwards",
        [
          "Godot turns the lid by itself",
          "The scene is loaded again from the file",
        ],
        "play_backwards begins at the last keyframe and ends at the first one.",
        0,
      ),
    },
  },
};

export default Object.fromEntries(
  Object.entries(course).map(([id, { second, ...lesson }]) => [
    id,
    {
      engines: ["blender"],
      pre,
      ...lesson,
      second: { engines: ["blender"], pre, ...second },
    },
  ]),
);
