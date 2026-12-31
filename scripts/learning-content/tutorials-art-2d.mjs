// Tutorials: 2D Game Art & Animation. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 31 December 2026 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import * as c from "./art-2d.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const dock = (name) => "Scene dock ▸ " + name;
const inspector = (more) => "Inspector ▸ " + more;
const timeline = (more) => "Animation panel ▸ " + more;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You can open a scene and run it, for example from Godot 4 Fundamentals",
];
/** Lines of a finished file, from one text to another one, below the line `after`. */
const code = (task, name, first, last = first, after = "") => {
  const rows = c.projects[task].end[name].trimEnd().split("\n");
  const top = rows.findIndex((row) => row.includes(after));
  const a = rows.findIndex((row, n) => n >= top && row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last));
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${name}: ${first} … ${last}`);
  return { code: ["gdscript", rows.slice(a, b + 1).join("\n")] };
};
const godot = (name, at, docs, steps, check, mistakes, notes) => ({
  ...{ name, at: [at], panel: at[0], docs: D + docs, steps, check, mistakes },
  ...(notes ? { notes } : {}),
});
const quiz = (question, right, wrong, why, place = 2) => [
  "choice",
  question,
  [right, ...wrong],
  0,
  why,
  place,
];
const task = ([title, goal, why, result], guide, q) => ({
  ...{ task: title, goal, why, result, engines: ["godot"], pre },
  godot: guide,
  q,
});
const SPRITE = "classes/class_sprite2d.html";
const ITEM = "classes/class_canvasitem.html";
const PARALLAX = "tutorials/2d/2d_parallax.html";
const CUTOUT = "tutorials/animation/cutout_animation.html";
const INTRO = "tutorials/animation/introduction.html";
const TWEEN = "classes/class_tween.html";

const tasks = [
  task(
    [
      "Shapes tell who it is",
      "Give a stranger three different shapes, and compare what each of them tells you.",
      "Players decide in a moment whether a figure is a friend or a danger. They do that by its shape, long before they see a face or read a name.",
      "A stranger that looks dangerous without a single word.",
    ],
    godot(
      "Round, square, pointed",
      ["Inspector", "Sprite2D", "Texture"],
      SPRITE,
      [
        [
          "Select Stranger. It stands beside the fox, but has no picture yet.",
          dock("Stranger"),
        ],
        [
          "Drag round.svg to Texture. Circles have no corners, and look soft and friendly.",
          inspector("Texture"),
        ],
        [
          "Now drag square.svg on it. A square stands firmly, and looks strong and calm.",
          inspector("Texture"),
        ],
        [
          "At last, pointed.svg. Points remind us of thorns and teeth.",
          inspector("Texture"),
          {
            see: "The same eyes in all three, and three different characters.",
          },
        ],
        ["Press F6, and look at the two figures side by side.", RUN],
      ],
      "Set Modulate of the stranger to black. You can still tell that it is dangerous, because its outline says so.",
      [
        [
          "The picture lands in the scene as a new figure.",
          "You dropped it in the view. Press Ctrl+Z, and drop it on the field Texture.",
        ],
        [
          "All your own figures look alike.",
          "Draw each of them with one shape only: circles, squares or triangles. Mix them later.",
        ],
      ],
    ),
    quiz(
      "You draw a guard who never leaves the gate. Which shape fits best?",
      "A square",
      ["A star with many points", "A thin wave"],
      "Squares stand firmly. They look strong and reliable.",
      2,
    ),
  ),
  task(
    [
      "Test it in grey",
      "Look at a scene without colors, find a figure that disappears, and repair the background.",
      "Eyes notice light and dark before they notice colors. And about one man in twelve cannot tell some colors apart. If it works in grey, it works for everybody.",
      "A fox that stands out from the hills, with and without color.",
    ],
    godot(
      "Light and dark",
      ["Inspector", "Visibility", "Modulate"],
      ITEM,
      [
        ["Press F6. Orange on green seems to be easy to see.", RUN],
        [
          "Close the game. Click the eye beside Grey, and run it again. This layer shows only how bright each point is.",
          dock("Grey ▸ eye"),
          { see: "Fox and hills have nearly the same grey." },
        ],
        [
          "Select Hills, and set Modulate to cfe8d2. The hills get much lighter.",
          inspector("Visibility ▸ Modulate"),
        ],
        ["Press F6. The fox stands out, also in grey.", RUN],
        [
          "Hide Grey again with the eye. Keep the layer in your project, and use it for every new background.",
          dock("Grey ▸ eye"),
        ],
      ],
      "Set the hills to a very dark green instead. That works, too. What counts is the difference, not the color.",
      [
        [
          "Everything stays grey.",
          "The layer Grey is still visible. Click its eye once more.",
        ],
        [
          "The hills become white.",
          "Modulate multiplies the picture with a color. White means: leave it as it is. Choose a color again.",
        ],
      ],
      "The pictures of all layers in this course are white. Their color comes from Modulate, so you can try others without a drawing program.",
    ),
    quiz(
      "Your red enemy cannot be seen well on green ground. What helps most?",
      "Make one of the two clearly lighter or darker",
      ["Use a stronger red", "Add more details to the enemy"],
      "The difference between light and dark is what the eye finds first.",
      0,
    ),
  ),
  task(
    [
      "Layers with their own speed",
      "Let mountains, hills and trees move at different speeds, without an end.",
      "Look out of a train: the fence flies by, and the mountains nearly stand still. The same trick, called parallax, turns flat pictures into a deep world.",
      "A long world with three layers, in which you can feel the distance.",
    ],
    godot(
      "Parallax2D",
      ["Inspector", "Parallax2D", "Scroll Scale"],
      PARALLAX,
      [
        [
          "Press F6. The camera moves, but everything moves like one sheet of paper, and it ends at the side.",
          RUN,
        ],
        [
          "Select Far, and set Scroll Scale to 0.2. The mountains now move with a fifth of the speed.",
          inspector("Scroll Scale"),
        ],
        [
          "Open Repeat, and set the first number of Repeat Size to 960, the width of the picture.",
          inspector("Repeat ▸ Repeat Size"),
        ],
        [
          "Do the same for Hills with 0.45, and for Trees with 0.75.",
          inspector("Scroll Scale"),
        ],
        [
          "Press F6, and compare the mountains with the ground.",
          RUN,
          { see: "What is far away moves slowly." },
        ],
      ],
      "Set Far to 0. It stands still on the screen, like the moon. For a sky, this is right.",
      [
        [
          "There is a gap between two copies.",
          "Repeat Size has to be exactly the width of the picture, here 960.",
        ],
        [
          "The trees seem to be behind the hills.",
          "The order in the Scene dock decides what is in front. Far comes first, and Trees comes last.",
        ],
      ],
    ),
    quiz(
      "A cloud is even further away than the mountains, which have 0.2. Which Scroll Scale fits?",
      "0.1",
      ["0.6", "1.2"],
      "The further away something is, the slower it moves over the screen.",
      1,
    ),
  ),
  task(
    [
      "Air between the layers",
      "Give each layer the color of its distance, and add dark leaves in front.",
      "On a clear day, far mountains look pale and blue, because there is much air in between. Players read this at once, and the fox gets the best place in the picture.",
      "A picture with four distances, and a clear place for the player.",
    ],
    godot(
      "Color and distance",
      ["Inspector", "Visibility", "Modulate"],
      PARALLAX,
      [
        ["Press F6. All layers have the same green, and melt into one.", RUN],
        [
          "Set Modulate of Far to b4cfe6. This light blue is close to the color of the sky.",
          inspector("Visibility ▸ Modulate"),
        ],
        [
          "Set Hills to 9ccbb0, between the mountains and the trees.",
          inspector("Visibility ▸ Modulate"),
        ],
        [
          "Add a Parallax2D to Main, and name it Front. Set Scroll Scale to 1.5, Repeat Size to 960, and Modulate to 27423f.",
          dock("+ ▸ Parallax2D"),
        ],
        [
          "Add a Sprite2D to Front, and drop leaves.svg on Texture. Switch Centered off, and set the second number of Position to 350.",
          inspector("Offset ▸ Centered"),
        ],
        [
          "Press F6. Dark leaves, a colorful fox, and light mountains.",
          RUN,
          { see: "The leaves pass faster than the ground." },
        ],
      ],
      "Swap the colors of Far and Trees for a moment. The world turns inside out, although every picture is still in its place.",
      [
        [
          "The leaves cover the fox.",
          "They should only cover the feet. Move the picture down with the second number of Position.",
        ],
        [
          "The leaves float in the middle of the picture.",
          "Centered is still on. Then Position means the middle of the picture, not its corner.",
        ],
      ],
    ),
    quiz(
      "How do you paint a mountain that is very far away?",
      "Lighter, and closer to the color of the sky",
      ["Darker than all others", "With more details than the trees"],
      "The air in between takes away contrast and color.",
      0,
    ),
  ),
  task(
    [
      "Build a figure from parts",
      "Put a head, an eye and a tail on the fox, so that all of them follow the body.",
      "Drawing every pose again takes days. A figure made of parts is drawn once, and then only turned. Many games and series for television work like this.",
      "A complete fox made of nine pictures.",
    ],
    godot(
      "Parents and children",
      ["Scene dock", "Body", "Add Child Node"],
      CUTOUT,
      [
        [
          "Look at Fox in the Scene dock. Arms and legs are children of Body. Head and tail are missing.",
          dock("Fox ▸ Body"),
        ],
        [
          "Select Body, and add a Sprite2D named Head. Drop head.svg on Texture, and set Position to 10 and -134.",
          dock("+ ▸ Sprite2D"),
        ],
        [
          "Add a Sprite2D named Eye to Head, with eye.svg, at 42 and -8.",
          dock("+ ▸ Sprite2D"),
        ],
        [
          "Add a Sprite2D named Tail to Body, with tail.svg, at -121 and -6. Switch Show Behind Parent on.",
          inspector("Visibility ▸ Show Behind Parent"),
        ],
        [
          "Turn Body by 15 degrees, and set it back to 0. Then press F6.",
          inspector("Transform ▸ Rotation"),
          { see: "All parts come along with the body." },
        ],
      ],
      "Turn Head by 20 degrees. The eye follows, and the body stays. Then set it back to 0.",
      [
        [
          "The head stays when the body turns.",
          "It is not a child of Body. Drag it onto Body in the Scene dock.",
        ],
        [
          "The new part is in the wrong place.",
          "Position counts from the parent. Look at which node was selected when you added it.",
        ],
      ],
    ),
    quiz(
      "The fox should wear a hat that moves with the head. Where do you add it?",
      "As a child of Head",
      ["As a child of Main", "As a child of Tail"],
      "A child follows every movement of its parent.",
      2,
    ),
  ),
  task(
    [
      "Turn at the right point",
      "Move the turning point of the arm to the shoulder.",
      "A door turns at its hinge, and an arm at its shoulder. If this point is wrong, even the best drawing looks broken.",
      "An arm with a lantern that turns like a real one.",
    ],
    godot(
      "Offset and pivot",
      ["Inspector", "Offset", "Offset"],
      SPRITE,
      [
        [
          "Select ArmFront, and set Rotation to -60. It leaves the shoulder. Set it back to 0.",
          inspector("Transform ▸ Rotation"),
        ],
        [
          "Open Offset, and set the second number to 38. The picture now hangs below the turning point.",
          inspector("Offset ▸ Offset"),
        ],
        [
          "Set the second number of Position to -30. So the point lies on the shoulder.",
          inspector("Transform ▸ Position"),
        ],
        [
          "Select Lantern, and set the second number of Position to 82. It is in the hand again.",
          inspector("Transform ▸ Position"),
        ],
        [
          "Turn ArmFront by -60 again, and press F6.",
          inspector("Transform ▸ Rotation"),
          { see: "The arm stays at the shoulder." },
        ],
      ],
      "Try -120 and 30, too. The shoulder never moves, whatever you choose.",
      [
        [
          "The arm still turns around its middle.",
          "You changed Position only. Offset is what moves the picture away from the point.",
        ],
        [
          "The lantern floats beside the hand.",
          "Its place counts from the point of the arm, and this point has moved. Set it to 0 and 82.",
        ],
      ],
      "All other parts already have the right offset from here on: the head turns at the neck, and the legs at the hips.",
    ),
    quiz(
      "Where should the turning point of a leg be?",
      "At the hip",
      ["At the foot", "In the middle of the leg"],
      "Parts turn where they are fixed to the body.",
      1,
    ),
  ),
  task(
    [
      "Let it breathe",
      "Make an animation with three keys that keeps the fox alive while it waits.",
      "Players see the waiting figure more often than any other animation. A small, slow movement is enough. Without it, the game looks frozen.",
      "A calm loop of two seconds that nobody can see starting again.",
    ],
    godot(
      "Your first keys",
      ["Animation panel", "idle"],
      INTRO,
      [
        [
          "Select Moves. The panel below shows the animation idle, two seconds long and empty.",
          dock("Fox ▸ Moves"),
        ],
        [
          "Select Head. At second 0, click the key beside Position, and choose Create.",
          inspector("Transform ▸ Position ▸ key"),
        ],
        [
          "Go to second 1. Set the second number of Position to -56, and click the key.",
          timeline("Time"),
        ],
        [
          "Go to second 2. Set it back to -62, and click the key.",
          timeline("Time"),
        ],
        [
          "Switch on Animation Looping and Autoplay on Load. Press F6.",
          timeline("Animation Looping"),
          { see: "The head sinks and rises, without a jump." },
        ],
      ],
      "At the right end of the track, change the curve from linear to cubic. The movement gets softer at the top and at the bottom.",
      [
        [
          "The head jumps once in every loop.",
          "The first and the last key have to be the same. Both are -62.",
        ],
        [
          "There are no keys in the Inspector.",
          "They only show while the Animation panel is open. Select Moves first, and then Head.",
        ],
      ],
    ),
    quiz(
      "Why do the first and the last key of a loop have the same value?",
      "So that nobody sees where it starts again",
      ["Because Godot needs two keys", "So that it is faster"],
      "The end flows into the beginning.",
      1,
    ),
  ),
  task(
    [
      "A walk with weight",
      "Move the body up and down at the right moments of a walk.",
      "Legs alone make a figure glide. In a real step, the body rises over the straight leg, and sinks when both legs are apart. This small movement is the weight.",
      "A walk of 0.8 seconds with five keys for the body.",
    ],
    godot(
      "Low, high, low",
      ["Animation panel", "walk"],
      INTRO,
      [
        [
          "Press F6. The legs move well, but the fox seems to slide on ice.",
          RUN,
        ],
        [
          "Select Moves, and choose walk. Select Body, set the second number of Position to -136 at second 0, and create the track.",
          timeline("List of animations ▸ walk"),
        ],
        [
          "At 0.2, one leg is straight below the body. Set it to -146, with a key.",
          timeline("Time"),
        ],
        [
          "Go on like this: -136 at 0.4, -146 at 0.6, and -136 at 0.8.",
          timeline("Time"),
        ],
        [
          "Press F6.",
          RUN,
          { see: "Ten pixels up and down, and the fox has weight." },
        ],
      ],
      "Change the high keys to -160. The fox now hops for joy. With small numbers, it sneaks.",
      [
        [
          "The body is high when the legs are apart.",
          "The keys are swapped. Slanted legs reach less far, so the body has to be low there.",
        ],
        [
          "The feet sink into the ground.",
          "The low keys are too low. Make -136 a little smaller, such as -140.",
        ],
      ],
    ),
    quiz(
      "When is the body at its highest point in a walk?",
      "When one leg is straight below it",
      ["When both legs are far apart", "Always at the same height"],
      "The straight leg lifts it. Animators call this the passing pose.",
      0,
    ),
  ),
  task(
    [
      "The right animation at the right time",
      "Let a script choose between waiting, walking and jumping.",
      "Animations are only half of the work. In a game, nobody knows what the player does next. So a few lines decide which one fits, many times a second.",
      "A fox that waits, walks and jumps, with feet that do not slide.",
    ],
    godot(
      "Choosing and blending",
      ["Script", "hero.gd", "animate"],
      "classes/class_animationplayer.html",
      [
        [
          "Press F6, and use the arrow keys and Space. The fox moves, but always waits.",
          RUN,
        ],
        [
          "Open hero.gd, and add STEP: with this speed, the feet of the animation fit the ground.",
          script("hero.gd"),
          code("5-s1", "hero.gd", "const STEP"),
        ],
        [
          "Call animate at the end of _physics_process, and write its first part. In the air, it plays jump.",
          script("hero.gd", "animate"),
          code("5-s1", "hero.gd", "	animate()", 'moves.play("jump"'),
        ],
        [
          "Then walking and waiting. The last number of play is the speed of the animation.",
          script("hero.gd", "animate"),
          code("5-s1", "hero.gd", "	elif absf", 'moves.play("idle"'),
        ],
        [
          "Press F6. Walk, stop, turn around and jump.",
          RUN,
          { see: "Each pose flows into the next one." },
        ],
      ],
      "Set SPEED to 100, and run it. The legs are slower now, too, and the feet still fit the ground.",
      [
        [
          "The feet slide over the ground.",
          "STEP does not fit. A larger number makes the legs slower.",
        ],
        [
          "The poses change with a jerk.",
          "The second number of play is the time for blending. Without it, the change is sudden.",
        ],
      ],
    ),
    quiz(
      'What does the 0.15 do in moves.play("walk", 0.15, 1.4)?',
      "It blends from the old pose to the new one in 0.15 seconds",
      ["It waits 0.15 seconds", "It makes the walk slower"],
      "The third number, 1.4, is the speed.",
      0,
    ),
  ),
  task(
    [
      "Squash and stretch",
      "Make the fox long at the jump, and flat at the landing.",
      "This is one of the oldest tricks of animators. Soft things change their shape when they are fast or hit something. It takes nine lines, and players feel it in their thumbs.",
      "A jump that feels soft, quick and heavy.",
    ],
    godot(
      "A tween for the shape",
      ["Script", "hero.gd", "stretch"],
      TWEEN,
      [
        ["Press F6, and jump. The fox stays stiff like wood.", RUN],
        [
          "Open hero.gd, and add stretch at the end. It sets a shape at once, and lets it swing back.",
          script("hero.gd", "stretch"),
          code("5-s2", "hero.gd", "func stretch", "tween.tween_property"),
        ],
        [
          "Call it at the jump: thin and tall.",
          script("hero.gd", "_physics_process"),
          code("5-s2", "hero.gd", "stretch(0.75"),
        ],
        [
          "At the landing, replace pass: wide and flat.",
          script("hero.gd", "_physics_process"),
          code("5-s2", "hero.gd", "stretch(1.35"),
        ],
        [
          "Press F6, and jump several times.",
          RUN,
          { see: "The fox swings a little too far, and then rests." },
        ],
      ],
      "Try 3 and 0.3 at the landing. That is far too much, but you see exactly what happens. Then find your own number.",
      [
        [
          "The fox sinks into the ground.",
          "Change the scale of Look. Its point is at the feet, so the feet stay on the ground.",
        ],
        [
          "The fox seems to grow.",
          "Wide times high should be close to 1. When it gets flatter, it also has to get wider.",
        ],
      ],
    ),
    quiz(
      "The fox gets twice as flat at the landing. How wide should it be?",
      "Twice as wide",
      ["Just as wide as before", "Half as wide"],
      "So it keeps its size, and only the shape changes.",
      1,
    ),
  ),
  task(
    [
      "A tail with bones",
      "Bend one picture with bones, and let a wave run through it.",
      "Some parts have no joints: tails, hair, scarves, tentacles. Bones bend a single picture, and a wave with a delay makes it soft.",
      "A tail that swings all the time, with its tip always a little late.",
    ],
    godot(
      "Skeleton2D and Polygon2D",
      ["Scene dock", "Tail", "Bones"],
      "tutorials/animation/2d_skeletons.html",
      [
        [
          "Open Tail. Bones holds five bones, each one a child of the one before. Skin is the picture on a net of points.",
          dock("Tail ▸ Bones"),
        ],
        [
          "Select Two, and set Rotation to 40. The tail bends. Set it back to 0.",
          inspector("Transform ▸ Rotation"),
        ],
        [
          "Select Bones, and attach a new script, bones.gd, with these lines.",
          dock("Attach Script"),
          code("6-s1", "bones.gd", "const SWING", "var time"),
        ],
        [
          "Turn every bone with a sine wave. The number of the bone makes it late.",
          script("bones.gd", "_process"),
          code("6-s1", "bones.gd", "func _process", "SWING * sin"),
        ],
        ["Press F6.", RUN, { see: "A wave runs from the body to the tip." }],
      ],
      "Set LATE to 0. All bones swing at the same time, and the tail is as stiff as a windscreen wiper. The delay is the whole secret.",
      [
        [
          "The bones turn, but the picture stays.",
          "Look at Skeleton in the settings of Skin. It has to point to Bones.",
        ],
        [
          "The tail breaks into corners.",
          "SWING is too large. Each bone adds its angle to the ones before it.",
        ],
      ],
      "The points of the skin already know their bones here. For a picture of your own, open the UV editor of a Polygon2D, set the points, and paint how much each bone may pull.",
    ),
    quiz(
      "Why does the tip of the tail move last?",
      "Because each bone gets the same wave a little later",
      ["Because it is heavier", "Because it is a different picture"],
      "Animators call this follow-through: loose parts arrive late.",
      0,
    ),
  ),
  task(
    [
      "Eyes that are curious",
      "Let the head and the eye follow a firefly.",
      "A figure that looks at something seems to think. Nobody can make keys for this, because nobody knows where the firefly will be. So the script does it while the game runs.",
      "A fox that notices what happens around it.",
    ],
    godot(
      "Looking at something",
      ["Script", "head.gd", "_process"],
      "classes/class_node2d.html",
      [
        ["Press F6. The firefly circles the fox, and nothing happens.", RUN],
        [
          "Select Head, and attach a new script, head.gd. It remembers the firefly, and the place of the eye.",
          dock("Attach Script"),
          code("6-s2", "head.gd", "@onready var target", "@onready var eye"),
        ],
        [
          "Find the way to the firefly, and its angle. clampf keeps the neck in its limits.",
          script("head.gd", "_process"),
          code("6-s2", "head.gd", "func _process", "var angle"),
        ],
        [
          "Turn the head softly, and move the eye at once.",
          script("head.gd", "_process"),
          code("6-s2", "head.gd", "	rotation =", "$Eye.position = eye"),
        ],
        [
          "Press F6.",
          RUN,
          { see: "The eye looks first, and the head follows." },
        ],
      ],
      "Change -5.0 to -1.0. The fox seems tired. With -20.0, it is nervous. One number changes the character.",
      [
        [
          "The head turns all the way around.",
          "The line with clampf is missing. A neck cannot turn by more than half a radian here.",
        ],
        [
          "The eye leaves the head.",
          "normalized makes the way exactly 1 long, and 7.0 says how far the eye may go.",
        ],
      ],
    ),
    quiz(
      "When is it better to move a part with a script than with keys?",
      "When it depends on something that happens in the game",
      ["When it always moves in the same way", "When it is large"],
      "Keys are for what you know before. A script reacts.",
      2,
    ),
  ),
  task(
    [
      "Dust at the landing",
      "Make a small cloud of dust from one picture and some particles.",
      "Small effects connect the figure with its world. The dust says: here was ground, and somebody heavy landed on it.",
      "Fourteen puffs that show up for half a second.",
    ],
    godot(
      "CPUParticles2D",
      ["Inspector", "CPUParticles2D"],
      "tutorials/2d/particle_systems_2d.html",
      [
        [
          "Add a CPUParticles2D to Hero, and name it Dust. Switch Emitting off, set Amount to 14, and drop puff.svg on Drawing ▸ Texture.",
          dock("+ ▸ CPUParticles2D"),
        ],
        [
          "Open Time. Set Lifetime to 0.5, switch One Shot on, and set Explosiveness to 1. So all puffs start together, and only once.",
          inspector("Time"),
        ],
        [
          "Set Direction to 0 and -1, Spread to 85, and Gravity to 0. Give Initial Velocity 60 to 150.",
          inspector("Direction"),
        ],
        [
          "Set Scale Amount to 0.3 and 0.7. Then drop fade.tres on Color ▸ Color Ramp.",
          inspector("Color ▸ Color Ramp"),
        ],
        [
          "In hero.gd, start the dust below the line that makes the fox flat.",
          script("hero.gd", "_physics_process"),
          code("7-s1", "hero.gd", "$Dust.restart()"),
        ],
        [
          "Press F6, and jump.",
          RUN,
          { see: "The dust stays behind when the fox walks on." },
        ],
      ],
      "Set Amount to 200. It is only a grey wall now. Good effects are short and small.",
      [
        [
          "The dust comes at the start of the game, and never again.",
          "Emitting has to be off, and restart starts it at the landing.",
        ],
        [
          "The dust falls through the ground.",
          "Gravity is still 980. Dust is light, so set it to 0.",
        ],
      ],
    ),
    quiz(
      "All puffs should appear at the same moment. Which setting does this?",
      "Explosiveness at 1",
      ["Amount at 1", "Lifetime at 0"],
      "With 0, they come one after the other, as from a chimney.",
      0,
    ),
  ),
  task(
    [
      "A flash drawn by hand",
      "Cut a sheet into six frames, and play it wherever a flower is collected.",
      "Particles are good for clouds and sparks. A flash with a clear shape is better drawn, frame by frame. All frames lie on one sheet, so the game loads a single picture.",
      "A short flash at every flower.",
    ],
    godot(
      "Frames from a sheet",
      ["SpriteFrames panel", "Add frames from sprite sheet"],
      "tutorials/2d/2d_sprite_animation.html",
      [
        [
          "Add an AnimatedSprite2D to Main, and name it Burst.",
          dock("+ ▸ AnimatedSprite2D"),
        ],
        [
          "Click the empty field at Sprite Frames. The panel SpriteFrames opens below.",
          inspector("Sprite Frames"),
        ],
        [
          "Click the button with the grid, and open burst.svg. Set Horizontal to 6 and Vertical to 1. Choose Select All, and add the six frames.",
          "SpriteFrames panel ▸ Add frames from sprite sheet",
        ],
        [
          "Set the speed to 16 FPS. Click the loop button until it is off: in new versions of Godot, that takes two clicks. In the Inspector, set Frame to 5, which is empty.",
          "SpriteFrames panel ▸ Animation Speed",
        ],
        [
          "In main.gd, put the flash in the place of the flower, and play it.",
          script("main.gd", "flash"),
          code("7-s2", "main.gd", "$Burst.position", "$Burst.play"),
        ],
        [
          "Press F6, and collect some flowers.",
          RUN,
          { see: "A star that breaks into drops, in a third of a second." },
        ],
      ],
      "Set the speed to 4, and look at each drawing. The second one is by far the largest and brightest. That is why it feels like a hit.",
      [
        [
          "The frames are cut in the wrong places.",
          "Horizontal is the number of columns, 6, and Vertical the number of rows, 1.",
        ],
        [
          "The flash is seen in a corner when the game starts.",
          "Frame is still 0. Set it to 5, the empty drawing.",
        ],
      ],
    ),
    quiz(
      "A sheet has two rows with eight pictures each. What do you type?",
      "Horizontal 8, Vertical 2",
      ["Horizontal 2, Vertical 8", "Horizontal 16, Vertical 16"],
      "Horizontal counts the pictures beside each other.",
      1,
    ),
  ),
  task(
    [
      "From day to evening",
      "Change the mood of the whole world with a list of five colors.",
      "The same place can be cheerful, lonely or dangerous. Films plan this with a color script: a row of small color fields, one for each scene. Your layers can do that while the game runs.",
      "A key that turns a green day into a violet evening with fireflies.",
    ],
    godot(
      "A palette in a script",
      ["Script", "main.gd", "EVENING"],
      TWEEN,
      [
        [
          "Press F6. It is day, and every layer has its color in Modulate.",
          RUN,
        ],
        [
          "Open main.gd, and write the evening as a list: the name of each layer, and its new color.",
          script("main.gd"),
          code("8-s1", "main.gd", "const EVENING", "}"),
        ],
        [
          "The key E calls change.",
          script("main.gd"),
          code(
            "8-s1",
            "main.gd",
            "func _unhandled_key_input",
            "change(EVENING)",
          ),
        ],
        [
          "One tween changes all layers together. At the end, the fireflies start.",
          script("main.gd", "change"),
          code("8-s1", "main.gd", "func change", "emitting = true"),
        ],
        [
          "Press F6, and then E.",
          RUN,
          { see: "The same pictures, and another feeling." },
        ],
      ],
      "Write a second list for a morning in fog, with very light colors that are close together, and call it with the key M.",
      [
        [
          "The game stops with an error in change.",
          "A name in the list is wrong. Behind/Sky has a slash, because Sky is a child of Behind.",
        ],
        [
          "The colors change one after the other.",
          "set_parallel is missing. Without it, a tween waits for each step.",
        ],
      ],
    ),
    quiz(
      "Why are the pictures of the layers white?",
      "Because Modulate can give them any color",
      ["Because white is drawn faster", "Because it is winter"],
      "Modulate multiplies. White times a color is this color.",
      2,
    ),
  ),
  task(
    [
      "One great moment",
      "Prepare a movement, and let the light come at exactly the right time.",
      "Players do not remember every step, but they remember moments. A great one has three parts: getting ready, doing it, and time to enjoy it.",
      "A fox that swings its lantern back, lifts it, and lights up the night.",
    ],
    godot(
      "Anticipation and timing",
      ["Animation panel", "light"],
      INTRO,
      [
        [
          "Press F6, and then L. The arm comes up at once, and it stays dark.",
          RUN,
        ],
        [
          "Select Moves, and choose light. Select ArmFront, and go to 0.35.",
          timeline("List of animations ▸ light"),
        ],
        [
          "Set Rotation to 35, and click its key. The arm swings back before it goes up.",
          inspector("Transform ▸ Rotation ▸ key"),
        ],
        [
          "Go to 0. Select Glow, click the key beside Visible, and choose Create.",
          inspector("Visibility ▸ Visible ▸ key"),
        ],
        [
          "Go to 0.6. Switch Visible on, and click its key.",
          inspector("Visibility ▸ Visible ▸ key"),
        ],
        [
          "Press F6, and then L.",
          RUN,
          { see: "Back, up, light, and the night gets warm." },
        ],
      ],
      "Move the second key of Glow to 1.2. Now the fox waits with a lifted arm, and you hold your breath. Which one do you like better?",
      [
        [
          "The light is on from the beginning.",
          "The key at 0 has to be off. Go to 0, switch Visible off, and click the key again.",
        ],
        [
          "The new key landed in the animation idle.",
          "Choose light in the list first. Press Ctrl+Z until the wrong key is gone.",
        ],
      ],
      "The world gets warmer because main.gd waits for the signal visibility_changed of Glow. So the animation decides about the moment, and the script about the colors.",
    ),
    quiz(
      "What does anticipation mean in an animation?",
      "A small movement the other way, before the large one",
      ["A long pause at the end", "A movement that is very fast"],
      "It tells the eye where to look, before it happens.",
      0,
    ),
  ),
];
export default Object.fromEntries(
  Array.from({ length: 8 }, (_, n) => [
    `2d-game-art-animation-${n + 1}`,
    { ...tasks[2 * n], second: tasks[2 * n + 1] },
  ]),
);
