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
  await u.menu("Assets", "Create", "MonoBehaviour Script");
  await u.rename(name);
  await u.compiled();
}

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
        await u.menu("Assets", "Create", "Folder");
        await u.rename("Scripts");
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
  },
};
