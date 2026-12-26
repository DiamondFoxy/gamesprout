export default {
  open: false,
  settings: { "editor.fontSize": 14 },
  steps: async (v) => {
    const setting = (id) =>
      v.page.locator(`.setting-item-contents[data-key="${id}"]`);
    await v.say(
      "In this task you make VS Code comfortable: bigger letters, automatic saving and your own colours.",
      "في هذه المهمة تجعل VS Code مريحًا: حروف أكبر وحفظ تلقائي وألوان تختارها.",
    );
    await v.say(
      "Open File, Preferences, Settings. Or press Ctrl and comma.",
      "افتح File ثم Preferences ثم Settings، أو اضغط Ctrl مع الفاصلة.",
      1,
    );
    await v.menu("File", "Preferences", "Settings");
    await v.wait(1.5);
    await v.say(
      "Type “font size” in the search box.",
      "اكتب “font size” في مربع البحث.",
      2,
    );
    await v.type("editor font size", 0.07);
    await v.wait(1);
    await v.say(
      "Click the number of Editor: Font Size and write 18.",
      "انقر الرقم عند Editor: Font Size واكتب 18.",
    );
    const size = setting("editor.fontSize").locator("input");
    await v.click(size, "Font Size");
    await v.keys("Control+A");
    await v.type("18", 0.2);
    await v.say(
      "Settings are saved at once. There is no OK button.",
      "تُحفظ الإعدادات فورًا، ولا يوجد زر OK.",
    );
    await v.say(
      "Search for “auto save” and choose afterDelay.",
      "ابحث عن “auto save” واختر afterDelay.",
      3,
    );
    await v.click(v.page.locator(".settings-header .monaco-editor"));
    await v.keys("Control+A");
    await v.type("files.autoSave", 0.07);
    await v.wait(1);
    await v.click(
      setting("files.autoSave").locator(".monaco-select-box, select"),
      "Auto Save",
    );
    await v.click(
      v.page
        .locator(".monaco-select-box-dropdown-container .monaco-list-row", {
          hasText: "afterDelay",
        })
        .first(),
      "afterDelay",
    );
    await v.say(
      "VS Code now saves one second after you stop typing.",
      "يحفظ VS Code الآن بعد ثانية واحدة من توقفك عن الكتابة.",
    );
    await v.say(
      "For the colours, open the list of commands again and choose Color Theme.",
      "لتغيير الألوان افتح قائمة الأوامر من جديد واختر Color Theme.",
      4,
    );
    await v.keys("Escape");
    await v.command("color theme", "Preferences: Color Theme");
    await v.wait(1.2);
    await v.say(
      "Move with the arrow keys. You see each theme before you choose it with Enter.",
      "تحرّك بمفاتيح الأسهم. ترى كل سمة قبل أن تختارها بالضغط على Enter.",
    );
    await v.shot("themes");
    await v.keys("ArrowUp", 3);
    await v.wait(1);
    await v.keys("ArrowDown", 3);
    await v.keys("Enter");
    await v.say(
      "To undo a setting, open Settings again, press the gear beside it and choose Reset Setting.",
      "للتراجع عن إعداد، افتح Settings من جديد واضغط الترس بجانبه واختر Reset Setting.",
      5,
    );
    await v.keys("Control+Comma");
    await v.wait(1);
    await v.type("files.autoSave", 0.05);
    await v.wait(1);
    const save = setting("files.autoSave");
    const [x, y] = await v.place(save);
    await v.move([x + 40, y + 12]);
    await v.click(
      v.page
        .locator(".monaco-list-row", { has: save })
        .locator(".setting-toolbar-container .action-label"),
      "Gear",
    );
    await v.choose("Reset Setting");
    await v.say(
      "This course saves with Ctrl and S, so you see when a file is saved.",
      "في هذه الدورة نحفظ بالضغط على Ctrl مع S لترى متى يُحفظ الملف.",
    );
  },
};
