// Tutorials: 2D Lighting in Godot. One technique for each task. Shorthand is
// documented in common.mjs, and `second` is the other task of a lesson. Every step
// was done in Godot 4.8 on 26 December 2026 and filmed (scripts/videos/godot). The
// videos show the same steps in the same order.
import { daytime, flicker, near } from "./light-2d.mjs";

const D = "https://docs.godotengine.org/en/stable/tutorials/";
const LIGHTS = D + "2d/2d_lights_and_shadows.html";
const gd = (text, see) => ({
  code: ["gdscript", text.replace(/^\n+/, "").trimEnd()],
  ...(see ? { see } : {}),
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
const inspector = (...path) => ["Inspector ▸ ", ...path].join("");
const PROJECT = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
];

const course = {
  "2d-lighting-in-godot-1": {
    task: "Make the scene dark",
    goal: "Give the whole picture a dark blue color, the light that is left at night.",
    why: "A lamp only looks bright when the rest is darker. So every lit scene begins with darkness.",
    result:
      "A cellar at night in which you can still see the walls and the hero.",
    pre: PROJECT,
    godot: {
      name: "CanvasModulate",
      at: [["Scene dock", "Main", "+", "CanvasModulate"]],
      panel: "Scene dock",
      docs: LIGHTS,
      steps: [
        [
          "Select Main, press +, search for CanvasModulate and press Create. Name it Darkness.",
          ADD,
        ],
        [
          "Click the white field and write 3b4066 into Hex.",
          inspector("Color"),
          { see: "The whole cellar turns dark blue." },
        ],
        [
          "Compare it with black. Black hides what the player has to see, and dark blue only looks like night.",
          inspector("Color"),
        ],
        run("The same dark cellar in the game."),
      ],
      check: "The cellar is dark, but you still see every crate.",
      mistakes: [
        [
          "Nothing gets darker.",
          "The color is still white. White means: leave everything as it is.",
        ],
        [
          "There is a warning at the node.",
          "Only one CanvasModulate works in each layer. Delete the second one.",
        ],
      ],
    },
    q: [
      "choice",
      "What is ambient light?",
      [
        "The light that is left when no lamp is on",
        "The light of the strongest lamp",
        "The light that throws the shadows",
      ],
      0,
      "It comes from everywhere, so it has no direction and no shadow. In 2D, CanvasModulate does this work.",
      2,
    ],
    second: {
      task: "Switch the lamp on",
      goal: "Let the lamp shine in a warm circle.",
      why: "Players walk towards light. A lamp shows them the way without a single word.",
      result:
        "A warm circle of light on the wall, which gets weaker towards the outside.",
      pre: PROJECT,
      godot: {
        name: "PointLight2D",
        at: [["Scene dock", "Main", "+", "PointLight2D"]],
        panel: "Scene dock",
        docs: LIGHTS,
        steps: [
          ["Select Main and add a PointLight2D. Name it LampLight.", ADD],
          [
            "Drag light.svg from the FileSystem dock to Texture. The white parts of this picture give light.",
            inspector("Texture"),
            { see: "A light appears at the top left corner." },
          ],
          [
            "Open Transform and set Position to 480 and 86.",
            inspector("Transform ▸ Position"),
            { see: "The light is at the lamp." },
          ],
          [
            "Set Texture Scale to 2, so the circle gets larger.",
            inspector("Texture Scale"),
          ],
          [
            "Write ffc46b as the color and set Energy to 1.5.",
            inspector("Color and Energy"),
          ],
          run("The lamp lights the wall and the upper crate."),
        ],
        check: "The wall is brightest beside the lamp and dark at the edges.",
        mistakes: [
          [
            "There is no light at all.",
            "Texture is empty. A PointLight2D always needs a picture.",
          ],
          [
            "The light ends with a hard edge.",
            "The picture has to be transparent at its edge. light.svg does this.",
          ],
        ],
      },
      q: [
        "choice",
        "What does the texture of a PointLight2D decide?",
        [
          "The shape of the light, and where it is bright",
          "The picture that players see beside the lamp",
          "The color of the walls",
        ],
        0,
        "A round, soft picture gives a lamp. A picture of a window gives the light of a window.",
        3,
      ],
    },
  },

  "2d-lighting-in-godot-2": {
    task: "Carry a torch",
    goal: "Give the hero a torch that moves along and flickers.",
    why: "Light that moves makes a scene alive, and players can explore the dark on their own.",
    result: "An orange light that follows the hero and trembles softly.",
    pre: PROJECT,
    godot: {
      name: "Light as a child node",
      at: [["Scene dock", "Hero", "+", "PointLight2D"]],
      panel: "Scene dock",
      docs: LIGHTS,
      steps: [
        [
          "Select Hero and add a PointLight2D. Name it Torch. A child moves together with its parent.",
          "Scene dock ▸ Hero ▸ +",
        ],
        [
          "Drag light.svg to Texture, set Texture Scale to 1.3 and the color to ff9e4d.",
          inspector("Texture, Texture Scale and Color"),
        ],
        [
          "Press the button with the scroll, switch Template off and press Create.",
          "Scene dock ▸ Attach Script",
        ],
        [
          "Write the flicker. lerpf goes only a part of the way to the new brightness, so the light does not flash.",
          "Script ▸ torch.gd",
          gd(flicker),
        ],
        [
          "Press F6 and walk with the arrow keys.",
          "Run bar ▸ Run Current Scene (F6)",
          { see: "The light goes with the hero and trembles." },
        ],
      ],
      check:
        "The torch is always at the hero, also after you change the direction.",
      mistakes: [
        [
          "The light stays where it is.",
          "Torch lies below Main. Drag it onto Hero in the Scene dock.",
        ],
        [
          "The light flashes hard.",
          "Use lerpf. Fast and strong flashes can hurt people with epilepsy.",
        ],
      ],
    },
    q: [
      "choice",
      "Why does the torch follow the hero without any code for it?",
      [
        "It is a child of Hero, and children move with their parent",
        "Lights always follow the player",
        "The script of the torch reads the arrow keys",
      ],
      0,
      "The position of a child counts from its parent. This is true for every node with a position.",
      3,
    ],
    second: {
      task: "Throw shadows",
      goal: "Let the crates stop the light of the lamp.",
      why: "Shadows tell where things stand. Without them, everything looks like a sticker on the wall.",
      result: "Dark areas behind the crates, which move when the light moves.",
      pre: PROJECT,
      godot: {
        name: "LightOccluder2D",
        at: [["Scene dock", "Crate3", "+", "LightOccluder2D"]],
        panel: "Scene dock",
        docs: LIGHTS,
        steps: [
          [
            "Select LampLight and switch Shadow on.",
            inspector("Shadow"),
            { see: "Two crates have a shadow, the upper one has none." },
          ],
          [
            "Select Crate3 and add a LightOccluder2D.",
            "Scene dock ▸ Crate3 ▸ +",
          ],
          [
            "Click the empty field beside Occluder and choose OccluderPolygon2D.",
            inspector("Occluder"),
          ],
          [
            "Click the four corners of the crate clockwise, and then the first corner again.",
            "2D view",
            {
              see: "An outline with a dark fill. The fill is only a mark of the editor.",
            },
          ],
          [
            "Set Cull Mode to CounterClockWise. Then only one side of the outline throws the shadow, and the crate stays bright.",
            inspector("Occluder ▸ Cull Mode"),
          ],
          run("A bright crate with a dark wall behind it."),
        ],
        check: "The shadow points away from the lamp.",
        mistakes: [
          [
            "The crate itself is dark in the game.",
            "You drew the outline the other way round. Choose ClockWise instead.",
          ],
          [
            "There is no shadow.",
            "Shadow has to be on at the light, and the thing needs a closed outline.",
          ],
        ],
      },
      q: [
        "choice",
        "What does a thing need to throw a shadow?",
        [
          "A LightOccluder2D with an outline, and Shadow switched on at the light",
          "Only a darker picture",
          "A CollisionShape2D",
        ],
        0,
        "The light asks for outlines. Collision shapes are for physics, and lights do not see them.",
        2,
      ],
    },
  },

  "2d-lighting-in-godot-3": {
    task: "Let the moon shine",
    goal: "Light a whole camp from one direction, with long shadows.",
    why: "Sun and moon are so far away that they reach everything equally. One light is enough for a whole level.",
    result:
      "Pale blue light on the camp, and shadows that all lie in the same direction.",
    pre: PROJECT,
    godot: {
      name: "DirectionalLight2D",
      at: [["Scene dock", "Main", "+", "DirectionalLight2D"]],
      panel: "Scene dock",
      docs: LIGHTS,
      steps: [
        ["Select Main and add a DirectionalLight2D. Name it Moon.", ADD],
        [
          "Write 9ebdff as the color and set Energy to 0.5.",
          inspector("Color and Energy"),
        ],
        ["Switch Shadow on.", inspector("Shadow")],
        [
          "Set Rotation to 50, then try 20 and go back. The position has no effect.",
          inspector("Transform ▸ Rotation"),
          { see: "All shadows turn together." },
        ],
        run("The camp in moonlight."),
      ],
      check: "The shadows of the tent and the trees are parallel.",
      mistakes: [
        [
          "Everything is bright as day.",
          "Energy is too high. Moonlight needs a CanvasModulate and little energy.",
        ],
        [
          "A new thing has no shadow.",
          "Give it a LightOccluder2D, as in the last lesson.",
        ],
      ],
    },
    q: [
      "choice",
      "Which value of a DirectionalLight2D moves the shadows?",
      ["Rotation", "Position", "Texture Scale"],
      0,
      "All rays are parallel. So only the direction counts, not the place.",
      2,
    ],
    second: {
      task: "Make shadows soft",
      goal: "Give the shadows a soft edge and a color that fits to the night.",
      why: "Real shadows get blurry with the distance. Hard, black shadows look like cut paper.",
      result: "Dark blue shadows with a soft edge.",
      pre: PROJECT,
      godot: {
        name: "Shadow filter",
        at: [["Inspector", "Shadow", "Filter"]],
        panel: "Inspector",
        docs: LIGHTS,
        steps: [
          [
            "Select LampLight and look at the settings below Shadow.",
            inspector("Shadow"),
          ],
          [
            "Set Filter to PCF13. It is the softest and the slowest of the three.",
            inspector("Shadow ▸ Filter"),
          ],
          [
            "Set Filter Smooth to 4.",
            inspector("Shadow ▸ Filter Smooth"),
            { see: "The edge gets wider and softer." },
          ],
          [
            "Write 0d0d33bf into Color. The last two signs make the shadow a little see-through.",
            inspector("Shadow ▸ Color"),
          ],
          run("Soft shadows in which you still see the wall."),
        ],
        check: "The edge of the shadow has no steps and no stripes.",
        mistakes: [
          [
            "There are stripes at the edge.",
            "Filter Smooth is too high. Take a smaller number.",
          ],
          [
            "The game is slow on a phone.",
            "Use PCF5, or let fewer lights throw shadows.",
          ],
        ],
      },
      q: [
        "choice",
        "What is the price of PCF13?",
        [
          "The graphics card works longer for each light",
          "The game file gets much larger",
          "Shadows can no longer move",
        ],
        0,
        "It reads the shadow 13 times for each point, and takes the average. None reads it once.",
        3,
      ],
    },
  },

  "2d-lighting-in-godot-4": {
    task: "Bring out the stones",
    goal: "Use a normal map, so that the light shows the edges of the stones.",
    why: "With one more picture, a flat wall looks as if you could touch it, and it reacts to every lamp.",
    result:
      "Stones with bright edges towards the lamp and dark edges on the other side.",
    pre: PROJECT,
    godot: {
      name: "CanvasTexture",
      at: [["Inspector", "Texture", "New CanvasTexture"]],
      panel: "Inspector",
      docs: LIGHTS,
      steps: [
        [
          "Double-click wall_normal.svg and look at its colors in the Inspector. Red tells how far an edge looks to the left or right, green up or down.",
          "FileSystem dock ▸ wall_normal.svg",
        ],
        [
          "Select Wall, open the list beside Texture and choose New CanvasTexture.",
          inspector("Texture ▸ New CanvasTexture"),
          { see: "The wall is white for a moment. This is right." },
        ],
        [
          "Open Diffuse and drag wall.svg to it. Then open NormalMap and drag wall_normal.svg to it.",
          inspector("Texture ▸ Diffuse and NormalMap"),
        ],
        [
          "Select LampLight and set Height to 40. So the light comes from the front.",
          inspector("Height"),
          { see: "The stones get bright and dark edges." },
        ],
        run("A wall with deep stones."),
      ],
      check: "The upper edges of the stones below the lamp are bright.",
      mistakes: [
        [
          "The wall gets nearly black.",
          "Height is 0. The light then lies flat on the wall and meets only the edges.",
        ],
        [
          "The edges are bright on the wrong side.",
          "The map was made for DirectX. Turn its green channel around in your painting program.",
        ],
      ],
    },
    q: [
      "choice",
      "What do the colors of a normal map mean?",
      [
        "The direction in which each point looks",
        "The brightness of the lamp",
        "The colors of the finished wall",
      ],
      0,
      "That is why a normal map is mostly light blue: blue means straight towards the player.",
      3,
    ],
    second: {
      task: "Light only the hero",
      goal: "Give the hero a light that does not touch the wall.",
      why: "In a dark game, players must always find their hero. Light masks do this without spoiling the mood.",
      result: "A bright hero in a dark room.",
      pre: PROJECT,
      godot: {
        name: "Light masks",
        at: [["Inspector", "Range", "Item Cull Mask"]],
        panel: "Inspector",
        docs: LIGHTS,
        steps: [
          [
            "Select Hero, open Visibility and switch 2 on in Light Mask. Leave 1 on.",
            inspector("Visibility ▸ Light Mask"),
          ],
          [
            "Add a PointLight2D inside Hero and name it HeroLight. Give it light.svg, Texture Scale 0.6 and Energy 0.8.",
            "Scene dock ▸ Hero ▸ +",
            { see: "The hero and the wall behind are brighter." },
          ],
          [
            "Open Range. In Item Cull Mask, switch 1 off and 2 on.",
            inspector("Range ▸ Item Cull Mask"),
            { see: "Now only the hero is brighter." },
          ],
          run("You find the hero at once."),
        ],
        check: "The wall beside the hero is as dark as before.",
        mistakes: [
          [
            "The hero gets darker.",
            "Group 1 is off in Light Mask, so the lamp no longer reaches the hero.",
          ],
          [
            "The wall is still bright.",
            "Group 1 is still on in Item Cull Mask of HeroLight.",
          ],
        ],
      },
      q: [
        "choice",
        "When does a light reach a thing?",
        [
          "When its Item Cull Mask and the Light Mask of the thing share a group",
          "When both have the same name",
          "Always, masks are only for shadows",
        ],
        0,
        "One common number is enough. A thing can be in several groups at once.",
        2,
      ],
    },
  },

  "2d-lighting-in-godot-5": {
    task: "Light the background on its own",
    goal: "Give the hills behind the hero their own darkness and their own moon.",
    why: "Near and far things need different light. This makes a flat picture deep.",
    result: "Blue hills under the moon, and a hero with a warm torch in front.",
    pre: PROJECT,
    godot: {
      name: "Light layers",
      at: [["Inspector", "Range", "Layer Min"]],
      panel: "Inspector",
      docs: D + "2d/canvas_layers.html",
      steps: [
        [
          "Select Background. It is a CanvasLayer with the number −1. The Darkness of layer 0 does not reach it.",
          inspector("Layer"),
        ],
        [
          "Add a CanvasModulate inside Background, name it Night and give it the color 4d5799.",
          "Scene dock ▸ Background ▸ +",
          { see: "The hills get dark, but stay lighter than the ground." },
        ],
        [
          "Select Background again and add a PointLight2D named MoonLight. Give it light.svg, Texture Scale 1.6, the color bfd9ff and the position 660, 150.",
          "Scene dock ▸ Background ▸ +",
          { see: "The sky does not change yet." },
        ],
        [
          "Open Range and set Layer Min and Layer Max to −1.",
          inspector("Range ▸ Layer Min and Layer Max"),
          { see: "The moon lights the sky and the hills." },
        ],
        run("Two worlds of light in one picture."),
      ],
      check:
        "The moon does not change the ground, and the torch does not change the hills.",
      mistakes: [
        [
          "The moon has no effect.",
          "Layer Min and Layer Max are still 0. A light only reaches the layers between them.",
        ],
        [
          "The moon lights the ground too.",
          "Layer Max is still 0. Set both numbers to −1.",
        ],
      ],
    },
    q: [
      "choice",
      "Why does a health bar in its own CanvasLayer stay bright at night?",
      [
        "CanvasModulate and lights work only in their own layers",
        "Text is always white",
        "Godot knows that it is a health bar",
      ],
      0,
      "That is also why every game puts its display into a CanvasLayer.",
      2,
    ],
    second: {
      task: "Make the lamp glow",
      goal: "Let very bright colors shine over their edges.",
      why: "Our eyes see a glow around strong lamps. A screen cannot be that bright, so the glow has to be drawn.",
      result:
        "A lamp with a soft, bright ring, while everything else stays sharp.",
      pre: PROJECT,
      godot: {
        name: "Glow with HDR 2D",
        at: [
          ["Project Settings", "Rendering", "Viewport", "HDR 2D"],
          ["Inspector", "Environment", "Glow"],
        ],
        panel: "Inspector",
        docs: D + "3d/environment_and_post_processing.html",
        steps: [
          [
            "Open Project ▸ Project Settings, search for hdr 2d, choose Viewport and switch HDR 2D on. Then colors can be brighter than white.",
            "Project Settings ▸ Rendering ▸ Viewport ▸ HDR 2D",
          ],
          [
            "Select Lamp, open Visibility and click the field of Self Modulate. Write 3 beside I, the intensity.",
            inspector("Visibility ▸ Self Modulate"),
          ],
          [
            "Select Main, add a WorldEnvironment and click the empty field beside Environment.",
            ADD,
          ],
          [
            "Open Background and set Mode to Canvas. Then switch Glow on and set its Intensity to 1.",
            inspector("Environment ▸ Background and Glow"),
            { see: "The lamp shines over its edges." },
          ],
          run("Only the lamp glows."),
        ],
        check: "The lamp glows, and the crates stay sharp.",
        mistakes: [
          [
            "Nothing glows.",
            "Check all four: HDR 2D, the intensity of the lamp, Mode Canvas, and Glow with enough Intensity.",
          ],
          [
            "The whole picture looks foggy.",
            "Bloom is above 0, or too many things are brighter than white.",
          ],
        ],
      },
      q: [
        "choice",
        "Why does only the lamp glow?",
        [
          "Only its color is brighter than white",
          "It is the only Sprite2D",
          "It hangs at the top",
        ],
        0,
        "Glow looks for colors above a limit. With the usual settings, this limit is white.",
        3,
      ],
    },
  },

  "2d-lighting-in-godot-6": {
    task: "Let a crystal shine by itself",
    goal: "Make a thing that no darkness can reach, and let it light the room.",
    why: "Crystals, screens and magic need no lamp. Players see at once that they are special.",
    result: "A crystal that glows in the dark and colors the wall beside it.",
    pre: PROJECT,
    godot: {
      name: "Emissive material",
      at: [["Inspector", "Material", "New CanvasItemMaterial"]],
      panel: "Inspector",
      docs: D + "2d/2d_lights_and_shadows.html",
      steps: [
        [
          "Select Crystal, open Material and choose New CanvasItemMaterial.",
          inspector("Material ▸ Material"),
        ],
        [
          "Set Light Mode to Unshaded.",
          inspector("Material ▸ Light Mode"),
          {
            see: "The crystal has its full color, in the middle of the night.",
          },
        ],
        [
          "Open Visibility, click Self Modulate and write 1.5 beside I.",
          inspector("Visibility ▸ Self Modulate"),
          { see: "It begins to glow. HDR 2D and Glow are already on here." },
        ],
        [
          "Add a PointLight2D inside Crystal, with light.svg, Texture Scale 0.9 and the color 4dffeb.",
          "Scene dock ▸ Crystal ▸ +",
          { see: "Now the wall and the crate get some of the color." },
        ],
        run("Two crystals that light the room."),
      ],
      check: "Both crystals look the same.",
      mistakes: [
        [
          "The crystal is bright, but the wall stays dark.",
          "A bright picture is not a lamp. It needs a light as a child.",
        ],
        [
          "Both crystals change together.",
          "They share one material. Right-click it and choose Make Unique.",
        ],
      ],
    },
    q: [
      "choice",
      "What does Unshaded do?",
      [
        "Lights and darkness no longer change the picture",
        "The picture throws no shadow",
        "The picture lights other things",
      ],
      0,
      "It only decides how the thing itself looks. For its surroundings you need a real light.",
      3,
    ],
    second: {
      task: "Let day and night pass",
      goal: "Write a clock that changes the color of the world and switches the lamp on in the evening.",
      why: "A day that passes gives a world a rhythm: shops close, monsters come, lamps go on.",
      result: "A whole day in ten seconds.",
      pre: PROJECT,
      godot: {
        name: "Day and night in code",
        at: [["Scene dock", "Darkness", "Attach Script"]],
        panel: "Script editor",
        docs: "https://docs.godotengine.org/en/stable/classes/class_canvasmodulate.html",
        steps: [
          [
            "Select Darkness and give it a script. Switch Template off.",
            "Scene dock ▸ Attach Script",
          ],
          [
            "Write down the two colors, the length of a day and the time.",
            "Script ▸ darkness.gd",
            gd(lines(daytime, 3, 7)),
          ],
          [
            "Let the time run from 0 to 1. The cosine makes a sun of it: 0 at midnight, 1 at noon. lerp mixes the colors.",
            "Script ▸ darkness.gd",
            gd(lines(daytime, 9, 12)),
          ],
          [
            "Let the lamp fade when the sun rises.",
            "Script ▸ darkness.gd",
            gd(lines(daytime, 13, 13)),
          ],
          run("Night, morning, day and evening, again and again."),
        ],
        check: "The lamp is off at noon, and the change has no jump.",
        mistakes: [
          [
            "The game stops with “null instance”.",
            'The lamp has another name. $"../PostLight" looks for a node named PostLight beside Darkness.',
          ],
          [
            "The day is far too short for my game.",
            "Write 600 into DAY_LENGTH for a day of ten minutes.",
          ],
        ],
      },
      q: [
        "choice",
        "time is 0.5. What time of day is it in this script?",
        ["Noon", "Midnight", "Evening"],
        0,
        "At 0 and at 1 it is midnight, so the middle is noon. The cosine is −1 there, and sun becomes 1.",
        2,
      ],
    },
  },

  "2d-lighting-in-godot-7": {
    task: "Show the air",
    goal: "Add a sunbeam and slow dust.",
    why: "Light looks real when it meets something: dust, fog or smoke. These small things make a mood.",
    result: "A soft beam from the side, with dots of dust in the room.",
    pre: PROJECT,
    godot: {
      name: "Additive blending",
      at: [["Inspector", "Material", "Blend Mode"]],
      panel: "Inspector",
      docs: "https://docs.godotengine.org/en/stable/classes/class_canvasitemmaterial.html",
      steps: [
        [
          "Drag beam.svg from the FileSystem dock into the 2D view. Set Position to 560 and 220, and Rotation to 20.",
          "FileSystem dock ▸ beam.svg",
        ],
        [
          "Open Material and choose New CanvasItemMaterial. Set Blend Mode to Add and Light Mode to Unshaded.",
          inspector("Material ▸ Blend Mode and Light Mode"),
          {
            see: "The beam makes the stones brighter and does not cover them.",
          },
        ],
        [
          "Open Visibility and write bfd9ff99 into Modulate. The last two signs make it weaker.",
          inspector("Visibility ▸ Modulate"),
        ],
        [
          "Drag dust.tscn into the 2D view and set its Position to 480 and 270. It holds 60 slow particles.",
          "FileSystem dock ▸ dust.tscn",
        ],
        run("A quiet room with light in the air."),
      ],
      check: "You still see the stones behind the beam.",
      mistakes: [
        [
          "The beam looks like white paint.",
          "Blend Mode is still Mix. Add only adds light.",
        ],
        [
          "The hero does not get brighter in the beam.",
          "The beam is only a picture. Put a PointLight2D on top if you need real light.",
        ],
      ],
    },
    q: [
      "choice",
      "What does the blend mode Add do?",
      [
        "It adds the color to what is behind it, so it can only get brighter",
        "It mixes both colors equally",
        "It makes everything behind it invisible",
      ],
      0,
      "This is how fire, magic and beams are drawn. Black disappears completely with it.",
      3,
    ],
    second: {
      task: "Measure and save time",
      goal: "Measure a scene with 24 lamps, and make it faster without losing its look.",
      why: "Guessing costs days. A number tells in seconds which light is too expensive.",
      result: "The same mood in less than half of the time.",
      pre: PROJECT,
      godot: {
        name: "Cost of lights",
        at: [["Inspector", "Shadow"]],
        panel: "Inspector",
        docs: D + "performance/index.html",
        notes:
          "On the computer of the video (RTX 5070 Ti, 960 × 540) the graphics card needed 0.10 ms with shadows, 0.04 ms without them and 0.03 ms with near lamps only. Your numbers are different.",
        steps: [
          [
            "Press F6 and write down the time. Look at the right side: some lamps are missing. Godot gives each picture at most 16 lights.",
            "Run bar ▸ Run Current Scene (F6)",
          ],
          [
            "Hide Wall with its eye and show WallTiles, the same wall made of eight pieces. Run it again.",
            "Scene dock ▸ eye",
            { see: "All 24 lamps shine." },
          ],
          [
            "Select LampLight, switch Shadow off and run it again.",
            inspector("Shadow"),
            { see: "The time falls clearly." },
          ],
          [
            "Open the script of Main and switch off the lamps that are far from the hero.",
            "Script ▸ main.gd",
            gd(lines(near, 15, 17)),
          ],
          [
            "Compare your four numbers. Test on the slowest device that you want to support.",
            "Game window",
          ],
        ],
        check: "You can say which change saved the most time on your computer.",
        mistakes: [
          [
            "The number jumps up and down.",
            "Wait a few seconds and compare the usual value. Close other programs that use the graphics card.",
          ],
          [
            "Lamps go on and off in view.",
            "The distance is too small. It has to be larger than what the screen shows, or fade the energy.",
          ],
        ],
      },
      q: [
        "choice",
        "One large floor picture has 30 lamps, and some of them do not shine. What helps?",
        [
          "Cut the floor into smaller pictures",
          "Make all lamps brighter",
          "Add a second CanvasModulate",
        ],
        0,
        "Godot counts the lights for each picture, and stops at 16. Small pieces have fewer lights each.",
        2,
      ],
    },
  },
};

export default Object.fromEntries(
  Object.entries(course).map(([id, { second, ...first }]) => [
    id,
    {
      ...first,
      engines: ["godot"],
      second: { ...second, engines: ["godot"] },
    },
  ]),
);
