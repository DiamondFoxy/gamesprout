// Tutorials: Intro to Pixel Art. One small knight grows from a dark shape to the hero of
// a tiny game. Shorthand is documented in common.mjs, and `second` is the other task of a
// lesson. The page for painting belongs to each project (pixel-desk/), so no program for
// pictures is needed. Every step was done in Visual Studio Code and filmed.
import { codeOf, lessonsOf, quiz, taskOf } from "./code-lessons.mjs";
import { course, projects } from "./pixel-desk.mjs";

const pre = [
  "Visual Studio Code, on Windows, macOS or Linux",
  "A mouse or a pen. No other program for painting",
];
const web = "https://developer.mozilla.org/en-US/docs/Web/";
const task = taskOf(pre, web);
const { part } = codeOf(projects, { js: "javascript" });
const DRAW = "Explorer ▸ draw.html ▸ Open in Integrated Browser";
const at = (file) => `Explorer ▸ ${file}`;
const look = (file, text, see) => [
  text,
  `Explorer ▸ ${file} ▸ Open in Integrated Browser`,
  { see },
];
const copy = (file) => [
  `Press Copy the text. Open ${file}, select everything with Ctrl and A, paste, and save.`,
  `draw.html ▸ Copy the text`,
];
const PALETTE = "https://developer.mozilla.org/en-US/docs/Web/CSS/hex-color";
const CONTRAST =
  "https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Understanding_WCAG/Perceivable/Color_contrast";
const CANVAS = "API/Canvas_API/Tutorial/";

const tasks = [
  task(
    [
      "A shape in one color",
      "Paint a small knight as a dark shape, 16 pixels wide and 16 high.",
      "In a game, people see the shape before anything else. If the shape is clear, a few pixels are enough.",
      "A dark figure with a large cap and two feet, which can be recognized at once.",
    ],
    [
      "draw.html",
      ["Explorer", "draw.html", "Mirror"],
      CANVAS + "Drawing_shapes",
      [
        look(
          "draw.html",
          "Open the project. Click draw.html with the right mouse button, and choose Open in Integrated Browser.",
          "A sheet of 16 × 16 squares. Each square is one pixel.",
        ),
        [
          "Press Mirror. Now the other side is painted, too.",
          "draw.html ▸ Mirror",
        ],
        [
          "Paint from the top to the bottom: a wide cap, a smaller body, two hands and two feet. Hold the mouse button, and pull.",
          "draw.html ▸ Pencil",
          { see: "The three small pictures show it in its real size." },
        ],
        copy("knight.js"),
        look(
          "look.html",
          "Open look.html.",
          "The shape in four sizes, and one question for the next task.",
        ),
      ],
      "Close one eye, and look at the smallest picture. You still see a cap and feet.",
      [
        [
          "It looks like a box.",
          "Make the parts different: a cap that is wider than the body, and a gap between the feet.",
        ],
        ["A pixel is wrong.", "Press Undo, or take the Eraser."],
      ],
      "In knight.js, each letter is one pixel, and a point is empty. So you can also change a pixel with the keyboard.",
    ],
    quiz(
      "Why do you begin with only one color?",
      "Because the shape has to work without any help",
      [
        "Because more colors cost more memory",
        "Because games cannot show colors",
      ],
      "If nobody recognizes the shape, colors do not save it.",
      2,
    ),
  ),
  task(
    [
      "Who is it, and where does it look?",
      "Break the mirror, and give the shape one thing that nobody else has.",
      "Two equal sides look stiff, and say nothing about the direction. One small difference tells a story.",
      "A knight with a sword on the right side.",
    ],
    [
      "look.html",
      ["Explorer", "look.html", "One color, four sizes"],
      CANVAS + "Drawing_shapes",
      [
        look(
          "look.html",
          "Open look.html, and read the question.",
          "Both sides are the same. Which way does the knight look?",
        ),
        [
          "Open draw.html. Mirror must be off. Paint a sword on the right: a blade, and a short bar to the hand.",
          DRAW,
        ],
        [
          "Leave a gap of one pixel between the cap and the blade. Without it, both become one large spot.",
          "draw.html ▸ Pencil",
        ],
        copy("knight.js"),
        look(
          "look.html",
          "Load look.html again.",
          "The question is gone, and the sword can be seen in all sizes.",
        ),
      ],
      "Show the shape to somebody for one second. What do they say?",
      [
        [
          "The sword cannot be seen.",
          "It stands in front of the body. Things that matter belong outside of the shape.",
        ],
        [
          "The change is not there.",
          "Save knight.js, and load the page again.",
        ],
      ],
    ],
    quiz(
      "A figure holds a key in front of its body. How do you make it readable?",
      "Hold it away from the body, with empty pixels between",
      ["Paint it smaller", "Paint it in the color of the body"],
      "In a small picture, empty pixels are as important as painted ones.",
      1,
    ),
  ),
  task(
    [
      "A small palette",
      "Give the knight five more colors, and paint the parts of the body.",
      "With few colors, all pictures of a game fit together. And you decide faster.",
      "A knight with a cap, a face, armor and a golden grip.",
    ],
    [
      "colors.js",
      ["Explorer", "colors.js", "colors"],
      PALETTE,
      [
        [
          "Open colors.js, and write five new colors. Each one has a letter, and says what it is for.",
          at("colors.js"),
          part("2-s1", "colors.js", "const colors", "};"),
        ],
        look(
          "draw.html",
          "Save, and open draw.html. The new colors stand beside the sheet.",
          "Six colors.",
        ),
        [
          "Paint the cap, the face, the armor and the blade. Leave one pixel of the dark color all around: that is the outline.",
          "draw.html ▸ Pencil",
        ],
        copy("knight.js"),
        look(
          "look.html",
          "Open look.html.",
          "The knight has colors. But on two of the three places, it nearly disappears.",
        ),
      ],
      "Each color in the list is used, and you can say what for.",
      [
        [
          "Pink pixels appear.",
          "A letter in the picture is missing in colors.js.",
        ],
        [
          "The page stays white.",
          "A comma or a quotation mark is missing in colors.js.",
        ],
      ],
      "A color such as #f2c08d has three parts: red, green and blue, each from 00 to ff.",
    ],
    quiz(
      "Why does the palette have only six colors?",
      "The pictures fit together, and you choose faster",
      [
        "A picture with 16 pixels cannot have more",
        "More colors make the game slow",
      ],
      "It is a choice, and not a limit of the computer.",
      1,
    ),
  ),
  task(
    [
      "Colors for every place",
      "Change one color, so that the knight can be seen on a meadow, at night and on stone.",
      "What looks good on white can disappear in the game. It is the brightness that separates things, more than the color.",
      "A red cap that stands out everywhere.",
    ],
    [
      "look.html",
      ["Explorer", "look.html", "Meadow"],
      CONTRAST,
      [
        look(
          "look.html",
          "Open look.html, and look at the knight on the three places.",
          "On the meadow and on the stone, 60% of the knight is as bright as the ground.",
        ),
        [
          "Close your eyes nearly completely. What is left? This old trick shows you the brightness.",
          "look.html",
        ],
        [
          "Make the cap a darker red. Only this one line changes, and not a single pixel in the picture.",
          at("colors.js"),
          part("2-s2", "colors.js", "r:"),
        ],
        look(
          "look.html",
          "Save, and load the page again.",
          "Nothing found. Less than half of the knight is as bright as any of the places.",
        ),
      ],
      "Try a color of your own for the cap, and guess the result before you load the page.",
      [
        [
          "You only change green to orange.",
          "Two different colors can be equally bright. Make it darker or brighter.",
        ],
        [
          "It has to work on white and on black.",
          "Use a dark outline and bright parts inside. One of them always wins.",
        ],
      ],
    ],
    quiz(
      "A red and a green of the same brightness stand side by side. What happens?",
      "Many people see the border only badly",
      ["Red is always in front", "The contrast is very high"],
      "Some people cannot tell these two colors apart at all.",
      2,
    ),
  ),
  task(
    [
      "Light from one side",
      "Paint light and shadow, as if the sun stood at the top left.",
      "Light turns a flat paper figure into something round. It has to come from the same side in all pictures of the game.",
      "A cap that looks round, and armor with a dark side.",
    ],
    [
      "colors.js",
      ["Explorer", "colors.js", "cap in the shadow"],
      PALETTE,
      [
        [
          "Write four more colors: a brighter red for the light, and a darker tone for the cap, the skin and the armor.",
          at("colors.js"),
          part("3-s1", "colors.js", "p:", "A:"),
        ],
        [
          "Look at the shadows. They are not only darker, but also a little more violet. Pure gray would look dirty.",
          at("colors.js"),
        ],
        [
          "Open draw.html. Paint the light at the top left of the cap, and the shadows on the right and at the bottom.",
          DRAW,
        ],
        [
          "The cap throws a shadow, too. Make the first row of the face darker. Add a few dots wherever you like.",
          "draw.html ▸ Pencil",
        ],
        copy("knight.js"),
      ],
      "Turn the picture around in your head. The light still comes from the top left.",
      [
        [
          "There is shadow all around.",
          "Then it looks like a pillow. Choose one side for the light, and stay with it.",
        ],
        [
          "Light and shadow can hardly be seen.",
          "At this size, the steps between the colors have to be large.",
        ],
      ],
    ],
    quiz(
      "The sun stands at the top left. Where is the shadow of an apple?",
      "At the bottom right",
      ["All around its border", "At the top right only"],
      "The shadow is on the other side of the light.",
      1,
    ),
  ),
  task(
    [
      "Clean pixels",
      "Find single pixels that say nothing, and remove them.",
      "In a small picture, every pixel is loud. One wrong dot looks like a stain, and in an animation it flickers.",
      "Clear areas, and only the pixels that have a job.",
    ],
    [
      "look.html",
      ["Explorer", "look.html", "single pixels"],
      CANVAS + "Pixel_manipulation_with_canvas",
      [
        look(
          "look.html",
          "Open look.html, and read the places of the single pixels.",
          "Seven pixels have no neighbor of the same color.",
        ),
        [
          "Which ones have a job? Two are the eyes, and one is the end of the grip. They stay.",
          "look.html",
        ],
        [
          "Open draw.html, and paint over the other four with the color around them.",
          DRAW,
        ],
        [
          "Give the shadow on the face a straight border. Steps with different lengths look torn.",
          "draw.html ▸ Pencil",
        ],
        copy("knight.js"),
        look("look.html", "Load look.html again.", "Nothing found."),
      ],
      "Cover one pixel with your finger. If nothing is missing, it was not needed.",
      [
        [
          "Now it looks empty.",
          "That is often good. The eyes and the spots on the cap get more attention.",
        ],
        [
          "A slanted line looks torn.",
          "Give its steps an order, such as 1, 1, 2, 2 or 3, 2, 1.",
        ],
      ],
    ],
    quiz(
      "Which single pixel may stay?",
      "The eye",
      [
        "A dot from a slip of the mouse",
        "A dark dot in the middle of the armor",
      ],
      "It has a job: it shows where the figure looks.",
      2,
    ),
  ),
  task(
    [
      "It breathes",
      "Make a second frame in which the knight goes down by one pixel.",
      "A figure that stands completely still looks broken. One pixel up and down is enough to make it live.",
      "Two frames, of which the second one is a little lower.",
    ],
    [
      "Frames",
      ["draw.html", "Frames", "+"],
      "API/Canvas_API/Tutorial/Basic_animations",
      [
        look(
          "draw.html",
          "Open draw.html, and press + beside Frames. You get a copy with the number 1.",
          "Two buttons, 0 and 1.",
        ),
        [
          "Press ↓ one time. Everything moves down, and the feet get shorter, because they are cut at the ground.",
          "draw.html ▸ ↓",
          { see: "Frame 0 shines through behind it." },
        ],
        [
          "Click 0 and 1 in turn. Only the body moves. The feet stay on the ground.",
          "draw.html ▸ Frames",
        ],
        copy("knight.js"),
        look("look.html", "Open look.html.", "Both frames side by side."),
      ],
      "The bottom of the feet is at the same height in both frames.",
      [
        [
          "The whole figure jumps.",
          "The feet have to stay. Only what is above them moves.",
        ],
        [
          "The copy looks the same.",
          "It is a copy. Press ↓, and compare the numbers 0 and 1.",
        ],
      ],
    ],
    quiz(
      "What stays in its place when a figure breathes?",
      "The feet",
      ["The head", "Nothing"],
      "If the feet move, it slides or floats.",
      1,
    ),
  ),
  task(
    [
      "Time is a part of the picture",
      "Say how long each frame stays, and let the knight blink.",
      "The same pictures can look calm or nervous. The time decides, and you can change it without painting.",
      "A knight that breathes slowly and blinks now and then.",
    ],
    [
      "moves.js",
      ["Explorer", "moves.js", "idle"],
      "API/Window/requestAnimationFrame",
      [
        look(
          "play.html",
          "Open play.html. This is a small game with your picture. The gray boxes are not painted yet.",
          "The knight stands like a stone.",
        ),
        [
          "In draw.html, copy frame 1. Close the eyes in frame 2: paint over them with the skin and its shadow.",
          DRAW,
        ],
        copy("knight.js"),
        [
          "Open moves.js, and write the steps. The first number is the frame, and the second one is the time in milliseconds.",
          at("moves.js"),
          part("4-s2", "moves.js", "idle:"),
        ],
        look(
          "play.html",
          "Save, and load play.html again.",
          "It breathes about twice in two seconds, and blinks once.",
        ),
      ],
      "Change 500 to 100, and look at it. Then change it back.",
      [
        [
          "It trembles.",
          "The times are too short. Breathing needs about a second for up and down.",
        ],
        [
          "You do not see the blink.",
          "100 to 150 milliseconds are good. Below 50, most people miss it.",
        ],
      ],
    ],
    quiz(
      "A frame has the time 120. How long is it on the screen?",
      "A bit more than a tenth of a second",
      ["Two minutes", "120 seconds"],
      "1000 milliseconds are one second.",
      2,
    ),
  ),
  task(
    [
      "The first steps",
      "Paint two frames for walking, and use the standing one between them.",
      "A walk needs surprisingly few pictures. Up and down does half of the work.",
      "A knight that walks to the left and to the right.",
    ],
    [
      "moves.js",
      ["Explorer", "moves.js", "walk"],
      "API/Canvas_API/Tutorial/Basic_animations",
      [
        [
          "In draw.html, choose frame 0, and press +. Press ↑ one time, so that the body goes up.",
          DRAW,
        ],
        [
          "Paint the left foot down to the ground again. The right one stays in the air.",
          "draw.html ▸ Pencil",
        ],
        [
          "Do the same once more from frame 0, with the other foot. These are the frames 3 and 4.",
          "draw.html ▸ Frames",
        ],
        copy("knight.js"),
        [
          "Write the walk in moves.js. The standing frame comes between the steps.",
          at("moves.js"),
          part("5-s1", "moves.js", "walk:"),
        ],
        look(
          "play.html",
          "Save, open play.html, and walk with the arrow keys.",
          "It hops from one foot to the other.",
        ),
      ],
      "The feet do not slide over the ground much. If they do, change the times.",
      [
        [
          "It limps.",
          "One of the two frames is higher, or stays longer. Both need the same.",
        ],
        [
          "It looks as if it were flying.",
          "In every frame, one foot has to touch the lowest row.",
        ],
      ],
      "The game turns the picture around for the way to the left. So the sword changes the hand. Many old games did the same.",
    ],
    quiz(
      "Why does the body go up by one pixel in each step?",
      "It gives the walk weight and a beat",
      ["So that it does not touch the acorns", "Because the feet get longer"],
      "Without it, the figure seems to roll.",
      1,
    ),
  ),
  task(
    [
      "A strike with power",
      "Paint a moment before the strike, and the strike itself.",
      "A strike without a preparation comes from nowhere. The short moment before it makes it strong, and players can read it.",
      "Two frames, and a strike with the space key.",
    ],
    [
      "moves.js",
      ["Explorer", "moves.js", "strike"],
      "API/KeyboardEvent/key",
      [
        [
          "In draw.html, copy frame 0. Move it to the right by one pixel, and paint the sword behind the back.",
          DRAW,
        ],
        [
          "Copy frame 0 again. Move it to the left by two pixels, remove the old sword, and paint it straight forward.",
          "draw.html ▸ ←",
          { see: "The sword now reaches the edge of the sheet." },
        ],
        copy("knight.js"),
        [
          "Write the strike in moves.js: long enough to see the preparation, and then quickly forward.",
          at("moves.js"),
          part("5-s2", "moves.js", "strike:"),
        ],
        look(
          "play.html",
          "Save, open play.html, and press the space key.",
          "The knight leans back, and strikes.",
        ),
      ],
      "Take the preparation out of moves.js for a moment. Do you feel the difference?",
      [
        [
          "The strike feels slow.",
          "Make the preparation shorter. Between 80 and 200 milliseconds are common.",
        ],
        [
          "The figure jumps to the side.",
          "In the game, it stands in the middle of the sheet. Move it back by as many pixels as it went before.",
        ],
      ],
    ],
    quiz(
      "What does the frame before the strike do?",
      "It announces the strike, and makes it stronger",
      ["It makes the file smaller", "It hides the sword from the player"],
      "Animators call it anticipation.",
      2,
    ),
  ),
  task(
    [
      "A thing in eight pixels",
      "Paint an acorn that is only 8 pixels wide.",
      "Things to collect are small, and there are many of them. People have to know what they are without looking twice.",
      "An acorn with a cap, a stem and a spot of light.",
    ],
    [
      "acorn.js",
      ["draw.html", "Acorn"],
      CANVAS + "Drawing_shapes",
      [
        look(
          "draw.html",
          "Open draw.html, and press Acorn. The squares are larger, because there are only 8 × 8 of them.",
          "An empty sheet, and a new brown in the colors.",
        ),
        [
          "Paint the outline first: a stem, a wide cap, and a body that gets narrow at the bottom.",
          "draw.html ▸ Pencil",
        ],
        [
          "Take Fill, and pour brown into the cap and gold into the body. Set one bright pixel at the left.",
          "draw.html ▸ Fill",
        ],
        copy("acorn.js"),
        look(
          "play.html",
          "Open play.html, and collect some.",
          "Acorns lie on the way, and the number below goes up.",
        ),
      ],
      "Somebody who has not read this text says acorn, or at least nut.",
      [
        [
          "The color runs out of the shape.",
          "The outline has a hole. Press Undo, close it, and pour again.",
        ],
        [
          "It could also be an egg.",
          "Make the part that is typical larger: here, it is the cap.",
        ],
      ],
    ],
    quiz(
      "You have 8 × 8 pixels for a key. What do you do?",
      "Make the ring and the teeth larger than they really are",
      ["Paint it exactly as it is", "Write the word key"],
      "Small pictures exaggerate what is typical.",
      1,
    ),
  ),
  task(
    [
      "Friend or enemy",
      "Give the beetle colors of its own, and a second frame for its legs.",
      "In a fight, players have no time to think. The color has to say who is dangerous.",
      "A blue beetle that crawls, and that nobody mistakes for the knight.",
    ],
    [
      "beetle.js",
      ["draw.html", "Beetle", "Fill"],
      CANVAS + "Drawing_shapes",
      [
        look(
          "look.html",
          "Open look.html. The beetle has the red of the cap.",
          "The beetle has a color of the knight. Who is the enemy?",
        ),
        [
          "In draw.html, press Beetle and Fill. Pour the blue into both halves of the shell.",
          "draw.html ▸ Fill",
        ],
        [
          "Paint the shadow at the bottom right with the darker blue. The light comes from the top left, as with the knight.",
          "draw.html ▸ Pencil",
        ],
        [
          "Press +, and move all legs by one pixel to the left.",
          "draw.html ▸ Frames",
        ],
        copy("beetle.js"),
        look(
          "play.html",
          "Open play.html.",
          "The beetle crawls. A strike with the space key drives it away.",
        ),
      ],
      "Look at the game from two meters away. You still know at once who is who.",
      [
        [
          "Fill paints only one half.",
          "The line in the middle of the shell is a wall. Pour into the other half, too.",
        ],
        [
          "Some players cannot see the difference.",
          "Do not only change the color. The beetle is also low and wide, and the knight is high.",
        ],
      ],
    ],
    quiz(
      "What separates friend and enemy best?",
      "A different shape and a different color",
      ["Only a different color", "A name above the head"],
      "Some players do not see all colors, but they see the shape.",
      2,
    ),
  ),
  task(
    [
      "Ground without seams",
      "Repair a tile, so that you cannot see where it begins and ends.",
      "A whole world is made of one small picture, again and again. Every line at its border becomes a grid.",
      "Earth that looks like one large area.",
    ],
    [
      "Half",
      ["draw.html", "Ground", "Half"],
      "API/CanvasRenderingContext2D/createPattern",
      [
        look(
          "tiles.html",
          "Open tiles.html. It puts the tile side by side.",
          "A grid of dark lines, and the same spot everywhere.",
        ),
        [
          "In draw.html, press Ground and then Half. Everything moves by eight pixels, and the borders meet in the middle.",
          "draw.html ▸ Half",
          { see: "The dark lines are now a cross." },
        ],
        [
          "Paint over the cross with the earth. What is good in the middle now fits at the border, too.",
          "draw.html ▸ Pencil",
        ],
        [
          "Add some short dark strokes, at different distances.",
          "draw.html ▸ Pencil",
        ],
        copy("ground.js"),
        look(
          "tiles.html",
          "Load tiles.html again.",
          "The grid is gone. One note is left for the next task.",
        ),
      ],
      "You cannot show where a tile begins without counting.",
      [
        [
          "You see rows of the same spot.",
          "It is too special. Make it smaller, or paint three that are similar.",
        ],
        [
          "A stroke is cut at the border.",
          "It has to go on at the other side. Press Half again, and look.",
        ],
      ],
    ],
    quiz(
      "What does Half do?",
      "It brings the borders into the middle, where you can repair them",
      ["It makes the picture half as large", "It deletes one half"],
      "What leaves on one side comes back on the other one.",
      1,
    ),
  ),
  task(
    [
      "A quiet ground with grass",
      "Paint the edge with grass, and make the ground calmer.",
      "The ground is everywhere, but it is not important. The hero has to be the loudest thing in the picture.",
      "A meadow on earth, in front of which the knight stands out.",
    ],
    [
      "colors.js",
      ["Explorer", "colors.js", "dark earth"],
      CONTRAST,
      [
        look(
          "tiles.html",
          "Open tiles.html, and read the notes.",
          "The ground is loud, and the edge is still empty.",
        ),
        [
          "In colors.js, bring the dark earth closer to the earth.",
          at("colors.js"),
          part("7-s2", "colors.js", "E:"),
        ],
        [
          "In draw.html, press Edge. Pour the earth into the whole sheet. Then paint two rows of grass at the top.",
          DRAW,
        ],
        [
          "Let the grass hang down with different lengths, with the dark green at the tips.",
          "draw.html ▸ Pencil",
        ],
        copy("edge.js"),
        look(
          "tiles.html",
          "Load tiles.html again.",
          "Nothing found. The knight stands on a meadow.",
        ),
      ],
      "Close your eyes nearly completely. The knight is the first thing that you see.",
      [
        [
          "The grass looks like a comb.",
          "The tips have the same length and distance. Make them different.",
        ],
        [
          "Now everything looks flat.",
          "That is all right for the ground. Keep the strong contrast for the figures.",
        ],
      ],
    ],
    quiz(
      "Where does the strongest contrast belong?",
      "To the figures and things that matter",
      ["To the ground", "Everywhere the same"],
      "The eye goes to the strongest contrast first.",
      1,
    ),
  ),
  task(
    [
      "Sharp in the game",
      "Find out why pixels get blurred, and set three switches.",
      "Many good pictures look bad in the game, only because of the size at which they are shown.",
      "Pixels with sharp corners, all equally large.",
    ],
    [
      "view.js",
      ["Explorer", "view.js", "zoom"],
      "CSS/Reference/Properties/image-rendering",
      [
        look(
          "play.html",
          "Open play.html. What is wrong with the picture?",
          "Everything is soft, as if you had forgotten your glasses.",
        ),
        [
          "In view.js, turn off smooth. For photos it is good, but it mixes neighbors that should not be mixed.",
          at("view.js"),
          part("8-s1", "view.js", "smooth:"),
        ],
        [
          "With a zoom of 3.5, some pixels get three points and others four. Take a whole number.",
          at("view.js"),
          part("8-s1", "view.js", "zoom:"),
        ],
        [
          "Turn on whole, so that the figures only stand on whole pixels.",
          at("view.js"),
          part("8-s1", "view.js", "whole:"),
        ],
        look(
          "play.html",
          "Save, and load the page again.",
          "Every corner is sharp, also while the knight walks.",
        ),
      ],
      "Look at the outline of the cap. All its steps have the same size.",
      [
        [
          "It is still blurred.",
          "The zoom of the browser or of Windows can do that, too. Set the browser to 100%.",
        ],
        [
          "The movement looks jerky.",
          "Very slow things do that on whole pixels. Make them a bit faster.",
        ],
      ],
      "In Godot, the switch is called Texture Filter: Nearest. In Unity, it is Filter Mode: Point.",
    ],
    quiz(
      "A picture is 16 pixels large. Which size on the screen is sharp?",
      "64",
      ["56", "70"],
      "64 is four times 16. The others are no whole multiple.",
      2,
    ),
  ),
  task(
    [
      "One sheet for the engine",
      "Put all frames into one picture, and save it as PNG.",
      "Engines read one picture with many frames. They cut it by numbers, so the numbers must be right.",
      "A PNG file with seven frames of 16 × 16 pixels.",
    ],
    [
      "sheet.js",
      ["Explorer", "sheet.js", "size"],
      "API/HTMLCanvasElement/toDataURL",
      [
        look(
          "sheet.html",
          "Open sheet.html.",
          "The frames overlap, and three places are empty.",
        ),
        [
          "In sheet.js, write the size of a frame and the number of columns.",
          at("sheet.js"),
          part("8-s2", "sheet.js", "size:", "columns:"),
        ],
        look(
          "sheet.html",
          "Save, and load the page again.",
          "112 × 16 pixels, 7 frames, and nothing found.",
        ),
        [
          "Open sheet.html in your usual browser, and press Save as PNG. The size of the frames is in the name of the file.",
          "sheet.html ▸ Save as PNG",
        ],
        [
          "Play your game once more, with everything that you have painted.",
          "play.html",
        ],
      ],
      "The name of the file ends with 16x16, and the background is transparent.",
      [
        [
          "In the engine, the figure moves to the side while it walks.",
          "The size of the frames is wrong. It has to be exactly 16 × 16.",
        ],
        [
          "The picture is blurred in the engine.",
          "Look at the task before: turn off the filter.",
        ],
      ],
      "In Godot, a Sprite2D cuts the sheet with Hframes 7. In Unity, the Sprite Editor does it with Slice, Grid By Cell Size. You can also open the file in the Animation Lab of this app.",
    ],
    quiz(
      "A sheet is 128 pixels wide, and has frames of 16 × 16 in one row. How many are there?",
      "8",
      ["16", "7"],
      "128 divided by 16 is 8.",
      1,
    ),
  ),
];

export default lessonsOf(course, tasks);
