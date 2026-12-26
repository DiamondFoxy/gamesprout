import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: { ...c.after[8], "scripts/game.js": c.game10 },
  prepare: c.saved,
  makes: { "README.md": c.readme, ".gitignore": "*.zip" },
  steps: async (v) => {
    await v.say(
      "In this task you pack your project into one ZIP file that you can give to others.",
      "في هذه المهمة تحزم مشروعك في ملف ZIP واحد تستطيع إعطاءه للآخرين.",
    );
    await v.say(
      "Make README.md. It tells others what this is and how to play it.",
      "أنشئ README.md. يخبر الآخرين ما هذا وكيف يلعبونه.",
      1,
    );
    await v.make("README.md");
    await v.paste(c.readme);
    await v.save();
    await v.show(await v.lines(1, 6), "README.md");
    await v.say(
      "Make .gitignore with the text *.zip. Git then leaves ZIP files out.",
      "أنشئ ‎.gitignore وفيه النص ‎*.zip، فيتجاهل Git ملفات ZIP.",
      2,
    );
    await v.make(".gitignore");
    await v.type("*.zip", 0.12);
    await v.save();
    await v.say(
      "Passwords and keys never belong in a project that you share.",
      "لا تضع كلمات المرور والمفاتيح أبدًا في مشروع تشاركه.",
    );
    await v.say(
      "Commit both files. Only what is committed goes into the ZIP.",
      "احفظ الملفين بـ Commit. لا يدخل ZIP إلا ما حُفظ.",
      3,
    );
    await v.click(v.side("Source Control"), "Source Control");
    await v.wait(1);
    await v.click(v.message);
    await v.type("Explain how to play", 0.06);
    await v.click(v.commit, "Commit");
    await v.confirm(/^Yes$/);
    await v.wait(2);
    await v.say(
      "Open a terminal and write: git archive -o star-game.zip HEAD",
      "افتح الطرفية واكتب: git archive -o star-game.zip HEAD",
      4,
    );
    await v.terminalMenu();
    await v.run("git archive -o star-game.zip HEAD", 1.5);
    await v.click(v.side("Explorer"));
    await v.show(v.file("star-game.zip"), "star-game.zip");
    await v.say(
      "Look inside with: tar -tf star-game.zip. It lists the files.",
      "انظر داخله بواسطة: tar -tf star-game.zip، فيعرض الملفات.",
      5,
    );
    await v.click(v.terminal);
    await v.run("clear", 0.5);
    await v.run("tar -tf star-game.zip", 1.5);
    await v.show(v.terminal, "Files in the ZIP", 2);
    await v.say(
      "Test it like a stranger: unpack it into an empty folder and open that copy.",
      "اختبره كشخص غريب: فك ضغطه في مجلد فارغ وافتح تلك النسخة.",
      6,
    );
    await v.run("clear", 0.5);
    await v.run("mkdir ../test", 1);
    await v.run("tar -xf star-game.zip -C ../test", 1);
    await v.run("ls ../test", 1.5);
    await v.show(v.terminal, "The copy", 2);
    await v.say(
      "Open index.html of the copy in your browser. If it plays there, it plays for others too.",
      "افتح index.html من النسخة في متصفحك. إذا عملت هناك فستعمل للآخرين أيضًا.",
    );
    await v.say(
      "The other way works too: unpack a ZIP and choose File, Open Folder.",
      "والعكس يعمل أيضًا: فك ضغط ملف ZIP واختر File ثم Open Folder.",
    );
  },
};
