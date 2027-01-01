// The game of the course Roblox Studio Starter: Sky Steps. A player jumps from platform to
// platform, collects coins, escapes the lava and reaches the gate. Each task has the place at
// its start and at its end. The lessons, the videos and the downloads all use these files.
import { ball, gui, item, part, placeFile, script } from "./luau-places.mjs";

const lines = (...all) =>
  all
    .flat()
    .filter((line) => line !== false)
    .join("\n");
const SERVICE = 'local Players = game:GetService("Players")';

export const blink = lines(
  'local platform = workspace:WaitForChild("Platform1")',
  "",
  'print("Hello from my first script")',
  "",
  "while true do",
  "	platform.Color = Color3.fromRGB(240, 110, 200)",
  "	task.wait(1)",
  "	platform.Color = Color3.fromRGB(255, 220, 90)",
  "	task.wait(1)",
  "end",
);
export const mover = lines(
  'local TweenService = game:GetService("TweenService")',
  "local mover = script.Parent",
  "",
  "-- 3 seconds, softly, again and again, and back the same way",
  "local info = TweenInfo.new(3, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true)",
  "local goal = { Position = mover.Position + Vector3.new(16, 0, 0) }",
  "",
  "TweenService:Create(mover, info, goal):Play()",
);
export const coin = lines(
  SERVICE,
  "local coin = script.Parent",
  "",
  "local function onTouched(otherPart)",
  "	local player = Players:GetPlayerFromCharacter(otherPart.Parent)",
  "	if player then",
  '		print("Coin collected")',
  "		coin:Destroy()",
  "	end",
  "end",
  "",
  "coin.Touched:Connect(onTouched)",
);
export const coins = (points, shiny) =>
  lines(
    SERVICE,
    shiny && 'local Debris = game:GetService("Debris")',
    'local folder = workspace:WaitForChild("Coins")',
    shiny && [
      "",
      "-- Stars and a sound where the coin was",
      "local function sparkle(place)",
      '	local spot = Instance.new("Attachment")',
      "	spot.Position = place",
      "	spot.Parent = workspace.Terrain",
      "",
      '	local stars = Instance.new("ParticleEmitter")',
      "	stars.Color = ColorSequence.new(Color3.fromRGB(255, 220, 80))",
      "	stars.Lifetime = NumberRange.new(0.6)",
      "	stars.Speed = NumberRange.new(10)",
      "	stars.SpreadAngle = Vector2.new(180, 180)",
      "	stars.Rate = 120",
      "	stars.Parent = spot",
      "",
      '	local sound = Instance.new("Sound")',
      '	sound.SoundId = "rbxasset://sounds/electronicpingshort.wav"',
      "	sound.Parent = spot",
      "	sound:Play()",
      "",
      "	task.delay(0.3, function()",
      "		stars.Enabled = false",
      "	end)",
      "	Debris:AddItem(spot, 2)",
      "end",
    ],
    "",
    "local function prepare(coin)",
    "	coin.Touched:Connect(function(otherPart)",
    "		local player = Players:GetPlayerFromCharacter(otherPart.Parent)",
    points ? "		if player and coin.Parent then" : "		if player then",
    points && "			player.leaderstats.Coins.Value += 1",
    shiny && "			sparkle(coin.Position)",
    "			coin:Destroy()",
    "		end",
    "	end)",
    "end",
    "",
    "for _, coin in folder:GetChildren() do",
    "	prepare(coin)",
    "end",
  );
export const board = (timed) =>
  lines(
    SERVICE,
    "",
    "local function onPlayerAdded(player)",
    '	local leaderstats = Instance.new("Folder")',
    '	leaderstats.Name = "leaderstats"',
    "	leaderstats.Parent = player",
    "",
    '	local coins = Instance.new("IntValue")',
    '	coins.Name = "Coins"',
    "	coins.Parent = leaderstats",
    timed && [
      "",
      '	local seconds = Instance.new("IntValue")',
      '	seconds.Name = "Time"',
      "	seconds.Parent = leaderstats",
      "",
      '	while player.Parent and not player:GetAttribute("Won") do',
      "		task.wait(1)",
      "		seconds.Value += 1",
      "	end",
    ],
    "end",
    "",
    "Players.PlayerAdded:Connect(onPlayerAdded)",
  );
export const lava = lines(
  "local lava = script.Parent",
  "",
  "lava.Touched:Connect(function(otherPart)",
  '	local humanoid = otherPart.Parent:FindFirstChildWhichIsA("Humanoid")',
  "	if humanoid then",
  "		humanoid.Health = 0",
  "	end",
  "end)",
);
export const checkpoint = lines(
  SERVICE,
  "local checkpoint = script.Parent",
  "local reached = {} -- Who was here already",
  "",
  "checkpoint.Touched:Connect(function(otherPart)",
  "	local player = Players:GetPlayerFromCharacter(otherPart.Parent)",
  "	if player then",
  "		reached[player] = true",
  "		checkpoint.Color = Color3.fromRGB(80, 200, 255)",
  "	end",
  "end)",
  "",
  "Players.PlayerAdded:Connect(function(player)",
  "	player.CharacterAdded:Connect(function(character)",
  "		if reached[player] then",
  "			task.wait(0.1)",
  "			character:PivotTo(checkpoint.CFrame + Vector3.new(0, 4, 0))",
  "		end",
  "	end)",
  "end)",
);
export const boost = lines(
  "local pad = script.Parent",
  "",
  "pad.Touched:Connect(function(otherPart)",
  '	local humanoid = otherPart.Parent:FindFirstChildWhichIsA("Humanoid")',
  "	if humanoid and humanoid.WalkSpeed == 16 then",
  "		humanoid.WalkSpeed = 40",
  "		task.wait(3)",
  "		humanoid.WalkSpeed = 16",
  "	end",
  "end)",
);
export const gate = lines(
  SERVICE,
  "local gate = script.Parent",
  "",
  "gate.Touched:Connect(function(otherPart)",
  "	local player = Players:GetPlayerFromCharacter(otherPart.Parent)",
  "	if player and player.leaderstats.Coins.Value >= 5 then",
  '		player:SetAttribute("Won", true)',
  "	end",
  "end)",
);
export const message = lines(
  'local player = game:GetService("Players").LocalPlayer',
  "local label = script.Parent",
  "",
  'player:GetAttributeChangedSignal("Won"):Connect(function()',
  "	label.Visible = true",
  "end)",
);

export const colors = {
  grass: [90, 170, 90],
  step: [226, 172, 110],
  mover: [100, 160, 245],
  coin: [255, 210, 64],
  lava: [230, 70, 40],
  flag: [235, 235, 245],
  pad: [200, 120, 255],
  gate: [255, 190, 60],
};
export const spots = {
  Platform1: [0, 1.5, -18],
  Platform2: [0, 4.5, -30],
  Platform3: [0, 7.5, -42],
  Mover: [-8, 7.5, -56],
  Island: [0, 7.5, -72],
};
export const coinSpots = [
  [0, 3, -9],
  [0, 5, -18],
  [0, 8, -30],
  [0, 11, -42],
  [6, 11, -72],
];
export const tasks = [
  ...["1-s1", "1-s2", "2-s1", "2-s2", "3-s1", "3-s2", "4-s1", "4-s2"],
  ...["5-s1", "5-s2", "6-s1", "6-s2", "7-s1", "7-s2", "8-s1", "8-s2"],
];
const wood = '<token name="Material">528</token>';
const neon = '<token name="Material">288</token>';

function place(task, done) {
  const t = tasks.indexOf(task);
  const from = (other) => {
    const n = tasks.indexOf(other);
    return t > n || (t === n && done);
  };
  /** Things that lie there already when their task begins */
  const given = (other) => t >= tasks.indexOf(other);
  const step = (name, size = [8, 1, 8], rgb = colors.step, ...children) =>
    part(
      name,
      spots[name],
      size,
      rgb,
      { extra: from("2-s2") && name !== "Mover" ? wood : "" },
      ...children,
    );
  /** The script of something, once its task is done */
  const own = (task, text) => (from(task) ? [script("Script", text)] : []);
  const Workspace = [
    from("1-s2") && step("Platform1"),
    from("2-s1") && [step("Platform2"), step("Platform3")],
    given("3-s2") &&
      step("Mover", [8, 1, 8], colors.mover, ...own("3-s2", mover)),
    given("3-s2") && step("Island", [24, 1, 16], colors.step),
    from("4-s1") &&
      !from("4-s2") &&
      part(
        "Coin",
        coinSpots[0],
        [2, 2, 2],
        colors.coin,
        { extra: ball, solid: false },
        script("Script", coin),
      ),
    given("4-s2") &&
      item(
        "Folder",
        "Coins",
        "",
        ...coinSpots.map((spot) =>
          part("Coin", spot, [2, 2, 2], colors.coin, {
            extra: ball,
            solid: false,
          }),
        ),
      ),
    from("6-s1") &&
      part(
        "Lava",
        [0, 0.25, -54],
        [60, 0.5, 84],
        colors.lava,
        { extra: neon },
        script("Script", lava),
      ),
    given("6-s2") &&
      part(
        "Checkpoint",
        [0, 8.1, -42],
        [5, 0.2, 5],
        colors.flag,
        {},
        ...own("6-s2", checkpoint),
      ),
    given("7-s2") &&
      part(
        "SpeedPad",
        [-12, 0.1, 0],
        [6, 0.2, 6],
        colors.pad,
        { extra: neon },
        ...own("7-s2", boost),
      ),
    given("8-s1") &&
      part(
        "Gate",
        [0, 12, -78],
        [8, 8, 1],
        colors.gate,
        { extra: neon, solid: false },
        ...own("8-s1", gate),
      ),
  ];
  const scripts = [
    from("3-s1") && script("Blink", blink),
    from("4-s2") && script("Coins", coins(from("5-s2"), from("7-s1"))),
    from("5-s1") && script("Leaderboard", board(from("8-s2"))),
  ];
  return placeFile({
    ground: from("1-s1") ? colors.grass : undefined,
    hour: from("2-s2") ? 16.5 : 14.5,
    Workspace: Workspace.flat().filter(Boolean),
    ServerScriptService: scripts.filter(Boolean),
    StarterGui: given("8-s1")
      ? [
          gui(
            "Finish",
            item(
              "TextLabel",
              "Words",
              '<string name="Text">You made it!</string><UDim2 name="Position"><XS>0.5</XS><XO>-200</XO><YS>0.3</YS><YO>0</YO></UDim2><UDim2 name="Size"><XS>0</XS><XO>400</XO><YS>0</YS><YO>80</YO></UDim2><int name="TextSize">48</int><bool name="Visible">false</bool>',
              ...(from("8-s1")
                ? [script("LocalScript", message, "LocalScript")]
                : []),
            ),
          ),
        ]
      : [],
  });
}
/** The places of the course, as texts of .rbxlx files */
export const starterPlaces = Object.fromEntries(
  tasks.map((task) => [
    task,
    { start: place(task, false), finished: place(task, true) },
  ]),
);
