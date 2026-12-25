// Tutorials: Blender for Games. Every lesson here is for Blender only.
// Shorthand is documented in common.mjs. Every step was done in Blender 5.3.1
// with factory settings on 25 December 2026, and the finished crate was opened in
// Unity 6.3 and Godot 4.8.
const D = "https://docs.blender.org/manual/en/latest/";
const VIEW = "3D Viewport";
const SAVE = "File ▸ Save";

const course = {
  "blender-for-games-1": {
    task: "Look around the cube",
    goal: "Open Blender, turn the view around the cube, and save your first file.",
    why: "In Blender you work on a model from all sides. Turning the view should feel easy before you change anything.",
    result: "A saved file named crate.blend, and a view you can turn.",
    pre: ["Blender, free from blender.org. A mouse with a wheel helps a lot"],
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
          "Press 1 on the number pad to look from the front. Press 3 for the right side and 7 for the top.",
          "View ▸ Viewpoint",
          { see: "The cube looks like a flat square." },
        ],
        [
          "Press Ctrl+S and save the file as crate.blend.",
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
        ["Click the cube, press F2 and name it Crate.", VIEW + " ▸ F2"],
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
          "Press Tab and 3. Click one outer side, then Shift+click the other three. Turn the view to reach them.",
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
          "Click the crate and open the Material tab. The first cube already has a material. Name it Wood.",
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
  },

  "blender-for-games-5": {
    task: "Paint a picture on it",
    goal: "Unfold the crate into a flat picture and paint wooden planks on it.",
    why: "A picture on a 3D model needs a flat plan, like a paper box that you fold open. This plan is called a UV map.",
    result:
      "A crate with painted planks and a picture file named CratePicture.png.",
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
          { see: "The crate is pink. That means: no picture yet." },
        ],
        [
          "Open Texture Slots, press + and choose Base Color. Name it CratePicture, choose a brown colour and press Add.",
          "Texture Paint ▸ Texture Slots ▸ + ▸ Base Color",
        ],
        [
          "Click the first colour box and choose a dark brown. Set Size to 14 px.",
          "Texture Paint ▸ Color and Size",
        ],
        [
          "Paint lines across each side with the left mouse button. Turn the view to reach every side.",
          "Texture Paint ▸ " + VIEW,
          { see: "The lines also show up in the flat picture on the left." },
        ],
        [
          "Save the picture as CratePicture.png next to crate.blend. Then press Ctrl+S.",
          "Image Editor ▸ Image ▸ Save As",
        ],
      ],
      check:
        "The crate has plank lines, and CratePicture.png is in your folder.",
      mistakes: [
        [
          "The paint is gone when you open the file again, or it is missing in Unity.",
          "The picture was not saved. Saving crate.blend is not enough: use Image ▸ Save As.",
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
          "Press Space to stop. Open the Animation tab and change Dope Sheet to Action Editor.",
          "Animation tab ▸ Dope Sheet ▸ Action Editor",
        ],
        [
          "Change the name LidAction to Open. Go back to frame 1 and save.",
          "Animation tab ▸ Action Editor",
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
  },

  "blender-for-games-7": {
    task: "Put it in your game",
    goal: "Export the crate and open it in Unity or Godot, with its picture and its animation.",
    why: "Engines do not all read the same file. Godot likes glTF and Unity reads FBX. A few settings decide whether size and picture arrive.",
    result: "Your own crate in a game scene, with a lid that opens.",
    blender: {
      name: "Export",
      at: [["File", "Export"]],
      panel: "File menu and export window",
      docs: D + "files/import_export/fbx.html",
      notes:
        "Do step 2 and 3 for Unity, or step 4 and 5 for Godot. For Unreal, use the FBX file and drag it into the Content Browser. We tested Unity 6.3 and Godot 4.8, but not Unreal.",
      steps: [
        [
          "Go to frame 1. Click the crate, then Shift+click the lid.",
          "Layout tab ▸ " + VIEW,
        ],
        [
          "Unity: choose FBX. Set Path Mode to Copy, turn on Selected Objects and set Apply Scalings to FBX All. Save it as crate.fbx in the Assets folder of your project.",
          "File ▸ Export ▸ FBX",
          { see: "The crate is in the Project window of Unity." },
        ],
        [
          "Unity: drag crate into the scene. Open the small arrow next to it in the Project window, drag Lid|Open onto the crate in the Hierarchy and press Play.",
          "Unity ▸ Project ▸ Assets",
          { see: "Unity adds an Animator, and the lid opens." },
        ],
        [
          "Godot: choose glTF 2.0. Open Include and turn on Selected Objects. Save it as crate.glb in the folder of your project.",
          "File ▸ Export ▸ glTF 2.0",
          { see: "The crate is in the FileSystem dock of Godot." },
        ],
        [
          "Godot: drag crate.glb into a 3D scene. Right-click it and turn on Editable Children. Select AnimationPlayer and play Open.",
          "Godot ▸ Animation panel",
          { see: "The lid opens." },
        ],
      ],
      check:
        "The crate is one metre wide in your engine, shows your planks, and its lid opens.",
      mistakes: [
        [
          "The crate has no planks in Unity.",
          "Save the picture with Image ▸ Save As in Blender. Then export again with Path Mode on Copy.",
        ],
        [
          "A camera and a light came along.",
          "Turn on Selected Objects in the export window.",
        ],
      ],
    },
    q: [
      "choice",
      "Why do you turn on Selected Objects?",
      [
        "So the camera and the light of Blender stay out of your game",
        "So the file has better colours",
        "So the lid stays closed",
      ],
      0,
      "Every new Blender file has a camera and a light. Your game has its own.",
      1,
    ],
  },
};

for (const lesson of Object.values(course)) lesson.engines = ["blender"];
export default course;
