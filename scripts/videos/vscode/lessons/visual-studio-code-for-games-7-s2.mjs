import * as c from "../../../learning-content/vscode-code.mjs";
const broken = c.page3.replace(
  '    <script src="scripts/star.js"></script>\n',
  "",
);
export default {
  files: c.after[6],
  makes: { "index.html": c.page3 },
  steps: async (v) => {
    void broken;
    await v.say(
      "Some mistakes show only while the game runs. In this task you find one.",
      "بعض الأخطاء لا تظهر إلا أثناء تشغيل اللعبة. في هذه المهمة تجد واحدًا.",
    );
    await v.say(
      "Open index.html, click line 11 and press Ctrl, Shift and K. That deletes the line of star.js.",
      "افتح index.html وانقر السطر 11 واضغط Ctrl وShift وK. هذا يحذف سطر star.js.",
      1,
    );
    await v.click(v.file("index.html"), "index.html");
    await v.show(await v.lines(11), "Line 11");
    await v.goto(11);
    await v.keys("Control+Shift+K");
    await v.save();
    await v.say(
      "VS Code underlines nothing. Every line by itself is correct.",
      "لا يضع VS Code خطًا تحت شيء، فكل سطر وحده صحيح.",
    );
    await v.say(
      "Press F5. The game stays dark.",
      "اضغط F5. تبقى اللعبة مظلمة.",
      2,
    );
    await v.keys("F5");
    await v.wait(4.5);
    await v.shot("error");
    await v.say(
      "Press Ctrl, Shift and Y to open the Debug Console. The error is there, in red.",
      "اضغط Ctrl وShift وY لفتح Debug Console. الخطأ هناك بالأحمر.",
      3,
    );
    if (!(await v.page.locator(".repl").isVisible()))
      await v.keys("Control+Shift+Y");
    await v.wait(0.8);
    await v.show(v.page.locator(".repl"), "Debug Console", 2);
    await v.say(
      "First comes the kind: a ReferenceError. Something is used that does not exist.",
      "أولًا يأتي النوع: ReferenceError. أي استُخدم شيء غير موجود.",
    );
    await v.say(
      "Then the reason: newStar is not defined. And below it the place: game.js and a line number.",
      "ثم السبب: newStar is not defined. وتحته المكان: game.js ورقم سطر.",
    );
    await v.say(
      "Click the place on the right. You land at the line that failed.",
      "انقر المكان على اليمين فتصل إلى السطر الذي فشل.",
      4,
    );
    await v.click(
      v.page.locator(".repl .monaco-list-row .source").first(),
      "The place",
    );
    await v.wait(1);
    await v.shot("place");
    await v.say(
      "The line itself is fine. Ask where newStar is written: in star.js. The page does not load it.",
      "السطر نفسه سليم. اسأل أين كُتبت newStar: في star.js، والصفحة لا تحمّله.",
    );
    await v.say(
      "End the game with Shift and F5. Put the line back in index.html and save.",
      "أنهِ اللعبة بـ Shift مع F5. أعد السطر إلى index.html واحفظ.",
      5,
    );
    await v.keys("Shift+F5");
    await v.wait(0.8);
    await v.click(v.tab("index.html"), "index.html");
    await v.goto(10);
    await v.page.keyboard.press("Enter");
    await v.selectLine();
    await v.type('    <script src="scripts/star.js"></script>', 0.03);
    await v.save();
    await v.say(
      "Press F5 again. The game runs.",
      "اضغط F5 مجددًا. اللعبة تعمل.",
      6,
    );
    await v.keys("F5");
    await v.wait(3);
    await v.catchStars(1);
    await v.keys("Shift+F5");
    await v.say(
      "Unity, Godot and Roblox write errors in the same way: kind, reason and place.",
      "تكتب Unity وGodot وRoblox الأخطاء بالطريقة نفسها: النوع والسبب والمكان.",
    );
  },
};
