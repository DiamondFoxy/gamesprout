// The videos of the course Unity 3D Third-Person Game. All tasks are in this file, and each
// one begins with the project that the task before it has made.
import { scripts } from "../../../learning-content/islands.mjs";
import {
  folder,
  made,
  newScript,
  numbers,
  onto,
  openFolder,
} from "../common.mjs";

const { sin, cos, PI } = Math;
/** The Scene window looks at the first island. */
const overview = (u) => u.eye(0, 0, 1, 32, -28, 8);
const standing = (u) => u.wait(0.6);
/** Jumps, and goes on in the air. `keys` are the first ones. */
async function jumpTo(u, x, z, ...keys) {
  await u.hold(["Space", ...keys], 0.1);
  await u.go("Bolt", x, z);
  await u.wait(0.5);
}
/** Runs over the edge of the block, and presses Space a little too late. */
async function overTheEdge(u) {
  await u.go("Bolt", 3, 0.4);
  await jumpTo(u, 3, 3, "W");
  await u.wait(0.4);
  await u.ask("hold", "A");
  await u.until("the edge", async () => (await u.spot("Bolt"))[0] < 1.75, 4);
  await u.hold(["A", "Space"], 0.15);
  await u.hold("A", 0.3);
}
const height = async (u) => (await u.spot("Bolt"))[1];
/** Rides over the gap to the second island. */
async function ride(u) {
  await u.go("Bolt", 0, 5);
  await u.until(
    "the platform",
    async () => (await u.spot("Platform"))[2] < 8.3,
  );
  await u.go("Bolt", 0, 8);
  await u.until(
    "the other side",
    async () => (await u.spot("Platform"))[2] > 16.7,
  );
  await u.go("Bolt", 0, 20.5);
}

export default {
  name: "BoltIslands",
  scene: "Assets/Scenes/SampleScene.unity",
  tasks: {
    "1-s1": {
      steps: async (u) => {
        await overview(u);
        await u.say(
          "A new 3D project. X goes to the right, Y goes up, and Z goes away from you.",
          "مشروع ثلاثي الأبعاد جديد. X إلى اليمين وY إلى الأعلى وZ بعيدًا عنك.",
          1,
        );
        await u.wait(1);
        await u.say(
          "Make a cube, and call it Island: GameObject, 3D Object, Cube.",
          "أنشئ مكعبًا وسمّه Island: من GameObject ثم 3D Object ثم Cube.",
          2,
        );
        await u.create("Island", "GameObject", "3D Object", "Cube");
        await u.say(
          "Scale 12, 1, 12 makes it wide and flat. At minus 0.5, its top lies exactly at 0.",
          "Scale بقيمة 12 و1 و12 يجعله عريضًا ومسطحًا. وعند ناقص 0.5 يكون سطحه عند الصفر تمامًا.",
          3,
        );
        await numbers(u, "Position", 0, -0.5, 0);
        await numbers(u, "Scale", 12, undefined, 12);
        await u.say(
          "In the folder Materials, pull Grass onto it.",
          "في المجلد Materials اسحب Grass إليه.",
          4,
        );
        await openFolder(u, "Materials");
        await onto(u, "Materials/Grass.mat", "Island", "Grass");
        await u.say(
          "One more cube with the name Block. It is 2 high, so it stands at 1. It gets Stone.",
          "مكعب آخر باسم Block. ارتفاعه 2 فيقف عند 1. ويحصل على Stone.",
          5,
        );
        await u.create("Block", "GameObject", "3D Object", "Cube");
        await numbers(u, "Position", 3, 1, 3);
        await numbers(u, "Scale", 2, 2, 2);
        await onto(u, "Materials/Stone.mat", "Block", "Stone");
        await u.say(
          "And a tree from the folder Models. Save.",
          "وشجرة من المجلد Models. احفظ.",
          6,
        );
        await openFolder(u, "Models");
        await u.drag(
          "Assets/Models/Tree.prefab",
          await u.asset("Tree"),
          "Scene",
          [900, 420],
          "Tree",
        );
        await numbers(u, "Position", -4, 0, 3);
        await u.save();
        await u.wait(1.5);
      },
    },
    "1-s2": {
      steps: async (u) => {
        await overview(u);
        await u.say(
          "Bolt needs a place for its scripts. Make an empty object with the name Bolt, at 0, 0, 0.",
          "يحتاج Bolt إلى مكان لنصوصه البرمجية. أنشئ كائنًا فارغًا باسم Bolt عند 0 و0 و0.",
          1,
        );
        await u.create("Bolt", "GameObject", "Create Empty");
        await numbers(u, "Position", 0, 0, 0);
        await u.say(
          "Pull BoltModel onto it. The model is a child now, and goes wherever Bolt goes.",
          "اسحب BoltModel إليه. أصبح النموذج ابنًا له، ويذهب أينما ذهب Bolt.",
          2,
        );
        await openFolder(u, "Models");
        await onto(u, "Models/BoltModel.prefab", "Bolt", "BoltModel");
        await u.look("Inspector", "Position");
        await numbers(u, "Position", 0, 0, 0);
        await u.say(
          "The camera is what the player sees with. Put it behind Bolt: 0, 4, minus 8, and turn it down by 20 degrees.",
          "بالكاميرا يرى اللاعب. ضعها خلف Bolt: 0 و4 وناقص 8، وأدرها 20 درجة إلى الأسفل.",
          3,
        );
        await u.select("Main Camera");
        await numbers(u, "Position", 0, 4, -8);
        await u.set("Rotation", 20, { axis: "X" });
        await u.say(
          "The light is the sun. Turn it with Y, and watch the shadows.",
          "الضوء هو الشمس. أدره حول Y وراقب الظلال.",
          4,
        );
        await u.select("Directional Light");
        await u.set("Rotation", 60, { axis: "Y" });
        await u.wait(0.8);
        await u.set("Rotation", -40, { axis: "Y" });
        await u.wait(0.6);
        await u.say("Save, and press Play.", "احفظ واضغط Play.", 5);
        await u.save();
        await u.play();
        await u.wait(1);
        await u.say(
          "Bolt stands on its island. From the back, because we will walk behind it.",
          "يقف Bolt على جزيرته. نراه من الخلف لأننا سنمشي وراءه.",
        );
        await u.wait(1);
        await u.stop();
        await u.wait(1);
      },
    },
    "2-s1": {
      makes: made(scripts["2-s1"]),
      steps: async (u) => {
        await overview(u);
        await u.say(
          "Select Bolt, and add a Character Controller. It walks, stops at walls and climbs small steps.",
          "اختر Bolt وأضف Character Controller. يمشي ويتوقف عند الجدران ويصعد الدرجات الصغيرة.",
          1,
        );
        await u.select("Bolt");
        await u.menu("Component", "Physics", "Character Controller");
        await u.say(
          "Fit it to the robot: Center Y 0.75, Radius 0.4, and Height 1.5.",
          "اجعله على مقاس الروبوت: Center Y بقيمة 0.75 وRadius بقيمة 0.4 وHeight بقيمة 1.5.",
          2,
        );
        await u.set("Center", 0.75, { axis: "Y" });
        await u.set("Radius", 0.4);
        await u.set("Height", 1.5);
        await u.say(
          "Make a folder with the name Scripts, and in it a script with the name BoltWalk.",
          "أنشئ مجلدًا باسم Scripts وفيه نصًا برمجيًا باسم BoltWalk.",
          3,
        );
        await folder(u, "Scripts");
        await openFolder(u, "Scripts");
        await newScript(u, "BoltWalk");
        await u.code(async (v, t) => {
          await u.say(
            "The keys give two numbers. On the floor, the second one goes to Z, and not up.",
            "المفاتيح تعطي رقمين. وعلى الأرض يذهب الثاني إلى Z وليس إلى الأعلى.",
            4,
          );
          await t.open("BoltWalk.cs");
          await t.whole("BoltWalk.cs", scripts["2-s1"]["BoltWalk.cs"]);
          await t.show("BoltWalk.cs", "Vector2 keys", "Vector3 way", "The way");
          await u.say(
            "A controller does not fall by itself. So we add gravity in each picture, and stop when it stands.",
            "لا يسقط الـ Controller من تلقاء نفسه. لذلك نضيف الجاذبية في كل صورة ونتوقف عندما يقف.",
            5,
          );
          await t.show("BoltWalk.cs", "fall +=", "body.Move", "Gravity");
        });
        await u.say(
          "Pull the script onto Bolt. Save, and walk with W, A, S and D.",
          "اسحب النص إلى Bolt. احفظ وامشِ بالمفاتيح W وA وS وD.",
          6,
        );
        await onto(u, "Scripts/BoltWalk.cs", "Bolt", "BoltWalk");
        await u.save();
        await u.play();
        await standing(u);
        await u.go("Bolt", 2.5, -2);
        await u.go("Bolt", -3, -1);
        await u.go("Bolt", -1, 4);
        const [x, , z] = await u.spot("Bolt");
        u.sure(Math.hypot(x + 1, z - 4) < 1, `Bolt walks: ${x} ${z}`);
        await u.say(
          "It walks, but it never turns around. This comes next.",
          "يمشي لكنه لا يستدير أبدًا. هذا هو التالي.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "2-s2": {
      makes: made(scripts["2-s2"]),
      steps: async (u) => {
        await overview(u);
        const text = scripts["2-s2"]["BoltWalk.cs"];
        await u.code(async (v, t) => {
          await u.say(
            "In BoltWalk, add a number for turning: 720 degrees in a second. That is two whole turns.",
            "في BoltWalk أضف رقمًا للدوران: 720 درجة في الثانية. أي دورتان كاملتان.",
            1,
          );
          await t.open("BoltWalk.cs");
          await t.change("BoltWalk.cs", text, ["float turn"], "Turning");
          await u.say(
            "LookRotation makes a direction to look at from the way. RotateTowards turns there step by step.",
            "تصنع LookRotation من الطريق اتجاهًا للنظر. وتدور RotateTowards إليه خطوة بعد خطوة.",
            2,
          );
          await t.change("BoltWalk.cs", text, undefined, "Look ahead");
          await u.say(
            "Only when there is a way. Otherwise Bolt would always look forward when it stops.",
            "فقط عندما يوجد طريق. وإلا لنظر Bolt دائمًا إلى الأمام عندما يقف.",
            3,
          );
          await t.show("BoltWalk.cs", "if (way", "if (way", "Only on the way");
        });
        await u.say("Play, and walk a circle.", "شغّل وامشِ في دائرة.", 4);
        await u.play();
        await standing(u);
        for (let i = 0; i <= 6; i++) {
          const angle = (i / 6) * 2 * PI;
          await u.go("Bolt", 3 * sin(angle), -1 - 2.5 * cos(angle));
        }
        await u.say(
          "Now it looks where it goes. Set Turn to 200, and it feels heavy, like a truck.",
          "الآن ينظر إلى حيث يذهب. اضبط Turn على 200 فيبدو ثقيلًا كشاحنة.",
          5,
        );
        await u.go("Bolt", -3, -3);
        await u.stop();
        await u.wait(1);
      },
    },
    "3-s1": {
      makes: made(scripts["3-s1"]),
      steps: async (u) => {
        await overview(u);
        await u.say(
          "The camera should follow, and turn around Bolt. Make a script with the name OrbitCamera.",
          "ينبغي أن تتبع الكاميرا Bolt وتدور حوله. أنشئ نصًا برمجيًا باسم OrbitCamera.",
          1,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "OrbitCamera");
        await u.code(async (v, t) => {
          await u.say(
            "While the right button is held, the mouse changes two angles. Clamp keeps the camera from going over the top.",
            "ما دام الزر الأيمن مضغوطًا يغيّر الفأر زاويتين. وClamp تمنع الكاميرا من الانقلاب.",
            2,
          );
          await t.open("OrbitCamera.cs");
          await t.whole("OrbitCamera.cs", scripts["3-s1"]["OrbitCamera.cs"]);
          await t.show(
            "OrbitCamera.cs",
            "if (Mouse",
            "Mathf.Clamp",
            "Two angles",
          );
          await u.say(
            "Then it starts in the middle of Bolt, and goes back by the distance, in the direction of both angles.",
            "ثم تبدأ من وسط Bolt وترجع بمقدار المسافة في اتجاه الزاويتين.",
            3,
          );
          await t.show(
            "OrbitCamera.cs",
            "Quaternion turn",
            "rotation = turn",
            "Behind Bolt",
          );
        });
        await u.say(
          "Pull the script onto the camera, and Bolt into the field Target.",
          "اسحب النص إلى الكاميرا، وBolt إلى الحقل Target.",
          4,
        );
        await onto(u, "Scripts/OrbitCamera.cs", "Main Camera", "OrbitCamera");
        await u.select("Main Camera", undefined);
        await u.drag(
          "Bolt",
          await u.row("Bolt"),
          "Inspector",
          await u.field("Target"),
          "Target",
        );
        await u.say(
          "Save and play. Hold the right mouse button, and look around.",
          "احفظ وشغّل. اضغط زر الفأر الأيمن مطولًا وانظر حولك.",
          5,
        );
        await u.save();
        await u.play();
        await standing(u);
        await u.go("Bolt", 1, -1);
        await u.turn(6, 0, 1.6);
        await u.turn(0, -2.5, 0.9);
        await u.turn(-5, 1.5, 1.6);
        const side = await u.number("Main Camera", "OrbitCamera.side");
        u.sure(Math.abs(side) > 5, "The camera turns: " + side);
        await u.say(
          "But W still goes along Z, and not where you look. And the camera goes through the block.",
          "لكن W ما زال يذهب مع Z وليس حيث تنظر. والكاميرا تعبر المكعب.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "3-s2": {
      makes: made(scripts["3-s2"]),
      steps: async (u) => {
        await overview(u);
        await u.code(async (v, t) => {
          await u.say(
            "In BoltWalk, turn the way by the side angle of the camera. Now forward is where you look.",
            "في BoltWalk أدر الطريق بزاوية الكاميرا الجانبية. الآن الأمام هو حيث تنظر.",
            1,
          );
          await t.open("BoltWalk.cs");
          await t.change(
            "BoltWalk.cs",
            scripts["3-s2"]["BoltWalk.cs"],
            undefined,
            "Forward",
          );
          await u.say(
            "In OrbitCamera, let a ball fly back from Bolt. Where it hits something, the camera stops.",
            "في OrbitCamera دع كرة تطير إلى الخلف من Bolt. وحيث تصطدم بشيء تتوقف الكاميرا.",
            2,
          );
          await t.open("OrbitCamera.cs");
          await t.change(
            "OrbitCamera.cs",
            scripts["3-s2"]["OrbitCamera.cs"],
            undefined,
            "No walls",
          );
        });
        await u.say(
          "Bolt needs to know the camera. Pull Main Camera into the field View.",
          "يحتاج Bolt إلى معرفة الكاميرا. اسحب Main Camera إلى الحقل View.",
          3,
        );
        await u.select("Bolt");
        await u.drag(
          "Main Camera",
          await u.row("Main Camera"),
          "Inspector",
          await u.field("View"),
          "View",
        );
        await u.say(
          "Save and play. Turn the camera, and press W.",
          "احفظ وشغّل. أدر الكاميرا واضغط W.",
          4,
        );
        await u.save();
        await u.play();
        await standing(u);
        await u.turn(6, 0, 1.2);
        const [x] = await u.spot("Bolt");
        await u.hold("W", 0.7);
        const [x2] = await u.spot("Bolt");
        u.sure(
          Math.abs(x2 - x) > 0.5,
          `Bolt goes where the camera looks: ${x} ${x2}`,
        );
        await u.say(
          "Now walk behind the block, and look at Bolt.",
          "الآن امشِ خلف المكعب وانظر إلى Bolt.",
          5,
        );
        await u.turn(-6, 0, 1.2);
        await u.go("Bolt", 0.8, 5);
        await u.go("Bolt", 3, 5);
        await u.wait(0.6);
        await u.turn(-3, 0, 1);
        await u.say(
          "The camera comes closer, instead of hiding behind the stone.",
          "تقترب الكاميرا بدل أن تختبئ خلف الحجر.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "4-s1": {
      makes: made(scripts["4-s1"]),
      steps: async (u) => {
        await overview(u);
        const text = scripts["4-s1"]["BoltWalk.cs"];
        await u.code(async (v, t) => {
          await u.say(
            "Jumping is only one new speed. Add the number jump, and find the action Jump.",
            "القفز مجرد سرعة جديدة. أضف الرقم jump وابحث عن الإجراء Jump.",
            1,
          );
          await t.open("BoltWalk.cs");
          await t.change(
            "BoltWalk.cs",
            text,
            ["float jump", "InputAction move", '"Jump"'],
            "Jump",
          );
          await u.say(
            "When the key is pressed and Bolt stands, fall becomes 8. Gravity makes it smaller again, in each picture.",
            "عندما يُضغط المفتاح وBolt واقف يصبح fall ثمانية. ثم تصغّره الجاذبية في كل صورة.",
            2,
          );
          await t.change("BoltWalk.cs", text, undefined, "Up");
        });
        await u.say("Play, and press Space.", "شغّل واضغط زر المسافة.", 3);
        await u.play();
        await standing(u);
        await u.hold("Space", 0.12);
        await u.wait(0.3);
        u.sure((await height(u)) > 1, "Bolt jumps");
        await u.wait(1.3);
        await u.say(
          "The block is 2 high. Jump 8 brings Bolt up to 3.2, so it can land on it.",
          "ارتفاع المكعب 2. وقفزة بسرعة 8 ترفع Bolt إلى 3.2 فيستطيع الهبوط عليه.",
          4,
        );
        await u.go("Bolt", 3, 0.4);
        await jumpTo(u, 3, 3, "W");
        u.sure(
          (await height(u)) > 1.8,
          "Bolt stands on the block: " + (await height(u)),
        );
        await u.wait(1);
        await u.stop();
        await u.wait(1);
      },
    },
    "4-s2": {
      makes: made(scripts["4-s2"]),
      steps: async (u) => {
        await overview(u);
        await u.say(
          "Sometimes a jump is missed, although you pressed in time. You were a tenth of a second too late, and already over the edge.",
          "أحيانًا تفوت القفزة مع أنك ضغطت في الوقت. كنت متأخرًا عُشر ثانية وقد تجاوزت الحافة.",
          1,
        );
        await u.play();
        await standing(u);
        await overTheEdge(u);
        const low = await height(u);
        u.sure(low < 1.5, "Nothing happens yet: " + low);
        await u.wait(1);
        await u.stop();
        const text = scripts["4-s2"]["BoltWalk.cs"];
        await u.code(async (v, t) => {
          await u.say(
            "Good games forgive this. Remember two times: when Bolt last stood, and when the key was last pressed.",
            "الألعاب الجيدة تسامح في ذلك. تذكّر وقتين: متى وقف Bolt آخر مرة، ومتى ضُغط المفتاح آخر مرة.",
            2,
          );
          await t.open("BoltWalk.cs");
          await t.change(
            "BoltWalk.cs",
            text,
            ["floorTime = -1, pressTime"],
            "Two times",
          );
          await u.say(
            "When both are less than 0.15 seconds ago, it jumps. Then both are cleared, so it jumps only once.",
            "عندما يكون كلاهما قبل أقل من 0.15 ثانية يقفز. ثم يُمسحان فيقفز مرة واحدة فقط.",
            3,
          );
          await t.change("BoltWalk.cs", text, undefined, "Forgiving");
        });
        await u.say(
          "Play, and do the same again: over the edge, and only then Space.",
          "شغّل وكرر الشيء نفسه: فوق الحافة، ثم زر المسافة بعدها فقط.",
          4,
        );
        await u.play();
        await standing(u);
        await overTheEdge(u);
        const y = await height(u);
        u.sure(y > 2.4, "It still jumps: " + y);
        await u.wait(1.4);
        await u.say(
          "It still jumps. Players do not see this trick. They only say that the game feels good.",
          "ما زال يقفز. لا يرى اللاعبون هذه الحيلة. يقولون فقط إن اللعبة مريحة.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "5-s1": {
      makes: made(scripts["5-s1"]),
      steps: async (u) => {
        await u.eye(0, 0, 13, 35, -40, 17);
        await u.say(
          "A second island: duplicate the first one, and set its Z to 26.",
          "جزيرة ثانية: ضاعف الأولى واضبط Z على 26.",
          1,
        );
        await u.select("Island");
        await u.menu("Edit", "Duplicate");
        await u.set("Position", 26, { axis: "Z" });
        await u.set("Scale", 14, { axis: "Z" });
        await u.say(
          "Between them, make a cube with the name Platform. At 8, it touches nearly the first island.",
          "بينهما أنشئ مكعبًا باسم Platform. عند 8 يكاد يلمس الجزيرة الأولى.",
          2,
        );
        await u.create("Platform", "GameObject", "3D Object", "Cube");
        await numbers(u, "Position", 0, -0.25, 8);
        await numbers(u, "Scale", 3, 0.5, 3);
        await openFolder(u, "Materials");
        await onto(u, "Materials/Wood.mat", "Platform", "Wood");
        await u.say(
          "In Scripts, make a script with the name MovingPlatform.",
          "في Scripts أنشئ نصًا برمجيًا باسم MovingPlatform.",
          3,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "MovingPlatform");
        await u.code(async (v, t) => {
          await u.say(
            "PingPong goes from 0 to 1 and back. SmoothStep makes the ends soft. And Step remembers how far it went in this picture.",
            "تذهب PingPong من 0 إلى 1 وتعود. وتجعل SmoothStep النهايات ناعمة. وStep تتذكر كم تحركت في هذه الصورة.",
            4,
          );
          await t.open("MovingPlatform.cs");
          await t.whole(
            "MovingPlatform.cs",
            scripts["5-s1"]["MovingPlatform.cs"],
          );
          await t.show(
            "MovingPlatform.cs",
            "Vector3 before",
            "Step =",
            "Its step",
          );
          await u.say(
            "In BoltWalk, look down with a ray. Is there a platform? Then take the same step.",
            "في BoltWalk انظر إلى الأسفل بشعاع. هل توجد منصة؟ إذن خذ الخطوة نفسها.",
            5,
          );
          await t.open("BoltWalk.cs");
          await t.change(
            "BoltWalk.cs",
            scripts["5-s1"]["BoltWalk.cs"],
            undefined,
            "Go along",
          );
        });
        await u.say(
          "Pull MovingPlatform onto Platform. Save, and take a ride.",
          "اسحب MovingPlatform إلى Platform. احفظ واركب.",
          6,
        );
        await onto(
          u,
          "Scripts/MovingPlatform.cs",
          "Platform",
          "MovingPlatform",
        );
        await u.save();
        await u.play();
        await standing(u);
        await ride(u);
        const [, y, z] = await u.spot("Bolt");
        u.sure(z > 19 && y > -0.5, `Bolt is on the second island: ${y} ${z}`);
        await u.say(
          "Without the ray, the platform would slide away below its feet.",
          "من دون الشعاع لانزلقت المنصة من تحت قدميه.",
        );
        await u.wait(0.6);
        await u.stop();
        await u.wait(1);
      },
    },
    "5-s2": {
      makes: made(scripts["5-s2"]),
      steps: async (u) => {
        await u.eye(-1, 0, 23, 30, -30, 8);
        await u.say(
          "Whoever falls should come back. Make two scripts: BoltLife and Checkpoint.",
          "من يسقط ينبغي أن يعود. أنشئ نصين برمجيين: BoltLife وCheckpoint.",
          1,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "BoltLife");
        await newScript(u, "Checkpoint");
        await u.code(async (v, t) => {
          await u.say(
            "BoltLife knows a place to come back to. The controller holds its place, so it is switched off while Bolt is moved.",
            "يعرف BoltLife مكانًا للعودة. والـ Controller يتمسك بمكانه، لذلك يُطفأ أثناء نقل Bolt.",
            2,
          );
          await t.open("BoltLife.cs");
          await t.whole("BoltLife.cs", scripts["5-s2"]["BoltLife.cs"]);
          await t.show(
            "BoltLife.cs",
            "public void Return",
            "enabled = true",
            "Back again",
          );
          await u.say(
            "A checkpoint tells whoever comes in: remember this place.",
            "تقول نقطة الحفظ لمن يدخلها: تذكّر هذا المكان.",
            3,
          );
          await t.open("Checkpoint.cs");
          await t.whole("Checkpoint.cs", scripts["5-s2"]["Checkpoint.cs"]);
          await t.show("Checkpoint.cs", "if (other", "Remember", "Remember");
        });
        await u.say(
          "Pull BoltLife onto Bolt. Then put FlagModel on the second island: minus 3, 0, 21.",
          "اسحب BoltLife إلى Bolt. ثم ضع FlagModel على الجزيرة الثانية: ناقص 3 و0 و21.",
          4,
        );
        await onto(u, "Scripts/BoltLife.cs", "Bolt", "BoltLife");
        await openFolder(u, "Models");
        await u.drag(
          "Assets/Models/FlagModel.prefab",
          await u.asset("FlagModel"),
          "Scene",
          [900, 470],
          "FlagModel",
        );
        await numbers(u, "Position", -3, 0, 21);
        await u.say(
          "It gets a Box Collider of 3 by 3 by 3, with Is Trigger. And the script Checkpoint.",
          "يحصل على Box Collider بحجم 3 في 3 في 3 مع Is Trigger. وعلى النص Checkpoint.",
          5,
        );
        await u.menu("Component", "Physics", "Box Collider");
        await u.check("Is Trigger");
        await numbers(u, "Size", 3, 3, 3);
        await openFolder(u, "Scripts");
        await onto(u, "Scripts/Checkpoint.cs", "FlagModel", "Checkpoint");
        await u.say(
          "Save and play. First I fall at the start.",
          "احفظ وشغّل. أولًا أسقط عند البداية.",
          6,
        );
        await u.save();
        await u.play();
        await standing(u);
        const fall = async (x, z) => {
          await u.go("Bolt", x, z, { seconds: 4 });
          await u.until("the fall", async () => (await height(u)) < -5);
          await u.until("the way back", async () => (await height(u)) > -2);
          await u.wait(0.6);
        };
        await fall(8, 0);
        u.sure((await u.spot("Bolt"))[2] < 3, "back at the start");
        await ride(u);
        await u.go("Bolt", -2.4, 21);
        await u.say(
          "Now it has touched the flag. When it falls here, it comes back here.",
          "الآن لمس العلم. وعندما يسقط هنا يعود إلى هنا.",
        );
        await fall(-8, 23);
        u.sure((await u.spot("Bolt"))[2] > 18, "back at the flag");
        await u.wait(0.8);
        await u.stop();
        await u.wait(1);
      },
    },
    "6-s1": {
      makes: made(scripts["6-s1"]),
      steps: async (u) => {
        await overview(u);
        await u.say(
          "Batteries to collect. An empty object with the name Battery gets BatteryModel as its child.",
          "بطاريات للجمع. كائن فارغ باسم Battery يحصل على BatteryModel ابنًا له.",
          1,
        );
        await u.cut(async () => {
          await u.ask("import", u.letters());
          await u.compiled();
          await u.ask("eye", 0, 0, 1, 32, -28, 8);
        });
        await u.create("Battery", "GameObject", "Create Empty");
        await numbers(u, "Position", -4, 0.9, -3);
        await openFolder(u, "Models");
        await onto(u, "Models/BatteryModel.prefab", "Battery", "BatteryModel");
        await u.look("Inspector", "Position");
        await numbers(u, "Position", 0, 0, 0);
        await u.say(
          "On Battery, add a Sphere Collider with Is Trigger.",
          "على Battery أضف Sphere Collider مع Is Trigger.",
          2,
        );
        await u.select("Battery");
        await u.menu("Component", "Physics", "Sphere Collider");
        await u.check("Is Trigger");
        await u.say(
          "Add a text for the screen: UI, Text. Call it Score, at 0, 150.",
          "أضف نصًا للشاشة: UI ثم Text. سمّه Score عند 0 و150.",
          3,
        );
        await u.create("Score", "GameObject", "UI", "Text - TextMeshPro");
        await u.placeOnScreen(0, 150);
        await u.select("Canvas", undefined);
        await u.choose("UI Scale Mode", "Scale With Screen Size");
        await u.say(
          "Make two scripts: Score, which counts, and Battery, which turns and can be collected.",
          "أنشئ نصين: Score الذي يعدّ، وBattery الذي يدور ويمكن جمعه.",
          4,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "Score");
        await newScript(u, "Battery");
        await u.code(async (v, t) => {
          await t.open("Score.cs");
          await t.whole("Score.cs", scripts["6-s1"]["Score.cs"]);
          await t.show(
            "Score.cs",
            "all = Find",
            "all = Find",
            "It counts by itself",
          );
          await u.say(
            "The battery turns by 120 degrees in a second. Whoever has a BoltLife may take it.",
            "تدور البطارية 120 درجة في الثانية. ومن لديه BoltLife يمكنه أخذها.",
            5,
          );
          await t.open("Battery.cs");
          await t.whole("Battery.cs", scripts["6-s1"]["Battery.cs"]);
          await t.show("Battery.cs", "if (!other", "Destroy", "Collected");
        });
        await u.say(
          "Pull both scripts onto their objects, make a prefab of the battery, and place two more.",
          "اسحب النصين إلى كائنيهما، واصنع Prefab من البطارية وضع اثنتين أخريين.",
          6,
        );
        await onto(u, "Scripts/Score.cs", "Score", "Score.cs");
        await onto(u, "Scripts/Battery.cs", "Battery", "Battery.cs");
        await folder(u, "Prefabs");
        await openFolder(u, "Prefabs");
        await u.drag(
          "Battery",
          await u.row("Battery"),
          "Project",
          u.files(),
          "Battery as a prefab",
        );
        for (const [x, y, z] of [
          [3, 2.9, 3],
          [-3, 0.9, 29],
        ]) {
          await u.drag(
            "Assets/Prefabs/Battery.prefab",
            await u.asset("Battery"),
            "Scene",
            [900, 470],
            "One more",
          );
          await numbers(u, "Position", x, y, z);
        }
        await u.say("Save, and collect two.", "احفظ واجمع اثنتين.", 7);
        await u.save();
        await u.play();
        await standing(u);
        await u.go("Bolt", -4, -3);
        await u.wait(0.3);
        await u.go("Bolt", 3, 0.4);
        await jumpTo(u, 3, 3, "W");
        await u.wait(0.5);
        const text = await u.value("Score", "TMP_Text.text");
        u.sure(text === "2 / 3", "The text says " + text);
        await u.say(
          "The third one waits on the other island.",
          "الثالثة تنتظر على الجزيرة الأخرى.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "6-s2": {
      makes: made(scripts["6-s2"]),
      steps: async (u) => {
        await u.eye(0, 0, 25, 35, -30, 9);
        await u.say(
          "A guard needs to know where it can walk. On Island (1), add a NavMeshSurface, and press Bake.",
          "يحتاج الحارس إلى معرفة أين يمكنه المشي. على Island (1) أضف NavMeshSurface واضغط Bake.",
          1,
        );
        await u.select("Island (1)");
        await u.menu("Component", "Navigation", "NavMesh Surface");
        await u.click(await u.find("Inspector", "Bake"), "Bake");
        await u.wait(2.5);
        await u.say(
          "Blue is where it can go. Now an empty object with the name Guard, at 2, 0, 27, with GuardModel as its child.",
          "الأزرق هو حيث يمكنه الذهاب. الآن كائن فارغ باسم Guard عند 2 و0 و27 مع GuardModel ابنًا له.",
          2,
        );
        await u.create("Guard", "GameObject", "Create Empty");
        await numbers(u, "Position", 2, 0, 27);
        await openFolder(u, "Models");
        await onto(u, "Models/GuardModel.prefab", "Guard", "GuardModel");
        await u.look("Inspector", "Position");
        await numbers(u, "Position", 0, 0, 0);
        await u.say(
          "Guard gets a Nav Mesh Agent, and a Sphere Collider with Is Trigger, at a height of 0.7.",
          "يحصل Guard على Nav Mesh Agent وعلى Sphere Collider مع Is Trigger بارتفاع 0.7.",
          3,
        );
        await u.select("Guard");
        await u.menu("Component", "Navigation", "Nav Mesh Agent");
        await u.menu("Component", "Physics", "Sphere Collider");
        await u.check("Is Trigger");
        await u.set("Center", 0.7, { axis: "Y" });
        await u.say(
          "Make a script with the name Guard.",
          "أنشئ نصًا برمجيًا باسم Guard.",
          4,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "Guard");
        await u.code(async (v, t) => {
          await u.say(
            "Is Bolt nearer than 6? Then the guard goes there. Otherwise it goes home. The agent finds the way.",
            "هل Bolt أقرب من 6؟ إذن يذهب الحارس إليه. وإلا يعود إلى بيته. والـ Agent يجد الطريق.",
            5,
          );
          await t.open("Guard.cs");
          await t.whole("Guard.cs", scripts["6-s2"]["Guard.cs"]);
          await t.show(
            "Guard.cs",
            "bool near",
            "SetDestination",
            "Near or not",
          );
        });
        await u.say(
          "Pull the script onto Guard, and Bolt into the field Prey.",
          "اسحب النص إلى Guard، وBolt إلى الحقل Prey.",
          6,
        );
        await onto(u, "Scripts/Guard.cs", "Guard", "Guard.cs");
        await u.select("Guard", undefined);
        await u.drag(
          "Bolt",
          await u.row("Bolt"),
          "Inspector",
          await u.field("Prey"),
          "Prey",
        );
        await u.say("Save, and go near it.", "احفظ واقترب منه.", 7);
        await u.save();
        await u.play();
        await standing(u);
        await ride(u);
        await u.go("Bolt", -2.4, 21);
        await u.go("Bolt", 0, 22);
        await u.until(
          "the guard",
          async () => (await u.spot("Bolt"))[0] < -2.5,
          12,
        );
        await u.wait(0.8);
        await u.say(
          "Caught, and back to the flag. Bolt is a little faster, so it can run away.",
          "أُمسك به وعاد إلى العلم. Bolt أسرع قليلًا فيستطيع الهرب.",
        );
        await u.wait(1);
        await u.stop();
        await u.wait(1);
      },
    },
    "7-s1": {
      makes: made(scripts["7-s1"]),
      steps: async (u) => {
        await overview(u);
        await u.say(
          "Bolt slides like a stone. Its legs and arms are single parts, and each one turns at its joint.",
          "ينزلق Bolt كحجر. ساقاه وذراعاه أجزاء منفصلة، ويدور كل منها عند مفصله.",
          1,
        );
        await u.expand("Bolt", "BoltModel");
        await u.expand("BoltModel", "LegL");
        await u.select("LegL");
        await u.set("Rotation", 40, { axis: "X" });
        await u.wait(0.8);
        await u.set("Rotation", 0, { axis: "X" });
        await u.say(
          "Make a script with the name BoltSteps.",
          "أنشئ نصًا برمجيًا باسم BoltSteps.",
          2,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "BoltSteps");
        await u.code(async (v, t) => {
          await u.say(
            "It adds up the way on the floor, and a sine turns it into a swing. So the feet fit to the speed.",
            "يجمع الطريق على الأرض، ويحوّله الجيب إلى تأرجح. فتناسب القدمان السرعة.",
            3,
          );
          await t.open("BoltSteps.cs");
          await t.whole("BoltSteps.cs", scripts["7-s1"]["BoltSteps.cs"]);
          await t.show("BoltSteps.cs", "way +=", "float swing", "The swing");
          await u.say(
            "The left leg and the right arm go together. That is how people walk, too.",
            "الساق اليسرى والذراع اليمنى تتحركان معًا. هكذا يمشي الناس أيضًا.",
            4,
          );
          await t.show(
            "BoltSteps.cs",
            "legL.localEuler",
            "armR.localEuler",
            "Crosswise",
          );
        });
        await u.say(
          "Pull it onto BoltModel, not onto Bolt. Save and play.",
          "اسحبه إلى BoltModel وليس إلى Bolt. احفظ وشغّل.",
          5,
        );
        await onto(u, "Scripts/BoltSteps.cs", "BoltModel", "BoltSteps");
        await u.save();
        await u.play();
        await standing(u);
        await u.turn(8, 0, 1.4);
        await u.hold("D", 0.9);
        await u.hold("A", 1.2);
        await u.hold("S", 0.7);
        await u.hold(["D", "Space"], 0.7);
        await u.wait(0.8);
        await u.say(
          "Now it walks. And in the air, it spreads its legs.",
          "الآن يمشي. وفي الهواء يباعد ساقيه.",
        );
        await u.hold("A", 0.8);
        await u.stop();
        await u.wait(1);
      },
    },
    "7-s2": {
      makes: made(scripts["7-s2"]),
      steps: async (u) => {
        await overview(u);
        await u.say(
          "A landing should be felt. Make a Particle System with the name Dust, and pull it onto Bolt.",
          "ينبغي الشعور بالهبوط. أنشئ Particle System باسم Dust واسحبه إلى Bolt.",
          1,
        );
        await u.create("Dust", "GameObject", "Effects", "Particle System");
        await u.drag(
          "Dust",
          await u.row("Dust"),
          "Hierarchy",
          await u.row("Bolt"),
          "Dust",
        );
        await u.look("Inspector", "Position");
        await numbers(u, "Position", 0, 0.1, 0);
        await u.say(
          "It only works when a script calls it: no Looping, and no Play On Awake.",
          "يعمل فقط عندما يستدعيه نص برمجي: من دون Looping ومن دون Play On Awake.",
          2,
        );
        u.lowest = 800;
        await u.check("Looping");
        await u.check("Play On Awake*", "Play On Awake");
        await u.say(
          "Small, slow and short: Lifetime 0.5, Speed 2, Size 0.25.",
          "صغير وبطيء وقصير: Lifetime بقيمة 0.5 وSpeed بقيمة 2 وSize بقيمة 0.25.",
          3,
        );
        await u.set("Start Lifetime", 0.5);
        await u.set("Start Speed", 2);
        await u.set("Start Size", 0.25);
        u.lowest = 1040;
        const text = scripts["7-s2"]["BoltSteps.cs"];
        await u.code(async (v, t) => {
          await u.say(
            "In BoltSteps, add the field dust, and a time for the air.",
            "في BoltSteps أضف الحقل dust ووقتًا للهواء.",
            4,
          );
          await t.open("BoltSteps.cs");
          await t.change(
            "BoltSteps.cs",
            text,
            ["ParticleSystem dust", "airTime;"],
            "Dust",
          );
          await u.say(
            "Bolt stands, and was longer than 0.3 seconds in the air? Then 16 small clouds fly up.",
            "هل يقف Bolt وكان في الهواء أكثر من 0.3 ثانية؟ إذن تطير 16 سحابة صغيرة.",
            5,
          );
          await t.change("BoltSteps.cs", text, undefined, "A real jump");
        });
        await u.say(
          "Select BoltModel, and pull Dust into its field. Save, and jump.",
          "اختر BoltModel واسحب Dust إلى حقله. احفظ واقفز.",
          6,
        );
        await u.expand("Bolt", "BoltModel");
        await u.select("BoltModel");
        await u.drag(
          "Dust",
          await u.row("Dust"),
          "Inspector",
          await u.field("Dust"),
          "Dust",
        );
        await u.save();
        await u.play();
        await standing(u);
        await u.turn(0, -2, 0.5);
        for (const key of ["D", "A", "D"]) {
          await u.hold([key, "Space"], 0.5);
          await u.wait(1.5);
        }
        await u.say(
          "Nobody notices the dust. But without it, the jump feels empty.",
          "لا يلاحظ أحد الغبار. لكن من دونه تبدو القفزة فارغة.",
        );
        await u.stop();
        await u.wait(1);
      },
    },
    "8-s1": {
      makes: made(scripts["8-s1"]),
      steps: async (u) => {
        await u.eye(0, 0, 27, 30, -30, 9);
        await u.say(
          "The goal is at the end of the second island: one more FlagModel, at 0, 0, 31.",
          "الهدف في نهاية الجزيرة الثانية: FlagModel آخر عند 0 و0 و31.",
          1,
        );
        await openFolder(u, "Models");
        await u.drag(
          "Assets/Models/FlagModel.prefab",
          await u.asset("FlagModel"),
          "Scene",
          [900, 470],
          "FlagModel",
        );
        await numbers(u, "Position", 0, 0, 31);
        await u.menu("Component", "Physics", "Box Collider");
        await u.check("Is Trigger");
        await numbers(u, "Size", 3, 3, 3);
        await u.say(
          "A text shows the time. Call it Clock, at 0, 110, with a width of 600.",
          "نص يعرض الوقت. سمّه Clock عند 0 و110 وبعرض 600.",
          2,
        );
        await u.select("Canvas", undefined);
        await u.create("Clock", "GameObject", "UI", "Text - TextMeshPro");
        await u.placeOnScreen(0, 110);
        await u.wide(600);
        await u.say(
          "Make a script with the name Goal.",
          "أنشئ نصًا برمجيًا باسم Goal.",
          3,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "Goal");
        await u.code(async (v, t) => {
          await u.say(
            "It counts the time, and shows it with one digit after the point.",
            "يعدّ الوقت ويعرضه برقم واحد بعد الفاصلة.",
            4,
          );
          await t.open("Goal.cs");
          await t.whole("Goal.cs", scripts["8-s1"]["Goal.cs"]);
          await t.show("Goal.cs", "time +=", "message.text", "The clock");
          await u.say(
            "At the flag: is everything collected, and is it Bolt? Then the clock stops, and shows the result.",
            "عند العلم: هل جُمع كل شيء، وهل هذا Bolt؟ عندها يتوقف الوقت وتظهر النتيجة.",
            5,
          );
          await t.show("Goal.cs", "if (won ||", "You made it", "The result");
        });
        await u.say(
          "Pull the script onto the new flag, and Clock into its field.",
          "اسحب النص إلى العلم الجديد وClock إلى حقله.",
          6,
        );
        await onto(u, "Scripts/Goal.cs", "FlagModel (1)", "Goal");
        await u.select("FlagModel (1)", undefined);
        await u.drag(
          "Clock",
          await u.row("Clock"),
          "Inspector",
          await u.field("Message"),
          "Clock",
        );
        await u.say(
          "Save, and play the whole way.",
          "احفظ والعب الطريق كله.",
          7,
        );
        await u.save();
        await u.play();
        await standing(u);
        await u.go("Bolt", -4, -3);
        await u.go("Bolt", 3, 0.4);
        await jumpTo(u, 3, 3, "W");
        await u.wait(0.3);
        await u.go("Bolt", 0, 3);
        await ride(u);
        await u.go("Bolt", -4.6, 24);
        await u.go("Bolt", -3.4, 29);
        await u.go("Bolt", 0, 30.6);
        await u.wait(0.5);
        const text = await u.value("Clock", "TMP_Text.text");
        u.sure(text.startsWith("You made it"), "The clock says " + text);
        await u.wait(1);
        await u.say(
          "All three, over the gap, and past the guard. How fast are you?",
          "كل الثلاث، وعبر الفجوة، وبعيدًا عن الحارس. كم سرعتك أنت؟",
        );
        await u.wait(0.8);
        await u.stop();
        await u.wait(1);
      },
    },
    "8-s2": {
      makes: made(scripts["8-s2"]),
      steps: async (u) => {
        await overview(u);
        await u.say(
          "Every game needs a break. Add a text with the name Break, and write: Pause. R starts again.",
          "كل لعبة تحتاج إلى استراحة. أضف نصًا باسم Break واكتب: Pause. R starts again.",
          1,
        );
        await u.select("Canvas", undefined);
        await u.create("Break", "GameObject", "UI", "Text - TextMeshPro");
        await u.placeOnScreen(0, 20);
        await u.wide(500);
        await u.write(
          u.words(),
          "New Text",
          "Pause. R starts again",
          "The text",
        );
        await u.say(
          "Switch it off. The script will switch it on.",
          "أطفئه. سيشغّله النص البرمجي.",
          2,
        );
        await u.click(u.active(), "Off");
        await u.wait(0.4);
        await u.say(
          "Make a script with the name Pause.",
          "أنشئ نصًا برمجيًا باسم Pause.",
          3,
        );
        await openFolder(u, "Scripts");
        await newScript(u, "Pause");
        await u.code(async (v, t) => {
          await u.say(
            "P stops the time, and P again lets it go on. During the break, R loads the scene again.",
            "المفتاح P يوقف الوقت، وP مرة أخرى يجعله يستمر. وأثناء الاستراحة يعيد R تحميل المشهد.",
            4,
          );
          await t.open("Pause.cs");
          await t.whole("Pause.cs", scripts["8-s2"]["Pause.cs"]);
          await t.show("Pause.cs", "if (Keyboard", "LoadScene", "Two keys");
          await u.say(
            "timeScale stays 0 when a new scene is loaded. So it is set back to 1 first.",
            "تبقى timeScale صفرًا عند تحميل مشهد جديد. لذلك تعود إلى 1 أولًا.",
            5,
          );
          await t.show("Pause.cs", "void Stop", "timeScale", "Stop and go");
        });
        await u.say(
          "Pull the script onto the canvas, because Break is switched off and could not listen. Then pull Break into the field.",
          "اسحب النص إلى Canvas، لأن Break مطفأ ولا يستطيع أن يستمع. ثم اسحب Break إلى الحقل.",
          6,
        );
        await onto(u, "Scripts/Pause.cs", "Canvas", "Pause.cs");
        await u.select("Canvas", undefined);
        await u.drag(
          "Break",
          await u.row("Break"),
          "Inspector",
          await u.field("Message"),
          "Break",
        );
        await u.say(
          "Save and play. Press P on the platform.",
          "احفظ وشغّل. اضغط P على المنصة.",
          7,
        );
        await u.save();
        await u.play();
        await standing(u);
        await u.go("Bolt", 0, 5);
        await u.until(
          "the platform",
          async () => (await u.spot("Platform"))[2] < 8.3,
        );
        await u.go("Bolt", 0, 8);
        await u.hold("P", 0.1);
        u.sure((await u.value("Break")) === "True", "The break is there");
        const [, , z] = await u.spot("Platform");
        await u.wait(2);
        u.sure((await u.spot("Platform"))[2] === z, "Everything stands still");
        await u.hold("P", 0.1);
        await u.wait(1.5);
        await u.hold("P", 0.1);
        await u.wait(0.8);
        await u.hold("R", 0.1);
        await u.wait(1.5);
        await u.say(
          "Your first game in 3D is complete. Now build more islands.",
          "لعبتك الأولى ثلاثية الأبعاد كاملة. والآن ابنِ جزرًا أخرى.",
        );
        await u.wait(1);
        await u.stop();
        await u.wait(1);
      },
    },
  },
};
