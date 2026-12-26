import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: c.after[6],
  makes: { "scripts/colours.js": c.tidyFixed },
  steps: async (v) => {
    await v.say(
      "In this task you write a script in a messy way and let VS Code tidy it.",
      "في هذه المهمة تكتب سكربتًا غير مرتب وتدع VS Code يرتبه.",
    );
    await v.say(
      "Make colours.js in the folder scripts and paste this code.",
      "أنشئ colours.js في المجلد scripts والصق هذه الشيفرة.",
      1,
    );
    await v.make("colours.js", { inside: "scripts" });
    await v.paste(c.messy);
    await v.save();
    await v.say(
      "It chooses a random colour. It works, but it is hard to read.",
      "يختار لونًا عشوائيًا. وهو يعمل لكنه صعب القراءة.",
    );
    await v.show(await v.lines(2, 5), "Hard to read");
    await v.say(
      "Press Shift, Alt and F. Spaces and line starts are now right.",
      "اضغط Shift وAlt وF. أصبحت المسافات وبدايات الأسطر صحيحة.",
      2,
    );
    await v.keys("Shift+Alt+F");
    await v.wait(1.2);
    await v.show(await v.lines(2, 5), "Tidy");
    await v.say(
      "Only the look changed. The code does the same as before.",
      "تغيّر الشكل فقط. تفعل الشيفرة ما كانت تفعله من قبل.",
    );
    await v.say(
      "Let it happen by itself: open Settings with Ctrl and comma, and search for format on save.",
      "اجعله يحدث تلقائيًا: افتح Settings بـ Ctrl مع الفاصلة وابحث عن format on save.",
      3,
    );
    await v.keys("Control+Comma");
    await v.wait(1.2);
    await v.type("editor.formatOnSave", 0.05);
    await v.wait(1.2);
    await v.click(
      v.page.locator(
        '.setting-item-contents[data-key="editor.formatOnSave"] .monaco-custom-toggle',
      ),
      "Format On Save",
    );
    await v.keys("Escape");
    await v.say(
      "Try it. Add some spaces at the start of line 4 and save.",
      "جرّبه. أضف بعض المسافات في بداية السطر 4 واحفظ.",
      4,
    );
    await v.goto(4, 5);
    await v.type("        ", 0.08);
    await v.save();
    await v.wait(0.8);
    await v.show(await v.lines(4), "Back in place");
    await v.say("The line jumps back into place.", "يعود السطر إلى مكانه.");
    await v.say(
      "If nothing happens, the script has an error, or VS Code needs an extension for that language.",
      "إذا لم يحدث شيء، ففي السكربت خطأ أو يحتاج VS Code إلى إضافة لتلك اللغة.",
    );
    await v.say(
      "To practise, tidy the other scripts of your game.",
      "للتدرب، رتّب بقية سكربتات لعبتك.",
    );
  },
};
