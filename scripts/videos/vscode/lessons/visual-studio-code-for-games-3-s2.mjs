import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: c.after[3],
  makes: { "jsconfig.json": c.jsconfig, "scripts/star.js": c.star4 },
  steps: async (v) => {
    await v.say(
      "In this task you jump through your code instead of scrolling.",
      "في هذه المهمة تنتقل داخل شيفرتك بسرعة بدل التمرير.",
    );
    await v.say(
      "First make a file named jsconfig.json next to index.html and paste this.",
      "أنشئ أولًا ملفًا باسم jsconfig.json بجانب index.html والصق هذا.",
      1,
    );
    await v.make("jsconfig.json");
    await v.paste(c.jsconfig);
    await v.save();
    await v.say(
      "It tells VS Code that all scripts belong together, and that it should check them.",
      "يخبر VS Code أن كل السكربتات تنتمي معًا وأن عليه فحصها.",
    );
    await v.say(
      "Press Ctrl and P and type a part of a name. Enter opens the file.",
      "اضغط Ctrl مع P واكتب جزءًا من الاسم. يفتح Enter الملف.",
      2,
    );
    await v.keys("Control+P");
    await v.type("game.js", 0.14);
    await v.show(v.row("game.js"), "Quick Open");
    await v.keys("Enter");
    await v.wait(1);
    await v.say(
      "Click starIsCaught and press F12. You land where it is written, in star.js.",
      "انقر starIsCaught واضغط F12، فتصل إلى مكان كتابتها في star.js.",
      3,
    );
    await v.goto(9, 10);
    await v.show(await v.lines(9), "starIsCaught");
    await v.wait(2);
    await v.keys("F12");
    await v.wait(1);
    await v.say(
      "Alt and the left arrow bring you back.",
      "يعيدك Alt مع السهم الأيسر إلى حيث كنت.",
    );
    await v.keys("Alt+ArrowLeft");
    await v.wait(0.6);
    await v.say(
      "Press Ctrl, Shift and F to search in all files. Type score.",
      "اضغط Ctrl وShift وF للبحث في كل الملفات. اكتب score.",
      4,
    );
    await v.keys("Control+Shift+F");
    await v.type("score", 0.12);
    await v.wait(1.5);
    await v.show(v.page.locator(".search-view .results"), "Results");
    await v.say(
      "Now give a thing a better name. Open star.js and click the word fall.",
      "أعطِ الآن شيئًا اسمًا أفضل. افتح star.js وانقر الكلمة fall.",
      5,
    );
    await v.click(v.side("Explorer"));
    await v.click(v.file("star.js"), "star.js");
    await v.wait(0.6);
    await v.goto(1, 41);
    await v.show(await v.lines(1));
    await v.say(
      "Press F2, type fallSpeed and press Enter.",
      "اضغط F2 واكتب fallSpeed ثم Enter.",
    );
    await v.keys("F2");
    await v.wait(0.5);
    await v.shot("rename");
    await v.keys("Control+A");
    await v.type("fallSpeed", 0.1);
    await v.keys("Enter");
    await v.wait(1);
    await v.say(
      "The name changed in every place at once. Search and replace could change wrong words too.",
      "تغيّر الاسم في كل مكان دفعة واحدة. أما البحث والاستبدال فقد يغيّر كلمات خاطئة أيضًا.",
    );
    await v.show(await v.lines(9), "Changed too");
    await v.save();
    await v.say(
      "If F12 finds nothing, check that jsconfig.json is next to index.html.",
      "إذا لم يجد F12 شيئًا، فتأكد من أن jsconfig.json بجانب index.html.",
    );
    await v.say(
      "To practise, find out where movePlayer is written.",
      "للتدرب، اعثر على مكان كتابة movePlayer.",
    );
  },
};
