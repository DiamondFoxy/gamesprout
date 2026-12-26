import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: c.after[10],
  prepare: c.saved,
  makes: {
    "index.html": c.page12,
    "scripts/danger.js": c.danger,
    "scripts/game.js": c.game12,
  },
  steps: async (v) => {
    await v.say(
      "The final project. You add a danger to your game, with everything from this course.",
      "المشروع النهائي. تضيف خطرًا إلى لعبتك مستخدمًا كل ما في هذه الدورة.",
    );
    await v.say(
      "Open Source Control. Click main at the bottom and make a branch named danger.",
      "افتح Source Control. انقر main في الأسفل وأنشئ فرعًا باسم danger.",
      1,
    );
    await v.click(v.side("Source Control"), "Source Control");
    await v.wait(1.5);
    await v.click(v.branch, "main");
    await v.wait(0.8);
    await v.click(v.row("Create new branch..."), "Create new branch");
    await v.wait(0.5);
    await v.type("danger", 0.1);
    await v.keys("Enter");
    await v.wait(1.5);
    await v.say(
      "Whatever goes wrong now, your working game is safe in main.",
      "مهما حدث الآن، تبقى لعبتك العاملة آمنة في main.",
    );
    await v.click(v.side("Explorer"));
    await v.say(
      "Make danger.js in the folder scripts and paste the code. A red box falls and can hit you.",
      "أنشئ danger.js في المجلد scripts والصق الشيفرة. يسقط صندوق أحمر وقد يصيبك.",
      2,
    );
    await v.make("danger.js", { inside: "scripts" });
    await v.paste(c.danger);
    await v.save();
    await v.say(
      "Load it in index.html. Copy the line of star.js and change the name.",
      "حمّله في index.html. انسخ سطر star.js وغيّر الاسم.",
      3,
    );
    await v.click(v.file("index.html"), "index.html");
    await v.goto(11);
    await v.keys("Shift+Alt+ArrowDown");
    await v.goto(12, 30);
    await v.page.mouse.dblclick(...v.at);
    await v.wait(0.4);
    await v.type("danger", 0.09);
    await v.show(await v.lines(12), "New line");
    await v.save();
    await v.say(
      "In game.js, add two lines below moveStar. A hit sets the score to zero.",
      "في game.js أضف سطرين تحت moveStar. تعيد الإصابة النقاط إلى الصفر.",
      4,
    );
    await v.click(v.file("game.js"), "game.js");
    await v.goto(8);
    await v.type(
      "\n  moveDanger(seconds);\n  if (dangerHits()) score = 0;",
      0.045,
    );
    await v.show(await v.lines(9, 10), "Two new lines");
    await v.say(
      "And one line in draw, before the white text.",
      "وسطرًا واحدًا في draw قبل النص الأبيض.",
    );
    await v.goto(28);
    await v.type("\n  drawDanger();", 0.06);
    await v.show(await v.lines(29), "Draw it");
    await v.save();
    await v.say(
      "Look at Problems with Ctrl, Shift and M. Is it empty? Then press F5.",
      "انظر إلى Problems بـ Ctrl وShift وM. هل هي فارغة؟ إذن اضغط F5.",
      5,
    );
    await v.keys("Control+Shift+M");
    await v.wait(2);
    await v.keys("Control+Shift+M");
    await v.keys("F5");
    await v.wait(3);
    await v.catchStars(6, 14);
    await v.say(
      "Catch the stars and stay away from the red box.",
      "التقط النجوم وابتعد عن الصندوق الأحمر.",
    );
    await v.catchStars(9, 8);
    await v.keys("Shift+F5");
    await v.say(
      "It works. Commit it in the branch danger.",
      "إنه يعمل. احفظه بـ Commit في الفرع danger.",
      6,
    );
    await v.click(v.side("Source Control"), "Source Control");
    await v.wait(1);
    await v.click(v.message);
    await v.type("Add a danger", 0.07);
    await v.click(v.commit, "Commit");
    await v.confirm(/^Yes$/);
    await v.wait(2);
    await v.say(
      "Go back to main at the bottom, and bring the branch in with the command Git: Merge.",
      "ارجع إلى main في الأسفل، ثم ضم الفرع بالأمر Git: Merge.",
      7,
    );
    await v.click(v.branch, "danger");
    await v.wait(0.8);
    await v.click(v.option("main"), "main");
    await v.wait(2);
    await v.command("git merge", "Git: Merge");
    await v.wait(1);
    await v.shot("merge");
    await v.click(v.option("danger"), "danger");
    await v.wait(2);
    await v.say(
      "main now has the danger too. You planned, wrote, tested and saved a change by yourself.",
      "أصبح الخطر في main أيضًا. لقد خططت لتغيير وكتبته واختبرته وحفظته بنفسك.",
    );
  },
};
