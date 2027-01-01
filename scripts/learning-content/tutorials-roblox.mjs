// Tutorials: Roblox Studio Starter. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Roblox Studio on 1 January 2027 and filmed
// (scripts/videos/roblox). The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./roblox-starter.mjs";

const D = "https://create.roblox.com/docs/";
const PLAY = "Top bar ▸ Play (F5)";
const settings = (name) => "Properties ▸ " + name;
const scriptIn = (name) => `Explorer ▸ ${name} ▸ Script`;
const pre = [
  "Roblox Studio for Windows or Mac, and the place of this task. You can download it above the steps",
  "A Roblox account to sign in to Studio. It is free, and nothing is published in this course",
];
/** Lines of a script. Studio shows tabs; four spaces read better on a phone. */
const code = (text, first, last = first) => {
  const rows = text.split("\n");
  const a = first ? rows.findIndex((row) => row.includes(first)) : 0;
  const b = first
    ? rows.findIndex((row, n) => n >= a && row.includes(last))
    : rows.length - 1;
  if (a < 0 || b < 0) throw Error(`Not in the script: ${first} … ${last}`);
  return {
    code: [
      "luau",
      rows
        .slice(a, b + 1)
        .join("\n")
        .replaceAll("\t", "    "),
    ],
  };
};
const guide = (name, at, docs, steps, check, mistakes, notes) => ({
  ...{ name, at: [at], panel: at[0], docs: D + docs, steps, check, mistakes },
  ...(notes ? { notes } : {}),
});
const task = ([title, goal, why, result], roblox, q) => ({
  ...{ task: title, goal, why, result, engines: ["roblox"], pre, roblox, q },
});

const counted = c.coins(true, false);
const shiny = c.coins(true, true);

const tasks = [
  task(
    [
      "Your first place",
      "Open a place, make its floor green, and walk around in it.",
      "A place is one world of a Roblox game. Once you can look around, select something and press Play, you can follow every other lesson.",
      "A green world in which your character can walk.",
    ],
    guide(
      "Color",
      ["Properties", "Appearance", "Color"],
      "studio/setup",
      [
        [
          "Open Roblox Studio, and choose the template Baseplate, or open the place of this task.",
          "Start page ▸ Baseplate",
          { see: "A large floor, and a pad on which players appear." },
        ],
        [
          "Look around. Hold the right mouse button to turn, and fly with W, A, S and D.",
          "3D view",
        ],
        [
          "Click the floor. Properties shows its settings. Click the value of Color, and choose a green.",
          settings("Color"),
          { see: "The floor is green." },
        ],
        [
          "Press Play. Walk with W, A, S and D, and jump with Space.",
          PLAY,
          { see: "Your character stands on the pad." },
        ],
        [
          "Press Stop. What you change during the game is gone afterwards, so always stop first.",
          "Top bar ▸ Stop (Shift+F5)",
        ],
      ],
      "Walk to the edge of the green floor. How long does it take? This is how large your world can be.",
      [
        [
          "I do not see Properties or the Explorer.",
          "Press Explorer and Properties at the top right of the tab Home.",
        ],
        [
          "My change is gone.",
          "You have changed it while the game was running. Press Stop, and do it again.",
        ],
      ],
    ),
    quiz(
      "You change a color while the game runs, and press Stop. What happens?",
      "The old color comes back",
      ["The new color stays", "The place is closed"],
      "Studio puts everything back to how it was before the test.",
      5,
    ),
  ),
  task(
    [
      "Your first platform",
      "Add a part, and set its name, size, place and color.",
      "Everything in Roblox is built from parts: houses, cars, mountains. Whoever can place one exactly can build all of them.",
      "A platform onto which you can jump.",
    ],
    guide(
      "Part",
      ["Home", "Part"],
      "parts",
      [
        [
          "Press Part in the tab Home.",
          "Home ▸ Part",
          { see: "A grey block." },
        ],
        [
          "Change its Name to Platform1. Scripts will look for exactly this name.",
          settings("Name"),
        ],
        [
          "Set Size to 8, 1, 8, and Position to 0, 1.5, -18. Press Enter after each one.",
          settings("Size and Position"),
          { see: "A flat block in front of the pad." },
        ],
        [
          "Press Anchor, so that it cannot fall. Then choose a light brown as its Color.",
          "Home ▸ Anchor",
        ],
        ["Press Play, and jump onto it. Then stop.", PLAY],
      ],
      "Switch Anchored off once, and press Play. What happens? Switch it on again.",
      [
        [
          "The platform falls down.",
          "It is not anchored. Select it, and press Anchor.",
        ],
        [
          "I cannot jump onto it.",
          "Look at Position. The second number is the height. 1.5 is right.",
        ],
      ],
      "Roblox measures in studs. A character is about 5 studs high.",
    ),
    quiz(
      "What does Anchor do?",
      "It holds the part where it is",
      ["It makes the part heavier", "It hides the part"],
      "Without it, gravity pulls the part down as soon as the game starts.",
      4,
    ),
  ),
  task(
    [
      "Steps into the sky",
      "Copy your platform two times, and make a way out of it.",
      "A game like this is called an obby, from obstacle course. Its fun comes from distances: not too near, and not too far.",
      "Three steps that can be climbed.",
    ],
    guide(
      "Position",
      ["Properties", "Transform", "Position"],
      "parts",
      [
        [
          "Select Platform1, and press Ctrl+D (Cmd+D on a Mac). The copy lies exactly in the same place.",
          "3D view ▸ Platform1",
        ],
        [
          "Name the copy Platform2, and set its Position to 0, 4.5, -30.",
          settings("Name and Position"),
        ],
        [
          "Copy it again. Name this one Platform3, and set its Position to 0, 7.5, -42.",
          settings("Name and Position"),
        ],
        [
          "Press Play, and climb to the top.",
          PLAY,
          { see: "Each step is 3 studs higher than the one before." },
        ],
      ],
      "Move Platform3 further away until you just cannot reach it. Now you know how far a player can jump. Set it back.",
      [
        [
          "I see only one platform.",
          "The copy lies inside of the first one. Change its Position.",
        ],
        [
          "I always fall down.",
          "Begin to run earlier, and jump at the edge. It is a question of practice.",
        ],
      ],
    ),
    quiz(
      "A character jumps a little more than 7 studs high. Which step is good for beginners?",
      "3 studs",
      ["7 studs", "12 studs"],
      "A beginner needs some room for mistakes. Harder steps can come later.",
      4,
    ),
  ),
  task(
    [
      "Wood and evening sun",
      "Give the platforms a material, and choose the time of the day.",
      "The same way can look like a garden or like a factory. Material and light decide, and both take only a minute.",
      "Wooden steps in the light of the late afternoon.",
    ],
    guide(
      "Material",
      ["Properties", "Appearance", "Material"],
      "parts/materials",
      [
        [
          "Select Platform1, and try some materials, such as Ice and Grass.",
          settings("Material"),
        ],
        [
          "Choose WoodPlanks for all three platforms. Hold Shift to select several parts at once.",
          settings("Material"),
        ],
        [
          "Select Lighting in the Explorer. ClockTime is the hour of the day. Try 6 and 0.",
          "Explorer ▸ Lighting ▸ ClockTime",
        ],
        [
          "Set ClockTime to 16.5.",
          settings("ClockTime"),
          { see: "Softer light and longer shadows." },
        ],
        ["Press Play, and look at your world.", PLAY],
      ],
      "Make a picture of your world at 8, 12 and 20 o'clock. Which one fits to your idea?",
      [
        [
          "It is completely dark.",
          "ClockTime is near 0 or 24. This is midnight.",
        ],
        [
          "The floor became wooden, too.",
          "It was still selected. Press Ctrl+Z, and select only the platforms.",
        ],
      ],
    ),
    quiz(
      "Where do you find the hour of the day?",
      "In Lighting",
      ["In the Baseplate", "In the SpawnLocation"],
      "Lighting holds the sun, the sky and the fog of the whole place.",
      3,
    ),
  ),
  task(
    [
      "Your first script",
      "Write a script that prints a message, and lets a platform change its color.",
      "Scripts make a place do something. And a printed message is the quickest way to find out whether a script runs at all.",
      "A platform that blinks, and a message in Output.",
    ],
    guide(
      "Script",
      ["Home", "Script"],
      "scripting",
      [
        [
          "Select ServerScriptService in the Explorer, and press Script.",
          scriptIn("ServerScriptService"),
          { see: "The editor opens with one example line." },
        ],
        [
          "Name it Blink, and delete the example line. Find the platform, and print a message.",
          "Script editor ▸ Blink",
          code(c.blink, "local platform", "print"),
        ],
        [
          "Write the loop. task.wait makes a pause. Without it, Studio would freeze.",
          "Script editor ▸ Blink",
          code(c.blink, "while true", "end"),
        ],
        [
          "Press Play, and look at the first platform.",
          PLAY,
          { see: "Pink, yellow, pink, yellow." },
        ],
        [
          "Open Output in the menu Window, and find your message. Then stop.",
          "Window ▸ Output",
          { see: "Hello from my first script" },
        ],
      ],
      "Change the 1 in both lines to 0.3. Then choose two colors of your own.",
      [
        [
          "Output says: Infinite yield possible.",
          "The script cannot find the platform. Its name has to be exactly Platform1.",
        ],
        [
          "Studio does not answer any more.",
          "task.wait is missing in the loop. Close Studio, open it again, and add the line.",
        ],
      ],
      "Roblox scripts are written in Luau. The course Luau for Beginners explains the whole language.",
    ),
    quiz(
      "What does task.wait(1) do in a loop?",
      "It gives the game a pause of one second",
      ["It ends the loop after one round", "It makes the loop faster"],
      "A loop without a pause never lets the game do anything else.",
      3,
    ),
  ),
  task(
    [
      "A platform that moves",
      "Let the blue platform go to and fro.",
      "Things that move ask the player for the right moment. So one moving platform makes more game than ten that stand still.",
      "A way to the island, for those who can wait.",
    ],
    guide(
      "TweenService",
      ["Script editor", "Mover", "TweenService"],
      "reference/engine/classes/TweenService",
      [
        [
          "Look behind Platform3. The blue Mover and an island are there already.",
          "3D view",
        ],
        [
          "Click Mover, and press Script. This script lies inside of the part.",
          scriptIn("Mover"),
        ],
        [
          "Get TweenService. script.Parent is the part that the script lies in.",
          "Script editor ▸ Mover",
          code(c.mover, "local TweenService", "local mover"),
        ],
        [
          "Write down the time and the goal, and start it. -1 repeats it for ever, and true brings it back.",
          "Script editor ▸ Mover",
          code(c.mover, "-- 3 seconds", "TweenService:Create"),
        ],
        [
          "Press Play, and watch it. Then try to get over to the island.",
          PLAY,
          {
            see: "It slides to the right and back, and slows down at both ends.",
          },
        ],
      ],
      "Change Sine to Linear, and to Bounce. Which one can a player read best?",
      [
        [
          "I slide off the platform.",
          "It does not carry you. Walk along with it, and jump in the middle.",
        ],
        [
          "Nothing moves.",
          "The script has to lie inside of Mover. Look in the Explorer, and drag it there.",
        ],
      ],
    ),
    quiz(
      "A script lies inside of the part Door. What is script.Parent?",
      "The part Door",
      ["The player", "The whole workspace"],
      "Parent is whatever is one step above in the Explorer.",
      3,
    ),
  ),
  task(
    [
      "A coin to take",
      "Make a golden ball that disappears when a player touches it.",
      "When a player touches this, do that: coins, doors, traps and goals all work with these few lines.",
      "One coin in front of the first platform.",
    ],
    guide(
      "Touched",
      ["Script editor", "Coin", "Touched"],
      "reference/engine/classes/BasePart",
      [
        [
          "Press the small arrow beside Part, and choose Sphere. Call it Coin, and set its Position to 0, 3, -9.",
          "Home ▸ Part ▸ Sphere",
        ],
        [
          "Set Size to 2, 2, 2, and choose a golden Color.",
          settings("Size and Color"),
        ],
        [
          "Press Anchor, and switch CanCollide off, so that players can walk through it.",
          settings("CanCollide"),
        ],
        [
          "With Coin selected, press Script, and write this.",
          scriptIn("Coin"),
          code(c.coin),
        ],
        [
          "Look at the middle: GetPlayerFromCharacter asks whether a player has touched the coin. It could also be a falling block.",
          "Script editor ▸ Coin",
          code(c.coin, "local player =", "coin:Destroy"),
        ],
        ["Press Play, and walk into it.", PLAY, { see: "The coin is gone." }],
      ],
      "Open Output, and look for Coin collected.",
      [
        [
          "The coin falls through the floor.",
          "It is not anchored. With CanCollide off, nothing else holds it.",
        ],
        [
          "Nothing happens.",
          "Look whether the script lies inside of Coin, and whether the last line is there.",
        ],
      ],
    ),
    quiz(
      "Why does the script ask for a player first?",
      "Other things can touch the coin, too",
      ["Coins are only for one player", "Otherwise Touched does not work"],
      "Each part that comes near calls Touched, also a stone.",
      5,
    ),
  ),
  task(
    [
      "One script for all coins",
      "Let a single script take care of five coins.",
      "Five copies of a script are five places for the same mistake. With a loop, one script is enough, also for a hundred coins.",
      "Coins on the whole way.",
    ],
    guide(
      "GetChildren",
      ["Script editor", "Coins", "GetChildren"],
      "reference/engine/classes/Instance",
      [
        [
          "Delete the old coin. The folder Coins has five new ones, without scripts.",
          "Explorer ▸ Workspace ▸ Coins",
        ],
        [
          "Make a script with the name Coins in ServerScriptService. It finds the folder first.",
          scriptIn("ServerScriptService"),
          code(c.coins(false, false), "local Players", "local folder"),
        ],
        [
          "Write the function prepare. It does for any coin what the old script did for one.",
          "Script editor ▸ Coins",
          code(c.coins(false, false), "local function prepare", "end)"),
        ],
        [
          "Call it once for each coin in the folder.",
          "Script editor ▸ Coins",
          code(c.coins(false, false), "for _, coin", "prepare(coin)"),
        ],
        [
          "Press Play, and collect on your way up.",
          PLAY,
          { see: "Each coin disappears when you touch it." },
        ],
      ],
      "Copy a coin inside of the folder, move it, and play. The script does not need a single new line.",
      [
        [
          "A new coin cannot be taken.",
          "It lies outside of the folder Coins. Drag it into the folder.",
        ],
        [
          "Output says that Coins is not a valid member.",
          "The folder has another name. WaitForChild needs it exactly.",
        ],
      ],
    ),
    quiz(
      "You want to have fifty coins. How many scripts do you need?",
      "One",
      ["Fifty", "Five"],
      "The loop goes through everything in the folder.",
      4,
    ),
  ),
  task(
    [
      "The leaderboard",
      "Show the coins of each player in the list at the top right.",
      "Everybody can see this list, so it makes a game out of collecting. Roblox draws it for you if you use the right name.",
      "Your name with the number 0.",
    ],
    guide(
      "leaderstats",
      ["Game view", "Leaderboard"],
      "players/leaderboards",
      [
        [
          "Make a script with the name Leaderboard in ServerScriptService.",
          scriptIn("ServerScriptService"),
        ],
        [
          "For each new player, make a folder. It must be called leaderstats, in small letters.",
          "Script editor ▸ Leaderboard",
          code(c.board(false), "local function", "leaderstats.Parent"),
        ],
        [
          "Put an IntValue into it. Its name is the title of the column. Connect the function at the end.",
          "Script editor ▸ Leaderboard",
          code(c.board(false), "local coins", "Players.PlayerAdded"),
        ],
        [
          "Press Play. The key Tab shows and hides the list.",
          PLAY,
          { see: "Your name, and 0 below Coins." },
        ],
      ],
      "Change the name Coins to Stars, and look. Then change it back, because the next task needs it.",
      [
        [
          "There is no list.",
          "Look at the name leaderstats. One capital letter is enough to hide it.",
        ],
        [
          "I see only my name.",
          "The IntValue has no Parent. Look at the line with coins.Parent.",
        ],
      ],
    ),
    quiz(
      "Which name does the folder need?",
      "leaderstats",
      ["Leaderboard", "LeaderStats"],
      "Roblox looks for exactly this name.",
      2,
    ),
  ),
  task(
    [
      "Count each coin once",
      "Add one point for each coin that a player takes.",
      "Points tell players that they are on the right way. And a small trick makes sure that nobody gets two points for one coin.",
      "A number that grows with each coin.",
    ],
    guide(
      "coins.Value",
      ["Script editor", "Coins", "Value"],
      "reference/engine/classes/IntValue",
      [
        [
          "Open the script Coins with a double click.",
          "Explorer ▸ ServerScriptService ▸ Coins",
        ],
        [
          "Add 1 to the Coins of this player.",
          "Script editor ▸ Coins",
          code(counted, "if player and", "coin:Destroy"),
        ],
        [
          "Look at coin.Parent. Both feet can touch a coin in the same moment. After Destroy, it has no Parent any more, so it counts only once.",
          "Script editor ▸ Coins",
        ],
        [
          "Press Play, and take the coins on your way.",
          PLAY,
          { see: "The list shows 4 on the third platform." },
        ],
      ],
      "Make one coin worth 5: put it into the folder as a larger ball, and ask for coin.Size.X in the script.",
      [
        [
          "Output says: attempt to index nil with Coins.",
          "The script Leaderboard is missing, or its folder has another name.",
        ],
        [
          "I get two points for a coin.",
          "Look whether and coin.Parent is there.",
        ],
      ],
    ),
    quiz(
      "What does coins.Value += 1 mean?",
      "Take the old number, and add 1",
      ["Set the number to 1", "Make a new coin"],
      "It is a shorter way to write coins.Value = coins.Value + 1.",
      2,
    ),
  ),
  task(
    [
      "The floor is lava",
      "Let players begin again when they fall.",
      "Without a danger, nobody has to be careful. With lava below, the same jump suddenly makes your heart beat.",
      "A glowing red field under your way.",
    ],
    guide(
      "Neon",
      ["Properties", "Appearance", "Material"],
      "reference/engine/classes/Humanoid",
      [
        ["Add a part, call it Lava, and anchor it.", "Home ▸ Part"],
        [
          "Set Size to 60, 0.5, 84, and Position to 0, 0.25, -54.",
          settings("Size and Position"),
        ],
        [
          "Choose a red Color, and the Material Neon.",
          settings("Material"),
          { see: "The field glows." },
        ],
        [
          "Press Script, and write this. A Humanoid is the part of a character that has health.",
          scriptIn("Lava"),
          code(c.lava),
        ],
        [
          "Press Play, and step on it once.",
          PLAY,
          { see: "Your character falls apart, and comes back on the pad." },
        ],
      ],
      "Play three rounds. Where do you fall most often? This is where your way is too hard, or just right.",
      [
        [
          "I can walk on the lava.",
          "The script has to lie inside of Lava. Look in the Explorer.",
        ],
        [
          "I die on the start pad.",
          "The lava is too long, or lies too far in front. Look at Size and Position.",
        ],
      ],
    ),
    quiz(
      "What happens when Health of a Humanoid becomes 0?",
      "The character falls apart, and begins again",
      ["The player has to leave the game", "The lava disappears"],
      "After a few seconds, Roblox puts a new character on the start pad.",
      4,
    ),
  ),
  task(
    [
      "A checkpoint",
      "Let players come back to the third platform after they were there.",
      "Losing everything hurts once, and then people leave. A checkpoint says: what you have done counts.",
      "A white pad that turns blue, and remembers you.",
    ],
    guide(
      "CharacterAdded",
      ["Script editor", "Checkpoint", "CharacterAdded"],
      "reference/engine/classes/Player",
      [
        ["Look at Platform3. A flat white pad lies on it.", "3D view"],
        [
          "Click Checkpoint, and press Script. Remember who was here, and show it with a color.",
          scriptIn("Checkpoint"),
          code(c.checkpoint, "local Players", "end)"),
        ],
        [
          "CharacterAdded happens after each new start. Whoever is in the list gets a place above the checkpoint.",
          "Script editor ▸ Checkpoint",
          code(c.checkpoint, "Players.PlayerAdded", "character:PivotTo"),
        ],
        [
          "Press Play. Touch the pad, jump into the lava, and wait.",
          PLAY,
          { see: "You wake up on Platform3." },
        ],
      ],
      "Ask a friend to play without the checkpoint, and then with it. How long do they play each time?",
      [
        [
          "I still begin at the start.",
          "Did the pad turn blue? If not, you have not touched it. Walk over its middle.",
        ],
        [
          "I fall through the platform when I come back.",
          "Make the 4 in Vector3.new(0, 4, 0) a little larger.",
        ],
      ],
    ),
    quiz(
      "Where does a good checkpoint stand?",
      "Behind a hard part",
      ["Directly beside the start", "Only at the very end"],
      "It rewards something that was difficult, and saves the way before it.",
      1,
    ),
  ),
  task(
    [
      "Stars and a sound",
      "Let each coin answer with a small celebration.",
      "A coin that only disappears is sad. Half a second of light and a tone tell the player: well done.",
      "Golden stars wherever a coin was.",
    ],
    guide(
      "ParticleEmitter",
      ["Script editor", "Coins", "sparkle"],
      "effects/particle-emitters",
      [
        [
          "Open the script Coins, and get Debris. It removes things after a while.",
          "Script editor ▸ Coins",
          code(shiny, "local Debris"),
        ],
        [
          "Write sparkle. An Attachment is a place without a body, and a ParticleEmitter on it throws stars.",
          "Script editor ▸ Coins",
          code(shiny, "local function sparkle", "stars.Parent"),
        ],
        [
          "Add a Sound at the same place. After 0.3 seconds the stars stop, and after 2 everything is removed.",
          "Script editor ▸ Coins",
          code(shiny, "local sound", "Debris:AddItem"),
        ],
        [
          "Call sparkle before the coin is destroyed, because it still knows its place.",
          "Script editor ▸ Coins",
          code(shiny, "player.leaderstats", "coin:Destroy"),
        ],
        [
          "Press Play, and collect.",
          PLAY,
          { see: "Stars fly in all directions, and you hear a tone." },
        ],
      ],
      "Change Speed to 30, and Rate to 400. When is it too much?",
      [
        [
          "I see no stars.",
          "stars.Parent has to be the last line about the stars, and spot needs its Parent.",
        ],
        [
          "The stars fly for ever.",
          "task.delay with stars.Enabled = false is missing.",
        ],
      ],
    ),
    quiz(
      "Why does Debris remove the spot after two seconds?",
      "Otherwise invisible things would pile up",
      ["So that the coin comes back", "So that the sound gets louder"],
      "After a hundred coins, there would be a hundred forgotten places with sounds.",
      3,
    ),
  ),
  task(
    [
      "A pad that makes fast",
      "Give players three seconds of high speed.",
      "A gift with an end is more exciting than one that stays. Players plan their way around it.",
      "A violet pad that everybody wants to use.",
    ],
    guide(
      "WalkSpeed",
      ["Script editor", "SpeedPad", "WalkSpeed"],
      "reference/engine/classes/Humanoid",
      [
        [
          "Click the violet SpeedPad beside the start, and press Script.",
          scriptIn("SpeedPad"),
        ],
        [
          "Look for a Humanoid with the usual speed of 16, and give it 40.",
          "Script editor ▸ SpeedPad",
          code(c.boost, "pad.Touched", "WalkSpeed = 40"),
        ],
        [
          "Wait for three seconds, and set it back.",
          "Script editor ▸ SpeedPad",
          code(c.boost, "task.wait(3)", "end)"),
        ],
        [
          "Press Play, and run over the pad.",
          PLAY,
          { see: "You run more than twice as fast, and then as usual again." },
        ],
      ],
      "Try JumpHeight instead of WalkSpeed, with 7.2 and 20. Now it is a trampoline.",
      [
        [
          "The speed never goes back.",
          "The line after task.wait is missing, or has another number than 16.",
        ],
        [
          "It works only once.",
          "WalkSpeed has to be exactly 16 again. Look at the last number.",
        ],
      ],
    ),
    quiz(
      "Why does the script ask for WalkSpeed == 16?",
      "So the gift does not begin again with each step on the pad",
      [
        "So that slow players get nothing",
        "Because 16 is the number of the pad",
      ],
      "Touched happens many times. Only the first one counts, until the speed is back.",
      2,
    ),
  ),
  task(
    [
      "The golden gate",
      "Let players win when they bring five coins to the gate.",
      "A goal turns a way into a game. And the five coins make sure that nobody runs past everything.",
      "You made it! on the screen of the winner.",
    ],
    guide(
      "SetAttribute",
      ["Script editor", "Gate", "SetAttribute"],
      "studio/properties",
      [
        [
          "Look at the island. Click the golden Gate, and press Script.",
          scriptIn("Gate"),
        ],
        [
          "Whoever has at least five coins gets an attribute with the name Won.",
          "Script editor ▸ Gate",
          code(c.gate),
        ],
        [
          "Open StarterGui and Finish in the Explorer. Point at Words, press ⊕, and choose LocalScript. It runs on the computer of each player.",
          "Explorer ▸ StarterGui ▸ Finish ▸ Words ▸ LocalScript",
        ],
        [
          "Wait until Won changes, and then show the words.",
          "Script editor ▸ Words",
          code(c.message),
        ],
        [
          "Press Play. Take all five coins, and go through the gate.",
          PLAY,
          { see: "You made it!" },
        ],
      ],
      "Go to the gate with only four coins. Nothing may happen.",
      [
        [
          "The words never come.",
          "Count your coins. The fifth one is on the island, on the right.",
        ],
        [
          "The words are there from the start.",
          "Select Words, and switch Visible off.",
        ],
      ],
      "The server decides who has won, and the computer of the player only shows it. So nobody can cheat here.",
    ),
    quiz(
      "Why is the text shown by a LocalScript?",
      "Each player has a screen of their own",
      ["Scripts cannot write texts", "It is faster to type"],
      "Only the winner should see the words, and not everybody in the game.",
      3,
    ),
  ),
  task(
    [
      "Your whole game",
      "Add the time to the leaderboard, play everything, and save it.",
      "One number makes people try again: the time. Nobody asks them to, and they do it all the same.",
      "A complete small game with a start, a danger and a goal.",
    ],
    guide(
      "Time",
      ["Script editor", "Leaderboard", "Time"],
      "players/leaderboards",
      [
        [
          "Open the script Leaderboard.",
          "Explorer ▸ ServerScriptService ▸ Leaderboard",
        ],
        [
          "Add a second IntValue with the name Time.",
          "Script editor ▸ Leaderboard",
          code(c.board(true), "local seconds", "seconds.Parent"),
        ],
        [
          "Count the seconds until the player has won, or has left the game.",
          "Script editor ▸ Leaderboard",
          code(c.board(true), "while player.Parent", "seconds.Value += 1"),
        ],
        [
          "Press Play, and go the whole way. Write down your time.",
          PLAY,
          { see: "The time stops when the words come." },
        ],
        [
          "Press Stop, and save your game on your computer.",
          "File ▸ Save to File",
        ],
      ],
      "Let two friends play on your computer, and only watch. Then change one thing that was not clear.",
      [
        [
          "The time goes on after the goal.",
          "The attribute has to be called Won in both scripts.",
        ],
        [
          "Time stays at 0.",
          "The loop has to come after seconds.Parent, and inside of onPlayerAdded.",
        ],
      ],
      "Publishing is a step of its own. It needs your account, and a new game stays private until you change that.",
    ),
    quiz(
      "A player leaves the game while the time is running. What ends the loop?",
      "player.Parent is empty then",
      ["The loop never ends", "task.wait notices it"],
      "Whoever has left is no longer in Players, so the condition is false.",
      3,
    ),
  ),
];

export default lessonsOf("roblox-studio-starter", tasks);
