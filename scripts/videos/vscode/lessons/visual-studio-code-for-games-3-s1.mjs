import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: c.after[2],
  makes: {
    "index.html": c.page3,
    "scripts/game.js": c.game3,
    "scripts/player.js": c.player,
    "scripts/star.js": c.star,
  },
  steps: async (v) => {
    await v.say(
      "In this task you split the game into small scripts, and it becomes a real game.",
      "في هذه المهمة تقسّم اللعبة إلى سكربتات صغيرة، فتصبح لعبة حقيقية.",
    );
    await v.say(
      "Press New Folder and name it scripts.",
      "اضغط New Folder وسمّه scripts.",
      1,
    );
    await v.make("scripts", { folder: true });
    await v.say(
      "Drag game.js into the folder. If VS Code asks, allow the move.",
      "اسحب game.js إلى المجلد. إذا سألك VS Code فوافق على النقل.",
    );
    await v.drag(v.file("game.js"), v.file("scripts"), "game.js");
    await v.wait(1);
    await v.shot("moved");
    await v.confirm(/^Move$/);
    await v.say(
      "Click the folder and make player.js in it. This script moves the player.",
      "انقر المجلد وأنشئ فيه player.js. هذا السكربت يحرّك اللاعب.",
      2,
    );
    await v.make("player.js", { inside: "scripts" });
    await v.paste(c.player);
    await v.save();
    await v.say(
      "It remembers which keys are held, and changes x while an arrow key is down.",
      "يتذكر المفاتيح المضغوطة ويغيّر x ما دام مفتاح السهم مضغوطًا.",
    );
    await v.show(await v.lines(8, 12), "Moving");
    await v.say(
      "Make star.js in the same way. It lets a star fall and tells when you catch it.",
      "أنشئ star.js بالطريقة نفسها. يجعل نجمة تسقط ويخبر متى تلتقطها.",
      3,
    );
    await v.make("star.js", { inside: "player.js" });
    await v.paste(c.star);
    await v.save();
    await v.show(await v.lines(12, 18), "Caught or not");
    await v.say(
      "Open game.js and replace everything. It now only counts, draws and repeats.",
      "افتح game.js واستبدل كل شيء. يقوم الآن بالعدّ والرسم والتكرار فقط.",
      4,
    );
    await v.click(v.file("game.js"), "game.js");
    await v.goto(1);
    await v.replace(c.game3);
    await v.save();
    await v.say(
      "The browser must load all three. game.js comes last, because it uses the others.",
      "يجب أن يحمّل المتصفح الثلاثة. يأتي game.js أخيرًا لأنه يستخدم الآخرين.",
      5,
    );
    await v.click(v.file("index.html"), "index.html");
    await v.goto(10);
    await v.selectLine();
    await v.paste(c.page3.split("\n").slice(9, 12).join("\n"));
    await v.show(await v.lines(10, 12), "Three scripts");
    await v.save();
    await v.say(
      "Open the page and play with the left and right arrow keys.",
      "افتح الصفحة والعب بمفتاحي السهمين الأيسر والأيمن.",
      6,
    );
    await v.openGame();
    await v.catchStars(2);
    await v.say(
      "Each star gives a point. Miss one, and you start again from zero.",
      "كل نجمة تعطي نقطة. إذا فاتتك واحدة فستبدأ من الصفر.",
    );
    await v.catchStars(4);
    await v.say(
      "If the game stays dark, a name in index.html is wrong or a file was not saved.",
      "إذا بقيت اللعبة مظلمة، فهناك اسم خاطئ في index.html أو ملف لم يُحفظ.",
    );
  },
};
