import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: { ...c.after[4], "scripts/player.js": c.player },
  makes: { "scripts/player.js": c.checked },
  steps: async (v) => {
    await v.say(
      "In this task you add a spell checker to VS Code. Such an addition is called an extension.",
      "في هذه المهمة تضيف مدققًا إملائيًا إلى VS Code. تُسمى هذه الإضافة extension.",
    );
    await v.say(
      "Press the Extensions icon, or Ctrl, Shift and X.",
      "اضغط أيقونة Extensions، أو Ctrl وShift وX.",
      1,
    );
    await v.click(v.side("Extensions"), "Extensions");
    await v.wait(1.5);
    await v.say(
      "Type “code spell checker” in the search box.",
      "اكتب “code spell checker” في مربع البحث.",
      2,
    );
    await v.type("code spell checker", 0.06);
    await v.wait(3);
    await v.say(
      "Click the one by Street Side Software. Look at it before you install it.",
      "انقر الإضافة من Street Side Software. انظر إليها قبل تثبيتها.",
      3,
    );
    const found = v.page
      .locator(".extensions-list .monaco-list-row", {
        hasText: "Street Side Software",
      })
      .first();
    await v.click(found, "Code Spell Checker");
    await v.wait(3);
    await v.shot("page");
    await v.say(
      "The tick means that the publisher is verified. Many downloads and a recent update are good signs too.",
      "تعني العلامة أن الناشر موثّق. وكثرة التنزيلات والتحديث الحديث علامتان جيدتان أيضًا.",
    );
    await v.show(
      v.page.locator(".extension-editor .header .details .subtitle").first(),
      "Publisher and downloads",
      2.5,
    );
    await v.say("Now press Install.", "اضغط الآن Install.", 4);
    await v.click(
      v.page.locator(".extension-editor .extension-action.install").first(),
      "Install",
    );
    await v.wait(1.5);
    await v.shot("ask");
    await v.say(
      "VS Code asks if you trust the publisher. Extensions can do anything that you can do.",
      "يسأل VS Code إن كنت تثق بالناشر. فالإضافات تستطيع فعل كل ما تستطيع فعله.",
    );
    await v.confirm(/^Trust Publisher/);
    await v.wait(6);
    await v.shot("installed");
    await v.say(
      "Try it. Open player.js and write a comment with a mistake at the top.",
      "جرّبها. افتح player.js واكتب في الأعلى تعليقًا فيه خطأ.",
      5,
    );
    await v.click(v.side("Explorer"));
    await v.click(v.file("scripts"));
    await v.click(v.file("player.js"), "player.js");
    await v.goto(1, 1);
    await v.type("// The player moves left and rihgt.\n", 0.06);
    await v.wait(3);
    await v.say(
      "The wrong word gets a blue line. Click it and press Ctrl and the full stop.",
      "يظهر خط أزرق تحت الكلمة الخاطئة. انقرها واضغط Ctrl مع النقطة.",
    );
    await v.show(await v.lines(1), "Blue line");
    await v.goto(1, 31);
    await v.keys("Control+Period");
    await v.wait(1);
    await v.shot("fix");
    await v.say(
      "The list starts with the best guess. Press Enter to take it.",
      "تبدأ القائمة بأفضل تخمين. اضغط Enter لاختياره.",
    );
    await v.keys("Enter");
    await v.wait(0.5);
    await v.save();
    await v.say(
      "Names such as gamepad can be marked too. The same menu can add a word to your dictionary.",
      "قد تُعلَّم أسماء صحيحة أيضًا مثل gamepad. ويمكن للقائمة نفسها إضافة كلمة إلى قاموسك.",
    );
    await v.say(
      "Only add what helps you. Many extensions make VS Code slow.",
      "أضف فقط ما يفيدك. فالإضافات الكثيرة تبطئ VS Code.",
    );
  },
};
