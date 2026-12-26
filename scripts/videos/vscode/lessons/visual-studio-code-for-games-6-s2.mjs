import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: c.after[6],
  steps: async (v) => {
    await v.say(
      "In this task you follow one value, and stop only when it matters.",
      "في هذه المهمة تتابع قيمة واحدة ولا تتوقف إلا عندما يهمك الأمر.",
    );
    await v.say(
      "Open star.js and add a breakpoint in line 9. It runs in every frame.",
      "افتح star.js وأضف breakpoint في السطر 9. يُنفَّذ في كل إطار.",
      1,
    );
    await v.click(v.file("scripts"));
    await v.click(v.file("star.js"), "star.js");
    await v.dot(await v.gutter(9), "Click here");
    await v.keys("F5");
    await v.wait(4.5);
    await v.shot("paused");
    await v.say(
      "The game stops at once. Point at Watch, press plus and write star.y.",
      "تتوقف اللعبة فورًا. ضع المؤشر على Watch واضغط علامة الجمع واكتب star.y.",
      2,
    );
    await v.watchFor("star.y");
    await v.say(
      "Press F5 a few times. Each frame adds a little to star.y, so the star falls.",
      "اضغط F5 عدة مرات. يضيف كل إطار قليلًا إلى star.y فتسقط النجمة.",
      3,
    );
    await v.keys("F5", 4);
    await v.show(v.page.locator(".debug-watch"), "Watch", 2);
    await v.say(
      "Stopping in every frame is slow. Right-click the red dot and choose Edit Breakpoint.",
      "التوقف في كل إطار بطيء. انقر النقطة الحمراء بالزر الأيمن واختر Edit Breakpoint.",
      4,
    );
    await v.dot(await v.gutter(9), undefined, { button: "right" });
    await v.choose("Edit Breakpoint...");
    await v.wait(0.6);
    await v.say(
      "Write star.y > 300 and press Enter.",
      "اكتب star.y > 300 واضغط Enter.",
    );
    await v.type("star.y > 300", 0.09);
    await v.shot("condition");
    await v.keys("Enter");
    await v.keys("F5");
    await v.wait(3);
    await v.say(
      "Now the game runs until the star is nearly at the bottom, and only then it stops.",
      "تعمل اللعبة الآن حتى تصل النجمة قرب الأسفل، وعندها فقط تتوقف.",
    );
    await v.show(v.page.locator(".debug-watch"), "More than 300", 2);
    await v.say(
      "A logpoint does not stop at all. Remove the dot, right-click the place and choose Add Logpoint.",
      "لا يوقف logpoint اللعبة أبدًا. أزل النقطة وانقر المكان بالزر الأيمن واختر Add Logpoint.",
      5,
    );
    await v.dot(await v.gutter(9));
    await v.confirm(/^Remove Breakpoint$/);
    await v.wait(0.5);
    await v.shot("removed");
    await v.dot(await v.gutter(4), undefined, { button: "right" });
    await v.choose("Add Logpoint...");
    await v.wait(0.6);
    await v.say(
      "In line 4 write: star was at {star.x}. The part in brackets becomes the value.",
      "في السطر 4 اكتب: star was at {star.x}. يصبح الجزء بين القوسين هو القيمة.",
    );
    await v.type("star was at {star.x}", 0.07);
    await v.keys("Enter");
    await v.keys("F5");
    await v.wait(4);
    await v.say(
      "Each new star now writes a line in the Debug Console, while the game goes on.",
      "تكتب كل نجمة جديدة الآن سطرًا في Debug Console بينما تستمر اللعبة.",
    );
    await v.keys("Control+Shift+Y");
    await v.wait(3);
    await v.shot("log");
    await v.show(v.page.locator(".repl"), "Debug Console", 2);
    await v.keys("Shift+F5");
    await v.say(
      "Choose Run, Remove All Breakpoints when you are done.",
      "اختر Run ثم Remove All Breakpoints عندما تنتهي.",
      6,
    );
    await v.menu("Run", "Remove All Breakpoints");
    await v.wait(0.5);
    await v.say(
      "To practise, stop the game only when the score is above 3.",
      "للتدرب، أوقف اللعبة فقط عندما تتجاوز score الرقم 3.",
    );
  },
};
