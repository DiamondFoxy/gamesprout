// Tutorials: Plan Your Game. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in the Game Planner of this app and filmed
// (scripts/videos/planner). The videos show the same steps in the same order.
const ADD = "Editor ▸ Add a part";
const PAPER = "Editor ▸ Diagram";
const PART = "Editor ▸ Chosen part";
const LINE = "Editor ▸ Chosen line";
const WISH = "Editor ▸ Change the diagram with words";
const FILES = "Editor ▸ Files and draw.io";
const NAME = "Editor ▸ Name of the diagram";
const pre = [
  "The Game Planner of this app. Open it in the menu, and choose the tab Editor",
  "An idea for a game of your own. The example Night Post shows each step, and it works with every engine",
];
const quiz = (question, right, wrong, why, place = 2) => [
  "choice",
  question,
  [right, ...wrong],
  0,
  why,
  place,
];
const task = (words, guide, q) => {
  const [title, goal, why, result] = words;
  const [name, at, steps, check, mistakes, notes] = guide;
  return {
    ...{ task: title, goal, why, result, engines: ["planner"], pre },
    planner: {
      ...{ name, at: [at], panel: at[0], steps, check, mistakes },
      ...(notes ? { notes } : {}),
    },
    q,
  };
};

const tasks = [
  task(
    [
      "Say your game in one sentence",
      "Write who the player is, what they do and what makes it hard.",
      "If you need five minutes to explain a game, you do not know it well enough yet. One sentence keeps all later decisions together.",
      "A small diagram with three parts, and below it the sentence of your game.",
    ],
    [
      "Step",
      ["Editor", "Add a part", "Step"],
      [
        [
          "Click Empty diagram, and write the name of your game. A working name is enough.",
          NAME,
        ],
        ["Drag Step onto the paper, and write who the player is.", ADD],
        [
          "Add what the player does all the time. Take a verb that fits to a button.",
          ADD,
        ],
        ["Add what makes it hard, or why it matters.", ADD],
        [
          "Pull a line from the dot at the edge of each part to the next one.",
          PAPER,
          { see: "You can read it from left to right." },
        ],
        ["Add a Note, and write the whole sentence into it.", ADD],
      ],
      "Read the sentence to somebody. Ask what they would do in this game. If the answer fits, you are done.",
      [
        [
          "The sentence has three times the word “and”.",
          "These are several games. Keep the one that you want to play yourself tomorrow.",
        ],
        [
          "It only tells the story, and not what the player does.",
          "Put a verb into the middle: glide, build, hide, sort.",
        ],
      ],
      "Write three sentences for three ideas before you choose one. That takes ten minutes, and it is the cheapest comparison there is.",
    ],
    quiz(
      "Which sentence tells best what a game is?",
      "A young owl delivers letters before the sun rises",
      [
        "A deep and unique adventure with a huge open world",
        "It uses Godot and has pixel graphics",
      ],
      "It says who you are, what you do and what makes it hard. The others could be a thousand games.",
      1,
    ),
  ),
  task(
    [
      "Get a first plan from an idea",
      "Let the app read your idea, and correct what it guessed.",
      "Beginners forget parts such as menus, saving and sound. A list of the usual systems shows early how much work an idea is.",
      "A plan as a text file, and the development roadmap in the editor.",
    ],
    [
      "Make a plan",
      ["From an idea", "Your idea", "Make a plan"],
      [
        [
          "Open the tab From an idea. Write what the player does, the kind of game, and whether it is 2D or 3D.",
          "From an idea ▸ Your idea",
        ],
        [
          "Click Make a plan. It looks for words that it knows, and works without AI.",
          "From an idea ▸ Make a plan",
        ],
        [
          "Give the game a name, and choose your engine.",
          "From an idea ▸ Name of the game",
        ],
        [
          "Open Change the systems of this game, and switch off what you do not need.",
          "From an idea ▸ Change the systems of this game",
        ],
        [
          "Click Save the plan as text.",
          "From an idea ▸ Save the plan as text",
        ],
        [
          "Open the Development roadmap in the editor.",
          "From an idea ▸ Diagrams of this game",
          { see: "Columns of parts that you can move and mark as finished." },
        ],
      ],
      "Read the list of systems. Can you say for each one what it does in your game?",
      [
        [
          "The app found a kind of game that does not fit.",
          "Change Kind of game. The rest of the plan follows.",
        ],
        [
          "A system cannot be switched off.",
          "Another one needs it. The list tells which one, so switch that off first.",
        ],
      ],
      "The size of the game is only a rough guess. It counts systems, and says nothing about days or weeks.",
    ],
    quiz(
      "The plan contains quests, but your game has none. What do you do?",
      "Switch them off, because the plan is a guess",
      ["Build them, because the app found them", "Begin again with a new game"],
      "The app only knows words. You know the game.",
    ),
  ),
  task(
    [
      "Describe your players",
      "Write down three facts about your players, and what follows from them.",
      "A game that knows its players can decide quickly: how long a level is, how many buttons it needs, and what it leaves out.",
      "Three facts, three answers of the game, and a note about who it is not for.",
    ],
    [
      "Heading",
      ["Editor", "Add a part", "Heading"],
      [
        [
          "Begin a new diagram with the headings Our players and So the game has.",
          ADD,
        ],
        [
          "Below the first one, write three facts. Where do they play, with what, and what do they like?",
          ADD,
        ],
        ["Beside each fact, write what the game does about it.", ADD],
        [
          "Connect each fact with its answer.",
          PAPER,
          { see: "Every answer has a line." },
        ],
        ["Add a Note about who the game is not for.", ADD],
      ],
      "Take one feature of your game that is not in the diagram. Which fact does it belong to? If there is none, it may not be needed.",
      [
        [
          "The facts are wishes, such as “they love our game”.",
          "Write what is true without your game, too: they play on the bus, they have one free hand.",
        ],
        [
          "It says “everybody from 6 to 99”.",
          "Think of one person whom you know, and write about them.",
        ],
      ],
      "Do not guess when you can ask. Talk with three people who play similar games, and write down what they play, where and how long.",
    ],
    quiz(
      "Your players play on the bus. What follows from it?",
      "Levels are short, and can be stopped at any time",
      ["The game needs a bus in it", "Every level takes one hour"],
      "A fact about players is only useful when it changes something in the game.",
      1,
    ),
  ),
  task(
    [
      "Give goals for now, soon and later",
      "Plan a goal for ten seconds, one for a level and one for the whole game.",
      "A player without a goal stops. Small goals keep the hands busy, and large ones are a reason to come back tomorrow.",
      "Three goals that build on each other, each with its own reward.",
    ],
    [
      "Data",
      ["Editor", "Add a part", "Data"],
      [
        ["Begin a new diagram with the headings Now, Soon and Later.", ADD],
        [
          "Write one goal below each: for ten seconds, for one level, and for the whole game.",
          ADD,
        ],
        ["Connect them from small to large.", PAPER],
        [
          "Below each goal, add what the player gets. Use the shape Data, and give it a color.",
          PART + " ▸ Color",
        ],
        [
          "Connect each goal with its reward.",
          PAPER,
          { see: "Three goals with three rewards." },
        ],
      ],
      "Say it aloud: I do this now, to reach that soon, because I want this later. Does it sound like one game?",
      [
        [
          "All goals are large.",
          "Ask what the player wants to do in the next ten seconds. That is the goal for now.",
        ],
        [
          "The reward is only a number.",
          "Show it in the world as well: a window lights up, a door opens, somebody waves.",
        ],
      ],
    ],
    quiz(
      "Which one is a goal for now?",
      "Hit the next mailbox",
      ["Light up the whole town", "Finish all streets with three stars"],
      "Now means about ten seconds. The other ones need many of these small goals.",
    ),
  ),
  task(
    [
      "Draw the core loop",
      "Draw the four things that players do again and again.",
      "Players spend nearly all of their time in the core loop. If it is not fun, more levels do not help.",
      "A circle of four verbs, in which the last one helps with the first one.",
    ],
    [
      "Explanation",
      ["Editor", "Chosen part", "Explanation"],
      [
        ["Write four verbs into four parts, and place them in a circle.", ADD],
        ["Connect the first three lines in the order of the game.", PAPER],
        [
          "Draw the last line back to the beginning. Write on it how the end helps the next round.",
          LINE + " ▸ Text on the line",
          { see: "The circle is closed." },
        ],
        [
          "Choose the part that should be the most fun, and give it a color.",
          PART + " ▸ Color",
        ],
        ["Write in Explanation how it should feel.", PART + " ▸ Explanation"],
      ],
      "Follow the lines with your finger three times. Would you do it a fourth time? If not, one of the verbs is boring.",
      [
        [
          "The loop has nine parts.",
          "Take only what happens in every round. Menus, stories and shops do not belong here.",
        ],
        [
          "Nothing leads back to the beginning.",
          "Ask what the player has now that they did not have before: wind, coins, knowledge, a new place.",
        ],
      ],
      "Do the same with a game that you like. Its loop fits onto a small piece of paper, too.",
    ],
    quiz(
      "What closes a core loop?",
      "The end of a round helps with the next one",
      ["The credits of the game", "A second player"],
      "Without this line, each round stands alone, and there is no reason to go on.",
    ),
  ),
  task(
    [
      "Make losing a part of the loop",
      "Add an end to each round, and a way back from it.",
      "Without a risk, nothing is exciting. But a player who loses and gets nothing often closes the game.",
      "The loop asks a question in each round, and also a lost round leads back into the game.",
    ],
    [
      "Question",
      ["Editor", "Add a part", "Question"],
      [
        ["Open your core loop, and add a Question: can the round go on?", ADD],
        [
          "Remove the line that is in the way. Write: Disconnect Drop the letter from Earn wind.",
          WISH,
        ],
        [
          "Connect the question, and write yes on the line back into the loop.",
          LINE,
        ],
        ["Add the end of a round, and write no on the line to it.", LINE],
        [
          "Add what is different in the next try, and lead it back with a dashed line.",
          LINE + " ▸ Dashed line",
          { see: "No part is a dead end." },
        ],
      ],
      "Put a finger on the end of the round. Is there a way back to the beginning in two steps?",
      [
        [
          "The sentence was not understood.",
          "Use the names exactly as they stand in the diagram. Below the button are examples of what you can write.",
        ],
        [
          "After losing, the player has to repeat ten minutes.",
          "Let the round begin close to the place where it ended, or make the rounds shorter.",
        ],
      ],
    ],
    quiz(
      "A player lost. What keeps them in the game?",
      "A quick new try in which something is a little different",
      ["A long video about the mistake", "The main menu"],
      "The way back should take seconds, and the next try should not feel the same.",
      1,
    ),
  ),
  task(
    [
      "Sort your features",
      "Put every idea into one of three columns.",
      "Most games of beginners are never finished, because they become too large. Sorting costs one hour, and saves months.",
      "Three columns: must have, nice to have, and not now, each with its own color.",
    ],
    [
      "Color",
      ["Editor", "Chosen part", "Color"],
      [
        [
          "Begin a new diagram with the headings Must have, Nice to have and Not now.",
          ADD,
        ],
        [
          "Add the parts without which there is no game. Make them green.",
          PART + " ▸ Color",
        ],
        ["Add what makes it better. Make it yellow.", PART + " ▸ Color"],
        ["Add everything else to Not now, and make it red.", PART + " ▸ Color"],
        [
          "Choose the largest idea there, and write in Explanation why it has to wait.",
          PART + " ▸ Explanation",
          { see: "Three columns in three colors." },
        ],
      ],
      "Count. If Must have is the longest column, ask for each part: is it really no game without it?",
      [
        [
          "Everything is a must have.",
          "Imagine that you have to show the game in one week. What do you build first?",
        ],
        [
          "An idea was thrown away, and comes back every week.",
          "Write it into Not now. An idea that has a place stops asking.",
        ],
      ],
    ],
    quiz(
      "What does Must have mean?",
      "Without it, there is no game",
      ["It would be great to have", "Other games have it, too"],
      "Everything that is only great belongs into the second column.",
    ),
  ),
  task(
    [
      "Cut it down to a first version",
      "Find the smallest version that somebody can play from start to end.",
      "A small game that is finished teaches you more than a large one that is not. It can also grow later.",
      "One line that says what the first version is, and a PDF for the wall.",
    ],
    [
      "Save as PDF",
      ["Editor", "Files and draw.io", "Save as PDF"],
      [
        [
          "Open your features. Ask for each part whether a round can be played without it.",
          PAPER,
        ],
        ["Drag what can wait into the column Not now.", PAPER],
        [
          "Look for what is missing, such as an end. Write: Add Sunrise clock after One street.",
          WISH,
        ],
        ["Add a Note that says the first version in one line.", ADD],
        ["Click Save as PDF.", FILES, { see: "The app says Saved as PDF." }],
      ],
      "Play the first version in your head, from the start to the end of a round. Do you need anything that is not green?",
      [
        [
          "The first version has everything, only shorter.",
          "Take fewer kinds of things, and not only fewer things: one street, one kind of wind, no shop.",
        ],
        [
          "It has no end.",
          "Every version needs a way to win or to lose. Otherwise nobody can say whether it works.",
        ],
      ],
      "Write the date on the PDF. When you change the plan later, you can see what grew.",
    ],
    quiz(
      "What is a good first version?",
      "One street that can be played from start to end",
      ["Ten streets without an end", "A finished menu without a game"],
      "Small and complete is better than large and open. You can only test what can be played.",
      1,
    ),
  ),
  task(
    [
      "Draw the way through the screens",
      "Plan all screens and the buttons between them.",
      "Nobody praises a good menu, but everybody notices when there is no way back. On paper, that is repaired in seconds.",
      "A map of seven screens, in which every screen has a way out.",
    ],
    [
      "Input or screen",
      ["Editor", "Add a part", "Input or screen"],
      [
        ["Add one part for each screen, with the shape Input or screen.", ADD],
        [
          "Draw the way forward, and write the button on each line.",
          LINE + " ▸ Text on the line",
        ],
        [
          "Lead from the result to the next round, and not back to the title.",
          PAPER,
        ],
        ["Add the settings and a pause.", ADD],
        [
          "Check every screen, and draw the missing lines back.",
          PAPER,
          { see: "Two lines between the flight and the pause." },
        ],
      ],
      "Count the clicks from the start of the program to the first move of the player. Up to three are fine.",
      [
        [
          "A screen has a line in, but none out.",
          "This is a dead end. Add a button, and think of the key Escape and of the back button on phones.",
        ],
        [
          "The lines cross each other everywhere.",
          "Put the most used way in the middle, in one row, and everything else around it.",
        ],
      ],
      "Write on each line what the player really presses. These words are your buttons later, and translators will thank you.",
    ],
    quiz(
      "What do you check for every screen?",
      "Whether there is a way out of it",
      ["Whether it has a picture", "Whether it is blue"],
      "A dead end forces players to close the game.",
    ),
  ),
  task(
    [
      "Plan a level as a row of moments",
      "Teach, repeat, test, and let the player rest.",
      "Players learn a rule best when they first meet it without danger. A level that is hard all the time is as boring as an easy one.",
      "A plan of one level with colors for its difficulty, and a hidden way.",
    ],
    [
      "Dashed line",
      ["Editor", "Chosen line", "Dashed line"],
      [
        ["Add the start and the end of the level.", ADD],
        [
          "Add a moment that teaches one thing without danger, and then one that repeats it.",
          ADD,
        ],
        [
          "Add a hard moment with something new, and after it a quiet place.",
          ADD,
        ],
        [
          "Connect them, and read the colors from start to end.",
          PAPER,
          { see: "Green, yellow, red, and green again." },
        ],
        [
          "Add something hidden, and make the line to it dashed.",
          LINE + " ▸ Dashed line",
        ],
      ],
      "Cover the names, and look only at the colors. Do they go up and down? Then the level breathes.",
      [
        [
          "Two new things come at the same time.",
          "Players do not know then which one hit them. Teach one after the other.",
        ],
        [
          "The hidden way is needed to finish.",
          "Then it is not hidden, but unfair. Put only presents there.",
        ],
      ],
      "Before you build it with art, build this level from gray boxes. The course Level Design 101 goes on from here.",
    ],
    quiz(
      "When should players meet a danger for the first time?",
      "In a place where nothing bad can happen yet",
      ["At the end of the level", "In the dark, without a sign"],
      "First see it, then try it, and only then need it.",
      1,
    ),
  ),
  task(
    [
      "Plan a prototype with one question",
      "Decide what you want to know, and what the smallest test for it is.",
      "A prototype is not a small version of the game. It is the fastest way to an answer, and it may look terrible.",
      "A question, a test of a few hours, and a decision for each answer.",
    ],
    [
      "Start or end",
      ["Editor", "Add a part", "Start or end"],
      [
        [
          "Write the question that could end the project. For Night Post: is gliding fun?",
          ADD,
        ],
        [
          "Add the smallest thing that can answer it, and a note about what you leave out.",
          ADD,
        ],
        ["Add how you will know the answer, as a Question.", ADD],
        ["For yes, add what you build next.", ADD],
        [
          "For no, change one thing, and lead back to the question. Add a limit.",
          PAPER,
          { see: "Both answers lead somewhere." },
        ],
      ],
      "Could you build it in one day? If not, take something away until you can.",
      [
        [
          "The prototype has a menu and music.",
          "Neither of them answers the question. Take them out.",
        ],
        [
          "You decide after building how good it has to be.",
          "Write it down before. Later, you will like your own work too much.",
        ],
      ],
      "Do not build on the code of a prototype. Throw it away, and write it again with what you learned.",
    ],
    quiz(
      "What belongs into the first prototype of a gliding game?",
      "A gray box that glides over three roofs",
      ["The finished owl with all feathers", "A menu with settings"],
      "Only what answers the question. The box glides exactly as the owl will.",
    ),
  ),
  task(
    [
      "Test the rules on paper",
      "Write one round of your game as rules for paper, a coin and a die.",
      "Numbers and rules can be tested before there is a line of code. On paper, a change takes a second.",
      "Rules that somebody else can follow, and a PDF to print.",
    ],
    [
      "Text on the line",
      ["Editor", "Chosen line", "Text on the line"],
      [
        ["Add the start of the round: where does the coin stand?", ADD],
        ["Add what a player may do in one turn, with a number.", ADD],
        ["Ask what happens then, and add the answer for yes.", ADD],
        ["Add chance with a die, for all that the player cannot control.", ADD],
        [
          "Ask whether the round is over. Lead no back to the turn, and yes to the end.",
          PAPER,
          { see: "A loop with one way out." },
        ],
        ["Click Save as PDF. Print it, and play.", FILES],
      ],
      "Play five rounds, and write down the result of each. If all are the same, change one number, and play again.",
      [
        [
          "You explain the rules while others play.",
          "Then something is missing on the paper. Write it down, and let the next person read alone.",
        ],
        [
          "Two rules were changed at once.",
          "Now nobody knows which one helped. Change only one thing between two rounds.",
        ],
      ],
      "The ZIP above the steps has a board to print, board.svg. Quick reactions cannot be tested on paper. For rules, costs and chances it works very well.",
    ],
    quiz(
      "What can you test well on paper?",
      "Whether ten turns are enough to win",
      ["How a jump feels", "Whether the sound is too loud"],
      "Rules and numbers work on paper. Feeling and sound need a prototype on the computer.",
      1,
    ),
  ),
  task(
    [
      "Set milestones that can be played",
      "Divide the way to the release into parts that end with something to play.",
      "“Nearly done” can last for a year. A milestone that can be played is either there, or it is not.",
      "Five milestones in their order, with what can be played on each day.",
    ],
    [
      "Note",
      ["Editor", "Add a part", "Note"],
      [
        ["Begin with the end: add the release.", ADD],
        [
          "Add the way to it: a prototype, one whole level, all levels, and time to finish.",
          ADD,
        ],
        ["Add a Note beside each one: what can be played on this day?", ADD],
        ["Connect them in their order.", PAPER],
        [
          "Choose what goes first when time gets short, and write it into its Explanation.",
          PART + " ▸ Explanation",
          { see: "One milestone in another color." },
        ],
      ],
      "Read only the notes. Could you invite somebody to each of them, and let them play?",
      [
        [
          "A milestone says “program the inventory”.",
          "That is a task. Say what a player can do with it: carry three things, and use them.",
        ],
        [
          "There is no time to finish between the last level and the release.",
          "Sound, menus, settings and errors need about as long as you fear. Give them a milestone of their own.",
        ],
      ],
    ],
    quiz(
      "Which one is a good milestone?",
      "One night can be played from start to end",
      ["The code is nearly done", "I worked for 20 hours"],
      "Everybody can check it by playing. The others only sound like progress.",
    ),
  ),
  task(
    [
      "Guess the time, and add room",
      "Divide a milestone into small pieces, add them up, and add half.",
      "Everybody guesses too little, also after 20 years. Who writes down guess and truth gets better with each game.",
      "A milestone with hours and weeks, and the first one marked as finished.",
    ],
    [
      "This part is finished in my game",
      ["Editor", "Chosen part", "This part is finished in my game"],
      [
        [
          "Choose the next milestone. Write into its Explanation the pieces, each with its hours.",
          PART + " ▸ Explanation",
        ],
        [
          "Add them up, add half of it, and write the sum into the note.",
          PART + " ▸ Text",
        ],
        [
          "Divide by your free hours in a week, and write the weeks into the name.",
          WISH,
        ],
        [
          "Mark a milestone as finished when it can be played.",
          PART,
          { see: "A green check mark, and the app counts it." },
        ],
        [
          "Write beside your guess how long it really took.",
          PART + " ▸ Explanation",
        ],
      ],
      "Is one piece longer than four hours? Then you do not know yet what it is made of. Divide it again.",
      [
        [
          "The plan has 40 hours a week, beside school or work.",
          "Look at the last two weeks. How many hours did you really have? Take this number.",
        ],
        [
          "You are late, and want to work at night.",
          "Take something out of the plan instead. That is why you decided before what goes first.",
        ],
      ],
      "The numbers of Night Post are an example. Yours will be different, and that is fine.",
    ],
    quiz(
      "The pieces add up to 12 hours. What do you write into the plan?",
      "18 hours, with room for surprises",
      ["12 hours, exactly as counted", "6 hours, to be faster"],
      "Something unexpected happens in every project. Half of the time on top is a good beginning.",
      1,
    ),
  ),
  task(
    [
      "Prepare a test with people",
      "Plan what you want to find out, what you say, and what you ask.",
      "You know your game too well to see its mistakes. Somebody who has never seen it finds them in five minutes.",
      "A plan for a test of ten minutes, with three open questions.",
    ],
    [
      "Name of the diagram",
      ["Editor", "Name of the diagram"],
      [
        ["Write the one question that this test should answer.", ADD],
        ["Add what you say before: I test the game, and not you.", ADD],
        ["Add the test itself: watch, and say nothing.", ADD],
        ["Add what you write down: what they did, and where.", ADD],
        [
          "Add three open questions for the end, as notes.",
          ADD,
          { see: "No question can be answered with yes." },
        ],
      ],
      "Do the test with one person. If you helped them, write down where. That is the first place to repair.",
      [
        [
          "You ask: did you like it?",
          "Friends say yes. Ask what they tried to do, and where they were lost.",
        ],
        [
          "You explain the controls at the beginning.",
          "Then you test your explanation. Let the game explain itself.",
        ],
      ],
      "Ask before you film or record somebody, and do not write down names. For children, ask their parents.",
    ],
    quiz(
      "A tester is lost for a minute. What do you do?",
      "Wait, and write down the place",
      ["Show them the right way at once", "End the test"],
      "Your players will be alone later. This minute is the most important one of the test.",
    ),
  ),
  task(
    [
      "Change the plan after a test",
      "Turn what you saw into one small change, and put it into the plan.",
      "Testers feel well that something is wrong, but they seldom know why. Finding the reason is your part.",
      "A diagram from seeing to changing, and milestones with one new part.",
    ],
    [
      "Open a draw.io file",
      ["Editor", "Files and draw.io", "Open a draw.io file"],
      [
        ["Begin a new diagram with the headings Seen, Why and Change.", ADD],
        ["Add what you saw, and then why it happened.", ADD],
        ["Add the smallest change that removes the reason.", ADD],
        [
          "Add a wish of a tester, and decide with your list whether it fits. Save the diagram.",
          FILES + " ▸ Save as .drawio",
        ],
        [
          "Open your milestones, and add the change with a sentence.",
          WISH,
          { see: "A new part after the milestone." },
        ],
        ["Save the plan again.", FILES + " ▸ Save as .drawio"],
      ],
      "Test the change with somebody new. The first person knows the place already.",
      [
        [
          "One person did not like something, and you changed everything.",
          "Wait until you see the same thing with two or three people.",
        ],
        [
          "The change makes the game easier, but the reason is still there.",
          "Ask “why” once more. They hit the tower, because they cannot see the wind.",
        ],
      ],
      "The notes in the video are an example, and not a real test. Use your own ones.",
    ],
    quiz(
      "Three players hit the same tower. What do you look for first?",
      "The reason why they hit it",
      ["A way to remove the tower", "Better players"],
      "When you know the reason, the change is often smaller than you feared.",
      1,
    ),
  ),
];

export default Object.fromEntries(
  Array.from({ length: tasks.length / 2 }, (_, i) => [
    `plan-your-game-${i + 1}`,
    { ...tasks[i * 2], second: tasks[i * 2 + 1] },
  ]),
);
