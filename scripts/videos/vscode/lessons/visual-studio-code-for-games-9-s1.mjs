import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: c.after[8],
  steps: async (v) => {
    await v.say(
      "Git keeps every version of your project. In this task you save the first one.",
      "يحتفظ Git بكل إصدار من مشروعك. في هذه المهمة تحفظ أول إصدار.",
    );
    await v.say(
      "You need Git for this. It is free, at git-scm.com. Open a terminal and write git --version.",
      "تحتاج إلى Git لذلك. وهو مجاني على git-scm.com. افتح الطرفية واكتب git --version.",
      1,
    );
    await v.terminalMenu();
    await v.run("git --version", 1.2);
    await v.say(
      "Tell Git who you are, once. Take a name that everyone may see.",
      "أخبر Git من أنت مرة واحدة. اختر اسمًا يمكن للجميع رؤيته.",
      2,
    );
    await v.run('git config --global user.name "Your Name"', 1);
    await v.run('git config --global user.email "you@example.com"', 1);
    await v.show(v.terminal, "Name and email");
    await v.say(
      "Open Source Control and press Initialize Repository.",
      "افتح Source Control واضغط Initialize Repository.",
      3,
    );
    await v.click(v.side("Source Control"), "Source Control");
    await v.wait(1.5);
    await v.shot("scm");
    await v.click(
      v.page.locator(".scm-view, .viewlet").locator(".monaco-button", {
        hasText: "Initialize Repository",
      }),
      "Initialize Repository",
    );
    await v.wait(3);
    await v.shot("scm2");
    await v.say(
      "Git now watches this folder. Every file is listed, because all are new. U means untracked.",
      "يراقب Git هذا المجلد الآن. كل الملفات في القائمة لأنها جديدة. وتعني U غير متتبَّع.",
    );
    await v.say(
      "Write what you did in the box at the top: First playable version.",
      "اكتب ما فعلته في المربع في الأعلى: First playable version.",
      4,
    );
    await v.click(v.message, "Message");
    await v.type("First playable version", 0.06);
    await v.say(
      "Press Commit. VS Code asks to include all files. Say Yes.",
      "اضغط Commit. يسأل VS Code عن تضمين كل الملفات. اختر Yes.",
      5,
    );
    await v.click(v.commit, "Commit");
    await v.wait(1);
    await v.shot("ask");
    await v.confirm(/^Yes$/);
    await v.wait(2.5);
    await v.shot("done");
    await v.say(
      "The list is empty now. This version is safe, and you can always come back to it.",
      "القائمة فارغة الآن. هذا الإصدار محفوظ ويمكنك العودة إليه دائمًا.",
    );
    await v.say(
      "Under Graph you see your commit. Write git log to see it in the terminal too.",
      "تحت Graph ترى الحفظ. اكتب git log لتراه في الطرفية أيضًا.",
      6,
    );
    await v.click(v.terminal);
    await v.run("clear", 0.5);
    await v.run("git log", 1.5);
    await v.show(v.terminal, "The first commit", 2);
    await v.say(
      "Commit each time something works. Small steps are easy to go back to.",
      "احفظ إصدارًا كلما عمل شيء. فالخطوات الصغيرة يسهل الرجوع إليها.",
    );
    await v.say(
      "All of this stays on your computer. Nothing is sent anywhere until you publish it.",
      "يبقى كل هذا على حاسوبك. لا يُرسل شيء إلى أي مكان حتى تنشره.",
    );
  },
};
