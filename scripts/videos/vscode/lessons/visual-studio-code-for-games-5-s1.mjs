import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: c.after[4],
  steps: async (v) => {
    await v.say(
      "In this task you give your computer commands by writing them.",
      "في هذه المهمة تعطي حاسوبك أوامر بكتابتها.",
    );
    await v.say(
      "Choose Terminal, New Terminal. Or press Ctrl and the key above Tab.",
      "اختر Terminal ثم New Terminal، أو اضغط Ctrl مع المفتاح فوق Tab.",
      1,
    );
    await v.terminalMenu();
    await v.say(
      "The line shows the folder where you are. It is your project.",
      "يعرض السطر المجلد الذي أنت فيه، وهو مشروعك.",
    );
    await v.show(v.terminal, "Terminal");
    await v.say(
      "Write ls and press Enter. It lists what is in the folder.",
      "اكتب ls واضغط Enter، فيعرض ما في المجلد.",
      2,
    );
    await v.run("ls", 2);
    await v.say(
      "cd means change directory. Write cd scripts to go into that folder.",
      "تعني cd تغيير المجلد. اكتب cd scripts للدخول إلى ذلك المجلد.",
      3,
    );
    await v.type("cd scr", 0.12);
    await v.say(
      "Press Tab, and the terminal writes the rest of the name.",
      "اضغط Tab فتكمل الطرفية بقية الاسم.",
    );
    await v.keys("Tab");
    await v.keys("Enter");
    await v.run("ls", 1.5);
    await v.say(
      "Two dots mean one folder up. So cd .. brings you back.",
      "تعني النقطتان المجلد الأعلى، لذلك يعيدك cd .. إلى الخلف.",
    );
    await v.run("cd ..");
    await v.say(
      "mkdir makes a folder. Make one named tools, for the next task.",
      "ينشئ mkdir مجلدًا. أنشئ مجلدًا باسم tools للمهمة التالية.",
      4,
    );
    await v.run("mkdir tools", 2);
    await v.show(v.file("tools"), "tools");
    await v.say(
      "It is in the Explorer too, because both show the same folder.",
      "يظهر في Explorer أيضًا، لأن كليهما يعرض المجلد نفسه.",
    );
    await v.say(
      "The up arrow brings back older commands, so you do not write them again.",
      "يعيد السهم العلوي الأوامر السابقة، فلا تكتبها من جديد.",
      5,
    );
    await v.keys("ArrowUp", 3);
    await v.wait(0.8);
    await v.keys("ArrowDown", 3);
    await v.say(
      "clear empties the window. Your files stay as they are.",
      "يفرغ clear النافذة، وتبقى ملفاتك كما هي.",
    );
    await v.run("clear");
    await v.say(
      "A red message is not a disaster. Mostly a name is written wrong.",
      "الرسالة الحمراء ليست كارثة. غالبًا يكون هناك اسم مكتوب خطأ.",
    );
    await v.run("cd script", 2);
    await v.say(
      "Read it: the path does not exist. The folder is called scripts.",
      "اقرأها: المسار غير موجود. اسم المجلد هو scripts.",
    );
  },
};
