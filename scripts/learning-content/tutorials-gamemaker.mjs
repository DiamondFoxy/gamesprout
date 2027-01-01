// Tutorials: GameMaker Starter. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in GameMaker LTS 2026 on 1 January 2027 and
// filmed (scripts/videos/gamemaker). The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import { scripts } from "./pip.mjs";

const M = "https://manual.gamemaker.io/lts/en/";
const GML = "GameMaker_Language/GML_Reference/";
const RUN = "File ▸ Save Project, and Toolbar ▸ Run";
const OBJECT = "Asset Browser ▸ ⊕ ▸ Objects ▸ Create";
const LAYER = "Room editor ▸ Instances layer";
const asset = (name) => "Asset Browser ▸ " + name;
const event = (object, name) => `${object} ▸ Add Event ▸ ${name}`;
const editor = (object, name) => `${object} ▸ Events ▸ ${name}`;
const pre = [
  "GameMaker on a computer, and the project of this task. You can download it above the steps",
  "No account and no earlier course. If you like, read about variables in the glossary first",
];
/** Lines of an event, from one text to another one. */
const code = (task, object, name, first, last = first) => {
  const rows = scripts[task][object][name].trimEnd().split("\n");
  const a = rows.findIndex((line) => line.includes(first));
  const b = rows.findIndex((line, n) => n >= a && line.includes(last));
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${object} ${name}: ${first} … ${last}`);
  return { code: ["gml", rows.slice(a, b + 1).join("\n")] };
};
const whole = (task, object, name) => ({
  code: ["gml", scripts[task][object][name].trimEnd()],
});
const guide = (name, at, docs, steps, check, mistakes, notes) => ({
  ...{ name, at: [at], panel: at[0], docs: M + docs, steps, check, mistakes },
  ...(notes ? { notes } : {}),
});
const task = ([title, goal, why, result], gamemaker, q) => ({
  ...{ task: title, goal, why, result, engines: ["gamemaker"], pre },
  gamemaker,
  q,
});

const tasks = [
  task(
    [
      "A garden of grass",
      "Give the room a size, and cover its ground with grass.",
      "Every game in GameMaker happens in rooms: a level, a menu, a map. The size and the ground come first, because everything else stands on them.",
      "A green garden in a window of its own.",
    ],
    guide(
      "Background layer",
      ["Room editor", "Layers", "Background"],
      "The_Asset_Editors/Room_Properties/Layer_Properties.htm",
      [
        [
          "Open the project. On the right is the Asset Browser with all parts of the game. The pictures of this course are there already.",
          "Asset Browser",
        ],
        ["Open Room1 with a double click.", asset("Room1")],
        [
          "Set Width to 1280 and Height to 720 in the Inspector, and press Enter after each number.",
          "Inspector ▸ Room Settings",
        ],
        [
          "Select the layer Background, press No Sprite, and choose spr_grass.",
          "Inspector ▸ Layers ▸ Background",
        ],
        [
          "Turn the wheel over the Inspector, and switch on Horizontal Tile and Vertical Tile.",
          "Inspector ▸ Horizontal Tile",
          { see: "The grass covers the whole room." },
        ],
        [
          "Save with Ctrl+S (Cmd+S on a Mac), and press Run.",
          RUN,
          { see: "A window full of grass." },
        ],
      ],
      "Switch Vertical Tile off, and run again. What is left? Switch it on once more.",
      [
        [
          "I cannot find Width and Height.",
          "The Inspector shows what is selected. Click Room1 in the Asset Browser, and it shows the room.",
        ],
        [
          "There is only one small square of grass.",
          "Horizontal Tile and Vertical Tile belong to the layer Background. Select it first.",
        ],
      ],
    ),
    quiz(
      "A picture of grass is 64 wide, and a room 1280. How does the grass fill the room?",
      "It is tiled, so it repeats",
      [
        "It has to be painted again in the right size",
        "One object for each blade of grass",
      ],
      "Horizontal Tile and Vertical Tile repeat the picture in both directions.",
      3,
    ),
  ),
  task(
    [
      "Pip moves in",
      "Make an object from a picture, and place it in the room.",
      "A sprite is only a picture. An object can act, listen to keys, and bump into something. Nearly everything in your game is an object.",
      "Pip the hedgehog in the garden.",
    ],
    guide(
      "obj_pip",
      ["Object editor", "Sprite"],
      "The_Asset_Editors/Objects.htm",
      [
        [
          "Press the plus in the Asset Browser, choose Objects, and press Create.",
          OBJECT,
        ],
        [
          "Write obj_pip as its name. Press No Sprite, and choose spr_pip.",
          "Object editor ▸ Sprite",
        ],
        [
          "Open Room1 again, and select the layer Instances. Objects belong on it.",
          LAYER,
        ],
        [
          "Select obj_pip in the Asset Browser. Hold Alt, and click into the left part of the garden, near 160, 352. You can also drag it there.",
          LAYER,
          { see: "Pip stands on the grass. Its place is below the room." },
        ],
        [
          "Save, and press Run.",
          RUN,
          { see: "Pip moves its legs, but stays where it is." },
        ],
      ],
      "Place a second Pip, and run. Both are made from the same object. Remove one with Delete.",
      [
        [
          "Nothing appears when I click with Alt.",
          "The layer Instances has to be selected, and obj_pip in the Asset Browser. A sprite cannot be placed on this layer.",
        ],
        [
          "Pip is in the room, but not in the game.",
          "It is outside of the green part. Drag it into the room.",
        ],
      ],
      "Names begin with spr_ for sprites, obj_ for objects and snd_ for sounds. So you see in the code what is meant.",
    ),
    quiz(
      "What can an object do that a sprite cannot?",
      "React to events, for example to keys",
      ["Show a picture", "Have a name"],
      "A sprite is only the picture that an object wears.",
      2,
    ),
  ),
  task(
    [
      "The first steps",
      "Write two events, and let Pip walk with the arrow keys.",
      "Events are the heart of GameMaker. They say when something happens, and the code says what.",
      "Pip walks in all directions.",
    ],
    guide(
      "Step event",
      ["Object editor", "Add Event", "Step"],
      "The_Asset_Editors/Object_Properties/Object_Events.htm",
      [
        [
          "Open obj_pip. Press Add Event, and choose Create. It happens once, when Pip appears.",
          event("obj_pip", "Create"),
        ],
        [
          "If GameMaker asks for the language, take GML Code, and tick Don't ask again for this project. Then write the speed.",
          editor("obj_pip", "Create"),
          whole("2-s1", "obj_pip", "Create_0"),
        ],
        [
          "Add the event Step. It happens 60 times in a second.",
          event("obj_pip", "Step ▸ Step"),
        ],
        [
          "A pressed key counts as 1, and a key that is not pressed as 0. Right minus left gives the way.",
          editor("obj_pip", "Step"),
          whole("2-s1", "obj_pip", "Step_0"),
        ],
        [
          "Save and run. Use the arrow keys.",
          RUN,
          { see: "Pip walks, and stands still when you let go." },
        ],
      ],
      "Change move_speed to 8, and then to 1. Which number fits a hedgehog?",
      [
        [
          "GameMaker says that move_speed is not set before reading it.",
          "The Create event is missing, or the name is written in another way there.",
        ],
        [
          "Pip does not move.",
          "Click into the window of the game first, so it gets the keys. Then look whether the code is in Step, and not in Create.",
        ],
      ],
      "x grows to the right, and y grows downwards. So y += 4 goes down.",
    ),
    quiz(
      "Both keys, left and right, are pressed at once. What is right minus left?",
      "0, so Pip stands still",
      ["2, so Pip is twice as fast", "1, so Pip goes to the right"],
      "1 minus 1 is 0.",
      4,
    ),
  ),
  task(
    [
      "The same speed everywhere",
      "Make Pip as fast diagonally as it is straight on, and let it look where it goes.",
      "Diagonal walking that is too fast is one of the most common mistakes in first games. Players notice it, and use it.",
      "Pip has the same speed in all directions, and turns around.",
    ],
    guide(
      "lengthdir_x",
      ["Object editor", "Events", "Step"],
      GML + "Maths_And_Numbers/Angles_And_Distance/lengthdir_x.htm",
      [
        [
          "Open the Step event of obj_pip, and look at the last two lines. With two keys, Pip goes 4 to the right and 4 down. Together this is nearly 6.",
          editor("obj_pip", "Step"),
        ],
        [
          "Replace both lines. point_direction makes a direction from the keys, and lengthdir goes the same distance into it.",
          editor("obj_pip", "Step"),
          code("2-s2", "obj_pip", "Step_0", "if (_x != 0 ||", "}"),
        ],
        [
          "Add one line below. image_xscale 1 shows the picture as it is, and -1 mirrors it.",
          editor("obj_pip", "Step"),
          code("2-s2", "obj_pip", "Step_0", "image_xscale"),
        ],
        [
          "Save, run, and go a circle.",
          RUN,
          { see: "Pip looks to the left when it goes to the left." },
        ],
      ],
      "Set image_xscale to _x * 2 for a moment. What happens, and why?",
      [
        [
          "Pip jumps to the side when it turns.",
          "The Origin of the sprite is not in its middle. Open spr_pip, and set Origin to Middle Centre.",
        ],
        [
          "Pip vanishes when it stands still.",
          "The if is missing. Without it, image_xscale gets 0, and the picture is 0 wide.",
        ],
      ],
    ),
    quiz(
      "Why does the line with image_xscale begin with if (_x != 0)?",
      "Otherwise Pip would be 0 wide while it stands",
      [
        "Otherwise Pip would be too fast",
        "Every line in Step has to begin with if",
      ],
      "Without a key, _x is 0, and a picture with the scale 0 cannot be seen.",
      3,
    ),
  ),
  task(
    [
      "Apples to eat",
      "Place apples, and remove each one that Pip touches.",
      "When two things touch, something happens. To collect coins, to open doors and to step into traps all work like this.",
      "Two apples that disappear when Pip reaches them.",
    ],
    guide(
      "Collision event",
      ["Object editor", "Add Event", "Collision", "obj_apple"],
      "The_Asset_Editors/Object_Properties/Object_Events.htm",
      [
        [
          "Make an object with the name obj_apple, and give it the picture spr_apple.",
          OBJECT,
        ],
        [
          "Open Room1, select Instances, and place two apples with Alt and a click: near 480, 352 and 480, 160.",
          LAYER,
        ],
        [
          "Open obj_pip, and add the event Collision with obj_apple.",
          event("obj_pip", "Collision ▸ obj_apple"),
        ],
        [
          "Write one line. other is the one that Pip has touched.",
          editor("obj_pip", "obj_apple"),
          whole("3-s1", "obj_pip", "Collision_obj_apple"),
        ],
        [
          "Save, run, and walk over both apples.",
          RUN,
          { see: "They disappear, one after the other." },
        ],
      ],
      "Write instance_destroy(); without other, and run. Who disappears now? Put other back.",
      [
        [
          "Pip disappears, and not the apple.",
          "The word other is missing. Without it, the object that runs the code removes itself.",
        ],
        [
          "Nothing happens.",
          "The event belongs to obj_pip, and has to name obj_apple.",
        ],
      ],
    ),
    quiz(
      "The event is in obj_pip, and names obj_apple. What is other?",
      "The apple that was touched",
      ["Pip", "All apples in the room"],
      "The code runs in Pip, so other is the second one in this collision.",
      4,
    ),
  ),
  task(
    [
      "Count the score",
      "Let an unseen object count the apples, and show the score on the screen.",
      "Somebody has to remember what belongs to the whole game: the score, the coins, the time. An object of its own keeps this in one place.",
      "0/2 at the top, which grows with each apple.",
    ],
    guide(
      "Draw GUI event",
      ["obj_game", "Add Event", "Draw", "Draw GUI"],
      "The_Asset_Editors/Object_Properties/Draw_Events.htm",
      [
        ["Make an object with the name obj_game. It needs no picture.", OBJECT],
        [
          "Add its Create event. instance_number counts the apples in the room.",
          event("obj_game", "Create"),
          whole("3-s2", "obj_game", "Create_0"),
        ],
        [
          "Add the event Draw, Draw GUI. It paints onto the screen, and not into the room. The text stands at 24, 24, and is three times as large.",
          event("obj_game", "Draw ▸ Draw GUI"),
          whole("3-s2", "obj_game", "Draw_64"),
        ],
        [
          "Open the event obj_apple of obj_pip, and add the second line.",
          editor("obj_pip", "obj_apple"),
          whole("3-s2", "obj_pip", "Collision_obj_apple"),
        ],
        [
          "Open Room1, and place one obj_game anywhere, for example at 32, 32.",
          LAYER,
          { see: "A small question mark, because it has no picture." },
        ],
        ["Save, run, and eat.", RUN, { see: "0/2, then 1/2, then 2/2." }],
      ],
      "Place two more apples, and run. Which line has made the second number right, without your help?",
      [
        [
          "GameMaker says: Unable to find instance for object index.",
          "obj_game is not in the room. Place it there once.",
        ],
        [
          "The text shows {apples} instead of a number.",
          'The $ before the first quotation mark is missing: $"{apples}/{total}".',
        ],
      ],
      "Coins, keys and points work in the same way: collect something, and count one more. This number is the score.",
    ),
    quiz(
      "Why does obj_game draw the number in Draw GUI, and not in Draw?",
      "It stays at its place on the screen when the camera moves",
      ["Draw can only show pictures", "Draw GUI is faster"],
      "Draw GUI counts from the corner of the screen. Draw counts from the corner of the room.",
      3,
    ),
  ),
  task(
    [
      "A hedge in the way",
      "Let Pip stop at a hedge, slide along it, and stay inside of the garden.",
      "Walls make a room out of an empty place. They decide which ways a player can take.",
      "A hedge that nobody can walk through.",
    ],
    guide(
      "move_and_collide",
      ["Object editor", "Events", "Step"],
      GML + "Movement_And_Collisions/Movement/move_and_collide.htm",
      [
        [
          "Make an object with the name obj_hedge and the picture spr_hedge. It needs no code.",
          OBJECT,
        ],
        ["Place it in the room near 704, 352, right in the way.", LAYER],
        [
          "Open the Step event of obj_pip. Replace the two lines with lengthdir, so move_and_collide takes the step.",
          editor("obj_pip", "Step"),
          code("4-s1", "obj_pip", "Step_0", "var _dx", "move_and_collide"),
        ],
        [
          "Below the block, clamp keeps Pip inside. 40 and 32 are half of its width and of its height.",
          editor("obj_pip", "Step"),
          code("4-s1", "obj_pip", "Step_0", "x = clamp", "y = clamp"),
        ],
        [
          "Save, run, and push against the hedge. Press up at the same time.",
          RUN,
          { see: "Pip stops, slides up, and goes around it." },
        ],
      ],
      "Place three hedges as a small maze. Can Pip still get through? It needs a gap of more than 64.",
      [
        [
          "Pip cannot move at all.",
          "It stands inside of a hedge. Place it somewhere else.",
        ],
        [
          "Pip still walks through the hedge.",
          "The old lines with x += and y += are still there. They do not ask for hedges.",
        ],
      ],
    ),
    quiz(
      "clamp(x, 40, 1240): Pip wants to go to x = 1300. Where does it end up?",
      "At 1240",
      ["At 1300", "At 40"],
      "clamp keeps a number between the smallest and the largest one.",
      4,
    ),
  ),
  task(
    [
      "A garden wider than the screen",
      "Make the room twice as wide, and let a camera follow Pip softly.",
      "With a camera, a level can be larger than the screen. Players do not see everything at once, and have something to discover.",
      "A garden that rolls by while Pip walks.",
    ],
    guide(
      "Viewports and Cameras",
      ["Inspector", "Viewports and Cameras", "Enable Viewports"],
      "The_Asset_Editors/Room_Properties/Room_Properties.htm",
      [
        [
          "Open Room1, and set Width to 2560. Place one more apple near 1600, 352. The button Centre Fit shows the whole room.",
          "Inspector ▸ Room Settings",
        ],
        [
          "Click Room1 in the Asset Browser. Open Viewports and Cameras in the Inspector, and switch on Enable Viewports.",
          "Inspector ▸ Viewports and Cameras",
        ],
        [
          "Open Viewport 0, and switch on Visible. Under Camera Properties and under Viewport Properties, set Width to 1280 and Height to 720.",
          "Inspector ▸ Viewport 0",
        ],
        [
          "Open obj_game, and add the event Step, End Step. It happens after all Step events, when Pip has already moved.",
          event("obj_game", "Step ▸ End Step"),
          whole("4-s2", "obj_game", "Step_2"),
        ],
        [
          "Look at the last line: lerp goes a tenth of the way in each step. It starts fast, and stops softly.",
          editor("obj_game", "End Step"),
        ],
        [
          "Save, run, and walk to the end of the garden.",
          RUN,
          { see: "The garden rolls by. The number stays at its place." },
        ],
      ],
      "Change 0.1 to 1, and then to 0.02. Which camera would you take for a quiet game?",
      [
        [
          "The whole garden is squeezed into the window.",
          "Visible is off in Viewport 0, or Enable Viewports.",
        ],
        [
          "The camera shows black at the edge.",
          "clamp is missing, or the 1280 in it does not fit the width of the camera.",
        ],
      ],
    ),
    quiz(
      "Why does the camera move in End Step, and not in Step?",
      "Pip has already moved then",
      ["End Step happens only once", "Step cannot move a camera"],
      "Otherwise the camera might follow the place where Pip was one step ago, and tremble.",
      4,
    ),
  ),
  task(
    [
      "A mower that patrols",
      "Let a mower drive to and fro with one line.",
      "Something that moves by itself makes a level exciting. A way that repeats can be watched and understood.",
      "A mower that swings through the garden.",
    ],
    guide(
      "sin",
      ["obj_mower", "Add Event", "Step"],
      GML + "Maths_And_Numbers/Angles_And_Distance/sin.htm",
      [
        [
          "Make an object with the name obj_mower and the picture spr_mower.",
          OBJECT,
        ],
        [
          "Add the event Step. sin swings between -1 and 1. Times 200, the mower goes 200 to both sides of its start.",
          event("obj_mower", "Step ▸ Step"),
          code("5-s1", "obj_mower", "Step_0", "var _before", "x = xstart"),
        ],
        [
          "Add the last line. Is x larger than before? Then it drives to the right.",
          editor("obj_mower", "Step"),
          code("5-s1", "obj_mower", "Step_0", "image_xscale"),
        ],
        ["Place it in the room near 1216, 544, behind the hedge.", LAYER],
        [
          "Save, run, and go there.",
          RUN,
          { see: "The mower drives to and fro, and turns around." },
        ],
      ],
      "Change 900 to 300, and then 200 to 400. Which number is the speed, and which one the way?",
      [
        [
          "The mower is at the left edge of the room.",
          "xstart is missing. Without it, the way begins at 0.",
        ],
        [
          "The mower drives backwards.",
          "1 and -1 in the last line are the wrong way around.",
        ],
      ],
      "xstart is the place where an object was put into the room. GameMaker remembers it for you.",
    ),
    quiz(
      "x = xstart + 50 * sin(current_time / 900). How far from its start does it get at most?",
      "50",
      ["900", "100"],
      "sin is never larger than 1, and 50 times 1 is 50.",
      2,
    ),
  ),
  task(
    [
      "Ouch, and a break",
      "Send Pip back when the mower touches it, and protect it for a moment.",
      "A danger needs a result. But whoever was hit needs a moment to understand it, or is hit again at once.",
      "Pip goes back to the start, and blinks.",
    ],
    guide(
      "safe",
      ["Object editor", "Add Event", "Collision", "obj_mower"],
      "The_Asset_Editors/Object_Properties/Object_Events.htm",
      [
        [
          "Open the Create event of obj_pip, and add a second line.",
          editor("obj_pip", "Create"),
          whole("5-s2", "obj_pip", "Create_0"),
        ],
        [
          "Add the event Collision with obj_mower. exit ends the event while Pip is safe. 90 steps are one second and a half.",
          event("obj_pip", "Collision ▸ obj_mower"),
          whole("5-s2", "obj_pip", "Collision_obj_mower"),
        ],
        [
          "Add these lines at the end of Step. They count down, and switch Pip on and off every 6 steps.",
          editor("obj_pip", "Step"),
          code("5-s2", "obj_pip", "Step_0", "// Pip blinks", "visible"),
        ],
        [
          "Save, run, and walk into the mower.",
          RUN,
          { see: "Pip is back at its start, and blinks." },
        ],
      ],
      "Change 90 to 30, and then to 300. When is it unfair, and when is it too easy?",
      [
        [
          "Pip stays invisible.",
          "safe is not counted down. Look whether the line with safe -= 1 is in Step.",
        ],
        [
          "GameMaker says that safe is not set.",
          "The line safe = 0; is missing in Create.",
        ],
      ],
    ),
    quiz(
      "The game runs with 60 steps in a second. How long is Pip safe with safe = 120?",
      "2 seconds",
      ["Half a second", "120 seconds"],
      "120 steps divided by 60 steps in a second.",
      3,
    ),
  ),
  task(
    [
      "Legs that rest",
      "Show the first picture of a sprite while Pip stands still.",
      "A figure that walks on the spot looks wrong at once. One line makes the difference.",
      "Pip moves its legs only while it walks.",
    ],
    guide(
      "image_index",
      ["Object editor", "Events", "Step"],
      GML +
        "Asset_Management/Sprites/Sprite_Instance_Variables/image_index.htm",
      [
        [
          "Open spr_pip. It holds four pictures, and GameMaker shows one after the other.",
          asset("spr_pip"),
        ],
        [
          "Open the Step event of obj_pip, and add else below the block. image_index chooses the picture, and 0 is the first one.",
          editor("obj_pip", "Step"),
          code("6-s1", "obj_pip", "Step_0", "else"),
        ],
        [
          "Save and run. Walk, and stop.",
          RUN,
          { see: "The legs stand still as soon as you let go." },
        ],
      ],
      "Write image_speed = 2; into Create. The legs are twice as fast. Does this fit move_speed = 4?",
      [
        [
          "GameMaker shows an error at else.",
          "else has to stand right after the } of its if, with nothing in between.",
        ],
        [
          "The legs never move.",
          "image_index = 0 is outside of else, so it happens in every step.",
        ],
      ],
    ),
    quiz(
      "A sprite has 4 pictures. Which numbers can image_index show?",
      "0 to 3",
      ["1 to 4", "0 to 4"],
      "Computers begin to count at 0, so the fourth picture has the number 3.",
      2,
    ),
  ),
  task(
    [
      "A star and a crunch",
      "Let a star flash and a sound play when Pip eats.",
      "An answer to the eye and to the ear turns a number into a small joy. Players call this juice.",
      "Each apple ends with a star and a crunch.",
    ],
    guide(
      "effect_create_depth",
      ["Object editor", "Events", "obj_apple"],
      GML + "Drawing/Particles/effect_create_depth.htm",
      [
        [
          "Open the event obj_apple of obj_pip.",
          editor("obj_pip", "obj_apple"),
        ],
        [
          "Remember the place of the apple, and add an effect there. ef_star is a small star, 1 is its size, and -9000 puts it in front of everything.",
          editor("obj_pip", "obj_apple"),
          code(
            "6-s2",
            "obj_pip",
            "Collision_obj_apple",
            "var _x",
            "effect_create",
          ),
        ],
        [
          "Add the sound. 1 is how important it is, and false plays it only once.",
          editor("obj_pip", "obj_apple"),
          code("6-s2", "obj_pip", "Collision_obj_apple", "audio_play"),
        ],
        [
          "Save, run, and eat. Switch on your speakers.",
          RUN,
          { see: "A yellow star where the apple was. You hear a crunch." },
        ],
      ],
      "Try ef_ring, ef_firework and ef_smoke. Which one fits an apple, and which one the mower?",
      [
        [
          "I hear nothing.",
          "Open snd_crunch with a double click, and press Play. If you hear it there, look at the line in the event.",
        ],
        [
          "The star is at the wrong place.",
          "other.x and other.y are the place of the apple. Without other, it is the place of Pip.",
        ],
      ],
      "The videos of this course have no sound of their own, so you only hear the crunch in your game.",
    ),
    quiz(
      "What would audio_play_sound(snd_crunch, 1, true) do?",
      "Repeat the crunch without an end",
      ["Play it more loudly", "Play it only once"],
      "The last value says whether a sound begins again when it is over.",
      2,
    ),
  ),
  task(
    [
      "In front of or behind a tree",
      "Let a tree stop Pip, and let Pip walk in front of it and behind it.",
      "A flat picture gets depth when the right thing covers the other one. Many 2D games seen from above use this trick.",
      "Pip disappears behind the tree, and comes out again in front of it.",
    ],
    guide(
      "Parent",
      ["Object editor", "Parent"],
      "The_Asset_Editors/Object_Properties/Parent_Objects.htm",
      [
        [
          "Make an object with the name obj_tree and the picture spr_tree.",
          OBJECT,
        ],
        [
          "Press Parent, and choose obj_hedge. A child counts as its parent, so the tree stops Pip like a hedge.",
          "Object editor ▸ Parent",
        ],
        [
          "Add the event Create. Whoever stands lower on the screen is nearer. A small depth is drawn in front.",
          event("obj_tree", "Create"),
          whole("7-s1", "obj_tree", "Create_0"),
        ],
        [
          "Pip moves, so its depth changes all the time. Add the same line at the end of its Step event.",
          editor("obj_pip", "Step"),
          code("7-s1", "obj_pip", "Step_0", "depth"),
        ],
        ["Place the tree in the room near 1440, 160.", LAYER],
        [
          "Save, run, and walk around the tree.",
          RUN,
          { see: "Only the trunk stops Pip. The leaves cover it." },
        ],
      ],
      "Place two more trees close to each other. Does Pip find a way between them?",
      [
        [
          "Pip is always in front of the tree.",
          "The line with depth is missing in one of the two objects.",
        ],
        [
          "The leaves stop Pip, too.",
          "The collision mask of spr_tree covers the whole picture. In this project it is only as large as the trunk.",
        ],
      ],
    ),
    quiz(
      "move_and_collide asks only for obj_hedge. Why does it stop at the tree as well?",
      "obj_hedge is the parent of obj_tree",
      ["The tree is larger than the hedge", "Every object stops Pip"],
      "A child counts as its parent, in collisions as well as in instance_number.",
      3,
    ),
  ),
  task(
    [
      "Night, and a lantern",
      "Cover the garden with a dark picture, and cut a hole of light into it.",
      "Light leads the eyes. And what is hidden in the dark makes a small garden larger.",
      "A dark garden with a circle of light around Pip.",
    ],
    guide(
      "surface_create",
      ["obj_game", "Events", "Draw GUI"],
      GML + "Drawing/Surfaces/Surfaces.htm",
      [
        [
          "Open the Create event of obj_game, and add night. -1 means that there is no picture yet.",
          editor("obj_game", "Create"),
          code("7-s2", "obj_game", "Create_0", "night"),
        ],
        [
          "Write these lines at the top of Draw GUI. A surface is a picture that your game paints itself. It gets black, and three quarters thick.",
          editor("obj_game", "Draw GUI"),
          code(
            "7-s2",
            "obj_game",
            "Draw_64",
            "if (!surface_exists",
            "draw_clear_alpha",
          ),
        ],
        [
          "Go on with the light. bm_subtract takes away from the dark. At the end, the whole picture is drawn over the garden, and the number stays above it.",
          editor("obj_game", "Draw GUI"),
          code(
            "7-s2",
            "obj_game",
            "Draw_64",
            "gpu_set_blendmode(bm_subtract)",
            "draw_surface",
          ),
        ],
        [
          "Save, run, and walk through the night.",
          RUN,
          { see: "Only the place around Pip is bright." },
        ],
      ],
      "Change 0.75 to 0.95. Would you still find all the apples? Which number is exciting, and not annoying?",
      [
        [
          "Everything is dark, without any light.",
          "gpu_set_blendmode(bm_subtract) has to stand before draw_sprite, and bm_normal after it.",
        ],
        [
          "The light does not stay with Pip.",
          "The screen does not know the camera. Take _view away from obj_pip.x.",
        ],
      ],
    ),
    quiz(
      "Why does the code ask for surface_exists in every step?",
      "A surface can vanish, for example when the window changes",
      ["Each step needs a new night", "Otherwise the night would be too dark"],
      "Surfaces live in the memory of the graphics card. Make them again when they are gone.",
      2,
    ),
  ),
  task(
    [
      "The way home",
      "Let the game end at Pip's house, when all apples are eaten, and begin again with Enter.",
      "A goal and a new start make a game out of a playground.",
      "Pip gets home, and a message appears.",
    ],
    guide(
      "room_restart",
      ["obj_game", "Add Event", "Step"],
      GML + "Asset_Management/Rooms/room_restart.htm",
      [
        [
          "Make an object with the name obj_home and the picture spr_home. Place it at the far end, near 2368, 352.",
          OBJECT,
        ],
        [
          "Open obj_pip, and add the event Collision with obj_home. == asks whether two numbers are the same.",
          event("obj_pip", "Collision ▸ obj_home"),
          whole("8-s1", "obj_pip", "Collision_obj_home"),
        ],
        [
          "Add won at the end of the Create event of obj_game.",
          editor("obj_game", "Create"),
          code("8-s1", "obj_game", "Create_0", "won"),
        ],
        [
          "Add the event Step to obj_game. && means that both have to be true.",
          event("obj_game", "Step ▸ Step"),
          whole("8-s1", "obj_game", "Step_0"),
        ],
        [
          "Add the message at the end of Draw GUI.",
          editor("obj_game", "Draw GUI"),
          code("8-s1", "obj_game", "Draw_64", "if (won)", "}"),
        ],
        [
          "Save, run, eat all three apples, and go home. Press Enter.",
          RUN,
          { see: "Home! Press Enter. Then everything begins again." },
        ],
      ],
      "Go home with only two apples. Nothing happens. How could the game tell the player what is missing?",
      [
        [
          "The message never appears.",
          "Is an apple left? The number at the top tells it. Is the code in the event obj_home of obj_pip?",
        ],
        [
          "The game has won as soon as it starts.",
          "One = sets a value, and two ask for it. In the if there have to be two.",
        ],
      ],
    ),
    quiz(
      "What is the difference between = and ==?",
      "= sets a value, and == compares two",
      ["There is none", "== sets two values at once"],
      "apples = 3 makes it 3. apples == 3 asks whether it is 3.",
      2,
    ),
  ),
  task(
    [
      "The best time",
      "Measure the time of a round, and keep the best one in a small file.",
      "A number to beat is a reason to play again. And it has to be there tomorrow.",
      "The time of this round and the best one at the top right.",
    ],
    guide(
      "ini_open",
      ["obj_game", "Events", "Create"],
      GML + "File_Handling/Ini_Files/ini_open.htm",
      [
        [
          "Add these lines at the end of the Create event of obj_game. ini_read_real reads a number. If there is none yet, it takes 0.",
          editor("obj_game", "Create"),
          code("8-s2", "obj_game", "Create_0", "time = 0", "ini_close"),
        ],
        [
          "Write this line at the top of the Step event. delta_time is the length of the last step, in millionths of a second.",
          editor("obj_game", "Step"),
          code("8-s2", "obj_game", "Step_0", "delta_time"),
        ],
        [
          "Add two lines at the end of Draw GUI.",
          editor("obj_game", "Draw GUI"),
          code("8-s2", "obj_game", "Draw_64", "best {best}", "860, 24"),
        ],
        [
          "Open the event obj_home of obj_pip, and write it new. It saves the time when it is better than the best one, or the first one.",
          editor("obj_pip", "obj_home"),
          whole("8-s2", "obj_pip", "Collision_obj_home"),
        ],
        [
          "Save, run, and play two rounds.",
          RUN,
          {
            see: "The best time stays, even when you close the game and open it again.",
          },
        ],
      ],
      "Ask a friend to beat your time. Then watch where they lose seconds.",
      [
        [
          "The best time is always 0.",
          "Both lines have to use the same names: garden and time, in best.ini.",
        ],
        [
          "The time goes on after the end.",
          "if (!won) is missing before time +=.",
        ],
      ],
      "GameMaker keeps best.ini in a folder that belongs to your game, and not in the project.",
    ),
    quiz(
      "Why does the code ask whether best is 0?",
      "0 means that there is no best time yet",
      ["0 seconds is the best time possible", "Files cannot hold a 0"],
      "Otherwise no time would ever be smaller than 0, and the first one would not be saved.",
      2,
    ),
  ),
];

export default lessonsOf("gamemaker-starter", tasks);
