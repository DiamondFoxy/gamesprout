// Tutorials: UI/UX for Games. Shorthand is documented in common.mjs, and `second` is the other
// task of a lesson. Every step was done in Godot 4.8 on 31 December 2026 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import * as c from "./ui.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const file = (name) => "FileSystem dock ▸ " + name;
const inspector = (more) => "Inspector ▸ " + more;
const anchors = (name) => "2D toolbar ▸ Anchor presets ▸ " + name;
const game = (more) => "Game window ▸ " + more;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You can open a scene and run it, for example from Godot 4 Fundamentals",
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
    code: ["gdscript", rows.slice(a, b + 1).join("\n")],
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

const tasks = [
  task(
    [
      "Boxes before beauty",
      "Build a title screen from boxes, in the middle of the window.",
      "Professionals first make a gray version of a screen, called a wireframe. It shows whether everything is there and in the right order, before anybody spends time on colors.",
      "The name of the game and three buttons below each other, always in the middle.",
    ],
    godot(
      "Your first menu",
      ["Scene dock", "+", "VBoxContainer"],
      "tutorials/ui/gui_containers.html",
      [
        [
          "Select Main, add a VBoxContainer, and name it Title. It puts everything inside it below each other.",
          "Scene dock ▸ + ▸ VBoxContainer",
        ],
        [
          "Add a Label inside Title, name it Name, and write Berry Night into its Text.",
          inspector("Text"),
        ],
        [
          "Add three buttons inside Title: Play, Settings and Quit. Give each one its text.",
          "Scene dock ▸ + ▸ Button",
          { see: "The box puts each button below the last one." },
        ],
        [
          "Select Title, open the anchor presets above the 2D view, and choose Center.",
          anchors("Center"),
        ],
        [
          "Press F6, and make the window larger.",
          RUN,
          { see: "The menu stays in the middle." },
        ],
      ],
      "Drag Settings above Play in the Scene dock. The box changes the order at once, and you do not have to move anything by hand.",
      [
        [
          "A button lies beside the box, not inside it.",
          "It is a child of Main. Drag it onto Title in the Scene dock.",
        ],
        [
          "The buttons cannot be moved with the mouse.",
          "That is right. Inside a container, only the container decides about places.",
        ],
      ],
    ),
    quiz(
      "Why do you begin with a plain gray menu?",
      "Changes are still quick, and you see what is missing",
      ["Gray menus run faster", "Colors only work at the end"],
      "Nobody likes to throw away a beautiful screen. A gray one is changed in a minute.",
      1,
    ),
  ),
  task(
    [
      "A way back from everywhere",
      "Show one page at a time, and let Back always lead to the page before.",
      "Players open a page to try it. They only dare to do that when they know how to come back. A screen without a way out makes them close the game.",
      "A menu with a title, settings and credits that you can walk through.",
    ],
    godot(
      "Pages and the way back",
      ["Script", "main.gd", "show_page"],
      "classes/class_control.html",
      [
        [
          "Press F6. Title, Settings and Credits are all in Pages, and all of them show at once.",
          RUN,
        ],
        [
          "Open main.gd. way is the list of pages that the player has opened. In _ready, every button gets the same function and its own name.",
          script("main.gd", "_ready"),
          code("1-s2", "main.gd", "var way", '	open("Title")'),
        ],
        [
          "press decides by the name of the button what happens.",
          script("main.gd", "press"),
          code("1-s2", "main.gd", "func press", '"Quit"'),
        ],
        [
          "open adds a page to the way, back takes the last one away, and show_page shows only the page at the end.",
          script("main.gd", "open"),
          code("1-s2", "main.gd", "func open", "page.visible"),
        ],
        [
          "Press F6. Open Settings and Credits, and come back from both.",
          RUN,
          { see: "Only one page at a time, and Back always works." },
        ],
      ],
      "Copy the page Credits, name the copy Thanks, and put a button Thanks on the page Credits. Add its name to the line in press. Back finds the right way without new code.",
      [
        [
          "A button does nothing.",
          "Its name in the Scene dock has to be the same as in press, also in capital letters. The text on the button does not matter.",
        ],
        [
          "The game stops with an error in show_page.",
          "way is empty. A page without a button Back needs none, so do not add one to Title.",
        ],
      ],
    ),
    quiz(
      "Settings can later be opened from the title and from the pause. Where does Back lead?",
      "To the page that was open before",
      ["Always to the title", "Always to the pause"],
      "The list remembers the way, so one button fits for both.",
      3,
    ),
  ),
  task(
    [
      "Corners that hold",
      "Hang the parts of the display on corners, so that they fit every window.",
      "A phone is wide, an old screen is nearly square, and many players use a window. If you place things by numbers, they only fit your own screen.",
      "A counter at the top right and a button at the bottom right, in every shape of the window.",
    ],
    godot(
      "Anchors",
      ["2D toolbar", "Anchor presets"],
      "tutorials/ui/size_and_anchors.html",
      [
        [
          "Press F6, and drag the window wide and then narrow.",
          RUN,
          { see: "The counter stands in the middle, or part of it is gone." },
        ],
        ["Select Berries, and choose Top Right.", anchors("Top Right")],
        [
          "Select Pause, and choose Bottom Right. The hearts are at the top left, where every place is counted from, so they are fine.",
          anchors("Bottom Right"),
        ],
        [
          "Press F6, and change the shape of the window again.",
          RUN,
          { see: "Everything stays in its corner." },
        ],
      ],
      "Give Berries the preset Center Top. Which place is better for a number that you look at often?",
      [
        [
          "There is no button for the presets.",
          "It only shows while a Control is selected that is not inside a container.",
        ],
        [
          "The picture is stretched, or has black bars.",
          "Look at Project Settings ▸ Display ▸ Window ▸ Stretch. In this project, the mode is canvas_items and the aspect is expand.",
        ],
      ],
      "Important things belong into the corners, and rare ones to the edges. The middle belongs to the game.",
    ),
    quiz(
      "What does the preset Top Right change?",
      "The corner of the window from which the place is counted",
      ["The size of the text", "The order of drawing"],
      "When this corner moves, everything that hangs on it moves with it.",
      1,
    ),
  ),
  task(
    [
      "Boxes that make room",
      "Keep a distance from the edge, and let a sign grow with its text.",
      "German words are long, and Arabic is written from right to left. If a box fits only your English text, every translation breaks the screen.",
      "A display with a margin, and a sign for one word or for three lines.",
    ],
    godot(
      "Margins and wrapping",
      ["Inspector", "MarginContainer", "Theme Overrides"],
      "tutorials/ui/gui_containers.html",
      [
        [
          "Press F6, and wait for the long text.",
          RUN,
          { see: "The sign leaves the screen, and the hearts touch the edge." },
        ],
        [
          "Select Edge. In Theme Overrides, open Constants, and set all four margins to 24.",
          inspector("Theme Overrides ▸ Constants"),
        ],
        [
          "Select Sign, and choose Center Bottom. Now it grows upward and to both sides.",
          anchors("Center Bottom"),
        ],
        [
          "Select Words. Set Autowrap Mode to Word (Smart), and the x of the Custom Minimum Size to 480.",
          inspector("Autowrap Mode"),
        ],
        [
          "Press F6, and watch all three texts.",
          RUN,
          { see: "The sign is as high as its text needs." },
        ],
      ],
      "Add a text of your own to the list in words.gd. Try a very long one.",
      [
        [
          "The text is only one letter wide.",
          "A text that wraps has no width of its own. Give it a Custom Minimum Size.",
        ],
        [
          "The sign grows out of the screen at the bottom.",
          "Choose Center Bottom again. The preset also sets the direction in which the box grows.",
        ],
      ],
      "Text in other languages often needs a third more room. Leave it from the beginning.",
    ),
    quiz(
      "A button is exactly as wide as the word Play. What happens in other languages?",
      "The word does not fit, unless the box may grow",
      ["Nothing, every word is as long", "Godot translates it shorter"],
      "Let containers find the size, and never write it down for one word.",
      1,
    ),
  ),
  task(
    [
      "One look for all",
      "Give every button and panel the same look with a theme.",
      "When all screens look alike, players learn a button once and know it everywhere. And you change your mind in one place, not in fifty.",
      "Round buttons in the color of the night, on every page.",
    ],
    godot(
      "Themes",
      ["Inspector", "Theme", "theme.tres"],
      "tutorials/ui/gui_skinning.html",
      [
        ["Press F6, and look at the gray default buttons.", RUN],
        [
          "Select Main, open Theme, and drag theme.tres into it. Everything below Main uses it.",
          inspector("Theme ▸ Theme"),
        ],
        [
          "Double-click button.tres, the box behind every button. Set the BG Color to 4a3f8f.",
          file("button.tres"),
        ],
        [
          "Open Corner Radius, set all four corners to 14, and save with Ctrl+S.",
          inspector("Corner Radius"),
          { see: "All buttons in the scene change together." },
        ],
        ["Press F6, and look at every page.", RUN],
      ],
      "Choose a color for a game by day. You need one file, and no page has to be opened.",
      [
        [
          "Only one button has the new look.",
          "The theme is on this button. Drag it to Main, because it counts for everything below.",
        ],
        [
          "One button does not change with the others.",
          "It has a Theme Override of its own. That always wins over the theme.",
        ],
      ],
    ),
    quiz(
      "Which node gets the theme, if it should count for the whole menu?",
      "The one above all others",
      ["Every button", "The first button"],
      "A theme goes down to all children.",
      1,
    ),
  ),
  task(
    [
      "What the eye sees first",
      "Show with size and color which button matters most.",
      "Players do not read a menu. They look at it for a moment, and press what stands out. Visual hierarchy decides what that is.",
      "A large title, a bright button Play, and quiet buttons for everything rare.",
    ],
    godot(
      "Type variations",
      ["Inspector", "Theme", "Type Variation"],
      "tutorials/ui/gui_theme_type_variations.html",
      [
        [
          "Press F6, and look away after one second. What do you remember?",
          RUN,
        ],
        [
          "Select Heading in Title. In Theme, choose the Type Variation BigTitle.",
          inspector("Theme ▸ Type Variation"),
        ],
        [
          "Give Play the variation MainButton.",
          inspector("Theme ▸ Type Variation"),
        ],
        [
          "Give Quit the variation QuietButton. Do the same with Heading and Back on the pages Settings and Credits.",
          inspector("Theme ▸ Type Variation"),
        ],
        [
          "Press F6.",
          RUN,
          { see: "Your eye goes to the name, and then to Play." },
        ],
      ],
      "Squint until everything is blurred. You should still find Play.",
      [
        [
          "The list shows no BigTitle.",
          "The variations come from the theme. Look whether Main has theme.tres.",
        ],
        [
          "Two buttons are bright, and none stands out.",
          "Only one button of a page may be the main one.",
        ],
      ],
    ),
    quiz(
      "A page asks whether to delete a saved game. Which button should be the bright one?",
      "Keep it",
      ["Delete it", "Both"],
      "People press the bright one without reading, so it has to be the answer that does no harm.",
      2,
    ),
  ),
  task(
    [
      "A display that listens",
      "Show hearts and berries with signals from the world.",
      "A HUD shows what players need to know while they play. If it only listens, you can change it, hide it or replace it, and the game never notices.",
      "Hearts that become empty, and a number that counts berries.",
    ],
    godot(
      "Signals for the HUD",
      ["Script", "hud.gd", "show_health"],
      "getting_started/step_by_step/signals.html",
      [
        [
          "Press F6, and walk with the arrow keys. The game works, but the display never changes.",
          RUN,
        ],
        [
          "Look at world.gd. It sends three signals, and does not know who listens.",
          script("world.gd"),
          code("4-s1", "world.gd", "signal health_changed", "signal ended"),
        ],
        [
          "Open hud.gd. show_health goes through the three hearts, and gives each one a full or an empty picture.",
          script("hud.gd", "show_health"),
          code("4-s1", "hud.gd", "const FULL", "hearts[i].texture"),
        ],
        [
          "show_berries writes the number.",
          script("hud.gd", "show_berries"),
          code("4-s1", "hud.gd", "func show_berries", "text = str"),
        ],
        [
          "In main.gd, connect the signals with these functions. Then press F6.",
          script("main.gd", "_ready"),
          code("4-s1", "main.gd", "health_changed", "berries_changed"),
          { see: "Berries count, and the owl takes a heart." },
        ],
      ],
      "Hide Hud with the eye in the Scene dock, and play. The game works without it. This is how you know that it only listens.",
      [
        [
          "The number stays at 0.",
          "Look at main.gd. The connections have to come before start, because start sends the first values.",
        ],
        [
          "The game stops, and says that a node was not found.",
          "Row, Hearts and Count have to be written as in the Scene dock.",
        ],
      ],
    ),
    quiz(
      "Why does the display not ask the world for the health in every frame?",
      "A signal comes just when something changes, and nobody needs to know the other",
      ["Asking is forbidden in Godot", "Then the hearts would be too small"],
      "The world says it once, and any number of parts can listen.",
      1,
    ),
  ),
  task(
    [
      "An answer to everything",
      "Let hearts and berries hop, and let the screen flash when it hurts.",
      "In a game, the eyes are on the hero. A number that only changes is missed. Feedback tells players that something happened, and whether it was good or bad.",
      "A small hop for a berry, and a red flash for a lost heart.",
    ],
    godot(
      "Feedback with tweens",
      ["Script", "hud.gd", "hop"],
      "classes/class_tween.html",
      [
        ["Press F6. Watch the hedgehog, and try to notice the counter.", RUN],
        [
          "Open hud.gd, and keep the last health.",
          script("hud.gd"),
          code("4-s2", "hud.gd", "var last"),
        ],
        [
          "Add hop, and call it for every new berry. from sets the size at the beginning, and the tween brings it back to 1.",
          script("hud.gd", "hop"),
          code("4-s2", "hud.gd", "	if berries > 0", "grow.from"),
        ],
        [
          "If the health is lower than before, let the lost heart hop, and let Flash fade from red to nothing.",
          script("hud.gd", "show_health"),
          code("4-s2", "hud.gd", "	if health < last", "	last = health"),
        ],
        [
          "Press F6, eat berries, and wait for the owl.",
          RUN,
          { see: "You notice both without looking at the corner." },
        ],
      ],
      "Change 1.8 to 1.1 and then to 4. Find the size that you notice, but that does not disturb you.",
      [
        [
          "The heart grows out of its corner, and not from its middle.",
          "pivot_offset has to be set before the tween starts.",
        ],
        [
          "The screen stays red.",
          "The tween has to go to 0.0, and only from has the higher number.",
        ],
      ],
      "Large flashes can be dangerous for some people. Keep them soft and rare, never more than three in a second.",
    ),
    quiz(
      "You add the same large red flash for every berry. What happens?",
      "Players can no longer tell good from bad",
      ["The game feels better", "Nothing, more is always better"],
      "The answer should fit to what happened: small for small things.",
      3,
    ),
  ),
  task(
    [
      "Time out",
      "Pause the game with a button and with Escape, and leave the menu working.",
      "Life goes on around every player: the phone, the door, a tired hand. A game that cannot be paused punishes people for it.",
      "An owl that stops in the air while you look at the settings.",
    ],
    godot(
      "Pause the tree",
      ["Inspector", "Process", "Mode"],
      "tutorials/scripting/pausing_games.html",
      [
        ["Press F6, play, and try to pause.", RUN],
        [
          "Select Main, and set Process ▸ Mode to Always. Then select World, and set it to Pausable.",
          inspector("Process ▸ Mode"),
        ],
        [
          "In main.gd, let the button Pause open its page. At the end of show_page, pause the tree whenever a page is open.",
          script("main.gd", "show_page"),
          code("5-s1", "main.gd", "get_tree().paused"),
        ],
        [
          "ui_cancel is Escape. In the game it opens the pause, on the title it does nothing, and everywhere else it goes back.",
          script("main.gd", "_unhandled_input"),
          code("5-s1", "main.gd", "func _unhandled_input", "			back()"),
        ],
        [
          "Press F6. Pause while the owl flies, open the settings, and go back twice.",
          RUN,
          { see: "The owl goes on from the same place." },
        ],
      ],
      "Set Main back to Inherit, and pause. Now you cannot leave the pause. Then set it to Always again.",
      [
        [
          "The buttons of the pause do not work.",
          "They are paused, too. Main has to be on Always.",
        ],
        [
          "The owl goes on during the pause.",
          "World takes the mode of Main as long as it is on Inherit. Set it to Pausable.",
        ],
      ],
    ),
    quiz(
      "A timer in World counts 30 seconds. What does it do during the pause?",
      "It waits, because World can be paused",
      ["It goes on", "It starts again"],
      "Everything below World takes over its mode.",
      1,
    ),
  ),
  task(
    [
      "Ask once, end well",
      "Ask before something gets lost, and give the end of the game a page.",
      "A wrong click must not cost ten minutes. But a question for every click is ignored after the third time. So ask only where nothing can bring it back.",
      "A question before leaving, and an end with your berries and a button for the next round.",
    ],
    godot(
      "Questions and endings",
      ["Script", "main.gd", "finish"],
      "classes/class_tween.html",
      [
        [
          "Press F6, collect some berries, pause, and choose Main menu. They are gone.",
          RUN,
        ],
        [
          "In main.gd, let Home open the page Question, and let Leave go home. Connect ended with finish, and let Again start the game.",
          script("main.gd", "press"),
          code("5-s2", "main.gd", "func press", '"Quit"'),
        ],
        [
          "finish opens the page End, and counts the berries up. In _unhandled_input, do not go back from the end.",
          script("main.gd", "finish"),
          code("5-s2", "main.gd", "func finish", "tween_method"),
        ],
        [
          "Press F6, and leave the game. Read the question, and stay.",
          RUN,
          {
            see: "Keep playing is the bright button, and Escape does the same.",
          },
        ],
        [
          "Play until the last heart is gone, and choose Play again.",
          RUN,
          { see: "The next round starts with one click." },
        ],
      ],
      "Write the question for a game that saves by itself. Do you still need it?",
      [
        [
          "The number on the last page stays at 0.",
          "ended has to be connected with finish, and it needs the berries as a parameter.",
        ],
        [
          "Escape on the last page shows the finished game.",
          "Add End to the list in _unhandled_input.",
        ],
      ],
      "A good question says what will happen. Stop this night? with Keep playing and Stop is clear. Are you sure? with Yes and No is not.",
    ),
    quiz(
      "Where do you need a question first?",
      "Before a saved game is deleted",
      ["Before the settings open", "Before the pause"],
      "Only a deleted game cannot be brought back.",
      1,
    ),
  ),
  task(
    [
      "Without a mouse",
      "Use every menu with the keyboard and with a controller.",
      "Many people play from the sofa, and some cannot use a mouse at all. What works without a mouse works for all of them.",
      "A white frame that walks through the menu, with arrow keys or a controller.",
    ],
    godot(
      "Focus",
      ["Script", "main.gd", "choose_first"],
      "tutorials/ui/gui_navigation.html",
      [
        ["Press F6, and try the arrow keys. Nothing happens.", RUN],
        [
          "In main.gd, choose_first looks for everything on a page that can have the focus, and gives it to the first one. show_page calls it.",
          script("main.gd", "choose_first"),
          code("6-s1", "main.gd", "func choose_first", "grab_focus"),
        ],
        [
          "Before open goes to the next page, it keeps in used what was chosen on this one.",
          script("main.gd", "open"),
          code("6-s1", "main.gd", "func open", "	show_page()"),
        ],
        [
          "The menu actions know the arrows of a controller, but not its buttons. Add A and B to them at the start.",
          script("main.gd", "add_button"),
          code("6-s1", "main.gd", "func add_button", "action_add_event"),
        ],
        [
          "Double-click chosen.tres, and set the Border ▸ Color to ffffff. Save.",
          file("chosen.tres"),
        ],
        [
          "Press F6, and leave the mouse alone. Open the settings. A chosen slider turns gold: change it with the left and right arrows, and come back.",
          RUN,
          { see: "Settings still has the frame when you come back." },
        ],
      ],
      "Put a piece of paper over your mouse, and use your game for five minutes.",
      [
        [
          "The frame is on a button that nobody can see.",
          "Give the focus only after the page is visible.",
        ],
        [
          "The frame jumps to a strange place.",
          "Godot looks for the nearest control. In Focus ▸ Neighbors, you can say yourself what comes next.",
        ],
      ],
      "In Project Settings ▸ Input Map, you can also add the buttons to ui_accept and ui_cancel. The script does the same, and shows what happens.",
    ),
    quiz(
      "What happens on a page where nothing has the focus?",
      "The keys and the controller do nothing",
      ["Godot chooses the largest button", "The mouse stops"],
      "Keys go to the control with the focus. Without one, they go nowhere.",
      2,
    ),
  ),
  task(
    [
      "A thumb is not a mouse",
      "Notice which device is used, and change hints, buttons and the stick.",
      "Press E helps nobody with a phone in the hand. And a button that is easy to hit with a mouse is too small for a thumb.",
      "A game that changes between keys, controller and touch at any moment.",
    ],
    godot(
      "Three devices",
      ["Script", "main.gd", "use"],
      "tutorials/inputs/inputevent.html",
      [
        [
          "Press F6. The hint always speaks about arrow keys, also when you use a finger.",
          RUN,
        ],
        [
          "In main.gd, write one hint for each device, and remember the device.",
          script("main.gd", "HINTS"),
          code("6-s2", "main.gd", "const HINTS", "}"),
        ],
        [
          "_input sees every event first. Its kind tells you the device.",
          script("main.gd", "_input"),
          code("6-s2", "main.gd", "func _input", '		use("touch")'),
        ],
        [
          "use changes the hint, shows the stick only for touch, and makes all buttons 72 high.",
          script("main.gd", "use"),
          code("6-s2", "main.gd", "func use", "custom_minimum_size"),
        ],
        [
          "Press F6. Use all devices that you have. Without a touchscreen, turn on Emulate Touch From Mouse in Project Settings ▸ Input Devices ▸ Pointing.",
          RUN,
          { see: "The hint and the buttons follow you." },
        ],
      ],
      "Hold your phone, and look where your thumbs are. Which corners can you reach without moving the hand?",
      [
        [
          "The stick stays away on a phone.",
          "Look at the parent. Stick has to be in Screen, and use has to be called with the word touch.",
        ],
        [
          "The buttons are high, but still hard to hit.",
          "Leave some room between them, too. The number is VBoxContainer ▸ Separation in the theme.",
        ],
      ],
      "The stick is in stick.gd. It pushes the same four actions as the keys, so the world does not know about it.",
    ),
    quiz(
      "A player lays the controller down and takes the mouse and the keyboard. When should the hint change?",
      "With the first key that is pressed",
      ["After a restart", "When it is changed in the settings"],
      "The last event always tells you what is in the hands now.",
      2,
    ),
  ),
  task(
    [
      "Settings that stay",
      "Let the volume work at once, let players hear it, and keep it in a file.",
      "Players change the volume once, and expect it to stay forever. When a setting is lost, they stop trusting the game.",
      "A slider that you see and hear, and that is still the same tomorrow.",
    ],
    godot(
      "A settings file",
      ["Script", "settings.gd", "set_volume"],
      "classes/class_configfile.html",
      [
        ["Press F6, open Settings, and move the slider. Nothing changes.", RUN],
        [
          "Open settings.gd. _ready reads the file, and get_value takes 80 if there is none.",
          script("settings.gd", "_ready"),
          code("7-s1", "settings.gd", "var file", "	set_volume("),
        ],
        [
          "set_volume shows the number, changes the main bus, and plays a tick, but only while the page is open.",
          script("settings.gd", "set_volume"),
          code("7-s1", "settings.gd", "func set_volume", "	keep("),
        ],
        [
          "keep writes every choice into the file, right away.",
          script("settings.gd", "keep"),
          code("7-s1", "settings.gd", "func keep", "file.save"),
        ],
        ["Press F6, and move the slider up and down.", RUN],
        [
          "Stop the game, and start it again.",
          RUN,
          { see: "The slider is where you left it." },
        ],
      ],
      "Open Project ▸ Open User Data Folder, and look into settings.cfg. You can read it like a text.",
      [
        [
          "The last step of the slider is suddenly much louder.",
          "Ears do not hear in equal steps. linear_to_db turns the percent into decibels, so do not leave it out.",
        ],
        [
          "The slider starts at 80 each time.",
          "Compare the words in get_value and in keep: sound and volume have to be the same in both.",
        ],
      ],
    ),
    quiz(
      "Why does the slider play a tick?",
      "So that players hear how loud the game will be",
      ["To save the file", "To slow the slider down"],
      "A number alone says little. The answer comes at once, without going back into the game.",
      2,
    ),
  ),
  task(
    [
      "My keys, your keys",
      "Let players choose their own keys, and keep them.",
      "Some people play with one hand, some with the left one, and some have a keyboard with another order. Free keys cost you 30 lines, and open the game for all of them.",
      "Four buttons that wait for a key, and a hedgehog that obeys the new ones.",
    ],
    godot(
      "InputMap",
      ["Script", "settings.gd", "set_key"],
      "classes/class_inputmap.html",
      [
        [
          "Open settings.gd. KEYS has the usual keys, and waiting says which action is being changed.",
          script("settings.gd", "KEYS"),
          code("7-s2", "settings.gd", "const KEYS"),
          code("7-s2", "settings.gd", "var waiting"),
        ],
        [
          "A button starts to wait. _input takes the next key, and set_input_as_handled keeps it away from the menu.",
          script("settings.gd", "wait_for"),
          code("7-s2", "settings.gd", "func wait_for", "set_input_as_handled"),
        ],
        [
          "set_key takes only the old key out of the action, and adds the new one.",
          script("settings.gd", "set_key"),
          code("7-s2", "settings.gd", "func set_key", "capitalize"),
        ],
        [
          "In _ready, connect the four buttons, and load their keys.",
          script("settings.gd", "_ready"),
          code("7-s2", "settings.gd", "	for button in $Keys", "		set_key("),
        ],
        [
          "Press F6. Choose A for left and D for right, and play.",
          RUN,
          { see: "The new keys work, also after a restart." },
        ],
      ],
      "The hint in the game still says Arrow keys. Change it, so that it tells the truth.",
      [
        [
          "Enter chooses the button again, instead of becoming the new key.",
          "The event has to be marked as handled in the same function.",
        ],
        [
          "One key moves the hedgehog in two directions.",
          "It was chosen twice. Look in set_key whether another action already has it, and swap both.",
        ],
      ],
      "The project uses physical_keycode: the place of the key on the keyboard. So the keys lie the same way on every keyboard.",
    ),
    quiz(
      "Why does world.gd not change, although the keys do?",
      "It asks for actions such as left, and not for keys",
      ["It reads the settings file", "It only knows the controller"],
      "Actions stand between the keys and the game. Only the InputMap knows both.",
      2,
    ),
  ),
  task(
    [
      "Not with color alone",
      "Mark danger with a shape, and measure whether text is easy to read.",
      "About one man in twelve, and one woman in two hundred, sees some colors differently. And in the sun, everybody sees less. Shapes and strong contrast help all of them.",
      "Rotten berries with a cross, and a panel with a contrast far above 4.5.",
    ],
    godot(
      "Contrast and shape",
      ["Script", "check.gd", "contrast"],
      "classes/class_color.html",
      [
        [
          "Press F6, play, and press G. Which berries are rotten?",
          game("G"),
          { see: "Without colors, all berries look the same." },
        ],
        [
          "Select World, and drag rotten_marked.svg into Rotten.",
          inspector("Rotten"),
        ],
        [
          "Open check.gd. contrast compares the light of two colors, from 1 to 21. Small text needs at least 4.5.",
          script("check.gd", "contrast"),
          code("8-s1", "check.gd", "	var ratio", "	return maxf"),
        ],
        [
          "Press F6, open the settings, and press C.",
          "Output",
          {
            see: "Some texts are too weak, and the others are only just good.",
          },
        ],
        [
          "Double-click panel.tres, and set the BG Color to 2a2350. Save.",
          file("panel.tres"),
        ],
        [
          "Press C again, and then G in the game.",
          game("G"),
          { see: "Good contrast, and the crosses show without colors." },
        ],
      ],
      "Look at your phone outside in the sun. Which app can you still read?",
      [
        [
          "C prints nothing.",
          "It only measures texts that are visible. Open a page first.",
        ],
        [
          "The number is good, but the text is still hard to read.",
          "Thin and small letters need more. Look at the size, too.",
        ],
      ],
      "The gray view is a quick test, and not what color-blind people see. Most of them see many colors, but mix up some, often red and green.",
    ),
    quiz(
      "A lamp is green when a door is open, and red when it is locked. What do you add?",
      "A lock as a picture beside it",
      ["A brighter red", "A second lamp"],
      "Then the shape says the same as the color.",
      1,
    ),
  ),
  task(
    [
      "Larger and calmer",
      "Let players choose larger text and less movement.",
      "On a television or a small phone, normal text is tiny. And for some people, a shaking picture causes headaches or sickness. Two settings, and they can play.",
      "A slider for the text size, and a switch that stops shaking and hopping.",
    ],
    godot(
      "Text size and calm",
      ["Script", "settings.gd", "set_text_size"],
      "classes/class_theme.html",
      [
        [
          "Open settings.gd, and add the theme and the normal size for each kind of text.",
          script("settings.gd", "SIZES"),
          code("8-s2", "settings.gd", "const THEME", "const SIZES"),
        ],
        [
          "set_text_size changes all sizes in the theme. Everything that uses it follows.",
          script("settings.gd", "set_text_size"),
          code("8-s2", "settings.gd", "func set_text_size", "	keep("),
        ],
        [
          "set_calm tells every node in the group moves whether it should be calm.",
          script("settings.gd", "set_calm"),
          code("8-s2", "settings.gd", "func set_calm", "	keep("),
        ],
        [
          "In _ready, load both, and connect them.",
          script("settings.gd", "_ready"),
          code("8-s2", "settings.gd", "	$Size/Slider.value =", "	set_calm("),
        ],
        [
          "World already asks for calm before it shakes. In hud.gd, let hop stop in the same way.",
          script("hud.gd", "hop"),
          code("8-s2", "hud.gd", "func hop", "		return"),
        ],
        [
          "Press F6, set the largest text and Less movement, and play until the owl hits.",
          RUN,
          { see: "Every box fits, and the camera stays still." },
        ],
      ],
      "Set the text to 130 %, and look at every page. If one of them does not fit, which box is to blame?",
      [
        [
          "The switch does nothing.",
          "World and Hud have to be in the group moves, and both need a variable named calm.",
        ],
        [
          "One text does not grow.",
          "It has a font size of its own in Theme Overrides. Take it out, and give the text a type variation.",
        ],
      ],
      "The number of berries has a size of its own on purpose. It is already large enough.",
    ),
    quiz(
      "Less movement is on. How do players still notice that a heart was lost?",
      "The heart becomes empty, and the screen turns red for a moment",
      ["Not at all", "The game stops"],
      "Take away the movement, but never the information.",
      1,
    ),
  ),
];
export default Object.fromEntries(
  Array.from({ length: 8 }, (_, n) => [
    `ui-ux-for-games-${n + 1}`,
    { ...tasks[2 * n], second: tasks[2 * n + 1] },
  ]),
);
