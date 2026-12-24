// Tutorials: Clickteam Fusion Starter. Every lesson here is for Clickteam Fusion only.
// Shorthand is documented in common.mjs. Menus, windows and events were checked in
// the official help and in Clickteam Fusion 2.5 Free Edition on 25 December 2026.
// Event rows use the "events" language: a "When:" line, then one line per action.
const D = "https://docs.clickteam.com/clickteam-fusion/";
const RUN = "Toolbar ▸ Run Frame";
const EVENTS = "Toolbar ▸ Event Editor";
const INSERT = "Insert ▸ New Object";

const collect = `When: Collision between Player and Coin
Coin ▸ Destroy`;
const score = `When: Collision between Player and Coin
Coin ▸ Destroy
Counter ▸ Add to Counter ▸ 1`;
const win = `When: Last Coin has been destroyed
WinText ▸ Visibility ▸ Make Object Reappear`;
const restart = `When: Upon pressing "R"
Storyboard Controls ▸ Restart the current frame`;
const edge = `When: Player leaves the play area
Player ▸ Movement ▸ Stop`;

const course = {
  "clickteam-fusion-starter-1": {
    task: "Make your first application",
    goal: "Make a new application, change the colour of its frame, run it and save it.",
    why: "Clickteam Fusion calls a game an application, and each screen or level is a frame. Once you can find the frame and its properties, the rest of this course is easy to follow.",
    result:
      "A saved application that opens a green game window when you run it.",
    pre: [
      "Clickteam Fusion 2.5 on a Windows computer. The Free Edition is enough for this course",
    ],
    clickteam: {
      name: "Frame 1",
      at: [["Workspace Toolbar", "Application 1", "Frame 1"]],
      panel: "Workspace and Properties",
      docs: D + "the-editors/the-frame-editor/",
      notes:
        "The Free Edition limits how many frames, objects and events a game can have. The game in this course is small enough for it.",
      steps: [
        [
          "Open Clickteam Fusion and choose New in the File menu.",
          "File ▸ New",
          {
            see: "Application 1 and Frame 1 are in the Workspace on the left.",
          },
        ],
        [
          "Double-click Frame 1 in the Workspace.",
          "Workspace ▸ Frame 1",
          { see: "A white area with a dotted border. This is your frame." },
        ],
        [
          "Look at Properties below the Workspace. Press its first tab, Settings.",
          "Properties ▸ Settings",
          { see: "The size of the frame, 640 x 480." },
        ],
        [
          "Press the box next to Background color and choose a green.",
          "Properties ▸ Background color",
          { see: "The frame turns green." },
        ],
        [
          "Press Run Frame in the toolbar.",
          RUN,
          { see: "A game window filled with green." },
        ],
        [
          "Close the game window. Choose Save in the File menu, or press Ctrl+S, and call the file CoinHunt.",
          "File ▸ Save",
          { see: "The Workspace shows CoinHunt." },
        ],
      ],
      check: "The game window opens and shows the green you chose.",
      mistakes: [
        [
          "Properties is empty.",
          "Click Frame 1 in the Workspace. Properties shows the settings of the item you selected.",
        ],
        [
          "Run Frame is grey.",
          "No frame is open. Double-click Frame 1 in the Workspace first.",
        ],
      ],
    },
    q: [
      "choice",
      "What is a frame in Clickteam Fusion?",
      [
        "One screen or level of your game",
        "The border around the game window",
        "One picture in an animation",
      ],
      0,
      "A game can have several frames, such as a menu and a level. Frame 1 is the first one.",
      2,
    ],
  },
  "clickteam-fusion-starter-2": {
    task: "Put a player in the frame",
    goal: "Add an Active object, draw a light blue square for it and name it Player.",
    why: "An Active object can move, animate and touch other things. Players, coins and enemies are all Active objects.",
    result:
      "A light blue square in the frame that also shows when you run the game.",
    clickteam: {
      name: "Active object",
      at: [["Insert", "New Object", "Active"]],
      panel: "Create new object",
      docs: D + "the-editors/the-animation-editor/",
      notes:
        "Give every object a clear name. You will look for these names when you make events.",
      steps: [
        [
          "Open Frame 1. Choose New Object in the Insert menu.",
          INSERT,
          { see: "The Create new object window." },
        ],
        [
          "Select Active and press OK. Then click on the left side of the frame.",
          "Create new object ▸ Active",
          { see: "A small green diamond where you clicked." },
        ],
        [
          "Double-click the middle of the diamond.",
          "Frame Editor ▸ Active",
          { see: "The picture editor opens." },
        ],
        [
          "Press Clear, the first button on the left.",
          "Picture editor ▸ Clear",
          { see: "The diamond is gone." },
        ],
        [
          "Choose the Fill tool, pick a light blue and click the empty picture. Press OK.",
          "Picture editor ▸ Fill tool",
          { see: "A light blue square." },
        ],
        [
          "Select the square in the frame. In Properties, press the last tab, About, and change Name to Player.",
          "Properties ▸ About ▸ Name",
          { see: "The Workspace shows Player under Frame 1." },
        ],
        [
          "Press Run Frame, then close the game window.",
          RUN,
          { see: "The square is there, but it does not move yet." },
        ],
      ],
      check: "The light blue square shows in the game window.",
      mistakes: [
        [
          "The Create new object window opens when you double-click.",
          "You clicked beside the object. Press Cancel and double-click its middle.",
        ],
        [
          "The square is hard to see.",
          "Choose a colour that is very different from the green of the frame.",
        ],
      ],
    },
    q: [
      "choice",
      "Which object do you choose for something that moves, like a player?",
      ["Active", "Backdrop", "Counter"],
      0,
      "Active objects can move and collide. A Backdrop stays in place, and a Counter shows a number.",
      2,
    ],
  },
  "clickteam-fusion-starter-3": {
    task: "Move with the arrow keys",
    goal: "Give the player a ready-made movement and try different speeds.",
    why: "Clickteam Fusion has movements you can choose from a list, so you can have a moving player without writing code.",
    result: "A player that moves in eight directions with the arrow keys.",
    clickteam: {
      name: "Eight Directions",
      at: [["Properties", "Movement", "Type", "Eight Directions"]],
      panel: "Properties ▸ Movement",
      docs: D + "non-physical-movements/8-directions-movement/",
      notes:
        "Speed is the fastest the player can go. Acceleration is how quickly it gets there, and Deceleration is how quickly it stops.",
      steps: [
        ["Click Player in the frame to select it.", "Frame Editor ▸ Player"],
        [
          "Press the Movement tab in Properties. It shows a running person.",
          "Properties ▸ Movement tab",
          { see: "Type is Static, which means it does not move." },
        ],
        [
          "Press Static and choose Eight Directions from the list.",
          "Properties ▸ Movement ▸ Type",
          { see: "New settings such as Speed appear." },
        ],
        [
          "Press Run Frame and hold the arrow keys.",
          RUN,
          { see: "The player moves, also diagonally." },
        ],
        [
          "Close the game window. Change Speed to 30 and run again.",
          "Properties ▸ Movement ▸ Speed",
          { see: "The player is slower." },
        ],
        [
          "Set Speed back to 50, or keep the speed you like best. Then save.",
          "File ▸ Save",
        ],
      ],
      check:
        "The player moves with the arrow keys and stops when you let go of them.",
      mistakes: [
        [
          "The player does not move.",
          "Click the game window first, so it gets the keys. Then check that Type is Eight Directions.",
        ],
        [
          "The player leaves the window.",
          "That is normal for now. You add an event that stops it in the last lesson.",
        ],
      ],
    },
    q: [
      "choice",
      "The player should stop more quickly. Which setting do you change?",
      ["Deceleration", "Initial direction", "Player"],
      0,
      "Deceleration is how quickly the object stops after you let go of the keys.",
      5,
    ],
  },
  "clickteam-fusion-starter-4": {
    task: "Collect a coin with an event",
    goal: "Make a coin and your first event, so the coin disappears when the player touches it.",
    why: "Events are the rules of your game. Each row has a condition, “when this happens”, and actions, “do that”. Clickteam Fusion uses them instead of typed code.",
    result: "A coin that disappears when you move into it.",
    clickteam: {
      name: "Event Editor",
      at: [["Toolbar", "Event Editor"]],
      panel: "Event Editor",
      docs: D + "the-editors/the-event-editor/",
      notes:
        "Conditions are in the column on the left. Every object has its own column, and a tick means that the object has an action in that row.",
      steps: [
        [
          "Insert another Active object to the right of the player.",
          "Create new object ▸ Active",
        ],
        [
          "Double-click it and press Clear. Choose the Ellipse tool, the filled shape and yellow, then drag from corner to corner. Press OK.",
          "Picture editor ▸ Ellipse tool",
          { see: "A yellow circle." },
        ],
        [
          "Change its name to Coin.",
          "Properties ▸ About ▸ Name",
          { see: "The Workspace shows Player and Coin." },
        ],
        [
          "Press Event Editor in the toolbar, or Ctrl+E. Then click New condition.",
          EVENTS,
          { see: "A window with pictures of everything you can test." },
        ],
        [
          "Right-click Player. Choose Collisions, then Another object. Select Coin and press OK.",
          "New condition ▸ Player ▸ Collisions ▸ Another object",
          { see: "Row 1 says “Collision between” with both pictures." },
        ],
        [
          "In row 1, right-click the empty square under Coin and choose Destroy.",
          "Event Editor ▸ Coin ▸ Destroy",
          { code: ["events", collect], see: "A tick in the square." },
        ],
        [
          "Press Run Frame and move into the coin.",
          RUN,
          { see: "The coin disappears." },
        ],
      ],
      check: "The coin disappears as soon as the player touches it.",
      mistakes: [
        [
          "The player disappears instead of the coin.",
          "The tick is in the wrong column. Delete it, then right-click the square under Coin.",
        ],
        [
          "You can’t find the coin’s column.",
          "The pictures at the top are your objects. Hold the pointer over one to see its name.",
        ],
      ],
    },
    q: [
      "choice",
      "What does a tick in the event grid mean?",
      [
        "That object has an action in this row",
        "The row was tested and works",
        "The object is visible",
      ],
      0,
      "The row says when something happens. The tick under an object says that the object does something then.",
      6,
    ],
  },
  "clickteam-fusion-starter-5": {
    task: "Count the coins",
    goal: "Show a score, add one point for each coin and make five coins at once.",
    why: "One event can have many actions, and it works for every copy of an object. That is why a small list of events can run a whole game.",
    result: "Five coins and a number that goes up by 1 for each coin.",
    clickteam: {
      name: "Counter object",
      at: [["Insert", "New Object", "Counter"]],
      panel: "Create new object with Counter",
      docs: D + "the-editors/the-event-editor-menus/",
      notes:
        "A Counter stores a number and shows it on the screen. It starts at 0.",
      steps: [
        [
          "Open the Frame Editor with its toolbar button or Ctrl+M.",
          "Toolbar ▸ Frame Editor",
        ],
        [
          "Insert a Counter object in the top left corner.",
          "Create new object ▸ Counter",
          { see: "The number 0." },
        ],
        [
          "Right-click the coin and choose Duplicate.",
          "Frame Editor ▸ Coin ▸ Duplicate",
          { see: "A window with Rows and Columns." },
        ],
        [
          "Set Rows to 5 and Row Spacing to 40, then press OK. If a coin is outside the frame, drag it back in.",
          "Duplicate Object",
          { see: "Five coins below each other." },
        ],
        [
          "Open the Event Editor. In row 1, right-click the square under the Counter and choose Add to Counter.",
          "Event Editor ▸ Counter ▸ Add to Counter",
          { see: "A window that asks for a number." },
        ],
        [
          "Type 1 and press OK.",
          "Add to Counter window",
          {
            code: ["events", score],
            see: "Row 1 now has a tick under Coin and under Counter.",
          },
        ],
        [
          "Press Run Frame and collect the coins.",
          RUN,
          { see: "The number goes up by 1 for each coin." },
        ],
      ],
      check: "The number starts at 0 and is 5 after the last coin.",
      mistakes: [
        [
          "You get 25 rows of coins instead of 5.",
          "The 5 was added after the old number. Press Ctrl+Z, open Duplicate again and delete the old number before you type.",
        ],
        [
          "Only the first coin works.",
          "The others were made with Clone Object, which makes a new object without events. Delete them and use Duplicate.",
        ],
      ],
    },
    q: [
      "spot",
      "The coins disappear, but the score stays 0. What is missing in this event?",
      [
        "An action under Counter",
        "A second condition",
        "Another Player object",
      ],
      0,
      "The row needs a tick under Counter too, with Add to Counter and the number 1.",
      5,
      "When: Collision between Player and Coin\nCoin ▸ Destroy",
    ],
  },
  "clickteam-fusion-starter-6": {
    task: "Finish and test the game",
    goal: "Add a win message, a restart key and edges, then test the whole game.",
    why: "An ending tells players that they made it, and a restart key lets them try again. Now your project is a complete small game.",
    result:
      "A small game with a start, a goal, an ending and a way to play again.",
    clickteam: {
      name: "New condition",
      at: [["Event Editor", "New condition"]],
      panel: "Event Editor with four events",
      docs: D + "the-editors/the-event-editor/",
      notes:
        "Your finished game has four events. Read each row out loud: when this happens, do that.",
      steps: [
        [
          "In the Frame Editor, insert a String object. You find it under Text.",
          "Create new object ▸ Text ▸ String",
        ],
        [
          "Change Paragraph 1 to “You win! Press R” and change its name to WinText.",
          "Properties ▸ Paragraph 1",
        ],
        [
          "Press the Display Options tab and turn off Visible at start.",
          "Properties ▸ Visible at start",
          { see: "A small abc picture shows where the hidden text is." },
        ],
        [
          "In the Event Editor, make a new condition. Right-click Coin and choose Pick or count, then Have all “Coin” been destroyed.",
          "New condition ▸ Coin ▸ Pick or count",
          { see: "The row says “Last Coin has been destroyed”." },
        ],
        [
          "In that row, right-click the square under WinText. Choose Visibility, then Make Object Reappear.",
          "Event Editor ▸ WinText ▸ Visibility",
          { code: ["events", win] },
        ],
        [
          "Make a new condition. Right-click the keyboard picture and choose The keyboard, then Upon pressing a key. Press R.",
          "New condition ▸ Keyboard picture",
          { see: "The row says “Upon pressing R”." },
        ],
        [
          "In that row, right-click the square under the chessboard picture. Choose Restart the current frame.",
          "Event Editor ▸ Chessboard ▸ Restart the current frame",
          { code: ["events", restart] },
        ],
        [
          "Make a new condition. Right-click Player and choose Position, then Test position of “Player”. Press the four arrows that point out of the frame, then OK.",
          "Test position of Player",
          { see: "The row says “leaves the play area”." },
        ],
        [
          "In that row, right-click the square under Player. Choose Movement, then Stop.",
          "Event Editor ▸ Player ▸ Movement ▸ Stop",
          { code: ["events", edge] },
        ],
        [
          "Press Run Frame. Try every edge, collect all five coins and press R.",
          RUN,
          {
            see: "The edges stop you. The win message shows, and R starts again.",
          },
        ],
        ["Close the game window and save your game.", "File ▸ Save"],
      ],
      check:
        "The player stays inside the frame, the message shows after the last coin and R starts the game again.",
      mistakes: [
        [
          "The win message shows from the start.",
          "Select WinText and turn off Visible at start under Display Options.",
        ],
        [
          "The player still leaves the frame.",
          "Delete that row and make it again. Select all four arrows that point out of the frame.",
        ],
      ],
    },
    q: [
      "choice",
      "How does the game know that you won?",
      [
        "The last coin has been destroyed",
        "The player touches the message",
        "You press R",
      ],
      0,
      "“Last Coin has been destroyed” is true when no coins are left, so it works for any number of coins.",
      4,
    ],
  },
};

for (const lesson of Object.values(course)) lesson.engines = ["clickteam"];
export default course;
