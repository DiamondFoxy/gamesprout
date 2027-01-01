// The videos of the course Dialogue and Quests in Godot, by lesson and task.
import * as c from "../../../learning-content/harbor.mjs";
import { course } from "../course.mjs";

const tools = course(c, "Harbor");
const { say, wait, script, leave, set, call, is, play, attach } = tools;
const { lesson, change, part, fresh } = tools;
const walk = (words) => ["game", "stroll", words];
const choose = (number) => ["game", "tap", "Screen/Dialog/Choices:" + number];
const MOLE = "370,310";
const GULL = "480,310 600,310 600,245";
const fox = fresh("1-s1", "fox.gd", "func _physics");
const main = fresh("1-s2", "main.gd", "func talk_to");
const dialog = fresh("2-s1", "dialog.gd", "func open", "func _input");

export default {
  "1-s1": lesson("1-s1", [
    say(
      "A small harbor with a mole, an owl and a gull. You are the fox. Select Fox, and attach a script.",
      "ميناء صغير فيه خلد وبومة ونورس. أنت الثعلب. حدد Fox وأرفق سكربتًا.",
      1,
    ),
    ["click", { item: "Fox" }],
    wait(0.5),
    ...attach(),
    ...fox[0],
    say(
      "It walks with the arrow keys. move_and_slide lets it slide along houses and people, and clamp keeps it in the picture.",
      "يمشي بمفاتيح الأسهم. تجعله move_and_slide ينزلق على البيوت والناس وتبقيه clamp داخل الصورة.",
      2,
    ),
    ...fox[1],
    ...leave,
    say("Run the game, and walk around.", "شغّل اللعبة وتجوّل.", 3),
    ...play(
      walk("370,310 480,420 620,420 600,245"),
      wait(0.4),
      is("$Fox.position.x > 560", "$Fox.position.y < 300"),
    ),
  ]),
  "1-s2": lesson("1-s2", [
    say(
      "Each person has a large area around the feet. When the fox comes into it, the area tells the fox who is there, and shows a hint.",
      "لكل شخص منطقة كبيرة حول قدميه. عندما يدخلها الثعلب تخبره المنطقة بمن هناك وتُظهر تلميحًا.",
      1,
    ),
    ...change("1-s2", "person.gd"),
    ...leave,
    say(
      "The fox remembers this person. With Space, it sends a signal.",
      "يتذكر الثعلب هذا الشخص. وبـ Space يرسل إشارة.",
      2,
    ),
    ...change("1-s2", "fox.gd"),
    ...part(
      "1-s2",
      "fox.gd",
      "func _unhandled_input",
      "talk.emit",
      "Space begins a talk",
    ),
    ...leave,
    say(
      "Main listens. For now, it only writes the name into the output.",
      "يستمع Main. الآن يكتب الاسم فقط في المخرجات.",
      3,
    ),
    ["click", { item: "Main" }],
    ...attach(),
    ...main[0],
    ...main[1],
    ...leave,
    say(
      "Run the game. The hint appears, and Space calls the mole.",
      "شغّل اللعبة. يظهر التلميح وينادي Space الخلد.",
      4,
    ),
    ...play(
      walk(MOLE + " 0.6s Space"),
      wait(0.8),
      is(
        "$Fox.person.name == 'Mole'",
        "$People/Mole/Hint.visible",
        "not $People/Owl/Hint.visible",
      ),
    ),
  ]),
  "2-s1": lesson("2-s1", [
    say(
      "talks.gd holds everything that is said. Each line has a name, a speaker and a text, and next names the line that follows.",
      "يحوي talks.gd كل ما يُقال. لكل سطر اسم ومتكلم ونص، وnext تسمي السطر التالي.",
      1,
    ),
    ...script("talks.gd"),
    ...part("2-s1", "talks.gd", '"mole": {', "},", "A conversation"),
    wait(1),
    ...leave,
    say(
      "The box is a Panel that is hidden. Attach a script to Dialog. open begins with the line start.",
      "الصندوق Panel مخفي. أرفق سكربتًا بـ Dialog. تبدأ open بالسطر start.",
      2,
    ),
    ["click", { item: "Dialog" }],
    wait(0.4),
    ...attach(),
    ...dialog[0],
    ...dialog[1],
    say(
      "Space goes to the next line. When there is none, the box closes, and tells it.",
      "ينتقل Space إلى السطر التالي. وعندما لا يوجد يُغلق الصندوق ويعلن ذلك.",
      3,
    ),
    ...dialog[2],
    ...leave,
    say(
      "The fox must not walk away while somebody talks. busy stops it.",
      "لا يجوز أن يمشي الثعلب بينما يتكلم أحد. توقفه busy.",
      4,
    ),
    ...change("2-s1", "fox.gd"),
    ...leave,
    ...change("2-s1", "main.gd"),
    ...leave,
    say("Run the game, and talk to the mole.", "شغّل اللعبة وتكلم مع الخلد.", 5),
    ...play(
      walk(MOLE + " Space 1.4s Space 1.4s Space 1.4s"),
      is("$Screen/Dialog.visible", "$Screen/Dialog.line.who == 'Fox'"),
      walk("Space 1s Space"),
      wait(0.4),
      is("not $Screen/Dialog.visible", "not $Fox.busy"),
    ),
  ]),
  "2-s2": lesson("2-s2", [
    say(
      "A whole text at once is easy to miss. Letters that come one after the other have a voice. shown counts them.",
      "نص كامل دفعة واحدة يسهل تفويته. الحروف المتتابعة لها صوت. تعدّها shown.",
      1,
    ),
    ...change("2-s2", "dialog.gd"),
    ...part(
      "2-s2",
      "dialog.gd",
      "func _process",
      "visible_characters",
      "Letter by letter",
    ),
    say(
      "Fast readers must not wait. The first Space shows the whole line, and only the second one goes on.",
      "لا يجب أن ينتظر القارئ السريع. يُظهر أول Space السطر كله والثاني فقط يتابع.",
      2,
    ),
    ...part(
      "2-s2",
      "dialog.gd",
      "if not is_complete():",
      "		return",
      "Space shows all",
    ),
    ...leave,
    say(
      "Run the game. We wait for the first line, and hurry through the second one.",
      "شغّل اللعبة. ننتظر السطر الأول ونسرع في الثاني.",
      3,
    ),
    ...play(
      walk(MOLE + " Space 1.6s Space 0.3s Space 1.2s"),
      is(
        "$Screen/Dialog/Text.visible_characters == -1",
        "$Screen/Dialog.visible",
      ),
    ),
  ]),
  "3-s1": lesson("3-s1", [
    say(
      "A face shows at once who speaks, and how they are. talks.gd gets a picture for each name.",
      "يُظهر الوجه فورًا من يتكلم وكيف حاله. يحصل talks.gd على صورة لكل اسم.",
      1,
    ),
    ...change("3-s1", "talks.gd"),
    ...leave,
    say(
      "One line in dialog.gd is enough: the face of the one who speaks.",
      "يكفي سطر واحد في dialog.gd: وجه من يتكلم.",
      2,
    ),
    ...change("3-s1", "dialog.gd"),
    ...leave,
    say(
      "Run the game. Now it is clear when the fox answers.",
      "شغّل اللعبة. الآن يتضح متى يجيب الثعلب.",
      3,
    ),
    ...play(
      walk(MOLE + " Space 1s Space 1.4s Space 1.6s"),
      is("$Screen/Dialog.line.who == 'Fox'"),
    ),
  ]),
  "3-s2": lesson("3-s2", [
    say(
      "Nobody records thousands of lines in a small game. One soft tone is enough, when each person has a pitch of their own.",
      "لا أحد يسجل آلاف الأسطر في لعبة صغيرة. تكفي نغمة واحدة ناعمة إذا كان لكل شخص طبقة خاصة.",
      1,
    ),
    ...change("3-s2", "dialog.gd"),
    say(
      "The tone sounds after every third letter. randf_range changes it a little, so that it does not sound like a machine.",
      "تُسمع النغمة بعد كل ثالث حرف. تغيّرها randf_range قليلًا حتى لا تبدو آلية.",
      2,
    ),
    ...part("3-s2", "dialog.gd", "var before", "$Voice.play", "A voice"),
    ...leave,
    say(
      "Run the game. The mole speaks low, and the gull high. This video has no sound, so try it yourself.",
      "شغّل اللعبة. يتكلم الخلد بصوت منخفض والنورس بصوت عالٍ. هذا الفيديو بلا صوت فجرّب بنفسك.",
      3,
    ),
    ...play(
      walk(MOLE + " Space 1.2s"),
      is("$Screen/Dialog/Voice.pitch_scale < 0.8"),
      walk(
        "Space 0.2s Space 0.2s Space 0.2s Space 0.2s Space 0.2s Space 0.2s Space 0.3s " +
          GULL +
          " Space 1.2s",
      ),
      is("$Screen/Dialog/Voice.pitch_scale > 1.4"),
    ),
  ]),
  "4-s1": lesson("4-s1", [
    say(
      "Until now, you only listen. With choices, a line can have several answers, and each one leads to another line.",
      "حتى الآن تستمع فقط. مع choices يمكن أن يكون للسطر عدة إجابات وكل منها يقود إلى سطر آخر.",
      1,
    ),
    ...change("4-s1", "talks.gd"),
    ...leave,
    say(
      "show_choices makes a button for each answer, but only when the whole line can be read.",
      "تصنع show_choices زرًا لكل إجابة ولكن فقط عندما يظهر السطر كاملًا.",
      2,
    ),
    ...change("4-s1", "dialog.gd"),
    ...part(
      "4-s1",
      "dialog.gd",
      "for choice in line.choices",
      "add_child",
      "A button for each answer",
    ),
    ...leave,
    say(
      "Run the game, and answer with the mouse.",
      "شغّل اللعبة وأجب بالفأرة.",
      3,
    ),
    ...play(
      walk(MOLE + " Space 1.4s"),
      choose(0),
      wait(1.5),
      is("$Screen/Dialog.line.text.begins_with('How kind')"),
    ),
  ]),
  "4-s2": lesson("4-s2", [
    say(
      "Nobody wants to change between keyboard and mouse in each talk. The first button gets the focus, and the arrow keys do the rest.",
      "لا أحد يريد التبديل بين لوحة المفاتيح والفأرة في كل حديث. يأخذ الزر الأول التركيز وتفعل الأسهم الباقي.",
      1,
    ),
    ...change("4-s2", "dialog.gd"),
    ...part(
      "4-s2",
      "dialog.gd",
      "if $Choices.get_child_count",
      "grab_focus",
      "The first one",
    ),
    say(
      "This also makes the game playable with a gamepad.",
      "وهذا يجعل اللعبة قابلة للعب بيد تحكم أيضًا.",
      2,
    ),
    ...leave,
    say(
      "Run the game. Right, Enter, and the mole is sad.",
      "شغّل اللعبة. يمين ثم Enter فيحزن الخلد.",
      3,
    ),
    ...play(
      walk(MOLE + " Space 1.4s Right 0.5s Enter 1.4s"),
      is("$Screen/Dialog.line.text.begins_with('Oh.')"),
    ),
  ]),
  "5-s1": lesson("5-s1", [
    say(
      "The harbor has to remember what you have promised. Such a memory is called a flag. The line help sets the flag looking.",
      "يجب أن يتذكر الميناء ما وعدت به. تسمى هذه الذاكرة علَمًا. يضع السطر help العلَم looking.",
      1,
    ),
    ...change("5-s1", "talks.gd"),
    ...leave,
    say(
      "The dialog tells each line that is said. And an answer with if appears only when its flag is there.",
      "يعلن الحوار كل سطر يُقال. والإجابة التي فيها if لا تظهر إلا بوجود علَمها.",
      2,
    ),
    ...change("5-s1", "dialog.gd"),
    ...leave,
    say("main.gd keeps the flags.", "يحتفظ main.gd بالأعلام.", 3),
    ...change("5-s1", "main.gd"),
    ...leave,
    say(
      "Run the game. After talking to the mole, the owl offers a second answer.",
      "شغّل اللعبة. بعد الحديث مع الخلد تعرض البومة إجابة ثانية.",
      4,
    ),
    ...play(
      walk(
        MOLE +
          " Space 1.3s Enter 0.3s Space 0.2s Space 0.3s 640,320 Space 1.6s",
      ),
      is(
        "flags.has('looking')",
        "$Screen/Dialog/Choices.get_child_count() == 2",
      ),
      walk("Right 0.4s Enter 1.5s"),
    ),
  ]),
  "5-s2": lesson("5-s2", [
    say(
      "The mole still greets you like a stranger. start_of looks at the flags, and finds the line that fits.",
      "ما زال الخلد يحييك كغريب. تنظر start_of إلى الأعلام وتجد السطر المناسب.",
      1,
    ),
    ...change("5-s2", "main.gd"),
    ...part(
      "5-s2",
      "main.gd",
      "func start_of",
      'return "start"',
      "How does it begin?",
    ),
    ...leave,
    say(
      "open takes the name of this line. Without a name, it is start.",
      "تأخذ open اسم هذا السطر. ومن دون اسم يكون start.",
      2,
    ),
    ...change("5-s2", "dialog.gd"),
    ...leave,
    say(
      "Run the game, and talk to the mole two times.",
      "شغّل اللعبة وتكلم مع الخلد مرتين.",
      3,
    ),
    ...play(
      walk(MOLE + " Space 1.3s Enter 1.3s Space 0.6s Space 1.4s"),
      is("$Screen/Dialog.line.text.begins_with('Did you')"),
    ),
  ]),
  "6-s1": lesson("6-s1", [
    say(
      "Who comes back after a week has forgotten the promise. A list of quests helps. The text stands in talks.gd, like all others.",
      "من يعود بعد أسبوع ينسى الوعد. تساعد قائمة المهام. والنص موجود في talks.gd كغيره.",
      1,
    ),
    ...change("6-s1", "talks.gd"),
    ...leave,
    say(
      "A line with quest opens it, and show_all writes the list.",
      "السطر الذي فيه quest يفتح المهمة وتكتب show_all القائمة.",
      2,
    ),
    ...change("6-s1", "main.gd"),
    ...part("6-s1", "main.gd", "func show_all", "Talks.QUESTS", "The list"),
    ...leave,
    say(
      "Run the game, and promise it to the mole.",
      "شغّل اللعبة وعِد الخلد بذلك.",
      3,
    ),
    ...play(
      walk(MOLE + " Space 1.3s Enter 1.5s Space"),
      wait(1),
      is("quests.glasses == 'open'", "$Screen/Quests.text.contains('glasses')"),
    ),
  ]),
  "6-s2": lesson("6-s2", [
    say(
      "The glasses lie at the end of the pier. What the fox touches goes into the bag.",
      "النظارة في نهاية الرصيف. ما يلمسه الثعلب يذهب إلى الحقيبة.",
      1,
    ),
    ...change("6-s2", "main.gd"),
    ...part("6-s2", "main.gd", "func pick_up", "show_all", "Into the bag"),
    ...leave,
    say(
      "Two new lines for the mole. found takes the glasses out of the bag, and closes the quest.",
      "سطران جديدان للخلد. يأخذ found النظارة من الحقيبة ويغلق المهمة.",
      2,
    ),
    ...change("6-s2", "talks.gd"),
    ...leave,
    say(
      "Run the game: promise, find, and bring.",
      "شغّل اللعبة: عِد وابحث وأحضر.",
      3,
    ),
    ...play(
      walk(
        MOLE + " Space 1.2s Enter 0.4s Space 0.2s Space 480,310 480,66 0.5s",
      ),
      is("'glasses' in bag"),
      walk("480,310 " + MOLE + " Space 1.6s Space 0.8s"),
      is("quests.glasses == 'done'", "bag.is_empty()", "flags.has('friend')"),
    ),
  ]),
  "7-s1": lesson("7-s1", [
    say(
      "The gull closes the pier. Be polite, and it opens. Be rude, and you have to bring a shell.",
      "يغلق النورس الرصيف. كن مهذبًا فيفتحه. وكن وقحًا فعليك إحضار صدفة.",
      1,
    ),
    ...change("7-s1", "talks.gd"),
    ...leave,
    say(
      "liking goes up and down with what you say. And the flag pier opens the gate.",
      "ترتفع liking وتنخفض بما تقوله. ويفتح العلَم pier البوابة.",
      2,
    ),
    ...change("7-s1", "main.gd"),
    ...part("7-s1", "main.gd", "$Gate/Shape", "$Gate.visible", "The gate"),
    ...leave,
    say(
      "Run the game. We try the rude way first.",
      "شغّل اللعبة. نجرب الطريقة الوقحة أولًا.",
      3,
    ),
    ...play(
      walk(GULL + " Space 1.3s Right 0.4s Enter 1.6s Space 0.3s"),
      is("liking == -1", "$Gate.visible"),
      walk("600,430 890,440 0.4s 600,430 600,245 Space 1.4s Space 0.4s"),
      is("not $Gate.visible", "quests.shell == 'done'"),
      walk("480,290 480,120 0.4s"),
    ),
  ]),
  "7-s2": lesson("7-s2", [
    say(
      "Where can I still do something? Nobody likes to ask everybody again and again. A sign above the head helps.",
      "أين يمكنني فعل شيء بعد؟ لا أحد يحب سؤال الجميع مرارًا. تساعد علامة فوق الرأس.",
      1,
    ),
    ...change("7-s2", "main.gd"),
    say(
      "start_of knows already how each talk would begin. So the sign needs no memory of its own, and is never wrong.",
      "تعرف start_of مسبقًا كيف سيبدأ كل حديث. لذلك لا تحتاج العلامة إلى ذاكرة خاصة ولا تخطئ أبدًا.",
      2,
    ),
    ...part("7-s2", "main.gd", "match start_of", '"!" if', "! or ?"),
    ...leave,
    say(
      "Run the game. The sign of the mole goes out, and comes back when you have the glasses.",
      "شغّل اللعبة. تنطفئ علامة الخلد وتعود عندما تكون النظارة معك.",
      3,
    ),
    ...play(
      wait(0.8),
      is("$People/Mole/Sign.text == '!'"),
      walk(MOLE + " Space 1.2s Enter 0.4s Space 0.2s Space 0.5s"),
      is("$People/Mole/Sign.text == ''"),
      walk(
        GULL +
          " Space 1.2s Enter 0.4s Space 0.2s Space 480,290 480,66 480,290 0.8s",
      ),
      is("$People/Mole/Sign.text == '?'"),
    ),
  ]),
  "8-s1": lesson("8-s1", [
    say(
      "Four values are the whole story: flags, quests, the bag and liking. They go into one file, after each line and each find.",
      "أربع قيم هي القصة كلها: الأعلام والمهام والحقيبة وliking. تذهب إلى ملف واحد بعد كل سطر وكل اكتشاف.",
      1,
    ),
    ...change("8-s1", "main.gd"),
    ...part(
      "8-s1",
      "main.gd",
      "var data := {",
      "store_string",
      "The whole story",
    ),
    say(
      "After loading, things that you have already must not lie there a second time.",
      "بعد التحميل لا يجوز أن تبقى الأشياء التي لديك ملقاة هناك مرة ثانية.",
      2,
    ),
    ...part("8-s1", "main.gd", "var id", "queue_free", "Found already"),
    ...leave,
    say(
      "Run the game, promise something, and close it. The next time, the harbor still knows it.",
      "شغّل اللعبة وعِد بشيء وأغلقها. في المرة القادمة ما زال الميناء يعرف ذلك.",
      3,
    ),
    ...play(walk(MOLE + " Space 1.2s Enter 1s Space 0.2s Space 0.4s")),
    ...play(
      wait(1),
      walk(MOLE + " Space 1.4s"),
      is(
        "quests.glasses == 'open'",
        "$Screen/Dialog.line.text.begins_with('Did you')",
      ),
    ),
  ]),
  "8-s2": lesson("8-s2", [
    say(
      "A story needs an end, and here it has two. Which one you see was decided on the way, by liking.",
      "تحتاج القصة إلى نهاية ولها هنا اثنتان. وما تراه قررته liking في الطريق.",
      1,
    ),
    ...change("8-s2", "talks.gd"),
    ...leave,
    say(
      "finish waits until the last box is closed. Then the words come, and the fox stands still.",
      "تنتظر finish حتى يُغلق آخر صندوق. ثم تأتي الكلمات ويقف الثعلب.",
      2,
    ),
    ...change("8-s2", "main.gd"),
    ...part("8-s2", "main.gd", "func finish", "End.show", "The end"),
    ...leave,
    say(
      "Run the game. Here, the glasses are in the bag already, and the captain likes you.",
      "شغّل اللعبة. هنا النظارة في الحقيبة والقبطان يحبك.",
      3,
    ),
    ...play(
      set('flags = {"looking": true, "pier": true}'),
      set("liking = 1"),
      set('bag = ["glasses"]'),
      call("show_all"),
      walk(MOLE + " Space 1.8s Space 2.2s"),
      is("$Screen/End.visible", "$Screen/End.text.contains('salutes')"),
      walk("Enter 1s"),
      is("flags.is_empty()", "not $Screen/End.visible"),
    ),
  ]),
};
