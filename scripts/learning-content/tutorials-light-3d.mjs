// Tutorials: 3D Lighting in Godot. One technique for each task. Shorthand is
// documented in common.mjs, and `second` is the other task of a lesson. Every step
// was done in Godot 4.8 on 26 December 2026 and filmed (scripts/videos/godot). The
// videos show the same steps in the same order.
import { daynight, swing } from "./light-3d.mjs";

const D = "https://docs.godotengine.org/en/stable/tutorials/3d/";
const LIGHTS = D + "lights_and_shadows.html";
const WORLD = D + "environment_and_post_processing.html";
const gd = (text) => ({
  code: ["gdscript", text.replace(/^\n+/, "").trimEnd()],
});
const lines = (text, from, to) =>
  text
    .split("\n")
    .slice(from - 1, to)
    .join("\n");
const ADD = "Scene dock ▸ + ▸ Create New Node";
const run = (see) => [
  "Save with Ctrl+S and press F6.",
  "Run bar ▸ Run Current Scene (F6)",
  { see },
];
const inspector = (path) => "Inspector ▸ " + path;
const env = (path) => "Inspector ▸ Environment ▸ " + path;
const pre = [
  "Godot 4.8 or newer, with the project of this task. You can download it above the steps",
  "In the 3D view, select Camera and switch Preview on. Then you see what the game shows",
  "Switch the preview sun of the editor off, with the sun button above the 3D view",
];
/** The part about Godot, with the panel that most tasks use. */
const godot = (name, at, docs, steps, check, mistakes, more = {}) => ({
  ...{ name, at: [at], panel: at[0], docs, steps, check, mistakes },
  ...more,
});
const quiz = (question, right, wrong, why, place) => [
  "choice",
  question,
  [right, ...wrong],
  0,
  why,
  place,
];

const course = {
  "3d-lighting-in-godot-1": {
    task: "Hang up a lamp",
    goal: "Give a bulb real light that fills the room and throws shadows.",
    why: "A bright picture lights nothing. Only a light node makes the walls and the floor bright.",
    result:
      "A room with warm light, and crates that stand firmly on the floor.",
    pre,
    godot: godot(
      "OmniLight3D",
      ["Scene dock", "Main", "+", "OmniLight3D"],
      LIGHTS,
      [
        ["Select Main and add an OmniLight3D. Name it Lamp.", ADD],
        [
          "Open Transform and set Position to 0, 2.9 and −0.6.",
          inspector("Transform ▸ Position"),
          { see: "The light is at the bulb." },
        ],
        [
          "Open Light. Write ffc46b as the color and set Energy to 3.",
          inspector("Light ▸ Color and Energy"),
        ],
        ["Open Omni and set Range to 8.", inspector("Omni ▸ Range")],
        [
          "Switch Shadow on.",
          inspector("Shadow"),
          { see: "The crates no longer seem to float." },
        ],
        run("A warm room."),
      ],
      "The wall is brightest behind the lamp, and every crate has a shadow.",
      [
        [
          "The corners stay black.",
          "Range is too small. The light ends completely there, no matter how strong it is.",
        ],
        [
          "The bulb throws a large shadow.",
          "The light lies inside the bulb. In the Inspector of the bulb, set Geometry ▸ Cast Shadow to Off.",
        ],
      ],
    ),
    q: quiz(
      "Which light fits a bulb, a candle or a small explosion?",
      "OmniLight3D",
      ["SpotLight3D", "DirectionalLight3D"],
      "Omni means all. It shines from one point in all directions.",
      2,
    ),
    second: {
      task: "Point a spotlight",
      goal: "Light one robot with a narrow cone from above.",
      why: "Players look at the brightest place. A spotlight tells them what matters.",
      result: "A bright robot in a circle of light, and darkness around it.",
      pre,
      godot: godot(
        "SpotLight3D",
        ["Scene dock", "Main", "+", "SpotLight3D"],
        LIGHTS,
        [
          ["Select Main and add a SpotLight3D. Name it Spot.", ADD],
          [
            "Set Position to 0, 4.5 and 2.5.",
            inspector("Transform ▸ Position"),
          ],
          [
            "Set Rotation X to −54, so it looks down to the robot.",
            inspector("Transform ▸ Rotation"),
          ],
          [
            "Open Spot. Set Range to 12 and Angle to 20.",
            inspector("Spot ▸ Range and Angle"),
            { see: "The circle on the floor gets smaller." },
          ],
          [
            "Set Energy to 10 and switch Shadow on.",
            inspector("Light ▸ Energy, and Shadow"),
          ],
          run("The robot stands in the spotlight."),
        ],
        "The circle of light has the robot in its middle.",
        [
          [
            "You see no light.",
            "Check the rotation. At zero, a spotlight looks along −Z, not down.",
          ],
          [
            "The circle is too weak.",
            "The lamp is far away. Give it more Energy, and check that Range reaches the floor.",
          ],
        ],
      ),
      q: quiz(
        "What does a smaller Angle do?",
        "The cone gets narrower",
        ["The light gets warmer", "The shadow disappears"],
        "Angle is the opening of the cone. Range is its length.",
        3,
      ),
    },
  },

  "3d-lighting-in-godot-2": {
    task: "Let the sun rise",
    goal: "Light a whole yard with one sun and long shadows.",
    why: "Outside, nearly all light comes from the sun. Its height tells the time of day.",
    result: "A sunny yard in which the fence and the trees have shadows.",
    pre,
    godot: godot(
      "DirectionalLight3D",
      ["Scene dock", "Main", "+", "DirectionalLight3D"],
      LIGHTS,
      [
        ["Select Main and add a DirectionalLight3D. Name it Sun.", ADD],
        [
          "Set Rotation to −40 and 50. Its position has no effect.",
          inspector("Transform ▸ Rotation"),
        ],
        [
          "Write fff0d9 as the color and set Energy to 1.2.",
          inspector("Light ▸ Color and Energy"),
        ],
        [
          "Switch Shadow on. Try −10 for Rotation X, then go back to −40.",
          inspector("Shadow"),
          { see: "The low sun gives long shadows, as in the evening." },
        ],
        run("A yard in sunlight."),
      ],
      "All shadows point in the same direction.",
      [
        [
          "Everything is black.",
          "The sun shines from below. Rotation X has to be negative.",
        ],
        [
          "There are two suns.",
          "The preview sun of the editor is only for editing. It disappears when the scene has its own sun.",
        ],
      ],
    ),
    q: quiz(
      "How do you turn noon into evening?",
      "Turn the sun, so that it stands lower",
      ["Move the sun to the left", "Make its Range smaller"],
      "A DirectionalLight3D has only a direction. A flat angle gives long shadows.",
      2,
    ),
    second: {
      task: "Light the shadows with the sky",
      goal: "Add a sky and use its light for all the places that the sun does not reach.",
      why: "In nature, shadows are never black, because the whole sky shines into them.",
      result: "A yard with a sky, in which you can see into every shadow.",
      pre,
      godot: godot(
        "Ambient light",
        ["Inspector", "Environment", "Ambient Light"],
        WORLD,
        [
          [
            "Select World and click its Environment to open it.",
            inspector("Environment"),
          ],
          ["In Background, set Mode to Sky.", env("Background ▸ Mode")],
          [
            "Open Sky, click the empty field and choose New Sky. As its Sky Material, choose New ProceduralSkyMaterial.",
            env("Sky"),
            { see: "There is a sky, but the shadows are still black." },
          ],
          [
            "In Ambient Light, set Source to Background.",
            env("Ambient Light ▸ Source"),
            { see: "The shadows get lighter and a little blue." },
          ],
          run("A yard on a real day."),
        ],
        "You can see the details of the house in its shadow.",
        [
          [
            "The sky is there, but the shadows stay black.",
            "Ambient Light still uses Color, and this color is black.",
          ],
          [
            "Everything looks flat.",
            "There is too much ambient light. Make its Energy smaller, so the sun stays stronger.",
          ],
        ],
      ),
      q: quiz(
        "Why does ambient light throw no shadow?",
        "It comes from all directions at once",
        ["It is too weak", "The sky is too far away"],
        "Without a direction there is no side that could be dark. Ambient occlusion helps with this later.",
        2,
      ),
    },
  },

  "3d-lighting-in-godot-3": {
    task: "Make gold, plastic and clay",
    goal: "Turn three grey balls into three materials with color, metallic and roughness.",
    why: "Light is only half of the picture. The material decides what comes back from the surface.",
    result: "A ball of gold, one of red plastic and one of clay.",
    pre,
    godot: godot(
      "StandardMaterial3D",
      ["Inspector", "Surface Material Override"],
      D + "standard_material_3d.html",
      [
        [
          "Select Ball1 and click its material to open it.",
          inspector("Surface Material Override"),
        ],
        [
          "Write ffc757 as the Albedo color. Set Metallic to 1 and Roughness to 0.2.",
          inspector("Albedo, Metallic and Roughness"),
          { see: "The ball reflects the sky and the ground in gold." },
        ],
        [
          "Open the material of Ball2. Take cc1f1a and a Roughness of 0.25. Metallic stays 0.",
          inspector("Albedo and Roughness"),
          { see: "Red plastic with a small, bright spot." },
        ],
        [
          "Open the material of Ball3 and take 664d38. Roughness stays 1.",
          inspector("Albedo"),
          { see: "Clay without any shine." },
        ],
        run("Three materials that you can name at once."),
      ],
      "Only the golden ball shows its surroundings clearly.",
      [
        [
          "The metal looks black.",
          "There is nothing to reflect. Metals need a sky or a ReflectionProbe.",
        ],
        [
          "All balls change together.",
          "They share one material. Right-click it and choose Make Unique.",
        ],
      ],
    ),
    q: quiz(
      "What does Roughness 0 mean?",
      "The surface is as smooth as a mirror",
      ["The surface has no color", "The surface is made of metal"],
      "A smooth surface sends light back in one direction. A rough one spreads it.",
      2,
    ),
    second: {
      task: "Light a room with a screen",
      goal: "Let a whole surface give light, not only a point.",
      why: "Windows, screens and neon signs are wide. Their shadows get softer with the distance.",
      result: "A dark room in the blue light of a screen, with soft shadows.",
      pre,
      godot: godot(
        "AreaLight3D",
        ["Scene dock", "Main", "+", "AreaLight3D"],
        LIGHTS,
        [
          ["Select Main and add an AreaLight3D. Name it ScreenLight.", ADD],
          [
            "Set Position to −2.4, 2.1 and −3.2, and Rotation Y to 180. Then it shines into the room.",
            inspector("Transform"),
          ],
          [
            "Open Area and set Range to 9. Release the chain beside Size, and write 2.4 and 1.4.",
            inspector("Area ▸ Range and Size"),
          ],
          [
            "Write 8cbfff as the color, set Energy to 4 and switch Shadow on.",
            inspector("Light, and Shadow"),
          ],
          run("Blue light on the floor and the ceiling."),
        ],
        "The shadow on the green wall has a much softer edge than the one below the crate.",
        [
          [
            "Godot does not find AreaLight3D.",
            "Your version is too old. Until you update, a SpotLight3D with a larger Size comes close.",
          ],
          [
            "Both numbers of Size change together.",
            "Click the small chain beside them first.",
          ],
        ],
      ),
      q: quiz(
        "Why are the shadows of a wide light soft?",
        "At the edge, only a part of the light is covered",
        ["Wide lights are weaker", "The color is blue"],
        "Behind an edge you still see a piece of the screen. So it is neither dark nor bright there.",
        3,
      ),
    },
  },

  "3d-lighting-in-godot-4": {
    task: "Sharpen the shadows",
    goal: "Get clean shadows near the player without more cost.",
    why: "Bad shadows are the first thing that players notice. Mostly only one number is wrong.",
    result: "A fence with a clear shadow, which gets softer with the distance.",
    pre,
    godot: godot(
      "Directional shadow",
      ["Inspector", "Directional Shadow", "Max Distance"],
      LIGHTS,
      [
        [
          "Select Sun and open Directional Shadow. Max Distance is 600 metres. One picture has to hold all shadows up to there.",
          inspector("Directional Shadow ▸ Max Distance"),
        ],
        [
          "Set Max Distance to 30.",
          inspector("Directional Shadow ▸ Max Distance"),
          { see: "The fence and the robot get a shadow." },
        ],
        [
          "Set Mode to PSSM 4 Splits. Then near shadows get a larger part of the picture.",
          inspector("Directional Shadow ▸ Mode"),
        ],
        [
          "Open Light and set Angular Distance to 1. The sun is a disc now, not a point.",
          inspector("Light ▸ Angular Distance"),
          { see: "Shadows are sharp at the feet, and softer far away." },
        ],
        run("Clean shadows."),
      ],
      "You can count the posts of the fence in its shadow.",
      [
        [
          "Shadows end suddenly in the distance.",
          "Max Distance is too small for this view. Fade Start makes the end softer.",
        ],
        [
          "There are stripes on the walls.",
          "This is called shadow acne. Raise Shadow ▸ Normal Bias a little.",
        ],
      ],
    ),
    q: quiz(
      "Shadows of the sun are blurry. What do you try first?",
      "Make Max Distance smaller",
      ["Make the sun stronger", "Switch the ambient light off"],
      "The same number of points then covers a smaller area, so each point is smaller.",
      2,
    ),
    second: {
      task: "Darken the corners",
      goal: "Use ambient occlusion, so that things stand firmly in the room.",
      why: "Ambient light has no shadow. Without help, crates seem to float above the floor.",
      result: "Soft, dark edges in the corners and below the crates.",
      pre,
      godot: godot(
        "SSAO",
        ["Inspector", "Environment", "SSAO"],
        WORLD,
        [
          [
            "Look at the corners of the room and at the floor below the crates. There is no dark edge.",
            "3D view",
          ],
          [
            "Select World, open its Environment and switch SSAO on.",
            env("SSAO"),
          ],
          [
            "Set Intensity to 4.",
            env("SSAO ▸ Intensity"),
            { see: "The corners get clearly darker." },
          ],
          [
            "Try 3 for Radius, then go back to 1.",
            env("SSAO ▸ Radius"),
            { see: "A large radius makes wide, foggy edges." },
          ],
          run("Crates that stand on the floor."),
        ],
        "The corners are darker, and the middle of the walls is as bright as before.",
        [
          [
            "You see no difference.",
            "SSAO only works on ambient light. A room without ambient light has nothing to darken.",
          ],
          ["Everything has a dirty edge.", "Intensity or Radius is too high."],
        ],
      ),
      q: quiz(
        "Which light does SSAO make darker?",
        "The ambient light in narrow places",
        ["The light of the sun", "The light of all lamps"],
        "It guesses from the picture where light from the surroundings hardly gets in.",
        2,
      ),
    },
  },

  "3d-lighting-in-godot-5": {
    task: "Let light bounce",
    goal: "Use global illumination, so that light jumps from wall to wall.",
    why: "In a real room, one window is enough to see everything, because the walls pass the light on.",
    result:
      "Light on the back wall that came from the floor, and red on the crate beside the red wall.",
    pre,
    godot: godot(
      "SDFGI",
      ["Inspector", "Environment", "SDFGI"],
      D + "global_illumination/using_sdfgi.html",
      [
        [
          "Look at the green wall and the crates at the right. No sun gets there, so they are nearly black.",
          "3D view",
        ],
        [
          "Select World, open its Environment and switch SDFGI on.",
          env("SDFGI"),
        ],
        [
          "Wait a moment and look again. Godot spreads the light over several pictures.",
          "3D view",
          { see: "The dark places get light, and some of it is red." },
        ],
        ["Set Energy to 1.5.", env("SDFGI ▸ Energy")],
        run("A room in which the light goes around corners."),
      ],
      "The left crate has a red side, although it is made of brown wood.",
      [
        [
          "Nothing changes.",
          "SDFGI needs the Forward+ renderer, and things whose Global Illumination Mode is Static.",
        ],
        [
          "Light comes through thin walls.",
          "Make walls thicker, or switch Use Occlusion on.",
        ],
      ],
    ),
    q: quiz(
      "What is global illumination?",
      "Light that comes back from surfaces and lights others",
      [
        "One light that is as large as the world",
        "The same brightness everywhere",
      ],
      "The light of a lamp is called direct light. Everything after the first surface is indirect light.",
      2,
    ),
    second: {
      task: "Move the light and measure it",
      goal: "Let a lamp swing, and find out what its bounced light costs.",
      why: "Light that changes in every picture is the most beautiful and the most expensive. You need a number to decide.",
      result: "A swinging lamp, and two times that you can compare.",
      pre,
      godot: godot(
        "Real-time lighting",
        ["Scene dock", "Lamp", "Attach Script"],
        D + "global_illumination/introduction_to_global_illumination.html",
        [
          [
            "Select Lamp and give it a script. Switch Template off.",
            "Scene dock ▸ Attach Script",
          ],
          [
            "Let the lamp swing 2.5 metres to each side.",
            "Script ▸ lamp.gd",
            gd(lines(swing, 3, 7)),
          ],
          [
            "Press F6 and write down the time at the top left.",
            "Run bar ▸ Run Current Scene (F6)",
            { see: "All shadows and all bounced light move along." },
          ],
          [
            "Switch SDFGI off in World and run it again.",
            env("SDFGI"),
            { see: "The time is much shorter, and the dark places are black." },
          ],
          [
            "Compare both numbers. Is the difference worth it for your game?",
            "Game window",
          ],
        ],
        "You know both times, and can say which one your slowest device can pay.",
        [
          ["The number jumps.", "Wait a few seconds and take the usual value."],
          [
            "The bounced light is late.",
            "This is normal. SDFGI needs some pictures until it has followed a fast light.",
          ],
        ],
        {
          notes:
            "On the computer of the video (RTX 5070 Ti, 960 × 540) the graphics card needed 0.53 ms with SDFGI and 0.14 ms without it. The baked room of the next lesson needs 0.11 ms. Your numbers are different.",
        },
      ),
      q: quiz(
        "Your lamps never move. What does that mean?",
        "You can work out their light before the game starts",
        ["They need no shadow", "They have to be brighter"],
        "This is called baking. The next lesson shows it.",
        2,
      ),
    },
  },

  "3d-lighting-in-godot-6": {
    task: "Bake the light",
    goal: "Let Godot work out the bounced light once and paint it onto the walls.",
    why: "Most light in a level never changes. Why work it out sixty times in a second?",
    result: "A room with bounced light that costs hardly any time.",
    pre,
    godot: godot(
      "LightmapGI",
      ["Scene dock", "Main", "+", "LightmapGI"],
      D + "global_illumination/using_lightmap_gi.html",
      [
        [
          "Select Sun, open Light and set Bake Mode to Static.",
          inspector("Light ▸ Bake Mode"),
        ],
        ["Select Main and add a LightmapGI.", ADD],
        [
          "Press Bake Lightmaps above the 3D view and save main.lmbake.",
          "3D view ▸ Bake Lightmaps",
        ],
        [
          "Look at the crates at the right and the green wall.",
          "3D view",
          {
            see: "They have some bounced light, and the shadow has a soft edge.",
          },
        ],
        run("The time is about as short as without any bounced light."),
      ],
      "The crates at the right are no longer black, and main.exr lies in the FileSystem dock.",
      [
        [
          "Godot says that there are no meshes to bake.",
          "Their Global Illumination Mode has to be Static, and each mesh needs UV2. These boxes have Add UV2 switched on. For your own models, choose Static Lightmaps in the Import dock.",
        ],
        [
          "The finished project looks as if nothing was baked.",
          "The download holds no baked picture. Press Bake Lightmaps once.",
        ],
        [
          "I moved a crate, and its shadow stayed.",
          "The light is a picture now. Bake again after each change.",
        ],
      ],
    ),
    q: quiz(
      "Which light can you bake?",
      "The light of a lamp that never moves",
      ["The torch in the hand of the player", "The sun of a day that passes"],
      "A baked light is a finished picture. It cannot follow anything.",
      2,
    ),
    second: {
      task: "Choose the size of the lightmap",
      goal: "Make a blurry lightmap sharp, and know what it costs.",
      why: "Too few points give stains, too many fill the memory. One number decides.",
      result: "A shadow with a clear edge, and a picture that you can open.",
      pre,
      godot: godot(
        "Texel Scale",
        ["Inspector", "Tweaks", "Texel Scale"],
        D + "global_illumination/using_lightmap_gi.html",
        [
          [
            "Select Lightmap, press Bake Lightmaps and save the file.",
            "3D view ▸ Bake Lightmaps",
          ],
          [
            "Look at the edge of the shadow. Each point covers a large piece of the wall.",
            "3D view",
            { see: "The edge is wide and foggy." },
          ],
          [
            "Open Tweaks. Set Texel Scale to 4 and Quality to High. Then bake again.",
            inspector("Tweaks ▸ Texel Scale and Quality"),
            { see: "The shadow has a clear edge." },
          ],
          [
            "Double-click main.exr. This is the light of all walls in one picture.",
            "FileSystem dock ▸ main.exr",
          ],
          run("The sharper light, and nearly the same time as before."),
        ],
        "You can say how large your picture is. Godot writes its size below it.",
        [
          [
            "Godot could not create the images.",
            "Texel Scale is too low for small things. Raise it, or set small things to Dynamic.",
          ],
          [
            "Baking takes very long.",
            "Use Low while you build, and High only before you publish.",
          ],
        ],
      ),
      q: quiz(
        "You double the Texel Scale. How much more memory does the lightmap need?",
        "About four times as much",
        ["Twice as much", "The same"],
        "It doubles in width and in height, and 2 × 2 is 4.",
        2,
      ),
    },
  },

  "3d-lighting-in-godot-7": {
    task: "Fill a mirror",
    goal: "Give a chrome ball something to reflect.",
    why: "Metal without surroundings is black. A probe gives it a picture of the room.",
    result: "A ball in which you see the red and the green wall.",
    pre,
    godot: godot(
      "ReflectionProbe",
      ["Scene dock", "Main", "+", "ReflectionProbe"],
      D + "global_illumination/reflection_probes.html",
      [
        ["Select Main and add a ReflectionProbe. Name it Probe.", ADD],
        [
          "Set Position to 0, 2 and 0, the middle of the room.",
          inspector("Transform ▸ Position"),
        ],
        [
          "Set Size to 7.8, 4 and 7, as large as the room.",
          inspector("Size"),
          { see: "The ball shows the room." },
        ],
        [
          "Switch Box Projection and Interior on.",
          inspector("Box Projection and Interior"),
          { see: "The walls in the ball are at the right place." },
        ],
        run("A real mirror ball."),
      ],
      "The red wall is at the left side of the ball, and the green one at the right.",
      [
        ["The ball stays black.", "It has to lie inside the box of the probe."],
        [
          "The robot is missing in the mirror when it moves.",
          "The probe took its picture only once. Update Mode Always is new in each picture, but expensive.",
        ],
      ],
    ),
    q: quiz(
      "Why Update Mode Once for most probes?",
      "The room does not change, and one picture is enough",
      ["Always gives worse pictures", "Once is needed for metal"],
      "Always draws the room six times more, in each picture of the game.",
      2,
    ),
    second: {
      task: "Make the beam visible",
      goal: "Fill the air with thin fog, so that you see the way of the light.",
      why: "Beams through a window or from a stage lamp give a place depth and mood.",
      result: "A clear beam from the lamp down to the robot.",
      pre,
      godot: godot(
        "Volumetric fog",
        ["Inspector", "Environment", "Volumetric Fog"],
        D + "volumetric_fog.html",
        [
          [
            "Select World, open its Environment and switch Volumetric Fog on.",
            env("Volumetric Fog"),
            { see: "Everything lies in grey fog." },
          ],
          ["Set Density to 0.03.", env("Volumetric Fog ▸ Density")],
          [
            "Select Spot, open Light and set Volumetric Fog Energy to 4.",
            inspector("Light ▸ Volumetric Fog Energy"),
            {
              see: "The beam stands out, and the shadow of the robot is in the air.",
            },
          ],
          run("Light that you could nearly touch."),
        ],
        "You can see where the lamp hangs, although it is outside the picture.",
        [
          [
            "You see no fog.",
            "It works only with the Forward+ renderer. Look at the top right of the editor.",
          ],
          [
            "The picture is only grey.",
            "Density is too high. Begin with 0.01.",
          ],
        ],
      ),
      q: quiz(
        "Only one of five lamps should have a visible beam. What do you change?",
        "Volumetric Fog Energy at the lamps",
        ["Density in the Environment", "The Range of all lamps"],
        "Density is for all of the fog. The energy says for each lamp how much it lights the fog.",
        2,
      ),
    },
  },

  "3d-lighting-in-godot-8": {
    task: "Save the bright places",
    goal: "Use a tone mapper, so that strong light keeps its details.",
    why: "Real light is often a thousand times brighter than white on a screen. Without help, only stains are left.",
    result: "A strong lamp and a wall on which you still see the colors.",
    pre,
    godot: godot(
      "Tonemap",
      ["Inspector", "Environment", "Tonemap"],
      WORLD,
      [
        [
          "Look at the wall behind the lamp. It is one yellow spot, because its light is far beyond white.",
          "3D view",
        ],
        [
          "Select World, open its Environment and then Tonemap.",
          env("Tonemap"),
        ],
        [
          "Set Mode to Filmic.",
          env("Tonemap ▸ Mode"),
          {
            see: "The colors change, but the spot stays. Not every mode helps here.",
          },
        ],
        [
          "Now choose AgX, and set Exposure to 0.9.",
          env("Tonemap ▸ Mode and Exposure"),
          { see: "Bright colors slowly turn white, as in a photo." },
        ],
        run("A strong lamp without stains."),
      ],
      "There is no yellow stain, and you still see the edges of the room.",
      [
        [
          "The colors look pale.",
          "AgX is gentle with colors. Raise the saturation in Adjustments, or take ACES.",
        ],
        [
          "All my lights look wrong now.",
          "Choose the tone mapper first and set your lights afterwards.",
        ],
      ],
    ),
    q: quiz(
      "What does a tone mapper do?",
      "It brings light beyond white into what a screen can show",
      ["It makes all lamps weaker", "It adds a sky"],
      "HDR means that Godot counts with such bright light. The tone mapper is the last step to the screen.",
      2,
    ),
    second: {
      task: "Develop the picture",
      goal: "Give the finished picture glow, contrast and the right strength of colors.",
      why: "Post-processing works on the whole picture. With three numbers, a scene gets its own style.",
      result: "A picture with a glowing bulb and slightly stronger colors.",
      pre,
      godot: godot(
        "Post-processing",
        ["Inspector", "Environment", "Adjustments"],
        WORLD,
        [
          ["Select World and open its Environment.", inspector("Environment")],
          [
            "Switch Glow on and set its Intensity to 1.",
            env("Glow ▸ Intensity"),
            { see: "The bulb shines over its edges." },
          ],
          [
            "Switch Adjustments on and set Contrast to 1.1.",
            env("Adjustments ▸ Contrast"),
          ],
          [
            "Set Saturation to 0 and look: is the robot still easy to see? Then set it to 1.15.",
            env("Adjustments ▸ Saturation"),
          ],
          run("The same room, with more character."),
        ],
        "When you switch Adjustments off and on, you see a small difference and no new picture.",
        [
          [
            "Dark places are only black.",
            "Contrast is too high. Stay close to 1.",
          ],
          [
            "The colors hurt.",
            "Saturation above 1.3 is rarely good. Some players also see less difference between red and green.",
          ],
        ],
      ),
      q: quiz(
        "Why do you look at your scene without colors?",
        "To see whether light and dark alone lead the eye",
        ["To save memory", "Because lamps have no color"],
        "Painters do the same. It also shows how well color-blind players find their way.",
        3,
      ),
    },
  },

  "3d-lighting-in-godot-9": {
    task: "Light a film scene",
    goal: "Build the three lamps that every film uses: key, fill and rim.",
    why: "With these three you can show a hero, a monster or a secret, without changing the figure.",
    result: "A robot with a bright side, a soft side and a shining edge.",
    pre,
    godot: godot(
      "Three-point lighting",
      ["Scene dock", "Main", "+", "SpotLight3D"],
      LIGHTS,
      [
        [
          "Key: add a SpotLight3D at 2.6, 3, 2.8 with the rotation −24, 43. Range 12, Energy 4, color ffe6bf, Shadow on.",
          ADD,
          { see: "One side of the robot is bright and warm." },
        ],
        [
          "Fill: add one at −3, 1.8, 2.6 with the rotation −6, −49. Range 12, Energy 1.5, color 99bfff.",
          ADD,
          { see: "The dark side can be read, and is a little blue." },
        ],
        [
          "Rim: add one behind it at the side, at −2.6, 2.6, −1.4 with the rotation −24, −118. Range 12, Energy 12, color 99ccff.",
          ADD,
          {
            see: "A bright edge at the left separates the robot from the background.",
          },
        ],
        [
          "Hide Key with its eye, look, and show it again.",
          "Scene dock ▸ eye",
          { see: "Without the key light the robot is a secret." },
        ],
        run("A robot like on a film poster."),
      ],
      "You can tell for each lamp what is missing when you hide it.",
      [
        [
          "The figure looks flat.",
          "Fill is nearly as strong as Key. Make it much weaker.",
        ],
        [
          "The rim light shines into the camera.",
          "Put it higher or more to the side.",
        ],
      ],
    ),
    q: quiz(
      "Which lamp stands behind the figure?",
      "The rim light",
      ["The key light", "The fill light"],
      "It draws the edge. The key light shows the shape, and the fill light softens the shadows.",
      2,
    ),
    second: {
      task: "Let a day pass in 3D",
      goal: "Write a script that moves the sun, the sky and the lamp at the door.",
      why: "A moving sun makes a world alive, and the player feels the time.",
      result: "Morning, noon, evening and night in twelve seconds.",
      pre,
      godot: godot(
        "Moving sun",
        ["Scene dock", "Sun", "Attach Script"],
        "https://docs.godotengine.org/en/stable/classes/class_directionallight3d.html",
        [
          [
            "Select Sun and give it a script. Switch Template off.",
            "Scene dock ▸ Attach Script",
          ],
          [
            "Write down the length of a day, and let the time run from 0 to 1.",
            "Script ▸ sun.gd",
            gd(lines(daynight, 3, 8)),
          ],
          [
            "Turn the sun. height says how high it stands, and gives strength and color.",
            "Script ▸ sun.gd",
            gd(lines(daynight, 9, 12)),
          ],
          [
            "Make the sky dark at night, and switch the lamp on.",
            "Script ▸ sun.gd",
            gd(lines(daynight, 13, 15)),
          ],
          run("The shadows turn, and in the evening the lamp goes on."),
        ],
        "At night the lamp is the brightest place, and at noon it is off.",
        [
          [
            "The night is as bright as the day.",
            "The sky still gives light. background_energy_multiplier has to fall at night.",
          ],
          [
            "Shadows tremble while the sun moves.",
            "This is seen most with a very short day. A longer day hides it.",
          ],
        ],
      ),
      q: quiz(
        "Can you bake the light of this sun?",
        "No, because it moves",
        ["Yes, with Quality High", "Only at night"],
        "Baked light is for lamps that stand still. For a moving sun, use the sky, or SDFGI on strong computers.",
        2,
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
