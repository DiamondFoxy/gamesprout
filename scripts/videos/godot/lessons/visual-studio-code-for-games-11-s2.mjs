import { godotStarter } from "../../godot-starter.mjs";

// The first part of this video. The VS Code recorder adds the second one.
export default {
  start: "empty",
  part: true,
  files: {
    "main.tscn": godotStarter["main.tscn"],
    "player.gd": godotStarter["player.gd"].replace("300.0", "600.0"),
  },
  settings: `
[application]

run/main_scene="res://main.tscn"

[display]

window/size/viewport_width=1152
window/size/viewport_height=648
window/size/window_width_override=960
window/size/window_height_override=540
window/stretch/mode="canvas_items"
`,
  before: [
    ["double", { item: "main.tscn" }],
    ["wait", 1],
    ["click", { item: "Player" }],
  ],
  steps: [
    [
      "say",
      "In this task you tell Godot to open your scripts in VS Code.",
      "في هذه المهمة تجعل Godot يفتح سكربتاتك في VS Code.",
    ],
    [
      "say",
      "In Godot, open the menu Editor and choose Editor Settings.",
      "في Godot افتح القائمة Editor واختر Editor Settings.",
      1,
    ],
    ["click", { menubar: "Editor" }],
    ["shot", "menu"],
    ["menu", "Editor Settings..."],
    ["wait", 1],
    [
      "say",
      "Search for “external” and switch on Use External Editor.",
      "ابحث عن “external” وفعّل Use External Editor.",
      2,
    ],
    ["click", { hint: "Filter Settings" }],
    ["type", "external"],
    ["wait", 1],
    ["click", { item: "External" }],
    ["wait", 0.5],
    ["shot", "found"],
    ["dump"],
    ["click", { prop: "use_external_editor", child: "CheckBox" }],
    [
      "say",
      "Exec Path is the place of VS Code on your computer. It can also be in your own AppData folder.",
      "Exec Path هو مكان VS Code على حاسوبك. وقد يكون أيضًا في مجلد AppData الخاص بك.",
      3,
    ],
    ["click", { prop: "exec_path", child: "LineEdit" }],
    ["type", "C:/Program Files/Microsoft VS Code/Code.exe"],
    ["key", "Enter"],
    [
      "say",
      "Exec Flags tell VS Code which folder, file and line to open. Copy them from this task.",
      "تخبر Exec Flags برنامج VS Code أي مجلد وملف وسطر يفتح. انسخها من هذه المهمة.",
      4,
    ],
    ["click", { prop: "exec_flags", child: "LineEdit" }],
    ["key", "Ctrl+A"],
    ["type", "{project} --goto {file}:{line}:{col}"],
    ["key", "Enter"],
    ["shot", "flags"],
    ["read"],
    [
      "say",
      "Close the settings. Godot has already saved them.",
      "أغلق الإعدادات. لقد حفظها Godot بالفعل.",
    ],
    ["click", { text: "Close" }],
    [
      "say",
      "Press F5 to play. The player is as fast as you wrote it in VS Code.",
      "اضغط F5 للعب. اللاعب سريع كما كتبته في VS Code.",
      5,
    ],
    ["click", { tip: "Run the project's main scene" }],
    ["wait", 2.5],
    ["game", "hold", ["Right"], 0.8],
    ["game", "hold", ["Left"], 0.9],
    ["game", "hold", ["Space"], 0.15],
    ["game", "hold", ["Right"], 0.6],
    ["read"],
  ],
};
