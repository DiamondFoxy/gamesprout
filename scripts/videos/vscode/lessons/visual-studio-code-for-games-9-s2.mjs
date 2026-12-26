import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: c.after[8],
  prepare: c.saved,
  makes: { "scripts/player.js": c.checked, "scripts/star.js": c.star8 },
  steps: async (v) => {
    await v.say(
      "In this task you see what changed, take a mistake back, and try an idea without risk.",
      "في هذه المهمة ترى ما تغيّر وتتراجع عن خطأ وتجرب فكرة دون مخاطرة.",
    );
    await v.say(
      "Open player.js, change the speed to 3200 and save.",
      "افتح player.js وغيّر السرعة إلى 3200 واحفظ.",
      1,
    );
    await v.click(v.file("scripts"));
    await v.click(v.file("player.js"), "player.js");
    await v.goto(3, 18);
    await v.type("0", 0.1);
    await v.save();
    await v.check("scripts/player.js", c.checked.replace("320;", "3200;"));
    await v.wait(1.5);
    await v.say(
      "Open Source Control and click player.js. Red is the old line, green is the new one.",
      "افتح Source Control وانقر player.js. الأحمر هو السطر القديم والأخضر هو الجديد.",
      2,
    );
    await v.click(v.side("Source Control"), "Source Control");
    await v.wait(1);
    await v.click(v.changed("player.js"), "Changed file");
    await v.wait(1.5);
    await v.shot("diff");
    await v.say(
      "Look at your changes like this before every commit.",
      "انظر إلى تغييراتك هكذا قبل كل حفظ.",
    );
    await v.say(
      "The player is much too fast now. Press the bent arrow beside the file to discard the change.",
      "أصبح اللاعب سريعًا جدًا. اضغط السهم المنحني بجانب الملف لإلغاء التغيير.",
      3,
    );
    await v.point(v.changed("player.js"));
    await v.click(
      v.changed("player.js").locator('[aria-label^="Discard Changes"]'),
      "Discard Changes",
    );
    await v.wait(0.6);
    await v.shot("discard");
    await v.confirm(/^Discard/);
    await v.wait(1.5);
    await v.say(
      "The file is as in your last commit. Discarded work is gone, so be sure first.",
      "عاد الملف كما في آخر حفظ. العمل الملغى يضيع، فتأكد أولًا.",
    );
    await v.say(
      "For a bigger idea, make a branch. Click main at the bottom and choose Create new branch.",
      "لفكرة أكبر أنشئ فرعًا. انقر main في الأسفل واختر Create new branch.",
      4,
    );
    await v.click(v.branch, "main");
    await v.wait(0.8);
    await v.shot("branch");
    await v.click(v.row("Create new branch..."), "Create new branch");
    await v.wait(0.5);
    await v.type("big-star", 0.09);
    await v.keys("Enter");
    await v.wait(1.5);
    await v.say(
      "Open star.js, change size from 14 to 40, save and commit.",
      "افتح star.js وغيّر size من 14 إلى 40 واحفظ ثم اضغط Commit.",
      5,
    );
    await v.click(v.side("Explorer"));
    await v.click(v.file("star.js"), "star.js");
    await v.goto(1, 38);
    await v.page.keyboard.press("Backspace");
    await v.page.keyboard.press("Backspace");
    await v.type("40", 0.12);
    await v.save();
    await v.check("scripts/star.js", c.star8.replace("size: 14", "size: 40"));
    await v.click(v.side("Source Control"));
    await v.wait(1);
    await v.click(v.message);
    await v.type("Try a bigger star", 0.06);
    await v.click(v.commit, "Commit");
    await v.confirm(/^Yes$/);
    await v.wait(2);
    await v.say(
      "Click big-star at the bottom and choose main again.",
      "انقر big-star في الأسفل واختر main مجددًا.",
      6,
    );
    await v.click(v.branch, "big-star");
    await v.wait(0.8);
    await v.click(v.option("main"), "main");
    await v.wait(2);
    await v.show(await v.lines(1), "14 again", 2);
    await v.say(
      "The size is 14 again. Your idea waits in its own branch, and your game still works.",
      "عاد الحجم إلى 14. تنتظر فكرتك في فرعها وتبقى لعبتك تعمل.",
    );
    await v.say(
      "Later you can bring a good idea into main with Git: Merge Branch.",
      "يمكنك لاحقًا ضم فكرة جيدة إلى main بواسطة Git: Merge Branch.",
    );
  },
};
