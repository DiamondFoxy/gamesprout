import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  open: false,
  settings: {
    "security.workspace.trust.enabled": true,
    "editor.suggestOnTriggerCharacters": true,
  },
  makes: { "index.html": c.page1 },
  steps: async (v) => {
    await v.say(
      "In this task you make a project folder and a web page that you can open.",
      "في هذه المهمة تصنع مجلد مشروع وصفحة ويب تستطيع فتحها.",
    );
    await v.say(
      "Make an empty folder named star-game on your computer. Then choose File, Open Folder.",
      "أنشئ مجلدًا فارغًا باسم star-game على حاسوبك. ثم اختر File ثم Open Folder.",
      1,
    );
    await v.menu("File", "Open Folder...");
    await v.wait(1);
    await v.say(
      "Choose the folder. Your computer shows its own window for this.",
      "اختر المجلد. يعرض حاسوبك نافذته الخاصة لذلك.",
    );
    await v.keys("Control+A");
    await v.type(v.project.replaceAll("/", "\\") + "\\", 0.05);
    await v.wait(0.6);
    await v.click(
      v.page.locator(".quick-input-widget .monaco-button").first(),
      "OK",
    );
    await v.opened();
    await v.say(
      "A project in VS Code is simply a folder. The Explorer shows what is in it.",
      "المشروع في VS Code هو مجرد مجلد. ويعرض Explorer ما بداخله.",
    );
    await v.say(
      "A new folder opens in Restricted Mode. This is your own folder, so press Manage and Trust.",
      "يفتح المجلد الجديد في Restricted Mode. هذا مجلدك أنت، فاضغط Manage ثم Trust.",
      2,
    );
    await v.shot("trust");
    await v.click(v.page.getByText("Manage", { exact: true }), "Manage");
    await v.wait(1);
    await v.shot("trust2");
    await v.click(
      v.page
        .locator(".workspace-trust-editor .monaco-button", {
          hasText: /^Trust$/,
        })
        .first(),
      "Trust",
    );
    await v.wait(1);
    await v.say(
      "Never trust a folder with code from someone you do not know.",
      "لا تثق أبدًا بمجلد فيه شيفرة من شخص لا تعرفه.",
    );
    await v.keys("Control+W");
    await v.say(
      "Press New File in the Explorer and name it index.html.",
      "اضغط New File في Explorer وسمّه index.html.",
      3,
    );
    await v.make("index.html");
    await v.say(
      "Type an exclamation mark and press Tab. VS Code writes the page for you.",
      "اكتب علامة تعجب واضغط Tab، فيكتب VS Code الصفحة لك.",
      4,
    );
    await v.type("!", 0.1);
    await v.wait(1.5);
    await v.shot("emmet");
    await v.keys("Tab");
    await v.wait(0.6);
    await v.keys("Escape");
    await v.say(
      "The head holds facts about the page. The body holds what you see.",
      "يحوي head معلومات عن الصفحة، ويحوي body ما تراه.",
    );
    await v.say(
      "Change the title to Star game, and write a heading between the body tags.",
      "غيّر العنوان إلى Star game، واكتب عنوانًا بين وسمي body.",
      5,
    );
    await v.rewrite(6, "    <title>Star game</title>");
    await v.rewrite(9, "    <h1>My star game</h1>");
    await v.show(await v.lines(9), "New line");
    await v.say(
      "Save with Ctrl and S. The dot on the tab turns into a cross.",
      "احفظ بالضغط على Ctrl مع S. تتحول النقطة في اللسان إلى علامة إغلاق.",
    );
    await v.save();
    await v.say(
      "Right-click index.html and choose Open in Integrated Browser.",
      "انقر index.html بالزر الأيمن واختر Open in Integrated Browser.",
      6,
    );
    await v.openGame();
    await v.say(
      "Your page opens inside VS Code. If it is empty, save the file and look again.",
      "تفتح صفحتك داخل VS Code. إذا كانت فارغة، فاحفظ الملف وانظر مجددًا.",
    );
    await v.say(
      "To practise, change the heading, save, and press the Reload button above the page.",
      "للتدرب، غيّر العنوان واحفظ، ثم اضغط زر Reload فوق الصفحة.",
    );
  },
};
