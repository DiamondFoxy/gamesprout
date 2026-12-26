import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: c.after[6],
  makes: { "scripts/game.js": c.game3 },
  steps: async (v) => {
    await v.say(
      "In this task you make two mistakes on purpose, and learn to read what VS Code says.",
      "في هذه المهمة ترتكب خطأين عمدًا وتتعلم قراءة ما يقوله VS Code.",
    );
    await v.say(
      "Open game.js. In line 23, change fillRect to filRect.",
      "افتح game.js. في السطر 23 غيّر fillRect إلى filRect.",
      1,
    );
    await v.click(v.file("scripts"));
    await v.click(v.file("game.js"), "game.js");
    await v.wait(2);
    await v.goto(23, 10);
    await v.page.keyboard.press("Backspace");
    await v.wait(1.8);
    await v.say(
      "A red line shows the place. The file in the Explorer turns red too.",
      "يحدد خط أحمر المكان، ويصبح الملف في Explorer أحمر أيضًا.",
    );
    await v.show(await v.lines(23), "Red line");
    await v.say(
      "Press Ctrl, Shift and M. The Problems panel lists every mistake with file and line.",
      "اضغط Ctrl وShift وM. تعرض لوحة Problems كل خطأ مع الملف والسطر.",
      2,
    );
    await v.keys("Control+Shift+M");
    await v.wait(0.8);
    const problems = v.page.locator(".markers-panel .monaco-list-row");
    await v.show(problems.nth(1), "Message, line and column", 2);
    await v.say(
      "Read it slowly: filRect does not exist here. Did you mean fillRect?",
      "اقرأها بتأنٍّ: filRect غير موجود هنا. هل قصدت fillRect؟",
    );
    await v.say(
      "Click the message. You land at the mistake.",
      "انقر الرسالة فتصل إلى الخطأ.",
      3,
    );
    await v.click(problems.nth(1), "The message");
    await v.wait(1);
    await v.goto(23, 9);
    await v.say(
      "Press Ctrl and the full stop, and choose Change spelling to fillRect.",
      "اضغط Ctrl مع النقطة واختر Change spelling to fillRect.",
    );
    await v.quickFix("Change spelling to 'fillRect'");
    await v.wait(1);
    await v.say(
      "Now remove the closing bracket in line 12, before else.",
      "أزل الآن القوس المغلق في السطر 12 قبل else.",
      4,
    );
    await v.check("scripts/game.js", c.game3, true);
    await v.goto(12, 4);
    await v.page.keyboard.press("Backspace");
    await v.wait(2);
    await v.shot("many");
    await v.say(
      "One missing bracket can give several messages. Always start with the first one.",
      "قد يسبب قوس ناقص عدة رسائل. ابدأ دائمًا بالأولى.",
    );
    await v.show(
      v.page.locator(".markers-panel .monaco-list-rows"),
      "Several messages",
      2,
    );
    await v.say(
      "Press Ctrl and Z to take the change back, and save.",
      "اضغط Ctrl مع Z للتراجع عن التغيير ثم احفظ.",
      5,
    );
    await v.keys("Control+Z");
    await v.wait(1.8);
    await v.save();
    await v.say(
      "The list is empty. Look here before each test, and you find many mistakes early.",
      "القائمة فارغة. انظر هنا قبل كل اختبار فتجد أخطاء كثيرة مبكرًا.",
    );
    await v.say(
      "To practise, change let score to const score and read the message.",
      "للتدرب، غيّر let score إلى const score واقرأ الرسالة.",
    );
  },
};
