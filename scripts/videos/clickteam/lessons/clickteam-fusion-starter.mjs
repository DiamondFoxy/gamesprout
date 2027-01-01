// The videos of the course Clickteam Fusion Starter. Each task begins with the file that the
// task before it has saved.
/** What the conditions of the first events are about, from row 1 */
const events = [
  ...["Finn", "Finn", "Finn", "Timer", "Finn", "Pearl"],
  ...["Time", "Player 1", "Keyboard", "Finn"],
];

/** The way to all nine pearls. Finn passes the jellyfish when it is far down. */
const pearls = [
  { to: [230, 228], pearl: [260, 228] },
  { to: [230, 372], pearl: [260, 366] },
  { to: [232, 200] },
  { to: [230, 90], pearl: [260, 90] },
  {
    to: [398, 90],
    pearl: [398, 90],
    wait: ([, y], [x]) => x > 300 || y > 235,
  },
  { to: [536, 90], pearl: [536, 90] },
  { to: [536, 228], pearl: [536, 228] },
  { to: [548, 372], pearl: [536, 366] },
  { to: [520, 228] },
  { to: [398, 228], pearl: [398, 228] },
  { to: [398, 372], pearl: [398, 366] },
];

/** From the last pearl over the rock to the chest */
const home = [
  { to: [398, 250] },
  { to: [580, 250] },
  { to: [580, 420], leaves: true },
];

export default {
  name: "PearlReef",
  tasks: {
    "1-s1": {
      steps: async (u) => {
        await u.say(
          "This is Clickteam Fusion. A game is called an application here. Choose New in the File menu.",
          "هذا هو Clickteam Fusion. اللعبة تسمى هنا Application. اختر New من قائمة File.",
          1,
        );
        await u.menuFor("Application 1", "File", "New");
        await u.wait(0.6);
        await u.say(
          "Application 1 has one frame. A frame is one screen of your game. Open Frame 1 with a double click.",
          "في Application 1 إطار Frame واحد. الإطار شاشة من شاشات لعبتك. افتح Frame 1 بنقرة مزدوجة.",
          2,
        );
        await u.cut(u.maximize);
        await u.tree("Frame 1", { times: 2 });
        await u.wait(0.6);
        await u.say(
          "Its settings are in Properties, below the Workspace. The frame is 640 wide and 480 high.",
          "إعداداته في Properties أسفل Workspace. عرض الإطار 640 وارتفاعه 480.",
          3,
        );
        await u.show(await u.setting("Size"), "Size");
        await u.read();
        await u.expect("Size", "640 x 480");
        await u.say(
          "Now the sea. Choose New Object in the Insert menu, and take a Backdrop. It is a picture that stays where it is.",
          "الآن البحر. اختر New Object من قائمة Insert وخذ Backdrop. إنه صورة تبقى في مكانها.",
          4,
        );
        await u.insert("Backdrop", [200, 150]);
        await u.say(
          "Open it with a double click. This is the picture editor. Press Import, and choose ocean.",
          "افتحه بنقرة مزدوجة. هذا محرر الصور. اضغط Import واختر ocean.",
          5,
        );
        await u.edit([211, 161]);
        await u.picture("Backdrop", "ocean.png");
        await u.ok("Backdrop");
        await u.say(
          "In the settings, open Size and Position, and set X and Y to 0. Now the sea fills the frame.",
          "في الإعدادات افتح Size / Position واضبط X وY على 0. الآن يملأ البحر الإطار.",
          6,
        );
        await u.place(0, 0, 2);
        await u.say(
          "Save your game as PearlReef.",
          "احفظ لعبتك باسم PearlReef.",
          7,
        );
        await u.saveAs();
        await u.say("Press Run Frame.", "اضغط Run Frame.", 8);
        await u.play();
        await u.wait(1);
        await u.say(
          "Here is your sea, in a window of its own.",
          "هذا بحرك في نافذة خاصة به.",
        );
        await u.read();
        await u.stop();
      },
    },
    "1-s2": {
      steps: async (u) => {
        await u.say(
          "A backdrop only stands there. A fish has to swim, so it is an Active object. Insert one.",
          "الـ Backdrop يبقى في مكانه فقط. أما السمكة فيجب أن تسبح، لذلك هي كائن Active. أدرج واحدًا.",
          1,
        );
        await u.insert("Active", [90, 200]);
        await u.say(
          "Open it with a double click, press Import, and choose finn.",
          "افتحه بنقرة مزدوجة واضغط Import واختر finn.",
          2,
        );
        await u.edit([90, 200]);
        await u.picture("Active", "finn.png");
        await u.say(
          "This is Finn. The checkered parts are empty, so the sea shows through. Press OK.",
          "هذا Finn. الأجزاء ذات المربعات فارغة فيظهر البحر من خلالها. اضغط OK.",
          3,
        );
        await u.read();
        await u.ok("Active");
        await u.say(
          "Give it a name. Open the last tab, About, and write Finn.",
          "أعطه اسمًا. افتح آخر تبويب About واكتب Finn.",
          4,
        );
        await u.rename("Finn");
        await u.say("Save, and run.", "احفظ وشغّل.", 5);
        await u.save();
        await u.play();
        await u.wait(1);
        await u.say(
          "Finn is in the sea, but does not swim yet.",
          "Finn في البحر لكنه لا يسبح بعد.",
        );
        await u.read();
        await u.stop();
      },
    },
    "2-s1": {
      objects: ["Finn"],
      steps: async (u) => {
        await u.say(
          "Click Finn, and open the tab Movement. It shows a running person.",
          "انقر Finn وافتح التبويب Movement. عليه صورة شخص يركض.",
          1,
        );
        await u.select([90, 200], "Finn", 2, "Movement");
        await u.say(
          "Static means: it does not move. Choose Eight Directions from the list.",
          "Static تعني أنه لا يتحرك. اختر Eight Directions من القائمة.",
          2,
        );
        await u.list("Type", "Eight Directions");
        await u.say(
          "Save, run, and hold the arrow keys.",
          "احفظ وشغّل واضغط مفاتيح الأسهم مطولًا.",
          3,
        );
        await u.save();
        await u.play();
        await u.hold("Right", 0.8);
        await u.hold("Right+Down", 0.5);
        await u.hold("Left", 0.6);
        await u.wait(0.5);
        await u.stop();
        await u.say(
          "Water slows a fish down softly. Set Deceleration to 20, so Finn glides to a stop.",
          "الماء يبطئ السمكة بلطف. اضبط Deceleration على 20 فينزلق Finn حتى يتوقف.",
          4,
        );
        await u.select([90, 200], "Finn", 2);
        await u.set("Deceleration", 20);
        await u.expect("Deceleration", "20");
        await u.say("Try it again.", "جرّب مرة أخرى.", 5);
        await u.save();
        await u.play();
        await u.hold("Right", 0.8);
        await u.wait(1.2);
        await u.hold("Up", 0.4);
        await u.wait(1);
        await u.stop();
      },
    },
    "2-s2": {
      objects: ["Finn"],
      steps: async (u) => {
        await u.say(
          "Finn can still swim out of the window. An event stops that. Open the Event Editor.",
          "ما زال Finn يستطيع أن يسبح خارج النافذة. حدث Event يمنع ذلك. افتح Event Editor.",
          1,
        );
        await u.eventEditor();
        await u.say(
          "Each row is a rule. Open New condition with a double click, and right-click Finn.",
          "كل صف قاعدة. افتح New condition بنقرة مزدوجة وانقر Finn بالزر الأيمن.",
          2,
        );
        await u.when(1, "Finn", "Position", /^Test position/);
        await u.say(
          "Press the four arrows that point out of the frame, and then OK.",
          "اضغط الأسهم الأربعة التي تشير إلى خارج الإطار ثم OK.",
          3,
        );
        const title = /^Test position/;
        for (const side of ["top", "left", "right", "bottom"])
          await u.choose(title, `Leaves in the ${side}?`);
        await u.ok(title);
        await u.say(
          "Now the action. In this row, right-click the square under Finn. Choose Movement, and Stop.",
          "الآن الإجراء Action. في هذا الصف انقر المربع أسفل Finn بالزر الأيمن. اختر Movement ثم Stop.",
          4,
        );
        await u.act(1, "Finn", "Movement", "Stop");
        await u.say(
          "Save, and swim against the edges.",
          "احفظ واسبح نحو الحواف.",
          5,
        );
        await u.save();
        await u.play();
        await u.hold("Left", 1);
        await u.hold("Up", 1.4);
        await u.hold("Right", 2.4);
        await u.wait(0.5);
        await u.stop();
      },
    },
    "3-s1": {
      objects: ["Finn", "Pearl"],
      rows: events.slice(0, 1),
      steps: async (u) => {
        await u.say(
          "A pearl is an Active object, too. Insert one, and import the picture pearl.",
          "اللؤلؤة كائن Active أيضًا. أدرج واحدًا واستورد الصورة pearl.",
          1,
        );
        await u.insert("Active", [260, 90]);
        await u.edit([260, 90]);
        await u.picture("Active", "pearl.png");
        await u.ok("Active");
        await u.say("Call it Pearl.", "سمّه Pearl.", 2);
        await u.rename("Pearl");
        await u.say(
          "Open the Event Editor, and make a new condition. Right-click Finn: Collisions, Another object.",
          "افتح Event Editor وأنشئ شرطًا جديدًا. انقر Finn بالزر الأيمن: Collisions ثم Another object.",
          3,
        );
        await u.eventEditor();
        await u.when(2, "Finn", "Collisions", "Another object");
        await u.say("Choose Pearl, and press OK.", "اختر Pearl واضغط OK.", 4);
        await u.other("Test a collision", "Pearl");
        await u.say(
          "Row 2 says: collision between Finn and Pearl. Right-click the square under Pearl, and choose Destroy.",
          "يقول الصف 2: تصادم بين Finn وPearl. انقر المربع أسفل Pearl بالزر الأيمن واختر Destroy.",
          5,
        );
        await u.act(2, "Pearl", "Destroy");
        await u.wait(0.5);
        await u.say(
          "Save and run, and eat the pearl.",
          "احفظ وشغّل وكل اللؤلؤة.",
          6,
        );
        await u.save();
        await u.play();
        await u.swim({ to: [230, 90], pearl: [260, 90] });
        await u.wait(0.8);
        await u.stop();
      },
    },
    "3-s2": {
      objects: ["Finn", "Pearl", "Pearls"],
      rows: events.slice(0, 2),
      steps: async (u) => {
        await u.say(
          "How many pearls has Finn? A Counter shows a number. Insert one in the corner.",
          "كم لؤلؤة لدى Finn؟ كائن Counter يعرض رقمًا. أدرج واحدًا في الزاوية.",
          1,
        );
        await u.insert("Counter", [600, 50]);
        await u.say(
          "Choose Text as its type. Then open the tab with the A, and make the letters 24 and white.",
          "اختر Text نوعًا له. ثم افتح التبويب الذي عليه A واجعل الأحرف بحجم 24 وباللون الأبيض.",
          2,
        );
        await u.list("Type", "Text");
        await u.tab(3, "Text Options");
        await u.letters(24);
        await u.say("Call it Pearls.", "سمّه Pearls.", 3);
        await u.rename("Pearls", 8);
        await u.say(
          "Open the Event Editor. In row 2, right-click the square under the counter, and choose Add to Counter.",
          "افتح Event Editor. في الصف 2 انقر المربع أسفل العداد بالزر الأيمن واختر Add to Counter.",
          4,
        );
        await u.eventEditor();
        await u.act(2, "Pearls", "Add to Counter");
        await u.say("Write 1, and press OK.", "اكتب 1 واضغط OK.", 5);
        await u.number("Add to Counter", "1");
        await u.say(
          "One pearl is not enough. In the Frame Editor, right-click it, and choose Duplicate.",
          "لؤلؤة واحدة لا تكفي. في Frame Editor انقرها بالزر الأيمن واختر Duplicate.",
          6,
        );
        await u.frameEditor();
        await u.click(u.at([252, 82, 16, 16]), "Pearl", { button: 2 });
        await u.click(await u.text("Duplicate"), "Duplicate");
        await u.say(
          "3 rows and 3 columns, with a spacing of 110. Now there are nine pearls, and one event works for all of them.",
          "3 صفوف و3 أعمدة بتباعد 110. الآن هناك تسع لآلئ، وحدث واحد يعمل لها كلها.",
          7,
        );
        await u.copies(3, 3, 110);
        await u.say("Save, run, and count.", "احفظ وشغّل وعُدّ.", 8);
        await u.save();
        await u.play();
        await u.swim(
          ...[260, 398, 536].map((x) => ({ to: [x, 90], pearl: [x, 90] })),
          { to: [536, 228], pearl: [536, 228] },
        );
        await u.wait(0.6);
        await u.stop();
      },
    },
    "4-s1": {
      objects: ["Finn", "Pearl", "Pearls"],
      rows: events.slice(0, 2),
      steps: async (u) => {
        await u.say(
          "A reef needs rocks. Insert a Backdrop, and import the picture rock.",
          "يحتاج المرجان إلى صخور. أدرج Backdrop واستورد الصورة rock.",
          1,
        );
        await u.insert("Backdrop", [281, 376]);
        await u.edit([297, 392]);
        await u.picture("Backdrop 2", "rock.png");
        await u.ok("Backdrop 2");
        await u.say(
          "A backdrop is only a picture at first. In Runtime Options, set Obstacle type to Obstacle.",
          "الـ Backdrop في البداية مجرد صورة. في Runtime Options اضبط Obstacle Type على Obstacle.",
          2,
        );
        await u.tab(3, "Runtime Options");
        await u.list("Obstacle Type", "Obstacle");
        await u.say(
          "Duplicate the rock: 1 row and 2 columns, with a spacing of 42.",
          "كرّر الصخرة بـ Duplicate: صف واحد وعمودان بتباعد 42.",
          3,
        );
        await u.click(u.at([320, 400, 20, 20]), "Backdrop 2", { button: 2 });
        await u.click(await u.text("Duplicate"), "Duplicate");
        await u.copies(1, 2, 42);
        await u.say(
          "Now the rule. In the Event Editor, make a new condition. Right-click Finn: Collisions, Backdrop.",
          "الآن القاعدة. في Event Editor أنشئ شرطًا جديدًا. انقر Finn بالزر الأيمن: Collisions ثم Backdrop.",
          4,
        );
        await u.eventEditor();
        await u.when(3, "Finn", "Collisions", "Backdrop");
        await u.say(
          "Its action is the same as at the edges: Movement, Stop.",
          "الإجراء هو نفسه كما عند الحواف: Movement ثم Stop.",
          5,
        );
        await u.act(3, "Finn", "Movement", "Stop");
        await u.wait(0.5);
        await u.say(
          "Save and run. Swim against a rock.",
          "احفظ وشغّل. اسبح نحو صخرة.",
          6,
        );
        await u.save();
        await u.play();
        await u.hold("Down", 1.15);
        await u.hold("Right", 1.2);
        await u.hold("Up", 0.5);
        await u.hold("Right", 0.9);
        await u.wait(0.6);
        await u.stop();
      },
    },
    "4-s2": {
      objects: ["Finn", "Pearl", "Pearls", "Time"],
      rows: events.slice(0, 3),
      steps: async (u) => {
        await u.say(
          "A little hurry makes it exciting. Insert a second Counter in the other corner.",
          "القليل من العجلة يجعلها مثيرة. أدرج Counter ثانيًا في الزاوية الأخرى.",
          1,
        );
        await u.insert("Counter", [110, 50]);
        await u.say(
          "Set its Initial Value to 30, its Minimum Value to 0, and its type to Text. Then make the letters 24 and white.",
          "اضبط Initial Value على 30 وMinimum Value على 0 ونوعه على Text. ثم اجعل الأحرف بحجم 24 وباللون الأبيض.",
          2,
        );
        await u.set("Initial Value", 30);
        await u.set("Minimum Value", 0);
        await u.list("Type", "Text");
        await u.tab(3, "Text Options");
        await u.letters(24);
        await u.say("Call it Time.", "سمّه Time.", 3);
        await u.rename("Time", 8);
        await u.say(
          "In the Event Editor, make a new condition. Right-click the clock, and choose Every.",
          "في Event Editor أنشئ شرطًا جديدًا. انقر الساعة بالزر الأيمن واختر Every.",
          4,
        );
        await u.eventEditor();
        await u.when(4, "Timer", "Every");
        await u.say(
          "1 second is right. Press OK.",
          "ثانية واحدة مناسبة. اضغط OK.",
          5,
        );
        await u.ok("Every");
        await u.say(
          "In this row, right-click the square under Time. Choose Subtract from Counter, and write 1.",
          "في هذا الصف انقر المربع أسفل Time بالزر الأيمن. اختر Subtract from Counter واكتب 1.",
          6,
        );
        await u.act(4, "Time", "Subtract from Counter");
        await u.number("Subtract from Counter", "1");
        await u.wait(0.5);
        await u.say(
          "Save and run. The time is running.",
          "احفظ وشغّل. الوقت يمضي.",
          7,
        );
        await u.save();
        await u.play();
        await u.swim(
          ...[260, 398, 536].map((x) => ({ to: [x, 228], pearl: [x, 228] })),
          { to: [536, 90], pearl: [536, 90] },
        );
        await u.wait(0.6);
        await u.stop();
      },
    },
    "5-s1": {
      objects: ["Finn", "Pearl", "Pearls", "Time", "Jelly"],
      rows: events.slice(0, 4),
      steps: async (u) => {
        await u.say(
          "Now a danger. Insert an Active object between the pearls, and import the picture jelly.",
          "الآن خطر. أدرج كائن Active بين اللآلئ واستورد الصورة jelly.",
          1,
        );
        await u.insert("Active", [329, 80]);
        await u.edit([329, 80]);
        await u.picture("Active", "jelly.png");
        await u.ok("Active");
        await u.say("Call it Jelly.", "سمّه Jelly.", 2);
        await u.rename("Jelly");
        await u.say(
          "In the tab Movement, choose Path. Then press Edit.",
          "في التبويب Movement اختر Path. ثم اضغط Edit.",
          3,
        );
        await u.tab(2, "Movement");
        await u.list("Type", "Path");
        await u.press("Edit");
        const title = "Path Movement Setup";
        await u.window(title);
        await u.say(
          "Press New Line, and click where the jellyfish should swim to: straight down, above the rock.",
          "اضغط New Line وانقر حيث يجب أن يسبح قنديل البحر: إلى الأسفل مباشرة فوق الصخرة.",
          4,
        );
        await u.choose(title, "New Line");
        await u.click(u.at([327, 318, 4, 4]), "The end of the way");
        await u.say(
          "Reverse at End turns it around, and Loop the Movement repeats it. Press OK.",
          "Reverse at End يعيده في الاتجاه الآخر وLoop the Movement يكرر الحركة. اضغط OK.",
          5,
        );
        await u.choose(title, "Reverse at End");
        await u.choose(title, "Loop the Movement");
        await u.field(title, 1842, "25", "Speed");
        await u.ok(title);
        await u.say(
          "Save and run. Watch it for a while.",
          "احفظ وشغّل. راقبه قليلًا.",
          6,
        );
        await u.save();
        await u.play();
        await u.wait(5);
        await u.read();
        await u.stop();
      },
    },
    "5-s2": {
      objects: ["Finn", "Pearl", "Jelly", "Pearls", "Time", "Lives"],
      rows: events.slice(0, 4),
      steps: async (u) => {
        await u.say(
          "Finn gets three lives. Insert a Lives object below the time. It shows one picture for each life.",
          "يحصل Finn على ثلاث أرواح. أدرج كائن Lives أسفل الوقت. يعرض صورة لكل روح.",
          1,
        );
        await u.insert("Lives", [40, 84]);
        await u.say(
          "In the Event Editor, test a collision between Finn and Jelly.",
          "في Event Editor اختبر تصادمًا بين Finn وJelly.",
          2,
        );
        await u.eventEditor();
        await u.when(5, "Finn", "Collisions", "Another object");
        await u.other("Test a collision", "Jelly");
        await u.say(
          "The lives belong to the player. Right-click the square under the joystick.",
          "الأرواح تخص اللاعب. انقر المربع أسفل عصا التحكم بالزر الأيمن.",
          3,
        );
        await u.act(
          ...[5, "Player 1", "Number of Lives"],
          "Subtract from Number of Lives",
        );
        await u.number(/Subtract from/, "1");
        await u.say(
          "And Finn goes back to its start. Under Finn, choose Position, Set X Coordinate, and write 90.",
          "ويعود Finn إلى بدايته. أسفل Finn اختر Position ثم Set X Coordinate واكتب 90.",
          4,
        );
        await u.act(5, "Finn", "Position", /^Set X Coordinate/);
        await u.number(/^Set X/, "90");
        await u.say(
          "Do the same with Set Y Coordinate and 200.",
          "افعل الشيء نفسه مع Set Y Coordinate والرقم 200.",
          5,
        );
        await u.act(5, "Finn", "Position", /^Set Y Coordinate/);
        await u.number(/^Set Y/, "200");
        await u.wait(0.5);
        await u.say(
          "Save and run, and touch the jellyfish.",
          "احفظ وشغّل والمس قنديل البحر.",
          6,
        );
        await u.save();
        await u.play();
        await u.hurt(1);
        await u.wait(0.8);
        await u.wait(0.8);
        await u.stop();
      },
    },
    "6-s1": {
      objects: ["Finn", "Pearl", "Jelly", "Pearls", "Time", "Lives"],
      rows: events.slice(0, 5),
      steps: async (u) => {
        await u.say(
          "Finn is stiff like a stone. Open Finn with a double click.",
          "Finn جامد كالحجر. افتح Finn بنقرة مزدوجة.",
          1,
        );
        await u.edit([90, 200]);
        await u.say(
          "Import swim01, and tick Import As Animation. Fusion takes all four pictures, because they are numbered.",
          "استورد swim01 وفعّل Import As Animation. يأخذ Fusion الصور الأربع كلها لأنها مرقمة.",
          2,
        );
        await u.picture("Finn", "swim01.png", { animation: true });
        await u.say(
          "These were the pictures to the right. Press the square on the left, and import left01 in the same way.",
          "كانت هذه صور الاتجاه إلى اليمين. اضغط المربع الأيسر واستورد left01 بالطريقة نفسها.",
          3,
        );
        await u.direction("Finn", "left");
        await u.picture("Finn", "left01.png", { animation: true });
        await u.say(
          "In Direction Options, set the speed to 20, and tick Loop. Then do the same for the right side.",
          "في Direction Options اضبط السرعة على 20 وفعّل Loop. ثم افعل الشيء نفسه للجهة اليمنى.",
          4,
        );
        await u.choose("Finn", "Direction Options");
        for (const side of ["left", "right"]) {
          if (side === "right") await u.direction("Finn", side);
          await u.field("Finn", 1010, "20", "Speed", 1092);
          await u.choose("Finn", "Loop");
        }
        await u.ok("Finn");
        await u.say("Save and run.", "احفظ وشغّل.", 5);
        await u.save();
        await u.play();
        await u.wait(1);
        await u.hold("Right+Down", 0.5);
        await u.hold("Left", 0.5);
        await u.wait(0.6);
        await u.hold("Right", 0.4);
        await u.say(
          "Now Finn swims, and looks where it goes.",
          "الآن يسبح Finn وينظر إلى حيث يذهب.",
        );
        await u.read();
        await u.stop();
      },
    },
    "6-s2": {
      objects: ["Finn", "Pearl", "Jelly", "Pearls", "Time", "Lives"],
      rows: events.slice(0, 5),
      steps: async (u) => {
        await u.say(
          "A game feels better when it answers. Open the Event Editor.",
          "تبدو اللعبة أفضل عندما تجيب. افتح Event Editor.",
          1,
        );
        await u.eventEditor();
        await u.say(
          "In the row with the pearl, right-click the square under the loudspeaker. Choose Samples, and Play Sample.",
          "في صف اللؤلؤة انقر المربع أسفل مكبر الصوت بالزر الأيمن. اختر Samples ثم Play Sample.",
          2,
        );
        await u.act(2, "Sound", "Samples", "Play Sample");
        await u.say(
          "The sound comes from a file. Press the lower Browse, and choose pling.",
          "الصوت يأتي من ملف. اضغط Browse السفلي واختر pling.",
          3,
        );
        await u.sample("pling.wav");
        await u.say(
          "Do the same in the row with the jellyfish, and choose ouch.",
          "افعل الشيء نفسه في صف قنديل البحر واختر ouch.",
          4,
        );
        await u.act(5, "Sound", "Samples", "Play Sample");
        await u.sample("ouch.wav");
        await u.wait(0.5);
        await u.say("Save and run, and listen.", "احفظ وشغّل واستمع.", 5);
        await u.save();
        await u.play();
        await u.swim(...pearls.slice(0, 2));
        await u.hurt(1);
        await u.wait(1);
        await u.stop();
      },
    },
    "7-s1": {
      objects: ["Finn", "Pearl", "Jelly", "Chest", "Pearls", "Time", "Lives"],
      rows: events.slice(0, 5),
      steps: async (u) => {
        await u.say(
          "All pearls are eaten, and then? A treasure appears. Insert an Active object outside of the frame, on the right.",
          "أُكلت كل اللآلئ، ثم ماذا؟ يظهر كنز. أدرج كائن Active خارج الإطار على اليمين.",
          1,
        );
        await u.insert("Active", [720, 400]);
        await u.edit([720, 400]);
        await u.picture("Active", "chest.png");
        await u.ok("Active");
        await u.say(
          "Call it Chest. Out there, nobody can see it in the game.",
          "سمّه Chest. هناك في الخارج لا يراه أحد في اللعبة.",
          2,
        );
        await u.rename("Chest");
        await u.say(
          "In the Event Editor, make a new condition. Right-click Pearl, and choose Pick or count.",
          "في Event Editor أنشئ شرطًا جديدًا. انقر Pearl بالزر الأيمن واختر Pick or count.",
          3,
        );
        await u.eventEditor();
        await u.when(6, "Pearl", "Pick or count", /^Have all/);
        await u.say(
          "Its action: under Chest, set the X coordinate to 580. So the chest jumps into the frame.",
          "الإجراء: أسفل Chest اضبط الإحداثي X على 580. هكذا يقفز الصندوق إلى داخل الإطار.",
          4,
        );
        await u.act(6, "Chest", "Position", /^Set X Coordinate/);
        await u.number(/^Set X/, "580");
        await u.wait(0.5);
        await u.say(
          "Save, run, and eat all nine pearls.",
          "احفظ وشغّل وكل اللآلئ التسع.",
          5,
        );
        await u.save();
        await u.play();
        await u.swim(...pearls);
        await u.wait(1);
        await u.stop();
      },
    },
    "7-s2": {
      objects: [
        ...["Finn", "Pearl", "Jelly", "Chest", "Pearls", "Time", "Lives"],
        "GameOver",
      ],
      rows: events.slice(0, 6),
      steps: async (u) => {
        await u.say(
          "The game can be lost, too. Insert a String in the middle. It shows a text.",
          "يمكن خسارة اللعبة أيضًا. أدرج String في الوسط. إنه يعرض نصًا.",
          1,
        );
        await u.insert("String", [200, 200]);
        await u.say(
          "Write Game over! Press R into Paragraph 1.",
          "اكتب Game over! Press R في Paragraph 1.",
          2,
        );
        await u.set("Paragraph 1", "Game over! Press R");
        await u.say(
          "Make it 400 wide and 60 high, with white letters of the size 24. Then call it GameOver.",
          "اجعل عرضه 400 وارتفاعه 60 بأحرف بيضاء حجمها 24. ثم سمّه GameOver.",
          3,
        );
        await u.tab(2, "Size / Position");
        await u.set("X", 130);
        await u.set("Width", 400);
        await u.set("Height", 60);
        await u.tab(3, "Text Options");
        await u.letters(24);
        await u.rename("GameOver", 8);
        await u.say(
          "Nobody should see it yet. In Display Options, switch Visible at start off.",
          "يجب ألا يراه أحد الآن. في Display Options أوقف Visible at start.",
          4,
        );
        await u.tab(1, "Display Options");
        await u.check("Visible at start");
        await u.say(
          "In the Event Editor: when Time is equal to 0, Finn is destroyed, and the text appears.",
          "في Event Editor: عندما يساوي Time الرقم 0 يُحذف Finn ويظهر النص.",
          5,
        );
        await u.eventEditor();
        await u.when(7, "Time", /^Compare the counter/);
        await u.number(/^Compare the counter/, "0");
        await u.lose(7);
        await u.say(
          "The same happens when the lives of player 1 have reached 0.",
          "يحدث الشيء نفسه عندما تصل أرواح اللاعب 1 إلى 0.",
          6,
        );
        await u.when(8, "Player 1", "When number of lives reaches 0");
        await u.lose(8);
        await u.say(
          "The key R begins again. Right-click the keyboard: The keyboard, Upon pressing a key. Then press R.",
          "المفتاح R يبدأ من جديد. انقر لوحة المفاتيح بالزر الأيمن: The keyboard ثم Upon pressing a key. ثم اضغط R.",
          7,
        );
        await u.when(9, "Keyboard", /keyboard/i, "Upon pressing a key");
        await u.wait(0.6);
        await u.key("R");
        await u.say(
          "Its actions: give player 1 three lives again, and restart the current frame, under the chessboard.",
          "إجراءاته: أعطِ اللاعب 1 ثلاث أرواح من جديد، وأعد تشغيل الإطار الحالي أسفل رقعة الشطرنج.",
          8,
        );
        await u.act(9, "Player 1", "Number of Lives", "Set Number of Lives");
        await u.number(/^Set Number/, "3");
        await u.act(9, "Storyboard", /^Restart the current frame/i);
        await u.wait(0.5);
        await u.say(
          "Save and run. Lose on purpose.",
          "احفظ وشغّل. اخسر عمدًا.",
          9,
        );
        await u.save();
        await u.play();
        await u.hurt(3);
        await u.wait(1.4);
        u.badge("R", 1);
        await u.hold("R", 0.1);
        await u.wait(1);
        await u.hold("Right", 0.4);
        await u.wait(0.6);
        await u.stop();
      },
    },
    "8-s1": {
      objects: [
        ...["Finn", "Pearl", "Jelly", "Chest", "Pearls", "Time", "Lives"],
        "GameOver",
      ],
      rows: events.slice(0, 9),
      steps: async (u) => {
        await u.say(
          "Winning needs a screen of its own. Open the Storyboard Editor, and choose New Frame in the Insert menu.",
          "الفوز يحتاج إلى شاشة خاصة به. افتح Storyboard Editor واختر New Frame من قائمة Insert.",
          1,
        );
        await u.storyboard();
        await u.menuFor("Frame 2", "Insert", "New Frame");
        await u.wait(0.6);
        await u.say(
          "Open Frame 2. Give it the sea as a Backdrop, in the same way as in the first lesson.",
          "افتح Frame 2. أعطه البحر كـ Backdrop بالطريقة نفسها كما في الدرس الأول.",
          2,
        );
        await u.tree("Frame 2", { times: 2 });
        await u.cut(u.maximize);
        await u.wait(0.6);
        await u.insert("Backdrop", [200, 150]);
        await u.edit([211, 161]);
        await u.picture("Backdrop", "ocean.png");
        await u.ok("Backdrop");
        await u.place(0, 0, 2);
        await u.say(
          "Insert a String with the text You found the treasure! Make it 440 wide and 60 high, with white letters of the size 24.",
          "أدرج String فيه النص You found the treasure! اجعل عرضه 440 وارتفاعه 60 بأحرف بيضاء حجمها 24.",
          3,
        );
        await u.insert("String", [120, 200]);
        await u.tab(0, "Settings");
        await u.set("Paragraph 1", "You found the treasure!");
        await u.tab(2, "Size / Position");
        await u.set("Width", 440);
        await u.set("Height", 60);
        await u.tab(3, "Text Options");
        await u.letters(24);
        await u.say(
          "Back in Frame 1, add the last rule: when Finn touches the chest, go to the next frame.",
          "عد إلى Frame 1 وأضف القاعدة الأخيرة: عندما يلمس Finn الصندوق انتقل إلى الإطار التالي.",
          4,
        );
        await u.top();
        await u.tree("Frame 1", { times: 2 });
        await u.cut(u.maximize);
        await u.eventEditor();
        await u.when(10, "Finn", "Collisions", "Another object");
        await u.other("Test a collision", "Chest");
        await u.act(10, "Storyboard", /^Next Frame/i);
        await u.wait(0.5);
        await u.say(
          "Save. This time, press Run Application, because the game has two frames.",
          "احفظ. اضغط هذه المرة Run Application لأن في اللعبة إطارين.",
          5,
        );
        await u.save();
        await u.play("Run Application");
        await u.swim(...pearls, ...home);
        await u.wait(2);
        await u.stop();
      },
    },
    "8-s2": {
      objects: ["String"],
      rows: [],
      steps: async (u) => {
        await u.say(
          "Two small things are missing. Open Frame 2, and its settings.",
          "ينقص شيئان صغيران. افتح Frame 2 وإعداداته.",
          1,
        );
        await u.top();
        await u.tree("Frame 2", { times: 2 });
        await u.cut(u.maximize);
        await u.say(
          "Press Fade In, and then Edit. Choose a transition, for example Fade, and press OK.",
          "اضغط Fade In ثم Edit. اختر انتقالًا مثل Fade واضغط OK.",
          2,
        );
        const [x, y, , h] = await u.setting("Fade In");
        await u.click([x + 150, y, 200, h], "Fade In", { part: 0.3 });
        await u.wait(0.4);
        await u.press("Edit", -1);
        const title = "Transition set-up";
        await u.window(title);
        await u.choose(title, "None", {
          kind: "ComboBox",
          label: "Transition",
        });
        await u.fromList("Fade");
        await u.wait(1);
        await u.ok(title);
        await u.say(
          "In the Event Editor of Frame 2, make a condition for the key Enter.",
          "في Event Editor الخاص بـ Frame 2 أنشئ شرطًا للمفتاح Enter.",
          3,
        );
        await u.eventEditor();
        await u.when(1, "Keyboard", /keyboard/i, "Upon pressing a key");
        await u.wait(0.6);
        await u.key("Enter");
        await u.wait(1);
        await u.say(
          "Under the chessboard, choose Restart the application. So everything begins again.",
          "أسفل رقعة الشطرنج اختر Restart the application. هكذا يبدأ كل شيء من جديد.",
          4,
        );
        await u.act(1, "Storyboard", /^Restart the application/i);
        await u.wait(0.5);
        await u.say(
          "Save, and press Run Application. This is your whole game.",
          "احفظ واضغط Run Application. هذه لعبتك كاملة.",
          5,
        );
        await u.save();
        await u.play("Run Application");
        await u.swim(...pearls, ...home);
        await u.wait(3);
        await u.say(
          "Enter, and the next round begins.",
          "اضغط Enter فتبدأ الجولة التالية.",
        );
        u.badge("Enter", 1);
        await u.hold("Enter", 0.1);
        await u.wait(1);
        await u.hold("Right+Up", 0.5);
        await u.read();
        await u.stop();
      },
    },
  },
};
