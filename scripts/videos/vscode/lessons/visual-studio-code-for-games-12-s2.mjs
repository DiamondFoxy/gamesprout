import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: { ...c.after[12], "README.md": c.readme },
  prepare: c.saved,
  makes: { "README.md": c.readme12 },
  steps: async (v) => {
    await v.say(
      "The last task: check your game, give it a version number and share it.",
      "المهمة الأخيرة: افحص لعبتك وأعطها رقم إصدار وشاركها.",
    );
    await v.say(
      "Play it once from the start. Write down everything that annoys you.",
      "العبها مرة من البداية. اكتب كل ما يزعجك.",
      1,
    );
    await v.keys("F5");
    await v.wait(3);
    await v.catchStars(3, 12);
    await v.keys("Shift+F5");
    await v.say(
      "Add the new rule to README.md. Others do not know the red box.",
      "أضف القاعدة الجديدة إلى README.md، فالآخرون لا يعرفون الصندوق الأحمر.",
      2,
    );
    await v.click(v.file("README.md"), "README.md");
    await v.wait(0.8);
    await v.goto(5);
    await v.type("\n- Stay away from the red box.", 0.05);
    await v.save();
    await v.say(
      "Press Ctrl, Shift and V to see it as others see it.",
      "اضغط Ctrl وShift وV لتراه كما يراه الآخرون.",
    );
    await v.keys("Control+Shift+V");
    await v.wait(2);
    await v.shot("preview");
    await v.say(
      "Commit it. Then open a terminal and write: git tag v1.0",
      "احفظه بـ Commit. ثم افتح الطرفية واكتب: git tag v1.0",
      3,
    );
    await v.click(v.side("Source Control"), "Source Control");
    await v.wait(1);
    await v.click(v.message);
    await v.type("Describe the danger", 0.06);
    await v.click(v.commit, "Commit");
    await v.confirm(/^Yes$/);
    await v.wait(1.5);
    await v.terminalMenu();
    await v.run("git tag v1.0", 1.2);
    await v.say(
      "The tag is a name for this exact version. You find it again in ten years.",
      "الوسم اسم لهذا الإصدار بالضبط. وستجده مجددًا بعد عشر سنوات.",
    );
    await v.say(
      "Make the ZIP of that version: git archive -o star-game-1.0.zip v1.0",
      "أنشئ ZIP لذلك الإصدار: git archive -o star-game-1.0.zip v1.0",
      4,
    );
    await v.run("git archive -o star-game-1.0.zip v1.0", 1.5);
    await v.click(v.side("Explorer"));
    await v.show(v.file("star-game-1.0.zip"), "The ZIP");
    await v.say(
      "Give it to one person and watch. Do not explain anything. Where do they stop?",
      "أعطه لشخص واحد وراقب. لا تشرح شيئًا. أين يتوقف؟",
      5,
    );
    await v.say(
      "Change one thing after that, commit, and make version 1.1.",
      "غيّر بعد ذلك شيئًا واحدًا واحفظه ثم أنشئ الإصدار 1.1.",
      6,
    );
    await v.say(
      "You can now write, test, repair, save and share code in VS Code. Well done!",
      "تستطيع الآن كتابة الشيفرة واختبارها وإصلاحها وحفظها ومشاركتها في VS Code. أحسنت!",
    );
  },
};
