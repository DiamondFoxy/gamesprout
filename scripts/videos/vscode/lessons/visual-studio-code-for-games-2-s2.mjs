import * as c from "../../../learning-content/vscode-code.mjs";
const moved = c.game1.replace("x: 290", "x: 40");
export default {
  files: c.after[1],
  makes: { "index.html": c.page2, "game.js": moved },
  steps: async (v) => {
    await v.say(
      "In this task you draw the player of your game with a script.",
      "في هذه المهمة ترسم لاعب لعبتك بواسطة سكربت.",
    );
    await v.say(
      "Make a second file next to index.html and name it game.js.",
      "أنشئ ملفًا ثانيًا بجانب index.html وسمّه game.js.",
      1,
    );
    await v.make("game.js");
    await v.say(
      "Copy the code from this task and paste it.",
      "انسخ الشيفرة من هذه المهمة والصقها.",
      2,
    );
    await v.paste(c.game1);
    await v.say(
      "The first two lines find the drawing area and take a pen for it.",
      "السطران الأولان يجدان منطقة الرسم ويأخذان قلمًا لها.",
    );
    await v.show(await v.lines(1, 2), "Drawing area");
    await v.say(
      "The player is a box. x and y are its place, then come its width and height.",
      "اللاعب صندوق. x وy هما مكانه، ثم يأتي عرضه وارتفاعه.",
    );
    await v.show(await v.lines(3));
    await v.say(
      "The last two lines choose purple and draw the box.",
      "السطران الأخيران يختاران اللون البنفسجي ويرسمان الصندوق.",
    );
    await v.show(await v.lines(5, 6));
    await v.save();
    await v.say(
      "Open index.html. Replace the heading with a canvas and a script line.",
      "افتح index.html. ضع canvas وسطر script مكان العنوان.",
      3,
    );
    await v.click(v.file("index.html"), "index.html");
    await v.goto(9);
    await v.selectLine();
    await v.wait(0.5);
    await v.paste(c.page2.split("\n").slice(8, 10).join("\n"));
    await v.say(
      "The canvas must come first. The script looks for it.",
      "يجب أن يأتي canvas أولًا، لأن السكربت يبحث عنه.",
    );
    await v.show(await v.lines(9, 10), "New lines");
    await v.save();
    await v.say(
      "Open the page in the browser again. The purple bar is your player.",
      "افتح الصفحة في المتصفح مرة أخرى. الشريط البنفسجي هو لاعبك.",
      4,
    );
    await v.openGame();
    await v.read();
    await v.say(
      "Right-click the tab of game.js and choose Split Right. Now you see code and game together.",
      "انقر لسان game.js بالزر الأيمن واختر Split Right، فترى الشيفرة واللعبة معًا.",
      5,
    );
    await v.click(v.tab("game.js"), "game.js", { button: "right" });
    await v.choose("Split Right");
    await v.wait(1);
    await v.say(
      "Ctrl and B hides the Explorer, so there is more room.",
      "يخفي Ctrl مع B جزء Explorer لتتوفر مساحة أكبر.",
    );
    await v.keys("Control+B");
    await v.say(
      "Change x from 290 to 40 and save.",
      "غيّر x من 290 إلى 40 واحفظ.",
    );
    await v.rewrite(3, moved.split("\n")[2]);
    await v.page.keyboard.press("Home");
    await v.save();
    await v.say(
      "Then press the Reload button above the game.",
      "ثم اضغط زر Reload فوق اللعبة.",
    );
    await v.click(v.reload, "Reload");
    await v.say(
      "The player jumps to the left. You changed the game with one number.",
      "ينتقل اللاعب إلى اليسار. لقد غيّرت اللعبة برقم واحد.",
    );
    await v.say(
      "If nothing is drawn, compare the file name in the script line with the real name.",
      "إذا لم يُرسم شيء، فقارن اسم الملف في سطر script بالاسم الحقيقي.",
    );
    await v.say(
      "To practise, make the player wider or give it another colour.",
      "للتدرب، اجعل اللاعب أعرض أو أعطه لونًا آخر.",
    );
  },
};
