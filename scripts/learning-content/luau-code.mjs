// The scripts and places of the course Luau for Beginners. The lessons, the place
// files to download and the videos all use them.

// Lesson 1
export const hello = `print("Hello, game!")
print("2 + 3 is", 2 + 3)
`;
export const rules = `-- This is a note for people. Luau skips it.
local coins = 3

if coins > 2 then
	print("Enough coins")
end
`;
// Lesson 2
export const score = `local playerName = "Mia"
local score = 0

score += 10
score += 5

print(playerName .. " has " .. score .. " points")
print(\`{playerName} has {score} points\`)
`;
export const types = `--!strict
local maxHealth: number = 100
local health: number = 80
local title: string = "Level 1"
local isAlive: boolean = true
local target: string? = nil

health = math.min(health + 50, maxHealth)
print(title, health, isAlive, target)
print(typeof(health), typeof(workspace))
`;
// Lesson 3
export const health = `local health = 30

if health <= 0 then
	print("Game over")
elseif health < 50 then
	print("Careful!")
else
	print("All is well")
end
`;
export const loops = `for round = 1, 3 do
	print("Round", round)
end

local energy = 100
while energy > 0 do
	energy -= 40
	if energy < 0 then
		break
	end
	print("Energy left:", energy)
	task.wait(0.5)
end
print("Tired!")
`;
// Lesson 4
export const damage = `local health = 100

local function takeDamage(amount)
	health -= amount
	print("Ouch! Health:", health)
end

takeDamage(30)
takeDamage(50)
`;
export const armor = `local function damageAfterArmor(damage: number, armor: number): number
	return math.max(damage - armor, 1)
end

print("Hit:", damageAfterArmor(50, 20))
print("Hit:", damageAfterArmor(10, 20))
`;
// Lesson 5
export const items = `local items = { "Sword", "Apple" }

table.insert(items, "Key")
print("First:", items[1], "Count:", #items)

table.remove(items, 2)
for index, item in items do
	print(index, item)
end

if table.find(items, "Key") then
	print("The door opens")
end
`;
export const prices = `local prices = { Sword = 50, Apple = 5 }

prices.Key = 20
prices.Apple += 1

for item, price in prices do
	print(item, "costs", price)
end
print("Dragon:", prices.Dragon or "not for sale")
`;
// Lesson 6
export const stairs = `for i = 1, 8 do
	local step = Instance.new("Part")
	step.Name = "Step" .. i
	step.Size = Vector3.new(8, 1, 4)
	step.Position = Vector3.new(0, i, -10 - i * 4)
	step.Color = Color3.fromHSV(i / 8, 0.7, 1)
	step.Anchored = true
	step.Parent = workspace
end
`;
export const day = `local Lighting = game:GetService("Lighting")
local Workspace = game:GetService("Workspace")

local lamp = Workspace:WaitForChild("Lamp")

while true do
	Lighting.ClockTime = (Lighting.ClockTime + 0.5) % 24
	local isNight = Lighting.ClockTime < 6 or Lighting.ClockTime > 18
	lamp.Material = if isNight then Enum.Material.Neon else Enum.Material.Glass
	task.wait(0.1)
end
`;
// Lesson 7
export const pad = `local Players = game:GetService("Players")

local pad = script.Parent
local busy = false

local function onTouched(hit)
	local player = Players:GetPlayerFromCharacter(hit.Parent)
	if not player or busy then
		return
	end

	busy = true
	pad.Color = Color3.fromRGB(80, 200, 120)
	print(player.Name, "stepped on the pad")
	task.wait(1)
	pad.Color = Color3.fromRGB(240, 120, 80)
	busy = false
end

pad.Touched:Connect(onTouched)
`;
export const door = `local TweenService = game:GetService("TweenService")

local door = script.Parent
local prompt = door:WaitForChild("ProximityPrompt")
local info = TweenInfo.new(1, Enum.EasingStyle.Quad)
local closed = door.Position
local open = closed + Vector3.new(0, 9, 0)
local isOpen = false

prompt.Triggered:Connect(function()
	isOpen = not isOpen
	prompt.ActionText = if isOpen then "Close" else "Open"
	local goal = { Position = if isOpen then open else closed }
	TweenService:Create(door, info, goal):Play()
end)
`;
// Lesson 8
export const board = `local Players = game:GetService("Players")

local function onPlayerAdded(player)
	local leaderstats = Instance.new("Folder")
	leaderstats.Name = "leaderstats"
	leaderstats.Parent = player

	local coins = Instance.new("IntValue")
	coins.Name = "Coins"
	coins.Value = 20
	coins.Parent = leaderstats
end

Players.PlayerAdded:Connect(onPlayerAdded)
for _, player in Players:GetPlayers() do
	onPlayerAdded(player)
end
`;
export const boost = `local pad = script.Parent
local NORMAL = 16
local FAST = 48

pad.Touched:Connect(function(hit)
	local humanoid = hit.Parent:FindFirstChildWhichIsA("Humanoid")
	if not humanoid or humanoid.WalkSpeed == FAST then
		return
	end

	humanoid.WalkSpeed = FAST
	task.wait(3)
	humanoid.WalkSpeed = NORMAL
end)
`;
// Lesson 9
export const priceModule = `local Prices = {
	Sword = 50,
	Apple = 5,
}

function Prices.canBuy(item: string, money: number): boolean
	local price = Prices[item]
	return type(price) == "number" and money >= price
end

return Prices
`;
export const usePrices = `local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Prices = require(ReplicatedStorage:WaitForChild("Prices"))

print("An apple costs", Prices.Apple)
print("Sword with 20 coins:", Prices.canBuy("Sword", 20))
print("Apple with 20 coins:", Prices.canBuy("Apple", 20))
`;
export const petModule = `local Pet = {}
Pet.__index = Pet

function Pet.new(name: string, sound: string)
	local self = setmetatable({}, Pet)
	self.name = name
	self.sound = sound
	self.food = 0
	return self
end

function Pet:feed()
	self.food += 1
	print(\`{self.name} says {self.sound}. Meals: {self.food}\`)
end

return Pet
`;
export const usePets = `local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Pet = require(ReplicatedStorage:WaitForChild("Pet"))

local cat = Pet.new("Luna", "meow")
local dog = Pet.new("Rex", "woof")

cat:feed()
cat:feed()
dog:feed()
`;
// Lesson 10
export const button = `local button = script.Parent
local clicks = 0

button.Activated:Connect(function()
	clicks += 1
	button.Text = "Clicks: " .. clicks
end)
`;
export const buyClient = `local ReplicatedStorage = game:GetService("ReplicatedStorage")
local buyPotion = ReplicatedStorage:WaitForChild("BuyPotion")

local button = script.Parent
button.Text = "Buy a potion (5)"

button.Activated:Connect(function()
	buyPotion:FireServer()
end)
`;
export const buyServer = `local ReplicatedStorage = game:GetService("ReplicatedStorage")
local buyPotion = ReplicatedStorage:WaitForChild("BuyPotion")
local PRICE = 5

buyPotion.OnServerEvent:Connect(function(player)
	local coins = player.leaderstats.Coins
	if coins.Value < PRICE then
		return
	end

	coins.Value -= PRICE
	print(player.Name, "bought a potion")
end)
`;
// Lesson 11
export const shopServer = `local ReplicatedStorage = game:GetService("ReplicatedStorage")
local buyItem = ReplicatedStorage:WaitForChild("BuyItem")
local PRICES = { Potion = 5, Shield = 50 }

buyItem.OnServerInvoke = function(player, item)
	local price = type(item) == "string" and PRICES[item]
	if not price then
		return false, "This is not for sale"
	end

	local coins = player.leaderstats.Coins
	if coins.Value < price then
		return false, "Not enough coins"
	end

	coins.Value -= price
	return true, "You bought: " .. item
end
`;
export const shopClient = `local ReplicatedStorage = game:GetService("ReplicatedStorage")
local buyItem = ReplicatedStorage:WaitForChild("BuyItem")

for _, button in script.Parent:GetChildren() do
	if button:IsA("TextButton") then
		button.Activated:Connect(function()
			local ok, message = buyItem:InvokeServer(button.Name)
			button.Text = message
			button.TextColor3 = if ok then Color3.new(0, 0.6, 0) else Color3.new(0.8, 0, 0)
		end)
	end
end
`;
export const saving = `local DataStoreService = game:GetService("DataStoreService")
local Players = game:GetService("Players")

local function load(player)
	local ok, result = pcall(function()
		local store = DataStoreService:GetDataStore("Coins")
		return store:GetAsync("player_" .. player.UserId)
	end)
	if ok then
		player.leaderstats.Coins.Value = result or 20
	else
		warn("Could not load:", result)
	end
	player:SetAttribute("Loaded", ok)
end

local function save(player)
	-- Without this line, a failed load would overwrite the real number.
	if not player:GetAttribute("Loaded") then
		return
	end
	local ok, problem = pcall(function()
		local store = DataStoreService:GetDataStore("Coins")
		store:SetAsync("player_" .. player.UserId, player.leaderstats.Coins.Value)
	end)
	if not ok then
		warn("Could not save:", problem)
	end
end

Players.PlayerAdded:Connect(function(player)
	player:WaitForChild("leaderstats"):WaitForChild("Coins")
	load(player)
end)
Players.PlayerRemoving:Connect(save)
game:BindToClose(function()
	for _, player in Players:GetPlayers() do
		save(player)
	end
end)
`;
// Lesson 12
export const manyCoins = `-- One of these scripts is inside every coin.
local coin = script.Parent

while true do
	coin.CFrame *= CFrame.Angles(0, 0.05, 0)
	task.wait()
end
`;
export const taggedCoins = `local CollectionService = game:GetService("CollectionService")
local Players = game:GetService("Players")

local function onCoinAdded(coin)
	coin.Touched:Connect(function(hit)
		local player = Players:GetPlayerFromCharacter(hit.Parent)
		if not player or coin:GetAttribute("Taken") then
			return
		end
		coin:SetAttribute("Taken", true)
		player.leaderstats.Coins.Value += 1
		coin:Destroy()
	end)
end

CollectionService:GetInstanceAddedSignal("Coin"):Connect(onCoinAdded)
for _, coin in CollectionService:GetTagged("Coin") do
	onCoinAdded(coin)
end
`;
export const round = `local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerStorage = game:GetService("ServerStorage")
local Workspace = game:GetService("Workspace")

local message = ReplicatedStorage:WaitForChild("Message")
local coinTemplate = ServerStorage:WaitForChild("Coin")
local SECONDS = 20
local COINS = 8

local function placeCoins(folder)
	for _ = 1, COINS do
		local coin = coinTemplate:Clone()
		coin.Position = Vector3.new(math.random(-30, 30), 3, math.random(-30, 30))
		coin.Parent = folder
	end
end

while true do
	local folder = Instance.new("Folder")
	folder.Name = "Coins"
	folder.Parent = Workspace
	placeCoins(folder)

	for left = SECONDS, 1, -1 do
		message.Value = \`{left} seconds, {#folder:GetChildren()} coins left\`
		task.wait(1)
		if #folder:GetChildren() == 0 then
			break
		end
	end

	message.Value = if #folder:GetChildren() == 0 then "You win!" else "Time is up!"
	folder:Destroy()
	task.wait(4)
end
`;
export const messageClient = `local ReplicatedStorage = game:GetService("ReplicatedStorage")
local message = ReplicatedStorage:WaitForChild("Message")
local label = script.Parent

local function show()
	label.Text = message.Value
end

message.Changed:Connect(show)
show()
`;
