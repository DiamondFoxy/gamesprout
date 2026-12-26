export default {
  open: false,
  steps: async (v) => {
    await v.site("https://code.visualstudio.com/");
    await v.say(
      "In this task you get VS Code, a free editor for code, and look around in it.",
      "في هذه المهمة تحصل على VS Code، وهو محرر مجاني للشيفرة، وتتعرف عليه.",
    );
    await v.say(
      "Open code.visualstudio.com in your browser and press Download.",
      "افتح code.visualstudio.com في متصفحك واضغط Download.",
      1,
    );
    await v.siteShow(/^Download/, "Download");
    await v.say(
      "Run the file that you downloaded and press Next on each page.",
      "شغّل الملف الذي نزّلته واضغط Next في كل صفحة.",
      2,
    );
    await v.say(
      "Keep the tick at “Add to PATH”. Then you can also start it from a terminal.",
      "أبقِ العلامة عند “Add to PATH”، فتستطيع تشغيله من الطرفية أيضًا.",
    );
    await v.say(
      "The setup itself is not in this video.",
      "برنامج التثبيت نفسه لا يظهر في هذا الفيديو.",
    );
    await v.read();
    await v.siteClose();
    await v.say(
      "Now open Visual Studio Code from the Start menu. Close the welcome page if you see one.",
      "افتح الآن Visual Studio Code من قائمة ابدأ. أغلق صفحة الترحيب إن ظهرت.",
      3,
    );
    await v.say(
      "You do not need an account. You can close anything that asks you to sign in.",
      "لا تحتاج إلى حساب. يمكنك إغلاق أي شيء يطلب منك تسجيل الدخول.",
    );
    await v.say(
      "The icons on the left change what the side shows. The first one is the Explorer, with your files.",
      "الأيقونات على اليسار تغيّر ما يظهر في الجانب. الأولى هي Explorer وفيها ملفاتك.",
      4,
    );
    await v.click(v.side("Explorer"), "Explorer");
    await v.say(
      "Then come Search, Source Control, Run and Debug, and Extensions.",
      "بعدها Search وSource Control وRun and Debug وExtensions.",
    );
    for (const name of ["Search", "Source Control", "Run and Debug"])
      await v.click(v.side(name));
    await v.show(v.side("Extensions"));
    await v.click(v.side("Explorer"));
    await v.say(
      "You will use each of them in this course.",
      "ستستخدم كلًّا منها في هذه الدورة.",
    );
    await v.say(
      "Press Ctrl, Shift and P together. This list can do everything that VS Code can do.",
      "اضغط Ctrl وShift وP معًا. هذه القائمة تستطيع فعل كل ما يستطيعه VS Code.",
      5,
    );
    await v.keys("Control+Shift+P");
    await v.say(
      "Type a word, such as “theme”, and it shows the matching commands.",
      "اكتب كلمة مثل “theme” فتظهر الأوامر المناسبة.",
    );
    await v.type("theme", 0.12);
    await v.show(v.row("Preferences: Color Theme"), "Command Palette");
    await v.say(
      "Press Esc to close it. If you forget where something is, come back to this list.",
      "اضغط Esc لإغلاقها. إذا نسيت مكان شيء ما، فارجع إلى هذه القائمة.",
    );
    await v.keys("Escape");
  },
};
