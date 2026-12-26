/** Software the desktop app can find and open (ids match software.rs). */
export const software = [
  [
    "blender",
    "Blender",
    "3D models and animation. Export FBX or glTF for your engine.",
  ],
  [
    "cascadeur",
    "Cascadeur",
    "Character animation. Export FBX for your engine.",
  ],
  [
    "blockbench",
    "Blockbench",
    "Low-poly and voxel models. Export glTF or OBJ.",
  ],
  ["krita", "Krita", "Painting and concept art. Export PNG."],
  ["gimp", "GIMP", "Image editing. Export PNG."],
  ["inkscape", "Inkscape", "Vector art and icons. Export PNG or SVG."],
  ["aseprite", "Aseprite", "Pixel art. Export a PNG sprite sheet."],
  ["audacity", "Audacity", "Recording and sound editing. Export WAV or OGG."],
  ["lmms", "LMMS", "Music making. Export WAV or OGG."],
  ["reaper", "REAPER", "Audio production. Render WAV or OGG."],
  ["figma", "Figma", "Game menus and interface design. Export PNG or SVG."],
  [
    "roblox",
    "Roblox Studio",
    "Roblox games in Luau. Paste scripts from the assistant.",
  ],
  [
    "gamemaker",
    "GameMaker",
    "2D games in GML. Paste scripts from the assistant.",
  ],
  [
    "clickteam",
    "Clickteam Fusion 2.5",
    "2D games with event sheets instead of code.",
  ],
  ["vscode", "Visual Studio Code", "Code editor for every engine."],
  ["visualstudio", "Visual Studio", "C# for Unity and C++ for Unreal."],
  ["rider", "JetBrains Rider", "C# for Unity and C++ for Unreal."],
  [
    "drawio",
    "draw.io",
    "Diagrams and plans. Opens the files of the Game Planner.",
  ],
  [
    "githubdesktop",
    "GitHub Desktop",
    "Save versions of your project with Git.",
  ],
].map(([id, name, transfer]) => ({ id, name, transfer }));
