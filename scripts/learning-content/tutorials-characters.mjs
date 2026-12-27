// Tutorials: Character Modeling in Blender. Shorthand is documented in common.mjs, and
// `second` is the other task of a lesson. Every step was done in Blender 5.3.1 with
// factory settings on 27 December 2026 and filmed (scripts/videos/blender), and the
// result was opened in Godot 4.8. The videos show the same steps in the same order.
import { lively } from "./characters.mjs";

const D = "https://docs.blender.org/manual/en/latest/";
const VIEW = "3D Viewport";
const EDIT = "Edit Mode ▸ 3D Viewport";
const tab = (path) => "Properties ▸ " + path;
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

const course = {
  "character-modeling-in-blender-1": {
    task: "Measure a character with blocks",
    goal: "Turn a concept sheet into three blocks with the right sizes.",
    why: "Wrong proportions cannot be repaired by details. Three blocks show in a minute if a figure works.",
    result: "Pip as three blocks: head, body and legs, 1.2 metres tall.",
    pre,
    blender: blender(
      "Blocks over a concept sheet",
      ["3D Viewport", "Add", "Mesh", "Cube"],
      "modeling/meshes/primitives.html",
      [
        [
          "Look at the concept sheet from the front, with Numpad 1.",
          VIEW,
          { see: "The figure stands on the red line." },
        ],
        [
          "Press Shift+A, type cube and press Enter. Then S 0.21 Enter, and G Z 0.98 Enter. Name it Head with F2.",
          VIEW,
        ],
        [
          "Copy it with Shift+D Z -0.39 Enter. Make it narrow with S X 0.62, S Y 0.43 and S Z 0.81. Name it Body.",
          VIEW,
        ],
        [
          "Copy it once more with Shift+D Z -0.38 Enter, and stretch it with S Z 1.235. Name it Legs.",
          VIEW,
        ],
        [
          "Hold the middle mouse button and look at the blocks from the side.",
          VIEW,
          { see: "A small figure with a large head." },
        ],
      ],
      "The top of the head is at 1.2 metres and the legs end on the ground.",
      [
        [
          "The number does not arrive.",
          "Keep the mouse over the 3D Viewport. Blender sends keys to the area under the mouse.",
        ],
        [
          "The cube moves in all directions.",
          "Press Z after G. Then it only moves up and down.",
        ],
      ],
      {
        notes:
          "The usual rule: adults are about seven and a half heads tall, children five or six, and cute figures two or three. A large head shows feelings from far away.",
      },
    ),
    q: quiz(
      "Why does Pip have such a large head?",
      "Players can see the feelings better",
      ["Large heads need fewer faces", "Otherwise the bones do not fit"],
      "In a game, a figure is often small on the screen. A large face can still be read.",
    ),
    second: {
      task: "Model one half and mirror it",
      goal: "Build the upper body so that both sides stay the same by themselves.",
      why: "Nearly all characters are symmetrical. With a mirror you do half the work, and nothing becomes crooked.",
      result: "Half a body that looks like a whole one.",
      pre,
      blender: blender(
        "Mirror modifier",
        ["Properties", "Modifiers", "Add Modifier", "Generate", "Mirror"],
        "modeling/modifiers/generate/mirror.html",
        [
          ["Select everything with A, and delete the blocks.", VIEW],
          [
            "Add a cube: S 0.17, S X 0.765, S Y 0.53, and G Z 0.59. Name it Pip.",
            VIEW,
          ],
          [
            "Press Ctrl+A and choose Scale.",
            "Object ▸ Apply ▸ Scale",
            { see: "Scale shows 1.000 three times." },
          ],
          [
            "Press Tab, and cut the block in the middle with Ctrl+R. Click once, and then press the right button.",
            EDIT,
          ],
          [
            "Press 1 for points and Alt+Z for X-Ray. Drag around the left half. Press X and choose Vertices.",
            EDIT,
            { see: "Only the right half is left." },
          ],
          [
            "Add the modifier Mirror and switch Clipping on.",
            tab("Modifiers"),
            { see: "The other half is back." },
          ],
        ],
        "Move a point of the right half. The left half does the same.",
        [
          [
            "There is a gap in the middle.",
            "The cut was not in the middle. Undo with Ctrl+Z, and press the right button after the first click.",
          ],
          [
            "Points of the back were not selected.",
            "Switch X-Ray on with Alt+Z before you drag.",
          ],
        ],
      ),
      q: quiz(
        "What does Clipping do in the Mirror modifier?",
        "Points in the middle cannot cross to the other side",
        ["It hides one half", "It makes the model smaller"],
        "So the two halves always stay connected.",
        1,
      ),
    },
  },
  "character-modeling-in-blender-2": {
    task: "Pull legs and shoes out",
    goal: "Make a leg with a knee and a shoe out of one face.",
    why: "Extruding is the main tool for low-poly characters. Everything stays one connected skin, which can bend later.",
    result: "Two legs with shoes.",
    pre,
    blender: blender(
      "Inset and Extrude",
      ["Edit Mode", "Face", "Extrude Faces"],
      "modeling/meshes/editing/face/extrude_faces.html",
      [
        [
          "Press Tab and 3 for faces. Look from below with Ctrl+Numpad 7, and click the lower face.",
          EDIT,
        ],
        ["Press I 0.02 Enter. A smaller face appears inside.", EDIT],
        [
          "Press E 0.36 Enter for the leg, and E 0.06 Enter for the height of the shoe.",
          EDIT,
        ],
        [
          "Look from the front with Numpad 1. Click the lowest face, and press E 0.08 Enter.",
          EDIT,
          { see: "The tip of the shoe points forward." },
        ],
        [
          "Press Ctrl+R over the leg, click, and press the right button.",
          EDIT,
          { see: "A line in the middle of the leg: the knee." },
        ],
      ],
      "Both legs end on the ground, and there is a gap between them.",
      [
        [
          "The leg is hollow or the face is still there.",
          "You pressed E twice. Undo until the count of faces is right, and start again.",
        ],
        [
          "The legs grow together in the middle.",
          "Make the smaller face with I before you pull.",
        ],
      ],
    ),
    q: quiz(
      "Why does the leg need a loop in the middle?",
      "So that it can bend at the knee",
      ["So that it becomes longer", "So that it gets a color"],
      "A model can only bend where it has points.",
    ),
    second: {
      task: "Pull arms and hands out",
      goal: "Make an arm with an elbow, a hand and a thumb.",
      why: "Hands tell a lot, but fingers cost many faces. For a small figure, a mitten is enough.",
      result: "Pip with arms, in the shape of a T.",
      pre,
      blender: blender(
        "Loop Cut and Extrude",
        ["Edit Mode", "Edge", "Loop Cut and Slide"],
        "modeling/meshes/editing/edge/loopcut_slide.html",
        [
          [
            "Look from the right with Numpad 3. Press Ctrl+R over an upright edge, click, type -0.4 and press Enter.",
            EDIT,
          ],
          [
            "Press 3 and click the upper face. Then I 0.012 Enter, and S Y 0.5 Enter.",
            EDIT,
          ],
          [
            "Press E 0.12 Enter for the arm, and cut a loop in its middle for the elbow.",
            EDIT,
          ],
          [
            "Click the end of the arm: E 0.02, S 1.3, E 0.07, and S 0.75. Each time with Enter.",
            EDIT,
            { see: "A hand like a mitten." },
          ],
          [
            "Click the front face of the hand: E 0.03 and S 0.6.",
            EDIT,
            { see: "A thumb." },
          ],
        ],
        "From the front, the arms are straight and as long as on the concept sheet.",
        [
          [
            "The loop goes the wrong way.",
            "Hold the mouse near an edge that the new loop should cross.",
          ],
          [
            "The hand grows out of the shoulder.",
            "Only the last face of the arm may be selected. Look at the count of faces at the left.",
          ],
        ],
      ),
      q: quiz(
        "Why are the arms of a new character stretched out?",
        "The points of arm and body are far apart, so bones are easier to add",
        ["The model needs less memory", "Engines cannot read other poses"],
        "This is the T-pose. Some artists let the arms hang a little, which is the A-pose.",
        1,
      ),
    },
  },
  "character-modeling-in-blender-3": {
    task: "Add a neck and a round head",
    goal: "Make a round head from a cube.",
    why: "A ball has points where many thin triangles meet, and they look ugly on a face. A rounded cube has only even quads.",
    result: "A head on a neck.",
    pre,
    blender: blender(
      "Subdivision Surface modifier",
      ["Properties", "Modifiers", "Add Modifier", "Generate"],
      "modeling/modifiers/generate/subdivision_surface.html",
      [
        [
          "Look from above with Numpad 7 and click the top face. Press E 0.001, S X 0.1, S Y 0.6, and E 0.06, each with Enter.",
          EDIT,
          { see: "A thin neck." },
        ],
        ["Leave Edit Mode with Tab, and add a cube.", VIEW],
        [
          "Press Ctrl+2.",
          VIEW,
          { see: "The cube becomes round, and a modifier appears." },
        ],
        ["Press S 0.25 and G Z 0.98. Name it Head.", VIEW],
      ],
      "The head covers the head on the concept sheet.",
      [
        [
          "The cube stays a cube.",
          "Ctrl+2 needs Object Mode, and the 2 above the letters, not the number pad.",
        ],
        [
          "The neck has a hole in the middle.",
          "Switch Clipping on in the Mirror modifier before you scale.",
        ],
      ],
    ),
    q: quiz(
      "What is better about a rounded cube than about a UV Sphere for a head?",
      "Its faces are even quads, without poles",
      ["It has no faces at the back", "It needs no modifier"],
      "At a pole, many triangles meet in one point. Light and textures look pinched there.",
    ),
    second: {
      task: "Give Pip a face",
      goal: "Add two eyes and a smiling mouth as objects of their own.",
      why: "When eyes and mouth are separate, they can blink and talk later without touching the head.",
      result: "Pip looks at you.",
      pre,
      blender: blender(
        "UV Sphere and Torus",
        ["3D Viewport", "Add", "Mesh"],
        "modeling/meshes/primitives.html",
        [
          [
            "Add a UV Sphere: S 0.03, S X 0.75, and S Y 0.4.",
            VIEW,
            { see: "A flat, high oval." },
          ],
          ["Move it: G X 0.078, G Y -0.19, and G Z 0.97.", VIEW],
          [
            "Press Ctrl+A and choose All Transforms. Name it Eyes, and add a Mirror modifier.",
            tab("Modifiers"),
            { see: "The second eye." },
          ],
          [
            "Press F3, type visual geometry to mesh, and press Enter.",
            VIEW,
            { see: "The modifier is gone, and both eyes are real." },
          ],
          ["Add a Torus: S 0.05, R X 90, G Z 0.935, and G Y -0.19.", VIEW],
          [
            "In Edit Mode, switch X-Ray on, drag around the upper half, and delete its points. Name it Mouth.",
            EDIT,
            { see: "A smile." },
          ],
        ],
        "From the side, eyes and mouth look out of the head only a little.",
        [
          [
            "The second eye is in the middle of the first one.",
            "Apply All Transforms first. The mirror stands at the origin of the object.",
          ],
          [
            "You cannot see the mouth.",
            "It is inside the head. Move it forward with G Y -0.01.",
          ],
        ],
      ),
      q: quiz(
        "Why are eyes and mouth not a part of the head?",
        "They can change their shape without the head",
        ["They need another program", "Objects cannot have two colors"],
        "Later, shape keys close the eyes and open the mouth.",
        1,
      ),
    },
  },
  "character-modeling-in-blender-4": {
    task: "Make it smooth and keep edges",
    goal: "Round the body, and keep hem and shoes sharp.",
    why: "Smooth shapes look finished. But without a few sharp edges, everything melts into one.",
    result: "A smooth body with a clear shirt.",
    pre,
    blender: blender(
      "Subdivision and Crease",
      ["Edit Mode", "Edge", "Edge Crease"],
      "modeling/meshes/editing/edge/edge_data.html",
      [
        ["Select Pip in Object Mode and press Ctrl+1.", VIEW],
        [
          "Press F3 and choose Shade Smooth.",
          "Object ▸ Shade Smooth",
          {
            see: "No more corners. The numbers at the left show the triangles.",
          },
        ],
        [
          "In Edit Mode, press 2 for edges. Alt+click the hem of the shirt, and Shift+Alt+click the upper edge of the shoe.",
          EDIT,
        ],
        [
          "Press Shift+E, type 1, and press Enter.",
          EDIT,
          { see: "The two lines turn pink, and the edges become sharp." },
        ],
        ["Shade the head smooth, too.", VIEW],
      ],
      "You can see where the shirt ends, also without colors.",
      [
        [
          "Alt and a click selects the wrong loop.",
          "Click near the middle of an edge that belongs to the loop.",
        ],
        [
          "The body becomes thin.",
          "That is normal. A rounded shape lies inside of its cage. Make the cage a little larger if you need to.",
        ],
      ],
    ),
    q: quiz(
      "What does Shade Smooth change?",
      "Only how the light is calculated, not the number of faces",
      ["It doubles the number of faces", "It deletes the corners"],
      "The outline still shows the real faces. For a rounder outline you need Subdivision.",
    ),
    second: {
      task: "Sculpt the hair",
      goal: "Shape a high-poly model with a brush, as if it were clay.",
      why: "Hair, folds and skin are hard to build from single faces. With a brush they take minutes.",
      result: "Hair with strands, made of 16,000 faces.",
      pre,
      blender: blender(
        "Sculpt Mode",
        ["3D Viewport", "Sculpt Mode"],
        "sculpt_paint/sculpting/introduction/index.html",
        [
          [
            "Copy the head with Shift+D and Enter. Scale it with S 1.13 and name it Hair. Make it real with Visual Geometry to Mesh.",
            VIEW,
          ],
          [
            "Delete the lower half in Edit Mode. Apply the scale, and turn it with R X -25.",
            VIEW,
          ],
          [
            "Add a Solidify modifier with a Thickness of 0.03. Press Ctrl+2, and make it real again.",
            tab("Modifiers"),
          ],
          [
            "Press Ctrl+Tab and 2 for Sculpt Mode. In the Data tab, set Voxel Size to 0.006 m, and press Ctrl+R over the model.",
            tab("Data ▸ Remesh"),
            { see: "About 16,000 faces." },
          ],
          [
            "Switch X on at the top right. Press F, type 40, and press Enter.",
            "Sculpt Mode ▸ header",
          ],
          [
            "Draw strands from the forehead to the neck, also at the front and at the back.",
            "Sculpt Mode",
            { see: "Raised lines on both sides." },
          ],
        ],
        "Turn the view. The strands run in one direction, like combed hair.",
        [
          [
            "The brush makes ugly corners.",
            "There are too few faces. Use a smaller Voxel Size and press Ctrl+R again.",
          ],
          [
            "Blender becomes slow or stops.",
            "The Voxel Size is too small. Begin with a large one and halve it.",
          ],
        ],
        {
          notes:
            "Hold Ctrl to press the clay in, and Shift to smooth it. A pen with pressure makes this much easier than a mouse.",
        },
      ),
      q: quiz(
        "Why does sculpting need so many faces?",
        "The brush can only move points that exist",
        ["The brush paints with colors", "Games want many faces"],
        "A strand needs several points across its width. That is why the model for the game is made in a next step.",
        1,
      ),
    },
  },
  "character-modeling-in-blender-5": {
    task: "Lay clean faces over a sculpture",
    goal: "Make a light model with the shape of the heavy one.",
    why: "The hair alone has 32,000 triangles, nine times as many as the rest of Pip. New topology keeps the shape with a small part of them.",
    result: "Hair with about 1,300 triangles.",
    pre,
    blender: blender(
      "QuadriFlow Remesh",
      ["Properties", "Data", "Remesh", "Quad"],
      "modeling/meshes/retopology.html",
      [
        [
          "Copy the hair with Shift+D and Enter. Name the copy HairHigh, and hide it with H.",
          VIEW,
        ],
        [
          "Click the hair. In the Data tab, open Remesh, switch Fix Poles on, and click Voxel Remesh.",
          tab("Data ▸ Remesh"),
        ],
        [
          "Choose Quad and click QuadriFlow Remesh. Set Number of Faces to 600, and click Remesh.",
          tab("Data ▸ Remesh"),
          { see: "The number of faces falls to about 650." },
        ],
        [
          "Add a Shrinkwrap modifier with the Target HairHigh.",
          tab("Modifiers"),
        ],
        [
          "Look at the lines with Shift+Z, and press it again to go back.",
          VIEW,
          { see: "Even quads that follow the shape." },
        ],
        [
          "Make it real with Visual Geometry to Mesh, and shade it smooth.",
          VIEW,
        ],
      ],
      "The outline still looks like the sculpture. Only the fine strands are gone.",
      [
        [
          "Nothing happens after Remesh.",
          "QuadriFlow does not say why it stops. Tiny edges or holes are the usual reason. Voxel Remesh with Fix Poles removes them.",
        ],
        [
          "Parts of the head look through the hair.",
          "Give the Shrinkwrap modifier an Offset of 0.003.",
        ],
      ],
      {
        notes:
          "For a face that has to talk, artists lay the faces by hand, with rings around eyes and mouth. For hair, clothes and stones, QuadriFlow is good enough.",
      },
    ),
    q: quiz(
      "What does retopology mean?",
      "Building new, fewer faces over a detailed shape",
      ["Painting details on a model", "Turning a model around"],
      "The heavy model stays as a source. Its details come back later as a normal map.",
    ),
    second: {
      task: "Reduce faces the quick way",
      goal: "Use Decimate, and compare the result with clean quads.",
      why: "Not every model deserves careful work. You should know when the quick way is fine.",
      result: "Two light models side by side.",
      pre,
      blender: blender(
        "Decimate modifier",
        ["Properties", "Modifiers", "Add Modifier", "Generate", "Decimate"],
        "modeling/modifiers/generate/decimate.html",
        [
          [
            "Show the sculpture with Alt+H. Copy it with Shift+D X 0.5 Enter, and name the copy Decimated.",
            VIEW,
          ],
          [
            "Add a Decimate modifier and set Ratio to 0.04.",
            tab("Modifiers"),
            { see: "32,516 triangles become 1,300." },
          ],
          [
            "Press Shift+Z and compare the lines.",
            VIEW,
            { see: "Wild triangles at one side, even quads at the other." },
          ],
        ],
        "Both have nearly the same number of triangles, but only one has order.",
        [
          [
            "The model gets holes or spikes.",
            "The Ratio is too small. Raise it until the outline is right.",
          ],
          [
            "The shape is not the same left and right.",
            "Switch Symmetry on in the modifier.",
          ],
        ],
      ),
      q: quiz(
        "For which model is Decimate a good choice?",
        "A rock that never moves",
        ["A face that talks", "An arm that bends"],
        "Wild triangles bend in ugly ways and are hard to unwrap. On a rock, nobody sees them.",
        1,
      ),
    },
  },
  "character-modeling-in-blender-6": {
    task: "Give each part a color",
    goal: "Use several materials on one model.",
    why: "Colors make shapes readable: shirt, trousers, shoes. Flat colors also need no texture at all.",
    result: "Pip in the colors of the concept sheet.",
    pre,
    blender: blender(
      "Material slots",
      ["Properties", "Material"],
      "render/materials/assignment.html",
      [
        [
          "Select Pip, click New in the Material tab, name it Shirt, and set Base Color to 2A9D8F.",
          tab("Material ▸ Surface"),
        ],
        [
          "In Edit Mode, select the faces of the legs with X-Ray. Click +, New, name it Trousers with 34425A, and click Assign.",
          tab("Material"),
        ],
        [
          "Do the same for Shoes with C8693A, and for Skin with D99A6C on the hands.",
          tab("Material"),
        ],
        [
          "Leave Edit Mode and click Material Preview at the top right.",
          "3D Viewport ▸ header",
          { see: "All colors." },
        ],
        [
          "Select the head, and choose Skin from the list of materials.",
          tab("Material"),
        ],
        [
          "Give the hair a new material with 5B3A29. Eyes and mouth share a dark one with 2B211D.",
          tab("Material"),
        ],
      ],
      "Change the color of Skin. Head and hands change together.",
      [
        [
          "The whole body gets the new color.",
          "Only the selected faces should be selected when you click Assign, and you have to be in Edit Mode.",
        ],
        [
          "The colors cannot be seen.",
          "The view is in Solid. Switch to Material Preview.",
        ],
      ],
    ),
    q: quiz(
      "Why should a character not have twenty materials?",
      "Each one costs the game an extra draw call",
      ["Blender allows only four", "The colors would mix"],
      "Parts with the same material can be drawn together. Share materials where you can.",
    ),
    second: {
      task: "Unfold the model",
      goal: "Mark seams and lay the skin of Pip flat.",
      why: "A texture is a flat picture. UVs tell which part of it belongs to which face.",
      result: "Flat pieces for the shirt, the leg and the arm.",
      pre,
      blender: blender(
        "Seams and Unwrap",
        ["Edit Mode", "UV", "Unwrap"],
        "modeling/meshes/uv/unwrapping/seams.html",
        [
          ["Select Pip and open the workspace UV Editing.", "Top bar"],
          [
            "Press 2 for edges. Alt+click the hem, and Shift+Alt+click the shoe, the wrist, the shoulder and the neck.",
            EDIT,
          ],
          [
            "Shift+click the edges at the back of the shirt and of the leg, and below the arm.",
            EDIT,
          ],
          [
            "Press F3 and choose Mark Seam.",
            "Edge ▸ Mark Seam",
            { see: "Red lines." },
          ],
          [
            "Press A for everything, then U, and choose Unwrap Angle Based.",
            EDIT,
            { see: "Flat pieces in the UV Editor." },
          ],
        ],
        "No two pieces lie on top of each other.",
        [
          [
            "A piece looks squeezed.",
            "It needs one more seam, like a tube that you cut open lengthwise.",
          ],
          [
            "Seams can be seen in the texture later.",
            "Put them where nobody looks: at the back, below the arm, or where two colors meet.",
          ],
        ],
      ),
      q: quiz(
        "Where is the best place for a seam?",
        "Where the player rarely looks",
        ["In the middle of the face", "On every edge"],
        "At a seam, the picture jumps. Under an arm or at the edge of a shirt, nobody sees it.",
        1,
      ),
    },
  },
  "character-modeling-in-blender-7": {
    task: "Paint a star on the shirt",
    goal: "Paint directly on the model.",
    why: "You see at once how it looks on the figure, and do not have to guess where a place in the picture is.",
    result: "A yellow star.",
    pre,
    blender: blender(
      "Texture Paint",
      ["Top bar", "Texture Paint"],
      "sculpt_paint/texture_paint/introduction.html",
      [
        [
          "Select Pip and open the workspace Texture Paint.",
          "Top bar",
          { see: "Purple: a texture is missing." },
        ],
        [
          "Open Texture Slots, choose Shirt, click + and Base Color. Set the color to 2A9D8F and click Add.",
          "Texture Paint ▸ header",
        ],
        [
          "Look from the front. Set the color of the brush to F2C14E, and its size with F 26 Enter.",
          "Texture Paint ▸ header",
        ],
        [
          "Paint one half of a star, and fill it.",
          VIEW,
          { see: "The other half appears by itself." },
        ],
        [
          "Choose Pack in the menu Image.",
          "Image Editor ▸ Image ▸ Pack",
          { see: "The star beside the word Image is gone." },
        ],
      ],
      "The star is also in the flat picture at the left.",
      [
        [
          "After opening the file again, the star is gone.",
          "The picture was not saved. Pack it, or save it with Alt+S before you close Blender.",
        ],
        [
          "You also paint on other places.",
          "Two pieces lie on top of each other in the UV Editor. Unwrap again.",
        ],
      ],
    ),
    q: quiz(
      "Why does the star get its second half without painting?",
      "Both halves of the body use the same part of the picture",
      ["The brush has two tips", "Blender recognizes stars"],
      "The mirror copies the UVs, too. This saves half of the texture, but writing would be mirrored.",
    ),
    second: {
      task: "Bake details into a normal map",
      goal: "Bring the strands back without a single new face.",
      why: "A normal map is a picture that tells the light how a surface is tilted. Nearly every game uses this trick.",
      result: "Light hair that looks like the sculpture.",
      pre: [
        ...pre,
        "This is the longest task of the course. Take a break between its steps",
      ],
      blender: blender(
        "Bake from Selected to Active",
        ["Properties", "Render", "Bake"],
        "render/cycles/baking.html",
        [
          ["Go back to Layout and select the hair.", VIEW],
          ["In Edit Mode, press A, U, and choose Smart UV Project.", EDIT],
          [
            "Make the lower area larger and press Shift+F3 until it is the Shader Editor. Add an Image Texture and a Normal Map.",
            "Shader Editor ▸ Add",
          ],
          [
            "Click New, and name the picture HairNormal. Connect Color to Color, and Normal to Normal. Set Color Space to Non-Color.",
            "Shader Editor ▸ Image Texture",
          ],
          ["Set Render Engine to Cycles.", tab("Render")],
          [
            "Show the sculpture with Alt+H. Set Bake Type to Normal, switch Selected to Active on, set Extrusion to 0.02 m, and click Bake.",
            tab("Render ▸ Bake"),
          ],
          [
            "Press Shift+F10 over the lower area, choose HairNormal, and pack it.",
            "Image Editor ▸ Image ▸ Pack",
            { see: "A blue picture with lines." },
          ],
          [
            "Select the sculpture, press M, and make a new collection named Source. Then hide it with H.",
            VIEW,
            { see: "Strands on the light hair." },
          ],
        ],
        "Turn the view. The strands catch the light, although the outline stays smooth.",
        [
          [
            "Blender says that no active image was found.",
            "Click the Image Texture node before you bake. It has to be the last one that was selected.",
          ],
          [
            "The map has red or black spots.",
            "Raise Extrusion a little. The rays start too close to the surface.",
          ],
          [
            "The light looks wrong.",
            "Color Space must be Non-Color. The picture holds directions, not colors.",
          ],
        ],
      ),
      q: quiz(
        "What can a normal map not change?",
        "The outline of the model",
        ["The way light falls on it", "How detailed it looks"],
        "Look at the edge of the hair: it stays smooth. The strands are only in the light.",
        1,
      ),
    },
  },
  "character-modeling-in-blender-8": {
    task: "Build a skeleton",
    goal: "Make 21 bones with clear names.",
    why: "Bones move many points at once. With good names, engines and animation programs know which bone is which.",
    result: "A skeleton that fits Pip.",
    pre,
    blender: blender(
      "Armature",
      ["3D Viewport", "Add", "Armature"],
      "animation/armatures/bones/introduction.html",
      [
        [
          "Add an Armature, and switch In Front on.",
          tab("Data ▸ Viewport Display"),
        ],
        [
          "In Edit Mode, name the bone Root with F2. Click its tip, and move it with G Z -0.58.",
          EDIT,
        ],
        ["Press E Z 0.17 and name it Spine. Do it again for Chest.", EDIT],
        [
          "Press E and type 0.13, Tab, 0, Tab, -0.05. Name it Shoulder.L. Then UpperArm.L with E X 0.06, LowerArm.L with E X 0.06, and Hand.L with E X 0.09.",
          EDIT,
        ],
        [
          "Click the tip of Chest. Pull out Neck with E Z 0.06, and Head with E Z 0.36.",
          EDIT,
        ],
        [
          "Click the tip of Root. Pull out Hip.L, UpperLeg.L, LowerLeg.L and Foot.L in the same way.",
          EDIT,
        ],
        [
          "Select everything with A, press F3, and choose Symmetrize.",
          "Armature ▸ Symmetrize",
          { see: "The right side, with names that end with .R." },
        ],
      ],
      "The joints lie on the knee, the elbow and the wrist of the model.",
      [
        [
          "Symmetrize makes nothing.",
          "The names have to end with .L, with a dot and a large letter.",
        ],
        [
          "The bones are hidden in the body.",
          "Switch In Front on, in the Data tab of the armature.",
        ],
      ],
    ),
    q: quiz(
      "Why do names such as UpperArm.L matter?",
      "Blender finds the matching bone on the other side by them",
      ["Bones without names are not saved", "They make the bones stronger"],
      "Mirrored poses, weights and animations all work through .L and .R.",
    ),
    second: {
      task: "Connect the skin to the bones",
      goal: "Let the body follow the skeleton.",
      why: "Without weights, bones are only lines. Blender can guess them well for simple figures.",
      result: "Arms and legs that move.",
      pre,
      blender: blender(
        "Automatic Weights",
        ["Object", "Parent", "With Automatic Weights"],
        "animation/armatures/skinning/parenting.html",
        [
          [
            "In Object Mode, click the body, and then Shift+click the bones.",
            VIEW,
          ],
          ["Press Ctrl+P and choose With Automatic Weights.", VIEW],
          [
            "Click the head, and Shift+click eyes, mouth, hair and at last the bones.",
            VIEW,
          ],
          [
            "Press Ctrl+Tab for Pose Mode. Click the bone Head, press Ctrl+P, and choose Bone.",
            "Pose Mode",
          ],
          [
            "Turn the upper arm with R 60, and the upper leg with R 40.",
            "Pose Mode",
            { see: "Pip bends his arm and his leg." },
          ],
          ["Press A and Alt+R, and leave Pose Mode.", "Pose Mode"],
        ],
        "The head moves as one hard piece, and the arm bends softly.",
        [
          [
            "Blender says that bone heat weighting failed.",
            "The model has double points or holes. Merge them with M ▸ By Distance in Edit Mode.",
          ],
          [
            "Nothing moves.",
            "The bones have to be selected last, before you press Ctrl+P.",
          ],
        ],
      ),
      q: quiz(
        "Why is the head parented to one bone, without weights?",
        "It should not bend",
        ["It has too many faces", "Eyes cannot have weights"],
        "Hard things such as heads, helmets and swords follow exactly one bone. That is also faster.",
        1,
      ),
    },
  },
  "character-modeling-in-blender-9": {
    task: "Repair weights with a brush",
    goal: "Decide which bone pulls which part of the skin.",
    why: "Automatic weights look only at distances. They do not know that a shirt is not a leg.",
    result: "A hem that stays when the leg goes up.",
    pre,
    blender: blender(
      "Weight Paint",
      ["3D Viewport", "Weight Paint"],
      "sculpt_paint/weight_paint/introduction.html",
      [
        [
          "In Pose Mode, look from the right and turn UpperLeg.L with R 70.",
          "Pose Mode",
          {
            see: "The leg pulls the corner of the shirt along, by 5 centimetres.",
          },
        ],
        [
          "Leave Pose Mode. Shift+click the body, and press Ctrl+Tab and 7.",
          "Weight Paint",
        ],
        [
          "Choose the bone Spine with Shift+Ctrl+click.",
          "Weight Paint",
          { see: "Red is strong, and blue is weak." },
        ],
        [
          "Set the size with F 60, and the strength with Shift+F 1. Paint along the hem at the front.",
          "Weight Paint",
          { see: "The hem becomes red, and its corner jumps back." },
        ],
        [
          "Go to Object Mode with Ctrl+Tab and 4, and look at the result. Then put the leg back in Pose Mode with A and Alt+R.",
          VIEW,
        ],
      ],
      "Lift the leg again. The front corner stays. Turn the view and repair the one at the back in the same way.",
      [
        [
          "The brush does nothing.",
          "Another bone is chosen, or its Strength is too low.",
        ],
        [
          "Single points stay behind.",
          "They have no weight. Choose the nearest bone and paint over them.",
        ],
      ],
    ),
    q: quiz(
      "What does a red place mean in Weight Paint?",
      "The chosen bone moves it completely",
      ["There is a mistake", "It gets hot"],
      "Red is 1, green is a half, and blue is 0. Soft joints have a gradient between two bones.",
    ),
    second: {
      task: "Let Pip wave",
      goal: "Make a loop from three keyframes.",
      why: "A figure that stands still looks dead. One second of movement changes that.",
      result: "Pip waves without end.",
      pre,
      blender: blender(
        "Keyframes for bones",
        ["Pose Mode", "Pose", "Animation", "Insert Keyframe"],
        "animation/keyframes/introduction.html",
        [
          [
            "In Pose Mode, turn UpperArm.L with R 70 and UpperArm.R with R 50.",
            "Pose Mode",
            { see: "One arm hangs, and one is raised." },
          ],
          [
            "Select all bones with A, press K, and choose Rotation.",
            "Pose Mode ▸ frame 1",
          ],
          [
            "Go to frame 12, turn Hand.R with R -40, and set the same keys.",
            "Timeline ▸ Current Frame",
          ],
          [
            "Go to frame 24, turn it back with R 40, and set the keys again.",
            "Timeline ▸ Current Frame",
          ],
          [
            "Set End to 24, and press the space bar.",
            "Timeline ▸ End",
            { see: "Pip waves." },
          ],
        ],
        "There is no jerk when the animation starts again.",
        [
          [
            "It jumps at the end.",
            "Frame 1 and the last frame have to show the same pose.",
          ],
          [
            "The pose is gone after changing the frame.",
            "You forgot to set the keys before you went on.",
          ],
        ],
      ),
      q: quiz(
        "What makes an animation a loop?",
        "Its last pose is the same as its first one",
        ["It has exactly 24 frames", "It uses only one bone"],
        "Then nobody sees where it begins and ends.",
        1,
      ),
    },
  },
  "character-modeling-in-blender-10": {
    task: "Let Pip blink",
    goal: "Change a shape with a shape key and animate it.",
    why: "Faces have no joints. Shape keys store a second shape, and mix it with the first one.",
    result: "A quick blink.",
    pre,
    blender: blender(
      "Shape Keys",
      ["Properties", "Data", "Shape Keys"],
      "animation/shape_keys/introduction.html",
      [
        ["Go to frame 1, hide the bones with H, and select the eyes.", VIEW],
        [
          "Click + twice below Shape Keys.",
          tab("Data ▸ Shape Keys"),
          { see: "Basis and Key 1." },
        ],
        [
          "In Edit Mode, press A and S Z 0.1. Leave Edit Mode.",
          EDIT,
          { see: "The eyes are closed." },
        ],
        [
          "Go to frame 14 and set Value to 0. Press I with the mouse over it. Then 1 in frame 17, and 0 in frame 20.",
          tab("Data ▸ Shape Keys ▸ Value"),
          { see: "The field turns yellow." },
        ],
        ["Play it with the space bar.", VIEW],
      ],
      "The eyes close and open once in a second.",
      [
        [
          "The eyes are always closed.",
          "You changed Basis. Undo, and select Key 1 before you go to Edit Mode.",
        ],
        [
          "Blender does not let you add a Mirror modifier.",
          "Modifiers that change the number of points and shape keys do not go together. That is why the eyes were made real before.",
        ],
      ],
    ),
    q: quiz(
      "How long is a natural blink?",
      "A few frames",
      ["About two seconds", "One whole animation"],
      "People blink in a tenth to a third of a second, and every few seconds.",
    ),
    second: {
      task: "Let Pip talk",
      goal: "Open and close the mouth like a word.",
      why: "Players look at the mouth. Even a simple movement makes a voice believable.",
      result: "Pip waves, talks and blinks.",
      pre,
      blender: blender(
        "Shape keys for a mouth",
        ["Properties", "Data", "Shape Keys"],
        "animation/shape_keys/shape_keys_panel.html",
        [
          [
            "Go to frame 1, select the mouth, and add two Shape Keys.",
            tab("Data ▸ Shape Keys"),
          ],
          [
            "In Edit Mode, press A, S X 0.6 and S Z 1.5. Leave Edit Mode.",
            EDIT,
            { see: "A narrow, high mouth." },
          ],
          [
            "Set keys for Value: 0 in frame 1, 1 in frame 4, 0.2 in frame 7, 1 in frame 10, and 0 in frame 13.",
            tab("Data ▸ Shape Keys ▸ Value"),
          ],
          [
            "Play it with the space bar.",
            VIEW,
            { see: "All three animations together." },
          ],
        ],
        "It looks like two short syllables.",
        [
          [
            "The mouth moves like a machine.",
            "Do not close it completely between the syllables, and make them unequal.",
          ],
          [
            "The keys are at the wrong time.",
            "Drag them in the Timeline. The keys of the selected object are shown there.",
          ],
        ],
        {
          notes:
            "Games with much dialogue use about eight mouth shapes, one for each group of sounds. Free programs such as Rhubarb Lip Sync can choose them from a voice.",
        },
      ),
      q: quiz(
        "What is a shape key good for?",
        "Smiles, blinking and mouths",
        ["Bending an elbow", "Walking"],
        "Joints turn, and bones can do that. Faces change their shape, and shape keys can do that.",
        1,
      ),
    },
  },
  "character-modeling-in-blender-11": {
    task: "Export Pip for a game",
    goal: "Write one .glb file with model, bones, shapes, textures and animation.",
    why: "An export that forgets half of the model costs hours. Once the settings are right, the collection remembers them.",
    result: "pip.glb with about 5,000 triangles.",
    pre: [
      ...pre,
      "Save the Blender file first. The export is written beside it",
    ],
    blender: blender(
      "Collection exporter",
      ["Properties", "Collection", "Exporters"],
      "addons/scene_gltf2.html",
      [
        [
          "Open the Collection tab and click + below Exporters.",
          tab("Collection ▸ Exporters"),
        ],
        ["Choose glTF 2.0.", tab("Collection ▸ Exporters")],
        [
          "Write //pip.glb into File Path.",
          tab("Collection ▸ Exporters ▸ glTF 2.0"),
        ],
        [
          "Open Data and Mesh, and switch Apply Modifiers on.",
          tab("Collection ▸ Exporters ▸ glTF 2.0"),
        ],
        [
          "Open Animation and set Animation Mode to Active actions merged.",
          tab("Collection ▸ Exporters ▸ glTF 2.0"),
        ],
        [
          "Click Export All.",
          tab("Collection ▸ Exporters"),
          { see: "Exported 1 files from collection 'Collection'." },
        ],
      ],
      "The file is about 1 MB. With the sculpture inside it would be much larger.",
      [
        [
          "Half of the body is missing.",
          "Apply Modifiers is off. Mirror and Subdivision are not in the file then.",
        ],
        [
          "The file is huge, or the hair is white.",
          "The sculpture is still in the same collection. Move it to another one with M.",
        ],
      ],
      {
        notes:
          "FBX works in Unity and Unreal, too. glTF is an open format, and one .glb file holds everything.",
      },
    ),
    q: quiz(
      "What happens without Apply Modifiers?",
      "The export contains only the half cage without rounding",
      ["The bones are missing", "The file gets another name"],
      "Modifiers are only a recipe. The exporter has to cook it.",
    ),
    second: {
      engines: ["godot"],
      task: "Bring Pip into Godot",
      goal: "Put the character into a scene and play its animation.",
      why: "A character is finished when it lives in a game, not before.",
      result: "Pip waves, talks and blinks in Godot.",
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
            "Put pip.glb into the folder of the project. In our project it is already there.",
            "FileSystem",
            { see: "Two pictures appear beside it: the textures." },
          ],
          [
            "Select Main, click Instantiate Child Scene, and choose pip.glb.",
            "Scene dock",
            { see: "Pip stands on the grass." },
          ],
          [
            "The new node has the name of the collection. Rename it to Pip with F2.",
            "Scene dock",
          ],
          [
            "Give Main a script and find the AnimationPlayer.",
            "Script ▸ main.gd",
            {
              code: ["gdscript", lively.split("\n").slice(1, 4).join("\n")],
            },
          ],
          [
            "Let the animation repeat, and play it.",
            "Script ▸ main.gd ▸ _ready",
            {
              code: ["gdscript", lively.split("\n").slice(4, 6).join("\n")],
            },
          ],
          [
            "Press F6.",
            "Run bar ▸ Run Current Scene (F6)",
            { see: "Pip waves, talks and blinks." },
          ],
        ],
        check:
          "Change a color in Blender and press Export All again. Godot shows the new color without any other step.",
        mistakes: [
          [
            "Node not found: Pip/AnimationPlayer.",
            "The name of the node and the name in the script have to be the same, with the same large letters.",
          ],
          [
            "Pip is too large or too small.",
            "Check the size in Blender, and apply the scale with Ctrl+A. One metre in Blender is one metre in Godot.",
          ],
        ],
      },
      q: quiz(
        "Why does Pip have the right size in Godot at once?",
        "Both programs count in metres, and the scale was applied",
        ["Godot measures every model", "Because of the texture"],
        "This is the reason for working with real numbers from the first block on.",
        1,
      ),
    },
  },
};

export default Object.fromEntries(
  Object.entries(course).map(([id, { second, ...lesson }]) => [
    id,
    {
      engines: ["blender"],
      ...lesson,
      second: { engines: ["blender"], ...second },
    },
  ]),
);
