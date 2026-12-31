// Tutorials: Mobile Game Development. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 31 December 2026 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order. What needs a real
// phone, or tools that were not installed for the videos, is said in the notes.
import * as c from "./mobile.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const file = (name) => "FileSystem dock ▸ " + name;
const inspector = (more) => "Inspector ▸ " + more;
const settings = (more) => "Project ▸ Project Settings ▸ " + more;
const game = (more) => "Game window ▸ " + more;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You can open a scene and run it, for example from Godot 4 Fundamentals",
];
/** The phones of phone.gd change the window, which does not work inside the editor. */
const alone =
  "In newer versions of Godot, the game runs inside the tab Game. Switch off Embed Game on Next Play in the menu there, so that the window can change its shape";
/** Lines of a finished file, from one text to another one, below the line `after`. */
const code = (task, name, first, last = first, after = "") => {
  const rows = c.projects[task].end[name].trimEnd().split("\n");
  const top = rows.findIndex((row) => row.includes(after));
  const a = rows.findIndex((row, n) => n >= top && row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last));
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${name}: ${first} … ${last}`);
  return { code: ["gdscript", rows.slice(a, b + 1).join("\n")] };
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
const task = ([title, goal, why, result, phones], guide, q) => ({
  ...{ task: title, goal, why, result, engines: ["godot"] },
  pre: phones ? [...pre, alone] : pre,
  godot: guide,
  q,
});

const tasks = [
  task(
    [
      "A game that stands upright",
      "Give your game the shape of a phone, and let it fill every screen.",
      "Most people hold a phone upright in one hand. A game that needs both hands and a turned phone is not played on the bus.",
      "A river that fills an upright window, and a phone that keeps it that way.",
    ],
    godot(
      "Portrait screen",
      ["Project", "Project Settings", "Display", "Window"],
      "tutorials/rendering/multiple_resolutions.html",
      [
        [
          "Press F6. The window is wide, and only a strip of the river can be seen.",
          RUN,
        ],
        [
          "Open the Project Settings, and choose Window under Display. Set Viewport Width to 540 and Viewport Height to 960.",
          settings("Display ▸ Window ▸ Size"),
        ],
        [
          "In Stretch, set Mode to canvas_items and Aspect to expand.",
          settings("Display ▸ Window ▸ Stretch"),
        ],
        [
          "In Handheld, set Orientation to Portrait.",
          settings("Display ▸ Window ▸ Handheld"),
        ],
        [
          "Close the settings, and press F6.",
          RUN,
          { see: "An upright window, filled by the river." },
        ],
      ],
      "Pull the window wide, and then very tall. The river grows with it, and no black bars appear.",
      [
        [
          "The window is higher than my screen.",
          "Switch on Advanced Settings, and set Window Width Override to 450 and Window Height Override to 800. This only makes the window smaller, and not the game.",
        ],
        [
          "There are black bars beside the game.",
          "Aspect is still on keep. Set it to expand.",
        ],
      ],
      "540 × 960 are the units of your game, and not the pixels of a phone. Godot makes them larger for each screen, and pictures from SVG files stay sharp if you import them large enough.",
    ),
    quiz(
      "A phone has 1080 × 2400 pixels. Do you have to change your 540 × 960?",
      "No, Godot stretches the game for each screen",
      ["Yes, for every phone", "Yes, but only for Android"],
      "With canvas_items and expand, one size in the project fits all of them.",
      1,
    ),
  ),
  task(
    [
      "The first tap",
      "Let the otter hop when a finger touches the screen anywhere.",
      "On glass, you cannot feel a button. The best button is one that nobody can miss: the whole screen.",
      "An otter that hops over logs with every tap, also with your mouse.",
    ],
    godot(
      "Screen touches",
      ["Script", "finger.gd", "_unhandled_input"],
      "tutorials/inputs/inputevent.html",
      [
        ["Press F6. The otter hits the log, whatever you do.", RUN],
        [
          "Open finger.gd. A touch comes as an event, once when the finger comes down and once when it leaves. Hop when it comes down.",
          script("finger.gd", "_unhandled_input"),
          code("1-s2", "finger.gd", "func _unhandled_input", "hop()"),
        ],
        [
          "In the Project Settings, search for touch, choose Pointing, and switch on Emulate Touch From Mouse. Now a click counts as a touch.",
          settings("Input Devices ▸ Pointing"),
        ],
        [
          "Press F6, and tap just before each log.",
          RUN,
          { see: "The otter flies over the logs." },
        ],
      ],
      "Close your eyes, and tap somewhere. It works everywhere. That is what a thumb on the bus needs.",
      [
        [
          "A click does nothing.",
          "Look whether Emulate Touch From Mouse is really on. Your script listens to touches, and not to the mouse.",
        ],
        [
          "The otter hops twice.",
          "Ask for event.pressed, too. Otherwise the leaving finger counts as well.",
        ],
      ],
      "_unhandled_input only gets touches that no button has used. So a tap on Pause will not make the otter hop later.",
    ),
    quiz(
      "Why does the otter hop when the finger comes down, and not when it leaves?",
      "The answer comes at once, without waiting for the finger",
      ["Only then does the phone know the place", "It saves battery"],
      "Every tenth of a second counts when a log comes near.",
      2,
    ),
  ),
  task(
    [
      "Left, right or tap",
      "Tell a swipe from a tap, and find its direction.",
      "With taps alone, a game has one move. A swipe gives you two more, without a single button that covers the river.",
      "An otter that changes its lane with a swipe, and still hops with a tap.",
    ],
    godot(
      "Swipes",
      ["Script", "finger.gd", "decide"],
      "classes/class_inputeventscreentouch.html",
      [
        [
          "Press F6. There are rocks in the river, and they are too high to hop over.",
          RUN,
        ],
        [
          "Open finger.gd. Keep the place where the finger comes down. When it leaves, give the way between both places to decide.",
          script("finger.gd", "_unhandled_input"),
          code("2-s1", "finger.gd", "const FAR", "decide("),
        ],
        [
          "If the way is longer than FAR, it is a swipe, and its sign is the direction: -1 is left and 1 is right. Everything else is a tap.",
          script("finger.gd", "decide"),
          code("2-s1", "finger.gd", "func decide", "hop()"),
        ],
        [
          "Press F6. Swipe around the rocks, and catch the fish.",
          RUN,
          { see: "Every swipe moves the otter by one lane." },
        ],
      ],
      "Set FAR to 5, and then to 200. With 5, a tap often becomes a swipe. With 200, your thumb has to travel across half the phone.",
      [
        [
          "The otter goes the wrong way.",
          "Take the old place away from the new one, and not the other way round.",
        ],
        [
          "A swipe also makes the otter hop.",
          "hop must be in the part after else.",
        ],
      ],
    ),
    quiz(
      "Why is there a FAR at all?",
      "A finger never stays completely still, also during a tap",
      ["Long swipes are forbidden", "The screen has only 50 places"],
      "Without a limit, nearly every tap would be a tiny swipe.",
      1,
    ),
  ),
  task(
    [
      "At once, not at the end",
      "Steer while the finger still moves, and follow only one finger.",
      "Many games feel slow although they are fast. They wait until the finger leaves. Players cannot say what is wrong, but they stop playing.",
      "An otter that follows during the swipe, and again without lifting the finger.",
    ],
    godot(
      "Drags and fingers",
      ["Script", "finger.gd", "InputEventScreenDrag"],
      "classes/class_inputeventscreendrag.html",
      [
        [
          "Press F6, and swipe very slowly. The otter only moves when you let go.",
          RUN,
        ],
        [
          "Every finger has a number, the index. Keep the number of the first one, and ignore all others.",
          script("finger.gd", "_unhandled_input"),
          code("2-s2", "finger.gd", "var finger", "swiped = false"),
        ],
        [
          "When this finger leaves without a swipe, it was a tap.",
          script("finger.gd", "_unhandled_input"),
          code("2-s2", "finger.gd", "		elif event.index == finger", "hop()"),
        ],
        [
          "A drag comes again and again while the finger moves. Steer as soon as it is far enough, and set start to the new place.",
          script("finger.gd", "_unhandled_input"),
          code(
            "2-s2",
            "finger.gd",
            "	elif event is InputEventScreenDrag",
            "swiped = true",
          ),
        ],
        [
          "Press F6. Move your finger left and right without lifting it.",
          RUN,
          { see: "The otter follows at once, as often as you like." },
        ],
      ],
      "Film your hand and the screen in slow motion with a phone. How long does the otter need after your finger moves?",
      [
        [
          "One long swipe crosses all three lanes.",
          "That is what start = event.position does. If you do not want it, do not steer again until the finger has left.",
        ],
        [
          "After a while, no touch works.",
          "A number was kept although the finger is gone. in [-1, event.index] lets the same number begin again.",
        ],
      ],
      "The hop waits until the finger leaves now, because only then is it clear that no swipe follows. A tap is short, so nobody notices.",
    ),
    quiz(
      "The hand that holds the phone touches the edge of the screen. What happens?",
      "Nothing, because the game follows only one finger",
      ["The otter hops", "The game stops"],
      "The other touch has another number.",
      3,
    ),
  ),
  task(
    [
      "Behind the camera",
      "Keep the display inside the safe area of every phone.",
      "Phones have round corners, a camera in the picture and a line for gestures at the bottom. What lies there cannot be read, or not be touched.",
      "A number of fish that stands below the camera, on every phone.",
      true,
    ],
    godot(
      "Safe area",
      ["Script", "hud.gd", "fit"],
      "classes/class_displayserver.html#class-displayserver-method-get-display-safe-area",
      [
        [
          "Press F6, and then 2 for a tall phone and 3 for a tablet.",
          game("2"),
          { see: "The camera covers the number of fish." },
        ],
        [
          "Look at safe_area in phone.gd. On a real phone it asks the DisplayServer, and turns the pixels of the phone into the units of the game. On your computer it plays a phone.",
          script("phone.gd", "safe_area"),
          code("3-s1", "phone.gd", "func safe_area", "return screen.grow"),
        ],
        [
          "Open hud.gd. It fits at the start, and whenever the screen changes.",
          script("hud.gd", "_ready"),
          code("3-s1", "hud.gd", "const EDGE", "	fit()"),
        ],
        [
          "Work out how much is covered on each side, and make it the margin, together with a small edge.",
          script("hud.gd", "fit"),
          code("3-s1", "hud.gd", "func fit", "add_theme_constant"),
        ],
        [
          "Press F6, and try all three phones.",
          game("2"),
          { see: "The number stands below the camera." },
        ],
      ],
      "Look at your own phone. Where are its camera, its round corners and its line for gestures? Add it to PHONES.",
      [
        [
          "The number does not move.",
          "The script belongs to Safe, and the number has to be inside Safe.",
        ],
        [
          "The river also ends below the camera.",
          "Only things that are read or touched belong into Safe. The picture goes right up to the edge.",
        ],
      ],
    ),
    quiz(
      "Which part of the game may lie behind the camera?",
      "The river and the meadow",
      ["The number of fish", "The button Pause"],
      "Nobody has to read or touch them, and the picture looks better without a bar.",
      1,
    ),
  ),
  task(
    [
      "Tall phones and tablets",
      "Find the right places on every screen, and keep the game fair.",
      "A place such as 270 fits exactly one phone. There are thousands of others, and every one of them is somebody who wants to play.",
      "Three lanes in the middle and an otter near the thumb, on every screen.",
      true,
    ],
    godot(
      "Every screen",
      ["Script", "world.gd", "fit"],
      "tutorials/rendering/multiple_resolutions.html",
      [
        [
          "Press F6, and then 3 and 2.",
          game("3"),
          {
            see: "On the tablet the river lies at the left, and on the tall phone the otter is too high.",
          },
        ],
        [
          "Open world.gd. In fit, ask for the size of the screen.",
          script("world.gd", "fit"),
          code("3-s2", "world.gd", "func fit", "var screen"),
        ],
        [
          "Put the river into the middle, and the otter 260 above the lower edge.",
          script("world.gd", "fit"),
          code("3-s2", "world.gd", "	position.x = screen", "$Otter.position.y"),
        ],
        [
          "Press F6, and drift down the river on all three phones.",
          game("1, 2, 3"),
          { see: "The river always looks right." },
        ],
      ],
      "Rocks come into sight a little earlier on a tall phone. Is that fair? Cover the upper part of the window with paper, and try it.",
      [
        [
          "Nothing changes when I press 2 or 3.",
          "The game runs inside the editor. Switch off Embed Game on Next Play in the tab Game.",
        ],
        [
          "On the tablet, there is a gray strip beside the meadow.",
          "The picture of the river is too narrow. Make it wider than the widest screen, here 720.",
        ],
      ],
    ),
    quiz(
      "Where do you measure the place of the otter from?",
      "From the lower edge, because the thumb is there",
      ["From the upper edge", "From the camera"],
      "The lower edge is where the hand is, on every phone.",
      2,
    ),
  ),
  task(
    [
      "Where the thumb lives",
      "Put buttons where a thumb can reach them, and make them large enough.",
      "In one hand, the thumb only reaches the lower part of a tall phone. A button at the top makes people change their grip, and that is when phones fall.",
      "A large button Play at the bottom, with room around it.",
      true,
    ],
    godot(
      "Thumb zone",
      ["Inspector", "Layout", "Container Sizing"],
      "tutorials/ui/gui_containers.html",
      [
        [
          "Press F6, then 2, and then T. Green is what a right thumb reaches.",
          game("T"),
          { see: "Play lies far outside." },
        ],
        [
          "Select Buttons. In Layout ▸ Container Sizing, set Vertical to Shrink End, and switch on Expand.",
          inspector("Layout ▸ Container Sizing"),
        ],
        [
          "In Theme Overrides ▸ Constants, set Separation to 24.",
          inspector("Theme Overrides ▸ Constants ▸ Separation"),
        ],
        [
          "Select Play, and set the y of its Custom Minimum Size to 96.",
          inspector("Layout ▸ Custom Minimum Size"),
        ],
        [
          "Press F6, 2 and T again.",
          game("T"),
          { see: "Play lies in the green part." },
        ],
      ],
      "Hold your phone in the left hand, too. Which buttons do both thumbs reach?",
      [
        [
          "The buttons stay at the top.",
          "Without Expand, Buttons only gets as much room as it needs, and there is no end to go to.",
        ],
        [
          "Vertical is not in the Inspector.",
          "Container Sizing only shows for a control inside a container. Select Buttons, and not Title.",
        ],
      ],
      "Android asks for at least 48 dp, about 9 millimeters. An upright phone is about 360 dp wide, and this game 540 units, so 48 dp are 72 units.",
    ),
    quiz(
      "Which button belongs far away from the thumb?",
      "One that deletes everything",
      ["Play", "Again"],
      "What is used rarely and does harm should not be hit by accident.",
      2,
    ),
  ),
  task(
    [
      "Larger than a thumb",
      "Answer every touch with a ring and a short vibration.",
      "The thumb covers exactly the place that players touch. Without an answer around it, they do not know whether the phone has noticed them, and press again.",
      "A ring that grows out from under the thumb, and a phone that shakes for a fish.",
    ],
    godot(
      "Rings and vibration",
      ["Script", "answer.gd", "ring"],
      "classes/class_input.html#class-input-method-vibrate-handheld",
      [
        [
          "Press F6, and look for a sign that your touch has arrived. There is none.",
          RUN,
        ],
        [
          "Open answer.gd. ring keeps the place, and a tween lets part run from 0 to 1. Each step asks for a new drawing.",
          script("answer.gd", "ring"),
          code("4-s2", "answer.gd", "var place", "	queue_redraw()"),
        ],
        [
          "_draw draws a ring that grows from 45 to 110 and fades away.",
          script("answer.gd", "_draw"),
          code("4-s2", "answer.gd", "func _draw", "draw_arc"),
        ],
        [
          "In finger.gd, call ring when the finger comes down.",
          script("finger.gd", "_unhandled_input"),
          code("4-s2", "finger.gd", "Answer"),
        ],
        [
          "In world.gd, let the phone buzz for 20 milliseconds for a fish, and for 200 when the otter bumps into something.",
          script("world.gd", "look"),
          code("4-s2", "world.gd", '			$"../Phone".buzz(20)'),
          code("4-s2", "world.gd", '			$"../Phone".buzz(200)'),
        ],
        [
          "Press F6, and play.",
          RUN,
          {
            see: "A ring for every touch. White waves at the edges show when a phone would vibrate.",
          },
        ],
      ],
      "Switch Vibration off in the menu. The game still tells you everything, because nothing depends on it alone.",
      [
        [
          "The ring stays on the screen.",
          "part has to end at 1.0, and _draw must draw nothing then.",
        ],
        [
          "My phone does not vibrate.",
          "On Android, the app needs the permission Vibrate. You will add it in the last lesson. Some phones also switch vibration off when the battery is low.",
        ],
      ],
      "Our videos were made on a computer, which cannot vibrate. So phone.gd draws waves there. On a phone, buzz calls Input.vibrate_handheld.",
    ),
    quiz(
      "Why is the vibration for a fish so much shorter than for a bump?",
      "The answer should be as large as what happened",
      ["Fish are lighter", "Phones can only vibrate once"],
      "If everything shakes strongly, nothing feels important any more.",
      1,
    ),
  ),
  task(
    [
      "One more round",
      "Make rounds short, show the result, and start again with one tap.",
      "People play on the phone while they wait for something. A round of a minute fits everywhere. And the moment after losing decides whether there is another one.",
      "A river that gets faster, a page with your fish, and a button Again.",
    ],
    godot(
      "Short rounds",
      ["Script", "main.gd", "finish"],
      "classes/class_scenetree.html",
      [
        [
          "Press F6, play, and hit a rock. You land in the menu, and nobody tells you how good you were.",
          RUN,
        ],
        [
          "In world.gd, let the speed grow with the way, but only up to 620.",
          script("world.gd", "speed"),
          code("5-s1", "world.gd", "func speed", "return minf"),
        ],
        [
          "In main.gd, add best, and connect ended with a new function finish. It keeps the best number, and opens the page End.",
          script("main.gd", "finish"),
          code("5-s1", "main.gd", "var best"),
          code("5-s1", "main.gd", "ended.connect(finish)"),
          code("5-s1", "main.gd", "func finish", 'show_page("End")'),
        ],
        [
          "Let Again do the same as Play.",
          script("main.gd", "press"),
          code("5-s1", "main.gd", '"Again"'),
        ],
        [
          "Press F6. Play, lose, and tap Again.",
          RUN,
          { see: "The next round starts less than a second later." },
        ],
      ],
      "Play ten rounds, and write down how long they are. If most of them take less than 20 seconds, let the speed grow more slowly.",
      [
        [
          "The best number is lower than the last one.",
          "Set best before you write the text.",
        ],
        [
          "The river gets so fast that nobody can play.",
          "minf takes the smaller number. Without it, there is no upper limit.",
        ],
      ],
      "Be fair with your players' time. Do not make them wait on purpose, and do not hide the way out.",
    ),
    quiz(
      "What does a player want most in the second after losing?",
      "To try again right away",
      ["To see the settings", "To read the names of the makers"],
      "Every page in between is a chance to put the phone away.",
      1,
    ),
  ),
  task(
    [
      "Learning without words",
      "Show each move at the moment when it is needed.",
      "On the phone, nobody reads rules. If the first ten seconds are not clear, the game is deleted. A hand that shows the move works in every language.",
      "A river that waits until a new player has swiped once and tapped once.",
    ],
    godot(
      "Teach by playing",
      ["Script", "world.gd", "ask_for"],
      "classes/class_tween.html",
      [
        [
          "Press F6 and Play, and do nothing, like somebody who does not know the game.",
          RUN,
          { see: "It is over after one second." },
        ],
        [
          "In world.gd, look for the first thing in the way. A rock needs a swipe, and a log a hop.",
          script("world.gd", "look"),
          code("5-s2", "world.gd", "		if not taught", "			ask_for("),
        ],
        [
          "ask_for lets the river wait, and tells others which move is needed. has_done lets it flow again. Call it at the end of steer and of hop.",
          script("world.gd", "ask_for"),
          code("5-s2", "world.gd", "func ask_for", "		taught = true"),
          code("5-s2", "world.gd", '	has_done("steer")'),
          code("5-s2", "world.gd", '	has_done("hop")'),
        ],
        [
          "In teach.gd, let the hand glide for a swipe, and get smaller for a tap, again and again.",
          script("teach.gd", "show_move"),
          code("5-s2", "teach.gd", "	var screen", "tween_interval"),
        ],
        [
          "Press F6. Follow the hand.",
          RUN,
          { see: "Two moves, and the game goes on without a break." },
        ],
      ],
      "Give the phone to somebody who has never seen the game. Say nothing, and count the seconds until the first fish.",
      [
        [
          "The river never flows again.",
          "waiting has to be exactly the word that steer and hop give to has_done.",
        ],
        [
          "The hand comes back in every round.",
          "taught becomes true after the hop. Until the next lesson, it is forgotten when you close the game.",
        ],
      ],
    ),
    quiz(
      "Why does the hand not show both moves at the start?",
      "People remember a move best when they need it",
      ["Two hands do not fit on the screen", "It would cost battery"],
      "One thing at a time, at the right moment. Then it is not a lesson, but part of the game.",
      2,
    ),
  ),
  task(
    [
      "A call comes in",
      "Pause when the player leaves the game, and count to three on the way back.",
      "Messages, calls, the next stop: a phone game is interrupted all the time. If that costs a round, players feel cheated.",
      "A game that waits, and gives the thumb time to come back.",
    ],
    godot(
      "Leave and return",
      ["Script", "main.gd", "_notification"],
      "tutorials/inputs/handling_quit_requests.html",
      [
        [
          "Press F6, and play. Press H to leave the game, and H again to come back.",
          game("H"),
          { see: "The otter swims on at once, and hits something." },
        ],
        [
          "In main.gd, pause the tree at the end of show_page whenever a page is open. World and Finger wait, and Main goes on.",
          script("main.gd", "show_page"),
          code("6-s1", "main.gd", "	get_tree().paused = page"),
        ],
        [
          "_notification gets news from the phone. When the game is hidden, open the pause. The back gesture of Android goes from the game to the pause, and from there to the title.",
          script("main.gd", "_notification"),
          code("6-s1", "main.gd", "func _notification", "_: show_page"),
        ],
        [
          "go_on counts from three. If the player leaves again meanwhile, it stops. Connect both buttons in press.",
          script("main.gd", "go_on"),
          code("6-s1", "main.gd", "func go_on", "	get_tree().paused = page"),
          code("6-s1", "main.gd", '		"Pause"', '"Resume"'),
        ],
        [
          "In _ready, tell Godot not to close the game with the back gesture.",
          script("main.gd", "_ready"),
          code("6-s1", "main.gd", "quit_on_go_back"),
        ],
        [
          "Press F6. Leave with H, come back, and choose Go on. Then press B.",
          game("H, B"),
          { see: "The round waits for you both times." },
        ],
      ],
      "Leave the game in the middle of the count. Nothing may start behind your back.",
      [
        [
          "The buttons of the pause do nothing.",
          "They are paused, too. Main must have the Process Mode Always, as in this project.",
        ],
        [
          "The number 3 stays on the screen.",
          "Empty the text after the loop, also when the loop was left with break.",
        ],
      ],
      "H and B play what a phone does. Android and iOS send APPLICATION_PAUSED when a game is hidden. When only a small window lies over it, they may send APPLICATION_FOCUS_OUT. Try both on a real phone.",
    ),
    quiz(
      "Why does the game count to three?",
      "Eyes and thumb need a moment to find their place",
      ["The phone needs three seconds to load", "To show advertising"],
      "Without it, the first rock is a matter of luck.",
      2,
    ),
  ),
  task(
    [
      "Closed, but not lost",
      "Save the round before the phone closes the game, and go on later.",
      "A phone with little memory closes games in the background without asking. For the player, it was only a short look at a message.",
      "A round that goes on in the same place, also after the game was closed.",
    ],
    godot(
      "Save and go on",
      ["Script", "keep.gd", "write"],
      "tutorials/io/saving_games.html",
      [
        [
          "Press F6, play, leave with H, and stop the game. Start it again.",
          RUN,
          { see: "Everything is gone." },
        ],
        [
          "Open keep.gd. write makes a new file first, and then puts it in the place of the old one. read gives an empty dictionary if there is nothing.",
          script("keep.gd", "write"),
          code("6-s2", "keep.gd", "const FILE", "return all if"),
        ],
        [
          "In main.gd, keep_all collects the best number, what the player has learned, and the round, if there is one.",
          script("main.gd", "keep_all"),
          code("6-s2", "main.gd", "func keep_all", "$Keep.write"),
        ],
        [
          "Call it at the end of finish, and when the phone hides the game.",
          script("main.gd", "_notification"),
          code("6-s2", "main.gd", "	keep_all()"),
        ],
        [
          "In _ready, read the file. If there is a round, restore it, and open the pause.",
          script("main.gd", "_ready"),
          code("6-s2", "main.gd", "	var old", '		show_page("Pause")'),
        ],
        [
          "Press F6, play, leave with H, stop, and start again.",
          RUN,
          { see: "The same place, the same fish, and a button Go on." },
        ],
      ],
      "Open Project ▸ Open User Data Folder, and look into otter.json. Four numbers are enough for a whole river, because the number of the river decides about all rocks.",
      [
        [
          "The file is empty.",
          "Close it before you rename it. Until then, the text may still be on its way.",
        ],
        [
          "The best number is only kept sometimes.",
          "Call keep_all in finish, too. A phone does not always say goodbye.",
        ],
      ],
    ),
    quiz(
      "When should a phone game save?",
      "Whenever something important happened, and when it is hidden",
      ["When the player presses Quit", "Once a day"],
      "Nobody quits a game on the phone. They just look at something else.",
      1,
    ),
  ),
  task(
    [
      "Easy on the battery",
      "Draw less where nothing moves, and let players choose 30 pictures a second.",
      "A game that empties the battery is closed on the way home, and stays closed. Most of the work goes into pictures that look exactly like the ones before.",
      "A menu that draws almost nothing, and a game with half the pictures if you like.",
    ],
    godot(
      "Fewer pictures",
      ["Script", "main.gd", "save_battery"],
      "classes/class_os.html#class-os-property-low-processor-usage-mode",
      [
        [
          "Press F6, and then F. Look at the number while the menu stands still.",
          game("F"),
        ],
        [
          "In show_page, switch on low_processor_usage_mode while a page is open. Then Godot only draws when something changes.",
          script("main.gd", "show_page"),
          code("7-s1", "main.gd", "	# A page that", "low_processor"),
        ],
        [
          "save_battery sets the largest number of pictures: 30 or 60.",
          script("main.gd", "save_battery"),
          code("7-s1", "main.gd", "func save_battery", "max_fps"),
        ],
        [
          "Set 60 in _ready, and connect the switch Save battery in press.",
          script("main.gd", "press"),
          code("7-s1", "main.gd", "	save_battery(false)"),
          code("7-s1", "main.gd", '		"Battery"'),
        ],
        [
          "Press F6 and F. Compare the menu, the game, and the game with Save battery.",
          game("F"),
          { see: "Almost 0, then about 60, and then about 30." },
        ],
      ],
      "Put a small animation on the title, such as a hopping fish. Look at the number again. What does this fish cost?",
      [
        [
          "The menu still draws 60 pictures.",
          "Something in it moves or is drawn again all the time. One queue_redraw in _process is enough.",
        ],
        [
          "The game is slower with 30 pictures.",
          "Multiply every speed with delta. Then only the pictures become fewer, and not the way.",
        ],
      ],
      "We counted pictures, and not the battery itself. On Android, the settings of the phone show how much each app has used.",
    ),
    quiz(
      "Where can you save the most without anybody noticing?",
      "On pages where nothing moves",
      ["During the fastest part of the game", "In the sounds"],
      "The same picture sixty times a second looks just like one picture.",
      1,
    ),
  ),
  task(
    [
      "When the phone gets warm",
      "Notice when the game becomes slow, and leave out what is only pretty.",
      "A phone has no fan. After some minutes it gets warm, and makes itself slower to cool down. A game that was fast at the start begins to stutter.",
      "Lights on the water that become fewer, and a river that stays smooth.",
    ],
    godot(
      "Lower the quality",
      ["Script", "quality.gd", "_process"],
      "tutorials/performance/general_optimization.html",
      [
        [
          "Press F6 and F, and play. W makes your computer as slow as a warm phone.",
          game("W"),
          { see: "The number falls, and the river stutters." },
        ],
        [
          "Open quality.gd. A picture may take 20 milliseconds, and there are three levels for the number of lights.",
          script("quality.gd"),
          code("7-s2", "quality.gd", "const SLOW", "var frames"),
        ],
        [
          "Count the time and the pictures for a second and a half, and take the average.",
          script("quality.gd", "_process"),
          code("7-s2", "quality.gd", "func _process", "	print("),
        ],
        [
          "If it is too slow, go down one level. Then begin to count again.",
          script("quality.gd", "_process"),
          code("7-s2", "quality.gd", "	if average", "	frames = 0"),
        ],
        [
          "Press F6, play, and press W. Read the Output afterwards.",
          game("W"),
          { see: "Fewer lights, and the river flows smoothly." },
        ],
      ],
      "Which parts of your own game are only pretty? Make a list, and sort it by what players would miss least.",
      [
        [
          "The lights go out although nothing is slow.",
          "SLOW must be higher than 16.7, because that is the normal time with 60 pictures.",
        ],
        [
          "It also reacts to Save battery.",
          "With 30 pictures, each one takes 33 milliseconds on purpose. That is why the script asks for max_fps.",
        ],
      ],
      "W only plays a warm phone: every light costs a fixed time. For true numbers, measure on a real phone, and after ten minutes, not after one.",
    ),
    quiz(
      "What must never be left out, however slow the phone is?",
      "The rocks and the logs",
      ["The lights on the water", "Shadows of clouds"],
      "The game has to stay the same for everybody. Only its decoration may change.",
      2,
    ),
  ),
  task(
    [
      "Nine screens in four seconds",
      "Let a program look at every page on every phone.",
      "You change one button, and it looks fine on your phone. On another one, it now lies under the line for gestures. Nobody checks all pages by hand each time.",
      "A list of problems, and then a list with none.",
      true,
    ],
    godot(
      "Check every phone",
      ["Script", "check.gd", "look_at_page"],
      "classes/class_rect2.html",
      [
        [
          "Press F6, and then K. All pages appear on all phones, but only you could find a mistake.",
          game("K"),
        ],
        [
          "Open check.gd. look_at_page takes every button, and asks two things: is it high enough, and does it lie inside the safe area? tell counts the problems and writes them down.",
          script("check.gd", "look_at_page"),
          code("8-s1", "check.gd", "func look_at_page", "	print("),
        ],
        [
          "Press F6 and K, and read the Output.",
          "Output",
          { see: "Twelve problems: the blue buttons are too low." },
        ],
        [
          "Double-click button.tres. In Content Margins, set Top and Bottom to 20, and save.",
          file("button.tres"),
        ],
        ["Press F6 and K again.", "Output", { see: "Problems: 0" }],
      ],
      "Add your own phone to PHONES, with its size and its camera. Does your game still have no problems?",
      [
        [
          "The list is empty, but a button is clearly wrong.",
          "It may be another kind of control. The check only looks at buttons on the three pages.",
        ],
        [
          "Every button is reported on the tall phone.",
          "The page needs a moment to find its places. Wait a little before you measure.",
        ],
      ],
      "A program finds what can be measured. Whether a page is nice to use, only people can tell you.",
    ),
    quiz(
      "What can this check not find?",
      "A word that nobody understands",
      ["A button that is too low", "A button behind the camera"],
      "It measures sizes and places. For everything else, watch somebody play.",
      3,
    ),
  ),
  task(
    [
      "From a project to an app",
      "Give the game a name, an icon and the settings for Android.",
      "An app is more than a game that runs. It has a name on the home screen, an address of its own, and it asks for permissions. People look at these closely.",
      "A project that is ready to become an app, and the list of what your computer still needs.",
      true,
    ],
    godot(
      "Export for Android",
      ["Project", "Export", "Android"],
      "tutorials/export/exporting_for_android.html",
      [
        [
          "In the Project Settings, choose Config under Application. Write Otter Run into Name, and res://app_icon.svg into Icon.",
          settings("Application ▸ Config"),
        ],
        [
          "Search for etc2, choose Textures, and switch on Import ETC2 ASTC. Phones need this form of pictures.",
          settings("Rendering ▸ Textures ▸ VRAM Compression"),
        ],
        ["Open Export, choose Add, and then Android.", "Project ▸ Export"],
        [
          "Write a Unique Name, such as org.example.otterrun, with a web address of your own turned around. In Permissions, switch on only Vibrate.",
          "Export ▸ Android ▸ Options",
        ],
        [
          "Read the red lines at the bottom. They tell you what your computer still needs. Close the window.",
          "Export",
          {
            see: "Without export templates and Android tools, there are several lines.",
          },
        ],
        ["Press F6, and play the finished game.", RUN],
      ],
      "Look at the permissions of the apps on your own phone. Which of them would you ask for, and which not?",
      [
        [
          "Android asks for the microphone or for contacts.",
          "A permission is switched on that your game does not need. Switch it off, because people do not trust such games.",
        ],
        [
          "I want to change the unique name later.",
          "For Android, that is another app. Saved games and reviews stay with the old one, so choose it before you publish.",
        ],
      ],
      "To go on, choose Manage Export Templates and download them (about 1 GB). Install Android Studio with its SDK and a Java JDK, and enter both paths in Editor Settings ▸ Export ▸ Android. The link above explains each step. Then connect a phone with USB debugging, and press the button Remote Deploy at the top right. We did not film this part, because these tools are not on the computer where the videos are made. For an iPhone, you need a Mac with Xcode. Android wants an icon of 192 × 192 and one of 432 × 432 pixels as PNG for a store.",
    ),
    quiz(
      "Your game needs no internet. Do you switch on the permission for it anyway, just in case?",
      "No, only what the game really uses",
      ["Yes, it never does any harm", "Yes, otherwise it does not start"],
      "Every permission is a question to the player: why does an otter need this?",
      1,
    ),
  ),
];
export default Object.fromEntries(
  Array.from({ length: 8 }, (_, n) => [
    `mobile-game-development-${n + 1}`,
    { ...tasks[2 * n], second: tasks[2 * n + 1] },
  ]),
);
