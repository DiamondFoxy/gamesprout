import { msg } from "../../i18n";
import type { ProjectFiles } from "./project";

/** VS Code offers these extensions when the folder opens. */
const extensions = (...recommendations: string[]) =>
  JSON.stringify({ recommendations }, null, 2) + "\n";
const launch = (...configurations: object[]) =>
  JSON.stringify({ version: "0.2.0", configurations }, null, 2) + "\n";

const python = `import random


def answer(guess: int, secret: int) -> str:
    """Compares a guess with the secret number."""
    if guess < secret:
        return "Too low"
    if guess > secret:
        return "Too high"
    return "Correct"


def play() -> None:
    secret = random.randint(1, 20)
    tries = 0
    print("Guess the number from 1 to 20.")
    while True:
        text = input("Your guess: ")
        if not text.isdigit():
            print("Write a number, such as 7.")
            continue
        tries += 1
        result = answer(int(text), secret)
        print(result)
        if result == "Correct":
            print(f"You needed {tries} tries.")
            return


if __name__ == "__main__":
    play()
`;
const csharp = `int secret = Random.Shared.Next(1, 21);
int tries = 0;
Console.WriteLine("Guess the number from 1 to 20.");

while (true)
{
    Console.Write("Your guess: ");
    string? text = Console.ReadLine();
    if (text is null) return;
    if (!int.TryParse(text, out int guess))
    {
        Console.WriteLine("Write a number, such as 7.");
        continue;
    }

    tries++;
    string result = Answer(guess, secret);
    Console.WriteLine(result);
    if (result == "Correct") break;
}

Console.WriteLine($"You needed {tries} tries.");

// Compares a guess with the secret number.
static string Answer(int guess, int secret)
{
    if (guess < secret) return "Too low";
    if (guess > secret) return "Too high";
    return "Correct";
}
`;
const page = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Catch the stars</title>
    <style>
      body {
        margin: 0;
        display: grid;
        place-items: center;
        min-height: 100vh;
        background: #14142b;
      }
      canvas {
        background: #1f1f3d;
      }
    </style>
  </head>
  <body>
    <canvas id="game" width="640" height="360"></canvas>
    <script src="game.js"></script>
  </body>
</html>
`;
const javascript = `const canvas = document.getElementById("game");
const pen = canvas.getContext("2d");
const speed = 320; // pixels each second
const player = { x: 290, y: 320, width: 60, height: 16 };
const star = { x: 320, y: 0, size: 14, fall: 140 };
const keys = new Set();
let score = 0;
let last = performance.now();

addEventListener("keydown", (event) => keys.add(event.key));
addEventListener("keyup", (event) => keys.delete(event.key));

function newStar() {
  star.x = 20 + Math.random() * (canvas.width - 40);
  star.y = 0;
}

function update(seconds) {
  if (keys.has("ArrowLeft")) player.x -= speed * seconds;
  if (keys.has("ArrowRight")) player.x += speed * seconds;
  player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));

  star.y += star.fall * seconds;
  const caught =
    star.y + star.size > player.y &&
    star.x > player.x &&
    star.x < player.x + player.width;
  if (caught) {
    score += 1;
    newStar();
  } else if (star.y > canvas.height) {
    score = 0;
    newStar();
  }
}

function draw() {
  pen.clearRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = "#7c6cf2";
  pen.fillRect(player.x, player.y, player.width, player.height);
  pen.fillStyle = "#ffd85e";
  pen.fillRect(star.x - star.size / 2, star.y, star.size, star.size);
  pen.fillStyle = "white";
  pen.font = "20px sans-serif";
  pen.fillText("Stars: " + score, 16, 30);
}

function frame(now) {
  // The time since the last picture keeps the speed the same on every screen.
  const seconds = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(seconds);
  draw();
  requestAnimationFrame(frame);
}

newStar();
requestAnimationFrame(frame);
`;
const godotProject = `config_version=5

[application]

config/name="My Game"
run/main_scene="res://main.tscn"
config/features=PackedStringArray("4.3")
`;
const godotScene = `[gd_scene load_steps=4 format=3]

[ext_resource type="Script" path="res://player.gd" id="1"]

[sub_resource type="RectangleShape2D" id="body"]
size = Vector2(64, 64)

[sub_resource type="RectangleShape2D" id="ground"]
size = Vector2(1152, 60)

[node name="Main" type="Node2D"]

[node name="Player" type="CharacterBody2D" parent="."]
position = Vector2(300, 300)
script = ExtResource("1")

[node name="Picture" type="Polygon2D" parent="Player"]
color = Color(0.49, 0.42, 0.95, 1)
polygon = PackedVector2Array(-32, -32, 32, -32, 32, 32, -32, 32)

[node name="CollisionShape2D" type="CollisionShape2D" parent="Player"]
shape = SubResource("body")

[node name="Floor" type="StaticBody2D" parent="."]
position = Vector2(576, 618)

[node name="Picture" type="Polygon2D" parent="Floor"]
color = Color(0.36, 0.7, 0.45, 1)
polygon = PackedVector2Array(-576, -30, 576, -30, 576, 30, -576, 30)

[node name="CollisionShape2D" type="CollisionShape2D" parent="Floor"]
shape = SubResource("ground")
`;
const gdscript = `extends CharacterBody2D

const SPEED := 300.0
const JUMP_VELOCITY := -500.0


func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	if Input.is_action_just_pressed("ui_accept") and is_on_floor():
		velocity.y = JUMP_VELOCITY
	velocity.x = Input.get_axis("ui_left", "ui_right") * SPEED
	move_and_slide()
`;
const luau = `--!strict
-- Put this Script inside a Part named Coin in Roblox Studio.
local Players = game:GetService("Players")

local coin = script.Parent :: BasePart
local taken = false

local function onTouched(hit: BasePart)
	local character = hit.Parent
	local player = character and Players:GetPlayerFromCharacter(character)
	if taken or not player then
		return
	end
	taken = true
	print(player.Name .. " found a coin")
	coin:Destroy()
end

coin.Touched:Connect(onTouched)
`;
const readme = (title: string, start: string[], tryThis: string[]) =>
  [
    `# ${title}`,
    "",
    "## Start it",
    "",
    ...start.map((line, index) => `${index + 1}. ${line}`),
    "",
    "## Try this",
    "",
    ...tryThis.map((line) => `- ${line}`),
    "",
  ].join("\n");

export interface Starter {
  id: string;
  name: string;
  about: string;
  needs: string;
  files: ProjectFiles;
}
/** Small projects that run as they are. starters.test.ts checks their files. */
export const starters: Starter[] = [
  {
    id: "web",
    name: msg("Web game (JavaScript)"),
    about: msg("Catch falling stars in the browser."),
    needs: msg("Needs only a web browser."),
    files: {
      "index.html": page,
      "game.js": javascript,
      "README.md": readme(
        "Catch the stars",
        [
          "Open `index.html` in your browser. Or press F5 in VS Code and choose your browser.",
          "Move with the left and right arrow keys.",
        ],
        [
          "Change `speed` in `game.js`, save, and reload the page.",
          "Let the star fall faster after each catch.",
          "Click left of a line number in `update` to add a breakpoint, then press F5.",
        ],
      ),
      ".vscode/launch.json": launch(
        ...[
          ["Play in Chrome", "chrome"],
          ["Play in Edge", "msedge"],
        ].map(([name, type]) => ({
          name,
          type,
          request: "launch",
          file: "${workspaceFolder}/index.html",
        })),
      ),
    },
  },
  {
    id: "python",
    name: msg("Text game (Python)"),
    about: msg("Guess a number in the terminal."),
    needs: msg("Needs Python 3."),
    files: {
      "main.py": python,
      "README.md": readme(
        "Guess the number",
        [
          "Install the Python extension when VS Code offers it.",
          "Open the terminal with Terminal > New Terminal.",
          "Run `python main.py`. On Linux and macOS the command can be `python3 main.py`.",
        ],
        [
          "Let the player choose the highest number.",
          "Stop the game after five wrong guesses.",
          "Click left of a line number to add a breakpoint, then press F5.",
        ],
      ),
      ".vscode/extensions.json": extensions("ms-python.python"),
      ".vscode/launch.json": launch({
        name: "Play",
        type: "debugpy",
        request: "launch",
        program: "${workspaceFolder}/main.py",
        console: "integratedTerminal",
      }),
    },
  },
  {
    id: "csharp",
    name: msg("Text game (C#)"),
    about: msg("Guess a number in the terminal."),
    needs: msg("Needs the .NET SDK, version 8 or newer."),
    files: {
      "Game.csproj": `<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <!-- Uses the .NET version that is installed. -->
    <TargetFramework>net$(BundledNETCoreAppTargetFrameworkVersion)</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

</Project>
`,
      "Program.cs": csharp,
      "README.md": readme(
        "Guess the number",
        [
          "Install the C# extension when VS Code offers it.",
          "Open the terminal with Terminal > New Terminal.",
          "Run `dotnet run`.",
        ],
        [
          "Let the player choose the highest number.",
          "Stop the game after five wrong guesses.",
          "Move `Answer` into its own class and file.",
        ],
      ),
      ".vscode/extensions.json": extensions("ms-dotnettools.csharp"),
    },
  },
  {
    id: "godot",
    name: msg("2D game (Godot)"),
    about: msg("A square that runs and jumps."),
    needs: msg("Needs Godot 4.3 or newer."),
    files: {
      "project.godot": godotProject,
      "main.tscn": godotScene,
      "player.gd": gdscript,
      "README.md": readme(
        "Run and jump",
        [
          "In the Godot project list choose Import, then choose `project.godot`.",
          "Press F5 in Godot. Move with the arrow keys and jump with Space.",
          "In VS Code, install the godot-tools extension when it is offered.",
        ],
        [
          "Change `SPEED` or `JUMP_VELOCITY` in `player.gd`, save, and run it again.",
          "Add a platform: copy the Floor node and make it smaller.",
        ],
      ),
      ".vscode/extensions.json": extensions("geequlim.godot-tools"),
    },
  },
  {
    id: "roblox",
    name: msg("Script (Roblox Luau)"),
    about: msg("A coin that the player collects."),
    needs: msg("Needs Roblox Studio to run it."),
    files: {
      "coin.server.luau": luau,
      "README.md": readme(
        "Collect a coin",
        [
          "In Roblox Studio, add a Part and name it Coin.",
          "Add a Script inside it. Copy the text of `coin.server.luau` into the Script.",
          "Press Play and walk into the coin. The Output window shows a message.",
        ],
        [
          "Let the coin come back after five seconds.",
          "Count the coins of each player.",
        ],
      ),
      ".vscode/extensions.json": extensions("JohnnyMorganz.luau-lsp"),
    },
  },
];
