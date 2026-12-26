import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: c.after[8],
  prepare: c.saved,
  makes: { "scripts/game.js": c.game10 },
  steps: async (v) => {
    await v.say(
      "In this task you take in a new version of a script, but look at it first.",
      "في هذه المهمة تأخذ إصدارًا جديدًا من سكربت لكنك تنظر إليه أولًا.",
    );
    await v.say(
      "Code can come from a lesson, a friend or an AI. Put it in a new file, not over your own.",
      "قد تأتي الشيفرة من درس أو صديق أو ذكاء اصطناعي. ضعها في ملف جديد لا فوق ملفك.",
      1,
    );
    await v.make("new-game.js");
    await v.say(
      "Paste the new version from this task and save.",
      "الصق الإصدار الجديد من هذه المهمة واحفظ.",
    );
    await v.paste(c.game10);
    await v.save();
    await v.say(
      "Right-click your own game.js and choose Select for Compare.",
      "انقر ملفك game.js بالزر الأيمن واختر Select for Compare.",
      2,
    );
    await v.click(v.file("scripts"));
    await v.click(v.file("game.js"), "game.js", { button: "right" });
    await v.choose("Select for Compare");
    await v.say(
      "Then right-click new-game.js and choose Compare with Selected.",
      "ثم انقر new-game.js بالزر الأيمن واختر Compare with Selected.",
    );
    await v.click(v.file("new-game.js"), "new-game.js", { button: "right" });
    await v.choose("Compare with Selected");
    await v.wait(1.5);
    await v.keys("Control+B");
    await v.wait(0.8);
    await v.shot("diff");
    await v.say(
      "Yours is on the left, the new one on the right. Only the green lines are new.",
      "ملفك على اليسار والجديد على اليمين. الأسطر الخضراء فقط هي الجديدة.",
      3,
    );
    await v.show(
      v.page.locator(".monaco-diff-editor").first(),
      "Green lines are new",
      2,
    );
    await v.say(
      "Read each one and ask what it does. Here the stars fall faster after each catch.",
      "اقرأ كل سطر واسأل ماذا يفعل. هنا تسقط النجوم أسرع بعد كل التقاط.",
    );
    await v.say(
      "Never use code that you do not understand. Ask, or leave it out.",
      "لا تستخدم أبدًا شيفرة لا تفهمها. اسأل أو اتركها.",
    );
    await v.keys("Control+B");
    await v.say(
      "Good. Open your game.js, replace everything with the new version, and save.",
      "جيد. افتح ملفك game.js واستبدل كل شيء بالإصدار الجديد واحفظ.",
      4,
    );
    await v.click(v.file("game.js"));
    await v.wait(0.8);
    await v.goto(1);
    await v.replace(c.game10);
    await v.save();
    await v.say(
      "Delete new-game.js. You do not need it any more.",
      "احذف new-game.js، فلم تعد تحتاجه.",
      5,
    );
    await v.click(v.file("new-game.js"), "new-game.js", { button: "right" });
    await v.choose("Delete");
    await v.confirm(/Move to Recycle Bin|Delete/);
    await v.wait(1);
    await v.shot("deleted");
    await v.say(
      "Press F5 and catch some stars. They get faster and faster.",
      "اضغط F5 والتقط بعض النجوم. تزداد سرعتها شيئًا فشيئًا.",
      6,
    );
    await v.keys("F5");
    await v.wait(3);
    await v.catchStars(5, 16);
    await v.keys("Shift+F5");
    await v.say(
      "It works, so commit it. If it did not, Discard Changes would bring the old one back.",
      "إنه يعمل، فاحفظه بـ Commit. ولو لم يعمل لأعاد Discard Changes القديم.",
    );
  },
};
