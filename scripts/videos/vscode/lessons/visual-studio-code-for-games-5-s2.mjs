import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: c.after[4],
  makes: { "tools/stars.js": c.stars.replace("Star ${i}", "Star number ${i}") },
  steps: async (v) => {
    await v.say(
      "In this task you write a small tool and run it in the terminal.",
      "في هذه المهمة تكتب أداة صغيرة وتشغّلها في الطرفية.",
    );
    await v.say(
      "You need Node.js for this. It is free, at nodejs.org. Ask for its version.",
      "تحتاج إلى Node.js لذلك. وهو مجاني على nodejs.org. اسأل عن إصداره.",
      1,
    );
    await v.terminalMenu();
    await v.run("node --version", 1.5);
    await v.show(v.terminal, "Version");
    await v.say(
      "A number means it works. If it is not found, install it and open VS Code again.",
      "ظهور رقم يعني أنه يعمل. إذا لم يوجد فثبّته وافتح VS Code من جديد.",
    );
    await v.say(
      "Make a file named tools/stars.js. The slash makes the folder too.",
      "أنشئ ملفًا باسم tools/stars.js. تنشئ الشرطة المائلة المجلد أيضًا.",
      2,
    );
    await v.make("tools/stars.js");
    await v.paste(c.stars);
    await v.save();
    await v.say(
      "It picks random places for stars. The number of stars comes from your command.",
      "تختار أماكن عشوائية للنجوم. ويأتي عدد النجوم من أمرك.",
    );
    await v.show(await v.lines(2), "Number of stars");
    await v.say(
      "Click in the terminal and write: node tools/stars.js 5",
      "انقر داخل الطرفية واكتب: node tools/stars.js 5",
      3,
    );
    await v.click(v.terminal);
    await v.run("node tools/stars.js 5", 1.5);
    await v.show(v.terminal, "Five places");
    await v.say(
      "Now add --watch after node. The tool runs again each time you save it.",
      "أضف الآن ‎--watch بعد node، فتعمل الأداة من جديد كلما حفظتها.",
      4,
    );
    await v.click(v.terminal);
    await v.run("clear", 0.6);
    await v.run("node --watch tools/stars.js 5", 2);
    await v.say(
      "Change the word Star in the script to Star number, and save.",
      "غيّر الكلمة Star في السكربت إلى Star number واحفظ.",
    );
    await v.goto(6, 20);
    await v.type(" number", 0.09);
    await v.save();
    await v.wait(1.5);
    await v.say(
      "The terminal shows the new text at once.",
      "تعرض الطرفية النص الجديد فورًا.",
    );
    await v.say(
      "This program does not end by itself. Click in the terminal and press Ctrl and C to stop it.",
      "لا ينتهي هذا البرنامج وحده. انقر داخل الطرفية واضغط Ctrl مع C لإيقافه.",
      5,
    );
    await v.click(v.terminal, "Terminal");
    await v.keys("Control+C");
    await v.wait(1);
    await v.say(
      "Remember Ctrl and C. It stops nearly every program in a terminal.",
      "تذكّر Ctrl مع C، فهو يوقف كل برنامج تقريبًا في الطرفية.",
    );
    await v.say(
      "To practise, let the tool print a fall speed for each star too.",
      "للتدرب، اجعل الأداة تطبع سرعة سقوط لكل نجمة أيضًا.",
    );
  },
};
