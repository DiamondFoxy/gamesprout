import * as c from "../../../learning-content/vscode-code.mjs";
export default {
  files: c.after[4],
  extensions: ["streetsidesoftware.code-spell-checker"],
  steps: async (v) => {
    const page = v.page;
    await v.say(
      "In this task you look for the extension of your game engine, and share the list with your team.",
      "في هذه المهمة تبحث عن إضافة محرك ألعابك وتشارك القائمة مع فريقك.",
    );
    await v.say(
      "Open Extensions and type the name of your engine. This video takes Godot.",
      "افتح Extensions واكتب اسم محركك. يستخدم هذا الفيديو Godot.",
      1,
    );
    await v.click(v.side("Extensions"), "Extensions");
    await v.wait(1);
    await v.type("godot-tools", 0.09);
    await v.wait(3);
    await v.say(
      "For Unity take the extension “Unity” by Microsoft, and for Roblox “Luau Language Server”.",
      "لمحرك Unity خذ إضافة “Unity” من Microsoft، ولـ Roblox إضافة “Luau Language Server”.",
    );
    await v.say(
      "Open its page and check three things: who made it, how many people use it, and when it was updated.",
      "افتح صفحتها وافحص ثلاثة أشياء: من صنعها، وكم شخصًا يستخدمها، ومتى حُدّثت.",
      2,
    );
    const row = page
      .locator(".extensions-list .monaco-list-row", { hasText: "geequlim" })
      .first();
    await v.click(row, "godot-tools");
    await v.wait(3);
    await v.shot("page");
    await v.show(
      page.locator(".extension-editor .header .details .subtitle").first(),
      "Who and how many",
      2,
    );
    await v.show(
      page.locator(".extension-editor .more-info-container").first(),
      "Updated",
      2,
    );
    await v.say(
      "Press the gear and choose Add to Workspace Recommendations.",
      "اضغط الترس واختر Add to Workspace Recommendations.",
      3,
    );
    await v.click(
      page
        .locator(
          ".extension-editor .action-item .codicon-extensions-manage, .extension-editor .manage",
        )
        .first(),
      "Gear",
    );
    await v.shot("gear");
    await v.choose("Add to Workspace Recommendations");
    await v.wait(1.5);
    await v.say(
      "That made a file in the project: .vscode, extensions.json.",
      "أنشأ ذلك ملفًا في المشروع: ‎.vscode ثم extensions.json.",
      4,
    );
    await v.click(v.side("Explorer"));
    await v.shot("explorer");
    if (!(await v.file("extensions.json").count()))
      await v.click(v.file(".vscode"));
    await v.click(v.file("extensions.json"), "extensions.json");
    await v.wait(1);
    await v.say(
      "Everyone who opens this folder now gets the same tip. Nothing is installed without asking.",
      "كل من يفتح هذا المجلد يحصل الآن على الاقتراح نفسه. ولا يُثبَّت شيء دون سؤال.",
    );
    await v.say(
      "You can also switch an extension off, for this project only.",
      "يمكنك أيضًا إيقاف إضافة لهذا المشروع فقط.",
      5,
    );
    await v.click(v.side("Extensions"));
    await v.keys("Control+A");
    await v.type("@installed", 0.08);
    await v.wait(1.5);
    const mine = page
      .locator(".extensions-list .monaco-list-row", { hasText: "Street Side" })
      .first();
    await v.click(mine, undefined, { button: "right" });
    await v.shot("off");
    await v.choose("Disable (Workspace)");
    await v.wait(1);
    await v.click(
      page.locator(".monaco-button", { hasText: "Restart Extensions" }),
      "Restart Extensions",
    );
    await v.wait(1);
    await v.say(
      "Do that when VS Code gets slow or two extensions do the same thing.",
      "افعل ذلك عندما يبطؤ VS Code أو تفعل إضافتان الشيء نفسه.",
    );
    await v.say(
      "To practise, find an extension with more colours for icons and read its page.",
      "للتدرب، ابحث عن إضافة بأيقونات ملونة أكثر واقرأ صفحتها.",
    );
  },
};
