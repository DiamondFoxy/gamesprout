import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: { ...c.after[6], "scripts/colours.js": c.tidyFixed },
  makes: {
    "index.html": c.page8,
    "scripts/colours.js": c.colours,
    "scripts/star.js": c.star8,
    "scripts/game.js": c.game8,
  },
  steps: async (v) => {
    await v.say(
      "In this task you use four shortcuts and give every star its own colour.",
      "في هذه المهمة تستخدم أربعة اختصارات وتعطي كل نجمة لونها الخاص.",
    );
    await v.say(
      "Open index.html and click the line of star.js. Shift, Alt and the down arrow copies it.",
      "افتح index.html وانقر سطر star.js. ينسخه Shift وAlt مع السهم السفلي.",
      1,
    );
    await v.click(v.file("index.html"), "index.html");
    await v.goto(11);
    await v.keys("Shift+Alt+ArrowDown");
    await v.say(
      "Change star to colours in the copy, and save.",
      "غيّر star إلى colours في النسخة واحفظ.",
    );
    await v.goto(12, 30);
    await v.page.mouse.dblclick(...v.at);
    await v.wait(0.4);
    await v.type("colours", 0.08);
    await v.show(await v.lines(12), "Copied line");
    await v.save();
    await v.say(
      "Open colours.js and double-click the word list. Press Ctrl and D twice more to select the others too.",
      "افتح colours.js وانقر الكلمة list نقرًا مزدوجًا. اضغط Ctrl مع D مرتين أخريين لتحديد البقية أيضًا.",
      2,
    );
    await v.click(v.file("scripts"));
    await v.click(v.file("colours.js"), "colours.js");
    await v.goto(1, 9);
    await v.page.mouse.dblclick(...v.at);
    await v.wait(0.5);
    await v.keys("Control+D", 2);
    await v.shot("many");
    await v.say(
      "Now type colours. All three places change together.",
      "اكتب الآن colours، فتتغير المواضع الثلاثة معًا.",
    );
    await v.type("colours", 0.12);
    await v.keys("Escape");
    await v.save();
    await v.say(
      "Open star.js. Give the star a colour, and choose a new one at the end of newStar.",
      "افتح star.js. أعطِ النجمة لونًا، واختر لونًا جديدًا في نهاية newStar.",
      3,
    );
    await v.click(v.file("star.js"), "star.js");
    await v.goto(1, 40);
    await v.type('colour: "", ', 0.07);
    await v.goto(5);
    await v.type("\n  star.colour = randomColour();", 0.05);
    await v.say(
      "Alt and the up arrow moves the line up. Alt and the down arrow moves it down.",
      "ينقل Alt مع السهم العلوي السطر إلى الأعلى، ومع السهم السفلي إلى الأسفل.",
    );
    await v.keys("Alt+ArrowUp");
    await v.save();
    await v.say(
      "Open game.js and go to line 22. Ctrl and slash turns the line into a comment.",
      "افتح game.js واذهب إلى السطر 22. يحوّل Ctrl مع الشرطة المائلة السطر إلى تعليق.",
      4,
    );
    await v.click(v.file("game.js"), "game.js");
    await v.goto(22);
    await v.keys("Control+Slash");
    await v.wait(0.5);
    await v.say(
      "The old line is kept, but it does not run. Write the new one below it.",
      "يبقى السطر القديم لكنه لا يُنفَّذ. اكتب الجديد تحته.",
    );
    await v.goto(22);
    await v.type("\n  pen.fillStyle = star.colour;", 0.05);
    await v.show(await v.lines(22, 23), "Old and new");
    await v.save();
    await v.say(
      "Press F5 and play. Each star has one of three colours.",
      "اضغط F5 والعب. لكل نجمة لون من ثلاثة ألوان.",
      5,
    );
    await v.keys("F5");
    await v.wait(3);
    await v.catchStars(4, 16);
    await v.keys("Shift+F5");
    await v.say(
      "To practise, add a fourth colour to the list.",
      "للتدرب، أضف لونًا رابعًا إلى القائمة.",
    );
  },
};
