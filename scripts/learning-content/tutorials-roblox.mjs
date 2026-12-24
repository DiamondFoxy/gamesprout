// Tutorials: Roblox Studio Starter. Every lesson here is for Roblox Studio only.
// Shorthand is documented in common.mjs. Menus, panels and scripts were checked
// in the official documentation and in Roblox Studio itself on 25 December 2026.
const D = "https://create.roblox.com/docs/";
const EXPLORER = ["Window", "Explorer"];
const PROPERTIES = ["Window", "Properties"];
const insert = (parent) => ["Explorer", parent, "⊕", "Script"];

const hello = `local Workspace = game:GetService("Workspace")
local platform = Workspace:WaitForChild("Platform1")

print("Hello from my first script")

while true do
	platform.Color = Color3.fromRGB(80, 200, 120)
	task.wait(1)
	platform.Color = Color3.fromRGB(240, 120, 80)
	task.wait(1)
end`;
const coin = `local Players = game:GetService("Players")
local coin = script.Parent

local function onTouched(otherPart)
	local player = Players:GetPlayerFromCharacter(otherPart.Parent)
	if player then
		print("Coin collected")
		coin:Destroy()
	end
end

coin.Touched:Connect(onTouched)`;
const board = `local Players = game:GetService("Players")

local function onPlayerAdded(player)
	local leaderstats = Instance.new("Folder")
	leaderstats.Name = "leaderstats"
	leaderstats.Parent = player

	local coins = Instance.new("IntValue")
	coins.Name = "Coins"
	coins.Value = 0
	coins.Parent = leaderstats
end

Players.PlayerAdded:Connect(onPlayerAdded)`;
const scoringCoin = `local Players = game:GetService("Players")
local coin = script.Parent

local function onTouched(otherPart)
	local player = Players:GetPlayerFromCharacter(otherPart.Parent)
	local leaderstats = player and player:FindFirstChild("leaderstats")
	local coins = leaderstats and leaderstats:FindFirstChild("Coins")
	if coins then
		coin:Destroy()
		coins.Value += 1
	end
end

coin.Touched:Connect(onTouched)`;
const lava = `local Players = game:GetService("Players")
local lava = script.Parent

local function onTouched(otherPart)
	local character = otherPart.Parent
	local player = Players:GetPlayerFromCharacter(character)
	local humanoid = player and character:FindFirstChildWhichIsA("Humanoid")
	if humanoid then
		humanoid.Health = 0
	end
end

lava.Touched:Connect(onTouched)`;

const course = {
  "roblox-studio-starter-1": {
    task: "Make your first place",
    goal: "Open Roblox Studio, make a place from the Baseplate template and walk around in it.",
    why: "A place is one level of a Roblox game. Once you know where the Explorer, Properties and Play button are, you can follow every other lesson in this course.",
    result:
      "A saved place with coloured ground and a character you can walk around with.",
    pre: [
      "Roblox Studio for Windows or Mac (free) and a Roblox account to sign in with",
    ],
    roblox: {
      name: "Explorer",
      at: [EXPLORER, PROPERTIES],
      panel: "Explorer and Properties",
      docs: D + "studio/setup",
      notes:
        "Explorer lists everything in the place. Properties shows the settings of the item you selected. Both also have a button on the Home tab.",
      steps: [
        [
          "Open Roblox Studio and choose the Baseplate template.",
          "Start page ▸ Open a Template ▸ Baseplate",
          { see: "A large flat floor with a square start pad in the middle." },
        ],
        [
          "Save the place on your computer.",
          "File ▸ Save to File",
          { see: "The name of your file in the title bar." },
        ],
        [
          "Look around. Hold the right mouse button to turn, and use W, A, S and D to move the camera.",
          "3D viewport",
        ],
        [
          "Select Baseplate in the Explorer. If you can’t see the Explorer, turn it on in the Window menu.",
          "Explorer ▸ Workspace ▸ Baseplate",
          { see: "The Properties window now shows the settings of Baseplate." },
        ],
        [
          "Find Color in the Properties window and choose a green.",
          "Properties ▸ Color",
          { see: "The ground changes colour." },
        ],
        [
          "Press Play. Walk with W, A, S and D and jump with Space. Then press Stop.",
          "Top bar ▸ Play (F5)",
          { see: "Your character appears on the start pad." },
        ],
      ],
      check:
        "Your character stands on the start pad and can walk on the coloured ground.",
      mistakes: [
        [
          "The Explorer or Properties window is missing.",
          "Open the Window menu and choose Explorer or Properties.",
        ],
        [
          "Changes you made while the game was running are gone.",
          "Press Stop first, then make the change again. Studio puts the place back when a test ends.",
        ],
      ],
    },
    q: [
      "choice",
      "What does the Explorer show?",
      [
        "Everything that is in your place",
        "Only the scripts you wrote",
        "Games made by other people",
      ],
      0,
      "The Explorer is a list of every item in the place. Select an item there to see its settings in Properties.",
      4,
    ],
  },
  "roblox-studio-starter-2": {
    task: "Build three platforms",
    goal: "Add three parts, set their size and position, and anchor them so they stay in the air.",
    why: "Parts are the building blocks of Roblox. Size, Position and Anchored are the three properties you will change in almost every place you make.",
    result: "Three coloured platforms that rise like steps.",
    roblox: {
      name: "Part",
      at: [["Home", "Part"], PROPERTIES],
      panel: "Home tab and Properties",
      docs: D + "parts",
      notes: "Roblox measures distance in studs. Y is the height.",
      steps: [
        [
          "Add a block.",
          "Home ▸ Part",
          { see: "A grey block in front of the camera." },
        ],
        [
          "Change Name to Platform1. Scripts will use this name later, so write it exactly like this.",
          "Properties ▸ Name",
        ],
        [
          "Set Size to 8, 1, 8 and Position to 0, 1.5, -18.",
          "Properties ▸ Size and Position",
          { see: "A flat platform a short walk from the start pad." },
        ],
        [
          "Turn on Anchored, then choose a green in Color.",
          "Properties ▸ Anchored and Color",
          { see: "A tick next to Anchored." },
        ],
        [
          "Press Ctrl+D (Cmd+D on a Mac) to copy the platform. Name the copy Platform2 and set its Position to 0, 4.5, -30.",
          "Properties ▸ Name and Position",
        ],
        [
          "Copy it again. Name this one Platform3 and set its Position to 0, 7.5, -42.",
          "Properties ▸ Name and Position",
        ],
        [
          "Press Play and jump from one platform to the next.",
          "Top bar ▸ Play (F5)",
          { see: "The platforms stay still when you stand on them." },
        ],
      ],
      check: "All three platforms stay in the air and you can stand on them.",
      mistakes: [
        [
          "A platform falls to the ground when you press Play.",
          "Stop the test, select the platform and turn on Anchored.",
        ],
        [
          "The platform is too high or too far away to reach.",
          "Check the three Position numbers. Y is the height, and a smaller step in Y or Z makes the jump easier.",
        ],
      ],
    },
    q: [
      "choice",
      "What does Anchored do to a part?",
      [
        "It stops physics from moving the part",
        "It makes the part invisible",
        "It lets players walk through the part",
      ],
      0,
      "An anchored part stays where you put it. Without Anchored, gravity pulls the part down.",
      4,
    ],
  },
  "roblox-studio-starter-3": {
    task: "Make a platform change colour",
    goal: "Write a script that prints a message and changes the colour of Platform1 every second.",
    why: "Scripts make a place do things. Printing a message is also the quickest way to find out if a script runs at all.",
    result: "A message in the Output window and a platform that blinks.",
    roblox: {
      name: "New script",
      at: [insert("ServerScriptService"), ["Window", "Output"]],
      panel: "Insert menu in the Explorer",
      docs: D + "studio/script-editor",
      notes:
        "Roblox scripts are written in a language called Luau. Scripts in ServerScriptService run for the whole game.",
      steps: [
        [
          "Open the Output window.",
          "Window ▸ Output",
          { see: "An Output window at the bottom of Studio." },
        ],
        [
          "Point at ServerScriptService, press the ⊕ that appears and choose Script.",
          "Explorer ▸ ServerScriptService ▸ ⊕ ▸ Script",
          { see: "The script editor opens with one line of example code." },
        ],
        [
          "Delete the example line and type this code.",
          "Script editor",
          { code: ["luau", hello] },
        ],
        [
          "Press Play.",
          "Top bar ▸ Play (F5)",
          { see: "Platform1 changes between green and orange." },
        ],
        [
          "Find your message in the Output window, then press Stop.",
          "Output window",
          { see: "The line “Hello from my first script”." },
        ],
      ],
      check:
        "Output shows “Hello from my first script” and Platform1 changes colour every second.",
      mistakes: [
        [
          "Output says “Infinite yield possible” and names Platform1.",
          "The script can’t find the platform. Give the part the exact name Platform1, with a capital P and no space.",
        ],
        [
          "Studio stops responding when the test starts.",
          "A loop without task.wait never pauses. Check that both task.wait(1) lines are inside the loop.",
        ],
      ],
    },
    q: [
      "spot",
      "This loop makes the game freeze. What is missing?",
      ["task.wait(1)", 'print("start")', "A second script"],
      0,
      "A loop that never waits gives the game no time to do anything else. task.wait pauses it for a moment.",
      3,
      "while true do\n    platform.Color = Color3.fromRGB(80, 200, 120)\nend",
    ],
  },
  "roblox-studio-starter-4": {
    task: "Make a coin to collect",
    goal: "Make a gold coin that disappears when a player touches it.",
    why: "“When a player touches this, do that” is behind coins, doors, checkpoints and traps. You will use the same few lines in most Roblox games.",
    result: "A gold ball that disappears when your character walks into it.",
    roblox: {
      name: "Coin script",
      at: [
        ["Home", "Part ▾", "Sphere"],
        ["Explorer", "Coin", "⊕", "Script"],
      ],
      panel: "Script editor",
      docs: D + "tutorials/curriculums/core/scripting/script-game-behavior",
      notes:
        "This script goes inside the coin, so script.Parent in the code means the coin.",
      steps: [
        [
          "Open the small arrow next to Part and choose Sphere.",
          "Home ▸ Part ▾ ▸ Sphere",
          { see: "A grey ball in the place." },
        ],
        [
          "Change Name to Coin, set Size to 2, 2, 2 and Position to 0, 3, -9.",
          "Properties ▸ Name, Size and Position",
        ],
        [
          "Turn Anchored on and CanCollide off, then choose a yellow in Color.",
          "Properties ▸ Anchored, CanCollide and Color",
          { see: "A yellow ball between the start pad and Platform1." },
        ],
        [
          "Point at Coin, press ⊕ and choose Script.",
          "Explorer ▸ Coin ▸ ⊕ ▸ Script",
        ],
        [
          "Delete the example line and type this code.",
          "Script editor",
          { code: ["luau", coin] },
        ],
        [
          "Press Play and walk into the coin.",
          "Top bar ▸ Play (F5)",
          { see: "The coin disappears." },
        ],
        [
          "Look for the message, then press Stop.",
          "Output window ▸ Coin collected",
          { see: "The line “Coin collected”." },
        ],
      ],
      check: "The coin disappears and Output shows “Coin collected”.",
      mistakes: [
        [
          "Nothing happens when you touch the coin.",
          "The script must be inside Coin. In the Explorer, drag it onto Coin if it is somewhere else.",
        ],
        [
          "The coin falls through the ground when the game starts.",
          "Turn on Anchored. With CanCollide off, nothing else holds the coin up.",
        ],
      ],
    },
    q: [
      "choice",
      "The script is inside the part named Coin. What is script.Parent?",
      ["The coin", "The player", "The whole place"],
      0,
      "Parent is the item one level up in the Explorer. The script is inside Coin, so its parent is the coin.",
      4,
    ],
  },
  "roblox-studio-starter-5": {
    task: "Count the coins",
    goal: "Show a Coins score for each player and add one point for every coin.",
    why: "A score gives players a reason to collect things. Roblox draws the leaderboard for you if you use the right folder name.",
    result: "A leaderboard in the corner that counts the coins you collect.",
    roblox: {
      name: "Leaderboard",
      at: [insert("ServerScriptService"), ["Game view", "Leaderboard"]],
      panel: "Leaderboard in the game view",
      docs: D + "players/leaderboards",
      notes:
        "The folder must be called leaderstats, in small letters. Roblox looks for that exact name.",
      steps: [
        [
          "Add a second script to ServerScriptService and change its Name to Leaderboard.",
          "Explorer ▸ ServerScriptService ▸ ⊕ ▸ Script",
        ],
        [
          "Delete the example line and type this code. It gives every new player a Coins score of 0.",
          "Script editor ▸ Leaderboard",
          { code: ["luau", board] },
        ],
        [
          "Open the script inside Coin with a double-click and replace its code with this.",
          "Script editor ▸ Coin script",
          {
            code: ["luau", scoringCoin],
            see: "The new version adds 1 to Coins.",
          },
        ],
        [
          "Select Coin and press Ctrl+D (Cmd+D on a Mac). Set the Position of the copy to 8, 3, -9.",
          "Properties ▸ Position",
          { see: "Two coins next to each other." },
        ],
        [
          "Copy it once more and set the Position to 0, 5, -18, so this coin floats above Platform1.",
          "Properties ▸ Position",
        ],
        [
          "Press Play and collect the coins. Press Tab if the leaderboard is hidden. Then press Stop.",
          "Top bar ▸ Play (F5)",
          { see: "The Coins number goes up by 1 each time." },
        ],
      ],
      check:
        "The leaderboard shows Coins and the number goes up by 1 per coin.",
      mistakes: [
        [
          "No leaderboard appears.",
          "Check the folder name in the script. It must be leaderstats, all in small letters.",
        ],
        [
          "A coin stays where it is and the score does not change.",
          "The names must match. Use Coins, with a capital C, in both scripts.",
        ],
      ],
    },
    q: [
      "choice",
      "Which folder name makes Roblox show a leaderboard?",
      ["leaderstats", "Leaderboard", "Scores"],
      0,
      "Roblox shows the values it finds in a folder called leaderstats inside the player.",
      2,
    ],
  },
  "roblox-studio-starter-6": {
    task: "Add lava and play your game",
    goal: "Add lava that sends the player back to the start, then test the whole game.",
    why: "A game needs something that can go wrong. Testing everything together also shows problems you can’t see when you test one part at a time.",
    result:
      "A small game with platforms, coins, a score and lava behind the last platform.",
    roblox: {
      name: "Lava script",
      at: [
        ["Home", "Part"],
        ["Explorer", "Lava", "⊕", "Script"],
      ],
      panel: "3D viewport",
      docs: D + "tutorials/curriculums/core/building/create-player-hazards",
      notes:
        "A Humanoid is the part of a character that holds its health. Sharing the game is optional: File ▸ Publish needs your Roblox account, and a new game stays private until you change that.",
      steps: [
        ["Add a block.", "Home ▸ Part"],
        [
          "Change Name to Lava, set Size to 40, 0.5, 14 and Position to 0, 0.25, -56.",
          "Properties ▸ Name, Size and Position",
          { see: "A wide flat block behind Platform3." },
        ],
        [
          "Turn on Anchored and choose a red in Color.",
          "Properties ▸ Anchored and Color",
        ],
        [
          "Point at Lava, press ⊕ and choose Script.",
          "Explorer ▸ Lava ▸ ⊕ ▸ Script",
        ],
        [
          "Delete the example line and type this code.",
          "Script editor ▸ Lava script",
          { code: ["luau", lava] },
        ],
        [
          "Press Play. Collect every coin, climb the platforms and then step on the lava.",
          "Top bar ▸ Play (F5)",
          {
            see: "Your character falls apart and comes back on the start pad a few seconds later.",
          },
        ],
        ["Press Stop and save your game.", "File ▸ Save to File"],
      ],
      check:
        "The lava sends you back to the start pad and your Coins score stays the same.",
      mistakes: [
        [
          "You can walk on the lava and nothing happens.",
          "The script must be inside Lava, and the last line must connect lava.Touched to onTouched.",
        ],
        [
          "Your character jumps over the lava without touching it.",
          "Make the lava wider or longer with Size.",
        ],
      ],
    },
    q: [
      "choice",
      "What does humanoid.Health = 0 do?",
      [
        "The character is out of health and starts again",
        "The lava disappears",
        "The score goes back to 0",
      ],
      0,
      "A character with no health falls apart. Roblox then puts the player back at the start pad.",
      5,
    ],
  },
};

const trails = (value) =>
  value.map((trail) => trail.map((part) => part.replace(" ▾", "")));
for (const lesson of Object.values(course)) {
  lesson.engines = ["roblox"];
  lesson.roblox.at = trails(lesson.roblox.at);
  // Studio shows tabs; four spaces read better on a phone.
  for (const [, , extra] of lesson.roblox.steps)
    if (extra?.code) extra.code[1] = extra.code[1].replaceAll("\t", "    ");
}
export default course;
