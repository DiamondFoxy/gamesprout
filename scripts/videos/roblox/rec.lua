-- Does the steps of a task video inside Roblox Studio. record.mjs puts it into the
-- plugin folder with the steps in it, and removes it after the recording.
-- It writes the time of each step into the log of Studio, and record.mjs reads them.
local HttpService = game:GetService("HttpService")
local RunService = game:GetService("RunService")
local Players = game:GetService("Players")
local LogService = game:GetService("LogService")
local TestService = game:GetService("TestService")
local plan = HttpService:JSONDecode([==[@PLAN@]==])

local function now()
	return DateTime.now().UnixTimestampMillis
end
local function log(...)
	-- Warnings are switched off in the Output window of the video.
	warn("GSREC", now(), ...)
end
local function find(path)
	local item = game
	for name in string.gmatch(path, "[^/]+") do
		item = item:FindFirstChild(name) or (item == game and game:GetService(name))
		assert(item, "no " .. path)
	end
	return item
end

-- The running game: a plugin runs there too. It walks, clicks and hides the name.
if RunService:IsRunning() then
	if not RunService:IsClient() then
		return
	end
	local id = TestService:GetAttribute("Run")
	local run = id and plan.steps[id]
	if not run then
		return
	end
	local player = Players.LocalPlayer
	local core = game:GetService("CoreGui")
	-- The video has a pointer of its own.
	game:GetService("UserInputService").MouseIconEnabled = false
	RunService.RenderStepped:Connect(function()
		for _, item in core:GetDescendants() do
			if item:IsA("TextLabel") or item:IsA("TextButton") then
				if item.Text == player.DisplayName or item.Text == player.Name or item.Text == "@" .. player.Name then
					item.Text = "Player1"
				end
			end
		end
	end)
	local character = player.Character or player.CharacterAdded:Wait()
	local humanoid = character:WaitForChild("Humanoid")
	local root = character:WaitForChild("HumanoidRootPart")
	log("game", HttpService:JSONEncode({ step = id, late = now() - TestService:GetAttribute("Start") }))
	local begin = TestService:GetAttribute("Start") + run[2] * 1000
	task.wait(math.max(0, (begin - now()) / 1000))
	local acts = {}
	function acts.walk(x, z)
		local goal = Vector3.new(x, root.Position.Y, z)
		local ended = os.clock() + 12
		while os.clock() < ended do
			local away = (goal - root.Position) * Vector3.new(1, 0, 1)
			if away.Magnitude < 1.2 or humanoid.Health <= 0 then
				break
			end
			humanoid:MoveTo(root.Position + away)
			task.wait(0.05)
		end
		humanoid:MoveTo(root.Position)
	end
	-- Jumps towards a place, and walks the rest of the way after landing.
	function acts.hop(x, z)
		local goal = Vector3.new(x, root.Position.Y, z)
		-- A jump reaches about 8 studs, so it begins near the edge.
		local far = os.clock() + 2
		repeat
			humanoid:MoveTo(goal)
			task.wait(0.03)
		until ((goal - root.Position) * Vector3.new(1, 0, 1)).Magnitude < 9.5 or os.clock() > far
		humanoid:ChangeState(Enum.HumanoidStateType.Jumping)
		local ended = os.clock() + 4
		task.wait(0.25)
		while os.clock() < ended do
			local away = (goal - root.Position) * Vector3.new(1, 0, 1)
			humanoid:MoveTo(root.Position + away)
			if humanoid.FloorMaterial ~= Enum.Material.Air and away.Magnitude < 1.5 then
				break
			end
			task.wait(0.03)
		end
		humanoid:MoveTo(root.Position)
	end
	-- Over the moving platform to the island: waits until it comes, walks along, and jumps on.
	function acts.ride()
		local mover = workspace:WaitForChild("Mover")
		local function near(x)
			local ended = os.clock() + 8
			while math.abs(mover.Position.X - x) > 1.5 and os.clock() < ended do
				task.wait(0.03)
			end
		end
		acts.walk(0, -44)
		near(0)
		humanoid:ChangeState(Enum.HumanoidStateType.Jumping)
		local ended = os.clock() + 1.6
		while os.clock() < ended do
			humanoid:MoveTo(Vector3.new(mover.Position.X, root.Position.Y, -58))
			task.wait(0.03)
		end
		acts.hop(math.clamp(mover.Position.X, -9, 9), -67)
	end
	function acts.tab()
		log("tab")
		task.wait(1.6)
	end
	-- Only some scenes may end in the lava.
	local fatal = true
	function acts.dies()
		fatal = false
	end
	function acts.wait(seconds)
		task.wait(seconds)
	end
	-- Jumps, and fails when it was not at least this high.
	function acts.jump(least)
		local from, highest = root.Position.Y, 0
		humanoid:ChangeState(Enum.HumanoidStateType.Jumping)
		for _ = 1, 40 do
			task.wait(0.05)
			highest = math.max(highest, root.Position.Y - from)
		end
		assert(highest > least, "jumped only " .. highest)
		log("checked jump", highest)
	end
	function acts.look(x, y, z, tx, ty, tz)
		local camera = workspace.CurrentCamera
		camera.CameraType = Enum.CameraType.Scriptable
		camera.CFrame = CFrame.lookAt(Vector3.new(x, y, z), Vector3.new(tx, ty, tz))
	end
	function acts.zoom(distance)
		player.CameraMinZoomDistance = distance
		player.CameraMaxZoomDistance = distance
	end
	function acts.prompt(path)
		local prompt = find(path)
		prompt:InputHoldBegin()
		task.wait(prompt.HoldDuration + 0.2)
		prompt:InputHoldEnd()
	end
	function acts.gui(path)
		local item = player.PlayerGui:WaitForChild(string.split(path, "/")[1])
		for _, name in string.split(path, "/") do
			if item.Name ~= name then
				item = item:WaitForChild(name)
			end
		end
		local at = item.AbsolutePosition + item.AbsoluteSize / 2
		local inset = game:GetService("GuiService"):GetGuiInset()
		local view = workspace.CurrentCamera.ViewportSize
		log("press", HttpService:JSONEncode({ x = at.X, y = at.Y + inset.Y, w = view.X, h = view.Y }))
		task.wait(1.6)
	end
	-- Fails when a value of the game is not as planned.
	function acts.is(path, property, value)
		local item = string.find(path, "^me/") and player or game
		for _, name in string.split((string.gsub(path, "^me/", "")), "/") do
			item = if name == "Character" then player.Character else item:WaitForChild(name, 3)
			assert(item, "no " .. path)
		end
		local got = tostring(item[property])
		assert(got == value, path .. " is " .. got .. ", not " .. value)
		log("checked", path, got)
	end
	-- Waits until a text begins with these words.
	function acts.reads(path, words, seconds)
		local item = player
		for _, name in string.split((string.gsub(path, "^me/", "")), "/") do
			item = item:WaitForChild(name, 3)
		end
		local ended = os.clock() + seconds
		while string.sub(item.Text, 1, #words) ~= words do
			assert(os.clock() < ended, "never read " .. words .. " but " .. item.Text)
			task.wait(0.05)
		end
		log("checked", words)
	end
	function acts.collect(folder)
		for _ = 1, 12 do
			local best, near = nil, math.huge
			local there, place = pcall(find, folder)
			for _, coin in there and place:GetChildren() or {} do
				if coin.Name == "Coin" then
					local away = (coin.Position - root.Position).Magnitude
					if away < near then
						best, near = coin, away
					end
				end
			end
			if not best then
				return
			end
			acts.walk(best.Position.X, best.Position.Z)
			task.wait(0.15)
		end
	end
	for _, act in run[3] do
		local ok, problem = pcall(acts[act[1]], table.unpack(act, 2))
		if ok and fatal and humanoid.Health <= 0 then
			ok, problem = false, "the player has died"
		end
		if not ok then
			log("FAIL", act[1], problem)
			return
		end
		log("did", act[1])
	end
	return
end
if not RunService:IsEdit() then
	return
end

local Editor = game:GetService("ScriptEditorService")
local Selection = game:GetService("Selection")
local open, line, column
local function document()
	return Editor:FindScriptDocument(open)
end
local function caret(l, c)
	line, column = l, c
	document():ForceSetSelectionAsync(l, c)
end
local function insert(text, pause)
	local step = pause and 1 or (#text > 260 and 2 or 1)
	local i = 1
	while i <= #text do
		local bit = string.sub(text, i, i + step - 1)
		local document = document()
		document:EditTextAsync(bit, line, column, line, column)
		for letter in string.gmatch(bit, ".") do
			if letter == "\n" then
				line += 1
				column = 1
			else
				column += 1
			end
		end
		document:ForceSetSelectionAsync(line, column)
		i += step
		task.wait(0.018)
	end
end
local ready = 0
local acts = {}
function acts.say(seconds)
	task.wait(math.max(0, ready - os.clock()))
	return function()
		ready = os.clock() + seconds
		task.wait(0.5)
	end
end
function acts.wait(seconds)
	task.wait(seconds)
end
function acts.click()
	task.wait(1.5)
end
function acts.menu()
	task.wait(3.6)
end
function acts.mark() end
-- Selects something, and tells where it is in the 3D view.
function acts.spot(path)
	local item = find(path)
	Selection:Set({ item })
	local camera = workspace.CurrentCamera
	local low, high = Vector2.new(math.huge, math.huge), Vector2.new(-math.huge, -math.huge)
	for i = 0, 7 do
		local corner = Vector3.new(i % 2 - 0.5, (i // 2) % 2 - 0.5, i // 4 - 0.5) * item.Size
		local point = camera:WorldToViewportPoint(item.CFrame * corner)
		low = Vector2.new(math.min(low.X, point.X), math.min(low.Y, point.Y))
		high = Vector2.new(math.max(high.X, point.X), math.max(high.Y, point.Y))
	end
	return function()
		task.wait(1.4)
	end, HttpService:JSONEncode({ low.X, low.Y, high.X, high.Y, camera.ViewportSize.X })
end
function acts.item()
	task.wait(1)
end
function acts.wheel(_, count)
	task.wait(1 + count * 0.04)
end
function acts.shot()
	task.wait(1)
end
function acts.open(path)
	open = find(path)
	Editor:OpenScriptDocumentAsync(open)
	task.wait(0.8)
	caret(1, 1)
end
-- A script that is open already.
function acts.edit(path)
	open = find(path)
	Editor:OpenScriptDocumentAsync(open)
	task.wait(0.5)
end
function acts.empty()
	local document = document()
	local count = document:GetLineCount()
	document:EditTextAsync("", 1, 1, count, #document:GetLine(count) + 1)
	caret(1, 1)
	task.wait(0.3)
end
function acts.all(path, name)
	local found = {}
	for _, item in find(path):GetChildren() do
		if item.Name == name then
			table.insert(found, item)
		end
	end
	Selection:Set(found)
	task.wait(0.8)
end
function acts.select(path)
	Selection:Set(path == "" and {} or { find(path) })
	task.wait(0.8)
end
function acts.make(class, name, parent)
	local item = Instance.new(class)
	item.Name = name
	item.Parent = find(parent)
	Selection:Set({ item })
	task.wait(0.8)
end
function acts.name(path, name)
	find(path).Name = name
	task.wait(0.8)
end
function acts.remove(path, name)
	for _, item in find(path):GetDescendants() do
		if item.Name == name then
			item:Destroy()
		end
	end
	task.wait(0.8)
end
function acts.set(path, property, value)
	find(path)[property] = value
	task.wait(0.5)
end
-- Settings one after the other, so that each one can be seen in Properties.
local function change(item, name, value)
	if name == "Color" then
		item.Color = Color3.fromRGB(table.unpack(value))
	elseif name == "Material" then
		item.Material = Enum.Material[value]
	elseif name == "Shape" then
		item.Shape = Enum.PartType[value]
	elseif name == "Parent" then
		item.Parent = nil
	elseif type(value) == "table" then
		item[name] = Vector3.new(table.unpack(value))
	else
		item[name] = value
	end
end
function acts.props(path, list, pause)
	local item = find(path)
	for _, pair in list do
		change(item, pair[1], pair[2])
		task.wait(pause or 0.8)
	end
end
-- A copy of something, selected and ready for its own settings
function acts.copy(path, name)
	local item = find(path)
	local copy = item:Clone()
	copy.Parent = item.Parent
	if name then
		copy.Name = name
	end
	Selection:Set({ copy })
	task.wait(0.8)
end
-- Where the camera of the editor stands, and what it looks at. It flies there softly.
function acts.view(x, y, z, tx, ty, tz, seconds)
	local camera = workspace.CurrentCamera
	local goal = CFrame.lookAt(Vector3.new(x, y, z), Vector3.new(tx, ty, tz))
	local from = camera.CFrame
	local long = seconds or 1
	for i = 1, math.max(1, math.floor(long * 30)) do
		local part = i / (long * 30)
		camera.CFrame = from:Lerp(goal, math.min(1, part * part * (3 - 2 * part)))
		task.wait(1 / 30)
	end
	camera.CFrame = goal
	camera.Focus = CFrame.new(tx, ty, tz)
	task.wait(0.3)
end
function acts.caret(l, c)
	local text = document():GetLine(l)
	caret(l, c == -1 and #text + 1 or c)
end
function acts.code(text)
	insert(text)
	task.wait(0.4)
end
-- Marks a piece of the script and writes another one over it.
function acts.swap(old, new)
	local text = document():GetText()
	local from, to = string.find(text, old, 1, true)
	assert(from, "no " .. old)
	local function place(index)
		local before = string.sub(text, 1, index - 1)
		local _, breaks = string.gsub(before, "\n", "")
		return breaks + 1, index - (string.find(before, "\n[^\n]*$") or 0)
	end
	local a, b = place(from)
	local c, d = place(to + 1)
	document():ForceSetSelectionAsync(c, d, a, b)
	task.wait(0.8)
	document():EditTextAsync("", a, b, c, d)
	line, column = a, b
	insert(new)
	task.wait(0.4)
end
function acts.line(from, to)
	local first, last = document():GetViewport()
	local up = false
	if from < first or to > last then
		document():ForceSetSelectionAsync(to, 1)
		task.wait(0.3)
		first, last = document():GetViewport()
		if from < first then
			up = true
			document():ForceSetSelectionAsync(from, 1)
			task.wait(0.3)
			first = document():GetViewport()
		end
	end
	local long = 0
	for i = from, to do
		long = math.max(long, #(string.gsub(document():GetLine(i), "\t", "    ")))
	end
	return function()
		task.wait(1.2)
	end, HttpService:JSONEncode({
		first = first,
		long = long,
		-- After scrolling down, the first line is not whole.
		cut = first > 1 and not up,
	})
end
function acts.play()
	LogService:ClearOutput()
	-- record.mjs needs some time to tidy up, and cuts it out.
	local later = plan.later
	TestService:SetAttribute("Start", now() + later * 1000)
	ready += later
	task.wait(1.5 + later)
end
function acts.stop()
	task.wait(1.8)
end
acts["until"] = function(seconds)
	task.wait(math.max(0, seconds - (now() - TestService:GetAttribute("Start")) / 1000))
end
function acts.clear()
	LogService:ClearOutput()
end

game:GetService("StarterPlayer").LoadCharacterAppearance = false
log("ready")
-- Studio shows all its menus only while a script is open.
open = Instance.new("Script")
open.Parent = game:GetService("ServerScriptService")
Editor:OpenScriptDocumentAsync(open)
task.wait(plan.prepare - 2)
pcall(function()
	document():CloseAsync()
end)
open:Destroy()
task.wait(2)
LogService:ClearOutput()
-- Another plugin of this computer puts this into every place.
local foreign = workspace:FindFirstChild("Wire Art Lines")
if foreign then
	foreign:Destroy()
end
for i, step in plan.steps do
	if i == plan.first then
		log("began")
	end
	if step[1] == "play" then
		TestService:SetAttribute("Run", i)
	end
	-- A step can wait before it is written down, and go on after it.
	local entry = "step"
	local ok, more, extra
	local waits = step[1] == "say" or step[1] == "line" or step[1] == "spot"
	if not waits then
		log(entry, i)
	end
	ok, more, extra = pcall(acts[step[1]], table.unpack(step, 2))
	if not ok then
		log("FAIL", i, step[1], more)
		return
	end
	if waits then
		log(entry, i, extra or "")
		more()
	end
end
task.wait(math.max(0, ready - os.clock()) + 0.6)
log("ended")
for path, text in plan.makes do
	local ok, item = pcall(find, path)
	local source = ok and Editor:GetEditorSource(item) or "nothing"
	if string.gsub(source, "%s+$", "") ~= string.gsub(text, "%s+$", "") then
		log("FAIL", "not as planned:", path, source)
		return
	end
end
log("done")
