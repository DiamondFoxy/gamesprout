// Tutorials: Shaders & VFX. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 29 December 2026 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import * as c from "./shaders.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const shader = (name, more) =>
  `Shader Editor ▸ ${name}${more ? " ▸ " + more : ""}`;
const key = (name) => "Game window ▸ key " + name;
const inspector = (more) => "Inspector ▸ " + more;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You can open a scene and change a script, for example from Godot 4 Fundamentals or GDScript for Beginners",
];
/** Lines of a finished file, from one text to another one, below the line `after`. */
const code = (task, name, first, last = first, after = "") => {
  const rows = c.projects[task].end[name].trimEnd().split("\n");
  const top = rows.findIndex((row) => row.includes(after));
  const a = rows.findIndex((row, n) => n >= top && row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last));
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${name}: ${first} … ${last}`);
  return {
    code: [
      name.endsWith(".gd") ? "gdscript" : "gdshader",
      rows.slice(a, b + 1).join("\n"),
    ],
  };
};
const godot = (name, at, docs, steps, check, mistakes, notes) => ({
  ...{ name, at: [at], panel: at[0], docs: D + docs, steps, check, mistakes },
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
  ...{ task: title, goal, why, result, engines: ["godot"], pre },
  godot: guide,
  q,
});
const FIRST = "tutorials/shaders/your_first_shader/your_first_2d_shader.html";
const CANVAS =
  "tutorials/shaders/shader_reference/canvas_item_shader.html#fragment-built-ins";
const LANGUAGE =
  "tutorials/shaders/shader_reference/shading_language.html#uniforms";
const SCREEN = "tutorials/shaders/screen-reading_shaders.html";
const PARTICLES = "classes/class_cpuparticles2d.html";

const tasks = [
  task(
    [
      "A program for each pixel",
      "Open your first shader, and let every pixel show its own place as a color.",
      "A shader is a small program on the graphics card that decides the color of each pixel. Every effect in this course is made of the same few ideas.",
      "A sky that is black, red, green and yellow in its corners.",
    ],
    godot(
      "Pixel by pixel",
      ["Shader Editor", "sky.gdshader", "fragment"],
      FIRST,
      [
        [
          "Press F6, and look at the sky.",
          RUN,
          { see: "One single color, everywhere." },
        ],
        [
          "Double-click sky.gdshader. fragment runs once for each pixel, and COLOR is the color that comes out.",
          "FileSystem dock ▸ sky.gdshader",
        ],
        [
          "Show UV, the place of the pixel, as red and green. The other two numbers are blue and the opacity.",
          shader("sky.gdshader", "fragment"),
          code("1-s1", "sky.gdshader", "	COLOR"),
        ],
        [
          "Save, and press F6.",
          RUN,
          {
            see: "Red grows to the right, and green grows downward.",
          },
        ],
      ],
      "Write UV.yx instead of UV. The corners change their places: now red grows downward.",
      [
        [
          "The shader has an error at vec4.",
          "vec4 needs four numbers. UV is two of them already, so only two more are missing.",
        ],
        [
          "The numbers are not accepted.",
          "Write 0.0 and not 0. A shader does not mix whole numbers and numbers with a point.",
        ],
      ],
    ),
    quiz(
      "How often does fragment run for a picture of 100 by 100 pixels?",
      "10,000 times, once for each pixel",
      ["Once", "Four times, once for each corner"],
      "That is why it runs on the graphics card, which works on many pixels at the same time.",
      1,
    ),
  ),
  task(
    [
      "Paint an evening",
      "Mix two colors from top to bottom, and change them in the Inspector.",
      "You can paint a sky as a picture, too. But a shader fits every size of window, takes no memory, and its colors can change while the game runs.",
      "A sky from dark violet to orange, and two colors in the Inspector.",
    ],
    godot(
      "Evening sky",
      ["Shader Editor", "sky.gdshader", "fragment"],
      LANGUAGE,
      [
        [
          "Open sky.gdshader, and add two uniforms above fragment. With source_color, they get a color picker.",
          shader("sky.gdshader"),
          code("1-s2", "sky.gdshader", "uniform vec4 top", "uniform vec4 low"),
        ],
        [
          "Mix them. UV.y is 0 at the top and 1 below, so it says how much of the second color is used.",
          shader("sky.gdshader", "fragment"),
          code("1-s2", "sky.gdshader", "	COLOR"),
        ],
        [
          "Save, and press F6.",
          RUN,
          { see: "An evening, with a soft change of colors." },
        ],
        [
          "Select Sky, open its material, and choose another color for Top.",
          inspector("Material ▸ Shader Parameters ▸ Top"),
          { see: "The sky changes at once, without starting the game." },
        ],
      ],
      "Make a morning, a noon and a night, only with these two colors.",
      [
        [
          "The colors are not in the Inspector.",
          "Save the shader first, and look inside the material: click on it to open it.",
        ],
        [
          "There are four numbers instead of a color picker.",
          "source_color is missing. It tells Godot that the numbers are a color.",
        ],
      ],
    ),
    quiz(
      "What does mix(top, low, 0.25) give?",
      "Three quarters of top, and one quarter of low",
      ["Only low", "Both colors side by side"],
      "The third number is the share of the second value.",
      2,
    ),
  ),
  task(
    [
      "Wind in the grass",
      "Bend the top of each plant with a sine, and keep its roots in place.",
      "One line in a shader moves a thousand plants, and the processor has nothing to do. Movement in the background makes a scene live.",
      "Grass that swings, with roots that stay on the ground.",
    ],
    godot(
      "Wind",
      ["Shader Editor", "grass.gdshader", "vertex"],
      CANVAS.replace("fragment", "vertex"),
      [
        ["Press F6.", RUN, { see: "The grass stands completely still." }],
        [
          "Open grass.gdshader. In vertex, push the corners of the picture to the side, back and forth.",
          shader("grass.gdshader", "vertex"),
          {
            code: ["gdshader", "	VERTEX.x += sin(TIME * speed) * strength;"],
          },
        ],
        [
          "Save, and press F6.",
          RUN,
          { see: "It moves, but the roots slide over the ground, too." },
        ],
        [
          "Multiply by the height: 1 at the top, and 0 at the roots.",
          shader("grass.gdshader", "vertex"),
          code("2-s1", "grass.gdshader", "	float high", "	VERTEX.x"),
        ],
        [
          "Save, and press F6 again.",
          RUN,
          { see: "Only the tips move. The roots stay." },
        ],
      ],
      "Set strength to 60, and then to 4. Which number is a storm, and which one is a summer evening?",
      [
        [
          "The roots move, and the tips stay.",
          "UV.y is 0 at the top. That is why it has to be 1.0 - UV.y.",
        ],
        [
          "The plant leans like a card, and does not bend.",
          "A picture has only four corners. For a real curve, it needs more of them, for example a MeshInstance2D or a Polygon2D with inner points.",
        ],
      ],
    ),
    quiz(
      "What is the difference between vertex and fragment?",
      "vertex moves corners, and fragment colors pixels",
      ["vertex is for 3D, and fragment for 2D", "vertex runs on the processor"],
      "Both run on the graphics card, first vertex, and then fragment.",
      2,
    ),
  ),
  task(
    [
      "Not all at once",
      "Let the wind run across the meadow from left to right.",
      "When everything moves at the same moment, it looks like a machine. A small difference for each thing makes it natural.",
      "A wave of wind that you can follow with your eyes.",
    ],
    godot(
      "Wind wave",
      ["Shader Editor", "grass.gdshader", "vertex"],
      CANVAS.replace("fragment", "vertex"),
      [
        [
          "Press F6, and watch all plants at the same time.",
          RUN,
          { see: "They bend like soldiers." },
        ],
        [
          "Ask where the plant stands. The last column of MODEL_MATRIX is its place in the world.",
          shader("grass.gdshader", "vertex"),
          code("2-s2", "grass.gdshader", "	float place"),
        ],
        [
          "Take a part of this place away from the time.",
          shader("grass.gdshader", "vertex"),
          code("2-s2", "grass.gdshader", "	VERTEX.x"),
        ],
        [
          "Save, and press F6.",
          RUN,
          { see: "The wind runs across the grass, from left to right." },
        ],
      ],
      "Write a plus instead of the minus. The wind comes from the other side.",
      [
        [
          "The grass shakes wildly.",
          "0.01 is missing. Without it, two plants that stand next to each other are at very different moments.",
        ],
        [
          "All plants still move together.",
          "The place is read from VERTEX. In vertex, that is the place inside of the picture, and the same for all.",
        ],
      ],
    ),
    quiz(
      "Why does each plant move differently, although all share one material?",
      "Each one has another place, and the shader uses it",
      ["Each one has its own TIME", "sin gives a number by chance"],
      "What differs already can be used: the place, the size or the color. It costs nothing.",
      3,
    ),
  ),
  task(
    [
      "Show the hit",
      "Make a ghost white for a moment when a spell hits it.",
      "Without an answer, players do not know if they have hit. A white flash is short, needs no new picture, and works for every figure.",
      "A flash at each hit that fades within a quarter of a second.",
    ],
    godot(
      "Hit flash",
      ["Shader Editor", "ghost.gdshader", "fragment"],
      "classes/class_shadermaterial.html",
      [
        [
          "Press F6, and cast three spells.",
          key("Space"),
          {
            see: "Nothing happens, and after the third one the ghost is gone.",
          },
        ],
        [
          "Open ghost.gdshader. Add flash, and mix the color of the ghost with white.",
          shader("ghost.gdshader"),
          code("3-s1", "ghost.gdshader", "uniform float flash", "	COLOR.rgb"),
        ],
        [
          "In hit, set flash to 1, and let a tween bring it back to 0.",
          script("ghost.gd", "hit"),
          code(
            "3-s1",
            "ghost.gd",
            "	material.set_shader_parameter",
            "	create_tween",
          ),
        ],
        [
          "Press F6, and cast a spell.",
          key("Space"),
          { see: "A white flash. But all three ghosts flash!" },
        ],
      ],
      "Let the tween take 1 second, and then 0.05 seconds. Too long looks like a lamp, and too short is missed.",
      [
        [
          "A white rectangle flashes instead of the ghost.",
          "Change only COLOR.rgb. The fourth number, COLOR.a, says where the ghost is empty.",
        ],
        [
          "The name of the parameter does nothing.",
          "The text in the script has to be exactly the name of the uniform. Godot does not tell you about a wrong name.",
        ],
      ],
    ),
    quiz(
      "Why does the shader mix only COLOR.rgb with white, and not all of COLOR?",
      "The empty part of the picture has to stay empty",
      ["rgb is faster", "White has no fourth number"],
      "The fourth number, alpha, holds the shape of the ghost.",
      2,
    ),
  ),
  task(
    [
      "Only the one that was hit",
      "Give each ghost its own copy of the material.",
      "A material is shared by everything that uses it. That saves memory, and it surprises nearly everybody once.",
      "Three ghosts that flash independently.",
    ],
    godot(
      "Own material",
      ["Script", "ghost.gd", "_ready"],
      "classes/class_resource.html#class-resource-method-duplicate",
      [
        [
          "Press F6, and hit one ghost.",
          key("Space"),
          { see: "All of them flash, because they share one material." },
        ],
        [
          "In _ready, let each ghost make a copy.",
          script("ghost.gd", "_ready"),
          code("3-s2", "ghost.gd", "	material = "),
        ],
        [
          "Press F6, and hit them one after the other.",
          key("Right"),
          { see: "Only the one that was hit is white." },
        ],
      ],
      "Do the same without code: remove the line, open ghost_look.tres, and switch Local to Scene on, under Resource. Now each ghost of the scene gets its own.",
      [
        [
          "Still all of them flash.",
          "The copy has to be made before the first hit, and has to be given back to material.",
        ],
        [
          "With 500 enemies, the game becomes slower.",
          "Each material of its own costs a little. Copy it only when an enemy is hit for the first time.",
        ],
      ],
      "Newer versions of Godot also know instance uniform in 2D shaders. Then every node has its own number, and all can keep one material. The copy works in every version.",
    ),
    quiz(
      "You change a number in a shared material. What happens?",
      "Everything that uses this material changes",
      ["Only the first node changes", "Godot shows an error"],
      "Shared is the usual case, and a copy is your decision.",
      1,
    ),
  ),
  task(
    [
      "A golden outline",
      "Draw a line around the ghost that the next spell will hit.",
      "Players should never have to guess what they are aiming at. An outline can be seen on every background.",
      "A golden line that jumps from ghost to ghost with the arrow keys.",
    ],
    godot(
      "Outline",
      ["Shader Editor", "ghost.gdshader", "fragment"],
      CANVAS,
      [
        [
          "Press F6, press Right a few times, and cast a spell.",
          key("Right"),
          { see: "It hits somebody, but you did not know whom." },
        ],
        [
          "In ghost.gdshader, add the color of the edge and its width. 0 means no outline.",
          shader("ghost.gdshader"),
          code(
            "4-s1",
            "ghost.gdshader",
            "uniform vec4 edge",
            "uniform float wide",
          ),
        ],
        [
          "Look into eight directions around the pixel. Is the ghost there? Then put the edge color behind it.",
          shader("ghost.gdshader", "fragment"),
          code("4-s1", "ghost.gdshader", "	float near", "	COLOR = mix"),
        ],
        [
          "In ghost.gd, let choose set the width.",
          script("ghost.gd", "choose"),
          code("4-s1", "ghost.gd", "func choose", "	material.set"),
        ],
        [
          "Press F6, and press Right.",
          key("Right"),
          { see: "The golden line jumps to the next ghost." },
        ],
      ],
      "Set the width to 20. Now you can see the eight copies of the ghost that make the line.",
      [
        [
          "The line is cut off at the side.",
          "The picture ends there. Leave some empty pixels around the figure, at least as many as the line is wide.",
        ],
        [
          "The whole ghost is golden.",
          "Put COLOR last in mix, with COLOR.a as the share. Then the ghost covers the edge color.",
        ],
      ],
    ),
    quiz(
      "What does each pixel do to find out if it belongs to the outline?",
      "It looks if the figure is near it",
      ["It asks the script", "It compares the time"],
      "A pixel can read the picture at every place, and not only at its own.",
      3,
    ),
  ),
  task(
    [
      "Burn away",
      "Let a defeated ghost dissolve with a glowing edge.",
      "An enemy that is suddenly gone looks like a mistake. A second of dissolving says: you did this.",
      "A ghost that burns away from many places, like paper.",
    ],
    godot(
      "Dissolve",
      ["Shader Editor", "ghost.gdshader", "fragment"],
      "classes/class_noisetexture2d.html",
      [
        [
          "Press F6, and hit a ghost three times.",
          key("Space"),
          { see: "It is just gone." },
        ],
        [
          "Add a picture with noise, the color of the embers, and gone, from 0 to 1.",
          shader("ghost.gdshader"),
          code(
            "4-s2",
            "ghost.gdshader",
            "uniform sampler2D noise",
            "uniform float gone",
          ),
        ],
        [
          "Each pixel has its own grain. Below gone it is empty, and just above it glows.",
          shader("ghost.gdshader", "fragment"),
          code("4-s2", "ghost.gdshader", "	float grain", "	COLOR.a"),
        ],
        [
          "Double-click ghost_look.tres, and drag noise.tres to Noise. Save.",
          inspector("Shader Parameters ▸ Noise"),
        ],
        [
          "In vanish, move gone to 1, and delete the ghost only after that.",
          script("ghost.gd", "vanish"),
          code("4-s2", "ghost.gd", "	var tween", "	queue_free", "func vanish"),
        ],
        [
          "Press F6, and hit a ghost three times again.",
          key("Space"),
          { see: "It burns away, with a glowing edge." },
        ],
      ],
      "Open noise.tres, and change Frequency in its Noise. Small numbers give large holes, and large numbers give dust.",
      [
        [
          "The ghost does not burn, and is gone only at the very end.",
          "Noise is missing in the material. Without a picture, every pixel has the same grain.",
        ],
        [
          "It vanishes at once.",
          "await is missing. Without it, queue_free does not wait for the tween.",
        ],
      ],
    ),
    quiz(
      "What does the noise do in this effect?",
      "It gives each pixel its own moment to vanish",
      ["It plays a sound", "It makes the ghost darker"],
      "One number goes from 0 to 1, and the noise turns it into thousands of small holes.",
      3,
    ),
  ),
  task(
    [
      "A mirror",
      "Show the hills, the wizard and the ghosts upside down in the lake.",
      "A reflection connects everything in a scene. It looks expensive, but in 2D it is only one more look at the screen.",
      "A lake that mirrors everything above it, also what moves.",
    ],
    godot(
      "Mirror",
      ["Shader Editor", "water.gdshader", "fragment"],
      SCREEN,
      [
        ["Press F6.", RUN, { see: "A blue rectangle instead of a lake." }],
        [
          "Open water.gdshader. hint_screen_texture gives you a picture of everything that was drawn before the water.",
          shader("water.gdshader"),
          code(
            "5-s1",
            "water.gdshader",
            "uniform sampler2D screen",
            "uniform float reach",
          ),
        ],
        [
          "Look higher up, the farther down you are. Then mix it with the color of the water.",
          shader("water.gdshader", "fragment"),
          code("5-s1", "water.gdshader", "	vec2 spot", "	COLOR"),
        ],
        [
          "Press F6, and cast a spell.",
          key("Space"),
          { see: "The lake shows everything, and moves with it." },
        ],
      ],
      "Set the last number of mix to 0, and then to 0.8. How deep and dark should your lake be?",
      [
        [
          "Something is missing in the lake.",
          "It is drawn after the water. In the Scene dock, everything that should be mirrored stands above Water.",
        ],
        [
          "The picture is not upside down.",
          "The place has to go up while UV.y goes down. That is why reach is taken away, and not added.",
        ],
      ],
    ),
    quiz(
      "Why does the shader look at the same place at the shore, and higher up farther down?",
      "That turns the picture around the line of the shore",
      ["The top of the screen is brighter", "It saves computing time"],
      "What is close to the shore stays close to it, and high things reach far into the lake.",
      3,
    ),
  ),
  task(
    [
      "Waves and a shore",
      "Let the reflection tremble, and draw a bright line where the water begins.",
      "Nobody looks at each wave. But everybody notices when water stands still, or when it has no edge.",
      "Water that moves, with a line of foam at its shore.",
    ],
    godot(
      "Ripples",
      ["Shader Editor", "water.gdshader", "fragment"],
      SCREEN,
      [
        ["Press F6.", RUN, { see: "The lake is as flat as a mirror." }],
        [
          "Push the place to the side with two sines. Multiplied by UV.y, the waves become larger near you.",
          shader("water.gdshader", "fragment"),
          code("5-s2", "water.gdshader", "	float wave", "	spot.x"),
        ],
        ["Save, and press F6.", RUN, { see: "The reflection trembles." }],
        [
          "Add the shore: light, where UV.y is close to a line that moves a little.",
          shader("water.gdshader", "fragment"),
          code("5-s2", "water.gdshader", "	float shore", "	COLOR.rgb"),
        ],
        [
          "Save, and press F6 again.",
          RUN,
          { see: "A thin bright line. The lake begins somewhere now." },
        ],
      ],
      "Delete the second sine. After some seconds, you see that the same wave comes again and again.",
      [
        [
          "The picture is torn into stripes.",
          "0.006 is much too large then. These numbers are parts of the whole screen: 0.006 are 6 pixels of 960.",
        ],
        [
          "At the left and right side, the picture is smeared.",
          "The place lies outside of the screen there. Make the waves smaller, or let something stand at the sides.",
        ],
      ],
    ),
    quiz(
      "Why are two sines better than one?",
      "Together they repeat much later, so nobody sees a pattern",
      ["Two are twice as fast", "One sine cannot be negative"],
      "Many natural things are a sum of simple waves.",
      2,
    ),
  ),
  task(
    [
      "A burst of sparks",
      "Turn a dripping tap into one short burst.",
      "Particles are for things that are too many to draw: sparks, dust, rain. A few numbers decide if they look like water or like an explosion.",
      "24 sparks that fly in all directions, once for each hit.",
    ],
    godot(
      "Burst",
      ["Inspector", "CPUParticles2D", "Time"],
      PARTICLES,
      [
        [
          "Press F6, and hit two ghosts.",
          key("Space"),
          { see: "Sparks drip down there, and they never stop." },
        ],
        [
          "Open sparks.tscn, and select Sparks. Set Lifetime to 0.6, switch One Shot on, and set Explosiveness to 1 and Amount to 24.",
          inspector("Time ▸ One Shot"),
        ],
        [
          "Set Spread to 180, and the velocity to at least 120 and at most 380. Save.",
          inspector("Direction ▸ Spread"),
        ],
        [
          "Go back to main, press F6, and hit a ghost.",
          key("Space"),
          { see: "One burst in all directions, and then they fall." },
        ],
      ],
      "Set Explosiveness back to 0. The same sparks look like a small fountain now.",
      [
        [
          "There are no sparks at all.",
          "After one shot, Emitting is off, also in the saved scene. That is why burst in main.gd switches it on.",
        ],
        [
          "All sparks fly in a perfect circle.",
          "They have the same speed. Leave a large difference between the smallest and the largest velocity.",
        ],
      ],
      "GPUParticles2D can do the same with many thousands of particles, on the graphics card. For small bursts, CPUParticles2D is easier, and runs on every device.",
    ),
    quiz(
      "Which setting lets all particles start at the same moment?",
      "Explosiveness at 1",
      ["Lifetime at 1", "Amount at 1"],
      "At 0, they start one after the other, spread over the lifetime.",
      2,
    ),
  ),
  task(
    [
      "From smoke to fire",
      "Change the color and the size of particles during their life.",
      "The movement tells what a particle does. Its color and size over time tell what it is.",
      "A camp fire that is bright below, red above, and thin at its tip.",
    ],
    godot(
      "Fire",
      ["Inspector", "CPUParticles2D", "Color"],
      PARTICLES + "#class-cpuparticles2d-property-color-ramp",
      [
        [
          "Press F6, and look at the camp fire.",
          RUN,
          { see: "It moves like fire, but it is white." },
        ],
        [
          "Open fire.tscn, select Fire, and drag fire_colors.tres to Color Ramp.",
          inspector("Color ▸ Color Ramp"),
        ],
        [
          "Drag fire_size.tres to Scale Amount Curve.",
          inspector("Scale ▸ Scale Amount Curve"),
        ],
        [
          "Drag light.tres to Material. It adds its colors to what is behind it. Save.",
          inspector("Material ▸ Material"),
        ],
        [
          "Go back to main, and press F6.",
          RUN,
          { see: "A fire. You can see it in the lake, too." },
        ],
      ],
      "Copy fire_colors.tres, and make a green fire for a witch.",
      [
        [
          "The fire is one white spot.",
          "With adding, many bright colors become white. Use fewer particles, or darker colors.",
        ],
        [
          "The flames end suddenly.",
          "The last color of the ramp has to be fully transparent.",
        ],
      ],
    ),
    quiz(
      "What does Color Ramp describe?",
      "The color of a particle from its birth to its end",
      ["The color of each particle by chance", "The color of the background"],
      "The left side of the gradient is the birth, and the right side is the end.",
      2,
    ),
  ),
  task(
    [
      "A shock wave",
      "Bend the picture in a ring that grows and fades.",
      "Air cannot be seen, but it can be shown by what it does to the picture. That gives a blow more strength than one more bright color.",
      "A ring that bends the grass and the ghosts, and is gone after 0.6 seconds.",
    ],
    godot(
      "Shock wave",
      ["Shader Editor", "ring.gdshader", "fragment"],
      SCREEN,
      [
        [
          "Press F6, and defeat a ghost.",
          key("Space"),
          { see: "It burns, but the world around it feels nothing." },
        ],
        [
          "Open ring.gdshader. Measure how far the pixel is from the middle, and make a ring where that fits the age.",
          shader("ring.gdshader", "fragment"),
          code("7-s1", "ring.gdshader", "	vec2 way", "	float ring"),
        ],
        [
          "Read the screen a little closer to the middle there, and add some light.",
          shader("ring.gdshader", "fragment"),
          code("7-s1", "ring.gdshader", "	COLOR = ", "	COLOR.rgb"),
        ],
        [
          "Press F6, hit a ghost three times, and press S at once.",
          key("S"),
          { see: "In slow motion, a wave bends everything around the ghost." },
        ],
      ],
      "Delete the line with the light. Only the bending is left, like hot air. Which one do you like more?",
      [
        [
          "The lake disappears inside of the ring.",
          "Godot copies the screen only once, before the water. BackBufferCopy in ring.tscn makes a new copy. It has to be the parent of Wave.",
        ],
        [
          "You see a square.",
          "The ring still has strength at the edge of the square. Let it end before that, or make the square larger.",
        ],
      ],
    ),
    quiz(
      "How does a shader bend the picture behind it?",
      "It reads the screen at a slightly different place",
      ["It moves the nodes", "It draws the scene again"],
      "Nothing in the game has moved. Only this look at it is bent.",
      3,
    ),
  ),
  task(
    [
      "One after the other",
      "Put a flash, a wave, sparks and smoke into the right order.",
      "Four good effects at the same time are one mess. In the right order, the eye can follow them, and the blow feels stronger.",
      "A blow with a beginning, a main part and an end.",
    ],
    godot(
      "Order in time",
      ["Script", "main.gd", "boom"],
      "classes/class_scenetree.html#class-scenetree-method-create-timer",
      [
        [
          "Press F6, defeat a ghost, and press S at once.",
          key("S"),
          { see: "All four effects start together, and hide each other." },
        ],
        [
          "In boom, begin with the flash alone, and wait 0.08 seconds.",
          script("main.gd", "boom"),
          code("7-s2", "main.gd", "	burst(FLASH", "	await"),
        ],
        [
          "Then comes the main part: the wave, the sparks and a shake.",
          script("main.gd", "boom"),
          code("7-s2", "main.gd", "	burst(RING, place)", "	shake = 12.0"),
        ],
        [
          "Wait 0.2 seconds, and end with the smoke.",
          script("main.gd", "boom"),
          code("7-s2", "main.gd", "(0.2)", "	burst(SMOKE, place)"),
        ],
        [
          "Press F6, and look at it in slow motion, and then at full speed.",
          key("S"),
          { see: "Flash, blow, smoke. You can read it like a sentence." },
        ],
      ],
      "Close your eyes, and let somebody else defeat a ghost. Then swap the smoke and the flash. Ask which one feels stronger.",
      [
        [
          "The effect comes too late.",
          "The first part has to come at once. Only the later parts may wait.",
        ],
        [
          "The smoke hides the next ghost.",
          "Make it lighter, or let it rise faster. An effect must never cover what players need to see.",
        ],
      ],
    ),
    quiz(
      "Which part of an effect may be the longest?",
      "The end, such as smoke",
      ["The flash at the beginning", "All parts are equally long"],
      "A short beginning, a strong middle, and a calm end that does not disturb the game.",
      3,
    ),
  ),
  task(
    [
      "A budget for effects",
      "Delete finished effects, and never let more than twenty run at once.",
      "Each forgotten effect is still there, although nobody can see it. After an hour, there are thousands, and the game stutters.",
      "A number that goes up to twenty at most, and always comes back to zero.",
    ],
    godot(
      "Effect budget",
      ["Script", "main.gd", "burst"],
      PARTICLES + "#class-cpuparticles2d-signal-finished",
      [
        [
          "Press F6, and press T three times. Look at the number at the top.",
          key("T"),
          { see: "60, 120, 180. The sparks are gone, but the nodes stay." },
        ],
        [
          "In burst, let each effect delete itself when its last particle is gone.",
          script("main.gd", "burst"),
          code("8-s1", "main.gd", "		effect.finished"),
        ],
        [
          "Set a limit at the top of the script, and ask for it at the beginning of burst.",
          script("main.gd", "burst"),
          code("8-s1", "main.gd", "	if get_tree().get_node_count", "		return"),
        ],
        [
          "Press F6, and press T three times again.",
          key("T"),
          { see: "20 at most, and then 0." },
        ],
      ],
      "Compare the frames per second before and after on your weakest device. A strong computer does not show any difference, and a phone does.",
      [
        [
          "The number does not go back to zero.",
          "finished only comes for effects with One Shot. A fire that burns forever never finishes.",
        ],
        [
          "MOST is not known.",
          "Write const MOST := 20 below the other constants at the top of the script.",
        ],
      ],
      "Large transparent pictures on top of each other cost more than many small sparks, because each pixel is painted again and again. Optimization in Godot shows how to measure that.",
    ),
    quiz(
      "Twenty bursts are running, and one more is asked for. What does the game do?",
      "It leaves the new one out",
      ["It stops", "It makes all of them smaller"],
      "Among twenty bursts, nobody misses the last one.",
      3,
    ),
  ),
  task(
    [
      "A calm look",
      "Add a switch that takes away flashes and shaking.",
      "Fast bright flashes can cause headaches, and for a few people even a seizure. Shaking makes others feel sick. With a switch, all of them can play.",
      "The C key makes the same game calm, and nothing important is lost.",
    ],
    godot(
      "Calm look",
      ["Script", "main.gd", "boom"],
      "tutorials/scripting/gdscript/gdscript_basics.html#static-variables",
      [
        [
          "Press F6, and defeat a ghost. Count the bright moments.",
          key("Space"),
          { see: "Three flashes, one large flash, and a shake." },
        ],
        [
          "look.gd has one variable for all scripts: calm. In ghost.gd, use a weak flash when it is on.",
          script("ghost.gd", "hit"),
          code("8-s2", "ghost.gd", '	material.set_shader_parameter("flash"'),
        ],
        [
          "In main.gd, leave out the shaking when calm is on, and let C switch it.",
          script("main.gd", "_process"),
          code("8-s2", "main.gd", "	position = "),
        ],
        [
          "In boom, leave out the large flash.",
          script("main.gd", "boom"),
          code("8-s2", "main.gd", "	if not Look.calm", "		burst(FLASH"),
        ],
        [
          "Press F6, press C, and defeat a ghost.",
          key("C"),
          { see: "A calm fight. You can still see every hit." },
        ],
      ],
      "Play one whole round in the calm look. If you ever wonder whether you have hit, a sign is missing.",
      [
        [
          "Nothing changes with C.",
          "Add KEY_C: Look.calm = not Look.calm to _unhandled_key_input, below the other keys.",
        ],
        [
          "The switch is hard to find.",
          "In a real game, put it into the settings, and ask for it at the first start, before the first flash.",
        ],
      ],
      "A rule that many studios follow: never more than three bright flashes in one second. This task is no medical advice, and does not replace a real test.",
    ),
    quiz(
      "What must not be lost in the calm look?",
      "The information, such as whether you have hit",
      ["The brightness", "The number of particles"],
      "Take away what hurts, and keep what tells something.",
      1,
    ),
  ),
];
export default Object.fromEntries(
  Array.from({ length: 8 }, (_, n) => [
    `shaders-vfx-${n + 1}`,
    { ...tasks[2 * n], second: tasks[2 * n + 1] },
  ]),
);
