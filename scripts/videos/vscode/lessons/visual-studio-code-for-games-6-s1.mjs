import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: c.after[5],
  makes: { ".vscode/launch.json": c.launch },
  steps: async (v) => {
    await v.say(
      "In this task you start the game with one key and stop it in the middle to look inside.",
      "في هذه المهمة تشغّل اللعبة بمفتاح واحد وتوقفها في منتصفها لتنظر داخلها.",
    );
    await v.say(
      "Press New File and write .vscode/launch.json, with a dot at the start.",
      "اضغط New File واكتب ‎.vscode/launch.json مع نقطة في البداية.",
      1,
    );
    await v.make(".vscode/launch.json");
    await v.paste(c.launch);
    await v.save();
    await v.say(
      "It tells VS Code what F5 should start: your page, in the browser of VS Code.",
      "يخبر VS Code بما يشغّله F5: صفحتك في متصفح VS Code.",
    );
    await v.show(await v.lines(6, 8), "What to start");
    await v.say(
      "Open game.js. Click left of line 10, where the score goes up. The red dot is a breakpoint.",
      "افتح game.js. انقر يسار السطر 10 حيث تزيد النقاط. النقطة الحمراء هي breakpoint.",
      2,
    );
    await v.click(v.file("scripts"));
    await v.click(v.file("game.js"), "game.js");
    await v.dot(await v.gutter(10), "Click here");
    await v.say("Press F5. The game starts.", "اضغط F5 فتبدأ اللعبة.", 3);
    await v.keys("F5");
    await v.wait(4);
    await v.say(
      "Click in the game and catch a star.",
      "انقر داخل اللعبة والتقط نجمة.",
    );
    await v.catchStars(1);
    await v.wait(1.5);
    await v.say(
      "The game stands still, exactly before the yellow line runs.",
      "تتوقف اللعبة تمامًا قبل تنفيذ السطر الأصفر.",
      4,
    );
    await v.shot("paused");
    await v.show(await v.lines(10), "Paused here");
    await v.say(
      "Under Variables you see every value at this moment. Open Script, and look for score.",
      "تحت Variables ترى كل القيم في هذه اللحظة. افتح Script وابحث عن score.",
    );
    await v.script();
    await v.show(await v.value("score"), "Variables", 2.5);
    await v.say(
      "Press F10 to run one line. The score changes from 0 to 1.",
      "اضغط F10 لتنفيذ سطر واحد، فتتغير score من 0 إلى 1.",
      5,
    );
    await v.keys("F10");
    await v.wait(1.2);
    await v.show(await v.value("score"), "One more", 2);
    await v.shot("step");
    await v.say(
      "Press F5 to let the game go on until the next star.",
      "اضغط F5 لتتابع اللعبة حتى النجمة التالية.",
      6,
    );
    await v.keys("F5");
    await v.wait(1.5);
    await v.say(
      "Click the red dot again to remove it. Shift and F5 ends the game.",
      "انقر النقطة الحمراء مجددًا لإزالتها. وينهي Shift مع F5 اللعبة.",
    );
    await v.click(v.tab("game.js"));
    await v.dot(await v.gutter(10));
    await v.keys("Shift+F5");
    await v.wait(1);
    await v.say(
      "If the game does not stop, the dot is on another line, or you did not start it with F5.",
      "إذا لم تتوقف اللعبة، فالنقطة على سطر آخر أو أنك لم تشغّلها بـ F5.",
    );
  },
};
