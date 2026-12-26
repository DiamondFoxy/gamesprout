import { godotStarter } from "../../godot-starter.mjs";

const files = {
  ...godotStarter,
  "player.gd": godotStarter["player.gd"].replace("300.0", "600.0"),
};
delete files[".vscode/extensions.json"];
// The second part. scripts/videos/godot/lessons has the first one, in Godot.
export default {
  name: "my-godot-game",
  first: {
    from: "visual-studio-code-for-games-11-s2",
    pictures: [
      {
        step: 1,
        label: "Editor Settings",
        shot: "menu",
        box: [222, 43, 350, 22],
      },
      {
        step: 2,
        label: "Use External Editor",
        shot: "found",
        box: [400, 228, 380, 24],
      },
      { step: 3, label: "Exec Path", shot: "flags", box: [400, 165, 680, 24] },
      { step: 4, label: "Exec Flags", shot: "flags", box: [400, 196, 680, 24] },
      { step: 5, label: "Run", shot: "last", box: [1076, 8, 28, 28] },
    ],
  },
  files,
  extensions: ["geequlim.godot-tools"],
  before: async (v) => {
    await v.wait(3);
    const ignore = v.page.locator(".notifications-toasts .monaco-button", {
      hasText: "Ignore",
    });
    if (await ignore.isVisible()) await ignore.click();
  },
  steps: async (v) => {
    await v.say(
      "From now on, a double click on a script in Godot opens it here.",
      "من الآن فصاعدًا يفتح النقر المزدوج على سكربت في Godot الملف هنا.",
      6,
    );
    await v.click(v.file("player.gd"), "player.gd");
    await v.wait(2);
    await v.say(
      "Godot also names the line. So you land where an error is, not at the top.",
      "يحدد Godot السطر أيضًا، فتصل إلى مكان الخطأ لا إلى الأعلى.",
    );
    await v.goto(12);
    await v.show(await v.lines(12), "The line");
    await v.say(
      "If nothing opens, the path is wrong. The properties of the VS Code shortcut show the right one.",
      "إذا لم يُفتح شيء فالمسار خاطئ. انظر إلى خصائص اختصار VS Code لتجده.",
    );
    await v.say(
      "Unity has the same setting: Edit, Preferences, External Tools.",
      "في Unity الإعداد نفسه: Edit ثم Preferences ثم External Tools.",
    );
  },
};
