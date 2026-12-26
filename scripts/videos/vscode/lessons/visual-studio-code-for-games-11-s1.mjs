import { godotStarter } from "../../godot-starter.mjs";

const faster = godotStarter["player.gd"].replace("300.0", "600.0");
const files = { ...godotStarter };
delete files[".vscode/extensions.json"];
export default {
  name: "my-godot-game",
  open: false,
  files,
  makes: { "player.gd": faster },
  steps: async (v) => {
    await v.say(
      "In this task you edit the script of a Godot game in VS Code.",
      "في هذه المهمة تعدّل سكربت لعبة Godot داخل VS Code.",
    );
    await v.say(
      "Choose File, Open Folder. Take the folder that holds project.godot, not a folder inside it.",
      "اختر File ثم Open Folder. خذ المجلد الذي يحوي project.godot لا مجلدًا بداخله.",
      1,
    );
    await v.menu("File", "Open Folder...");
    await v.wait(1);
    await v.keys("Control+A");
    await v.type(v.project.replaceAll("/", "\\") + "\\", 0.05);
    await v.wait(0.6);
    await v.click(
      v.page.locator(".quick-input-widget .monaco-button").first(),
      "OK",
    );
    await v.opened();
    await v.say(
      "This is the starter game from the VS Code page of this app. Your own project works too.",
      "هذه لعبة البداية من صفحة VS Code في هذا التطبيق. ويصلح مشروعك الخاص أيضًا.",
    );
    await v.show(v.file("project.godot"), "project.godot");
    await v.say(
      "Open Extensions, search for godot-tools and install it. It knows the language of Godot.",
      "افتح Extensions وابحث عن godot-tools وثبّتها. فهي تعرف لغة Godot.",
      2,
    );
    await v.click(v.side("Extensions"), "Extensions");
    await v.wait(1);
    await v.type("godot-tools", 0.08);
    await v.wait(3);
    await v.click(
      v.page
        .locator(".extensions-list .monaco-list-row", { hasText: "Geequlim" })
        .first(),
      "godot-tools",
    );
    await v.wait(2.5);
    await v.click(
      v.page.locator(".extension-editor .extension-action.install").first(),
      "Install",
    );
    await v.wait(1.5);
    await v.confirm(/^Trust Publisher/);
    await v.wait(6);
    await v.shot("installed");
    await v.say(
      "It asks where Godot is. You can select the program now, or press Ignore. The colours work without it.",
      "تسأل أين يوجد Godot. يمكنك اختيار البرنامج الآن أو الضغط على Ignore. الألوان تعمل بدونه.",
    );
    await v.click(
      v.page.locator(".notifications-toasts .monaco-button", {
        hasText: "Ignore",
      }),
      "Ignore",
    );
    await v.say(
      "Open player.gd. The colours show what is a word of Godot, a number or a name.",
      "افتح player.gd. تبيّن الألوان ما هو كلمة من Godot أو رقم أو اسم.",
      3,
    );
    await v.click(v.side("Explorer"));
    await v.click(v.file("player.gd"), "player.gd");
    await v.wait(2.5);
    await v.shot("colours");
    await v.say(
      "Change scripts here, but leave scenes to Godot. Their files end with .tscn.",
      "عدّل السكربتات هنا واترك المشاهد لـ Godot. تنتهي ملفاتها بـ ‎.tscn.",
    );
    await v.show(v.file("main.tscn"));
    await v.say(
      "In line 3, change the speed from 300 to 600 and save.",
      "في السطر 3 غيّر السرعة من 300 إلى 600 واحفظ.",
      4,
    );
    await v.goto(3, 17);
    await v.page.keyboard.press("Backspace");
    await v.type("6", 0.1);
    await v.show(await v.lines(3), "Twice as fast");
    await v.save();
    await v.say(
      "Go back to Godot. It sees the change by itself. Press F5 there to play.",
      "ارجع إلى Godot. يلاحظ التغيير وحده. اضغط F5 هناك للعب.",
      5,
    );
    await v.say(
      "If VS Code says that it cannot reach Godot, open the project in Godot first.",
      "إذا قال VS Code إنه لا يستطيع الوصول إلى Godot، فافتح المشروع في Godot أولًا.",
    );
    await v.say(
      "Unity and Unreal work in the same way. Open the folder of the project, and leave their own files alone.",
      "تعمل Unity وUnreal بالطريقة نفسها. افتح مجلد المشروع واترك ملفاتهما الخاصة كما هي.",
    );
  },
};
