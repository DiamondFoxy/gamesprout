// Tutorials: Clickteam Fusion Starter. Shorthand is documented in common.mjs, and `second` is
// the other task of a lesson. Every step was done in Clickteam Fusion 2.5 Free Edition on
// 1 January 2027 and filmed (scripts/videos/clickteam). The videos show the same steps in the
// same order. Event rows use the "events" language: a "When:" line, then one line per action.
import { lessonsOf, quiz } from "./code-lessons.mjs";

const D = "https://docs.clickteam.com/clickteam-fusion/";
const RUN = "Toolbar ▸ Save, and Toolbar ▸ Run Frame";
const EVENTS = "Toolbar ▸ Event Editor";
const ABOUT = "Properties ▸ About ▸ Name";
const insert = (name) => `Insert ▸ New Object ▸ ${name}`;
const when = (...path) =>
  ["Event Editor", "New condition", ...path].join(" ▸ ");
const then = (...path) => ["Event Editor", ...path].join(" ▸ ");
const rule = (condition, ...actions) => ({
  code: ["events", [`When: ${condition}`, ...actions].join("\n")],
});
const pre = [
  "Clickteam Fusion 2.5 on a Windows computer, and the files of this task. You can download them above the steps. The Free Edition is enough",
  "No account and no earlier course. If you like, read about events in the glossary first",
];
const guide = (name, at, docs, steps, check, mistakes, notes) => ({
  ...{ name, at: [at], panel: at[0], docs: D + docs, steps, check, mistakes },
  ...(notes ? { notes } : {}),
});
const task = ([title, goal, why, result], clickteam, q) => ({
  ...{ task: title, goal, why, result, engines: ["clickteam"], pre },
  clickteam,
  q,
});

const hit = [
  "Collision between Finn and Jelly",
  "Player 1 ▸ Subtract from Number of Lives ▸ 1",
  "Finn ▸ Set X Coordinate ▸ 90",
  "Finn ▸ Set Y Coordinate ▸ 200",
];
const eaten = [
  "Collision between Finn and Pearl",
  "Pearl ▸ Destroy",
  "Pearls ▸ Add to Counter ▸ 1",
];
const lost = ["Finn ▸ Destroy", "GameOver ▸ Visibility ▸ Make Object Reappear"];

const tasks = [
  task(
    [
      "A blue sea",
      "Make a new application, and fill its frame with the sea.",
      "Clickteam Fusion calls a game an application, and each of its screens a frame. The background comes first, because everything else swims in front of it.",
      "A blue sea in a window of its own.",
    ],
    guide(
      "Backdrop",
      ["Insert", "New Object", "Backdrop"],
      "the-editors/the-frame-editor/",
      [
        ["Open Clickteam Fusion. Choose New in the File menu.", "File ▸ New"],
        [
          "Open Frame 1 with a double click in the Workspace.",
          "Workspace ▸ Frame 1",
        ],
        [
          "Look at Properties below the Workspace. The frame is 640 wide and 480 high.",
          "Properties ▸ Size",
        ],
        [
          "Choose New Object in the Insert menu. Select All Objects and Backdrop, and press OK. Then click into the frame.",
          insert("Backdrop"),
          { see: "A small picture of a landscape." },
        ],
        [
          "Open it with a double click. Press Import, the folder with the green arrow, and choose ocean.png in the folder pictures. Press OK in both windows.",
          "Picture editor ▸ Import",
        ],
        [
          "Open the tab Size / Position, and set X and Y to 0. Press Enter after each number.",
          "Properties ▸ Size / Position",
          { see: "The sea fills the whole frame." },
        ],
        [
          "Choose Save in the File menu, and call your game PearlReef.",
          "File ▸ Save",
        ],
        [
          "Press Run Frame.",
          "Toolbar ▸ Run Frame",
          { see: "A window full of water." },
        ],
      ],
      "Close the window of the game. The Workspace shows PearlReef, without a star behind it. A star means that something is not saved.",
      [
        [
          "Properties is empty.",
          "It shows only what you have selected. Click the sea in the frame.",
        ],
        [
          "There is a white edge.",
          "X or Y is not 0. Both numbers belong to the upper left corner of the picture.",
        ],
      ],
      "The Free Edition limits how many frames, objects and events a game can have. The game of this course is small enough.",
    ),
    quiz(
      "What is a frame?",
      "One screen of your game",
      ["The edge of the window", "A picture in an animation"],
      "A game can have several frames, for example a level and an ending.",
      2,
    ),
  ),
  task(
    [
      "Finn dives in",
      "Add an Active object with the picture of a fish, and give it a name.",
      "A Backdrop only stands there. An Active object can move, turn, and touch other things. Nearly everything that matters in your game is an Active object.",
      "Finn the fish in the sea.",
    ],
    guide(
      "Active",
      ["Insert", "New Object", "Active"],
      "the-editors/the-animation-editor/",
      [
        [
          "Insert an Active object, and click on the left side of the sea.",
          insert("Active"),
          { see: "A small green diamond." },
        ],
        [
          "Open it with a double click. Press Import, and choose finn.png.",
          "Picture editor ▸ Import",
        ],
        [
          "The checkered parts are empty, so the sea shows through them. Press OK.",
          "Picture editor ▸ OK",
        ],
        [
          "Open the last tab of Properties, About, and write Finn as the name.",
          ABOUT,
          { see: "The Workspace shows Finn." },
        ],
        [
          "Save, and run.",
          RUN,
          { see: "Finn is in the sea, but does not swim yet." },
        ],
      ],
      "Drag Finn to another place in the frame, and run again.",
      [
        [
          "The window Create new object opens when I double-click.",
          "You have clicked beside the object. Press Cancel, and click its middle.",
        ],
        [
          "Finn has a black or white box around it.",
          "The picture was saved without empty parts. Take finn.png from the download.",
        ],
      ],
      "Give each object a clear name at once. You will look for these names when you make events.",
    ),
    quiz(
      "What can an Active object do that a Backdrop cannot?",
      "Move, and react to others",
      ["Show a picture", "Have a place in the frame"],
      "Both have a picture and a place, but only Active objects act.",
      1,
    ),
  ),
  task(
    [
      "Swim with the keys",
      "Choose a ready-made movement, and let Finn glide through the water.",
      "Fusion has movements that you choose from a list. So you can test how swimming feels in your first ten minutes.",
      "Finn swims in eight directions, and glides to a stop.",
    ],
    guide(
      "Movement",
      ["Properties", "Movement", "Type"],
      "non-physical-movements/8-directions-movement/",
      [
        [
          "Click Finn, and open the tab Movement. It shows a running person.",
          "Properties ▸ Movement",
        ],
        [
          "Static means that it does not move. Choose Eight Directions from the list.",
          "Properties ▸ Movement ▸ Type",
          { see: "New settings such as Speed." },
        ],
        [
          "Save and run. Hold the arrow keys.",
          RUN,
          { see: "Finn swims, also diagonally." },
        ],
        [
          "Close the game, and click Finn again. Set Deceleration to 20.",
          "Properties ▸ Movement ▸ Deceleration",
        ],
        [
          "Save and run again.",
          RUN,
          { see: "Finn glides a little before it stops." },
        ],
      ],
      "Try Deceleration with 5, and then with 100. Which number feels like water? Set it back to 20.",
      [
        [
          "Finn does not move.",
          "Click into the window of the game first, so it gets the keys. Then check that Type is Eight Directions.",
        ],
        [
          "Finn leaves the window.",
          "That is right for now. The next task stops it with an event.",
        ],
      ],
      "Speed is the fastest that Finn can go. Acceleration is how quickly it gets there, and Deceleration how quickly it stops.",
    ),
    quiz(
      "A figure on ice should slide for a long time. What do you change?",
      "A low Deceleration",
      ["A high Deceleration", "A low Speed"],
      "The lower this number is, the longer it takes to stop.",
      4,
    ),
  ),
  task(
    [
      "The first event",
      "Stop Finn at the edges of the frame with one rule.",
      "Events are the heart of Fusion. Each row is a rule that you can read aloud: when this happens, do that.",
      "Finn stays inside of the sea.",
    ],
    guide(
      "New condition",
      ["Event Editor", "New condition"],
      "the-editors/the-event-editor/",
      [
        [
          "Open the Event Editor in the toolbar, or press Ctrl+E.",
          EVENTS,
          { see: "A table. Each picture at the top is an object." },
        ],
        [
          "Click New condition. Right-click Finn, and choose Position, and Test position of Finn.",
          when("Finn", "Position"),
        ],
        [
          "Press the four arrows that point out of the frame, and then OK.",
          "Test position of Finn",
          { see: "Row 1 says that Finn leaves the play area." },
        ],
        [
          "In this row, right-click the square under Finn. Choose Movement, and Stop.",
          then("Finn", "Movement", "Stop"),
          {
            ...rule("Finn leaves the play area", "Finn ▸ Movement ▸ Stop"),
            see: "A tick in the square.",
          },
        ],
        [
          "Save and run. Swim against all four edges.",
          RUN,
          { see: "Finn cannot leave the sea." },
        ],
      ],
      "Hold the pointer over the tick for a moment. Fusion tells which action is behind it.",
      [
        [
          "Finn still leaves the sea on one side.",
          "One arrow is missing. Double-click the condition, and press all four arrows that point out of the frame.",
        ],
        [
          "I cannot find the square under Finn.",
          "Hold the pointer over the pictures at the top. Fusion shows the name of each object.",
        ],
      ],
      "The pictures in front of Finn belong to every game: special things, sound, frames, clock, new objects, keyboard and player.",
    ),
    quiz(
      "What does a tick in the table mean?",
      "This object has an action in this row",
      ["This rule was tested", "The object can be seen"],
      "The row says when. The tick says who does something then.",
      4,
    ),
  ),
  task(
    [
      "The first pearl",
      "Let a pearl disappear when Finn touches it.",
      "Two things touch, and something happens. Most rules of most games begin with this sentence.",
      "A pearl that Finn can eat.",
    ],
    guide(
      "Another object",
      ["New condition", "Finn", "Collisions", "Another object"],
      "understanding-the-events/the-conditions/",
      [
        [
          "Insert another Active object above and to the right of Finn, and import pearl.png.",
          insert("Active"),
        ],
        ["Call it Pearl.", ABOUT],
        [
          "Open the Event Editor, and click New condition. Right-click Finn, and choose Collisions, and Another object.",
          when("Finn", "Collisions", "Another object"),
        ],
        [
          "Select Pearl, and press OK.",
          "Test a collision ▸ Pearl",
          { see: "Row 2 says: Collision between Finn and Pearl." },
        ],
        [
          "In row 2, right-click the square under Pearl, and choose Destroy.",
          then("Pearl", "Destroy"),
          rule(...eaten.slice(0, 2)),
        ],
        [
          "Save and run. Swim to the pearl.",
          RUN,
          { see: "The pearl is gone as soon as Finn touches it." },
        ],
      ],
      "Read row 2 aloud: when Finn and Pearl touch, destroy Pearl.",
      [
        [
          "Finn disappears, and not the pearl.",
          "The tick is in the column of Finn. Delete it with Del, and right-click the square under Pearl.",
        ],
        [
          "Nothing happens.",
          "Look whether the row names both objects. An event for two other objects does not help here.",
        ],
      ],
    ),
    quiz(
      "Finn should eat the pearl. Under which object is the action Destroy?",
      "Pearl",
      ["Finn", "The loudspeaker"],
      "The action belongs to the object that should disappear.",
      5,
    ),
  ),
  task(
    [
      "Nine pearls and a number",
      "Count the pearls, and make nine of them at once.",
      "One event works for every copy of an object, and it can have many actions. So a short list of rules can run a large game.",
      "Nine pearls, and a number that grows.",
    ],
    guide(
      "Add to Counter",
      ["Event Editor", "Pearls", "Add to Counter"],
      "the-editors/the-expression-editor/",
      [
        [
          "Insert a Counter in the upper right corner.",
          insert("Counter"),
          { see: "A small 0." },
        ],
        [
          "Choose Text as its Type. Then open the tab with the A, and make the letters 24 and white.",
          "Properties ▸ Text Options",
        ],
        ["Call it Pearls.", ABOUT],
        [
          "Open the Event Editor. In row 2, right-click the square under the counter, and choose Add to Counter.",
          then("Pearls", "Add to Counter"),
        ],
        [
          "Write 1, and press OK.",
          "Add to Counter",
          { ...rule(...eaten), see: "Row 2 has two ticks now." },
        ],
        [
          "Open the Frame Editor. Right-click the pearl, and choose Duplicate.",
          "Frame Editor ▸ Pearl ▸ Duplicate",
        ],
        [
          "Write 3 for Rows, 3 for Columns, and 110 for both spacings. Press OK.",
          "Duplicate Object",
          { see: "Nine pearls in the sea." },
        ],
        [
          "Save, run, and count.",
          RUN,
          { see: "The number grows by 1 with each pearl." },
        ],
      ],
      "Eat all nine pearls. The number has to be 9.",
      [
        [
          "I get far too many pearls.",
          "The new number was written beside the old one. Press Ctrl+Z, and mark the old number before you write.",
        ],
        [
          "Only the first pearl can be eaten.",
          "The others were made with Clone Object. A clone is a new object without events. Use Duplicate.",
        ],
      ],
      "The counter is called Pearls, and the object Pearl. If this is confusing, take a name such as Score.",
    ),
    quiz(
      "You make ten more pearls with Duplicate. What do you have to change in the events?",
      "Nothing",
      ["Ten new rows are needed", "The number in Add to Counter"],
      "All copies belong to the same object, and share its events.",
      7,
    ),
  ),
  task(
    [
      "Rocks in the way",
      "Put two rocks into the sea that Finn cannot swim through.",
      "Obstacles turn an open sea into a place with ways. The player has to think about where to go.",
      "Two rocks that stop Finn.",
    ],
    guide(
      "Obstacle Type",
      ["Properties", "Runtime Options", "Obstacle Type"],
      "the-objects-extensions/the-common-properties/",
      [
        [
          "Insert a Backdrop near the ground, between the first two columns of pearls, and import rock.png.",
          insert("Backdrop"),
        ],
        [
          "Open the tab Runtime Options, and set Obstacle Type to Obstacle.",
          "Properties ▸ Runtime Options ▸ Obstacle Type",
        ],
        [
          "Right-click the rock, and choose Duplicate. Write 1 for Rows, 2 for Columns, and 42 for the spacing.",
          "Frame Editor ▸ Rock ▸ Duplicate",
          { see: "Two rocks, with a pearl between them." },
        ],
        [
          "In the Event Editor, click New condition. Right-click Finn, and choose Collisions, and Backdrop.",
          when("Finn", "Collisions", "Backdrop"),
          { see: "Row 3 says: Finn collides with the background." },
        ],
        [
          "In row 3, right-click the square under Finn. Choose Movement, and Stop.",
          then("Finn", "Movement", "Stop"),
          rule("Finn collides with the background", "Finn ▸ Movement ▸ Stop"),
        ],
        [
          "Save and run. Swim against a rock.",
          RUN,
          { see: "Finn stops, and has to go around." },
        ],
      ],
      "Eat the pearl between the rocks. You have to come from above.",
      [
        [
          "Finn swims through the rock.",
          "Look at both parts: the rock has to be an obstacle, and row 3 has to stop Finn.",
        ],
        [
          "Finn cannot move at all.",
          "The sea is an obstacle, too, or Finn starts inside of a rock. Only rocks should be obstacles.",
        ],
      ],
    ),
    quiz(
      "A rock is set to Obstacle, but there is no event for it. What happens?",
      "Finn swims through it",
      ["Finn stops, because rocks are hard", "Fusion shows an error"],
      "The setting only lets Fusion notice the touch. The event stops Finn.",
      4,
    ),
  ),
  task(
    [
      "Thirty seconds",
      "Let a clock run down while Finn swims.",
      "A little hurry changes everything. The same way is suddenly exciting, and players look for a better one.",
      "A number that gets smaller each second.",
    ],
    guide(
      "Timer ▸ Every",
      ["New condition", "Timer", "Every"],
      "the-editors/the-event-editor-menus/",
      [
        ["Insert a Counter in the upper left corner.", insert("Counter")],
        [
          "Set Initial Value to 30, Minimum Value to 0, and Type to Text. Then make the letters 24 and white.",
          "Properties ▸ Settings ▸ Initial Value",
          { see: "A white 30." },
        ],
        ["Call it Time.", ABOUT],
        [
          "In the Event Editor, click New condition. Right-click the clock, and choose Every.",
          when("Timer", "Every"),
        ],
        [
          "1 second is right. Press OK.",
          "Every",
          { see: "Row 4 says: Every 01''-00." },
        ],
        [
          "In row 4, right-click the square under Time. Choose Subtract from Counter, and write 1.",
          then("Time", "Subtract from Counter"),
          rule("Every 1 second", "Time ▸ Subtract from Counter ▸ 1"),
        ],
        ["Save and run.", RUN, { see: "30, 29, 28 …" }],
      ],
      "Wait until the time is 0. It stays there, because 0 is the smallest value.",
      [
        [
          "The number goes up.",
          "You have chosen Add to Counter. Delete the tick, and take Subtract from Counter.",
        ],
        [
          "The time goes down below 0.",
          "Set Minimum Value of the counter to 0.",
        ],
      ],
      "Nothing happens at 0 yet. Lesson 7 makes an end out of it.",
    ),
    quiz(
      "You want to lose two points every five seconds. What do you need?",
      "Every 5 seconds, and Subtract 2",
      ["Every 2 seconds, and Subtract 5", "Five events with one second each"],
      "The condition has the time, and the action has the number.",
      6,
    ),
  ),
  task(
    [
      "A jellyfish on its way",
      "Let a jellyfish swim up and down on a path that you draw.",
      "A danger is fair when it can be watched. This one always swims the same way, so players can wait for the right moment.",
      "A jellyfish between the pearls.",
    ],
    guide(
      "New Line",
      ["Properties", "Movement", "Path", "Edit", "New Line"],
      "non-physical-movements/path-movement/",
      [
        [
          "Insert an Active object between the first two columns of pearls, near the top. Import jelly.png.",
          insert("Active"),
        ],
        ["Call it Jelly.", ABOUT],
        [
          "In the tab Movement, choose Path as the Type. Then press Edit.",
          "Properties ▸ Movement ▸ Edit",
        ],
        [
          "Press New Line, and click above the rock, straight below the jellyfish.",
          "Path Movement Setup ▸ New Line",
          { see: "A line from the jellyfish to this place." },
        ],
        [
          "Press Reverse at End and Loop the Movement. Set Speed to 25, and press OK.",
          "Path Movement Setup ▸ Loop the Movement",
        ],
        [
          "Save and run, and watch it.",
          RUN,
          { see: "The jellyfish swims down and up, again and again." },
        ],
      ],
      "Try the speeds 10 and 60. Which one is exciting, and still fair? Set it back to 25.",
      [
        [
          "The jellyfish swims down once, and stays there.",
          "Press Edit again, and switch on Reverse at End and Loop the Movement.",
        ],
        [
          "It swims far away.",
          "The second point is at the wrong place. Drag it to the right one in the Path Movement Setup.",
        ],
      ],
    ),
    quiz(
      "What does Reverse at End do?",
      "The object goes back on the same way",
      ["The object jumps to the start", "The picture is mirrored"],
      "Together with Loop the Movement, it goes there and back without an end.",
      5,
    ),
  ),
  task(
    [
      "Three lives",
      "Take a life when Finn touches the jellyfish, and send Finn back.",
      "A mistake should cost something, but not everything. With three lives, a player can learn from the first two.",
      "Three hearts, and one less after each touch.",
    ],
    guide(
      "Number of Lives",
      ["Event Editor", "Player 1", "Number of Lives"],
      "the-objects-extensions/the-objects/",
      [
        [
          "Insert a Lives object below the time.",
          insert("Lives"),
          { see: "Three hearts." },
        ],
        [
          "In the Event Editor, make a condition for a collision between Finn and Jelly.",
          when("Finn", "Collisions", "Another object"),
        ],
        [
          "In row 5, right-click the square under the joystick. Choose Number of Lives, Subtract from Number of Lives, and write 1.",
          then("Player 1", "Number of Lives"),
        ],
        [
          "Under Finn, choose Position, and Set X Coordinate. Write 90.",
          then("Finn", "Position", "Set X Coordinate"),
        ],
        [
          "Do the same with Set Y Coordinate, and 200.",
          then("Finn", "Position", "Set Y Coordinate"),
          rule(...hit),
        ],
        [
          "Save and run. Touch the jellyfish.",
          RUN,
          { see: "One heart is gone, and Finn is back on the left." },
        ],
      ],
      "Hold the pointer over the tick under Finn. Both new actions are in the list.",
      [
        [
          "All hearts are gone at once.",
          "Finn stays at the jellyfish. Look whether X and Y are set in the same row.",
        ],
        [
          "No heart disappears.",
          "The action belongs under the joystick of player 1, and not under the hearts.",
        ],
      ],
      "Nothing happens yet when the last heart is gone. Lesson 7 takes care of it.",
    ),
    quiz(
      "Why does Finn go back to its start after a hit?",
      "So it does not touch the jellyfish again at once",
      ["Because hearts are only counted there", "So the time begins again"],
      "While both still touch, the next hit would follow at once.",
      4,
    ),
  ),
  task(
    [
      "A tail that swings",
      "Give Finn moving pictures for both directions.",
      "A figure that moves and looks where it goes feels alive. Players also see at once which way they swim.",
      "Finn swings its tail, and turns around.",
    ],
    guide(
      "Import As Animation",
      ["Picture editor", "Import", "Import As Animation"],
      "the-editors/the-animation-editor/",
      [
        ["Open Finn with a double click.", "Frame Editor ▸ Finn"],
        [
          "Press Import, and choose swim01.png. Tick Import As Animation, and press OK.",
          "Import Options ▸ Import As Animation",
          { see: "Four pictures in the list Frames." },
        ],
        [
          "Press the small square on the left of the arrow. Import left01.png in the same way.",
          "Picture editor ▸ Direction",
          { see: "The arrow points to the left, and so does Finn." },
        ],
        [
          "Open Direction Options. Set Speed to 20, and tick Loop. Press the square on the right, and do the same there.",
          "Picture editor ▸ Direction Options",
        ],
        [
          "Press OK, save and run.",
          RUN,
          { see: "Finn swings its tail, and looks where it swims." },
        ],
      ],
      "Press Play in the picture editor to see an animation without starting the game.",
      [
        [
          "The tail moves only once.",
          "Loop is missing for this direction. Each direction has its own settings.",
        ],
        [
          "Finn swims backwards.",
          "The pictures for the left are missing. Press the left square first, and then Import.",
        ],
      ],
      "Fusion takes all pictures with the next numbers: swim01, swim02, swim03 and swim04.",
    ),
    quiz(
      "You have only pictures for the right. What does Finn look like on the way to the left?",
      "It still looks to the right",
      ["It cannot be seen", "Fusion mirrors it by itself"],
      "Without pictures for a direction, Fusion takes those of another one.",
      3,
    ),
  ),
  task(
    [
      "Sounds that answer",
      "Play a bright sound for a pearl, and a low one for the jellyfish.",
      "The ear is faster than the eye. A sound tells the player that something has happened, and whether it was good.",
      "A reef that answers.",
    ],
    guide(
      "Play Sample",
      ["Event Editor", "Sound", "Samples", "Play Sample"],
      "understanding-the-events/the-actions/",
      [
        ["Open the Event Editor.", EVENTS],
        [
          "In row 2, right-click the square under the loudspeaker. Choose Samples, and Play Sample.",
          then("Sound", "Samples", "Play Sample"),
        ],
        [
          "Press the lower Browse, beside From a file, and choose pling.wav.",
          "Play Sample ▸ Browse",
          rule(...eaten, "Sound ▸ Play Sample ▸ pling"),
        ],
        [
          "Do the same in row 5, with ouch.wav.",
          then("Sound", "Samples", "Play Sample"),
          rule(...hit, "Sound ▸ Play Sample ▸ ouch"),
        ],
        [
          "Save and run.",
          RUN,
          { see: "A bright sound for each pearl, and a low one for a hit." },
        ],
      ],
      "Close your eyes, and let somebody else play. Can you tell what happens?",
      [
        [
          "I hear nothing.",
          "Check the volume of the computer first. Then look whether the tick is in the right row.",
        ],
        [
          "The sound plays all the time.",
          "You have chosen Play and Loop Sample. Take Play Sample.",
        ],
      ],
    ),
    quiz(
      "Where do you add the sound for an eaten pearl?",
      "In the row that already destroys the pearl",
      ["In a new row with the same condition", "In the settings of Finn"],
      "One row can have many actions. So everything about this moment stays together.",
      2,
    ),
  ),
  task(
    [
      "The treasure appears",
      "Bring a chest into the sea when all pearls are eaten.",
      "A goal that appears late is a small surprise, and it tells the player: you have done it, now come home.",
      "A chest on the ground after the ninth pearl.",
    ],
    guide(
      "Pick or count",
      ["New condition", "Pearl", "Pick or count"],
      "understanding-the-events/the-conditions/",
      [
        [
          "Insert an Active object outside of the frame, on the right, near the height of the rocks. Import chest.png.",
          insert("Active"),
        ],
        ["Call it Chest. In the game, nobody can see it there.", ABOUT],
        [
          "In the Event Editor, click New condition. Right-click Pearl, choose Pick or count, and Have all Pearl been destroyed.",
          when("Pearl", "Pick or count"),
          { see: "Row 6 says: Last Pearl has been destroyed." },
        ],
        [
          "In row 6, right-click the square under Chest. Choose Position, Set X Coordinate, and write 580.",
          then("Chest", "Position", "Set X Coordinate"),
          rule(
            "Last Pearl has been destroyed",
            "Chest ▸ Set X Coordinate ▸ 580",
          ),
        ],
        [
          "Save and run. Eat all nine pearls.",
          RUN,
          { see: "The chest stands on the ground." },
        ],
      ],
      "Does the chest stand in the sand? If not, change its Y in the Frame Editor.",
      [
        [
          "The chest never comes.",
          "One pearl is still there, perhaps hidden behind a rock. Count them.",
        ],
        [
          "I can see the chest from the start.",
          "It has to stand outside of the dotted line.",
        ],
      ],
    ),
    quiz(
      "You add five more pearls. What happens to the event of the chest?",
      "It still works, and waits for the last pearl",
      ["The number in it has to be changed", "It needs five more conditions"],
      "The condition asks whether all are gone, and not how many there were.",
      3,
    ),
  ),
  task(
    [
      "Game over, and once more",
      "End the game without time or lives, and begin again with R.",
      "An end makes each second count. And a new start with one key keeps players in the game.",
      "A text at the end, and a fresh reef after R.",
    ],
    guide(
      "When number of lives reaches 0",
      ["New condition", "Player 1", "When number of lives reaches 0"],
      "the-editors/the-event-editor-menus/",
      [
        [
          "Insert a String on the left of the middle. You find it under Text, too.",
          insert("String"),
        ],
        [
          "Write Game over! Press R into Paragraph 1.",
          "Properties ▸ Settings ▸ Paragraph 1",
        ],
        [
          "Set Width to 400 and Height to 60, and make the letters 24 and white. Call it GameOver.",
          "Properties ▸ Size / Position",
        ],
        [
          "Open Display Options, and switch Visible at start off.",
          "Properties ▸ Display Options ▸ Visible at start",
          { see: "Only a small abc is left in the frame." },
        ],
        [
          "New condition: right-click Time, choose Compare the counter to a value, and keep Equal and 0. Under Finn, choose Destroy. Under GameOver, choose Visibility, and Make Object Reappear.",
          when("Time", "Compare the counter to a value"),
          rule("Time = 0", ...lost),
        ],
        [
          "New condition: right-click the joystick, and choose When number of lives reaches 0. Give it the same two actions.",
          when("Player 1", "When number of lives reaches 0"),
          rule("Number of lives of Player 1 reaches 0", ...lost),
        ],
        [
          "New condition: right-click the keyboard, choose The keyboard, and Upon pressing a key. Press R.",
          when("Keyboard", "Upon pressing a key"),
        ],
        [
          "Under the joystick, set the number of lives to 3. Under the chessboard, choose Restart the current frame.",
          then("Storyboard", "Restart the current frame"),
          rule(
            'Upon pressing "R"',
            "Player 1 ▸ Set Number of Lives ▸ 3",
            "Storyboard Controls ▸ Restart the current frame",
          ),
        ],
        [
          "Save and run. Lose on purpose, and press R.",
          RUN,
          { see: "The text comes, and R brings a fresh reef." },
        ],
      ],
      "Lose once because of the time, and once because of the jellyfish. Both have to work.",
      [
        [
          "The text is there from the start.",
          "Select GameOver, and switch Visible at start off in Display Options.",
        ],
        [
          "After R, the game is over at the first touch.",
          "The lives were not set back. Row 9 needs Set Number of Lives with 3.",
        ],
      ],
    ),
    quiz(
      "Why does R set the lives to 3, but not the pearls to 9?",
      "The frame brings the pearls back, but lives belong to the player",
      ["Pearls are never counted", "Lives are faster to set than pearls are"],
      "Restart the current frame puts all objects back. Lives and score stay, so that they can go along into the next level.",
      8,
    ),
  ),
  task(
    [
      "A screen for winners",
      "Add a second frame, and send Finn there when it reaches the chest.",
      "A frame for each part keeps a game tidy: a title, a level, an ending. Each one has its own objects and events.",
      "A winning screen after the treasure.",
    ],
    guide(
      "Storyboard Editor",
      ["Toolbar", "Storyboard Editor"],
      "the-editors/the-storyboard-editor/",
      [
        [
          "Open the Storyboard Editor in the toolbar. Then choose New Frame in the Insert menu.",
          "Insert ▸ New Frame",
          { see: "Frame 2 is in the Workspace." },
        ],
        [
          "Open Frame 2 with a double click. Insert a Backdrop, import ocean.png, and set X and Y to 0.",
          "Workspace ▸ Frame 2",
        ],
        [
          "Insert a String with the text You found the treasure! Set Width to 440 and Height to 60, and make the letters 24 and white.",
          insert("String"),
        ],
        [
          "Open Frame 1 again, and its Event Editor. New condition: a collision between Finn and Chest. Under the chessboard, choose Next Frame.",
          then("Storyboard", "Next Frame"),
          rule(
            "Collision between Finn and Chest",
            "Storyboard Controls ▸ Next Frame",
          ),
        ],
        [
          "Save, and press Run Application. Eat all pearls, and swim to the chest.",
          "Toolbar ▸ Run Application",
          { see: "You found the treasure!" },
        ],
      ],
      "Press Run Frame, too. Now the game ends at the chest, because Run Frame plays only one frame.",
      [
        [
          "New Frame is grey.",
          "Open the Storyboard Editor first, and then the Insert menu.",
        ],
        [
          "The game closes at the chest.",
          "You have pressed Run Frame. Take Run Application for a game with several frames.",
        ],
      ],
    ),
    quiz(
      "What is the difference between Run Frame and Run Application?",
      "Run Application plays all frames from the first one",
      ["Run Application is faster", "Run Frame plays without sound"],
      "Run Frame is for quick tests of the frame that is open.",
      5,
    ),
  ),
  task(
    [
      "Your whole game",
      "Let the winning screen fade in, and begin again with Enter.",
      "The last five percent make a game feel finished: a soft change, and a way back to the start.",
      "A complete game that can be played again and again.",
    ],
    guide(
      "Fade In",
      ["Properties", "Settings", "Fade In"],
      "the-properties/the-frame-properties/",
      [
        ["Open Frame 2 with a double click.", "Workspace ▸ Frame 2"],
        [
          "Click the value of Fade In, and press Edit beside it. Choose Fade as the Transition, and press OK.",
          "Properties ▸ Settings ▸ Fade In",
        ],
        [
          "Open the Event Editor of Frame 2. New condition: right-click the keyboard, choose The keyboard, and Upon pressing a key. Press Enter.",
          when("Keyboard", "Upon pressing a key"),
        ],
        [
          "Under the chessboard, choose Restart the application.",
          then("Storyboard", "Restart the application"),
          rule(
            'Upon pressing "Enter"',
            "Storyboard Controls ▸ Restart the application",
          ),
        ],
        [
          "Save, and press Run Application. Play your game from the start to the end, and press Enter.",
          "Toolbar ▸ Run Application",
          {
            see: "The winning screen fades in, and Enter brings the reef back.",
          },
        ],
      ],
      "Ask a friend to play, and say nothing. Write down where they stop and think.",
      [
        [
          "Enter does nothing.",
          "The event has to be in Frame 2, and not in Frame 1. Each frame has its own events.",
        ],
        [
          "Enter brings back the winning screen.",
          "You have chosen Restart the current frame. Take Restart the application.",
        ],
      ],
      "Add Press Enter to the text, so that players know what to do.",
    ),
    quiz(
      "You want to make a level 2. What is the quickest way?",
      "Copy Frame 1 in the Storyboard Editor, and change the copy",
      ["Draw everything in Frame 1", "Begin a new application"],
      "The copy has all objects and events already. So you only move pearls, rocks and jellyfish.",
      1,
    ),
  ),
];

export default lessonsOf("clickteam-fusion-starter", tasks);
