// Tutorials: Optimization in Godot. Shorthand is documented in common.mjs, and
// `second` is the other task of a lesson. Every step was done in Godot 4.8 on
// 27 December 2026 and filmed (scripts/videos/godot). The videos show the same
// steps in the same order. All numbers were measured on one computer.
import * as c from "./optimize.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const P = D + "tutorials/performance/";
const gd = (text) => ({
  code: ["gdscript", text.replace(/^\n+/, "").trimEnd()],
});
const lines = (text, from, to) =>
  text
    .split("\n")
    .slice(from - 1, to)
    .join("\n");
const end = (task, file) => c.projects[task].end[file];
const RUN = "Run bar ▸ Run Current Scene (F6)";
const inspector = (path) => "Inspector ▸ " + path;
const plus = (parent) => `Scene dock ▸ ${parent} ▸ +`;
const IMPORTS = "FileSystem dock ▸ the picture, then the Import dock";
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "The game shows its numbers in the corner. Yours will differ from ours, so compare only before and after on the same computer",
];
/** What the video shows, and on which computer. */
const ours = (text) => ({
  notes: `In our recording (Ryzen 9 7900X, RTX 5070 Ti, 960 × 540) ${text} Times change a little from run to run, and on an older computer or a phone they are longer.`,
});
const godot = (name, at, docs, steps, check, mistakes, more = {}) => ({
  ...{ name, at: [at], panel: at[0], docs, steps, check, mistakes },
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
  "optimization-in-godot-1": {
    task: "Let the game tell its numbers",
    goal: "Show the time of a frame, the work of the graphics card, draw calls and triangles.",
    why: "Without numbers you guess, and most guesses about speed are wrong.",
    result: "Four lines in the corner that you can use in every project.",
    pre,
    godot: godot(
      "Performance monitors",
      ["Script", "numbers.gd"],
      D + "classes/class_performance.html",
      [
        [
          "Select Numbers, the label below Hud, and give it a script without a template.",
          "Scene dock ▸ Numbers ▸ Attach Script",
        ],
        [
          "Switch VSync off, and let Godot measure the graphics card.",
          "Script ▸ numbers.gd",
          gd(lines(c.numbers, 3, 9)),
        ],
        [
          "Smooth both times. Single frames jump too much to read them.",
          "Script ▸ numbers.gd",
          gd(lines(c.numbers, 11, 14)),
        ],
        [
          "Ask for draw calls and triangles, and write everything into the label.",
          "Script ▸ numbers.gd ▸ _process",
          gd(lines(c.numbers, 15, 18)),
        ],
        [
          "Press F6 and wait until the numbers are calm.",
          RUN,
          { see: "More than 2000 draw calls for 400 trees." },
        ],
      ],
      "The frame time is below 16.6 ms when your computer manages 60 pictures in a second.",
      [
        [
          "The frame time is always 16.6 or 6.9.",
          "VSync is still on, so Godot waits for the screen. Only the script switches it off.",
        ],
        [
          "The graphics card shows 0.",
          "viewport_set_measure_render_time is missing.",
        ],
      ],
      { panel: "Script editor" },
    ),
    q: quiz(
      "Why do we look at milliseconds and not at pictures in a second?",
      "Milliseconds can be added and compared: each part of the game has a share",
      ["Godot cannot count pictures", "Milliseconds are always smaller"],
      "From 30 to 60 pictures you save 16.6 ms, from 500 to 1000 only 1 ms. Both look like “twice as fast”.",
      3,
    ),
    second: {
      task: "Find the slow line",
      goal: "Find out whether the processor or the graphics card is slow, and repair one loop.",
      why: "Most of the time is spent in very few places. Everything else you can leave as it is.",
      result: "The same 300 sheep, with a small part of the time.",
      pre,
      godot: godot(
        "Measure a script",
        ["Script", "sheep.gd"],
        P + "cpu_optimization.html",
        [
          [
            "Press F6 and compare Frame with Graphics card.",
            RUN,
            {
              see: "The frame is long, but the graphics card has little to do.",
            },
          ],
          [
            "Open sheep.gd. get_ticks_usec before and after the loop is a stopwatch.",
            "Script ▸ sheep.gd ▸ _process",
          ],
          [
            "Look at the line with nearest. 300 sheep look at 300 others in every frame.",
            "Script ▸ sheep.gd ▸ _process",
          ],
          [
            "Let each sheep look only in every 20th frame. The + i lets them take turns.",
            "Script ▸ sheep.gd ▸ _process",
            gd(lines(end("1-s2", "sheep.gd"), 18, 22)),
          ],
          [
            "Press F6 again.",
            RUN,
            { see: "“Sheep” needs only a small part of the time." },
          ],
        ],
        "The sheep still walk apart, and nobody sees a jump.",
        [
          [
            "Every 20th frame is slow now.",
            "The + i is missing, so all sheep look in the same frame.",
          ],
          [
            "I do not know which script is slow.",
            "Open Debugger ▸ Profiler, press Start and run the game. It lists all functions by time.",
          ],
        ],
        ours("the loop went from about 17 to 1.2 ms."),
      ),
      q: quiz(
        "The graphics card needs 2 ms, the whole frame 20 ms. What do you do?",
        "Look for a slow script",
        ["Make the pictures smaller", "Remove the shadows"],
        "Smaller pictures only help the graphics card. It is already waiting for the processor here.",
      ),
    },
  },

  "optimization-in-godot-2": {
    task: "Share one material",
    goal: "Bring 2000 crates down from thousands of draw calls to a few dozen.",
    why: "Each draw call is an order from the processor to the graphics card. Thousands of small orders take longer than the drawing itself.",
    result: "The same crates, drawn together.",
    pre,
    godot: godot(
      "Draw calls",
      ["Script", "crates.gd"],
      P + "optimizing_3d_performance.html",
      [
        ["Press F6 and read the draw calls.", RUN, { see: "More than 5000." }],
        [
          "Open crates.gd. The loop makes a new material for each crate.",
          "Script ▸ crates.gd ▸ _ready",
        ],
        [
          "Take both lines out of the loop, so that all crates share one material.",
          "Script ▸ crates.gd ▸ _ready",
          gd(lines(end("2-s1", "crates.gd"), 3, 12)),
        ],
        ["Press F6 again.", RUN, { see: "About 30 draw calls." }],
      ],
      "The picture is exactly the same.",
      [
        [
          "The draw calls stay high.",
          "The things need the same mesh as well. A new BoxMesh for each crate has the same effect as a new material.",
        ],
        [
          "But each crate should have another color.",
          "Keep one material and use an instance uniform in a shader, or a few materials instead of thousands.",
        ],
      ],
      ours("the frame went from about 2.4 to 1.1 ms."),
    ),
    q: quiz(
      "What does Godot need to draw many things together?",
      "The same mesh and the same material",
      ["The same name", "The same parent node"],
      "The Forward+ renderer then does it by itself. Every new material can break the group.",
    ),
    second: {
      task: "Grow a meadow",
      goal: "Draw 20,000 blades of grass with one node.",
      why: "Nodes are comfortable, but each one costs time. For grass, stones or stars there is a better way.",
      result: "A thick meadow that costs the processor nearly nothing.",
      pre,
      godot: godot(
        "MultiMesh",
        ["Script", "grass.gd"],
        P + "using_multimesh.html",
        [
          [
            "Press F6 and compare Frame with Graphics card.",
            RUN,
            { see: "Few draw calls, and still a long frame." },
          ],
          [
            "Open grass.gd. The loop makes 20,000 nodes.",
            "Script ▸ grass.gd ▸ _ready",
          ],
          [
            "Make a MultiMesh instead, and give it a place for each blade.",
            "Script ▸ grass.gd ▸ _ready",
            gd(lines(end("2-s2", "grass.gd"), 5, 18)),
          ],
          ["Press F6 again.", RUN, { see: "The frame is much shorter." }],
        ],
        "The meadow looks the same, and the game also starts faster.",
        [
          [
            "Nothing can be seen.",
            "instance_count has to be set after transform_format and mesh, and before the places.",
          ],
          [
            "All blades stand at the same place.",
            "set_instance_transform needs i as its first value.",
          ],
        ],
        ours(
          "the frame went from about 7.5 to 1.2 ms. The graphics card had slightly more to do, because Godot can no longer skip single blades.",
        ),
      ),
      q: quiz(
        "When is a MultiMesh a bad choice?",
        "When each thing has to be clicked, moved or destroyed by itself",
        ["When there are more than 100 things", "When the things are small"],
        "A blade in a MultiMesh is not a node. It has no script, no collision and no signals.",
        3,
      ),
    },
  },

  "optimization-in-godot-3": {
    task: "Join what stands still",
    goal: "Turn 1500 different stones into one mesh.",
    why: "When every stone has another shape, a shared material is not enough. Things that never move can become one.",
    result: "A ruin with fewer than 20 draw calls.",
    pre,
    godot: godot(
      "SurfaceTool",
      ["Script", "ruin.gd"],
      D + "classes/class_surfacetool.html",
      [
        [
          "Press F6 and read the draw calls.",
          RUN,
          { see: "Nearly 5000, although the material is shared." },
        ],
        [
          "Open ruin.gd. Each stone gets a node of its own.",
          "Script ▸ ruin.gd ▸ _ready",
        ],
        [
          "Add all stones to a SurfaceTool, and make one node at the end.",
          "Script ▸ ruin.gd ▸ _ready",
          gd(lines(end("3-s1", "ruin.gd"), 7, 13)),
        ],
        ["Press F6 again.", RUN, { see: "Fewer than 20 draw calls." }],
      ],
      "Every stone is still at its place.",
      [
        [
          "All stones lie in one heap.",
          "append_from needs the place as its third value.",
        ],
        [
          "The number of triangles is not smaller.",
          "This is right. Joining saves orders, not triangles.",
        ],
      ],
      ours("the frame went from about 3.8 to 0.5 ms."),
    ),
    q: quiz(
      "Which thing should not be joined with the house?",
      "The door that opens",
      ["The chimney", "The stairs"],
      "What moves by itself has to stay a node of its own.",
    ),
    second: {
      task: "Tame the leaves",
      goal: "Replace Alpha by Alpha Scissor for a bush.",
      why: "Transparent things are painted over each other again and again. This is one of the most common reasons for a slow picture.",
      result: "A bush that is faster, and even looks better.",
      pre,
      godot: godot(
        "Transparency",
        ["Inspector", "Material Override", "Transparency"],
        D + "tutorials/3d/standard_material_3d.html#transparency",
        [
          [
            "Press F6 and look at Graphics card.",
            RUN,
            { see: "Much work for only 600 triangles." },
          ],
          [
            "Select Bush, open Geometry, and click the picture of Material Override.",
            inspector("Geometry ▸ Material Override"),
          ],
          [
            "Open Transparency and choose Alpha Scissor.",
            inspector("Material Override ▸ Transparency"),
          ],
          [
            "Press F6 again.",
            RUN,
            { see: "Less work, and the bush throws a shadow." },
          ],
        ],
        "The leaves have sharp edges and lie correctly in front of each other.",
        [
          [
            "The edges look rough.",
            "Switch MSAA on in the Project Settings, and set Alpha Antialiasing of the material to Alpha Edge Blend.",
          ],
          [
            "Thin parts disappear.",
            "Lower Alpha Scissor Threshold. Points below this value are not drawn.",
          ],
        ],
        ours("the graphics card went from about 0.8 to 0.16 ms."),
      ),
      q: quiz(
        "Where do you need real Alpha?",
        "For a glass window",
        ["For a fence", "For the leaves of a tree"],
        "Glass is half there everywhere. A fence is either there or not.",
        3,
      ),
    },
  },

  "optimization-in-godot-4": {
    task: "Let distant things get simpler",
    goal: "Make simpler copies of a mesh, and let Godot choose.",
    why: "A stone at the horizon covers ten points of the screen. 16,000 triangles for it are wasted.",
    result: "Stones that look the same, with a small part of the triangles.",
    pre,
    godot: godot(
      "Level of detail (LOD)",
      ["Script", "stones.gd"],
      D + "tutorials/3d/mesh_lod.html",
      [
        [
          "Press F6 and read the triangles.",
          RUN,
          { see: "More than 7 million." },
        ],
        [
          "Open stones.gd. A script makes the stone. Models that you import get simpler copies by themselves.",
          "Script ▸ stones.gd ▸ _ready",
        ],
        [
          "Let an ImporterMesh make the simpler copies.",
          "Script ▸ stones.gd ▸ _ready",
          gd(lines(c.statueLod, 6, 9)),
        ],
        [
          "Press F6 again and compare the stones.",
          RUN,
          { see: "About 230,000 triangles." },
        ],
      ],
      "You see no difference, or only when you know where to look.",
      [
        [
          "Things change visibly while I walk.",
          "Project Settings ▸ Rendering ▸ Mesh LOD ▸ LOD Change ▸ Threshold Pixels is too high. The usual value is 1.",
        ],
        [
          "My imported model has no simpler copies.",
          "Look at Generate LODs in the Import dock of the model.",
        ],
      ],
      ours("the graphics card went from about 0.6 to 0.15 ms."),
    ),
    q: quiz(
      "What does Godot look at when it chooses a copy?",
      "How large the difference would be on the screen",
      ["The name of the mesh", "How long the game is running"],
      "So a small window or a wide view also leads to simpler copies.",
    ),
    second: {
      task: "Swap houses for boxes",
      goal: "Show a whole house near the camera, and a single box far away.",
      why: "Simpler copies help for one mesh. Here seven parts become one.",
      result: "A village whose back rows are only boxes.",
      pre,
      godot: godot(
        "Visibility Range (HLOD)",
        ["Inspector", "Visibility Range"],
        D + "tutorials/3d/visibility_ranges.html",
        [
          [
            "Press F6 and read the triangles.",
            RUN,
            { see: "More than 8 million." },
          ],
          [
            "Open house.tscn, select Simple and switch Visible on.",
            inspector("Visibility ▸ Visible"),
          ],
          [
            "Open Visibility Range and set Begin to 45.",
            inspector("Visibility Range ▸ Begin"),
          ],
          [
            "Select Walls, hold Shift and select Bush. Set End to 45 for all of them.",
            inspector("Visibility Range ▸ End"),
          ],
          [
            "Save, go back to main and press F6.",
            RUN,
            { see: "About 3 million triangles. The back rows are red boxes." },
          ],
        ],
        "Each house is either whole or a box, and never both.",
        [
          [
            "Some houses are gone.",
            "Begin and End have to be the same number. Between them there is nothing.",
          ],
          [
            "The change is too visible.",
            "Raise both numbers, or set Fade Mode so that both blend into each other.",
          ],
        ],
        ours(
          "the graphics card went from about 0.75 to 0.3 ms. The processor still has to look after all nodes.",
        ),
      ),
      q: quiz(
        "What is HLOD?",
        "One simple thing stands for a whole group far away",
        ["A very detailed model", "A picture with high resolution"],
        "H stands for hierarchical. One box can also stand for a whole street.",
        3,
      ),
    },
  },

  "optimization-in-godot-5": {
    task: "Cut the land into parts",
    goal: "Let Godot skip the hills that are outside of the picture.",
    why: "Godot can only draw or skip whole things. A land from one piece is always drawn completely.",
    result: "A seventh of the triangles, with the same view.",
    pre,
    godot: godot(
      "Frustum culling",
      ["Script", "land.gd"],
      P + "optimizing_3d_performance.html#culling",
      [
        [
          "Press F6 and read the triangles.",
          RUN,
          { see: "1.6 million, although you see only a part of the hills." },
        ],
        [
          "Open land.gd. PARTS says into how many pieces the land is cut.",
          "Script ▸ land.gd",
        ],
        [
          "Change PARTS from 1 to 16.",
          "Script ▸ land.gd",
          gd("const PARTS := 16"),
        ],
        [
          "Press F6 again.",
          RUN,
          { see: "About 215,000 triangles, and some more draw calls." },
        ],
      ],
      "The hills look the same, apart from fine lines in the light between the parts.",
      [
        [
          "I see lines between the parts.",
          "Each part works out its light alone. For a real game, take the normals from the noise, too.",
        ],
        [
          "It got slower with 100 parts.",
          "Then there are 10,000 of them, and each costs a draw call. Try values and measure.",
        ],
      ],
      ours(
        "the graphics card went from about 0.32 to 0.18 ms, but the whole frame only from 0.9 to 0.75. The additional draw calls eat up a part of the profit.",
      ),
    ),
    q: quiz(
      "What does the camera not draw?",
      "Things that lie completely outside of the picture",
      ["Things that are hidden behind a wall", "Things that are blue"],
      "Hidden things are drawn by default. The next task is about them.",
    ),
    second: {
      task: "Hide what a wall hides",
      goal: "Tell Godot that nothing can be seen through a wall.",
      why: "In towns and houses, most things stand behind something else.",
      result:
        "1500 pots behind a wall that are no longer drawn for the camera.",
      pre,
      godot: godot(
        "Occlusion culling",
        ["Scene dock", "Wall", "+", "OccluderInstance3D"],
        D + "tutorials/3d/occlusion_culling.html",
        [
          [
            "Press F6 and read the numbers.",
            RUN,
            {
              see: "You see a wall, and Godot draws more than 18 million triangles.",
            },
          ],
          [
            "Add an OccluderInstance3D to Wall and name it Occluder.",
            plus("Wall"),
          ],
          [
            "Choose BoxOccluder3D for Occluder, and set Size to 60, 9 and 0.4.",
            inspector("Occluder ▸ Size"),
          ],
          [
            "Open Project ▸ Project Settings, search for use_occlusion, and switch Use Occlusion Culling on.",
            "Project Settings ▸ Rendering ▸ Occlusion Culling",
          ],
          [
            "Press F6 again.",
            RUN,
            {
              see: "About a third less. The rest are the shadows of the pots.",
            },
          ],
        ],
        "Walk around the wall in your own game: the pots appear without a delay.",
        [
          [
            "Nothing has changed.",
            "The switch in the Project Settings is off, or the occluder is larger than the wall and stands in front of it.",
          ],
          [
            "Why are there still so many triangles?",
            "The sun looks from another side and still sees the pots. Switch Cast Shadow off for things that never need a shadow.",
          ],
        ],
        ours(
          "the frame went from about 5.9 to 3.3 ms, and the graphics card from 1.4 to 0.8 ms.",
        ),
      ),
      q: quiz(
        "Where is occlusion culling not worth it?",
        "On a wide open field",
        ["In a castle with many rooms", "In a narrow street"],
        "The processor has to check what is hidden. When nothing is, this work was for nothing.",
        3,
      ),
    },
  },

  "optimization-in-godot-6": {
    task: "Shrink a picture in memory",
    goal: "Compress a picture for the graphics card and limit its size.",
    why: "Pictures fill the memory of the graphics card first. When it is full, games stutter or crash.",
    result: "A wall that looks the same, with 80 megabytes less.",
    pre,
    godot: godot(
      "Texture compression",
      ["Import dock", "Compress", "Mode"],
      D + "tutorials/assets_pipeline/importing_images.html#compress",
      [
        [
          "Press F6 and read Pictures in memory.",
          RUN,
          { see: "About 166 MB, for one wall." },
        ],
        ["Select wall.png and open the Import dock.", IMPORTS],
        [
          "Set Compress ▸ Mode to VRAM Compressed.",
          "Import dock ▸ Compress ▸ Mode",
        ],
        [
          "Set Process ▸ Size Limit to 2048 and press Reimport.",
          "Import dock ▸ Process ▸ Size Limit",
        ],
        ["Press F6 again.", RUN, { see: "About 84 MB." }],
      ],
      "From the normal distance you see no difference in the bricks.",
      [
        [
          "The number is still large.",
          "The rest belongs to Godot itself: the picture of the screen, shadows and light. It is there without any wall.",
        ],
        [
          "My pixel art looks smeared.",
          "Leave Lossless on for small pictures with clear edges, and for icons.",
        ],
      ],
      ours(
        "the wall alone went from about 85 to less than 3 MB. The time of the frame did not change.",
      ),
    ),
    q: quiz(
      "A PNG file has 300 KB on the disk. How much room does it need on the graphics card?",
      "It depends on its width and height, and it can be hundreds of times more",
      ["Also 300 KB", "Less, because it is a PNG"],
      "The graphics card unpacks a PNG completely. 4096 × 4096 points with 4 bytes are 64 MB, and mipmaps add a third.",
      3,
    ),
    second: {
      task: "Calm a flickering floor",
      goal: "Use mipmaps, so that patterns far away become calm.",
      why: "Flickering distracts and hurts the eyes. Smaller copies of the picture solve it.",
      result: "A floor that turns into an even grey at the horizon.",
      pre,
      godot: godot(
        "Mipmaps",
        ["Import dock", "Mipmaps", "Generate"],
        D + "tutorials/assets_pipeline/importing_images.html#mipmaps",
        [
          [
            "Press F6 and watch the floor at the back.",
            RUN,
            { see: "It flickers while the camera moves." },
          ],
          ["Select tiles.png and open the Import dock.", IMPORTS],
          [
            "Switch Mipmaps ▸ Generate on and press Reimport.",
            "Import dock ▸ Mipmaps",
          ],
          ["Press F6 again.", RUN, { see: "The back is calm." }],
        ],
        "Near the camera, the tiles are as sharp as before.",
        [
          [
            "The floor is blurred too early.",
            "Set Texture Filter of the material to Linear Mipmap Anisotropic.",
          ],
          [
            "It still flickers.",
            "The Texture Filter of the material does not use mipmaps. Its name has to contain Mipmap.",
          ],
        ],
        {
          notes:
            "Mipmaps need a third more memory. They are mainly there for the picture. In our scene, the time hardly changed.",
        },
      ),
      q: quiz(
        "Which picture does not need mipmaps?",
        "A button that is always shown in its real size",
        ["A road in 3D", "The bark of a tree"],
        "Mipmaps only help when a picture is shown smaller than it is.",
      ),
    },
  },

  "optimization-in-godot-7": {
    task: "Put pictures into an atlas",
    goal: "Draw 3000 gems from one picture instead of six.",
    why: "In 2D, every change of the picture begins a new draw call. An atlas has everything in one.",
    result: "10 instead of 3000 draw calls.",
    pre,
    godot: godot(
      "Texture atlas",
      ["Script", "treasure.gd"],
      D + "classes/class_atlastexture.html",
      [
        [
          "Press F6 and read the draw calls.",
          RUN,
          { see: "About 3000, one for each gem." },
        ],
        [
          "Open treasure.gd. Each gem loads one of six pictures.",
          "Script ▸ treasure.gd ▸ _ready",
        ],
        [
          "Load the atlas once. In gems.svg all six gems stand side by side.",
          "Script ▸ treasure.gd",
          gd(lines(c.gemsAtlas, 3, 3)),
        ],
        [
          "Let each gem show its part of the atlas, 32 by 32 points.",
          "Script ▸ treasure.gd ▸ _ready",
          gd(lines(c.gemsAtlas, 7, 11)),
        ],
        ["Press F6 again.", RUN, { see: "About 10 draw calls." }],
      ],
      "All six colors are still there.",
      [
        ["Every gem shows all six.", "region_enabled is missing."],
        [
          "I see thin lines at the edges.",
          "A neighbour shines through. Leave one or two empty points between the pictures of an atlas.",
        ],
      ],
      ours("the frame went from about 6.7 to 1 ms."),
    ),
    q: quiz(
      "What belongs into one atlas?",
      "Pictures that are often seen together",
      ["Pictures with the same color", "All pictures of the game"],
      "An atlas is always loaded completely. The boss of the last level should not wait in memory from the start.",
    ),
    second: {
      task: "Replace a loop by a picture",
      goal: "Take the work out of a shader that runs for each point of the screen.",
      why: "fragment runs for each point: half a million times in a small window, and eight million times on a 4K screen.",
      result: "Clouds that cost nearly nothing.",
      pre,
      godot: godot(
        "Shader complexity",
        ["Shader Editor", "clouds.gdshader"],
        P + "gpu_optimization.html",
        [
          [
            "Press F6 and look at Graphics card.",
            RUN,
            { see: "Much work for 222 triangles." },
          ],
          [
            "Double-click clouds.gdshader and find the loop with 600 rounds.",
            "FileSystem dock ▸ clouds.gdshader",
          ],
          [
            "Delete everything below render_mode, and read the clouds from a picture.",
            "Shader Editor ▸ clouds.gdshader",
            {
              code: ["gdshader", lines(c.cloudsFast.trimEnd(), 4, 99)],
            },
          ],
          [
            "Select Clouds, open the material and choose NoiseTexture2D for Noise. Switch Seamless on.",
            inspector("Geometry ▸ Material Override ▸ Shader Parameters"),
          ],
          [
            "Press F6 again.",
            RUN,
            { see: "Clouds again, and the graphics card is nearly idle." },
          ],
        ],
        "The clouds still move.",
        [
          [
            "Everything is white.",
            "Noise is still empty in the Shader Parameters.",
          ],
          [
            "I see an edge in the clouds.",
            "Switch Seamless on, so that the picture fits to itself.",
          ],
        ],
        ours("the graphics card went from about 1.7 to 0.05 ms."),
      ),
      q: quiz(
        "Where should a calculation go that is the same for the whole object?",
        "Into the script or into vertex, not into fragment",
        ["Into fragment, because it is faster there", "Into a loop"],
        "vertex runs for each corner, a script once a frame, and fragment for each point of the screen.",
        3,
      ),
    },
  },

  "optimization-in-godot-8": {
    task: "Load without a stop",
    goal: "Load the next room in the background.",
    why: "When a game stands still for a moment, players notice it at once, even if it is fast otherwise.",
    result: "A cube that never stops while a room is loading.",
    pre: [pre[0], "Space opens the next room"],
    godot: godot(
      "Threaded loading",
      ["Script", "door.gd"],
      D + "tutorials/io/background_loading.html",
      [
        [
          "Press F6, then Space. Watch the cube and the number.",
          RUN,
          { see: "The cube stops for a moment." },
        ],
        [
          "Open door.gd. load reads everything at once, and the game waits for it.",
          "Script ▸ door.gd ▸ _process",
        ],
        [
          "Ask for the room, check in each frame, and enter when it is ready.",
          "Script ▸ door.gd ▸ _process",
          gd(lines(end("8-s1", "door.gd"), 12, 16)),
        ],
        [
          "Press F6 and Space again.",
          RUN,
          { see: "The longest frame is only a few milliseconds." },
        ],
      ],
      "The cube goes on smoothly until the room appears.",
      [
        [
          "It still stops.",
          "Entering can take time as well: many nodes, or shaders that are used for the first time. Add large rooms in several parts.",
        ],
        [
          "The room appears too late.",
          "Loading does not get faster, only invisible. Ask earlier, for example in front of the door.",
        ],
      ],
      ours("the longest frame went from about 100 to 5 ms."),
    ),
    q: quiz(
      "When do you ask for the next room?",
      "Before the player needs it, for example in the corridor",
      [
        "When the player opens the door",
        "At the start of the game, with all others",
      ],
      "Many games hide loading behind a corridor, an elevator or a narrow gap in a rock.",
    ),
    second: {
      task: "Find a leak in memory",
      goal: "Find nodes that are forgotten, and give their memory back.",
      why: "A leak is harmless for a minute. After two hours it makes the game slow or lets it crash.",
      result: "A fountain that can run for days.",
      pre,
      godot: godot(
        "Orphan nodes",
        ["Script", "fountain.gd"],
        D + "classes/class_node.html#class-node-method-queue-free",
        [
          [
            "Press F6 and watch Forgotten nodes.",
            RUN,
            { see: "The number grows and grows." },
          ],
          [
            "Open fountain.gd. remove_child takes a drop out of the scene, but does not delete it.",
            "Script ▸ fountain.gd ▸ last line",
          ],
          [
            "Use queue_free instead.",
            "Script ▸ fountain.gd ▸ last line",
            gd("\t\t\tdrop.queue_free()"),
          ],
          ["Press F6 again.", RUN, { see: "The number stays at 0." }],
        ],
        "After a minute the number is still 0.",
        [
          [
            "“previously freed” appears.",
            "Something still uses the drop. Take it out of all lists first, as erase does here.",
          ],
          [
            "I want to use the node again later.",
            "Then remove_child is right. Keep it in a variable, and add it again.",
          ],
        ],
        {
          notes:
            "The same number is in Debugger ▸ Monitors ▸ Object ▸ Orphan Nodes, for every project.",
        },
      ),
      q: quiz(
        "What happens to a node after remove_child?",
        "It stays in memory until somebody frees it",
        ["It is deleted at the end of the frame", "It becomes invisible"],
        "This is useful for things that come back. For all others, use queue_free.",
        3,
      ),
    },
  },

  "optimization-in-godot-9": {
    task: "Let unseen things sleep",
    goal: "Stop the scripts of mills that are outside of the picture.",
    why: "Godot does not draw what you do not see. But its scripts go on, unless you tell them to stop.",
    result: "1500 mills, and only the visible ones work.",
    pre,
    godot: godot(
      "VisibleOnScreenEnabler3D",
      ["Scene dock", "Mill", "+", "VisibleOnScreenEnabler3D"],
      D + "classes/class_visibleonscreenenabler3d.html",
      [
        [
          "Press F6 and look at Frame.",
          RUN,
          { see: "A long frame, although the graphics card has little to do." },
        ],
        [
          "Open mill.tscn, add a VisibleOnScreenEnabler3D to Mill and name it Enabler.",
          plus("Mill"),
        ],
        [
          "Set AABB to −2.5, 0, −1 and 5, 6.5, 2.5. This box holds the whole mill.",
          inspector("AABB"),
        ],
        [
          "Save, go back to main and press F6.",
          RUN,
          { see: "The frame is clearly shorter." },
        ],
      ],
      "The mills in the picture turn as before.",
      [
        [
          "Mills at the edge stand still.",
          "The box is smaller than the mill. Make it larger.",
        ],
        [
          "A platform is at the wrong place when I come back.",
          "It slept, too. Work out its place from the time, or do not let it sleep.",
        ],
      ],
      ours("the frame went from about 12 to 7 ms."),
    ),
    q: quiz(
      "What should not sleep?",
      "An enemy that is following the player",
      ["A flag in the wind", "Fish in a pond"],
      "What only looks nice may sleep. What changes the game must go on.",
    ),
    second: {
      task: "Give the player a choice",
      goal: "Let the player choose how many pixels the 3D world gets.",
      why: "Your players have other computers than you. A setting helps more people than another week of work on details.",
      result: "Three keys for three levels of quality.",
      pre: [...pre, "The keys 1, 2 and 3 above the letters"],
      godot: godot(
        "3D scaling",
        ["Script", "settings.gd"],
        D + "tutorials/3d/resolution_scaling.html",
        [
          [
            "Press F6 and look at Graphics card.",
            RUN,
            { see: "Reflections, fog and soft shadows cost time." },
          ],
          [
            "Add a Node to Main, name it Settings, and give it a script without a template.",
            plus("Main"),
          ],
          [
            "Write down three levels. 0.5 means half of the width and half of the height.",
            "Script ▸ settings.gd",
            gd(lines(c.settings, 3, 3)),
          ],
          [
            "Change the scale when a key is pressed. FSR makes the picture sharper again.",
            "Script ▸ settings.gd",
            gd(lines(c.settings, 5, 10)),
          ],
          [
            "Press F6, then 1, and then 3.",
            RUN,
            {
              see: "With 1, the graphics card has less to do. Texts stay sharp.",
            },
          ],
        ],
        "The label below the numbers shows the level that you have chosen.",
        [
          [
            "Nothing changes.",
            "FSR only works with the Forward+ renderer. With the others, leave the line with scaling_3d_mode out.",
          ],
          [
            "It does not get faster.",
            "Then the graphics card is not the slow part. Fewer pixels cannot help a slow script.",
          ],
        ],
        {
          ...ours("the graphics card went from about 0.5 to 0.35 ms."),
          panel: "Script editor",
        },
      ),
      q: quiz(
        "Can you promise that your game runs smoothly everywhere?",
        "No, but you can measure on several devices and offer settings",
        ["Yes, after this course", "Yes, when it runs well on your computer"],
        "Test on the weakest device that you want to support, and say honestly what it needs.",
        3,
      ),
    },
  },
};

export default Object.fromEntries(
  Object.entries(course).map(([id, { second, ...lesson }]) => [
    id,
    {
      engines: ["godot"],
      ...lesson,
      second: { engines: ["godot"], ...second },
    },
  ]),
);
