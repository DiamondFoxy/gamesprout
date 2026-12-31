// The videos of the course Unity 2D Starter Path. All tasks are in this file, and each one
// begins with the project that the task before it has made.
import { scripts } from "../../../learning-content/bolt.mjs";

const made = (task) =>
  Object.fromEntries(
    Object.entries(scripts[task]).map(([name, text]) => [
      "Assets/Scripts/" + name,
      text,
    ]),
  );
/** Makes a new script in the folder Scripts, and gives it a name. */
async function newScript(u, name) {
  await u.create(name, "Assets", "Create", "MonoBehaviour Script");
  await u.compiled();
}

/** Pulls a file into the scene, and sets its place exactly. */
async function place(u, folder, name, x, y, label) {
  if (folder === "Sprites") await u.fold("BoltSheet", "Idle_0");
  await u.drag(
    `Assets/${folder}/${name}`,
    await u.asset(name.split(".")[0]),
    "Scene",
    u.spotOf(x, y),
    label,
  );
  await u.set("Position", x, { axis: "X" });
  await u.set("Position", y, { axis: "Y" });
}
/** Bolt has fallen down, and stands now. */
async function standing(u) {
  await u.until("the floor", async () => (await u.spot("Bolt"))[1] < -2.2);
  await u.wait(0.4);
}
async function folder(u, name) {
  await u.click(await u.asset("Assets"), undefined, 0.35);
  await u.create(name, "Assets", "Create", "Folder");
  await u.wait(0.4);
}
const openFolder = async (u, name) => {
  await u.click(await u.asset(name), name, 0.35);
  await u.wait(0.3);
};

export default {
  name: "Bolt",
  scene: "Assets/Scenes/SampleScene.unity",
  tasks: {
    "1-s1": {
      steps: async (u) => {
        await u.say(
          "This is a new 2D project. On the left are the things in the scene, and below are the files.",
          "هذا مشروع ثنائي الأبعاد جديد. على اليسار أشياء المشهد، وفي الأسفل الملفات.",
          1,
        );
        await u.click(await u.asset("Sprites"), "Sprites", 0.35);
        await u.wait(1);
        await u.say(
          "Pull Night into the scene.",
          "اسحب الصورة Night إلى المشهد.",
          2,
        );
        await u.drag(
          "Assets/Sprites/Night.png",
          await u.asset("Night"),
          "Scene",
          [980, 470],
          "Night",
        );
        await u.say(
          "In the Inspector, set its place to 0, 0. And give it the order minus 10, so it stays behind everything.",
          "في Inspector اضبط مكانها على 0 و0. وأعطها الترتيب ناقص 10 لتبقى خلف كل شيء.",
          3,
        );
        await u.set("Position", 0, { axis: "X" });
        await u.set("Position", 0, { axis: "Y" });
        await u.set("Order in Layer", -10);
        await u.say("Now pull Bolt into it.", "الآن اسحب Bolt إليه.", 4);
        await u.drag(
          "Assets/Sprites/Bolt.png",
          await u.asset("Bolt"),
          "Scene",
          [860, 500],
          "Bolt",
        );
        u.sure((await u.value("Bolt")) === "True", "Bolt is there");
        await u.say("Save, and press Play.", "احفظ واضغط Play.", 5);
        await u.save();
        await u.play();
        await u.say(
          "This is what the player sees. Nothing moves yet.",
          "هذا ما يراه اللاعب. لا شيء يتحرك بعد.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "1-s2": {
      steps: async (u) => {
        await u.say(
          "Bolt needs something to stand on. Pull Ground into the scene, and set its place to 0, minus 4.",
          "يحتاج Bolt إلى شيء يقف عليه. اسحب Ground إلى المشهد، واضبط مكانها على 0 وناقص 4.",
          1,
        );
        await u.click(await u.asset("Sprites"), undefined, 0.35);
        await u.drag(
          "Assets/Sprites/Ground.png",
          await u.asset("Ground"),
          "Scene",
          [980, 540],
          "Ground",
        );
        await u.set("Position", 0, { axis: "X" });
        await u.set("Position", -4, { axis: "Y" });
        await u.say(
          "A picture has no body. Give it one: Component, Physics 2D, Box Collider 2D.",
          "الصورة ليس لها جسم. أعطها جسمًا: Component ثم Physics 2D ثم Box Collider 2D.",
          2,
        );
        await u.menu("Component", "Physics 2D", "Box Collider 2D");
        await u.say(
          "Bolt gets a Capsule Collider 2D, 0.7 wide. It is round below, so it does not get stuck on edges.",
          "يحصل Bolt على Capsule Collider 2D بعرض 0.7. أسفله مستدير، فلا يعلق عند الحواف.",
          3,
        );
        await u.select("Bolt");
        await u.menu("Component", "Physics 2D", "Capsule Collider 2D");
        await u.set("Size", 0.7, { axis: "X" });
        await u.say(
          "And a Rigidbody 2D. Now gravity pulls at it. Set Y to 2, so you can see it fall.",
          "وعلى Rigidbody 2D. الآن تجذبه الجاذبية. اضبط Y على 2 لترى السقوط.",
          4,
        );
        await u.menu("Component", "Physics 2D", "Rigidbody 2D");
        await u.set("Position", 2, { axis: "Y" });
        await u.say(
          "Open Constraints, and freeze the rotation. Bolt should not fall over.",
          "افتح Constraints وجمّد الدوران. لا ينبغي أن ينقلب Bolt.",
          5,
        );
        await u.unfold("Constraints", "Freeze Rotation");
        await u.check("Freeze Rotation");
        await u.say("Save, and press Play.", "احفظ واضغط Play.", 6);
        await u.save();
        await u.play();
        await u.wait(1.5);
        const [, y] = await u.spot("Bolt");
        u.sure(y < -2 && y > -3, "Bolt stands on the ground: " + y);
        await u.say(
          "It falls, and lands on its feet.",
          "يسقط ويهبط على قدميه.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "2-s1": {
      makes: made("2-s1"),
      steps: async (u) => {
        await u.say(
          "Bolt should walk. Make a folder with the name Scripts, and open it.",
          "ينبغي أن يمشي Bolt. أنشئ مجلدًا باسم Scripts وافتحه.",
          1,
        );
        await u.click(await u.asset("Assets"), undefined, 0.35);
        await u.create("Scripts", "Assets", "Create", "Folder");
        await u.wait(0.5);
        await u.click(await u.asset("Scripts"), "Scripts", 0.35);
        await u.say(
          "Make a new script in it, and call it BoltMover.",
          "أنشئ فيه نصًا برمجيًا جديدًا وسمّه BoltMover.",
          2,
        );
        await newScript(u, "BoltMover");
        await u.code(async (v, t) => {
          await u.say(
            "Open it in your code editor. First it finds the body, and the action Move. Unity has made this action already.",
            "افتحه في محرر الشيفرة. أولًا يجد الجسم والإجراء Move. وقد أنشأت Unity هذا الإجراء من قبل.",
            3,
          );
          await t.open("BoltMover.cs");
          await t.whole("BoltMover.cs", scripts["2-s1"]["BoltMover.cs"]);
          await t.show("BoltMover.cs", "body = Get", '"Move"', "Body and keys");
          await u.say(
            "FixedUpdate runs in step with the physics. It gives the body its speed to the side, and leaves the falling alone.",
            "تعمل FixedUpdate مع خطوات الفيزياء. تعطي الجسم سرعته الجانبية وتترك السقوط كما هو.",
            4,
          );
          await t.show(
            "BoltMover.cs",
            "float side",
            "linearVelocityX",
            "The speed",
          );
        });
        await u.say(
          "Back in Unity, pull the script onto Bolt.",
          "عد إلى Unity واسحب النص البرمجي إلى Bolt.",
          5,
        );
        await u.drag(
          "Assets/Scripts/BoltMover.cs",
          await u.asset("BoltMover"),
          "Hierarchy",
          await u.row("Bolt"),
          "BoltMover",
        );
        await u.select("Bolt");
        await u.show(await u.find("Inspector", "Speed"), "Speed");
        await u.say(
          "Save and play. Use the arrow keys, or A and D.",
          "احفظ وشغّل. استعمل مفاتيح الأسهم أو A وD.",
          6,
        );
        await u.save();
        await u.play();
        const [from] = await u.spot("Bolt");
        await u.hold("RightArrow", 1.4);
        const [to] = await u.spot("Bolt");
        u.sure(to > from + 5, `Bolt walks: ${from} ${to}`);
        await u.hold("LeftArrow", 0.9);
        await u.hold("RightArrow", 0.6);
        await u.say(
          "Bolt walks. The number Speed can be changed in the Inspector, without the script.",
          "Bolt يمشي. ويمكن تغيير الرقم Speed في Inspector من دون النص البرمجي.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "2-s2": {
      makes: made("2-s2"),
      steps: async (u) => {
        const text = scripts["2-s2"]["BoltMover.cs"];
        await u.code(async (v, t) => {
          await u.say(
            "Now Bolt learns to jump. In BoltMover, add a number for the jump, and find the action Jump.",
            "الآن يتعلم Bolt القفز. في BoltMover أضف رقمًا للقفز، وابحث عن الإجراء Jump.",
            1,
          );
          await t.open("BoltMover.cs");
          await t.change(
            "BoltMover.cs",
            text,
            ["float jump", "InputAction leap", '"Jump"'],
            "Jump",
          );
          await u.say(
            "The filter floor only counts what is below Bolt, between 45 and 135 degrees. So nobody climbs up a wall.",
            "المرشح floor يحسب فقط ما هو تحت Bolt، بين 45 و135 درجة. فلا يتسلق أحد الجدران.",
            2,
          );
          await t.show(
            "BoltMover.cs",
            "// Only what",
            "floor;",
            "Only a floor",
          );
          await u.say(
            "In Update: was the key pressed just now, and does the body touch a floor? Then it gets a speed upwards.",
            "في Update: هل ضُغط المفتاح الآن، وهل يلمس الجسم أرضية؟ عندها يحصل على سرعة إلى الأعلى.",
            3,
          );
          await t.change("BoltMover.cs", text, undefined, "The jump");
        });
        await u.say("Play, and press Space.", "شغّل واضغط زر المسافة.", 4);
        await u.play();
        await standing(u);
        await u.hold("Space", 0.12);
        await u.wait(0.4);
        const [, high] = await u.spot("Bolt");
        u.sure(high > 0, "Bolt jumps: " + high);
        await u.wait(1.2);
        await u.hold(["RightArrow", "Space"], 0.15);
        await u.hold("RightArrow", 0.9);
        await u.wait(0.6);
        await u.say(
          "In the air, Space does nothing. That is right: there is no floor.",
          "في الهواء لا يفعل زر المسافة شيئًا. وهذا صحيح: لا توجد أرضية.",
          5,
        );
        await u.hold("Space", 0.1);
        await u.wait(0.25);
        await u.hold("Space", 0.1);
        await u.wait(1.4);
        await u.stop();
        await u.wait(1);
      },
    },
    "3-s1": {
      steps: async (u) => {
        await u.say(
          "Bolt needs platforms. Make a folder with the name Prefabs.",
          "يحتاج Bolt إلى منصات. أنشئ مجلدًا باسم Prefabs.",
          1,
        );
        await folder(u, "Prefabs");
        await u.say(
          "Pull Platform into the scene, and give it a Box Collider 2D.",
          "اسحب Platform إلى المشهد وأعطها Box Collider 2D.",
          2,
        );
        await openFolder(u, "Sprites");
        await place(u, "Sprites", "Platform.png", -1, -1.2, "Platform");
        await u.menu("Component", "Physics 2D", "Box Collider 2D");
        await u.say(
          "Now pull it from the Hierarchy into the folder. It is a prefab now: a pattern for many things.",
          "الآن اسحبها من Hierarchy إلى المجلد. أصبحت Prefab: نموذجًا لأشياء كثيرة.",
          3,
        );
        await openFolder(u, "Prefabs");
        await u.drag(
          "Platform",
          await u.row("Platform"),
          "Project",
          u.files(),
          "Platform as a prefab",
        );
        await u.say(
          "Pull two more of them into the scene.",
          "اسحب اثنتين أخريين منها إلى المشهد.",
          4,
        );
        await place(u, "Prefabs", "Platform.prefab", 3.5, 0.4, "Second one");
        await place(u, "Prefabs", "Platform.prefab", 8, -0.8, "Third one");
        await u.say(
          "Change the prefab in the folder, and all three change. Here they get wider.",
          "غيّر الـ Prefab في المجلد فتتغير الثلاث كلها. هنا تصبح أعرض.",
          5,
        );
        await u.click(await u.asset("Platform"), "The prefab", 0.2);
        await u.look("Inspector", "Platform (Prefab Asset)");
        await u.set("Scale", 1.2, { axis: "X" });
        await u.wait(0.8);
        await u.say("Save, and try them.", "احفظ وجرّبها.", 6);
        await u.save();
        await u.play();
        await standing(u);
        await u.travel("Bolt", -1, { jump: true });
        await u.wait(1.2);
        const [x, y] = await u.spot("Bolt");
        u.sure(y > -1, `Bolt stands on a platform: ${x} ${y}`);
        await u.say(
          "One pattern, and many platforms. A whole level is made like this.",
          "نموذج واحد ومنصات كثيرة. هكذا يُبنى مستوى كامل.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "3-s2": {
      makes: made("3-s2"),
      steps: async (u) => {
        await u.say(
          "The level should be longer than the screen. Select Ground, duplicate it, and set X to 20.",
          "ينبغي أن يكون المستوى أطول من الشاشة. اختر Ground وضاعفها واضبط X على 20.",
          1,
        );
        await u.select("Ground");
        await u.menu("Edit", "Duplicate");
        await u.set("Position", 20, { axis: "X" });
        await u.say(
          "The night belongs to the camera. Pull Night onto Main Camera, so it always comes along.",
          "الليل تابع للكاميرا. اسحب Night إلى Main Camera ليرافقها دائمًا.",
          2,
        );
        await u.drag(
          "Night",
          await u.row("Night"),
          "Hierarchy",
          await u.row("Main Camera"),
          "Night",
        );
        await u.say(
          "Make a script with the name CameraFollow.",
          "أنشئ نصًا برمجيًا باسم CameraFollow.",
          3,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "CameraFollow");
        await u.code(async (v, t) => {
          await u.say(
            "The camera goes to the place of Bolt, but never further left than 0. SmoothDamp brakes softly.",
            "تذهب الكاميرا إلى مكان Bolt، لكن ليس أبعد من 0 يسارًا. وSmoothDamp تكبح بنعومة.",
            4,
          );
          await t.open("CameraFollow.cs");
          await t.whole("CameraFollow.cs", scripts["3-s2"]["CameraFollow.cs"]);
          await t.show(
            "CameraFollow.cs",
            "Vector3 goal",
            "SmoothDamp",
            "Softly",
          );
        });
        await u.say(
          "Pull the script onto the camera, and Bolt into the field Target.",
          "اسحب النص البرمجي إلى الكاميرا، وBolt إلى الحقل Target.",
          5,
        );
        await u.drag(
          "Assets/Scripts/CameraFollow.cs",
          await u.asset("CameraFollow"),
          "Hierarchy",
          await u.row("Main Camera"),
          "CameraFollow",
        );
        await u.select("Main Camera", undefined);
        await u.drag(
          "Bolt",
          await u.row("Bolt"),
          "Inspector",
          await u.field("Target"),
          "Target",
        );
        await u.say(
          "One more thing: Bolt's body moves 50 times in a second. Interpolate makes it smooth in every picture.",
          "شيء آخر: يتحرك جسم Bolt خمسين مرة في الثانية. وInterpolate يجعله ناعمًا في كل صورة.",
          6,
        );
        await u.select("Bolt");
        await u.choose("Interpolate", "Interpolate");
        await u.say("Save, and walk to the right.", "احفظ وامشِ إلى اليمين.", 7);
        await u.save();
        await u.play();
        await standing(u);
        await u.hold("RightArrow", 3.2);
        await u.wait(0.6);
        const [camera] = await u.spot("Main Camera");
        const [bolt] = await u.spot("Bolt");
        u.sure(camera > 8 && Math.abs(camera - bolt) < 1, `${camera} ${bolt}`);
        await u.say(
          "The camera follows, and the moon stays in the sky.",
          "الكاميرا تتبع Bolt، والقمر يبقى في السماء.",
        );
        await u.hold("LeftArrow", 1.5);
        await u.stop();
        await u.wait(1);
      },
    },
    "4-s1": {
      makes: made("4-s1"),
      steps: async (u) => {
        await u.say(
          "Bolt needs a name tag, so other scripts know it. Set its tag to Player.",
          "يحتاج Bolt إلى بطاقة تعريف لتعرفه النصوص الأخرى. اضبط Tag على Player.",
          1,
        );
        await u.select("Bolt");
        await u.choose(u.tag(), "Player", "Tag: Player");
        await u.say(
          "Pull Battery into the scene, with a Circle Collider 2D. Is Trigger means: Bolt can go through it, but it is noticed.",
          "اسحب Battery إلى المشهد مع Circle Collider 2D. وIs Trigger تعني: يمر Bolt خلالها لكن يُلاحظ ذلك.",
          2,
        );
        await openFolder(u, "Sprites");
        await place(u, "Sprites", "Battery.png", -1, -0.2, "Battery");
        await u.menu("Component", "Physics 2D", "Circle Collider 2D");
        await u.check("Is Trigger");
        await u.say(
          "Make a script with the name Battery.",
          "أنشئ نصًا برمجيًا باسم Battery.",
          3,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "Battery");
        await u.code(async (v, t) => {
          await u.say(
            "OnTriggerEnter2D runs when something comes in. If it is the player, the battery disappears.",
            "تعمل OnTriggerEnter2D عندما يدخل شيء. إن كان اللاعب تختفي البطارية.",
            4,
          );
          await t.open("Battery.cs");
          await t.whole("Battery.cs", scripts["4-s1"]["Battery.cs"]);
          await t.show(
            "Battery.cs",
            "if (!other",
            "Destroy",
            "Only the player",
          );
        });
        await u.say(
          "Pull the script onto the battery. Then make a prefab of it, and put two more into the scene.",
          "اسحب النص إلى البطارية. ثم اصنع منها Prefab وضع اثنتين أخريين في المشهد.",
          5,
        );
        await u.drag(
          "Assets/Scripts/Battery.cs",
          await u.asset("Battery"),
          "Hierarchy",
          await u.row("Battery"),
          "Battery.cs",
        );
        await openFolder(u, "Prefabs");
        await u.drag(
          "Battery",
          await u.row("Battery"),
          "Project",
          u.files(),
          "Battery as a prefab",
        );
        await place(u, "Prefabs", "Battery.prefab", 3.5, 1.5, "Second one");
        await place(u, "Prefabs", "Battery.prefab", 8, 0.3, "Third one");
        await u.say("Save, and collect one.", "احفظ واجمع واحدة.", 6);
        await u.save();
        await u.play();
        await standing(u);
        await u.travel("Bolt", -1, { jump: true });
        await u.wait(0.8);
        u.sure((await u.value("Battery")) !== "True", "The battery is gone");
        await u.say(
          "It is gone. The next lesson counts them.",
          "اختفت. الدرس التالي يعدّها.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "4-s2": {
      makes: made("4-s2"),
      steps: async (u) => {
        await u.say(
          "How many batteries are there? A text shows it: GameObject, UI, Text.",
          "كم بطارية هناك؟ نص يعرض ذلك: GameObject ثم UI ثم Text.",
          1,
        );
        await u.cut(async () => {
          await u.ask("import", u.letters());
          await u.compiled();
        });
        await u.create("Batteries", "GameObject", "UI", "Text - TextMeshPro");
        await u.say(
          "Its place is 0, 150: in the middle, near the top.",
          "مكانه 0 و150: في الوسط قرب الأعلى.",
          2,
        );
        await u.placeOnScreen(0, 150);
        await u.say(
          "On the canvas, choose Scale With Screen Size. So it looks the same on every screen.",
          "في Canvas اختر Scale With Screen Size ليبدو كما هو على كل شاشة.",
          3,
        );
        await u.select("Canvas");
        await u.choose("UI Scale Mode", "Scale With Screen Size");
        await u.say(
          "Make a script with the name BatteryCounter.",
          "أنشئ نصًا برمجيًا باسم BatteryCounter.",
          4,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "BatteryCounter");
        await u.code(async (v, t) => {
          await u.say(
            "At the start it counts all batteries itself. So the number is right in every level.",
            "في البداية يعدّ كل البطاريات بنفسه. فيكون الرقم صحيحًا في كل مستوى.",
            5,
          );
          await t.open("BatteryCounter.cs");
          await t.whole(
            "BatteryCounter.cs",
            scripts["4-s2"]["BatteryCounter.cs"],
          );
          await t.show(
            "BatteryCounter.cs",
            "Instance = this",
            "Show();",
            "It counts",
          );
          await u.say(
            "In Battery, tell the counter before the battery disappears.",
            "في Battery أخبر العدّاد قبل أن تختفي البطارية.",
            6,
          );
          await t.open("Battery.cs");
          await t.change(
            "Battery.cs",
            scripts["4-s2"]["Battery.cs"],
            undefined,
            "One more",
          );
        });
        await u.say(
          "Pull BatteryCounter onto the text. Save and play.",
          "اسحب BatteryCounter إلى النص. احفظ وشغّل.",
          7,
        );
        await u.drag(
          "Assets/Scripts/BatteryCounter.cs",
          await u.asset("BatteryCounter"),
          "Hierarchy",
          await u.row("Batteries"),
          "BatteryCounter",
        );
        await u.save();
        await u.play();
        await standing(u);
        await u.travel("Bolt", -1, { jump: true });
        await u.wait(0.9);
        await u.travel("Bolt", 3.5, { jump: true });
        await u.wait(0.8);
        const text = await u.value("Batteries", "TMP_Text.text");
        u.sure(text === "2 / 3", "The text says " + text);
        await u.say(
          "Two of three. A short number like this gives every player a goal.",
          "اثنتان من ثلاث. رقم قصير كهذا يعطي كل لاعب هدفًا.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "5-s1": {
      makes: made("5-s1"),
      steps: async (u) => {
        await u.say(
          "BoltSheet holds many small pictures. Here it is already cut into twelve. Four of them are for standing.",
          "يحتوي BoltSheet على صور صغيرة كثيرة. وهو هنا مقطع مسبقًا إلى اثنتي عشرة. أربع منها للوقوف.",
          1,
        );
        await openFolder(u, "Sprites");
        await u.open("BoltSheet", "Idle_0");
        await u.show(await u.asset("Idle_0"), "The pictures");
        await u.say(
          "Make a script with the name BoltLook.",
          "أنشئ نصًا برمجيًا باسم BoltLook.",
          2,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "BoltLook");
        await u.code(async (v, t) => {
          await u.say(
            "It has two lists of pictures: for standing, and for running.",
            "فيه قائمتان من الصور: للوقوف وللجري.",
            3,
          );
          await t.open("BoltLook.cs");
          await t.whole("BoltLook.cs", scripts["5-s1"]["BoltLook.cs"]);
          await t.show(
            "BoltLook.cs",
            "Sprite[] idle",
            "Sprite[] run",
            "Two lists",
          );
          await u.say(
            "Like a flip book: time says which picture is shown. After the last one, the first one comes again.",
            "مثل دفتر الرسوم المتحركة: الوقت يحدد الصورة المعروضة. وبعد الأخيرة تأتي الأولى من جديد.",
            4,
          );
          await t.show(
            "BoltLook.cs",
            "bool runs",
            "book.Length",
            "The flip book",
          );
        });
        await u.say(
          "Pull the script onto Bolt.",
          "اسحب النص البرمجي إلى Bolt.",
          5,
        );
        await u.drag(
          "Assets/Scripts/BoltLook.cs",
          await u.asset("BoltLook"),
          "Hierarchy",
          await u.row("Bolt"),
          "BoltLook",
        );
        await u.select("Bolt");
        await u.say(
          "Mark the four Idle pictures, and pull them onto the name Idle. Then the six Run pictures onto Run.",
          "حدد صور Idle الأربع واسحبها إلى الاسم Idle. ثم صور Run الست إلى Run.",
          6,
        );
        await openFolder(u, "Sprites");
        for (const [name, count] of [
          ["Idle", 4],
          ["Run", 6],
        ]) {
          await u.drag(
            "Assets/Sprites/BoltSheet.png#" + name,
            await u.asset(name + "_0"),
            "Inspector",
            await u.find("Inspector", name),
            `${count} pictures: ${name}`,
          );
        }
        await u.say("Save and play.", "احفظ وشغّل.", 7);
        await u.save();
        await u.play();
        await standing(u);
        await u.wait(1);
        await u.hold("RightArrow", 1.3);
        await u.wait(0.8);
        await u.say(
          "Bolt breathes while it stands, and runs with both legs.",
          "Bolt يتنفس وهو واقف، ويجري بساقيه.",
        );
        await u.hold("LeftArrow", 1);
        await u.stop();
        await u.wait(1);
      },
    },
    "5-s2": {
      makes: made("5-s2"),
      steps: async (u) => {
        const text = scripts["5-s2"]["BoltLook.cs"];
        await u.code(async (v, t) => {
          await u.say(
            "Bolt runs backwards when it goes left. And in the air, it needs other pictures. Add a third list.",
            "يجري Bolt إلى الخلف عندما يذهب يسارًا. وفي الهواء يحتاج إلى صور أخرى. أضف قائمة ثالثة.",
            1,
          );
          await t.open("BoltLook.cs");
          await t.change("BoltLook.cs", text, ["Sprite[] air"], "Air");
          await u.say(
            "In the air, the speed decides: up is the first picture, and down is the second one.",
            "في الهواء تقرر السرعة: الصورة الأولى للصعود والثانية للهبوط.",
            2,
          );
          await t.change("BoltLook.cs", text, undefined, "In the air");
          await u.say(
            "flipX mirrors the picture. It only changes while Bolt runs, so it keeps looking to the last side.",
            "تعكس flipX الصورة. ولا تتغير إلا أثناء الجري، فيبقى Bolt ناظرًا إلى آخر جهة.",
            3,
          );
          await t.show("BoltLook.cs", "if (runs)", "flipX", "The other side");
        });
        await u.say(
          "Pull both Jump pictures onto the new list.",
          "اسحب صورتي Jump إلى القائمة الجديدة.",
          4,
        );
        await u.select("Bolt");
        await openFolder(u, "Sprites");
        await u.open("BoltSheet", "Idle_0");
        await u.drag(
          "Assets/Sprites/BoltSheet.png#Jump",
          await u.asset("Jump_0"),
          "Inspector",
          await u.find("Inspector", "Air"),
          "2 pictures: Air",
        );
        await u.say("Save, run, and jump.", "احفظ واجرِ واقفز.", 5);
        await u.save();
        await u.play();
        await standing(u);
        await u.hold("RightArrow", 0.8);
        await u.hold("LeftArrow", 0.8);
        u.sure(
          (await u.value("Bolt", "SpriteRenderer.flipX")) === "True",
          "left",
        );
        await u.wait(0.4);
        await u.travel("Bolt", -1, { jump: true });
        await u.wait(0.8);
        await u.say(
          "Now it feels alive. Small things like these make a game good.",
          "الآن يبدو حيًا. أشياء صغيرة كهذه تجعل اللعبة جيدة.",
        );
        await u.hold("LeftArrow", 0.6);
        await u.stop();
        await u.wait(1);
      },
    },
    "6-s1": {
      makes: made("6-s1"),
      steps: async (u) => {
        await u.say(
          "A game needs a danger. Pull Roller into the scene, and set its place to 14, minus 2.4.",
          "تحتاج اللعبة إلى خطر. اسحب Roller إلى المشهد واضبط مكانه على 14 وناقص 2.4.",
          1,
        );
        await openFolder(u, "Sprites");
        await place(u, "Sprites", "Roller.png", 14, -2.4, "Roller");
        await u.menu("Component", "Physics 2D", "Circle Collider 2D");
        await u.say(
          "Make a script with the name Roller.",
          "أنشئ نصًا برمجيًا باسم Roller.",
          2,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "Roller");
        await u.code(async (v, t) => {
          await u.say(
            "PingPong counts up and down again and again. So the roller goes there and back, around its start.",
            "تعدّ PingPong صعودًا ونزولًا مرة بعد مرة. فيذهب Roller ويعود حول نقطة بدايته.",
            3,
          );
          await t.open("Roller.cs");
          await t.whole("Roller.cs", scripts["6-s1"]["Roller.cs"]);
          await t.show(
            "Roller.cs",
            "float side",
            "Vector3.right",
            "There and back",
          );
          await u.say(
            "And it turns as far as it rolls.",
            "ويدور بقدر ما يتدحرج.",
            4,
          );
          await t.show("Roller.cs", "Rotate", "Rotate", "It rolls");
        });
        await u.say(
          "Pull the script onto the roller. Way is how far it goes, and Speed how fast.",
          "اسحب النص إلى Roller. وWay هي المسافة، وSpeed هي السرعة.",
          5,
        );
        await u.drag(
          "Assets/Scripts/Roller.cs",
          await u.asset("Roller"),
          "Hierarchy",
          await u.row("Roller"),
          "Roller.cs",
        );
        await u.select("Roller");
        await u.set("Way", 3);
        await u.say("Save and play.", "احفظ وشغّل.", 6);
        await u.save();
        await u.play();
        await standing(u);
        await u.hold("RightArrow", 2.6);
        await u.wait(2.5);
        await u.say(
          "It rolls, and pushes Bolt away. It does not hurt yet.",
          "يتدحرج ويدفع Bolt بعيدًا. لكنه لا يؤذي بعد.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "6-s2": {
      makes: made("6-s2"),
      steps: async (u) => {
        await u.say(
          "What happens when Bolt gets hurt? Make a script with the name BoltLife.",
          "ماذا يحدث عندما يتأذى Bolt؟ أنشئ نصًا برمجيًا باسم BoltLife.",
          1,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "BoltLife");
        await u.code(async (v, t) => {
          await u.say(
            "Hurt brings it back to the start. For one and a half seconds, nothing can hurt it again.",
            "تعيده Hurt إلى البداية. ولمدة ثانية ونصف لا يمكن لشيء أن يؤذيه.",
            2,
          );
          await t.open("BoltLife.cs");
          await t.whole("BoltLife.cs", scripts["6-s2"]["BoltLife.cs"]);
          await t.show(
            "BoltLife.cs",
            "public void Hurt",
            "Vector2.zero",
            "Hurt",
          );
          await u.say(
            "During this time it blinks, so the player understands it.",
            "وخلال هذا الوقت يومض ليفهم اللاعب ذلك.",
            3,
          );
          await t.show(
            "BoltLife.cs",
            "look.enabled",
            "look.enabled",
            "It blinks",
          );
          await u.say(
            "In Roller, whoever stays in it and is the player gets hurt.",
            "في Roller يتأذى من يبقى داخله إن كان اللاعب.",
            4,
          );
          await t.open("Roller.cs");
          await t.change(
            "Roller.cs",
            scripts["6-s2"]["Roller.cs"],
            undefined,
            "It hurts",
          );
        });
        await u.say(
          "Pull BoltLife onto Bolt, and make the roller a trigger.",
          "اسحب BoltLife إلى Bolt واجعل Roller زنادًا.",
          5,
        );
        await u.drag(
          "Assets/Scripts/BoltLife.cs",
          await u.asset("BoltLife"),
          "Hierarchy",
          await u.row("Bolt"),
          "BoltLife",
        );
        await u.select("Roller");
        await u.check("Is Trigger");
        await u.say("Save, and run into it.", "احفظ واصطدم به.", 6);
        await u.save();
        await u.play();
        await standing(u);
        const [start] = await u.spot("Bolt");
        await u.travel("Bolt", 12, { seconds: 5 });
        await u.until(
          "the roller",
          async () => (await u.spot("Bolt"))[0] < start + 1,
          8,
        );
        await u.wait(1.5);
        await u.say(
          "Back at the start. The batteries stay collected, so nobody has to begin again.",
          "عاد إلى البداية. وتبقى البطاريات مجموعة، فلا يبدأ أحد من جديد.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "7-s1": {
      steps: async (u) => {
        await u.say(
          "It is night, but everything is bright. Select Global Light 2D, and set Intensity to 0.35.",
          "إنه الليل، لكن كل شيء مضيء. اختر Global Light 2D واضبط Intensity على 0.35.",
          1,
        );
        await u.select("Global Light 2D");
        await u.set("Intensity", 0.35);
        await u.wait(0.6);
        await u.say(
          "Now Bolt gets a lamp: GameObject, Light, Spot Light 2D.",
          "الآن يحصل Bolt على مصباح: GameObject ثم Light ثم Spot Light 2D.",
          2,
        );
        await u.create("Lamp", "GameObject", "Light", "Spot Light 2D");
        await u.say(
          "Pull it onto Bolt, so it comes along. Its place is 0, 0: the middle of Bolt.",
          "اسحبه إلى Bolt ليرافقه. مكانه 0 و0: وسط Bolt.",
          3,
        );
        await u.drag(
          "Lamp",
          await u.row("Lamp"),
          "Hierarchy",
          await u.row("Bolt"),
          "Lamp",
        );
        await u.look("Inspector", "Position");
        await u.set("Position", 0, { axis: "X" });
        await u.set("Position", 0, { axis: "Y" });
        await u.say(
          "It is small. Set Outer to 5, and Intensity to 1.5.",
          "إنه صغير. اضبط Outer على 5 وIntensity على 1.5.",
          4,
        );
        await u.reach(5);
        await u.set("Intensity", 1.5);
        await u.shot("lamp");
        await u.say(
          "Save, and walk through the night.",
          "احفظ وامشِ في الليل.",
          5,
        );
        await u.save();
        await u.play();
        await standing(u);
        await u.travel("Bolt", -1, { jump: true });
        await u.wait(0.8);
        await u.travel("Bolt", 3.5, { jump: true });
        await u.wait(0.6);
        await u.say(
          "The light goes along. The dark makes players curious about what comes next.",
          "الضوء يرافقه. والظلام يجعل اللاعبين فضوليين لما سيأتي.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "7-s2": {
      makes: made("7-s2"),
      steps: async (u) => {
        await u.say(
          "A battery should disappear with sparks. GameObject, Effects, Particle System.",
          "ينبغي أن تختفي البطارية مع شرارات. GameObject ثم Effects ثم Particle System.",
          1,
        );
        await u.create("Sparks", "GameObject", "Effects", "Particle System");
        await u.say(
          "It works only for a moment: Duration 0.1, and without Looping.",
          "تعمل للحظة فقط: Duration بقيمة 0.1 ومن دون Looping.",
          2,
        );
        u.lowest = 800;
        await u.set("Duration", 0.1);
        await u.check("Looping");
        await u.say(
          "The sparks are small and fast, and fall down: Lifetime 0.6, Size 0.2, Gravity 1.",
          "الشرارات صغيرة وسريعة وتسقط: Lifetime بقيمة 0.6 وSize بقيمة 0.2 وGravity بقيمة 1.",
          3,
        );
        await u.set("Start Lifetime", 0.6);
        await u.set("Start Size", 0.2);
        await u.set("Gravity Modifier", 1);
        await u.say(
          "Stop Action, Destroy: it cleans up after itself.",
          "Stop Action ثم Destroy: تنظف نفسها بنفسها.",
          4,
        );
        await u.choose("Stop Action", "Destroy");
        u.lowest = 1040;
        await u.say(
          "Make a prefab of it, and delete the one in the scene.",
          "اصنع منها Prefab واحذف التي في المشهد.",
          5,
        );
        await openFolder(u, "Prefabs");
        await u.drag(
          "Sparks",
          await u.row("Sparks"),
          "Project",
          u.files(),
          "Sparks as a prefab",
        );
        await u.select("Sparks", undefined);
        await u.menu("Edit", "Delete");
        await u.code(async (v, t) => {
          await u.say(
            "In Battery, make the sparks at the place of the battery. Emit throws 14 at once.",
            "في Battery اصنع الشرارات في مكان البطارية. وEmit تطلق 14 دفعة واحدة.",
            6,
          );
          await t.open("Battery.cs");
          await t.change(
            "Battery.cs",
            scripts["7-s2"]["Battery.cs"],
            undefined,
            "Sparks",
          );
        });
        await u.say(
          "Select the prefab Battery, and pull Sparks into its new field.",
          "اختر الـ Prefab باسم Battery واسحب Sparks إلى حقله الجديد.",
          7,
        );
        await u.click(await u.asset("Battery"), "The prefab", 0.2);
        await u.look("Inspector", "Battery (Prefab Asset)");
        u.lowest = 800;
        await u.drag(
          "Assets/Prefabs/Sparks.prefab",
          await u.asset("Sparks"),
          "Inspector",
          await u.field("Sparks"),
          "Sparks",
        );
        u.lowest = 1040;
        await u.say("Save, and collect one.", "احفظ واجمع واحدة.", 8);
        await u.save();
        await u.play();
        await standing(u);
        await u.travel("Bolt", -1, { jump: true });
        await u.wait(1);
        await u.travel("Bolt", 3.5, { jump: true });
        await u.wait(1);
        await u.say(
          "A small reward for the eyes, each time.",
          "مكافأة صغيرة للعين في كل مرة.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "8-s1": {
      makes: made("8-s1"),
      steps: async (u) => {
        await u.say(
          "The way out: pull Door into the scene, and set its place to 26, minus 2.",
          "المخرج: اسحب Door إلى المشهد واضبط مكانه على 26 وناقص 2.",
          1,
        );
        await openFolder(u, "Sprites");
        await place(u, "Sprites", "Door.png", 26, -2, "Door");
        await u.menu("Component", "Physics 2D", "Box Collider 2D");
        await u.check("Is Trigger");
        await u.say(
          "Add another text on the canvas, for the winner. Then switch it off.",
          "أضف نصًا آخر في Canvas للفائز. ثم أطفئه.",
          2,
        );
        await u.select("Canvas");
        await u.create("Message", "GameObject", "UI", "Text - TextMeshPro");
        await u.placeOnScreen(0, 40);
        await u.wide(400);
        await u.write(
          u.words(),
          "New Text",
          "You win! Press Enter",
          "The text",
        );
        await u.click(u.active(), "Off");
        await u.wait(0.4);
        await u.say(
          "Make a script with the name Door.",
          "أنشئ نصًا برمجيًا باسم Door.",
          3,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "Door");
        await u.code(async (v, t) => {
          await u.say(
            "The door only opens for the player, and only when all batteries are collected.",
            "لا يفتح الباب إلا للاعب، وفقط عندما تُجمع كل البطاريات.",
            4,
          );
          await t.open("Door.cs");
          await t.whole("Door.cs", scripts["8-s1"]["Door.cs"]);
          await t.show("Door.cs", "if (!other", "Complete", "Two questions");
          await u.say(
            "Then time stands still, and the message appears. Enter loads the scene again, and everything begins anew.",
            "عندها يتوقف الوقت وتظهر الرسالة. وEnter يحمّل المشهد من جديد فيبدأ كل شيء من البداية.",
            5,
          );
          await t.show("Door.cs", "void Update", "LoadScene", "Once more");
        });
        await u.say(
          "Pull the script onto the door, and Message into its field.",
          "اسحب النص إلى الباب وMessage إلى حقله.",
          6,
        );
        await u.drag(
          "Assets/Scripts/Door.cs",
          await u.asset("Door"),
          "Hierarchy",
          await u.row("Door"),
          "Door.cs",
        );
        await u.select("Door", undefined);
        await u.drag(
          "Message",
          await u.row("Message"),
          "Inspector",
          await u.field("Message"),
          "Message",
        );
        await u.say("Save, and win.", "احفظ وفُز.", 7);
        await u.save();
        await u.play();
        await standing(u);
        await u.travel("Bolt", -1, { jump: true });
        await u.wait(0.9);
        await u.travel("Bolt", 3.5, { jump: true });
        await u.wait(0.9);
        await u.travel("Bolt", 8, { jump: true });
        await u.wait(0.9);
        // Over the roller, while it is on its left side
        await u.until(
          "the right moment",
          async () => (await u.spot("Roller"))[0] < 11.3,
        );
        await u.travel("Bolt", 25.6, { jump: true, seconds: 8 });
        await u.until(
          "the message",
          async () => (await u.value("Message")) === "True",
          4,
        );
        await u.wait(0.8);
        await u.say(
          "All three, past the roller, and through the door. This is a complete game.",
          "كل الثلاث، وتجاوز Roller، وعبور الباب. هذه لعبة كاملة.",
        );
        await u.hold("Enter", 0.2);
        await u.wait(1.5);
        await u.stop();
        await u.wait(1);
      },
    },
    "8-s2": {
      makes: made("8-s2"),
      steps: async (u) => {
        await u.say(
          "Friends should play it without Unity. Make a script with the name BuildBolt.",
          "ينبغي أن يلعبها الأصدقاء من دون Unity. أنشئ نصًا برمجيًا باسم BuildBolt.",
          1,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "BuildBolt");
        await u.code(async (v, t) => {
          await u.say(
            "MenuItem adds an entry to the menu of Unity. BuildPlayer makes a Windows game of all scenes.",
            "تضيف MenuItem مدخلًا إلى قائمة Unity. وتصنع BuildPlayer لعبة Windows من كل المشاهد.",
            2,
          );
          await t.open("BuildBolt.cs");
          await t.whole("BuildBolt.cs", scripts["8-s2"]["BuildBolt.cs"]);
          await t.show(
            "BuildBolt.cs",
            "[MenuItem",
            "BuildOptions.None",
            "One click",
          );
        });
        await u.say(
          "Now there is a new menu. Choose Build for Windows. This takes a minute or two.",
          "الآن توجد قائمة جديدة. اختر Build for Windows. يستغرق هذا دقيقة أو دقيقتين.",
          3,
        );
        await u.built("Bolt", "Build for Windows");
        await u.say(
          "In the folder of the project, open Builds, and start Bolt.",
          "في مجلد المشروع افتح Builds وشغّل Bolt.",
          4,
        );
        await u.wait(2);
        await u.program(u.exe("Builds/Bolt.exe"), 7);
        await u.say(
          "It is your own program now. Send the whole folder Builds, not only the file.",
          "أصبح الآن برنامجك الخاص. أرسل المجلد Builds كاملًا لا الملف وحده.",
        );
        await u.wait(3);
      },
    },
  },
};
