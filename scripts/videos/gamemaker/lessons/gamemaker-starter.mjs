// The videos of the course GameMaker Starter. All tasks are in this file, and each one begins
// with the project that the task before it has made.
import { scripts } from "../../../learning-content/pip.mjs";

/** The text that an event has before a task */
function before(task, object, event) {
  const tasks = Object.keys(scripts);
  return tasks
    .slice(0, tasks.indexOf(task))
    .map((name) => scripts[name][object]?.[event])
    .findLast(Boolean);
}
const of = (task, object, event) => scripts[task][object][event];
/** Opens an event, and changes it into the text of this task. */
async function change(u, task, object, event, name, ...labels) {
  await u.openEvent(object, name, before(task, object, event));
  await u.change(of(task, object, event), ...labels);
}
async function room(u) {
  await u.open("Room1");
  await u.wait(0.6);
}
const save = async (u) => {
  await u.save();
  await u.wait(0.3);
};

export default {
  name: "PipsGarden",
  tasks: {
    "1-s1": {
      room: { size: [1280, 720], ground: ["spr_grass", true, true] },
      steps: async (u) => {
        await u.say(
          "This is GameMaker. On the right is the Asset Browser with all parts of the game. The pictures are there already.",
          "هذا هو GameMaker. على اليمين Asset Browser وفيه كل أجزاء اللعبة. الصور موجودة مسبقًا.",
          1,
        );
        await u.show(await u.asset("spr_pip"), "spr_pip");
        await u.say(
          "A room is a place where the game happens. Open Room1 with a double click.",
          "الغرفة مكان تدور فيه اللعبة. افتح Room1 بنقرة مزدوجة.",
          2,
        );
        await room(u);
        await u.say(
          "In the Inspector, set its size: 1280 wide, and 720 high.",
          "في Inspector اضبط حجمها: العرض 1280 والارتفاع 720.",
          3,
        );
        await u.number("Width", 1280);
        await u.number("Height", 720);
        await u.say(
          "Now the ground. Select the layer Background, and choose spr_grass as its picture.",
          "الآن الأرض. اختر الطبقة Background واختر spr_grass صورة لها.",
          4,
        );
        await u.click(
          await u.find("Background", { within: "Layers" }),
          "Background",
        );
        await u.click(
          await u.find("No Sprite", {
            within: "Inspector",
            type: /ResourceButton/,
          }),
          "No Sprite",
        );
        await u.wait(0.6);
        await u.pick("spr_grass");
        await u.say(
          "One small square is not a garden. Switch on Horizontal Tile and Vertical Tile, and it repeats.",
          "مربع صغير واحد ليس حديقة. شغّل Horizontal Tile وVertical Tile فيتكرر.",
          5,
        );
        await u.reveal("Horizontal Tile");
        await u.check("Horizontal Tile");
        await u.check("Vertical Tile");
        await u.say("Save, and press Run.", "احفظ واضغط Run.", 6);
        await save(u);
        await u.play();
        await u.wait(2.5);
        await u.stop();
        await u.wait(0.6);
      },
    },
    "1-s2": {
      room: { things: ["obj_pip 160 352"] },
      steps: async (u) => {
        await u.say(
          "A sprite is only a picture. An object can act. Press the plus, choose Objects, and then Create.",
          "الـ Sprite مجرد صورة. أما الـ Object فيستطيع أن يفعل. اضغط علامة الزائد واختر Objects ثم Create.",
          1,
        );
        await u.object("obj_pip");
        await u.say(
          "Call it obj_pip, and give it the picture spr_pip.",
          "سمّه obj_pip وأعطه الصورة spr_pip.",
          2,
        );
        await u.sprite("obj_pip", "spr_pip");
        await u.say(
          "Open the room again, and select the layer Instances. Objects belong there.",
          "افتح الغرفة من جديد واختر الطبقة Instances. الكائنات مكانها هناك.",
          3,
        );
        await room(u);
        await u.click(
          await u.find("Instances", { within: "Layers" }),
          "Instances",
        );
        await u.say(
          "Select obj_pip in the list. Hold Alt, and click into the garden.",
          "اختر obj_pip في القائمة. اضغط Alt مطولًا وانقر في الحديقة.",
          4,
        );
        await u.place("obj_pip", [160, 352]);
        await u.say("Save and run.", "احفظ وشغّل.", 5);
        await save(u);
        await u.play();
        await u.wait(1);
        await u.say(
          "Pip is there. Its legs move already, but it does not go anywhere.",
          "Pip هناك. ساقاه تتحركان لكنه لا يذهب إلى أي مكان.",
        );
        await u.read();
        await u.stop();
        await u.wait(0.6);
      },
    },
    "2-s1": {
      makes: scripts["2-s1"],
      steps: async (u) => {
        await u.say(
          "Open obj_pip. An event says when something happens. Create happens once, when Pip appears.",
          "افتح obj_pip. الحدث Event يحدد متى يحدث شيء. وCreate يحدث مرة واحدة عندما يظهر Pip.",
          1,
        );
        await u.open("obj_pip");
        await u.event("Create");
        await u.say(
          "GameMaker asks for the language. Take GML Code, and do not ask again.",
          "يسأل GameMaker عن اللغة. خذ GML Code واختر ألا يسأل ثانية.",
          2,
        );
        await u.language();
        await u.write(of("2-s1", "obj_pip", "Create_0"));
        await u.explain("move_speed", "move_speed", "The speed");
        await u.say(
          "Add the event Step. It happens 60 times in a second, as long as Pip is there.",
          "أضف الحدث Step. يحدث 60 مرة في الثانية ما دام Pip موجودًا.",
          3,
        );
        await u.event("Step", "Step");
        await u.write(of("2-s1", "obj_pip", "Step_0"));
        await u.say(
          "A pressed key counts as 1. Right minus left gives 1, minus 1 or 0. This is the way.",
          "المفتاح المضغوط يساوي 1. واليمين ناقص اليسار يعطي 1 أو ناقص 1 أو 0. هذا هو الاتجاه.",
          4,
        );
        await u.explain("var _x", "var _y", "Two keys, one number");
        await u.explain("x +=", "y +=", "Move");
        await u.say(
          "Save and run. Use the arrow keys.",
          "احفظ وشغّل. استعمل مفاتيح الأسهم.",
          5,
        );
        await save(u);
        await u.play();
        await u.hold("Right", 1.6);
        await u.hold("Down", 0.6);
        await u.hold("Left", 0.9);
        await u.hold("Up", 0.8);
        await u.say(
          "Pip walks. But it looks to the right, even when it goes back.",
          "Pip يمشي. لكنه ينظر إلى اليمين حتى عندما يعود.",
        );
        await u.hold(["Right", "Down"], 0.7);
        await u.read();
        await u.stop();
        await u.wait(0.6);
      },
    },
    "2-s2": {
      makes: scripts["2-s2"],
      steps: async (u) => {
        await u.say(
          "With two keys at once, Pip is faster: 4 to the right and 4 down make nearly 6.",
          "بمفتاحين معًا يكون Pip أسرع: 4 إلى اليمين و4 إلى الأسفل تساوي 6 تقريبًا.",
          1,
        );
        await u.openEvent(
          "obj_pip",
          "Step",
          before("2-s2", "obj_pip", "Step_0"),
        );
        await u.explain("x +=", "y +=", "Too fast");
        await u.say(
          "Make a direction from both keys. lengthdir goes the same distance into each direction.",
          "اصنع من المفتاحين اتجاهًا. وlengthdir تقطع المسافة نفسها في كل اتجاه.",
          2,
        );
        await u.change(of("2-s2", "obj_pip", "Step_0"), "The same way");
        await u.say(
          "image_xscale minus 1 mirrors the picture. So Pip looks where it goes.",
          "image_xscale بقيمة ناقص 1 تعكس الصورة. فينظر Pip إلى حيث يذهب.",
          3,
        );
        await u.explain("image_xscale", "image_xscale", "Turn around");
        await u.say(
          "Save, run, and go a circle.",
          "احفظ وشغّل وامشِ في دائرة.",
          4,
        );
        await save(u);
        await u.play();
        await u.hold("Right", 1.2);
        await u.hold(["Right", "Down"], 0.7);
        await u.hold("Left", 1.2);
        await u.hold(["Left", "Up"], 0.6);
        await u.hold("Right", 0.6);
        await u.wait(0.6);
        await u.stop();
        await u.wait(0.6);
      },
    },
    "3-s1": {
      room: { things: ["obj_apple 480 352", "obj_apple 480 160"] },
      makes: scripts["3-s1"],
      steps: async (u) => {
        await u.say(
          "Pip is hungry. Make an object obj_apple with the picture spr_apple.",
          "Pip جائع. أنشئ كائنًا باسم obj_apple مع الصورة spr_apple.",
          1,
        );
        await u.object("obj_apple", "spr_apple");
        await u.say(
          "Place two of them in the room: one on the way, and one above it.",
          "ضع اثنتين منها في الغرفة: واحدة في الطريق وأخرى فوقها.",
          2,
        );
        await room(u);
        await u.click(
          await u.find("Instances", { within: "Layers" }),
          "Instances",
        );
        await u.place("obj_apple", [480, 352], [480, 160]);
        await u.say(
          "Open obj_pip, and add the event Collision with obj_apple.",
          "افتح obj_pip وأضف الحدث Collision مع obj_apple.",
          3,
        );
        await u.open("obj_pip");
        await u.event("Collision", "obj_apple");
        await u.say(
          "other is the one that Pip has touched. instance_destroy removes it from the room.",
          "other هو الذي لمسه Pip. وinstance_destroy تزيله من الغرفة.",
          4,
        );
        await u.write(of("3-s1", "obj_pip", "Collision_obj_apple"));
        await u.explain("instance_destroy", "instance_destroy", "Eat it");
        await u.say("Save, run, and eat.", "احفظ وشغّل وكُل.", 5);
        await save(u);
        await u.play();
        await u.hold("Right", 1.45);
        await u.wait(0.3);
        await u.hold("Up", 0.8);
        await u.wait(0.8);
        await u.say(
          "Both are gone. Next, we count them.",
          "اختفت كلتاهما. بعد ذلك نعدّها.",
        );
        await u.read();
        await u.stop();
        await u.wait(0.6);
      },
    },
    "3-s2": {
      room: { things: ["obj_game 32 32"] },
      makes: scripts["3-s2"],
      steps: async (u) => {
        await u.say(
          "Somebody has to count. Make obj_game. It needs no picture, because nobody sees it.",
          "يجب أن يعدّ أحد. أنشئ obj_game. لا يحتاج إلى صورة لأن أحدًا لا يراه.",
          1,
        );
        await u.object("obj_game");
        await u.say(
          "In Create, it begins with 0, and counts how many apples the room has.",
          "في Create يبدأ من 0 ويعدّ كم تفاحة في الغرفة.",
          2,
        );
        await u.event("Create");
        await u.write(of("3-s2", "obj_game", "Create_0"));
        await u.explain("total", "total", "All apples");
        await u.say(
          "Draw GUI paints onto the screen. Write the text at 24, 24, three times as large.",
          "Draw GUI يرسم على الشاشة. اكتب النص عند 24 و24 وبحجم أكبر ثلاث مرات.",
          3,
        );
        await u.event("Draw", "Draw GUI");
        await u.write(of("3-s2", "obj_game", "Draw_64"));
        await u.explain("draw_text", "draw_text", "The text");
        await u.say(
          "In the collision of obj_pip, add one more apple to obj_game.",
          "في اصطدام obj_pip أضف تفاحة أخرى إلى obj_game.",
          4,
        );
        await change(
          u,
          "3-s2",
          "obj_pip",
          "Collision_obj_apple",
          "obj_apple",
          "One more",
        );
        await save(u);
        await u.say(
          "obj_game has to be in the room, too. Where it stands does not matter.",
          "يجب أن يكون obj_game في الغرفة أيضًا. ولا يهم أين يقف.",
          5,
        );
        await room(u);
        await u.click(
          await u.find("Instances", { within: "Layers" }),
          "Instances",
        );
        await u.place("obj_game", [32, 32]);
        await u.say("Save and run.", "احفظ وشغّل.", 6);
        await save(u);
        await u.play();
        await u.wait(0.6);
        await u.hold("Right", 1.45);
        await u.wait(0.4);
        await u.hold("Up", 0.8);
        await u.wait(1);
        await u.stop();
        await u.wait(0.6);
      },
    },
    "4-s1": {
      room: { things: ["obj_hedge 704 352"] },
      makes: scripts["4-s1"],
      steps: async (u) => {
        await u.say(
          "A garden has hedges. Make obj_hedge with spr_hedge. It needs no code at all.",
          "للحديقة أسوار من الشجيرات. أنشئ obj_hedge مع spr_hedge. لا يحتاج إلى أي شيفرة.",
          1,
        );
        await u.object("obj_hedge", "spr_hedge");
        await u.say("Place it in the way.", "ضعه في الطريق.", 2);
        await room(u);
        await u.click(
          await u.find("Instances", { within: "Layers" }),
          "Instances",
        );
        await u.place("obj_hedge", [704, 352]);
        await u.say(
          "In the Step of obj_pip, move_and_collide replaces both lines. It stops at every obj_hedge, and slides along.",
          "في Step لـ obj_pip تحل move_and_collide محل السطرين. تتوقف عند كل obj_hedge وتنزلق بمحاذاته.",
          3,
        );
        await u.openEvent(
          "obj_pip",
          "Step",
          before("4-s1", "obj_pip", "Step_0"),
        );
        await u.change(
          of("4-s1", "obj_pip", "Step_0"),
          "Stop at hedges",
          "Stay inside",
        );
        await u.say(
          "clamp keeps Pip inside of the room. 40 is half of its width.",
          "تُبقي clamp على Pip داخل الغرفة. و40 هي نصف عرضه.",
          4,
        );
        await u.explain("x = clamp", "y = clamp", "Inside the garden");
        await u.say("Save, and run into the hedge.", "احفظ واصطدم بالسور.", 5);
        await save(u);
        await u.play();
        await u.hold("Right", 2.3);
        await u.hold(["Right", "Up"], 1);
        await u.hold("Right", 1.2);
        await u.hold("Down", 1.3);
        await u.wait(0.6);
        await u.stop();
        await u.wait(0.6);
      },
    },
    "4-s2": {
      room: {
        size: [2560, 720],
        things: ["obj_apple 1600 352"],
        view: [true, true],
        camera: [1280, 720, 1280, 720],
      },
      makes: scripts["4-s2"],
      steps: async (u) => {
        await u.say(
          "Make the garden twice as wide: 2560. Put one more apple at its other side.",
          "اجعل الحديقة أعرض مرتين: 2560. وضع تفاحة أخرى في جانبها الآخر.",
          1,
        );
        await room(u);
        await u.number("Width", 2560);
        await u.fit();
        await u.click(
          await u.find("Instances", { within: "Layers" }),
          "Instances",
        );
        await u.place("obj_apple", [1600, 352]);
        await u.say(
          "A camera shows only a part of it. Click the room in the list, open Viewports and Cameras, and switch on Enable Viewports.",
          "الكاميرا تعرض جزءًا منها فقط. انقر الغرفة في القائمة وافتح Viewports and Cameras وشغّل Enable Viewports.",
          2,
        );
        await u.click(await u.asset("Room1"), "Room1");
        await u.views();
        await u.say(
          "Viewport 0 gets Visible, and the size 1280 by 720: once for the camera, and once for the window.",
          "يحصل Viewport 0 على Visible والحجم 1280 في 720: مرة للكاميرا ومرة للنافذة.",
          3,
        );
        await u.viewport(1280, 720);
        await u.say(
          "obj_game moves the camera in End Step, when Pip has already moved.",
          "يحرّك obj_game الكاميرا في End Step عندما يكون Pip قد تحرك.",
          4,
        );
        await u.open("obj_game");
        await u.event("Step", "End Step");
        await u.write(of("4-s2", "obj_game", "Step_2"));
        await u.say(
          "lerp goes a tenth of the way in each step. So the camera starts fast and stops softly.",
          "تقطع lerp عُشر المسافة في كل خطوة. فتبدأ الكاميرا بسرعة وتتوقف بنعومة.",
          5,
        );
        await u.explain("camera_set", "camera_set", "Softly");
        await u.say("Save, and take a long walk.", "احفظ وتمشَّ طويلًا.", 6);
        await save(u);
        await u.play();
        await u.hold("Up", 1);
        await u.hold("Right", 4.6);
        await u.hold("Down", 1);
        await u.hold("Right", 2);
        await u.wait(0.8);
        await u.stop();
        await u.wait(0.6);
      },
    },
    "5-s1": {
      room: { things: ["obj_mower 1216 544"] },
      makes: scripts["5-s1"],
      steps: async (u) => {
        await u.say(
          "A mower that drives by itself. Make obj_mower with spr_mower.",
          "جزازة عشب تسير وحدها. أنشئ obj_mower مع spr_mower.",
          1,
        );
        await u.object("obj_mower", "spr_mower");
        await u.say(
          "In its Step, a sine swings between minus 1 and 1. Times 200, it goes 200 to both sides.",
          "في Step يتأرجح الجيب بين ناقص 1 و1. ومضروبًا في 200 تتحرك 200 إلى الجانبين.",
          2,
        );
        await u.event("Step", "Step");
        await u.write(of("5-s1", "obj_mower", "Step_0"));
        await u.explain("x = xstart", "x = xstart", "There and back");
        await u.say(
          "It compares its place with the one before. So it knows where to look.",
          "تقارن مكانها بالمكان السابق. فتعرف إلى أين تنظر.",
          3,
        );
        await u.explain("image_xscale", "image_xscale", "Turn around");
        await u.say("Place it behind the hedge.", "ضعها خلف السور.", 4);
        await room(u);
        await u.click(
          await u.find("Instances", { within: "Layers" }),
          "Instances",
        );
        await u.fit();
        await u.place("obj_mower", [1216, 544]);
        await u.say("Save, and go there.", "احفظ واذهب إلى هناك.", 5);
        await save(u);
        await u.play();
        await u.hold("Down", 0.9);
        await u.hold("Right", 3.4);
        await u.wait(2.5);
        await u.stop();
        await u.wait(0.6);
      },
    },
    "5-s2": {
      makes: scripts["5-s2"],
      steps: async (u) => {
        await u.say(
          "Now it gets serious. In Create of obj_pip, add the number safe.",
          "الآن يصبح الأمر جادًا. في Create لـ obj_pip أضف الرقم safe.",
          1,
        );
        await change(
          u,
          "5-s2",
          "obj_pip",
          "Create_0",
          "Create",
          "Safe for a moment",
        );
        await u.say(
          "Add a collision with obj_mower. Pip goes back to its start, and is safe for 90 steps.",
          "أضف اصطدامًا مع obj_mower. يعود Pip إلى بدايته ويكون آمنًا لمدة 90 خطوة.",
          2,
        );
        await u.event("Collision", "obj_mower");
        await u.write(of("5-s2", "obj_pip", "Collision_obj_mower"));
        await u.explain("if (safe", "safe = 90", "Not again at once");
        await u.say(
          "In Step, count safe down, and let Pip blink. div and mod switch it on and off every 6 steps.",
          "في Step عدّ safe تنازليًا واجعل Pip يومض. وdiv وmod تشغّلانه وتطفئانه كل 6 خطوات.",
          3,
        );
        await change(u, "5-s2", "obj_pip", "Step_0", "Step", "Blink");
        await u.say(
          "Save, and run into the mower.",
          "احفظ واصطدم بالجزازة.",
          4,
        );
        await save(u);
        await u.play();
        await u.hold("Down", 0.8);
        await u.hold("Right", 4.4);
        await u.wait(1.4);
        await u.say(
          "Back at the start. The apples stay eaten, so the way was not for nothing.",
          "عاد إلى البداية. والتفاح المأكول يبقى مأكولًا فلم يكن الطريق عبثًا.",
        );
        await u.read();
        await u.stop();
        await u.wait(0.6);
      },
    },
    "6-s1": {
      makes: scripts["6-s1"],
      steps: async (u) => {
        await u.say(
          "Pip's legs never rest. A sprite can hold many pictures. Open spr_pip: these are four.",
          "ساقا Pip لا ترتاحان أبدًا. الـ Sprite يمكن أن يحمل صورًا كثيرة. افتح spr_pip: إنها أربع.",
          1,
        );
        await u.open("spr_pip");
        await u.wait(2);
        await u.say(
          "In Step, image_index chooses the picture. When no key is pressed, it stays at 0.",
          "في Step تختار image_index الصورة. وعندما لا يُضغط أي مفتاح تبقى عند 0.",
          2,
        );
        await u.open("obj_pip");
        await change(u, "6-s1", "obj_pip", "Step_0", "Step", "Stand still");
        await u.say("Save and run.", "احفظ وشغّل.", 3);
        await save(u);
        await u.play();
        await u.wait(1);
        await u.hold("Right", 1.2);
        await u.wait(1);
        await u.hold("Left", 0.8);
        await u.wait(0.8);
        await u.say(
          "Standing and walking are two different things now.",
          "الوقوف والمشي شيئان مختلفان الآن.",
        );
        await u.hold("Down", 0.6);
        await u.read();
        await u.stop();
        await u.wait(0.6);
      },
    },
    "6-s2": {
      makes: scripts["6-s2"],
      steps: async (u) => {
        await u.say(
          "Eating should feel good. Open the collision with obj_apple.",
          "ينبغي أن يكون الأكل ممتعًا. افتح الاصطدام مع obj_apple.",
          1,
        );
        await u.openEvent(
          "obj_pip",
          "obj_apple",
          before("6-s2", "obj_pip", "Collision_obj_apple"),
        );
        await u.say(
          "GameMaker knows some effects. ef_star is a small star, and minus 9000 puts it in front of everything.",
          "يعرف GameMaker بعض المؤثرات. ef_star نجمة صغيرة، وناقص 9000 تضعها أمام كل شيء.",
          2,
        );
        await u.change(
          of("6-s2", "obj_pip", "Collision_obj_apple"),
          "Star and sound",
        );
        await u.say(
          "And audio_play_sound plays the crunch. You cannot hear it in this video, but in your game.",
          "وتشغّل audio_play_sound صوت القضم. لا تسمعه في هذا الفيديو، لكنك تسمعه في لعبتك.",
          3,
        );
        await u.explain("audio_play", "audio_play", "The crunch");
        await u.say("Save, run, and eat.", "احفظ وشغّل وكُل.", 4);
        await save(u);
        await u.play();
        await u.hold("Right", 1.45);
        await u.wait(0.8);
        await u.hold("Up", 0.8);
        await u.wait(1.2);
        await u.stop();
        await u.wait(0.6);
      },
    },
    "7-s1": {
      room: { things: ["obj_tree 1440 160"] },
      makes: scripts["7-s1"],
      steps: async (u) => {
        await u.say(
          "A tree: Pip should be able to walk behind it. Make obj_tree with spr_tree.",
          "شجرة: ينبغي أن يستطيع Pip المشي خلفها. أنشئ obj_tree مع spr_tree.",
          1,
        );
        await u.object("obj_tree", "spr_tree");
        await u.say(
          "Press Parent, and choose obj_hedge. Now the tree stops Pip like a hedge, without any new code.",
          "اضغط Parent واختر obj_hedge. الآن توقف الشجرة Pip مثل السور من دون شيفرة جديدة.",
          2,
        );
        await u.parent("obj_tree", "obj_hedge");
        await u.say(
          "In Create: whoever stands lower on the screen is nearer. So depth is minus the lower edge.",
          "في Create: من يقف أخفض على الشاشة يكون أقرب. لذلك depth هي سالب الحافة السفلى.",
          3,
        );
        await u.event("Create");
        await u.write(of("7-s1", "obj_tree", "Create_0"));
        await u.say(
          "Pip moves, so it does the same in Step.",
          "Pip يتحرك، لذلك يفعل الشيء نفسه في Step.",
          4,
        );
        await change(u, "7-s1", "obj_pip", "Step_0", "Step", "Near or far");
        await save(u);
        await u.say("Place the tree at the top.", "ضع الشجرة في الأعلى.", 5);
        await room(u);
        await u.click(
          await u.find("Instances", { within: "Layers" }),
          "Instances",
        );
        await u.fit();
        await u.place("obj_tree", [1440, 160]);
        await u.say("Save, and walk around it.", "احفظ وامشِ حولها.", 6);
        await save(u);
        await u.play();
        await u.hold("Up", 1);
        await u.hold("Right", 5.3);
        await u.wait(0.8);
        await u.hold("Right", 0.7);
        await u.hold("Down", 0.95);
        await u.hold("Left", 1);
        await u.wait(1);
        await u.stop();
        await u.wait(0.6);
      },
    },
    "7-s2": {
      makes: scripts["7-s2"],
      steps: async (u) => {
        await u.say(
          "Night falls. In Create of obj_game, add the number night. It will hold a picture that we paint ourselves.",
          "يحل الليل. في Create لـ obj_game أضف الرقم night. سيحمل صورة نرسمها بأنفسنا.",
          1,
        );
        await change(u, "7-s2", "obj_game", "Create_0", "Create", "The night");
        await u.say(
          "In Draw GUI, a surface is such a picture. First it gets black, and three quarters thick.",
          "في Draw GUI تكون الـ surface صورة كهذه. أولًا تصبح سوداء وبكثافة ثلاثة أرباع.",
          2,
        );
        await change(
          u,
          "7-s2",
          "obj_game",
          "Draw_64",
          "Draw GUI",
          "Night and light",
        );
        await u.explain("surface_set", "draw_clear", "A dark picture");
        await u.say(
          "bm_subtract takes away. Where the light is drawn, a hole appears in the night.",
          "bm_subtract تطرح. وحيث يُرسم الضوء يظهر ثقب في الليل.",
          3,
        );
        await u.explain(
          "gpu_set_blendmode(bm_subtract)",
          "gpu_set_blendmode(bm_normal)",
          "A hole of light",
        );
        await u.say(
          "Save, and walk through the night.",
          "احفظ وامشِ في الليل.",
          4,
        );
        await save(u);
        await u.play();
        await u.wait(0.8);
        await u.hold("Right", 1.45);
        await u.hold("Up", 0.9);
        await u.hold("Right", 2.4);
        await u.wait(0.8);
        await u.stop();
        await u.wait(0.6);
      },
    },
    "8-s1": {
      room: { things: ["obj_home 2368 352"] },
      makes: scripts["8-s1"],
      steps: async (u) => {
        await u.say(
          "Pip wants to go home. Make obj_home with spr_home, and place it at the far end.",
          "يريد Pip العودة إلى البيت. أنشئ obj_home مع spr_home وضعه في الطرف البعيد.",
          1,
        );
        await u.object("obj_home", "spr_home");
        await room(u);
        await u.click(
          await u.find("Instances", { within: "Layers" }),
          "Instances",
        );
        await u.fit();
        await u.place("obj_home", [2368, 352]);
        await u.say(
          "In obj_pip, add a collision with obj_home. Whoever has all apples has won.",
          "في obj_pip أضف اصطدامًا مع obj_home. من لديه كل التفاح فقد فاز.",
          2,
        );
        await u.open("obj_pip");
        await u.event("Collision", "obj_home");
        await u.write(of("8-s1", "obj_pip", "Collision_obj_home"));
        await u.say(
          "obj_game needs to know it: won begins as false.",
          "يحتاج obj_game إلى معرفة ذلك: تبدأ won بقيمة false.",
          3,
        );
        await u.open("obj_game");
        await change(
          u,
          "8-s1",
          "obj_game",
          "Create_0",
          "Create",
          "Not yet won",
        );
        await u.say(
          "A new event Step waits for Enter, and starts the room again.",
          "حدث Step جديد ينتظر Enter ويبدأ الغرفة من جديد.",
          4,
        );
        await u.event("Step", "Step");
        await u.write(of("8-s1", "obj_game", "Step_0"));
        await u.say(
          "And Draw GUI shows the message.",
          "وDraw GUI يعرض الرسالة.",
          5,
        );
        await change(
          u,
          "8-s1",
          "obj_game",
          "Draw_64",
          "Draw GUI",
          "The message",
        );
        await u.say(
          "Save, and bring Pip home.",
          "احفظ وأوصل Pip إلى البيت.",
          6,
        );
        await save(u);
        await u.play();
        await wholeWay(u);
        await u.hold("Enter", 0.1);
        await u.wait(1.2);
        await u.stop();
        await u.wait(0.6);
      },
    },
    "8-s2": {
      makes: scripts["8-s2"],
      steps: async (u) => {
        await u.say(
          "How fast are you? In Create, the time begins at 0, and the best time is read from a small file.",
          "كم سرعتك؟ في Create يبدأ الوقت من 0 ويُقرأ أفضل وقت من ملف صغير.",
          1,
        );
        await change(
          u,
          "8-s2",
          "obj_game",
          "Create_0",
          "Create",
          "Time and file",
        );
        await u.say(
          "In Step, delta_time tells how long the last picture took, in millionths of a second.",
          "في Step تخبرنا delta_time كم استغرقت الصورة الأخيرة بأجزاء المليون من الثانية.",
          2,
        );
        await change(u, "8-s2", "obj_game", "Step_0", "Step", "The clock");
        await u.say("Draw GUI shows both times.", "وDraw GUI يعرض الوقتين.", 3);
        await change(
          u,
          "8-s2",
          "obj_game",
          "Draw_64",
          "Draw GUI",
          "Both times",
        );
        await u.say(
          "At home, a better time is written into the file. It stays there when the game is closed.",
          "في البيت يُكتب الوقت الأفضل في الملف. ويبقى هناك عند إغلاق اللعبة.",
          4,
        );
        await u.open("obj_pip");
        await change(
          u,
          "8-s2",
          "obj_pip",
          "Collision_obj_home",
          "obj_home",
          "Write it down",
        );
        await u.say("Save, and play two rounds.", "احفظ والعب جولتين.", 5);
        await save(u);
        u.gameFile("best.ini", "remove");
        await u.play();
        await wholeWay(u);
        u.gameFile("best.ini");
        await u.hold("Enter", 0.1);
        await u.wait(1.6);
        await u.say(
          "The best time is still there. Now it is your turn to beat it.",
          "أفضل وقت ما زال هناك. والآن دورك لتتغلب عليه.",
        );
        await u.hold("Right", 1.45);
        await u.read();
        await u.stop();
        await u.wait(0.6);
      },
    },
  },
};

/** Eats all three apples, avoids the mower, and goes home. */
async function wholeWay(u) {
  await u.hold("Right", 1.33);
  await u.hold("Up", 1.1);
  await u.hold("Right", 2.9);
  await u.hold("Down", 1.08);
  await u.hold("Right", 5);
  await u.wait(1.6);
}
