// Tutorials: Model and Texture Optimization. Shorthand is documented in common.mjs, and
// `second` is the other task of a lesson. The Blender tasks were done in Blender 5.3.1
// and the others in Godot 4.8, on 27 December 2026, and filmed (scripts/videos). The
// videos show the same steps in the same order. All numbers were measured.
import * as c from "./props.mjs";

const B = "https://docs.blender.org/manual/en/latest/";
const G = "https://docs.godotengine.org/en/stable/";
const EDIT = "Edit Mode ▸ 3D Viewport";
const PANEL = "Panel at the lower left";
const EXPORT = "Properties ▸ Collection ▸ Exporters";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const pre = {
  blender: [
    "Blender 5 or newer, and the file of this task. You can download it above the steps",
    "The basics of Edit Mode, for example from Blender for Games",
  ],
  godot: [
    "Godot 4.3 or newer, and the project of this task. You can download it above the steps",
    "Close other programs before you measure, and compare only numbers of the same computer",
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
/** The lines of a script between two texts. */
const from = (text, first, last) => {
  const rows = text.trimEnd().split("\n");
  const a = rows.findIndex((row) => row.includes(first));
  const b = last ? rows.findIndex((row, n) => n >= a && row.includes(last)) : a;
  if (a < 0 || b < 0) throw Error("Not in the script: " + first);
  return { code: ["gdscript", rows.slice(a, b + 1).join("\n")] };
};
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
  // ---------- Less geometry ----------
  blender(
    [
      "See what a model costs",
      "Read the numbers of a model, and merge double corners.",
      "Two models can look the same and cost very different amounts. The picture does not tell you, but the numbers do.",
      "A well with 23,373 vertices instead of 93,184, which looks the same.",
    ],
    [
      "Statistics and Merge by Distance",
      ["3D Viewport", "Viewport Overlays", "Statistics"],
      "modeling/meshes/editing/mesh/merge.html",
      [
        [
          "Click the small arrow beside the overlay button, and switch Statistics on.",
          "3D Viewport ▸ Viewport Overlays",
        ],
        [
          "Read the number of vertices and triangles.",
          "3D Viewport, upper left",
          { see: "93,184 vertices and 46,592 triangles." },
        ],
        [
          "Press Tab, A and M, and choose By Distance.",
          EDIT + " ▸ Mesh ▸ Merge",
          { see: "Removed 69811 vertices." },
        ],
        [
          "Press Tab again, and compare the picture and the numbers.",
          "3D Viewport",
        ],
      ],
      "The well looks as before, and only a quarter of the vertices is left.",
      [
        [
          "Small parts melt together.",
          "The distance is too large. Open the panel at the lower left, and make Merge Distance smaller.",
        ],
        [
          "Nothing was removed.",
          "Then the model has no double corners. That is good. Go on with the next task.",
        ],
      ],
      {
        notes:
          "A simple prop in a game needs some hundred to a few thousand triangles. How many are right depends on how large it gets on the screen.",
      },
    ],
    quiz(
      "Why do many models have several vertices in the same place?",
      "Every face brought corners of its own, often through an import",
      ["It makes the model stronger", "Blender always works like that"],
      "Merging them saves memory, and only then can faces be shaded smoothly together.",
    ),
  ),
  blender(
    [
      "Cut off what nobody sees",
      "Delete the part of a model that is under the ground.",
      "Hidden faces cost memory and work on each frame, and give nothing back.",
      "A well that ends at the ground, with 7,000 triangles less.",
    ],
    [
      "Delete hidden parts",
      ["3D Viewport", "Toggle X-Ray", "Box Select"],
      "modeling/meshes/editing/mesh/delete.html",
      [
        [
          "Press Numpad 1, Tab, 1 and Alt+Z. Now you look through the model from the front.",
          EDIT,
          { see: "Wall and posts go below the red line." },
        ],
        [
          "Drag a box around everything under the red line.",
          EDIT,
          { see: "The lower part is orange." },
        ],
        ["Press X, and choose Vertices.", EDIT + " ▸ Mesh ▸ Delete"],
        [
          "Press Alt+Z and Tab.",
          "3D Viewport",
          { see: "The well stands on the ground." },
        ],
      ],
      "Look at the well from below. It is open there, and that is fine.",
      [
        [
          "The back of the wall is still there.",
          "X-Ray was off, so the box selected only what you saw. Undo, and press Alt+Z first.",
        ],
        [
          "There is a gap at the ground.",
          "The box went too high. Begin again, and stop just below the red line.",
        ],
      ],
    ],
    quiz(
      "Which faces may you delete?",
      "Those that no camera in the game can ever see",
      ["All that are small", "All on the back of a figure"],
      "In a game with a free camera, players do see the back. Under the ground, they do not.",
      1,
    ),
  ),
  blender(
    [
      "Dissolve flat areas",
      "Reduce polygons where they change nothing.",
      "A flat wall made of 1600 squares looks exactly like a flat wall made of one.",
      "2,427 triangles instead of 39,119.",
    ],
    [
      "Polygon reduction with Limited Dissolve",
      ["3D Viewport", "Mesh", "Delete", "Limited Dissolve"],
      "modeling/meshes/editing/mesh/delete.html",
      [
        ["Press Tab and A, and look at the roof.", EDIT],
        ["Press X, and choose Limited Dissolve.", EDIT + " ▸ Mesh ▸ Delete"],
        [
          "Open the panel, and look at Max Angle.",
          PANEL,
          { see: "With 5 degrees, the round wall gets corners." },
        ],
        [
          "Set Max Angle to 1.",
          PANEL,
          { see: "The roof is one face, and the wall is still round." },
        ],
        ["Press Tab, and read the triangles.", "3D Viewport"],
      ],
      "The outline of the well did not change.",
      [
        [
          "Round parts got corners.",
          "The angle is larger than the one between two sides. A circle with 128 sides has 2.8 degrees from side to side.",
        ],
        [
          "The colors are mixed up.",
          "Choose Material under Delimit as well, so that faces with different materials stay apart.",
        ],
      ],
      {
        notes:
          "Faces with many corners are fine for flat things that never bend. A character needs clean quads instead: see Retopology in Character Modeling in Blender.",
      },
    ],
    quiz(
      "What does Limited Dissolve join?",
      "Neighbouring faces that lie almost in one plane",
      ["All small faces", "Faces that nobody sees"],
      "So the shape stays, and only lines disappear that you could not see anyway.",
      1,
    ),
  ),
  blender(
    [
      "Take sides from a circle",
      "Make a round wall with fewer sides, and shade it smoothly.",
      "Round things swallow most triangles. With smooth shading, a few sides look round.",
      "A wall with 32 sides instead of 128 that still looks round.",
    ],
    [
      "Mesh simplification",
      ["3D Viewport", "Select", "Checker Deselect"],
      "modeling/meshes/selecting/checker_deselect.html",
      [
        ["Press Tab, 2 and Alt+A. Now you work with edges.", EDIT],
        [
          "Hold Ctrl and Alt, and click an upright edge of the wall.",
          EDIT,
          { see: "All 128 upright edges are selected." },
        ],
        [
          "Press F3, write checker, and press Enter. Open the panel, and set Selected to 3.",
          EDIT + " ▸ Select ▸ Checker Deselect",
          { see: "Three edges are selected, and one is not." },
        ],
        ["Press Ctrl+X.", EDIT + " ▸ Mesh ▸ Delete ▸ Dissolve Edges"],
        [
          "Press Tab. Click the well with the right button, and choose Shade Auto Smooth.",
          "Object ▸ Shade Auto Smooth",
          { see: "The wall looks round." },
        ],
      ],
      "Go close to the upper edge. There you see the 32 sides, and nowhere else.",
      [
        [
          "Only a part of the wall was selected.",
          "The ring stops at a face that is not a quad. Undo the last dissolve, and use 1 degree there.",
        ],
        [
          "Everything looks like soap.",
          "Shade Smooth rounds all edges. Shade Auto Smooth keeps those above 30 degrees sharp.",
        ],
      ],
    ],
    quiz(
      "Where do you still see that a circle has few sides?",
      "At its outline",
      ["In the middle of the wall", "Nowhere"],
      "Shading hides the edges on the area, but not the shape of the outline. So large things need more sides.",
    ),
  ),
  // ---------- Fewer materials, far shapes ----------
  blender(
    [
      "Turn six materials into one",
      "Bake the colors into the corners of the model.",
      "Every material is an order of its own to the graphics card. Six materials are six orders, for every single well.",
      "One material with all six colors, and without a texture.",
    ],
    [
      "Material optimization",
      ["Properties", "Data", "Color Attributes"],
      "render/cycles/baking.html",
      [
        [
          "Count the materials of the well.",
          "Properties ▸ Material",
          { see: "Stone, Wood, Roof, Metal, Rope and Water." },
        ],
        [
          "Add a Color Attribute. Choose Face Corner and Byte Color.",
          "Properties ▸ Data ▸ Color Attributes",
        ],
        ["Set Render Engine to Cycles.", "Properties ▸ Render"],
        [
          "Set Bake Type to Diffuse, switch Direct and Indirect off, and set Target to Active Color Attribute.",
          "Properties ▸ Render ▸ Bake",
        ],
        ["Click Bake, and wait a moment.", "Properties ▸ Render ▸ Bake"],
        [
          "Remove five materials with the minus button.",
          "Properties ▸ Material",
          { see: "The whole well is blue." },
        ],
        [
          "Click the yellow dot of Base Color, and choose Color Attribute. Name the material Paint.",
          "Properties ▸ Material ▸ Surface",
          { see: "All six colors are back." },
        ],
      ],
      "The list of materials has one entry, and the well has six colors.",
      [
        [
          "The colors are dark or have shadows.",
          "Direct and Indirect were still on. Only Color may be chosen.",
        ],
        [
          "One color runs into the next one.",
          "The attribute lies on points. Make a new one for Face Corner, so that each face keeps its own color.",
        ],
      ],
      {
        notes:
          "For pictures instead of plain colors, use a texture atlas: several models share one picture and one material. How this works in 2D is shown in Optimization in Godot, lesson 7.",
      },
    ],
    quiz(
      "Why is one material faster than six?",
      "The graphics card gets one order for the whole model",
      ["One color needs less electricity", "The model gets fewer triangles"],
      "These orders are called draw calls. The processor prepares each of them.",
    ),
  ),
  blender(
    [
      "Make simpler shapes for the distance",
      "Make two far versions of a model with the Decimate modifier.",
      "A well far away is a few pixels high. 2,143 triangles for it are too many.",
      "Three shapes with 2,143, 857 and 535 triangles.",
    ],
    [
      "Level of detail with Decimate",
      ["Properties", "Modifiers", "Add Modifier", "Generate", "Decimate"],
      "modeling/modifiers/generate/decimate.html",
      [
        [
          "Click the well. Press Shift+D X 2.6 Enter, and name the copy Well_LOD1 with F2.",
          "3D Viewport",
        ],
        [
          "Add a Decimate modifier with a Ratio of 0.4.",
          "Properties ▸ Modifiers",
          { see: "It still looks nearly the same." },
        ],
        [
          "Copy this one with Shift+D X -5.2 Enter. Name it Well_LOD2, and set Ratio to 0.12.",
          "Properties ▸ Modifiers",
          { see: "The shape breaks." },
        ],
        [
          "Go up with the Ratio until the well holds again, here at 0.25.",
          "Properties ▸ Modifiers",
        ],
        [
          "Press A and Alt+G.",
          "Object ▸ Clear ▸ Location",
          { see: "All three stand in the same place." },
        ],
      ],
      "Zoom out until the well is as large as a fingernail. You should not see which one it is.",
      [
        [
          "The far shape has holes.",
          "The Ratio is too low for this model. Go up, or build a simple shape by hand.",
        ],
        [
          "It flickers in the end.",
          "Three shapes lie in one place, so that is normal here. The game shows only one.",
        ],
      ],
    ],
    quiz(
      "How do you judge a far shape?",
      "From the distance at which the game will show it",
      ["As close as possible", "By the number of its materials"],
      "From close up, every simple shape looks bad. Nobody will see it from there.",
      1,
    ),
  ),
  // ---------- Into the engine ----------
  blender(
    [
      "Export a model with its far shapes",
      "Write all three shapes into one .glb file.",
      "Without one switch, the modifiers are lost, and all three shapes arrive at full size.",
      "The file well.glb with 154 kilobytes. The wasteful one had 2.5 megabytes.",
    ],
    [
      "glTF exporter",
      ["Properties", "Collection", "Exporters", "glTF 2.0"],
      "addons/scene_gltf2.html",
      [
        ["Open the tab Collection, and add the exporter glTF 2.0.", EXPORT],
        ["Write //well.glb as File Path.", EXPORT + " ▸ File Path"],
        ["Switch Apply Modifiers on.", EXPORT + " ▸ Data ▸ Mesh"],
        [
          "Click Export All.",
          EXPORT,
          { see: "well.glb lies beside the Blender file." },
        ],
      ],
      "Compare the size of the file with well-heavy.glb from the next task.",
      [
        [
          "The colors are missing in the engine.",
          "The material needs the Color Attribute in Base Color. Only then are the colors exported.",
        ],
        [
          "All shapes have the same number of triangles.",
          "Apply Modifiers is off. Switch it on, and export again.",
        ],
      ],
    ],
    quiz(
      "What happens without Apply Modifiers?",
      "The far shapes arrive with all their triangles",
      ["The file cannot be opened", "The names are lost"],
      "Decimate is only a modifier. In the file, there would be three equal shapes.",
    ),
  ),
  godot(
    [
      "Compare the old model with the new one",
      "Measure 1,500 wells, before and after.",
      "Only numbers show if the work was worth it, and where to go on.",
      "55 draw calls instead of 204, and a shorter frame.",
    ],
    [
      "Draw-call reduction",
      ["Script", "village.gd"],
      "tutorials/performance/index.html",
      [
        [
          "Press F6, wait a few seconds, and write the numbers down.",
          RUN,
          { see: "204 draw calls, and about 8.3 million triangles." },
        ],
        [
          "Think about which number belongs to which mistake: materials, triangles or memory.",
          "Game window",
        ],
        [
          "Open village.gd, and load well.glb instead of well-heavy.glb.",
          "Script ▸ village.gd ▸ _ready",
          from(c.villageLight, "preload"),
        ],
        [
          "Press F6 again.",
          RUN,
          { see: "55 draw calls, and about 5.2 million triangles." },
        ],
      ],
      "In our measurement, the frame went from 2.3 to 1.0 milliseconds. Your numbers are different, but the direction is the same.",
      [
        [
          "The triangles fell less than expected.",
          "Godot already took simpler shapes of the old well far away. Draw calls and memory show the difference better.",
        ],
        [
          "The numbers jump.",
          "They need a few seconds to settle. Compare them always after the same time.",
        ],
      ],
      {
        notes:
          "GPU instancing: Godot draws equal meshes with equal materials together. That is why 1,500 wells need only a few draw calls, and why one material is worth so much.",
      },
    ],
    quiz(
      "Which mistake of the old well caused most draw calls?",
      "Its six materials",
      ["Its height", "Its double corners"],
      "Every material is drawn for itself. Double corners cost memory, but no draw calls.",
    ),
  ),
  // ---------- Levels of detail in the engine ----------
  godot(
    [
      "Show your own shapes by distance",
      "Switch between three shapes with visibility ranges.",
      "The automatic shapes of Godot are good, but they cannot leave out a bucket, or replace a door by a box. Yours can.",
      "Less than a third of the triangles for 2,000 wells.",
    ],
    [
      "Level of detail (LOD)",
      ["GeometryInstance3D", "Visibility Range"],
      "tutorials/3d/visibility_ranges.html",
      [
        [
          "Press F6, and write the triangles down.",
          RUN,
          { see: "About 7 million." },
        ],
        [
          "Open village.gd, and look at add_shape. It sets where a shape begins and ends.",
          "Script ▸ village.gd ▸ add_shape",
          from(c.villageLods, "visibility_range_begin", "visibility_range_end"),
        ],
        [
          "Add all three shapes, each for its own distance.",
          "Script ▸ village.gd ▸ _ready",
          from(c.villageLods, "place, 0, 20", "place, 50, 0"),
        ],
        ["Press F6 again.", RUN, { see: "About 2.1 million." }],
      ],
      "Change 20 to 5 and look closely. Now you see where the shapes change.",
      [
        [
          "Wells disappear at some distance.",
          "The end of one shape has to be the beginning of the next one. The last one ends with 0.",
        ],
        [
          "Two shapes flicker into each other.",
          "The ranges overlap. Set the same number on both sides, or use Fade Mode for a soft change.",
        ],
      ],
      {
        notes:
          "Unreal Engine and Unity have the same idea: LODs in the Static Mesh Editor, and the component LOD Group.",
      },
    ],
    quiz(
      "When are your own far shapes worth the work?",
      "When far things should lose whole parts",
      ["Always, for every small thing", "Only in 2D games"],
      "Try the automatic ones first. They cost you nothing.",
      1,
    ),
  ),
  godot(
    [
      "Join whole blocks of houses far away",
      "Replace groups of houses by one mesh in the distance.",
      "1,600 different houses cannot be drawn together. Even simple boxes become expensive then.",
      "542 draw calls instead of 2,771, in a third of the time.",
    ],
    [
      "Hierarchical level of detail (HLOD)",
      ["GeometryInstance3D", "Visibility Range"],
      "tutorials/3d/visibility_ranges.html",
      [
        [
          "Press F6, and write the draw calls down.",
          RUN,
          { see: "2,771 draw calls, but only 33,000 triangles." },
        ],
        [
          "Open town.gd. Every house has a size and a color of its own.",
          "Script ▸ town.gd ▸ add_block",
        ],
        [
          "Write join. It puts 16 houses into one mesh, and their colors into the corners.",
          "Script ▸ town.gd ▸ join",
          from(c.townBlocks, "func join", "house.position - middle"),
        ],
        [
          "Show the houses up to 40 metres, and the block from there on.",
          "Script ▸ town.gd ▸ join",
          from(c.townBlocks, "# Near the camera", "add_child(block)"),
        ],
        [
          "Call join at the end of add_block, and press F6.",
          "Script ▸ town.gd ▸ add_block",
          {
            ...from(c.townBlocks, "\tjoin(middle"),
            see: "542 draw calls.",
          },
        ],
      ],
      "In our measurement, the frame went from 2.8 to 0.9 milliseconds.",
      [
        [
          "Far houses are too bright.",
          "The material of the block needs Vertex Color ▸ Is sRGB. painted.tres already has it.",
        ],
        [
          "Everything became one block.",
          "Do not join too much. A block is drawn completely, even if only one corner of it is in the picture.",
        ],
      ],
      {
        notes:
          "This is static batching, but only for the distance. Frustum culling still works, because every block is a mesh of its own: Godot leaves out blocks outside of the picture. Unreal Engine makes such groups for you under the name HLOD.",
      },
    ],
    quiz(
      "Why not join the whole town into one mesh?",
      "Then Godot could never leave out a part of it",
      ["A mesh may only have 16 houses", "The colors would be lost"],
      "Groups of a middle size are best: few orders, and still parts that can be skipped.",
    ),
  ),
  // ---------- Pictures instead of models ----------
  blender(
    [
      "Take a picture of a tree",
      "Render a model with a transparent background.",
      "A forest at the horizon is millions of triangles, and nobody sees one of them. A picture of a tree is enough there.",
      "tree0001.png with 512 by 512 pixels, and nothing but the tree.",
    ],
    [
      "Impostor picture",
      ["Properties", "Render", "Film", "Transparent"],
      "render/output/properties/output.html",
      [
        [
          "Press Numpad 0.",
          "3D Viewport ▸ View ▸ Cameras ▸ Active Camera",
          { see: "The camera sees the tree straight from the front." },
        ],
        ["Switch Transparent on.", "Properties ▸ Render ▸ Film"],
        [
          "Set Resolution X and Y to 512, and the path to //tree.",
          "Properties ▸ Output",
          { see: "The picture is square, and the tree fits in." },
        ],
        [
          "Press Ctrl+F12.",
          "Render ▸ Render Animation",
          { see: "tree0001.png lies beside the Blender file." },
        ],
      ],
      "Open the picture in another program. Around the tree, you see through.",
      [
        [
          "The background is gray.",
          "Transparent is off, or Color in the Output tab is RGB. It has to be RGBA.",
        ],
        [
          "The tree gets smaller towards the back.",
          "Use an orthographic camera. It is already set in this file.",
        ],
      ],
    ],
    quiz(
      "Why does the camera have no perspective here?",
      "The picture is for trees that are far away",
      ["Otherwise the file is too large", "Blender cannot render it otherwise"],
      "From far away, we see nearly no perspective in a single tree.",
      1,
    ),
  ),
  godot(
    [
      "Plant a forest of pictures",
      "Replace far trees by a picture that turns to the camera.",
      "1,500 trees with 10,472 triangles each are too much for many graphics cards.",
      "A tenth of the work for the graphics card, and the same forest.",
    ],
    [
      "Impostors and billboards",
      ["StandardMaterial3D", "Billboard", "Mode"],
      "tutorials/3d/standard_material_3d.html",
      [
        [
          "Press F6, and write the time of the graphics card down.",
          RUN,
          { see: "About 27 million triangles." },
        ],
        [
          "Double-click card.tres. It is a flat square with your picture. Alpha Scissor cuts out the tree, and Billboard turns it.",
          "FileSystem dock ▸ card.tres",
        ],
        [
          "Let the model end at 25 metres.",
          "Script ▸ forest.gd ▸ _ready",
          from(c.forestPictures, "tree.visibility_range_end"),
        ],
        [
          "Let the picture begin there, in the same place.",
          "Script ▸ forest.gd ▸ _ready",
          from(c.forestPictures, "var card", "add_child(card)"),
        ],
        ["Press F6 again.", RUN, { see: "About 1.5 million triangles." }],
      ],
      "In our measurement, the graphics card went from 4.0 to 0.4 milliseconds. Change 25 to 8, and you find the pictures.",
      [
        [
          "The trees lie down when you look from above.",
          "Set Billboard to Y-Billboard. Then they only turn around the upright axis.",
        ],
        [
          "There are white lines around the trees.",
          "Render with a transparent background, and use Alpha Scissor instead of Alpha.",
        ],
      ],
      {
        notes:
          "All trees show the same side. In a real forest, use three or four different pictures. From a plane, use models with few triangles instead, because a picture has no top.",
      },
    ],
    quiz(
      "Where do pictures of trees not work?",
      "Close to the camera, and seen from above",
      ["At the horizon", "Behind a house"],
      "A flat picture has only one side. As soon as you walk around it, you notice.",
    ),
  ),
  // ---------- Textures ----------
  godot(
    [
      "Pack three pictures into one",
      "Put shadows, roughness and metal into the colors of one picture.",
      "A gray picture is stored three times: as red, green and blue. That is wasted memory.",
      "One picture instead of three, and the same look.",
    ],
    [
      "Channel packing for textures",
      ["ORMMaterial3D", "ORM", "Texture"],
      "classes/class_ormmaterial3d.html",
      [
        [
          "Press F6, and write the memory down.",
          RUN,
          {
            see: "Pictures in memory: 83.0 MB, most of it for the screen itself.",
          },
        ],
        [
          "Look at ao.png, rough.png and metal.png. All three are gray.",
          "FileSystem dock",
        ],
        [
          "Open pack.gd, and write the script that packs them.",
          "Script ▸ pack.gd",
          from(c.pack, "@tool", "scan()"),
        ],
        [
          "Press Ctrl+S, and then Ctrl+Shift+X.",
          "Script ▸ File ▸ Run",
          { see: "orm.png lies in the project, in strange colors." },
        ],
        [
          "Double-click packed.tres. Drag orm.png onto Texture.",
          "Inspector ▸ ORM ▸ Texture",
        ],
        [
          "Click Ball. Drag packed.tres onto Material Override, and press F6.",
          "Inspector ▸ Geometry ▸ Material Override",
          { see: "Pictures in memory: 81.6 MB." },
        ],
      ],
      "1.4 MB less sounds small. With 50 such materials it is 70 MB, and with larger pictures much more. The copper shines, the rust is dull, and the gaps are dark.",
      [
        [
          "Metal and rust are exchanged.",
          "The order has to be occlusion, roughness, metallic: red, green, blue.",
        ],
        [
          "The memory did not fall.",
          "Something still uses one of the old pictures. Look for look.tres in your scene.",
        ],
      ],
      {
        notes:
          "Texture compression comes on top. Godot switches it on by itself for pictures that it finds in a 3D scene, and you can set it in the Import dock, as in Optimization in Godot, lesson 6. A size of 2048 instead of 1024 costs four times as much memory, so begin small. Unreal Engine and Unity use packed pictures in the same way.",
      },
    ],
    quiz(
      "What does ORM mean?",
      "Occlusion, roughness, metallic",
      ["Only red materials", "Original resolution mode"],
      "Three gray pictures fit into the red, green and blue of one picture.",
      1,
    ),
  ),
  godot(
    [
      "Stream large pictures",
      "Keep large textures in memory only while they are near.",
      "A large game has more pictures than any graphics card can hold. So it only keeps those it needs now.",
      "The memory depends on what is near, and not on the size of the game.",
    ],
    [
      "Asset streaming and memory management",
      ["ResourceLoader", "load_threaded_request"],
      "tutorials/io/background_loading.html",
      [
        [
          "Press F6, and watch the memory while the camera walks.",
          RUN,
          { see: "337 MB, all the time." },
        ],
        [
          "Open gallery.gd. It loads all 16 large pictures at the start.",
          "Script ▸ gallery.gd ▸ _ready",
        ],
        [
          "Begin with the small pictures, and remember boards and pictures.",
          "Script ▸ gallery.gd ▸ _ready",
          from(c.galleryStream, "var boards", "boards.append"),
        ],
        [
          "Show the small picture while a board is far away.",
          "Script ▸ gallery.gd ▸ _process",
          from(c.galleryStream, "func _process", "look.albedo_texture = small"),
        ],
        [
          "Load the large one in the background when it is near, and press F6.",
          "Script ▸ gallery.gd ▸ _process",
          {
            ...from(c.galleryStream, "elif", "load_threaded_get(large)"),
            see: "The memory goes up and down, far below 337 MB.",
          },
        ],
      ],
      "Change 10.0 to 4.0. The memory falls again, but now you see the small pictures for a moment.",
      [
        [
          "The game stops for a moment.",
          "load() waits for the file. Use load_threaded_request, and ask later whether it is ready.",
        ],
        [
          "The memory never falls.",
          "Something still holds the large pictures, such as an array. A picture leaves the memory when nobody uses it any more.",
        ],
      ],
    ],
    quiz(
      "When does Godot remove a picture from memory?",
      "When nothing uses it any more",
      ["After one minute", "Only at the end of the game"],
      "That is why the boards go back to the small picture.",
    ),
  ),
  // ---------- Materials and a plan ----------
  godot(
    [
      "Switch off expensive looks",
      "Lower the shader complexity of a material.",
      "A material is a small program that runs for each point of the screen. Two switches can double its work.",
      "More than a quarter less work for the graphics card, and still round stones.",
    ],
    [
      "Shader complexity",
      ["StandardMaterial3D", "Height", "Deep Parallax"],
      "tutorials/3d/standard_material_3d.html",
      [
        ["Press F6, and write the time of the graphics card down.", RUN],
        ["Double-click look.tres.", "FileSystem dock ▸ look.tres"],
        [
          "Switch Height off.",
          "Inspector ▸ Height",
          { see: "The stones get a little flatter." },
        ],
        [
          "Switch Clearcoat off.",
          "Inspector ▸ Clearcoat",
          { see: "Nearly no difference." },
        ],
        [
          "Press F6 again.",
          RUN,
          { see: "The time of the graphics card is lower." },
        ],
      ],
      "In our measurement, it went from 0.18 to 0.13 milliseconds. On a phone, such a step can decide.",
      [
        [
          "The street is completely flat now.",
          "You switched off Normal Map as well. It is cheap, so leave it on.",
        ],
        [
          "The time did not change.",
          "The street has to fill the screen. A material costs only where you see it.",
        ],
      ],
    ],
    quiz(
      "On which surface does an expensive material cost most?",
      "On one that fills the screen",
      ["On a coin", "On one with many triangles"],
      "The program of the material runs once for each point that you see of it.",
    ),
  ),
  godot(
    [
      "Let the game list its expensive models",
      "Write a report that shows where to begin.",
      "In a large project, nobody remembers every model. A list finds the well with 46,592 triangles in a second.",
      "A list of all models by cost, with a mark above your budget.",
    ],
    [
      "Cost report",
      ["Mesh", "surface_get_arrays"],
      "classes/class_mesh.html",
      [
        [
          "Give the label Report a script with a budget.",
          "Script ▸ report.gd",
          from(c.report, "extends Label", "BUDGET :="),
        ],
        [
          "Go through all meshes, and count their triangles.",
          "Script ▸ report.gd ▸ _ready",
          from(c.report, "func _ready", "triangles +="),
        ],
        [
          "Remember the count, the name and the number of materials.",
          "Script ▸ report.gd ▸ _ready",
          from(c.report, "rows.append"),
        ],
        [
          "Sort the list, and write it into the label.",
          "Script ▸ report.gd ▸ _ready",
          from(c.report, "rows.sort_custom", "too much"),
        ],
        [
          "Press F6.",
          RUN,
          { see: "OldWell is at the top, and NewWell at the bottom." },
        ],
      ],
      "Put three of your own models under Models. Which one will you repair first?",
      [
        [
          "The list is empty.",
          "The models have to lie below the node Models, and the report looks for exactly this name.",
        ],
        [
          "A model is marked, but I need it like that.",
          "Then keep it. A budget is a question, and not a law. A hero may cost more than a well.",
        ],
      ],
    ],
    quiz(
      "What do you optimize first?",
      "What costs most, and is seen often",
      ["What you made first", "Every model a little"],
      "One repaired well saved more here than a hundred small changes would.",
      1,
    ),
  ),
];

export default Object.fromEntries(
  Array.from({ length: tasks.length / 2 }, (_, i) => [
    `model-and-texture-optimization-${i + 1}`,
    { ...tasks[i * 2], second: tasks[i * 2 + 1] },
  ]),
);
